// GM CHESS — sozlamalar, fon, effektlar, yutuqlar va talab-taklif bo'limlari
(function () {
  'use strict';
  const G = window.GM;
  const { $, $$, esc, ic, UI, go, Views } = G;
  // mualliflik huquqi
  const COPY_YEAR = 2026, AUTHOR = 'Toxirov Oybek', AUTHOR_TG = 'x3_stone', AUTHOR_TEL = '+998 93 283 81 33';

  // ---------------- IndexedDB (katta fayllar: fon rasmi) ----------------
  const DB = {
    _db: null,
    open() {
      if (this._db) return Promise.resolve(this._db);
      return new Promise((res, rej) => {
        const r = indexedDB.open('gmchess', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('files');
        r.onsuccess = () => { this._db = r.result; res(r.result); };
        r.onerror = () => rej(r.error);
      });
    },
    async get(k) { const db = await this.open(); return new Promise((res) => { const q = db.transaction('files').objectStore('files').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); },
    async set(k, v) { const db = await this.open(); return new Promise((res) => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); }); },
    async del(k) { const db = await this.open(); return new Promise((res) => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').delete(k); t.oncomplete = () => res(true); }); },
  };
  window.GMDB = DB;

  // ---------------- fonlar ----------------
  const BGS = [
    ['none', 'Oddiy'], ['satin', 'Atlas'], ['floor', 'Shaxmat poli'], ['marble', 'Marmar'],
    ['silver', 'Kumush nur'], ['king', 'Qirol'], ['aurora', 'Shimol nuri'], ['grid', 'Neon to‘r'],
  ];
  let bgUrl = null;
  async function applyBg() {
    const s = Store.d.settings, el = $('#app-bg');
    if (!el) return;
    el.className = 'app-bg bg-' + (s.bg || 'none');
    el.style.backgroundImage = '';
    if (s.bg === 'king') el.innerHTML = `<div class="king-art">${(window.piece3dSvg || window.pieceSvg)('K', 'b')}</div>`;
    else el.innerHTML = '';
    if (s.bg === 'custom') {
      const blob = await DB.get('bg').catch(() => null);
      if (blob) { if (bgUrl) URL.revokeObjectURL(bgUrl); bgUrl = URL.createObjectURL(blob); el.style.backgroundImage = `url("${bgUrl}")`; }
      else { s.bg = 'none'; el.className = 'app-bg bg-none'; }
    }
    document.body.classList.toggle('has-bg', s.bg && s.bg !== 'none');
  }
  // rasmni kichraytirib JPEG blob qilish (yuqori sifat, 2560 px gacha)
  function shrinkToBlob(file, max) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/jpeg', 0.9);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  // ---------------- sozlamalarni qo'llash ----------------
  const ANIM = { off: 0, fast: 110, normal: 170, slow: 280 };
  window.applyPrefs = function () {
    const s = Store.d.settings;
    Object.assign(window.BoardPrefs, {
      set: s.pieceSet || 'gm', anim: s.reduceMotion ? 0 : ANIM[s.anim || 'normal'], last: s.lastMove !== false,
      dots: s.legalDots !== false, mode: s.moveMode || 'both', coords: s.coords === false ? 'off' : (s.coordsMode || 'in'),
    });
    document.body.classList.toggle('glass', s.glass !== false);
    document.body.classList.toggle('reduce-motion', !!s.reduceMotion);
    applyBg();
  };

  // ---------------- effektlar: konfetti, raqam sanash, nur, to'lqin ----------------
  const FX = {
    confetti(n) {
      const s = Store.d.settings;
      if (s.reduceMotion || s.celebrate === false) return;
      const cv = $('#fx'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const W = cv.width = innerWidth, H = cv.height = innerHeight;
      cv.style.display = 'block';
      const cols = ['#2ee86f', '#ffffff', '#f5c542', '#a3a3a3', '#60a5fa'];
      const ps = Array.from({ length: n || 110 }, () => ({
        x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4,
        r: Math.random() * 6 + 4, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
      }));
      const t0 = performance.now();
      const step = (t) => {
        const el = t - t0;
        ctx.clearRect(0, 0, W, H);
        for (const p of ps) {
          p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = Math.max(0, 1 - el / 2200);
          ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
        }
        if (el < 2200) requestAnimationFrame(step); else { ctx.clearRect(0, 0, W, H); cv.style.display = 'none'; }
      };
      requestAnimationFrame(step);
    },
    countUp(root) {
      if (Store.d.settings.reduceMotion) return;
      $$('[data-count]', root || document).forEach((el) => {
        const to = parseFloat(el.dataset.count); if (!isFinite(to)) return;
        const suf = el.dataset.suffix || '', t0 = performance.now(), dur = 700;
        const tick = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
    },
  };
  G.fx = FX;
  // g'alaba va yutuqlarda konfetti
  const origPlay = Sound.play.bind(Sound);
  Sound.play = (k) => { origPlay(k); if (k === 'win' || k === 'levelup') FX.confetti(); };

  // kartalarga yorug'lik (faqat sichqoncha bilan — telefonda emas), tugmalarga to'lqin
  let raf = 0;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const c = e.target.closest && e.target.closest('.card, .qtile, .mode-card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('.btn, .qtile, .chips button, .seg button, #tabbar a, #nav a');
    if (!b || Store.d.settings.reduceMotion) return;
    const r = b.getBoundingClientRect();
    const w = document.createElement('span');
    w.className = 'ripple';
    const d = Math.max(r.width, r.height) * 2;
    w.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(w);
    setTimeout(() => w.remove(), 600);
  }, { passive: true });

  // ---------------- SOZLAMALAR (chess.com uslubida) ----------------
  let setTab = 'board';
  let installEvt = null;
  // Telegram ichida: "Bosh ekranga qo'shish" (Bot API 8.0+)
  function tgHomeScreen() {
    const tg = window.Telegram && window.Telegram.WebApp;
    try {
      if (tg && tg.initData && tg.addToHomeScreen && tg.isVersionAtLeast && tg.isVersionAtLeast('8.0')) { tg.addToHomeScreen(); return true; }
    } catch (e) { /* */ }
    return false;
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  Views.settings = function (tab) {
    if (tab) setTab = tab;
    const s = Store.d.settings;
    const tabs = [['board', 'board', 'Taxta va figuralar'], ['move', 'piece', 'Yurish va animatsiya'], ['sound', 'volume', 'Ovoz'], ['lang', 'globe', 'Til'], ['ui', 'palette', 'Interfeys va fon'], ['online', 'friends', "Onlayn va do'stlar"], ['data', 'download', 'Natijalar'], ['app', 'phone', 'Ilova']];
    view().innerHTML = `
      <div class="row mb"><h1 style="margin:0">Sozlamalar</h1></div>
      <div class="set-wrap">
        <div class="set-nav">${tabs.map(([k, i, n]) => `<a data-t="${k}" class="${setTab === k ? 'on' : ''}">${ic(i, 18)}<span>${n}</span></a>`).join('')}</div>
        <div class="set-body" id="setb"></div>
      </div>`;
    $$('.set-nav a').forEach((a) => a.onclick = () => { setTab = a.dataset.t; $$('.set-nav a').forEach((x) => x.classList.toggle('on', x === a)); render(); });
    function seg(key, opts) { return `<div class="seg" data-sk="${key}" style="flex-wrap:wrap">${opts.map(([v, n]) => `<button data-v="${v}" class="${String(s[key]) === String(v) ? 'on g' : ''}">${n}</button>`).join('')}</div>`; }
    function tog(key, label, desc) { return `<div class="toggle ${s[key] !== false && s[key] ? 'on' : ''}" data-tk="${key}"><span><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</span><span class="sw-t"></span></div>`; }
    function save() { Store.save(); window.applyPrefs(); G.applyTheme(); }
    function wire(root) {
      $$('[data-sk] button', root).forEach((b) => b.onclick = () => { const k = b.parentElement.dataset.sk; s[k] = b.dataset.v; save(); render(); });
      $$('[data-tk]', root).forEach((t) => t.onclick = () => { const k = t.dataset.tk; s[k] = !(s[k] !== false && s[k]); save(); render(); if (k === 'presence' && G.Net) { if (s.presence) G.Net.start(); else G.Net.stop(); } });
    }
    function preview(host) {
      if (!host) return;
      const b = new Board(host, { movable: 'both', orientation: 'w' });
      const g = new Chess('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');
      b.setChess(g);
      b.lastMove = { from: Chess.parseSq('g8'), to: Chess.parseSq('f6') };
      b.onMove = (mv) => { const m = g.move(mv); if (m) { b.lastMove = m; Sound.forMove(m); b.render(true); } };
      b.render();
    }
    function render() {
      const el = $('#setb');
      let h = '';
      if (setTab === 'board') {
        h = `<div class="card mb"><h3>${ic('board')} Taxta mavzusi</h3>
            <div class="set-board"><div class="thm-grid">${THEMES.map((t) => `<button class="thm-sq ${Store.d.theme === t.id ? 'on' : ''}" data-t="${t.id}" title="${esc(t.name)}"><i style="background:${t.light}"></i><i style="background:${t.dark}"></i><i style="background:${t.dark}"></i><i style="background:${t.light}"></i>${Store.d.theme === t.id ? `<span>${ic('check', 14)}</span>` : ''}</button>`).join('')}</div>
            <div class="set-prev"><div id="prevb"></div><div class="small muted" style="margin-top:8px">Sinab ko'ring: figurani yuring</div></div></div></div>
          <div class="card mb"><h3>${ic('piece')} Figuralar to'plami</h3>${seg('pieceSet', [['gm', 'GM 3D (yaltiroq)'], ['min', 'Minimalistik']])}</div>
          <div class="card"><h3>${ic('grid')} Koordinatalar va belgilar</h3>
            <div class="field"><label>Koordinatalar</label>${seg('coordsMode', [['in', 'Ichkarida'], ['out', 'Tashqarida'], ['off', "Ko'rsatilmasin"]])}</div>
            ${tog('lastMove', "Oxirgi yurishni belgilash", "Oxirgi yurish qilingan kataklar yashil rangda ko'rinadi")}
            ${tog('legalDots', "Mumkin bo'lgan yurishlarni ko'rsatish", 'Figura tanlanganda boradigan kataklar nuqta bilan ko‘rsatiladi')}</div>`;
      } else if (setTab === 'move') {
        h = `<div class="card mb"><h3>${ic('piece')} Figuralarni yurish usuli</h3>${seg('moveMode', [['both', 'Sudrash yoki bosish'], ['drag', 'Faqat sudrash'], ['click', 'Faqat bosish']])}
            <p class="small muted" style="margin:12px 0 0">"Bosish" usulida figurani bosasiz, keyin boradigan katakni bosasiz.</p></div>
          <div class="card mb"><h3>${ic('sparkle')} Figuralar animatsiyasi</h3>${seg('anim', [['off', "O'chiq"], ['fast', 'Tez'], ['normal', "O'rtacha"], ['slow', 'Sekin']])}</div>
          <div class="card"><h3>${ic('trophy')} G'alabani nishonlash</h3>${tog('celebrate', 'Konfetti', "G'alaba va yangi unvonda konfetti uchadi")}</div>`;
      } else if (setTab === 'sound') {
        h = `<div class="card"><h3>${ic('volume')} Ovozlar</h3>${tog('sound', 'Ovozni yoqish', "Yurish, olish, shoh va g'alaba ovozlari")}
            <div class="field" style="margin-top:14px"><label>Ovoz mavzusi</label><div class="row">${seg('soundTheme', [['klassik', 'Klassik'], ['yumshoq', 'Yumshoq'], ["yog'och", "Yog'och"]])}<button class="btn sm" id="sndt">${ic('play', 14)} Eshitish</button></div></div></div>`;
      } else if (setTab === 'lang') {
        h = `<div class="card"><h3>${ic('globe')} Ilova tili</h3><div class="lp-grid" data-noi18n="1">${window.I18N.LANGS.map(([c, n, f]) => `<button data-lang="${c}" class="${window.I18N.lang === c ? 'on' : ''}"><span>${f}</span>${n}</button>`).join('')}</div>
            <p class="small muted" style="margin:12px 0 0">Til tanlangach, ilova qayta yuklanadi. Telegram botda tilni /til buyrug'i bilan o'zgartirasiz.</p></div>`;
      } else if (setTab === 'ui') {
        h = `<div class="card mb"><h3>${ic('palette')} Mavzu</h3>${seg('light', [['false', "Qorong'i"], ['true', "Yorug'"]]).replace(/data-sk="light"/, 'data-sk="light" data-bool="1"')}
            <div style="margin-top:10px">${tog('glass', 'Shisha effekti', 'iOS uslubidagi shaffof kartalar (fon tanlanganda ko‘rinadi)')}${tog('reduceMotion', 'Animatsiyalarni kamaytirish', 'Kuchsiz telefonlarda tezroq ishlash uchun')}${tog('evalbar', "O'yinda baho chizig'i", 'Murabbiy yoqilgan o‘yinlarda')}</div></div>
          <div class="card"><h3>${ic('image')} Ilova foni</h3>
            <div class="bg-grid">${BGS.map(([k, n]) => `<button class="bg-tile bg-${k} ${s.bg === k ? 'on' : ''}" data-bg="${k}">${k === 'king' ? `<div class="king-art">${(window.piece3dSvg || window.pieceSvg)('K', 'b')}</div>` : ''}<span>${n}</span></button>`).join('')}
              <label class="bg-tile bg-upload ${s.bg === 'custom' ? 'on' : ''}">${ic('upload', 22)}<span>O'z rasmim</span><input type="file" id="bgup" accept="image/*" hidden></label></div>
            <p class="small muted" style="margin:12px 0 0">5 MB gacha rasm yuklash mumkin. Rasm qurilmangizda yuqori sifatda (2560 piksel gacha) saqlanadi.</p></div>`;
      } else if (setTab === 'online') {
        h = `<div class="card mb"><h3>${ic('friends')} Do'stlar</h3>
            ${tog('presence', "Do'stlarim meni onlayn ko'rsin", "Ilova ochiq bo'lganda do'stlaringiz sizni ko'radi va o'yinga taklif qila oladi")}
            <div class="field" style="margin-top:14px"><label>Sizning do'stlik kodingiz</label><div class="row"><span class="code-big">${Store.d.uid.slice(0, 4)}-${Store.d.uid.slice(4)}</span><button class="btn sm" id="cpuid">${ic('copy', 14)} Nusxalash</button></div></div></div>
          <div class="card"><h3>${ic('shield')} Xavfsizlik</h3><p class="small muted" style="line-height:1.6;margin:0">Onlayn o'yin va chat qurilmalar orasida to'g'ridan-to'g'ri (WebRTC) ishlaydi. Ulanish uchun bepul PeerJS serveri ishlatiladi. Shaxsiy ma'lumotlar (ism, avatar, statistika) faqat do'stlaringizga yuboriladi.</p></div>`;
      } else if (setTab === 'data') {
        h = `<div class="card mb"><h3>${ic('download')} Natijalarni ko'chirish</h3><p class="small muted" style="line-height:1.6">Kompyuter va telefondagi natijalar alohida saqlanadi. Ularni fayl orqali ko'chiring.</p>
            <div class="row"><button class="btn" id="exp">${ic('download', 16)} Eksport</button><label class="btn">${ic('upload', 16)} Import<input type="file" id="imp" accept=".json" hidden></label></div></div>
          <div class="card"><h3 style="color:var(--red)">${ic('trash')} Xavfli hudud</h3><p class="small muted">Barcha ball, yutuqlar va statistika o'chiriladi. Buni ortga qaytarib bo'lmaydi.</p><button class="btn warn" id="reset">Hamma natijalarni o'chirish</button></div>`;
      } else if (setTab === 'app') {
        const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        h = `<div class="card mb"><h3>${ic('phone')} Telefonga o'rnatish</h3>${standalone ? `<p class="done-mark">${ic('check', 16)} Ilova o'rnatilgan holda ishlayapti.</p>` : `<button class="btn pri" id="inst">${ic('download', 16)} Ilovani o'rnatish</button>`}
            <div class="small muted" style="margin-top:12px;line-height:1.6"><b>iPhone:</b> Safari → "Ulashish" → "Bosh ekranga qo'shish".<br><b>Android:</b> Chrome menyusi → "Ilovani o'rnatish".</div></div>
          <div class="card mb"><h3>${ic('cpu')} Stockfish dvigateli</h3><div id="engst" class="muted">Tekshirilmoqda...</div></div>
          <div class="card"><h3>${ic('info')} Ilova haqida</h3><p class="small muted" style="line-height:1.7;margin:0">GM CHESS — o'zbek tilidagi shaxmat akademiyasi. Dvigatel: Stockfish 19 (GPL-3.0). Onlayn ulanish: PeerJS (MIT).</p>
            <div class="copy-box">
              <p class="copy-h"><b data-noi18n>© ${COPY_YEAR} GM CHESS — ${AUTHOR}.</b> <span>Barcha huquqlar himoyalangan.</span></p>
              <p class="small muted" style="line-height:1.6;margin:6px 0 10px">Ilova kodi, dizayni, Ustoz BEK obrazi va rasmlari hamda matnlarini muallifning yozma ruxsatisiz nusxalash, tarqatish yoki tijorat maqsadida ishlatish taqiqlanadi.</p>
              <div class="small"><b>Muallif bilan bog'lanish:</b></div>
              <div class="row" style="gap:8px;margin-top:8px" data-noi18n>
                <a class="btn sm" href="https://t.me/${AUTHOR_TG}" target="_blank" rel="noopener">${ic('send', 14)} @${AUTHOR_TG}</a>
                <a class="btn sm" href="tel:${AUTHOR_TEL.replace(/\s/g, '')}">${ic('phone', 14)} ${AUTHOR_TEL}</a>
              </div>
            </div></div>`;
      }
      el.innerHTML = h;
      $$('[data-lang]', el).forEach((b) => b.onclick = () => window.I18N.set(b.dataset.lang));
      el.classList.remove('fade'); void el.offsetWidth; el.classList.add('fade');
      wire(el);
      // maxsus: tema (bool)
      const ls = $('[data-sk="light"]', el);
      if (ls) $$('button', ls).forEach((b) => { b.classList.toggle('on', String(!!s.light) === b.dataset.v); b.classList.toggle('g', String(!!s.light) === b.dataset.v); b.onclick = () => { s.light = b.dataset.v === 'true'; save(); render(); }; });
      $$('.thm-sq', el).forEach((b) => b.onclick = () => { Store.d.theme = b.dataset.t; save(); render(); });
      preview($('#prevb', el));
      const st = $('#sndt', el); if (st) st.onclick = () => { Sound.play('move'); setTimeout(() => Sound.play('capture'), 350); setTimeout(() => Sound.play('check'), 750); };
      $$('[data-bg]', el).forEach((b) => b.onclick = () => { s.bg = b.dataset.bg; save(); render(); });
      const up = $('#bgup', el);
      if (up) up.onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        if (f.size > 5 * 1024 * 1024) { UI.toast('Rasm juda katta', '5 MB gacha rasm tanlang', '⚠'); return; }
        try { const blob = await shrinkToBlob(f, 2560); await DB.set('bg', blob); s.bg = 'custom'; save(); render(); UI.toast('Fon yangilandi', "Rasmingiz o'rnatildi", '🖼'); }
        catch (err) { UI.toast("Rasmni o'qib bo'lmadi", 'Boshqa rasm tanlang', '⚠'); }
      };
      const cp = $('#cpuid', el); if (cp) cp.onclick = () => navigator.clipboard.writeText(Store.d.uid).then(() => UI.toast('Nusxalandi', Store.d.uid, '📋'));
      const ex = $('#exp', el);
      if (ex) ex.onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(Store.d)], { type: 'application/json' }));
        a.download = `gmchess-natijalar-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      };
      const im = $('#imp', el);
      if (im) im.onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { const j = JSON.parse(await f.text()); if (typeof j.points !== 'number') throw new Error(); localStorage.setItem('shaxmat_akademiya_v1', JSON.stringify(j)); Store.load(); window.applyPrefs(); G.applyTheme(); UI.refreshSide(); UI.toast('Import qilindi', `${j.points} ball yuklandi`, '✔'); go('home'); }
        catch (err) { UI.toast('Xato fayl', 'Bu natijalar fayli emas', '⚠'); }
      };
      const rs = $('#reset', el);
      if (rs) rs.onclick = () => {
        const box = UI.modal(`<div class="ti">⚠</div><h2>Ishonchingiz komilmi?</h2><p class="muted">Barcha ${Store.d.points} ball, yutuqlar, do'stlar va statistika butunlay o'chiriladi.</p><div class="row" style="justify-content:center"><button class="btn warn" id="yes">Ha, o'chirish</button><button class="btn" id="no">Bekor qilish</button></div>`);
        $('#yes', box).onclick = () => { Store.reset(); Store.load(); window.applyPrefs(); G.applyTheme(); UI.refreshSide(); go('home'); };
        $('#no', box).onclick = () => UI.closeModal();
      };
      const ins = $('#inst', el);
      if (ins) ins.onclick = async () => {
        if (tgHomeScreen()) return;
        if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') UI.toast("O'rnatildi!", 'Ilova bosh ekranda', '📱'); installEvt = null; }
        else UI.modal(`<div class="ti">📱</div><h2>Ilovani o'rnatish</h2><ol class="install-steps"><li><b>Android (Chrome):</b> ⋮ menyu → "Ilovani o'rnatish".</li><li><b>iPhone (Safari):</b> "Ulashish" → "Bosh ekranga qo'shish".</li><li><b>Kompyuter:</b> manzil qatoridagi o'rnatish belgisi.</li></ol><button class="btn pri" onclick="UI.closeModal()">Tushunarli</button>`);
      };
      const es = $('#engst', el);
      if (es) Coach.Api.ready().then((m) => { es.innerHTML = m === 'server' ? `<span class="chip on">${ic('check', 13)} Stockfish 19 (kompyuter, to'liq kuch)</span>` : `<span class="chip on">${ic('check', 13)} Stockfish 19 Lite (brauzer ichida)</span>`; });
    }
    render();
  };
  const view = () => $('#view');

  // ---------------- YUTUQLAR ----------------
  Views.achievements = function () {
    const d = Store.d;
    const got = ACH.filter((a) => d.ach[a.id]);
    const pct = Math.round((got.length / ACH.length) * 100);
    const groups = [
      ['Masalalar', ['first_puzzle', 'puzzles10', 'puzzles30', 'puzzles100', 'puzzles200', 'streak5']],
      ['Debyutlar', ['first_opening', 'openings5', 'openings15', 'openings20']],
      ["O'yinlar", ['first_game', 'first_win', 'win_lvl5', 'clean_game', 'c960', 'handicap', 'local', 'bek_win', 'bek_games']],
      ["Onlayn va do'stlar", ['online_first', 'online_win', 'friend_first', 'friends5', 'chesscom']],
      ['Bilim va intizom', ['review', 'gm3', 'guess10', 'news_watch', 'days3', 'days7']],
    ];
    const card = (a) => `<div class="card ach ${d.ach[a.id] ? 'got' : ''}"><div class="ai">${a.icon}</div><div style="min-width:0"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small><small style="color:var(--gold)">+${a.pts} ball${d.ach[a.id] ? ' · ✓ ' + new Date(d.ach[a.id]).toLocaleDateString() : ''}</small></div></div>`;
    const used = new Set(groups.flatMap((g) => g[1]));
    const rest = ACH.filter((a) => !used.has(a.id));
    view().innerHTML = `
      ${G.hero({ title: '<em>Yutuqlar</em>', sub: `Siz ${ACH.length} ta yutuqdan ${got.length} tasini qo'lga kiritdingiz. Har bir yutuq — GM sari yana bir qadam!`, art: 'queen', sm: true })}
      <div class="card mb"><div class="row" style="justify-content:space-between"><b>Umumiy progress</b><b class="green"><span data-count="${pct}" data-suffix="%">${pct}%</span></b></div><div class="bar" style="margin-top:10px"><div style="width:${pct}%"></div></div></div>
      ${groups.map(([n, ids]) => { const list = ids.map((id) => ACH.find((a) => a.id === id)).filter(Boolean); return list.length ? `<h3 style="margin:22px 0 12px">${n} <span class="chip">${list.filter((a) => d.ach[a.id]).length}/${list.length}</span></h3><div class="grid g3">${list.map(card).join('')}</div>` : ''; }).join('')}
      ${rest.length ? `<h3 style="margin:22px 0 12px">Boshqa</h3><div class="grid g3">${rest.map(card).join('')}</div>` : ''}`;
    FX.countUp(view());
  };

  // ---------------- TALAB VA TAKLIF ----------------
  const REPO = 'oybek2009-chess/shaxmat';
  Views.feedback = function () {
    const list = Store.d.feedback || [];
    view().innerHTML = `
      ${G.hero({ title: 'Talab va <em>taklif</em>', sub: "Ilovani birga yaxshilaymiz! Xato topdingizmi yoki yangi g'oyangiz bormi? Yozing.", art: 'bishop', sm: true })}
      <div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px" id="fbw">
        <div class="card"><h3>${ic('feedback')} Yangi murojaat</h3>
          <div class="field"><label>Turi</label><div class="seg" id="fbt"><button data-v="Taklif" class="on g">${ic('bulb', 14)} Taklif</button><button data-v="Xato">${ic('x', 14)} Xato</button><button data-v="Savol">${ic('help', 14)} Savol</button></div></div>
          <div class="field"><label>Mavzu</label><input id="fbs" maxlength="80" placeholder="Qisqacha: nima haqida?" style="width:100%"></div>
          <div class="field"><label>Batafsil</label><textarea id="fbx" rows="6" placeholder="Fikringizni yozing..."></textarea></div>
          <div class="row"><button class="btn pri" id="fbgo">${ic('send', 16)} GitHub orqali yuborish</button><button class="btn" id="fbcp">${ic('copy', 16)} Matnni nusxalash</button></div>
          <p class="small muted" style="margin:12px 0 0;line-height:1.6">Yuborish uchun GitHub sahifasi ochiladi (bepul GitHub hisobi kerak). Hisob bo'lmasa, matnni nusxalab Telegram orqali ilova muallifiga yuboring.</p></div>
        <div class="card"><h3>${ic('clock')} Mening murojaatlarim</h3><div id="fbl">${list.length ? list.map((f) => `<div class="gi" style="display:block;padding:10px 4px;border-bottom:1px solid var(--line)"><span class="chip">${esc(f.type)}</span> <b>${esc(f.subject)}</b><div class="small muted">${new Date(f.t).toLocaleString()}</div></div>`).join('') : `<div class="empty small">${ic('feedback', 34)}Hali murojaat yo'q</div>`}</div></div>
      </div>`;
    if (innerWidth < 1000) $('#fbw').style.gridTemplateColumns = '1fr';
    let type = 'Taklif';
    $$('#fbt button').forEach((b) => b.onclick = () => { type = b.dataset.v; $$('#fbt button').forEach((x) => { x.classList.toggle('on', x === b); x.classList.toggle('g', x === b); }); });
    const text = () => `[${type}] ${$('#fbs').value.trim()}\n\n${$('#fbx').value.trim()}\n\n— GM CHESS, ${navigator.userAgent.includes('Mobile') ? 'telefon' : 'kompyuter'}`;
    const remember = () => { Store.d.feedback = [{ t: Date.now(), type, subject: $('#fbs').value.trim() || '(mavzusiz)' }].concat(list).slice(0, 30); Store.save(); };
    $('#fbgo').onclick = () => {
      if (!$('#fbs').value.trim() || !$('#fbx').value.trim()) return UI.toast("To'ldiring", 'Mavzu va matnni yozing', '✍');
      const url = `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(`[${type}] ${$('#fbs').value.trim()}`)}&body=${encodeURIComponent($('#fbx').value.trim() + '\n\n— GM CHESS ilovasidan')}`;
      window.open(url, '_blank', 'noopener');
      remember(); UI.toast('Rahmat!', 'Fikringiz biz uchun muhim', '🙏');
      setTimeout(() => Views.feedback(), 400);
    };
    $('#fbcp').onclick = () => navigator.clipboard.writeText(text()).then(() => { remember(); UI.toast('Nusxalandi', 'Endi Telegram orqali yuboring', '📋'); });
  };

  // Profil sahifasiga "Yutuqlar" havolasi
  const origProfile = Views.profile;
  Views.profile = function () {
    origProfile();
    const v = view();
    const ach = $$('.card', v).find((c) => /Yutuqlar \(/.test(c.textContent));
    if (ach) ach.outerHTML = `<div class="card row" style="justify-content:space-between"><div><h3 style="margin:0">${ic('achievement')} Yutuqlar</h3><div class="small muted" style="margin-top:6px">${Object.keys(Store.d.ach).length}/${ACH.length} ta qo'lga kiritildi</div></div><button class="btn pri" onclick="go('achievements')">Ko'rish ${ic('arrow', 14)}</button></div>`;
  };

  // ---------------- Telegram Mini App (@GM_CHESS_bot ichida ochilganda) ----------------
  const inTelegram = /tgWebApp/.test(location.hash + location.search) || !!window.TelegramWebviewProxy || /Telegram/i.test(navigator.userAgent);
  function setupTelegram() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || !tg.initData) return;
    document.body.classList.add('in-tg');
    try { tg.ready(); tg.expand(); } catch (e) { /* */ }
    try { if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) { /* pastga surganda ilova yopilmasin */ }
    // botdagi "Bosh ekranga qo'shish" tugmasi orqali ochilgan bo'lsa — darhol taklif qilamiz
    if (/[?&]install=1/.test(location.search)) setTimeout(tgHomeScreen, 600);
    const paint = () => {
      const c = Store.d.settings.light ? '#f3f3f1' : '#0a0a0a';
      try { tg.setHeaderColor(c); tg.setBackgroundColor(c); if (tg.setBottomBarColor) tg.setBottomBarColor(c); } catch (e) { /* */ }
    };
    paint();
    const tb = document.getElementById('theme-btn'); if (tb) tb.addEventListener('click', () => setTimeout(paint, 50));
    // ism: Telegram profilidan (agar hali o'zgartirilmagan bo'lsa)
    const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u && Store.d.name === "O'yinchi") {
      Store.d.name = [u.first_name, u.last_name].filter(Boolean).join(' ').slice(0, 24) || Store.d.name;
      Store.save(); UI.refreshSide();
    }
    // "Orqaga" tugmasi: bosh sahifadan boshqa joyda ko'rinadi
    window.onNavigate = (v) => { try { if (v && v !== 'home') tg.BackButton.show(); else tg.BackButton.hide(); } catch (e) { /* */ } };
    try { tg.BackButton.onClick(() => { UI.closeModal(); go('home'); }); } catch (e) { /* */ }
  }
  const prevReadyTg = window.onAppReady;
  window.onAppReady = function () {
    if (prevReadyTg) prevReadyTg();
    if (inTelegram) G.loadScript('https://telegram.org/js/telegram-web-app.js').then(setupTelegram).catch(() => {});
  };
})();
