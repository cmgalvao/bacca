// Agenda em forma de pente: cada dente é um horário. Dente inteiro, livre; dente cortado, ocupado.
(() => {
  const app = document.getElementById('agenda-app');
  if (!app) return;
  const { url, chave, demo, obrigado, zap, privacidade } = app.dataset;
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const LONGOS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const ERROS = {
    nome: 'Escreva seu nome.', telefone: 'Confira o WhatsApp: DDD e número com 9 dígitos.',
    ocupado: 'Esse horário acabou de ser ocupado. Escolha outro.', horario: 'Escolha um horário da agenda.', servico: 'Escolha um serviço.',
    'limite-telefone': 'Já existe uma reserva futura neste WhatsApp. Para mudar ou marcar outra, chame o Bacca.',
    'limite-dia': 'Esse dia está com muitos pedidos esperando confirmação. Escolha outro dia ou chame no WhatsApp.',
    limite: 'Há muitos pedidos esperando confirmação agora. Chame no WhatsApp para agendar.',
    pausado: 'As reservas pelo site estão pausadas. Chame no WhatsApp para agendar.',
    verificacao: 'Não deu para confirmar que você é uma pessoa. Recarregue a página ou chame no WhatsApp.',
    rede: 'A reserva não foi enviada. Confira a internet e tente de novo, ou chame no WhatsApp.',
  };
  const el = (tag, props = {}, ...filhos) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...filhos);
    return e;
  };
  const dataCurta = (d) => d.slice(8) + '/' + d.slice(5, 7);
  const diaLongo = (d) => `${LONGOS[Nucleo.diaSemana(d)]}, ${dataCurta(d)}`;

  /* ---------- de onde vêm os dados ---------- */
  function fonteDemo() {
    const cfg = Nucleo.PADRAO, agora = Date.now(), hoje = Nucleo.dataDe(agora);
    const ocupados = [];
    for (let i = 0; i <= cfg.janelaDias; i++) {
      const data = Nucleo.somaDias(hoje, i);
      let s = [...data].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      for (let m = 540; m < 1140; m += 30) {
        s = (s * 1103515245 + 12345) >>> 0;
        if ((s >>> 16) % 100 < 46 - i) ocupados.push([Nucleo.paraMs(data, m), Nucleo.paraMs(data, m + 30)]);
      }
    }
    return {
      ler: async () => Nucleo.agenda(cfg, ocupados, Date.now()),
      reservar: async (p) => {
        const r = Nucleo.avaliar(cfg, p, ocupados, [], [], Date.now());
        return r.erro ? r : { ok: true, codigo: 'TESTE1' };
      },
    };
  }
  const fonteGoogle = () => ({
    ler: () => fetch(url + '?acao=agenda').then((r) => r.json()),
    // text/plain evita a checagem prévia de CORS, que o Apps Script não responde
    reservar: (p) => fetch(url, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(p) }).then((r) => r.json()),
  });
  const fonte = demo ? fonteDemo() : url ? fonteGoogle() : null;

  /* ---------- estado e tela ---------- */
  let ag, servico, dia, minuto = null, turnstile = null;
  const livres = (d) => {
    let n = 0;
    for (let i = 0; i < d.estados.length; i++) if (Nucleo.cabe(d, ag.passo, d.inicio + i * ag.passo, servico.min)) n++;
    return n;
  };
  const proximo = () => {
    for (const d of ag.dias) for (let i = 0; i < d.estados.length; i++) {
      const m = d.inicio + i * ag.passo;
      if (Nucleo.cabe(d, ag.passo, m, servico.min)) return { d, m };
    }
    return null;
  };

  const passoServico = el('fieldset', { className: 'escolha' }), passoDia = el('div', { className: 'dias' });
  const pente = el('div', { className: 'pente' }), pedido = el('div', { className: 'pedido' });
  passoDia.setAttribute('role', 'group'); passoDia.setAttribute('aria-label', 'Dia');
  pente.setAttribute('role', 'group');

  function pintarServicos() {
    passoServico.replaceChildren(el('legend', { textContent: 'O que vamos fazer?' }), ...ag.servicos.map((s) => {
      const r = el('input', { type: 'radio', name: 'servico', value: s.id, checked: s === servico });
      r.addEventListener('change', () => { servico = s; minuto = null; pintarDias(); pintarPente(); pintarPedido(); });
      return el('label', {}, r, el('span', { textContent: s.nome }));
    }));
  }
  function pintarDias() {
    const rolagem = passoDia.scrollLeft;
    passoDia.replaceChildren(...ag.dias.map((d) => {
      const aberto = /[LO]/.test(d.estados), n = livres(d);
      const b = el('button', { type: 'button', className: 'dia', disabled: !aberto },
        el('span', { textContent: DIAS[Nucleo.diaSemana(d.data)] }), el('b', { textContent: d.data.slice(8) }),
        el('small', { textContent: !aberto ? 'fechado' : n ? `${n} ${n === 1 ? 'livre' : 'livres'}` : 'lotado' }));
      b.setAttribute('aria-pressed', d === dia);
      b.addEventListener('click', () => { dia = d; minuto = null; pintarDias(); pintarPente(true); pintarPedido(); });
      return b;
    }));
    passoDia.scrollLeft = rolagem;
  }
  function pintarPente(crescer) {
    pente.setAttribute('aria-label', `Horários de ${diaLongo(dia.data)}`);
    pente.classList.remove('cresce');
    const n = Math.ceil(servico.min / ag.passo);
    pente.replaceChildren(...[...dia.estados].map((e, i) => {
      const m = dia.inicio + i * ag.passo, h = Nucleo.hora(m);
      if (e === 'F') return el('span', { className: 'dente fora', title: 'Fora do expediente' }, el('span', { className: 'so-leitor', textContent: `${h}, fora do expediente` }));
      if (e === 'O') return el('span', { className: 'dente ocupado' }, el('b', { textContent: h }), el('small', { textContent: 'ocupado' }));
      const serve = Nucleo.cabe(dia, ag.passo, m, servico.min);
      const marcado = minuto !== null && m >= minuto && m < minuto + n * ag.passo;
      if (!serve && !marcado) return el('span', { className: 'dente curto' }, el('b', { textContent: h }), el('small', { textContent: 'tempo curto' }));
      const b = el('button', { type: 'button', className: 'dente livre' }, el('b', { textContent: h }), el('small', { textContent: marcado ? 'seu' : 'livre' }));
      if (marcado) b.classList.add('seu');
      b.setAttribute('aria-pressed', m === minuto);
      if (!serve) b.disabled = true;
      b.addEventListener('click', () => {
        minuto = m; pintarPente(); pintarPedido();
        pente.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
        pedido.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      return b;
    }));
    if (crescer) { void pente.offsetWidth; pente.classList.add('cresce'); }
  }

  const nome = el('input', { id: 'p-nome', name: 'name', autocomplete: 'name', required: true, maxLength: 60 });
  const fone = el('input', { id: 'p-fone', name: 'tel', type: 'tel', autocomplete: 'tel-national', inputMode: 'tel', required: true, maxLength: 20, placeholder: '(55) 99999-9999' });
  const isca = el('input', { name: 'site', tabIndex: -1, autocomplete: 'off' });
  const erro = el('p', { className: 'erro', id: 'p-erro' }); erro.setAttribute('role', 'alert');
  const enviar = el('button', { type: 'submit', className: 'botao' });
  const resumo = el('p', { className: 'resumo' }); resumo.setAttribute('aria-live', 'polite');
  const verificador = el('div', { className: 'verificador' });
  const form = el('form', { noValidate: true },
    el('div', { className: 'campo' }, el('label', { htmlFor: 'p-nome', textContent: 'Seu nome' }), nome),
    el('div', { className: 'campo' }, el('label', { htmlFor: 'p-fone', textContent: 'Seu WhatsApp, com DDD' }), fone),
    el('div', { className: 'isca', ariaHidden: 'true' }, el('label', {}, 'Não preencha', isca)),
    verificador, erro, enviar,
    el('p', { className: 'letra-miuda' }, 'Usamos seu nome e WhatsApp só para a reserva. ', el('a', { href: privacidade, textContent: 'Privacidade' })));
  [nome, fone].forEach((c) => c.addEventListener('input', () => { c.removeAttribute('aria-invalid'); erro.textContent = ''; }));

  function pintarPedido() {
    const aberto = minuto !== null;
    pedido.classList.toggle('aberto', aberto);
    form.hidden = !aberto;
    if (!aberto) {
      resumo.textContent = !ag.aceitaOnline ? ERROS.pausado : livres(dia) ? 'Toque em um horário livre para guardar o seu.' : 'Esse dia está lotado. Veja outro dia acima.';
      return;
    }
    resumo.replaceChildren(el('b', { textContent: Nucleo.hora(minuto) }), ` ${servico.nome}, ${diaLongo(dia.data)}`);
    enviar.textContent = `Reservar ${Nucleo.hora(minuto)}`;
    prepararTurnstile();
  }
  function prepararTurnstile() {
    if (demo || !chave || turnstile !== null) return;
    turnstile = '';
    const s = el('script', { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true });
    s.onload = () => { turnstile = window.turnstile.render(verificador, { sitekey: chave, action: 'agendar', language: 'pt-br', theme: 'light' }); };
    s.onerror = () => { erro.textContent = ERROS.verificacao; turnstile = null; };
    document.head.append(s);
  }
  function falhar(codigo, campo) {
    erro.textContent = ERROS[codigo] || ERROS.rede;
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.setAttribute('aria-describedby', 'p-erro'); campo.focus(); }
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.textContent = '';
    if (!Nucleo.nome(nome.value)) return falhar('nome', nome);
    if (!Nucleo.telefone(fone.value)) return falhar('telefone', fone);
    const token = turnstile ? window.turnstile.getResponse(turnstile) : '';
    if (!demo && !token) return falhar('verificacao');
    enviar.disabled = true; enviar.textContent = 'Reservando…';
    let r;
    try {
      r = await fonte.reservar({ servico: servico.id, data: dia.data, min: minuto, nome: nome.value, telefone: fone.value, site: isca.value, token });
    } catch { r = { erro: 'rede' }; }
    if (r.ok) {
      sessionStorage.setItem('reserva', JSON.stringify({ servico: servico.nome, dia: diaLongo(dia.data), hora: Nucleo.hora(minuto), codigo: r.codigo, nome: Nucleo.nome(nome.value), demo: !!demo }));
      location.href = obrigado;
      return;
    }
    enviar.disabled = false; enviar.textContent = `Reservar ${Nucleo.hora(minuto)}`;
    if (turnstile) window.turnstile.reset(turnstile);
    if (r.erro === 'ocupado') {
      const data = dia.data;
      try { ag = await fonte.ler(); } catch { /* mantém a agenda que já está na tela */ }
      servico = ag.servicos.find((s) => s.id === servico.id) || ag.servicos[0];
      dia = ag.dias.find((d) => d.data === data) || ag.dias[0]; minuto = null;
      pintarDias(); pintarPente(); pintarPedido();
      resumo.textContent = ERROS.ocupado;
      return;
    }
    falhar(r.erro, r.erro === 'nome' ? nome : r.erro === 'telefone' ? fone : null);
  });

  function semAgenda(t) { app.replaceChildren(el('p', { className: 'sem-agenda', textContent: t })); }

  async function iniciar() {
    if (!fonte) return semAgenda('Os horários são combinados pelo WhatsApp.');
    semAgenda('Abrindo a agenda…');
    try { ag = await fonte.ler(); if (!ag.dias) throw 0; } catch { return semAgenda('A agenda não abriu agora. Recarregue a página ou agende pelo WhatsApp.'); }
    const pedidoUrl = new URLSearchParams(location.search).get('servico');
    servico = ag.servicos.find((s) => s.id === pedidoUrl) || ag.servicos[0];
    const px = proximo();
    // abre no primeiro dia com boas opções; o atalho do topo leva ao horário mais próximo
    dia = ag.dias.find((d) => livres(d) >= 3) || (px ? px.d : null) || ag.dias.find((d) => /[LO]/.test(d.estados)) || ag.dias[0];
    pedido.append(resumo, form);
    const legenda = el('ul', { className: 'legenda' }, el('li', { className: 'l-livre', textContent: 'Livre' }), el('li', { className: 'l-ocupado', textContent: 'Ocupado' }), el('li', { className: 'l-fora', textContent: 'Fora do expediente' }));
    app.replaceChildren(...(demo ? [el('p', { className: 'falta', textContent: 'Agenda de demonstração: horários inventados, nada é reservado de verdade.' })] : []), passoServico, passoDia, legenda, pente, pedido);
    pintarServicos(); pintarDias(); pintarPente(); pintarPedido();
    const ativo = passoDia.querySelector('[aria-pressed=true]');
    if (ativo && ativo.offsetLeft > passoDia.clientWidth / 2) passoDia.scrollLeft = ativo.offsetLeft - parseFloat(getComputedStyle(passoDia).paddingLeft);
    new IntersectionObserver((i, o) => { if (i[0].isIntersecting) { pente.classList.add('cresce'); o.disconnect(); } }, { threshold: 0.1 }).observe(pente);

    const chamada = document.getElementById('proximo');
    if (chamada && px && ag.aceitaOnline) {
      const quando = px.d === ag.dias[0] ? 'hoje' : px.d === ag.dias[1] ? 'amanhã' : diaLongo(px.d.data);
      const a = el('a', { href: '#agenda', textContent: `${quando}, às ${Nucleo.hora(px.m)}` });
      a.addEventListener('click', () => { dia = px.d; minuto = px.m; pintarDias(); pintarPente(); pintarPedido(); });
      chamada.replaceChildren(demo ? 'Próximo horário livre (exemplo): ' : 'Próximo horário livre: ', a);
      chamada.hidden = false;
    }
  }
  iniciar();
})();
