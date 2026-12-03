/* ==========================================================================
   Harsh Kanojiya portfolio · find-the-leak.js  (spec 7.3)
   "Where does the next rupee go?" A made-up funnel of 100 imaginary buyers.
   Buttons only. CSS transitions only: no requestAnimationFrame, no loops,
   no storage, no network. A few short timeouts sequence the swaps.
   ========================================================================== */
(function () {
  "use strict";
  var mount = document.getElementById("find-the-leak-mount");
  if (!mount) return;
  var d = document, w = window;
  var HK = w.HK || null;
  function score(points, reason, key) { try { if (HK && HK.score) HK.score.add(points, reason, key); } catch (e) {} }
  function emit(name, data) { try { if (HK && HK.emit) HK.emit(name, data); } catch (e) {} }
  var q = w.location.search || "";
  var flat = !!(HK && HK.flags && HK.flags.flat) || /[?&]flat=1(?:&|$)/.test(q);
  var mq = null;
  try { mq = w.matchMedia("(prefers-reduced-motion: reduce)"); } catch (e) {}
  /* Checked on every action, so a change of the OS setting is honoured without a reload. */
  function isStill() {
    return flat || !!(HK && HK.flags && HK.flags.reducedMotion) || !!(mq && mq.matches) ||
      d.documentElement.classList.contains("no-motion");
  }

  /* ---- The model (fixed numbers, spec 7.3; do not change) ---- */
  var MAX = 150;                     /* a full track is 150 buyers */
  var COIN_MS = 300, STAGGER = 120;
  var STAGES = ["Reached the page", "Started the form", "Finished the form", "Got a follow-up in time"];
  var MODEL = {
    idle:   [100, 80, 16, 8],
    top:    [150, 120, 24, 12],
    middle: [100, 80, 40, 20],
    bottom: [100, 80, 16, 12]
  };
  var BASE = MODEL.idle;
  var ROW_FOR = { top: 0, middle: 2, bottom: 3 };   /* where the coin lands */
  var CHOICES = [
    ["top", "More reach at the top"],
    ["middle", "Fix the form in the middle"],
    ["bottom", "Follow up faster at the bottom"]
  ];
  /* Spec copy, word for word. A no-break space ( ) keeps each number on the line with its word. */
  var SAY = {
    idle: "Pick a stage. The bars will tell you if you were right.",
    top: "More people in. Same leak. 96 of them now quit at the form, up from 64. 8 conversations became 12.",
    middle: "Same reach, same rupee. 8 conversations became 20. Find where buyers drop off, then decide where the next rupee goes.",
    bottom: "Faster follow-up helps: 8 became 12. But 64 buyers still quit at the form before anyone could follow up.",
    reset: "Back to the start: 8 conversations."
  };
  var TAG = "That was the leak.";
  var MINUS = "−";

  /* ---- helpers ---- */
  function el(tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function hide(n) { n.setAttribute("aria-hidden", "true"); return n; }
  function scale(v) { return "scaleX(" + (v / MAX).toFixed(4) + ")"; }
  function restart(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }

  var card = null, fallback = [], timers = [], state = "idle", lastChoice = null;
  var rows = [], buttons = [], ui = {};

  /* ---- build ---- */
  function verdictNodes(key, stamp) {
    var frag = d.createDocumentFragment();
    if (key === "middle") {
      var line = el("p", "fl-tagline");
      line.appendChild(el("span", "tag fl-tag" + (stamp ? " fl-stamp" : ""), TAG));
      frag.appendChild(line);
    }
    frag.appendChild(el("p", "fl-say" + (key === "idle" ? " fl-say--hint" : ""), SAY[key]));
    return frag;
  }

  /* a tiny three-bar funnel; the bar this button spends on is solid */
  function glyph(at) {
    var g = hide(el("span", "fl-glyph"));
    for (var i = 0; i < 3; i++) g.appendChild(el("i", i === at ? "fl-on" : ""));
    return g;
  }

  function build() {
    card = el("div", "card fl-card fl-is-idle");

    /* header: the question and the permanent label */
    var head = el("div", "fl-head");
    head.appendChild(el("p", "fl-q", "100 imaginary buyers. One rupee. Where does it go?"));
    head.appendChild(el("p", "illus fl-illus", "Made-up numbers, real method."));
    card.appendChild(head);

    var body = el("div", "fl-body");

    /* left: the funnel */
    var funnel = el("div", "fl-funnel");
    var legend = hide(el("p", "fl-legend mono-label"));
    var k1 = el("span", "fl-legend-item"); k1.appendChild(el("span", "fl-key fl-key--ghost")); k1.appendChild(d.createTextNode("Before the rupee"));
    var k2 = el("span", "fl-legend-item"); k2.appendChild(el("span", "fl-key fl-key--solid")); k2.appendChild(d.createTextNode("Now"));
    legend.appendChild(k1); legend.appendChild(k2);
    funnel.appendChild(legend);

    var list = el("ol", "fl-rows");
    list.setAttribute("aria-label", "A made-up funnel of 100 imaginary buyers");
    STAGES.forEach(function (name, i) {
      var li = el("li", "fl-row");
      var nm = el("span", "fl-name", name);
      nm.appendChild(el("span", "sr-only", ": "));
      var track = hide(el("span", "fl-track"));
      var ghost = el("span", "fl-ghost");
      ghost.style.width = (BASE[i] / MAX * 100).toFixed(3) + "%";
      var solid = el("span", "fl-solid");
      solid.style.transform = scale(BASE[i]);
      track.appendChild(ghost); track.appendChild(solid);
      var count = el("span", "fl-count", String(BASE[i]));
      var slot = hide(el("span", "fl-slot"));
      li.appendChild(nm); li.appendChild(track); li.appendChild(count); li.appendChild(slot);
      var row = { li: li, solid: solid, count: count, slot: slot, loss: null, lossN: null };
      if (i < STAGES.length - 1) {
        var loss = el("span", "fl-loss");
        loss.appendChild(el("span", "sr-only", ", "));
        loss.appendChild(hide(el("span", "fl-loss-key")));
        var n = el("span", "fl-loss-n", MINUS + (BASE[i] - BASE[i + 1]));
        loss.appendChild(n);
        loss.appendChild(d.createTextNode(" lost"));
        li.appendChild(loss);
        row.loss = loss; row.lossN = n;
      }
      rows.push(row);
      list.appendChild(li);
    });
    funnel.appendChild(list);
    body.appendChild(funnel);

    /* right: the output, the purse, the choices */
    var side = el("div", "fl-side");

    var out = el("p", "fl-out");
    var numeral = el("span", "fl-numeral");
    ui.was = el("span", "fl-was", String(BASE[3]));
    ui.arrow = hide(el("span", "fl-arrow", "→"));
    ui.became = el("span", "sr-only", " became ");
    ui.now = el("span", "fl-now", String(BASE[3]));
    ui.was.hidden = ui.arrow.hidden = ui.became.hidden = true;
    numeral.appendChild(ui.was); numeral.appendChild(ui.arrow); numeral.appendChild(ui.became); numeral.appendChild(ui.now);
    out.appendChild(numeral);
    out.appendChild(el("span", "fl-out-label mono-label", " conversations"));
    ui.numeral = numeral;
    side.appendChild(out);

    var purse = el("div", "fl-purse");
    ui.purseSlot = hide(el("span", "fl-slot fl-slot--purse"));
    ui.coin = el("span", "fl-coin");
    ui.face = el("span", "fl-coin-face", "₹");
    ui.coin.appendChild(ui.face);
    ui.purseSlot.appendChild(ui.coin);
    purse.appendChild(ui.purseSlot);
    purse.appendChild(el("p", "fl-purse-label", "Your budget: one rupee."));
    side.appendChild(purse);

    var group = el("div", "fl-choices");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Where the rupee goes");
    CHOICES.forEach(function (c, i) {
      var b = el("button", "btn fl-choice");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("data-choice", c[0]);
      b.appendChild(glyph(i));
      b.appendChild(el("span", "fl-choice-text", c[1]));
      b.addEventListener("click", function () { choose(c[0], b); });
      buttons.push(b);
      group.appendChild(b);
    });
    side.appendChild(group);
    body.appendChild(side);
    card.appendChild(body);

    /* foot: the verdict (every variant shares one grid cell, so the box never changes height) */
    var foot = el("div", "fl-foot");
    var verdict = el("div", "fl-verdict");
    ["idle", "top", "middle", "bottom", "reset"].forEach(function (key) {
      var sizer = hide(el("div", "fl-sizer"));
      sizer.appendChild(verdictNodes(key, false));
      verdict.appendChild(sizer);
    });
    ui.live = el("div", "fl-live");
    ui.live.setAttribute("aria-live", "polite");
    ui.live.setAttribute("aria-atomic", "true");
    ui.live.appendChild(verdictNodes("idle", false));
    verdict.appendChild(ui.live);
    foot.appendChild(verdict);

    ui.reset = el("button", "btn btn--text fl-reset", "Try another stage");
    ui.reset.type = "button";
    ui.reset.addEventListener("click", resetAll);
    foot.appendChild(ui.reset);
    card.appendChild(foot);
    return card;
  }

  /* ---- state changes ---- */
  function clearTimers() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
  }
  function later(ms, still, fn) {
    if (still) fn(); else timers.push(setTimeout(fn, ms));
  }

  /* FLIP: re-parent the coin into its new slot, then slide it there from where it was.
     Living in the slot keeps it in place on resize. The face hops on the way. */
  function moveCoin(slot, animate) {
    var coin = ui.coin;
    if (coin.parentNode === slot) { if (animate) restart(ui.face, "fl-hop"); return; }
    var a = animate ? coin.getBoundingClientRect() : null;
    slot.appendChild(coin);
    ui.purseSlot.classList.toggle("fl-slot--empty", slot !== ui.purseSlot);
    if (!a) { coin.style.transition = ""; coin.style.transform = ""; ui.face.classList.remove("fl-hop"); return; }
    var b = coin.getBoundingClientRect();
    coin.style.transition = "none";
    coin.style.transform = "translate(" + Math.round(a.left - b.left) + "px," + Math.round(a.top - b.top) + "px)";
    void coin.offsetWidth;            /* commit the start position, then let CSS run to zero */
    coin.style.transition = "";
    coin.style.transform = "";
    restart(ui.face, "fl-hop");
  }

  function setRow(i, key) {
    var v = MODEL[key], row = rows[i], moved = v[i] !== BASE[i];
    row.solid.style.transform = scale(v[i]);
    row.count.textContent = String(v[i]);
    row.li.classList.toggle("fl-row--moved", moved);
    row.li.classList.toggle("fl-row--good", moved && key === "middle");
    if (i > 0) {
      var above = rows[i - 1];
      above.lossN.textContent = MINUS + (v[i - 1] - v[i]);
      if (i === 2) {   /* the form: the leak, once there is something to compare it with */
        above.loss.classList.toggle("fl-loss--leak", key === "top" || key === "bottom");
        above.loss.classList.toggle("fl-loss--fixed", key === "middle");
      }
    }
  }

  function setOutput(key, still) {
    var spent = key !== "idle";
    ui.was.hidden = ui.arrow.hidden = ui.became.hidden = !spent;
    var now = el("span", "fl-now" + (key === "middle" ? " fl-now--win" : "") + (still || !spent ? "" : " fl-pop"), String(MODEL[key][3]));
    ui.numeral.replaceChild(now, ui.now);
    ui.now = now;
  }

  function say(key, still) {
    while (ui.live.firstChild) ui.live.removeChild(ui.live.firstChild);
    ui.live.appendChild(verdictNodes(key, !still));
  }

  function apply(key, sayKey) {
    clearTimers();
    state = key;
    var still = isStill();
    card.classList.toggle("fl-still", still);
    card.classList.toggle("fl-is-idle", key === "idle");
    card.classList.remove("fl-won");
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-choice") === key ? "true" : "false");
    });
    moveCoin(key === "idle" ? ui.purseSlot : rows[ROW_FOR[key]].slot, !still);
    /* bars run top to bottom once the coin has landed; counts and loss notes swap as each bar starts */
    rows.forEach(function (row, i) {
      later(COIN_MS + i * STAGGER, still, function () { setRow(i, key); });
    });
    /* the numeral swaps last, with the verdict */
    later(COIN_MS + rows.length * STAGGER, still, function () {
      setOutput(key, still);
      say(sayKey, still);
      card.classList.toggle("fl-won", key === "middle");
    });
  }

  /* Pressing the chosen stage again replays it: bars snap back to base, then run again. */
  function snapToBase() {
    card.classList.add("fl-snap");
    rows.forEach(function (row, i) { setRow(i, "idle"); });
    void card.offsetWidth;
    card.classList.remove("fl-snap");
  }

  function choose(key, btn) {
    if (!MODEL[key] || key === "idle") return;
    if (key === state && !isStill()) snapToBase();
    lastChoice = btn || null;
    apply(key, key);
    if (!flat) {   /* ?flat=1 is a test mode: only core's "visit" scores there */
      score(5, "Spent a rupee on a made-up funnel.", "leak:try");
      if (key === "middle") score(10, "Put the rupee on the leak.", "leak:fix");
    }
    emit("leak:result", { choice: key, conversations: MODEL[key][3] });
  }

  function resetAll() {
    /* the reset button hides in idle, so hand focus back to the stage that was chosen */
    if (d.activeElement === ui.reset && lastChoice) {
      try { lastChoice.focus({ preventScroll: true }); } catch (e) { lastChoice.focus(); }
    }
    apply("idle", "reset");
  }

  /* ---- init ---- */
  try {
    mount.classList.add("is-enhanced");
    while (mount.firstChild) { fallback.push(mount.firstChild); mount.removeChild(mount.firstChild); }
    mount.appendChild(build());
    if (isStill()) card.classList.add("fl-still");
    emit("module:ready", { id: "find-the-leak" });
  } catch (err) {
    try {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      while (fallback.length) mount.appendChild(fallback.shift());
      mount.classList.remove("is-enhanced");
    } catch (e) {}
    setTimeout(function () { throw err; }, 0);
  }
})();
