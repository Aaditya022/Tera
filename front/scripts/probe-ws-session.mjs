const BASE = process.env.BASE_URL;
const email = process.env.LOGIN_EMAIL;
const password = process.env.LOGIN_PASSWORD;
if (!BASE || !email || !password) throw new Error('Set BASE_URL, LOGIN_EMAIL and LOGIN_PASSWORD for an authorized session');

async function main() {
  const loginRes = await fetch(`${BASE}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: email, password }),
  });
  console.log('login:', loginRes.status);
  if (!loginRes.ok) throw new Error('login failed');
  const setCookies = loginRes.headers.getSetCookie ? loginRes.headers.getSetCookie() : [loginRes.headers.get('set-cookie')];
  const cookie = setCookies.filter(Boolean).map((c) => c.split(';')[0]).join('; ');
  console.log('cookies:', setCookies.filter(Boolean).length);

  const meRes = await fetch(`${BASE}/api/users/me`, { headers: { Cookie: cookie } });
  const me = await meRes.json();
  console.log('me:', meRes.status, 'tenant_id:', me.tenant_id, 'role:', me.role);
  if (!me.tenant_id) throw new Error('no tenant_id');

  const tokenRes = await fetch(`${BASE}/api/ws-token`, { headers: { Cookie: cookie } });
  const tokenBody = await tokenRes.json();
  console.log('ws-token:', tokenRes.status, 'token_present:', Boolean(tokenBody.access_token));
  if (!tokenBody.access_token) throw new Error('no ws token');

  const wsUrl = `${BASE.replace(/^http/, 'ws')}/ws/tenant/${me.tenant_id}?token=${encodeURIComponent(tokenBody.access_token)}`;
  const result = await new Promise((resolve) => {
    const ws = new WebSocket(wsUrl);
    let opened = false;
    const timeout = setTimeout(() => {
      try { ws.close(); } catch {}
      resolve(opened ? { opened: true, timedOut: true } : { opened: false, timedOut: true });
    }, 8000);
    ws.onopen = () => {
      opened = true;
      setTimeout(() => {
        clearTimeout(timeout);
        try { ws.close(1000, 'test complete'); } catch {}
        resolve({ opened: true, closedByTest: true });
      }, 2000);
    };
    ws.onclose = (ev) => {
      clearTimeout(timeout);
      resolve({ opened, closed: true, code: ev.code, reason: ev.reason, wasClean: ev.wasClean });
    };
    ws.onerror = () => {
      clearTimeout(timeout);
      resolve({ opened, error: true });
    };
  });
  console.log('websocket:', JSON.stringify(result));
  if (!result.opened || result.code === 1008 || result.error) process.exitCode = 1;
}

main().catch((err) => {
  console.error('FAIL:', err.message);
  process.exitCode = 1;
});
