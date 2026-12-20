// ---------- Pure game core: no IO, no clock, no Math.random. ----------
var ROWS = 4;
var L = { ROW_H: 144, BAR_X0: 100, BAR_X1: 900, SPR_W: 48, MUG_W: 18 };
var SKIN = { s: '#f2b68a', n: '#d98b5f', k: '#1b1410' };
function pal(extra) { return Object.assign({}, SKIN, extra); }

var SPRITE_SRC = {
  landlordMiners: { palette: pal({ c: '#6b4a2b', h: '#3a2414', m: '#3a2414', W: '#efe6d2', v: '#2f5a3a', a: '#e9e2cc', p: '#2a2a33', b: '#2a1a10' }), rows: [
    '...cccccc...', '..cccccccc..', 'cccccccccc..', '..hskssksh..',
    '.nnssssssh..', '.mmmmmmms...', '..sssssss...', '.vvWWWWvv...',
    'WvvvWWvvvW..', 'WvvvvvvvvW..', 'saaaaaaaas..', '.aaaaaaaa...',
    '.aaaaaaaa...', '.ppp..ppp...', '.ppp..ppp...', 'bbbb..bbbb..'] },
  landlordVeecee: { palette: pal({ h: '#5a3b25', m: '#5a3b25', r: '#7d1f2e', w: '#f4f1ea', y: '#e8b93c', j: '#3b5b8c' }), rows: [
    '............', '...ssssss...', '..ssssssss..', '..hskssksh..',
    '.nnssssssh..', '.mmmmmmms...', '..sssssss...', '.rrrwwrrr...',
    'rrrrrrrrrr..', 'rrryrrrrrr..', 'srrrrrrrrs..', '.jjjjjjjj...',
    '.jjjjjjjj...', '.jjj..jjj...', '.jjj..jjj...', 'wwww..wwww..'] },
  miner: { palette: pal({ y: '#ffd24a', t: '#f4f1ea', H: '#4a3b2a', g: '#8d8a84', J: '#5b5e66', P: '#3b3328', b: '#2a1a10' }), rows: [
    '......y.....', '......t.....', '...HHHHHH...', '..HHHHHHHHHH',
    '...ssksskss.', '...sssssssnn', '...ggggggg..', '....ggggg...',
    '..JJJJJJJJ..', '.JJJJJJJJJJ.', '.JJJJJJJJJJ.', '.sJJJJJJJJs.',
    '..PPPPPPPP..', '..PPP..PPP..', '..PPP..PPP..', '.bbbb.bbbb..'] },
  hiker: { palette: pal({ o: '#f4f1ea', T: '#2d7f86', w: '#f4f1ea', R: '#c8362f', K: '#6e6a4a', b: '#2a1a10' }), rows: [
    '.....oo.....', '....TTTT....', '...TTTTTT...', '...wwwwww...',
    '...ssksskss.', '...sssssssnn', '....sssss...', '...RRRRRR...',
    '..RRRRRRRR..', '.RRRRwwRRRR.', '.RRRRRRRRRR.', '.sRRRRRRRRs.',
    '..KKKKKKKK..', '..KKK..KKK..', '..KKK..KKK..', '.bbbb.bbbb..'] },
  farmer: { palette: pal({ F: '#8a7550', R: '#b8322a', G: '#3e4a2e', C: '#6b4a2b', b: '#2a1a10' }), rows: [
    '............', '............', '...FFFFFF...', '..FFFFFFFFFF',
    '...ssksskss.', '...sssssssnn', '...sssssss..', '....RRRRR...',
    '..GGGGGGGG..', '.GGGGGGGGGG.', '.GGGGGGGGGG.', '.sGGGGGGGGs.',
    '..CCCCCCCC..', '..CCC..CCC..', '..CCC..CCC..', '.bbbb.bbbb..'] },
  ghost: { palette: { Q: '#dfe8ef', q: '#a9b9c6', k: '#2b3440' }, rows: [
    '............', '....QQQQ....', '...QQQQQQ...', '..QQQQQQQQ..',
    '..QQQkQQkQ..', '..QQQkQQkQ..', '..QQQQQQQQ..', '..QQQQkkQQ..',
    '.QQQQQQQQQQ.', 'QQQQQQQQQQQQ', '.QQQQQQQQQQ.', '.QQQQQQQQQQ.',
    '.qQQQQQQQQq.', '.QQqQQqQQqQ.', '.Q.QQ.QQ.QQ.', '............'] },
  darts: { palette: pal({ h: '#2a1d14', y: '#f2d43a', P: '#6b3fa0', j: '#3b5b8c', w: '#f4f1ea' }), rows: [
    '............', '...h.h.h....', '...hhhhhh...', '..hhhhhhhh..',
    '...ssksskss.', '...sssssssnn', '....sssss...', '...yPPPPy...',
    '..PPPPPPPP..', '.PPPPyyPPPP.', '.PPPPPPPPPP.', '.sPPPPPPPPs.',
    '..jjjjjjjj..', '..jjj..jjj..', '..jjj..jjj..', '.wwww.wwww..'] },
  snooker: { palette: pal({ h: '#1e1a18', W: '#f4f1ea', R: '#c8362f', d: '#26262e' }), rows: [
    '............', '............', '...hhhhhh...', '..hhhhhhhhh.',
    '...ssksskss.', '...sssssssnn', '....sssss...', '...WWRRWW...',
    '..WddWWddW..', '.WdddWWdddW.', '.WddddddddW.', '.sdddddddds.',
    '..dddddddd..', '..ddd..ddd..', '..ddd..ddd..', '.kkkk.kkkk..'] },
  fan: { palette: pal({ T: '#1f7a6e', w: '#f4f1ea', O: '#e07b2a', j: '#3b5b8c' }), rows: [
    '............', '....TTTT....', '...TTTTTT...', '...TwTwTw...',
    '...ssksskss.', '...sssssssnn', '....sssss...', '...TwTwTwTw.',
    '..OOOOOOwT..', '.OOOOOOOTwO.', '.OOOOOOOwTO.', '.sOOOOOOOOs.',
    '..jjjjjjjj..', '..jjj..jjj..', '..jjj..jjj..', '.wwww.wwww..'] },
  dame: { palette: pal({ O: '#f08a24', R: '#d6283a', P: '#e85a9c', w: '#fff3f8' }), rows: [
    '...OO.OO....', '..OOOOOOO...', '.OOOOOOOOO..', '.OOssssssO..',
    '.OOsksskss..', '.OOssssssnn.', '..OsRRRss...', '...PPPPPP...',
    '..PPwPPwPP..', '.PPPPPPPPPP.', '.PwPPwPPwPP.', 'PPPPPPPPPPPP',
    'PPwPPPPwPPPP', '...ss..ss...', '...ss..ss...', '..RRR..RRR..'] }
};

