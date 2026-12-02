// Shaxmat qoidalari: yurishlar, SAN, FEN, PGN, Chess960.
(function () {
  'use strict';
  const FILES = 'abcdefgh';
  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const KG = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  const sq = (f, r) => r * 8 + f;
  const fileOf = (s) => s & 7;
  const rankOf = (s) => s >> 3;
  const name = (s) => FILES[fileOf(s)] + (rankOf(s) + 1);
  const parseSq = (n) => sq(FILES.indexOf(n[0]), parseInt(n[1], 10) - 1);
  const colorOf = (p) => (p ? (p === p.toUpperCase() ? 'w' : 'b') : null);
  const typeOf = (p) => (p ? p.toUpperCase() : null);
  const opp = (c) => (c === 'w' ? 'b' : 'w');
  const withColor = (t, c) => (c === 'w' ? t.toUpperCase() : t.toLowerCase());

  function cloneState(s) {
    return { b: s.b.slice(), turn: s.turn, castle: Object.assign({}, s.castle), ep: s.ep, half: s.half, full: s.full };
  }

  function attacked(b, s, by) {
    const f = fileOf(s), r = rankOf(s);
    const on = (ff, rr) => ff >= 0 && ff < 8 && rr >= 0 && rr < 8;
    // piyoda
    const pr = by === 'w' ? r - 1 : r + 1;
    const P = withColor('P', by);
    if (on(f - 1, pr) && b[sq(f - 1, pr)] === P) return true;
    if (on(f + 1, pr) && b[sq(f + 1, pr)] === P) return true;
    const N = withColor('N', by), K = withColor('K', by);
    for (const [df, dr] of KN) if (on(f + df, r + dr) && b[sq(f + df, r + dr)] === N) return true;
    for (const [df, dr] of KG) if (on(f + df, r + dr) && b[sq(f + df, r + dr)] === K) return true;
    const B = withColor('B', by), R = withColor('R', by), Q = withColor('Q', by);
    for (const [df, dr] of DIAG) {
      let ff = f + df, rr = r + dr;
      while (on(ff, rr)) {
        const p = b[sq(ff, rr)];
        if (p) { if (p === B || p === Q) return true; break; }
        ff += df; rr += dr;
      }
    }
    for (const [df, dr] of ORTH) {
      let ff = f + df, rr = r + dr;
      while (on(ff, rr)) {
        const p = b[sq(ff, rr)];
        if (p) { if (p === R || p === Q) return true; break; }
        ff += df; rr += dr;
      }
    }
    return false;
  }

  function attackersOf(b, s, by) {
    // s katakni hujum qilayotgan by rangdagi figuralar kataklari
    const res = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || colorOf(p) !== by) continue;
      if (pieceAttacks(b, i, s)) res.push(i);
    }
    return res;
  }

  function pieceAttacks(b, from, to) {
    const p = b[from], t = typeOf(p), c = colorOf(p);
    const df = fileOf(to) - fileOf(from), dr = rankOf(to) - rankOf(from);
    if (t === 'P') return Math.abs(df) === 1 && dr === (c === 'w' ? 1 : -1);
    if (t === 'N') return (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1);
    if (t === 'K') return Math.max(Math.abs(df), Math.abs(dr)) === 1;
    const diag = Math.abs(df) === Math.abs(dr) && df !== 0;
    const orth = (df === 0) !== (dr === 0);
    if ((t === 'B' && !diag) || (t === 'R' && !orth) || (t === 'Q' && !diag && !orth)) return false;
    const sf = Math.sign(df), sr = Math.sign(dr);
    let f = fileOf(from) + sf, r = rankOf(from) + sr;
    while (sq(f, r) !== to) {
      if (b[sq(f, r)]) return false;
      f += sf; r += sr;
    }
    return true;
  }

  function kingSq(b, c) {
    const K = withColor('K', c);
    for (let i = 0; i < 64; i++) if (b[i] === K) return i;
    return -1;
  }

  class Chess {
    constructor(fen, opts) {
      this.c960 = !!(opts && opts.chess960);
      this.load(fen || START_FEN, this.c960);
    }

    load(fen, chess960) {
      if (chess960 !== undefined) this.c960 = !!chess960;
      const parts = fen.trim().split(/\s+/);
      const rows = parts[0].split('/');
      if (rows.length !== 8) throw new Error('FEN xato');
      const b = new Array(64).fill(null);
      for (let i = 0; i < 8; i++) {
        let f = 0;
        const r = 7 - i;
        for (const ch of rows[i]) {
          if (/\d/.test(ch)) f += parseInt(ch, 10);
          else { if (f > 7) throw new Error('FEN xato'); b[sq(f, r)] = ch; f++; }
        }
        if (f !== 8) throw new Error('FEN xato');
      }
      const s = { b, turn: parts[1] === 'b' ? 'b' : 'w', castle: { K: -1, Q: -1, k: -1, q: -1 }, ep: -1, half: parseInt(parts[4] || '0', 10) || 0, full: parseInt(parts[5] || '1', 10) || 1 };
      const cs = parts[2] || '-';
      for (const ch of cs) {
        if (ch === '-') continue;
        const c = ch === ch.toUpperCase() ? 'w' : 'b';
        const back = c === 'w' ? 0 : 7;
        const ks = kingSq(b, c);
        if (ks < 0 || rankOf(ks) !== back) continue;
        const kf = fileOf(ks);
        const R = withColor('R', c);
        const low = ch.toLowerCase();
        if (low === 'k') {
          for (let f = 7; f > kf; f--) if (b[sq(f, back)] === R) { s.castle[c === 'w' ? 'K' : 'k'] = f; break; }
        } else if (low === 'q') {
          for (let f = 0; f < kf; f++) if (b[sq(f, back)] === R) { s.castle[c === 'w' ? 'Q' : 'q'] = f; break; }
        } else if (low >= 'a' && low <= 'h') {
          const f = FILES.indexOf(low);
          if (b[sq(f, back)] !== R) continue;
          const key = f > kf ? 'K' : 'Q';
          s.castle[c === 'w' ? key : key.toLowerCase()] = f;
          this.c960 = true;
        }
      }
      if (parts[3] && parts[3] !== '-') s.ep = parseSq(parts[3]);
      // pozitsiya to'g'riligini tekshirish (Stockfish noto'g'ri pozitsiyada to'xtaydi)
      const wk = b.filter((p) => p === 'K').length, bk = b.filter((p) => p === 'k').length;
      if (wk !== 1 || bk !== 1) throw new Error('FEN xato: har tomonda bitta shoh bo‘lishi kerak');
      if (attacked(b, kingSq(b, s.turn === 'w' ? 'b' : 'w'), s.turn)) throw new Error('FEN xato: navbati bo‘lmagan shoh shoh ostida');
      for (let f = 0; f < 8; f++) if (/[pP]/.test(b[sq(f, 0)] || '') || /[pP]/.test(b[sq(f, 7)] || '')) throw new Error('FEN xato: piyoda chetki qatorda');
      this.s = s;
      this.startFen = fen;
      this.hist = [];
      this.reps = {};
      this.reps[this.key()] = 1;
      return this;
    }

    key() { return this.fen().split(' ').slice(0, 4).join(' '); }

    fen() {
      const s = this.s;
      let out = '';
      for (let r = 7; r >= 0; r--) {
        let e = 0;
        for (let f = 0; f < 8; f++) {
          const p = s.b[sq(f, r)];
          if (!p) e++;
          else { if (e) { out += e; e = 0; } out += p; }
        }
        if (e) out += e;
        if (r) out += '/';
      }
      let cs = '';
      const std = !this.c960;
      const add = (k, c) => {
        const f = s.castle[k];
        if (f < 0) return;
        if (std) cs += k;
        else cs += c === 'w' ? FILES[f].toUpperCase() : FILES[f];
      };
      add('K', 'w'); add('Q', 'w'); add('k', 'b'); add('q', 'b');
      // ep faqat haqiqatan olish mumkin bo'lsa
      let ep = '-';
      if (s.ep >= 0) {
        const P = withColor('P', s.turn);
        const r = s.turn === 'w' ? 4 : 3;
        const f = fileOf(s.ep);
        if ((f > 0 && s.b[sq(f - 1, r)] === P) || (f < 7 && s.b[sq(f + 1, r)] === P)) ep = name(s.ep);
      }
      return `${out} ${s.turn} ${cs || '-'} ${ep} ${s.half} ${s.full}`;
    }

    get turn() { return this.s.turn; }
    get board() { return this.s.b; }
    piece(n) { return this.s.b[typeof n === 'string' ? parseSq(n) : n]; }

    _pseudo(s) {
      const b = s.b, c = s.turn, out = [];
      const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
      const push = (from, to, flags, extra) => out.push(Object.assign({ from, to, piece: b[from], captured: b[to] || null, flags }, extra || {}));
      for (let i = 0; i < 64; i++) {
        const p = b[i];
        if (!p || colorOf(p) !== c) continue;
        const t = typeOf(p), f = fileOf(i), r = rankOf(i);
        if (t === 'P') {
          const d = c === 'w' ? 1 : -1, start = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0;
          const addP = (to, flags, extra) => {
            if (rankOf(to) === last) for (const pr of ['Q', 'R', 'B', 'N']) push(i, to, flags + 'p', Object.assign({ promo: pr }, extra || {}));
            else push(i, to, flags, extra);
          };
          if (on(f, r + d) && !b[sq(f, r + d)]) {
            addP(sq(f, r + d), 'n');
            if (r === start && !b[sq(f, r + 2 * d)]) push(i, sq(f, r + 2 * d), 'b');
          }
          for (const df of [-1, 1]) {
            if (!on(f + df, r + d)) continue;
            const to = sq(f + df, r + d);
            if (b[to] && colorOf(b[to]) !== c) addP(to, 'c');
            else if (to === s.ep) push(i, to, 'e', { captured: withColor('P', opp(c)) });
          }
        } else if (t === 'N' || t === 'K') {
          for (const [df, dr] of t === 'N' ? KN : KG) {
            if (!on(f + df, r + dr)) continue;
            const to = sq(f + df, r + dr);
            if (!b[to]) push(i, to, 'n');
            else if (colorOf(b[to]) !== c) push(i, to, 'c');
          }
        } else {
          const dirs = t === 'B' ? DIAG : t === 'R' ? ORTH : DIAG.concat(ORTH);
          for (const [df, dr] of dirs) {
            let ff = f + df, rr = r + dr;
            while (on(ff, rr)) {
              const to = sq(ff, rr);
              if (!b[to]) push(i, to, 'n');
              else { if (colorOf(b[to]) !== c) push(i, to, 'c'); break; }
              ff += df; rr += dr;
            }
          }
        }
      }
      // rokirovka
      const back = c === 'w' ? 0 : 7;
      const ks = kingSq(b, c);
      if (ks >= 0 && rankOf(ks) === back && !attacked(b, ks, opp(c))) {
        for (const side of ['K', 'Q']) {
          const key = c === 'w' ? side : side.toLowerCase();
          const rf = s.castle[key];
          if (rf < 0) continue;
          const rs = sq(rf, back);
          if (b[rs] !== withColor('R', c)) continue;
          const kf = fileOf(ks);
          const kt = side === 'K' ? 6 : 2, rt = side === 'K' ? 5 : 3;
          const lo = Math.min(kf, rf, kt, rt), hi = Math.max(kf, rf, kt, rt);
          let ok = true;
          for (let ff = lo; ff <= hi; ff++) {
            const x = sq(ff, back);
            if (x !== ks && x !== rs && b[x]) { ok = false; break; }
          }
          if (!ok) continue;
          const a = Math.min(kf, kt), z = Math.max(kf, kt);
          for (let ff = a; ff <= z; ff++) if (attacked(b, sq(ff, back), opp(c))) { ok = false; break; }
          if (!ok) continue;
          out.push({ from: ks, to: sq(kt, back), piece: b[ks], captured: null, flags: side.toLowerCase(), rookFrom: rs, rookTo: sq(rt, back) });
        }
      }
      return out;
    }

    _apply(s, m) {
      const b = s.b, c = s.turn;
      let p = b[m.from];
      b[m.from] = null;
      if (m.flags === 'k' || m.flags === 'q') {
        b[m.rookFrom] = null;
        b[m.to] = p;
        b[m.rookTo] = withColor('R', c);
      } else {
        if (m.flags === 'e') b[sq(fileOf(m.to), rankOf(m.from))] = null;
        if (m.promo) p = withColor(m.promo, c);
        b[m.to] = p;
      }
      const back = c === 'w' ? 0 : 7, oback = c === 'w' ? 7 : 0;
      if (typeOf(m.piece) === 'K') {
        if (c === 'w') { s.castle.K = -1; s.castle.Q = -1; } else { s.castle.k = -1; s.castle.q = -1; }
      }
      for (const key of ['K', 'Q', 'k', 'q']) {
        const kc = key === key.toUpperCase() ? 'w' : 'b';
        const rr = kc === 'w' ? 0 : 7;
        if (s.castle[key] < 0) continue;
        const rsq = sq(s.castle[key], rr);
        if ((kc === c && m.from === rsq && rr === back) || (kc !== c && m.to === rsq && rr === oback)) s.castle[key] = -1;
      }
      s.ep = m.flags === 'b' ? (m.from + m.to) / 2 : -1;
      if (typeOf(m.piece) === 'P' || m.captured) s.half = 0; else s.half++;
      if (c === 'b') s.full++;
      s.turn = opp(c);
    }

    _legal(s) {
      const res = [];
      for (const m of this._pseudo(s)) {
        const t = cloneState(s);
        this._apply(t, m);
        if (!attacked(t.b, kingSq(t.b, s.turn), t.turn)) res.push(m);
      }
      return res;
    }

    moves(opts) {
      const list = this._legal(this.s);
      const filt = opts && opts.square !== undefined ? (typeof opts.square === 'string' ? parseSq(opts.square) : opts.square) : null;
      const out = filt === null ? list : list.filter((m) => m.from === filt);
      for (const m of out) this._decorate(m, list);
      return out;
    }

    _decorate(m, list) {
      if (m.san) return m;
      m.color = this.s.turn;
      m.fromName = name(m.from);
      m.toName = name(m.to);
      m.uci = this.uciOf(m);
      let san;
      if (m.flags === 'k') san = 'O-O';
      else if (m.flags === 'q') san = 'O-O-O';
      else {
        const t = typeOf(m.piece);
        if (t === 'P') {
          san = (m.captured ? FILES[fileOf(m.from)] + 'x' : '') + name(m.to) + (m.promo ? '=' + m.promo : '');
        } else {
          const others = list.filter((o) => o !== m && o.to === m.to && o.from !== m.from && o.piece === m.piece && !o.rookFrom);
          let dis = '';
          if (others.length) {
            const sameFile = others.some((o) => fileOf(o.from) === fileOf(m.from));
            const sameRank = others.some((o) => rankOf(o.from) === rankOf(m.from));
            if (!sameFile) dis = FILES[fileOf(m.from)];
            else if (!sameRank) dis = String(rankOf(m.from) + 1);
            else dis = name(m.from);
          }
          san = t + dis + (m.captured ? 'x' : '') + name(m.to);
        }
      }
      const t2 = cloneState(this.s);
      this._apply(t2, m);
      const check = attacked(t2.b, kingSq(t2.b, t2.turn), opp(t2.turn));
      if (check) san += this._legal(t2).length === 0 ? '#' : '+';
      m.san = san;
      m.check = check;
      return m;
    }

    uciOf(m) {
      if (m.rookFrom !== undefined && this.c960) return name(m.from) + name(m.rookFrom);
      return name(m.from) + name(m.to) + (m.promo ? m.promo.toLowerCase() : '');
    }

    _find(input) {
      const list = this.moves();
      if (typeof input === 'object' && input) {
        const from = typeof input.from === 'string' ? parseSq(input.from) : input.from;
        const to = typeof input.to === 'string' ? parseSq(input.to) : input.to;
        const promo = input.promo ? input.promo.toUpperCase() : (input.promotion ? input.promotion.toUpperCase() : null);
        const okP = (m) => !m.promo || m.promo === (promo || 'Q');
        return list.find((m) => m.from === from && m.to === to && m.rookFrom === undefined && okP(m))
          || list.find((m) => m.from === from && m.rookFrom === to)
          || list.find((m) => m.from === from && m.to === to && okP(m)) || null;
      }
      const str = String(input).trim();
      if (/^[a-h][1-8][a-h][1-8][qrbnQRBN]?$/.test(str)) {
        const from = parseSq(str.slice(0, 2)), to = parseSq(str.slice(2, 4));
        const promo = str[4] ? str[4].toUpperCase() : null;
        // 960: shoh o'z ruhini "oladi"
        const castle = list.find((m) => m.from === from && m.rookFrom === to);
        if (castle) return castle;
        const m = list.find((x) => x.from === from && x.to === to && (!x.promo || x.promo === (promo || 'Q')));
        if (m) return m;
      }
      const norm = (x) => x.replace(/[+#!?]/g, '').replace(/0/g, 'O').replace(/=/, '').replace(/^([a-h]x?[a-h][18])([QRBN])$/, '$1$2');
      const want = norm(str);
      return list.find((m) => norm(m.san) === want) || null;
    }

    move(input) {
      const m = this._find(input);
      if (!m) return null;
      const fenBefore = this.fen();
      this.hist.push({ state: cloneState(this.s), move: m, fenBefore });
      this._apply(this.s, m);
      const k = this.key();
      this.reps[k] = (this.reps[k] || 0) + 1;
      m.fenBefore = fenBefore;
      m.fenAfter = this.fen();
      return m;
    }

    undo() {
      const h = this.hist.pop();
      if (!h) return null;
      const k = this.key();
      this.reps[k]--;
      this.s = h.state;
      return h.move;
    }

    history() { return this.hist.map((h) => h.move); }

    inCheck() { return attacked(this.s.b, kingSq(this.s.b, this.s.turn), opp(this.s.turn)); }
    checkSquare() { return this.inCheck() ? kingSq(this.s.b, this.s.turn) : -1; }
    isCheckmate() { return this.inCheck() && this._legal(this.s).length === 0; }
    isStalemate() { return !this.inCheck() && this._legal(this.s).length === 0; }
    isThreefold() { return (this.reps[this.key()] || 0) >= 3; }
    isFifty() { return this.s.half >= 100; }

    isInsufficient() {
      const pcs = [];
      for (let i = 0; i < 64; i++) { const p = this.s.b[i]; if (p && typeOf(p) !== 'K') pcs.push([typeOf(p), i]); }
      if (pcs.length === 0) return true;
      if (pcs.length === 1 && (pcs[0][0] === 'N' || pcs[0][0] === 'B')) return true;
      if (pcs.every((x) => x[0] === 'B')) {
        const col = (i) => (fileOf(i) + rankOf(i)) % 2;
        return pcs.every((x) => col(x[1]) === col(pcs[0][1]));
      }
      return false;
    }

    // {over, result:'1-0'|'0-1'|'1/2-1/2', reason}
    status() {
      if (this.isCheckmate()) return { over: true, result: this.s.turn === 'w' ? '0-1' : '1-0', reason: 'mot' };
      if (this.isStalemate()) return { over: true, result: '1/2-1/2', reason: 'pat' };
      if (this.isInsufficient()) return { over: true, result: '1/2-1/2', reason: 'material' };
      if (this.isThreefold()) return { over: true, result: '1/2-1/2', reason: 'takror' };
      if (this.isFifty()) return { over: true, result: '1/2-1/2', reason: '50' };
      return { over: false };
    }

    material() {
      const v = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
      let w = 0, bl = 0;
      for (const p of this.s.b) if (p) { if (colorOf(p) === 'w') w += v[typeOf(p)]; else bl += v[typeOf(p)]; }
      return { w, b: bl };
    }

    pgn(headers) {
      const h = Object.assign({ Event: 'Shaxmat Akademiyasi', Date: new Date().toISOString().slice(0, 10).replace(/-/g, '.') }, headers || {});
      if (this.startFen !== START_FEN) { h.SetUp = '1'; h.FEN = this.startFen; }
      if (this.c960) h.Variant = 'Chess960';
      let out = Object.keys(h).map((k) => `[${k} "${h[k]}"]`).join('\n') + '\n\n';
      const tmp = new Chess(this.startFen, { chess960: this.c960 });
      const parts = [];
      for (const m of this.history()) {
        if (tmp.turn === 'w') parts.push(tmp.s.full + '.');
        else if (!parts.length) parts.push(tmp.s.full + '...');
        parts.push(m.san);
        tmp.move(m.uci);
      }
      return out + parts.join(' ') + ' ' + (h.Result || '*');
    }

    static parsePgn(text) {
      const headers = {};
      text.replace(/\[(\w+)\s+"([^"]*)"\]/g, (_, k, v) => { headers[k] = v; return ''; });
      let body = text.replace(/\[[^\]]*\]/g, ' ');
      body = body.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
      let prev;
      do { prev = body; body = body.replace(/\([^()]*\)/g, ' '); } while (body !== prev);
      body = body.replace(/\$\d+/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').replace(/(1-0|0-1|1\/2-1\/2|\*)\s*$/, ' ');
      const tokens = body.split(/\s+/).filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t));
      return { headers, tokens };
    }

    static fromPgn(text) {
      const { headers, tokens } = Chess.parsePgn(text);
      const c960 = /960/.test(headers.Variant || '');
      const g = new Chess(headers.FEN || START_FEN, { chess960: c960 });
      for (const t of tokens) {
        if (!g.move(t)) throw new Error(`Noto'g'ri yurish: ${t}`);
      }
      return { game: g, headers };
    }

    static chess960Fen(n) {
      if (n === undefined) n = Math.floor(Math.random() * 960);
      const row = new Array(8).fill(null);
      let x = n;
      row[2 * (x % 4) + 1] = 'B'; x = Math.floor(x / 4);
      row[2 * (x % 4)] = 'B'; x = Math.floor(x / 4);
      const empty = () => row.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      row[empty()[x % 6]] = 'Q'; x = Math.floor(x / 6);
      const KNT = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
      const e = empty();
      row[e[KNT[x][0]]] = 'N'; row[e[KNT[x][1]]] = 'N';
      const rest = empty();
      row[rest[0]] = 'R'; row[rest[1]] = 'K'; row[rest[2]] = 'R';
      const w = row.join('');
      const files = FILES[rest[2]].toUpperCase() + FILES[rest[0]].toUpperCase();
      return { n, fen: `${w.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${w} w ${files}${files.toLowerCase()} - 0 1` };
    }
  }

  Chess.START_FEN = START_FEN;
  Chess.sq = sq; Chess.sqName = name; Chess.parseSq = parseSq; Chess.fileOf = fileOf; Chess.rankOf = rankOf;
  Chess.colorOf = colorOf; Chess.typeOf = typeOf; Chess.attacked = attacked; Chess.attackersOf = attackersOf; Chess.kingSq = kingSq;
  window.Chess = Chess;
})();
