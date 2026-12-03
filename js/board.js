// Interaktiv shaxmat taxtasi (bosish, sudrash, strelkalar, o'zgartirish tanlovi).
(function () {
  'use strict';
  const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const VS = '︎';
  const { sq, fileOf, rankOf, colorOf, typeOf } = Chess;

  // Global taxta sozlamalari (Sozlamalar bo'limidan o'zgartiriladi)
  const P = window.BoardPrefs = Object.assign({ set: 'gm', anim: 170, last: true, dots: true, mode: 'both', coords: 'in' }, window.BoardPrefs || {});
  function pieceHtml(p, set) {
    const s = (set || P.set) === 'gm' && document.getElementById('g-K') ? 'g' : 'p';
    const id = s === 'g' ? `g-${colorOf(p)}-${typeOf(p)}` : `p-${typeOf(p)}`;
    return `<svg class="piece ${colorOf(p)} set-${s}" data-t="${typeOf(p)}" viewBox="0 0 100 100"><use href="#${id}"/></svg>`;
  }
  void GLYPH; void VS;

  class Board {
    constructor(el, opts) {
      opts = opts || {};
      this.el = el;
      this.orientation = opts.orientation || 'w';
      this.onMove = opts.onMove || (() => {});
      this.movable = opts.movable === undefined ? 'both' : opts.movable;
      this.chess = null;
      this.lastMove = null;
      this.selected = -1;
      this.arrows = [];
      this.userArrows = [];
      this.circles = [];
      this.marks = {}; // sq -> css class (masalan 'good','bad')
      this.coords = opts.coords !== false;
      this.mini = opts.coords === false;
      this._build();
    }

    _build() {
      this.el.classList.add('cb');
      this.el.innerHTML = `
        <div class="cb-board">
          <div class="cb-squares"></div>
          <svg class="cb-svg" viewBox="0 0 8 8" preserveAspectRatio="none"></svg>
          <div class="cb-promo hidden"></div>
        </div><div class="cb-ranks"></div><div class="cb-files"></div>`;
      this.boardEl = this.el.querySelector('.cb-board');
      this.sqEl = this.el.querySelector('.cb-squares');
      this.svg = this.el.querySelector('.cb-svg');
      this.promoEl = this.el.querySelector('.cb-promo');
      this.cells = [];
      for (let i = 0; i < 64; i++) {
        const d = document.createElement('div');
        d.className = 'cb-sq';
        this.sqEl.appendChild(d);
        this.cells.push(d);
      }
      if (this.mini) return; // kichik (ko'rsatish uchun) taxtalar hodisalarni tinglamaydi
      this.sqEl.addEventListener('pointerdown', (e) => { Board.active = this; this._down(e); });
      this.sqEl.addEventListener('contextmenu', (e) => e.preventDefault());
      if (!Board._wired) {
        // butun ilova uchun bitta tinglovchi (har bir taxta uchun alohida emas — tezlik uchun)
        Board._wired = true;
        window.addEventListener('pointermove', (e) => { if (Board.active && Board.active.drag) Board.active._move(e); }, { passive: false });
        window.addEventListener('pointerup', (e) => { if (Board.active) Board.active._up(e); });
        // Alt+Tab, oyna yopilishi yoki sensor bekor qilinsa — sudrash to'xtatiladi (figura nusxasi qotib qolmaydi)
        const cancel = () => { if (Board.active) Board.active.cancelDrag(); Board.cleanGhosts(); };
        window.addEventListener('pointercancel', cancel);
        window.addEventListener('blur', cancel);
        document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
      }
    }

    cancelDrag() {
      const d = this.drag;
      this.drag = null;
      if (!d) return;
      if (d.ghost) d.ghost.remove();
      if (d.pc) d.pc.style.opacity = '';
    }

    static cleanGhosts() { document.querySelectorAll('.piece.ghost').forEach((g) => g.remove()); }

    // ekran katagi (0..63, chapdan-yuqoridan) -> taxta katagi
    _cellToSq(i) {
      const col = i % 8, row = Math.floor(i / 8);
      return this.orientation === 'w' ? sq(col, 7 - row) : sq(7 - col, row);
    }
    _sqToCell(s) {
      const f = fileOf(s), r = rankOf(s);
      return this.orientation === 'w' ? (7 - r) * 8 + f : r * 8 + (7 - f);
    }
    _xy(s) { const c = this._sqToCell(s); return [c % 8 + 0.5, Math.floor(c / 8) + 0.5]; }

    _sqAt(x, y) {
      const r = this.sqEl.getBoundingClientRect();
      const col = Math.floor((x - r.left) / (r.width / 8));
      const row = Math.floor((y - r.top) / (r.height / 8));
      if (col < 0 || col > 7 || row < 0 || row > 7) return -1;
      return this._cellToSq(row * 8 + col);
    }

    setChess(chess) { this.chess = chess; this.selected = -1; this.render(); }
    flip() { this.orientation = this.orientation === 'w' ? 'b' : 'w'; this.render(); }
    setOrientation(o) { this.orientation = o; this.render(); }

    _canMove(s) {
      if (!this.chess || !this.movable) return false;
      const p = this.chess.board[s];
      if (!p) return false;
      const c = colorOf(p);
      if (c !== this.chess.turn) return false;
      return this.movable === 'both' || this.movable === c;
    }

    _targets(s) {
      const t = new Set();
      for (const m of this.chess.moves({ square: s })) {
        t.add(m.to);
        if (m.rookFrom !== undefined) t.add(m.rookFrom);
      }
      return t;
    }

    render(animate) {
      if (!this.chess) return;
      const b = this.chess.board;
      const targets = this.selected >= 0 ? this._targets(this.selected) : new Set();
      const checkSq = this.chess.checkSquare();
      for (let i = 0; i < 64; i++) {
        const s = this._cellToSq(i);
        const cell = this.cells[i];
        const light = (fileOf(s) + rankOf(s)) % 2 === 1;
        let cls = 'cb-sq ' + (light ? 'l' : 'd');
        if (P.last && this.lastMove && (this.lastMove.from === s || this.lastMove.to === s)) cls += ' last';
        if (s === this.selected) cls += ' sel';
        if (P.dots && targets.has(s)) cls += b[s] && colorOf(b[s]) !== this.chess.turn ? ' cap' : ' tgt';
        if (s === checkSq) cls += ' check';
        if (this.marks[s]) cls += ' mark-' + this.marks[s];
        cell.className = cls;
        let html = b[s] ? pieceHtml(b[s]) : '';
        if (this.coords && P.coords === 'in') {
          const col = i % 8, row = Math.floor(i / 8);
          if (col === 0) html += `<span class="co rk">${rankOf(s) + 1}</span>`;
          if (row === 7) html += `<span class="co fl">${'abcdefgh'[fileOf(s)]}</span>`;
        }
        if (this.marks[s]) html += `<span class="badge b-${this.marks[s]}">${window.badgeSvg ? window.badgeSvg(this.marks[s]) : ''}</span>`;
        cell.innerHTML = html;
      }
      const out = this.coords && P.coords === 'out';
      this.el.classList.toggle('coords-out', out);
      if (out) {
        const files = 'abcdefgh'.split(''), ranks = '87654321'.split('');
        if (this.orientation === 'b') { files.reverse(); ranks.reverse(); }
        this.el.querySelector('.cb-files').innerHTML = files.map((f) => `<span>${f}</span>`).join('');
        this.el.querySelector('.cb-ranks').innerHTML = ranks.map((r) => `<span>${r}</span>`).join('');
      }
      if (animate && this.lastMove && P.anim > 0) {
        const [x1, y1] = this._xy(this.lastMove.from), [x2, y2] = this._xy(this.lastMove.to);
        const pc = this.cells[this._sqToCell(this.lastMove.to)].querySelector('.piece');
        if (pc) {
          pc.style.transition = 'none';
          pc.style.transform = `translate(${(x1 - x2) * 100}%, ${(y1 - y2) * 100}%)`;
          pc.getBoundingClientRect();
          pc.style.transition = `transform ${P.anim}ms cubic-bezier(.2,.8,.2,1)`;
          pc.style.transform = '';
        }
      }
      this._drawSvg();
    }

    _drawSvg() {
      let out = `<defs>
        <marker id="ah-g" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="#4ade80"/></marker>
        <marker id="ah-b" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="#60a5fa"/></marker>
        <marker id="ah-r" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="#f87171"/></marker>
        <marker id="ah-y" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="#fbbf24"/></marker>
      </defs>`;
      const col = { g: '#4ade80', b: '#60a5fa', r: '#f87171', y: '#fbbf24' };
      for (const a of this.arrows.concat(this.userArrows)) {
        const [x1, y1] = this._xy(a.from), [x2, y2] = this._xy(a.to);
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
        const ex = x2 - (dx / len) * 0.38, ey = y2 - (dy / len) * 0.38;
        const c = a.color || 'g';
        out += `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col[c]}" stroke-width="0.17" stroke-linecap="round" opacity="0.85" marker-end="url(#ah-${c})"/>`;
      }
      for (const c of this.circles) {
        const [x, y] = this._xy(c.sq);
        out += `<circle cx="${x}" cy="${y}" r="0.44" fill="none" stroke="${col[c.color || 'g']}" stroke-width="0.07" opacity="0.85"/>`;
      }
      this.svg.innerHTML = out;
    }

    setArrows(list) { this.arrows = list || []; this._drawSvg(); }
    clearUser() { this.userArrows = []; this.circles = []; this._drawSvg(); }

    _down(e) {
      if (!this.chess) return;
      if (this.drag) this.cancelDrag();
      Board.cleanGhosts();
      const s = this._sqAt(e.clientX, e.clientY);
      if (s < 0) return;
      if (e.button === 2) { this._rdown = s; return; }
      if (e.button !== 0) return;
      if (this.userArrows.length || this.circles.length) this.clearUser();
      if (P.mode !== 'drag' && this.selected >= 0 && this.selected !== s && this._targets(this.selected).has(s)) {
        this._tryMove(this.selected, s);
        return;
      }
      if (this._canMove(s)) {
        this.selected = s;
        this.render();
        const cell = this.cells[this._sqToCell(s)];
        const pc = cell.querySelector('.piece');
        if (pc && P.mode !== 'click') {
          const r = cell.getBoundingClientRect();
          this.drag = { from: s, ghost: null, pc, w: r.width, moved: false, x0: e.clientX, y0: e.clientY };
        }
        e.preventDefault();
      } else {
        this.selected = -1;
        this.render();
      }
    }

    _place(e) {
      const d = this.drag;
      if (!d.ghost) return;
      d.ghost.style.left = e.clientX - d.w / 2 + 'px';
      d.ghost.style.top = e.clientY - d.w / 2 + 'px';
    }

    _move(e) {
      if (!this.drag) return;
      const d = this.drag;
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 5) {
        d.moved = true;
        const ghost = d.pc.cloneNode(true);
        ghost.classList.add('ghost');
        ghost.style.width = d.w + 'px';
        ghost.style.height = d.w + 'px';
        document.body.appendChild(ghost);
        d.ghost = ghost;
        d.pc.style.opacity = '0.25';
      }
      if (d.moved) { e.preventDefault(); this._place(e); }
    }

    _up(e) {
      if (this._rdown !== undefined && e.button === 2) {
        const s = this._sqAt(e.clientX, e.clientY);
        const from = this._rdown;
        this._rdown = undefined;
        if (s < 0) return;
        const color = e.shiftKey ? 'r' : e.altKey ? 'b' : 'g';
        if (s === from) {
          const i = this.circles.findIndex((c) => c.sq === s);
          if (i >= 0) this.circles.splice(i, 1); else this.circles.push({ sq: s, color });
        } else {
          const i = this.userArrows.findIndex((a) => a.from === from && a.to === s);
          if (i >= 0) this.userArrows.splice(i, 1); else this.userArrows.push({ from, to: s, color });
        }
        this._drawSvg();
        return;
      }
      if (!this.drag) return;
      const d = this.drag;
      this.drag = null;
      if (d.ghost) d.ghost.remove();
      d.pc.style.opacity = '';
      const s = this._sqAt(e.clientX, e.clientY);
      if (s >= 0 && s !== d.from && this._targets(d.from).has(s)) this._tryMove(d.from, s);
      else if (d.moved && s !== d.from) { this.selected = -1; this.render(); }
    }

    async _tryMove(from, to) {
      const cands = this.chess.moves({ square: from }).filter((m) => m.to === to || m.rookFrom === to);
      this.selected = -1;
      if (!cands.length) { this.render(); return; }
      let promo;
      if (cands.some((m) => m.promo)) {
        promo = await this._askPromo(cands[0].color, to);
        if (!promo) { this.render(); return; }
      }
      this.onMove({ from, to, promo });
    }

    _askPromo(color, to) {
      return new Promise((resolve) => {
        const el = this.promoEl;
        el.innerHTML = ['Q', 'R', 'B', 'N'].map((t) => `<button data-t="${t}">${pieceHtml(color === 'w' ? t : t.toLowerCase())}</button>`).join('')
          + '<button class="x" data-t="">✕</button>';
        el.classList.remove('hidden');
        const h = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          el.classList.add('hidden');
          el.removeEventListener('click', h);
          resolve(b.dataset.t || null);
        };
        el.addEventListener('click', h);
      });
    }
  }

  Board.GLYPH = GLYPH;
  Board.pieceHtml = pieceHtml;
  window.Board = Board;
})();
