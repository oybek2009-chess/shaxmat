// Stockfish API, yurishlarni baholash va o'zbekcha izohlar.
(function () {
  'use strict';
  const { colorOf, typeOf } = Chess;

  // ---- Brauzer ichidagi Stockfish (WASM) — telefon va internet sahifasi uchun ----
  const Wasm = {
    worker: null, queue: Promise.resolve(), handlers: null, opts: {},
    start() {
      if (this.worker) return;
      this.worker = new Worker('engine/stockfish-19-lite-single.js');
      this.worker.onmessage = (e) => { if (this.handlers) this.handlers(String(e.data)); };
      this.send('uci');
      this.send('setoption name Hash value 32');
    },
    send(s) { this.worker.postMessage(s); },
    set(name, v) { if (this.opts[name] === v) return; this.opts[name] = v; this.send(`setoption name ${name} value ${v}`); },
    search(body) {
      const job = () => new Promise((resolve, reject) => {
        this.start();
        const lines = [];
        const timer = setTimeout(() => { this.handlers = null; reject(new Error('timeout')); }, 60000);
        this.set('UCI_Chess960', body.chess960 ? 'true' : 'false');
        this.set('MultiPV', body.multipv || 1);
        this.set('Skill Level', body.skill === undefined || body.skill === null ? 20 : body.skill);
        this.handlers = (l) => {
          lines.push(l);
          if (l.startsWith('bestmove')) { clearTimeout(timer); this.handlers = null; resolve(parseSearch(lines, body.multipv || 1)); }
        };
        this.send('position fen ' + body.fen);
        let go = 'go';
        if (body.depth) go += ' depth ' + body.depth;
        if (body.movetime) go += ' movetime ' + Math.round(body.movetime * 1.6);
        if (!body.depth && !body.movetime) go += ' depth 12';
        this.send(go);
      });
      const p = this.queue.then(job, job);
      this.queue = p.catch(() => {});
      return p;
    },
  };

  function parseSearch(lines, multipv) {
    const pvs = {};
    let best = null;
    for (const line of lines) {
      if (line.startsWith('bestmove')) { const b = line.split(/\s+/)[1]; best = b && b !== '(none)' ? b : null; }
      else if (line.startsWith('info') && line.includes(' pv ') && line.includes(' score ')) {
        const t = line.split(/\s+/);
        const info = { multipv: 1 };
        for (let i = 1; i < t.length; i++) {
          if (['depth', 'seldepth', 'multipv', 'nodes', 'nps', 'time'].includes(t[i])) { info[t[i]] = +t[i + 1]; i++; }
          else if (t[i] === 'score') { info.score = { [t[i + 1]]: +t[i + 2] }; i += 2; }
          else if (t[i] === 'pv') { info.pv = t.slice(i + 1); break; }
        }
        pvs[info.multipv] = info;
      }
    }
    return { bestmove: best, lines: Object.keys(pvs).map(Number).sort((a, b) => a - b).filter((k) => k <= multipv).map((k) => pvs[k]) };
  }

  const Api = {
    online: true,
    engine: true,
    mode: null, // 'server' | 'wasm'
    async ping() {
      try {
        const r = await fetch('api/ping', { cache: 'no-store' });
        if (!r.ok) throw new Error('no server');
        const j = await r.json();
        this.online = true; this.engine = true;
        this.mode = j.engine ? 'server' : 'wasm';
        return j;
      } catch (e) {
        this.mode = 'wasm';
        this.engine = typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined';
        return { ok: false, engine: this.engine, wasm: true };
      }
    },
    async ready() { if (!this.mode) await this.ping(); return this.mode; },
    async _post(url, body) {
      await this.ready();
      if (this.mode === 'wasm') return Wasm.search(body);
      const r = await fetch(url.slice(1), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      return j;
    },
    analyze(fen, o) {
      o = o || {};
      return this._post('/api/analyze', { fen, depth: o.depth, movetime: o.movetime || (o.depth ? undefined : 400), multipv: o.multipv || 1, chess960: !!o.chess960 });
    },
    bestMove(fen, o) {
      o = o || {};
      return this._post('/api/move', { fen, skill: o.skill, elo: o.elo, movetime: o.movetime || 300, depth: o.depth, chess960: !!o.chess960 });
    },
    async chesscom(user) {
      await this.ready();
      if (this.mode === 'server') {
        const r = await fetch('api/chesscom?u=' + encodeURIComponent(user));
        return r.json();
      }
      // to'g'ridan-to'g'ri chess.com ochiq API (CORS ruxsat etilgan)
      const get = async (p) => {
        const r = await fetch('https://api.chess.com/pub/' + p);
        if (r.status === 404) { const e = new Error('nf'); e.nf = true; throw e; }
        if (!r.ok) throw new Error('http');
        return r.json();
      };
      try {
        const u = user.trim().toLowerCase();
        const [profile, stats] = await Promise.all([get(`player/${u}`), get(`player/${u}/stats`)]);
        let games = [];
        try {
          const arch = (await get(`player/${u}/games/archives`)).archives || [];
          for (const a of arch.slice(-2).reverse()) {
            const g = await (await fetch(a)).json();
            games = games.concat((g.games || []).reverse());
            if (games.length >= 20) break;
          }
        } catch (e) { /* partiyalarsiz */ }
        return { profile, stats, games: games.slice(0, 20) };
      } catch (e) {
        if (e.nf) return { error: 'not_found' };
        return { error: navigator.onLine ? 'http' : 'offline' };
      }
    },
  };

  // Navbatdagi tomon nuqtai nazaridan baho -> sentipeshka (cp)
  function scoreCp(score) {
    if (!score) return 0;
    if (score.mate !== undefined) return score.mate > 0 ? 10000 - score.mate * 10 : -10000 - score.mate * 10;
    return score.cp;
  }
  // g'alaba ehtimoli 0..100
  function winPct(cp) {
    const c = Math.max(-1500, Math.min(1500, cp));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1);
  }
  function accuracyFromLoss(loss) {
    return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
  }
  function fmtScore(score, turn) {
    // oq nuqtai nazaridan matn
    if (!score) return '0.0';
    const sign = turn === 'w' ? 1 : -1;
    if (score.mate !== undefined) {
      const m = score.mate * sign;
      return (m > 0 ? '+' : '-') + 'M' + Math.abs(m);
    }
    const v = (score.cp * sign) / 100;
    return (v > 0 ? '+' : '') + v.toFixed(1);
  }

  // 10 xil baho (chess.com uslubida)
  const CLASSES = {
    brilliant: { label: 'Ajoyib', icon: '!!', color: '#1baca6' },
    great: { label: "Zo'r", icon: '!', color: '#5c8bb0' },
    best: { label: 'Eng yaxshi', icon: '\u2605', color: '#81b64c' },
    excellent: { label: "A'lo", icon: '\uD83D\uDC4D', color: '#96bc4b' },
    good: { label: 'Yaxshi', icon: '\u2713', color: '#95b776' },
    book: { label: 'Nazariya', icon: '\uD83D\uDCD6', color: '#a88865' },
    inaccuracy: { label: 'Noaniqlik', icon: '?!', color: '#f7c631' },
    mistake: { label: 'Xato', icon: '?', color: '#ffa459' },
    miss: { label: "Boy berildi", icon: '\u2715', color: '#ff7769' },
    blunder: { label: "Qo'pol xato", icon: '??', color: '#fa412d' },
  };

  // Baho belgisi (SVG doiracha) — taxtada va yurishlar ro'yxatida
  function badgeSvg(cls) {
    const c = CLASSES[cls];
    if (!c) return '';
    const glyph = {
      brilliant: '<text x="12" y="16.6" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff" font-family="Arial,sans-serif" letter-spacing="-1">!!</text>',
      great: '<text x="12" y="16.8" text-anchor="middle" font-size="13.5" font-weight="900" fill="#fff" font-family="Arial,sans-serif">!</text>',
      best: '<path d="M12 5.2l2 4.3 4.6.5-3.4 3.1 1 4.6-4.2-2.4-4.2 2.4 1-4.6L5.4 10l4.6-.5z" fill="#fff"/>',
      excellent: '<path d="M7 11h2.3v6.6H7zM10.4 17.6V11l2.6-4.2c.4-.6 1.5-.4 1.5.5V10h2.8c.9 0 1.5.8 1.3 1.6l-1.2 4.8c-.2.7-.8 1.2-1.5 1.2z" fill="#fff"/>',
      good: '<path d="M7.2 12.4l3.2 3.2 6.4-6.8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
      book: '<path d="M6.5 7.5c2-.6 3.8-.4 5.5.7v9c-1.7-1.1-3.5-1.3-5.5-.7zM17.5 7.5c-2-.6-3.8-.4-5.5.7v9c1.7-1.1 3.5-1.3 5.5-.7z" fill="#fff"/>',
      inaccuracy: '<text x="12" y="16.6" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff" font-family="Arial,sans-serif" letter-spacing="-.5">?!</text>',
      mistake: '<text x="12" y="16.9" text-anchor="middle" font-size="13.5" font-weight="900" fill="#fff" font-family="Arial,sans-serif">?</text>',
      miss: '<path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>',
      blunder: '<text x="12" y="16.6" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff" font-family="Arial,sans-serif" letter-spacing="-1">??</text>',
    }[cls];
    return `<svg viewBox="0 0 24 24" class="bdg"><circle cx="12" cy="12" r="11" fill="${c.color}" stroke="rgba(0,0,0,.55)" stroke-width="1.2"/><circle cx="12" cy="11" r="9.5" fill="url(#bdgShine)" opacity=".35"/>${glyph}</svg>`;
  }
  window.badgeSvg = badgeSvg;

  function classify(loss, isBest) {
    if (isBest || loss < 1) return 'best';
    if (loss < 3) return 'excellent';
    if (loss < 7) return 'good';
    if (loss < 12) return 'inaccuracy';
    if (loss < 22) return 'mistake';
    return 'blunder';
  }

  const NAME = { P: 'piyoda', N: 'ot', B: 'fil', R: 'ruh', Q: 'farzin', K: 'shoh' };
  const ACC = { P: 'piyodani', N: 'otni', B: 'filni', R: 'ruhni', Q: 'farzinni', K: 'shohni' };
  const YOUR = { P: 'piyodangizni', N: 'otingizni', B: 'filingizni', R: 'ruhingizni', Q: 'farzingizni', K: 'shohingizni' };
  const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function sanOf(fen, uci, c960) {
    try {
      const g = new Chess(fen, { chess960: c960 });
      const m = g.move(uci);
      return m ? m.san : uci;
    } catch (e) { return uci; }
  }
  function moveOf(fen, uci, c960) {
    try { const g = new Chess(fen, { chess960: c960 }); return g.move(uci); } catch (e) { return null; }
  }
  function pvSan(fen, pv, n, c960) {
    const g = new Chess(fen, { chess960: c960 });
    const out = [];
    for (const u of (pv || []).slice(0, n)) { const m = g.move(u); if (!m) break; out.push(m.san); }
    return out;
  }

  // Raqib yurishidan keyin hujumga uchragan eng qimmat figuramiz (javob figurasidan qimmatroq bo'lsa)
  function threatened(fen, reply, c960) {
    try {
      const g = new Chess(fen, { chess960: c960 });
      const me = g.turn === 'w' ? 'b' : 'w';
      g.move(reply.uci);
      const b = g.board;
      let best = null;
      for (let i = 0; i < 64; i++) {
        const p = b[i];
        if (!p || colorOf(p) !== me || typeOf(p) === 'K') continue;
        if (Chess.attackersOf(b, i, g.turn === 'w' ? 'b' : 'w').includes(reply.to) && VAL[typeOf(p)] > VAL[typeOf(reply.piece)]) {
          if (!best || VAL[typeOf(p)] > VAL[best]) best = typeOf(p);
        }
      }
      return best;
    } catch (e) { return null; }
  }

  // Qurbonlik: qimmat figura himoyasiz yoki arzonroq figura hujumi ostidagi katakka qo'yildi
  function isSacrifice(move, c960) {
    const t = typeOf(move.piece);
    if (t === 'P' || t === 'K' || move.promo) return false;
    try {
      const g = new Chess(move.fenAfter, { chess960: c960 });
      const b = g.board, me = move.color, them = g.turn;
      const att = Chess.attackersOf(b, move.to, them);
      if (!att.length) return false;
      const gained = move.captured ? VAL[typeOf(move.captured)] : 0;
      if (gained >= VAL[t]) return false;
      const minAtt = Math.min(...att.map((sq) => VAL[typeOf(b[sq])] || 0));
      const defended = Chess.attackersOf(b, move.to, me).length > 0;
      return !defended || minAtt < VAL[t];
    } catch (e) { return false; }
  }

  // Bitta yurishni to'liq baholash.
  // before: {fen, analysis}  - yurishdan oldingi pozitsiya va uning tahlili (navbatdagi o'yinchi = yuruvchi)
  // move:   Chess.move() qaytargan obyekt (fenAfter bor)
  // after:  analysis of fenAfter (navbat raqibda), yoki null agar o'yin tugagan bo'lsa
  function evaluateMove(before, move, after, opts) {
    opts = opts || {};
    const c960 = !!opts.chess960;
    const top = before.analysis.lines[0] || {};
    const cpBefore = scoreCp(top.score);
    let cpAfter;
    const g = new Chess(move.fenAfter, { chess960: c960 });
    const st = g.status();
    if (st.over) cpAfter = st.reason === 'mot' ? 10000 : 0;
    else cpAfter = -scoreCp(after.lines[0] && after.lines[0].score);
    const isBest = before.analysis.bestmove === move.uci;
    const loss = Math.max(0, winPct(cpBefore) - winPct(cpAfter));
    let cls = classify(loss, isBest);
    const wpB = winPct(cpBefore), wpA = winPct(cpAfter);
    // Ajoyib (!!): qurbonlik bo'lgan eng yaxshi (yoki deyarli) yurish
    if (loss < 2 && !st.over && isSacrifice(move, c960) && wpA >= 45 && (wpB < 97 || (top.score && top.score.mate > 0))) cls = 'brilliant';
    // Zo'r (!): yagona kuchli yurish (ikkinchi variant ancha yomon)
    else if (cls === 'best' && before.analysis.lines[1] && wpB > 12 && wpB < 93) {
      const second = winPct(scoreCp(before.analysis.lines[1].score));
      if (wpB - second >= 18) cls = 'great';
    }
    // Boy berildi (X): raqibni jazolash imkoniyati bor edi, lekin o'tkazib yuborildi (pozitsiya hali yomon emas)
    if (['inaccuracy', 'mistake', 'blunder'].includes(cls) && wpB >= 70 && wpA >= 40) {
      const bm = before.analysis.bestmove ? moveOf(before.fen, before.analysis.bestmove, c960) : null;
      const sc = top.score || {};
      if (sc.mate > 0 || (bm && bm.captured && VAL[typeOf(bm.captured)] >= 3)) cls = 'miss';
    }
    if (opts.book) cls = 'book';
    const res = {
      cls, loss, accuracy: isBest || cls === 'brilliant' || cls === 'great' ? 100 : accuracyFromLoss(loss),
      cpBefore, cpAfter, bestUci: before.analysis.bestmove,
      bestSan: before.analysis.bestmove ? sanOf(before.fen, before.analysis.bestmove, c960) : null,
      evalText: fmtScore(after && after.lines[0] ? after.lines[0].score : null, g.turn),
    };
    res.text = explain(before, move, after, res, opts);
    return res;
  }

  function explain(before, move, after, res, opts) {
    const c960 = !!opts.chess960;
    const t = typeOf(move.piece);
    const ply = opts.ply || 0;
    const good = [], warn = [], tips = [];
    const top = before.analysis.lines[0] || {};

    if (move.san.endsWith('#')) return 'Mot! Ajoyib yakun — siz g‘alaba qozondingiz! 🏆';

    if (move.flags === 'k' || move.flags === 'q') good.push('Rokirovka qildingiz — shohingiz xavfsiz joyga o‘tdi, ruh esa o‘yinga qo‘shildi.');
    if (move.captured) {
      const ct = typeOf(move.captured);
      if (VAL[ct] > VAL[t] && t !== 'K') good.push(`Arzonroq figura bilan raqibning ${ACC[ct]} oldingiz — foydali almashuv!`);
      else good.push(`Raqibning ${ACC[ct]} oldingiz.`);
    }
    if (move.promo) good.push(`Piyodangiz ${NAME[move.promo]}ga aylandi!`);
    if (move.check && !move.san.endsWith('#')) good.push('Shoh berdingiz.');
    if (ply < 20 && (t === 'N' || t === 'B') && Chess.rankOf(move.from) === (move.color === 'w' ? 0 : 7))
      good.push(`${cap(NAME[t])}ni rivojlantirdingiz — debyutda figuralarni tezroq o‘yinga olib chiqish muhim.`);
    if (ply < 12 && t === 'P' && ['e4', 'd4', 'e5', 'd5'].includes(move.toName))
      good.push('Markazni egallash uchun yaxshi yurish.');

    const cls = res.cls;
    const bestMove = res.bestUci ? moveOf(before.fen, res.bestUci, c960) : null;
    const bestScore = top.score || {};
    const afterTop = after && after.lines[0];
    const replyUci = after && after.bestmove;
    const reply = replyUci ? moveOf(move.fenAfter, replyUci, c960) : null;

    if (cls === 'best') good.unshift('Bu — Stockfish tanlagan eng yaxshi yurish!');
    if (cls === 'brilliant') good.unshift('Ajoyib! Figurani qurbon qilib, kuchli davom topdingiz — buni faqat kuchli o‘yinchilar ko‘radi!');
    if (cls === 'great') good.unshift('Zo‘r! Bu pozitsiyadagi yagona kuchli yurish — boshqa yurishlar ancha yomon edi.');
    if (cls === 'miss') {
      if (bestScore.mate > 0) warn.push(`Imkoniyat boy berildi: <b>${res.bestSan}</b> bilan ${bestScore.mate} yurishda mot qilish mumkin edi!`);
      else if (bestMove && bestMove.captured) warn.push(`Imkoniyat boy berildi: raqib xato qilgan edi, <b>${res.bestSan}</b> bilan ${ACC[typeOf(bestMove.captured)]} yutib olish mumkin edi.`);
      else warn.push(`Imkoniyat boy berildi: <b>${res.bestSan}</b> ancha kuchliroq edi.`);
    }

    if (cls === 'inaccuracy') warn.push(`Yomon emas, lekin <b>${res.bestSan}</b> kuchliroq edi.`);
    if (cls === 'mistake' || cls === 'blunder') {
      if (afterTop && afterTop.score && afterTop.score.mate > 0) {
        warn.push(`Ehtiyot bo‘ling: endi raqib ${afterTop.score.mate} yurishda mot qilishi mumkin (<b>${reply ? reply.san : ''}</b>).`);
      } else if (reply && reply.captured && VAL[typeOf(reply.captured)] >= 3) {
        warn.push(`Endi raqib <b>${reply.san}</b> bilan ${YOUR[typeOf(reply.captured)]} olishi mumkin.`);
      } else if (reply && reply.captured) {
        warn.push(`Raqib <b>${reply.san}</b> bilan ${YOUR[typeOf(reply.captured)]} yutib oladi.`);
      } else if (reply) {
        const th = threatened(move.fenAfter, reply, c960);
        if (th) warn.push(`Raqib <b>${reply.san}</b> bilan ${YOUR[th]} quvadi va tashabbusni oladi.`);
      }
      if (bestScore.mate > 0) warn.push(`Siz ${bestScore.mate} yurishda mot qilishingiz mumkin edi: <b>${res.bestSan}</b>!`);
      else if (bestMove && bestMove.captured && VAL[typeOf(bestMove.captured)] >= 3) warn.push(`<b>${res.bestSan}</b> bilan raqibning ${ACC[typeOf(bestMove.captured)]} olish mumkin edi.`);
      else if (res.bestSan) warn.push(`Yaxshiroq yurish: <b>${res.bestSan}</b>.`);
      if (!warn.length) warn.push('Bu yurish pozitsiyangizni ancha yomonlashtirdi.');
    }
    if ((cls === 'good' || cls === 'excellent') && res.bestSan && res.bestUci !== move.uci)
      tips.push(`Eng kuchli yurish <b>${res.bestSan}</b> edi.`);

    // Boshlovchilar uchun maslahatlar
    if (ply < 14) {
      const hist = opts.history || [];
      const mine = hist.filter((m) => m.color === move.color);
      if (t === 'Q' && ply < 10 && !move.captured) tips.push('Farzinni juda erta chiqarish xavfli — raqib uni quvib, vaqt yutadi.');
      if (t !== 'P' && !move.captured && mine.some((m) => m.to === move.from && m !== move)) tips.push('Debyutda bitta figurani ikki marta yurmaslikka harakat qiling — avval hammasini rivojlantiring.');
      if (t === 'K' && move.flags !== 'k' && move.flags !== 'q' && !move.captured) tips.push('Shohni rokirovkasiz yurish uni ochiq qoldiradi. Rokirovka qilishga intiling.');
      if (t === 'P' && (move.toName[0] === 'f' || move.toName[0] === 'g') && cls !== 'best' && cls !== 'excellent') tips.push('Shoh oldidagi piyodalarni surish uni zaiflashtiradi.');
    }

    let out = '';
    if (good.length) out += good.join(' ');
    if (warn.length) out += (out ? ' ' : '') + warn.join(' ');
    if (tips.length) out += `<div class="tip">${tips.join(' ')}</div>`;
    if (!out) {
      out = {
        brilliant: 'Ajoyib yurish!', great: 'Zo‘r yurish!', miss: 'Imkoniyat boy berildi.', best: 'Zo‘r yurish!', excellent: 'Juda yaxshi yurish.', good: 'Yaxshi, ishonchli yurish.',
        inaccuracy: 'Biroz aniqroq o‘ynash mumkin edi.', mistake: 'Bu xato.', blunder: 'Bu qo‘pol xato.', book: 'Nazariy yurish.',
      }[cls];
    }
    return out;
  }

  window.Coach = { Api, scoreCp, winPct, accuracyFromLoss, fmtScore, classify, evaluateMove, CLASSES, sanOf, pvSan, NAME, ACC };
})();
