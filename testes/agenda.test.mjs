import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const ler = (f) => readFileSync(new URL('../agenda/' + f, import.meta.url), 'utf8');
const TERCA = '2027-01-12';

// Google de mentira, com o mínimo que o Servidor.gs usa.
function google({ dono = false, humano = true, segredoTurnstile = 'x' } = {}) {
  let agora = Date.UTC(2027, 0, 11, 15); // segunda, 12h em Brasília
  const eventos = new Map(), props = new Map(), cache = new Map(), emails = [];
  const novo = (titulo, a, b, extra = {}) => {
    const tags = {}, id = randomUUID();
    const ev = {
      getId: () => id, getTitle: () => titulo, setTitle: (t) => { titulo = t; }, getStartTime: () => a, getEndTime: () => b,
      setTag: (k, v) => { assert.equal(typeof v, 'string'); tags[k] = v; }, getTag: (k) => tags[k] ?? null, setColor() {}, setDescription(d) { ev.desc = d; },
      getTransparency: () => extra.livre ? 'T' : 'O', getMyStatus: () => 'OWNER', deleteEvent: () => eventos.delete(id),
    };
    eventos.set(id, ev); return ev;
  };
  const cal = { createEvent: novo, getEvents: (a, b) => [...eventos.values()].filter((e) => e.getStartTime() < b && e.getEndTime() > a), getEventById: (id) => eventos.get(id) ?? null };
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(agora); } static now() { return agora; } }
  const c = vm.createContext({
    Date: D, console: { error() {}, warn() {} },
    CalendarApp: { getDefaultCalendar: () => cal, EventColor: {}, EventTransparency: { TRANSPARENT: 'T' }, GuestStatus: { NO: 'NO' } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v) }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: (k) => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Session: { getActiveUser: () => ({ getEmail: () => (dono ? 'dono@x' : '') }), getEffectiveUser: () => ({ getEmail: () => 'dono@x' }) },
    MailApp: { sendEmail: (...a) => emails.push(a) },
    ScriptApp: { getService: () => ({ getUrl: () => 'https://script/exec' }) },
    Utilities: { getUuid: randomUUID, computeHmacSha256Signature: (t, s) => createHmac('sha256', s).update(t).digest(), base64EncodeWebSafe: (b) => b.toString('base64url'), formatDate: (d) => new Date(d - 108e5).toISOString().slice(0, 16) },
    UrlFetchApp: { fetch: () => ({ getContentText: () => JSON.stringify({ success: humano, action: 'agendar', hostname: 'site.test' }) }) },
    ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    HtmlService: { createHtmlOutput: (h) => h, createTemplateFromFile: (f) => ({ evaluate: () => ({ setTitle: () => ({ addMetaTag: () => f }) }) }) },
  });
  vm.runInContext(ler('Nucleo.gs') + ler('Servidor.gs'), c);
  props.set('SEGREDO', 's'); props.set('SITES', 'site.test'); if (segredoTurnstile) props.set('TURNSTILE_SECRETO', segredoTurnstile);
  const pedir = (o = {}) => c.doPost({ postData: { contents: JSON.stringify({ servico: 'corte', data: TERCA, min: 600, nome: 'João Teste', telefone: '(55) 99911-2233', token: 't', site: '', ...o }) } });
  return { c, eventos, emails, novo, pedir, passar: (ms) => { agora += ms; cache.clear(); }, ver: () => c.doGet({ parameter: { acao: 'agenda' } }) };
}
const dia = (g, d = TERCA) => g.ver().dias.find((x) => x.data === d);
const em = (d, m) => d.estados[(m - d.inicio) / 30];
const h = (data, hora) => new Date(`${data}T${hora}:00-03:00`);

test('mostra livre, ocupado e fora do expediente, sem dado de cliente', () => {
  const g = google();
  g.novo('Fulano de Tal', h(TERCA, '10:10'), h(TERCA, '10:40'));
  g.novo('Aniversário', h(TERCA, '15:00'), h(TERCA, '16:00'), { livre: true });
  const d = dia(g);
  assert.equal(em(d, 540), 'L'); assert.equal(em(d, 600), 'O'); assert.equal(em(d, 630), 'O'); assert.equal(em(d, 660), 'L');
  assert.equal(em(d, 720), 'F'); assert.equal(em(d, 900), 'L');
  assert.match(dia(g, '2027-01-11').estados, /^F+$/);
  assert.doesNotMatch(JSON.stringify(g.ver()), /Fulano|Anivers/);
});

