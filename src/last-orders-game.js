// <last-orders-game>: the whole game as one custom element, no dependencies. The rules are in game-core.js.
// Attributes: seed (integer, default 1630), difficulty (easy | normal | hard: the title screen's starting choice),
// speed (a multiplier on top of difficulty, default 1), pub (miners | veecee: offer only that pub, e.g. for a page of its own),
// max (boolean: fill the viewport, turned sideways on a portrait screen; the game's own toggle button sets it too).
// It scales to fit its width (max 1120px, 14:9) and the viewport height. On touch screens, swipe up or down to move
// the landlord one bar and tap to pour. A night is the pub's rounds (5): clear the last to win.
// Events (bubbling, composed): `score` each time the score changes and `gameover` when the night ends (won or out of
// lives), both with detail { pub, difficulty, score, round }; `gameover` adds `best` (for that pub and difficulty),
// `won` and `seconds`. The end card has a `leaderboard` slot: put an element there (slot="leaderboard") to show one.
import { createGame, step, gameView, cardView, KEYMAP } from './game-core.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap';
// Difficulty scales the game's speed: how fast patrons walk and arrive, and how fast empties slide back.
const DIFFICULTY = { easy: { label: 'EASY', speed: 0.75 }, normal: { label: 'NORMAL', speed: 1 }, hard: { label: 'HARD', speed: 1.35 } };

const CSS = `:host{display:block;width:min(1120px,100%,calc(100dvh * 14 / 9));aspect-ratio:14/9;overflow:hidden;touch-action:manipulation}
:host([max]){position:fixed;inset:0;z-index:1000;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;aspect-ratio:auto;background:#140e0a}
.maxbtn{width:48px;height:48px;padding:0;background:transparent;display:flex;align-items:center;justify-content:center}
.px{font-family:'Press Start 2P',monospace}
.vt{font-family:'VT323',monospace}
.abs{position:absolute}
.root{width:1120px;height:720px;position:relative;overflow:hidden;transform-origin:0 0;background:#140e0a;color:#f6ecd5}
button{font-family:inherit;cursor:pointer}
button:focus-visible{outline:3px solid #ffd08a;outline-offset:3px}
.spr{position:absolute;width:48px;height:64px;filter:drop-shadow(2px 0 0 #140e0a) drop-shadow(-2px 0 0 #140e0a) drop-shadow(0 2px 0 #140e0a) drop-shadow(0 -2px 0 #140e0a)}
.spr svg{position:absolute;left:0;top:0;width:48px;height:64px}
.mug{position:absolute;width:18px;height:24px;z-index:4;filter:drop-shadow(1px 0 0 #140e0a) drop-shadow(-1px 0 0 #140e0a) drop-shadow(0 1px 0 #140e0a)}
.wall-miners{background-color:#3d3128;background-image:linear-gradient(rgba(0,0,0,0) 29px,rgba(0,0,0,.3) 29px),linear-gradient(90deg,rgba(0,0,0,0) 61px,rgba(0,0,0,.3) 61px);background-size:64px 32px}
.wall-veecee{background-color:#5b2f2a;background-image:linear-gradient(90deg,rgba(0,0,0,0) 36px,rgba(0,0,0,.22) 36px);background-size:40px 100%}
.card{width:488px;height:460px;padding:0;color:#f6ecd5;text-align:left;display:flex;flex-direction:column;transition:transform .12s}
.card:hover{transform:translateY(-4px)}
.title{position:absolute;inset:0;box-sizing:border-box;padding:40px 48px;display:flex;flex-direction:column;gap:20px}
.hud{position:absolute;left:0;top:0;width:1120px;height:64px;box-sizing:border-box;padding:0 24px;display:flex;align-items:center;justify-content:space-between}
.stat{display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.stat .k{font-size:10px;line-height:10px;color:#d8cbb0}
.stat .v{font-size:18px;line-height:18px}
.side{position:absolute;left:1000px;top:0;width:120px;height:576px;box-sizing:border-box;padding:20px 8px;display:flex;flex-direction:column;align-items:center}
.side span{display:block;font-size:20px;line-height:20px}
.foot{position:absolute;left:0;top:640px;width:1120px;height:80px;box-sizing:border-box;padding:0 24px;display:flex;align-items:center;gap:12px}
.arrow{width:64px;height:48px;background:#2b2420;display:flex;align-items:center;justify-content:center}
.overlay{position:absolute;left:230px;top:168px;width:560px;box-sizing:border-box;padding:28px 32px;display:flex;flex-direction:column;gap:16px;align-items:center;text-align:center;z-index:10}
.board:focus{outline:none}
.steps{display:flex;gap:6px;align-items:center}
.steps i{width:14px;height:14px;box-sizing:border-box;border:3px solid currentColor}
.steps .done{background:currentColor}
.steps .now{background:currentColor;opacity:.5}
.end{display:grid;grid-template-columns:auto auto;gap:6px 32px;font-size:28px;line-height:28px;text-align:left}
.end b{font-weight:400;text-align:right}
.board{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.touch{display:none}
@media (pointer:coarse){.keys{display:none}.touch{display:inline}}
`;

