/* Experience as a train line (9 Dec 2026, local until Harsh says to publish).
   The rail fills gold down to the reading line (45% of the screen, the same line Jerry uses),
   every stop above it is "reached" (its logo turns from grey to full colour) and the stop on the line is "now".
   Without this script, or with reduced motion, the whole line shows as reached. */
(function () {
  "use strict";
  var d = document, w = window, list = d.querySelector("#career .roles");
  if (!list) return;
  var rows = [].slice.call(list.querySelectorAll(".role"));
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var flat = /[?&]flat=1/.test(w.location.search);
  if (reduce || flat) { rows.forEach(function (r) { r.classList.add("is-reached"); }); return; }

  var ticking = false;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function update() {
    ticking = false;
    var line = w.innerHeight * 0.45, lr = list.getBoundingClientRect();
    var top = lr.top + 34, h = lr.height - 68;
    list.style.setProperty("--p", h > 0 ? clamp((line - top) / h).toFixed(4) : "1");
    var now = null;
    rows.forEach(function (r) {
      if (r.hidden) return;
      var stop = r.querySelector(".role-logo"), sr = stop ? stop.getBoundingClientRect() : r.getBoundingClientRect();
      r.classList.toggle("is-reached", sr.top + sr.height / 2 <= line);
      var rr = r.getBoundingClientRect();
      if (rr.top <= line && rr.bottom >= line) now = r;
    });
    rows.forEach(function (r) { r.classList.toggle("is-now", r === now); });
  }
  function ask() { if (!ticking) { ticking = true; w.requestAnimationFrame(update); } }
  w.addEventListener("scroll", ask, { passive: true });
  w.addEventListener("resize", ask);
  list.addEventListener("toggle", ask, true);
  update();
})();
