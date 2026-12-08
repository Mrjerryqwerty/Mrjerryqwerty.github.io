/* ==========================================================================
   Harsh Kanojiya portfolio · main.js  (the build spec calls this core.js)
   window.HK (event bus + lead score) and every core interaction.
   Classic deferred script. No storage, no network, no scroll-jacking.
   ========================================================================== */
(function () {
  "use strict";
  var w = window, d = document, root = d.documentElement;
  var boot = w.__hkBoot || (w.__hkBoot = {
    flat: /[?&]flat=1(?:&|$)/.test(w.location.search || ""), debug: false,
    reducedMotion: false, errors: [], flush: null
  });

  /* ---- ?debug=1: error sink, first act (spec 8.2) ---- */
  if (boot.debug && d.body) {
    var sink = d.createElement("pre");
    sink.id = "hk-errors";
    d.body.appendChild(sink);
    boot.flush = function () { sink.textContent = boot.errors.join("\n"); };
    boot.flush();
  }
  function report(where, err) {
    var msg = where + ": " + (err && (err.stack || err.message) || err);
    if (boot.debug) { boot.errors.push(msg); if (boot.flush) boot.flush(); }
    else if (w.console && w.console.error) w.console.error(msg);
  }

  /* ---- flags ---- */
  var fine = false;
  try { fine = w.matchMedia("(hover: hover) and (pointer: fine)").matches; } catch (e) {}
  var flags = { flat: !!boot.flat, debug: !!boot.debug, reducedMotion: !!boot.reducedMotion, finePointer: fine };
  var still = flags.flat || flags.reducedMotion;

  /* ---- event bus ---- */
  var listeners = {};
  function off(name, fn) {
    var a = listeners[name], i = a ? a.indexOf(fn) : -1;
    if (i > -1) a.splice(i, 1);
  }
  function on(name, fn) {
    if (typeof fn !== "function") return function () {};
    (listeners[name] || (listeners[name] = [])).push(fn);
    return function () { off(name, fn); };
  }
  function emit(name, data) {
    var a = (listeners[name] || []).slice();
    for (var i = 0; i < a.length; i++) {
      try { a[i](data); } catch (err) { report("listener for " + name, err); }
    }
  }

  /* ---- lead score (memory only) ---- */
  var total = 0, enabled = true, used = {}, entries = [], crossed = {};
  var THRESHOLDS = [[20, "lead"], [45, "mql"], [70, "sql"]], TIME_ONLY = true;
  function status() {
    var o = total >= 70 ? ["hot", "Hot", "sql", "SQL", "Sales-qualified lead: ready for a human."]
      : total >= 45 ? ["warm", "Warm", "mql", "MQL", "Marketing-qualified lead: marketing thinks you're interested."]
      : total >= 20 ? ["warm", "Warm", "lead", "Lead", "You've shown interest."]
      : ["cold", "Cold", "visitor", "Visitor", "Just looking. Fair enough."];
    return { score: total, enabled: enabled, tier: o[0], label: o[1], stage: o[2], stageLabel: o[3], gloss: o[4] };
  }
  function add(points, reason, key) {
    if (!enabled) return total;
    key = key == null ? "" : String(key);
    if (TIME_ONLY && key.indexOf("time:") !== 0 && key.indexOf("form:") !== 0) return total;   /* v10 (8 Dec 2026): Harsh asked for the score to come from time on the site */
    if (key && used[key]) return total;
    points = Math.round(Number(points));
    if (!isFinite(points)) points = 0;
    reason = reason == null ? "" : String(reason);
    if (key) used[key] = true;
    var before = total;
    total = Math.max(0, Math.min(999, total + points));
    entries.push({ n: entries.length + 1, points: points, reason: reason, key: key, total: total });
    emit("score:change", { score: total, delta: points, reason: reason, key: key, status: status() });
    THRESHOLDS.forEach(function (t) {
      if (!crossed[t[0]] && before < t[0] && total >= t[0]) {
        crossed[t[0]] = true;
        emit("score:threshold", { at: t[0], stage: t[1], score: total, status: status() });
      }
    });
    return total;
  }
  function reset() {
    total = 0; entries = []; used = {}; crossed = {};
    emit("score:reset", {});
    emit("score:change", { score: 0, delta: 0, reason: "Record reset.", key: "reset", status: status() });
    return 0;
  }
  function setEnabled(v) {
    enabled = !!v;
    emit("score:enabled", { enabled: enabled });
    return enabled;
  }

  var STAGES = [null,
    { n: 1, name: "Awareness", label: "Who this is" },
    { n: 2, name: "Interest", label: "The work" },
    { n: 3, name: "Consideration", label: "The career" },
    { n: 4, name: "Evaluation", label: "How I work" },
    { n: 5, name: "Handoff", label: "Contact" }];

  var HK = w.HK = {
    version: "1",
    flags: flags,
    on: on, off: off, emit: emit,
    stage: { n: 1, name: "Awareness", label: "Who this is", sectionId: "top" },
    score: {
      add: add,
      get: function () { return total; },
      has: function (key) { return !!used[String(key)]; },
      status: status,
      log: function () {
        return entries.map(function (e) { return { n: e.n, points: e.points, reason: e.reason, key: e.key, total: e.total }; });
      },
      reset: reset,
      setEnabled: setEnabled,
      isEnabled: function () { return enabled; }
    }
  };
  on("module:ready", function (data) {
    var id = data && data.id ? String(data.id).replace(/[^a-z0-9-]/gi, "") : "";
    if (id) root.classList.add("has-" + id);
  });

  /* ---- helpers ---- */
  function $(sel, ctx) { return (ctx || d).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function el(tag, cls) { var n = d.createElement(tag); if (cls) n.className = cls; return n; }
  function now() { return w.performance && w.performance.now ? w.performance.now() : Date.now(); }
  function pad3(n) { return ("00" + n).slice(-3); }
  function safe(name, fn) { try { fn(); } catch (err) { report("core " + name, err); } }
  /* In ?flat=1 only the visit scores, so screenshots are deterministic (spec 8.3). */
  function award(points, reason, key) {
    if (flags.flat && key !== "visit") return total;
    return add(points, reason, key);
  }
  function afterPaint(fn) {
    var done = false;
    function run() { if (!done) { done = true; fn(); } }
    if (w.requestAnimationFrame) w.requestAnimationFrame(function () { w.requestAnimationFrame(run); });
    setTimeout(run, 400);
  }
  var hasIO = "IntersectionObserver" in w;

  /* ---- v10: time on the page is the score. +5 for every 15 seconds the tab is in view, up to 100. ---- */
  safe("time score", function () {
    if (flags.flat) return;
    var secs = 0, n = 0;
    on("score:reset", function () { secs = 0; n = 0; });
    setInterval(function () {
      if (d.hidden || !enabled || n >= 20) return;
      secs++;
      if (secs % 15 !== 0) return;
      n++;
      var m = Math.floor(secs / 60), s = secs % 60;
      add(5, (m ? m + " min " : "") + (s ? s + " s " : "") + "on the page.", "time:" + n);
    }, 1000);
  });

  /* ---- ?flat=1: open every core <details> before anything is measured ---- */
  safe("flat", function () {
    if (flags.flat) $$("details").forEach(function (det) { det.open = true; });
  });

  /* ---- 5.3 hero: fit guard, PIPELINE gauge, hollow letters ---- */
  safe("hero", function () {
    var hero = $("#top"), h1 = $(".hero-h1");
    if (!hero || !h1) return;
    var rows = $$(".h1-row", h1), centres = false;

    var solid = $("[data-gauge]", h1);
    if (solid) {
      var gauge = el("span", "gauge"), inner = el("span", "gauge-in");
      gauge.setAttribute("aria-hidden", "true");
      inner.textContent = solid.textContent;
      gauge.appendChild(inner);
      solid.appendChild(gauge);
      var first = !still;
      var setGauge = function () {
        var s = status();
        solid.style.setProperty("--g", (s.enabled ? Math.min(s.score / 70, 1) * 100 : 0).toFixed(1) + "%");
      };
      on("score:change", function () {
        if (first) { first = false; afterPaint(setGauge); } else setGauge();
      });
      on("score:enabled", setGauge);
    }

    var hollow = $("[data-flutter]", h1), letters = [];
    if (hollow) {
      var word = hollow.textContent, sr = el("span", "sr-only");
      hollow.textContent = "";
      sr.textContent = word;
      hollow.appendChild(sr);
      word.split("").forEach(function (ch) {
        var s = el("span", "ltr");
        s.setAttribute("aria-hidden", "true");
        s.textContent = ch;
        hollow.appendChild(s);
        letters.push({ el: s, cx: 0, cy: 0, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 });
      });
    }

    /* Fit guard: only ever acts when the headline would overflow its column. */
    function fit() {
      h1.style.removeProperty("--hero-fit");
      var cw = h1.clientWidth, sw = 0;
      rows.forEach(function (r) { sw = Math.max(sw, r.scrollWidth); });
      if (cw > 0 && sw > cw) h1.style.setProperty("--hero-fit", (cw / sw * 0.98).toFixed(3));
      centres = false;
    }
    var fitTimer = 0;
    fit();
    w.addEventListener("resize", function () { clearTimeout(fitTimer); fitTimer = setTimeout(fit, 150); });
    if (d.fonts && d.fonts.ready && d.fonts.ready.then) d.fonts.ready.then(fit, function () {});
    setTimeout(fit, 1500);

    if (!hollow || still) return;
    function pushed() { award(0, "Pushed the word IMPRESSIONS around. Score change: 0.", "impressions"); }

    if (!fine) {            /* touch: a tap puffs the letters once */
      hollow.addEventListener("click", function () {
        if (hollow.classList.contains("is-puffed")) return;
        hollow.classList.add("is-puffed");
        setTimeout(function () { hollow.classList.remove("is-puffed"); }, 450);
        pushed();
      });
      return;
    }

    /* fine pointer: letters spring away from the cursor. PIPELINE never moves. */
    root.classList.add("can-flutter");
    var px = 0, py = 0, inside = false, raf = 0, em = 100, R = 110, told = false;
    function measure() {
      em = parseFloat(w.getComputedStyle(hollow).fontSize) || 100;
      R = em * 1.1;
      letters.forEach(function (L) {
        var b = L.el.getBoundingClientRect();
        L.cx = b.left + b.width / 2 - L.x;
        L.cy = b.top + b.height / 2 - L.y;
      });
      centres = true;
    }
    function rest() {
      letters.forEach(function (L) {
        L.x = L.y = L.r = L.vx = L.vy = L.vr = 0;
        L.el.style.transform = "";
        L.el.style.willChange = "";
      });
    }
    function frame() {
      raf = 0;
      if (d.hidden) { rest(); return; }
      if (inside && !centres) measure();
      var moving = false, home = true, max = em * 0.22;
      for (var i = 0; i < letters.length; i++) {
        var L = letters[i], tx = 0, ty = 0, tr = 0;
        if (inside) {
          var dx = L.cx - px, dy = L.cy - py, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < R) {
            var k = 1 - dist / R, inv = dist > 0.001 ? 1 / dist : 0;
            tx = dx * inv * k * k * max;
            ty = dy * inv * k * k * max;
            tr = k * 14 * (dx >= 0 ? 1 : -1);
            if (!told) { told = true; pushed(); }
          }
        }
        L.vx = (L.vx + (tx - L.x) * 0.12) * 0.78; L.x += L.vx;
        L.vy = (L.vy + (ty - L.y) * 0.12) * 0.78; L.y += L.vy;
        L.vr = (L.vr + (tr - L.r) * 0.12) * 0.78; L.r += L.vr;
        if (Math.abs(tx - L.x) > 0.1 || Math.abs(ty - L.y) > 0.1 || Math.abs(tr - L.r) > 0.1 ||
            Math.abs(L.vx) > 0.05 || Math.abs(L.vy) > 0.05 || Math.abs(L.vr) > 0.05) moving = true;
        if (tx || ty || tr) home = false;
        L.el.style.transform = "translate3d(" + L.x.toFixed(2) + "px," + L.y.toFixed(2) + "px,0) rotate(" + L.r.toFixed(2) + "deg)";
      }
      if (moving) raf = w.requestAnimationFrame(frame);
      else if (home) rest();
      else letters.forEach(function (L) { L.el.style.willChange = ""; });   /* resting under the pointer */
    }
    function wake() {
      if (raf || d.hidden) return;
      letters.forEach(function (L) { L.el.style.willChange = "transform"; });
      raf = w.requestAnimationFrame(frame);
    }
    hero.addEventListener("pointerenter", function () { centres = false; told = false; });
    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      px = e.clientX; py = e.clientY; inside = true;
      wake();
    }, { passive: true });
    hero.addEventListener("pointerleave", function () { inside = false; wake(); });
    w.addEventListener("scroll", function () {
      centres = false;
      if (inside) { inside = false; wake(); }
    }, { passive: true });
  });

  /* ---- 5.3 / 5.8 record tag, contact garnish, visit receipt ---- */
  var visMs = 0, visSince = d.hidden ? 0 : now(), contactOn = false, tick = 0, pipeline = 0, rc = null;
  function renderReceipt() {
    if (!rc) return;
    var s = status(), sec = Math.floor((visMs + (visSince ? now() - visSince : 0)) / 1000), toys = 0;
    ["kytes:", "leak:", "adfix:"].forEach(function (p) {
      if (entries.some(function (e) { return e.key.indexOf(p) === 0; })) toys++;
    });
    rc.time.textContent = Math.floor(sec / 60) + " min " + (sec % 60) + " s";
    rc.toys.textContent = toys + " of 3";
    rc.score.textContent = s.enabled ? s.score + " · " + s.label : "off";
    rc.pipe.textContent = pipeline ? "1 conversation, started" : "0 conversations";
    rc.close.textContent = pipeline ? "That's the number I came for." : "One impression, zero pipeline. One click fixes that.";
  }
  function clock() {
    var run = contactOn && !d.hidden && !still;
    if (run && !tick) { renderReceipt(); tick = setInterval(renderReceipt, 1000); }
    else if (!run && tick) { clearInterval(tick); tick = 0; }
  }
  safe("score ui", function () {
    var recScore = $('[data-rec="score"]'), recStatus = $('[data-rec="status"]'), recLast = $('[data-rec="last"]');
    var garnish = $("#contact-garnish"), box = $(".receipt");
    var GARNISH = {
      off: "No pitch at the end. Just the ways to reach me.",
      cold: "Skipped most of the funnel? Good. Buyers who know what they want usually do.",
      warm: "You've read enough to have opinions. I'd like to hear them.",
      hot: "Your score says sales-ready. In my CRM, this is where the follow-up goes out on its own. Open your score in the header, leave your details, and I will reply."
    };
    if (box) {
      rc = { time: $('[data-rc="time"]', box), toys: $('[data-rc="toys"]', box), score: $('[data-rc="score"]', box), pipe: $('[data-rc="pipe"]', box), close: $('[data-rc="close"]', box) };
      if (!rc.time || !rc.toys || !rc.score || !rc.pipe || !rc.close) rc = null;
    }
    function render(data) {
      var s = status();
      if (recScore) recScore.textContent = s.enabled ? pad3(s.score) : "off";
      if (recStatus) recStatus.textContent = s.enabled ? s.label : "off";
      if (recLast && data && data.reason) recLast.textContent = data.reason;
      if (garnish) garnish.textContent = GARNISH[s.enabled ? s.tier : "off"];
      renderReceipt();
    }
    on("score:change", render);
    on("score:enabled", function () { render(null); });
  });

  /* ---- 5.1 current section, nav, funnel rail, stage points ---- */
  safe("sections", function () {
    var sections = $$("main > section"), navLinks = $$("#site-nav a"), railLinks = $$("#funnel-rail a");
    var railNow = $(".rail-now"), sentinel = $("#end-sentinel"), contact = $("#contact");
    var NAV_ALIAS = { skills: "method", channels: "about", freelance: "about" };
    var STAGE_POINTS = { 2: [5, "Reached the work."], 3: [5, "Reached the career."], 4: [5, "Reached how I work."], 5: [10, "Reached the end of the funnel."] };
    var seen = {}, current = "", atEnd = false;
    function mark(a, yes) { if (yes) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); }
    function setCurrent(id, quiet) {
      var sec = d.getElementById(id);
      if (!sec || id === current) return;
      current = id;
      var n = Math.max(1, Math.min(5, parseInt(sec.getAttribute("data-stage"), 10) || 1));
      var st = STAGES[n], prev = HK.stage.n, navId = NAV_ALIAS[id] || id;
      navLinks.forEach(function (a) { mark(a, a.getAttribute("href") === "#" + navId); });
      railLinks.forEach(function (a, i) { mark(a, i + 1 === n); });
      if (railNow) railNow.textContent = "Stage " + n + " of 5 · " + st.name;
      HK.stage.n = n; HK.stage.name = st.name; HK.stage.label = st.label; HK.stage.sectionId = id;
      if (quiet) return;
      if (n !== prev) emit("stage:change", { n: n, name: st.name, label: st.label, sectionId: id });
      if (id !== "top") award(5, "Scrolled past the headline.", "scroll");
      if (STAGE_POINTS[n]) award(STAGE_POINTS[n][0], STAGE_POINTS[n][1], "stage:" + n);
    }
    function pick() {
      if (atEnd && contact) { setCurrent("contact"); return; }
      for (var i = sections.length - 1; i >= 0; i--) {
        if (seen[sections[i].id]) { setCurrent(sections[i].id); return; }
      }
    }
    setCurrent("top", true);
    if (!hasIO) return;
    var band = new IntersectionObserver(function (list) {
      list.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      pick();
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { band.observe(s); });
    /* zero-margin observer: the end sentinel (stage 5 on tall screens) and the receipt clock */
    var edge = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.target === sentinel) { atEnd = e.isIntersecting; pick(); }
        else {
          contactOn = e.isIntersecting;
          if (contactOn && still) renderReceipt();
          clock();
        }
      });
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    if (sentinel) edge.observe(sentinel);
    if (contact) edge.observe(contact);
    /* the audit case study, "50% in view": half of it, or half the screen if it is taller.
       Its own fine thresholds, so a block four or more screens tall still gets checked. */
    var audit = d.getElementById("work-audit");
    if (audit) {
      var steps = [];
      for (var k = 0; k <= 20; k++) steps.push(k / 40);              /* 0, 0.025 ... 0.5 */
      var auditIO = new IntersectionObserver(function (list) {
        list.forEach(function (e) {
          var vh = e.rootBounds ? e.rootBounds.height : (w.innerHeight || 0);
          if (e.isIntersecting && (e.intersectionRatio >= 0.5 || (vh && e.intersectionRect.height >= vh * 0.5))) {
            award(5, "Read the audit.", "case:audit");
            if (HK.score.has("case:audit") || flags.flat) auditIO.unobserve(audit);
          }
        });
      }, { threshold: steps });
      auditIO.observe(audit);
    }
  });

  /* ---- 5.2 fast lane ---- */
  safe("fast lane", function () {
    var lane = $("#fast-lane");
    if (!lane) return;
    lane.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      award(25, "Took the fast lane. Buyers who know what they want score highest.", "fastlane");
      emit("fastlane:used", { target: a.getAttribute("href") });
      var nudge = $("#nurture");
      if (nudge) nudge.hidden = true;
    });
  });

  /* ---- 5.4 scroll reveals and 5.5 the five corrections ---- */
  safe("reveals", function () {
    if (still || !hasIO) return;            /* default CSS is the finished state */
    var vh = w.innerHeight || root.clientHeight, waiting = [];
    $$(".reveal").forEach(function (n) {
      if (n.getBoundingClientRect().top < vh * 0.88) n.classList.add("is-in"); else waiting.push(n);
    });
    /* the huge top margin means "on screen, or already scrolled past" */
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "100000px 0px -12% 0px" });
    waiting.forEach(function (n) { io.observe(n); });
    root.classList.add("reveal-on");
    function failsafe() {
      setTimeout(function () {
        var h = w.innerHeight || root.clientHeight;
        $$(".reveal:not(.is-in)").forEach(function (n) {
          if (n.getBoundingClientRect().top < h) n.classList.add("is-in");
        });
      }, 2500);
    }
    if (d.readyState === "complete") failsafe(); else w.addEventListener("load", failsafe);

    var fixes = $$(".fix");
    var fixIO = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("fix--done"); fixIO.unobserve(e.target); }
      });
    }, { rootMargin: "100000px 0px -40% 0px" });
    fixes.forEach(function (n) { n.classList.add("fix--armed"); fixIO.observe(n); });
  });

  /* ---- 5.6 career rows and filter chips ---- */
  safe("career", function () {
    var list = $(".roles");
    if (!list) return;
    var rows = $$(".role", list), chips = $$(".chip"), statusEl = $("#career-status"), showAll = $("#career-show-all");
    list.addEventListener("toggle", function (e) {
      var det = e.target, li = det && det.closest ? det.closest(".role") : null;
      if (!li || !det.open) return;
      award(3, "Opened the " + li.getAttribute("data-company") + " row.", "career:" + li.getAttribute("data-role"));
    }, true);
    function apply(key, label) {
      var n = 0;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-filter") === key)); });
      rows.forEach(function (r) {
        var hit = key === "all" || (" " + r.getAttribute("data-skills") + " ").indexOf(" " + key + " ") > -1;
        if (hit) { n++; r.classList.remove("is-dim"); } else r.classList.add("is-dim");
      });
      if (statusEl) {
        var all = rows.length;
        statusEl.textContent = key === "all" ? "Showing all " + all + " roles."
          : key === "impressions" ? "0 of " + all + ". Nothing is filed under impressions. They happened. They're just not what I report."
          : "Showing " + n + " of " + all + " roles: " + label + ".";
      }
      if (showAll) showAll.hidden = key !== "impressions";
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var key = chip.getAttribute("data-filter");
        if (chip.getAttribute("aria-pressed") === "true") key = "all";
        apply(key, chip.textContent);
        if (key === "impressions") award(0, "Filtered the career by impressions. Score change: 0.", "filter:impressions");
        else if (key !== "all") award(2, "Filtered the career by skill.", "filter");
      });
    });
    if (showAll) showAll.addEventListener("click", function () {
      apply("all", "");
      if (chips[0]) chips[0].focus();
    });
  });

  /* ---- 5.7 questions ---- */
  safe("faq", function () {
    var faq = $("#faq");
    if (!faq) return;
    faq.addEventListener("toggle", function (e) {
      var det = e.target;
      if (det && det.open && det.id) award(2, "Opened a question.", "faq:" + det.id.replace(/^faq-/, ""));
    }, true);
    function fromHash() {
      var id = (w.location.hash || "").slice(1), target = null;
      if (!id) return;
      try { target = d.getElementById(decodeURIComponent(id)); } catch (err) { return; }
      if (target && target.tagName === "DETAILS" && faq.contains(target)) target.open = true;
    }
    fromHash();
    w.addEventListener("hashchange", fromHash);
  });

  /* ---- 5.8 contact, copy, résumé, "Why this score?" (one delegated listener) ---- */
  safe("contact", function () {
    var copyTimer = 0;
    function copyEmail(btn) {
      var text = $("#email-text"), statusEl = $("#copy-status");
      if (!text) return;
      function say(msg, hide) { if (statusEl) { statusEl.className = "copy-status" + (hide ? " sr-only" : ""); statusEl.textContent = msg; } }
      function ok() {
        btn.textContent = "Copied.";
        say("Copied.", true);
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () { btn.textContent = "Copy"; }, 2000);
      }
      function fallback() {
        var done = false;
        try {
          var sel = w.getSelection();
          sel.removeAllRanges();
          sel.selectAllChildren(text);
          done = d.execCommand("copy");
        } catch (err) { done = false; }
        if (done) ok(); else say("Selected. Press Ctrl+C or Cmd+C to copy.", false);
      }
      try {
        if (w.navigator.clipboard && w.navigator.clipboard.writeText) {
          w.navigator.clipboard.writeText(text.textContent.trim()).then(ok, fallback);
          return;
        }
      } catch (err) {}
      fallback();
    }
    d.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var opener = t.closest("[data-open-record]");
      if (opener) { emit("record:open", { opener: opener }); return; }
      if (t.closest("[data-resume-link]")) award(15, "Opened the resume.", "resume");
      var c = t.closest("[data-contact]");
      if (!c) return;
      var channel = c.getAttribute("data-contact");
      if (!/^(email|copy|call|linkedin)$/.test(channel)) return;   /* only real ways to reach him count (spec 6.3) */
      award(20, "Started a conversation. The only metric I wanted.", "contact");
      pipeline = 1;
      emit("contact:click", { channel: channel });
      renderReceipt();
      if (channel === "copy") copyEmail(c);
    });
  });

  /* ---- 5.9 the one nudge ---- */
  safe("nurture", function () {
    var card = $(".nurture-card"), btn = $("#nurture-unsub"), body = $(".nurture-body"), done = $(".nurture-done");
    if (!card || !btn || !body || !done) return;
    btn.addEventListener("click", function () {
      card.style.minHeight = card.offsetHeight + "px";
      body.hidden = true;
      done.textContent = "Unsubscribed. One click, no survey. As it should be.";
      done.tabIndex = -1;
      try { done.focus({ preventScroll: true }); } catch (err) {}
      award(5, "Unsubscribed. Clean lists score better.", "nurture:unsub");
    });
  });

  /* ---- 5.10 leaving the tab; also pauses the receipt timer ---- */
  safe("visibility", function () {
    var hiddenAt = 0;
    d.addEventListener("visibilitychange", function () {
      var t = now();
      if (d.hidden) {
        hiddenAt = t;
        if (visSince) { visMs += t - visSince; visSince = 0; }
      } else {
        visSince = t;
        if (hiddenAt && t - hiddenAt >= 60000) award(-1, "Left the tab for over a minute. Leads go cold.", "away");
        hiddenAt = 0;
      }
      clock();
    });
  });

  /* ---- the visit: the only thing that scores on its own ---- */
  safe("visit", function () {
    award(5, "Showed up.", "visit");
    renderReceipt();
  });
})();