function buildSprite(name, src) {
  if (src.rows.length !== 16) throw new Error('bug: sprite ' + name + ' must have 16 rows, has ' + src.rows.length);
  var byColour = {};
  src.rows.forEach(function (line, y) {
    if (line.length !== 12) throw new Error('bug: sprite ' + name + ' row ' + y + ' is ' + line.length + ' wide: ' + line);
    for (var x = 0; x < 12; x++) {
      var c = line[x];
      if (c === '.') continue;
      var fill = src.palette[c];
      if (!fill) throw new Error('bug: sprite ' + name + ' has no colour for "' + c + '"');
      (byColour[fill] = byColour[fill] || []).push('M' + x + ' ' + y + 'h1v1h-1z');
    }
  });
  return Object.keys(byColour).map(function (fill) { return { fill: fill, d: byColour[fill].join('') }; });
}
var SPRITES = {};
Object.keys(SPRITE_SRC).forEach(function (k) { SPRITES[k] = buildSprite(k, SPRITE_SRC[k]); });

var THEMES = {
  miners: {
    id: 'miners', name: 'THE MINERS ARMS', place: 'Water Lane, Eyam', tagline: 'Stone, oak beams and real ale since 1630.',
    landlord: 'landlordMiners',
    patrons: [
      { sprite: 'miner', label: 'A lead miner', speed: 1, opacity: 1 },
      { sprite: 'hiker', label: 'A fell walker', speed: 1.1, opacity: 1 },
      { sprite: 'farmer', label: 'A farmer', speed: 0.9, opacity: 1 },
      { sprite: 'ghost', label: 'The pub ghost', speed: 1.25, opacity: 0.72 }
    ],
    rounds: ['Lunchtime', 'Walkers off the hill', 'Quiz night', 'The Barmote Court sits', 'Ghost hour'],
    smash: 'A pint smashed on the flagstones!',
    hudBg: '#1c140f', accent: '#f2a93b', wallClass: 'wall-miners', beam: '#22180f',
    barTop: '#7a4a24', barTopActive: '#a3683a', barEdge: '#b07a44', barFront: '#3a2414', floor: '#56504a',
    door: '#120c08', doorFrame: '#8c8174', beer: '#8a4512', head: '#f3e6c4'
  },
  veecee: {
    id: 'veecee', name: 'THE VEECEE', place: 'Upstairs at the Mechanics Institute', tagline: 'Darts, snooker and the match on the big screen.',
    landlord: 'landlordVeecee',
    patrons: [
      { sprite: 'darts', label: 'A darts player', speed: 1, opacity: 1 },
      { sprite: 'snooker', label: 'A snooker player', speed: 0.9, opacity: 1 },
      { sprite: 'fan', label: 'A footie fan', speed: 1.15, opacity: 1 },
      { sprite: 'dame', label: 'The panto dame', speed: 1.2, opacity: 1 }
    ],
    rounds: ['Quiet Tuesday', 'Darts league night', 'Snooker final', 'Match on the big screen', 'Panto after-party'],
    smash: 'A pint smashed on the club carpet!',
    hudBg: '#1b1830', accent: '#e8b93c', wallClass: 'wall-veecee', beam: '#2a1712',
    barTop: '#cdb27a', barTopActive: '#ead196', barEdge: '#d9dee2', barFront: '#25506a', floor: '#4a1d3a',
    door: '#3b2a20', doorFrame: '#c9a46a', beer: '#e8b23a', head: '#fbf7ea'
  }
};
function themeById(id) {
  var t = THEMES[id];
  if (!t) throw new Error('bug: unknown pub theme "' + id + '"');
  return t;
}

