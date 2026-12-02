// Shaxmat Akademiyasi — asosiy ilova (premium qora-oq dizayn)
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { Api, CLASSES } = Coach;
  const FIG = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
  const fig = (san) => (san || '').replace(/[KQRBN]/g, (c) => FIG[c]);
  const opp = (c) => (c === 'w' ? 'b' : 'w');
  const sideName = (c) => (c === 'w' ? 'Oq' : 'Qora');
  const view = () => $('#view');
  const ic = (n, s) => window.icon(n, s);
  const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };

  // ---------------- avatar va ramkalar ----------------
  const FRAMES = [
    ['none', "Ramkasiz"], ['neon', 'Neon'], ['gold', 'Oltin'], ['silver', 'Kumush'], ['fire', 'Olov'],
    ['ice', 'Muz'], ['royal', 'Qirollik'], ['rainbow', 'Kamalak'], ['mono', 'Qora-oq'], ['pulse', 'Puls'],
  ];
  function avInner(d) {
    d = d || Store.d;
    return d.avatarImg ? `<img src="${d.avatarImg}" alt="">` : (d.avatar || '🧑');
  }
  function avHtml(cls, d, style) {
    d = d || Store.d;
    return `<div class="ava ${cls || ''} fr-${d.frame || 'none'}" ${style ? `style="${style}"` : ''}>${avInner(d)}</div>`;
  }
  // rasmni kvadrat qilib kesib, kichraytirish (localStorage uchun ~10-20 KB)
  function shrinkImage(file, size) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const s = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }
  window.avHtml = avHtml;

  // ---------------- umumiy UI ----------------
  const UI = {
    toast(title, sub, icon, big) {
      const el = document.createElement('div');
      el.className = 'toast' + (big ? ' big' : '');
      el.innerHTML = `<div class="ti">${icon || '⭐'}</div><div><b>${esc(title)}</b><small>${esc(sub || '')}</small></div>`;
      $('#toasts').appendChild(el);
      setTimeout(() => { el.style.transition = 'opacity .4s, transform .4s'; el.style.opacity = '0'; el.style.transform = 'translateX(40px)'; setTimeout(() => el.remove(), 400); }, big ? 4500 : 2600);
      bellDot();
    },
    refreshSide() {
      const d = Store.d, r = Store.rank();
      $('#me').innerHTML = `${avHtml('online')}<div style="flex:1;min-width:0"><b>${esc(d.name)}</b><small>${r.cur.icon} ${r.cur.short} · ${d.points} ball</small></div>`;
      $('#ava-btn').innerHTML = avHtml('online', d, 'width:44px;height:44px');
    },
    modal(html) {
      const m = $('#modal');
      $('.modal-box', m).innerHTML = html;
      m.classList.remove('hidden');
      return $('.modal-box', m);
    },
    closeModal() { $('#modal').classList.add('hidden'); },
  };
  window.UI = UI;

  function applyTheme() {
    const t = THEMES.find((x) => x.id === Store.d.theme) || THEMES[0];
    document.documentElement.style.setProperty('--light', t.light);
    document.documentElement.style.setProperty('--dark', t.dark);
    document.body.classList.toggle('light', !!Store.d.settings.light);
    $('#theme-btn').innerHTML = ic(Store.d.settings.light ? 'moon' : 'sun');
    const meta = $('meta[name=theme-color]');
    if (meta) meta.content = Store.d.settings.light ? '#f3f3f1' : '#0a0a0a';
  }

  function coachBox(el, cls, title, text, thinking) {
    el.className = 'coach flash' + (cls ? ' c-' + cls : '') + (thinking ? ' thinking' : '');
    const c = CLASSES[cls];
    const badge = c ? `<span class="cico" style="background:${c.color}">${cls === 'best' ? '★' : cls === 'book' ? 'B' : c.icon.length <= 2 ? c.icon : '✓'}</span>` : '';
    el.innerHTML = `<div class="hd">${badge}${esc(title || '')}</div><div>${text || ''}</div>`;
    void el.offsetWidth;
  }

  function renderMoves(el, moves, cur, onClick, startTurn, startFull) {
    let html = '';
    let full = startFull || 1;
    let i = 0;
    const cell = (k) => {
      const m = moves[k];
      if (!m) return '<div></div>';
      const c = m.cls && CLASSES[m.cls];
      const show = c && !['excellent', 'good'].includes(m.cls);
      const badge = show ? `<i style="background:${c.color}">${m.cls === 'best' ? '★' : m.cls === 'book' ? 'B' : c.icon}</i>` : '';
      return `<div class="m${k === cur ? ' cur' : ''}" data-k="${k}">${fig(m.san)} ${badge}</div>`;
    };
    if (startTurn === 'b' && moves.length) { html += `<div class="n">${full}.</div><div class="m muted">…</div>${cell(0)}`; i = 1; full++; }
    for (; i < moves.length; i += 2) { html += `<div class="n">${full}.</div>${cell(i)}${cell(i + 1)}`; full++; }
    el.innerHTML = html || '<div class="muted small" style="grid-column:1/-1;padding:10px">Hali yurish yo‘q</div>';
    $$('.m[data-k]', el).forEach((x) => x.addEventListener('click', () => onClick && onClick(+x.dataset.k)));
    const c = $('.m.cur', el);
    if (c) c.scrollIntoView({ block: 'nearest' });
  }

  function evalBar(el, score, turn, orient) {
    if (!el) return;
    const cp = score ? Coach.scoreCp(score) * (turn === 'w' ? 1 : -1) : 0;
    const pct = Coach.winPct(cp);
    el.classList.toggle('flip', orient === 'b');
    el.innerHTML = `<div class="w" style="height:${pct}%"></div><span style="${(orient === 'b') === (cp >= 0) ? 'top:5px;color:#ddd' : 'bottom:5px;color:#222'}">${Coach.fmtScore(score, turn).replace('+', '')}</span>`;
  }

  function miniBoard(el, fen, orient, c960) {
    const b = new Board(el, { movable: null, coords: false, orientation: orient || 'w' });
    b.setChess(new Chess(fen, { chess960: c960 }));
    return b;
  }

  function lineChart(values, opts) {
    opts = opts || {};
    const W = 600, H = opts.h || 160;
    if (values.length < 2) return `<div class="empty small">${opts.empty || "Ma'lumot yetarli emas"}</div>`;
    const mn = Math.min(...values) - (opts.pad || 20), mx = Math.max(...values) + (opts.pad || 20);
    const pts = values.map((v, i) => [(i / (values.length - 1)) * (W - 50) + 40, H - 18 - ((v - mn) / (mx - mn || 1)) * (H - 40)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const last = pts[pts.length - 1];
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px;display:block">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3].map((k) => `<line x1="40" x2="${W - 10}" y1="${22 + k * ((H - 40) / 3)}" y2="${22 + k * ((H - 40) / 3)}" stroke="var(--line)" stroke-dasharray="3 5"/>`).join('')}
      <text x="0" y="26" fill="var(--muted)" font-size="12">${Math.round(mx)}</text><text x="0" y="${H - 14}" fill="var(--muted)" font-size="12">${Math.round(mn)}</text>
      <path d="${d} L${last[0]} ${H - 18} L40 ${H - 18} Z" fill="url(#${id})"/>
      <path d="${d}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 6px rgba(46,232,111,.5))"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="6" fill="var(--accent)" stroke="var(--card)" stroke-width="3"/>
      <rect x="${last[0] - 26}" y="${Math.max(0, last[1] - 34)}" width="52" height="22" rx="6" fill="var(--card3)"/><text x="${last[0]}" y="${Math.max(0, last[1] - 34) + 15}" fill="var(--text)" font-size="12.5" font-weight="700" text-anchor="middle">${Math.round(values[values.length - 1])}</text>
    </svg>`;
  }

  function evalGraph(values, cur) {
    const n = values.length;
    if (n < 2) return '';
    const W = 600, H = 110;
    const y = (cp) => H - (Coach.winPct(cp) / 100) * H;
    const pts = values.map((v, i) => `${(i / (n - 1)) * W},${y(v)}`).join(' ');
    const cx = cur >= 0 ? (cur / (n - 1)) * W : -10;
    return `<svg class="graph" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><rect width="${W}" height="${H}" fill="#1f1f1f"/>
      <polygon points="0,${H} ${pts} ${W},${H}" fill="#ededea"/><line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="#888" stroke-dasharray="4 4"/>
      <line x1="${cx}" y1="0" x2="${cx}" y2="${H}" stroke="#2ee86f" stroke-width="3"/></svg>`;
  }

  function donut(parts) {
    const total = parts.reduce((s, p) => s + p.v, 0) || 1;
    let a = -Math.PI / 2;
    const R = 52, r = 34, cx = 64, cy = 64;
    let out = '';
    for (const p of parts) {
      if (!p.v) continue;
      const b = a + (p.v / total) * Math.PI * 2 - 0.0001;
      const large = b - a > Math.PI ? 1 : 0;
      const P = (ang, rad) => `${cx + rad * Math.cos(ang)} ${cy + rad * Math.sin(ang)}`;
      out += `<path d="M${P(a, R)} A${R} ${R} 0 ${large} 1 ${P(b, R)} L${P(b, r)} A${r} ${r} 0 ${large} 0 ${P(a, r)} Z" fill="${p.c}"/>`;
      a = b;
    }
    if (!out) out = `<circle cx="64" cy="64" r="43" fill="none" stroke="var(--card3)" stroke-width="18"/>`;
    return `<svg viewBox="0 0 128 128" width="128" height="128">${out}</svg>`;
  }

  // ---------------- hero rasmlari (figuralardan) ----------------
  function heroArt(kind) {
    const P = (t, col, style, cls) => `<div class="pc-big ${col === 'b' ? 'k' : 'w'} ${cls || ''}" style="${style}">${pieceSvg(t, col)}</div>`;
    const floor = '<div class="floor"></div><div class="beam"></div>';
    switch (kind) {
      case 'knight': return floor + P('N', 'w', 'right:12%;height:96%;width:46%') + P('P', 'b', 'right:52%;height:42%;width:22%', 'dim') + P('B', 'b', 'right:-4%;height:58%;width:28%', 'dim');
      case 'queen': return floor + P('Q', 'b', 'right:16%;height:98%;width:44%') + P('P', 'w', 'right:56%;height:40%;width:20%', 'dim') + P('R', 'w', 'right:-2%;height:55%;width:26%', 'dim');
      case 'rook': return floor + P('R', 'b', 'right:18%;height:88%;width:40%') + P('N', 'w', 'right:52%;height:50%;width:26%', 'dim') + P('P', 'b', 'right:0;height:44%;width:20%', 'dim');
      case 'bishop': return floor + P('B', 'w', 'right:18%;height:94%;width:40%') + P('K', 'b', 'right:-4%;height:66%;width:30%', 'dim') + P('P', 'w', 'right:52%;height:40%;width:20%', 'dim');
      default: return floor + P('K', 'b', 'right:16%;height:104%;width:44%') + P('P', 'b', 'right:52%;height:44%;width:22%', 'dim') + P('P', 'b', 'right:-2%;height:50%;width:24%', 'dim') + P('Q', 'w', 'right:62%;height:36%;width:18%', 'dim');
    }
  }
  function hero(o) {
    return `<section class="hero ${o.sm ? 'sm' : ''}" ${o.id ? `id="${o.id}"` : ''}>
      <div class="hero-art">${heroArt(o.art)}</div>
      <div class="hero-txt"><h1>${o.title}</h1>${o.sub ? `<p>${o.sub}</p>` : ''}${o.cta ? `<button class="btn ${o.ctaWhite ? 'white' : 'pri'} big" data-hero-go="${o.cta.go}" ${o.cta.arg ? `data-arg="${esc(o.cta.arg)}"` : ''}>${esc(o.cta.label)} ${ic('arrow', 18)}</button>` : ''}</div>
      ${o.badge ? `<span class="chip hero-badge">${o.badge}</span>` : ''}
    </section>`;
  }
  function wireHero(root) {
    $$('[data-hero-go]', root || view()).forEach((b) => b.addEventListener('click', () => {
      const g = b.dataset.heroGo;
      if (g.startsWith('#')) { const t = $(g); if (t) t.scrollIntoView({ behavior: 'smooth' }); return; }
      go(g, b.dataset.arg || undefined);
    }));
  }

  // ---------------- navigatsiya ----------------
  const NAV = [
    ['home', 'home', 'Bosh sahifa'], ['openings', 'book', 'Debyutlar'], ['play', 'play', "O'ynash"], ['online', 'users', "Onlayn o'yin"], ['puzzles', 'puzzle', 'Masalalar'],
    ['masters', 'crown', 'GM partiyalari'], ['analysis', 'analysis', 'Tahlil'], ['stats', 'stats', 'Statistika'], ['chesscom', 'globe', 'Chess.com'],
    ['profile', 'trophy', 'Profil va yutuqlar'], ['settings', 'settings', 'Sozlamalar'],
  ];
  const TABS = [['home', 'home', 'Bosh'], ['openings', 'book', 'Debyut'], ['play', 'play', "O'ynash"], ['puzzles', 'puzzle', 'Masala'], ['_menu', 'menu', "Ko'proq"]];
  let cleanup = [];
  function onCleanup(fn) { cleanup.push(fn); }
  let current = 'home';
  function go(v, arg) {
    cleanup.forEach((f) => { try { f(); } catch (e) { /* */ } });
    cleanup = [];
    UI.closeModal();
    document.body.classList.remove('drawer');
    $('#bell-panel').classList.add('hidden');
    const navKey = { opening: 'openings', game: 'play', puzzle: 'puzzles', master: 'masters' }[v] || v;
    current = navKey;
    $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.v === navKey));
    $$('#tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.v === navKey || (a.dataset.v === '_menu' && !TABS.some((t) => t[0] === navKey))));
    view().scrollTop = 0;
    (Views[v] || Views.home)(arg);
    wireHero();
  }
  window.go = go;

  function keys(handler) {
    const h = (e) => { if (e.target.closest('input,textarea')) return; handler(e); };
    window.addEventListener('keydown', h);
    onCleanup(() => window.removeEventListener('keydown', h));
  }

  const TIPS = [
    "Debyutda uchta asosiy qoida: markazni egallang, figuralarni rivojlantiring, rokirovka qiling.",
    "Har bir yurishdan oldin so'rang: raqib nima qilmoqchi? Uning oxirgi yurishi nimaga tahdid qiladi?",
    "Himoyasiz qolgan figuralar — xatolarning eng ko'p uchraydigan sababi. Har yurishdan keyin tekshiring!",
    "Avval shoh berish, olish va tahdidlarni ko'rib chiqing — kuchli o'yinchilar shunday o'ylaydi.",
    "Kuniga 10 ta masala yechish — reytingni oshirishning eng tez yo'li.",
    "Mag'lubiyatdan keyin partiyani tahlil qiling. Eng ko'p narsani xatolardan o'rganamiz.",
    "Endshpilda shoh kuchli figura — uni markazga olib chiqing!",
    "Ruhlarni ochiq yo'llarga qo'ying, ular u yerda eng kuchli.",
    "Farzinni erta chiqarmang — raqib uni quvib, vaqt yutadi.",
    "Grossmeysterlar ham bir kunda bo'lmagan. Har kuni oz-ozdan mashq qiling!",
  ];

  // ================= MASALALAR BANKI =================
  let PZ = null;
  function puzzleBank() {
    if (PZ) return PZ;
    const list = [];
    const hr = { 1: [430, 820], 2: [980, 1320], 3: [1580, 1720] };
    const byLvl = { 1: 0, 2: 0, 3: 0 };
    const cnt = { 1: PUZZLES.filter((p) => p.level === 1).length, 2: PUZZLES.filter((p) => p.level === 2).length, 3: PUZZLES.filter((p) => p.level === 3).length };
    for (const p of PUZZLES) {
      try {
        let g, last = null;
        if (p.fen) g = new Chess(p.fen);
        else { g = new Chess(); let m; for (const s of p.moves.split(' ')) m = g.move(s); last = m.uci; }
        const fen = g.fen();
        const sol = [];
        for (const s of p.solution.split(' ')) { const m = g.move(s); sol.push(m.uci); }
        const [a, b] = hr[p.level];
        const r = Math.round(a + ((b - a) * byLvl[p.level]++) / Math.max(1, cnt[p.level] - 1));
        list.push({ id: p.id, fen, last, sol, mate: p.mate || 0, r, title: p.title, theme: p.theme, hint: p.hint, explain: p.explain });
      } catch (e) { /* noto'g'ri masala o'tkazib yuboriladi */ }
    }
    for (const p of (window.PUZZLE_BANK || [])) list.push({ id: 'g:' + p.f, fen: p.f, last: p.l, sol: p.s, mate: p.m || 0, r: p.r });
    list.sort((a, b) => a.r - b.r);
    PZ = list;
    return list;
  }
  const STAGES = ['Boshlang‘ich', 'Havaskor', '3-razryad', '2-razryad', '1-razryad', 'Usta nomzodi', 'FIDE ustasi', 'Xalqaro usta', 'Grossmeyster', 'Super GM', 'Afsona', 'Chempion', 'Daho'];
  const STAGE = 20;
  function pzTheme(p) {
    if (p.theme) return p.theme;
    if (p.mate) return `${p.mate} yurishda mot`;
    try {
      const g = new Chess(p.fen);
      const m = g.move(p.sol[0]);
      if (m.promo) return 'Piyoda aylantirish';
      const b = g.board, enemy = opp(m.color);
      let hit = 0;
      for (let i = 0; i < 64; i++) {
        const x = b[i];
        if (x && Chess.colorOf(x) === enemy && (Chess.typeOf(x) === 'K' || VAL[Chess.typeOf(x)] >= 3) && Chess.attackersOf(b, i, m.color).includes(m.to)) hit++;
      }
      if (hit >= 2) return 'Vilka (ikki tomonlama hujum)';
      if (m.captured) return 'Material yutish';
      if (m.check) return 'Shoh bilan hujum';
      return 'Tinch zarba';
    } catch (e) { return 'Taktika'; }
  }
  function pzPoints(p) { return 10 + Math.round(p.r / 100); }

  const Views = {};

  // ================= BOSH SAHIFA =================
  Views.home = function () {
    const d = Store.d, r = Store.rank();
    const bank = puzzleBank();
    const solved = Object.keys(d.puzzles.solved).length;
    const withAcc = d.games.filter((g) => g.acc !== null && g.acc !== undefined);
    const acc = withAcc.length ? Math.round(withAcc.reduce((s, g) => s + g.acc, 0) / withAcc.length) + '%' : '—';
    const slides = [
      { title: 'Shaxmatdagi<br>cheksiz <em>imkoniyatlar</em>', sub: "O'z darajangizni oshiring va eng yaxshi o'yinchilar qatoriga qo'shiling!", cta: { label: 'Boshlash', go: 'play' }, art: 'king' },
      { title: 'Har kuni <em>masala</em><br>yeching', sub: `${bank.length} ta masala oddiydan murakkabga. Har daraja — yangi qadam GM sari.`, cta: { label: 'Masalaga o‘tish', go: 'puzzle' }, art: 'knight' },
      { title: 'Debyutlarni<br><em>yoddan</em> biling', sub: `${OPENINGS.length} ta debyut o'zbekcha izohlar bilan. Avval o'rganing, keyin mashq qiling.`, cta: { label: 'Debyutlar', go: 'openings' }, art: 'queen' },
    ];
    const ladder = r.next ? `${r.next.pts - d.points} ball → ${r.next.short}` : 'Eng yuqori unvon!';
    const hist = d.puzzles.hist.map((h) => h.r);
    const games = d.games.slice(0, 4);
    const unlockedThemes = THEMES.slice(0, 5);
    const achShow = ACH.slice().sort((a, b) => (d.ach[b.id] ? 1 : 0) - (d.ach[a.id] ? 1 : 0)).slice(0, 4);
    view().innerHTML = `
      <div class="home-top">
        <div style="position:relative">${hero(Object.assign({ id: 'hero1', badge: '♙ Shaxmat Akademiyasi' }, slides[0], { ctaWhite: true }))}<div class="hero-dots">${slides.map((s, i) => `<i data-s="${i}" class="${i ? '' : 'on'}"></i>`).join('')}</div></div>
        <div class="card pcard">
          <span class="crown-bg">${ic('crown', 120)}</span>
          <div class="row" style="gap:16px;flex-wrap:nowrap">
            ${avHtml('big online')}
            <div style="min-width:0"><span class="tag">${r.cur.short}</span><h2 style="margin:8px 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.name)}</h2><div class="small" style="color:var(--gold)">👑 ${d.points} ball</div></div>
          </div>
          <div style="margin-top:18px"><div class="bar"><div style="width:${Math.round(r.prog * 100)}%"></div></div><div class="small muted" style="margin-top:6px">${ladder}</div></div>
          <div class="row3"><div><b>${Math.round(d.puzzles.rating)}</b><span>Masala</span></div><div><b>${solved}/${bank.length}</b><span>Yechildi</span></div><div><b>${acc}</b><span>Aniqlik</span></div></div>
        </div>
      </div>
      <div class="home-grid">
        <div class="card"><h3>${ic('analysis')} Statistika <span class="more" data-go="stats">Batafsil ${ic('arrow', 14)}</span></h3>${lineChart(hist, { empty: 'Masala yeching — reyting grafigi shu yerda paydo bo‘ladi.' })}</div>
        <div class="card"><h3>${ic('trophy')} Oxirgi partiyalar <span class="more" data-go="stats">Barcha ${ic('arrow', 14)}</span></h3>
          <div class="glist">${games.length ? games.map((g, i) => gameRow(g, i)).join('') : `<div class="empty small">${ic('pawn', 34)}Hali partiya o‘ynalmagan.<br><br><button class="btn sm pri" data-go="play">Birinchi partiya</button></div>`}</div></div>
        <div class="card"><h3>${ic('bolt')} Tez o‘tish</h3>
          <div class="qtiles">
            <div class="qtile" data-quick="3,2">${ic('bolt', 22)}<b>Blits</b><small>3+2</small></div>
            <div class="qtile" data-quick="1,0">${ic('timer', 22)}<b>Bullet</b><small>1+0</small></div>
            <div class="qtile" data-quick="10,0">${ic('crown', 22)}<b>Rapid</b><small>10+0</small></div>
            <div class="qtile" data-quick="30,0">${ic('hourglass', 22)}<b>Klassik</b><small>30+0</small></div>
            <div class="qtile" data-go="puzzle">${ic('puzzle', 22)}<b>Masalalar</b><small>Daraja ${Math.min(bank.length, (d.puzzles.idx || 0) + 1)}</small></div>
            <div class="qtile" data-go="analysis">${ic('analysis', 22)}<b>Tahlil</b><small>Stockfish</small></div>
          </div></div>
      </div>
      <div class="home-grid2">
        <div class="card"><h3>${ic('grid')} Taxta mavzusi <span class="more" data-go="profile">Barcha ${ic('arrow', 14)}</span></h3>
          <div class="thm-row">${unlockedThemes.map(themeTile).join('')}</div></div>
        <div class="card"><h3>${ic('trophy')} Yutuqlar (${Object.keys(d.ach).length}/${ACH.length}) <span class="more" data-go="profile">Barcha ${ic('arrow', 14)}</span></h3>
          <div class="badges">${achShow.map((a) => `<div class="badge-i ${d.ach[a.id] ? 'got' : ''}"><div class="hex">${a.icon}</div>${esc(a.name)}</div>`).join('')}</div></div>
        <div class="card promo"><div class="pc-promo">${pieceSvg('K', 'b')}</div>
          <h2 style="max-width:62%;margin-bottom:8px">Kun maslahati</h2><p class="small muted" style="max-width:64%;line-height:1.5;margin:0 0 14px">${TIPS[new Date().getDate() % TIPS.length]}</p>
          <button class="btn white sm" data-go="openings">O‘rganish ${ic('arrow', 14)}</button></div>
      </div>`;
    wireThemes(view());
    wireCommon();
    // karusel
    let si = 0;
    const show = (i) => {
      si = i;
      const host = $('#hero1');
      if (!host) return;
      host.outerHTML = hero(Object.assign({ id: 'hero1', badge: '♙ Shaxmat Akademiyasi', ctaWhite: true }, slides[i]));
      $$('.hero-dots i').forEach((x, k) => x.classList.toggle('on', k === i));
      wireHero();
    };
    $$('.hero-dots i').forEach((x) => x.addEventListener('click', () => show(+x.dataset.s)));
    const iv = setInterval(() => show((si + 1) % slides.length), 7000);
    onCleanup(() => clearInterval(iv));
  };

  function gameRow(g, i) {
    const modeN = { standard: 'Standart', c960: 'Chess960', handicap: 'Fora', local: '2 o‘yinchi', online: 'Onlayn' };
    const res = g.mode === 'local' ? `<span class="res-d">${g.result}</span>` : g.result === 'w' ? '<span class="res-w">G‘alaba</span>' : g.result === 'l' ? '<span class="res-l">Mag‘lubiyat</span>' : '<span class="res-d">Durang</span>';
    const vs = g.mode === 'local' ? 'Do‘st bilan' : g.mode === 'online' ? (g.opp || 'Raqib') : `Stockfish ${g.level}`;
    return `<div class="gi" data-gi="${i}"><span class="gico">${pieceSvg('K', g.color === 'b' ? 'b' : 'w')}</span>${res}<span class="muted small hide-m">vs</span><span>${esc(vs)}</span><span class="muted small hide-m">${modeN[g.mode] || ''}</span><span class="date">${new Date(g.t).toLocaleDateString()}</span></div>`;
  }
  function themeTile(t) {
    const d = Store.d;
    return `<div class="thm ${d.theme === t.id ? 'on' : ''}" data-t="${t.id}"><div class="sw">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<div style="background:${(i + Math.floor(i / 4)) % 2 ? t.dark : t.light}"></div>`).join('')}</div><b>${t.name}</b></div>`;
  }
  function wireThemes(root) {
    $$('.thm', root).forEach((el) => el.onclick = () => {
      const t = THEMES.find((x) => x.id === el.dataset.t);
      Store.d.theme = t.id; Store.save(); applyTheme();
      $$('.thm', root).forEach((x) => x.classList.toggle('on', x === el));
    });
  }
  function wireCommon() {
    $$('[data-go]', view()).forEach((el) => el.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = el.dataset.go;
      if (t.startsWith('#')) { const x = $(t); if (x) x.scrollIntoView({ behavior: 'smooth' }); return; }
      go(t, el.dataset.arg || undefined);
    }));
    $$('[data-quick]', view()).forEach((el) => el.addEventListener('click', () => {
      const [t, inc] = el.dataset.quick.split(',').map(Number);
      go('game', Object.assign({}, playCfg, { mode: 'standard', time: t, inc }));
    }));
    $$('[data-gi]', view()).forEach((el) => el.addEventListener('click', () => {
      const g = Store.d.games[+el.dataset.gi];
      if (g) go('analysis', { pgn: g.pgn, orient: g.mode === 'local' ? 'w' : g.color });
    }));
  }

  // ================= DEBYUTLAR =================
  function opCat(o) {
    const m0 = o.moves[0] && o.moves[0].san, m1 = o.moves[1] && o.moves[1].san;
    const cats = [];
    if (/gambit/i.test(o.eng) || /gambit/i.test(o.name)) cats.push('gambit');
    if (m0 === 'e4' && m1 === 'e5') cats.push('ochiq');
    else if (m0 === 'e4') cats.push('yarim');
    else cats.push('yopiq');
    return cats;
  }
  let opFilter = 'all';
  Views.openings = function (tab) {
    if (tab) opFilter = tab;
    const filters = [['all', 'Barchasi'], ['w', '♔ Oqlar uchun'], ['b', '♚ Qoralar uchun'], ['ochiq', 'Ochiq'], ['yarim', 'Yarim ochiq'], ['yopiq', 'Yopiq'], ['gambit', 'Gambitlar']];
    const mastered = Object.values(Store.d.openings).filter((o) => o.perfect).length;
    view().innerHTML = `
      ${hero({ title: 'Debyutlar', sub: `Eng mashhur ${OPENINGS.length} ta debyutni o'rganing va o'z repertuaringizni yarating! O'zlashtirildi: ${mastered}/${OPENINGS.length}`, cta: { label: "Ko'rish", go: '#oplist' }, art: 'queen', sm: true })}
      <div class="chips" id="opf">${filters.map(([k, n]) => `<button data-f="${k}" class="${opFilter === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="grid g4" id="oplist"></div>`;
    $$('#opf button').forEach((b) => b.addEventListener('click', () => { opFilter = b.dataset.f; $$('#opf button').forEach((x) => x.classList.toggle('on', x === b)); fill(); }));
    function fill() {
      const box = $('#oplist');
      box.innerHTML = '';
      const list = OPENINGS.filter((o) => opFilter === 'all' || o.side === opFilter || opCat(o).includes(opFilter));
      for (const o of list) {
        const st = Store.d.openings[o.id] || {};
        const el = document.createElement('div');
        el.className = 'card op-card';
        el.innerHTML = `<div class="mini"></div>
          <h3>${esc(o.name)}</h3><div class="eco">${esc(o.eco)} · ${o.side === 'w' ? 'Oqlar' : 'Qoralar'}</div>
          <p>${esc(o.desc)}</p>
          <div class="foot"><span class="stars">${ic('star', 14)} ${(4 + o.level * 0.3).toFixed(1)}</span>${st.perfect ? `<span class="done-mark">${ic('check', 14)} O‘zlashtirildi</span>` : st.tries ? `<span class="muted small">${st.tries}x mashq</span>` : '<span class="chip">Yangi</span>'}</div>
          <span class="play-ic">${ic('play', 16)}</span>`;
        box.appendChild(el);
        const g = new Chess();
        for (const m of o.moves) if (!g.move(m.san)) break;
        miniBoard($('.mini', el), g.fen(), o.side);
        el.addEventListener('click', () => go('opening', o.id));
      }
    }
    fill();
  };

  Views.opening = function (id) {
    const o = OPENINGS.find((x) => x.id === id);
    if (!o) return go('openings');
    let mode = 'learn';
    let g, idx, errors, tries, busy, finished;
    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Debyutlar</button><h2 style="margin:0">${esc(o.name)}</h2><span class="chip">${esc(o.eco)}</span><span class="chip on">${o.side === 'w' ? '♔ Oqlar' : '♚ Qoralar'}</span></div>
      <div class="play">
        <div class="board-col"><div class="board-area" id="bd"></div></div>
        <div class="panel">
          <div class="seg" id="mseg"><button data-m="learn" class="on g">${ic('eye', 16)} O‘rganish</button><button data-m="practice">${ic('target', 16)} Mashq</button></div>
          <div class="coach" id="coach"></div>
          <div class="ctrl" id="lnav"><button class="btn" data-n="first">${ic('first')}</button><button class="btn" data-n="prev">${ic('prev')}</button><button class="btn pri" data-n="next">${ic('next')}</button><button class="btn" data-n="last">${ic('last')}</button></div>
          <div class="moves" id="mv"></div>
          <div class="card"><h3>${ic('bulb', 18)} G'oyalar</h3><ul class="ideas">${o.ideas.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <h3 style="margin-top:14px">${ic('shield', 18)} Ko'p uchraydigan xatolar</h3><ul class="ideas">${(o.mistakes || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="row"><button class="btn" id="cont">${ic('cpu', 16)} Stockfish bilan davom ettirish</button><button class="btn" id="flip">${ic('flip', 16)}</button></div>
        </div>
      </div>`;
    $('#back').addEventListener('click', () => go('openings'));
    const board = new Board($('#bd'), { orientation: o.side, movable: null });
    board.onMove = (mv) => userMove(mv);
    const coach = $('#coach');
    $('#flip').addEventListener('click', () => board.flip());
    $('#cont').addEventListener('click', () => go('game', { mode: 'standard', color: o.side, level: 2, coach: true, fen: g.fen(), title: o.name }));

    function show() {
      board.setChess(g);
      const h = g.history();
      board.lastMove = h[h.length - 1] || null;
      board.render(true);
      renderMoves($('#mv'), o.moves.slice(0, idx).map((m) => ({ san: m.san, cls: 'book' })), idx - 1, mode === 'learn' ? (k) => jump(k + 1) : null);
    }
    function jump(k) {
      g = new Chess();
      for (let i = 0; i < k; i++) g.move(o.moves[i].san);
      idx = k;
      show();
      const nx = o.moves[idx];
      if (nx) { const t = new Chess(g.fen()); const m = t.move(nx.san); board.setArrows(m ? [{ from: m.from, to: m.to, color: 'g' }] : []); } else board.setArrows([]);
      if (idx === 0) coachBox(coach, 'book', o.name, `${esc(o.desc)}<div class="tip">▶ tugmasi yoki → klavishi bilan yurishlarni ko'ring.</div>`);
      else {
        const m = o.moves[idx - 1];
        const who = (idx - 1) % 2 === 0 ? 'w' : 'b';
        coachBox(coach, 'book', `${Math.floor((idx + 1) / 2)}${who === 'w' ? '.' : '...'} ${fig(m.san)} ${who === o.side ? '(siz)' : '(raqib)'}`, esc(m.c) + (idx === o.moves.length ? '<div class="tip">Asosiy yo‘l tugadi. Endi "Mashq" rejimida yoddan o‘ynab ko‘ring!</div>' : ''));
      }
    }
    function startLearn() { mode = 'learn'; board.movable = null; $('#lnav').classList.remove('hidden'); jump(0); }
    function startPractice() {
      mode = 'practice'; board.movable = o.side; board.setArrows([]);
      $('#lnav').classList.add('hidden');
      g = new Chess(); idx = 0; errors = 0; tries = 0; busy = false; finished = false;
      show();
      coachBox(coach, null, 'Mashq boshlandi', `Siz ${o.side === 'w' ? 'oqlar' : 'qoralar'} bilan o'ynaysiz. Debyutning asosiy yo'lini yoddan yuring.`);
      step();
    }
    async function step() {
      if (idx >= o.moves.length) return finish();
      const turn = idx % 2 === 0 ? 'w' : 'b';
      if (turn !== o.side) {
        busy = true;
        await sleep(600);
        if (mode !== 'practice') return;
        const m = g.move(o.moves[idx].san);
        idx++;
        Sound.forMove(m);
        show();
        coachBox(coach, 'book', `Raqib: ${fig(m.san)}`, esc(o.moves[idx - 1].c) + (idx < o.moves.length ? '<div class="tip">Endi sizning navbatingiz.</div>' : ''));
        busy = false;
        step();
      }
    }
    async function userMove(mv) {
      if (mode !== 'practice' || busy || finished) return;
      const want = o.moves[idx];
      const fenBefore = g.fen();
      const m = g.move(mv);
      if (!m) return;
      const norm = (s) => s.replace(/[+#]/g, '');
      if (norm(m.san) === norm(want.san)) {
        idx++; tries = 0;
        board.marks = { [m.to]: 'book' };
        Sound.forMove(m);
        show();
        coachBox(coach, 'best', `To'g'ri! ${fig(m.san)}`, esc(want.c));
        setTimeout(() => { board.marks = {}; board.render(); }, 900);
        step();
        return;
      }
      busy = true; errors++; tries++;
      board.marks = { [m.to]: 'wrong' }; board.lastMove = m; board.render(true);
      Sound.play('bad');
      coachBox(coach, null, 'Tekshirilmoqda...', '', true);
      let text, cls = 'wrong', title = "Asosiy yo'l emas";
      try {
        const pre = await Api.analyze(fenBefore, { movetime: 300 });
        const st = new Chess(m.fenAfter).status();
        const post = st.over ? null : await Api.analyze(m.fenAfter, { movetime: 300 });
        const ev = Coach.evaluateMove({ fen: fenBefore, analysis: pre }, m, post, { ply: idx, history: g.history() });
        if (['best', 'excellent', 'good'].includes(ev.cls)) {
          cls = 'good'; title = `${CLASSES[ev.cls].label} yurish, lekin...`;
          text = `<b>${fig(m.san)}</b> ham yomon emas, lekin bu debyutda <b>${tries >= 2 ? fig(want.san) : '?'}</b> yuriladi. Qaytadan urinib ko'ring.`;
        } else {
          cls = ev.cls; title = `${CLASSES[ev.cls].label}: ${fig(m.san)}`;
          text = ev.text + `<div class="tip">Qaytadan urinib ko'ring${tries >= 2 ? `: to'g'ri yurish — <b>${fig(want.san)}</b>` : ''}.</div>`;
        }
      } catch (e) {
        text = `Bu yurish bu debyutning asosiy yo'li emas. Qaytadan urinib ko'ring${tries >= 2 ? `: to'g'ri yurish — <b>${fig(want.san)}</b>` : ''}.`;
      }
      if (mode !== 'practice') return;
      coachBox(coach, cls, title, text);
      await sleep(1300);
      if (mode !== 'practice') return;
      g.undo(); board.marks = {}; show();
      if (tries >= 2) { const t = new Chess(g.fen()); const w = t.move(want.san); if (w) board.setArrows([{ from: w.from, to: w.to, color: 'g' }]); }
      busy = false;
    }
    function finish() {
      if (finished) return;
      finished = true;
      board.setArrows([]);
      const st = Store.d.openings[o.id] || { tries: 0 };
      const firstPerfect = !st.perfect && errors === 0;
      const firstDone = !st.done;
      st.tries = (st.tries || 0) + 1; st.done = true; st.last = Date.now();
      if (errors === 0) st.perfect = true;
      Store.d.openings[o.id] = st; Store.save();
      Sound.play(errors === 0 ? 'win' : 'good');
      const pts = firstPerfect ? 40 : firstDone ? 15 : 3;
      Store.addPoints(pts, `Debyut: ${o.name}`);
      if (errors === 0) Store.unlock('first_opening');
      const n = Object.values(Store.d.openings).filter((x) => x.perfect).length;
      if (n >= 5) Store.unlock('openings5');
      if (n >= 15) Store.unlock('openings15');
      if (n >= OPENINGS.length) Store.unlock('openings20');
      const box = UI.modal(`<div class="ti">${errors === 0 ? '🏆' : '👏'}</div><h2>${errors === 0 ? "Xatosiz! Debyut o'zlashtirildi" : 'Debyut yakunlandi'}</h2>
        <p class="muted">${errors === 0 ? 'Ajoyib xotira! ' : `Xatolar soni: ${errors}. Xatosiz o'ynasangiz debyut "o'zlashtirildi" deb belgilanadi. `}+${pts} ball</p>
        <div class="row" style="justify-content:center"><button class="btn pri" id="again">${ic('refresh', 16)} Yana</button><button class="btn" id="cont2">${ic('cpu', 16)} Stockfish bilan</button><button class="btn" id="cl">Yopish</button></div>`);
      $('#again', box).onclick = () => { UI.closeModal(); startPractice(); };
      $('#cont2', box).onclick = () => go('game', { mode: 'standard', color: o.side, level: 2, coach: true, fen: g.fen(), title: o.name });
      $('#cl', box).onclick = () => UI.closeModal();
    }
    $$('#mseg button').forEach((b) => b.addEventListener('click', () => {
      $$('#mseg button').forEach((x) => x.classList.toggle('on', x === b) || x.classList.toggle('g', x === b));
      $$('#mseg button').forEach((x) => x.classList.toggle('g', x === b));
      if (b.dataset.m === 'learn') startLearn(); else startPractice();
    }));
    $$('#lnav button').forEach((b) => b.addEventListener('click', () => {
      const n = b.dataset.n;
      jump(n === 'first' ? 0 : n === 'last' ? o.moves.length : n === 'prev' ? Math.max(0, idx - 1) : Math.min(o.moves.length, idx + 1));
      if (n === 'next' && idx > 0) Sound.forMove(g.history()[idx - 1]);
    }));
    keys((e) => {
      if (mode !== 'learn') return;
      if (e.key === 'ArrowRight') { jump(Math.min(o.moves.length, idx + 1)); if (idx > 0) Sound.forMove(g.history()[idx - 1]); }
      if (e.key === 'ArrowLeft') jump(Math.max(0, idx - 1));
    });
    onCleanup(() => { mode = 'gone'; });
    startLearn();
  };

  // ================= O'YNASH =================
  const LEVELS = [
    { skill: 0, depth: 1, mt: 50, name: 'Juda oson' }, { skill: 0, depth: 2, mt: 80, name: 'Oson' }, { skill: 2, depth: 3, mt: 120, name: 'Boshlovchi' },
    { skill: 4, depth: 4, mt: 150, name: 'Havaskor' }, { skill: 6, depth: 6, mt: 200, name: "O'rta" }, { skill: 8, depth: 8, mt: 300, name: 'Razryadchi' },
    { skill: 11, depth: 10, mt: 400, name: 'Kuchli' }, { skill: 14, depth: 12, mt: 600, name: 'Usta' }, { skill: 17, depth: 14, mt: 900, name: 'Grossmeyster' },
    { skill: 20, depth: undefined, mt: 1500, name: "To'liq kuch" },
  ];
  const HC = { Q: { name: 'Farzin', sq: ['d1', 'd8'] }, R: { name: 'Ruh (a)', sq: ['a1', 'a8'] }, N: { name: 'Ot (b)', sq: ['b1', 'b8'] }, P: { name: 'Piyoda (f)', sq: ['f2', 'f7'] } };
  let playCfg = { mode: 'standard', color: 'w', level: 2, coach: true, time: 0, inc: 0, hcPiece: 'Q', hcWho: 'engine', autoflip: true };

  Views.play = function () {
    const c = playCfg;
    const modes = [['standard', 'swords', 'Standart', 'Stockfish bilan'], ['c960', 'dice', 'Chess960', 'Tasodifiy joylashuv'], ['handicap', 'scale', 'Fora bilan', 'Figurasiz boshlash'], ['local', 'users', '2 o‘yinchi', 'Bir qurilmada']];
    const quick = [['1,0', 'timer', 'Bullet', '1+0'], ['3,2', 'bolt', 'Blits', '3+2'], ['10,0', 'clock', 'Rapid', '10+0'], ['30,0', 'hourglass', 'Klassik', '30+0']];
    const times = [[0, 'Vaqtsiz'], [1, '1 daq'], [3, '3 daq'], [5, '5 daq'], [10, '10 daq'], [15, '15 daq'], [30, '30 daq']];
    const hist = Store.d.games.slice(0, 6);
    view().innerHTML = `
      ${hero({ title: 'O‘yin', sub: "Stockfish bilan o'ynang, Chess960 sinab ko'ring yoki do'stingiz bilan bir qurilmada bellashing. Murabbiy har yurishingizni izohlaydi.", cta: { label: "O'ynash", go: '#setup' }, art: 'rook', sm: true })}
      <div class="grid g6 mb">
        <div class="card mode-card on" data-quick="10,0">${ic('bolt', 30)}<b>Tez o‘yin</b><small>10+0 · ${c.level}-daraja</small></div>
        ${quick.map(([q, i, n, s]) => `<div class="card mode-card" data-quick="${q}">${ic(i, 30)}<b>${n}</b><small>${s}</small></div>`).join('')}
        <div class="card mode-card" data-go="online">${ic('users', 30)}<b>Onlayn</b><small>Do‘st bilan</small></div>
        <div class="card mode-card" data-go="#setup" id="custom">${ic('settings', 30)}<b>Custom</b><small>O‘zingizniki</small></div>
      </div>
      <div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px" id="setup-wrap">
        <div class="card" id="setup">
          <h3>${ic('settings')} O‘yin sozlamalari</h3>
          <div class="grid modes4 mb">${modes.map(([id, i, n, d]) => `<div class="card mode-card ${c.mode === id ? 'on' : ''}" data-m="${id}" style="padding:16px 8px">${ic(i, 26)}<b>${n}</b><small>${d}</small></div>`).join('')}</div>
          <div class="field ${c.mode === 'local' ? 'hidden' : ''}"><label>Sizning rangingiz</label><div class="seg" data-k="color"><button data-v="w">♔ Oq</button><button data-v="b">♚ Qora</button><button data-v="r">${ic('dice', 15)} Tasodifiy</button></div></div>
          <div class="field ${c.mode === 'local' ? 'hidden' : ''}"><label>Stockfish darajasi: <span id="lvn" style="color:var(--text)"></span></label><div class="lvl" id="lvl">${LEVELS.map((l, i) => `<button data-v="${i + 1}">${i + 1}</button>`).join('')}</div></div>
          <div class="field ${c.mode === 'handicap' ? '' : 'hidden'}"><label>Fora</label><div class="seg mb" data-k="hcPiece">${Object.keys(HC).map((k) => `<button data-v="${k}">${HC[k].name}</button>`).join('')}</div><br><div class="seg" data-k="hcWho"><button data-v="engine">Kompyuter beradi</button><button data-v="me">Men beraman</button></div></div>
          <div class="field"><label>Vaqt nazorati</label><div class="seg" data-k="time" style="flex-wrap:wrap">${times.map(([v, n]) => `<button data-v="${v}">${n}</button>`).join('')}</div></div>
          <div class="field"><div class="toggle" data-tg="coach"><span>${ic('sparkle', 16)} Murabbiy: har yurishga izoh va baho</span><span class="sw-t"></span></div>
          ${c.mode === 'local' ? '<div class="toggle" data-tg="autoflip"><span>Taxtani avtomatik aylantirish</span><span class="sw-t"></span></div>' : ''}</div>
          <button class="btn pri big" id="start" style="width:100%">${ic('play', 18)} O‘yinni boshlash</button>
        </div>
        <div class="card"><h3>${ic('clock')} O‘yin tarixi <span class="more" data-go="stats">Barchasi ${ic('arrow', 14)}</span></h3><div class="glist">${hist.length ? hist.map((g, i) => gameRow(g, i)).join('') : `<div class="empty small">${ic('pawn', 34)}Hali partiya yo‘q</div>`}</div></div>
      </div>`;
    if (window.innerWidth < 1100) $('#setup-wrap').style.gridTemplateColumns = '1fr';
    const sync = () => {
      $$('.seg[data-k]').forEach((row) => $$('button', row).forEach((b) => { const on = String(c[row.dataset.k]) === b.dataset.v; b.classList.toggle('on', on); b.classList.toggle('g', on); }));
      $$('[data-tg]').forEach((b) => b.classList.toggle('on', !!c[b.dataset.tg]));
      $$('#lvl button').forEach((b) => b.classList.toggle('on', +b.dataset.v === c.level));
      $('#lvn').textContent = `${c.level} — ${LEVELS[c.level - 1].name}`;
    };
    $$('[data-m]').forEach((el) => el.addEventListener('click', () => { c.mode = el.dataset.m; Views.play(); wireHero(); setTimeout(() => $('#setup').scrollIntoView(), 50); }));
    $$('.seg[data-k] button').forEach((b) => b.addEventListener('click', () => { const k = b.parentElement.dataset.k; c[k] = k === 'time' ? +b.dataset.v : b.dataset.v; if (k === 'time') c.inc = 0; sync(); }));
    $$('[data-tg]').forEach((b) => b.addEventListener('click', () => { c[b.dataset.tg] = !c[b.dataset.tg]; sync(); }));
    $$('#lvl button').forEach((b) => b.addEventListener('click', () => { c.level = +b.dataset.v; sync(); }));
    $('#custom').addEventListener('click', () => $('#setup').scrollIntoView({ behavior: 'smooth' }));
    $('#start').addEventListener('click', () => go('game', Object.assign({}, c)));
    wireCommon();
    sync();
  };

  function handicapFen(piece, side) {
    const g = new Chess();
    g.board[Chess.parseSq(HC[piece].sq[side === 'w' ? 0 : 1])] = null;
    const parts = g.fen().split(' ');
    parts[2] = 'KQkq';
    return new Chess(parts.join(' ')).fen();
  }

  Views.game = function (cfg) {
    cfg = cfg || Object.assign({}, playCfg);
    const local = cfg.mode === 'local';
    const color = local ? 'w' : cfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.color;
    let fen = cfg.fen || Chess.START_FEN, c960 = false, n960 = null;
    if (cfg.mode === 'c960') { const r = Chess.chess960Fen(cfg.n960); fen = r.fen; c960 = true; n960 = r.n; }
    if (cfg.mode === 'handicap') fen = handicapFen(cfg.hcPiece, cfg.hcWho === 'me' ? color : opp(color));
    const g = new Chess(fen, { chess960: c960 });
    const lv = LEVELS[(cfg.level || 2) - 1];
    const marks = [];
    const cache = new Map();
    let gen = 0, thinking = false, over = false, hints = 0;
    const tc = cfg.time ? cfg.time * 60000 : 0;
    const clock = { w: tc, b: tc, last: 0, started: false };
    const startTurn = g.turn, startFull = g.s.full;
    const title = { standard: 'Standart o‘yin', c960: `Chess960 · #${n960}`, handicap: `Fora: ${cfg.hcPiece ? HC[cfg.hcPiece].name : ''}`, local: '2 o‘yinchi' }[cfg.mode] + (cfg.title ? ` — ${cfg.title}` : '') + (tc ? ` · ${cfg.time}+${cfg.inc || 0}` : '');
    const names = local ? { w: { name: 'Oq o‘yinchi', av: '♔' }, b: { name: 'Qora o‘yinchi', av: '♚' } }
      : { [color]: { name: Store.d.name, av: avInner(), me: true }, [opp(color)]: { name: `Stockfish · ${cfg.level}-daraja`, av: '🤖' } };

    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Orqaga</button><h2 style="margin:0">${esc(title)}</h2>${cfg.coach ? `<span class="chip on">${ic('sparkle', 13)} Murabbiy</span>` : ''}</div>
      <div class="play">
        <div class="board-col">
          <div class="evalbar ${cfg.coach && Store.d.settings.evalbar ? '' : 'hidden'}" id="eb"></div>
          <div class="board-area"><div class="player" id="ptop"></div><div id="bd"></div><div class="player" id="pbot"></div></div>
        </div>
        <div class="panel">
          <div class="coach" id="coach"></div>
          <div class="tools">
            ${local ? '' : `<button class="btn" id="hint">${ic('bulb')}<span>Maslahat</span></button>`}
            <button class="btn" id="undo">${ic('undo')}<span>Orqaga</span></button>
            <button class="btn" id="flip">${ic('flip')}<span>Aylantirish</span></button>
            <button class="btn warn" id="resign">${ic('flag')}<span>Taslim</span></button>
          </div>
          <div class="moves" id="mv"></div>
          <div class="row"><button class="btn" id="anal" style="flex:1">${ic('analysis', 16)} Tahlil qilish</button><button class="btn" id="new" style="flex:1">${ic('plus', 16)} Yangi o'yin</button></div>
        </div>
      </div>`;
    const board = new Board($('#bd'), { orientation: color, movable: local ? 'both' : color });
    board.setChess(g);
    const coach = $('#coach');
    coachBox(coach, null, 'O‘yin boshlandi!', local ? 'Oqlar birinchi yuradi. Omad!' : `Siz ${color === 'w' ? 'oqlar' : 'qoralar'} bilan o'ynaysiz. ${cfg.coach ? 'Har bir yurishingizga izoh beraman.' : ''} Omad!`);

    function players() {
      const top = board.orientation === 'w' ? 'b' : 'w', bot = opp(top);
      const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      const mat = g.material();
      const p = (c) => {
        const diff = c === 'w' ? mat.w - mat.b : mat.b - mat.w;
        return `<span class="ava ${names[c].me ? 'fr-' + (Store.d.frame || 'none') : ''}">${names[c].av}</span><b>${esc(names[c].name)} ${diff > 0 ? `<span class="mat">+${diff}</span>` : ''}</b>${tc ? `<span class="clock ${clock.started && !over && g.turn === c ? 'run' : ''} ${clock[c] < 20000 ? 'low' : ''}">${fmt(clock[c])}</span>` : ''}`;
      };
      $('#ptop').innerHTML = p(top);
      $('#pbot').innerHTML = p(bot);
    }
    function moveList() {
      renderMoves($('#mv'), g.history().map((m, i) => ({ san: m.san, cls: marks[i] && marks[i].cls })), g.history().length - 1, (k) => {
        const mk = marks[k], m = g.history()[k];
        if (mk) coachBox(coach, mk.cls, `${CLASSES[mk.cls].label}: ${fig(m.san)}`, mk.text);
      }, startTurn, startFull);
    }
    function analyze(f) {
      if (!cache.has(f)) cache.set(f, Api.analyze(f, { movetime: 350, chess960: c960 }).catch(() => null));
      return cache.get(f);
    }
    function setEval(f) {
      if (!(cfg.coach && Store.d.settings.evalbar)) return;
      const t = new Chess(f, { chess960: c960 });
      if (t.status().over) return;
      analyze(f).then((a) => { if (a && a.lines[0]) evalBar($('#eb'), a.lines[0].score, t.turn, board.orientation); });
    }
    function refresh(anim) {
      const h = g.history();
      board.lastMove = h[h.length - 1] || null;
      board.render(anim);
      moveList();
      players();
    }
    async function grade(m, fenBefore, ply, token) {
      coachBox(coach, null, `${fig(m.san)} — tahlil qilinmoqda...`, '', true);
      const pre = await analyze(fenBefore);
      const done = new Chess(m.fenAfter, { chess960: c960 }).status().over;
      const post = done ? null : await analyze(m.fenAfter);
      if (token !== gen) return;
      if (!pre || (!done && !post)) { coachBox(coach, null, fig(m.san), 'Stockfish javob bermadi — baho berilmadi.'); return; }
      const ev = Coach.evaluateMove({ fen: fenBefore, analysis: pre }, m, post, { chess960: c960, ply, history: g.history().slice(0, ply + 1) });
      marks[ply] = ev;
      coachBox(coach, ev.cls, `${local ? sideName(m.color) + ': ' : ''}${CLASSES[ev.cls].label} — ${fig(m.san)}`, ev.text);
      if (g.history().length - 1 === ply) { board.marks = { [m.to]: ev.cls }; board.render(); }
      if (ev.cls === 'blunder' || ev.cls === 'mistake') Sound.play('bad'); else if (ev.cls === 'best') Sound.play('good');
      moveList();
    }
    function afterMove(m, byUser, fenBefore) {
      board.marks = {};
      if (tc) { if (clock.started) clock[m.color] += (cfg.inc || 0) * 1000; clock.started = true; clock.last = performance.now(); }
      Sound.forMove(m);
      refresh(true);
      const ply = g.history().length - 1;
      if (cfg.coach && (byUser || local)) grade(m, fenBefore, ply, gen);
      setEval(g.fen());
      const st = g.status();
      if (st.over) return finish(st.result, st.reason);
      if (local && cfg.autoflip) { board.setOrientation(g.turn); players(); }
      if (!local && g.turn !== color) engineTurn();
      else if (cfg.coach) analyze(g.fen());
    }
    async function engineTurn() {
      if (over || local || g.turn === color) return;
      const token = gen;
      thinking = true;
      const t0 = performance.now();
      try {
        const r = await Api.bestMove(g.fen(), { skill: lv.skill, depth: lv.depth, movetime: lv.mt, chess960: c960 });
        const wait = 450 - (performance.now() - t0);
        if (wait > 0) await sleep(wait);
        if (token !== gen || over) return;
        const m = g.move(r.bestmove);
        thinking = false;
        if (m) afterMove(m, false);
      } catch (e) {
        thinking = false;
        if (token === gen) coachBox(coach, 'blunder', 'Stockfish ishlamayapti', "Dvigatelga ulanib bo'lmadi. Sozlamalar bo'limida holatni tekshiring.");
      }
    }
    board.onMove = (mv) => {
      if (over || thinking) return;
      if (!local && g.turn !== color) return;
      const fenBefore = g.fen();
      const m = g.move(mv);
      if (!m) return;
      board.setArrows([]);
      afterMove(m, true, fenBefore);
    };
    function finish(result, reason) {
      if (over) return;
      over = true; gen++;
      players();
      const userRes = local ? null : result === '1/2-1/2' ? 'd' : (result === '1-0') === (color === 'w') ? 'w' : 'l';
      const reasons = { mot: 'Mot', pat: 'Pat', material: 'Material yetarli emas', takror: 'Uch marta takrorlanish', 50: '50 yurish qoidasi', vaqt: 'Vaqt tugadi', taslim: 'Taslim bo‘lindi' };
      const mine = marks.filter((x, i) => x && (local || g.history()[i].color === color));
      const acc = mine.length ? Math.round(mine.reduce((s, x) => s + x.accuracy, 0) / mine.length) : null;
      const cnt = (k) => mine.filter((x) => x.cls === k).length;
      const pgn = g.pgn({ White: names.w.name, Black: names.b.name, Result: result });
      Store.d.games.unshift({ t: Date.now(), mode: cfg.mode, level: local ? 0 : cfg.level, color, result: userRes || result, acc, blunders: cnt('blunder'), mistakes: cnt('mistake'), inacc: cnt('inaccuracy'), plies: g.history().length, pgn });
      Store.d.games = Store.d.games.slice(0, 80);
      Store.save();
      let pts = 0;
      if (local) { pts = g.history().length >= 10 ? 10 : 0; if (g.history().length >= 4) Store.unlock('local'); }
      else if (g.history().length >= 6 || userRes === 'w') {
        pts = userRes === 'w' ? 20 + cfg.level * 15 : userRes === 'd' ? 8 + cfg.level * 4 : 5;
        if (hints) pts = Math.round(pts * 0.6);
        Store.unlock('first_game');
        if (userRes === 'w') Store.unlock('first_win');
        if (userRes === 'w' && cfg.level >= 5) Store.unlock('win_lvl5');
        if (cfg.coach && g.history().length >= 40 && cnt('blunder') === 0) Store.unlock('clean_game');
      }
      if (cfg.mode === 'c960' && g.history().length >= 10) Store.unlock('c960');
      if (cfg.mode === 'handicap' && g.history().length >= 10) Store.unlock('handicap');
      if (pts) Store.addPoints(pts, local ? "Do'stona o'yin" : `Partiya: ${LEVELS[cfg.level - 1].name}`);
      Store.checkDays();
      Sound.play(userRes === 'l' ? 'lose' : 'win');
      const head = local ? (result === '1-0' ? ['♔', "Oqlar g'alaba qozondi!"] : result === '0-1' ? ['♚', "Qoralar g'alaba qozondi!"] : ['🤝', 'Durang'])
        : userRes === 'w' ? ['🏆', "G'alaba!"] : userRes === 'd' ? ['🤝', 'Durang'] : ['💪', "Mag'lubiyat — bu ham tajriba!"];
      const box = UI.modal(`<div class="ti">${head[0]}</div><h2>${head[1]}</h2><p class="muted">${reasons[reason] || ''} · ${result}</p>
        ${acc !== null ? `<div class="row" style="justify-content:center;gap:26px;margin:16px 0"><div><div class="stat-n">${acc}%</div><div class="stat-l">Aniqlik</div></div><div><div class="stat-n" style="color:var(--red)">${cnt('blunder')}</div><div class="stat-l">Qo'pol xato</div></div><div><div class="stat-n" style="color:var(--orange)">${cnt('mistake')}</div><div class="stat-l">Xato</div></div><div><div class="stat-n green">${cnt('best')}</div><div class="stat-l">Eng yaxshi</div></div></div>` : ''}
        ${pts ? `<p class="chip gold" style="margin:0 0 16px">+${pts} ball</p>` : ''}
        <div class="row" style="justify-content:center"><button class="btn pri" id="m-an">${ic('analysis', 16)} Tahlil</button><button class="btn" id="m-again">${ic('refresh', 16)} Qayta</button><button class="btn" id="m-cl">Yopish</button></div>`);
      $('#m-an', box).onclick = () => go('analysis', { pgn, orient: local ? 'w' : color });
      $('#m-again', box).onclick = () => go('game', cfg);
      $('#m-cl', box).onclick = () => UI.closeModal();
    }
    $('#back').onclick = () => go('play');
    $('#new').onclick = () => go('play');
    $('#flip').onclick = () => { board.flip(); players(); setEval(g.fen()); };
    $('#anal').onclick = () => go('analysis', { pgn: g.pgn({ White: names.w.name, Black: names.b.name }), orient: board.orientation });
    $('#resign').onclick = () => {
      if (over || !g.history().length) return go('play');
      finish(local ? (g.turn === 'w' ? '0-1' : '1-0') : (color === 'w' ? '0-1' : '1-0'), 'taslim');
    };
    $('#undo').onclick = () => {
      if (thinking || over) return;
      gen++;
      if (local) { if (g.undo()) marks.length = g.history().length; }
      else {
        if (!g.history().length) return;
        g.undo();
        if (g.turn !== color && g.history().length) g.undo();
        if (g.turn !== color) engineTurn();
        marks.length = g.history().length;
      }
      board.marks = {}; board.setArrows([]);
      refresh();
      coachBox(coach, null, 'Yurish qaytarildi', 'Yana o‘ylab ko‘ring.');
      setEval(g.fen());
    };
    const hintBtn = $('#hint');
    if (hintBtn) hintBtn.onclick = async () => {
      if (over || thinking || g.turn !== color) return;
      const a = await analyze(g.fen());
      if (!a || !a.bestmove) return;
      const m = new Chess(g.fen(), { chess960: c960 }).move(a.bestmove);
      hints++;
      board.setArrows([{ from: m.from, to: m.rookFrom !== undefined && c960 ? m.rookFrom : m.to, color: 'g' }]);
      coachBox(coach, 'good', 'Maslahat', `Stockfish taklifi: <b>${fig(m.san)}</b>. Nima uchun bu yurish yaxshi ekanini o'ylab ko'ring!<div class="tip">Maslahatdan foydalanilsa, partiya uchun ball kamroq beriladi.</div>`);
    };
    if (tc) {
      const iv = setInterval(() => {
        if (!clock.started || over) return;
        const now = performance.now();
        clock[g.turn] -= now - clock.last;
        clock.last = now;
        if (clock[g.turn] <= 0) { clock[g.turn] = 0; finish(g.turn === 'w' ? '0-1' : '1-0', 'vaqt'); }
        players();
      }, 200);
      onCleanup(() => clearInterval(iv));
    }
    onCleanup(() => { gen++; over = true; });
    refresh();
    setEval(g.fen());
    if (!local && g.turn !== color) engineTurn();
    else if (cfg.coach) analyze(g.fen());
  };

  // ================= MASALALAR (darajama-daraja) =================
  Views.puzzles = function () {
    const d = Store.d.puzzles, bank = puzzleBank();
    const idx = Math.min(d.idx || 0, bank.length - 1);
    const solved = Object.keys(d.solved).length;
    const stages = Math.ceil(bank.length / STAGE);
    const curStage = Math.floor(idx / STAGE);
    view().innerHTML = `
      ${hero({ title: 'Masalalar', sub: `Aqlingizni sinab ko'ring! ${bank.length} ta masala oddiydan qiyinga qarab joylashgan — har bir yechilgan masala keyingi darajani ochadi.`, cta: { label: `Daraja ${idx + 1} — Boshlash`, go: 'puzzle' }, art: 'knight', sm: true })}
      <div class="pz-head">
        <div class="card kpi"><div class="kic">${ic('puzzle', 22)}</div><div><div class="stat-n">${Math.round(d.rating)}</div><div class="stat-l">Masala reytingi</div></div></div>
        <div class="card kpi"><div class="kic">${ic('check', 22)}</div><div><div class="stat-n">${solved}/${bank.length}</div><div class="stat-l">Yechildi</div></div></div>
        <div class="card kpi"><div class="kic">${ic('flame', 22)}</div><div><div class="stat-n">${d.streak}</div><div class="stat-l">Seriya (eng yaxshi ${d.best})</div></div></div>
        <div class="card kpi"><div class="kic">${ic('medal', 22)}</div><div><div class="stat-n">${curStage + 1}/${stages}</div><div class="stat-l">Bosqich: ${STAGES[Math.min(curStage, STAGES.length - 1)]}</div></div></div>
      </div>
      <div class="path" id="path"></div>`;
    const path = $('#path');
    for (let s = 0; s < stages; s++) {
      const from = s * STAGE, to = Math.min(bank.length, from + STAGE);
      const st = document.createElement('div');
      st.className = 'stage' + (s === curStage ? ' cur' : '') + (s > curStage ? ' locked' : '');
      const rr = [bank[from].r, bank[to - 1].r];
      st.innerHTML = `<div class="stage-h"><span class="num">${s + 1}</span><div><b>${STAGES[Math.min(s, STAGES.length - 1)]}</b><div class="small muted">Masalalar ${from + 1}–${to} · qiyinlik ~${rr[0]}–${rr[1]}</div></div>${s > curStage ? `<span class="chip" style="margin-left:auto">${ic('lock', 12)} Yopiq</span>` : s < curStage ? `<span class="done-mark" style="margin-left:auto">${ic('check', 14)} O‘tildi</span>` : ''}</div>
        <div class="nodes">${bank.slice(from, to).map((p, k) => {
          const i = from + k;
          const cls = d.solved[p.id] ? 'done' : (d.skipped || {})[p.id] ? 'skip' : i === idx ? 'cur' : '';
          return `<div class="node ${cls}" data-i="${i}" title="Qiyinlik ${p.r}">${d.solved[p.id] ? ic('check', 15) : i + 1}</div>`;
        }).join('')}</div>`;
      path.appendChild(st);
      if (s > curStage + 1) break;
    }
    $$('.node.done, .node.skip, .node.cur', path).forEach((n) => n.addEventListener('click', () => go('puzzle', +n.dataset.i)));
  };

  Views.puzzle = function (arg) {
    const bank = puzzleBank();
    const st = Store.d.puzzles;
    st.skipped = st.skipped || {};
    const i = typeof arg === 'number' ? arg : Math.min(st.idx || 0, bank.length - 1);
    const p = bank[i];
    const isCurrent = i === (st.idx || 0);
    const g = new Chess(p.fen);
    const me = g.turn;
    const theme = pzTheme(p);
    let step = 0, errors = 0, hint = 0, done = false, busy = false, offScript = false;
    const prompt = `${sideName(me)} yuradi. ${p.mate ? `${p.mate} yurishda mot qiling!` : 'Eng yaxshi yurishni toping!'}`;
    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Masalalar</button><h2 style="margin:0">Daraja ${i + 1}${p.title ? ` · ${esc(p.title)}` : ''}</h2><span class="chip">${esc(theme)}</span><span class="chip gold">${ic('star', 12)} ${p.r}</span></div>
      <div class="play">
        <div class="board-col"><div class="board-area" id="bd"></div></div>
        <div class="panel">
          <div class="card row" style="font-size:17px;font-weight:700;gap:12px;flex-wrap:nowrap"><span style="width:34px;height:34px;flex-shrink:0">${pieceSvg('K', me)}</span>${prompt}</div>
          <div class="coach" id="coach"></div>
          <div class="tools" style="grid-template-columns:repeat(3,1fr)"><button class="btn" id="hint">${ic('bulb')}<span>Maslahat</span></button><button class="btn" id="showsol">${ic('eye')}<span>Yechim</span></button><button class="btn" id="retry">${ic('refresh')}<span>Qaytadan</span></button></div>
          <button class="btn pri big hidden" id="next">Keyingi daraja ${ic('arrow', 18)}</button>
          <div class="card small muted">Reyting: <b style="color:var(--text)">${Math.round(st.rating)}</b> · Seriya: ${st.streak} · Mukofot: <b class="green">+${pzPoints(p)} ball</b>${!isCurrent ? ' · <i>Takrorlash rejimi</i>' : ''}</div>
        </div>
      </div>`;
    const board = new Board($('#bd'), { orientation: me, movable: me });
    const coach = $('#coach');
    board.setChess(g);
    if (p.last) { board.lastMove = { from: Chess.parseSq(p.last.slice(0, 2)), to: Chess.parseSq(p.last.slice(2, 4)) }; }
    board.render();
    coachBox(coach, null, 'Sizning navbatingiz', prompt + (p.last ? '<div class="tip">Raqibning oxirgi yurishi yashil bilan belgilangan. U nimani zaiflashtirdi?</div>' : ''));
    $('#back').onclick = () => go('puzzles');
    $('#retry').onclick = () => go('puzzle', i);
    $('#next').onclick = () => go('puzzle', Math.min(bank.length - 1, i + 1));
    const nextBtn = () => { if (i + 1 < bank.length) $('#next').classList.remove('hidden'); };
    const advance = () => { if (isCurrent) { st.idx = Math.min(bank.length - 1, i + 1); Store.save(); } };
    $('#hint').onclick = () => {
      if (done) return;
      hint++;
      const want = offScript ? null : new Chess(g.fen()).move(p.sol[step]);
      if (hint === 1) {
        const pn = want ? Coach.NAME[Chess.typeOf(want.piece)] : '';
        coachBox(coach, 'good', 'Maslahat', p.hint ? esc(p.hint) : `Mavzu: <b>${esc(theme)}</b>. ${pn ? `${pn.charAt(0).toUpperCase() + pn.slice(1)} bilan yurishni ko'rib chiqing.` : ''}`);
        if (want) board.circles = [{ sq: want.from, color: 'y' }];
        board.render();
      } else if (want) board.setArrows([{ from: want.from, to: want.to, color: 'g' }]);
    };
    $('#showsol').onclick = async () => {
      if (done || busy) return;
      done = true; busy = true;
      failRating();
      st.streak = 0;
      if (!st.solved[p.id]) st.skipped[p.id] = Date.now();
      advance();
      Store.save();
      while (step < p.sol.length && !offScript) {
        const m = g.move(p.sol[step]); step++;
        if (!m) break;
        board.lastMove = m; Sound.forMove(m); board.render(true);
        await sleep(800);
      }
      coachBox(coach, 'inaccuracy', 'Yechim', explainText() + '<div class="tip">Bu safar ball berilmadi. Keyinroq bu masalaga qaytib, o‘zingiz yechib ko‘ring!</div>');
      nextBtn();
    };
    function explainText() {
      if (p.explain) return esc(p.explain);
      const t = new Chess(p.fen);
      const sans = [];
      for (const u of p.sol) { const m = t.move(u); if (!m) break; sans.push(fig(m.san)); }
      let lastSan = '';
      if (p.last) { try { const before = new Chess(p.fen); void before; } catch (e) { /* */ } }
      const m0 = new Chess(p.fen); const a = m0.material(); const b = t.material();
      const gain = me === 'w' ? (b.w - b.b) - (a.w - a.b) : (b.b - b.w) - (a.b - a.w);
      void lastSan;
      return `Yechim: <b>${sans.join(' ')}</b>. ${t.isCheckmate() ? 'Mot!' : gain >= 2 ? `Natijada ${gain} ochko material yutildi.` : 'Pozitsiya hal qiluvchi darajada yaxshilandi.'}`;
    }
    let ratingHit = false;
    function failRating() {
      if (ratingHit || st.solved[p.id] || !isCurrent) return;
      ratingHit = true;
      const exp = 1 / (1 + Math.pow(10, (p.r - st.rating) / 400));
      st.rating = Math.max(100, st.rating + 32 * (0 - exp));
      st.hist.push({ t: Date.now(), r: Math.round(st.rating) });
      Store.save();
    }
    async function opponent(uci) {
      busy = true;
      await sleep(500);
      const m = g.move(uci);
      if (m) { board.lastMove = m; Sound.forMove(m); board.render(true); }
      busy = false;
    }
    board.onMove = async (mv) => {
      if (done || busy) return;
      const m = g.move(mv);
      if (!m) return;
      board.setArrows([]); board.circles = [];
      let ok = !offScript && m.uci === p.sol[step];
      let reply = null;
      if (!ok && (p.mate || offScript)) {
        if (g.isCheckmate()) ok = true;
        else if (p.mate) {
          busy = true; board.lastMove = m; board.render(true);
          coachBox(coach, null, 'Tekshirilmoqda...', '', true);
          try {
            const left = p.mate - Math.floor(step / 2);
            const a = await Api.analyze(g.fen(), { depth: 14 });
            const sc = a.lines[0] && a.lines[0].score;
            if (sc && sc.mate !== undefined && sc.mate < 0 && -sc.mate <= left - 1) { ok = true; offScript = true; reply = a.bestmove; }
          } catch (e) { /* */ }
          busy = false;
        }
      }
      if (!ok) {
        errors++; st.streak = 0; failRating();
        board.lastMove = m; board.marks = { [m.to]: 'wrong' }; board.render(true);
        Sound.play('bad');
        coachBox(coach, 'wrong', "Noto'g'ri", `<b>${fig(m.san)}</b> — bu yechim emas. Yana urinib ko'ring!`);
        busy = true;
        await sleep(900);
        g.undo(); board.marks = {};
        const h = g.history(); board.lastMove = h[h.length - 1] || (p.last && step === 0 ? { from: Chess.parseSq(p.last.slice(0, 2)), to: Chess.parseSq(p.last.slice(2, 4)) } : null);
        board.render();
        busy = false;
        return;
      }
      step++;
      board.lastMove = m; board.marks = { [m.to]: 'right' }; board.render(true);
      Sound.forMove(m);
      if (g.isCheckmate() || (!offScript && step >= p.sol.length)) return solved();
      Sound.play('good');
      coachBox(coach, 'best', "To'g'ri! Davom eting...", 'Ajoyib, endi raqib javob beradi.');
      if (offScript) {
        if (!reply) { try { reply = (await Api.analyze(g.fen(), { depth: 14 })).bestmove; } catch (e) { reply = null; } }
        if (reply) await opponent(reply);
      } else { await opponent(p.sol[step]); step++; }
      board.marks = {}; board.render();
      coachBox(coach, 'good', 'Sizning navbatingiz', 'Raqib javob berdi. Keyingi yurishni toping!');
    };
    function solved() {
      done = true;
      const first = !st.solved[p.id];
      let pts = first ? pzPoints(p) : 2;
      if (first && hint) pts = Math.round(pts / 2);
      if (first && errors) pts = Math.round(pts / 2);
      st.attempts++;
      if (first) {
        st.solved[p.id] = Date.now();
        delete st.skipped[p.id];
        if (!ratingHit) {
          const exp = 1 / (1 + Math.pow(10, (p.r - st.rating) / 400));
          st.rating = st.rating + 32 * (1 - exp) * (hint ? 0.5 : 1);
          st.hist.push({ t: Date.now(), r: Math.round(st.rating) });
        }
      }
      if (!errors && !hint) { st.streak++; st.best = Math.max(st.best, st.streak); }
      advance();
      Store.save();
      Sound.play('win');
      coachBox(coach, 'best', 'Masala yechildi!', explainText() + `<div class="tip">+${pts} ball${first ? ` · Reyting: ${Math.round(st.rating)}` : ''}</div>`);
      Store.addPoints(pts, `Masala: daraja ${i + 1}`);
      const n = Object.keys(st.solved).length;
      if (n >= 1) Store.unlock('first_puzzle');
      if (n >= 10) Store.unlock('puzzles10');
      if (n >= 30) Store.unlock('puzzles30');
      if (n >= 100) Store.unlock('puzzles100');
      if (n >= 200) Store.unlock('puzzles200');
      if (st.streak >= 5) Store.unlock('streak5');
      Store.checkDays();
      nextBtn();
    }
  };

  // ================= ONLAYN O'YIN (xona kodi, WebRTC/PeerJS) =================
  function loadScript(src) {
    return new Promise((res, rej) => {
      if ($(`script[src="${src}"]`)) return res();
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  const PEER_PREFIX = 'shaxmat-akademiya-v1-';
  const genCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  let onlineCfg = { color: 'r', time: 5, inc: 0 };

  Views.online = function (arg) {
    let peer = null, conn = null, state = 'lobby', closed = false;
    const hashCode = (location.hash.match(/xona=([A-Z0-9]{6})/i) || [])[1];
    if (hashCode) history.replaceState(null, '', location.pathname);
    const me = () => ({ name: Store.d.name, av: Store.d.avatarImg || Store.d.avatar, img: !!Store.d.avatarImg, frame: Store.d.frame || 'none' });
    const times = [[0, 0, 'Vaqtsiz'], [3, 2, '3+2'], [5, 0, '5+0'], [10, 0, '10+0'], [15, 10, '15+10']];

    function teardown() {
      closed = true;
      try { if (conn) conn.close(); } catch (e) { /* */ }
      try { if (peer) peer.destroy(); } catch (e) { /* */ }
      conn = null; peer = null;
    }
    onCleanup(teardown);

    function lobby(msg) {
      state = 'lobby';
      view().innerHTML = `
        ${hero({ title: 'Onlayn <em>bellashuv</em>', sub: "Do'stingiz bilan ikki xil qurilmada o'ynang. Ro'yxatdan o'tish shart emas — xona oching va kodni do'stingizga yuboring.", art: 'knight', sm: true })}
        ${msg ? `<div class="card mb" style="border-color:rgba(240,84,79,.4)">${ic('x', 16)} ${msg}</div>` : ''}
        <div class="grid g2">
          <div class="card"><h3>${ic('plus')} Xona ochish</h3>
            <div class="field"><label>Sizning rangingiz</label><div class="seg" data-k="color"><button data-v="w">♔ Oq</button><button data-v="b">♚ Qora</button><button data-v="r">${ic('dice', 15)} Tasodifiy</button></div></div>
            <div class="field"><label>Vaqt nazorati</label><div class="seg" data-k="time">${times.map(([t, i, n]) => `<button data-v="${t},${i}">${n}</button>`).join('')}</div></div>
            <button class="btn pri big" id="host" style="width:100%">${ic('users', 18)} Xona ochish</button></div>
          <div class="card"><h3>${ic('arrow')} Xonaga kirish</h3>
            <p class="muted small" style="line-height:1.6">Do'stingiz yuborgan 6 belgili kodni kiriting.</p>
            <input id="code" maxlength="6" placeholder="Masalan: K7QX2M" value="${esc(hashCode || '')}" style="width:100%;font-size:26px;letter-spacing:8px;text-align:center;text-transform:uppercase;font-weight:800;margin-bottom:14px">
            <button class="btn white big" id="join" style="width:100%">${ic('play', 18)} Kirish</button></div>
        </div>
        <div class="card" style="margin-top:16px"><h3>${ic('bulb')} Qanday ishlaydi?</h3><ul class="ideas">
          <li>Bir o'yinchi "Xona ochish"ni bosadi va kodni (yoki havolani) do'stiga yuboradi.</li>
          <li>Ikkinchi o'yinchi o'z qurilmasida kodni kiritadi — o'yin darhol boshlanadi.</li>
          <li>Ikkala qurilma ham internetga ulangan bo'lishi kerak. Ulanish to'g'ridan-to'g'ri qurilmalar orasida bo'ladi.</li>
          <li>Partiyalar statistikangizga yoziladi va keyin Stockfish bilan tahlil qilish mumkin.</li></ul></div>`;
      const sync = () => $$('.seg[data-k]').forEach((row) => $$('button', row).forEach((b) => {
        const on = row.dataset.k === 'time' ? b.dataset.v === `${onlineCfg.time},${onlineCfg.inc}` : b.dataset.v === onlineCfg.color;
        b.classList.toggle('on', on); b.classList.toggle('g', on);
      }));
      $$('.seg[data-k] button').forEach((b) => b.onclick = () => {
        if (b.parentElement.dataset.k === 'time') { const [t, i] = b.dataset.v.split(',').map(Number); onlineCfg.time = t; onlineCfg.inc = i; }
        else onlineCfg.color = b.dataset.v;
        sync();
      });
      sync();
      $('#host').onclick = host;
      $('#join').onclick = () => join($('#code').value.trim().toUpperCase());
      $('#code').addEventListener('keydown', (e) => { if (e.key === 'Enter') join($('#code').value.trim().toUpperCase()); });
      wireHero();
      if (hashCode && arg !== 'nojoin') { arg = 'nojoin'; join(hashCode.toUpperCase()); }
    }

    async function ensurePeerLib() {
      if (!navigator.onLine) throw new Error('offline');
      await loadScript('lib/peerjs.min.js');
    }
    function peerError(e) {
      if (closed) return;
      const t = e && e.type;
      const map = {
        'peer-unavailable': 'Bunday xona topilmadi yoki u yopilgan. Kodni tekshiring.',
        network: "Uzr, ulanish serveriga ulanib bo'lmadi. Internetni tekshiring.",
        'server-error': "Ulanish serveri javob bermadi. Birozdan keyin urinib ko'ring.",
        'socket-error': "Ulanish serveri bilan aloqa uzildi.",
        'browser-incompatible': "Bu brauzer onlayn o'yinni qo'llab-quvvatlamaydi.",
        busy: "Bu xonada o'yin allaqachon boshlangan.",
      };
      teardown(); closed = false;
      lobby(map[t] || "Ulanishda xatolik yuz berdi. Qaytadan urinib ko'ring.");
    }

    async function host() {
      try { await ensurePeerLib(); } catch (e) { return lobby("Uzr, afsuski internet bilan aloqa yo'q. Onlayn o'yin uchun internet kerak."); }
      state = 'hosting';
      const code = genCode();
      const link = location.origin + location.pathname + '#xona=' + code;
      view().innerHTML = `
        <div class="card" style="max-width:560px;margin:30px auto;text-align:center;padding:36px 24px">
          <div class="stat-l">Xona kodi</div>
          <div style="font-size:52px;font-weight:900;letter-spacing:12px;margin:10px 0 6px" class="green">${code}</div>
          <p class="muted">Bu kodni do'stingizga yuboring. U "Onlayn o'yin" → "Xonaga kirish" bo'limida kiritadi.</p>
          <div class="row" style="justify-content:center;margin:18px 0"><button class="btn" id="cp">${ic('copy', 16)} Kodni nusxalash</button>${navigator.share ? `<button class="btn pri" id="sh">${ic('arrow', 16)} Havolani yuborish</button>` : `<button class="btn" id="cpl">${ic('copy', 16)} Havolani nusxalash</button>`}</div>
          <div class="coach thinking" style="text-align:left"><div class="hd">Raqib kutilmoqda...</div><div class="small muted" id="hst">Ulanish serveriga ulanmoqda...</div></div>
          <button class="btn ghost" id="cancel" style="margin-top:16px">${ic('x', 16)} Bekor qilish</button>
        </div>`;
      $('#cp').onclick = () => navigator.clipboard.writeText(code).then(() => UI.toast('Nusxalandi', code, '📋'));
      if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: 'Shaxmat Akademiyasi', text: `Men bilan shaxmat o'ynaymizmi? Xona kodi: ${code}`, url: link }).catch(() => {});
      if ($('#cpl')) $('#cpl').onclick = () => navigator.clipboard.writeText(link).then(() => UI.toast('Nusxalandi', 'Havola buferda', '📋'));
      $('#cancel').onclick = () => { teardown(); closed = false; lobby(); };
      peer = new Peer(PEER_PREFIX + code, { debug: 0 });
      peer.on('open', () => { const el = $('#hst'); if (el) el.textContent = 'Xona ochiq. Do‘stingiz kodni kiritishi bilan o‘yin boshlanadi.'; });
      peer.on('error', (e) => { if (e.type === 'unavailable-id') { teardown(); closed = false; host(); } else peerError(e); });
      peer.on('connection', (c) => {
        if (conn) { c.on('open', () => { c.send({ t: 'busy' }); setTimeout(() => c.close(), 500); }); return; }
        conn = c;
        c.on('open', () => {
          c.once('data', (m) => {
            if (!m || m.t !== 'hello') return;
            const myColor = onlineCfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : onlineCfg.color;
            const setup = { t: 'start', hostColor: myColor, time: onlineCfg.time, inc: onlineCfg.inc, host: me() };
            c.send(setup);
            play(myColor, m.me, onlineCfg.time, onlineCfg.inc, true);
          });
        });
        c.on('error', peerError);
      });
    }

    async function join(code) {
      if (!/^[A-Z0-9]{6}$/.test(code)) return UI.toast('Kod noto‘g‘ri', '6 ta belgidan iborat kod kiriting', '⚠');
      try { await ensurePeerLib(); } catch (e) { return lobby("Uzr, afsuski internet bilan aloqa yo'q. Onlayn o'yin uchun internet kerak."); }
      state = 'joining';
      view().innerHTML = `<div class="card" style="max-width:520px;margin:40px auto"><div class="coach thinking"><div class="hd">${code} xonasiga ulanmoqda...</div><div class="small muted">Bir necha soniya kuting.</div></div><button class="btn ghost" id="cancel" style="margin-top:14px">${ic('x', 16)} Bekor qilish</button></div>`;
      $('#cancel').onclick = () => { teardown(); closed = false; lobby(); };
      peer = new Peer({ debug: 0 });
      peer.on('error', peerError);
      peer.on('open', () => {
        conn = peer.connect(PEER_PREFIX + code, { reliable: true });
        const to = setTimeout(() => { if (state === 'joining') peerError({ type: 'peer-unavailable' }); }, 20000);
        conn.on('open', () => {
          conn.send({ t: 'hello', me: me() });
          conn.once('data', (m) => {
            clearTimeout(to);
            if (m && m.t === 'busy') return peerError({ type: 'busy' });
            if (!m || m.t !== 'start') return;
            play(opp(m.hostColor), m.host, m.time, m.inc, false);
          });
        });
        conn.on('error', peerError);
      });
    }

    function play(color, them, time, inc, isHost) {
      state = 'playing';
      const g = new Chess();
      const tc = time ? time * 60000 : 0;
      const clock = { w: tc, b: tc, last: 0, started: false };
      let over = false, drawOffered = false, rematchMe = false, rematchThem = false;
      const startedAt = Date.now();
      const themAv = them.img ? `<img src="${esc(them.av)}" alt="">` : esc(them.av || '👤');
      view().innerHTML = `
        <div class="row mb"><h2 style="margin:0">Onlayn partiya</h2><span class="chip on">${ic('users', 13)} ${esc(them.name)} bilan</span>${tc ? `<span class="chip">${time}+${inc}</span>` : ''}<span class="chip" id="netst">${ic('check', 12)} Ulangan</span></div>
        <div class="play">
          <div class="board-col"><div class="board-area"><div class="player" id="ptop"></div><div id="bd"></div><div class="player" id="pbot"></div></div></div>
          <div class="panel">
            <div class="coach" id="coach"></div>
            <div class="row" id="emotes">${['👍', '😮', '😂', '🔥', '🤔', '🤝'].map((e) => `<button class="btn sm" data-e="${e}" style="font-size:18px">${e}</button>`).join('')}</div>
            <div class="tools" style="grid-template-columns:repeat(3,1fr)">
              <button class="btn" id="draw">${ic('scale')}<span>Durang</span></button>
              <button class="btn" id="flip">${ic('flip')}<span>Aylantirish</span></button>
              <button class="btn warn" id="resign">${ic('flag')}<span>Taslim</span></button>
            </div>
            <div class="moves" id="mv"></div>
          </div>
        </div>`;
      const board = new Board($('#bd'), { orientation: color, movable: color });
      board.setChess(g);
      const coach = $('#coach');
      coachBox(coach, null, 'O‘yin boshlandi!', `Siz ${color === 'w' ? 'oqlar' : 'qoralar'} bilan o'ynaysiz. ${color === 'w' ? 'Birinchi yurish sizdan.' : 'Raqib birinchi yuradi.'} Omad!`);
      const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      function players() {
        const top = board.orientation === 'w' ? 'b' : 'w', bot = opp(top);
        const p = (c) => {
          const mine = c === color;
          const av = mine ? `<span class="ava fr-${Store.d.frame || 'none'}">${avInner()}</span>` : `<span class="ava fr-${esc(them.frame || 'none')}">${themAv}</span>`;
          return `${av}<b>${esc(mine ? Store.d.name : them.name)}</b>${tc ? `<span class="clock ${clock.started && !over && g.turn === c ? 'run' : ''} ${clock[c] < 20000 ? 'low' : ''}">${fmt(clock[c])}</span>` : ''}`;
        };
        $('#ptop').innerHTML = p(top); $('#pbot').innerHTML = p(bot);
      }
      function refresh(anim) {
        const h = g.history();
        board.lastMove = h[h.length - 1] || null;
        board.movable = over ? null : color;
        board.render(anim);
        renderMoves($('#mv'), h.map((m) => ({ san: m.san })), h.length - 1, null, 'w', 1);
        players();
      }
      const send = (m) => { try { if (conn && conn.open) conn.send(m); } catch (e) { /* */ } };
      function applyMove(m, mine) {
        if (tc) { if (clock.started) clock[m.color] += inc * 1000; clock.started = true; clock.last = performance.now(); }
        Sound.forMove(m);
        drawOffered = false;
        refresh(true);
        const st = g.status();
        if (st.over) finish(st.result, st.reason);
        else if (!mine) coachBox(coach, null, `Raqib: ${fig(m.san)}`, 'Sizning navbatingiz.');
        else coachBox(coach, null, `Siz: ${fig(m.san)}`, 'Raqib o‘ylayapti...');
      }
      board.onMove = (mv) => {
        if (over || g.turn !== color) return;
        const m = g.move(mv);
        if (!m) return;
        applyMove(m, true);
        send({ t: 'move', uci: m.uci, clock: { w: clock.w, b: clock.b } });
      };
      const onData = (msg) => {
        if (!msg || over && !['rematch', 'emote'].includes(msg.t)) return;
        switch (msg.t) {
          case 'move': {
            if (g.turn === color) return;
            const m = g.move(msg.uci);
            if (!m) return;
            if (msg.clock && tc) { clock.w = msg.clock.w; clock.b = msg.clock.b; }
            applyMove(m, false);
            break;
          }
          case 'resign': finish(color === 'w' ? '1-0' : '0-1', 'taslim_raqib'); break;
          case 'flag': finish(color === 'w' ? '1-0' : '0-1', 'vaqt_raqib'); break;
          case 'draw': {
            const box = UI.modal(`<div class="ti">🤝</div><h2>Raqib durang taklif qildi</h2><div class="row" style="justify-content:center"><button class="btn pri" id="da">Qabul qilish</button><button class="btn" id="dd">Rad etish</button></div>`);
            $('#da', box).onclick = () => { send({ t: 'draw-yes' }); UI.closeModal(); finish('1/2-1/2', 'kelishuv'); };
            $('#dd', box).onclick = () => { send({ t: 'draw-no' }); UI.closeModal(); };
            break;
          }
          case 'draw-yes': finish('1/2-1/2', 'kelishuv'); break;
          case 'draw-no': UI.toast('Durang rad etildi', 'O‘yin davom etadi', '♟'); break;
          case 'emote': UI.toast(`${them.name}: ${msg.e}`, '', msg.e); break;
          case 'rematch': rematchThem = true; if (rematchMe) restart(); else UI.toast('Revansh taklifi', `${them.name} yana o‘ynamoqchi`, '↻'); break;
          default:
        }
      };
      if (conn.off) { conn.off('data'); conn.off('close'); }
      conn.on('data', onData);
      conn.on('close', () => {
        if (closed) return;
        const el = $('#netst'); if (el) { el.innerHTML = `${ic('wifi_off', 12)} Aloqa uzildi`; el.classList.remove('on'); }
        if (!over) { over = true; refresh(); coachBox(coach, 'blunder', 'Raqib bilan aloqa uzildi', 'Partiya natijasiz yakunlandi. Yangi xona ochib, qaytadan o‘ynashingiz mumkin.'); }
      });
      $$('#emotes button').forEach((b) => b.onclick = () => { send({ t: 'emote', e: b.dataset.e }); UI.toast('Yuborildi', b.dataset.e, b.dataset.e); });
      $('#flip').onclick = () => { board.flip(); players(); };
      $('#resign').onclick = () => { if (over) return; send({ t: 'resign' }); finish(color === 'w' ? '0-1' : '1-0', 'taslim'); };
      $('#draw').onclick = () => { if (over || drawOffered) return; drawOffered = true; send({ t: 'draw' }); UI.toast('Durang taklif qilindi', 'Raqib javobini kuting', '🤝'); };
      function restart() {
        UI.closeModal();
        if (isHost) {
          const myColor = opp(color);
          send({ t: 'start', hostColor: myColor, time, inc, host: me() });
          play(myColor, them, time, inc, true);
        }
      }
      if (!isHost) {
        // mezbon yangi partiya yuborsa
        const startH = (m) => { if (m && m.t === 'start' && over) { conn.off && conn.off('data', startH); play(opp(m.hostColor), m.host, m.time, m.inc, false); } };
        conn.on('data', startH);
      }
      function finish(result, reason) {
        if (over) return;
        over = true;
        refresh();
        const res = result === '1/2-1/2' ? 'd' : (result === '1-0') === (color === 'w') ? 'w' : 'l';
        const reasons = { mot: 'Mot', pat: 'Pat', material: 'Material yetarli emas', takror: 'Uch marta takrorlanish', 50: '50 yurish qoidasi', vaqt: 'Vaqtingiz tugadi', vaqt_raqib: 'Raqibning vaqti tugadi', taslim: 'Siz taslim bo‘ldingiz', taslim_raqib: 'Raqib taslim bo‘ldi', kelishuv: 'Kelishuv bo‘yicha durang' };
        const pgn = g.pgn({ White: color === 'w' ? Store.d.name : them.name, Black: color === 'b' ? Store.d.name : them.name, Result: result, Event: 'Onlayn partiya' });
        if (g.history().length >= 2) {
          Store.d.games.unshift({ t: Date.now(), mode: 'online', level: 0, opp: them.name, color, result: res, acc: null, blunders: 0, mistakes: 0, inacc: 0, plies: g.history().length, pgn, dur: Date.now() - startedAt });
          Store.d.games = Store.d.games.slice(0, 80);
          Store.save();
          Store.unlock('online_first');
          if (res === 'w') Store.unlock('online_win');
          Store.addPoints(res === 'w' ? 30 : res === 'd' ? 12 : 5, `Onlayn partiya: ${them.name}`);
        }
        Sound.play(res === 'l' ? 'lose' : 'win');
        const head = res === 'w' ? ['🏆', "G'alaba!"] : res === 'd' ? ['🤝', 'Durang'] : ['💪', "Mag'lubiyat"];
        const box = UI.modal(`<div class="ti">${head[0]}</div><h2>${head[1]}</h2><p class="muted">${reasons[reason] || ''} · ${result}</p>
          <div class="row" style="justify-content:center"><button class="btn pri" id="rm">${ic('refresh', 16)} Revansh</button><button class="btn" id="an">${ic('analysis', 16)} Tahlil</button><button class="btn" id="ex">Chiqish</button></div>`);
        $('#rm', box).onclick = () => { rematchMe = true; send({ t: 'rematch' }); if (rematchThem) restart(); else { UI.closeModal(); coachBox(coach, null, 'Revansh taklif qilindi', `${esc(them.name)} javobini kutyapmiz...`, true); } };
        $('#an', box).onclick = () => go('analysis', { pgn, orient: color });
        $('#ex', box).onclick = () => go('online');
      }
      if (tc) {
        const iv = setInterval(() => {
          if (!clock.started || over) return;
          const now = performance.now();
          clock[g.turn] -= now - clock.last; clock.last = now;
          if (clock[g.turn] <= 0) {
            clock[g.turn] = 0;
            if (g.turn === color) { send({ t: 'flag' }); finish(color === 'w' ? '0-1' : '1-0', 'vaqt'); }
          }
          players();
        }, 200);
        onCleanup(() => clearInterval(iv));
      }
      refresh();
    }

    lobby();
  };

  // ================= GM PARTIYALARI =================
  let gmFilter = 'all';
  Views.masters = function () {
    const lastName = (n) => n.split(' ').slice(-1)[0];
    const players = [...new Set(GM_GAMES.flatMap((g) => [lastName(g.white), lastName(g.black)]).filter((n) => GM_GAMES.filter((g) => lastName(g.white) === n || lastName(g.black) === n).length >= 1))].slice(0, 8);
    view().innerHTML = `
      ${hero({ title: 'GM partiyalari', sub: "Tarixdagi eng mashhur partiyalarni izohlar bilan ko'ring yoki \"Taxmin qil\" rejimida ustoz yurishini toping!", cta: { label: "Ko'rish", go: '#gl' }, art: 'bishop', sm: true })}
      <div class="chips" id="gmf"><button data-f="all" class="${gmFilter === 'all' ? 'on' : ''}">Barchasi</button>${players.map((p) => `<button data-f="${esc(p)}" class="${gmFilter === p ? 'on' : ''}">${esc(p)}</button>`).join('')}</div>
      <div class="grid g3" id="gl"></div>`;
    $$('#gmf button').forEach((b) => b.addEventListener('click', () => { gmFilter = b.dataset.f; $$('#gmf button').forEach((x) => x.classList.toggle('on', x === b)); fill(); }));
    function fill() {
      $('#gl').innerHTML = '';
      for (const gm of GM_GAMES.filter((x) => gmFilter === 'all' || lastName(x.white) === gmFilter || lastName(x.black) === gmFilter)) {
        const el = document.createElement('div');
        el.className = 'card op-card';
        const g = new Chess();
        for (const s of gm.moves.split(' ')) g.move(s);
        el.innerHTML = `<div class="mini"></div><h3>${esc(gm.title)}</h3><div class="eco">${esc(gm.white)} — ${esc(gm.black)} · ${gm.year}</div><p>${esc(gm.desc)}</p>
          <div class="foot"><span class="chip">${gm.result}</span>${Store.d.gm.seen[gm.id] ? `<span class="done-mark">${ic('check', 14)} Ko‘rildi</span>` : `<span class="stars">${'★'.repeat(gm.level)}</span>`}</div><span class="play-ic">${ic('play', 16)}</span>`;
        $('#gl').appendChild(el);
        miniBoard($('.mini', el), g.fen(), gm.result === '0-1' ? 'b' : 'w');
        el.onclick = () => go('master', gm.id);
      }
    }
    fill();
  };

  Views.master = function (id) {
    const gm = GM_GAMES.find((x) => x.id === id) || GM_GAMES[0];
    const sans = gm.moves.split(' ');
    const full = new Chess();
    const mvs = sans.map((s) => full.move(s));
    const hero_ = gm.result === '0-1' ? 'b' : 'w';
    let k = 0, mode = 'view', auto = null, guessOk = 0, guessAll = 0, busy = false;
    let g = new Chess();
    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Partiyalar</button><h2 style="margin:0">${esc(gm.title)}</h2><span class="chip">${esc(gm.place)}, ${gm.year}</span></div>
      <div class="play">
        <div class="board-col"><div class="board-area"><div class="player"><span class="ava">${hero_ === 'w' ? '♚' : '♔'}</span><b>${esc(hero_ === 'w' ? gm.black : gm.white)}</b></div><div id="bd"></div><div class="player"><span class="ava">${hero_ === 'w' ? '♔' : '♚'}</span><b>${esc(hero_ === 'w' ? gm.white : gm.black)}</b><span class="chip on">${gm.result}</span></div></div></div>
        <div class="panel">
          <div class="seg" id="mseg"><button data-m="view" class="on g">${ic('eye', 16)} Ko'rish</button><button data-m="guess">${ic('target', 16)} Taxmin qil</button></div>
          <div class="coach" id="coach"></div>
          <div class="ctrl" id="nv"><button class="btn" data-n="first">${ic('first')}</button><button class="btn" data-n="prev">${ic('prev')}</button><button class="btn" data-n="auto">${ic('play')}</button><button class="btn pri" data-n="next">${ic('next')}</button><button class="btn" data-n="last">${ic('last')}</button></div>
          <div class="card small hidden" id="gscore"></div>
          <div class="moves" id="mv"></div>
          <button class="btn" id="an">${ic('analysis', 16)} Stockfish bilan tahlil</button>
        </div>
      </div>`;
    const board = new Board($('#bd'), { orientation: hero_, movable: null });
    const coach = $('#coach');
    $('#back').onclick = () => go('masters');
    $('#an').onclick = () => go('analysis', { pgn: `[White "${gm.white}"]\n[Black "${gm.black}"]\n[Result "${gm.result}"]\n\n${gm.moves} ${gm.result}`, orient: hero_ });
    function setK(n, anim) {
      k = Math.max(0, Math.min(sans.length, n));
      g = new Chess();
      for (let i = 0; i < k; i++) g.move(sans[i]);
      board.setChess(g);
      board.lastMove = k ? mvs[k - 1] : null;
      board.render(anim);
      renderMoves($('#mv'), sans.slice(0, mode === 'guess' ? k : sans.length).map((s) => ({ san: s })), k - 1, mode === 'view' ? (x) => setK(x + 1) : null);
      if (mode === 'view') {
        const note = gm.notes[k];
        if (k === 0) coachBox(coach, 'book', gm.title, esc(gm.desc));
        else coachBox(coach, note ? 'best' : null, `${Math.floor((k + 1) / 2)}${k % 2 ? '.' : '...'} ${fig(sans[k - 1])}`, note ? esc(note) : '<span class="muted">Keyingi yurishga o‘ting.</span>');
        if (k === sans.length) {
          coachBox(coach, 'best', `Partiya tugadi: ${gm.result}`, (gm.notes[k] ? esc(gm.notes[k]) + '<br>' : '') + 'Endi "Taxmin qil" rejimini sinab ko‘ring!');
          if (!Store.d.gm.seen[gm.id]) {
            Store.d.gm.seen[gm.id] = Date.now(); Store.save();
            Store.addPoints(10, `GM partiyasi: ${gm.title}`);
            if (Object.keys(Store.d.gm.seen).length >= 3) Store.unlock('gm3');
          }
        }
      }
    }
    function stopAuto() { if (auto) { clearInterval(auto); auto = null; $('[data-n=auto]').innerHTML = ic('play'); } }
    $$('#nv button').forEach((b) => b.onclick = () => {
      const n = b.dataset.n;
      if (n === 'auto') {
        if (auto) return stopAuto();
        b.innerHTML = ic('pause');
        auto = setInterval(() => { if (k >= sans.length) return stopAuto(); setK(k + 1, true); Sound.forMove(mvs[k - 1]); }, 1600);
        return;
      }
      stopAuto();
      if (n === 'next' && k < sans.length) { setK(k + 1, true); Sound.forMove(mvs[k - 1]); }
      else setK(n === 'first' ? 0 : n === 'last' ? sans.length : n === 'prev' ? k - 1 : k);
    });
    keys((e) => {
      if (mode !== 'view') return;
      if (e.key === 'ArrowRight' && k < sans.length) { setK(k + 1, true); Sound.forMove(mvs[k - 1]); }
      if (e.key === 'ArrowLeft') setK(k - 1);
    });
    onCleanup(stopAuto);
    function guessScore() { $('#gscore').innerHTML = `${ic('target', 14)} To'g'ri taxminlar: <b style="color:var(--text)">${guessOk}/${guessAll}</b> · Har bir to'g'ri taxmin: <b class="green">+3 ball</b>`; }
    async function guessStep() {
      if (mode !== 'guess') return;
      if (k >= sans.length) { board.movable = null; coachBox(coach, 'best', 'Partiya tugadi!', `Siz ustozning ${guessAll} ta yurishidan ${guessOk} tasini topdingiz (${guessAll ? Math.round((guessOk / guessAll) * 100) : 0}%).`); return; }
      if ((k % 2 === 0 ? 'w' : 'b') !== hero_) {
        busy = true; await sleep(700);
        if (mode !== 'guess') return;
        setK(k + 1, true); Sound.forMove(mvs[k - 1]); busy = false;
      }
      board.movable = hero_;
      coachBox(coach, null, `${esc(hero_ === 'w' ? gm.white : gm.black)} qanday yurgan?`, 'Ustoz o‘rnida bo‘lsangiz, qanday yurardingiz? Taxtada yuring.');
    }
    board.onMove = async (mv) => {
      if (mode !== 'guess' || busy) return;
      const m = new Chess(g.fen()).move(mv);
      if (!m) return;
      busy = true; guessAll++; Store.d.gm.guesses++;
      const real = mvs[k];
      if (m.uci === real.uci) {
        guessOk++; Store.d.gm.correct++; Store.save();
        setK(k + 1, true); board.marks = { [real.to]: 'right' }; board.render();
        Sound.play('good');
        coachBox(coach, 'best', `Topdingiz! ${fig(real.san)}`, gm.notes[k] ? esc(gm.notes[k]) : 'Ustoz ham aynan shunday yurgan!');
        Store.addPoints(3, 'GM yurishini topdingiz');
        if (Store.d.gm.correct >= 10) Store.unlock('guess10');
      } else {
        Store.save(); Sound.play('bad');
        setK(k + 1, true); board.setArrows([{ from: m.from, to: m.to, color: 'r' }]);
        coachBox(coach, 'mistake', `Ustoz ${fig(real.san)} yurgan`, `Siz <b>${fig(m.san)}</b> ni tanladingiz. ${gm.notes[k] ? esc(gm.notes[k]) : ''}`);
      }
      guessScore();
      await sleep(1600);
      board.marks = {}; board.setArrows([]); busy = false;
      guessStep();
    };
    $$('#mseg button').forEach((b) => b.onclick = () => {
      $$('#mseg button').forEach((x) => { x.classList.toggle('on', x === b); x.classList.toggle('g', x === b); });
      mode = b.dataset.m; stopAuto();
      $('#nv').classList.toggle('hidden', mode === 'guess');
      $('#gscore').classList.toggle('hidden', mode !== 'guess');
      if (mode === 'guess') { guessOk = 0; guessAll = 0; guessScore(); setK(0); guessStep(); } else { board.movable = null; setK(0); }
    });
    setK(0);
  };

  // ================= TAHLIL =================
  Views.analysis = function (arg) {
    arg = arg || {};
    let start = Chess.START_FEN, c960 = false, headers = {};
    let moves = [];
    let k = 0, marks = [], anal = [], engineOn = false, gen = 0, reviewing = false;
    function load(txt) {
      txt = (txt || '').trim();
      if (!txt) { start = Chess.START_FEN; moves = []; headers = {}; c960 = false; return true; }
      try {
        if (/^[rnbqkpRNBQKP1-8]+(\/[rnbqkpRNBQKP1-8]+){7}\s/.test(txt)) { new Chess(txt); start = txt; moves = []; headers = {}; }
        else { const r = Chess.fromPgn(txt); start = r.game.startFen; c960 = r.game.c960; headers = r.headers; moves = r.game.history(); }
        marks = []; anal = []; k = moves.length;
        return true;
      } catch (e) { UI.toast('Yuklab bo‘lmadi', e.message, '⚠'); return false; }
    }
    load(arg.pgn || arg.fen || '');
    if (arg.pgn) k = 0;
    view().innerHTML = `
      <div class="row mb"><h1 style="margin:0">Tahlil</h1><span class="chip" id="hdr"></span></div>
      <div class="play">
        <div class="board-col"><div class="evalbar" id="eb"></div><div class="board-area" id="bd"></div></div>
        <div class="panel">
          <div class="card"><div class="row" style="justify-content:space-between"><div><div class="stat-l">Baholash</div><div class="stat-n green" id="evn">+0.0</div></div><div id="engmode" class="chip"></div></div><div id="graph" style="margin-top:10px"></div></div>
          <div class="row"><button class="btn pri" id="review" style="flex:1">${ic('bolt', 16)} To'liq tahlil</button><button class="btn" id="eng">${ic('cpu', 16)} Dvigatel: o'chiq</button></div>
          <div id="prog" class="hidden"><div class="bar"><div id="progb" style="width:0%"></div></div><div class="small muted" id="progt" style="margin-top:6px"></div></div>
          <div class="coach" id="coach"></div>
          <div id="lines" class="card small hidden"></div>
          <div class="ctrl"><button class="btn" data-n="first">${ic('first')}</button><button class="btn" data-n="prev">${ic('prev')}</button><button class="btn" data-n="next">${ic('next')}</button><button class="btn" data-n="last">${ic('last')}</button><button class="btn" data-n="flip">${ic('flip')}</button></div>
          <div id="summary"></div>
          <div class="moves" id="mv"></div>
          <details class="card"><summary style="cursor:pointer;font-weight:700">PGN yoki FEN yuklash</summary>
            <textarea id="pgnin" placeholder="PGN matnini yoki FEN ni shu yerga qo'ying..." style="margin-top:12px"></textarea>
            <div class="row" style="margin-top:10px"><button class="btn sm" id="loadb">${ic('upload', 14)} Yuklash</button><button class="btn sm" id="copyb">${ic('copy', 14)} PGN nusxalash</button><button class="btn sm" id="clr">${ic('plus', 14)} Yangi taxta</button></div></details>
        </div>
      </div>`;
    Api.ready().then((m) => { const el = $('#engmode'); if (el) el.innerHTML = `${ic('cpu', 12)} ${m === 'server' ? 'Stockfish 19 (kompyuter)' : 'Stockfish 19 Lite (brauzer)'}`; });
    const board = new Board($('#bd'), { movable: 'both', orientation: arg.orient || 'w' });
    const coach = $('#coach');
    const fens = () => { const t = new Chess(start, { chess960: c960 }); const out = [t.fen()]; for (const m of moves) { t.move(m.uci); out.push(t.fen()); } return out; };
    let F = fens();
    function hdr() { $('#hdr').textContent = headers.White ? `${headers.White} — ${headers.Black}${headers.Result ? ' · ' + headers.Result : ''}` : `${moves.length} yurish`; }
    function setEvalText(score, turn) { const el = $('#evn'); if (el) el.textContent = Coach.fmtScore(score, turn); }
    function show(anim) {
      const g = new Chess(F[k], { chess960: c960 });
      board.setChess(g);
      board.lastMove = k ? moves[k - 1] : null;
      board.marks = k && marks[k - 1] ? { [moves[k - 1].to]: marks[k - 1].cls } : {};
      board.setArrows([]);
      board.render(anim);
      const st0 = new Chess(start);
      renderMoves($('#mv'), moves.map((m, i) => ({ san: m.san, cls: marks[i] && marks[i].cls })), k - 1, (x) => { k = x + 1; show(); }, st0.turn, st0.s.full);
      const mk = k ? marks[k - 1] : null;
      if (mk) coachBox(coach, mk.cls, `${sideName(moves[k - 1].color)}: ${CLASSES[mk.cls].label} — ${fig(moves[k - 1].san)}`, mk.text);
      else if (k) coachBox(coach, null, fig(moves[k - 1].san), reviewing ? 'Tahlil davom etmoqda...' : '<span class="muted">"To‘liq tahlil" tugmasini bosing — har bir yurishga baho va izoh beraman.</span>');
      else coachBox(coach, null, 'Boshlang‘ich pozitsiya', 'Yurishlarni ▶ tugmasi yoki → klavishi bilan ko‘ring. Taxtada o‘zingiz ham yurib, variantlarni tekshirishingiz mumkin.');
      if (anal.length) $('#graph').innerHTML = evalGraph(anal.map((a, i) => a ? Coach.scoreCp(a.lines[0] && a.lines[0].score) * (new Chess(F[i]).turn === 'w' ? 1 : -1) : (i && moves[i - 1] ? (moves[i - 1].color === 'w' ? 10000 : -10000) : 0)), k);
      const a = anal[k];
      if (a && a.lines[0]) { evalBar($('#eb'), a.lines[0].score, g.turn, board.orientation); setEvalText(a.lines[0].score, g.turn); }
      if (engineOn) live();
      hdr();
    }
    async function live() {
      const token = ++gen;
      const g = new Chess(F[k], { chess960: c960 });
      const el = $('#lines');
      el.classList.remove('hidden');
      if (g.status().over) { el.innerHTML = 'O‘yin tugagan.'; return; }
      el.innerHTML = '<span class="muted">Hisoblanmoqda...</span>';
      try {
        const a = await Api.analyze(F[k], { movetime: 900, multipv: 3, chess960: c960 });
        if (token !== gen) return;
        el.innerHTML = a.lines.map((l) => `<div style="padding:5px 0;border-bottom:1px solid var(--line)"><b style="display:inline-block;min-width:56px" class="green">${Coach.fmtScore(l.score, g.turn)}</b> ${Coach.pvSan(F[k], l.pv, 8, c960).map(fig).join(' ')}</div>`).join('');
        evalBar($('#eb'), a.lines[0].score, g.turn, board.orientation);
        setEvalText(a.lines[0].score, g.turn);
        const best = new Chess(F[k], { chess960: c960 }).move(a.bestmove);
        if (best) board.setArrows([{ from: best.from, to: best.to, color: 'g' }]);
      } catch (e) { el.innerHTML = 'Stockfish ishlamayapti.'; }
    }
    board.onMove = (mv) => {
      const g = new Chess(F[k], { chess960: c960 });
      const m = g.move(mv);
      if (!m) return;
      if (moves[k] && moves[k].uci === m.uci) { k++; Sound.forMove(m); return show(true); }
      moves = moves.slice(0, k).concat([m]);
      marks = marks.slice(0, k); anal = anal.slice(0, k + 1);
      F = fens(); k++;
      Sound.forMove(m);
      $('#summary').innerHTML = '';
      show(true);
    };
    $('#review').onclick = async () => {
      if (reviewing || !moves.length) return;
      reviewing = true;
      const token = ++gen;
      $('#prog').classList.remove('hidden');
      anal = [];
      const hist = [];
      for (let i = 0; i <= moves.length; i++) {
        if (!reviewing) return;
        const t = new Chess(F[i], { chess960: c960 });
        try { anal[i] = t.status().over ? null : await Api.analyze(F[i], { movetime: 250, chess960: c960 }); }
        catch (e) { coachBox(coach, 'blunder', 'Stockfish ishlamayapti', 'Tahlil uchun dvigatel kerak.'); reviewing = false; return; }
        if (i > 0 && anal[i - 1]) {
          const m = moves[i - 1];
          hist.push(m);
          marks[i - 1] = Coach.evaluateMove({ fen: F[i - 1], analysis: anal[i - 1] }, Object.assign({}, m, { fenAfter: F[i] }), anal[i], { chess960: c960, ply: i - 1, history: hist.slice() });
        }
        const pb = $('#progb'); if (!pb) return;
        pb.style.width = Math.round((i / moves.length) * 100) + '%';
        $('#progt').textContent = `Tahlil: ${i}/${moves.length} yurish`;
      }
      void token;
      reviewing = false;
      $('#prog').classList.add('hidden');
      const sum = (c) => {
        const ms = marks.filter((x, i) => x && moves[i].color === c);
        const acc = ms.length ? Math.round(ms.reduce((s, x) => s + x.accuracy, 0) / ms.length) : 0;
        const n = (cl) => ms.filter((x) => x.cls === cl).length;
        return { acc, best: n('best'), exc: n('excellent') + n('good'), ina: n('inaccuracy'), mis: n('mistake'), blu: n('blunder') };
      };
      const W = sum('w'), B = sum('b');
      $('#summary').innerHTML = `<div class="card"><table class="t"><tr><th></th><th>♔ ${esc(headers.White || 'Oq')}</th><th>♚ ${esc(headers.Black || 'Qora')}</th></tr>
        <tr><td>Aniqlik</td><td><b class="green">${W.acc}%</b></td><td><b class="green">${B.acc}%</b></td></tr>
        <tr><td>★ Eng yaxshi</td><td>${W.best}</td><td>${B.best}</td></tr>
        <tr><td>✓ Yaxshi/A'lo</td><td>${W.exc}</td><td>${B.exc}</td></tr>
        <tr><td style="color:var(--yellow)">?! Noaniqlik</td><td>${W.ina}</td><td>${B.ina}</td></tr>
        <tr><td style="color:var(--orange)">? Xato</td><td>${W.mis}</td><td>${B.mis}</td></tr>
        <tr><td style="color:var(--red)">?? Qo'pol xato</td><td>${W.blu}</td><td>${B.blu}</td></tr></table></div>`;
      if (moves.length >= 10) Store.unlock('review');
      Sound.play('achieve');
      show();
    };
    $('#graph').addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      if (!anal.length) return;
      k = Math.max(0, Math.min(moves.length, Math.round(((e.clientX - r.left) / r.width) * moves.length)));
      show();
    });
    $('#eng').onclick = () => {
      engineOn = !engineOn;
      $('#eng').innerHTML = `${ic('cpu', 16)} Dvigatel: ${engineOn ? 'yoqiq' : "o'chiq"}`;
      $('#eng').classList.toggle('pri', engineOn);
      if (!engineOn) { gen++; $('#lines').classList.add('hidden'); board.setArrows([]); } else live();
    };
    $$('.ctrl button').forEach((b) => b.onclick = () => {
      const n = b.dataset.n;
      if (n === 'flip') { board.flip(); return show(); }
      const old = k;
      k = n === 'first' ? 0 : n === 'last' ? moves.length : n === 'prev' ? Math.max(0, k - 1) : Math.min(moves.length, k + 1);
      if (k === old + 1) Sound.forMove(moves[k - 1]);
      show(k === old + 1);
    });
    keys((e) => {
      if (e.key === 'ArrowRight' && k < moves.length) { k++; Sound.forMove(moves[k - 1]); show(true); }
      if (e.key === 'ArrowLeft' && k > 0) { k--; show(); }
    });
    const reset = () => { F = fens(); k = 0; $('#summary').innerHTML = ''; $('#graph').innerHTML = ''; show(); };
    $('#loadb').onclick = () => { if (load($('#pgnin').value)) reset(); };
    $('#clr').onclick = () => { load(''); reset(); };
    $('#copyb').onclick = () => {
      const t = new Chess(start, { chess960: c960 }); for (const m of moves) t.move(m.uci);
      navigator.clipboard.writeText(t.pgn(headers)).then(() => UI.toast('Nusxalandi', 'PGN buferga nusxalandi', '📋'));
    };
    onCleanup(() => { gen++; reviewing = false; });
    show();
  };

  // ================= STATISTIKA =================
  let statRange = 'all';
  Views.stats = function () {
    const d = Store.d;
    const vs = d.games.filter((g) => g.mode !== 'local');
    const W = vs.filter((g) => g.result === 'w').length, D = vs.filter((g) => g.result === 'd').length, L = vs.filter((g) => g.result === 'l').length;
    const tot = W + D + L || 1;
    const withAcc = d.games.filter((g) => g.acc !== null && g.acc !== undefined);
    const avgAcc = withAcc.length ? Math.round(withAcc.reduce((s, g) => s + g.acc, 0) / withAcc.length) + '%' : '—';
    const sumK = (k) => d.games.reduce((s, g) => s + (g[k] || 0), 0);
    const lim = { week: 7, month: 30, all: 99999 }[statRange] * 86400000;
    const hist = d.puzzles.hist.filter((h) => Date.now() - h.t <= lim).map((h) => h.r);
    const accs = withAcc.slice(0, 20).reverse();
    const accChart = accs.length > 1 ? `<svg viewBox="0 0 600 120" style="width:100%;height:130px">${accs.map((g, i) => {
      const w = 600 / accs.length, h = (g.acc / 100) * 108;
      const col = g.acc >= 80 ? 'var(--accent)' : g.acc >= 60 ? 'var(--yellow)' : 'var(--red)';
      return `<rect x="${i * w + 4}" y="${118 - h}" width="${w - 8}" height="${h}" rx="5" fill="${col}"><title>${g.acc}%</title></rect>`;
    }).join('')}</svg>` : `<div class="empty small">Murabbiy yoqilgan partiyalar o‘ynang.</div>`;
    const opRows = OPENINGS.map((o) => {
      const s = d.openings[o.id] || {};
      return `<tr class="click" data-op="${o.id}"><td>${o.side === 'w' ? '♔' : '♚'} ${esc(o.name)}</td><td>${s.tries || 0}</td><td>${s.perfect ? `<span class="done-mark">${ic('check', 14)}</span>` : s.done ? '<span class="muted">•</span>' : '<span class="muted">—</span>'}</td></tr>`;
    }).join('');
    view().innerHTML = `
      <div class="row mb" style="align-items:flex-start"><div><h1>Statistika</h1><p class="sub" style="margin:0">Sizning o'yin statistikangiz va yutuqlaringiz</p></div></div>
      <div class="grid g4 mb">
        <div class="card kpi"><div class="kic" style="color:var(--gold)">${ic('star', 22)}</div><div><div class="stat-n">${d.points}</div><div class="stat-l">Jami ball</div></div></div>
        <div class="card kpi"><div class="kic">${ic('analysis', 22)}</div><div><div class="stat-n">${Math.round(d.puzzles.rating)}</div><div class="stat-l">Masala reytingi</div></div></div>
        <div class="card kpi"><div class="kic">${ic('swords', 22)}</div><div><div class="stat-n">${vs.length}</div><div class="stat-l">Partiyalar (Stockfish)</div></div></div>
        <div class="card kpi"><div class="kic">${ic('target', 22)}</div><div><div class="stat-n">${avgAcc}</div><div class="stat-l">O'rtacha aniqlik</div></div></div>
      </div>
      <div class="grid mb" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)" id="st1">
        <div class="card"><h3>Masala reytingi dinamikasi <span class="more"><span class="seg" id="rng"><button data-r="week">Hafta</button><button data-r="month">Oy</button><button data-r="all">Hammasi</button></span></span></h3>${lineChart(hist, { h: 190, empty: 'Bu davrda masala yechilmagan.' })}</div>
        <div class="card"><h3>Natijalar</h3><div class="donut-row">${donut([{ v: W, c: 'var(--accent)' }, { v: L, c: 'var(--red)' }, { v: D, c: 'var(--muted2)' }])}
          <div class="legend" style="flex:1"><div><i style="background:var(--accent)"></i>G'alaba<b>${Math.round((W / tot) * 100)}%</b></div><div><i style="background:var(--red)"></i>Mag'lubiyat<b>${Math.round((L / tot) * 100)}%</b></div><div><i style="background:var(--muted2)"></i>Durang<b>${Math.round((D / tot) * 100)}%</b></div></div></div></div>
      </div>
      <div class="grid g2 mb">
        <div class="card"><h3>Oxirgi partiyalardagi aniqlik</h3>${accChart}
          <div class="row small" style="margin-top:12px;gap:18px"><span><b style="color:var(--red)">${sumK('blunders')}</b> qo'pol xato</span><span><b style="color:var(--orange)">${sumK('mistakes')}</b> xato</span><span><b style="color:var(--yellow)">${sumK('inacc')}</b> noaniqlik</span></div></div>
        <div class="card"><h3>Oxirgi partiyalar</h3><div class="glist">${d.games.slice(0, 8).map((g, i) => gameRow(g, i)).join('') || '<div class="empty small">Hali partiya yo‘q.</div>'}</div></div>
      </div>
      <div class="card"><h3>${ic('book')} Debyutlar bo'yicha</h3><div style="max-height:420px;overflow:auto"><table class="t"><tr><th>Debyut</th><th>Mashq</th><th>Xatosiz</th></tr>${opRows}</table></div></div>`;
    if (window.innerWidth < 1100) $('#st1').style.gridTemplateColumns = '1fr';
    $$('#rng button').forEach((b) => { b.classList.toggle('on', b.dataset.r === statRange); b.classList.toggle('g', b.dataset.r === statRange); b.onclick = () => { statRange = b.dataset.r; Views.stats(); }; });
    $$('[data-op]').forEach((r) => r.onclick = () => go('opening', r.dataset.op));
    wireCommon();
  };

  // ================= CHESS.COM =================
  Views.chesscom = function () {
    const last = Store.d.chesscomUser || '';
    view().innerHTML = `
      <h1>Chess.com</h1><p class="sub">Istalgan chess.com o'yinchisining reytinglari va oxirgi partiyalari. Partiyalarni shu yerda Stockfish bilan tahlil qilishingiz mumkin. (Internet kerak)</p>
      <div class="card row mb" style="max-width:680px;flex-wrap:nowrap"><div class="search" style="max-width:none;border:0;background:var(--card2);flex:1">${ic('search', 18)}<input id="cu" placeholder="Foydalanuvchi nomi, masalan: hikaru" value="${esc(last)}"></div><button class="btn pri" id="cgo">Qidirish</button></div>
      <div class="chips">${['MagnusCarlsen', 'Hikaru', 'GukeshDommaraju', 'Javokhir_Sindarov', 'NodirbekAbdusattorov'].map((u) => `<button data-u="${u}">${u}</button>`).join('')}</div>
      <div id="cres"></div>`;
    const run = async (u) => {
      u = (u || '').trim();
      if (!u) return;
      Store.d.chesscomUser = u; Store.save();
      const res = $('#cres');
      res.innerHTML = `<div class="empty">${ic('refresh', 34)}Yuklanmoqda...</div>`;
      if (!navigator.onLine) return offline(res);
      let j;
      try { j = await Api.chesscom(u); } catch (e) { return offline(res); }
      if (j.error === 'offline') return offline(res);
      if (j.error === 'not_found') { res.innerHTML = `<div class="empty">${ic('search', 34)}"${esc(u)}" nomli o'yinchi topilmadi.</div>`; return; }
      if (j.error) { res.innerHTML = `<div class="empty">${ic('x', 34)}Chess.com javob bermadi. Keyinroq urinib ko'ring.</div>`; return; }
      Store.unlock('chesscom');
      const p = j.profile, s = j.stats;
      const card = (key, name, i) => {
        const x = s[key];
        if (!x) return '';
        const rec = x.record || {};
        return `<div class="card"><div class="stat-l row" style="gap:6px">${ic(i, 15)} ${name}</div><div class="stat-n">${x.last ? x.last.rating : '—'}</div>
          <div class="small muted">Eng yuqori: ${x.best ? x.best.rating : '—'}</div><div class="small" style="margin-top:6px"><span class="res-w">${rec.win || 0}G</span> · <span class="res-l">${rec.loss || 0}M</span> · <span class="res-d">${rec.draw || 0}D</span></div></div>`;
      };
      const name = (p.username || u).toLowerCase();
      const rows = (j.games || []).map((gm, i) => {
        const isW = gm.white.username.toLowerCase() === name;
        const mine = isW ? gm.white : gm.black, other = isW ? gm.black : gm.white;
        const r = mine.result === 'win' ? '<span class="res-w">G‘alaba</span>' : ['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'].includes(mine.result) ? '<span class="res-d">Durang</span>' : '<span class="res-l">Mag‘lubiyat</span>';
        return `<tr class="click" data-i="${i}"><td>${new Date(gm.end_time * 1000).toLocaleDateString()}</td><td>${isW ? '♔' : '♚'} ${esc(other.username)} (${other.rating})</td><td>${r}</td><td class="hide-m">${esc(gm.time_class)}${gm.rules !== 'chess' ? ' · ' + esc(gm.rules) : ''}</td><td>${ic('analysis', 16)}</td></tr>`;
      }).join('');
      res.innerHTML = `
        <div class="card row mb" style="gap:18px">
          ${p.avatar ? `<img src="${esc(p.avatar)}" alt="" style="width:88px;height:88px;border-radius:50%;border:3px solid var(--line2)">` : `<div class="ava big">${ic('users', 40)}</div>`}
          <div><h2 style="margin:0">${p.title ? `<span class="tag">${esc(p.title)}</span> ` : ''}${esc(p.username)}</h2>
          <div class="muted">${esc(p.name || '')}${p.location ? ' · ' + esc(p.location) : ''}</div>
          <div class="small muted">Ro'yxatdan o'tgan: ${p.joined ? new Date(p.joined * 1000).toLocaleDateString() : '—'} · Kuzatuvchilar: ${p.followers || 0}</div></div>
        </div>
        <div class="grid g4 mb">${card('chess_rapid', 'Rapid', 'clock')}${card('chess_blitz', 'Blitz', 'bolt')}${card('chess_bullet', 'Bullet', 'timer')}${card('chess_daily', 'Kunlik', 'sun')}
          ${s.tactics && s.tactics.highest ? `<div class="card"><div class="stat-l row" style="gap:6px">${ic('puzzle', 15)} Masalalar</div><div class="stat-n">${s.tactics.highest.rating}</div><div class="small muted">Eng yuqori</div></div>` : ''}
          ${s.fide ? `<div class="card"><div class="stat-l row" style="gap:6px">${ic('globe', 15)} FIDE</div><div class="stat-n">${s.fide}</div></div>` : ''}</div>
        <div class="card"><h3>Oxirgi partiyalar</h3>${rows ? `<table class="t"><tr><th>Sana</th><th>Raqib</th><th>Natija</th><th class="hide-m">Turi</th><th></th></tr>${rows}</table>` : '<div class="muted">Partiyalar topilmadi.</div>'}</div>`;
      $$('[data-i]', res).forEach((r) => r.onclick = () => {
        const gm = j.games[+r.dataset.i];
        go('analysis', { pgn: gm.pgn, orient: gm.white.username.toLowerCase() === name ? 'w' : 'b' });
      });
    };
    function offline(res) {
      res.innerHTML = `<div class="card empty">${ic('wifi_off', 48)}<h2 style="color:var(--text)">Uzr, afsuski internet bilan aloqa yo'q</h2><p>Chess.com ma'lumotlarini olish uchun internetga ulaning. Qolgan barcha bo'limlar internetsiz ham ishlaydi.</p><button class="btn" id="retry">${ic('refresh', 16)} Qayta urinish</button></div>`;
      $('#retry', res).onclick = () => run($('#cu').value);
    }
    $('#cgo').onclick = () => run($('#cu').value);
    $('#cu').addEventListener('keydown', (e) => { if (e.key === 'Enter') run($('#cu').value); });
    $$('[data-u]').forEach((b) => b.onclick = () => { $('#cu').value = b.dataset.u; run(b.dataset.u); });
  };

  // ================= PROFIL =================
  Views.profile = function () {
    const d = Store.d, r = Store.rank();
    view().innerHTML = `
      <h1>Profil va yutuqlar</h1><p class="sub">Avatar, ramka va taxta mavzusini o'zingiz tanlang — hammasi bepul. Ball va unvonlar rivojlanishingizni ko'rsatadi.</p>
      <div class="grid g2 mb">
        <div class="card"><div class="row mb" style="gap:16px">${avHtml('big online')}<div style="flex:1;min-width:0"><span class="tag">${r.cur.short}</span><div class="row" style="margin-top:10px;flex-wrap:nowrap"><input id="nm" value="${esc(d.name)}" maxlength="24" style="flex:1;min-width:0"><button class="btn" id="svn">Saqlash</button></div></div></div>
          <div class="row mb"><label class="btn pri sm">${ic('upload', 15)} O'z rasmimni yuklash<input type="file" id="avup" accept="image/*" hidden></label>${d.avatarImg ? `<button class="btn sm" id="avdel">${ic('x', 15)} Rasmni olib tashlash</button>` : ''}</div>
          <div class="stat-l mb">Yoki tayyor avatar</div>
          <div class="avs mb">${AVATARS.map((a) => `<button data-a="${a.a}" class="${!d.avatarImg && d.avatar === a.a ? 'on' : ''}">${a.a}</button>`).join('')}</div>
          <div class="stat-l mb">Ramka</div>
          <div class="frames">${FRAMES.map(([id, n]) => `<button data-f="${id}" class="${(d.frame || 'none') === id ? 'on' : ''}">${avHtml('', d, '')}<span>${n}</span></button>`).join('')}</div></div>
        <div class="card"><h3>${ic('crown')} Unvonlar zinapoyasi</h3>
          ${RANKS.map((x, i) => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap;${i === r.i ? 'color:var(--accent);font-weight:700' : i < r.i ? '' : 'color:var(--muted)'}"><span style="width:26px">${x.icon}</span><span style="flex:1">${x.name}</span><span class="small">${x.pts}</span><span style="width:18px">${i < r.i ? ic('check', 16) : i === r.i ? '◀' : ''}</span></div>`).join('')}</div>
      </div>
      <div class="card mb"><h3>${ic('grid')} Taxta mavzusi</h3><div class="thm-row" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${THEMES.map(themeTile).join('')}</div></div>
      <div class="card"><h3>${ic('trophy')} Yutuqlar (${Object.keys(d.ach).length}/${ACH.length})</h3>
        <div class="grid g3">${ACH.map((a) => `<div class="card ach ${d.ach[a.id] ? 'got' : ''}"><div class="ai">${a.icon}</div><div><b>${a.name}</b><small>${a.desc}</small><small style="color:var(--gold)">+${a.pts} ball${d.ach[a.id] ? ' · ✓ ' + new Date(d.ach[a.id]).toLocaleDateString() : ''}</small></div></div>`).join('')}</div></div>`;
    $('#svn').onclick = () => { d.name = $('#nm').value.trim() || "O'yinchi"; Store.save(); UI.refreshSide(); UI.toast('Saqlandi', 'Ism yangilandi', '✔'); };
    $$('.avs button').forEach((b) => b.onclick = () => { d.avatar = b.dataset.a; d.avatarImg = null; Store.save(); UI.refreshSide(); Views.profile(); });
    $$('.frames button').forEach((b) => b.onclick = () => {
      d.frame = b.dataset.f; Store.save(); UI.refreshSide();
      $$('.frames button').forEach((x) => x.classList.toggle('on', x === b));
      const big = $('.card .ava.big', view()); if (big) big.className = `ava big online fr-${d.frame}`;
    });
    $('#avup').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try { d.avatarImg = await shrinkImage(f, 192); Store.save(); UI.refreshSide(); Views.profile(); UI.toast('Avatar yangilandi', 'Rasmingiz saqlandi', '🖼'); }
      catch (err) { UI.toast("Rasmni o'qib bo'lmadi", 'Boshqa rasm tanlang', '⚠'); }
    };
    const del = $('#avdel');
    if (del) del.onclick = () => { d.avatarImg = null; Store.save(); UI.refreshSide(); Views.profile(); };
    wireThemes(view());
  };

  // ================= SOZLAMALAR =================
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  Views.settings = function () {
    const s = Store.d.settings;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    view().innerHTML = `
      <h1>Sozlamalar</h1><p class="sub">Ilova sozlamalari, dvigatel holati va telefonga o'rnatish.</p>
      <div class="grid g2">
        <div class="card"><h3>${ic('eye')} Ko'rinish va ovoz</h3>
          <div class="toggle" data-s="light"><span>${ic('sun', 16)} Yorug' tema</span><span class="sw-t"></span></div>
          <div class="toggle" data-s="sound"><span>${ic('volume', 16)} Ovozlar</span><span class="sw-t"></span></div>
          <div class="toggle" data-s="coords"><span>${ic('grid', 16)} Taxta koordinatalari</span><span class="sw-t"></span></div>
          <div class="toggle" data-s="evalbar"><span>${ic('analysis', 16)} O'yinda baho chizig'i</span><span class="sw-t"></span></div></div>
        <div class="card"><h3>${ic('phone')} Telefonga o'rnatish</h3>
          ${standalone ? `<p class="done-mark">${ic('check', 16)} Ilova o'rnatilgan holda ishlayapti.</p>` : `<p class="muted small" style="line-height:1.6">Ilovani telefon yoki kompyuterga alohida ilova sifatida o'rnating — internetsiz ham ishlaydi.</p>
          <button class="btn pri" id="inst">${ic('download', 16)} Ilovani o'rnatish</button>`}
          <div class="small muted" style="margin-top:12px;line-height:1.6"><b>iPhone:</b> Safari → "Ulashish" → "Bosh ekranga qo'shish".<br><b>Android:</b> Chrome menyusi → "Ilovani o'rnatish".</div></div>
        <div class="card"><h3>${ic('cpu')} Stockfish dvigateli</h3><div id="eng" class="muted">Tekshirilmoqda...</div>
          <p class="small muted" style="line-height:1.6">Kompyuterda ishga tushirilganda to'liq Stockfish 19 ishlatiladi. Telefonda va internet sahifasida brauzer ichidagi Stockfish 19 Lite ishlaydi.</p></div>
        <div class="card"><h3>${ic('download')} Natijalarni ko'chirish</h3><p class="small muted" style="line-height:1.6">Kompyuter va telefondagi natijalar alohida saqlanadi. Ularni fayl orqali ko'chirishingiz mumkin.</p>
          <div class="row"><button class="btn" id="exp">${ic('download', 16)} Eksport</button><label class="btn">${ic('upload', 16)} Import<input type="file" id="imp" accept=".json" hidden></label></div></div>
        <div class="card"><h3>${ic('shield')} Klaviatura va boshqaruv</h3><div class="small muted" style="line-height:1.7">← → — yurishlar bo'ylab harakat. O'ng tugma bilan sudrash — strelka chizish (Shift — qizil, Alt — ko'k). Telefonda figurani bosib, keyin katakni bosing yoki sudrang.</div></div>
        <div class="card"><h3 style="color:var(--red)">${ic('x')} Xavfli hudud</h3><p class="small muted">Barcha ball, yutuqlar va statistika o'chiriladi. Buni ortga qaytarib bo'lmaydi.</p><button class="btn warn" id="reset">Hamma natijalarni o'chirish</button></div>
      </div>`;
    const sync = () => $$('[data-s]').forEach((b) => b.classList.toggle('on', !!s[b.dataset.s]));
    $$('[data-s]').forEach((b) => b.onclick = () => { s[b.dataset.s] = !s[b.dataset.s]; Store.save(); sync(); applyTheme(); });
    sync();
    Api.ping().then(() => {
      $('#eng').innerHTML = Api.mode === 'server' ? `<span class="chip on">${ic('check', 13)} Stockfish 19 (kompyuter) ulangan</span>` : Api.engine ? `<span class="chip on">${ic('check', 13)} Stockfish 19 Lite (brauzer)</span>` : `<span class="chip" style="color:var(--red)">Dvigatel mavjud emas</span>`;
    });
    const inst = $('#inst');
    if (inst) inst.onclick = async () => {
      if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') UI.toast("O'rnatildi!", 'Ilova bosh ekranda', '📱'); installEvt = null; }
      else UI.modal(`<div class="ti">📱</div><h2>Ilovani o'rnatish</h2><ol class="install-steps"><li><b>Android (Chrome):</b> yuqoridagi ⋮ menyu → "Ilovani o'rnatish" yoki "Bosh ekranga qo'shish".</li><li><b>iPhone (Safari):</b> pastdagi "Ulashish" tugmasi → "Bosh ekranga qo'shish".</li><li><b>Kompyuter (Edge/Chrome):</b> manzil qatoridagi o'rnatish belgisi.</li></ol><button class="btn pri" onclick="UI.closeModal()">Tushunarli</button>`);
    };
    $('#exp').onclick = () => {
      const blob = new Blob([JSON.stringify(Store.d)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `shaxmat-natijalar-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    };
    $('#imp').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { const j = JSON.parse(await f.text()); if (typeof j.points !== 'number') throw new Error(); localStorage.setItem('shaxmat_akademiya_v1', JSON.stringify(j)); Store.load(); applyTheme(); UI.refreshSide(); UI.toast('Import qilindi', `${j.points} ball yuklandi`, '✔'); go('home'); }
      catch (err) { UI.toast('Xato fayl', 'Bu natijalar fayli emas', '⚠'); }
    };
    $('#reset').onclick = () => {
      const box = UI.modal(`<div class="ti">⚠</div><h2>Ishonchingiz komilmi?</h2><p class="muted">Barcha ${Store.d.points} ball, yutuqlar va statistika butunlay o'chiriladi.</p>
        <div class="row" style="justify-content:center"><button class="btn warn" id="yes">Ha, o'chirish</button><button class="btn" id="no">Bekor qilish</button></div>`);
      $('#yes', box).onclick = () => { Store.reset(); applyTheme(); UI.refreshSide(); go('home'); };
      $('#no', box).onclick = () => UI.closeModal();
    };
  };

  // ---------------- qidiruv va bildirishnomalar ----------------
  function searchIndex() {
    const out = NAV.map(([v, i, n]) => ({ t: n, s: "Bo'lim", i, go: [v] }));
    for (const o of OPENINGS) out.push({ t: o.name, s: `Debyut · ${o.eco}`, k: o.eng, i: 'book', go: ['opening', o.id] });
    for (const g of GM_GAMES) out.push({ t: g.title, s: `${g.white} — ${g.black}`, i: 'crown', go: ['master', g.id] });
    out.push({ t: 'Chess960', s: "O'yin turi", i: 'dice', go: ['play'] }, { t: 'Fora bilan', s: "O'yin turi", i: 'scale', go: ['play'] }, { t: '2 o‘yinchi', s: "O'yin turi", i: 'users', go: ['play'] });
    return out;
  }
  function setupSearch() {
    const q = $('#q'), res = $('#qres');
    let items = [], sel = 0;
    const render = () => {
      res.innerHTML = items.length ? items.map((x, i) => `<a data-i="${i}" class="${i === sel ? 'sel' : ''}">${ic(x.i, 16)}<span>${esc(x.t)}</span><small>${esc(x.s)}</small></a>`).join('') : '<div class="empty small" style="padding:16px">Hech narsa topilmadi</div>';
      $$('a', res).forEach((a) => a.addEventListener('mousedown', (e) => { e.preventDefault(); pick(+a.dataset.i); }));
    };
    const pick = (i) => { const x = items[i]; if (!x) return; q.value = ''; res.classList.add('hidden'); q.blur(); go(...x.go); };
    q.addEventListener('input', () => {
      const s = q.value.trim().toLowerCase();
      if (!s) { res.classList.add('hidden'); return; }
      items = searchIndex().filter((x) => (x.t + ' ' + x.s + ' ' + (x.k || '')).toLowerCase().includes(s)).slice(0, 8);
      sel = 0; render(); res.classList.remove('hidden');
    });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); render(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); render(); e.preventDefault(); }
      if (e.key === 'Enter') pick(sel);
      if (e.key === 'Escape') { res.classList.add('hidden'); q.blur(); }
    });
    q.addEventListener('blur', () => setTimeout(() => res.classList.add('hidden'), 150));
  }
  function bellDot() {
    const last = (Store.d.log[0] || {}).t || 0;
    $('#bell-dot').classList.toggle('hidden', last <= (Store.d.bellSeen || 0));
  }
  function setupBell() {
    $('#bell-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const p = $('#bell-panel');
      if (!p.classList.contains('hidden')) { p.classList.add('hidden'); return; }
      const log = Store.d.log.slice(0, 15);
      p.innerHTML = `<h4>Bildirishnomalar</h4>${log.length ? log.map((x) => `<div class="bell-item">${ic('star', 16)}<div><div>${esc(x.why)}</div><small>${new Date(x.t).toLocaleString()}</small></div><span class="n">+${x.n}</span></div>`).join('') : '<div class="empty small">Hozircha bildirishnoma yo‘q</div>'}`;
      p.classList.remove('hidden');
      Store.d.bellSeen = Date.now(); Store.save(); bellDot();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('#bell-panel')) $('#bell-panel').classList.add('hidden'); });
  }

  // ---------------- ishga tushirish ----------------
  Store.load();
  $('#logo-i').innerHTML = pieceSvg('N', 'w');
  $('#side-art').innerHTML = pieceSvg('K', 'b');
  $('#nav').innerHTML = NAV.map(([v, i, n]) => `<a data-v="${v}">${ic(i)}<span>${n}</span></a>`).join('');
  $('#tabbar').innerHTML = TABS.map(([v, i, n]) => `<a data-v="${v}">${ic(i, 22)}<span>${n}</span></a>`).join('');
  $('#search-ic').innerHTML = ic('search', 18);
  $('#bell-btn').insertAdjacentHTML('afterbegin', ic('bell'));
  $('#menu-btn').innerHTML = ic('menu');
  applyTheme();
  UI.refreshSide();
  const origBuild = Board.prototype._build;
  Board.prototype._build = function () { this.coords = this.coords && Store.d.settings.coords; origBuild.call(this); };
  $$('#nav a').forEach((a) => a.addEventListener('click', () => go(a.dataset.v)));
  $$('#tabbar a').forEach((a) => a.addEventListener('click', () => { if (a.dataset.v === '_menu') document.body.classList.toggle('drawer'); else go(a.dataset.v); }));
  $('.logo').addEventListener('click', () => go('home'));
  $('#me').addEventListener('click', () => go('profile'));
  $('#ava-btn').addEventListener('click', () => go('profile'));
  $('#menu-btn').addEventListener('click', () => document.body.classList.toggle('drawer'));
  $('#scrim').addEventListener('click', () => document.body.classList.remove('drawer'));
  $('#theme-btn').addEventListener('click', () => { Store.d.settings.light = !Store.d.settings.light; Store.save(); applyTheme(); });
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') UI.closeModal(); });
  setupSearch();
  setupBell();
  bellDot();
  Api.ping();
  setInterval(() => { if (Api.mode === 'server') fetch('api/ping').catch(() => {}); }, 20000);
  Store.checkDays();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  go(/xona=/i.test(location.hash) ? 'online' : 'home');
})();