const sprite = (paths) => paths.map((p) => `<svg viewBox="0 0 12 16" shape-rendering="crispEdges" aria-hidden="true"><path d="${p.d}" fill="${p.fill}"/></svg>`).join('');
const pint = (beer, head, shine, style = '') => `<svg ${style} width="18" height="24" viewBox="0 0 9 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="0" width="7" height="3" fill="${head}"/><rect x="1" y="3" width="7" height="8" fill="${beer}"/><rect x="2" y="11" width="5" height="1" fill="${beer}"/>${shine ? '<rect x="2" y="4" width="1" height="5" fill="#fff" opacity=".45"/>' : ''}</svg>`;
const EMPTY = '<svg width="18" height="24" viewBox="0 0 9 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="0" width="7" height="11" fill="#cfe3ea" opacity=".55"/><rect x="2" y="11" width="5" height="1" fill="#cfe3ea" opacity=".55"/><rect x="1" y="0" width="7" height="1" fill="#fff" opacity=".8"/><rect x="2" y="2" width="1" height="6" fill="#fff" opacity=".7"/></svg>';
const LAMP = (left) => `<svg class="abs" style="left:${left}px;top:10px;z-index:1" width="16" height="28" viewBox="0 0 4 7" shape-rendering="crispEdges" aria-hidden="true"><rect x="1.5" y="0" width="1" height="2" fill="#1b1410"/><rect x="0" y="2" width="4" height="1" fill="#1b1410"/><rect x="0" y="3" width="4" height="3" fill="#f2a93b"/><rect x="1" y="3" width="2" height="2" fill="#ffe08a"/><rect x="0" y="6" width="4" height="1" fill="#1b1410"/></svg>`;

const DECOR = {
  miners: (r) => `<div class="abs" style="left:14px;top:30px;width:64px;height:106px;box-sizing:border-box;background:${r.door};border:6px solid ${r.doorFrame};border-bottom:0;border-radius:34px 34px 0 0;z-index:1"></div>${LAMP(300)}${LAMP(640)}
<svg class="abs" style="left:870px;top:52px;z-index:3" width="24" height="48" viewBox="0 0 8 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="3" y="0" width="2" height="9" fill="#7a4a24"/><rect x="3" y="0" width="2" height="1" fill="#2a1a10"/><rect x="2" y="4" width="4" height="3" fill="#f3e6c4"/><rect x="2" y="9" width="4" height="3" fill="#c9a046"/><rect x="1" y="12" width="6" height="4" fill="#1b1410"/></svg>`,
  veecee: (r) => `<div class="abs" style="left:14px;top:30px;width:64px;height:106px;box-sizing:border-box;background:${r.door};border:4px solid ${r.doorFrame};border-bottom:0;z-index:1;display:flex;justify-content:center;padding-top:14px"><div style="width:22px;height:22px;border-radius:50%;background:#9fc4d6;border:3px solid ${r.doorFrame}"></div></div>
<div class="abs" style="left:440px;top:20px;width:44px;height:30px;box-sizing:border-box;background:#f2e6c8;border:3px solid #2a1712;z-index:1"></div>
<svg class="abs" style="left:870px;top:52px;z-index:3" width="24" height="48" viewBox="0 0 8 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="1" width="6" height="4" fill="#d9dee2"/><rect x="2" y="2" width="4" height="2" fill="#e8b93c"/><rect x="3" y="5" width="2" height="7" fill="#aab2b8"/><rect x="5" y="6" width="1" height="2" fill="#aab2b8"/><rect x="1" y="12" width="6" height="4" fill="#5d6a72"/></svg>`
};