// mulberry32: (state) -> { value in [0,1), state }
function rngNext(state) {
  var t = (state + 0x6D2B79F5) >>> 0;
  var r = Math.imul(t ^ (t >>> 15), t | 1);
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
  return { value: ((r ^ (r >>> 14)) >>> 0) / 4294967296, state: t };
}

// What each difficulty changes: speed (walking, arriving, empties sliding back), crowd (the biggest group that comes
// in together, reached by the last rounds), spread (how far one customer's pace strays from their type's, ±) and
// arrive (a factor on the gap between arrivals: under 1 is busier).
var DIFFICULTIES = {
  easy: { speed: 1, crowd: 1, spread: 0.1, arrive: 1 },
  normal: { speed: 1.35, crowd: 2, spread: 0.2, arrive: 1 },
  hard: { speed: 1.6, crowd: 4, spread: 0.35, arrive: 0.85 }
};
function difficultyById(id) {
  var d = DIFFICULTIES[id];
  if (!d) throw new Error('unknown difficulty "' + id + '": easy, normal or hard');
  return d;
}

// The biggest group in a round: 1 at round 1, growing to the difficulty's crowd by round 4.
function crowdCap(level, d) { return Math.min(d.crowd, 1 + Math.floor((level - 1) * (d.crowd - 1) / 3)); }

