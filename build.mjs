// Gera o site em dist/. Sem dependências: basta ter o Node.
//   HOMOLOG=1    versão de homologação (noindex, avisos do que falta, agenda de demonstração)
//   BASE_PATH    pasta onde o site fica, ex.: /bacca/
//   SITE_URL     endereço completo, ex.: https://cmgalvao.github.io/bacca/
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarPaginas } from './src/paginas.mjs';
import { dados } from './src/conteudo.mjs';

const raiz = dirname(fileURLToPath(import.meta.url)), saida = join(raiz, process.env.SAIDA || 'dist');
const homolog = process.env.HOMOLOG === '1';
const base = process.env.BASE_PATH || '/';
const site = process.env.SITE_URL || 'http://localhost:4173' + base;

if (!homolog) {
  const falta = ['whatsapp', 'endereco', 'horarioTexto', 'agendaUrl', 'turnstileChave'].filter((k) => !dados[k]);
  if (!process.env.SITE_URL) falta.push('SITE_URL');
  if (falta.length) { console.error('A versão oficial ainda não pode ser gerada. Falta: ' + falta.join(', ')); process.exit(1); }
}
const ler = (p) => readFileSync(join(raiz, p), 'utf8');
const gravar = (p, t) => { const f = join(saida, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, t); };

rmSync(saida, { recursive: true, force: true });
cpSync(join(raiz, 'publico'), saida, { recursive: true });
cpSync(join(raiz, 'src/js'), join(saida, 'js'), { recursive: true });
gravar('estilos.css', ler('src/estilos.css'));
gravar('js/nucleo.js', ler('agenda/Nucleo.gs'));

const { paginas, html } = criarPaginas({ base, site, homolog });
for (const p of paginas) gravar(p.url.endsWith('.html') ? p.url : p.url + 'index.html', html(p));

gravar('robots.txt', homolog ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.filter((p) => !p.fora).map((p) => `<url><loc>${site}${p.url.slice(1)}</loc></url>`).join('\n')}\n</urlset>\n`);
// Cabeçalhos para Netlify ou Cloudflare Pages. O GitHub Pages ignora este arquivo.
gravar('_headers', `/*\n  Strict-Transport-Security: max-age=31536000\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/fontes/*\n  Cache-Control: public, max-age=31536000, immutable\n/img/*\n  Cache-Control: public, max-age=604800\n`);
gravar('.nojekyll', '');
if (homolog) {
  const mock = `<script src="${base}js/nucleo.js"></script><script src="${base}js/painel-demo.js"></script>`;
  gravar('painel-demo/index.html', ler('agenda/Painel.html').replace('<base target="_top">', `<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Painel da agenda (demonstração)</title>${mock}`));
} else rmSync(join(saida, 'js/painel-demo.js'), { force: true });
console.log(`${paginas.length} páginas em ${saida}${homolog ? ' (homologação)' : ''}`);
