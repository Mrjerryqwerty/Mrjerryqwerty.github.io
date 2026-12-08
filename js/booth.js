/* Booth 3D (8 Dec 2026): a CSS-3D model of the Nutriventia stand at SupplySide Global 2026.
   No libraries. Every wall is a <div> textured with Harsh's wall artwork at the dimensions in the graphics layout (mm).
   World axes: X 0..6000 (width), Z 0..9000 (depth, front of stand = 0), Y up. 1 mm = 0.1 px before scaling. */
(function () {
  'use strict';
  var root = document.getElementById('booth3d');
  if (!root) return;
  var stage = root.querySelector('.b3-stage');
  var world = root.querySelector('.b3-world');
  if (!stage || !world) return;

  var S = 0.1, T = 'assets/work/booth/', CX = 3000, CZ = 4500, scene = null, SC = {}, act = null;
  var DARK = '#262624', WOOD = '#c9a878', WHITE = '#f2f1ec';
  var cur = world, ox = CX, oz = CZ, gi = 0;

  function mk(cls, parent) { var d = document.createElement('div'); d.className = cls; (parent || cur).appendChild(d); return d; }

  /* A group rises from the floor (or drops in) when the model first scrolls into view. */
  function group(drop) {
    var g = mk('b3-g' + (drop ? ' b3-g--drop' : ''), scene);
    g.style.setProperty('--i', gi++);
    cur = g; ox = CX; oz = CZ;
    return g;
  }
  /* A local frame at a floor point, turned by rot degrees: used for furniture. */
  function sub(x, z, rot, fn) {
    var keep = cur, kx = ox, kz = oz;
    var s = mk('b3-sub');
    s.style.transform = 'translate3d(' + ((x - ox) * S) + 'px,0,' + ((z - oz) * S) + 'px) rotateY(' + (rot || 0) + 'deg)';
    cur = s; ox = 0; oz = 0;
    fn();
    cur = keep; ox = kx; oz = kz;
  }

  /* One flat face. w,h in mm; x,y,z = centre in mm; rx,ry in degrees. spec = texture file, colour, gradient or {cls, html}. */
  function face(w, h, x, y, z, rx, ry, spec, o) {
    o = o || {};
    var d = mk('b3-f' + (o.two ? ' b3-two' : '') + (o.round ? ' b3-round' : '') + (o.cls ? ' ' + o.cls : ''));
    d.style.width = (w * S) + 'px';
    d.style.height = (h * S) + 'px';
    d.style.transform = 'translate3d(' + ((x - ox - w / 2) * S) + 'px,' + ((-y - h / 2) * S) + 'px,' + ((z - oz) * S) + 'px)' +
      (ry ? ' rotateY(' + ry + 'deg)' : '') + (rx ? ' rotateX(' + rx + 'deg)' : '');
    if (spec && typeof spec === 'object') {
      if (spec.cls) d.className += ' ' + spec.cls;
      if (spec.html) d.innerHTML = spec.html;
    } else if (spec && /\.(jpg|png)$/.test(spec)) {
      d.dataset.tex = spec; d.style.backgroundColor = '#060706';
    } else if (spec) {
      d.style.background = spec;
      if (o.shade > 0) d.style.boxShadow = 'inset 0 0 0 999px rgba(0,0,0,' + o.shade + ')';
      if (o.shade < 0) d.style.boxShadow = 'inset 0 0 0 999px rgba(255,255,255,' + (-o.shade) + ')';
    }
    return d;
  }
  /* A box: f picks a spec per side (px, nx, pz, nz, top); 0 leaves a side out. */
  function box(x0, x1, y0, y1, z0, z1, o) {
    o = o || {};
    var f = o.f || {}, c = o.c || DARK, w = x1 - x0, h = y1 - y0, d = z1 - z0;
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2;
    if (f.pz !== 0) face(w, h, mx, my, z1, 0, 0, f.pz || c, { shade: 0.08 });
    if (f.nz !== 0) face(w, h, mx, my, z0, 0, 180, f.nz || c, { shade: 0.08 });
    if (f.px !== 0) face(d, h, x1, my, mz, 0, 90, f.px || c, { shade: 0.3 });
    if (f.nx !== 0) face(d, h, x0, my, mz, 0, -90, f.nx || c, { shade: 0.3 });
    if (f.top !== 0) face(w, d, mx, y1, mz, 90, 0, f.top || c, { shade: -0.07 });
    if (o.bottom) face(w, d, mx, y0, mz, -90, 0, c, { shade: 0.45 });
  }

  /* ---------- furniture ---------- */
  function table(x, z) {
    sub(x, z, 0, function () {
      face(820, 820, 0, 740, 0, 90, 0, WHITE, { two: true, round: true });
      face(60, 740, 0, 370, 0, 0, 0, '#d9d8d2', { two: true });
      face(60, 740, 0, 370, 0, 0, 90, '#c4c3bd', { two: true });
      face(460, 460, 0, 6, 0, 90, 0, '#cfcec8', { round: true });
    });
  }
  function chair(x, z, rot) {
    sub(x, z, rot, function () {
      face(440, 430, 0, 455, 0, 90, 0, WHITE, { two: true, cls: 'b3-seat' });
      face(440, 430, 0, 660, -215, -9, 0, '#e9e8e2', { two: true, cls: 'b3-back' });
      face(400, 450, 0, 225, 170, 0, 0, null, { two: true, cls: 'b3-legs' });
      face(400, 450, 0, 225, -170, 0, 0, null, { two: true, cls: 'b3-legs' });
    });
  }
  function planter(x, z) {
    sub(x, z, 0, function () {
      box(-170, 170, 0, 640, -170, 170, { c: '#eeeeea' });
      face(720, 520, 0, 860, 0, 0, 0, null, { two: true, cls: 'b3-bloom' });
      face(720, 520, 0, 860, 0, 0, 60, null, { two: true, cls: 'b3-bloom' });
      face(720, 520, 0, 860, 0, 0, 120, null, { two: true, cls: 'b3-bloom' });
    });
  }
  function pendant(x, z, top, len) {
    sub(x, z, 0, function () {
      face(10, len, 0, top - len / 2, 0, 0, 0, '#111', { two: true });
      face(10, len, 0, top - len / 2, 0, 0, 90, '#111', { two: true });
      face(260, 300, 0, top - len - 120, 0, 0, 0, null, { two: true, cls: 'b3-lamp' });
      face(260, 300, 0, top - len - 120, 0, 0, 90, null, { two: true, cls: 'b3-lamp' });
    });
  }

  /* ---------- the stand ---------- */
  var SLAT_X = 'repeating-linear-gradient(90deg,#c79a63 0 9px,transparent 9px 24px)';
  var SLAT_Z = 'repeating-linear-gradient(180deg,#c79a63 0 9px,transparent 9px 24px)';

  function startScene(name, cx, cz, views, label) {
    CX = cx; CZ = cz; gi = 0;
    scene = mk('b3-scene', world); scene.hidden = true;
    SC[name] = { el: scene, cx: cx, cz: cz, views: views, label: label };
    cur = scene; ox = CX; oz = CZ;
  }

  function buildSSG() {
  startScene('ssg', 3000, 4500, [
    ['all', 'Whole booth',   { yaw: 218, pitch: 17, zoom: 0.88, x: 3000, y: 1900, z: 4500 }],
    ['front', 'Front desk',  { yaw: 150, pitch: 9,  zoom: 1.75, x: 1500, y: 1500, z: 1800 }],
    ['cafe', 'Café',         { yaw: 196, pitch: 9,  zoom: 1.9,  x: 2600, y: 1500, z: 7200 }],
    ['wall', 'Back wall',    { yaw: -24, pitch: 8,  zoom: 1.15, x: 3000, y: 1900, z: 8200 }],
    ['top', 'From above',    { yaw: 180, pitch: 72, zoom: 0.95, x: 3000, y: 800,  z: 4500 }]
  ], 'Rotating 3D model of the Nutriventia stand at SupplySide Global 2026: a 6 by 9 metre island with dark space-themed graphic walls, a front desk, a merchandise corner with an LED wall, a café counter, meeting tables with white chairs, and a round white logo ring hanging above. Use the arrow keys to turn it.');
  // hall floor and the raised wood platform
  face(30000, 30000, CX, -105, CZ, 90, 0, null, { cls: 'b3-hall' });
  box(0, 6000, -100, 0, 0, 9000, { c: '#a88656', f: { top: { cls: 'b3-wood' } } });

  // 1. the tall block at the back: wall F outside, seating area and store room inside
  group();
  box(0, 6000, 0, 3500, 8900, 9000, { f: { pz: 'wall-f.jpg' } });
  face(3650, 3500, 4075, 1750, 8897, 0, 180, 'wall-c2.jpg');
  group();
  box(5900, 6000, 0, 3500, 6500, 8900, { f: { px: 'wall-a.jpg', nx: 'wall-c1.jpg' } });
  group();
  box(0, 100, 0, 3500, 6500, 8900, { f: { nx: 'wall-e.jpg' } });
  box(2150, 2250, 0, 3500, 6500, 8900, { f: { px: 'wall-c3.jpg' } });
  face(500, 3500, 2147, 1750, 6750, 0, -90, 'wall-g1.jpg');
  face(500, 3500, 103, 1750, 6750, 0, 90, 'wall-g3.jpg');
  box(100, 2150, 0, 3500, 7000, 7100, { f: { nz: 'wall-g2.jpg', px: 0, nx: 0 } });
  box(100, 2150, 1000, 1040, 6760, 7000, { c: WOOD, bottom: true });
  group();
  face(2250, 2400, 1125, 3500, 7700, 90, 0, '#1c1c1a', { two: true });
  box(0, 6000, 3300, 3500, 6500, 6600, { bottom: true });
  face(3650, 2300, 4075, 3380, 7750, 90, 0, SLAT_X, { two: true });
  pendant(700, 6750, 3300, 900);
  pendant(1550, 6750, 3300, 900);
  pendant(3300, 7500, 3380, 1000);
  pendant(4700, 7900, 3380, 1000);

  // 2. café counter in front of the alcove
  group();
  box(0, 2000, 0, 1000, 5500, 6050, { f: { nz: 'counter-2000.jpg', top: WOOD } });
  box(0, 550, 0, 1000, 6050, 6500, { f: { top: WOOD, nz: 0 } });
  face(1000, 1000, -3, 500, 6000, 0, -90, 'counter-1000.jpg');

  // 3. merch corner: LED wall facing the aisle, wall D behind it, slatted roof back to the café
  group();
  box(0, 2124, 0, 3500, 2500, 2600, {
    f: {
      pz: 'wall-d.jpg',
      nz: { cls: 'b3-merch', html: '<span class="b3-led"><i></i></span><span class="b3-pockets"><b></b><b></b><b></b><b></b><b></b></span>' }
    }
  });
  group();
  box(0, 90, 3350, 3500, 2600, 6500, { bottom: true });
  box(2034, 2124, 3350, 3500, 2600, 6500, { bottom: true });
  face(1944, 3900, 1062, 3440, 4550, 90, 0, SLAT_Z, { two: true });

  // 4. front desk at the corner
  group();
  box(0, 1500, 0, 950, 0, 600, { f: { nz: 'desk-1500.jpg', top: WOOD } });
  box(0, 600, 0, 950, 600, 2000, { f: { top: WOOD, nz: 0 } });
  face(2000, 950, -3, 475, 1000, 0, -90, 'desk-2000.jpg');

  // 5. the free-standing wall: wall H (with shelf) inside, wall B outside
  group();
  box(5900, 6000, 0, 2500, 1500, 5000, { f: { nx: 'wall-h.jpg', px: 'wall-b.jpg' } });
  box(5650, 5900, 900, 940, 1500, 5000, { c: WOOD, bottom: true });

  // 6. meeting tables, chairs, planters, floor logo
  group();
  table(4300, 1500); chair(4300, 820, 0); chair(4950, 1750, 115); chair(3650, 1750, -115);
  table(3300, 3500); chair(3300, 2820, 0); chair(3950, 3800, 115); chair(2650, 3800, -115);
  group();
  table(4500, 5300); chair(4500, 4620, 0); chair(5100, 5600, 115); chair(3900, 5600, -115);
  table(4100, 7700); chair(4100, 7050, 0); chair(3450, 7900, -100);
  box(4900, 5750, 0, 420, 7500, 8700, { c: '#8a4f33' });
  box(5550, 5750, 420, 820, 7500, 8700, { c: '#7c452c' });
  group();
  planter(5600, 1100); planter(2450, 2250); planter(2350, 5300); planter(1750, 350);
  face(2800, 614, 4300, 307, 220, 0, 180, 'logo-white.png', { two: true, cls: 'b3-logo' });

  // 7. suspended logo ring: 3 m across, 1.2 m high
  group(true);
  (function () {
    var N = 32, R = 1500, cx = 3300, cz = 3800, y = 5300, h = 1200;
    var seg = 2 * R * Math.tan(Math.PI / N);
    for (var i = 0; i < N; i++) {
      var a = (i + 0.5) * 2 * Math.PI / N, deg = a * 180 / Math.PI;
      var px = cx + R * Math.sin(a), pz = cz + R * Math.cos(a);
      var f = face(seg + 4, h, px, y, pz, 0, deg, null, { cls: 'b3-ring' });
      f.dataset.tex = 'ring-outer.jpg';
      f.style.backgroundSize = ((seg * N) * S) + 'px 100%';
      f.style.backgroundPosition = (-(i * seg) * S) + 'px 0';
      face(seg + 4, h, px, y, pz, 0, deg + 180, '#191918');
    }
    face(2 * R, 2 * R, cx, y - h / 2, cz, -90, 0, null, { round: true, two: true, cls: 'b3-glow' });
  })();
  }

  /* Vitafoods Asia 2026: rebuilt from Harsh's single render. Wall sizes are measured from that render's perspective
     (main wall about 6 m, store room about 2 x 1 m, side wall about 2 m, 2.5 m high assumed), not from a drawing. */
  function buildVFA() {
    var W = '#2b2c2e', ORANGE = '#d9642b';
    startScene('vfa', 4000, 1500, [
      ['all', 'Whole booth', { yaw: 212, pitch: 13, zoom: 1.2,  x: 4000, y: 1000, z: 1500 }],
      ['wall', 'Main wall',  { yaw: 184, pitch: 5,  zoom: 1.75, x: 5000, y: 1250, z: 3000 }],
      ['corner', 'Corner',   { yaw: 200, pitch: 6,  zoom: 2.3,  x: 1100, y: 1250, z: 2000 }],
      ['top', 'From above',  { yaw: 180, pitch: 72, zoom: 1.15, x: 4000, y: 400,  z: 1500 }]
    ], 'Rotating 3D model of the Nutriventia stand at Vitafoods Asia 2026: an L-shaped stand with a long dark graphic wall, a stats panel, six product circles on the side wall, a white counter and two round tables with white chairs. Use the arrow keys to turn it.');
    face(30000, 30000, CX, -25, CZ, 90, 0, null, { cls: 'b3-hall' });
    box(0, 8000, -20, 0, 0, 3000, { c: '#7d7f83', f: { top: '#a3a5a9' } });
    group();
    box(2000, 8000, 0, 2500, 3000, 3060, { c: W, f: { nz: 'vfa-main.jpg', px: ORANGE } });
    group();
    box(0, 2000, 0, 2500, 2000, 2060, { c: W, f: { nz: 'vfa-stats.jpg' } });
    box(1940, 2000, 0, 2500, 2060, 3000, { c: W, f: { px: 'vfa-side2.jpg' } });
    box(-60, 2000, 0, 2500, 3000, 3060, { c: W });
    face(1940, 940, 970, 2500, 2530, 90, 0, '#1f2022', { two: true });
    group();
    box(-60, 0, 0, 2500, 0, 3000, { c: W, f: { nz: ORANGE } });
    face(2000, 2500, 3, 1250, 1000, 0, 90, 'vfa-circles.jpg');
    group();
    [7200, 5900, 4600, 3300].forEach(function (x) { box(x - 130, x + 130, 2540, 2600, 2640, 2960, { c: '#9a9c9f', bottom: true }); });
    box(870, 1130, 2540, 2600, 1640, 1960, { c: '#9a9c9f', bottom: true });
    box(40, 360, 2540, 2600, 870, 1130, { c: '#9a9c9f', bottom: true });
    group();
    box(100, 1100, 0, 1000, 300, 1000, { c: '#e9e9e6', f: { px: 'vfa-counter.jpg', top: '#d8d8d4' } });
    box(7450, 7750, 0, 340, 2620, 2920, { c: '#1b1b1c' });
    group();
    table(5700, 1650); chair(5700, 970, 0); chair(6350, 1900, 115); chair(5050, 1900, -115);
    table(3300, 1650); chair(3300, 970, 0); chair(3950, 1900, 115); chair(2650, 1900, -115);
  }

  buildSSG();
  buildVFA();
  cur = world;

  /* ---------- textures load when the model is near the screen ---------- */
  var texDone = false;
  function loadTex() {
    if (texDone) return; texDone = true;
    var list = world.querySelectorAll('[data-tex]');
    for (var i = 0; i < list.length; i++) {
      list[i].style.backgroundImage = 'url(' + T + list[i].dataset.tex + ')';
    }
  }

  /* ---------- camera ---------- */
  var cam = { yaw: 250, pitch: 26, zoom: 0.8, x: 3000, y: 1700, z: 4500 };
  var goal = null, k = 1;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var playing = !reduce, visible = false, dragging = false, raf = 0, last = 0;
  var playBtn = root.querySelector('[data-b3="play"]');
  var viewBox = root.querySelector('.b3-views');

  function view(name) {
    for (var i = 0; i < act.views.length; i++) if (act.views[i][0] === name) return act.views[i][2];
    return null;
  }
  function show(name, replay) {
    var k2, b;
    for (k2 in SC) SC[k2].el.hidden = (k2 !== name);
    act = SC[name]; CX = act.cx; CZ = act.cz;
    root.setAttribute('data-scene', name);
    stage.setAttribute('aria-label', act.label);
    if (viewBox) {
      viewBox.innerHTML = '';
      act.views.forEach(function (v) {
        b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-b3-view', v[0]); b.textContent = v[1];
        viewBox.appendChild(b);
      });
    }
    var tabs = root.querySelectorAll('[data-b3-scene]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-b3-scene') === name;
      tabs[i].classList.toggle('is-on', on); tabs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (replay) {
      act.el.classList.remove('is-built'); void act.el.offsetWidth; act.el.classList.add('is-built');
      var a = view('all');
      cam = { yaw: a.yaw + 32, pitch: a.pitch + 9, zoom: a.zoom * 0.8, x: a.x, y: a.y, z: a.z };
      goal = a; mark('all'); if (!reduce) setPlaying(true);
      draw(); wake();
    }
  }

  function size() {
    var r = stage.getBoundingClientRect();
    k = Math.min(r.width / 1180, r.height / 800);
    stage.style.perspective = (1900 * k) + 'px';
    draw();
  }
  function draw() {
    var s = k * cam.zoom;
    world.style.transform = 'scale3d(' + s + ',' + s + ',' + s + ') rotateX(' + (-cam.pitch) + 'deg) rotateY(' + cam.yaw + 'deg) translate3d(' +
      (-(cam.x - CX) * S) + 'px,' + (cam.y * S) + 'px,' + (-(cam.z - CZ) * S) + 'px)';
  }
  function tick(t) {
    raf = 0;
    var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    var busy = false;
    if (goal) {
      var e = 1 - Math.pow(0.0015, dt), done = true;
      ['yaw', 'pitch', 'zoom', 'x', 'y', 'z'].forEach(function (p) {
        var d = goal[p] - cam[p];
        if (p === 'yaw') d = ((d + 540) % 360) - 180;
        cam[p] += d * e;
        if (Math.abs(d) > 0.05) done = false;
      });
      if (done) goal = null;
      busy = true;
    } else if (playing && !dragging) {
      cam.yaw = (cam.yaw + 7 * dt) % 360;
      busy = true;
    }
    if (busy) { draw(); if (visible) raf = requestAnimationFrame(tick); }
  }
  function wake() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function setPlaying(on) {
    playing = on;
    if (playBtn) { playBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); playBtn.textContent = on ? 'Pause' : 'Rotate'; }
    wake();
  }
  function mark(name) {
    var bs = root.querySelectorAll('[data-b3-view]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('is-on', bs[i].getAttribute('data-b3-view') === name);
  }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('button') : null;
    if (!b) return;
    var v = b.getAttribute('data-b3-view'), a = b.getAttribute('data-b3');
    var sc = b.getAttribute('data-b3-scene');
    if (sc && SC[sc]) { if (SC[sc] !== act) show(sc, true); }
    else if (v && view(v)) { goal = view(v); mark(v); if (v !== 'all') setPlaying(false); wake(); }
    else if (a === 'play') { goal = null; setPlaying(!playing); }
    else if (a === 'in' || a === 'out') {
      goal = { yaw: cam.yaw, pitch: cam.pitch, x: cam.x, y: cam.y, z: cam.z, zoom: Math.max(0.6, Math.min(3, cam.zoom * (a === 'in' ? 1.3 : 1 / 1.3))) };
      wake();
    }
  });

  var px = 0, py = 0;
  stage.addEventListener('pointerdown', function (ev) {
    if (ev.button) return;
    dragging = true; goal = null; px = ev.clientX; py = ev.clientY;
    stage.classList.add('is-drag');
    try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  stage.addEventListener('pointermove', function (ev) {
    if (!dragging) return;
    cam.yaw = (cam.yaw + (ev.clientX - px) * 0.35 + 360) % 360;
    cam.pitch = Math.max(2, Math.min(80, cam.pitch + (ev.clientY - py) * 0.25));
    px = ev.clientX; py = ev.clientY;
    mark('');
    draw();
  });
  function drop() { if (dragging) { dragging = false; stage.classList.remove('is-drag'); setPlaying(false); } }
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  stage.addEventListener('keydown', function (ev) {
    var kx = { ArrowLeft: -8, ArrowRight: 8 }[ev.key], ky = { ArrowUp: 4, ArrowDown: -4 }[ev.key];
    if (!kx && !ky) return;
    ev.preventDefault(); goal = null; setPlaying(false); mark('');
    if (kx) cam.yaw = (cam.yaw + kx + 360) % 360;
    if (ky) cam.pitch = Math.max(2, Math.min(80, cam.pitch + ky));
    draw();
  });

  window.addEventListener('resize', size);
  show('ssg', false);
  size();
  if (playBtn) { playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false'); playBtn.textContent = playing ? 'Pause' : 'Rotate'; }

  var built = false;
  function onSee(isIn) {
    visible = isIn;
    if (isIn) {
      loadTex();
      if (!built) { built = true; act.el.classList.add('is-built'); goal = view('all'); mark('all'); }
      wake();
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { onSee(es[es.length - 1].isIntersecting); }, { rootMargin: '200px 0px' }).observe(stage);
  } else { onSee(true); }
  root.classList.add('is-ready');
})();