function levelConfig(level, speed, d) {
  var fast = speed * d.speed, k = fast * (1 + 0.14 * (level - 1));
  return {
    walkSpeed: 0.1 * k,
    spawnEvery: Math.max(0.9, 2.8 - 0.25 * (level - 1)) * d.arrive / fast,
    fullSpeed: 0.85 * (1 + 0.03 * (level - 1)),
    emptySpeed: 0.22 * k,
    pushBack: 0.3,
    pushSpeed: 1.1,
    drinkTime: Math.max(0.7, 1.5 - 0.1 * level)
  };
}

function createGame(opts) {
  themeById(opts.themeId);
  opts = Object.assign({ difficulty: 'normal' }, opts);
  difficultyById(opts.difficulty);
  if (!Number.isInteger(opts.seed)) throw new Error('seed must be an integer, got ' + opts.seed);
  if (!(typeof opts.speed === 'number' && opts.speed >= 0.3 && opts.speed <= 3)) throw new Error('speed must be a number between 0.3 and 3, got ' + opts.speed);
  return startLevel({
    themeId: opts.themeId, speed: opts.speed, difficulty: opts.difficulty, rng: opts.seed >>> 0,
    score: 0, lives: 3, row: 0, nextId: 1, pourCd: 0, miss: null, clearBonus: 0,
    level: 0, time: 0, phase: 'ready', phaseT: 0, toSpawn: 0, spawnT: 0, patrons: [], mugs: []
  }, 1);
}

function startLevel(s, level) {
  return Object.assign({}, s, { level: level, toSpawn: 5 + 2 * level, spawnT: 0.6, patrons: [], mugs: [], phase: 'ready', phaseT: 1.8, miss: null });
}

function applyActions(s, actions) {
  if (actions.length === 0) return s;
  return actions.reduce(function (g, a) {
    if (g.phase === 'over' || g.phase === 'won') return g;
    switch (a) {
      case 'up': return Object.assign({}, g, { row: (g.row + ROWS - 1) % ROWS });
      case 'down': return Object.assign({}, g, { row: (g.row + 1) % ROWS });
      case 'pour':
        if (g.phase !== 'play' || g.pourCd > 0) return g;
        return Object.assign({}, g, { pourCd: 0.22, nextId: g.nextId + 1, mugs: g.mugs.concat([{ id: g.nextId, row: g.row, x: 1, kind: 'full' }]) });
      default: throw new Error('bug: unknown action "' + a + '"');
    }
  }, s);
}

// The rightmost walking patron on the mug's row whose hand the mug crossed this frame.
function findCatcher(patrons, mug, prevX, caught) {
  return patrons.reduce(function (best, p) {
    if (p.row !== mug.row || p.mode !== 'walk' || caught[p.id]) return best;
    var hand = p.x + 0.04;
    var crossed = prevX >= hand - 0.03 && mug.x <= hand;
    if (!crossed) return best;
    return best && best.x >= p.x ? best : p;
  }, null);
}

