// Minimalistik geometrik figuralar (o'zimiz chizgan, viewBox 0 0 100 100)
// Ranglar CSS o'zgaruvchilaridan: --pf (to'ldirish), --ps (chiziq)
(function () {
  'use strict';
  const F = 'fill="var(--pf)" stroke="var(--ps)" stroke-width="4" stroke-linejoin="round"';
  const L = 'fill="none" stroke="var(--ps)" stroke-width="4" stroke-linecap="round"';
  const D = 'fill="var(--ps)"';
  const base = `<rect x="22" y="78" width="56" height="10" rx="2" ${F}/>`;
  const P = {
    P: `<path d="M37 78 L42 54 H58 L63 78 Z" ${F}/><rect x="36" y="48" width="28" height="7" rx="2" ${F}/><circle cx="50" cy="35" r="12" ${F}/>${base}`,
    R: `<path d="M33 78 L35 42 H65 L67 78 Z" ${F}/><path d="M29 20 H39 V27 H45 V20 H55 V27 H61 V20 H71 V42 H29 Z" ${F}/><line x1="35" y1="60" x2="65" y2="60" ${L} stroke-width="3"/>${base}`,
    N: `<path d="M33 78 C33 64 40 58 46 52 L31 57 C24 58 21 52 24 47 L42 28 L43 15 L53 24 C69 28 76 46 70 78 Z" ${F}/><circle cx="47" cy="36" r="3.2" ${D}/><path d="M58 30 C66 40 66 56 62 70" ${L} stroke-width="3"/>${base}`,
    B: `<path d="M37 78 C29 64 32 46 50 28 C68 46 71 64 63 78 Z" ${F}/><line x1="57" y1="42" x2="49" y2="54" ${L}/><circle cx="50" cy="21" r="6" ${F}/><rect x="34" y="66" width="32" height="6" rx="2" ${F}/>${base}`,
    Q: `<path d="M24 34 L35 62 L39 28 L50 58 L61 28 L65 62 L76 34 L68 78 H32 Z" ${F}/><circle cx="24" cy="32" r="5" ${F}/><circle cx="39" cy="25" r="5" ${F}/><circle cx="61" cy="25" r="5" ${F}/><circle cx="76" cy="32" r="5" ${F}/><rect x="33" y="64" width="34" height="6" rx="2" ${F}/>${base}`,
    K: `<path d="M32 78 L35 54 H65 L68 78 Z" ${F}/><path d="M35 54 C27 44 32 32 43 34 L50 40 L57 34 C68 32 73 44 65 54 Z" ${F}/><path d="M50 8 V30 M41 17 H59" ${L} stroke-width="6"/><path d="M50 8 V30 M41 17 H59" fill="none" stroke="var(--pf)" stroke-width="1.6" stroke-linecap="round"/>${base}`,
  };
  const grads = `<defs>
    <linearGradient id="hgDark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset=".35" stop-color="#1c1c1c"/><stop offset="1" stop-color="#030303"/></linearGradient>
    <linearGradient id="hgLight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d9d9d6"/><stop offset="1" stop-color="#9a9a96"/></linearGradient>
    <linearGradient id="bdgShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>`;
  // Taxta uchun har bir rangga alohida belgi — ranglar to'g'ridan-to'g'ri yozilgan
  // (ba'zi brauzerlar <use> ichida CSS o'zgaruvchilarini qo'llamaydi va figuralar bir xil rangda chiqardi)
  const COL = { w: ['#f6f6f3', '#0b0b0b'], b: ['#141414', '#8c8c8c'] };
  const paint = (str, c) => str.split('var(--pf)').join(COL[c][0]).split('var(--ps)').join(COL[c][1]);
  const sym = (id, body) => `<symbol id="${id}" viewBox="0 0 100 100">${body}</symbol>`;
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${grads}${Object.keys(P).map((k) => sym('p-' + k, P[k]) + sym('p-w-' + k, paint(P[k], 'w')) + sym('p-b-' + k, paint(P[k], 'b'))).join('')}</svg>`;
  function inject() {
    if (document.getElementById('p-K')) return;
    const d = document.createElement('div');
    d.innerHTML = sprite;
    document.body.prepend(d.firstChild);
  }
  if (document.body) inject(); else document.addEventListener('DOMContentLoaded', inject);
  // Mustaqil SVG (masalan, ikonka yoki katta rasm uchun)
  window.pieceSvg = (t, color, extra) => `<svg viewBox="0 0 100 100" class="pcs ${color}" ${extra || ''}>${P[t]}</svg>`;
  window.PIECE_PATHS = P;
})();
