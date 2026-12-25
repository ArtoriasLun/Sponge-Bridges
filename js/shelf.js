/* Draws play.html: free samples, each with a Play and a Prompt button. The section's name lives here and nowhere else (and in the homepage words). */
(function () {
  'use strict';
  var W = {
    zh: { home: '← 首页', playTitle: '免费试玩小样', playSub: '从《Sponge Bridges》的系统里各取一小块，可以试玩，也可以拿走背后的提示词。不是完整游戏，画面和规则也和正式版不同。', playFoot: '想玩完整的？', steam: '前往 Steam', copy: '复制提示词', copied: '已复制', prompt: '提示词', less: '收起', try: '试玩' },
    en: { home: '← Home', playTitle: 'Free samples', playSub: 'Small pieces of the systems in Sponge Bridges. Play one, or take the prompt behind it. This is not the full game, and its look and rules differ from the real one.', playFoot: 'Want the whole thing?', steam: 'See it on Steam', copy: 'Copy prompt', copied: 'Copied', prompt: 'Prompt', less: 'Close', try: 'Play' }
  };
  var ORDER = ['balance', 'traps', 'drive', 'range', 'maker', 'weather'];
  var $ = function (i) { return document.getElementById(i); }, lang = '', open = {}; try { lang = localStorage.getItem('sb_lang') || ''; } catch (e) {} if (!W[lang]) lang = (navigator.language || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(c, x, fn) { var b = el('button', 'btn ' + c, x); b.type = 'button'; b.onclick = fn; return b; }
  function copy(text, b) { function ok() { b.textContent = W[lang].copied; setTimeout(function () { b.textContent = W[lang].copy; }, 1500); } function old() { var a = el('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { if (document.execCommand('copy')) ok(); } catch (e) {} a.remove(); } if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, old); else old(); }
  function card(p) {
    var t = p[lang], c = el('article', 'card' + (open[p.id] ? ' open' : '')), b = el('div', 'body'), acts = el('div', 'acts'), i = el('img'), go = 'play/' + p.play + '.html', a; c.id = p.id; i.src = 'images/play/' + p.id + '.jpg'; i.alt = ''; i.width = 640; i.height = 400; i.loading = 'lazy';
    if (p.play) { a = el('a', 'pic'); a.href = go; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); a.appendChild(i); c.appendChild(a); } else c.appendChild(i);
    b.appendChild(el('h2', '', t[0])); if (p.play) { a = el('a', 'btn go', W[lang].try); a.href = go; a.setAttribute('aria-label', W[lang].try + ' ' + t[0]); acts.appendChild(a); }
    var pr = btn('', W[lang][open[p.id] ? 'less' : 'prompt'], function () { open[p.id] = !open[p.id]; var n = card(p); c.replaceWith(n); n.querySelector('[aria-expanded]').focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); }); pr.setAttribute('aria-expanded', !!open[p.id]); acts.appendChild(pr); b.appendChild(acts);
    if (open[p.id]) { var box = el('div', 'text'), cp = btn('go', W[lang].copy, function () { copy(t[1], cp); }); box.append(cp, el('pre', '', t[1])); b.appendChild(box); } c.appendChild(b); return c;
  }
  function paint() { document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'; document.querySelectorAll('[data-w]').forEach(function (e) { e.textContent = W[lang][e.getAttribute('data-w')]; }); $('lang').textContent = lang === 'zh' ? 'EN' : '中文'; document.title = W[lang].playTitle + ' — Sponge Bridges'; $('list').textContent = ''; ORDER.forEach(function (id) { $('list').appendChild(card(PROMPTS.filter(function (p) { return p.id === id; })[0])); }); }
  $('lang').onclick = function () { lang = lang === 'zh' ? 'en' : 'zh'; try { localStorage.setItem('sb_lang', lang); } catch (e) {} paint(); }; var h = location.hash.slice(1); if (ORDER.indexOf(h) >= 0) open[h] = 1; paint(); if (open[h]) $(h).scrollIntoView();

  /* the strip along the top: everyone out for a walk */
  var P = PX($('cv'), { rows: 170, cols: 170, floor: 0.2 }), M = P.M, w = P.warmStart(9), L, x = 0, last = 0, crew = ['courier', 'cop', 'ninja', 'producer', 'naked'].map(function (k) { var a = []; for (var i = 0; i < 8; i++) a.push(FIG.paint(FIG.LOOKS[k], 'side', { ph: i / 8 * Math.PI * 2, speed: 0.85 })); return a; }), still = matchMedia('(prefers-reduced-motion:reduce)').matches; P.resize(); addEventListener('resize', P.resize); w.cover = 0.32; w.rain = w.wet = w.puddle = 0; w.sun = 0.9; w.light = 1; w.haze = 0.08; w.wind = 0.15;
  function frame(now) { if (!still) requestAnimationFrame(frame); var dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden || (scrollY > 560 && !still)) return; x += dt * 30; w.drift += dt * 5; L = P.lighting(w); P.backdrop(w, L, Math.floor(x), now / 1000); var gap = Math.min(46, P.W / 6), sx = P.W < 260 ? P.W * 0.5 - gap * 2 : P.W * 0.62 - gap; crew.forEach(function (a, n) { var im = a[(Math.floor(x / 5.6) + n * 3) % 8], d = im.data, X = Math.round(sx + n * gap); for (var j = 0; j < im.height; j++) for (var i = 0; i < im.width; i++) { var q = (j * im.width + i) * 4; if (d[q + 3]) P.dot(X + i - 28, P.gy + 1 + j - FIG.FEET, d[q] / 255, d[q + 1] / 255, d[q + 2] / 255, 1); } }); P.drawFront(w, x, now / 1000); P.flush(); } requestAnimationFrame(frame);
})();
