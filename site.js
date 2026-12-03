/* VernonFY — Aster observatory clone, local only, no CDN.
   2D-canvas armillary sculpture (3D-projected rings — NOT Three.js),
   dense starfield with large orbit ellipses (no rain/streak lines),
   short ~2s boot, HUD telemetry from real numbers only,
   MOTION ON/OFF that freezes everything (canvas, T+, marquee),
   rotating quotes, scroll reveal, veil transition. */
(function () {
  'use strict';
  var root = document.documentElement;
  var store = null, session = null;
  try { store = window.localStorage; session = window.sessionStorage; } catch (e) {}
  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- motion on/off (global pause) ---------- */
  var motion = true;
  try {
    motion = store ? store.getItem('vf-motion') !== 'off' : true;
    if (reduced && store && store.getItem('vf-motion') === null) motion = false;
  } catch (e) {}
  var raf = 0, running = false;
  function applyMotion() {
    root.classList.toggle('motion-off', !motion);
    var b = document.getElementById('vf-motion');
    if (b) { b.textContent = motion ? 'MOTION ON' : 'MOTION OFF'; b.setAttribute('aria-pressed', String(!motion)); }
    if (motion) { startLoop(); } else { stopLoop(); drawStatic(); }
  }

  /* ---------- HUD: use the bar in the page, or inject one (article pages) ---------- */
  var hud = document.querySelector('.hud');
  if (!hud) {
    hud = document.createElement('div');
    hud.className = 'hud';
    hud.innerHTML = '<span class="brand">VERNONFY<b>.</b></span>' +
      '<span class="tele"><span id="vf-t">T+00:00:00</span> · <span id="vf-n">READ 0%</span></span>' +
      '<button id="vf-motion" type="button" aria-pressed="false">MOTION ON</button>';
    document.body.insertBefore(hud, document.body.firstChild);
  }
  var statusbar = document.querySelector('.statusbar');
  if (!statusbar) {
    statusbar = document.createElement('div');
    statusbar.className = 'statusbar';
    statusbar.innerHTML = '<span>SCROLL TO WANDER</span><span class="scrollmark"></span>' +
      '<span class="right"><span>01 — ∞</span> <button id="vf-top" type="button">TOP ↑</button></span>';
    document.body.appendChild(statusbar);
  }
  var topBtn = document.getElementById('vf-top');
  if (topBtn) topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }); });

  /* ---------- T+ session timer — frozen when MOTION OFF ---------- */
  var t0 = 0;
  try { t0 = session ? parseInt(session.getItem('vf-t0') || '0', 10) : 0; } catch (e) {}
  if (!t0) { t0 = Date.now(); try { if (session) session.setItem('vf-t0', String(t0)); } catch (e) {} }
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function tick() {
    var s = Math.floor((Date.now() - t0) / 1000);
    var el = document.getElementById('vf-t');
    if (el) el.textContent = 'T+' + pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }
  tick();
  setInterval(function () { if (motion) tick(); }, 1000);

  /* GAIN: a real derived number — total reading minutes across all 193 notes (2355),
     embedded in the page as data-gain; on blog.html it becomes the visible-note count. */
  var gainEl = document.getElementById('vf-gain');
  function setGain(v) { if (gainEl) gainEl.textContent = 'GAIN ' + v; }
  if (gainEl) setGain(gainEl.getAttribute('data-gain') || '193');

  var motionBtn = document.getElementById('vf-motion');
  if (motionBtn) motionBtn.addEventListener('click', function () {
    motion = !motion;
    try { if (store) store.setItem('vf-motion', motion ? 'on' : 'off'); } catch (e) {}
    applyMotion();
  });

  /* READ% on article pages (real scroll progress) */
  var isArticle = !!document.querySelector('article.post');
  var nEl = document.getElementById('vf-n');
  function onScroll() {
    if (hud) hud.classList.toggle('scrolled', window.scrollY > 10);
    if (isArticle && nEl) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      nEl.textContent = 'READ ' + (max > 0 ? Math.min(100, Math.round(window.scrollY / max * 100)) : 100) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- rotating quotes, homepage only (generic original lines) ---------- */
  var quotes = [
    '写下来，光就留住了。',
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

  /* ---------- veil page transition (<0.5s) ---------- */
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
    if (u.origin !== location.origin || (u.hash && u.pathname === location.pathname)) return;
    if (!/(\.html?|\/)$/.test(u.pathname)) return;
    e.preventDefault();
    veil.classList.remove('out');
    setTimeout(function () { location.href = u.href; }, 350);
  });

  /* ---------- deterministic random ---------- */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rnd = mulberry32(20261202);

  /* ---------- starfield (fixed canvas, dense, large orbit ellipses) ---------- */
  var starCv = document.getElementById('stars');
  if (!starCv) { starCv = document.createElement('canvas'); starCv.id = 'stars'; document.body.appendChild(starCv); }
  var sctx = starCv.getContext('2d');
  var stars = [], SW = 0, SH = 0, sdpr = 1;
  function buildStars() {
    sdpr = Math.min(window.devicePixelRatio || 1, 1.5);
    SW = window.innerWidth; SH = window.innerHeight;
    starCv.width = SW * sdpr; starCv.height = SH * sdpr;
    starCv.style.width = SW + 'px'; starCv.style.height = SH + 'px';
    sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
    stars = [];
    for (var i = 0; i < 260; i++) {
      stars.push({ x: rnd() * SW, y: rnd() * SH, r: 0.3 + rnd() * rnd() * 1.6, p: rnd() * Math.PI * 2, s: 0.3 + rnd() * 0.9, warm: rnd() < 0.18 });
    }
  }
  buildStars();
  window.addEventListener('resize', buildStars);

  /* ---------- armillary sculpture (2D canvas, 3D-projected rings) ---------- */
  var sculptCv = document.getElementById('sculpt');
  var cctx = sculptCv ? sculptCv.getContext('2d') : null;
  var CW = 0, CH = 0, cdpr = 1;
  function sizeSculpt() {
    if (!sculptCv) return;
    cdpr = Math.min(window.devicePixelRatio || 1, 1.5);
    CW = sculptCv.clientWidth || 600; CH = sculptCv.clientHeight || 500;
    sculptCv.width = CW * cdpr; sculptCv.height = CH * cdpr;
    cctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
  }
  sizeSculpt();
  window.addEventListener('resize', sizeSculpt);

  /* rings: radius, tilt (rad about X), spin speed, colour, tick marks, band width */
  var rings = [
    { r: 1.00, tilt: 0.32, speed: 0.050, color: '199,174,124', ticks: true, w: 13 },
    { r: 0.84, tilt: -0.52, speed: -0.075, color: '168,199,190', ticks: true, w: 10 },
    { r: 0.66, tilt: 0.88, speed: 0.110, color: '231,231,222', ticks: true, w: 8 },
    { r: 0.48, tilt: -1.05, speed: -0.150, color: '199,174,124', ticks: false, w: 11 },
    { r: 1.18, tilt: 0.10, speed: 0.028, color: '168,199,190', ticks: true, w: 13, outer: true }
  ];
  var dragAngle = 0, dragVel = 0, dragging = false, downX = 0, downY = 0, downT = 0, moved = 0;
  var pulses = [], tiltExtra = 0;
  if (sculptCv) {
    sculptCv.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; downX = e.clientX; downY = e.clientY; downT = Date.now();
      sculptCv.classList.add('dragging');
      sculptCv.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    sculptCv.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - downX, dy = e.clientY - downY;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      dragAngle += dx * 0.005;
      dragVel = dx * 0.005;
      tiltExtra = Math.max(-0.35, Math.min(0.35, tiltExtra + dy * 0.0012));
      downX = e.clientX; downY = e.clientY;
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      sculptCv.classList.remove('dragging');
      /* click without drag: pulse ring at that point (Aster) */
      if (moved < 6 && Date.now() - downT < 350) {
        var rect = sculptCv.getBoundingClientRect();
        pulses.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, r: 8, a: 0.85 });
      }
    }
    sculptCv.addEventListener('pointerup', endDrag);
    sculptCv.addEventListener('pointercancel', endDrag);
  }

  function project(px, py, pz, cx, cy, R) {
    var f = 3.4, s = f / (f - pz / R);
    return [cx + px * s, cy + py * s * 0.94, s];
  }
  function drawSculpture(t, heat) {
    if (!cctx || !sculptCv) return;
    cctx.clearRect(0, 0, CW, CH);
    var cx = CW / 2, cy = CH / 2, R = Math.min(CW, CH) * 0.36;
    var scrollTilt = 0;
    try {
      var hero = document.querySelector('.hero');
      if (hero) scrollTilt = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)) * 0.45;
    } catch (e) {}
    /* faint glow behind the core */
    var g = cctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
    g.addColorStop(0, 'rgba(168,199,190,' + (0.10 + heat * 0.06) + ')');
    g.addColorStop(1, 'rgba(168,199,190,0)');
    cctx.fillStyle = g; cctx.fillRect(0, 0, CW, CH);
    /* central axis rod: thick, cylindrical shading, gold finial on top.
       Drawn before the rings so the rings pass in front of it. */
    var rodGrad = cctx.createLinearGradient(cx - 4, 0, cx + 4, 0);
    rodGrad.addColorStop(0, 'rgba(110,95,60,0.9)');
    rodGrad.addColorStop(0.45, 'rgba(232,213,164,0.95)');
    rodGrad.addColorStop(1, 'rgba(80,70,48,0.9)');
    cctx.strokeStyle = rodGrad; cctx.lineWidth = 7; cctx.lineCap = 'round';
    cctx.beginPath(); cctx.moveTo(cx, cy - R * 1.32); cctx.lineTo(cx, cy + R * 0.34); cctx.stroke();
    var fg = cctx.createRadialGradient(cx - 2, cy - R * 1.32 - 2, 0, cx, cy - R * 1.32, 8);
    fg.addColorStop(0, '#f4e6bb'); fg.addColorStop(0.6, '#c7ae7c'); fg.addColorStop(1, 'rgba(199,174,124,0)');
    cctx.fillStyle = fg;
    cctx.beginPath(); cctx.arc(cx, cy - R * 1.32, 8, 0, Math.PI * 2); cctx.fill();
    /* rings, far half dim then near half bright */
    for (var ri = 0; ri < rings.length; ri++) {
      var ring = rings[ri];
      var spin = t * ring.speed * (1 + heat * 1.2) + dragAngle;
      var tilt = ring.tilt + tiltExtra + scrollTilt * (ri % 2 ? -1 : 1) * 0.5;
      var ct = Math.cos(tilt), st = Math.sin(tilt), cs = Math.cos(spin), ss = Math.sin(spin);
      var pts = [];
      for (var a = 0; a <= 64; a++) {
        var ang = a / 64 * Math.PI * 2;
        var x = Math.cos(ang) * ring.r * R, y = Math.sin(ang) * ring.r * R, z = 0;
        /* tilt about X, then spin about Y */
        var y1 = y * ct - z * st, z1 = y * st + z * ct;
        var x2 = x * cs + z1 * ss, z2 = -x * ss + z1 * cs;
        var p = project(x2, y1, z2, cx, cy, R);
        pts.push({ x: p[0], y: p[1], z: z2 });
      }
      /* trace one half (far or near) of the ring as a path */
      var traceHalf = function (half) {
        cctx.beginPath();
        var started = false;
        for (var k = 0; k < pts.length; k++) {
          var far = pts[k].z < 0;
          if ((half === 0) !== far) continue;
          if (!started) { cctx.moveTo(pts[k].x, pts[k].y); started = true; } else cctx.lineTo(pts[k].x, pts[k].y);
        }
      };
      /* chunky band: thick shaded band + glossy centre stripe + rim light */
      for (var half = 0; half < 2; half++) {
        var near = half === 1;
        var baseA = near ? 0.95 : 0.28;
        var bandGrad = cctx.createLinearGradient(0, cy - ring.r * R, 0, cy + ring.r * R);
        bandGrad.addColorStop(0, 'rgba(231,231,222,' + (0.55 * baseA + heat * 0.1) + ')');
        if (ring.outer) bandGrad.addColorStop(0.22, 'rgba(255,255,255,' + (0.7 * baseA) + ')');
        if (ring.outer) bandGrad.addColorStop(0.75, 'rgba(255,255,255,' + (0.3 * baseA) + ')');
        bandGrad.addColorStop(0.45, 'rgba(' + ring.color + ',' + (0.85 * baseA + heat * 0.1) + ')');
        bandGrad.addColorStop(1, 'rgba(' + ring.color + ',' + (0.45 * baseA) + ')');
        cctx.lineCap = 'round'; cctx.lineJoin = 'round';
        traceHalf(half);
        cctx.strokeStyle = bandGrad; cctx.lineWidth = ring.w; cctx.stroke();
        /* glossy stripe down the middle of the band */
        traceHalf(half);
        cctx.strokeStyle = 'rgba(231,231,222,' + (near ? 0.35 + heat * 0.15 : 0.12) + ')';
        cctx.lineWidth = Math.max(1.5, ring.w * 0.22); cctx.stroke();
        /* rim light: same arc shifted up a touch, near half only */
        if (near) {
          cctx.save(); cctx.translate(0, -Math.max(1.5, ring.w * 0.18));
          traceHalf(half);
          cctx.strokeStyle = 'rgba(231,231,222,0.5)'; cctx.lineWidth = ring.outer ? 2.2 : 1.5; cctx.stroke();
          cctx.restore();
        }
      }
      /* tick marks + one orbiting light dot per ring */
      if (ring.ticks) {
        for (var tk = 0; tk < 24; tk++) {
          var ta = tk / 24 * Math.PI * 2;
          var tx = Math.cos(ta) * ring.r * R, ty = Math.sin(ta) * ring.r * R;
          var ty1 = ty * ct, tz1 = ty * st;
          var tx2 = tx * cs + tz1 * ss, tz2 = -tx * ss + tz1 * cs;
          var tp = project(tx2, ty1, tz2, cx, cy, R);
          var tp2 = project(tx2 * 1.06, ty1 * 1.06, tz2, cx, cy, R);
          cctx.strokeStyle = 'rgba(' + ring.color + ',' + (ring.outer ? 0.8 : 0.45) + ')';
          cctx.lineWidth = ring.outer ? 3 : 1.5;
          cctx.beginPath(); cctx.moveTo(tp[0], tp[1]); cctx.lineTo(tp2[0], tp2[1]); cctx.stroke();
        }
      }
      var oa = t * ring.speed * 2.2 * (1 + heat) + dragAngle + ri * 1.7;
      var ox = Math.cos(oa) * ring.r * R, oy = Math.sin(oa) * ring.r * R;
      var oy1 = oy * ct, oz1 = oy * st;
      var ox2 = ox * cs + oz1 * ss, oz2 = -ox * ss + oz1 * cs;
      var op = project(ox2, oy1, oz2, cx, cy, R);
      /* orbiting sphere with glow, not a plain dot */
      var orbR = 5.5 * (0.8 + 0.2 * op[2]);
      var og = cctx.createRadialGradient(op[0] - 1.5, op[1] - 1.5, 0, op[0], op[1], orbR * 2.2);
      og.addColorStop(0, 'rgba(255,255,255,0.95)');
      og.addColorStop(0.35, 'rgba(' + ring.color + ',' + Math.min(1, 0.8 + heat * 0.2) + ')');
      og.addColorStop(1, 'rgba(' + ring.color + ',0)');
      cctx.fillStyle = og;
      cctx.beginPath(); cctx.arc(op[0], op[1], orbR * 2.2, 0, Math.PI * 2); cctx.fill();
      cctx.fillStyle = 'rgba(231,231,222,0.95)';
      cctx.beginPath(); cctx.arc(op[0], op[1], orbR * 0.55, 0, Math.PI * 2); cctx.fill();
    }
    /* gold core */
    var cg = cctx.createRadialGradient(cx - R * 0.02, cy - R * 0.02, 0, cx, cy, R * 0.11);
    cg.addColorStop(0, '#e8d5a4'); cg.addColorStop(0.55, '#c7ae7c'); cg.addColorStop(1, 'rgba(199,174,124,0)');
    cctx.fillStyle = cg;
    cctx.beginPath(); cctx.arc(cx, cy, R * 0.11, 0, Math.PI * 2); cctx.fill();
    cctx.strokeStyle = 'rgba(199,174,124,0.9)'; cctx.lineWidth = 2;
    cctx.beginPath(); cctx.arc(cx, cy, R * 0.14, 0, Math.PI * 2); cctx.stroke();
    /* pedestal + base with thickness, and a soft shadow under it */
    var pedGrad = cctx.createLinearGradient(cx - R * 0.1, 0, cx + R * 0.1, 0);
    pedGrad.addColorStop(0, 'rgba(110,95,60,0.95)');
    pedGrad.addColorStop(0.5, 'rgba(199,174,124,0.95)');
    pedGrad.addColorStop(1, 'rgba(80,70,48,0.95)');
    cctx.fillStyle = pedGrad;
    cctx.beginPath();
    cctx.moveTo(cx - R * 0.05, cy + R * 0.30);
    cctx.lineTo(cx + R * 0.05, cy + R * 0.30);
    cctx.lineTo(cx + R * 0.10, cy + R * 0.52);
    cctx.lineTo(cx - R * 0.10, cy + R * 0.52);
    cctx.closePath(); cctx.fill();
    var baseGrad = cctx.createLinearGradient(0, cy + R * 0.52, 0, cy + R * 0.60);
    baseGrad.addColorStop(0, 'rgba(232,213,164,0.95)');
    baseGrad.addColorStop(1, 'rgba(120,105,70,0.95)');
    cctx.fillStyle = baseGrad;
    cctx.fillRect(cx - R * 0.26, cy + R * 0.52, R * 0.52, R * 0.08);
    cctx.save();
    cctx.translate(cx, cy + R * 0.68); cctx.scale(1, 0.16);
    var sh = cctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.34);
    sh.addColorStop(0, 'rgba(0,0,0,0.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    cctx.fillStyle = sh;
    cctx.beginPath(); cctx.arc(0, 0, R * 0.34, 0, Math.PI * 2); cctx.fill();
    cctx.restore();
    /* labels: all 12px paper with a dark halo — SYSTEMS (11px paper + halo)
       was the readable standard, now applied to every label. Moved outward
       so the core glow ball and ring lines don't wash them out. */
    cctx.save();
    cctx.shadowColor = 'rgba(5,8,13,0.95)'; cctx.shadowBlur = 7;
    cctx.fillStyle = 'rgba(231,231,222,0.95)';
    cctx.font = '12px "IBM Plex Mono", monospace';
    cctx.fillText('POLAR AXIS', cx - R * 1.12, cy - R * 1.02);
    cctx.fillText('CORE 00', cx + R * 0.32, cy - R * 0.28);
    cctx.fillText('A SLOW ORBIT', cx - R * 0.62, cy + R * 1.08);
    cctx.fillText('SYSTEMS', cx + R * 0.74, cy + R * 0.36);
    cctx.restore();
    cctx.strokeStyle = 'rgba(168,199,190,0.35)';
    cctx.beginPath(); cctx.moveTo(cx - R * 1.10, cy - R * 0.95); cctx.lineTo(cx - R * 0.55, cy - R * 0.45); cctx.stroke();
    /* click pulses */
    for (var i = pulses.length - 1; i >= 0; i--) {
      var p = pulses[i];
      p.r += 3; p.a -= 0.014;
      if (p.a <= 0) { pulses.splice(i, 1); continue; }
      cctx.strokeStyle = 'rgba(168,199,190,' + p.a + ')';
      cctx.lineWidth = 1.4;
      cctx.beginPath(); cctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); cctx.stroke();
    }
  }

  function drawStars(t, heat) {
    sctx.clearRect(0, 0, SW, SH);
    /* large elliptical orbit lines across the page */
    sctx.strokeStyle = 'rgba(199,174,124,' + (0.10 + heat * 0.06) + ')';
    sctx.lineWidth = 1;
    var ellipses = [
      { cx: SW * 0.68, cy: SH * 0.30, rx: SW * 0.55, ry: SH * 0.16 },
      { cx: SW * 0.25, cy: SH * 0.72, rx: SW * 0.45, ry: SH * 0.13 },
      { cx: SW * 0.80, cy: SH * 0.85, rx: SW * 0.38, ry: SH * 0.10 }
    ];
    for (var e = 0; e < ellipses.length; e++) {
      var el = ellipses[e];
      sctx.beginPath(); sctx.ellipse(el.cx, el.cy, el.rx, el.ry, -0.08, 0, Math.PI * 2); sctx.stroke();
      var ang = t * 0.12 * (e + 1) + dragAngle * 0.5;
      sctx.fillStyle = 'rgba(168,199,190,0.7)';
      sctx.beginPath(); sctx.arc(el.cx + el.rx * Math.cos(ang), el.cy + el.ry * Math.sin(ang), 1.8, 0, Math.PI * 2); sctx.fill();
    }
    /* nebulae */
    var g = sctx.createRadialGradient(SW * 0.72, SH * 0.2, 0, SW * 0.72, SH * 0.2, SW * 0.4);
    g.addColorStop(0, 'rgba(168,199,190,' + (0.05 + heat * 0.05) + ')'); g.addColorStop(1, 'rgba(168,199,190,0)');
    sctx.fillStyle = g; sctx.fillRect(0, 0, SW, SH);
    /* stars: varied size and brightness, slow twinkle */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = (0.25 + 0.6 * Math.abs(Math.sin(t * s.s + s.p))) * (1 + heat * 0.4);
      sctx.fillStyle = s.warm ? 'rgba(199,174,124,' + Math.min(1, a) + ')' : 'rgba(231,231,222,' + Math.min(1, a) + ')';
      sctx.beginPath(); sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); sctx.fill();
    }
  }

  var startT = Date.now();
  function drawFrame() {
    var elapsed = (Date.now() - startT) / 1000;
    var t = elapsed * 0.55;
    var cyc = (elapsed % 40) / 40;
    var heat = Math.pow(Math.sin(Math.PI * cyc), 2);
    if (!dragging) { dragAngle += dragVel; dragVel *= 0.95; tiltExtra *= 0.98; }
    drawStars(t, heat);
    drawSculpture(t, heat);
  }
  function drawStatic() { drawFrame(); }
  function loop() {
    if (!motion) { running = false; return; }
    running = true;
    drawFrame();
    raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (!running && motion) { cancelAnimationFrame(raf); loop(); } }
  function stopLoop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (motion) startLoop(); else drawStatic(); } });
  applyMotion();

  /* ---------- entrance: add .enter after the boot, uniformly ~1s ---------- */
  function enter() {
    var els = document.querySelectorAll('[data-enter]');
    els.forEach(function (el, i) {
      el.classList.add('enter');
      if (i >= 3) el.classList.add('d' + Math.min(4, i - 2));
    });
  }

  /* ---------- scroll reveal (class added by JS so no-JS still shows content) ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('section.block, ul.rows li, .projects a, .about, .marquee, .contact').forEach(function (el) {
      el.classList.add('reveal'); io.observe(el);
    });
  }

  /* ---------- boot: short full-screen opening, ~2s, once per session ---------- */
  var seenBoot = false;
  try { seenBoot = session ? session.getItem('vf-boot') === '1' : false; } catch (e) {}
  function finishBoot() {
    var b = document.getElementById('boot');
    if (!b) { enter(); return; }
    b.classList.add('out');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 650);
    try { if (session) session.setItem('vf-boot', '1'); } catch (e) {}
    enter();
  }
  if (seenBoot || reduced || !motion) {
    enter();
  } else {
    var boot = document.createElement('div');
    boot.className = 'boot'; boot.id = 'boot';
    boot.innerHTML = '<div class="star"><i></i></div>' +
      '<div class="bootline">LOADING THE OBSERVATORY</div>' +
      '<div class="bootpct" id="boot-pct">0%</div>' +
      '<div class="bootquote">“把散落的发现，收进一个天文台。”</div>' +
      '<button id="boot-skip" type="button">SKIP →</button>';
    document.body.appendChild(boot);
    var pct = 0;
    var iv = setInterval(function () {
      pct = Math.min(100, pct + 4);
      var pe = document.getElementById('boot-pct');
      if (pe) pe.textContent = pct + '%';
      if (pct >= 100) { clearInterval(iv); finishBoot(); }
    }, 72);
    var skipBtn = document.getElementById('boot-skip');
    if (skipBtn) skipBtn.addEventListener('click', function () { clearInterval(iv); finishBoot(); });
    /* hard cap: never block the page longer than ~3s */
    setTimeout(function () { clearInterval(iv); finishBoot(); }, 3000);
  }

  /* ---------- blog.html: search + category filter (updates count + GAIN) ---------- */
  var qInput = document.getElementById('q');
  if (qInput) {
    var curCat = '全部';
    function applyFilter() {
      var q = qInput.value.toLowerCase();
      var n = 0;
      document.querySelectorAll('#list li').forEach(function (li) {
        var cat = li.getAttribute('data-cat') || '';
        var ok = (curCat === '全部' || cat.split(';').indexOf(curCat) !== -1) &&
          li.getAttribute('data-title').toLowerCase().indexOf(q) !== -1;
        li.style.display = ok ? '' : 'none';
        if (ok) n++;
      });
      var c = document.getElementById('blog-count');
      if (c) c.textContent = '共 ' + n + ' 篇';
      var nr = document.getElementById('noresult');
      if (nr) nr.style.display = n ? 'none' : '';
      setGain(n);
    }
    qInput.addEventListener('input', applyFilter);
    document.querySelectorAll('.pills button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.pills button').forEach(function (b) { b.classList.remove('on'); });
        btn.classList.add('on');
        curCat = btn.getAttribute('data-cat');
        applyFilter();
      });
    });
  }
})();
