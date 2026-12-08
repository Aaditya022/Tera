import fs from 'node:fs';
import path from 'node:path';

// Run from front/, after ng build. Never infer an origin from CI or Host headers.
const output = 'dist/front/browser';
const target = path.join(output, 'sitemap.xml');
const base = process.env.PUBLIC_APP_BASE_URL?.trim();
let robots = fs.readFileSync('public/robots.txt', 'utf8').trimEnd() + '\n';
if (base) {
  const url = new URL(base);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== '/' ||
      url.search || url.hash || /(^|\.)(satisfecho\.de|amvara\.de|your-domain\.tld)\.?$/i.test(url.hostname)) {
    throw new Error('PUBLIC_APP_BASE_URL must be your deployed HTTP(S) origin');
  }
  fs.writeFileSync(target, fs.readFileSync('scripts/sitemap.template.xml','utf8')
    .replaceAll('https://your-domain.tld', url.origin));
  robots += `Sitemap: ${url.origin}/sitemap.xml\n`;
} else {
  fs.rmSync(target, {force:true});
}
fs.writeFileSync(path.join(output,'robots.txt'), robots);
