const http = require('http');
const dgram = require('dgram');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { WebSocketServer } = require('ws');

// Use a disposable Windows nginx distribution, never a running installation.
const ROOT = path.resolve(process.env.NGINX_TEST_ROOT);
const CONF = path.join(ROOT, 'conf');
const RESOLVERS = path.join(CONF, 'test-resolvers.conf');
const TEST_CONF = path.join(CONF, 'test-nginx.conf');
const NGINX = path.join(ROOT, 'nginx.exe');

const state = { apiIp: '127.0.0.2', queries: [] };
let apiOld;
let apiNew;
let wsServer;
let dns;
let nginx;

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function startHttp(ip, name) {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ backend: name, ip, url: req.url, host: req.headers.host, upgrade: req.headers.upgrade || null }));
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(18080, ip, () => resolve(server));
  });
}

function dnsResponse(query) {
  if (query.length < 17) return null;
  const qnameParts = [];
  let i = 12;
  while (i < query.length && query[i] !== 0) {
    const len = query[i++];
    qnameParts.push(query.slice(i, i + len).toString('ascii'));
    i += len;
  }
  const qname = qnameParts.join('.').toLowerCase();
  const qtype = query.readUInt16BE(i + 1);
  const questionEnd = i + 5;
  const header = Buffer.alloc(12);
  query.copy(header, 0, 0, 2);
  header.writeUInt16BE(0x8180, 2);
  header.writeUInt16BE(1, 4);
  header.writeUInt16BE(qtype === 1 ? 1 : 0, 6);
  header.writeUInt16BE(0, 8);
  header.writeUInt16BE(0, 10);
  if (qtype !== 1) {
    return Buffer.concat([header, query.slice(12, questionEnd)]);
  }
  const answer = Buffer.alloc(16);
  answer.writeUInt16BE(0xc00c, 0);
  answer.writeUInt16BE(1, 2);
  answer.writeUInt16BE(1, 4);
  answer.writeUInt32BE(1, 6);
  answer.writeUInt16BE(4, 10);
  const ip = (qname === 'api.test' ? state.apiIp : qname === 'ws.test' ? '127.0.0.3' : '127.0.0.2').split('.').map(Number);
  for (let j = 0; j < 4; j++) answer[12 + j] = ip[j];
  state.queries.push({ qname, qtype, answer: ip.join('.') });
  return Buffer.concat([header, query.slice(12, questionEnd), answer]);
}

function startDns() {
  const socket = dgram.createSocket('udp4');
  socket.on('message', (msg, rinfo) => {
    const response = dnsResponse(msg);
    if (response) socket.send(response, rinfo.port, rinfo.address);
  });
  return new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.bind(15353, '127.0.0.1', () => resolve(socket));
  });
}

async function startNginx() {
  fs.writeFileSync(RESOLVERS, [
    'resolver 127.0.0.1:15353 valid=1s ipv6=off;',
    'resolver_timeout 2s;',
    '',
  ].join('\n'));
  fs.writeFileSync(TEST_CONF, `worker_processes 1;
error_log logs/test-error.log debug;
pid logs/test-nginx.pid;
events { worker_connections 64; }
http {
    access_log logs/test-access.log;
    server {
        listen 127.0.0.1:18082;
        server_name _;
        include "${RESOLVERS.replace(/\\/g, '/')}";

        location = /health {
            return 200 "healthy";
        }

        location ^~ /api/ {
            set $api_host api.test;
            rewrite ^/api/(.*)$ /$1 break;
            proxy_pass http://$api_host:18080;
            proxy_set_header Host $host;
        }

        location /ws {
            set $ws_host ws.test;
            rewrite ^/ws/?(.*)$ /$1 break;
            proxy_pass http://$ws_host:18081;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "Upgrade";
        }
    }
}
`);
  const proc = spawn(NGINX, ['-c', 'conf/test-nginx.conf', '-g', 'daemon off;'], { cwd: ROOT, windowsHide: true });
  let output = '';
  proc.stdout.on('data', (d) => { output += d.toString(); });
  proc.stderr.on('data', (d) => { output += d.toString(); });
  await sleep(1000);
  if (proc.exitCode !== null) throw new Error(`nginx exited ${proc.exitCode}: ${output}`);
  const health = await fetch('http://127.0.0.1:18082/health');
  if (health.status !== 200) throw new Error(`nginx health failed: ${health.status}`);
  return proc;
}

async function getApi(pathname) {
  const r = await fetch(`http://127.0.0.1:18082${pathname}`);
  const body = await r.text();
  return { status: r.status, body };
}

async function testWebSocket() {
  const url = 'ws://127.0.0.1:18082/ws/tenant/1?token=abc123';
  return await new Promise((resolve) => {
    const client = new WebSocket(url);
    const timer = setTimeout(() => resolve({ opened: false, timeout: true }), 5000);
    client.onopen = () => {
      clearTimeout(timer);
      client.close();
      resolve({ opened: true });
    };
    client.onerror = () => {
      clearTimeout(timer);
      resolve({ opened: false, error: true });
    };
  });
}

async function main() {
  apiOld = await startHttp('127.0.0.2', 'old');
  apiNew = await startHttp('127.0.0.3', 'new');
  wsServer = new WebSocketServer({ host: '127.0.0.3', port: 18081 });
  let wsPath = null;
  wsServer.on('connection', (ws, req) => { wsPath = req.url; ws.send('open'); });
  dns = await startDns();
  nginx = await startNginx();

  const first = await getApi('/api/health?probe=1');
  console.log('first:', first.status, first.body);
  if (first.status !== 200 || JSON.parse(first.body).backend !== 'old' || JSON.parse(first.body).url !== '/health?probe=1') {
    throw new Error('first proxy/path assertion failed');
  }

  state.apiIp = '127.0.0.3';
  apiOld.close();
  await new Promise((resolve) => apiOld.once('close', resolve));
  const during = await getApi('/api/health?probe=2');
  console.log('after old stopped, before TTL:', during.status, during.body);
  if (during.status !== 502) throw new Error('expected 502 after old backend stopped');

  console.log('dns queries after TTL window start:', JSON.stringify(state.queries));
  await sleep(3500);
  console.log('dns queries after TTL:', JSON.stringify(state.queries));
  const after = await getApi('/api/health?probe=3');
  console.log('after re-resolve:', after.status, after.body);
  if (after.status !== 200 || JSON.parse(after.body).backend !== 'new' || JSON.parse(after.body).url !== '/health?probe=3') {
    throw new Error('dynamic re-resolution assertion failed');
  }

  const ws = await testWebSocket();
  console.log('websocket:', JSON.stringify(ws), 'path:', wsPath);
  if (!ws.opened || wsPath !== '/tenant/1?token=abc123') throw new Error('websocket rewrite assertion failed');

  const relevant = state.queries.filter((q) => q.qname === 'api.test' && q.qtype === 1);
  console.log('dns api A queries:', JSON.stringify(relevant));
  console.log('PASS');
}

main().catch(async (err) => {
  console.error('FAIL:', err.message);
  try {
    console.error(fs.readFileSync(path.join(ROOT, 'logs', 'test-error.log'), 'utf8').slice(-2000));
  } catch {}
  process.exitCode = 1;
}).finally(async () => {
  try { if (wsServer) wsServer.close(); } catch {}
  try { if (apiOld) apiOld.close(); } catch {}
  try { if (apiNew) apiNew.close(); } catch {}
  try { if (dns) dns.close(); } catch {}
  try { if (nginx) nginx.kill(); } catch {}
  await sleep(500);
});









