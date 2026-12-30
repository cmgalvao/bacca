// Menu, revelação dos títulos e página de obrigado.
document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded', () => {
  const botao = document.querySelector('.abre-menu'), menu = document.getElementById('menu');
  const alternar = (aberto) => {
    botao.setAttribute('aria-expanded', aberto);
    botao.textContent = aberto ? 'Fechar' : 'Menu';
    document.body.classList.toggle('menu-aberto', aberto);
  };
  botao.addEventListener('click', () => alternar(botao.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => e.target.closest('a') && alternar(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-aberto')) { alternar(false); botao.focus(); } });

  const ver = new IntersectionObserver((itens) => itens.forEach((i) => {
    if (i.isIntersecting) { i.target.classList.add('visto'); ver.unobserve(i.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('main .titulo, .retrato figure, blockquote').forEach((t) => ver.observe(t));

  // O botão fixo do celular some quando a agenda ou o topo já mostram a mesma ação.
  const fixo = document.getElementById('fixo');
  if (fixo) {
    const vistos = new Set();
    const obs = new IntersectionObserver((itens) => {
      itens.forEach((i) => vistos[i.isIntersecting ? 'add' : 'delete'](i.target));
      fixo.classList.toggle('some', vistos.size > 0);
    });
    document.querySelectorAll('.hero-texto .botao, #agenda, .rodape').forEach((e) => obs.observe(e));
  }

  const obrigado = document.getElementById('obrigado');
  if (obrigado) {
    let r = null;
    try { r = JSON.parse(sessionStorage.getItem('reserva')); } catch { /* sem reserva guardada */ }
    if (!r) return;
    const caixa = document.getElementById('comprovante');
    caixa.textContent = '';
    const linha = (t, c) => { const p = document.createElement('p'); p.textContent = t; p.className = c; caixa.append(p); };
    linha(r.hora, 'comprovante-hora'); linha(r.dia, 'comprovante-dia'); linha(r.servico, ''); linha('Código ' + r.codigo, '');
    if (r.demo) linha('Demonstração: nenhum horário foi reservado de verdade.', 'falta');
    document.getElementById('obrigado-zap').href = `https://wa.me/${obrigado.dataset.zap}?text=` +
      encodeURIComponent(`Oi, Bacca! Reservei pelo site: ${r.servico}, ${r.dia}, às ${r.hora}. Código ${r.codigo}. Meu nome é ${r.nome}.`);
  }
});
