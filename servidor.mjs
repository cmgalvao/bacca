// Abre a versão de homologação em http://localhost:4173/bacca/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, extname, normalize } from 'node:path';
const env = { ...process.env, HOMOLOG: '1', BASE_PATH: '/bacca/', SITE_URL: 'http://localhost:4173/bacca/' };
const raiz = import.meta.dirname;
execFileSync(process.execPath, [join(raiz, 'build.mjs')], { env, stdio: 'inherit' });
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (!p.startsWith('/bacca/')) { r.writeHead(302, { location: '/bacca/' }); return r.end(); }
  p = normalize(p.slice(6)); if (/[\\/]$/.test(p)) p += 'index.html';
  try { const c = await readFile(join(raiz, 'dist', p)); r.writeHead(200, { 'content-type': tipos[extname(p)] || 'application/octet-stream' }); r.end(c); }
  catch { r.writeHead(404, { 'content-type': tipos['.html'] }); r.end(await readFile(join(raiz, 'dist/404.html'))); }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173/bacca/'));
