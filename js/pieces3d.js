// "gm" figura to'plami — yaltiroq Staunton uslubi (viewBox 0 0 100 100, asos y≈88)
// Bitta <symbol> ikkala rang uchun: ranglar CSS o'zgaruvchilaridan olinadi.
// Quyidagi CSS qoidalarini style.css ga ko'chiring:
//
//   .piece.w, .pcs3.w { --g-fill: url(#g3w); --g-stroke: #1a1a1a; --g-shine: .6; }
//   .piece.b, .pcs3.b { --g-fill: url(#g3b); --g-stroke: #9a9a9a; --g-shine: .35; }
//
// Foydalanish: <svg class="piece w" viewBox="0 0 100 100"><use href="#g-N"/></svg>
// yoki mustaqil: window.piece3dSvg('N', 'w')
(function () {
  'use strict';
  // Asosiy tana, chiziq va yaltiroq dog' atributlari
  const F = 'fill="var(--g-fill, url(#g3w))" stroke="var(--g-stroke, #1a1a1a)" stroke-width="2.4" stroke-linejoin="round"';
  const S = 'fill="var(--g-stroke, #1a1a1a)"'; // ichki chiziq/kesiklar (stroke rangida)
  const LN = 'fill="none" stroke="var(--g-stroke, #1a1a1a)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const glare = (inner) => `<g fill="url(#g3h)" style="opacity:var(--g-shine, .6)" pointer-events="none">${inner}</g>`;

  // Umumiy poydevor: keng plinta + gumbazsimon halqa (w — yarim kenglik)
  const base = (w, top) => {
    const t = top || 74;
    const a = 50 - w, b = 50 + w;
    return `<path d="M${a + 6} 81 C${a + 6} ${t + 2.5} ${a + 10} ${t} ${a + 15} ${t} H${b - 15} C${b - 10} ${t} ${b - 6} ${t + 2.5} ${b - 6} 81 Z" ${F}/>` +
      `<rect x="${a}" y="80" width="${2 * w}" height="9" rx="3.5" ${F}/>`;
  };
  // Gorizontal disk-yoqa (ellips)
  const collar = (cy, rx, ry) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${ry}" ${F}/>`;

  const P = {
    P:
      `<path d="M44.5 46 H55.5 C56 57 60.5 67 66 75.5 H34 C39.5 67 44 57 44.5 46 Z" ${F}/>` +
      collar(46.5, 12.5, 3.6) +
      `<circle cx="50" cy="31" r="11.5" ${F}/>` +
      base(28) +
      glare(`<ellipse cx="45" cy="27" rx="3.4" ry="5" transform="rotate(25 45 27)"/>` +
        `<path d="M44.4 51 C44.2 60 41.8 67 38.4 72 L42 72 C44.8 67 47 60 47.4 51 Z"/>` +
        `<path d="M25 82 H40 V84.2 H25 Z"/>`),

    R:
      `<path d="M37.5 39 H62.5 C60.8 50 60.8 61 63.5 71 H36.5 C39.2 61 39.2 50 37.5 39 Z" ${F}/>` +
      `<path d="M30 16 H39.5 V22.5 H45.3 V16 H54.7 V22.5 H60.5 V16 H70 V33 C70 36.4 67.5 38.5 64 38.5 H36 C32.5 38.5 30 36.4 30 33 Z" ${F}/>` +
      `<rect x="33" y="37" width="34" height="5" rx="2.5" ${F}/>` +
      `<rect x="32" y="69.5" width="36" height="5.5" rx="2.75" ${F}/>` +
      base(31) +
      glare(`<path d="M33 18.5 H37 V35 H33 Z"/>` +
        `<path d="M40.4 44 C41.4 52 41.4 60 39.8 67 H43.6 C45 60 45 52 44.2 44 Z"/>` +
        `<path d="M22 82 H38 V84.2 H22 Z"/>`),

    B:
      `<path d="M45 58 H55 C55.6 65.5 59.5 71 66 75.5 H34 C40.5 71 44.4 65.5 45 58 Z" ${F}/>` +
      collar(59.5, 9.5, 2.6) +
      collar(55, 12.5, 3.2) +
      `<path d="M50 17.5 C59.5 25 63.5 33.5 62.8 41.5 C62.2 48 57 52.5 50 52.5 C43 52.5 37.8 48 37.2 41.5 C36.5 33.5 40.5 25 50 17.5 Z" ${F}/>` +
      `<path d="M58.6 26.4 L48.2 38.6 L50.4 40.4 L60.4 29.6 Z" ${S}/>` +
      `<circle cx="50" cy="13.5" r="4.6" ${F}/>` +
      base(28) +
      glare(`<path d="M42.2 27.6 C39.6 33 39 39 40.4 45.2 L43.6 44.4 C42.6 39 43.2 33.6 45.4 29 Z"/>` +
        `<ellipse cx="48.3" cy="12" rx="1.5" ry="2"/>` +
        `<path d="M25 82 H40 V84.2 H25 Z"/>`),

    Q:
      `<path d="M44.2 53 H55.8 C55.8 62.5 59.8 70 66.5 75.5 H33.5 C40.2 70 44.2 62.5 44.2 53 Z" ${F}/>` +
      collar(53.5, 11, 2.8) +
      collar(49.2, 14, 3.4) +
      `<path d="M38.5 47.5 C37.5 40 35.6 33 32.2 26.5 L41.4 35.4 L42 22.5 L47 33.2 L50 18.5 L53 33.2 L58 22.5 L58.6 35.4 L67.8 26.5 C64.4 33 62.5 40 61.5 47.5 Z" ${F}/>` +
      `<circle cx="32" cy="25.5" r="3.2" ${F}/><circle cx="42" cy="21" r="3.2" ${F}/><circle cx="58" cy="21" r="3.2" ${F}/><circle cx="68" cy="25.5" r="3.2" ${F}/>` +
      `<circle cx="50" cy="15.5" r="4" ${F}/>` +
      `<path d="M39.6 42.5 H60.4" ${LN}/>` +
      base(31) +
      glare(`<path d="M37.4 30 C39.2 34.5 40 39 40.2 44.5 L42.8 44.3 C42.6 38.8 42 34.6 40.4 31.6 Z"/>` +
        `<path d="M44.4 58 C44.2 64 42.4 69 39.2 72.5 H42.8 C45.6 69 47.2 64 47.4 58 Z"/>` +
        `<ellipse cx="48.6" cy="14.2" rx="1.3" ry="1.7"/>` +
        `<path d="M22 82 H38 V84.2 H22 Z"/>`),

    K:
      `<path d="M44 52 H56 C56 62 59.8 70 66.5 75.5 H33.5 C40.2 70 44 62 44 52 Z" ${F}/>` +
      collar(52.5, 11, 2.8) +
      collar(48, 14, 3.4) +
      `<path d="M47.6 4.5 H52.4 V9 H57 V13.6 H52.4 V20 H47.6 V13.6 H43 V9 H47.6 Z" ${F}/>` +
      `<path d="M35.5 25 C35.5 21.6 41 19.6 50 19.6 C59 19.6 64.5 21.6 64.5 25 L59.2 46.5 H40.8 Z" ${F}/>` +
      `<path d="M36.5 25.5 C40 27.6 60 27.6 63.5 25.5" ${LN}/>` +
      `<path d="M39.4 40.5 H60.6" ${LN}/>` +
      base(31) +
      glare(`<path d="M38.8 28.5 C40.2 33 41.2 37 41.8 39.6 L44.6 39.6 C44.2 36.4 43.4 32.4 42.2 28.8 Z"/>` +
        `<path d="M44.2 57 C44 63.5 42.2 69 39.2 72.5 H42.8 C45.6 69 47.2 63.5 47.4 57 Z"/>` +
        `<path d="M48.4 6 H49.8 V18.6 H48.4 Z"/>` +
        `<path d="M22 82 H38 V84.2 H22 Z"/>`),

    N:
      `<path d="M33.5 75.5 C33 66 37 59.5 44 53.5 C41.5 52.6 38 54.2 33.5 56.8 C30.5 58.6 27.4 59.5 24.6 58.4 C21.4 57.2 20.2 54 21.6 50.4 C24.2 44 29.6 36.4 34.4 30.4 C37 27.2 39.6 24.6 42.6 22.6 L43.8 11.6 L50 18.6 L54.4 13 L56.6 20.4 C66.4 25.4 72.6 36 73.2 49 C73.6 59 71.4 68 69.6 75.5 Z" ${F}/>` +
      // yolli (mane) chiziqlari
      `<path d="M57.2 21.5 C63.5 27 67.6 35.5 68.4 46 C69 55 67.8 64 66.4 72" ${LN}/>` +
      `<path d="M61.8 27 L65.4 25.6 M65.2 33 L69.2 32.2 M67.4 40 L71.4 40 M68.2 47.4 L72.2 48.2 M68 55 L71.8 56.4 M67.2 62.4 L70.8 64.2" ${LN} stroke-width="1.5"/>` +
      // ko'z, burun teshigi, og'iz, yonoq
      `<path d="M37.2 33.6 C39.4 31 43 30.6 45.4 32 C43.4 35 40 35.8 37.2 33.6 Z" ${S}/>` +
      `<ellipse cx="25.6" cy="50.4" rx="1.6" ry="2.2" transform="rotate(30 25.6 50.4)" ${S}/>` +
      `<path d="M22.6 55.4 C25.4 56 27.8 55.4 29.6 53.8" ${LN} stroke-width="1.4"/>` +
      `<path d="M44 53.5 C48.6 49.6 50 43.6 47.6 38.4" ${LN} stroke-width="1.5"/>` +
      `<rect x="33" y="70.5" width="38" height="5.5" rx="2.75" ${F}/>` +
      base(31) +
      glare(`<path d="M41.4 25.4 C36.4 30.2 30.8 38 27 44.6 L29.8 45.8 C33.4 39.6 38.8 32.2 43.4 27.6 Z"/>` +
        `<path d="M38 61.5 C36.8 64.8 36.3 67.6 36.3 70 H39.4 C39.6 67.6 40.2 65 41.4 62.2 Z"/>` +
        `<path d="M22 82 H38 V84.2 H22 Z"/>`),
  };

  const defs = `<defs>
    <linearGradient id="g3w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eeede8"/><stop offset=".22" stop-color="#ffffff"/><stop offset=".55" stop-color="#e9e7e1"/><stop offset="1" stop-color="#b9b6ae"/></linearGradient>
    <linearGradient id="g3b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c2c2c"/><stop offset=".22" stop-color="#5a5a5a"/><stop offset=".55" stop-color="#1b1b1b"/><stop offset="1" stop-color="#050505"/></linearGradient>
    <linearGradient id="g3h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
  </defs>`;
  // Har bir rang uchun alohida belgi (rang to'g'ridan-to'g'ri yozilgan).
  // Ba'zi brauzerlar CSS o'zgaruvchisi ichidagi url(#...) ni o'qimaydi — shunda qora figuralar oq chiqardi.
  const colorize = (str, c) => str
    .split('var(--g-fill, url(#g3w))').join(c === 'w' ? 'url(#g3w)' : 'url(#g3b)')
    .split('var(--g-stroke, #1a1a1a)').join(c === 'w' ? '#1a1a1a' : '#9a9a9a')
    .split('var(--g-shine, .6)').join(c === 'w' ? '.6' : '.35');
  const sym = (id, body) => `<symbol id="${id}" viewBox="0 0 100 100">${body}</symbol>`;
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${defs}${Object.keys(P).map((k) => sym('g-' + k, P[k]) + sym('g-w-' + k, colorize(P[k], 'w')) + sym('g-b-' + k, colorize(P[k], 'b'))).join('')}</svg>`;
  function inject() {
    if (document.getElementById('g-K')) return;
    const d = document.createElement('div');
    d.innerHTML = sprite;
    document.body.prepend(d.firstChild);
  }
  if (document.body) inject(); else document.addEventListener('DOMContentLoaded', inject);
  // Mustaqil SVG (gradientlar sprite ichida, shuning uchun sprite yuklangan bo'lishi kerak)
  window.piece3dSvg = (t, color, extra) => `<svg viewBox="0 0 100 100" class="pcs3 ${color}" ${extra || ''}>${colorize(P[t], color)}</svg>`;
  window.PIECE3D_PATHS = P;
})();
