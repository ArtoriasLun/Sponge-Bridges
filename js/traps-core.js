/* Trap run rules, no drawing.
   # wall   . floor   P way in and out   G the goods   * crate   0-5 spike plate   < > ^ v laser gate */
var TRAPS = (function () {
  'use strict';
  var N = 8, HZ = 24, LOOP = 60, WARN = 22, UP = 30, CHARGE = 20, COOL = 20, D = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] }, FACE = { '<': [-1, 0], '>': [1, 0], '^': [0, -1], 'v': [0, 1] };
  /* cannot be done without the crate */
  var LEVEL = [
    '##############',
    '#######v######',
    '#......5######',
    '#P#.#303######',
    '###*#...######',
    '###5######.G.#',
    '###...####...#',
    '##>...5..1...#',
    '##############'
  ];
  function parse(rows) { var L = { w: rows[0].length, h: rows.length, wall: {}, spike: {}, gates: [], crates: [] }; rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var c = r[x], i = y * L.w + x; if (c === '#') L.wall[i] = 1; else if (c === 'P') L.start = i; else if (c === 'G') L.goods = i; else if (c === '*') L.crates.push(i); else if (c >= '0' && c <= '5') L.spike[i] = c * 10 + (x * 3 + y * 7) % 9; else if (FACE[c]) { L.gates.push({ i: i, d: FACE[c] }); L.wall[i] = 1; } } }); return L; }
  function begin(L) { return { t: 0, p: L.start, to: L.start, k: 0, got: false, crates: L.crates.slice(), push: -1, cf: 0, ct: 0, gates: L.gates.map(function () { return 0; }), dead: null, won: false, fired: [] }; }
  function at(s) { return s.k * 2 < N ? s.p : s.to; }
  /* where a plate is in its loop, or -1 while a crate holds it down */
  function phase(L, s, i) { return s.crates.indexOf(i) >= 0 ? -1 : (s.t + L.spike[i]) % LOOP; }
  function ray(L, s, g) { var out = [], x = g.i % L.w + g.d[0], y = Math.floor(g.i / L.w) + g.d[1]; while (x >= 0 && y >= 0 && x < L.w && y < L.h) { var i = y * L.w + x; if (L.wall[i] || s.crates.indexOf(i) >= 0) break; out.push(i); x += g.d[0]; y += g.d[1]; } return out; }
  function can(L, s, dir) { var d = D[dir], x = s.p % L.w + d[0], y = Math.floor(s.p / L.w) + d[1], i = y * L.w + x, j; if (L.wall[i]) return false; if (s.crates.indexOf(i) < 0) return true; j = (y + d[1]) * L.w + x + d[0]; return !L.wall[j] && s.crates.indexOf(j) < 0 && j !== L.goods; }
  function step(L, s, dir) {
    var n = { t: s.t + 1, p: s.p, to: s.to, k: s.k, got: s.got, crates: s.crates, push: s.push, cf: s.cf, ct: s.ct, gates: s.gates.slice(), dead: null, won: false, fired: [] };
    if (n.k === 0) { n.push = -1; if (dir && can(L, s, dir)) { var d = D[dir]; n.to = s.p + d[1] * L.w + d[0]; n.push = s.crates.indexOf(n.to); n.cf = n.to; n.ct = n.to + d[1] * L.w + d[0]; n.k = 1; } }
    else if (dir && n.push < 0 && s.to + D[dir][1] * L.w + D[dir][0] === s.p) { n.p = s.to; n.to = s.p; n.k = N - n.k + 1; }
    else n.k++;
    if (n.push >= 0 && n.k * 2 >= N && n.crates[n.push] !== n.ct) { n.crates = n.crates.slice(); n.crates[n.push] = n.ct; }
    var here = at(n); if (n.k === N) { n.p = n.to; n.k = 0; }
    if (L.spike[here] != null) { var f = phase(L, n, here); if (f > UP && f < LOOP - 2) n.dead = 'spike'; }
    L.gates.forEach(function (g, q) { var v = s.gates[q], see = ray(L, n, g).indexOf(here) >= 0; if (v < 0) n.gates[q] = v + 1; else if (v === 0) n.gates[q] = see ? 1 : 0; else if (v < CHARGE) n.gates[q] = v + 1; else { n.gates[q] = -COOL; n.fired.push(q); if (see && !n.dead) n.dead = 'laser'; } });
    if (!n.dead) { if (here === L.goods) n.got = true; if (n.got && n.k === 0 && n.p === L.start) n.won = true; } return n;
  }
  return { LEVEL: LEVEL, N: N, HZ: HZ, LOOP: LOOP, WARN: WARN, UP: UP, CHARGE: CHARGE, COOL: COOL, parse: parse, begin: begin, can: can, step: step, phase: phase, ray: ray };
})();
if (typeof module !== 'undefined') module.exports = TRAPS;