const SIDE = {
  miners: `<div class="side" style="background:#2b221b;border-left:6px solid #22180f;gap:20px">
<div style="width:96px;height:104px;box-sizing:border-box;background:#8c8174;border:4px solid #6e655a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px"><svg width="48" height="32" viewBox="0 0 24 16" fill="none" stroke="#2a2018" stroke-width="1.5" aria-hidden="true"><path d="M12 2v12M5 14h14M4 4h16M4 4l-3 6h6zM20 4l-3 6h6z"/></svg><span class="px" style="font-size:14px;line-height:14px;color:#2a2018">1630</span></div>
<div style="width:96px;box-sizing:border-box;background:#22302a;border:5px solid #7a4a24;padding:8px 6px;display:flex;flex-direction:column;gap:2px"><span>ON THE PUMPS</span><span style="color:#f2c97a">Bitter</span><span style="color:#f2c97a">Blond</span><span style="color:#f2c97a">Stout</span></div>
<div style="width:96px;box-sizing:border-box;background:#c9a046;border:3px solid #7a5a1e;padding:8px 6px"><span style="font-size:18px;line-height:18px;color:#2a1a10;text-align:center">Barmote Court met here</span></div></div>`,
  veecee: `<div class="side" style="background:#2a1712;border-left:6px solid #1b3c50;gap:18px">
<div class="px" style="width:100px;box-sizing:border-box;padding:8px 4px;background:#1b1830;border:3px solid #e8b93c;color:#e8b93c;font-size:11px;line-height:16px;text-align:center">VEECEE BAR</div>
<svg width="92" height="92" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="22" fill="#1b1410"/><circle cx="23" cy="23" r="18" fill="#c8362f"/><circle cx="23" cy="23" r="16" fill="#f2e6c8"/><circle cx="23" cy="23" r="11" fill="#2f8a3e"/><circle cx="23" cy="23" r="9" fill="#1b1410"/><circle cx="23" cy="23" r="3" fill="#2f8a3e"/><circle cx="23" cy="23" r="1.5" fill="#c8362f"/></svg>
<div style="width:104px;height:70px;box-sizing:border-box;background:#2f8a3e;border:6px solid #2a2a2a;position:relative"><div class="abs" style="left:44px;top:0;width:3px;height:58px;background:#e8f0e8"></div><div class="abs" style="left:33px;top:16px;width:18px;height:18px;border:3px solid #e8f0e8;border-radius:50%"></div></div>
<div style="width:100px;box-sizing:border-box;background:#f2e6c8;border:3px solid #1b1410;padding:8px 6px;display:flex;flex-direction:column;gap:2px"><span style="color:#7d1f2e">TONIGHT</span><span style="color:#1b1410">Darts</span><span style="color:#1b1410">Snooker</span><span style="color:#1b1410">Match on</span></div></div>`
};


