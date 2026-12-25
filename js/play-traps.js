/* Trap run: get the goods out alive. Draws traps-core.js. */
(function () {
  'use strict';
  var T = THREE, K = KIT, C = K.C, R = TRAPS, $ = function (i) { return document.getElementById(i); }, STEP = 1 / R.HZ;
  K.addWords({
    en: { 't.title': 'Trap run', 't.k1': 'walk, push crates', 't.k2': 'Go in, take the goods, come out alive', 't.retry': 'Restart', 't.sec': 'seconds', 't.tries': 'tries', 't.got': 'Got it. Now get out', 't.spike': 'Spiked', 't.laser': 'Burnt', 't.win': 'Out alive', 't.h0': 'The gate cannot see past a crate. Push one into its line.', 't.h1': 'Amber tips mean the spikes are about to rise.', 't.h2': 'No rush. Watch first, then go.' },
    zh: { 't.title': '陷阱谜题', 't.k1': '走动，推箱子', 't.k2': '进去，拿到货，活着走出来', 't.retry': '重来', 't.sec': '秒', 't.tries': '次尝试', 't.got': '拿到货了，出去', 't.spike': '被刺中了', 't.laser': '被激光打中了', 't.win': '活着出来了', 't.h0': '激光看不穿箱子，把它推过去挡住。', 't.h1': '尖刺冒出橙色的尖，就是马上要刺出来。', 't.h2': '不用急，看清楚再走。' }
  });
  var st = K.Stage($('cv'), 36, 280), scene = st.scene, cam = st.cam; st.onsize = function (w, h) { cam.fov = w < h ? 54 : 36; }; st.size(); var world = K.World(scene, { seed: 5, cover: 0.3 });
  (function () { var r = K.rng(9); for (var i = 0; i < 40; i++) { var a = r() * 6.28, q = 17 + r() * 24; world.plant(['pine', 'tree', 'bush'][i % 3], Math.cos(a) * q, Math.sin(a) * q * 0.9 - 3, i % 3 === 2 ? 0.7 : 1 + r() * 0.4); } })();
  var G = 1.6, set = new T.Group(), sam = K.Person(FIG.LOOKS.courier, 1.05), load = K.box(0.6, 0.5, 0.5, C.amber, C.amberSide), chips = K.Chips(scene, 160), L, s, prev, tries = 1, acc = 0, live = false, demo = false, dead = 0, won = 0, dir = null, tapped = null, held = { u: 0, r: 0, d: 0, l: 0 }, order = [], plates = [], crates = [], gates = [], goods, door, walk = 0, shake = 0, ox = 0, oz = 0, still = 9, face = 0, cx = 0; scene.add(set, sam, load);
  function px(i) { return (i % L.w - (L.w - 1) / 2) * G; } function pz(i) { return (Math.floor(i / L.w) - (L.h - 1) / 2) * G; }
  function build() {
    L = R.parse(R.LEVEL); while (set.children.length) set.remove(set.children[0]); plates = []; crates = []; gates = []; var g = {};
    for (var i = 0; i < L.w * L.h; i++) { var x = i % L.w, y = Math.floor(i / L.w), near = false; if (!L.wall[i]) { var t = K.box(G - 0.06, 0.12, G - 0.06, (x + y) % 2 ? '#e0bd86' : '#d3ab72', '#93693f'); t.position.set(px(i), -0.05, pz(i)); set.add(t); } else { for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (x + a >= 0 && x + a < L.w && y + b >= 0 && y + b < L.h && !L.wall[(y + b) * L.w + x + a]) near = true; if (near && !L.gates.some(function (q) { return q.i === i; })) { var w = K.box(G, 0.5, G, '#8f97a3', '#5d6470'); w.position.set(px(i), 0.2, pz(i)); set.add(w); } } }
    for (i in L.spike) { var p = new T.Group(), base = K.box(1.24, 0.08, 1.24, C.dark, C.deep), sp = new T.Group(), tips = new T.Group(); base.position.y = 0.05; for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) { sp.add(K.at(K.box(0.13, 0.7, 0.13, '#f1f4f6', '#a9b3bd'), a * 0.38, 0.35, b * 0.38)); tips.add(K.at(K.box(0.17, 0.05, 0.17, C.amber, C.amberSide, true), a * 0.38, 0.11, b * 0.38)); } p.add(base, sp, tips); p.position.set(px(+i), 0, pz(+i)); p.i = +i; p.sp = sp; p.tips = tips; set.add(p); plates.push(p); }
    L.crates.forEach(function (i) { var c = new T.Group(); c.add(K.at(K.box(1.24, 1.1, 1.24, C.wood, C.woodSide), 0, 0.56, 0), K.at(K.box(1.3, 0.16, 1.3, '#c79a66', C.woodSide), 0, 1.05, 0), K.at(K.box(1.3, 0.16, 1.3, '#c79a66', C.woodSide), 0, 0.12, 0)); c.position.set(px(i), 0, pz(i)); set.add(c); crates.push(c); });
    L.gates.forEach(function (q) { var m = new T.Group(), eye = K.box(0.42, 0.42, 0.42, C.blue, C.blueSide), beam = K.box(1, 1, 1, C.red, C.red, true); m.add(K.at(K.box(G, 0.95, G, C.dark, C.deep), 0, 0.43, 0), K.at(eye, q.d[0] * G * 0.42, 0.6, q.d[1] * G * 0.42)); m.position.set(px(q.i), 0, pz(q.i)); set.add(m, beam); gates.push({ eye: eye, beam: beam, flash: 0 }); });
    goods = K.at(K.box(0.9, 0.7, 0.8, C.amber, C.amberSide), px(L.goods), 0.4, pz(L.goods)); door = K.ring(0.78, 0.14, C.blue); door.position.set(px(L.start), 0.03, pz(L.start)); var gr = K.ring(0.78, 0.12, C.amber); gr.position.set(px(L.goods), 0.03, pz(L.goods)); set.add(goods, door, gr); goods.ring = gr; start();
  }
  function start() { s = prev = R.begin(L); acc = 0; dead = won = 0; dir = tapped = null; sam.face = 0; gates.forEach(function (g) { g.flash = 0; }); hud(); }
  function clock() { return (s.t / R.HZ).toFixed(1); }
  function hud() { $('n1').firstElementChild.textContent = clock(); $('n1').lastElementChild.textContent = K.t('t.sec'); $('n2').textContent = K.lang() === 'zh' ? '第 ' + tries + ' 次尝试' : tries + ' ' + K.t('t.tries'); $('hint').textContent = K.t(s.got ? 't.got' : 't.h' + (tries - 1) % 3); }
  function want() {
    if (demo) return s.k ? null : plan.shift();
    if (s.k) { var h = order[order.length - 1]; return h || tapped; }
    var t = tapped; tapped = null; if (t && R.can(L, s, t)) return t;
    for (var i = order.length - 1; i >= 0; i--) if (R.can(L, s, order[i])) return order[i]; return order[order.length - 1] || t;
  }
  var plan = [], TURN = { u: 0, l: Math.PI / 2, d: Math.PI, r: -Math.PI / 2 };
  /* where things are right now, between one square and the next */
  function mix(a, b, k, f) { return K.lerp(f(a), f(b), k); }
  function where(q, f) { return mix(q.p, q.to, q.k / R.N, f); }
  function box(q, i, f) { return q.push === i && q.k ? mix(q.cf, q.ct, q.k / R.N, f) : f(q.crates[i]); }
  function move() {
    var m = want(); if (m === '.') m = null; prev = s; s = R.step(L, s, m); if (tapped && s.k === 1 && prev.k) tapped = null; $('n1').firstElementChild.textContent = clock();
    if (s.k && s.to !== s.p) { var df = s.to - s.p; sam.face = TURN[df === 1 ? 'r' : df === -1 ? 'l' : df > 0 ? 'd' : 'u']; } else if (m && !s.k && !prev.k) sam.face = TURN[m];
    if (s.k === 2 || s.k === 6) K.noise({ f: 240 + Math.random() * 60, d: 0.05, v: 0.16 }); if (s.push >= 0 && s.k === 1) K.noise({ f: 180, f2: 320, d: 0.32, v: 0.4, q: 0.7 });
    if (plates.some(function (p) { return R.phase(L, s, p.i) === R.UP; })) K.noise({ f: 3200, f2: 1800, d: 0.06, v: 0.16, q: 2 });
    s.gates.forEach(function (v, i) { if (v === 1) K.tone({ f: 420, f2: 1100, d: R.CHARGE / R.HZ, v: 0.14, type: 'sawtooth' }); }); s.fired.forEach(function (i) { gates[i].flash = 1; K.tone({ f: 1500, f2: 180, d: 0.25, v: 0.3, type: 'sawtooth' }); shake = 0.4; });
    var x = where(s, px), z = where(s, pz);
    if (s.got && !prev.got) { chips.burst(x, 0.8, z, 24, C.amber, 5); [523, 784].forEach(function (f, i) { K.tone({ f: f, d: 0.2, v: 0.18, at: i * 0.09 }); }); hud(); }
    if (s.dead) { dead = 0.001; shake = 0.8; chips.burst(x, 1, z, 26, C.red, 6); K.noise({ f: 400, f2: 70, d: 0.5, v: 0.8, q: 0.4 }); if (live) K.pop(K.t('t.' + s.dead)); }
    if (s.won) { won = 0.001; [523, 659, 784, 1047].forEach(function (f, i) { K.tone({ f: f, d: 0.3, v: 0.18, at: i * 0.09 }); }); }
  }
  function tick(dt) {
    chips.step(dt); shake = Math.max(0, shake - dt * 2.4); gates.forEach(function (g) { g.flash = Math.max(0, g.flash - dt * 4); }); if (!s || (!live && !demo)) return;
    if (dead) { dead += dt; if (dead > 1.15) { if (demo) return idle(); tries++; start(); } return; } if (won) { won += dt; if (won > 0.9) { if (demo) return idle(); if (live) { live = false; var b = K.best('traprun3', +clock(), true); K.result(K.t('t.win'), [[clock(), 't.sec', 1], [tries, 't.tries'], [b.value, b.isNew ? 'k.new' : 'k.best']]); } } return; }
    acc += dt; while (acc >= STEP && !dead && !won) { acc -= STEP; move(); } if (dead || won) acc = STEP;
  }
  function draw(time) {
    if (!s) return; var k = Math.min(1, acc / STEP), x = K.lerp(where(prev, px), where(s, px), k), z = K.lerp(where(prev, pz), where(s, pz), k), far = Math.hypot(x - ox, z - oz), mv = far > 0.0001 && far < 1, now = s.t - 1 + k; ox = x; oz = z; still = mv ? 0 : still + 1; if (mv) walk += far * 2.6;
    var df = Math.atan2(Math.sin(sam.face - face), Math.cos(sam.face - face)); face += df * 0.4;
    sam.position.set(x, 0.02, z); sam.show(cam, dead > 0.12 ? { lie: 1 } : dead ? { hurt: 1, flash: 1 } : still < 3 ? { walk: walk, speed: 1 } : {}); var fx = Math.sin(face), fz = Math.cos(face);
    load.visible = s.got && !dead; load.position.set(x + fx * 0.3, 1.25 + (won ? 0.2 : 0), z + fz * 0.3); load.rotation.y = face; goods.visible = goods.ring.visible = !s.got; goods.position.y = 0.42 + Math.sin(time * 3) * 0.05;
    crates.forEach(function (c, i) { c.position.x = K.lerp(box(prev, i, px), box(s, i, px), k); c.position.z = K.lerp(box(prev, i, pz), box(s, i, pz), k); });
    plates.forEach(function (p) { var f = s.crates.indexOf(p.i) >= 0 ? 0 : (now + L.spike[p.i] + R.LOOP) % R.LOOP, w = K.clamp((f - R.WARN) / (R.UP - R.WARN), 0, 1), h = f < 3 ? (p.h || 0) * 0.6 : f < R.WARN ? 0 : f < R.UP ? w * 0.16 : Math.min(1, 0.16 + (f - R.UP) * 0.6); p.h = h; p.sp.visible = h > 0.02; p.sp.scale.y = Math.max(0.01, h); p.tips.visible = w > 0 && f < R.UP; p.tips.scale.set(0.5 + w * 0.6, 1, 0.5 + w * 0.6); p.tips.position.y = h * 0.7; });
    L.gates.forEach(function (q, i) { var g = gates[i], v = s.gates[i], line = R.ray(L, s, q), n = line.length * G, hot = g.flash > 0, w = hot ? 0.34 * g.flash + 0.06 : v > 0 ? 0.05 + 0.13 * v / R.CHARGE + Math.sin(time * 40) * 0.015 : 0.055; g.eye.material = K.box(1, 1, 1, v > 0 ? C.red : v < 0 ? C.dark : C.blue, v > 0 ? C.redSide : v < 0 ? C.deep : C.blueSide).material; g.beam.material = [0, 1, 2, 3, 4, 5].map(function () { return K.mat(hot ? '#fff1c2' : v > 0 ? C.red : '#7fb4e0'); }); g.beam.visible = n > 0 && (hot || v >= 0); g.beam.scale.set(q.d[0] ? n : w, w, q.d[1] ? n : w); g.beam.position.set(px(q.i) + q.d[0] * (G / 2 + n / 2), 0.6, pz(q.i) + q.d[1] * (G / 2 + n / 2)); });
    var port = cam.aspect < 1, W = L.w * G, H = L.h * G, D = port ? Math.max(W * 1.06 / cam.aspect, H * 1.6) + 3 : Math.max(W * 1.1 * Math.max(1, 1.6 / cam.aspect), H * 1.7, 14) + 3; cx += (x - cx) * 0.12; cam.position.set(cx * (port ? 0.06 : 0.16) + (Math.random() - 0.5) * shake * 0.3, D * 0.8, D * 0.62 + (port ? 3 : 0.6)); cam.lookAt(cx * (port ? 0.06 : 0.16), 0, port ? 2.4 : 0.5); world.look(cam);
  }
  function press(d) { if (!live) return; tapped = d; order = order.filter(function (q) { return q !== d; }); order.push(d); held[d] = 1; } function lift(d) { order = order.filter(function (q) { return q !== d; }); held[d] = 0; }
  var MAP = { w: 'u', arrowup: 'u', d: 'r', arrowright: 'r', s: 'd', arrowdown: 'd', a: 'l', arrowleft: 'l' };
  addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (!live) return; if (k === 'r') { tries++; start(); } else if (MAP[k]) { e.preventDefault(); if (!e.repeat) press(MAP[k]); } }); addEventListener('keyup', function (e) { var d = MAP[e.key.toLowerCase()]; if (d) lift(d); }); addEventListener('blur', function () { order = []; });
  [['ku', 'u'], ['kr', 'r'], ['kd', 'd'], ['kl', 'l']].forEach(function (q) { var b = $(q[0]); b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} press(q[1]); }); ['pointerup', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { lift(q[1]); }); }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); }); $('kz').onclick = function () { tries++; start(); };
  function begin() { K.opened(); demo = false; live = true; tries = 1; order = []; build(); } $('go').onclick = $('again').onclick = begin; document.addEventListener('kit:lang', function () { if (s) hud(); });
  var PATH = 'urrrrllddddrrdududrrrrruurddllllllulluuuulld';
  function idle() { demo = true; plan = PATH.split(''); build(); }
  K.shell(); idle(); K.run(st, tick, draw); window.__demo = { S: function () { return s; }, begin: begin, auto: function (p) { demo = false; start(); plan = (p || PATH).split(''); want = function () { return s.k ? null : plan.shift() || null; }; }, at: function () { return [ox, oz]; } };
})();
