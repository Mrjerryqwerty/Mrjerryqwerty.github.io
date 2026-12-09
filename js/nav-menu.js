/* v18 (9 Dec 2026): phone section menu. On phones the bottom bar shows "Menu";
   it opens the full section list above the bar. Escape, a tap outside or picking a section closes it. */
(function () {
  "use strict";
  var nav = document.getElementById("site-nav");
  var btn = nav && nav.querySelector(".nav-menu");
  if (!btn) return;
  function set(open) {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Close" : "Menu";
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = !nav.classList.contains("is-open");
    set(open);
    if (open) { var a = nav.querySelector("ul a"); if (a) a.focus(); }
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("ul a")) set(false); });
  document.addEventListener("click", function (e) { if (nav.classList.contains("is-open") && !nav.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); btn.focus(); }
  });
  var mq = window.matchMedia("(min-width: 720px)");
  (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(function () { set(false); });
})();
