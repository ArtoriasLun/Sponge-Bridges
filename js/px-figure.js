/* Pixel people, painted from a small description. FIG.sheet(spec) returns a canvas of 8 x 5 cells:
   row 0 side walk, 1 back walk, 2 front walk, 3 stand side/back/front, aim side/back/front, hurt, lying, 4 swing side x2, back x2, front x2, crouch back, crouch front. */
var FIG = (function () {
  'use strict';
  var CW = 56, CH = 64, FEET = 60, INK = '#23262f';
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }; return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).slice(1); }
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  var BASE = { skin: '#f0c39c', hair: '#4a3029', hairStyle: 'bob', hat: 'none', hatColor: '#2c3a55', face: 'none', top: '#ece6d6', legs: '#ece6d6', trim: '#8f8c86', boots: '#9a5f36', cut: 'suit', strap: '#7a4c2e', pads: '#e0b23c', back: 'none', backColor: '#4a4d58', weapon: 'none', eyes: INK, k: 1, bulk: 1 };
  var LOOKS = {
    courier: { pads: '#e0b23c', back: 'pack', weapon: 'fist' },
    cop: { hair: '#2b2623', hairStyle: 'short', hat: 'cap', hatColor: '#22304e', top: '#3a5078', legs: '#26314a', trim: '#d8b24a', boots: '#22242c', cut: 'jacket', strap: null, pads: null, weapon: 'gun' },
    ninja: { hair: '#1f1d24', hairStyle: 'short', hat: 'hood', hatColor: '#2c2a38', face: 'mask', top: '#35324a', legs: '#2a2838', trim: '#c0402f', boots: '#1f1d26', cut: 'jacket', strap: '#c0402f', pads: null, back: 'sword', weapon: 'blade' },
    producer: { hair: '#6b4a32', hairStyle: 'short', face: 'glasses', top: '#c8503c', legs: '#4a5670', trim: '#f3ead6', boots: '#e8e2d2', cut: 'jacket', strap: null, pads: null, back: 'pack', backColor: '#3d4a5c', weapon: 'tool' },
    naked: { hair: '#5a3b26', hairStyle: 'short', top: '#f0c39c', legs: '#e9edf0', trim: '#e9edf0', boots: '#f0c39c', cut: 'shorts', strap: null, pads: null, weapon: 'fist' },
    tar: { skin: '#3a3640', hair: '#2a2730', hairStyle: 'bald', top: '#3a3640', legs: '#322f39', trim: '#4c4754', boots: '#26232c', strap: null, pads: null, eyes: '#fff6d8', weapon: 'fist', slump: 1 },
    giant: { skin: '#33303a', hair: '#26232c', hairStyle: 'bald', top: '#33303a', legs: '#2b2831', trim: '#4a4552', boots: '#211f27', strap: null, pads: null, eyes: '#fff6d8', weapon: 'fist', k: 1.45, bulk: 1.55 }
  };
  function fill(spec) { var o = {}, k; for (k in BASE) o[k] = BASE[k]; for (k in spec) o[k] = spec[k]; return o; }

  function paint(spec, view, pose) {
    var s = fill(spec), k = s.k, b = s.bulk, W = Math.round(CW * k), H = Math.round(CH * k), g = new Array(W * H).fill(null), cx = W / 2, fy = FEET * k, ph = pose.ph || 0, sp = pose.speed || 0, duck = pose.duck ? 6 : 0;
    function set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && x < W - 1 && y > 0 && y < H - 1) g[y * W + x] = c; }
    function disc(x, y, r, c, dk) { for (var j = -Math.ceil(r); j <= r; j++) for (var i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) set(x + i, y + j, i * 0.7 + j * 0.45 > r * 0.42 ? (dk || shade(c, -0.24)) : c); }
    function limb(x0, y0, x1, y1, r0, r1, c, dk) { x0 = cx + x0 * k; x1 = cx + x1 * k; y0 = fy - y0 * k; y1 = fy - y1 * k; var n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4) + 1; for (var i = 0; i <= n; i++) { var q = i / n; disc(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, (r0 + (r1 - r0) * q) * k * b, c, dk); } }
    function rect(x, y, w, h, c, dk) { for (var j = 0; j < h * k; j++) for (var i = 0; i < w * k; i++) set(cx + x * k + i, fy - y * k + j, dk && i > w * k * 0.66 ? dk : c); }
    function line(x0, y0, x1, y1, c, w) { var n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k * 1.4) + 1; for (var i = 0; i <= n; i++) for (var j = 0; j < (w || 1) * k; j++) set(cx + (x0 + (x1 - x0) * i / n) * k, fy - (y0 + (y1 - y0) * i / n) * k + j, c); }
    var side = view === 'side', bk = view === 'back', bob = Math.abs(Math.cos(ph)) * 1.2 * sp, hip = 21 - duck * 0.8 + bob, sh = 36 - duck * 1.2 + bob - (s.slump ? 1.5 : 0), hd = 44 - duck * 1.35 + bob - (s.slump ? 3 : 0), lean = side ? (pose.lean || 0) + 1.6 * sp + (s.slump ? 2.5 : 0) + (pose.duck ? 2 : 0) : 0, short = s.cut === 'shorts';
    function boot(x, y, d) { if (short) { rect(x - 2, y + 2, 4 + (side ? 2 : 0), 2.4, s.boots, shade(s.boots, -0.2)); return; } rect(x - 2.6, y + 5, 5.2, 5.2, s.boots, shade(s.boots, -0.28)); if (side) rect(x + 1.4, y + 2.4, 3.2 * d, 2.6, s.boots, shade(s.boots, -0.28)); rect(x - 2.6, y + 5.4, 5.2, 1, shade(s.boots, 0.25)); }
    function leg(sd) {
      var c = s.legs, far = side && sd > 0, dk = shade(c, -0.24); if (far) { c = shade(c, -0.2); dk = shade(c, -0.2); }
      if (side) { var a = (0.62 * Math.sin(ph + (sd > 0 ? Math.PI : 0))) * sp, kn = 0.06 + sp * 0.9 * Math.max(0, Math.cos(ph + (sd > 0 ? Math.PI : 0))), L = hip / 2, x1 = Math.sin(a) * L + (pose.duck ? 4 : 0), y1 = hip - Math.cos(a) * L + (pose.duck ? 1 : 0), x2 = x1 + Math.sin(a - kn) * L - (pose.duck ? 4 : 0), y2 = Math.max(0, y1 - Math.cos(a - kn) * L); limb(0, hip, x1, y1, 2.9, 2.4, c, dk); if (short) { c = s.skin; dk = shade(c, -0.2); } limb(x1, y1, x2, y2 + 3, 2.2, 1.9, c, dk); boot(x2, y2, 1); }
      else { var lift = Math.max(0, Math.sin(ph + (sd > 0 ? Math.PI : 0))) * 4.5 * sp, x = sd * 3.3 * b; limb(x, hip, x + sd * 0.4, hip * 0.5 + lift * 0.6, 3, 2.5, c, dk); if (short) { c = s.skin; dk = shade(c, -0.2); } limb(x + sd * 0.4, hip * 0.5 + lift * 0.6, x + sd * 0.4, 3 + lift, 2.3, 2, c, dk); boot(x + sd * 0.4, lift, 1); }
    }
    function arm(sd, front) {
      var c = s.top, dk = shade(c, -0.24), x0, y0 = sh - 1.5, x1, y1, x2, y2; if (side && !front) { c = shade(c, -0.2); dk = shade(c, -0.2); }
      if (side) { x0 = lean * 0.9 + (front ? -0.6 : 0.8); if (pose.aim) { x1 = x0 + 5; y1 = y0 - 1.5; x2 = x0 + 11; y2 = y0 + 0.6; } else if (pose.carry) { x1 = x0 + 2.4; y1 = y0 - 6; x2 = x0 + 5.4; y2 = y0 - 1.6; } else if (pose.swing != null && front) { x1 = x0 + (pose.swing ? 5 : -3); y1 = y0 + (pose.swing ? -1 : 4); x2 = x0 + (pose.swing ? 11 : -5); y2 = y0 + (pose.swing ? -3 : 9); } else { var a = -0.75 * Math.sin(ph + (front ? 0 : Math.PI)) * sp + (s.slump ? 1.1 : 0.05), e = 0.18 + 0.75 * sp; x1 = x0 + Math.sin(a) * 7; y1 = y0 - Math.cos(a) * 7; x2 = x1 + Math.sin(a + e) * 6.5; y2 = y1 - Math.cos(a + e) * 6.5; } }
      else { x0 = sd * 7.4 * b; var up = bk ? 1 : -1; if (pose.aim) { x1 = sd * 7; y1 = y0 - 4; x2 = sd * 2.2 + 1.4; y2 = y0 - 1 - (bk ? -1 : 2); } else if (pose.swing != null && sd > 0) { x1 = x0 + 2; y1 = y0 + (pose.swing ? -3 : 4); x2 = x0 + (pose.swing ? -5 : 3); y2 = y0 + (pose.swing ? (bk ? 1 : -8) : 10); } else { var sw = Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * sp * 2.6 * up; x1 = x0 + sd * 1.4; y1 = y0 - 6.8; x2 = x0 + sd * 1.2; y2 = y0 - 13 + Math.abs(sw) * 0.9 + (s.slump ? 2 : 0); } }
      if (bk && pose.aim) { limb(x0, y0, x1, y1, 2.3, 2, c, dk); return; } limb(x0, y0, x1, y1, 2.3, 2.1, short ? s.skin : c, short ? shade(s.skin, -0.2) : dk); limb(x1, y1, x2, y2, 2, 1.7, short ? s.skin : c, short ? shade(s.skin, -0.2) : dk); if (!short) disc(cx + (x1 + (x2 - x1) * 0.72) * k, fy - (y1 + (y2 - y1) * 0.72) * k, 1.8 * k * b, s.trim); disc(cx + x2 * k, fy - y2 * k, 1.7 * k * b, s.skin);
      if (front || (!side && sd > 0)) weapon(x2, y2);
    }
    function weapon(x, y) {
      var steel = '#cfd6dc', gun = '#3b3f4a';
      if (s.weapon === 'gun' && (pose.aim || side)) { if (side) { if (pose.aim) { rect(x - 1, y + 2.4, 10, 2.2, gun, shade(gun, -0.3)); rect(x, y + 1, 2, 3.4, gun); } else rect(x - 1, y + 1, 2.4, 7, gun); } else if (!bk) { rect(x - 1.6, y + 1.8, 3.6, 3.6, gun); rect(x - 0.6, y + 0.8, 1.6, 1.6, INK); } else rect(x - 1, y + 4, 2.4, 4, gun); }
      if (s.weapon === 'blade' && (pose.swing != null || pose.aim)) { var a = side ? (pose.swing ? -0.35 : 2.2) : (pose.swing ? (bk ? 2.6 : -2.3) : 1.2); line(x, y, x + Math.cos(a) * 15, y + Math.sin(a) * 15, steel, 1.6); line(x, y, x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5, s.trim, 2); }
      if (s.weapon === 'tool' && pose.aim) rect(x - 1.5, y + 3, 5, 4, '#5fb8c9', '#3c8797');
    }
    function torso() {
      var c = s.top, dk = shade(c, -0.24), y, x, hw, top = sh + 2, bot = hip - (s.cut === 'jacket' ? 2 : 0);
      for (y = 0; y <= (top - bot) * k; y++) { var q = y / ((top - bot) * k), off = side ? lean * (1 - q) : 0; hw = (side ? 4.6 - q * 0.6 : (q < 0.1 ? 6 : 7) - Math.sin(q * 3) * 0.9 - q * 0.6) * k * b; for (x = -hw; x <= hw; x++) set(cx + off * k + x, fy - top * k + y, x > hw * 0.42 ? dk : c); }
      if (s.cut !== 'suit' && !short) rect((side ? -3.6 : -5.8) * b, bot + 2.4, (side ? 7.4 : 11.8) * b, 1.6, s.trim, shade(s.trim, -0.2)); if (s.cut === 'suit') { rect((side ? -3.8 : -5.8) * b, hip + 5.5, (side ? 7.6 : 11.8) * b, 1, s.trim); }
      if (!bk && !side && !short) line(0, sh + 1, 0, hip + 1, shade(c, -0.34), 1); if (!short && !bk) rect(side ? lean : -2.6, sh + 3, side ? 3 : 5.4, 1.6, shade(c, -0.12));
      if (s.strap) { if (side) line(lean - 2, sh + 1, 1.5, hip + 4, s.strap, 2); else line(bk ? -5.6 : 5.6, sh + 0.5, bk ? 5 : -5, hip + 3.5, s.strap, 2.2); } if (s.pads && !side) { rect(-5.6, sh + 2, 1.8, bk ? 3 : 8, s.pads); rect(4, sh + 2, 1.8, bk ? 3 : 8, s.pads); } else if (s.pads) rect(lean - 1.2, sh + 2.4, 2.2, 5, s.pads);
    }
    function pack() { if (s.back === 'pack') { var c = s.backColor, d = shade(c, -0.25); if (side) { rect(lean - 9.4, sh + 1.5, 6, 15, c, d); rect(lean - 9.4, sh - 3, 6, 1, shade(c, 0.2)); } else { rect(-6, sh + 2, 12, 15.5, c, d); rect(-6, sh - 2, 12, 1, shade(c, 0.22)); rect(-3.4, sh - 5, 6.8, 5.6, shade(c, 0.14), c); } } if (s.back === 'sword') { if (side) line(lean - 7, sh + 7, -3, hip + 2, '#6b2b26', 2); else line(-7, sh + 7, 6, hip + 1, '#6b2b26', 2.2); } }
    function head() {
      var hx = side ? lean * 1.25 + 1 : 0, r = 5.4, c = s.skin, d = shade(c, -0.18), X = cx + hx * k, Y = fy - hd * k, R = r * k * (1 + (b - 1) * 0.35), y, x;
      for (y = -R * 1.1; y <= R * 1.1; y++) for (x = -R; x <= R; x++) if ((x * x) / (R * R) + (y * y) / (R * R * 1.2) <= 1) set(X + x, Y + y, bk ? (s.hairStyle === 'bald' ? c : s.hair) : x > R * 0.5 ? d : c);
      rect(hx - 1.6, sh + 3.4, 3.2, 1.6, d);
      function hair(fn) { var h = s.hair, hl = shade(h, 0.2), hd2 = shade(h, -0.22); for (var y = -9 * k; y <= 9 * k; y++) for (var x = -8 * k; x <= 8 * k; x++) if (fn(x / k, y / k)) set(X + x, Y + y, y / k < -4.4 && x < 0 ? hl : x / k > 3 ? hd2 : h); }
      var cap = function (x, y) { return x * x / 36 + (y + 0.8) * (y + 0.8) / 45 <= 1; }, st = s.hairStyle;
      if (st !== 'bald') {
        if (side) hair(function (x, y) { if (st === 'mohawk') return Math.abs(x + 1) < 5 && y < -3.5 && y > -9 + Math.abs(x) * 0.3; var len = st === 'short' ? 1.5 : st === 'bob' ? 4.4 : st === 'bun' ? 1.5 : 8.6; return (cap(x, y) && (y < -2.6 + (x > 3 ? -0.8 : 0) || (x < -0.6 && y < len))) || (st !== 'short' && st !== 'bun' && x < -0.4 && x > -6.4 && y > 0 && y < len) || (st === 'bun' && (x + 6) * (x + 6) + (y + 3) * (y + 3) < 9); });
        else if (bk) hair(function (x, y) { if (st === 'mohawk') return Math.abs(x) < 1.8 && y < 4 && y > -9; var len = st === 'short' ? 3 : st === 'bob' ? 4.6 : st === 'bun' ? 3 : 9; return (cap(x, y) && y < len) || (st !== 'short' && st !== 'bun' && Math.abs(x) < 5.8 && y > 0 && y < len - (Math.abs(x) % 3 < 1 ? 0.8 : 0)) || (st === 'bun' && x * x + (y + 6.4) * (y + 6.4) < 9); });
        else hair(function (x, y) { if (st === 'mohawk') return Math.abs(x) < 1.8 && y < -3 && y > -9; var len = st === 'short' ? -1 : st === 'bob' ? 3.8 : st === 'bun' ? -1 : 8.6; return (cap(x, y) && y < -2.4 - (x > -1 && x < 1.5 ? 1 : 0)) || (Math.abs(x) > 4 && Math.abs(x) < 6.4 && y > -4 && y < len) || (st === 'bun' && x * x + (y + 7.6) * (y + 7.6) < 7); });
      }
      if (!bk) { var e = s.eyes; if (side) { set(X + 3 * k, Y, e); set(X + 3 * k, Y - 1, e); if (s.k > 1) { set(X + 3 * k + 1, Y, e); set(X + 3 * k + 1, Y - 1, e); } } else [-2, 2].forEach(function (q) { set(X + q * k, Y, e); set(X + q * k, Y - 1, e); if (s.k > 1) { set(X + q * k + 1, Y, e); set(X + q * k + 1, Y - 1, e); } }); }
      if (s.face === 'glasses' && !bk) { if (side) rect(hx + 1.6, hd + 1.6, 3.4, 2.8, '#bfe3ea', '#8cc0cc'); else { rect(-4, hd + 1.6, 3.2, 2.8, '#bfe3ea', '#8cc0cc'); rect(1, hd + 1.6, 3.2, 2.8, '#bfe3ea', '#8cc0cc'); rect(-1, hd + 0.8, 2, 1, INK); } }
      if (s.face === 'mask' && !bk) rect(side ? hx - 1 : -4.8, hd - 1.2, side ? 6 : 9.6, 4.8, s.hat === 'hood' ? s.hatColor : '#e8ecee', shade(s.hat === 'hood' ? s.hatColor : '#e8ecee', -0.2));
      if (s.face === 'beard' && !bk) rect(side ? hx + 0.4 : -4.2, hd - 2.4, side ? 4.8 : 8.4, 3.6, s.hair, shade(s.hair, -0.2));
      var hc = s.hatColor, h2 = shade(hc, -0.25);
      if (s.hat === 'cap') { rect(hx - 5.8, hd + 8, 11.6, 4.4, hc, h2); rect(hx - 5.8, hd + 4.4, 11.6, 1.2, s.trim); if (side) rect(hx + 3.6, hd + 4, 5, 1.4, h2); else if (!bk) rect(-5, hd + 3.6, 10, 1.6, h2); }
      if (s.hat === 'beanie') { rect(hx - 5.8, hd + 7.6, 11.6, 4.6, hc, h2); rect(hx - 6, hd + 4, 12, 2, shade(hc, 0.2), hc); disc(X, Y - 8.4 * k, 1.8 * k, shade(hc, 0.3)); }
      if (s.hat === 'helmet') { for (y = -8; y < -0.5; y += 0.5) for (x = -6.6; x <= 6.6; x += 0.5) if (x * x / 44 + y * y / 58 <= 1) set(X + x * k, Y + y * k, x > 2.6 ? h2 : y < -5.5 ? shade(hc, 0.25) : hc); rect(hx - 6.8, hd + 0.8, 13.6, 1.4, h2); }
      if (s.hat === 'hood') { for (y = -8; y < 6; y += 0.5) for (x = -6.8; x <= 6.8; x += 0.5) { var inr = side ? (x > 0.6 && y > -3 && y < 3.4) : (!bk && Math.abs(x) < 4.4 && y > -3 && y < 3.6); if (x * x / 46 + (y + 0.6) * (y + 0.6) / 58 <= 1 && !inr) set(X + x * k, Y + y * k, x > 2.8 ? h2 : hc); } }
    }
    if (pose.lie) { sp = 0; }
    if (side) { arm(1, false); leg(1); leg(-1); pack(); torso(); head(); arm(-1, true); }
    else if (bk) { if (pose.aim) { arm(-1); arm(1); } leg(-1); leg(1); torso(); if (!pose.aim) { arm(-1); arm(1); } head(); pack(); }
    else { pack(); leg(-1); leg(1); arm(-1); if (!pose.aim) arm(1); torso(); head(); if (pose.aim) { arm(-1); arm(1); } }
    if (pose.lie) { var t = new Array(W * H).fill(null); for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var c0 = g[y * W + x]; if (c0) { var nx = Math.round(W / 2 + (H * 0.5 - y)), ny = Math.round(fy - 6 * k + (x - W / 2)); if (nx > 0 && nx < W - 1 && ny > 0 && ny < H - 1) t[ny * W + nx] = c0; } } g = t; }
    var im = new ImageData(W, H), ink = rgb(INK);
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { var i = y * W + x, c = g[i], q = i * 4, o; if (c) o = rgb(c); else if (g[i - 1] || g[i + 1] || g[i - W] || g[i + W]) o = ink; else continue; im.data[q] = o[0]; im.data[q + 1] = o[1]; im.data[q + 2] = o[2]; im.data[q + 3] = 255; }
    return im;
  }
  function sheet(spec) {
    var s = fill(spec), W = Math.round(CW * s.k), H = Math.round(CH * s.k), c = document.createElement('canvas'), V = ['side', 'back', 'front']; c.width = W * 8; c.height = H * 5; var g = c.getContext('2d');
    function put(col, row, view, pose) { g.putImageData(paint(s, view, pose), col * W, row * H); }
    V.forEach(function (v, r) { for (var i = 0; i < 8; i++) put(i, r, v, { ph: i / 8 * Math.PI * 2, speed: 1 }); put(r, 3, v, {}); put(3 + r, 3, v, { aim: 1 }); put(r * 2, 4, v, { swing: 0 }); put(r * 2 + 1, 4, v, { swing: 1 }); });
    put(6, 3, 'side', { lean: -4 }); put(7, 3, 'side', { lie: 1 }); put(6, 4, 'back', { duck: 1 }); put(7, 4, 'front', { duck: 1 }); c.cw = W; c.ch = H; c.feet = Math.round(FEET * s.k); return c;
  }
  return { sheet: sheet, paint: paint, LOOKS: LOOKS, BASE: BASE, CW: CW, CH: CH, FEET: FEET, shade: shade };
})();
