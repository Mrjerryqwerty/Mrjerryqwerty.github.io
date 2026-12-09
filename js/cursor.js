/* Ball cursor with a trail (8 Dec 2026). Mouse devices only; off for touch, reduced motion and ?flat=1. */
(function () {
  "use strict";
  var w = window, d = document, root = d.documentElement;
  if (!w.matchMedia || !w.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (w.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (/[?&]flat=1/.test(w.location.search)) return;

  var c = d.createElement("canvas");
  c.id = "ball-cursor";
  c.setAttribute("aria-hidden", "true");
  d.body.appendChild(c);
  var ctx = c.getContext("2d");
  if (!ctx) { c.remove(); return; }

  var W = 0, H = 0, TRAIL = 22;
  var mx = 0, my = 0, x = 0, y = 0, r = 7, goal = 7, pts = [];
  var on = false, raf = 0, still = 0, n = 0, col = "#FFC857";

  function size() {
    var dpr = Math.min(w.devicePixelRatio || 1, 2);
    W = w.innerWidth; H = w.innerHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function colour() {
    var v = w.getComputedStyle(root).getPropertyValue("--pop").trim();
    if (v) col = v;
  }
  function draw() {
    raf = 0;
    if (n++ % 90 === 0) colour();
    x += (mx - x) * 0.34; y += (my - y) * 0.34;
    r += (goal - r) * 0.2;
    pts.unshift({ x: x, y: y });
    if (pts.length > TRAIL) pts.pop();
    ctx.clearRect(0, 0, W, H);
    if (on) {
      ctx.lineCap = "round";
      ctx.strokeStyle = col;
      for (var i = 1; i < pts.length; i++) {
        var k = 1 - i / pts.length;
        ctx.globalAlpha = k * 0.5;
        ctx.lineWidth = Math.max(1, r * 2 * k);
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
      ctx.globalAlpha = goal > 8 ? 0.55 : 1;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 1;
    }
    var last = pts[pts.length - 1];
    var moving = Math.abs(mx - x) > 0.1 || Math.abs(my - y) > 0.1 || Math.abs(goal - r) > 0.1 || Math.abs(last.x - x) > 0.1 || Math.abs(last.y - y) > 0.1;
    still = moving ? 0 : still + 1;
    if (on && still < 4) raf = w.requestAnimationFrame(draw);
  }
  function kick() { still = 0; if (!raf) raf = w.requestAnimationFrame(draw); }

  d.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    /* a modal <dialog> (the lead record) sits in the browser's top layer, above this canvas:
       hand back the normal cursor there, or no cursor shows at all (Harsh, 9 Dec 2026) */
    if (e.target && e.target.closest && e.target.closest("dialog[open]")) { if (on) off(); return; }
    if (!on) { on = true; x = mx; y = my; pts = []; root.classList.add("has-ball"); }
    var t = e.target && e.target.closest ? e.target : null;
    if (t && t.closest("input, textarea, select")) goal = 0;
    else if (t && t.closest("a, button, [role='button'], summary, label, .b3-stage")) goal = 15;
    else goal = 7;
    kick();
  }, { passive: true });
  function off() { on = false; root.classList.remove("has-ball"); ctx.clearRect(0, 0, W, H); }
  root.addEventListener("mouseleave", off);
  w.addEventListener("blur", off);
  w.addEventListener("resize", function () { size(); kick(); });
  size(); colour();
})();
