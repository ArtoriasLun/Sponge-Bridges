/* Haul rules, no drawing. A field seen from above, crates lying about, one place to bring them.
   b is the lean: 0 upright, 1 out of control, MAX on the ground. Distances are in steps (one step is about a metre). */
var HAUL = (function () {
  'use strict';
  var W = 90, H = 60, R = 0.43, LIMIT = 45, MAX = 1.4, PUSH = 2.6, WALK = 2.5, RUN = 1.7, LOW = 0.45, REACH = 1.6, QUOTA = 220, TIME = 105, SWAY = 1.6, TRIP = 2.3;
  var ZONE = { x: W - 8, y: H / 2, r: 3 };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  /* the same seed always gives the same field */
  function field(seed) {
    var q = rng(seed), M = { rocks: [], bad: [], crates: [], boxes: [], cell: {} }, i, j; function f(a, b) { return a + q() * (b - a); }
    function clear(x, y, r) { return Math.hypot(x - ZONE.x, y - ZONE.y) > ZONE.r + r + 1.5 && Math.hypot(x - 5, y - H / 2) > r + 3; }
    function hit(x, y, r) { return M.rocks.some(function (t) { return Math.hypot(x - t.x, y - t.y) < r + t.r; }); }
    function rock(x, y, r, k) { if (clear(x, y, r) && x > 1 && y > 1 && x < W - 1 && y < H - 1) M.rocks.push({ x: x, y: y, r: r, k: k }); }
    for (i = 0; i < 118; i++) rock(f(7, W - 6), f(2, H - 2), f(0.55, 1.6), 'rock');
    for (i = 0; i < 7; i++) { var sx = f(12, W - 16), sy = f(4, H - 4), a = f(0, Math.PI), n = Math.floor(f(5, 15)); for (j = 0; j < n; j++) rock(sx + Math.cos(a) * 0.7 * j, sy + Math.sin(a) * 0.7 * j, 0.36, 'log'); }
    function bad(n, a, b, k) { for (var i = 0; i < n; i++) { var x = f(8, W - 8), y = f(2, H - 2), r = f(a, b); if (clear(x, y, r)) M.bad.push({ x: x, y: y, r: r, k: k }); } }
    bad(15, 0.7, 1.5, 'fire'); bad(15, 0.7, 1.3, 'thorn'); bad(24, 1.2, 2.7, 'mud');
    for (i = 0; i < 21; i++) { var x, y, t = 0; do { x = f(8, W - 10); y = f(3, H - 3); } while (++t < 60 && (hit(x, y, 1.5) || Math.hypot(x - ZONE.x, y - ZONE.y) < 9 || M.crates.concat(M.boxes).some(function (o) { return Math.hypot(o.x - x, o.y - y) < 3; }))); if (i < 15) M.crates.push({ x: x, y: y, kg: 14 + Math.floor(q() * 5) * 4 }); else M.boxes.push({ x: x, y: y }); }
    M.rocks.forEach(function (t) { for (var cx = Math.floor((t.x - t.r - R) / 3); cx <= Math.floor((t.x + t.r + R) / 3); cx++) for (var cy = Math.floor((t.y - t.r - R) / 3); cy <= Math.floor((t.y + t.r + R) / 3); cy++) { var k = cx * 100 + cy; (M.cell[k] = M.cell[k] || []).push(t); } }); return M;
  }
  function wall(M, x, y) { if (x < R || y < R || x > W - R || y > H - R) return true; var c = M.cell[Math.floor(x / 3) * 100 + Math.floor(y / 3)]; if (c) for (var i = 0; i < c.length; i++) { var dx = x - c[i].x, dy = y - c[i].y, r = R + c[i].r; if (dx * dx + dy * dy < r * r) return true; } return false; }
  function begin(M, seed) { return { t: 0, time: TIME, x: 5, y: H / 2, vx: 0, vy: 0, walk: 0, b: 0, bv: 0, bad: false, sx: 1, sy: 0, lie: 0, duck: false, run: false, stack: [], loose: M.crates.map(function (c) { return { x: c.x, y: c.y, kg: c.kg }; }), boxes: M.boxes.map(function (c) { return { x: c.x, y: c.y, open: false }; }), hp: 100, bleed: false, food: 100, kg: 0, slams: 0, falls: 0, ground: '', burnT: 0, mudT: 0, tripT: 1, over: '', ev: [], q: rng(seed || 1) }; }
  function load(s) { var n = 0; for (var i = 0; i < s.stack.length; i++) n += s.stack[i].kg; return n; }
  /* how far past the limit: 0 at or under it, 1 at double */
  function excess(s) { return Math.max(0, load(s) - LIMIT) / LIMIT; }
  function hurt(s, n, cut) { s.hp = Math.max(0, s.hp - n); if (cut && s.q() < 0.3 && !s.bleed) { s.bleed = true; s.ev.push('bleed'); } }
  function toss(M, s, c, a, r) { var k = 0, x, y; do { x = s.x + Math.cos(a) * r; y = s.y + Math.sin(a) * r; a += 0.7; if (k > 8) r *= 0.8; } while (k++ < 24 && wall(M, x, y)); c.x = x; c.y = y; c.fly = 0.7; s.loose.push(c); }
  function spill(M, s) { var a = s.q() * 6.283; while (s.stack.length) { toss(M, s, s.stack.pop(), a, 1.4 + s.q() * 2.6); a += 2.4; } }
  /* what the use key would do here: the nearest crate or box in reach, or put the top one down */
  function near(s) { var best = null, d = REACH, k = ''; s.loose.forEach(function (c) { var e = Math.hypot(c.x - s.x, c.y - s.y); if (e < d && !(c.fly > 0)) { d = e; best = c; k = 'crate'; } }); s.boxes.forEach(function (c) { if (c.open) return; var e = Math.hypot(c.x - s.x, c.y - s.y); if (e < d) { d = e; best = c; k = 'box'; } }); return best ? { k: k, o: best } : s.stack.length ? { k: 'drop', o: s.stack[s.stack.length - 1] } : null; }
  function act(s, what, M) {
    if (s.over || s.lie > 0) return; if (what === 'duck') { s.duck = !s.duck; if (s.duck) s.run = false; return; } if (what === 'run') { s.run = !s.run; if (s.run) s.duck = false; return; }
    var n = near(s); if (!n || s.bad) return; if (n.k === 'crate') { s.loose.splice(s.loose.indexOf(n.o), 1); s.stack.push(n.o); s.ev.push('take'); } else if (n.k === 'box') { n.o.open = true; s.hp = Math.min(100, s.hp + 40); s.bleed = false; s.food = Math.min(100, s.food + 60); s.ev.push('box'); } else { toss(M, s, s.stack.pop(), s.q() * 6.283, 0.8); s.ev.push('drop'); }
  }
  /* i: { x: -1..1, y: -1..1, lean: -1 left .. 1 right }. The caller empties s.ev. */
  function step(s, M, dt, i) {
    if (s.over) return s; s.t += dt; s.time -= dt; if (s.time <= 0) { s.time = 0; s.over = 'time'; return s; } s.loose.forEach(function (c) { if (c.fly > 0) c.fly -= dt; });
    var o = Math.min(excess(s), 3), o2 = Math.min(o, 2), ix = clamp(i.x || 0, -1, 1), iy = clamp(i.y || 0, -1, 1), l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; l = 1; } var run = s.run && s.food > 0, moving = l > 0.1 && s.lie <= 0;
    /* ---- the lean ---- */
    if (s.lie > 0) { s.lie -= dt; s.vx = s.vy = 0; }
    else if (o > 0) {
      var low = s.duck, a = s.b * 0.8 * (0.5 + o) * (low ? 0.15 : 1) + clamp(i.lean || 0, -1, 1) * PUSH;
      if (moving && !s.bad) { /* walking adds to the lean, and the load drags the way you walk, harder at a run; now and then a foot catches */
        a += (s.b < 0 ? -1 : 1) * 0.275 * o * (low ? 0.15 : 1) + ix * SWAY * (0.4 + 0.6 * o2) * (run ? 1.6 : 1) * (low ? 0.3 : 1);
        s.tripT -= dt; if (s.tripT <= 0) { s.tripT = 0.6 + s.q() * 1.3; s.bv += (s.q() < 0.5 ? -1 : 1) * (0.5 + 0.5 * s.q()) * TRIP * (0.4 + 0.3 * o2) * (run ? 1.3 : 1) * (low ? 0.3 : 1); s.ev.push('trip'); }
      }
      if (low) a -= s.b * 9; s.bv += a * dt; s.bv -= s.bv * Math.min(1, 3.2 * (low ? 2.2 : 1) * dt); s.b = clamp(s.b + s.bv * dt, -MAX, MAX);
      var bad = Math.abs(s.b) >= 1; if (bad && !s.bad) { if (l > 0.1) { s.sx = ix / l; s.sy = iy / l; } else { s.sx = s.b < 0 ? -1 : 1; s.sy = 0; } s.ev.push('slip'); } s.bad = bad;
      if (Math.abs(s.b) >= MAX) { s.falls++; spill(M, s); hurt(s, 10); s.b = s.bv = s.vx = s.vy = 0; s.bad = s.duck = s.run = false; s.lie = 1.2; s.ev.push('fall'); }
    } else { s.b = s.bv = 0; s.bad = false; }
    /* ---- the feet ---- */
    var v = 2.2 * (1 + o2), k = Math.min(1, dt * 8), sp = moving ? WALK * (s.duck ? LOW : run ? RUN : 1) * Math.max(0.25, 1 - 0.25 * o) : 0, hit = false;
    if (s.lie > 0) sp = 0; else if (s.bad) { s.vx = s.sx * v; s.vy = s.sy * v; } else { s.vx += (ix * sp - s.vx) * k; s.vy += (iy * sp - s.vy) * k; s.food = clamp(s.food + (run && moving ? -3.2 : 0.8) * dt, 0, 100); if (s.run && s.food <= 0) { s.run = false; s.ev.push('tired'); } }
    var nx = s.x + s.vx * dt, ny = s.y + s.vy * dt; if (wall(M, nx, ny)) { hit = true; if (!wall(M, nx, s.y)) { s.x = nx; s.vy = 0; } else if (!wall(M, s.x, ny)) { s.y = ny; s.vx = 0; } else s.vx = s.vy = 0; } else { s.x = nx; s.y = ny; } s.walk += Math.hypot(s.vx, s.vy) * dt;
    if (hit && s.bad) { s.slams++; if (v > 2.4) hurt(s, clamp(Math.round((v - 2.4) * 6), 1, 20)); if (s.stack.length) toss(M, s, s.stack.pop(), Math.atan2(-s.sy, -s.sx) + s.q() - 0.5, 1.5 + s.q()); s.b = s.bv = s.vx = s.vy = 0; s.bad = false; s.ev.push('slam'); }
    /* ---- the ground ---- */
    s.ground = ''; for (var g = 0; g < M.bad.length; g++) { var h = M.bad[g], dx = s.x - h.x, dy = s.y - h.y; if (dx * dx + dy * dy < h.r * h.r && (s.ground === '' || s.ground === 'mud')) s.ground = h.k; }
    s.burnT -= dt; s.mudT -= dt; if (s.burnT <= 0 && (s.ground === 'fire' || s.ground === 'thorn')) { s.burnT = 0.6; hurt(s, s.ground === 'fire' ? 8 : 5, s.ground === 'thorn'); s.ev.push(s.ground); }
    if (s.mudT <= 0 && s.ground === 'mud' && o > 0 && s.lie <= 0 && moving) { s.mudT = 0.6; s.bv += (s.q() < 0.5 ? -1 : 1) * (0.7 + s.q() * 0.6) * (0.6 + 0.4 * o2) * (s.duck ? 0.35 : 1); s.ev.push('mud'); }
    if (s.bleed) s.hp = Math.max(0, s.hp - 1.5 * dt); if (s.hp <= 0) { s.over = 'dead'; return s; }
    if (s.stack.length && Math.hypot(s.x - ZONE.x, s.y - ZONE.y) < ZONE.r) { s.last = load(s); s.kg += s.last; s.stack = []; s.b = s.bv = 0; s.bad = false; s.ev.push('give'); if (s.kg >= QUOTA) s.over = 'won'; } return s;
  }
  return { W: W, H: H, R: R, LIMIT: LIMIT, MAX: MAX, goal: function () { return { kg: QUOTA, time: TIME }; }, ZONE: ZONE, SEED: 7, field: field, wall: wall, begin: begin, load: load, excess: excess, near: near, act: act, step: step, tune: function (q, t, sw, tr) { QUOTA = q; TIME = t; if (sw != null) SWAY = sw; if (tr != null) TRIP = tr; } };
})();
if (typeof module !== 'undefined') module.exports = HAUL;