test('reserva vira pré-reserva, ocupa o horário e avisa por e-mail', () => {
  const g = google(), r = g.pedir();
  assert.equal(r.ok, true); assert.equal(g.emails.length, 1);
  assert.equal(em(dia(g), 600), 'O');
  assert.equal(g.pedir({ telefone: '55999114455' }).erro, 'ocupado');
});

test('cabelo e barba precisa de dois espaços seguidos', () => {
  const g = google();
  g.novo('x', h(TERCA, '10:30'), h(TERCA, '11:00'));
  assert.equal(g.pedir({ servico: 'cabelo-e-barba' }).erro, 'ocupado');
  assert.equal(g.pedir({ servico: 'cabelo-e-barba', min: 690 }).erro, 'ocupado'); // entraria no almoço
  assert.equal(g.pedir({ servico: 'cabelo-e-barba', min: 540 }).ok, true);
});

test('robôs: campo escondido, verificação reprovada e falta de chave', () => {
  assert.equal(google().pedir({ site: 'spam' }).erro, 'verificacao');
  assert.equal(google({ humano: false }).pedir().erro, 'verificacao');
  assert.equal(google({ segredoTurnstile: '' }).pedir().erro, 'verificacao');
});

test('robô que passa por tudo segura no máximo 3 horários por dia e 8 ao todo', () => {
  const g = google(); let n = 0;
  for (const data of ['2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15'])
    for (let m = 540; m < 720; m += 30) { g.passar(600000); if (g.pedir({ data, min: m, telefone: '559' + (99000000 + n++) }).ok) continue; }
  const site = [...g.eventos.values()];
  assert.equal(site.length, 8);
  assert.equal(site.filter((e) => +e.getStartTime() < +h('2027-01-13', '00:00')).length, 3);
  g.passar(25 * 3600000); g.c.limparVencidos();
  assert.equal(g.eventos.size, 0);
});

test('ritmo: a 21ª tentativa em 10 minutos é barrada', () => {
  const g = google();
  for (let i = 0; i < 20; i++) g.pedir({ min: 5 });
  assert.equal(g.pedir().erro, 'limite');
});

test('um WhatsApp só tem uma reserva futura, mesmo confirmada', () => {
  const g = google(); g.pedir();
  const [ev] = g.eventos.values();
  g.c.decidirPedido(ev.getId(), g.c.assinar_(ev.getId()), true);
  assert.equal(g.pedir({ min: 660 }).erro, 'limite-telefone');
});

test('confirmada não vence; editar o título no Google também confirma', () => {
  const g = google(); g.pedir(); g.pedir({ min: 660, telefone: '55999110000' });
  const [a, b] = g.eventos.values();
  g.c.decidirPedido(a.getId(), g.c.assinar_(a.getId()), true);
  b.setTitle('Corte do João');
  g.passar(20 * 3600000 + 3600000); g.c.limparVencidos();
  assert.equal(g.eventos.size, 2);
});

test('link com assinatura errada e painel de estranho são recusados', () => {
  const g = google(); g.pedir();
  const [ev] = g.eventos.values();
  assert.throws(() => g.c.decidirPedido(ev.getId(), 'errada', true), /inválido/);
  for (const f of ['painelLer', 'painelSalvar', 'painelDecidir', 'instalar']) assert.throws(() => g.c[f](ev.getId(), false), /negado/);
  assert.match(g.c.doGet({ parameter: {} }), /não encontrada/);
  assert.equal(g.eventos.size, 1);
});

test('dono abre o painel e o servidor recusa configuração inválida', () => {
  const g = google({ dono: true });
  assert.equal(g.c.doGet({ parameter: {} }), 'Painel');
  const { config } = g.c.painelLer();
  assert.equal(g.c.painelSalvar(config).ok, true);
  config.semana[2] = [['12:00', '09:00']];
  assert.ok(g.c.painelSalvar(config).erro);
});

test('entradas estranhas', () => {
  const g = google();
  assert.equal(g.pedir({ telefone: '123' }).erro, 'telefone');
  assert.equal(g.pedir({ nome: 'veja https://x.com' }).erro, 'nome');
  assert.equal(g.pedir({ min: 605 }).erro, 'ocupado');
  assert.equal(g.pedir({ data: '2028-01-01' }).erro, 'horario');
  assert.equal(g.c.doPost({ postData: { contents: 'lixo' } }).erro, 'indisponivel');
  assert.equal(g.eventos.size, 0);
});
