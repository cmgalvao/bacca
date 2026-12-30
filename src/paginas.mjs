import { logo, simbolo } from './logo.mjs';
import { dados as d, anos, servicos, produtos, historia, perguntas } from './conteudo.mjs';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function criarPaginas({ base, site, homolog }) {
  const u = (p) => base + p.replace(/^\//, '');
  const abs = (p) => site + p.replace(/^\//, '');
  const zap = (t) => `https://wa.me/${d.whatsapp ?? ''}?text=${encodeURIComponent(t)}`;
  const linkZap = (texto, msg, classe = 'botao claro') => `<a class="${classe}" href="${zap(msg)}" target="_blank" rel="noopener">${texto}</a>`;
  const falta = (t) => (homolog ? `<p class="falta">Falta definir: ${t}</p>` : '');
  const foto = (classe, sizes, extra = 'loading="lazy"') => `<img class="${classe}" src="${u('img/lucas-bacca-800.webp')}" srcset="${u('img/lucas-bacca-480.webp')} 480w, ${u('img/lucas-bacca-800.webp')} 800w" sizes="${sizes}" width="800" height="1125" alt="Lucas Bacca sentado na cadeira da barbearia, com cachecol cinza e blusa preta" ${extra}>`;
  const nav = [['/servicos/', 'Serviços'], ['/sobre/', 'O Bacca'], ['/planos/', 'Planos'], ['/produtos/', 'Produtos']];

  /* ---------- blocos ---------- */
  const agenda = (h = 'h2') => `
<section class="painel vermelho agenda" id="agenda" aria-labelledby="agenda-t">
  <div class="caixa">
    <div class="abre">
      <${h} id="agenda-t" class="titulo">Seu próximo corte começa aqui.</${h}>
      <p>Reserve seu horário e tenha uma experiência de barbearia com quem entende do assunto. Técnica, personalidade e dedicação em cada atendimento.</p>
    </div>
    <div id="agenda-app" data-url="${d.agendaUrl ?? ''}" data-chave="${d.turnstileChave ?? ''}" data-demo="${homolog && !d.agendaUrl ? 1 : ''}" data-obrigado="${u('obrigado/')}" data-zap="${d.whatsapp ?? ''}" data-privacidade="${u('privacidade/')}">
      <p class="sem-agenda">Para ver os horários livres, ative o JavaScript do navegador ou chame no WhatsApp.</p>
    </div>
    <div class="agenda-zap"><p>Prefere conversar? ${d.prazoResposta ? `O Bacca responde ${d.prazoResposta}.` : 'Combine direto com o Bacca.'}</p>${linkZap('Agendar pelo WhatsApp', 'Oi, Bacca! Quero agendar um horário.', 'botao vazado')}</div>
    ${d.whatsapp ? '' : falta('o número do WhatsApp do Bacca. Por enquanto os botões abrem o WhatsApp sem destinatário.')}
  </div>
</section>`;

  const listaServicos = (h) => `<ul class="servicos">${servicos.map((s) => `
    <li><${h}>${s.nome}</${h}><p>${s.texto}</p><a class="botao" href="${u('agendar/')}?servico=${s.id}">${s.acao}</a></li>`).join('')}</ul>`;

  const faq = `
<section class="painel branco" aria-labelledby="faq-t"><div class="caixa duas">
  <h2 id="faq-t" class="titulo">Antes de sentar na cadeira</h2>
  <div class="faq">${perguntas.map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>`;

  const enderecoTxt = d.endereco ? `${d.endereco.rua}, ${d.endereco.bairro}, ${d.cidade}/${d.uf}` : `${d.cidade}, ${d.uf}`;
  const mapa = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(enderecoTxt)}`;
  const onde = `
<section class="painel vermelho onde" id="onde" aria-labelledby="onde-t"><div class="caixa duas">
  <div><h2 id="onde-t" class="titulo">${d.cidade}, no Rio Grande do Sul</h2></div>
  <div>
    ${d.endereco ? `<address>${enderecoTxt}<br>CEP ${d.endereco.cep}</address>` : falta('rua, número, bairro e CEP. Com eles entram o mapa e os dados de localização para o Google.')}
    ${d.horarioTexto ? `<dl class="horarios">${d.horarioTexto.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : falta('os dias e horários de atendimento.')}
    <a class="botao claro" href="${mapa}" target="_blank" rel="noopener">Como chegar</a>
  </div>
</div></section>`;

  const vitrine = (lista, h) => `<ul class="produtos"${lista.length < produtos.length ? ' tabindex="0" aria-label="Produtos"' : ''}>${lista.map((p) => `
    <li><img src="${u(`img/produto-${p.img}.webp`)}" width="520" height="520" loading="lazy" alt="${esc(p.nome)} da linha Bacca Quality Haircare"><${h}>${p.nome}</${h}><p>${p.nota ? p.nota + '. ' : ''}${p.medida}</p></li>`).join('')}</ul>`;

  const linhaDoTempo = (h) => `<ol class="tempo">${historia.map(([ano, t, x]) => `<li><span class="ano">${ano}</span><${h}>${t}</${h}><p>${x}</p></li>`).join('')}</ol>`;

  const interna = (titulo, intro, corpo) => `
<div class="painel vermelho topo-interno"><div class="caixa"><h1 class="titulo grande">${titulo}</h1>${intro ? `<p class="intro">${intro}</p>` : ''}</div></div>${corpo}`;

  /* ---------- páginas ---------- */
  const paginas = [
    {
      url: '/', titulo: 'Bacca Quality Haircare | Barbearia em Frederico Westphalen', classe: 'home',
      desc: 'Corte de cabelo e barba com Lucas Bacca, em Frederico Westphalen, desde 2015. Veja os horários livres e reserve o seu.',
      corpo: `
<section class="hero painel vermelho">
  <div class="caixa">
    <h1><span class="linha">Mais que</span> <span class="linha corte"><span class="a">um corte.</span><span class="b" aria-hidden="true">um corte.</span><i class="lamina" aria-hidden="true"></i></span> <span class="linha">Uma</span> <span class="linha">identidade.</span></h1>
    <div class="hero-texto">
      <p>Desde 2015, Lucas Bacca transforma cortes de cabelo e barba em experiências que vão além da cadeira de barbearia.</p>
      <a class="botao" href="#agenda">Agende seu horário</a>
      <p class="proximo" id="proximo" hidden></p>
    </div>
    <figure>${foto('', '(min-width:900px) 460px, 92vw', 'fetchpriority="high"')}</figure>
  </div>
</section>
<div class="assinatura"><p>Pioneirismo, autenticidade e paixão pela profissão.</p></div>
<section class="painel branco" aria-labelledby="serv-t"><div class="caixa">
  <div class="abre"><h2 id="serv-t" class="titulo">Técnica, estilo e atenção aos detalhes.</h2>
  <p>Cada atendimento é pensado para valorizar sua personalidade, respeitando seu estilo e oferecendo um resultado que faz a diferença.</p></div>
  ${listaServicos('h3')}
</div></section>
${agenda()}
<section class="painel branco" aria-labelledby="hist-t"><div class="caixa declara">
  <blockquote>Há ${anos} anos eu ajudo homens prósperos a transformarem sua imagem.</blockquote>
  <div>
    <h2 id="hist-t" class="sub">Uma história construída corte após corte.</h2>
    <p>Com personalidade, técnica e autenticidade, Lucas construiu sua trajetória sendo um dos pioneiros no conceito de barbearia em Frederico Westphalen. Começou em casa, abriu a lendária Toca do Urso e, em 2025, a sua própria barbearia.</p>
    <a class="botao" href="${u('sobre/')}">Conheça o Bacca</a>
  </div>
</div></section>
<section class="painel vermelho" aria-labelledby="exp-t"><div class="caixa experiencia">
  <h2 id="exp-t" class="titulo grande">Barbearia de verdade, com personalidade.</h2>
  <p>Aqui, a barbearia vai além do espelho e da tesoura. É sobre se sentir à vontade, aproveitar o momento, trocar boas ideias e sair com o visual renovado.</p>
  <p>Mais do que um atendimento, um momento seu.</p>
  <div class="plano-chamada"><h2 class="sub">Seu estilo em dia, o mês inteiro.</h2>
  <p>Manter o visual sempre alinhado ficou ainda mais prático, com condições exclusivas para assinantes.</p>
  <a class="botao claro" href="${u('planos/')}">Conheça nossos planos</a></div>
</div></section>
<section class="painel branco" aria-labelledby="prod-t"><div class="caixa">
  <div class="abre"><h2 id="prod-t" class="titulo">A linha do Bacca</h2><p>Produtos com a marca da casa para manter o resultado entre um corte e outro.</p></div>
  ${vitrine(produtos.slice(0, 4), 'h3')}
  <a class="botao" href="${u('produtos/')}">Ver todos os produtos</a>
</div></section>
${onde}${faq}`,
    },
    {
      url: '/servicos/', nome: 'Serviços', titulo: 'Corte de cabelo e barba em Frederico Westphalen | Bacca',
      desc: 'Corte de cabelo, barba e atendimento completo com Lucas Bacca. Escolha o serviço e reserve um horário livre.',
      corpo: interna('Técnica, estilo e atenção aos detalhes.', 'Cada atendimento é pensado para valorizar sua personalidade, respeitando seu estilo e oferecendo um resultado que faz a diferença.',
        `<section class="painel branco"><div class="caixa">${listaServicos('h2')}${falta('preços, se forem aparecer no site, e a duração de cada serviço.')}<p>Vem todo mês? <a href="${u('planos/')}">Conheça os planos de mensalidade</a>.</p></div></section>`),
    },
    {
      url: '/sobre/', nome: 'O Bacca', titulo: 'Lucas Bacca, barbeiro desde 2015 | Bacca Quality Haircare',
      desc: 'Do primeiro atendimento em casa à lendária Toca do Urso e à própria barbearia: a história de Lucas Bacca.',
      corpo: interna('Uma história construída corte após corte.', '', `
<section class="painel branco"><div class="caixa retrato">
  <figure>${foto('', '(min-width:900px) 420px, 92vw', 'fetchpriority="high"')}</figure>
  <div>${linhaDoTempo('h2')}</div></div>
  <div class="caixa fecho"><p>Desde 2015, Lucas segue aprimorando suas técnicas e valorizando cada detalhe do atendimento, sem perder a essência que o acompanha desde o primeiro corte: paixão pela profissão, respeito pelo cliente e compromisso com a qualidade.</p>
  <p class="titulo">Mais do que acompanhar tendências, Lucas Bacca construiu sua própria história na barbearia.</p>
  <a class="botao" href="${u('agendar/')}">Agende seu horário</a></div>
</section>`),
    },
    {
      url: '/planos/', nome: 'Planos', titulo: 'Planos de mensalidade | Bacca Quality Haircare',
      desc: 'Cabelo e barba em dia o mês inteiro, com condições exclusivas para assinantes da barbearia do Bacca.',
      corpo: interna('Seu estilo em dia, o mês inteiro.', 'Manter o visual sempre alinhado ficou ainda mais prático. Com os planos mensais da barbearia, você pode fazer do cuidado com sua aparência parte da sua rotina, aproveitando as condições exclusivas para assinantes.', `
<section class="painel branco"><div class="caixa duas">
  <h2 class="titulo">Escolha o plano que combina com você</h2>
  <div>${d.planos ? `<ul class="planos">${d.planos.map((p) => `<li><h3>${p.nome}</h3><p class="preco">${p.preco}</p><ul>${p.inclui.map((i) => `<li>${i}</li>`).join('')}</ul></li>`).join('')}</ul>` : falta('nome, valor e o que cada plano inclui. Com isso esta página mostra os planos lado a lado.')}
  <p>Mais praticidade, comodidade e a qualidade de sempre em cada atendimento. Fale com o Bacca para conhecer as opções e começar.</p>
  ${linkZap('Perguntar sobre os planos', 'Oi, Bacca! Quero conhecer os planos de mensalidade.', 'botao')}</div>
</div></section>`),
    },
    {
      url: '/produtos/', nome: 'Produtos', titulo: 'Produtos para cabelo e barba | Bacca Quality Haircare',
      desc: 'Shampoo, balm, óleo de barba, leave-in, ceras e pó modelador da linha Bacca Quality Haircare.',
      corpo: interna('A linha do Bacca', 'Produtos com a marca da casa para manter o resultado entre um corte e outro.', `
<section class="painel branco"><div class="caixa">${vitrine(produtos, 'h2')}
  <div class="acoes"><a class="botao" href="${zap('Oi, Bacca! Quero saber dos produtos.')}" target="_blank" rel="noopener">Perguntar pelo WhatsApp</a></div>${falta('preços e se os produtos são vendidos só na barbearia.')}</div></section>`),
    },
    {
      url: '/agendar/', nome: 'Agendar', titulo: 'Agende seu horário | Bacca Quality Haircare',
      desc: 'Veja os horários livres na agenda do Bacca e reserve o seu corte ou a sua barba em menos de um minuto.',
      corpo: agenda('h1'),
    },
    {
      url: '/obrigado/', nome: 'Horário guardado', titulo: 'Horário guardado | Bacca Quality Haircare', desc: 'Seu horário está guardado. Envie a mensagem no WhatsApp para confirmar.', fora: true,
      corpo: interna('Falta só um passo.', 'Seu horário está guardado. Envie a mensagem abaixo para o Bacca confirmar com você.', `
<section class="painel branco"><div class="caixa duas" id="obrigado" data-zap="${d.whatsapp ?? ''}">
  <div class="comprovante" id="comprovante"><p>Não encontramos uma reserva recente neste aparelho.</p></div>
  <div><a class="botao" id="obrigado-zap" href="${zap('Oi, Bacca! Quero confirmar meu horário.')}" target="_blank" rel="noopener">Enviar no WhatsApp</a>
  <p>Sem confirmação em 24 horas, o horário volta a ficar livre na agenda.</p><p><a href="${u('')}">Voltar para o início</a></p></div>
</div></section>`),
    },
    {
      url: '/privacidade/', nome: 'Privacidade', titulo: 'Política de privacidade | Bacca Quality Haircare', desc: 'Quais dados o site da barbearia do Bacca usa, para quê e por quanto tempo.',
      corpo: interna('Privacidade', 'Quais dados este site usa, para quê e por quanto tempo.', `
<section class="painel branco"><div class="caixa texto">
  <h2>O que pedimos</h2><p>Para reservar um horário, pedimos seu nome e seu WhatsApp, além do serviço, do dia e da hora escolhidos. Nada além disso.</p>
  <h2>Para que usamos</h2><p>Para guardar o horário, confirmar com você e avisar se algo mudar. Não vendemos nem usamos seus dados para propaganda.</p>
  <h2>Onde ficam</h2><p>Na agenda e no e-mail do Google do Bacca. A agenda que aparece no site mostra só se cada horário está livre, ocupado ou fora do expediente. Ninguém vê quem reservou.</p>
  <h2>Proteção contra robôs</h2><p>No envio da reserva, usamos o Cloudflare Turnstile, que analisa dados técnicos do navegador para saber se há uma pessoa do outro lado.</p>
  <h2>Por quanto tempo</h2><p>Pré-reservas sem confirmação são apagadas da agenda automaticamente em até 24 horas. As confirmadas ficam no histórico da agenda até você pedir a exclusão.</p>
  <h2>Cookies e medição</h2><p>${d.ga ? 'Usamos o Google Analytics para entender como o site é usado, e só depois que você aceita. Para mudar de ideia, limpe os dados do site no navegador.' : 'Hoje o site não usa cookies de medição nem de propaganda. Se isso mudar, você poderá aceitar ou recusar antes.'}</p>
  <h2>Seus direitos</h2><p>Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para ver, corrigir ou apagar seus dados. Basta chamar no WhatsApp.</p>
  ${falta('razão social ou nome completo do responsável, CNPJ e um contato para pedidos sobre dados. Vale uma revisão jurídica antes de publicar.')}
</div></section>`),
    },
    {
      url: '/404.html', nome: 'Página não encontrada', titulo: 'Página não encontrada | Bacca Quality Haircare', desc: 'Esta página não existe.', fora: true,
      corpo: interna('Essa página foi cortada.', 'O endereço não existe ou mudou. A agenda continua no mesmo lugar.', `<section class="painel branco"><div class="caixa acoes"><a class="botao" href="${u('agendar/')}">Ver horários livres</a><a class="botao vazado-escuro" href="${u('')}">Ir para o início</a></div></section>`),
    },
  ];

  const negocio = {
    '@context': 'https://schema.org', '@type': 'HairSalon', '@id': abs('#barbearia'), name: 'Bacca Quality Haircare', url: abs(''),
    image: abs('img/compartilhar.png'), logo: abs('img/logo-bacca.png'), foundingDate: '2015',
    founder: { '@type': 'Person', name: 'Lucas Bacca', jobTitle: 'Barbeiro' },
    address: { '@type': 'PostalAddress', ...(d.endereco && { streetAddress: d.endereco.rua, postalCode: d.endereco.cep }), addressLocality: d.cidade, addressRegion: d.uf, addressCountry: 'BR' },
    ...(d.whatsapp && { telephone: '+' + d.whatsapp }), ...(d.instagram && { sameAs: [d.instagram] }),
  };

  function html(p) {
    const inicio = p.url === '/';
    const schemas = [negocio];
    if (inicio) schemas.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: perguntas.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
    else if (!p.fora) schemas.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Início', abs('')], [p.nome, abs(p.url)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
    const csp = [
      "default-src 'self'", "img-src 'self' data:", "style-src 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
      `script-src 'self' https://challenges.cloudflare.com${d.ga ? ' https://www.googletagmanager.com' : ''}`,
      'frame-src https://challenges.cloudflare.com',
      `connect-src 'self' https://script.google.com https://script.googleusercontent.com${d.ga ? ' https://*.google-analytics.com https://*.googletagmanager.com' : ''}`,
    ].join('; ');
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.titulo}</title>
<meta name="description" content="${p.desc}">
${homolog || p.fora ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${abs(p.url)}">
<meta name="theme-color" content="#AB0012">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Bacca Quality Haircare">
<meta property="og:title" content="${p.titulo}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${abs(p.url)}">
<meta property="og:image" content="${abs('img/compartilhar.png')}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('img/icone.svg')}" type="image/svg+xml"><link rel="apple-touch-icon" href="${u('img/icone-180.png')}">
<link rel="preload" href="${u('fontes/archivo.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('estilos.css')}">
<script src="${u('js/site.js')}"></script>
${/agenda-app/.test(p.corpo) ? `<script src="${u('js/nucleo.js')}" defer></script><script src="${u('js/agenda.js')}" defer></script>` : ''}
${d.ga ? `<script src="${u('js/medicao.js')}" data-id="${d.ga}" data-privacidade="${u('privacidade/')}" defer></script>` : ''}
${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${p.classe ?? ''}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${homolog ? `<aside class="homolog" aria-label="Aviso">Versão de homologação. <a href="${u('painel-demo/')}">Ver o painel da agenda</a></aside>` : ''}
<header class="cabecalho"><div class="caixa">
  <a class="marca" href="${u('')}" aria-label="Bacca Quality Haircare, início">${logo()}<span>Quality Haircare</span></a>
  <button class="abre-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu" aria-label="Principal"><ul>${nav.map(([h, t]) => `<li><a href="${u(h)}"${p.url === h ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}<li><a class="botao" href="${inicio ? '#agenda' : u('agendar/')}">Agendar</a></li></ul></nav>
</div></header>
<main id="conteudo">
${inicio || p.fora ? '' : `<nav class="trilha" aria-label="Você está em"><ol class="caixa"><li><a href="${u('')}">Início</a></li><li aria-current="page">${p.nome}</li></ol></nav>`}
${p.corpo}
</main>
<footer class="rodape"><div class="caixa">
  <div class="rodape-marca"><span>Quality Haircare</span>${logo({ titulo: 'Bacca' })}<span>Estd 2015</span></div>
  <nav aria-label="Rodapé"><ul>${nav.map(([h, t]) => `<li><a href="${u(h)}">${t}</a></li>`).join('')}<li><a href="${u('agendar/')}">Agendar</a></li><li><a href="${u('privacidade/')}">Privacidade</a></li>${d.instagram ? `<li><a href="${d.instagram}" rel="noopener" target="_blank">Instagram</a></li>` : ''}</ul></nav>
  <p>Pioneirismo, autenticidade e paixão pela profissão.</p>
</div></footer>
${/agenda-app/.test(p.corpo) && !inicio || p.fora ? '' : `<nav aria-label="Atalho"><a class="fixo" id="fixo" href="${inicio ? '#agenda' : u('agendar/')}">Agende seu horário</a></nav>`}
</body></html>`;
  }
  return { paginas, html };
}
export { simbolo, logo };
