/* Shared parts of the playable demos: language, sound, stage, white-model pieces, on-screen shell.
   Look: a small pixel picture scaled up. Flat boxes in a 3D scene, pixel people and plants standing in it, a painted backdrop.
   Nothing here is taken from the game: no lights, no shaders, no textures. The 3D demos need three.js (js/vendor), px-world.js and px-figure.js. Every demo page loads this first, then its own script. */
var KIT = (function () {
  'use strict';
  var T = window.THREE || {};

  /* ---------- language ---------- */
  var lang = '';
  try { lang = localStorage.getItem('sb_lang') || ''; } catch (e) {}
  if (lang !== 'en' && lang !== 'zh') lang = (navigator.language || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  var dict = { en: {}, zh: {} };
  function addWords(w) { for (var l in w) for (var k in w[l]) dict[l][k] = w[l][k]; }
  function t(k) { return dict[lang][k] != null ? dict[lang][k] : (dict.en[k] != null ? dict.en[k] : k); }
  function paintWords() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    document.querySelectorAll('[data-ta]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-ta'))); });
  }
  function setLang(l) { lang = l; try { localStorage.setItem('sb_lang', l); } catch (e) {} paintWords(); document.dispatchEvent(new CustomEvent('kit:lang')); }

  /* ---------- small maths ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(rate, dt) { return 1 - Math.exp(-rate * dt); }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- sound: synthesised, no files ---------- */
  var ac = null, master = null, muted = false, noiseBuf = null;
  try { muted = localStorage.getItem('sb_mute') === '1'; } catch (e) {}
  function audioOn() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function setMute(m) { muted = m; try { localStorage.setItem('sb_mute', m ? '1' : '0'); } catch (e) {} if (master) master.gain.setTargetAtTime(m ? 0 : 0.5, ac.currentTime, 0.03); }
  function env(g, at, o) { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(o.v || 0.25, at + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, at + o.d); }
  function noise(o) {
    if (!ac) return; var n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + (o.at || 0);
    n.buffer = noiseBuf; n.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, at); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, at + o.d); f.Q.value = o.q || 1;
    env(g, at, o); n.connect(f); f.connect(g); g.connect(master); n.start(at, Math.random() * 0.8); n.stop(at + o.d + 0.02);
  }
  function tone(o) {
    if (!ac) return; var s = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + (o.at || 0);
    s.type = o.type || 'triangle'; s.frequency.setValueAtTime(o.f, at); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, at + o.d);
    env(g, at, o); s.connect(g); g.connect(master); s.start(at); s.stop(at + o.d + 0.02);
  }
  /* A held voice (engine, wind): set(volume, frequency). */
  function hum(type) { if (!ac) return { set: function () {} }; var s = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); s.type = type || 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); return { set: function (v, fr) { g.gain.setTargetAtTime(v, ac.currentTime, 0.05); s.frequency.setTargetAtTime(fr, ac.currentTime, 0.05); } }; }

  /* ---------- palette ---------- */
  var C = { paper: '#bcd9e4', line: '#2d2a33', white: '#f5efdf', side: '#cbbf9f', dark: '#565b66', deep: '#3a3f4a', amber: '#ffb84a', amberSide: '#c9731f', red: '#e0533a', redSide: '#9c2f2a', blue: '#5fa0d8', blueSide: '#3a6b9c', green: '#8fc05a', greenSide: '#5f8f42', wood: '#a87a4c', woodSide: '#74502f' };
  var flat = {}; function mat(c) { return flat[c] || (flat[c] = new T.MeshBasicMaterial({ color: c })); }
  /* Drawn edges. A plain GL line is always one pixel wide, a hair at full resolution, so each edge is a thin strip facing the screen, a little thinner far away. */
  var inkMat = T.ShaderMaterial ? new T.ShaderMaterial({ fog: true, side: T.DoubleSide, uniforms: { ink: { value: new T.Color(C.line) }, res: { value: new T.Vector2(1, 1) }, wide: { value: 2 }, fogColor: { value: new T.Color() }, fogNear: { value: 1 }, fogFar: { value: 2 } },
    vertexShader: 'attribute vec3 other; attribute float edge; uniform vec2 res; uniform float wide;\n#include <fog_pars_vertex>\nvoid main(){ vec4 a = modelViewMatrix * vec4(position, 1.), b = modelViewMatrix * vec4(other, 1.); const float n = -.12; if (a.z > n && b.z < n) a = mix(a, b, (n - a.z) / (b.z - a.z)); else if (b.z > n && a.z < n) b = mix(b, a, (n - b.z) / (a.z - b.z)); vec4 mvPosition = a; a.xyz *= .997; vec4 p = projectionMatrix * a, q = projectionMatrix * b; vec2 d = q.xy / q.w * res - p.xy / p.w * res; float l = length(d); d = l > .001 ? d / l : vec2(1., 0.); float w = wide * clamp(15. / -mvPosition.z, .42, 1.25); p.xy += (vec2(-d.y, d.x) * edge - d * .6) * w / res * p.w; gl_Position = p;\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform vec3 ink;\n#include <fog_pars_fragment>\nvoid main(){ gl_FragColor = vec4(ink, 1.);\n#include <fog_fragment>\n}' }) : null;
  function strips(e) { var p = e.attributes.position, n = p.count / 2, a = [], b = [], s = [], ix = []; for (var i = 0; i < n; i++) { var A = [p.getX(i * 2), p.getY(i * 2), p.getZ(i * 2)], B = [p.getX(i * 2 + 1), p.getY(i * 2 + 1), p.getZ(i * 2 + 1)]; a.push.apply(a, A.concat(A, B, B)); b.push.apply(b, B.concat(B, A, A)); s.push(1, -1, 1, -1); var k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('other', new T.Float32BufferAttribute(b, 3)); g.setAttribute('edge', new T.Float32BufferAttribute(s, 1)); g.setIndex(ix); return g; }
  /* The drawn edges of a shape, to be added to its mesh. */
  function ink(e) { if (!e.strips) e.strips = strips(e); var m = new T.Mesh(e.strips, inkMat); m.raycast = function () {}; return m; }

  /* ---------- stage: drawn small, shown big ---------- */
  function Stage(canvas, fov, rows) {
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); r.outputEncoding = T.LinearEncoding; r.setClearColor(C.paper, 1);
    var st = { r: r, scene: new T.Scene(), cam: new T.PerspectiveCamera(fov || 50, 1, 0.1, 400), onsize: null, px: 3 }; st.scene.fog = new T.Fog(C.paper, 50, 130);
    /* Full screen resolution: the pixel look comes from the pictures on things, not from the screen. st.fine drops on slow machines. */
    canvas.style.imageRendering = 'auto'; st.fine = 1;
    st.size = function () { var w = innerWidth, h = innerHeight, q = Math.min(devicePixelRatio || 1, 2) * st.fine; r.setPixelRatio(q); r.setSize(w, h); inkMat.uniforms.res.value.set(w * q / 2, h * q / 2); inkMat.uniforms.wide.value = Math.max(0.6, Math.min(h, w * 1.3) / 780) * q; st.cam.aspect = w / h; if (st.onsize) st.onsize(w, h); st.cam.updateProjectionMatrix(); };
    addEventListener('resize', st.size); st.size(); return st;
  }
  /* hard pixels up close, no flicker far away */
  function soft(t) { t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; }
  function pixTex(c, rx, ry) { var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = rx ? T.LinearMipmapLinearFilter : T.NearestFilter; t.anisotropy = rx ? 8 : 1; t.generateMipmaps = !!rx; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; }
  /* Sky, mountains and hills on a ring round the camera; grass and dirt patterns; plants. Painted once by px-world.js. */
  function World(scene, o) {
    o = o || {}; var cv = document.createElement('canvas'), P = PX(cv, { size: { width: 760, height: 300 }, rows: 300, cols: 760, floor: 0.2 }); P.resize(); var w = P.warmStart(o.seed == null ? 12 : o.seed); w.cover = o.cover == null ? 0.34 : o.cover; w.rain = 0; w.wet = 0; w.puddle = 0; w.sun = 0.9; w.light = 1; w.haze = 0.08; w.wind = 0.1; var L = P.lighting(w); P.backdrop(w, L, o.shift || 300, 0); P.flush();
    var H = P.gy - 20, c = document.createElement('canvas'); c.width = P.W; c.height = H; c.getContext('2d').drawImage(cv, 0, 0); var t = pixTex(c); t.wrapS = T.MirroredRepeatWrapping; t.repeat.set(4, 1); var R = 180, hgt = R * 2 * Math.PI / 4 * H / P.W, ring = new T.Mesh(new T.CylinderGeometry(R, R, hgt, 40, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); ring.position.y = hgt / 2 - 9; ring.renderOrder = -10; ring.frustumCulled = false; ring.rotation.y = Math.PI / 4; scene.add(ring);
    var top = new T.Mesh(new T.CircleGeometry(R, 24), new T.MeshBasicMaterial({ color: '#' + new T.Color(L.top[0], L.top[1], L.top[2]).getHexString(), fog: false, side: T.DoubleSide })); top.rotation.x = Math.PI / 2; top.position.y = hgt - 11; top.renderOrder = -9; scene.add(top);
    var gt = pixTex(P.patch('grass', 2), 67, 67), g = new T.Mesh(new T.PlaneGeometry(800, 800), new T.MeshBasicMaterial({ map: gt, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.renderOrder = -2; g.position.y = -0.01; if (!o.bare) scene.add(g);
    var me = { P: P, ring: ring, ground: g, dirt: function (x, z, w2, d) { var m = new T.Mesh(new T.PlaneGeometry(w2, d), new T.MeshBasicMaterial({ map: pixTex(P.patch('dirt', 2), w2 / 12, d / 12), depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); m.renderOrder = -1; m.frustumCulled = false; scene.add(m); return m; },
      plant: function (kind, x, z, s) { var k = kind + ((Math.abs(x * 7 + z * 3) | 0) % 3), m; if (!cache[k]) { cache[k] = new T.MeshBasicMaterial({ map: soft(pixTex(P.plant(kind, 3 + (k.slice(-1) | 0) * 5))), alphaTest: 0.5, side: T.DoubleSide }); } m = new T.Mesh(cardG, cache[k]); m.scale.set(5 * s, 6 * s, 1); m.position.set(x, 0, z); scene.add(m); cards.push(m); return m; },
      look: function (cam) { ring.position.x = top.position.x = cam.position.x; ring.position.z = top.position.z = cam.position.z; cards.forEach(function (m) { m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z); }); } }; return me;
  }
  var cache = {}, cards = [], cardG = T.PlaneGeometry ? new T.PlaneGeometry(1, 1) : null; if (cardG) cardG.translate(0, 0.5, 0);
  /* Calls tick in small fixed-size bites and draw once per frame. */
  function run(st, tick, draw) { var last = 0, slow = 0, seen = 0, sum = 0, was = 0, done = false;
    /* too slow: draw a little coarser; if that did not help, go back and leave it */
    function pace(raw) { if (done || raw > 0.25) return; seen++; sum += raw; if (raw > 0.024) slow++; if (seen < 90) return; var mean = sum / seen; if (was && mean > was * 0.88) { st.fine = Math.min(1, st.fine / 0.7); done = true; st.size(); } else if (slow > 60 && st.fine > 0.55) { was = mean; st.fine *= 0.7; st.size(); } else done = true; seen = slow = sum = 0; }
    function loop(now) { requestAnimationFrame(loop); var raw = (now - last) / 1000; last = now; if (document.hidden) return; pace(raw); var dt = Math.min(raw, 0.05); if (!(dt > 0)) return; var n = Math.ceil(dt / 0.017); for (var i = 0; i < n; i++) tick(dt / n); draw(now / 1000, dt); st.r.render(st.scene, st.cam); } requestAnimationFrame(loop); }

  /* ---------- pieces ---------- */
  var boxG = T.BoxGeometry ? new T.BoxGeometry(1, 1, 1) : null, boxE = boxG ? new T.EdgesGeometry(boxG) : null;
  /* A box with drawn edges: front/top light, sides a shade darker (painted on, not lit). */
  function box(w, h, d, top, side, noEdge) { var a = mat(top || C.white), b = mat(side || C.side), m = new T.Mesh(boxG, [b, b, a, b, a, a]); m.scale.set(w, h, d); if (!noEdge) m.add(ink(boxE)); return m; }
  function at(m, x, y, z) { m.position.set(x, y, z); return m; }
  function blot(r) { var m = new T.Mesh(new T.CircleGeometry(r, 20), new T.MeshBasicMaterial({ color: C.dark, transparent: true, opacity: 0.2, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; return m; }
  function ring(r, w, c) { var m = new T.Mesh(new T.RingGeometry(r - w, r, 36), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m; }

  /* A pixel person standing in the 3D scene. face = heading in radians (0 looks along -Z). show(cam, {walk, speed, aim, swing, duck, hurt, lie}) picks the picture for the side you see. */
  function Person(spec, scale) {
    var c = FIG.sheet(spec), t = pixTex(c), U = (scale || 1) / 30, w = c.cw * U / (spec.k || 1), h = c.ch * U / (spec.k || 1), g = new T.PlaneGeometry(w, h); g.translate(0, h / 2 - (c.ch - c.feet) * U / (spec.k || 1), 0); t.repeat.set(1 / 8, 1 / 5);
    var m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: T.DoubleSide })), p = new T.Group(); p.add(m, blot(0.42 * (scale || 1) * (spec.bulk || 1))); p.card = m; p.face = 0; p.tall = 1.75 * (scale || 1);
    p.show = function (cam, o) { o = o || {}; var to = Math.atan2(cam.position.x - p.position.x, cam.position.z - p.position.z), d = Math.atan2(Math.sin(p.face - to), Math.cos(p.face - to)), v, flip = false, col, row; if (Math.abs(d) < 0.8) v = 1; else if (Math.abs(d) > 2.35) v = 2; else { v = 0; flip = d > 0; }
      if (o.lie) { row = 3; col = 7; } else if (o.hurt) { row = 3; col = v ? v : 6; } else if (o.swing != null) { row = 4; col = v * 2 + (o.swing ? 1 : 0); } else if (o.aim) { row = 3; col = 3 + v; } else if (o.duck) { row = 4; col = v === 2 ? 7 : 6; } else if (o.speed > 0.1) { row = v; col = Math.floor((o.walk || 0) / (Math.PI * 2) * 8 % 8); } else { row = 3; col = v; }
      t.offset.set(col / 8, 1 - (row + 1) / 5); m.scale.x = flip ? -1 : 1; m.rotation.y = to; m.material.color.setScalar(o.flash ? 2.2 : 1); p.view = v; p.flip = flip; };
    return p;
  }
  /* Short-lived square chips. */
  function Chips(scene, max) { var m = new T.InstancedMesh(boxG, new T.MeshBasicMaterial({ color: '#ffffff' }), max || 160), a = [], o = new T.Object3D(), cc = new T.Color(); m.frustumCulled = false; m.count = 0; scene.add(m);
    m.burst = function (x, y, z, n, c, v) { for (var i = 0; i < n && a.length < (max || 160); i++) a.push({ x: x, y: y, z: z, vx: (Math.random() - 0.5) * v, vy: Math.random() * v * 0.8, vz: (Math.random() - 0.5) * v, l: 0.4 + Math.random() * 0.5, s: 0.05 + Math.random() * 0.09, c: c }); };
    m.step = function (dt) { a = a.filter(function (p) { p.l -= dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(0.03, p.y + p.vy * dt); p.z += p.vz * dt; return p.l > 0; }); m.count = a.length; a.forEach(function (p, i) { o.position.set(p.x, p.y, p.z); o.rotation.set(p.l * 9, p.l * 7, 0); o.scale.setScalar(p.s * Math.min(1, p.l * 4)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, cc.set(p.c)); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }; m.wipe = function () { a = []; }; return m; }

  /* ---------- page shell ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function shell() {
    var bar = document.querySelector('.kbar'); if (!bar) return;
    var mu = el('button', 'kb'), lg = el('button', 'kb'); mu.type = lg.type = 'button';
    function paint() { lg.textContent = lang === 'zh' ? 'EN' : '中文'; mu.textContent = t(muted ? 'k.soundOff' : 'k.soundOn'); }
    lg.onclick = function () { setLang(lang === 'zh' ? 'en' : 'zh'); }; mu.onclick = function () { audioOn(); setMute(!muted); paint(); };
    document.addEventListener('kit:lang', paint); bar.appendChild(mu); bar.appendChild(lg); paint(); paintWords();
  }
  /* Hold-buttons for touch screens: pads({id: 'name'}, held). */
  function pads(map, held) { Object.keys(map).forEach(function (id) { var b = document.getElementById(id), k = map[id]; if (!b) return; b.addEventListener('pointerdown', function (e) { e.preventDefault(); held[k] = 1; try { b.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function () { held[k] = 0; }); }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); }); }
  function keys(map, held, live) { addEventListener('keydown', function (e) { var k = map[e.key.toLowerCase()]; if (k && live()) { held[k] = 1; e.preventDefault(); } }); addEventListener('keyup', function (e) { var k = map[e.key.toLowerCase()]; if (k) held[k] = 0; }); addEventListener('blur', function () { for (var k in held) held[k] = 0; }); }
  /* the pass line on the title card: fills @X in the words, in both languages */
  function goal(key, v) { ['en', 'zh'].forEach(function (l) { var w = dict[l]; w[key] = w[key].replace(/@([A-Z])/g, function (m, k) { return v[k]; }); }); }
  addWords({ en: { 'k.soundOn': 'Sound on', 'k.soundOff': 'Sound off', 'k.back': 'All samples', 'k.tag': 'Free sample from Sponge Bridges. Not the full game.', 'k.again': 'Play again', 'k.start': 'Play', 'k.steam': 'Full game on Steam', 'k.best': 'Best', 'k.new': 'New best', 'k.next': 'Next' }, zh: { 'k.soundOn': '声音 开', 'k.soundOff': '声音 关', 'k.back': '全部小样', 'k.tag': '《Sponge Bridges》免费试玩小样，不是完整游戏', 'k.again': '再来一次', 'k.start': '开始', 'k.steam': 'Steam 完整版', 'k.best': '最佳', 'k.new': '新纪录', 'k.next': '下一关' } });
  function best(key, v, lower) { var b = null; try { b = JSON.parse(localStorage.getItem('sb_best_' + key)); } catch (e) {} var is = v != null && (b == null || (lower ? v < b : v > b)); if (is) { try { localStorage.setItem('sb_best_' + key, JSON.stringify(v)); } catch (e) {} } return { value: is ? v : b, isNew: is && b != null }; }

  /* Result card: rows of [number, word key, highlighted]. */
  function result(title, rows) { var $ = function (i) { return document.getElementById(i); }, r = $('res'); $('why').textContent = title; r.textContent = ''; rows.forEach(function (x) { var d = el('div', x[2] ? 'hi' : ''); d.appendChild(el('b', '', String(x[0]))); d.appendChild(el('span', '', t(x[1]))); r.appendChild(d); }); ['hud', 'touch', 'views'].forEach(function (i) { if ($(i)) $(i).hidden = true; }); document.body.classList.remove('live'); $('end').hidden = false; $('again').focus({ preventScroll: true }); }
  function opened() { audioOn(); ['start', 'end'].forEach(function (i) { document.getElementById(i).hidden = true; }); ['hud', 'touch', 'views'].forEach(function (i) { var e = document.getElementById(i); if (e) e.hidden = false; }); document.body.classList.add('live'); if (document.activeElement) document.activeElement.blur(); }
  var popT = 0; function pop(txt) { var e = document.getElementById('pop'); e.textContent = txt; e.classList.add('on'); clearTimeout(popT); popT = setTimeout(function () { e.classList.remove('on'); }, 1000); }

  return { goal: goal, result: result, opened: opened, pop: pop, C: C, mat: mat, t: t, addWords: addWords, paintWords: paintWords, setLang: setLang, lang: function () { return lang; }, clamp: clamp, lerp: lerp, ease: ease, rng: rng, audioOn: audioOn, noise: noise, tone: tone, hum: hum, Stage: Stage, run: run, box: box, ink: ink, at: at, blot: blot, ring: ring, World: World, Person: Person, pixTex: pixTex, Chips: Chips, el: el, shell: shell, pads: pads, keys: keys, best: best };
})();