function stepPlay(s, dt, th) {
  var d = difficultyById(s.difficulty), cfg = levelConfig(s.level, s.speed, d);
  var rng = s.rng, nextId = s.nextId, toSpawn = s.toSpawn, spawnT = s.spawnT - dt;
  var patrons = s.patrons;
  if (toSpawn > 0 && spawnT <= 0) {
    // A group comes in together, one to a bar: each picks a type and a pace of their own.
    var draw = function () { var r = rngNext(rng); rng = r.state; return r.value; };
    var size = Math.min(toSpawn, 1 + Math.floor(draw() * crowdCap(s.level, d)));
    var rows = [0, 1, 2, 3];
    for (var i = rows.length - 1; i > 0; i--) { var j = Math.floor(draw() * (i + 1)), tmp = rows[i]; rows[i] = rows[j]; rows[j] = tmp; }
    var group = rows.slice(0, size).map(function (row, n) {
      return { id: nextId + n, row: row, x: 0, type: Math.floor(draw() * th.patrons.length), pace: 1 + d.spread * (2 * draw() - 1), mode: 'walk', t: 0, target: 0, drinkT: 0 };
    });
    patrons = patrons.concat(group);
    nextId += size; toSpawn -= size; spawnT = cfg.spawnEvery * (1 + 0.5 * (size - 1)); // a breather after a crowd
  }

  var score = 0, miss = null, caught = {};
  var mugs = [];
  s.mugs.forEach(function (m0) {
    switch (m0.kind) {
      case 'full': {
        var m = Object.assign({}, m0, { x: m0.x - cfg.fullSpeed * dt });
        var hit = findCatcher(patrons, m, m0.x, caught);
        if (hit) { caught[hit.id] = true; score += 50; return; }
        if (m.x <= 0) { miss = miss || { reason: 'smash', row: m.row }; return; }
        mugs.push(m); return;
      }
      case 'empty': {
        var e = Object.assign({}, m0, { x: m0.x + cfg.emptySpeed * dt });
        if (e.x >= 1) {
          if (s.row === e.row) { score += 100; return; }
          miss = miss || { reason: 'dropped', row: e.row }; return;
        }
        mugs.push(e); return;
      }
      default: throw new Error('bug: unknown mug kind "' + m0.kind + '"');
    }
  });

  var nextPatrons = [];
  patrons.forEach(function (p) {
    var tp = th.patrons[p.type];
    if (!tp) throw new Error('bug: patron type ' + p.type + ' missing from theme ' + th.id);
    if (caught[p.id]) { nextPatrons.push(Object.assign({}, p, { mode: 'pushed', target: p.x - cfg.pushBack })); return; }
    switch (p.mode) {
      case 'walk': {
        var t = p.t + dt;
        var x = (t % 1) < 0.55 ? p.x + cfg.walkSpeed * tp.speed * (p.pace || 1) * dt : p.x;
        if (x >= 1) { miss = miss || { reason: 'reached', row: p.row, type: p.type }; nextPatrons.push(Object.assign({}, p, { x: 1, t: t })); return; }
        nextPatrons.push(Object.assign({}, p, { x: x, t: t })); return;
      }
      case 'pushed': {
        var x2 = p.x - cfg.pushSpeed * dt;
        if (x2 <= 0) { score += 100; return; }
        if (x2 <= p.target) { nextPatrons.push(Object.assign({}, p, { x: p.target, mode: 'drink', drinkT: cfg.drinkTime })); return; }
        nextPatrons.push(Object.assign({}, p, { x: x2 })); return;
      }
      case 'drink': {
        var d = p.drinkT - dt;
        if (d > 0) { nextPatrons.push(Object.assign({}, p, { drinkT: d })); return; }
        mugs.push({ id: nextId, row: p.row, x: Math.min(0.98, p.x + 0.05), kind: 'empty' });
        nextId += 1;
        nextPatrons.push(Object.assign({}, p, { mode: 'walk', t: 0.6, drinkT: 0 })); return;
      }
      default: throw new Error('bug: unknown patron mode "' + p.mode + '"');
    }
  });

  var base = Object.assign({}, s, { rng: rng, nextId: nextId, toSpawn: toSpawn, spawnT: spawnT, patrons: nextPatrons, mugs: mugs, score: s.score + score, pourCd: Math.max(0, s.pourCd - dt) });
  if (miss) return Object.assign({}, base, { phase: 'oops', phaseT: 2.2, lives: s.lives - 1, miss: miss });
  if (toSpawn === 0 && nextPatrons.length === 0 && mugs.length === 0) {
    var bonus = 250 * s.level;
    return Object.assign({}, base, { phase: 'clear', phaseT: 2.2, score: base.score + bonus, clearBonus: bonus });
  }
  return base;
}

