/* VernonFY — Aster animations, local only, no CDN.
   Starfield + slow rings + 40s heat-up, drag-to-rotate with damped
   inertia, click pulse, wind-field streaks + drag speed + release ripple,
   HUD telemetry (real numbers only), MOTION ON/OFF, day/night inversion,
   rotating quotes, scroll reveal, veil page transition, footer marquee.
   No boot sequence. */
(function () {
  'use strict';
  var root = document.documentElement;
  var store = window.localStorage, session = window.sessionStorage;

  /* ---------- theme (day/night inversion, Aster poem page) ---------- */
  var theme = 'dark';
  try { theme = store.getItem('vf-theme') || 'dark'; } catch (e) {}
  if (theme === 'light') root.setAttribute('data-theme', 'light');

  /* ---------- motion on/off (global pause, Aster) ---------- */
  var motion = true;
  try {
    motion = store.getItem('vf-motion') !== 'off';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && store.getItem('vf-motion') === null) motion = false;
  } catch (e) {}
  function applyMotion() {
    root.classList.toggle('motion-off', !motion);
    var b = document.getElementById('vf-motion');
    if (b) { b.textContent = motion ? 'MOTION ON' : 'MOTION OFF'; b.setAttribute('aria-pressed', String(!motion)); }
  }

  /* ---------- HUD bar ---------- */
  var hud = document.createElement('div');
  hud.className = 'hud';
  hud.innerHTML = '<span class="brand">VERNONFY.</span><span>PERSONAL OBSERVATORY</span>' +
    '<span class="tele"><span id="vf-t">T+00:00:00</span> · <span id="vf-n">NOTES 193</span></span>' +
    '<button id="vf-theme" type="button" title="昼夜切换">日间</button>' +
    '<button id="vf-motion" type="button" aria-pressed="false">MOTION ON</button>';
  document.body.insertBefore(hud, document.body.firstChild);

  /* real post count on the homepage; 193 is the verified total */
  var n = document.querySelectorAll('#list li').length || 193;
  var nEl = document.getElementById('vf-n');
  if (nEl) nEl.textContent = 'NOTES ' + n;
  var isArticle = !!document.querySelector('article.post');

  /* T+ session timer — continuous across pages via sessionStorage */
  var t0 = 0;
  try { t0 = parseInt(session.getItem('vf-t0') || '0', 10); } catch (e) {}
  if (!t0) { t0 = Date.now(); try { session.setItem('vf-t0', String(t0)); } catch (e) {} }
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function tick() {
    var s = Math.floor((Date.now() - t0) / 1000);
    var el = document.getElementById('vf-t');
    if (el) el.textContent = 'T+' + pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }
  tick(); setInterval(function () { if (motion) tick(); }, 1000);

  document.getElementById('vf-motion').addEventListener('click', function () {
    motion = !motion;
    try { store.setItem('vf-motion', motion ? 'on' : 'off'); } catch (e) {}
    applyMotion();
  });
  var themeBtn = document.getElementById('vf-theme');
  function applyTheme() { themeBtn.textContent = theme === 'light' ? '夜间' : '日间'; }
  themeBtn.addEventListener('click', function () {
    theme = theme === 'light' ? 'dark' : 'light';
    if (theme === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    try { store.setItem('vf-theme', theme); } catch (e) {}
    applyTheme();
  });
  applyMotion(); applyTheme();

  /* HUD: blurred translucent top bar once scrolled (Aster) + real READ% on articles */
  function onScroll() {
    hud.classList.toggle('scrolled', window.scrollY > 10);
    if (isArticle && nEl) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.round(window.scrollY / max * 100)) : 100;
      nEl.textContent = 'READ ' + pct + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- rotating quotes, homepage only (generic lines, no attribution) ---------- */
  var quotes = [
    '写下来，光就留住了。',
    '眼前的一切之外，还有另一片天空。',
    '慢慢来，比较快。',
    '把脑海里的东西，做成能运行的东西。',
    '沉淀之后，愿意做个温暖的人。',
    '每一次记录，都是给未来的自己留信号。',
    '好奇心是最便宜的望远镜。',
    '星空很远，笔记很近。'
  ];
  var qEl = document.getElementById('vf-quote');
  if (qEl) {
    var qi = 0, qTimer = 0;
    function showQuote(i) {
      qEl.classList.add('swap');
      setTimeout(function () { qEl.textContent = '“' + quotes[i] + '”'; qEl.classList.remove('swap'); }, 350);
    }
    showQuote(0);
    qTimer = setInterval(function () { if (motion) { qi = (qi + 1) % quotes.length; showQuote(qi); } }, 9000);
    var qb = document.getElementById('vf-next-quote');
    if (qb) qb.addEventListener('click', function () {
      clearInterval(qTimer); qi = (qi + 1) % quotes.length; showQuote(qi);
      qTimer = setInterval(function () { if (motion) { qi = (qi + 1) % quotes.length; showQuote(qi); } }, 9000);
    });
  }

  /* ---------- footer marquee (Aster, 65s loop) ---------- */
  var mq = document.createElement('div');
  mq.className = 'marquee';
  var line = 'Stay curious. ✦ Keep making. ✦ Listen closely. ✦ Leave a little room for wonder. ✦ ';
  mq.innerHTML = '<span>' + line + line + '</span><span>' + line + line + '</span>';
  var wrap = document.querySelector('.wrap');
  if (wrap) wrap.appendChild(mq);

  /* ---------- veil page transition (<0.5s, Aster, shortened) ---------- */
  var veil = document.createElement('div');
  veil.className = 'veil';
  document.body.appendChild(veil);
  requestAnimationFrame(function () { veil.classList.add('out'); });
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || !a.href) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || u.hash && u.pathname === location.pathname) return;
    if (!/(\.html?|\/)$/.test(u.pathname)) return;
    e.preventDefault();
    veil.classList.remove('out');
    setTimeout(function () { location.href = u.href; }, 350);
  });

  /* ---------- starfield + rings + wind field (fixed canvas, Aster cosmos) ---------- */
  var cv = document.createElement('canvas');
  cv.id = 'stars';
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d');
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rnd = mulberry32(20261202);
  var stars = [], streaks = [], pulses = [], W = 0, H = 0, dpr = 1;
  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    for (var i = 0; i < 160; i++) stars.push({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.1 + .3, p: rnd() * Math.PI * 2, s: .4 + rnd() * .8 });
    streaks = [];
    for (var j = 0; j < 55; j++) streaks.push({ x: rnd() * W, y: rnd() * H, len: 14 + rnd() * 26, v: .25 + rnd() * .5, a: -.5 + rnd() * .2 });
  }
  build();
  window.addEventListener('resize', build);

  /* drag-to-rotate with damped inertia + click pulse + release ripple */
  var dragAngle = 0, dragVel = 0, dragging = false, downX = 0, downY = 0, downT = 0, moved = 0, speedBoost = 0;
  window.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('a,button,input,pre,code,img,select,textarea')) return;
    dragging = true; downX = e.clientX; downY = e.clientY; downT = Date.now(); moved = 0;
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - downX;
    moved = Math.max(moved, Math.abs(dx) + Math.abs(e.clientY - downY));
    dragAngle += dx * .0022;
    dragVel = dx * .0022;
    speedBoost = Math.min(2.5, speedBoost + Math.abs(dx) * .02);
    downX = e.clientX; downY = e.clientY;
  });
  window.addEventListener('pointerup', function (e) {
    if (!dragging) return;
    dragging = false;
    if (moved < 6 && Date.now() - downT < 350) {
      /* click on the background: pulse at that point (Aster) */
      pulses.push({ x: e.clientX, y: e.clientY, r: 6, a: .8 });
    } else if (moved >= 6) {
      /* drag end: ripple where it ended (wind-field page) */
      pulses.push({ x: e.clientX, y: e.clientY, r: 10, a: .55 });
    }
  });

  var startT = Date.now(), t = 0, raf = 0;
  function frame() {
    t += .0016;
    var elapsed = (Date.now() - startT) / 1000;
    /* 40s heat-up cycle: rings speed up, sky brightens, then settles */
    var cyc = (elapsed % 40) / 40;
    var heat = Math.pow(Math.sin(Math.PI * cyc), 2);
    if (!dragging) { dragAngle += dragVel; dragVel *= .95; }
    speedBoost *= .96;
    ctx.clearRect(0, 0, W, H);
    var dark = root.getAttribute('data-theme') !== 'light';
    var i, s, a;
    /* faint nebulae, brighter when heating up */
    if (dark) {
      var g = ctx.createRadialGradient(W * .72, H * .2, 0, W * .72, H * .2, W * .4);
      g.addColorStop(0, 'rgba(168,199,190,' + (.05 + heat * .06) + ')'); g.addColorStop(1, 'rgba(168,199,190,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    /* two huge slow rings, only arcs visible; drag rotates them */
    ctx.strokeStyle = dark ? 'rgba(199,174,124,' + (.12 + heat * .1) + ')' : 'rgba(138,111,60,.20)';
    ctx.lineWidth = 1;
    for (var r = 0; r < 2; r++) {
      var R = (r === 0 ? .62 : .85) * Math.max(W, H);
      var cx = W * (.5 + (r === 0 ? .28 : -.3)), cy = H * (.42 + r * .18);
      var base = t * (r ? -1 : 1) * .12 * (1 + heat * 1.5) + dragAngle;
      ctx.beginPath(); ctx.arc(cx, cy, R, base, base + Math.PI * 1.4); ctx.stroke();
      var ang = t * (r ? -.5 : .7) * (1 + heat) + dragAngle + r * 2;
      ctx.fillStyle = dark ? 'rgba(168,199,190,.8)' : 'rgba(61,107,94,.8)';
      ctx.beginPath(); ctx.arc(cx + R * Math.cos(ang), cy + R * Math.sin(ang), 2, 0, Math.PI * 2); ctx.fill();
    }
    /* wind-field flow lines: short streaks drifting, faster while dragging */
    ctx.lineWidth = 1;
    for (i = 0; i < streaks.length; i++) {
      var st = streaks[i];
      var sp = st.v * (1 + speedBoost + heat * .8);
      st.x += Math.cos(st.a) * sp * 2.2; st.y += Math.sin(st.a) * sp * 2.2;
      if (st.x < -40) st.x = W + 30; if (st.x > W + 40) st.x = -30;
      if (st.y < -40) st.y = H + 30; if (st.y > H + 40) st.y = -30;
      ctx.strokeStyle = dark ? 'rgba(168,199,190,.16)' : 'rgba(61,107,94,.18)';
      ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x - Math.cos(st.a) * st.len, st.y - Math.sin(st.a) * st.len); ctx.stroke();
    }
    /* stars, slow breathing twinkle, brighter on heat-up */
    for (i = 0; i < stars.length; i++) {
      s = stars[i]; a = (.25 + .55 * Math.abs(Math.sin(t * s.s + s.p))) * (1 + heat * .5);
      ctx.fillStyle = dark ? 'rgba(231,231,222,' + Math.min(1, a) + ')' : 'rgba(28,43,46,' + Math.min(1, a * .8) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    /* click pulses / release ripples */
    for (i = pulses.length - 1; i >= 0; i--) {
      var p = pulses[i];
      p.r += 2.6; p.a -= .012;
      if (p.a <= 0) { pulses.splice(i, 1); continue; }
      ctx.strokeStyle = dark ? 'rgba(168,199,190,' + p.a + ')' : 'rgba(61,107,94,' + p.a + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
    }
    if (motion) raf = requestAnimationFrame(frame);
  }
  function start() { if (motion) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } else { frame(); cancelAnimationFrame(raf); } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  start();

  /* ---------- scroll reveal (fade/rise, Aster) ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .08 });
    document.querySelectorAll('ul.posts li, article.post h2, article.post p, article.post pre, article.post img, article.post table').forEach(function (el) {
      el.classList.add('reveal'); io.observe(el);
    });
  }
})();
