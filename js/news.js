// GM CHESS — Yangiliklar: jonli turnirlar (Lichess Broadcast API), partiyalarni kuzatish va tahlil
(function () {
  'use strict';
  const G = window.GM;
  const { $, $$, esc, ic, fig, UI, go, Views, onCleanup, renderMoves, coachBox } = G;
  const view = () => $('#view');
  const API = 'https://lichess.org/api/broadcast';
  const FLAG = {
    UZB: '🇺🇿', IND: '🇮🇳', USA: '🇺🇸', NOR: '🇳🇴', CHN: '🇨🇳', FRA: '🇫🇷',
    GER: '🇩🇪', NED: '🇳🇱', ARM: '🇦🇲', AZE: '🇦🇿', KAZ: '🇰🇿', ESP: '🇪🇸',
    ITA: '🇮🇹', POL: '🇵🇱', UKR: '🇺🇦', HUN: '🇭🇺', IRI: '🇮🇷', TUR: '🇹🇷',
    ARG: '🇦🇷', BRA: '🇧🇷', CAN: '🇨🇦', ENG: '🇬🇧', SRB: '🇷🇸', ROU: '🇷🇴',
    VIE: '🇻🇳', PER: '🇵🇪', ISR: '🇮🇱', GEO: '🇬🇪', CZE: '🇨🇿', SWE: '🇸🇪',
    KGZ: '🇰🇬', TJK: '🇹🇯', TKM: '🇹🇲', MGL: '🇲🇳', PHI: '🇵🇭', CUB: '🇨🇺',
    FID: '🏳', SUI: '🇨🇭', AUT: '🇦🇹', BEL: '🇧🇪', GRE: '🇬🇷', EGY: '🇪🇬',
  };
  // Windows bayroq emojilarini ko'rsatmaydi — shuning uchun kichik belgi; O'zbekiston uchun haqiqiy bayroq
  const UZF = '<svg class="flag" viewBox="0 0 30 20"><rect width="30" height="20" fill="#1eb53a"/><rect width="30" height="13.3" fill="#fff"/><rect width="30" height="6.4" fill="#0099b5"/><rect y="6.4" width="30" height=".6" fill="#ce1126"/><rect y="12.7" width="30" height=".6" fill="#ce1126"/><circle cx="6" cy="3.2" r="2.2" fill="#fff"/><circle cx="6.8" cy="3.2" r="2" fill="#0099b5"/></svg>';
  void FLAG;
  const flag = (f) => (!f ? '' : f === 'UZB' ? UZF : `<span class="fed">${esc(f)}</span>`);
  // Lichess nomlarni brauzer tiliga tarjima qiladi — o'zbekchaga keltiramiz
  const uzName = (n) => String(n || '')
    .replace(/Раунд|Тур|Round/gi, 'Tur').replace(/(\d+)\s*парти\S*|Game\s*(\d+)/gi, (m, a, b) => `${a || b}-o'yin`).replace(/парти\S*/gi, "o'yin")
    .replace(/Полуфиналы|Полуфинал|Semifinals?/gi, 'Yarim final').replace(/Четвертьфиналы|Четвертьфинал|Quarterfinals?/gi, 'Chorak final')
    .replace(/Финал|Final(s)?/g, 'Final').replace(/Тай-брейк|Tiebreaks?/gi, 'Tay-brek');
  const MON = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const cache = {};
  async function getJson(url, ttl) {
    const c = cache[url];
    if (c && Date.now() - c.t < (ttl || 60000)) return c.v;
    const r = await fetch(url);
    if (!r.ok) throw new Error('http ' + r.status);
    const v = await r.json();
    cache[url] = { t: Date.now(), v };
    return v;
  }
  const offline = (box) => { box.innerHTML = `<div class="empty">${ic('wifi_off', 44)}<h3 style="justify-content:center">Uzr, afsuski internet bilan aloqa yo'q</h3><p>Yangiliklarni ko'rish uchun internetga ulaning.</p></div>`; };
  const fmtDate = (ms) => {
    if (!ms) return '';
    const d = new Date(ms), L = window.I18N && I18N.lang;
    if (L && L !== 'uz' && L !== 'uz-cyrl') { try { return d.toLocaleDateString(L, { day: 'numeric', month: 'short' }); } catch (e) { /* */ } }
    return `${d.getDate()}-${MON[d.getMonth()]}`;
  };
  const clk = (ms) => { if (ms == null) return ''; const s = Math.max(0, Math.round(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

  // ================= YANGILIKLAR (turnirlar ro'yxati) =================
  Views.news = function () {
    view().innerHTML = `
      ${G.hero({ title: 'Shaxmat <em>yangiliklari</em>', sub: "Dunyodagi eng kuchli turnirlarni jonli kuzating: partiyalar, natijalar va Stockfish tahlili. O'zbek shaxmatchilari alohida belgilanadi.", art: 'king', sm: true })}
      <div id="nbox"><div class="card"><div class="loader"></div></div></div>`;
    const box = $('#nbox');
    if (!navigator.onLine) return offline(box);
    getJson(`${API}/top?page=1`, 60000).then((j) => {
      const card = (t, live) => {
        const r = t.round || {};
        const info = t.tour.info || {};
        const uz = /uzbek|o'zbek|tashkent|samarkand|sindarov|abdusattorov|yakubboev/i.test(t.tour.name + ' ' + (info.players || '') + ' ' + (info.location || ''));
        return `<div class="card news-card click" data-tour="${t.tour.id}" data-round="${r.id || ''}">
          <div class="news-img" ${t.tour.image ? `style="background-image:url('${esc(t.tour.image)}')"` : ''}>${!t.tour.image ? ic('broadcast', 40) : ''}${live && r.ongoing ? '<span class="live-badge"><i></i> JONLI</span>' : ''}${uz ? `<span class="uz-badge">${UZF}</span>` : ''}</div>
          <div class="news-body"><b>${esc(t.tour.name)}</b>
          <div class="small muted">${esc([info.location, info.format].filter(Boolean).join(' · '))}</div>
          ${info.players ? `<div class="small" style="margin-top:4px">${esc(info.players)}</div>` : ''}
          <div class="row small muted" style="margin-top:8px">${r.name ? `<span class="chip ${r.ongoing ? 'on' : ''}">${esc(uzName(r.name))}</span>` : ''}${t.tour.dates ? `<span>${fmtDate(t.tour.dates[0])} – ${fmtDate(t.tour.dates[1])}</span>` : ''}</div></div></div>`;
      };
      const act = (j.active || []).slice(0, 24);
      const up = (j.upcoming || []).slice(0, 9);
      const past = ((j.past || {}).currentPageResults || []).slice(0, 9);
      box.innerHTML = `
        <h3 class="sec-h">${ic('live')} Hozir davom etmoqda <span class="chip on">${act.length}</span></h3>
        <div class="grid g3 mb">${act.map((t) => card(t, true)).join('') || '<div class="empty small">Hozir jonli turnir yo‘q</div>'}</div>
        ${up.length ? `<h3 class="sec-h">${ic('calendar')} Tez orada</h3><div class="grid g3 mb">${up.map((t) => card(t)).join('')}</div>` : ''}
        ${past.length ? `<h3 class="sec-h">${ic('clock')} Yaqinda tugagan</h3><div class="grid g3">${past.map((t) => card(t)).join('')}</div>` : ''}
        <p class="small muted" style="margin-top:16px">Ma'lumotlar: Lichess Broadcast (bepul ochiq API).</p>`;
      $$('[data-tour]', box).forEach((c) => c.onclick = () => go('newsround', { tour: c.dataset.tour, round: c.dataset.round }));
    }).catch(() => offline(box));
  };

  // ================= TURNIR / TUR (partiyalar ro'yxati) =================
  Views.newsround = function (arg) {
    arg = arg || {};
    let timer = null;
    onCleanup(() => clearInterval(timer));
    view().innerHTML = `<div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Yangiliklar</button></div><div id="tbox"><div class="card"><div class="loader"></div></div></div>`;
    $('#back').onclick = () => go('news');
    const box = $('#tbox');
    if (!navigator.onLine) return offline(box);
    getJson(`${API}/${arg.tour}`, 60000).then((j) => {
      const tour = j.tour, rounds = j.rounds || [];
      let rid = arg.round || ((rounds.find((r) => r.ongoing) || rounds.filter((r) => r.finished).slice(-1)[0] || rounds[0] || {}).id);
      const info = tour.info || {};
      box.innerHTML = `
        <div class="card mb tour-head">${tour.image ? `<div class="tour-img" style="background-image:url('${esc(tour.image)}')"></div>` : ''}
          <div><h1 style="margin:0 0 6px">${esc(tour.name)}</h1><div class="muted small">${esc([info.location, info.format, info.tc].filter(Boolean).join(' · '))}</div>${info.players ? `<div style="margin-top:6px">${esc(info.players)}</div>` : ''}</div></div>
        <div class="chips" id="rnds">${rounds.map((r) => `<button data-r="${r.id}" class="${r.id === rid ? 'on' : ''}">${r.ongoing ? '<i class="live-dot"></i>' : ''}${esc(uzName(r.name))}</button>`).join('')}</div>
        <div id="games"></div>`;
      const showRound = (id) => {
        rid = id;
        $$('#rnds button').forEach((b) => b.classList.toggle('on', b.dataset.r === id));
        const gbox = $('#games');
        gbox.innerHTML = '<div class="card"><div class="loader"></div></div>';
        const load = () => getJson(`${API}/-/-/${id}`, 8000).then((rj) => {
          if (rid !== id || !$('#games')) return;
          const games = rj.games || [];
          gbox.innerHTML = `<div class="grid g3">${games.map((gm) => {
            const [w, b] = gm.players || [{}, {}];
            const res = gm.status && gm.status !== '*' ? gm.status : '';
            const pl = (p) => `<div class="gp-row">${flag(p.fed)} ${p.title ? `<span class="tag sm">${esc(p.title)}</span>` : ''}<b>${esc(p.name || '?')}</b><small class="muted">${p.rating || ''}</small><span class="gp-clk">${p.clock != null && !res ? clk(p.clock) : ''}</span></div>`;
            return `<div class="card op-card bc-game" data-g="${gm.id}"><div class="mini"></div>${pl(b)}${pl(w)}<div class="foot"><span class="chip ${res ? '' : 'on'}">${res || '<i class="live-dot"></i> Davom etmoqda'}</span><span class="play-ic">${ic('play', 16)}</span></div></div>`;
          }).join('') || '<div class="empty small">Bu turda hali partiya yo‘q</div>'}</div>`;
          games.forEach((gm) => { const el = $(`[data-g="${gm.id}"] .mini`, gbox); if (el && gm.fen) { try { G.miniBoard(el, gm.fen.split(' ').length > 1 ? gm.fen : gm.fen + ' w - - 0 1', 'w'); } catch (e) { /* */ } } });
          $$('[data-g]', gbox).forEach((c) => c.onclick = () => go('bcgame', { tour: arg.tour, round: id, game: c.dataset.g, title: tour.name }));
        }).catch(() => { if (!$('#games')) return; gbox.innerHTML = `<div class="empty small">${ic('x', 30)}Yuklab bo'lmadi</div>`; });
        load();
        clearInterval(timer);
        const r = rounds.find((x) => x.id === id);
        if (r && r.ongoing) timer = setInterval(load, 20000);
      };
      $$('#rnds button').forEach((b) => b.onclick = () => showRound(b.dataset.r));
      if (rid) showRound(rid);
    }).catch(() => offline(box));
  };

  // ================= JONLI PARTIYA =================
  function splitPgn(all, gameId) {
    const parts = all.split(/\n\n(?=\[Event )/);
    return parts.find((p) => p.includes(`/${gameId}"`)) || null;
  }
  function clocksFrom(pgn) {
    const out = [];
    pgn.replace(/\[%clk (\d+):(\d+):(\d+)\]/g, (_, h, m, s) => { out.push((+h * 3600 + +m * 60 + +s) * 1000); return ''; });
    return out;
  }
  Views.bcgame = function (arg) {
    let timer = null, k = -1, follow = true, engineOn = false, gen = 0, data = null;
    onCleanup(() => { clearInterval(timer); gen++; });
    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} ${esc(arg.title || 'Turnir')}</button><span class="chip" id="bcst"></span></div>
      <div class="play">
        <div class="board-col"><div class="evalbar" id="eb"></div><div class="board-stack"><div class="board-area"><div class="player" id="ptop"></div><div id="bd"></div><div class="player" id="pbot"></div></div>
          <div class="ctrl" id="bctrl"><button class="btn" data-n="first">${ic('first')}</button><button class="btn" data-n="prev">${ic('prev')}</button><button class="btn pri" data-n="next">${ic('next')}</button><button class="btn" data-n="last">${ic('last')}</button><button class="btn" data-n="flip">${ic('flip')}</button></div></div></div>
        <div class="panel">
          <div class="card"><div class="row" style="justify-content:space-between"><div><div class="stat-l">Stockfish bahosi</div><div class="stat-n green" id="evn">—</div></div><button class="btn sm" id="eng">${ic('cpu', 14)} Dvigatel</button></div><div id="lines" class="small hidden" style="margin-top:8px"></div></div>
          <div class="coach" id="coach"></div>
          <div class="moves" id="mv"></div>
          <button class="btn pri" id="an">${ic('analysis', 16)} To'liq tahlil qilish</button>
        </div>
      </div>`;
    $('#back').onclick = () => go('newsround', { tour: arg.tour, round: arg.round });
    const board = new Board($('#bd'), { movable: null, orientation: 'w' });
    const coach = $('#coach');
    Store.unlock('news_watch');
    function players() {
      if (!data) return;
      const top = board.orientation === 'w' ? 'b' : 'w', bot = top === 'w' ? 'b' : 'w';
      const p = (c) => {
        const H = data.headers, pre = c === 'w' ? 'White' : 'Black';
        const fed = data.feds[c];
        const ci = k >= 0 ? (() => { for (let i = k; i >= 0; i--) if (data.moves[i].color === c && data.clocks[i] != null) return data.clocks[i]; return null; })() : null;
        return `<span class="ava">${flag(fed) || '♟'}</span><b>${H[pre + 'Title'] ? `<span class="tag sm">${esc(H[pre + 'Title'])}</span> ` : ''}${esc(H[pre] || '?')} <small class="muted">${esc(H[pre + 'Elo'] || '')}</small></b>${ci != null ? `<span class="clock ${data.live && k === data.moves.length - 1 && data.turn === c ? 'run' : ''}">${clk(ci)}</span>` : ''}`;
      };
      $('#ptop').innerHTML = p(top); $('#pbot').innerHTML = p(bot);
    }
    function show(anim) {
      const t = new Chess(data.start);
      for (let i = 0; i <= k; i++) t.move(data.moves[i].uci);
      board.setChess(t);
      board.lastMove = k >= 0 ? data.moves[k] : null;
      board.setArrows([]);
      board.render(anim);
      renderMoves($('#mv'), data.moves.map((m) => ({ san: m.san })), k, (x) => { k = x; follow = k === data.moves.length - 1; show(); }, 'w', 1);
      players();
      if (engineOn) live(t.fen()); else evalOnce(t.fen());
    }
    async function evalOnce(fen) {
      const token = ++gen;
      try {
        const a = await Coach.Api.analyze(fen, { movetime: 400 });
        if (token !== gen || !a.lines[0]) return;
        const turn = fen.split(' ')[1];
        G.evalBar($('#eb'), a.lines[0].score, turn, board.orientation);
        $('#evn').textContent = Coach.fmtScore(a.lines[0].score, turn);
      } catch (e) { /* */ }
    }
    async function live(fen) {
      const token = ++gen;
      const el = $('#lines'); el.classList.remove('hidden'); el.innerHTML = '<span class="muted">Hisoblanmoqda...</span>';
      try {
        const a = await Coach.Api.analyze(fen, { movetime: 900, multipv: 3 });
        if (token !== gen) return;
        const turn = fen.split(' ')[1];
        el.innerHTML = a.lines.map((l) => `<div style="padding:4px 0;border-bottom:1px solid var(--line)"><b class="green" style="display:inline-block;min-width:54px">${Coach.fmtScore(l.score, turn)}</b> ${Coach.pvSan(fen, l.pv, 7).map(fig).join(' ')}</div>`).join('');
        G.evalBar($('#eb'), a.lines[0].score, turn, board.orientation);
        $('#evn').textContent = Coach.fmtScore(a.lines[0].score, turn);
        const best = new Chess(fen).move(a.bestmove);
        if (best) board.setArrows([{ from: best.from, to: best.to, color: 'g' }]);
      } catch (e) { el.innerHTML = 'Dvigatel ishlamayapti.'; }
    }
    async function load() {
      try {
        const r = await fetch(`${API}/round/${arg.round}.pgn`, { cache: 'no-store' });
        const all = await r.text();
        const pgn = splitPgn(all, arg.game);
        if (!pgn) throw new Error('nf');
        const { headers, tokens } = Chess.parsePgn(pgn);
        const g = new Chess(headers.FEN || Chess.START_FEN);
        for (const tk of tokens) if (!g.move(tk)) break;
        const prevLen = data ? data.moves.length : 0;
        const rj = await getJson(`${API}/-/-/${arg.round}`, 15000).catch(() => null);
        const gm = rj && (rj.games || []).find((x) => x.id === arg.game);
        data = {
          pgn, headers, start: headers.FEN || Chess.START_FEN, moves: g.history(), clocks: clocksFrom(pgn), turn: g.turn,
          live: (headers.Result || '*') === '*', feds: { w: gm && gm.players && gm.players[0] && gm.players[0].fed, b: gm && gm.players && gm.players[1] && gm.players[1].fed },
        };
        $('#bcst').innerHTML = data.live ? '<i class="live-dot"></i> Jonli efir' : `Natija: ${esc(headers.Result)}`;
        if (follow || k < 0) k = data.moves.length - 1;
        if (data.moves.length > prevLen && prevLen) { Sound.forMove(data.moves[data.moves.length - 1]); }
        show(data.moves.length > prevLen && prevLen > 0);
        if (prevLen === 0) coachBox(coach, null, `${headers.White} — ${headers.Black}`, `${esc(headers.Event || '')}${headers.Opening ? ` · ${esc(headers.Opening)}` : ''}${data.live ? '<div class="tip">Partiya jonli: yangi yurishlar avtomatik qo‘shiladi.</div>' : ''}`);
        if (!data.live) clearInterval(timer);
      } catch (e) {
        if (!data) coachBox(coach, 'blunder', 'Yuklab bo‘lmadi', navigator.onLine ? 'Partiya topilmadi.' : "Uzr, afsuski internet bilan aloqa yo'q.");
      }
    }
    $$('#bctrl button').forEach((b) => b.onclick = () => {
      if (!data) return;
      const n = b.dataset.n;
      if (n === 'flip') { board.flip(); return show(); }
      const old = k;
      k = n === 'first' ? -1 : n === 'last' ? data.moves.length - 1 : n === 'prev' ? Math.max(-1, k - 1) : Math.min(data.moves.length - 1, k + 1);
      follow = k === data.moves.length - 1;
      if (k === old + 1 && k >= 0) Sound.forMove(data.moves[k]);
      show(k === old + 1);
    });
    G.keys((e) => {
      if (!data) return;
      if (e.key === 'ArrowRight' && k < data.moves.length - 1) { k++; follow = k === data.moves.length - 1; Sound.forMove(data.moves[k]); show(true); }
      if (e.key === 'ArrowLeft' && k > -1) { k--; follow = false; show(); }
    });
    $('#eng').onclick = () => { engineOn = !engineOn; $('#eng').classList.toggle('pri', engineOn); if (!engineOn) $('#lines').classList.add('hidden'); if (data) show(); };
    $('#an').onclick = () => { if (data) go('analysis', { pgn: data.pgn.replace(/\{[^}]*\}/g, ''), orient: board.orientation }); };
    load();
    timer = setInterval(load, 12000);
  };
})();
