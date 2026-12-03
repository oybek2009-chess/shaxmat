// GM CHESS — Ustoz BEK: shaxsiy murabbiy bilan partiya (yuz ifodalari va o'zbekcha gaplar)
(function () {
  'use strict';
  const G = window.GM;
  const { $, $$, esc, ic, fig, opp, UI, go, Views, onCleanup, renderMoves, coachBox } = G;
  const { Api, CLASSES } = Coach;
  const view = () => $('#view');
  const IMG = (k) => `img/bek/${k}.jpg`;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // BEKning gaplari (rasmdagi iboralar o'zbekchaga o'girilgan + qo'shimchalar)
  const SAY = {
    start: ["Qani, o'ynaymiz! Senga ko'rsatadigan bir nechta taktikam bor.", "Xo'sh, o'yin boshlandi! Keling, shaxmat sehrini ko'rsatamiz, keyin partiyani birga tahlil qilamiz.", "Tayyormisan? Har bir yurishingni kuzatib, maslahat berib boraman."],
    mirror: ["%m — menga oynadek javob berib, markazga da'vo qilding! Klassika, juda yoqadi.", "%m! Simmetrik javob. Klassik yo'l — yaxshi tanlov."],
    brilliant: ["Voy-bo'! Bu ajoyib qurbonlik! Men buni kutmagandim!", "!! Bunday yurishni grossmeysterlar qiladi. Qoyil!"],
    great: ["Zo'r! Bu yerda yagona kuchli yurish shu edi — topding!", "Aynan shunday! Juda aniq o'ynading."],
    best: ["Yaxshi yurish! G'oya to'g'ri.", "Zo'r o'ynading! Shunday davom et!", "Mukammal! Men ham aynan shunday yurardim."],
    excellent: ["Juda yaxshi! Shunday davom et.", "A'lo yurish, to'g'ri fikrlayapsan."],
    good: ["Yaxshi, ishonchli yurish.", "Yomon emas. Davom etamiz."],
    book: ["Nazariyani bilar ekansan — zo'r!", "Bu debyut kitoblarida yozilgan yurish. Barakalla!"],
    inaccuracy: ["Hmm... qiziq yurish.", "Hmm, yomon emas, lekin bundan ham yaxshisi bor edi."],
    mistake: ["Ehtiyot bo'l! Chuqurroq o'ylab ko'raylik.", "Yaxshi urinish, lekin bundan ham yaxshiroq qila olamiz."],
    miss: ["Eh, imkoniyatni boy berding! Raqibning xatosidan foydalanish kerak edi.", "Hmm... bu yerda yutuqli yurish bor edi. Keyingi safar diqqat qil!"],
    blunder: ["Voy... Bu jiddiy xato. Xavotir olma, sen uddalaysan!", "Uf! Figurani berib qo'yding. Orqaga qaytib, qayta o'ylab ko'r."],
    myMove: ["Mening yurishim: %m.", "%m. Endi sening navbating!", "Men %m yuraman. Qani, nima qilasan?"],
    check: ["Shoh! Shohingni himoya qil.", "Ehtiyot bo'l — shoh!"],
    hint: ["Maslahat: %m yurishini ko'rib chiq.", "Men %m ni tanlagan bo'lardim. Nima uchunligini o'ylab ko'r!"],
    win: ["Mot! Ajoyib partiya! Sen meni yutding!", "Zo'r o'ynading! Bu g'alaba haqli edi."],
    lose: ["Mot! Bu safar men yutdim. Keyingi partiyaga tayyormisan?", "Yaxshi urinish edi! Tahlil qilib, xatolardan o'rganamiz."],
    draw: ["Durang! Teng kurash bo'ldi.", "Durang — yaxshi natija! Keyingi safar g'alabaga intilamiz."],
    undo: ["Mayli, qayta o'ylab ko'r.", "Yaxshi qaror — xatoni tuzatish ham mahorat!"],
  };
  const FACE = {
    start: 'explain', mirror: 'explain', brilliant: 'surprised', great: 'celebrate', best: 'thumbs', excellent: 'thumbs', good: 'neutral', book: 'explain',
    inaccuracy: 'think', mistake: 'explain', miss: 'think', blunder: 'facepalm', myMove: 'calm', check: 'confident', hint: 'explain',
    win: 'celebrate', lose: 'confident', draw: 'calm', undo: 'calm', thinking: 'think',
  };
  const LV = [
    { id: 'learn', name: "O'rgatuvchi", desc: 'Yengil o‘ynaydi, ko‘p tushuntiradi', lvl: 2 },
    { id: 'mid', name: "O'rta", desc: 'Havaskorlar darajasi', lvl: 5 },
    { id: 'hard', name: 'Jiddiy', desc: 'Kuchli o‘yinchi kabi', lvl: 8 },
  ];
  let bekCfg = { lv: 'learn', color: 'w' };

  function bekStats() {
    const gs = Store.d.games.filter((g) => g.mode === 'bek');
    return { n: gs.length, w: gs.filter((g) => g.result === 'w').length, d: gs.filter((g) => g.result === 'd').length, l: gs.filter((g) => g.result === 'l').length, last: gs[0] };
  }

  Views.coach = function () {
    const s = bekStats();
    view().innerHTML = `
      <section class="hero bek-hero">
        <div class="hero-art"><div class="floor"></div><img class="bek-full" src="${IMG('full')}" alt="BEK"></div>
        <div class="hero-txt"><span class="tag">USTOZ</span><h1 style="margin-top:10px">Ustoz <em>BEK</em></h1>
          <p>Shaxsiy murabbiyingiz. BEK siz bilan partiya o'ynaydi, har bir yurishingizga baho beradi va o'zbek tilida tushuntiradi. O'rgan. O'sib bor. G'olib bo'l.</p>
          <button class="btn white big" data-hero-go="#bekset">BEK bilan o'ynash ${ic('arrow', 18)}</button></div>
        <div class="bek-mid">
          <div class="bek-say"><div class="bubble big light in" id="hsay1"><img src="${IMG('explain')}" alt="">Salom! Men — Ustoz BEK. Bugun birga nimani o'rganamiz?</div>
            <div class="bubble big in d2" id="hsay2"><img src="${IMG('thumbs')}" alt="">Har bir yurishingni kuzatib, maslahat berib boraman.</div></div>
          <div class="bek-feats">
            <div>${ic('sparkle', 20)}<b>Har yurishga baho</b><small>10 xil daraja</small></div>
            <div>${ic('chat', 20)}<b>O'zbekcha izoh</b><small>Nima uchun?</small></div>
            <div>${ic('target', 20)}<b>3 xil kuch</b><small>Sizga moslab</small></div>
            <div>${ic('bulb', 20)}<b>Maslahat</b><small>Qiyin paytda</small></div>
          </div>
        </div>
      </section>
      <div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px" id="bekw">
        <div class="card" id="bekset"><h3>${ic('coach')} Yangi partiya</h3>
          <div class="field"><label>BEK qanday o'ynasin?</label><div class="grid lvcards">${LV.map((l) => `<div class="card mode-card ${bekCfg.lv === l.id ? 'on' : ''}" data-lv="${l.id}"><b>${l.name}</b><small>${l.desc}</small></div>`).join('')}</div></div>
          <div class="field"><label>Sizning rangingiz</label><div class="seg" id="bcol"><button data-v="w">♔ Oq</button><button data-v="b">♚ Qora</button><button data-v="r">${ic('dice', 15)} Tasodifiy</button></div></div>
          <button class="btn pri big" id="bstart" style="width:100%">${ic('play', 18)} Boshlash</button></div>
        <div class="card"><h3>${ic('stats')} BEK bilan hisob</h3>
          <div class="bek-score"><img src="${IMG('confident')}" alt=""><div class="h2h-score"><span class="res-w" data-count="${s.w}">${s.w}</span><i>:</i><span class="res-d" data-count="${s.d}">${s.d}</span><i>:</i><span class="res-l" data-count="${s.l}">${s.l}</span><small>G'alaba · Durang · Mag'lubiyat</small></div></div>
          <div class="bek-bubbles">${['Yaxshi yurish! G‘oya to‘g‘ri.', 'Ehtiyot bo‘l! Chuqurroq o‘ylab ko‘raylik.', 'Keyingi partiyaga tayyormisan?'].map((t, i) => `<div class="bubble ${i === 0 ? 'light' : ''}"><img src="${IMG(['thumbs', 'think', 'neutral'][i])}" alt="">${t}</div>`).join('')}</div>
          ${s.last ? `<button class="btn" style="width:100%;margin-top:12px" id="blast">${ic('analysis', 16)} Oxirgi partiyani tahlil qilish</button>` : ''}</div>
      </div>`;
    if (innerWidth < 1000) $('#bekw').style.gridTemplateColumns = '1fr';
    $$('[data-lv]').forEach((c) => c.onclick = () => { bekCfg.lv = c.dataset.lv; $$('[data-lv]').forEach((x) => x.classList.toggle('on', x === c)); });
    $$('#bcol button').forEach((b) => { const on = b.dataset.v === bekCfg.color; b.classList.toggle('on', on); b.classList.toggle('g', on); b.onclick = () => { bekCfg.color = b.dataset.v; $$('#bcol button').forEach((x) => { x.classList.toggle('on', x === b); x.classList.toggle('g', x === b); }); }; });
    $('#bstart').onclick = () => go('bekgame', Object.assign({}, bekCfg));
    if ($('#blast')) $('#blast').onclick = () => go('analysis', { pgn: s.last.pgn, orient: s.last.color });
    G.wireHero(); G.fx.countUp(view());
    // bannerdagi BEK gaplari almashib turadi (jonli)
    const lines = [['explain', SAY.start[0]], ['thumbs', SAY.best[0]], ['think', SAY.inaccuracy[0]], ['surprised', SAY.brilliant[1]], ['explain', SAY.mistake[0]], ['celebrate', SAY.win[1]], ['neutral', SAY.lose[0].replace('Mot! Bu safar men yutdim. ', '')]];
    let li = 0;
    const iv = setInterval(() => {
      const el = $('#hsay' + (li % 2 ? 2 : 1));
      if (!el) return clearInterval(iv);
      const [face, text] = lines[li % lines.length];
      el.classList.remove('in'); void el.offsetWidth;
      el.innerHTML = `<img src="${IMG(face)}" alt="">${esc(text)}`;
      el.classList.add('in');
      li++;
    }, 3200);
    onCleanup(() => clearInterval(iv));
  };

  Views.bekgame = function (cfg) {
    cfg = cfg || Object.assign({}, bekCfg);
    const lv = LV.find((l) => l.id === cfg.lv) || LV[0];
    const L = G.LEVELS[lv.lvl - 1];
    const color = cfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.color;
    const g = new Chess();
    const marks = [], cache = new Map();
    let gen = 0, thinking = false, over = false, hints = 0;
    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Ustoz BEK</button><h2 style="margin:0">BEK bilan partiya</h2><span class="chip on">${ic('coach', 13)} ${lv.name}</span></div>
      <div class="play">
        <div class="board-col"><div class="board-area"><div class="player" id="ptop"></div><div id="bd"></div><div class="player" id="pbot"></div></div></div>
        <div class="panel">
          <div class="bek-panel card"><div class="bek-face"><img id="bface" src="${IMG('neutral')}" alt="BEK"></div><div class="bek-talk"><b>Ustoz BEK</b><div class="bubble big" id="bsay"></div></div></div>
          <div class="coach" id="coach"></div>
          <div class="tools"><button class="btn" id="hint">${ic('bulb')}<span>Maslahat</span></button><button class="btn" id="undo">${ic('undo')}<span>Orqaga</span></button><button class="btn" id="flip">${ic('flip')}<span>Aylantirish</span></button><button class="btn warn" id="resign">${ic('flag')}<span>Taslim</span></button></div>
          <div class="moves" id="mv"></div>
        </div>
      </div>`;
    const board = new Board($('#bd'), { orientation: color, movable: color });
    board.setChess(g);
    const coach = $('#coach');
    // BEK gapiradi: yuz ifodasi + nutq pufakchasi
    let faceT = 0;
    function say(kind, m) {
      const face = FACE[kind] || 'neutral';
      const img = $('#bface');
      if (img && !img.src.endsWith(`${face}.jpg`)) { img.classList.remove('pop'); void img.offsetWidth; img.src = IMG(face); img.classList.add('pop'); }
      const b = $('#bsay');
      if (b) { b.classList.remove('in'); void b.offsetWidth; b.textContent = pick(SAY[kind] || SAY.good).replace('%m', m || ''); b.classList.add('in'); b.classList.toggle('light', ['best', 'excellent', 'great', 'brilliant', 'win'].includes(kind)); }
      clearTimeout(faceT);
      if (!['win', 'lose', 'draw'].includes(kind)) faceT = setTimeout(() => { const i = $('#bface'); if (i && !over) i.src = IMG('neutral'); }, 4500);
    }
    function players() {
      const top = board.orientation === 'w' ? 'b' : 'w', bot = opp(top);
      const p = (c) => c === color ? `${G.avHtml('')}<b>${esc(Store.d.name)}</b>` : `<div class="ava"><img src="${IMG('neutral')}" alt=""></div><b>Ustoz BEK <small class="muted">${lv.name}</small></b>`;
      $('#ptop').innerHTML = p(top); $('#pbot').innerHTML = p(bot);
    }
    function refresh(anim) {
      const h = g.history();
      board.lastMove = h[h.length - 1] || null;
      board.render(anim);
      renderMoves($('#mv'), h.map((m, i) => ({ san: m.san, cls: marks[i] && marks[i].cls })), h.length - 1, (k) => { const mk = marks[k]; if (mk) coachBox(coach, mk.cls, `${CLASSES[mk.cls].label}: ${fig(h[k].san)}`, mk.text); }, 'w', 1);
      players();
    }
    const analyze = (f) => { if (!cache.has(f)) cache.set(f, Api.analyze(f, { movetime: 350, multipv: 2 }).catch(() => null)); return cache.get(f); };
    async function grade(m, fenBefore, ply, token) {
      coachBox(coach, null, `${fig(m.san)} — BEK o'ylayapti...`, '', true);
      const pre = await analyze(fenBefore);
      const done = new Chess(m.fenAfter).status().over;
      const post = done ? null : await analyze(m.fenAfter);
      if (token !== gen || !pre || (!done && !post)) return;
      const book = ply < 12 && OPENINGS.some((o) => o.moves.length > ply && g.history().slice(0, ply + 1).every((x, i) => o.moves[i] && o.moves[i].san.replace(/[+#]/g, '') === x.san.replace(/[+#]/g, '')));
      const ev = Coach.evaluateMove({ fen: fenBefore, analysis: pre }, m, post, { ply, history: g.history().slice(0, ply + 1), book: book && ['best', 'excellent', 'good', 'great'].includes(Coach.classify(0, true)) && false });
      if (book && ['best', 'excellent', 'good', 'great'].includes(ev.cls)) ev.cls = 'book';
      marks[ply] = ev;
      coachBox(coach, ev.cls, `${CLASSES[ev.cls].label} — ${fig(m.san)}`, ev.text);
      if (g.history().length - 1 === ply) { board.marks = { [m.to]: ev.cls }; board.render(); }
      // oynadek javob (1.e4 e5 kabi)
      const h = g.history();
      const prev = h[ply - 1];
      const mirror = prev && ply < 4 && m.color === 'b' && m.toName[0] === prev.toName[0] && +m.toName[1] === 9 - +prev.toName[1] && Chess.typeOf(m.piece) === Chess.typeOf(prev.piece);
      say(mirror && ['best', 'excellent', 'good', 'book'].includes(ev.cls) ? 'mirror' : ev.cls, m.san);
      if (['blunder', 'mistake'].includes(ev.cls)) Sound.play('bad'); else if (['best', 'great', 'brilliant'].includes(ev.cls)) Sound.play('good');
      refresh();
    }
    function afterMove(m, byUser, fenBefore) {
      board.marks = {};
      Sound.forMove(m);
      refresh(true);
      const ply = g.history().length - 1;
      if (byUser) grade(m, fenBefore, ply, gen);
      const st = g.status();
      if (st.over) return finish(st.result, st.reason);
      if (g.turn !== color) engineTurn(); else analyze(g.fen());
    }
    async function engineTurn() {
      if (over || g.turn === color) return;
      const token = gen;
      thinking = true;
      const t0 = performance.now();
      try {
        const r = await Api.bestMove(g.fen(), { skill: L.skill, depth: L.depth, movetime: L.mt });
        const wait = 1100 - (performance.now() - t0);
        if (wait > 0) await G.sleep(wait);
        if (token !== gen || over) return;
        const m = g.move(r.bestmove);
        thinking = false;
        if (m) {
          afterMove(m, false);
          setTimeout(() => { if (!over && token === gen) say(m.check ? 'check' : 'myMove', fig(m.san)); }, 1500);
        }
      } catch (e) { thinking = false; coachBox(coach, 'blunder', 'Stockfish ishlamayapti', "BEK hozir o'ylay olmayapti. Internet yoki dvigatelni tekshiring."); }
    }
    board.onMove = (mv) => {
      if (over || thinking || g.turn !== color) return;
      const fenBefore = g.fen();
      const m = g.move(mv);
      if (!m) return;
      board.setArrows([]);
      afterMove(m, true, fenBefore);
    };
    function finish(result, reason) {
      if (over) return;
      over = true; gen++;
      const res = result === '1/2-1/2' ? 'd' : (result === '1-0') === (color === 'w') ? 'w' : 'l';
      say(res === 'w' ? 'win' : res === 'l' ? 'lose' : 'draw');
      const mine = marks.filter(Boolean);
      const acc = mine.length ? Math.round(mine.reduce((s, x) => s + x.accuracy, 0) / mine.length) : null;
      const cnt = (k) => mine.filter((x) => x.cls === k).length;
      const pgn = g.pgn({ White: color === 'w' ? Store.d.name : 'Ustoz BEK', Black: color === 'b' ? Store.d.name : 'Ustoz BEK', Result: result, Event: 'GM CHESS: Ustoz BEK' });
      Store.d.games.unshift({ t: Date.now(), mode: 'bek', level: lv.lvl, opp: 'Ustoz BEK', color, result: res, acc, blunders: cnt('blunder'), mistakes: cnt('mistake'), inacc: cnt('inaccuracy'), plies: g.history().length, pgn });
      Store.d.games = Store.d.games.slice(0, 120); Store.save();
      if (g.history().length >= 6) {
        Store.addPoints(res === 'w' ? 25 + lv.lvl * 12 : res === 'd' ? 10 + lv.lvl * 3 : 6, `Ustoz BEK bilan partiya`);
        if (res === 'w') Store.unlock('bek_win');
        if (Store.d.games.filter((x) => x.mode === 'bek').length >= 5) Store.unlock('bek_games');
      }
      Sound.play(res === 'l' ? 'lose' : 'win');
      const reasons = { mot: 'Mot', pat: 'Pat', material: 'Material yetarli emas', takror: 'Uch marta takrorlanish', 50: '50 yurish qoidasi', taslim: "Taslim bo'lindi" };
      const box = UI.modal(`<img class="bek-modal" src="${IMG(res === 'w' ? 'celebrate' : res === 'l' ? 'confident' : 'calm')}" alt=""><h2>${res === 'w' ? "G'alaba! BEK ni yutdingiz" : res === 'l' ? 'BEK yutdi' : 'Durang'}</h2>
        <p class="muted">${reasons[reason] || ''} · ${result}${acc !== null ? ` · Aniqlik: <b>${acc}%</b>` : ''}</p>
        <div class="bubble big in ${res === 'w' ? 'light' : ''}" style="margin:0 auto 16px;max-width:380px">${esc($('#bsay').textContent)}</div>
        <div class="row" style="justify-content:center"><button class="btn pri" id="m-an">${ic('analysis', 16)} BEK bilan tahlil</button><button class="btn" id="m-ag">${ic('refresh', 16)} Yana</button><button class="btn" id="m-cl">Yopish</button></div>`);
      $('#m-an', box).onclick = () => go('analysis', { pgn, orient: color });
      $('#m-ag', box).onclick = () => go('bekgame', cfg);
      $('#m-cl', box).onclick = () => UI.closeModal();
      refresh();
    }
    $('#back').onclick = () => go('coach');
    $('#flip').onclick = () => { board.flip(); players(); };
    $('#resign').onclick = () => { if (over || !g.history().length) return go('coach'); finish(color === 'w' ? '0-1' : '1-0', 'taslim'); };
    $('#undo').onclick = () => {
      if (thinking || over || !g.history().length) return;
      gen++;
      g.undo();
      if (g.turn !== color && g.history().length) g.undo();
      marks.length = g.history().length;
      board.marks = {}; board.setArrows([]);
      refresh(); say('undo');
      if (g.turn !== color) engineTurn();
    };
    $('#hint').onclick = async () => {
      if (over || thinking || g.turn !== color) return;
      const a = await analyze(g.fen());
      if (!a || !a.bestmove) return;
      const m = new Chess(g.fen()).move(a.bestmove);
      hints++;
      board.setArrows([{ from: m.from, to: m.to, color: 'g' }]);
      say('hint', fig(m.san));
    };
    onCleanup(() => { gen++; over = true; clearTimeout(faceT); });
    refresh();
    say('start');
    if (g.turn !== color) engineTurn(); else analyze(g.fen());
  };
})();
