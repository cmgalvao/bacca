// Ponte entre o site e a agenda do Google. Roda na conta Google do Bacca.
// Funções com "_" no final são privadas. As outras podem ser chamadas pela internet,
// por isso cada uma confere a permissão antes de fazer qualquer coisa.

var PREFIXO = '[A CONFIRMAR] ';

/* ---------- instalação (rodar uma vez, pelo editor) ---------- */

function instalar() {
  exigirDono_();
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SEGREDO')) p.setProperty('SEGREDO', Utilities.getUuid() + Utilities.getUuid());
  if (!p.getProperty('CONFIG')) p.setProperty('CONFIG', JSON.stringify(Nucleo.PADRAO));
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'limparVencidos') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('limparVencidos').timeBased().everyMinutes(15).create();
}

/* ---------- entrada pública ---------- */

function doGet(e) {
  var q = (e && e.parameter) || {};
  if (q.acao === 'agenda') return json_(lerAgenda_());
  if (q.acao === 'decidir') return pagina_('Decidir', { evento: String(q.evento || ''), assinatura: String(q.assinatura || '') });
  if (!ehDono_()) return HtmlService.createHtmlOutput('<p>Página não encontrada.</p>');
  return pagina_('Painel', {});
}

function doPost(e) {
  try {
    var corpo = e && e.postData && e.postData.contents;
    if (!corpo || corpo.length > 6000) return json_({ erro: 'pedido' });
    return json_(agendar_(JSON.parse(corpo)));
  } catch (erro) {
    console.error(erro);
    return json_({ erro: 'indisponivel' });
  }
}

function agendar_(pedido) {
  // campo escondido: pessoas não veem, robôs preenchem
  if (pedido.site) return { erro: 'verificacao' };
  if (!dentroDoRitmo_()) return { erro: 'limite' };
  if (!pessoaDeVerdade_(pedido.token)) return { erro: 'verificacao' };

  var trava = LockService.getScriptLock();
  if (!trava.tryLock(10000)) return { erro: 'indisponivel' };
  try {
    var agora = Date.now(), cfg = config_();
    limpar_(agora);
    var eventos = eventos_(cfg, agora), site = eventos.filter(function (v) { return v.getTag('bacca'); });
    var pendentes = site.filter(ehPendente_).map(function (v) { return { data: Nucleo.dataDe(v.getStartTime().getTime()) }; });
    var telefones = site.map(function (v) { return v.getTag('telefone'); });
    var r = Nucleo.avaliar(cfg, pedido, ocupados_(eventos), pendentes, telefones, agora);
    if (r.erro) return r;

    var codigo = Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
    var ev = agendaGoogle_().createEvent(PREFIXO + r.servico.nome + ' | ' + r.nome, new Date(r.inicio), new Date(r.fim));
    ev.setTag('bacca', 'pendente');
    ev.setTag('telefone', r.telefone);
    ev.setTag('expira', String(r.expira));
    ev.setTag('codigo', codigo);
    ev.setColor(CalendarApp.EventColor.YELLOW);
    var link = ScriptApp.getService().getUrl() + '?acao=decidir&evento=' + encodeURIComponent(ev.getId()) +
      '&assinatura=' + encodeURIComponent(assinar_(ev.getId()));
    var texto = 'Pré-reserva feita pelo site. Código ' + codigo + '\n' +
      'Cliente: ' + r.nome + '\nWhatsApp: https://wa.me/' + r.telefone + '\n\n' +
      'Confirmar ou liberar o horário:\n' + link + '\n\n' +
      'Sem confirmação, o horário volta a ficar livre em ' + quando_(r.expira) + '.';
    ev.setDescription(texto);
    CacheService.getScriptCache().remove('agenda');
    try {
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
        'Pré-reserva: ' + r.servico.nome + ', ' + quando_(r.inicio), texto);
    } catch (erro) { console.warn(erro); }
    return { ok: true, codigo: codigo, expira: r.expira };
  } finally {
    trava.releaseLock();
  }
}

// O site recebe apenas "livre", "ocupado" ou "fora do expediente".
function lerAgenda_() {
  var cache = CacheService.getScriptCache(), pronto = cache.get('agenda');
  if (pronto) return JSON.parse(pronto);
  var agora = Date.now(), cfg = config_();
  var r = Nucleo.agenda(cfg, ocupados_(eventos_(cfg, agora)), agora);
  cache.put('agenda', JSON.stringify(r), 60);
  return r;
}

/* ---------- confirmar ou liberar (link assinado no e-mail e no evento) ---------- */

function verPedido(id, assinatura) {
  return resumo_(eventoAssinado_(id, assinatura));
}
function decidirPedido(id, assinatura, confirmar) {
  return decidir_(eventoAssinado_(id, assinatura), confirmar === true);
}

/* ---------- painel (só o dono da conta Google) ---------- */

function painelLer() {
  exigirDono_();
  var cfg = config_();
  return {
    config: cfg,
    pendentes: eventos_(cfg, Date.now()).filter(ehPendente_).map(function (v) {
      var r = resumo_(v); r.evento = v.getId(); return r;
    })
  };
}
function painelSalvar(cfg) {
  exigirDono_();
  var erro = Nucleo.validarConfig(cfg);
  if (erro) return { erro: erro };
  PropertiesService.getScriptProperties().setProperty('CONFIG', JSON.stringify(cfg));
  CacheService.getScriptCache().remove('agenda');
  return { ok: true };
}
function painelDecidir(id, confirmar) {
  exigirDono_();
  return decidir_(agendaGoogle_().getEventById(String(id)), confirmar === true);
}