// step(state, { dt seconds, actions }) -> new state. Same inputs, same output.
function step(s0, input) {
  if (!s0) throw new Error('bug: step called without a game');
  var dt = input.dt;
  if (!(dt >= 0 && dt <= 0.1)) throw new Error('bug: dt out of range: ' + dt);
  var th = themeById(s0.themeId);
  var s = applyActions(s0, input.actions);
  // The clock runs until the game ends (rounds, oops and all): the time on the final card.
  if (s.phase !== 'over' && s.phase !== 'won') s = Object.assign({}, s, { time: s.time + dt });
  switch (s.phase) {
    case 'ready': return s.phaseT - dt <= 0 ? Object.assign({}, s, { phase: 'play', phaseT: 0 }) : Object.assign({}, s, { phaseT: s.phaseT - dt });
    case 'oops':
      if (s.phaseT - dt > 0) return Object.assign({}, s, { phaseT: s.phaseT - dt });
      if (s.lives <= 0) return Object.assign({}, s, { phase: 'over', phaseT: 0 });
      return Object.assign({}, s, { toSpawn: s.toSpawn + s.patrons.length, patrons: [], mugs: [], phase: 'ready', phaseT: 1.4, spawnT: 0.8, miss: null });
    case 'clear':
      if (s.phaseT - dt > 0) return Object.assign({}, s, { phaseT: s.phaseT - dt });
      // The theme's rounds are the whole night: clearing the last one wins.
      return s.level >= th.rounds.length ? Object.assign({}, s, { phase: 'won', phaseT: 0 }) : startLevel(s, s.level + 1);
    case 'over': case 'won': return s;
    case 'play': return stepPlay(s, dt, th);
    default: throw new Error('bug: unknown phase "' + s.phase + '"');
  }
}

function roundName(th, level) { return th.rounds[level - 1]; }
function clock(t) { var n = Math.floor(t); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }
function missText(th, miss) {
  switch (miss.reason) {
    case 'smash': return th.smash;
    case 'dropped': return 'An empty glass flew off the end of the bar!';
    case 'reached': return th.patrons[miss.type].label + ' got to the pumps!';
    default: throw new Error('bug: unknown miss reason "' + miss.reason + '"');
  }
}
function overlayFor(g, th, best) {
  switch (g.phase) {
    case 'play': return { show: false, title: '', sub: '' };
    case 'ready': return { show: true, title: 'ROUND ' + g.level + ' OF ' + th.rounds.length, sub: roundName(th, g.level) + ' — get ready!' };
    case 'oops': return { show: true, title: 'OOPS!', sub: missText(th, g.miss) };
    case 'clear': return { show: true, title: 'BAR CLEARED!', sub: 'Everyone served. +' + g.clearBonus + ' bonus' };
    case 'over': return { show: true, title: 'LAST ORDERS!', sub: 'Out of lives in ' + roundName(th, g.level) + '.' };
    case 'won': return { show: true, title: 'TIME, PLEASE!', sub: 'You served Eyam all night. Every round cleared!' };
    default: throw new Error('bug: unknown phase "' + g.phase + '"');
  }
}

function snap(v, unit) { return Math.round(v / unit) * unit; }
function patronLeft(x) { return snap(L.BAR_X0 + x * (L.BAR_X1 - L.BAR_X0 - L.SPR_W), 2); }
function mugLeft(x) { return snap(L.BAR_X0 + x * (L.BAR_X1 - L.BAR_X0 - L.MUG_W), 2); }

