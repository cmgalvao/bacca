// Logotipo redesenhado: mesmas letras e os dois "C" entrelaçados do original,
// agora em peso forte e com os C realmente encaixados, como elos.
let n = 0;
const B = 'M0 0H53C73 0 83 10.5 83 27C83 38 77 46 67 49C80 52 88 60.5 88 73C88 90.5 75 100 55 100H0ZM26 20V40H48C54.5 40 57.5 36.5 57.5 30C57.5 23.5 54.5 20 48 20ZM26 59V80H50C57.5 80 61.5 76.5 61.5 69.5C61.5 62.5 57.5 59 50 59Z';
const A = 'M36 0H67L103 100H75L68.5 80.5H34L27.5 100H0ZM51.3 27L61.5 60.5H41Z';
const R = 41;
const ponto = (cx, graus) => {
  const t = (graus * Math.PI) / 180;
  return `${(cx + R * Math.cos(t)).toFixed(2)} ${(50 + R * Math.sin(t)).toFixed(2)}`;
};
// Arco aberto à direita: "cima" e "baixo" são os ângulos onde o traço termina.
const arco = (cx, cima, baixo) => `M${ponto(cx, -cima)}A${R} ${R} 0 1 0 ${ponto(cx, baixo)}`;
function elos(x1, x2, id) {
  const m = (x1 + x2) / 2;
  // em cima o primeiro C passa por cima; embaixo, o segundo
  return `<defs><mask id="${id}a" maskUnits="userSpaceOnUse" x="${x1 - 60}" y="-10" width="220" height="120"><rect x="${x1 - 60}" y="-10" width="220" height="120" fill="#fff"/><path d="${arco(x2, 32, 32)}" fill="none" stroke="#000" stroke-width="31" clip-path="url(#${id}c)"/></mask><mask id="${id}b" maskUnits="userSpaceOnUse" x="${x1 - 60}" y="-10" width="220" height="120"><rect x="${x1 - 60}" y="-10" width="220" height="120" fill="#fff"/><path d="${arco(x1, 27, 62)}" fill="none" stroke="#000" stroke-width="31" clip-path="url(#${id}d)"/></mask><clipPath id="${id}c"><rect x="${m - 60}" y="50" width="120" height="70"/></clipPath><clipPath id="${id}d"><rect x="${m - 60}" y="-20" width="120" height="70"/></clipPath></defs><g fill="none" stroke="currentColor" stroke-width="22"><g mask="url(#${id}a)"><path class="elo elo-1" d="${arco(x1, 27, 62)}"/></g><g mask="url(#${id}b)"><path class="elo elo-2" d="${arco(x2, 32, 32)}"/></g></g>`;
}
export function logo({ classe = '', titulo = '' } = {}) {
  const id = `l${++n}`;
  const acess = titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true"';
  return `<svg class="logo ${classe}" viewBox="0 -4 430 108" ${acess} xmlns="http://www.w3.org/2000/svg"><g fill="currentColor" fill-rule="evenodd"><path d="${B}"/><path transform="translate(92)" d="${A}"/><path transform="translate(327)" d="${A}"/></g>${elos(243, 285, id)}</svg>`;
}
export function simbolo({ classe = '' } = {}) {
  const id = `s${++n}`;
  return `<svg class="simbolo ${classe}" viewBox="-4 -4 150 108" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${elos(50, 92, id)}</svg>`;
}
