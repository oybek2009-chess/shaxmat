// Ko'p tillilik: ekranda chiqadigan o'zbekcha matnni tanlangan tilga almashtiradi.
// Lug'at: lang/<til>.js  ->  window.I18N_DICT = { "o'zbekcha matn": "tarjima", "{0} ta masala": "{0} puzzles", ... }
// O'zbekcha (kirill) — lotin yozuvidan avtomatik o'giriladi.
(function () {
  'use strict';
  const LANGS = [
    ['uz', 'O‘zbekcha', '🇺🇿'], ['uz-cyrl', 'Ўзбекча', '🇺🇿'], ['ru', 'Русский', '🇷🇺'], ['en', 'English', '🇬🇧'],
    ['kk', 'Қазақша', '🇰🇿'], ['ky', 'Кыргызча', '🇰🇬'], ['tg', 'Тоҷикӣ', '🇹🇯'], ['tr', 'Türkçe', '🇹🇷'],
    ['es', 'Español', '🇪🇸'], ['fr', 'Français', '🇫🇷'], ['de', 'Deutsch', '🇩🇪'], ['zh', '中文', '🇨🇳'],
    ['ko', '한국어', '🇰🇷'], ['ja', '日本語', '🇯🇵'],
  ];
  const CODES = LANGS.map((l) => l[0]);
  const KEY = 'gm_lang';

  function detect() {
    let code = '';
    try {
      // Telegram Mini App: foydalanuvchi tili manzil ichida keladi
      const h = new URLSearchParams(location.hash.slice(1)).get('tgWebAppData');
      if (h) { const u = JSON.parse(new URLSearchParams(h).get('user') || '{}'); code = u.language_code || ''; }
    } catch (e) { /* */ }
    if (!code) code = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    code = code.toLowerCase();
    if (!code || code.startsWith('uz')) return code.includes('cyrl') ? 'uz-cyrl' : 'uz';
    const base = code.split('-')[0];
    return CODES.includes(base) ? base : 'en';
  }

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* */ }
  const lang = CODES.includes(saved) ? saved : detect();
  const chosen = CODES.includes(saved);

  const I18N = window.I18N = {
    LANGS, lang, chosen,
    set(code) {
      if (!CODES.includes(code)) return;
      try { localStorage.setItem(KEY, code); } catch (e) { /* */ }
      location.reload();
    },
    t: (s) => s,
  };
  document.documentElement.lang = lang === 'uz-cyrl' ? 'uz-Cyrl' : lang;

  // ---- Til tanlash oynasi ----
  I18N.picker = function (first) {
    const old = document.getElementById('lang-pick');
    if (old) old.remove();
    const d = document.createElement('div');
    d.id = 'lang-pick';
    d.className = 'lang-pick';
    d.setAttribute('data-noi18n', '1');
    d.innerHTML = `<div class="lp-box"><div class="lp-h">🌐 <b>Til · Язык · Language</b>${first ? '' : '<button class="lp-x" aria-label="x">✕</button>'}</div>
      <div class="lp-grid">${LANGS.map(([c, n, f]) => `<button data-l="${c}" class="${c === lang ? 'on' : ''}"><span>${f}</span>${n}</button>`).join('')}</div></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-l]');
      if (b) {
        const c = b.dataset.l;
        if (c === lang && chosen) { d.remove(); return; }
        try { localStorage.setItem(KEY, c); } catch (er) { /* */ }
        if (c === lang) { d.remove(); return; }
        location.reload();
      } else if (e.target.closest('.lp-x') || (e.target === d && !first)) d.remove();
    });
  };
  // birinchi ochilishda: tilni tanlash
  if (!chosen) document.addEventListener('DOMContentLoaded', () => setTimeout(() => I18N.picker(true), 600));
  if (lang === 'uz') return;

  // ---- O'zbek lotin -> kirill ----
  const M = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'с', w: 'в' };
  const KEEP = /^(GM|CHESS|BEK|FIDE|Stockfish|PGN|FEN|Lichess|PeerJS|WebRTC|iPhone|Android|Safari|Chrome|Telegram|MIT|GPL|Chess960|Chess|com|chess|org|Magnus|Carlsen|ELO|Elo|OK|ok|vs|UCI|ECO|WASM|Lite)$/;
  function cyrWord(w) {
    if (KEEP.test(w) || /^[A-Z]{2,}$/.test(w)) return w;
    let out = '';
    for (let i = 0; i < w.length; i++) {
      const c = w[i], lo = c.toLowerCase(), up = c !== lo, nx = (w[i + 1] || '').toLowerCase();
      const cap = (s) => (up ? s.charAt(0).toUpperCase() + s.slice(1) : s);
      if ((lo === 'o' || lo === 'g') && /[ʻ‘’'`]/.test(w[i + 1] || '')) { out += cap(lo === 'o' ? 'ў' : 'ғ'); i++; continue; }
      if (lo === 's' && nx === 'h') { out += cap('ш'); i++; continue; }
      if (lo === 'c' && nx === 'h') { out += cap('ч'); i++; continue; }
      if (lo === 'y' && 'aoue'.includes(nx) && nx) { out += cap({ a: 'я', o: 'ё', u: 'ю', e: 'е' }[nx]); i++; continue; }
      if (lo === 'e' && (i === 0 || /[aeiouʻ‘’'`]/i.test(w[i - 1]))) { out += cap('э'); continue; }
      if (/[ʻʼ‘’'`]/.test(c)) { out += i > 0 ? 'ъ' : c; continue; }
      out += M[lo] ? cap(M[lo]) : c;
    }
    return out;
  }
  // shaxmat yozuvlari (e4, Nf3, O-O, 1-0) va manzillar o'zgarmaydi
  const SAN = /^([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#!?]*|O-O(-O)?[+#]?|[a-h][1-8]?)$/;
  function cyr(text) {
    return text.replace(/https?:\S+|[A-Za-zʻʼ‘’'`]+[0-9A-Za-zʻʼ‘’'`=+#-]*/g, (w) => {
      if (/^https?:/.test(w) || /\d/.test(w) || SAN.test(w)) return w;
      // so'z oxiridagi tutuq belgisi (masalan, iqtibos) — saqlanadi
      const m = /^(.*?)(['‘’`]*)$/.exec(w);
      return cyrWord(m[1]) + m[2];
    });
  }

  // ---- Lug'at ----
  const exact = new Map();
  const pats = [];
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function build(dict) {
    for (const k in dict) {
      const v = dict[k];
      if (!v) continue;
      if (/\{\d+\}/.test(k)) {
        const order = [];
        const src = norm(k).split(/(\{\d+\})/).map((p) => {
          const m = /^\{(\d+)\}$/.exec(p);
          if (m) { order.push(+m[1]); return '(.+?)'; }
          return reEsc(p);
        }).join('');
        const lit = norm(k).split(/\{\d+\}/).sort((a, b) => b.length - a.length)[0];
        pats.push({ re: new RegExp('^' + src + '$'), order, v, lit });
      } else exact.set(norm(k), v);
    }
    pats.sort((a, b) => b.lit.length - a.lit.length);
  }
  function tr(raw) {
    const n = norm(raw);
    if (!n || !/[A-Za-z]/.test(n)) return null;
    if (lang === 'uz-cyrl') { if (n.includes('<')) return null; const c = cyr(n); return c === n ? null : c; }
    let out = exact.get(n);
    if (out === undefined) {
      for (const p of pats) {
        if (p.lit && n.indexOf(p.lit) < 0) continue;
        const m = p.re.exec(n);
        if (!m) continue;
        const vals = {};
        p.order.forEach((idx, i) => { const g = m[i + 1]; vals[idx] = exact.has(g) ? exact.get(g) : g; });
        out = p.v.replace(/\{(\d+)\}/g, (x, d) => (vals[d] !== undefined ? vals[d] : x));
        break;
      }
    }
    if (out === undefined && !deep) {
      deep = true;
      try {
        // "C50 · Oqlar" kabi birlashtirilgan matn: har bo'lagini alohida
        if (n.includes(' · ') || n.includes(' — ')) {
          const j = n.split(/( · | — )/).map((x, i) => { if (i % 2) return x; const r = tr(x); return r === null ? x : r; }).join('');
          if (j !== n) out = j;
        }
        // "♔ Italyan partiyasi", "+20 ball" — boshidagi belgi/raqamsiz
        if (out === undefined) {
          const m = /^([^A-Za-zʻ‘’']+)(.*[A-Za-z].*)$/.exec(n);
          if (m) { const r = tr(m[2]); if (r !== null) out = m[1] + r; }
        }
      } finally { deep = false; }
    }
    return out === undefined ? null : out;
  }
  let deep = false;
  I18N.t = (s) => { const r = tr(String(s)); return r === null ? s : r; };

  // ---- DOM ni kuzatish ----
  const done = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };
  function doText(node) {
    const v = node.nodeValue;
    if (done.get(node) === v) return;
    const p = node.parentNode;
    if (!p || SKIP[p.nodeName] || (p.closest && p.closest('[data-noi18n],.moves,.pgn,.code-big,.fen'))) return;
    const t = tr(v);
    if (t !== null) {
      const lead = /^\s*/.exec(v)[0], trail = /\s*$/.exec(v)[0];
      const nv = lead + t + trail;
      done.set(node, nv);
      if (nv !== v) node.nodeValue = nv;
    } else done.set(node, v);
  }
  function doEl(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v) { const t = tr(v); if (t !== null && t !== v) el.setAttribute(a, t); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    if (root.hasAttribute && (root.hasAttribute('placeholder') || root.hasAttribute('title') || root.hasAttribute('aria-label'))) doEl(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else if (n.hasAttribute('placeholder') || n.hasAttribute('title') || n.hasAttribute('aria-label')) doEl(n);
    }
  }
  function start() {
    walk(document.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doEl(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    if (document.title) document.title = I18N.t(document.title);
  }

  if (lang === 'uz-cyrl') {
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  } else {
    // lug'atni sinxron yuklash (sahifa chizilishidan oldin)
    const me = document.currentScript && document.currentScript.src;
    const v = me && /[?&]v=([^&]+)/.exec(me);
    document.write(`<script src="lang/${lang}.js${v ? '?v=' + v[1] : ''}"><\/script>`);
    document.addEventListener('DOMContentLoaded', () => { build(window.I18N_DICT || {}); start(); });
  }
})();