export class LastOrdersGame extends HTMLElement {
  st = { screen: 'title', game: null, lastTheme: null, difficulty: null, hi: {}, played: 0 };
  pending = [];
  raf = 0;
  last = 0;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${CSS}</style><main class="root vt"></main>`;
    this.root = shadow.querySelector('.root');
    this.root.addEventListener('click', (e) => this.onClick(e));
    this.root.addEventListener('keydown', (e) => this.onKey(e));
    this.root.addEventListener('pointerdown', (e) => { this.touch = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }; });
    this.root.addEventListener('pointerup', (e) => this.onSwipe(e));
    this.resize = new ResizeObserver(() => this.fit());
  }

  connectedCallback() {
    // @font-face in a shadow root is ignored, so the fonts go in the document, once.
    if (!document.querySelector(`link[href="${FONTS}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: FONTS }));
    this.resize.observe(this);
    this.topLayer();
    this.renderTitle();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }
  static observedAttributes = ['max'];
  attributeChangedCallback() {
    this.root.querySelectorAll('[data-act="max"]').forEach((b) => b.setAttribute('aria-pressed', this.hasAttribute('max')));
    this.topLayer();
    this.fit();
  }
  // Max view goes in the top layer (a manual popover): position:fixed alone is clipped by a host page's
  // overflow:hidden ancestors on iOS, and can sit under its stacking contexts.
  topLayer() {
    if (!this.showPopover) return;
    const on = this.hasAttribute('max') && this.isConnected;
    if (on && !this.hasAttribute('popover')) { this.popover = 'manual'; this.showPopover(); }
    else if (!on && this.hasAttribute('popover')) this.removeAttribute('popover'); // removing it hides it
  }

  // The layout is drawn at 1120x720 and scaled to the host's width. In max view it's scaled to fit the viewport and
  // centred, and on a portrait screen turned a quarter clockwise (lie the phone on its side to play).
  fit() {
    const W = this.clientWidth, H = this.clientHeight;
    this.rotated = this.hasAttribute('max') && H > W;
    if (!this.hasAttribute('max')) { this.root.style.transform = `scale(${W / 1120})`; return; }
    const s = this.rotated ? Math.min(W / 720, H / 1120) : Math.min(W / 1120, H / 720);
    this.root.style.transform = this.rotated
      ? `translate(${(W - 720 * s) / 2 + 720 * s}px,${(H - 1120 * s) / 2}px) rotate(90deg) scale(${s})`
      : `translate(${(W - 1120 * s) / 2}px,${(H - 720 * s) / 2}px) scale(${s})`;
  }
  maxButton(accent) {
    const on = this.hasAttribute('max');
    return `<button class="maxbtn" data-act="max" aria-label="Full view" aria-pressed="${on}" style="border:3px solid ${accent}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f6ecd5" stroke-width="3" aria-hidden="true"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/></svg></button>`;
  }

  disconnectedCallback() { cancelAnimationFrame(this.raf); this.resize.disconnect(); this.removeAttribute('popover'); }

