// Google Analytics só depois do "Aceitar". Este arquivo só entra no site quando há um ID configurado.
(() => {
  const { id, privacidade } = document.currentScript.dataset;
  const ligar = () => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', id);
    document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + id }));
  };
  const resposta = localStorage.getItem('medicao');
  if (resposta === 'sim') return ligar();
  if (resposta === 'nao') return;
  const b = document.createElement('section');
  b.className = 'cookies'; b.setAttribute('aria-label', 'Cookies');
  b.innerHTML = '<p>Podemos usar cookies para saber quais páginas ajudam mais? <a>Privacidade</a></p><div><button class="botao vazado-escuro">Recusar</button><button class="botao">Aceitar</button></div>';
  b.querySelector('a').href = privacidade;
  const [nao, sim] = b.querySelectorAll('button');
  const decidir = (r) => { localStorage.setItem('medicao', r); b.remove(); if (r === 'sim') ligar(); };
  nao.onclick = () => decidir('nao'); sim.onclick = () => decidir('sim');
  document.body.append(b);
})();
