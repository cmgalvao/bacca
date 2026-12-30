// Regras da agenda. O mesmo arquivo roda no Google (Apps Script), no site e nos testes.
// Não acessa calendário nem internet: só recebe dados e devolve decisões.
var Nucleo = (function () {
  var FUSO_MIN = 180; // horário de Brasília (UTC-3, sem horário de verão)
  var L = 'L', O = 'O', F = 'F'; // livre, ocupado, fora do expediente

  // Valores iniciais. Depois da instalação, quem manda é o que for salvo no painel.
  var PADRAO = {
    aceitaOnline: true,
    servicos: [
      { id: 'corte', nome: 'Corte de cabelo', min: 30 },
      { id: 'barba', nome: 'Barba', min: 30 },
      { id: 'cabelo-e-barba', nome: 'Cabelo e barba', min: 60 }
    ],
    passo: 30,
    // domingo = 0 ... sábado = 6
    semana: [
      [],
      [],
      [['09:00', '12:00'], ['13:30', '19:00']],
      [['09:00', '12:00'], ['13:30', '19:00']],
      [['09:00', '12:00'], ['13:30', '19:00']],
      [['09:00', '12:00'], ['13:30', '19:00']],
      [['09:00', '12:00'], ['13:30', '17:00']]
    ],
    fechados: [],
    antecedenciaMin: 120,
    janelaDias: 21,
    validadeHoras: 24,
    maxPorTelefone: 1,
    maxPendentesDia: 3,
    maxPendentesTotal: 8
  };

  function min(hhmm) { var p = hhmm.split(':'); return +p[0] * 60 + +p[1]; }
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function hora(m) { return dois(Math.floor(m / 60)) + ':' + dois(m % 60); }
  function paraMs(data, m) {
    var p = data.split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2], 0, m + FUSO_MIN);
  }
  function dataDe(ms) { return new Date(ms - FUSO_MIN * 60000).toISOString().slice(0, 10); }
  function somaDias(data, n) { return dataDe(paraMs(data, 720) + n * 86400000); }
  function diaSemana(data) { return new Date(data + 'T12:00:00Z').getUTCDay(); }

  function limites(cfg) {
    var a = 1440, b = 0;
    cfg.semana.forEach(function (t) {
      t.forEach(function (i) { a = Math.min(a, min(i[0])); b = Math.max(b, min(i[1])); });
    });
    return a < b ? [a, b] : [0, 0];
  }

  // Devolve só o estado de cada espaço do dia. Nenhum dado de cliente passa por aqui.
  function gradeDoDia(cfg, data, ocupados, agora) {
    var lim = limites(cfg), estados = '';
    var fechado = cfg.fechados.indexOf(data) >= 0;
    var turnos = fechado ? [] : cfg.semana[diaSemana(data)];
    for (var m = lim[0]; m + cfg.passo <= lim[1]; m += cfg.passo) {
      var dentro = turnos.some(function (t) { return m >= min(t[0]) && m + cfg.passo <= min(t[1]); });
      if (!dentro) { estados += F; continue; }
      var ini = paraMs(data, m), fim = ini + cfg.passo * 60000;
      var tomado = ini < agora + cfg.antecedenciaMin * 60000 ||
        ocupados.some(function (o) { return o[0] < fim && o[1] > ini; });
      estados += tomado ? O : L;
    }
    return { data: data, inicio: lim[0], estados: estados };
  }

  function agenda(cfg, ocupados, agora) {
    var hoje = dataDe(agora), dias = [];
    for (var i = 0; i <= cfg.janelaDias; i++) dias.push(gradeDoDia(cfg, somaDias(hoje, i), ocupados, agora));
    return { aceitaOnline: cfg.aceitaOnline, passo: cfg.passo, servicos: cfg.servicos, dias: dias };
  }

  function cabe(dia, passo, m, duracao) {
    var i = (m - dia.inicio) / passo, n = Math.ceil(duracao / passo);
    if (i < 0 || i !== Math.floor(i) || i + n > dia.estados.length) return false;
    for (var k = 0; k < n; k++) if (dia.estados[i + k] !== L) return false;
    return true;
  }

  function telefone(t) {
    var d = String(t || '').replace(/\D/g, '');
    if (d.length > 11 && d.slice(0, 2) === '55') d = d.slice(2);
    return /^[1-9][1-9]9\d{8}$/.test(d) ? '55' + d : '';
  }
  function nome(n) {
    var s = String(n || '').replace(/[\u0000-\u001f<>{}\[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    return /[A-Za-zÀ-ÿ]{2}/.test(s) && !/https?:|www\./i.test(s) ? s : '';
  }

  // pendentes: [{data, telefone}] das pré-reservas ainda não confirmadas.
  // futuros: telefones com qualquer reserva futura feita pelo site.
  function avaliar(cfg, pedido, ocupados, pendentes, futuros, agora) {
    if (!cfg.aceitaOnline) return { erro: 'pausado' };
    var s = cfg.servicos.filter(function (x) { return x.id === pedido.servico; })[0];
    var n = nome(pedido.nome), t = telefone(pedido.telefone), m = pedido.min;
    if (!s) return { erro: 'servico' };
    if (!n) return { erro: 'nome' };
    if (!t) return { erro: 'telefone' };
    if (!/^\d{4}-\d\d-\d\d$/.test(String(pedido.data)) || typeof m !== 'number') return { erro: 'horario' };
    var hoje = dataDe(agora);
    if (pedido.data < hoje || pedido.data > somaDias(hoje, cfg.janelaDias)) return { erro: 'horario' };
    if (!cabe(gradeDoDia(cfg, pedido.data, ocupados, agora), cfg.passo, m, s.min)) return { erro: 'ocupado' };
    if (futuros.filter(function (x) { return x === t; }).length >= cfg.maxPorTelefone) return { erro: 'limite-telefone' };
    if (pendentes.length >= cfg.maxPendentesTotal) return { erro: 'limite' };
    if (pendentes.filter(function (p) { return p.data === pedido.data; }).length >= cfg.maxPendentesDia) return { erro: 'limite-dia' };
    var ini = paraMs(pedido.data, m);
    return {
      ok: true, servico: s, nome: n, telefone: t, inicio: ini, fim: ini + s.min * 60000,
      // a pré-reserva cai sozinha se não for confirmada, no máximo 1h antes do horário
      expira: Math.min(agora + cfg.validadeHoras * 3600000, ini - 3600000)
    };
  }

  function validarConfig(c) {
    function inteiro(v, a, b) { return typeof v === 'number' && v === Math.floor(v) && v >= a && v <= b; }
    var hh = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!c || !Array.isArray(c.semana) || c.semana.length !== 7) return 'Horários da semana incompletos.';
    if ([15, 20, 30, 60].indexOf(c.passo) < 0) return 'Intervalo entre horários inválido.';
    for (var d = 0; d < 7; d++) {
      var ant = -1;
      for (var i = 0; i < c.semana[d].length; i++) {
        var t = c.semana[d][i];
        if (!hh.test(t[0]) || !hh.test(t[1])) return 'Há um horário em formato inválido.';
        if (min(t[0]) >= min(t[1]) || min(t[0]) < ant) return 'Há um turno que termina antes de começar ou se sobrepõe a outro.';
        ant = min(t[1]);
      }
    }
    if (!Array.isArray(c.servicos) || !c.servicos.length) return 'Cadastre pelo menos um serviço.';
    if (!c.servicos.every(function (s) { return s.id && nome(s.nome) && inteiro(s.min, 5, 480); })) return 'Confira o nome e a duração dos serviços.';
    if (!Array.isArray(c.fechados) || !c.fechados.every(function (f) { return /^\d{4}-\d\d-\d\d$/.test(f); })) return 'Há uma data de folga inválida.';
    if (!inteiro(c.antecedenciaMin, 60, 10080)) return 'A antecedência mínima deve ser de pelo menos 1 hora.';
    if (!inteiro(c.janelaDias, 1, 60)) return 'A agenda pode abrir de 1 a 60 dias à frente.';
    if (!inteiro(c.validadeHoras, 1, 72)) return 'A validade da pré-reserva vai de 1 a 72 horas.';
    if (!inteiro(c.maxPorTelefone, 1, 5) || !inteiro(c.maxPendentesDia, 1, 20) || !inteiro(c.maxPendentesTotal, 1, 50)) return 'Confira os limites de proteção.';
    return '';
  }

  return {
    PADRAO: PADRAO, hora: hora, paraMs: paraMs, dataDe: dataDe, somaDias: somaDias, diaSemana: diaSemana,
    gradeDoDia: gradeDoDia, agenda: agenda, cabe: cabe, telefone: telefone, nome: nome,
    avaliar: avaliar, validarConfig: validarConfig
  };
})();
