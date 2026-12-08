/* v2 (2 Dec 2026): trailer intro, handwritten note, blur-to-sharp list, number count-up,
   floating envelope, theme switch. No storage, no network. Everything degrades to a static page. */
(function (d, w) {
  "use strict";
  var root = d.documentElement;
  var qs = new URLSearchParams(w.location.search);
  var flat = qs.get("flat") === "1";
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = flat || reduce;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---------- Theme: ?theme=<name>, or the footer button. Not stored.
     v7 (8 Dec 2026): three more palettes (amber, midnight, ember), each with a second highlight colour. ?palettes=1 shows a picker for comparing them. ---------- */
  var themeBtn = $("#theme-toggle");
  var THEMES = [["black", "Black + green", "#0A0D0B"], ["amber", "Green + amber", "#0A0D0B"], ["midnight-gold", "Midnight: cyan + gold", "#0A1020"], ["midnight-coral", "Midnight: cyan + coral", "#0A1020"], ["midnight-pink", "Midnight: cyan + pink", "#0A1020"], ["midnight-violet", "Midnight: cyan + violet", "#0A1020"], ["midnight", "Midnight: cyan + lime", "#0A1020"], ["ember", "Ember: coral + gold", "#120C0A"], ["green", "Deep green + lime", "#0B2A1C"]];
  function themeIndex(t) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i][0] === t) return i; return 2; }
  function setTheme(t) {
    var th = THEMES[themeIndex(t)];
    if (th[0] === "black") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", th[0]);
    if (themeBtn) themeBtn.textContent = "Colours: " + th[1] + ". Switch";
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", th[2]);
    $$(".pal-pick button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-pal") === th[0] ? "true" : "false"); });
  }
  if (qs.get("palettes") === "1") {
    var pp = el("div", "pal-pick"); pp.setAttribute("role", "group"); pp.setAttribute("aria-label", "Colour palette");
    THEMES.forEach(function (th) { var b = el("button", "", th[1]); b.type = "button"; b.setAttribute("data-pal", th[0]); b.addEventListener("click", function () { setTheme(th[0]); }); pp.appendChild(b); });
    d.body.appendChild(pp);
  }
  setTheme(qs.get("theme") || "midnight-gold");   // default since 8 Dec 2026: Harsh picked midnight cyan + gold
  if (themeBtn) themeBtn.addEventListener("click", function () { setTheme(THEMES[(themeIndex(root.getAttribute("data-theme") || "black") + 1) % THEMES.length][0]); });

  /* ---------- Trailer ---------- */
  var CARDS = [
    { big: "One <em>marketer.</em>", sub: "Mumbai, India · 2026" },
    { big: "Nearly <em>7</em> years.", sub: "hotels · phones · creators · software · nutraceuticals" },
    { big: "<em>5</em> markets.", sub: "India · UAE · Philippines · Singapore · United States" },
    { big: "<em>₹7 lakh,</em> rebuilt.", sub: "one ad campaign · seven short videos · one first lead" },
    { big: "<em>6.2M</em> views.", sub: "one reel · shot after hours" }
  ];
  var trailerTimer = 0, trailerEl = null, lastFocus = null;

  function endTrailer(fast) {
    if (!trailerEl) return;
    var t = trailerEl; trailerEl = null;
    w.clearTimeout(trailerTimer);
    d.removeEventListener("keydown", onTrailerKey, true);
    root.classList.remove("trailer-pending");
    function gone() {
      if (t.parentNode) t.parentNode.removeChild(t);
      root.classList.remove("trailer-on");
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      w.dispatchEvent(new Event("resize"));
      var hashEl = w.location.hash.length > 1 && d.getElementById(decodeURIComponent(w.location.hash.slice(1)));
      if (hashEl) hashEl.scrollIntoView({ behavior: "instant", block: "start" });   /* reloaded on a section link: go there after the trailer */
    }
    if (fast) { t.classList.add("is-shut"); w.setTimeout(function () { t.classList.add("is-open"); w.setTimeout(gone, 720); }, 30); return; }
    /* v18: the shutter closes over the last card, then Jerry's hands open it again */
    t.classList.add("is-shut");
    w.setTimeout(function () { t.classList.add("is-grab"); }, 640);     /* fingers slide out of the seam, top hand then bottom hand */
    w.setTimeout(function () { t.classList.add("is-strain"); }, 1330);  /* he strains: the shutter rattles */
    w.setTimeout(function () { t.classList.add("is-slit"); }, 1700);    /* it gives: a slit opens on the page */
    w.setTimeout(function () { t.classList.add("is-open"); }, 2380);    /* one last shove and the halves leave, hands and all */
    w.setTimeout(gone, 3120);
  }
  /* One of Jerry's hands, seen from the front: four fingers curled over the shutter's edge, and below the edge the palm,
     the steel watch (his left wrist only) and the rolled check cuff. Colours match js/jerry.js and follow the palette. */
  var handN = 0;
  function trailerHand(watch) {
    var id = "trh" + (++handN), OL = "#0B1430", F = [[8, 22, 30], [41, 7, 32], [76, 10, 32], [111, 26, 30]];
    var fingers = F.map(function (f, i) {
      var x = f[0], y = f[1], wd = f[2];
      return '<g class="tr-f" style="--i:' + i + '"><rect x="' + x + '" y="' + y + '" width="' + wd + '" height="80" rx="' + (wd / 2) + '" fill="url(#' + id + 's)" stroke="' + OL + '" stroke-width="3"/>' +
        '<rect x="' + (x + 7) + '" y="' + (y + 6) + '" width="' + (wd - 14) + '" height="14" rx="6.5" fill="#F4D3B4" opacity="0.8"/>' +
        '<path d="M' + (x + 8) + ' ' + (y + 34) + ' q' + (wd / 2 - 8) + ' 5 ' + (wd - 16) + ' 0" fill="none" stroke="#A8693F" stroke-width="2.5" stroke-linecap="round"/></g>';
    }).join("");
    var h = el("div", "tr-hand");
    h.innerHTML =
      '<svg class="tr-fingers" viewBox="0 0 150 66" aria-hidden="true" focusable="false"><defs><linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#DDA47A"/><stop offset="1" stop-color="#B8784E"/></linearGradient></defs>' + fingers + '</svg>' +
      '<svg class="tr-wrist" viewBox="0 0 150 74" aria-hidden="true" focusable="false"><defs>' +
        '<linearGradient id="' + id + 'p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98C62"/><stop offset="1" stop-color="#9E6240"/></linearGradient>' +
        '<pattern id="' + id + 'c" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" style="fill:var(--pop,#FFC857)"/><rect width="16" height="5" fill="#0A1020" opacity="0.22"/><rect width="5" height="16" fill="#0A1020" opacity="0.22"/><rect x="10" width="1.5" height="16" fill="#fff" opacity="0.45"/></pattern></defs>' +
        '<path d="M6 -4 H144 L130 34 H20Z" fill="url(#' + id + 'p)" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        (watch ? '<rect x="17" y="24" width="116" height="11" rx="3" fill="#9AA3AE" stroke="' + OL + '" stroke-width="2.5"/><circle cx="75" cy="29.5" r="9" fill="#111A30" stroke-width="3" style="stroke:var(--hot,#5CCBFF)"/>' : '') +
        '<rect x="10" y="' + (watch ? 37 : 32) + '" width="130" height="60" rx="10" fill="url(#' + id + 'c)" stroke="' + OL + '" stroke-width="3"/>' +
      '</svg>';
    return h;
  }
  function onTrailerKey(e) {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); endTrailer(true); }
    else if (e.key === "Tab") { e.preventDefault(); var b = trailerEl && $(".tr-skip", trailerEl); if (b) b.focus(); }
  }
  function playTrailer() {
    if (trailerEl) return;
    w.__trailerStarted = true;
    lastFocus = d.activeElement;
    w.scrollTo(0, 0);
    var t = el("div"); t.id = "trailer";
    t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-label", "Intro trailer. Press Escape to skip.");
    var screen = el("div", "tr-screen");
    var src = d.body.getAttribute("data-trailer-video");
    if (src) {
      var v = el("video", "tr-video"); v.muted = true; v.playsInline = true; v.loop = true; v.autoplay = true; v.setAttribute("aria-hidden", "true");
      v.addEventListener("error", function () { if (v.parentNode) v.parentNode.removeChild(v); });   /* no clip yet: type-only trailer */
      v.src = src; screen.appendChild(v); var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    screen.appendChild(el("div", "tr-grain"));
    var hudT = el("p", "tr-hud tr-hud--top"); var rec = el("span", "tr-rec", "Rec"); var tc = el("span", "tr-tc", "00:00:00:00");
    hudT.appendChild(rec); hudT.appendChild(tc); hudT.setAttribute("aria-hidden", "true");
    var hudB = el("p", "tr-hud tr-hud--bot"); hudB.appendChild(el("span", "", "A Harsh Kanojiya portfolio")); hudB.appendChild(el("span", "", "Scene 01 · Take 01")); hudB.setAttribute("aria-hidden", "true");
    var cards = el("div", "tr-cards"), nodes = [];
    CARDS.forEach(function (c) {
      var n = el("p", "tr-card"); var big = el("span", "tr-big"); big.innerHTML = c.big; n.appendChild(big); n.appendChild(el("span", "tr-sub", c.sub));
      cards.appendChild(n); nodes.push(n);
    });
    var title = el("p", "tr-card tr-card--title"); var tb = el("span", "tr-big"); tb.innerHTML = "<em>Pipeline,</em><br>not <span class=\"tr-hollow\">impressions.</span>";
    title.appendChild(tb); title.appendChild(el("span", "tr-sub", "Now showing")); cards.appendChild(title); nodes.push(title);
    screen.appendChild(hudT); screen.appendChild(hudB); screen.appendChild(cards);
    var barT = el("div", "tr-bar tr-bar--top"), barB = el("div", "tr-bar tr-bar--bot");
    barT.appendChild(trailerHand(true)); barB.appendChild(trailerHand(false));
    t.appendChild(screen); t.appendChild(barT); t.appendChild(barB);
    var skip = el("button", "tr-skip", "Skip trailer"); skip.type = "button"; t.appendChild(skip);
    d.body.appendChild(t);
    trailerEl = t;
    root.classList.add("trailer-on"); root.classList.remove("trailer-pending");
    t.addEventListener("click", function () { endTrailer(true); });
    d.addEventListener("keydown", onTrailerKey, true);
    try { skip.focus({ preventScroll: true }); } catch (e) {}

    var t0 = w.performance.now();
    (function tick() {
      if (!trailerEl) return;
      var ms = w.performance.now() - t0, f = Math.floor(ms / 41.67);
      function p2(n) { return (n < 10 ? "0" : "") + n; }
      tc.textContent = "00:00:" + p2(Math.floor(f / 24) % 60) + ":" + p2(f % 24);
      w.requestAnimationFrame(tick);
    })();

    var i = -1, HOLD = 760, LAST = 1500;
    (function next() {
      if (!trailerEl) return;
      if (i >= 0) nodes[i].classList.remove("is-on");
      i += 1;
      if (i >= nodes.length) { endTrailer(false); return; }
      nodes[i].classList.add("is-on");
      trailerTimer = w.setTimeout(next, i === nodes.length - 1 ? LAST : HOLD);
    })();
  }
  var want = root.classList.contains("trailer-pending") || qs.get("trailer") === "1";
  if (want && !flat) playTrailer(); else root.classList.remove("trailer-pending");
  var replay = $("#replay-trailer");
  if (replay) replay.addEventListener("click", function () { playTrailer(); });

  /* ---------- Handwritten note: words land one by one ---------- */
  var note = $("#note"), quote = note && $(".note-quote p", note);
  if (quote) {
    var words = quote.textContent.trim().split(/\s+/); quote.textContent = "";
    var sr = el("span", "sr-only", words.join(" ")); quote.appendChild(sr);
    words.forEach(function (wd, k) { var s = el("span", "w", wd); s.style.setProperty("--i", k); s.setAttribute("aria-hidden", "true"); quote.appendChild(s); quote.appendChild(d.createTextNode(" ")); });
    if (still || !("IntersectionObserver" in w)) note.classList.add("is-in");
    else { var nio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { note.classList.add("is-in"); nio.disconnect(); } }); }, { threshold: 0.35 }); nio.observe(note); }
  }

  /* ---------- Blur-to-sharp list: the item nearest the middle of the screen is in focus ---------- */
  var blurItems = $$("#person .blur-list li"), blurRaf = 0, blurOn = false;
  function blurFrame() {
    blurRaf = 0;
    var mid = w.innerHeight * 0.5, span = w.innerHeight * 0.42;
    blurItems.forEach(function (li) {
      var r = li.getBoundingClientRect(), dist = Math.abs(r.top + r.height / 2 - mid) / span;
      var b = Math.max(0, Math.min(1, (dist - 0.16) / 0.84)) * 13;
      li.style.setProperty("--b", b.toFixed(2));
    });
  }
  function blurKick() { if (blurOn && !blurRaf) blurRaf = w.requestAnimationFrame(blurFrame); }
  if (blurItems.length && !still && "IntersectionObserver" in w) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { blurOn = e.isIntersecting; blurKick(); }); }, { rootMargin: "20% 0px" }).observe($("#person"));
    w.addEventListener("scroll", blurKick, { passive: true }); w.addEventListener("resize", blurKick);
  }

  /* ---------- Numbers wall: count up once, when seen ---------- */
  var counters = $$("[data-count]");
  function fmt(n, dec, group) {
    var s = dec ? n.toFixed(dec) : String(Math.round(n));
    if (group) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return s;
  }
  function runCount(node) {
    var end = parseFloat(node.getAttribute("data-count")), dec = (node.getAttribute("data-count").split(".")[1] || "").length;
    var pre = node.getAttribute("data-prefix") || "", suf = node.getAttribute("data-suffix") || "", group = node.hasAttribute("data-group");
    var t0 = w.performance.now(), dur = 900 + Math.min(700, end * 2);
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.textContent = pre + fmt(end * e, dec, group) + suf;
      if (k < 1) w.requestAnimationFrame(step);
    })(t0);
  }
  if (counters.length && !still && "IntersectionObserver" in w) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cio.unobserve(e.target); runCount(e.target); } }); }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Floating envelope ---------- */
  var fab = $("#mail-fab");
  if (fab) {
    var lastY = w.scrollY, fabRaf = 0, settle = 0;
    w.addEventListener("scroll", function () {
      if (fabRaf || still) return;
      fabRaf = w.requestAnimationFrame(function () {
        fabRaf = 0;
        var dy = w.scrollY - lastY; lastY = w.scrollY;
        var v = Math.max(-28, Math.min(28, dy));
        fab.style.setProperty("--my", (-v * 0.9).toFixed(1) + "px");
        fab.style.setProperty("--mr", (-6 + v * 0.55).toFixed(1) + "deg");
        w.clearTimeout(settle);
        settle = w.setTimeout(function () { fab.style.removeProperty("--my"); fab.style.removeProperty("--mr"); }, 140);
      });
    }, { passive: true });
    fab.addEventListener("click", function () {
      if (still) return;
      fab.classList.add("is-sent");
      w.setTimeout(function () { fab.classList.remove("is-sent"); }, 2600);
    });
    var contact = $("#contact"), footer = $("#site-footer");
    if ("IntersectionObserver" in w && contact) {
      var seen = {};
      var fio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
        fab.classList.toggle("is-hidden", !!(seen.contact || seen["site-footer"]));
      }, { threshold: 0.15 });
      fio.observe(contact); if (footer) fio.observe(footer);
    }
  }
  /* ---------- Data wall: on phones show the 12 headline figures, with a button for the rest ---------- */
  var wall = $("#wall-list"), wallBtn = $("#wall-more");
  if (wall && wallBtn) {
    var wallTotal = wall.children.length;
    var paintWall = function (open) {
      wall.classList.toggle("is-open", open);
      wallBtn.setAttribute("aria-expanded", open ? "true" : "false");
      wallBtn.textContent = open ? "Show the top 12 only" : "Show all " + wallTotal + " figures";
    };
    paintWall(false);
    wallBtn.addEventListener("click", function () {
      var open = !wall.classList.contains("is-open");
      paintWall(open);
      if (!open) wall.scrollIntoView({ block: "start" });
    });
  }

  /* ==================== Effects pass (3 Dec 2026) ==================== */
  var raf = w.requestAnimationFrame.bind(w);
  var finePointer = !!(w.matchMedia && w.matchMedia("(hover: hover) and (pointer: fine)").matches);
  if (!still) root.classList.add("fx-on");

  /* ---------- Page tint: green while the data sections are on screen ---------- */
  if (!still && "IntersectionObserver" in w) {
    var toneSeen = {};
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { toneSeen[e.target.id] = e.isIntersecting; });
      if (toneSeen.proof || toneSeen.targets) root.setAttribute("data-tone", "green"); else root.removeAttribute("data-tone");
    }, { rootMargin: "-45% 0px -45% 0px" });
    ["proof", "targets"].forEach(function (id) { var s = d.getElementById(id); if (s) tio.observe(s); });
  }

  /* ---------- Menu words roll on hover ---------- */
  if (!still && finePointer) {
    $$("#site-nav a, #site-footer .foot-index a > span:first-child").forEach(function (n) {
      if (n.children.length) return;
      var txt = n.textContent; n.textContent = "";
      var r = el("span", "roll"), b = el("span", "roll-b", txt);
      b.setAttribute("aria-hidden", "true");
      r.appendChild(el("span", "roll-a", txt)); r.appendChild(b); n.appendChild(r);
    });
  }

  /* ---------- Pictures and cards rise in ---------- */
  if (!still && "IntersectionObserver" in w) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { rio.unobserve(e.target); e.target.classList.add("is-in"); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("#work .reel > li, #work .sw-award, #proof .markets > li, #targets .targets > li").forEach(function (n) {
      if (n.closest(".reveal")) return;
      var i = Array.prototype.indexOf.call(n.parentNode.children, n);
      n.style.setProperty("--d", ((i % 3) * 0.09).toFixed(2) + "s");
      n.classList.add("fx-rise"); rio.observe(n);
    });
  }

  /* ---------- Work cards pinned: vertical scroll moves the row sideways. Word band drifts. ---------- */
  var picks = $("#picks"), pRow = picks && $(".picks-row", picks), header = $("#site-header"), band = $("#wordwall");
  /* v3 (8 Dec 2026): scroll lock switched off; the cards are a plain grid (css/v3.css). To bring it back, restore the line below.
  var pinMQ = w.matchMedia ? w.matchMedia("(min-width: 900px) and (min-height: 640px) and (hover: hover) and (pointer: fine)") : null; */
  var pinMQ = null;
  var pinOn = false, pinTravel = 0, pinStart = 0, fxRaf = 0;
  function headH() { return header && w.getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0; }
  function paintFx() {
    fxRaf = 0;
    if (pinOn) {
      var top = picks.getBoundingClientRect().top - headH();
      var p = pinTravel ? Math.max(0, Math.min(1, -top / pinTravel)) : 0;
      picks.style.setProperty("--picks-x", (pinStart - p * pinTravel).toFixed(1) + "px");
      picks.style.setProperty("--picks-h-o", (1 - Math.min(1, p * 2.4) * 0.74).toFixed(2));
    }
    if (band && !still) {
      var r = band.getBoundingClientRect(), vh = w.innerHeight;
      if (r.bottom > 0 && r.top < vh) band.style.setProperty("--wx", (((vh - r.top) / (vh + r.height)) - 0.5).toFixed(3));
    }
  }
  function measurePin() {
    if (!picks || !pRow || still || !pinMQ) return;
    var want = pinMQ.matches;
    if (want !== pinOn) {
      pinOn = want; root.classList.toggle("picks-pinned", want);
      if (!want) { picks.style.removeProperty("--picks-travel"); picks.style.removeProperty("--picks-x"); picks.style.removeProperty("--picks-h-o"); }
    }
    if (pinOn) {
      var vw = root.clientWidth;
      pinStart = Math.round(vw * 0.6);
      pinTravel = Math.max(0, pinStart + pRow.scrollWidth - vw);
      picks.style.setProperty("--picks-travel", pinTravel + "px");
    }
    paintFx();
  }
  if ((picks && pRow) || band) {
    w.addEventListener("scroll", function () { if (!fxRaf) fxRaf = raf(paintFx); }, { passive: true });
    w.addEventListener("resize", measurePin);
    w.addEventListener("load", measurePin);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(measurePin);
    measurePin();
    if (pRow) pRow.addEventListener("focusin", function (e) {
      var a = e.target.closest && e.target.closest(".pick");
      if (!pinOn || !a || !a.matches(":focus-visible")) return;
      var li = a.parentNode, vw = root.clientWidth;
      var p = pinTravel ? Math.max(0, Math.min(1, (pinStart + li.offsetLeft + li.offsetWidth / 2 - vw / 2) / pinTravel)) : 0;
      w.scrollTo(0, picks.getBoundingClientRect().top + w.scrollY - headH() + p * pinTravel);
    });
  }

  /* ---------- Cursor label: names the action under the mouse ---------- */
  if (!still && finePointer) {
    var VERBS = [
      ["#trailer", "skip"],
      ["#mail-fab, a[href^='mailto:']", "write"],
      ["[data-resume-link]", "r\u00e9sum\u00e9"],
      ["#picks .pick", "open"],
      [".reel-item a", "enlarge"],
      ["#replay-trailer", "replay"],
      ["#copy-email", "copy"],
      [".kr-bet-btn, .kr-switch, .kr-skip, .fl-choice, .fl-reset, .af-chip, .af-stepbtn, .af-range, .af-box, .af-again", "play"],
      ["summary", "open"],
      ["a[target='_blank']", "visit"]
    ];
    var tag = el("div"), tagIn = el("span", "ct-in");
    tag.id = "cursor-tag"; tag.setAttribute("aria-hidden", "true"); tag.appendChild(tagIn); d.body.appendChild(tag);
    var tx = -200, ty = -200, cx = -200, cy = -200, tagRaf = 0, tagVerb = "";
    var setVerb = function (v) {
      if (v === tagVerb) return;
      tagVerb = v;
      if (!v) { tag.classList.remove("is-on"); return; }
      tagIn.textContent = "";
      v.split("").forEach(function (ch, i) { var s = el("span", "ct-ch", ch); s.style.setProperty("--i", i); tagIn.appendChild(s); });
      tag.classList.add("is-on");
    };
    var verbFor = function (node) {
      if (!node || !node.closest) return "";
      for (var i = 0; i < VERBS.length; i++) {
        var m = node.closest(VERBS[i][0]);
        if (m) return (m.tagName === "SUMMARY" && m.parentNode.open) ? "close" : VERBS[i][1];
      }
      return "";
    };
    var tagLoop = function () {
      cx += (tx - cx) * 0.3; cy += (ty - cy) * 0.3;
      tag.style.setProperty("--cx", cx.toFixed(1) + "px"); tag.style.setProperty("--cy", cy.toFixed(1) + "px");
      tagRaf = (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.4) ? raf(tagLoop) : 0;
    };
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (cx < -100) { cx = e.clientX; cy = e.clientY; }
      tx = e.clientX; ty = e.clientY;
      setVerb(verbFor(e.target));
      if (!tagRaf) tagRaf = raf(tagLoop);
    }, { passive: true });
    root.addEventListener("mouseleave", function () { setVerb(""); });
    w.addEventListener("blur", function () { setVerb(""); });
    w.addEventListener("scroll", function () { if (tagVerb) setVerb(verbFor(d.elementFromPoint(tx, ty))); }, { passive: true });
  }

})(document, window);
