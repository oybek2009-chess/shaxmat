// Profil, ballar, unvonlar, yutuqlar, statistika va ovozlar (localStorage).
(function () {
  'use strict';
  const KEY = 'shaxmat_akademiya_v1';

  const RANKS = [
    { pts: 0, name: "Yangi boshlovchi", short: 'Boshlovchi', icon: '♙' },
    { pts: 200, name: 'Havaskor', short: 'Havaskor', icon: '♘' },
    { pts: 500, name: '3-razryad', short: '3-razryad', icon: '♗' },
    { pts: 1000, name: '2-razryad', short: '2-razryad', icon: '♖' },
    { pts: 2000, name: '1-razryad', short: '1-razryad', icon: '♕' },
    { pts: 3500, name: 'Usta nomzodi (CM)', short: 'CM', icon: '🥉' },
    { pts: 5500, name: 'FIDE ustasi (FM)', short: 'FM', icon: '🥈' },
    { pts: 8000, name: 'Xalqaro usta (IM)', short: 'IM', icon: '🥇' },
    { pts: 12000, name: 'Grossmeyster (GM)', short: 'GM', icon: '👑' },
    { pts: 20000, name: 'Super Grossmeyster', short: 'Super GM', icon: '💎' },
  ];

  const THEMES = [
    { id: 'grafit', name: 'Grafit', light: '#d6d6d3', dark: '#5b5b5b' },
    { id: 'mono', name: 'Qora-oq', light: '#e8e8e4', dark: '#2f2f2f' },
    { id: 'emerald', name: 'Zumrad', light: '#ebecd0', dark: '#739552' },
    { id: 'slate', name: 'Tun', light: '#c8d0dc', dark: '#5d6b82' },
    { id: 'ocean', name: 'Okean', light: '#dee3e6', dark: '#4b7399' },
    { id: 'wood', name: "Yog'och", light: '#f0d9b5', dark: '#b58863' },
    { id: 'walnut', name: "Yong'oq", light: '#e8c99b', dark: '#8b5a2b' },
    { id: 'sand', name: 'Qum', light: '#f0e6d2', dark: '#c2a878' },
    { id: 'marble', name: 'Marmar', light: '#eeeeea', dark: '#9a9a96' },
    { id: 'tournament', name: 'Turnir', light: '#e9e9e4', dark: '#4b7b5b' },
    { id: 'coral', name: 'Marjon', light: '#f4e4d6', dark: '#c97b63' },
    { id: 'violet', name: 'Binafsha', light: '#e6dcf5', dark: '#8b6fb8' },
    { id: 'ice', name: 'Muz', light: '#eaf6fb', dark: '#7fb3c8' },
    { id: 'midnight', name: 'Yarim tun', light: '#9aa5b1', dark: '#2f3a4a' },
    { id: 'neon', name: 'Neon', light: '#3d4a3f', dark: '#161d17' },
    { id: 'gold', name: 'Oltin', light: '#fbf0c9', dark: '#c49a2c' },
    { id: 'ruby', name: 'Yoqut', light: '#f5d5d5', dark: '#a33b3b' },
    { id: 'pink', name: 'Pushti', light: '#f5e1ea', dark: '#d48aa6' },
    { id: 'diamond', name: 'Olmos', light: '#f1f5ff', dark: '#5b6fd6' },
  ];


  const AVATARS = [
    { a: '🧑', pts: 0 }, { a: '👦', pts: 0 }, { a: '👧', pts: 0 }, { a: '😎', pts: 0 },
    { a: '🦊', pts: 100 }, { a: '🐯', pts: 300 }, { a: '🦁', pts: 600 }, { a: '🦅', pts: 1000 },
    { a: '🐉', pts: 2000 }, { a: '🧙', pts: 3500 }, { a: '🤴', pts: 8000 }, { a: '👑', pts: 12000 },
  ];

  const ACH = [
    { id: 'first_puzzle', icon: '🧩', name: 'Birinchi masala', desc: 'Birinchi masalani yeching', pts: 20 },
    { id: 'puzzles10', icon: '🧠', name: 'Masala ishqibozi', desc: '10 ta masala yeching', pts: 50 },
    { id: 'puzzles30', icon: '🎓', name: 'Taktik ustasi', desc: '30 ta masala yeching', pts: 150 },
    { id: 'puzzles100', icon: '⚡', name: 'Yuzlik', desc: '100 ta masala yeching', pts: 400 },
    { id: 'puzzles200', icon: '💎', name: 'Masala grossmeysteri', desc: '200 ta masala yeching', pts: 1000 },
    { id: 'streak5', icon: '🔥', name: 'Olovli seriya', desc: "Ketma-ket 5 ta masalani xatosiz yeching", pts: 60 },
    { id: 'first_opening', icon: '📖', name: 'Birinchi debyut', desc: "Bitta debyutni xatosiz o'ynang", pts: 30 },
    { id: 'openings5', icon: '📚', name: 'Debyut bilimdoni', desc: "5 ta debyutni o'zlashtiring", pts: 100 },
    { id: 'openings15', icon: '📗', name: 'Repertuar', desc: "15 ta debyutni o'zlashtiring", pts: 250 },
    { id: 'openings20', icon: '🏛', name: 'Debyut ustasi', desc: "Barcha debyutlarni o'zlashtiring", pts: 800 },
    { id: 'first_game', icon: '♟', name: 'Birinchi partiya', desc: "Stockfish bilan birinchi partiyani tugating", pts: 20 },
    { id: 'first_win', icon: '🏆', name: "Birinchi g'alaba", desc: "Stockfish'ni yuting", pts: 100 },
    { id: 'win_lvl5', icon: '⚔', name: 'Kuchli raqib', desc: "5-darajadagi yoki undan kuchli Stockfish'ni yuting", pts: 300 },
    { id: 'clean_game', icon: '✨', name: 'Toza partiya', desc: "Qo'pol xatosiz partiya o'ynang (20+ yurish)", pts: 80 },
    { id: 'c960', icon: '🎲', name: 'Fisher ruhida', desc: "Chess960 partiyasini o'ynang", pts: 40 },
    { id: 'handicap', icon: '⚖', name: 'Fora bilan', desc: "Fora bilan partiya o'ynang", pts: 30 },
    { id: 'bek_win', icon: '\uD83C\uDF93', name: "Ustozni yengdim", desc: "Ustoz BEK ni yuting", pts: 120 },
    { id: 'bek_games', icon: '\uD83E\uDDD1\u200D\uD83C\uDFEB', name: 'BEK shogirdi', desc: "Ustoz BEK bilan 5 ta partiya o'ynang", pts: 80 },
    { id: 'friend_first', icon: '\uD83E\uDD1D', name: "Birinchi do'st", desc: "Birinchi do'stingizni qo'shing", pts: 40 },
    { id: 'friends5', icon: '\uD83D\uDC65', name: "Do'stlar davrasi", desc: "5 ta do'st orttiring", pts: 120 },
    { id: 'news_watch', icon: '\uD83D\uDCE1', name: 'Muxlis', desc: "Jonli turnir partiyasini kuzating", pts: 20 },
    { id: 'online_first', icon: '🌍', name: 'Onlayn debyut', desc: "Birinchi onlayn partiyani o'ynang", pts: 40 },
    { id: 'online_win', icon: '🥇', name: "Onlayn g'olib", desc: "Onlayn partiyada g'alaba qozoning", pts: 80 },
    { id: 'local', icon: '🤝', name: "Do'stona o'yin", desc: "Bir kompyuterda 2 kishi bo'lib o'ynang", pts: 30 },
    { id: 'review', icon: '🔍', name: 'Tahlilchi', desc: "Partiyani to'liq tahlil qiling", pts: 40 },
    { id: 'gm3', icon: '📜', name: 'Tarix shogirdi', desc: "3 ta GM partiyasini ko'rib chiqing", pts: 50 },
    { id: 'guess10', icon: '🎯', name: "Ustoz kabi o'yla", desc: "GM yurishini 10 marta to'g'ri toping", pts: 80 },
    { id: 'chesscom', icon: '🌐', name: 'Tadqiqotchi', desc: "Chess.com profilini ko'rib chiqing", pts: 10 },
    { id: 'days3', icon: '📅', name: 'Intizom', desc: "3 kun ketma-ket mashq qiling", pts: 60 },
    { id: 'days7', icon: '💪', name: "Haftalik chempion", desc: "7 kun ketma-ket mashq qiling", pts: 200 },
  ];

  function defaults() {
    return {
      name: "O'yinchi", avatar: '🧑', points: 0, theme: 'grafit',
      settings: {
        sound: true, coords: true, evalbar: true, light: false,
        // taxta va figuralar
        pieceSet: 'gm', coordsMode: 'in', lastMove: true, legalDots: true, moveMode: 'both', anim: 'normal',
        celebrate: true, soundTheme: 'klassik', glass: true, reduceMotion: false, bg: 'none', presence: true,
      },
      uid: '', friends: {}, friendReqs: {}, sentReqs: {}, feedback: [], h2h: {},
      ach: {}, days: [],
      puzzles: { solved: {}, rating: 800, hist: [{ t: Date.now(), r: 800 }], streak: 0, best: 0, attempts: 0 },
      openings: {},
      games: [],
      gm: { seen: {}, guesses: 0, correct: 0 },
      log: [],
    };
  }

  const Store = {
    d: null,
    load() {
      try { this.d = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { this.d = defaults(); }
      this.d.settings = Object.assign(defaults().settings, this.d.settings);
      this.d.puzzles = Object.assign(defaults().puzzles, this.d.puzzles);
      this.d.gm = Object.assign(defaults().gm, this.d.gm);
      // har bir foydalanuvchining doimiy ID si (do'stlar va onlayn o'yin uchun)
      if (!this.d.uid) {
        const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        this.d.uid = Array.from({ length: 8 }, () => A[Math.floor(Math.random() * A.length)]).join('');
        this.save();
      }
      this.touchDay();
      return this.d;
    },
    save() { localStorage.setItem(KEY, JSON.stringify(this.d)); },
    reset() { this.d = defaults(); this.save(); },

    rank(p) {
      p = p === undefined ? this.d.points : p;
      let i = 0;
      while (i + 1 < RANKS.length && p >= RANKS[i + 1].pts) i++;
      const next = RANKS[i + 1] || null;
      const prog = next ? (p - RANKS[i].pts) / (next.pts - RANKS[i].pts) : 1;
      return { i, cur: RANKS[i], next, prog };
    },

    addPoints(n, why) {
      if (!n) return;
      const before = this.rank().i;
      this.d.points += n;
      this.d.log.unshift({ t: Date.now(), n, why });
      this.d.log = this.d.log.slice(0, 50);
      this.save();
      const after = this.rank();
      UI.toast(`+${n} ball`, why, '⭐');
      if (after.i > before) {
        Sound.play('levelup');
        UI.toast(`Yangi unvon: ${after.cur.name}!`, "Tabriklaymiz! Rivojlanishingiz statistikada.", after.cur.icon, true);
      }
      UI.refreshSide();
    },

    unlock(id) {
      if (this.d.ach[id]) return false;
      const a = ACH.find((x) => x.id === id);
      if (!a) return false;
      this.d.ach[id] = Date.now();
      this.save();
      Sound.play('achieve');
      UI.toast(`Yutuq: ${a.name}`, a.desc, a.icon, true);
      this.addPoints(a.pts, `Yutuq: ${a.name}`);
      return true;
    },

    touchDay() {
      const today = new Date().toISOString().slice(0, 10);
      if (!this.d.days.includes(today)) { this.d.days.push(today); this.d.days = this.d.days.slice(-60); this.save(); }
    },
    dayStreak() {
      const set = new Set(this.d.days);
      let n = 0;
      const d = new Date();
      while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    checkDays() {
      const s = this.dayStreak();
      if (s >= 3) this.unlock('days3');
      if (s >= 7) this.unlock('days7');
    },
  };

  // ---- Ovozlar (WebAudio, fayl kerak emas) ----
  const Sound = {
    ctx: null,
    play(kind) {
      if (!Store.d || !Store.d.settings.sound) return;
      try {
        this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
        const c = this.ctx, t = c.currentTime;
        const tone = (freq, start, dur, type, vol) => {
          const o = c.createOscillator(), g = c.createGain();
          o.type = type || 'sine'; o.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t + start);
          g.gain.exponentialRampToValueAtTime(vol || 0.2, t + start + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
          o.connect(g); g.connect(c.destination);
          o.start(t + start); o.stop(t + start + dur + 0.02);
        };
        const knock = (start, vol, f) => {
          const len = 0.06, buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), data = buf.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 4);
          const src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain();
          const th = (Store.d && Store.d.settings.soundTheme) || 'klassik';
          const mul = th === 'yumshoq' ? 0.45 : th === "yog'och" ? 0.7 : 1;
          flt.type = th === "yog'och" ? 'bandpass' : 'lowpass'; flt.frequency.value = (f || 1800) * mul; if (th === "yog'och") flt.Q.value = 4;
          g.gain.value = th === 'yumshoq' ? vol * 0.7 : th === "yog'och" ? vol * 1.6 : vol;
          src.buffer = buf; src.connect(flt); flt.connect(g); g.connect(c.destination); src.start(t + start);
        };
        switch (kind) {
          case 'move': knock(0, 0.9, 1500); break;
          case 'capture': knock(0, 1, 2400); knock(0.05, 0.6, 1200); break;
          case 'check': knock(0, 0.9, 1800); tone(880, 0.02, 0.15, 'triangle', 0.08); break;
          case 'good': tone(660, 0, 0.12, 'sine', 0.12); tone(990, 0.08, 0.18, 'sine', 0.12); break;
          case 'bad': tone(300, 0, 0.18, 'sawtooth', 0.05); tone(220, 0.12, 0.25, 'sawtooth', 0.05); break;
          case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.12)); break;
          case 'lose': [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.35, 'sine', 0.1)); break;
          case 'achieve': [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.25, 'triangle', 0.1)); break;
          case 'levelup': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.4, 'square', 0.05)); break;
          default: knock(0, 0.8);
        }
      } catch (e) { /* ovozsiz davom etamiz */ }
    },
    forMove(m) {
      if (!m) return;
      if (m.check) this.play('check'); else if (m.captured) this.play('capture'); else this.play('move');
    },
  };

  window.Store = Store;
  window.Sound = Sound;
  window.RANKS = RANKS;
  window.THEMES = THEMES;
  window.AVATARS = AVATARS;
  window.ACH = ACH;
})();
