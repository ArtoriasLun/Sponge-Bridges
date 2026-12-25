/* Range: one pistol, three cameras, 45 seconds, and the same targets in the same order every time.
   Behind and through the eyes: the mouse turns the view and the cross stays in the middle of the screen. Hold the right button to raise the gun:
   a ring then rides the unsteady hand, and that ring is where the round goes. From above: a ring under the mouse, and with the gun raised a dashed
   line from the muzzle between two edges that show the real spread. */
(function () {
  'use strict';
  var T = THREE, K = KIT, C = K.C, $ = function (i) { return document.getElementById(i); }, DEG = Math.PI / 180;
  K.addWords({
    en: { 'r.title': 'Range', 'r.k0': 'fire', 'r.ka': 'raise the gun', 'r.lmb': 'Left', 'r.rmb': 'Right', 'r.k1': 'move', 'r.k2': 'reload', 'r.k3': 'view', 'r.k4': 'Drag to look, hold Aim to steady', 'r.v0': 'Above', 'r.v1': 'Behind', 'r.v2': 'Eyes', 'r.left': 'Step left', 'r.right': 'Step right', 'r.reload': 'Reload', 'r.fire': 'Fire', 'r.aim': 'Aim', 'r.time': 'Time', 'r.points': 'points', 'r.hit': 'accuracy', 'r.end': 'Not enough', 'r.won': 'Range cleared', 'r.goal': 'Drop @N targets in @T seconds, @A% accuracy. Blue ones are friends', 'r.down': 'down', 'r.tries': 'tries', 'r.sec': 'seconds left', 'r.no': 'Not that one', 'r.head': 'Head', 'r.paused': 'Click to go on' },
    zh: { 'r.title': '射击靶场', 'r.k0': '开火', 'r.ka': '举枪瞄准', 'r.lmb': '左键', 'r.rmb': '右键', 'r.k1': '左右移动', 'r.k2': '换弹', 'r.k3': '视角', 'r.k4': '拖动画面转视角，按住瞄准更稳', 'r.v0': '俯视', 'r.v1': '身后', 'r.v2': '第一人称', 'r.left': '左移', 'r.right': '右移', 'r.reload': '换弹', 'r.fire': '开火', 'r.aim': '瞄准', 'r.time': '剩余', 'r.points': '分', 'r.hit': '命中率', 'r.end': '没过关', 'r.won': '过关', 'r.goal': '@T 秒内打倒 @N 个靶，命中率 @A% 以上，别打蓝色的', 'r.down': '个打倒', 'r.tries': '次尝试', 'r.sec': '秒剩余', 'r.no': '打错人了', 'r.head': '爆头', 'r.paused': '点画面继续' }
  });
  var st = K.Stage($('cv'), 50, 270), scene = st.scene, cam = st.cam; cam.rotation.order = 'YXZ';
  var world = K.World(scene, { seed: 12, cover: 0.4 }); world.dirt(0, -14, 14.4, 40);
  [-1, 1].forEach(function (s) { for (var f = 0; f < 14; f++) { scene.add(K.at(K.box(0.22, 1.5, 0.22, C.wood, C.woodSide), s * 7.8, 0.75, 3 - f * 3)); if (f < 13) scene.add(K.at(K.box(0.1, 0.2, 3, C.wood, C.woodSide), s * 7.8, 1.25, 1.5 - f * 3), K.at(K.box(0.1, 0.2, 3, C.wood, C.woodSide), s * 7.8, 0.7, 1.5 - f * 3)); if (f % 2) world.plant(f % 4 > 1 ? 'pine' : 'tree', s * (13 + (f * 7) % 9), 2 - f * 4, 1 + (f % 3) * 0.2); } for (var i = 0; i < 5; i++) scene.add(K.at(K.box(1.2, 0.9 + (i % 3) * 0.5, 1.2, i % 2 ? C.dark : C.amber, i % 2 ? C.deep : C.amberSide), s * (6.8 - (i % 2) * 0.5), 0.45 + (i % 3) * 0.25, -5 - i * 6)); });
  for (var h = 0; h < 4; h++) scene.add(K.at(K.box(4.1, 3.2, 1.2, h % 2 ? C.wood : '#b98a58', C.woodSide), -6.15 + h * 4.1, 1.6, -34)); scene.add(K.at(K.box(11, 0.8, 0.5, C.wood, C.woodSide), 0, 0.4, -1.5));
  var man = K.Person(FIG.LOOKS.cop), flash = new T.Mesh(new T.CircleGeometry(0.16, 6), K.mat(C.amber)); scene.add(man, flash); flash.visible = false;
  var tracer = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#ffe9a8' })); tracer.frustumCulled = false; scene.add(tracer);
  var chips = K.Chips(scene, 160), ray = new T.Raycaster(), R = K.rng(3), hair = $('hair'), hg = hair.getContext('2d');

  function target(kind, x, z, life) {
    var g = new T.Group(), f = kind === 'friend', c = f ? C.blue : C.white, s = f ? C.blueSide : C.side, b = K.box(0.8, 1.05, 0.12, c, s), h = K.box(0.36, 0.36, 0.12, c, s); b.position.y = 1.02; h.position.y = 1.74; b.part = 1; h.part = 2; g.add(b, h, K.at(K.box(0.1, 0.5, 0.1, C.dark, C.deep, true), 0, 0.25, 0));
    if (!f) { g.add(K.at(K.box(0.4, 0.4, 0.13, C.red, C.redSide, true), 0, 1.1, 0.02), K.at(K.box(0.16, 0.16, 0.14, C.white, C.side, true), 0, 1.1, 0.03)); }
    g.position.set(x, 0, z); g.kind = kind; g.t = 0; g.x0 = x; g.life = life; g.hits = [b, h]; g.hp = kind === 'plain' || kind === 'slide' ? 2 : 1; b.host = h.host = g; if (kind === 'small') g.scale.setScalar(0.66); g.rotation.x = -1.5; scene.add(g); return g;
  }

  var GOAL = 42, LIMIT = 45, SHARP = 60, tries = 0, PLAN = []; K.goal('r.goal', { N: GOAL, T: LIMIT, A: SHARP });
  (function () { var q = K.rng(41), t = 0.4, last = []; while (t < LIMIT - 1) { var k = q(), kind = k < 0.16 ? 'friend' : k < 0.36 && t > 7 ? 'small' : k < 0.66 ? 'slide' : 'plain', x, z, n = 0; do { x = (q() * 2 - 1) * 6; z = -7 - q() * 19; } while (n++ < 12 && last.some(function (o) { return Math.abs(o[0] - x) < 1.5 && Math.abs(o[1] - z) < 5; })); last = last.concat([[x, z]]).slice(-5); PLAN.push([t, kind, x, z, kind === 'friend' ? 2.4 : 2 + q()]); t += Math.max(0.62, 1.15 - t * 0.02); } })();
  /* the pistol, in degrees and seconds */
  var GUN = { hip: 1.5, hipMax: 3.5, grow: 0.4, hold: 0.1, back: 0.3, move: 3, raise: 0.2, settle: 0.8, jolt: 0.2, up: 1.2, side: 0.25, wait: 0.08, home: 0.25, every: 0.14, mag: 12, load: 1.1 };
  var VIEWS = [{ fov: 34 }, { fov: 70, kick: 0.65 }, { fov: 75, kick: 1 }];
  var S, view = 1, held = { l: 0, r: 0, a: 0, f: 0 }, mouse = { x: 0, y: 0 }, V = new T.Vector3(), Q = new T.Vector3(), W = new T.Vector3(), fine = matchMedia('(pointer: fine)').matches, lock = 0, padAim = 0, padMove = 0; /* lock: 0 asked for it, 1 have it, 2 lost it, -1 cannot have it (the pointer's place on screen steers instead) */
  function reset(demo) { if (S) S.t.forEach(function (g) { scene.remove(g); }); S = { on: !demo, demo: demo, time: LIMIT, x: 0, vx: 0, t: [], next: 0, pts: 0, shots: 0, hits: 0, ammo: GUN.mag, load: 0, cool: 0, walk: 0, seen: 0, yaw: 0, pitch: 0, recP: 0, recY: 0, qP: 0, qY: 0, since: 9, retP: 0, retY: 0, bloom: 0, moving: 0, up: 0, shake: 1, arm: 1, phase: R() * 40, sl: 0, su: 0, kick: 0, punch: 0, tdx: 0, tdz: 0, mark: null, gx: 0, gz: -10 }; }
  function setView(v) { view = v; if (S) { S.yaw = K.clamp(S.yaw, -60, 60); } document.querySelectorAll('#views button').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === v); }); if (S && S.on) grab(); }
  function grab() { if (!fine || !S.on) return; if (view === 0) { if (document.pointerLockElement) document.exitPointerLock(); return; } if (document.pointerLockElement === $('cv')) return; function no() { if (lock === 0) lock = -1; } if (!$('cv').requestPointerLock) return no(); try { var p = $('cv').requestPointerLock(); if (p && p.catch) p.catch(no); } catch (e) { no(); } }
  document.addEventListener('pointerlockerror', function () { if (lock === 0) lock = -1; });
  document.addEventListener('pointerlockchange', function () { if (document.pointerLockElement === $('cv')) lock = 1; else if (lock === 1) lock = 2; });
  function paused() { return S.on && view !== 0 && lock === 2; }
  function reload() { if (S.load || S.ammo === GUN.mag) return; S.load = GUN.load; K.noise({ f: 1800, d: 0.05, v: 0.3 }); K.noise({ f: 900, d: 0.07, v: 0.4, at: 0.75 }); }

  /* half angle of the cone the round is taken in: hip spread and what rapid fire added, closing as the gun comes up; plus walking, plus a hand not settled yet */
  function spread() { var hip = Math.min(GUN.hipMax, GUN.hip + S.bloom), core = hip * (1 - S.up); return core + GUN.move * S.moving * (1 - 0.75 * S.up) + S.up * S.shake * GUN.hip * 0.8; }
  function muzzle(v) { if (view === 2) return v.set(0.17, -0.2, -0.6).applyMatrix4(cam.matrixWorld); var a = view === 0 ? S.face || 0 : S.yaw * DEG; return v.set(S.x + Math.cos(a) * 0.2 - Math.sin(a) * 0.55, 1.3, -Math.sin(a) * 0.2 - Math.cos(a) * 0.55); }
  function mark(kind, k, p) { S.mark = { k: kind, s: k, t: 0, d: kind === 2 ? 0.45 : kind === 1 ? 0.26 : 0.2, pop: S.mark && kind < 2 ? 1.15 : kind === 1 ? 1.45 : 1.3, p: p }; }
  function fire() {
    if (!S.on || S.load || S.cool > 0 || paused()) return; if (!S.ammo) { K.noise({ f: 2600, d: 0.03, v: 0.3 }); reload(); return; }
    var half = spread() * DEG, an = R() * 6.283, rad = Math.sqrt(R()), u = Math.cos(an) * rad * half, w = Math.sin(an) * rad * half, meshes = [], from; S.t.forEach(function (g) { if (!g.dead) meshes = meshes.concat(g.hits); }); cam.updateMatrixWorld();
    if (view === 0) { muzzle(V); from = V.clone(); Q.set(S.gx - V.x, 0, S.gz - V.z).normalize(); var t = Math.atan2(Q.x, -Q.z) + (S.up ? S.sl * DEG * -1 : 0) + (R() * 2 - 1) * half; Q.set(Math.sin(t), 0, -Math.cos(t)); V.y = 1.15; ray.set(V, Q); S.tdx = -Q.x * 0.22; S.tdz = -Q.z * 0.22; }
    else { Q.set(Math.tan(u - S.sl * DEG), Math.tan(w + S.su * DEG), -1).applyQuaternion(cam.quaternion).normalize(); ray.set(cam.position, Q); from = muzzle(W).clone(); }
    var h = ray.intersectObjects(meshes, false)[0], end = h ? h.point.clone() : ray.ray.origin.clone().addScaledVector(ray.ray.direction, 34); if (end.y < 0.02 && view !== 0) { var o = ray.ray.origin, k = o.y / (o.y - end.y); end.lerpVectors(o, end, k); }
    var a = tracer.geometry.attributes.position; a.setXYZ(0, from.x, from.y, from.z); a.setXYZ(1, end.x, end.y, end.z); a.needsUpdate = true;
    S.ammo--; S.shots++; S.cool = GUN.every; S.seen = 0.05; S.kick = 1; S.punch = 1; S.bloom = Math.min(S.bloom + GUN.grow * (1 - S.up), GUN.hipMax - GUN.hip); S.shake = Math.min(1, S.shake + GUN.jolt); S.since = 0; S.retP = S.retY = 0; if (view) { S.qP += GUN.up * VIEWS[view].kick; S.qY += (R() * 2 - 1) * GUN.side * VIEWS[view].kick; }
    K.noise({ f: 1700, f2: 190, d: 0.17, v: 0.9, q: 0.35 }); K.noise({ f: 5200, f2: 2600, d: 0.03, v: 0.35, q: 0.6 }); K.tone({ f: 150, f2: 42, d: 0.13, v: 0.42, type: 'square' });
    if (!h) { chips.burst(end.x, Math.max(0.1, end.y), end.z, 6, C.woodSide, 2.4); return; }
    var g = h.object.host, head = h.object.part === 2; S.hits++; g.hp -= head ? 2 : 1; g.jolt = 1; chips.burst(end.x, end.y, end.z, 14, g.kind === 'friend' ? C.blue : C.amber, 5);
    if (g.kind === 'friend') { g.dead = 0.001; S.pts = Math.max(0, S.pts - 3); K.pop(K.t('r.no') + '  −3'); K.tone({ f: 200, f2: 120, d: 0.3, v: 0.25, type: 'square' }); return; }
    if (g.hp > 0) { mark(0, 0.5, end); K.tone({ f: 820, f2: 760, d: 0.06, v: 0.22 }); return; }
    g.dead = 0.001; S.pts++; mark(2, 1, end); K.tone({ f: 150, f2: 70, d: 0.2, v: 0.4 }); if (head) { K.tone({ f: 1660, d: 0.22, v: 0.2 }); K.tone({ f: 2490, d: 0.14, v: 0.08 }); } if (head) K.pop(K.t('r.head'));
  }
  function toward(v, to, step) { return v < to ? Math.min(to, v + step) : Math.max(to, v - step); }
  function look(dx, dy) { var k = 0.1 * (1 - 0.3 * S.up); S.yaw = K.clamp(S.yaw - dx * k, -60, 60); var down = dy * k; if (down > 0 && S.recP > 0) { var eat = Math.min(S.recP, down); S.recP -= eat; down -= eat; } S.pitch = K.clamp(S.pitch - down, -40, 32); }
  function pad(dt) {
    var g = navigator.getGamepads ? [].slice.call(navigator.getGamepads()).filter(Boolean)[0] : null; padAim = padMove = 0; if (!g || !S.on) return; function b(i) { return g.buttons[i] && g.buttons[i].value > 0.3; } function ax(v) { var m = Math.abs(v); return m < 0.12 ? 0 : Math.sign(v) * Math.pow((Math.min(m, 0.98) - 0.12) / 0.86, 1.8); }
    padMove = Math.abs(g.axes[0]) > 0.2 ? g.axes[0] : 0; padAim = b(6) ? 1 : 0; var x = ax(g.axes[2] || 0), y = ax(g.axes[3] || 0); if (view === 0) { mouse.x = K.clamp(mouse.x + x * dt * 1.3, -1, 1); mouse.y = K.clamp(mouse.y - y * dt * 1.6, -1, 1); } else if (x || y) { var k = 10 * dt; look(x * 200 * k, y * 130 * k); if (lock === 2) lock = 0; }
    var f = b(7), r = b(3), v = b(5); if (f && !S.pf) fire(); if (r && !S.pr) reload(); if (v && !S.pv) setView((view + 1) % 3); S.pf = f; S.pr = r; S.pv = v;
  }
  function tick(dt) {
    pad(dt); if (paused()) return;
    if (S.on) { S.time -= dt; var acc = S.shots ? Math.floor(S.hits / S.shots * 100) : 0, won = S.pts >= GOAL && acc >= SHARP; if (won || S.time <= 0) { S.on = false; S.won = won; if (document.pointerLockElement) document.exitPointerLock(); lock = 0; var sec = Math.max(0, S.time).toFixed(1); if (won) { var b = K.best('range3', +sec); K.result(K.t('r.won'), [[sec, 'r.sec', 1], [acc + '%', 'r.hit'], [tries, 'r.tries'], [(+b.value).toFixed(1), b.isNew ? 'k.new' : 'k.best']]); } else K.result(K.t('r.end'), [[S.pts + ' / ' + GOAL, 'r.down', S.pts < GOAL], [acc + '%', 'r.hit', acc < SHARP], [tries, 'r.tries']]); (won ? [523, 659, 784, 1047] : [520, 390, 300]).forEach(function (f, i) { K.tone({ f: f, d: 0.25, v: 0.2, at: i * 0.1 }); }); } }
    var aim = S.on && (held.a || padAim) && !S.load ? 1 : 0, inp = S.demo ? 0 : K.clamp(held.r - held.l + padMove, -1, 1);
    S.up = K.clamp(S.up + (aim ? dt / GUN.raise : -dt / (GUN.raise * 0.6)), 0, 1); S.vx = K.lerp(S.vx, inp * 4.2 * (1 - 0.5 * S.up), K.ease(14, dt)); S.x = K.clamp(S.x + S.vx * dt, -5, 5); S.walk += Math.abs(S.vx) * dt * 3; S.cool -= dt; S.seen -= dt; S.kick *= Math.exp(-dt / 0.05); S.punch *= Math.exp(-dt / 0.045); S.tdx *= Math.exp(-dt / 0.04); S.tdz *= Math.exp(-dt / 0.04); if (S.mark && (S.mark.t += dt) > S.mark.d) S.mark = null;
    var mv = K.clamp((Math.abs(S.vx) / 4.2 - 0.3) / 0.7, 0, 1); S.moving = K.lerp(S.moving, mv, K.ease(mv > S.moving ? 40 : 20, dt)); if (S.since > GUN.hold) S.bloom = Math.max(0, S.bloom - dt * (GUN.hipMax - GUN.hip) / GUN.back);
    /* steadier the longer the gun is up; the arm tires after a while */
    S.shake = S.up > 0.9 ? S.shake * Math.exp(-dt * 3 / GUN.settle) : Math.min(1, S.shake + dt / 0.3); S.arm = K.clamp(S.arm + (aim ? -dt / 60 : dt / 15), 0, 1); S.phase += dt * (1 + 0.5 * (1 - S.arm)); var amp = S.up * 0.42 * (1 + 1.5 * K.clamp((0.7 - S.arm) / 0.7, 0, 1)) * (1 + 0.6 * S.moving) + S.up * S.shake * 0.35, w = S.phase * 2.6;
    S.sl = amp * (0.6 * Math.sin(w * 0.41) + 0.4 * Math.sin(w * 1.13 + 1.3)); S.su = amp * 0.85 * (0.6 * Math.sin(w * 0.67 + 0.8) + 0.4 * Math.sin(w * 1.41 + 2.6));
    /* the view climbs with each shot, waits a moment, then comes back by itself; pulling down eats the climb first (see look) */
    var q = K.ease(38, dt), ap = S.qP * q, ay = S.qY * q; S.qP -= ap; S.qY -= ay; S.recP = Math.min(20, S.recP + ap); S.recY = K.clamp(S.recY + ay, -20, 20); S.since += dt; if (S.since > GUN.wait) { if (!S.retP) S.retP = (S.recP + S.qP) / GUN.home; if (!S.retY) S.retY = Math.abs(S.recY + S.qY) / GUN.home; S.recP = toward(S.recP, 0, S.retP * dt); S.recY = toward(S.recY, 0, S.retY * dt); }
    if (S.load) { S.load -= dt; if (S.load <= 0) { S.load = 0; S.ammo = GUN.mag; } }
    S.clock = (S.clock || 0) + dt; while (S.next < PLAN.length && S.clock >= PLAN[S.next][0]) { var q9 = PLAN[S.next++]; S.t.push(target(q9[1], q9[2], q9[3], q9[4])); } if (S.demo && S.next >= PLAN.length) { S.next = 0; S.clock = 0; }
    S.t = S.t.filter(function (g) { g.t += dt; g.jolt = Math.max(0, (g.jolt || 0) - dt * 7); if (g.dead) { g.dead += dt; g.rotation.x = Math.max(-1.5, g.rotation.x - dt * 9); if (g.dead > 0.4) { scene.remove(g); return false; } return true; } var life = g.life + 1.2, up = Math.min(g.t * 5, 1), down = K.clamp((life - g.t) * 5, 0, 1); g.rotation.x = -1.5 * (1 - Math.min(up, down)) - g.jolt * 0.22; if (g.kind === 'slide') g.position.x = K.clamp(g.x0 + Math.sin(g.t * 2) * 1.7, -7, 7); if (g.t > life) { scene.remove(g); return false; } return true; });
    chips.step(dt);
  }
  function aimAbove() { /* what the ring points at: a target under it, or the ground */ ray.setFromCamera({ x: mouse.x, y: mouse.y }, cam); var m = []; S.t.forEach(function (g) { if (!g.dead) m = m.concat(g.hits); }); var h = ray.intersectObjects(m, false)[0]; if (h) { S.gx = h.object.host.position.x; S.gz = h.object.host.position.z; } else { var o = ray.ray.origin, d = ray.ray.direction, k = d.y < -0.01 ? o.y / -d.y : 40; S.gx = o.x + d.x * k; S.gz = o.z + d.z * k; } S.face = Math.atan2(-(S.gx - S.x), -S.gz); }
  function draw(time, dt) {
    var v = VIEWS[view], port = cam.aspect < 1, e = S.up * S.up * (3 - 2 * S.up), snap = S.vk !== view; S.vk = view; man.position.set(S.x, 0, 0); man.visible = view !== 2;
    if (view === 0) { var tx = K.lerp(S.x * 0.4, S.gx * 0.3, 0.5 * e); S.cx = snap ? tx : K.lerp(S.cx, tx, K.ease(8, dt)); cam.position.set(S.cx + S.tdx, port ? 30 : 23, (port ? 13 : 9) + S.tdz); cam.fov = port ? 52 : v.fov; cam.updateProjectionMatrix(); cam.lookAt(S.cx + S.tdx, 0, (port ? -8 : -8.5) + S.tdz); cam.updateMatrixWorld(); aimAbove(); man.face = S.face; }
    else {
      var yaw = (S.yaw + (S.demo ? Math.sin(time * 0.3) * 9 : 0)) * DEG + S.recY * DEG, pit = (S.pitch + S.recP) * DEG, fov = (v.fov + (port ? 8 : 0)) * (1 - 0.1 * e) + (view === 2 ? 0.6 * S.punch * (1 - 0.4 * e) : 0); if (Math.abs(cam.fov - fov) > 0.001) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.rotation.set(pit, yaw, 0);
      if (view === 2) V.set(0, 0, 0.012 * S.punch); else V.set(K.lerp(0.72, 0.55, e), K.lerp(0.3, 0.42, e), K.lerp(port ? 4.4 : 3.6, port ? 2.9 : 2.2, e)); V.applyEuler(cam.rotation); cam.position.set(S.x + V.x, Math.max(0.3, 1.62 + V.y), V.z); cam.updateMatrixWorld(); man.face = S.yaw * DEG;
    }
    world.look(cam); man.show(cam, Math.abs(S.vx) > 1.2 ? { walk: S.walk, speed: 1 } : { aim: 1 }); tracer.visible = S.seen > 0; flash.visible = S.seen > 0.01; muzzle(V); flash.position.copy(V); flash.quaternion.copy(cam.quaternion); flash.rotation.z = time * 50; flash.scale.setScalar(view === 2 ? 0.55 : 1);
    cross(); if (S.on) { $('n1').textContent = S.pts + ' / ' + GOAL; $('n2').textContent = K.t('r.time') + ' ' + Math.ceil(S.time) + ' · ' + K.t('r.hit') + ' ' + (S.shots ? Math.floor(S.hits / S.shots * 100) + '%' : '–'); var am = $('ammo'); if (am.children.length !== GUN.mag) { am.textContent = ''; for (var i = 0; i < GUN.mag; i++) am.appendChild(document.createElement('i')); } for (i = 0; i < GUN.mag; i++) am.children[i].className = i < S.ammo ? '' : 'o'; $('hold').hidden = !paused(); }
  }

  /* ---- the crosshair, drawn sharp over the pixel picture ---- */
  var INK = 'rgba(243,247,250,.92)', GLOW = 'rgba(127,220,255,.28)', RED = '#ff2a2a', px = 1, HW = 0, HH = 0;
  function sizeHair() { var d = Math.min(devicePixelRatio || 1, 2); HW = innerWidth; HH = innerHeight; hair.width = HW * d; hair.height = HH * d; hg.setTransform(d, 0, 0, d, 0, 0); px = K.clamp(HH / 720, 1, 1.8); } addEventListener('resize', sizeHair); sizeHair();
  function bar(x, y, w, h) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); hg.fillStyle = 'rgba(8,14,20,.45)'; hg.fillRect(x - 1, y - 1, w + 2, h + 2); hg.fillStyle = GLOW; hg.fillRect(x - 2, y - 2, w + 4, h + 4); hg.fillStyle = INK; hg.fillRect(x, y, w, h); }
  function ring(x, y, r, w) { hg.beginPath(); hg.arc(x, y, r, 0, 6.2832); hg.strokeStyle = 'rgba(8,14,20,.45)'; hg.lineWidth = w + 2; hg.stroke(); hg.strokeStyle = GLOW; hg.lineWidth = w + 4; hg.stroke(); hg.strokeStyle = INK; hg.lineWidth = w; hg.stroke(); }
  function dot2(x, y, r) { hg.beginPath(); hg.arc(x, y, r, 0, 6.2832); hg.fillStyle = INK; hg.fill(); }
  function screen(v) { v.project(cam); return [(v.x + 1) / 2 * HW, (1 - v.y) / 2 * HH, v.z < 1]; }
  function marks(x, y, clear) { /* four diagonal arms: white = hit, longer red closing in = down */
    var m = S.mark; if (!m) return; var q = m.t, out3 = function (t) { t = K.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }, r0, len, w, a = 1; if (m.k === 2) { r0 = 9 + 8 * (1 - out3(q / 0.06)); len = 16; w = 4; a = Math.min(K.clamp(q / 0.02, 0, 1), K.clamp((m.d - q) / 0.15, 0, 1)); } else { var pop = K.lerp(m.pop, 1, out3(q / 0.04)), h = m.d * 0.45, f = q > h ? (q - h) / (m.d - h) : 0; a = 1 - f; r0 = (8 + 2 * m.s) * pop + 3 * f * f; len = K.lerp(6, 12, m.s) * pop; w = 2 + m.s; }
    r0 = Math.max(r0 * px, clear); hg.save(); hg.translate(x, y); hg.globalAlpha = a; for (var i = 0; i < 4; i++) { hg.rotate(i ? Math.PI / 2 : Math.PI / 4); hg.fillStyle = 'rgba(0,0,0,.55)'; hg.fillRect(r0 - 1.5, -w * px / 2 - 1.5, len * px + 3, w * px + 3); hg.fillStyle = m.k === 2 ? RED : '#fff'; hg.fillRect(r0, -w * px / 2, len * px, w * px); } hg.restore();
  }
  function cross() {
    hg.clearRect(0, 0, HW, HH); if (!S.on && !window.__still) return; var cx = HW / 2, cy = HH / 2;
    if (view === 0) {
      var x = (mouse.x + 1) / 2 * HW, y = (1 - mouse.y) / 2 * HH;
      if (S.up > 0.05) { muzzle(V); var mx = V.x, my = V.y, mz = V.z, d = Math.hypot(S.gx - mx, S.gz - mz) || 1, base = Math.atan2(S.gx - mx, -(S.gz - mz)) - S.sl * DEG, far = Math.max(d, 26), half = spread() * DEG; function at(t, l) { var hgt = l < d ? K.lerp(my, 0.05, l / d) : 0.05; return screen(W.set(mx + Math.sin(t) * l, hgt, mz - Math.cos(t) * l)); }
        hg.globalAlpha = 0.75 * S.up; hg.strokeStyle = '#fff'; hg.lineWidth = 2 * px; for (var l = 0; l < far; l += 0.34) { var a = at(base, l), b = at(base, Math.min(far, l + 0.13)); if (!a[2]) break; hg.beginPath(); hg.moveTo(a[0], a[1]); hg.lineTo(b[0], b[1]); hg.stroke(); } hg.lineWidth = 1.5 * px; [-1, 1].forEach(function (s) { hg.beginPath(); for (var l = 0; l <= far; l += far / 12) { var p = at(base + s * half, l); hg[l ? 'lineTo' : 'moveTo'](p[0], p[1]); } hg.stroke(); }); hg.globalAlpha = 1; }
      ring(x, y, 13 * px, 2.4 * px); dot2(x, y, 2.4 * px); if (S.mark) { var p = screen(W.copy(S.mark.p)); if (Math.hypot(p[0] - x, p[1] - y) < 40 * px) marks(x, y, 17 * px); else marks(p[0], p[1], 0); } return;
    }
    var foc = HH / 2 / Math.tan(cam.fov * DEG / 2), gap = Math.max(Math.tan(spread() * DEG) * foc, 5 * px) + 6 * px * S.kick, len = Math.max(6 * px, 5), th = 2 * px, ds = Math.round(4 * px);
    if (S.up > 0.02) { hg.globalAlpha = S.up; ring(cx - Math.tan(S.sl * DEG) * foc, cy - Math.tan(S.su * DEG) * foc, 8 * px, 1.8 * px); hg.globalAlpha = 1; }
    bar(cx - ds / 2, cy - ds / 2, ds, ds); bar(cx - th / 2, cy - gap - len, th, len); bar(cx - th / 2, cy + gap, th, len); bar(cx - gap - len, cy - th / 2, len, th); bar(cx + gap, cy - th / 2, len, th); marks(cx, cy, 0);
  }

  /* ---- hands ---- */
  function place(e) { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; }
  var drag = null;
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') { if (drag && e.pointerId === drag.id) { if (view === 0) { place(e); mouse.y = K.clamp(mouse.y + 0.16, -1, 1); } else { look((e.clientX - drag.x) * 2.2, (e.clientY - drag.y) * 2.2); } drag.x = e.clientX; drag.y = e.clientY; } return; }
    if (view !== 0 && S.on) { if (lock === 1) look(K.clamp(e.movementX, -250, 250), K.clamp(e.movementY, -250, 250)); else if (lock === -1) { S.yaw = -(e.clientX / innerWidth * 2 - 1) * 42; S.pitch = -(e.clientY / innerHeight * 2 - 1) * 20; } } else place(e); });
  $('cv').addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (view === 0) place(e); return; } if (!S.on) return; if (paused() || (view !== 0 && lock === 0)) { var was = paused(); grab(); if (was) return; } if (view === 0) place(e); if (e.button === 0) fire(); if (e.button === 2) held.a = 1; });
  addEventListener('mousedown', function (e) { if (S.on && e.target === $('cv')) { if (e.button === 2) held.a = 1; else if (e.button === 0 && e.buttons !== 1) fire(); } });   /* the second button of a pair has no pointerdown of its own */
  addEventListener('mouseup', function (e) { if (e.button === 2) held.a = 0; }); addEventListener('pointerup', function (e) { if (drag && e.pointerId === drag.id) drag = null; }); $('cv').addEventListener('contextmenu', function (e) { e.preventDefault(); });
  addEventListener('keydown', function (e) { if (!S.on || e.repeat) return; var k = e.key.toLowerCase(); if (k === 'r') reload(); if (k === '1' || k === '2' || k === '3') setView(+k - 1); if (k === 'v') setView((view + 1) % 3); });
  document.querySelectorAll('#views button').forEach(function (b) { b.onclick = function () { setView(+b.dataset.v); b.blur(); }; }); $('rl').addEventListener('pointerdown', function (e) { e.preventDefault(); reload(); }); $('rf').addEventListener('pointerdown', function (e) { e.preventDefault(); fire(); }); $('ra').addEventListener('pointerdown', function (e) { e.preventDefault(); held.a = held.a ? 0 : 1; $('ra').classList.toggle('on', !!held.a); });
  K.keys({ a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r', shift: 'a' }, held, function () { return S.on; }); K.pads({ sl: 'l', sr: 'r' }, held);
  function begin() { K.opened(); tries++; reset(false); held.l = held.r = held.a = 0; $('ra').classList.remove('on'); lock = 0; setView(view); } $('go').onclick = $('again').onclick = begin; K.shell(); reset(true); setView(1); K.run(st, tick, draw);
  window.__demo = { S: function () { return S; }, begin: begin, draw: draw, plan: PLAN, goal: function (n, a) { GOAL = n; SHARP = a; }, reload: reload, gun: GUN, fire: fire, setView: setView, tick: tick, held: held, mouse: mouse, spread: spread, cam: cam, lock: function (v) { if (v != null) lock = v; return lock; }, aimAt: function (part) { var g = S.t.filter(function (g) { return !g.dead && g.kind !== 'friend' && g.t > 0.3; })[0]; if (!g) return null; var P = new T.Vector3(g.position.x, (part === 'head' ? 1.74 : 1.0) * g.scale.y, g.position.z), p = new T.Vector3(); for (var i = 0; i < 6; i++) { draw(0, 0.0001); if (view === 0) { p.copy(P).project(cam); mouse.x = p.x; mouse.y = p.y; } else { p.copy(P).sub(cam.position); S.yaw = Math.atan2(-p.x, -p.z) / DEG - S.recY; S.pitch = Math.atan2(p.y, Math.hypot(p.x, p.z)) / DEG - S.recP; } } draw(0, 0.0001); return [g.kind, mouse.x, mouse.y, S.yaw, S.pitch].join(' '); } };
})();