  $(id) { return this.root.querySelector('#' + id); }
  level() { const a = this.getAttribute('difficulty'); return this.st.difficulty ?? (DIFFICULTY[a] ? a : 'normal'); }
  pubs() { const p = this.getAttribute('pub'); return p === 'miners' || p === 'veecee' ? [p] : ['miners', 'veecee']; }
  best(themeId) { return this.st.hi[themeId + ':' + this.level()] ?? 0; }
  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true })); }

  start(themeId) {
    const seed = parseInt(this.getAttribute('seed') ?? '1630', 10);
    const speed = parseFloat(this.getAttribute('speed') ?? '1') * DIFFICULTY[this.level()].speed;
    const game = createGame({ themeId, seed: seed + this.st.played * 7919, speed });
    this.pending = [];
    this.st = { ...this.st, screen: 'game', game, lastTheme: themeId, played: this.st.played + 1 };
    this.renderShell();
    this.focusBoard();
  }
  toTitle() { this.st = { ...this.st, screen: 'title', game: null }; this.renderTitle(); }
  focusBoard() { this.root.querySelector('.board')?.focus(); }

  onClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'pick') this.start(b.dataset.theme);
    else if (act === 'again') this.start(this.st.lastTheme);
    else if (act === 'title') this.toTitle();
    else if (act === 'max') { this.toggleAttribute('max'); this.focusBoard(); }
    else if (act === 'difficulty') { this.st = { ...this.st, difficulty: b.dataset.level }; this.renderTitle(); this.root.querySelector(`[data-level="${b.dataset.level}"]`).focus(); }
    else { this.pending.push(act); this.focusBoard(); }
  }

  // Touch and pen: a vertical swipe moves the landlord one bar; anything else (a tap) pours.
  onSwipe(e) {
    const t = this.touch;
    if (!t || this.st.screen !== 'game' || !e.target.closest('.board') || e.target.closest('[data-act]')) return;
    // Turned sideways, the game's up is the screen's right.
    const sx = e.clientX - t.x, sy = e.clientY - t.y;
    const dx = this.rotated ? sy : sx, dy = this.rotated ? -sx : sy;
    if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) {
      this.pending.push(dy < 0 ? 'up' : 'down');
    } else this.pending.push('pour');
    this.focusBoard();
  }

  onKey(e) {
    if (this.st.screen !== 'game') return;
    if (e.code === 'Escape') { e.preventDefault(); this.toTitle(); return; }
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    if (!e.repeat) this.pending.push(a);
  }

  tick = (now) => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (this.st.screen !== 'game') { this.pending = []; return; }
    const g = this.st.game, actions = this.pending;
    this.pending = [];
    const next = step(g, { dt, actions });
    if (next === g) return;
    const best = this.best(next.themeId), key = next.themeId + ':' + this.level();
    const ended = (x) => x.phase === 'over' || x.phase === 'won';
    const over = ended(next) && !ended(g);
    const hi = over && next.score > best ? { ...this.st.hi, [key]: next.score } : this.st.hi;
    this.st = { ...this.st, game: next, hi };
    this.drawGame();
    const detail = { pub: next.themeId, difficulty: this.level(), score: next.score, round: next.level };
    if (next.score !== g.score) this.emit('score', detail);
    if (over) this.emit('gameover', { ...detail, best: hi[key] ?? 0, won: next.phase === 'won', seconds: Math.round(next.time) });
  };

  renderTitle() {
    const cards = this.pubs().map((id) => {
      const c = cardView(id, this.best(id), null);
      return `<button class="card vt" data-act="pick" data-theme="${id}" style="border:4px solid ${c.accent};background:${c.hudBg}">
  <div class="${c.wallClass}" style="position:relative;width:480px;height:150px;overflow:hidden;flex-shrink:0">
  <div class="abs" style="left:0;top:0;width:480px;height:10px;background:${c.beam}"></div>
  ${c.sprites.map((sp) => `<div class="spr" style="left:${sp.left}px;top:${sp.top}px;opacity:${sp.opacity}">${sprite(sp.paths)}</div>`).join('')}
  <div class="abs" style="left:0;top:100px;width:400px;height:14px;background:${c.barTop};border-top:3px solid ${c.barEdge};box-sizing:border-box"></div>
  <div class="abs" style="left:0;top:114px;width:400px;height:26px;background:${c.barFront}"></div>
  <div class="abs" style="left:0;top:140px;width:480px;height:10px;background:${c.floor}"></div></div>
  <div style="padding:20px 24px;display:flex;flex-direction:column;gap:10px">
  <span class="px" style="font-size:20px;line-height:28px;color:${c.accent}">${c.name}</span>
  <span style="font-size:26px;line-height:26px">${c.place}</span>
  <span style="font-size:24px;line-height:26px;color:#d8cbb0">${c.tagline}</span>
  <span style="font-size:24px;line-height:26px;color:#d8cbb0">Regulars: ${c.regulars}</span>
  <span class="px" style="margin-top:6px;font-size:12px;line-height:16px;color:${c.accent}">PLAY ›  BEST ${c.best}</span></div></button>`;
    }).join('');
    this.root.innerHTML = `<div class="title"><div style="display:flex;flex-direction:column;gap:12px">
  <h1 class="px" style="margin:0;font-size:40px;line-height:48px;color:#f2a93b;font-weight:400">LAST ORDERS IN EYAM</h1>
  <p style="margin:0;font-size:28px;line-height:28px;color:#e8dcc4">A tapper-style bar game. Pick your pub, then keep the village served.</p></div>
  <div style="display:flex;gap:48px;justify-content:center">${cards}</div>
  <div style="display:flex;align-items:center;gap:12px">
  <span id="difficulty-label" class="px" style="font-size:12px;line-height:16px;color:#f2a93b">DIFFICULTY</span>
  <div role="group" aria-labelledby="difficulty-label" style="display:flex;gap:8px">${Object.entries(DIFFICULTY).map(([id, d]) => {
    const on = id === this.level();
    return `<button class="px" data-act="difficulty" data-level="${id}" aria-pressed="${on}" style="height:44px;padding:0 14px;font-size:11px;border:3px solid #f2a93b;background:${on ? '#f2a93b' : 'transparent'};color:${on ? '#1b1410' : '#f6ecd5'}">${d.label}</button>`;
  }).join('')}</div>
  <span style="flex:1;text-align:right;font-size:26px;line-height:28px;color:#e8dcc4"><span class="keys">Up/Down or W/S · Space pours</span><span class="touch">Swipe to change bar · tap to pour</span> · catch every empty</span>${this.maxButton('#f2a93b')}</div></div>`;
  }

  renderShell() {
    const g = gameView(this.st.game, this.best(this.st.game.themeId));
    const id = g.isMiners ? 'miners' : 'veecee';
    this.root.innerHTML = `<div class="board" tabindex="0" aria-label="Bar game. Up and down change bar, space pours." style="position:absolute;inset:0">
  <div class="hud" style="background:${g.hudBg};border-bottom:4px solid ${g.accent}">
  <div style="display:flex;flex-direction:column;gap:4px"><span class="px" style="font-size:14px;line-height:16px;color:${g.accent}">${g.name}</span><span id="round" style="font-size:22px;line-height:20px;color:#e8dcc4"></span></div>
  <div class="steps" id="steps" style="color:${g.accent}"></div>
  <div style="display:flex;gap:40px;align-items:center">
  <div class="stat"><span class="px k">SCORE</span><span id="score" class="px v"></span></div>
  <div class="stat"><span class="px k">BEST</span><span id="best" class="px v"></span></div>
  <div id="lives" style="display:flex;gap:8px;align-items:center" aria-label="Lives"></div></div></div>
  <div class="${g.wallClass}" style="position:absolute;left:0;top:64px;width:1120px;height:576px;overflow:hidden"><div id="field"></div>${SIDE[id]}</div>
  <div class="foot" style="background:${g.hudBg};border-top:4px solid ${g.accent}">
  <button class="arrow" data-act="up" aria-label="Up a bar" style="border:3px solid ${g.accent}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f6ecd5" stroke-width="3" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>
  <button class="arrow" data-act="down" aria-label="Down a bar" style="border:3px solid ${g.accent}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f6ecd5" stroke-width="3" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>
  <button class="px" data-act="pour" style="width:140px;height:48px;background:${g.accent};color:#1b1410;border:0;font-size:14px">POUR</button>
  <span style="flex:1;font-size:24px;line-height:24px;color:#e8dcc4"><span class="keys">Keys: Up / Down or W / S · Space pours · Esc leaves</span><span class="touch">Swipe up / down to change bar · tap to pour</span></span>
  ${this.maxButton(g.accent)}
  <button class="px" data-act="title" style="height:48px;padding:0 16px;background:transparent;color:#f6ecd5;border:3px solid ${g.accent};font-size:11px">${this.pubs().length > 1 ? 'CHANGE PUB' : 'MENU'}</button></div></div>`;
    this.drawGame();
  }

  drawGame() {
    const g = gameView(this.st.game, this.best(this.st.game.themeId));
    const decor = DECOR[g.isMiners ? 'miners' : 'veecee'];
    this.$('round').textContent = g.roundLabel + ' · ' + DIFFICULTY[this.level()].label.toLowerCase();
    this.$('score').textContent = g.score;
    this.$('best').textContent = g.best;
    this.$('steps').innerHTML = g.steps.map((st) => `<i class="${st.state}" title="${st.name}"></i>`).join('');
    this.$('steps').setAttribute('aria-label', g.roundLabel);
    this.$('lives').innerHTML = g.lives.map((l) => pint(l.beer, l.head, true)).join('');
    this.$('field').innerHTML =
      g.rows.map((r) => `<div class="abs" style="left:0;top:${r.top}px;width:1120px;height:144px">
  <div class="abs" style="left:0;top:0;width:1000px;height:10px;background:${r.beam};z-index:1"></div>${decor(r)}
  <div class="abs" style="left:0;top:100px;width:904px;height:14px;box-sizing:border-box;background:${r.barTop};border-top:3px solid ${r.barEdge};z-index:3"></div>
  <div class="abs" style="left:0;top:114px;width:904px;height:22px;background:${r.barFront};z-index:3"></div>
  <div class="abs" style="left:0;top:136px;width:1000px;height:8px;background:${r.floor};z-index:3"></div>
  <div class="abs" style="left:0;top:0;width:1000px;height:144px;background:${r.tint};z-index:6;pointer-events:none"></div></div>`).join('') +
      g.patrons.map((p) => `<div class="spr" style="left:${p.left}px;top:${p.top}px;opacity:${p.opacity};transform:rotate(${p.rot}deg);z-index:2">${sprite(p.paths)}${p.drinking ? pint(p.beer, p.head, false, 'style="position:absolute;left:34px;top:22px"') : ''}</div>`).join('') +
      g.mugs.map((m) => `<div class="mug" style="left:${m.left}px;top:${m.top}px">${m.full ? pint(m.beer, m.head, true) : EMPTY}</div>`).join('') +
      `<div class="spr" style="left:920px;top:${g.landlordTop}px;z-index:5" aria-label="Landlord">${sprite(g.landlord)}</div>` +
      (g.showOverlay ? `<div class="overlay" style="background:${g.hudBg};border:4px solid ${g.accent}${g.isOver ? ';top:40px' : ''}" role="status">
  <span class="px" style="font-size:22px;line-height:30px;color:${g.accent}">${g.overlayTitle}</span>
  <span style="font-size:28px;line-height:28px">${g.overlaySub}</span>
  ${g.isOver ? `<div class="end"><span>Total score</span><b>${g.score}${g.newBest ? ' · new best!' : ''}</b><span>Rounds cleared</span><b>${g.cleared} / ${g.rounds}</b><span>Time</span><b>${g.time}</b><span>Best</span><b>${g.best}</b></div>
  <slot name="leaderboard"></slot>
  <div style="display:flex;gap:16px;margin-top:8px"><button class="px" data-act="again" style="height:48px;padding:0 20px;background:${g.accent};color:#1b1410;border:0;font-size:12px">PLAY AGAIN</button><button class="px" data-act="title" style="height:48px;padding:0 20px;background:transparent;color:#f6ecd5;border:3px solid ${g.accent};font-size:12px">${this.pubs().length > 1 ? 'CHANGE PUB' : 'MENU'}</button></div>` : ''}</div>` : '');
  }
}

if (!customElements.get('last-orders-game')) customElements.define('last-orders-game', LastOrdersGame);
