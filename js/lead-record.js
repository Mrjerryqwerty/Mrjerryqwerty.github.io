/* ==========================================================================
   Harsh Kanojiya portfolio · lead-record.js  (spec 7.2)
   The score chip in the header (the dock on phones) and the open record:
   a native <dialog> with every field, the log, the full rulebook and the
   controls to reset or stop the scoring. Needs window.HK; without it the
   fallback link "Score: off" stays. CSS animations only, no loops, no storage.
   ========================================================================== */
(function () {
  "use strict";
  var d = document, w = window, root = d.documentElement;
  var mount = d.getElementById("lead-record-mount");
  if (!mount) return;
  var HK = w.HK || null;
  if (!HK || !HK.score) return;               /* spec: leave the fallback in place */

  var offs = [];
  function score(points, reason, key) { try { if (HK && HK.score) HK.score.add(points, reason, key); } catch (e) {} }
  function emit(name, data) { try { if (HK && HK.emit) HK.emit(name, data); } catch (e) {} }
  function on(name, fn) { try { if (HK && HK.on) { var u = HK.on(name, fn); offs.push(u); return u; } } catch (e) {} return function () {}; }
  var q = w.location.search || "";
  var flat = !!(HK.flags && HK.flags.flat) || /[?&]flat=1(?:&|$)/.test(q);
  var mq = null;
  try { mq = w.matchMedia("(prefers-reduced-motion: reduce)"); } catch (e) {}
  function isStill() {
    return flat || !!(HK.flags && HK.flags.reducedMotion) || !!(mq && mq.matches) || root.classList.contains("no-motion");
  }

  /* ---- copy (spec 7.2; do not reword) ---- */
  var STAGES = [["#top", "1 · Awareness: who this is"], ["#work", "2 · Interest: the work"],
    ["#career", "3 · Consideration: the career"], ["#method", "4 · Evaluation: how I work"], ["#contact", "5 · Handoff: contact"]];
  var NEXT = {
    visitor: ["Keep reading. Or don't. I can't follow up either way.", ""],
    lead: ["The Kytes case study, if you haven't seen it.", "#work"],
    mql: ["Put a rupee on a leaky funnel.", "#method"],
    sql: ["Talk to a human.", "#contact"]
  };
  var GATES = { 20: ["Lead", "You've shown interest."],
    45: ["MQL", "Marketing-qualified lead: marketing thinks you're interested."],
    70: ["SQL", "Sales-qualified lead: ready for a human."] };
  /* [rule, points, keys that earn it ("x:*" = any key starting "x:"), only when résumé is ready] */
  var RULES = [
    ["Showing up", "+5", ["visit"]],
    ["Scrolling past the headline", "+5", ["scroll"]],
    ["Reaching each funnel stage", "+5 each, +10 for the last", ["stage:*"]],
    ["Taking the fast lane", "+25", ["fastlane"]],
    ["Betting on the Kytes rebuild", "+10, or +5 for skipping the game", ["kytes:reveal"]],
    ["Flipping Before and After", "+5", ["kytes:switch"]],
    ["Reading the audit", "+5", ["case:audit"]],
    ["Opening a career row", "+3 each", ["career:*"]],
    ["Filtering the career by skill", "+2", ["filter"]],
    ["Unsubscribing from the one nudge", "+5", ["nurture:unsub"]],
    ["Spending a rupee on the funnel", "+5, and +10 more on the leak", ["leak:*"]],
    ["Fixing the bad ad", "+5 to start, +10 when approved", ["adfix:*"]],
    ["Opening a question", "+2 each", ["faq:*"]],
    ["Reading this record", "+5", ["record:open"]],
    ["Opening the résumé", "+15", ["resume"], true],
    ["Starting a conversation", "+20", ["contact"]],
    ["Leaving the tab for over a minute", "−1", ["away"]]
  ];
  var LOCK_SVG = '<svg viewBox="0 0 16 18" width="13" height="15" aria-hidden="true" focusable="false"><path d="M4.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1.5" y="8" width="13" height="9" rx="2" fill="currentColor"/></svg>';

  /* ---- helpers ---- */
  function el(tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function hide(n) { n.setAttribute("aria-hidden", "true"); return n; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) parent.appendChild(arguments[i]); return parent; }
  function pad3(n) { return ("00" + n).slice(-3); }
  function signed(n) { return n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "+0"; }
  function st() {
    try { return HK.score.status(); }
    catch (e) { return { score: 0, enabled: true, tier: "cold", label: "Cold", stage: "visitor", stageLabel: "Visitor", gloss: "" }; }
  }
  function logArr() { try { return HK.score.log() || []; } catch (e) { return []; } }
  function later(fn, ms) { return setTimeout(fn, ms); }

  var fallback = mount.querySelector(".lr-fallback");
  var chip, live, dlg;

  try {
    /* ================= the chip ================= */
    chip = el("button", "lr-chip");
    chip.type = "button";
    chip.setAttribute("aria-haspopup", "dialog");
    chip.title = "Your lead score. Open it to read every rule.";
    var digits = hide(el("span", "lr-digits")), tiles = [], shown = ["", "", ""];
    for (var t = 0; t < 3; t++) { tiles.push(el("span", "lr-tile")); digits.appendChild(tiles[t]); }
    var word = hide(el("span", "lr-word"));
    add(chip, digits, word);
    live = el("span", "sr-only lr-live");
    live.setAttribute("role", "status");
    live.setAttribute("aria-live", "polite");

    var chipLabel = function (s) {
      chip.setAttribute("data-tier", s.enabled ? s.tier : "off");
      word.textContent = s.enabled ? s.label : "Off";
      chip.setAttribute("aria-label", s.enabled
        ? "Your lead score: " + s.score + ", " + s.label + ". Open your record."
        : "Your lead score: off. Open your record.");
    };
    var chars = function (s) { return s.enabled ? pad3(s.score).split("") : ["-", "-", "-"]; };
    /* Changed digits roll: old one up and out, new one up from below (reversed when the score drops).
       40ms stagger counted from the right, among the digits that change. */
    var setDigits = function (next, dir) {
      var still = isStill() || !dir, order = 0;
      for (var i = 2; i >= 0; i--) {
        if (next[i] === shown[i]) continue;
        var tile = tiles[i], olds = tile.querySelectorAll(".lr-dv");
        if (still) {
          tile.textContent = "";
          tile.appendChild(el("span", "lr-dv", next[i]));
          continue;
        }
        for (var k = 0; k < olds.length - 1; k++) tile.removeChild(olds[k]);
        var old = olds[olds.length - 1], down = dir < 0 ? " lr-down" : "", delay = (order++ * 40) + "ms";
        var nu = el("span", "lr-dv lr-in" + down, next[i]);
        nu.style.animationDelay = delay;
        if (old) {
          old.className = "lr-dv lr-out" + down;
          old.style.animationDelay = delay;
          (function (o) { later(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 420); })(old);
        }
        tile.appendChild(nu);
      }
      shown = next.slice();
    };
    var pip = function (delta) {
      var p = hide(el("span", "lr-pip" + (delta < 0 ? " lr-pip--neg" : delta === 0 ? " lr-pip--zero" : "") +
        (isStill() ? " lr-pip--still" : ""), signed(delta)));
      mount.appendChild(p);
      later(function () { if (p.parentNode) p.parentNode.removeChild(p); }, isStill() ? 700 : 740);
    };
    /* Changes in one task (scroll + stage, for instance) roll once and share one pip. */
    var batch = null;
    var flush = function () {
      var b = batch; batch = null;
      if (!b) return;
      setDigits(chars(st()), b.reset || b.delta < 0 ? -1 : 1);
      if (b.scored && !b.reset) pip(b.delta);
    };
    var queue = function (delta, kind) {
      if (!batch) { batch = { delta: 0, scored: false, reset: false }; later(flush, 0); }
      if (kind === "score") { batch.delta += delta; batch.scored = true; }
      if (kind === "reset") batch.reset = true;
    };
    var ringFlip = false, ringTimer = 0;
    var ring = function () {
      ringFlip = !ringFlip;
      chip.setAttribute("data-ring", isStill() ? "still" : ringFlip ? "a" : "b");
      clearTimeout(ringTimer);
      ringTimer = later(function () { chip.removeAttribute("data-ring"); }, 1250);
    };

    /* ================= the dialog ================= */
    dlg = el("dialog", "lr-dialog");
    dlg.id = "lr-dialog";
    dlg.setAttribute("aria-labelledby", "lr-title");
    dlg.setAttribute("aria-describedby", "lr-sub");
    var head = el("div", "lr-head on-ink");
    var title = el("h2", "lr-title", "Everything I know about you. It's not much.");
    title.id = "lr-title";
    var closeBtn = el("button", "btn btn--small btn--marigold lr-close", "Close");
    closeBtn.type = "button";
    add(head, title, closeBtn);
    var body = el("div", "lr-body");
    var sub = el("p", "lr-sub", "Scored in this tab. Nothing is stored, nothing is sent. Refresh and it's gone.");
    sub.id = "lr-sub";
    add(dlg, head, add(body, sub));

    /* 2. record fields */
    var dl = el("dl", "lr-fields");
    var field = function (label, cls) {
      var dd = el("dd", cls);
      add(dl, add(el("div", "lr-field"), el("dt", null, label), dd));
      return dd;
    };
    ["Name", "Company", "Email"].forEach(function (l) { field(l).appendChild(el("span", "lr-empty", "didn't ask")); });
    var fScore = field("Score", "lr-score"), fTemp = field("Temperature"), fStage = field("Stage"),
      fPos = field("Funnel position"), fNext = field("Next step");
    var swatch = hide(el("span", "lr-swatch")), tempText = d.createTextNode("");
    add(fTemp, swatch, tempText);
    var offLine = el("p", "lr-offline", "Scoring is off. Nothing is being counted.");
    /* 3. sales-ready */
    var sales = el("div", "lr-sales");
    var goContact = el("a", "link", "Go to contact");
    goContact.href = "#contact";
    add(sales, el("p", null, "Sales-ready. In my CRM, this is where the follow-up goes out on its own. I don't have your email, and this page isn't going to ask. Your move."), add(el("p"), goContact));
    add(body, dl, offLine, sales);

    var block = function (id, heading) {
      var b = el("div", "lr-sec lr-sec--" + id), h = el("h3", "lr-h3", heading);
      h.id = "lr-h-" + id;
      body.appendChild(add(b, h));
      return b;
    };
    /* 4. where you are (doubles as the section menu on phones) */
    var nav = el("nav", "lr-where");
    nav.setAttribute("aria-labelledby", "lr-h-where");
    var stageList = el("ol", "lr-stages"), stageLinks = [];
    STAGES.forEach(function (sg) {
      var a = el("a", "lr-stage");
      a.href = sg[0];
      add(a, hide(el("span", "lr-stage-tick")), el("span", "lr-stage-name", sg[1]));
      stageLinks.push(a);
      stageList.appendChild(add(el("li"), a));
    });
    add(block("where", "Where you are"), add(nav, stageList));
    /* 5. activity log */
    var logList = el("ol", "lr-log"), logEmpty = el("p", "lr-log-empty", "Nothing yet. A clean record. Enjoy it while it lasts.");
    add(block("log", "Activity log"), logList, logEmpty);
    /* 6. the rulebook */
    var rules = el("ul", "lr-rules"), ruleRows = [];
    var ruleRow = function (name, pts, keys, cls) {
      var li = el("li", "lr-rule" + (cls || "")), sr = el("span", "sr-only"), nm = el("span", "lr-rule-name");
      add(nm, sr, d.createTextNode(name));
      var p = el("span", "lr-rule-pts", pts);
      add(rules, add(li, hide(el("span", "lr-tick")), nm, p));
      var row = { li: li, sr: sr, tick: li.firstChild, keys: keys, on: false, nm: nm, pts: p };
      ruleRows.push(row);
      return row;
    };
    var resumeRow = null;
    RULES.forEach(function (r) { var row = ruleRow(r[0], r[1], r[2]); if (r[3]) resumeRow = row; });
    var lock = ruleRow("", "", ["impressions", "filter:impressions"], " lr-rule--locked");
    lock.li.title = "Impressions are worth +0 here.";
    lock.nm.appendChild(el("strong", null, "Anything involving impressions"));
    lock.nm.appendChild(el("span", "lr-lock-line", "Locked. The one rule that isn't up for negotiation."));
    lock.pts.innerHTML = LOCK_SVG;
    add(lock.pts, el("span", "sr-only", "locked "), el("strong", null, "+0"));
    add(block("rules", "The rulebook"),
      el("p", "lr-intro", "Every rule, in full. Marketing wrote them. Sales would like a word."),
      rules, el("p", "lr-after", "Disagree with your score? Sales always does."));
    /* 7. what the numbers mean: a scale (decoration) over the plain key */
    var scale = hide(el("div", "lr-scale")), fill = el("span", "lr-scale-fill");
    add(scale, add(el("span", "lr-scale-track"), fill));
    [20, 45, 70].forEach(function (n) {
      var notch = el("span", "lr-notch");
      notch.style.left = n + "%";
      scale.appendChild(add(notch, el("span", null, String(n))));
    });
    var keyList = el("ul", "lr-key"), keyItems = {};
    [["lead", "20: Lead.", "", "You've shown interest."],
     ["mql", "45: ", "MQL", "Marketing-qualified lead: marketing thinks you're interested."],
     ["sql", "70: ", "SQL", "Sales-qualified lead: ready for a human."]].forEach(function (k) {
      var strong = el("strong", null, k[1]);
      if (k[2]) {
        var ab = el("abbr", null, k[2]);
        ab.title = k[2] === "MQL" ? "marketing-qualified lead" : "sales-qualified lead";
        add(strong, ab, d.createTextNode("."));
      }
      keyItems[k[0]] = add(el("li"), strong, d.createTextNode(" " + k[3]));
      keyList.appendChild(keyItems[k[0]]);
    });
    add(block("key", "What the numbers mean"), scale, keyList);
    /* 8. controls */
    var resetBtn = el("button", "btn btn--small", "Reset my score"), stopBtn = el("button", "btn btn--small", "Stop scoring me");
    resetBtn.type = stopBtn.type = "button";
    var dStatus = el("p", "lr-status");
    dStatus.setAttribute("role", "status");
    dStatus.setAttribute("aria-live", "polite");
    body.appendChild(add(el("div", "lr-controls"), resetBtn, stopBtn, dStatus));

    /* ================= rendering ================= */
    var openState = false, nextFor = "", logMax = 0, logSig = "-", rendered = false;
    var hasKey = function (keys, k) {
      var pre = k.slice(-1) === "*" ? k.slice(0, -1) : null;
      for (var i = 0; i < keys.length; i++) if (pre !== null ? keys[i].indexOf(pre) === 0 : keys[i] === k) return true;
      return false;
    };
    var render = function () {
      var s = st(), log = logArr(), anim = openState && rendered && !isStill(), g = HK.stage || {}, n = g.n || 1, i;
      chipLabel(s);
      fScore.textContent = s.enabled ? pad3(s.score) : "off";
      swatch.setAttribute("data-tier", s.enabled ? s.tier : "off");
      tempText.nodeValue = s.enabled ? s.label : "off";
      fStage.textContent = s.enabled ? s.stageLabel + ". " + s.gloss : "off";
      fPos.textContent = "Stage " + n + " of 5 · " + (g.name || "Awareness");
      if (nextFor !== s.stage) {
        nextFor = s.stage;
        var nx = NEXT[s.stage] || NEXT.visitor;
        fNext.textContent = "";
        if (nx[1]) { var a = el("a", "link", nx[0]); a.href = nx[1]; fNext.appendChild(a); }
        else fNext.textContent = nx[0];
      }
      offLine.hidden = s.enabled;
      sales.hidden = !(s.enabled && s.score >= 70);
      for (i = 0; i < stageLinks.length; i++) {
        if (i + 1 === n) stageLinks[i].setAttribute("aria-current", "location");
        else stageLinks[i].removeAttribute("aria-current");
      }
      /* log, newest first; entries added while the record is open slide in */
      var last = log[log.length - 1], sig = log.length + ":" + (last ? last.n + last.key : "");
      if (sig !== logSig) {
        logSig = sig;
        logList.textContent = "";
        for (i = log.length - 1; i >= 0; i--) {
          var e = log[i], li = el("li", anim && e.n > logMax ? "lr-new" : null);
          add(li, el("span", "lr-pts" + (e.points < 0 ? " is-neg" : e.points === 0 ? " is-zero" : ""), signed(e.points)),
            el("span", "lr-why", e.reason));
          logList.appendChild(li);
        }
        logMax = last ? last.n : 0;
        logList.hidden = !log.length;
        logEmpty.hidden = !!log.length;
      }
      /* ticks: a rule newly earned while the record is open gets stamped */
      var keys = log.map(function (x) { return x.key || ""; });
      ruleRows.forEach(function (r) {
        var got = r.keys.some(function (k) { return hasKey(keys, k); });
        if (got === r.on) return;
        r.on = got;
        r.li.classList[got ? "add" : "remove"]("is-on");
        r.sr.textContent = got ? "earned: " : "";
        r.tick.classList.remove("lr-stamp");
        if (got && anim) r.tick.classList.add("lr-stamp");
      });
      if (resumeRow) resumeRow.li.hidden = root.getAttribute("data-resume") !== "ready";
      fill.style.transform = "scaleX(" + (s.enabled ? Math.min(s.score, 100) / 100 : 0) + ")";
      for (var k in keyItems) keyItems[k].className = s.enabled && k === s.stage ? "is-here" : "";
      stopBtn.textContent = s.enabled ? "Stop scoring me" : "Score me again";
      rendered = true;
    };
    var liveTimer = 0;
    var announce = function (msg) {
      var region = openState ? dStatus : live;      /* outside a modal dialog, live regions go unheard */
      clearTimeout(liveTimer);
      region.textContent = "";
      liveTimer = later(function () { region.textContent = msg; }, 80);
    };
    var say = function (msg) { clearTimeout(liveTimer); dStatus.textContent = msg; };

    /* ================= open and close ================= */
    var modal = typeof dlg.showModal === "function", opener = null, viaLink = false, closeTimer = 0, downOut = false;
    var openRecord = function (from) {
      if (openState) {                               /* re-opened mid-close: stay open */
        clearTimeout(closeTimer);
        dlg.classList.remove("is-closing");
        return;
      }
      opener = from && typeof from.focus === "function" ? from : chip;
      viaLink = false;
      dStatus.textContent = "";
      render();
      dlg.classList.remove("is-closing", "lr-dialog--fallback");
      var ok = false;
      if (modal) { try { dlg.showModal(); ok = true; } catch (e) { ok = false; } }
      if (!ok) {
        dlg.setAttribute("open", "");
        dlg.setAttribute("role", "dialog");
        dlg.setAttribute("aria-modal", "true");
        dlg.classList.add("lr-dialog--fallback");
      }
      openState = true;
      body.scrollTop = 0;
      try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); }
      emit("record:opened", {});
      /* scored once the drawer is in, so the visitor sees the tick land */
      if (!flat) later(function () { score(5, "Read your own record. Due diligence.", "record:open"); }, isStill() ? 0 : 280);
    };
    var onClosed = function () {
      if (!openState) return;
      openState = false;
      clearTimeout(closeTimer);
      dlg.classList.remove("is-closing", "lr-dialog--fallback");
      var back = opener;
      opener = null;
      if (!viaLink) {                                /* a stage link moves the reader on; leave focus to the anchor */
        try { if (back && d.contains(back)) back.focus(); } catch (e) {}
        if (d.activeElement !== back) { try { chip.focus(); } catch (e) {} }
      }
      viaLink = false;
      emit("record:closed", {});
    };
    var doClose = function () {
      clearTimeout(closeTimer);
      if (!openState) return;
      if (modal && dlg.hasAttribute("open") && !dlg.classList.contains("lr-dialog--fallback")) {
        try { dlg.close(); return; } catch (e) {}
      }
      dlg.removeAttribute("open");
      onClosed();
    };
    var requestClose = function (link) {
      if (!openState) return;
      if (link || isStill()) { viaLink = !!link; doClose(); return; }
      dlg.classList.add("is-closing");
      clearTimeout(closeTimer);
      closeTimer = later(doClose, 240);
    };
    var outside = function (e) {
      var r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dlg.addEventListener("close", onClosed);
    dlg.addEventListener("cancel", function (e) {
      if (isStill() || !e.cancelable) return;        /* let Escape close it natively */
      e.preventDefault();
      requestClose(false);
    });
    dlg.addEventListener("pointerdown", function (e) { downOut = e.target === dlg && outside(e); });
    dlg.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href^='#']") : null;
      if (a && dlg.contains(a)) { requestClose(true); return; }   /* no preventDefault: the anchor navigates */
      if (e.target === dlg && downOut && outside(e)) requestClose(false);
      downOut = false;
    });
    d.addEventListener("keydown", function (e) {
      if (openState && dlg.classList.contains("lr-dialog--fallback") && (e.key === "Escape" || e.key === "Esc")) requestClose(false);
    });
    closeBtn.addEventListener("click", function () { requestClose(false); });
    chip.addEventListener("click", function () { openRecord(chip); });
    resetBtn.addEventListener("click", function () {
      try { HK.score.reset(); } catch (e) {}
      say("Reset. A clean record.");
    });
    stopBtn.addEventListener("click", function () {
      var was = true;
      try { was = HK.score.isEnabled(); HK.score.setEnabled(!was); } catch (e) {}
      say(was ? "Scoring is off for this page view. No hard feelings. The model has none either." : "");
    });

    /* ================= mount ================= */
    if (fallback && fallback.parentNode) fallback.parentNode.removeChild(fallback);
    add(mount, chip, live);
    d.body.appendChild(dlg);
    mount.classList.add("is-enhanced");
    var s0 = st();
    chipLabel(s0);
    setDigits(chars(s0), 0);
    render();

    on("score:change", function (data) {
      var delta = data && isFinite(data.delta) ? Number(data.delta) : 0;
      queue(delta, data && data.key === "reset" ? "reset" : "score");
      render();
    });
    on("score:threshold", function (data) {
      var at = data && data.at, g = GATES[at];
      if (!g) return;
      ring();
      announce("Score " + at + ". " + g[0] + ": " + g[1]);
    });
    on("score:reset", render);
    on("score:enabled", function () { queue(0, "enabled"); render(); });
    on("stage:change", render);
    on("record:open", function (data) { openRecord(data && data.opener); });
    emit("module:ready", { id: "lead-record" });
  } catch (err) {
    offs.forEach(function (u) { try { u(); } catch (e) {} });
    [chip, live, dlg].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    mount.classList.remove("is-enhanced");
    if (fallback && !fallback.parentNode) mount.appendChild(fallback);
    setTimeout(function () { throw err; }, 0);
  }
})();
