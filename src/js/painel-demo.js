// Só na homologação: finge ser o servidor para mostrar o painel funcionando.
(() => {
  const amanha = Nucleo.somaDias(Nucleo.dataDe(Date.now()), 1), depois = Nucleo.somaDias(amanha, 1);
  const f = (d) => d.slice(8) + '/' + d.slice(5, 7);
  let pendentes = [
    { evento: 'a', titulo: 'Corte de cabelo | Cliente de exemplo', quando: f(amanha) + ' às 10:00', codigo: 'TESTE1', telefone: '' },
    { evento: 'b', titulo: 'Cabelo e barba | Outro exemplo', quando: f(depois) + ' às 15:30', codigo: 'TESTE2', telefone: '' },
  ];
  const api = {
    painelLer: () => ({ config: JSON.parse(JSON.stringify(Nucleo.PADRAO)), pendentes }),
    painelSalvar: (c) => { const e = Nucleo.validarConfig(c); return e ? { erro: e } : { ok: true }; },
    painelDecidir: (id) => { pendentes = pendentes.filter((p) => p.evento !== id); return { ok: true }; },
  };
  const criar = (ok) => new Proxy({}, { get: (_, n) =>
    n === 'withSuccessHandler' ? (h) => criar(h) : n === 'withFailureHandler' ? () => criar(ok) : (...a) => setTimeout(() => ok(api[n](...a)), 250) });
  window.google = { script: { run: criar(() => {}) } };
  addEventListener('DOMContentLoaded', () => {
    document.querySelector('header p').textContent = 'Demonstração: o painel de verdade abre só na conta Google do Bacca. Aqui nada é salvo.';
  });
})();