/* ---------- limpeza automática, a cada 15 minutos ---------- */

function limparVencidos() {
  var trava = LockService.getScriptLock();
  if (!trava.tryLock(5000)) return;
  try { limpar_(Date.now()); } finally { trava.releaseLock(); }
}
function limpar_(agora) {
  eventos_(config_(), agora).forEach(function (v) {
    if (ehPendente_(v) && +v.getTag('expira') < agora) {
      v.deleteEvent();
      CacheService.getScriptCache().remove('agenda');
    }
  });
}

/* ---------- apoio ---------- */

function config_() {
  var c = PropertiesService.getScriptProperties().getProperty('CONFIG');
  return c ? JSON.parse(c) : Nucleo.PADRAO;
}
function agendaGoogle_() {
  var id = PropertiesService.getScriptProperties().getProperty('AGENDA_ID');
  return id ? CalendarApp.getCalendarById(id) : CalendarApp.getDefaultCalendar();
}
function eventos_(cfg, agora) {
  var fim = Nucleo.paraMs(Nucleo.somaDias(Nucleo.dataDe(agora), 61), 0);
  return agendaGoogle_().getEvents(new Date(agora - 86400000), new Date(fim));
}
// Compromissos marcados como "Disponível" no Google e convites recusados não ocupam a agenda.
function ocupados_(eventos) {
  return eventos.filter(function (v) {
    return v.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT &&
      v.getMyStatus() !== CalendarApp.GuestStatus.NO;
  }).map(function (v) { return [v.getStartTime().getTime(), v.getEndTime().getTime()]; });
}
// Se o Bacca apagar "[A CONFIRMAR]" do título direto no Google, isso também vale como confirmação.
function ehPendente_(v) {
  return v.getTag('bacca') === 'pendente' && v.getTitle().indexOf(PREFIXO.trim()) === 0;
}
function resumo_(v) {
  if (!v) return { erro: 'Este pedido não existe mais. O horário já foi liberado.' };
  return {
    titulo: v.getTitle().replace(PREFIXO, ''), quando: quando_(v.getStartTime().getTime()),
    codigo: v.getTag('codigo'), telefone: v.getTag('telefone'), pendente: ehPendente_(v)
  };
}
function decidir_(v, confirmar) {
  if (!v || !v.getTag('bacca')) return { erro: 'Este pedido não existe mais. O horário já foi liberado.' };
  var r = resumo_(v);
  if (!r.pendente) return { erro: 'Este pedido já foi confirmado.' };
  if (confirmar) {
    v.setTitle(r.titulo);
    v.setTag('bacca', 'confirmado');
    v.setColor(CalendarApp.EventColor.RED);
  } else {
    v.deleteEvent();
  }
  CacheService.getScriptCache().remove('agenda');
  r.pendente = false;
  r.confirmado = confirmar;
  return r;
}
function quando_(ms) { return Utilities.formatDate(new Date(ms), 'America/Sao_Paulo', "dd/MM 'às' HH:mm"); }

function assinar_(id) {
  var segredo = PropertiesService.getScriptProperties().getProperty('SEGREDO');
  if (!segredo) throw new Error('Rode a função instalar primeiro.');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(String(id), segredo));
}
function eventoAssinado_(id, assinatura) {
  if (!id || String(assinatura) !== assinar_(id)) throw new Error('Link inválido.');
  return agendaGoogle_().getEventById(String(id));
}
function ehDono_() {
  var a = Session.getActiveUser().getEmail();
  return !!a && a === Session.getEffectiveUser().getEmail();
}
function exigirDono_() { if (!ehDono_()) throw new Error('Acesso negado.'); }

// No máximo 20 tentativas a cada 10 minutos, somando todo mundo.
function dentroDoRitmo_() {
  var c = CacheService.getScriptCache(), k = 'ritmo' + Math.floor(Date.now() / 600000);
  var n = +(c.get(k) || 0) + 1;
  c.put(k, String(n), 700);
  return n <= 20;
}

// Cloudflare Turnstile. Sem a chave configurada, o site não aceita reserva (falha fechada).
function pessoaDeVerdade_(token) {
  var p = PropertiesService.getScriptProperties(), chave = p.getProperty('TURNSTILE_SECRETO');
  if (!chave || !token || String(token).length > 2048) return false;
  var r = JSON.parse(UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'post', payload: { secret: chave, response: String(token) }, muteHttpExceptions: true
  }).getContentText());
  var sites = (p.getProperty('SITES') || '').split(',').map(function (s) { return s.trim(); });
  return r.success === true && r.action === 'agendar' && sites.indexOf(r.hostname) >= 0;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function pagina_(arquivo, dados) {
  var t = HtmlService.createTemplateFromFile(arquivo);
  t.dados = JSON.stringify(dados).replace(/</g, '\\u003c');
  return t.evaluate().setTitle('Agenda do Bacca').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
