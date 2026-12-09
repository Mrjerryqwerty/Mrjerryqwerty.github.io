/* Marketing builds (9 Dec 2026, local until Harsh says to publish).
   Filter chips, rows that slide in, the icon of the row on screen plays (Jerry acts it out too, see jerry.js),
   numbers count up when a row opens, and "Built with" becomes pills.
   Everything still reads fine without this script: all rows show and the numbers are already in the HTML. */
(function () {
  "use strict";
  var d = document, w = window, sec = d.getElementById("builds");
  if (!sec) return;
  var rows = [].slice.call(sec.querySelectorAll(".build"));
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var flat = /[?&]flat=1/.test(w.location.search);
  var anim = !reduce && !flat && "IntersectionObserver" in w;

  /* "Built with" as pills */
  rows.forEach(function (li) {
    var p = li.querySelector(".build-tools");
    if (!p) return;
    var label = p.firstElementChild, text = "";
    [].slice.call(p.childNodes).forEach(function (n) { if (n !== label) text += n.textContent; });
    var items = text.split("·").map(function (s) { return s.trim(); }).filter(Boolean);
    while (p.lastChild && p.lastChild !== label) p.removeChild(p.lastChild);
    items.forEach(function (s) { var b = d.createElement("span"); b.className = "bx-pill"; b.textContent = s; p.appendChild(b); });
  });

  /* rows slide in as they reach the screen */
  if (anim) {
    sec.classList.add("bx-on");
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty("--i", k++);
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    rows.forEach(function (li) { io.observe(li); });
  }
  function replay(list) {
    if (!anim) return;
    list.forEach(function (li, i) { li.classList.remove("is-in"); li.style.setProperty("--i", i); });
    void sec.offsetWidth;
    list.forEach(function (li) { li.classList.add("is-in"); });
  }

  /* filter chips */
  var chips = [].slice.call(sec.querySelectorAll(".bx-chip")), status = sec.querySelector(".bx-status");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var cat = c.getAttribute("data-cat"), shown = [];
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      rows.forEach(function (li) {
        var on = cat === "all" || li.getAttribute("data-cat") === cat;
        li.hidden = !on;
        if (on) shown.push(li);
      });
      replay(shown);
      if (status) status.textContent = "Showing " + shown.length + " of " + rows.length + " builds.";
      mark();
    });
  });

  /* the row on screen (at the same line Jerry uses) gets .is-now, so its icon plays */
  var current = null, ticking = false;
  function mark() {
    ticking = false;
    var mid = w.innerHeight * 0.45, hit = null;
    rows.forEach(function (li) {
      if (li.hidden) return;
      var r = li.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) hit = li;
    });
    if (hit === current) return;
    if (current) current.classList.remove("is-now");
    current = hit;
    if (current) current.classList.add("is-now");
  }
  if (!reduce) {
    w.addEventListener("scroll", function () { if (!ticking) { ticking = true; w.requestAnimationFrame(mark); } }, { passive: true });
    w.addEventListener("resize", mark);
    mark();
  }

  /* numbers: the site's own counter in v2.js counts every [data-count] up the first time it is seen,
     so the stats count up when a row is first opened (data-group adds the thousands comma). */
})();