function gameView(g, best) {
  var th = themeById(g.themeId);
  var ov = overlayFor(g, th, best);
  var rows = [0, 1, 2, 3].map(function (r) {
    return {
      top: r * L.ROW_H, isMiners: th.id === 'miners', isVeecee: th.id === 'veecee',
      beam: th.beam, door: th.door, doorFrame: th.doorFrame, barEdge: th.barEdge, barFront: th.barFront, floor: th.floor,
      barTop: r === g.row ? th.barTopActive : th.barTop,
      tint: g.phase === 'oops' && g.miss && g.miss.row === r ? 'rgba(214, 40, 58, .3)' : 'rgba(0, 0, 0, 0)'
    };
  });
  var patrons = g.patrons.map(function (p) {
    var tp = th.patrons[p.type];
    var stepping = p.mode === 'walk' && (p.t % 1) < 0.55;
    return {
      left: patronLeft(p.x), top: p.row * L.ROW_H + 60 + (stepping && Math.floor(p.t * 8) % 2 === 0 ? -4 : 0),
      opacity: tp.opacity, rot: p.mode === 'pushed' ? -10 : 0, paths: SPRITES[tp.sprite],
      drinking: p.mode === 'drink', beer: th.beer, head: th.head
    };
  });
  var mugs = g.mugs.map(function (m) {
    return { left: mugLeft(m.x), top: m.row * L.ROW_H + 80, full: m.kind === 'full', empty: m.kind === 'empty', beer: th.beer, head: th.head };
  });
  var lives = [];
  for (var i = 0; i < Math.max(0, g.lives); i++) lives.push({ beer: th.beer, head: th.head });
  return {
    name: th.name, hudBg: th.hudBg, accent: th.accent, wallClass: th.wallClass,
    isMiners: th.id === 'miners', isVeecee: th.id === 'veecee',
    roundLabel: 'Round ' + g.level + '/' + th.rounds.length + ' · ' + roundName(th, g.level),
    steps: th.rounds.map(function (name, i) { return { name: name, state: i + 1 < g.level || g.phase === 'won' ? 'done' : i + 1 === g.level ? 'now' : 'todo' }; }),
    time: clock(g.time), cleared: g.phase === 'won' ? th.rounds.length : g.level - 1, rounds: th.rounds.length,
    newBest: g.score >= best && g.score > 0,
    score: String(g.score).padStart(6, '0'), best: String(Math.max(best, g.score)).padStart(6, '0'), lives: lives,
    rows: rows, patrons: patrons, mugs: mugs,
    landlord: SPRITES[th.landlord], landlordTop: g.row * L.ROW_H + 72,
    showOverlay: ov.show, overlayTitle: ov.title, overlaySub: ov.sub, isOver: g.phase === 'over' || g.phase === 'won'
  };
}

function cardView(id, best, pick) {
  var th = themeById(id);
  return {
    name: th.name, place: th.place, tagline: th.tagline, pick: pick,
    regulars: th.patrons.map(function (p) { return p.label.replace(/^(A|The) /, '').toLowerCase(); }).join(', '),
    best: String(best).padStart(6, '0'),
    accent: th.accent, hudBg: th.hudBg, wallClass: th.wallClass, beam: th.beam,
    barTop: th.barTop, barEdge: th.barEdge, barFront: th.barFront, floor: th.floor,
    sprites: [
      { paths: SPRITES[th.patrons[0].sprite], left: 40, top: 44, opacity: th.patrons[0].opacity },
      { paths: SPRITES[th.patrons[1].sprite], left: 130, top: 44, opacity: th.patrons[1].opacity },
      { paths: SPRITES[th.patrons[2].sprite], left: 220, top: 44, opacity: th.patrons[2].opacity },
      { paths: SPRITES[th.patrons[3].sprite], left: 310, top: 44, opacity: th.patrons[3].opacity },
      { paths: SPRITES[th.landlord], left: 412, top: 76, opacity: 1 }
    ]
  };
}

var KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'pour', Enter: 'pour' };

export { createGame, step, gameView, cardView, THEMES, KEYMAP, DIFFICULTIES };
