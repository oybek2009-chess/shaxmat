// GM CHESS — do'stlar, onlayn o'yin (xona kodi va taklif), chat, ovozli chat, reyting jadvali
(function () {
  'use strict';
  const G = window.GM;
  const { $, $$, esc, ic, fig, opp, UI, go, Views, onCleanup, renderMoves, coachBox } = G;
  const view = () => $('#view');
  const PRE_ROOM = 'shaxmat-akademiya-v1-';
  const PRE_USER = 'gmchess-u1-';
  const genCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  const fmtCode = (u) => (u || '').replace(/^(.{4})(.+)$/, '$1-$2');
  const normCode = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  // ---------------- mening profilim (do'stlarga yuboriladigan qisqa ma'lumot) ----------------
  function myProfile() {
    const d = Store.d, r = Store.rank();
    const vs = d.games.filter((g) => g.mode !== 'local');
    return {
      uid: d.uid, name: d.name, av: d.avatarImg || d.avatar, img: !!d.avatarImg, frame: d.frame || 'none',
      points: d.points, rank: r.cur.short, prating: Math.round(d.puzzles.rating), solved: Object.keys(d.puzzles.solved).length,
      games: vs.length, w: vs.filter((g) => g.result === 'w').length, dr: vs.filter((g) => g.result === 'd').length, l: vs.filter((g) => g.result === 'l').length,
      openings: Object.values(d.openings).filter((o) => o.perfect).length, ach: Object.keys(d.ach).length, streak: Store.dayStreak(), t: Date.now(),
      fr: Object.values(d.friends).sort((a, b) => (b.seen || 0) - (a.seen || 0)).slice(0, 15).map((f) => ({ u: f.uid, n: String(f.name || '').slice(0, 16) })),
    };
  }
  function avOf(p, cls, style) {
    const src = p.avFull || (p.img ? p.av : null);
    const inner = src ? `<img src="${esc(src)}" alt="">` : esc(p.av || '👤');
    return `<div class="ava ${cls || ''} fr-${esc(p.frame || 'none')}" ${style ? `style="${style}"` : ''}>${inner}</div>`;
  }
  function h2h(uid) {
    const gs = Store.d.games.filter((g) => g.mode === 'online' && g.oppUid === uid);
    return { n: gs.length, w: gs.filter((g) => g.result === 'w').length, d: gs.filter((g) => g.result === 'd').length, l: gs.filter((g) => g.result === 'l').length, games: gs };
  }
  function addFriend(p) {
    if (!p || !p.uid || p.uid === Store.d.uid) return false;
    const isNew = !Store.d.friends[p.uid];
    Store.d.friends[p.uid] = Object.assign(Store.d.friends[p.uid] || { addedAt: Date.now() }, p, { seen: Date.now() });
    delete Store.d.friendReqs[p.uid];
    delete Store.d.sentReqs[p.uid];
    Store.save();
    if (isNew) {
      UI.toast("Yangi do'st!", `${p.name} endi do'stingiz`, '🤝', true);
      Store.unlock('friend_first');
      if (Object.keys(Store.d.friends).length >= 5) Store.unlock('friends5');
    }
    return isNew;
  }

  // ---------------- Pochta qutisi: do'st oflayn bo'lsa ham so'rov yetib borsin (ntfy.sh, 12 soat saqlanadi) ----------------
  const MAIL = 'https://ntfy.sh/gmchess-inbox-';
  let th = { src: null, url: null, img: null };
  function avatarThumb() {
    const src = Store.d.avatarImg;
    if (!src) return null;
    if (th.src === src && th.url) return th.url;
    if (th.src !== src) { th = { src, url: null, img: new Image() }; th.img.src = src; }
    if (!th.img.complete || !th.img.naturalWidth) return null;
    try {
      const c = document.createElement('canvas'); c.width = c.height = 48;
      c.getContext('2d').drawImage(th.img, 0, 0, 48, 48);
      th.url = c.toDataURL('image/jpeg', 0.6);
    } catch (e) { th.url = null; }
    return th.url;
  }
  function lightProfile() {
    // pochta/mavjudlik uchun qisqa ma'lumot (4 KB chegarasi): avatar 48 px nusxada
    const p = myProfile();
    const t = avatarThumb();
    return { uid: p.uid, name: p.name, avh: avHash(), av: t || (Store.d.avatarImg ? '\uD83D\uDE42' : p.av), img: !!t, frame: p.frame, points: p.points, rank: p.rank, prating: p.prating, solved: p.solved, games: p.games, w: p.w, dr: p.dr, l: p.l, openings: p.openings, ach: p.ach, t: p.t, fr: p.fr };
  }
  function fitMsg(msg) {
    let j = JSON.stringify(msg);
    while (j.length > 3900 && msg.p && msg.p.fr && msg.p.fr.length) { msg.p.fr = msg.p.fr.slice(0, Math.floor(msg.p.fr.length / 2)); j = JSON.stringify(msg); }
    if (j.length > 3900 && msg.p && msg.p.img) { msg.p.av = '\uD83D\uDE42'; msg.p.img = false; j = JSON.stringify(msg); }
    return j;
  }
  const Mail = {
    async send(uid, msg) {
      if (Store.d.avatarImg && !avatarThumb() && th.img) { try { await th.img.decode(); } catch (e) { /* */ } if (msg.p) msg.p = lightProfile(); }
      const r = await fetch(MAIL + uid, { method: 'POST', body: fitMsg(msg) });
      if (!r.ok) throw new Error('mail ' + r.status);
      return true;
    },
    busy: false,
    async check() {
      if (this.busy || !navigator.onLine || !Store.d.uid) return;
      this.busy = true;
      try {
        const since = Store.d.mailSince || '12h';
        const r = await fetch(`${MAIL}${Store.d.uid}/json?poll=1&since=${encodeURIComponent(since)}`);
        if (!r.ok) return;
        const lines = (await r.text()).split('\n').filter(Boolean);
        let changed = false;
        for (const ln of lines) {
          let ev; try { ev = JSON.parse(ln); } catch (e) { continue; }
          if (ev.event !== 'message' || !ev.message) continue;
          Store.d.mailSince = ev.id;
          let m; try { m = JSON.parse(ev.message); } catch (e) { continue; }
          if (!m || !m.p || !m.p.uid || m.p.uid === Store.d.uid) continue;
          if (m.t === 'friend-req') {
            if (Store.d.friends[m.p.uid]) continue;
            if (Store.d.sentReqs[m.p.uid]) { addFriend(m.p); Mail.send(m.p.uid, { t: 'friend-ok', p: lightProfile() }).catch(() => {}); changed = true; continue; }
            if (!Store.d.friendReqs[m.p.uid]) { Store.d.friendReqs[m.p.uid] = Object.assign(m.p, { at: Date.now() }); UI.toast("Do'stlik so'rovi", `${m.p.name} sizga do'stlik taklif qildi`, '\uD83D\uDC4B', true); changed = true; }
          } else if (m.t === 'friend-ok' && !Store.d.friends[m.p.uid]) { addFriend(m.p); changed = true; }
        }
        Store.save();
        if (changed && current() === 'friends') Views.friends();
      } catch (e) { /* internet yo'q */ } finally { this.busy = false; }
    },
  };
  G.Mail = Mail;

  const PRES = 'https://ntfy.sh/gmchess-pres-';
  const Presence = {
    last: 0,
    async beat(force) {
      if (!Store.d.settings.presence || !navigator.onLine || document.hidden) return;
      if (Date.now() - this.last < (force ? 30000 : 230000)) return;
      this.last = Date.now();
      if (Store.d.avatarImg && !avatarThumb() && th.img) { try { await th.img.decode(); } catch (e) { /* */ } }
      try { await fetch(PRES + Store.d.uid, { method: 'POST', body: fitMsg({ t: 'pres', p: lightProfile() }) }); } catch (e) { this.last = 0; }
    },
    // do'stning oxirgi 5 daqiqadagi belgisi (bo'lsa — onlayn)
    // profil oxirgi 12 soatdagi belgidan olinadi; onlayn = oxirgi 5.5 daqiqa
    async check(uid) {
      const r = await fetch(`${PRES}${uid}/json?poll=1&since=12h`);
      if (!r.ok) throw new Error('pres');
      const lines = (await r.text()).split('\n').filter(Boolean);
      let last = null;
      for (const ln of lines) { try { const ev = JSON.parse(ln); if (ev.event === 'message') last = ev; } catch (e) { /* */ } }
      if (!last) return null;
      try { const m = JSON.parse(last.message); return m && m.p ? Object.assign(m.p, { seenAt: last.time * 1000, online: Date.now() - last.time * 1000 < 330000 }) : null; } catch (e) { return null; }
    },
  };
  G.Presence = Presence;

  function avHash() {
    const s2 = Store.d.avatarImg;
    if (!s2) return '';
    let h = 5381;
    for (let i = 0; i < s2.length; i += 7) h = ((h << 5) + h + s2.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + s2.length.toString(36);
  }
  const AVT = 'https://ntfy.sh/gmchess-av-';
  const AvatarShare = {
    // o'z avatarimni yuklash (har 2.5 soatda yoki o'zgarganda)
    async upload(force) {
      const img = Store.d.avatarImg;
      if (!img || !navigator.onLine || !Store.d.settings.presence) return;
      const h = avHash(), up = Store.d.avUp || {};
      if (!force && up.h === h && Date.now() - up.t < 2.5 * 3600000) return;
      try {
        const blob = await (await fetch(img)).blob();
        const r = await fetch(AVT + Store.d.uid, { method: 'PUT', body: blob, headers: { Filename: 'avatar.jpg', Message: h } });
        if (r.ok) { Store.d.avUp = { h, t: Date.now() }; Store.save(); }
      } catch (e) { /* keyinroq */ }
    },
    // do'stning to'liq avatarini olib, saqlash
    busy: {},
    async fetchFor(uid, h) {
      const f = Store.d.friends[uid];
      if (!f || !h || f.avFullH === h || this.busy[uid]) return false;
      this.busy[uid] = true;
      try {
        const lines = (await (await fetch(`${AVT}${uid}/json?poll=1&since=3h`)).text()).split('\n').filter(Boolean);
        let url = null;
        for (const ln of lines) { try { const ev = JSON.parse(ln); if (ev.attachment && ev.attachment.url && ev.message === h) url = ev.attachment.url; } catch (e) { /* */ } }
        if (!url) return false;
        const blob = await (await fetch(url)).blob();
        const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
        if (!/^data:image\//.test(data)) return false;
        f.avFull = data; f.avFullH = h; Store.save();
        return true;
      } catch (e) { return false; } finally { this.busy[uid] = false; }
    },
  };
  G.AvatarShare = AvatarShare;

  // ---------------- PeerJS: doimiy "mavjudlik" ulanishi ----------------
  const Net = {
    peer: null, ready: false, status: {}, waiting: null,
    async lib() { if (!navigator.onLine) throw new Error('offline'); await G.loadScript('lib/peerjs.min.js'); },
    async start() {
      if (this.peer || !Store.d.settings.presence || !navigator.onLine) return;
      try { await this.lib(); } catch (e) { return; }
      const p = new Peer(PRE_USER + Store.d.uid, { debug: 0 });
      this.peer = p;
      p.on('open', () => { this.ready = true; if (this.waiting) { this.waiting(); this.waiting = null; } });
      p.on('connection', (c) => this.handle(c));
      p.on('call', (call) => Voice.incoming(call));
      p.on('disconnected', () => { this.ready = false; setTimeout(() => { try { if (!p.destroyed) p.reconnect(); } catch (e) { /* */ } }, 3000); });
      p.on('error', (e) => {
        if (e.type === 'unavailable-id') { this.ready = false; } // ilova boshqa oynada ham ochiq
      });
    },
    stop() { try { if (this.peer) this.peer.destroy(); } catch (e) { /* */ } this.peer = null; this.ready = false; },
    whenReady(ms) {
      if (this.ready) return Promise.resolve(true);
      return new Promise((res) => { const t = setTimeout(() => res(this.ready), ms || 8000); this.waiting = () => { clearTimeout(t); res(true); }; });
    },
    // boshqa foydalanuvchiga bir martalik so'rov
    async ask(uid, msg, ms) {
      await this.start();
      if (!(await this.whenReady(6000))) throw new Error('noself');
      return new Promise((resolve, reject) => {
        const c = this.peer.connect(PRE_USER + uid, { reliable: true });
        let done = false;
        const fin = (fn, v) => { if (done) return; done = true; clearTimeout(t); fn(v); setTimeout(() => { try { c.close(); } catch (e) { /* */ } }, 300); };
        const t = setTimeout(() => fin(reject, new Error('timeout')), ms || 7000);
        c.on('open', () => c.send(msg));
        c.on('data', (m) => fin(resolve, m));
        c.on('error', (e) => fin(reject, e));
      });
    },
    handle(c) {
      c.on('data', (m) => {
        if (!m || !m.t) return;
        const me = myProfile();
        if (m.t === 'ping') c.send({ t: 'pong', p: me });
        else if (m.t === 'friend-req') {
          if (Store.d.friends[m.p.uid] || Store.d.sentReqs[m.p.uid]) { addFriend(m.p); c.send({ t: 'friend-ok', p: me }); return; }
          Store.d.friendReqs[m.p.uid] = Object.assign(m.p, { at: Date.now() });
          Store.save();
          c.send({ t: 'friend-wait' });
          UI.toast("Do'stlik so'rovi", `${m.p.name} sizga do'stlik taklif qildi`, '👋', true);
          if (current() === 'friends') Views.friends();
        } else if (m.t === 'friend-ok') { addFriend(m.p); c.send({ t: 'ok' }); if (current() === 'friends') Views.friends(); }
        else if (m.t === 'invite') {
          const box = UI.modal(`${avOf(m.p, 'big', 'margin:0 auto 10px')}<h2>${esc(m.p.name)} sizni o'yinga taklif qilyapti</h2>
            <p class="muted">${m.time ? `${m.time}+${m.inc} · ` : 'Vaqtsiz · '}Siz ${m.color === 'w' ? 'qoralar' : 'oqlar'} bilan o'ynaysiz</p>
            <div class="row" style="justify-content:center"><button class="btn pri" id="ia">${ic('check', 16)} Qabul qilish</button><button class="btn" id="id">Rad etish</button></div>`);
          $('#ia', box).onclick = () => { UI.closeModal(); c.send({ t: 'invite-ok', p: me }); go('online', { conn: c, peer: this.peer, color: opp(m.color), them: m.p, time: m.time, inc: m.inc, host: false }); };
          $('#id', box).onclick = () => { UI.closeModal(); c.send({ t: 'invite-no' }); };
          Sound.play('achieve');
        }
      });
    },
  };
  G.Net = Net;
  const current = () => ($('#nav a.on') || {}).dataset ? $('#nav a.on').dataset.v : '';

  // ---------------- ovozli chat (bir tomonlama qo'ng'iroqlar: har kim o'z mikrofonini yuboradi) ----------------
  const Voice = {
    stream: null, out: null, ins: [], onState: null,
    async startMic(peer, remoteId) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nomedia');
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      this.out = peer.call(remoteId, this.stream, { metadata: { voice: 1 } });
      return true;
    },
    stopMic() {
      try { if (this.out) this.out.close(); } catch (e) { /* */ }
      if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null; this.out = null;
    },
    incoming(call) {
      call.answer();
      call.on('stream', (s) => {
        const a = new Audio(); a.srcObject = s; a.autoplay = true; a.play().catch(() => {});
        this.ins.push({ call, a });
        if (this.onState) this.onState('in', true);
      });
      call.on('close', () => { this.ins = this.ins.filter((x) => x.call !== call); if (this.onState) this.onState('in', this.ins.length > 0); });
    },
    stopAll() { this.stopMic(); this.ins.forEach((x) => { try { x.call.close(); x.a.srcObject = null; } catch (e) { /* */ } }); this.ins = []; },
  };

  // ================= ONLAYN O'YIN =================
  let onlineCfg = { color: 'r', time: 5, inc: 0 };
  const TIMES = [[0, 0, 'Vaqtsiz'], [1, 0, '1+0'], [3, 2, '3+2'], [5, 0, '5+0'], [10, 0, '10+0'], [15, 10, '15+10']];

  Views.online = function (arg) {
    let peer = null, conn = null, closed = false;
    const hashCode = (location.hash.match(/xona=([A-Z0-9]{6})/i) || [])[1];
    if (hashCode) history.replaceState(null, '', location.pathname);
    function teardown() {
      closed = true;
      Voice.stopAll();
      try { if (conn) conn.close(); } catch (e) { /* */ }
      try { if (peer && peer !== Net.peer) peer.destroy(); } catch (e) { /* */ }
      conn = null; peer = null;
    }
    onCleanup(teardown);
    // do'st taklifi orqali kelgan bo'lsa — darhol o'yin
    if (arg && arg.conn) { conn = arg.conn; peer = arg.peer; return play(arg.color, arg.them, arg.time, arg.inc, arg.host); }

    function lobby(msg) {
      const friends = Object.values(Store.d.friends);
      view().innerHTML = `
        ${G.hero({ title: 'Onlayn <em>bellashuv</em>', sub: "Do'stingiz bilan ikki xil qurilmada o'ynang: xona oching va kodni yuboring yoki do'stlaringizdan birini taklif qiling.", art: 'knight', sm: true })}
        ${msg ? `<div class="card mb notice-bad">${ic('x', 16)} ${msg}</div>` : ''}
        <div class="grid g2 mb">
          <div class="card"><h3>${ic('plus')} Xona ochish</h3>
            <div class="field"><label>Sizning rangingiz</label><div class="seg" data-k="color"><button data-v="w">♔ Oq</button><button data-v="b">♚ Qora</button><button data-v="r">${ic('dice', 15)} Tasodifiy</button></div></div>
            <div class="field"><label>Vaqt nazorati</label><div class="seg" data-k="time" style="flex-wrap:wrap">${TIMES.map(([t, i, n]) => `<button data-v="${t},${i}">${n}</button>`).join('')}</div></div>
            <button class="btn pri big" id="host" style="width:100%">${ic('users', 18)} Xona ochish</button></div>
          <div class="card"><h3>${ic('arrow')} Xonaga kirish</h3>
            <p class="muted small" style="line-height:1.6">Do'stingiz yuborgan 6 belgili kodni kiriting.</p>
            <input id="code" maxlength="6" placeholder="K7QX2M" value="${esc(hashCode || '')}" class="code-input">
            <button class="btn white big" id="join" style="width:100%">${ic('play', 18)} Kirish</button></div>
        </div>
        <div class="card"><h3>${ic('friends')} Do'stni taklif qilish <span class="more" data-go="friends">Do'stlar ${ic('arrow', 14)}</span></h3>
          <div class="flist" id="invl">${friends.length ? friends.map((f) => `<div class="fitem">${avOf(f)}<div class="fi-t"><b>${esc(f.name)}</b><small id="st-${f.uid}">tekshirilmoqda...</small></div><button class="btn sm pri" data-inv="${f.uid}" disabled>${ic('play', 14)} Taklif</button></div>`).join('') : `<div class="empty small">${ic('friends', 34)}Hali do'stlaringiz yo'q. "Do'stlar" bo'limida qo'shing.</div>`}</div></div>`;
      const sync = () => $$('.seg[data-k]').forEach((row) => $$('button', row).forEach((b) => {
        const on = row.dataset.k === 'time' ? b.dataset.v === `${onlineCfg.time},${onlineCfg.inc}` : b.dataset.v === onlineCfg.color;
        b.classList.toggle('on', on); b.classList.toggle('g', on);
      }));
      $$('.seg[data-k] button').forEach((b) => b.onclick = () => {
        if (b.parentElement.dataset.k === 'time') { const [t, i] = b.dataset.v.split(',').map(Number); onlineCfg.time = t; onlineCfg.inc = i; } else onlineCfg.color = b.dataset.v;
        sync();
      });
      sync();
      $('#host').onclick = host;
      $('#join').onclick = () => join(normCode($('#code').value));
      $('#code').addEventListener('keydown', (e) => { if (e.key === 'Enter') join(normCode($('#code').value)); });
      G.wireHero(); G.wireCommon();
      friends.forEach((f) => pingFriend(f.uid).then((on) => {
        const st = $('#st-' + f.uid); if (!st) return;
        st.innerHTML = on ? '<span class="on-dot"></span> Onlayn' : 'Oflayn';
        const b = $(`[data-inv="${f.uid}"]`); if (b) b.disabled = !on;
      }));
      $$('[data-inv]').forEach((b) => b.onclick = () => inviteFriend(b.dataset.inv));
      if (hashCode && !arg) { arg = 1; join(hashCode.toUpperCase()); }
    }

    async function inviteFriend(uid) {
      const f = Store.d.friends[uid];
      const color = onlineCfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : onlineCfg.color;
      view().innerHTML = `<div class="card wait-card">${avOf(f, 'big')}<h2>${esc(f.name)} kutilmoqda...</h2><p class="muted">Taklif yuborildi. Do'stingiz qabul qilishi bilan o'yin boshlanadi.</p><div class="loader"></div><button class="btn ghost" id="cancel">${ic('x', 16)} Bekor qilish</button></div>`;
      $('#cancel').onclick = () => { teardown(); closed = false; lobby(); };
      try {
        await Net.start();
        if (!(await Net.whenReady(6000))) throw new Error('noself');
        const c = Net.peer.connect(PRE_USER + uid, { reliable: true });
        conn = c; peer = Net.peer;
        const to = setTimeout(() => { if (!closed) { teardown(); closed = false; lobby("Do'stingiz javob bermadi yoki tarmoq to'g'ridan-to'g'ri ulanishga ruxsat bermadi. Xona kodi orqali urinib ko'ring."); } }, 45000);
        c.on('open', () => c.send({ t: 'invite', p: myProfile(), color, time: onlineCfg.time, inc: onlineCfg.inc }));
        c.on('data', (m) => {
          if (!m) return;
          if (m.t === 'invite-ok') { clearTimeout(to); c.off('data'); play(color, m.p, onlineCfg.time, onlineCfg.inc, true); }
          if (m.t === 'invite-no') { clearTimeout(to); teardown(); closed = false; lobby(`${esc(f.name)} taklifni rad etdi.`); }
        });
        c.on('error', () => { clearTimeout(to); teardown(); closed = false; lobby("Do'stingizga ulanib bo'lmadi (tarmoq to'sgan bo'lishi mumkin). Xona kodi orqali urinib ko'ring."); });
      } catch (e) { lobby("Uzr, afsuski internet bilan aloqa yo'q."); }
    }

    function peerError(e) {
      if (closed) return;
      const map = {
        'peer-unavailable': 'Bunday xona topilmadi yoki u yopilgan. Kodni tekshiring.',
        network: "Uzr, ulanish serveriga ulanib bo'lmadi. Internetni tekshiring.",
        'server-error': "Ulanish serveri javob bermadi. Birozdan keyin urinib ko'ring.",
        'socket-error': 'Ulanish serveri bilan aloqa uzildi.',
        'browser-incompatible': "Bu brauzer onlayn o'yinni qo'llab-quvvatlamaydi.",
        busy: "Bu xonada o'yin allaqachon boshlangan.",
      };
      teardown(); closed = false;
      lobby(map[e && e.type] || "Ulanishda xatolik yuz berdi. Qaytadan urinib ko'ring.");
    }

    async function host() {
      try { await Net.lib(); } catch (e) { return lobby("Uzr, afsuski internet bilan aloqa yo'q. Onlayn o'yin uchun internet kerak."); }
      const code = genCode();
      const link = location.origin + location.pathname + '#xona=' + code;
      view().innerHTML = `
        <div class="card wait-card">
          <div class="stat-l">Xona kodi</div>
          <div class="room-code">${code.split('').map((ch, i) => `<span style="animation-delay:${i * 60}ms">${ch}</span>`).join('')}</div>
          <p class="muted">Bu kodni do'stingizga yuboring. U "Onlayn o'yin" → "Xonaga kirish" bo'limida kiritadi.</p>
          <div class="row" style="justify-content:center;margin:16px 0"><button class="btn" id="cp">${ic('copy', 16)} Kodni nusxalash</button>${navigator.share ? `<button class="btn pri" id="sh">${ic('share', 16)} Havolani yuborish</button>` : `<button class="btn" id="cpl">${ic('link', 16)} Havolani nusxalash</button>`}</div>
          <div class="loader"></div><div class="small muted" id="hst">Ulanish serveriga ulanmoqda...</div>
          <button class="btn ghost" id="cancel" style="margin-top:14px">${ic('x', 16)} Bekor qilish</button>
        </div>`;
      $('#cp').onclick = () => navigator.clipboard.writeText(code).then(() => UI.toast('Nusxalandi', code, '📋'));
      if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: 'GM CHESS', text: `Men bilan shaxmat o'ynaymizmi? Xona kodi: ${code}`, url: link }).catch(() => {});
      if ($('#cpl')) $('#cpl').onclick = () => navigator.clipboard.writeText(link).then(() => UI.toast('Nusxalandi', 'Havola buferda', '📋'));
      $('#cancel').onclick = () => { teardown(); closed = false; lobby(); };
      peer = new Peer(PRE_ROOM + code, { debug: 0 });
      peer.on('open', () => { const el = $('#hst'); if (el) el.textContent = "Xona ochiq. Do'stingiz kodni kiritishi bilan o'yin boshlanadi."; });
      peer.on('call', (call) => Voice.incoming(call));
      peer.on('error', (e) => { if (e.type === 'unavailable-id') { teardown(); closed = false; host(); } else peerError(e); });
      peer.on('connection', (c) => {
        if (conn) { c.on('open', () => { c.send({ t: 'busy' }); setTimeout(() => c.close(), 500); }); return; }
        conn = c;
        c.on('open', () => {
          c.once('data', (m) => {
            if (!m || m.t !== 'hello') return;
            const myColor = onlineCfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : onlineCfg.color;
            c.send({ t: 'start', hostColor: myColor, time: onlineCfg.time, inc: onlineCfg.inc, host: myProfile() });
            play(myColor, m.me, onlineCfg.time, onlineCfg.inc, true);
          });
        });
        c.on('error', peerError);
      });
    }

    async function join(code) {
      if (!/^[A-Z0-9]{6}$/.test(code)) return UI.toast('Kod noto‘g‘ri', '6 ta belgidan iborat kod kiriting', '⚠');
      try { await Net.lib(); } catch (e) { return lobby("Uzr, afsuski internet bilan aloqa yo'q. Onlayn o'yin uchun internet kerak."); }
      view().innerHTML = `<div class="card wait-card"><h2>${code} xonasiga ulanmoqda...</h2><div class="loader"></div><p class="muted small">Bir necha soniya kuting.</p><button class="btn ghost" id="cancel">${ic('x', 16)} Bekor qilish</button></div>`;
      $('#cancel').onclick = () => { teardown(); closed = false; lobby(); };
      peer = new Peer({ debug: 0 });
      peer.on('error', peerError);
      peer.on('call', (call) => Voice.incoming(call));
      peer.on('open', () => {
        conn = peer.connect(PRE_ROOM + code, { reliable: true });
        const to = setTimeout(() => { if (conn && !conn.open) peerError({ type: 'peer-unavailable' }); }, 20000);
        conn.on('open', () => {
          conn.send({ t: 'hello', me: myProfile() });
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

    // -------- o'yin (ikkala usul uchun umumiy) --------
    function play(color, them, time, inc, isHost) {
      const g = new Chess();
      const tc = time ? time * 60000 : 0;
      const clock = { w: tc, b: tc, last: 0, started: false };
      let over = false, drawOffered = false, rematchMe = false, rematchThem = false, unread = 0, chatOpen = innerWidth > 1100;
      const startedAt = Date.now();
      const isFriend = () => !!(them.uid && Store.d.friends[them.uid]);
      if (isFriend()) { Store.d.friends[them.uid] = Object.assign(Store.d.friends[them.uid], them, { seen: Date.now() }); Store.save(); }
      view().innerHTML = `
        <div class="row mb game-head"><h2 style="margin:0">Onlayn partiya</h2><span class="chip on">${ic('users', 13)} ${esc(them.name)}</span>${tc ? `<span class="chip">${time}+${inc}</span>` : ''}<span class="chip" id="netst"><span class="on-dot"></span> Ulangan</span>
          ${them.uid && !isFriend() && them.uid !== Store.d.uid ? `<button class="btn sm" id="addf">${ic('user_plus', 14)} Do'st qo'shish</button>` : ''}</div>
        <div class="play">
          <div class="board-col"><div class="board-area"><div class="player" id="ptop"></div><div id="bd"></div><div class="player" id="pbot"></div></div></div>
          <div class="panel">
            <div class="coach" id="coach"></div>
            <div class="tools" style="grid-template-columns:repeat(5,1fr)">
              <button class="btn" id="chatb">${ic('chat')}<span>Chat</span><em class="unread hidden" id="unr">0</em></button>
              <button class="btn" id="mic">${ic('mic_off')}<span>Ovoz</span></button>
              <button class="btn" id="draw">${ic('scale')}<span>Durang</span></button>
              <button class="btn" id="flip">${ic('flip')}<span>Aylantirish</span></button>
              <button class="btn warn" id="resign">${ic('flag')}<span>Taslim</span></button>
            </div>
            <div class="chat card ${chatOpen ? '' : 'hidden'}" id="chat">
              <div class="chat-log" id="clog"><div class="chat-sys">Chat ochildi. Hurmat bilan muloqot qiling 🙂</div></div>
              <div class="emotes" id="emotes">${['👍', '😮', '😂', '🔥', '🤔', '🤝', '👏', '😅'].map((e) => `<button data-e="${e}">${e}</button>`).join('')}</div>
              <form class="chat-in" id="cform"><input id="cmsg" maxlength="200" placeholder="Xabar yozing..." autocomplete="off"><button class="btn pri sm" type="submit">${ic('send', 16)}</button></form>
            </div>
            <div class="moves" id="mv"></div>
          </div>
        </div>`;
      const board = new Board($('#bd'), { orientation: color, movable: color });
      board.setChess(g);
      const coach = $('#coach');
      coachBox(coach, null, "O'yin boshlandi!", `Siz ${color === 'w' ? 'oqlar' : 'qoralar'} bilan o'ynaysiz. ${color === 'w' ? 'Birinchi yurish sizdan.' : 'Raqib birinchi yuradi.'} Omad!`);
      const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      const meP = myProfile();
      function tickClocks() {
        const top = board.orientation === 'w' ? 'b' : 'w';
        [['#ptop', top], ['#pbot', opp(top)]].forEach(([sel, c]) => {
          const el = $(sel + ' .clock'); if (!el) return;
          el.textContent = fmt(clock[c]);
          el.classList.toggle('run', clock.started && !over && g.turn === c);
          el.classList.toggle('low', clock[c] < 20000);
        });
      }
      function players() {
        const top = board.orientation === 'w' ? 'b' : 'w', bot = opp(top);
        const p = (c) => {
          const mine = c === color;
          const prof = mine ? meP : them;
          return `${avOf(prof)}<b>${esc(prof.name)} <small class="muted">${esc(prof.rank || '')}</small></b>${tc ? `<span class="clock ${clock.started && !over && g.turn === c ? 'run' : ''} ${clock[c] < 20000 ? 'low' : ''}">${fmt(clock[c])}</span>` : ''}`;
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
      function chatLine(who, text, mine) {
        const log = $('#clog'); if (!log) return;
        const d = document.createElement('div');
        d.className = 'chat-msg ' + (mine ? 'me' : 'them');
        d.innerHTML = `<b>${esc(who)}</b><span>${esc(text)}</span>`;
        log.appendChild(d);
        log.scrollTop = log.scrollHeight;
        if (!mine && $('#chat').classList.contains('hidden')) { unread++; const u = $('#unr'); u.textContent = unread; u.classList.remove('hidden'); UI.toast(`${them.name}:`, text, '💬'); }
      }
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
        if (!msg) return;
        if (over && !['rematch', 'emote', 'chat', 'start', 'friend-req', 'friend-ok'].includes(msg.t)) return;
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
          case 'draw-no': UI.toast('Durang rad etildi', "O'yin davom etadi", '♟'); break;
          case 'emote': chatLine(them.name, msg.e, false); break;
          case 'chat': chatLine(them.name, String(msg.text || '').slice(0, 200), false); break;
          case 'voice': chatLine('', msg.on ? `🎙 ${them.name} mikrofonni yoqdi` : `🔇 ${them.name} mikrofonni o'chirdi`, false); break;
          case 'friend-req': {
            const box = UI.modal(`${avOf(them, 'big', 'margin:0 auto 10px')}<h2>${esc(them.name)} do'st bo'lishni taklif qilyapti</h2><div class="row" style="justify-content:center"><button class="btn pri" id="fa">Qabul qilish</button><button class="btn" id="fd">Keyinroq</button></div>`);
            $('#fa', box).onclick = () => { UI.closeModal(); addFriend(msg.p); send({ t: 'friend-ok', p: myProfile() }); const b = $('#addf'); if (b) b.remove(); };
            $('#fd', box).onclick = () => UI.closeModal();
            break;
          }
          case 'friend-ok': addFriend(msg.p); { const b = $('#addf'); if (b) b.remove(); } break;
          case 'rematch': rematchThem = true; if (rematchMe) restart(); else UI.toast('Revansh taklifi', `${them.name} yana o'ynamoqchi`, '↻'); break;
          case 'start': if (over && !isHost) play(opp(msg.hostColor), msg.host, msg.time, msg.inc, false); break;
          default:
        }
      };
      if (conn.off) { conn.off('data'); conn.off('close'); }
      conn.on('data', onData);
      conn.on('close', () => {
        if (closed) return;
        const el = $('#netst'); if (el) { el.innerHTML = `${ic('wifi_off', 12)} Aloqa uzildi`; }
        Voice.stopAll();
        if (!over) { over = true; refresh(); coachBox(coach, 'blunder', 'Raqib bilan aloqa uzildi', "Partiya natijasiz yakunlandi. Qaytadan o'ynash uchun yangi xona oching."); }
      });
      // chat
      $('#chatb').onclick = () => { const c = $('#chat'); c.classList.toggle('hidden'); if (!c.classList.contains('hidden')) { unread = 0; $('#unr').classList.add('hidden'); $('#cmsg').focus(); } };
      $('#cform').onsubmit = (e) => { e.preventDefault(); const t = $('#cmsg').value.trim(); if (!t) return; send({ t: 'chat', text: t }); chatLine('Siz', t, true); $('#cmsg').value = ''; };
      $$('#emotes button').forEach((b) => b.onclick = () => { send({ t: 'emote', e: b.dataset.e }); chatLine('Siz', b.dataset.e, true); });
      // ovoz
      const micBtn = $('#mic');
      micBtn.onclick = async () => {
        if (Voice.stream) { Voice.stopMic(); micBtn.classList.remove('pri'); micBtn.innerHTML = `${ic('mic_off')}<span>Ovoz</span>`; send({ t: 'voice', on: false }); return; }
        try {
          await Voice.startMic(peer, conn.peer);
          micBtn.classList.add('pri'); micBtn.innerHTML = `${ic('mic')}<span>Yoqiq</span>`;
          send({ t: 'voice', on: true });
          UI.toast('Mikrofon yoqildi', `${them.name} sizni eshitadi`, '🎙');
        } catch (e) { UI.toast("Mikrofonga ruxsat yo'q", "Brauzer sozlamalarida mikrofonga ruxsat bering", '🔇'); }
      };
      Voice.onState = (k, on) => { if (k === 'in' && on) UI.toast('Ovozli chat', `${them.name} gapiryapti — eshityapsiz`, '🔊'); };
      onCleanup(() => Voice.stopAll());
      const af = $('#addf');
      if (af) af.onclick = () => { send({ t: 'friend-req', p: myProfile() }); Store.d.sentReqs[them.uid] = Date.now(); Store.save(); af.disabled = true; af.innerHTML = `${ic('check', 14)} So'rov yuborildi`; };
      $('#flip').onclick = () => { board.flip(); players(); };
      $('#resign').onclick = () => { if (over) return; send({ t: 'resign' }); finish(color === 'w' ? '0-1' : '1-0', 'taslim'); };
      $('#draw').onclick = () => { if (over || drawOffered) return; drawOffered = true; send({ t: 'draw' }); UI.toast('Durang taklif qilindi', 'Raqib javobini kuting', '🤝'); };
      function restart() {
        UI.closeModal();
        if (isHost) { const myColor = opp(color); send({ t: 'start', hostColor: myColor, time, inc, host: myProfile() }); play(myColor, them, time, inc, true); }
      }
      function finish(result, reason) {
        if (over) return;
        over = true;
        refresh();
        const res = result === '1/2-1/2' ? 'd' : (result === '1-0') === (color === 'w') ? 'w' : 'l';
        const reasons = { mot: 'Mot', pat: 'Pat', material: 'Material yetarli emas', takror: 'Uch marta takrorlanish', 50: '50 yurish qoidasi', vaqt: 'Vaqtingiz tugadi', vaqt_raqib: 'Raqibning vaqti tugadi', taslim: "Siz taslim bo'ldingiz", taslim_raqib: "Raqib taslim bo'ldi", kelishuv: "Kelishuv bo'yicha durang" };
        const pgn = g.pgn({ White: color === 'w' ? Store.d.name : them.name, Black: color === 'b' ? Store.d.name : them.name, Result: result, Event: 'GM CHESS onlayn' });
        if (g.history().length >= 2) {
          Store.d.games.unshift({ t: Date.now(), mode: 'online', level: 0, opp: them.name, oppUid: them.uid || null, color, result: res, acc: null, blunders: 0, mistakes: 0, inacc: 0, plies: g.history().length, pgn, dur: Date.now() - startedAt });
          Store.d.games = Store.d.games.slice(0, 120);
          Store.save();
          Store.unlock('online_first');
          if (res === 'w') Store.unlock('online_win');
          Store.addPoints(res === 'w' ? 30 : res === 'd' ? 12 : 5, `Onlayn partiya: ${them.name}`);
        }
        Sound.play(res === 'l' ? 'lose' : 'win');
        const hh = them.uid ? h2h(them.uid) : null;
        const head = res === 'w' ? ['🏆', "G'alaba!"] : res === 'd' ? ['🤝', 'Durang'] : ['💪', "Mag'lubiyat"];
        const box = UI.modal(`<div class="ti">${head[0]}</div><h2>${head[1]}</h2><p class="muted">${reasons[reason] || ''} · ${result}</p>
          ${hh && hh.n ? `<div class="h2h-mini"><span class="res-w">${hh.w}</span><small>G'alaba</small><span class="res-d">${hh.d}</span><small>Durang</small><span class="res-l">${hh.l}</span><small>Mag'lubiyat</small></div><p class="small muted">${esc(them.name)} bilan umumiy hisob</p>` : ''}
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
          if (clock[g.turn] <= 0) { clock[g.turn] = 0; if (g.turn === color) { send({ t: 'flag' }); finish(color === 'w' ? '0-1' : '1-0', 'vaqt'); } }
          tickClocks();
        }, 250);
        onCleanup(() => clearInterval(iv));
      }
      refresh();
    }

    lobby();
  };

  // ================= DO'STLAR =================
  const pingCache = {};
  async function pingFriend(uid) {
    const c = pingCache[uid];
    if (c && Date.now() - c.t < 20000) return c.on;
    let on = false;
    try {
      const p = await Presence.check(uid);
      if (p && p.uid === uid) {
        on = !!p.online; delete p.online;
        const f = Store.d.friends[uid] || {};
        // to'liq rasm bo'lsa, kichik nusxa bilan almashtirmaymiz
        if (f.img && f.av && f.av.length > (p.av || '').length && !p.img) { delete p.av; delete p.img; }
        Store.d.friends[uid] = Object.assign(f, p, { seen: p.seenAt || Date.now() });
        if (!p.avh) { delete Store.d.friends[uid].avFull; delete Store.d.friends[uid].avFullH; }
        Store.save();
        if (p.avh && f.avFullH !== p.avh) await AvatarShare.fetchFor(uid, p.avh);
      }
    } catch (e) { /* HTTP ishlamadi */ }
    // to'g'ridan-to'g'ri ulanish ham urinib ko'riladi (to'liq avatar va yangi statistika uchun)
    Net.ask(uid, { t: 'ping' }, 6000).then((m) => {
      if (m && m.t === 'pong' && m.p) { Store.d.friends[uid] = Object.assign(Store.d.friends[uid] || {}, m.p, { seen: Date.now() }); Store.save(); pingCache[uid] = { t: Date.now(), on: true }; }
    }).catch(() => {});
    pingCache[uid] = { t: Date.now(), on };
    return on;
  }
  async function sendFriendReq(code) {
    const uid = normCode(code);
    if (uid.length !== 8) return UI.toast("Kod noto'g'ri", "Do'stlik kodi 8 belgidan iborat (masalan AB12-CD34)", '⚠');
    if (uid === Store.d.uid) return UI.toast("Bu sizning kodingiz", "Do'stingizning kodini kiriting", '🙂');
    if (Store.d.friends[uid]) return UI.toast('Allaqachon do‘st', "Bu o'yinchi ro'yxatingizda bor", '✔');
    UI.toast("So'rov yuborilmoqda...", fmtCode(uid), '⏳');
    Store.d.sentReqs[uid] = Date.now(); Store.save();
    let ok = false;
    try {
      const r = await Net.ask(uid, { t: 'friend-req', p: myProfile() }, 7000);
      ok = true;
      if (r && r.t === 'friend-ok') addFriend(r.p);
      else UI.toast("So'rov yuborildi", "Do'stingiz qabul qilganda ro'yxatda paydo bo'ladi", '📨');
    } catch (e) { /* do'st hozir onlayn emas — pochta orqali */ }
    if (!ok) {
      try {
        await Mail.send(uid, { t: 'friend-req', p: lightProfile() });
        UI.toast("So'rov yuborildi", "Do'stingiz ilovani ochganda ko'radi (12 soat ichida)", '📨', true);
      } catch (e) {
        UI.toast("So'rov yuborilmadi", navigator.onLine ? "Birozdan keyin qayta urinib ko'ring" : "Uzr, internet bilan aloqa yo'q", '⚠', true);
        delete Store.d.sentReqs[uid]; Store.save();
      }
    }
    if (current() === 'friends' && !$('.friend-hero')) Views.friends();
  }

  Views.friends = function () {
    const d = Store.d;
    const hashUid = (location.hash.match(/dost=([A-Z0-9-]{8,9})/i) || [])[1];
    if (hashUid) { history.replaceState(null, '', location.pathname); setTimeout(() => sendFriendReq(hashUid), 300); }
    const friends = Object.values(d.friends).sort((a, b) => (b.seen || 0) - (a.seen || 0));
    const reqs = Object.values(d.friendReqs);
    const link = location.origin + location.pathname + '#dost=' + d.uid;
    view().innerHTML = `
      ${G.hero({ title: "Do'stlar", sub: "Do'stlaringizni qo'shing, ularning statistikasini ko'ring, o'zaro hisobni kuzating va bir tugma bilan o'yinga chaqiring.", art: 'rook', sm: true })}
      <div class="grid g2 mb">
        <div class="card"><h3>${ic('user')} Sizning do'stlik kodingiz</h3>
          <div class="row"><span class="code-big">${fmtCode(d.uid)}</span><button class="btn sm" id="cpc">${ic('copy', 14)}</button>${navigator.share ? `<button class="btn sm pri" id="shc">${ic('share', 14)} Yuborish</button>` : `<button class="btn sm" id="cpl">${ic('link', 14)} Havola</button>`}</div>
          <p class="small muted" style="margin:10px 0 0;line-height:1.6">Kodni yoki havolani do'stingizga yuboring. U havolani ochsa, so'rov avtomatik yuboriladi.</p></div>
        <div class="card"><h3>${ic('user_plus')} Do'st qo'shish</h3>
          <div class="row" style="flex-wrap:nowrap"><input id="fcode" class="code-input sm" maxlength="9" placeholder="AB12-CD34"><button class="btn pri" id="fadd">${ic('send', 16)}</button></div>
          <p class="small muted" style="margin:10px 0 0">So'rov yuborish uchun do'stingiz ilovani ochgan bo'lishi kerak.</p></div>
      </div>
      ${reqs.length ? `<div class="card mb glow-card"><h3>${ic('bell')} Do'stlik so'rovlari <span class="chip on">${reqs.length}</span></h3><div class="flist">${reqs.map((r) => `<div class="fitem">${avOf(r)}<div class="fi-t"><b>${esc(r.name)}</b><small>${esc(r.rank || '')} · ${r.points || 0} ball</small></div><button class="btn sm pri" data-acc="${r.uid}">${ic('check', 14)} Qabul</button><button class="btn sm" data-dec="${r.uid}">${ic('x', 14)}</button></div>`).join('')}</div></div>` : ''}
      ${Object.keys(d.sentReqs).filter((u) => !d.friends[u]).length ? `<div class="card mb"><h3>${ic('send')} Yuborilgan so'rovlar</h3><div class="flist">${Object.keys(d.sentReqs).filter((u) => !d.friends[u]).map((u) => `<div class="fitem"><div class="ava">${ic('user', 20)}</div><div class="fi-t"><b>${fmtCode(u)}</b><small>Javob kutilmoqda \u00B7 ${new Date(d.sentReqs[u]).toLocaleString()}</small></div><button class="btn sm" data-cs="${u}">${ic('x', 14)} Bekor</button></div>`).join('')}</div></div>` : ''}
      <div class="card"><h3>${ic('friends')} Do'stlarim <span class="chip">${friends.length}</span><span class="more" id="refr">${ic('refresh', 14)} Yangilash</span></h3>
        <div class="flist">${friends.length ? friends.map((f) => { const hh = h2h(f.uid); return `<div class="fitem click" data-f="${f.uid}">${avOf(f)}<div class="fi-t"><b>${esc(f.name)}</b><small id="fs-${f.uid}">${esc(f.rank || '')} · ${f.points || 0} ball</small></div>${hh.n ? `<span class="h2h-chip"><b class="res-w">${hh.w}</b>-<b class="res-d">${hh.d}</b>-<b class="res-l">${hh.l}</b></span>` : ''}<span class="st-dot" id="fd-${f.uid}"></span>${ic('next', 18)}</div>`; }).join('') : `<div class="empty">${ic('friends', 40)}<div>Hali do'stlaringiz yo'q</div><div class="small">Kodingizni do'stingizga yuboring yoki onlayn o'yinda "Do'st qo'shish" tugmasini bosing.</div></div>`}</div></div>`;
    $('#cpc').onclick = () => navigator.clipboard.writeText(d.uid).then(() => UI.toast('Nusxalandi', fmtCode(d.uid), '📋'));
    if ($('#shc')) $('#shc').onclick = () => navigator.share({ title: 'GM CHESS', text: `GM CHESS'da do'st bo'laylik! Kodim: ${fmtCode(d.uid)}`, url: link }).catch(() => {});
    if ($('#cpl')) $('#cpl').onclick = () => navigator.clipboard.writeText(link).then(() => UI.toast('Nusxalandi', 'Havola buferda', '📋'));
    $('#fadd').onclick = () => sendFriendReq($('#fcode').value);
    $('#fcode').addEventListener('input', (e) => {
      const v = normCode(e.target.value).slice(0, 8);
      e.target.value = v.length > 4 ? v.slice(0, 4) + '-' + v.slice(4) : v.length === 4 && !(e.inputType || '').startsWith('delete') ? v + '-' : v;
    });
    $('#fcode').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendFriendReq($('#fcode').value); });
    $$('[data-acc]').forEach((b) => b.onclick = async () => {
      const r = d.friendReqs[b.dataset.acc];
      addFriend(r);
      Net.ask(r.uid, { t: 'friend-ok', p: myProfile() }, 6000).catch(() => Mail.send(r.uid, { t: 'friend-ok', p: lightProfile() }).catch(() => {}));
      Views.friends();
    });
    $$('[data-dec]').forEach((b) => b.onclick = () => { delete d.friendReqs[b.dataset.dec]; Store.save(); Views.friends(); });
    $$('[data-cs]').forEach((b) => b.onclick = () => { delete d.sentReqs[b.dataset.cs]; Store.save(); Views.friends(); });
    Mail.check();
    $$('[data-f]').forEach((el) => el.onclick = () => go('friend', el.dataset.f));
    const refr = $('#refr'); if (refr) refr.onclick = () => { Object.keys(pingCache).forEach((k) => delete pingCache[k]); Views.friends(); };
    G.wireHero();
    friends.forEach((f) => pingFriend(f.uid).then((on) => {
      const dot = $('#fd-' + f.uid); if (dot) { dot.classList.toggle('on', on); dot.title = on ? 'Onlayn' : 'Oflayn'; }
      const s = $('#fs-' + f.uid); const ff = Store.d.friends[f.uid];
      if (s && ff) s.innerHTML = `${on ? '<span class="green">Onlayn</span>' : 'Oflayn'} · ${esc(ff.rank || '')} · ${ff.points || 0} ball`;
      const item = $(`.fitem[data-f="${f.uid}"] .ava`); if (item && ff) item.outerHTML = avOf(ff);
      const nm = $(`.fitem[data-f="${f.uid}"] .fi-t b`); if (nm && ff) nm.textContent = ff.name;
    }));
  };

  // ---- do'stning do'stlari ----
  function friendsOfHtml(f, uid) {
    const list = (f.fr || []).filter((x) => x && x.u);
    const mutual = list.filter((x) => Store.d.friends[x.u]).length;
    const item = (x) => {
      const me = x.u === Store.d.uid, mine = Store.d.friends[x.u];
      const prof = me ? myProfile() : mine || { name: x.n, av: (x.n || '?').charAt(0).toUpperCase() };
      const act = me ? '<span class="chip on">Siz</span>' : mine ? `<span class="chip on">${ic('check', 12)} Do'stingiz</span>` : Store.d.sentReqs[x.u] ? '<span class="chip">So\u2018rov yuborilgan</span>' : `<button class="btn sm pri" data-addff="${x.u}">${ic('user_plus', 14)} Qo'shish</button>`;
      return `<div class="fitem ${mine && !me ? 'click' : ''}" data-ffu="${x.u}" ${mine && !me ? `data-open="${x.u}"` : ''}><span class="ffav">${avOf(prof)}</span><div class="fi-t"><b>${esc(me ? Store.d.name : (mine ? mine.name : x.n))}</b><small id="ffs-${x.u}">${fmtCode(x.u)}</small></div>${act}</div>`;
    };
    return `<div class="card" id="ffcard"><h3>${ic('friends')} ${esc(f.name)}ning do'stlari <span class="chip">${list.length}</span>${mutual ? `<span class="chip on">${mutual} umumiy</span>` : ''}</h3>
      <div class="flist">${list.length ? list.map(item).join('') : `<div class="empty small">${ic('friends', 34)}${f.fr ? "Hali do'stlari yo'q" : "Ma'lumot hali kelmadi. Do'stingiz ilovani yangilab ochsa, bu yerda uning do'stlari ko'rinadi."}</div>`}</div></div>`;
  }
  function wireFriendsOf(f, uid) {
    $$('[data-open]').forEach((el) => el.onclick = () => go('friend', el.dataset.open));
    $$('[data-addff]').forEach((b) => b.onclick = async (e) => { e.stopPropagation(); b.disabled = true; await sendFriendReq(b.dataset.addff); if (!Store.d.friends[b.dataset.addff]) b.outerHTML = '<span class="chip">So\u2018rov yuborilgan</span>'; });
    // tanish bo'lmaganlar: avatar va onlayn holati (oxirgi 5 daqiqa)
    (f.fr || []).filter((x) => x && x.u && x.u !== Store.d.uid && !Store.d.friends[x.u]).slice(0, 15).forEach((x) => {
      Presence.check(x.u).then((p) => {
        if (!p) return;
        const onl = p.online; delete p.online;
        const av = $(`[data-ffu="${x.u}"] .ffav`); if (av) av.innerHTML = avOf(p);
        const st = $('#ffs-' + x.u); if (st) st.innerHTML = `${onl ? '<span class="green">Onlayn</span> \u00B7 ' : ''}${esc(p.rank || '')} \u00B7 ${p.points || 0} ball`;
      }).catch(() => {});
    });
  }

  Views.friend = function (uid) {
    const f = Store.d.friends[uid];
    const origName = f && f.name;
    if (!f) return go('friends');
    const hh = h2h(uid);
    const tot = hh.n || 1;
    const me = myProfile();
    const row = (label, a, b) => `<tr><td>${label}</td><td><b>${a}</b></td><td><b>${b}</b></td></tr>`;
    view().innerHTML = `
      <div class="row mb"><button class="btn sm ghost" id="back">${ic('back', 16)} Do'stlar</button></div>
      <div class="card friend-hero mb">
        ${avOf(f, 'big online')}
        <div style="flex:1;min-width:0"><span class="tag">${esc(f.rank || '')}</span><h1 style="margin:8px 0 4px">${esc(f.name)}</h1>
          <div class="small muted" id="fst">Holati tekshirilmoqda...</div>
          <div class="small muted">Do'st bo'lgan sana: ${new Date(f.addedAt || Date.now()).toLocaleDateString()} · Kod: ${fmtCode(uid)}</div></div>
        <div class="row"><button class="btn pri" id="inv" disabled>${ic('play', 16)} O'yinga taklif</button><button class="btn" id="rm">${ic('trash', 16)}</button></div>
      </div>
      <div class="card mb h2h-card"><h3>${ic('swords')} O'zaro hisob</h3>
        <div class="h2h-big">
          <div>${avOf(me)}<b>Siz</b></div>
          <div class="h2h-score"><span class="res-w" data-count="${hh.w}">${hh.w}</span><i>:</i><span class="res-d" data-count="${hh.d}">${hh.d}</span><i>:</i><span class="res-l" data-count="${hh.l}">${hh.l}</span><small>G'alaba · Durang · Mag'lubiyat</small></div>
          <div>${avOf(f)}<b>${esc(f.name)}</b></div>
        </div>
        <div class="h2h-bar"><i class="w" style="width:${(hh.w / tot) * 100}%"></i><i class="d" style="width:${(hh.d / tot) * 100}%"></i><i class="l" style="width:${(hh.l / tot) * 100}%"></i></div>
        <div class="small muted" style="text-align:center;margin-top:8px">${hh.n ? `Jami ${hh.n} ta partiya` : "Hali birga o'ynamagansizlar — birinchi partiyani boshlang!"}</div></div>
      <div class="grid g2 mb">
        <div class="card"><h3>${ic('stats')} Statistika taqqoslash</h3>
          <table class="t cmp"><tr><th></th><th>Siz</th><th>${esc(f.name)}</th></tr>
          ${row('Ball', me.points, f.points || 0)}${row('Masala reytingi', me.prating, f.prating || '—')}${row('Yechilgan masala', me.solved, f.solved || 0)}
          ${row('Partiyalar', me.games, f.games || 0)}${row("G'alaba / Durang / Mag'lubiyat", `${me.w}/${me.dr}/${me.l}`, `${f.w || 0}/${f.dr || 0}/${f.l || 0}`)}
          ${row("O'zlashtirilgan debyut", me.openings, f.openings || 0)}${row('Yutuqlar', me.ach, f.ach || 0)}${row('Kunlik seriya', me.streak, f.streak || 0)}</table>
          <div class="small muted" style="margin-top:8px">Ma'lumot yangilangan: ${f.t ? new Date(f.t).toLocaleString() : '—'}</div></div>
        ${friendsOfHtml(f, uid)}
        <div class="card"><h3>${ic('clock')} Birga o'ynalgan partiyalar</h3><div class="glist">${hh.games.length ? hh.games.slice(0, 12).map((g) => `<div class="gi" data-pg="${Store.d.games.indexOf(g)}"><span class="gico">${pieceSvg('K', g.color === 'b' ? 'b' : 'w')}</span>${g.result === 'w' ? '<span class="res-w">G‘alaba</span>' : g.result === 'l' ? '<span class="res-l">Mag‘lubiyat</span>' : '<span class="res-d">Durang</span>'}<span class="muted small">${Math.ceil((g.plies || 0) / 2)} yurish</span><span class="date">${new Date(g.t).toLocaleDateString()}</span></div>`).join('') : `<div class="empty small">${ic('pawn', 34)}Partiyalar yo'q</div>`}</div></div>
      </div>`;
    G.fx.countUp(view());
    wireFriendsOf(f, uid);
    $('#back').onclick = () => go('friends');
    $('#rm').onclick = () => {
      const box = UI.modal(`<div class="ti">👋</div><h2>${esc(f.name)} do'stlardan o'chirilsinmi?</h2><div class="row" style="justify-content:center"><button class="btn warn" id="y">O'chirish</button><button class="btn" id="n">Bekor qilish</button></div>`);
      $('#y', box).onclick = () => { delete Store.d.friends[uid]; Store.save(); UI.closeModal(); go('friends'); };
      $('#n', box).onclick = () => UI.closeModal();
    };
    $$('[data-pg]').forEach((el) => el.onclick = () => { const g = Store.d.games[+el.dataset.pg]; if (g) go('analysis', { pgn: g.pgn, orient: g.color }); });
    pingFriend(uid).then((on) => {
      const fh = $(".friend-hero .ava"); const fu = Store.d.friends[uid]; if (fh && fu) fh.outerHTML = avOf(fu, on ? "big online" : "big");
      if (fu && fu.name !== origName && current() === 'friends' && $('.friend-hero')) return Views.friend(uid); // ism o'zgargan — sahifani to'liq yangilaymiz
      const ffc = $('#ffcard'); if (ffc && fu) { ffc.outerHTML = friendsOfHtml(fu, uid); wireFriendsOf(fu, uid); }
      if (fu) { const h1 = $(".friend-hero h1"); if (h1) h1.textContent = fu.name; const tg = $(".friend-hero .tag"); if (tg) tg.textContent = fu.rank || ""; }
      const s = $('#fst'); if (s) s.innerHTML = on ? '<span class="on-dot"></span> <span class="green">Hozir onlayn</span>' : `Oflayn · oxirgi marta: ${(fu || f).seen ? new Date((fu || f).seen).toLocaleString() : '—'}`;
      const b = $('#inv'); if (b) { b.disabled = !on; b.onclick = () => go('online', null) || setTimeout(() => { const x = $(`[data-inv="${uid}"]`); if (x) { x.disabled = false; x.click(); } }, 400); }
    });
  };

  // ================= REYTING JADVALI =================
  let lbTab = 'friends', lbKind = 'live_blitz';
  const lbCache = {};
  Views.leaderboard = function (tab) {
    if (tab) lbTab = tab;
    view().innerHTML = `
      ${G.hero({ title: 'Reyting <em>jadvali</em>', sub: "Liderlarni kuzatib boring: do'stlaringiz orasida, O'zbekistonda va butun dunyoda.", art: 'queen', sm: true })}
      <div class="row mb" style="justify-content:space-between"><div class="seg" id="lbt"><button data-t="friends">${ic('friends', 14)} Do'stlar</button><button data-t="uz">🇺🇿 O'zbekiston</button><button data-t="world">${ic('globe', 14)} Dunyo</button></div>
        <div class="seg ${lbTab === 'friends' ? 'hidden' : ''}" id="lbk"><button data-k="live_blitz">Blits</button><button data-k="live_rapid">Rapid</button><button data-k="live_bullet">Bullet</button></div></div>
      <div class="card" id="lbb"><div class="loader"></div></div>`;
    $$('#lbt button').forEach((b) => { const on = b.dataset.t === lbTab; b.classList.toggle('on', on); b.classList.toggle('g', on); b.onclick = () => Views.leaderboard(b.dataset.t); });
    $$('#lbk button').forEach((b) => { const on = b.dataset.k === lbKind; b.classList.toggle('on', on); b.classList.toggle('g', on); b.onclick = () => { lbKind = b.dataset.k; Views.leaderboard(); }; });
    const box = $('#lbb');
    const medal = (i) => (i < 3 ? `<span class="medal m${i + 1}">${i + 1}</span>` : `<span class="rk">${i + 1}</span>`);
    if (lbTab === 'friends') {
      const list = [myProfile()].concat(Object.values(Store.d.friends)).sort((a, b) => (b.points || 0) - (a.points || 0));
      box.innerHTML = `<table class="t lb"><tr><th>#</th><th>O'yinchi</th><th>Ball</th><th class="hide-m">Masala</th><th class="hide-m">Partiya</th></tr>${list.map((p, i) => `<tr class="${p.uid === Store.d.uid ? 'me-row' : 'click'}" data-u="${p.uid}"><td>${medal(i)}</td><td><div class="row" style="flex-wrap:nowrap">${avOf(p, '', 'width:34px;height:34px;font-size:17px')}<b>${esc(p.name)}${p.uid === Store.d.uid ? ' (siz)' : ''}</b></div></td><td><b>${p.points || 0}</b></td><td class="hide-m">${p.prating || '—'}</td><td class="hide-m">${p.games || 0}</td></tr>`).join('')}</table>
        ${list.length < 2 ? `<div class="empty small">Do'stlaringizni qo'shing — bu yerda ular bilan bellashasiz. <br><br><button class="btn sm pri" onclick="go('friends')">Do'st qo'shish</button></div>` : ''}`;
      $$('tr.click[data-u]', box).forEach((r) => r.onclick = () => go('friend', r.dataset.u));
      return;
    }
    if (!navigator.onLine) { box.innerHTML = `<div class="empty">${ic('wifi_off', 40)}<h3 style="justify-content:center">Uzr, afsuski internet bilan aloqa yo'q</h3></div>`; return; }
    const kindName = { live_blitz: 'chess_blitz', live_rapid: 'chess_rapid', live_bullet: 'chess_bullet' }[lbKind];
    const render = (rows, note) => {
      box.innerHTML = `<table class="t lb"><tr><th>#</th><th>O'yinchi</th><th>Reyting</th><th class="hide-m">G / D / M</th></tr>${rows.map((p, i) => `<tr class="click" data-cc="${esc(p.username)}"><td>${medal(i)}</td><td><div class="row" style="flex-wrap:nowrap">${p.avatar ? `<img class="lb-av" src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="lb-av">${ic('user', 16)}</span>`}<div>${p.title ? `<span class="tag sm">${esc(p.title)}</span> ` : ''}<b>${esc(p.name || p.username)}</b><div class="small muted">${esc(p.username)}</div></div></div></td><td><b>${p.score || '—'}</b></td><td class="hide-m small">${p.win_count != null ? `${p.win_count} / ${p.draw_count} / ${p.loss_count}` : '—'}</td></tr>`).join('')}</table>${note ? `<p class="small muted" style="margin:12px 0 0">${note}</p>` : ''}`;
      $$('[data-cc]', box).forEach((r) => r.onclick = () => { Store.d.chesscomUser = r.dataset.cc; Store.save(); go('chesscom'); });
    };
    if (lbTab === 'world') {
      const key = 'w';
      const get = lbCache[key] && Date.now() - lbCache[key].t < 600000 ? Promise.resolve(lbCache[key].j) : fetch('https://api.chess.com/pub/leaderboards').then((r) => r.json()).then((j) => { lbCache[key] = { t: Date.now(), j }; return j; });
      get.then((j) => render((j[lbKind] || []).slice(0, 25), "Ma'lumot: chess.com (har kuni yangilanadi). O'yinchini bosing — uning profilini ko'rasiz.")).catch(() => { box.innerHTML = `<div class="empty">${ic('x', 34)}Chess.com javob bermadi. Keyinroq urinib ko'ring.</div>`; });
      return;
    }
    // O'zbekiston: titulli o'zbek o'yinchilarning jonli reytingi
    const players = (window.UZ_PLAYERS || []).slice(0, 60);
    if (!players.length) { box.innerHTML = `<div class="empty small">Ro'yxat mavjud emas.</div>`; return; }
    const key = 'uz-' + lbKind;
    const load = async () => {
      if (lbCache[key] && Date.now() - lbCache[key].t < 600000) return lbCache[key].rows;
      const rows = [];
      let i = 0;
      const worker = async () => {
        while (i < players.length) {
          const p = players[i++];
          try {
            const [st, pr] = await Promise.all([fetch(`https://api.chess.com/pub/player/${p.u}/stats`).then((r) => r.json()), fetch(`https://api.chess.com/pub/player/${p.u}`).then((r) => r.json())]);
            const s = st[kindName];
            if (s && s.last) rows.push({ username: pr.username || p.u, name: pr.name, title: pr.title || p.t, avatar: pr.avatar, score: s.last.rating, win_count: s.record && s.record.win, draw_count: s.record && s.record.draw, loss_count: s.record && s.record.loss });
          } catch (e) { /* o'tkazib yuboramiz */ }
          const el = $('#lbprog'); if (el) el.textContent = `${Math.min(i, players.length)}/${players.length}`;
        }
      };
      box.innerHTML = `<div class="empty small"><div class="loader"></div>O'zbek shaxmatchilarning reytinglari yuklanmoqda... <b id="lbprog">0/${players.length}</b></div>`;
      await Promise.all([worker(), worker(), worker(), worker()]);
      rows.sort((a, b) => b.score - a.score);
      lbCache[key] = { t: Date.now(), rows };
      return rows;
    };
    load().then((rows) => { if (lbTab === 'uz' && $('#lbb') === box) render(rows.slice(0, 30), "Chess.com'dagi titulli o'zbek shaxmatchilar (GM, IM, WGM) — jonli reyting."); });
  };

  // ilova ochilganda: do'stlar uchun "onlayn" bo'lish
  const prevReady = window.onAppReady;
  window.onAppReady = function () {
    if (prevReady) prevReady();
    setTimeout(() => Net.start(), 1500);
    setTimeout(() => Mail.check(), 2500);
    avatarThumb();
    setTimeout(() => AvatarShare.upload(), 4000);
    setInterval(() => AvatarShare.upload(), 30 * 60000);
    setTimeout(() => Presence.beat(true), 3000);
    setInterval(() => Presence.beat(), 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) Presence.beat(true); });
    setInterval(() => Mail.check(), 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) Mail.check(); });
    window.addEventListener('online', () => { Net.start(); Mail.check(); });
  };
})();
