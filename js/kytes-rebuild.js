/* ==========================================================================
   kytes-rebuild.js · "The rebuild, playable" (spec 7.1)
   Bet on a format, get a one-line verdict, then flip Before and After.
   Classic deferred script, one IIFE, no globals, no storage, no network and
   no animation loops: every movement is a CSS transition driven by three
   data attributes on the card (data-state, data-view, data-bet).
   ========================================================================== */
(function () {
  "use strict";
  var d = document, w = window;
  var mount = d.getElementById("kytes-rebuild-mount");
  if (!mount) return;
  var HK = w.HK || null;
  function score(points, reason, key) { try { if (HK && HK.score) HK.score.add(points, reason, key); } catch (e) {} }
  function emit(name, data) { try { if (HK && HK.emit) HK.emit(name, data); } catch (e) {} }
  var q = w.location.search || "";
  var flat = !!(HK && HK.flags && HK.flags.flat) || /[?&]flat=1(?:&|$)/.test(q);
  var still = flat || !!(HK && HK.flags && HK.flags.reducedMotion);
  try { still = still || w.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* Copy and data: spec 7.1 and facts.md only. Indexed values are the published percentages. */
  var VERDICT = {
    videos: "Good call. Week one agreed with you.",
    document: "Bold. That format had earned 4 landing-page clicks in 190 days.",
    skip: "Straight to the numbers. Fair."
  };
  var SAY = {
    after: "Showing week one: CPM index 56, CPC index 68, dwell time index 140, 19 landing-page clicks in 7 days, first inbound lead.",
    before: "Showing before: all three indexed at 100, 4 landing-page clicks in 190 days, no inbound leads."
  };
  var BARS = [
    ["CPM", "cost per 1,000 impressions", "lower is better", 56, "−44%"],
    ["CPC", "cost per click", "lower is better", 68, "−32%"],
    ["Dwell time", "how long people stay with the ad", "higher is better", 140, "+40%"]
  ];
  var LINES = [94, 86, 97, 72, 91, 83, 95, 64, 92, 88, 79, 96, 85, 58];   /* the dense document */

  var state = flat ? "revealed" : "ask", view = flat ? "after" : "before", bet = "skip";
  var fig = mount.querySelector(".mount-fallback");
  var card = null, sw = null, live = null, sayT = 0;

  /* h(tag, class, children, attributes): children may be strings, nodes or arrays of them */
  function h(tag, cls, kids, attrs) {
    var n = d.createElement(tag), k;
    if (cls) n.className = cls;
    if (attrs) for (k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    (function put(c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) { c.forEach(put); return; }
      n.appendChild(typeof c === "string" ? d.createTextNode(c) : c);
    })(kids);
    return n;
  }
  var HIDE = { "aria-hidden": "true" };
  function many(cls, count, indexed) {
    var out = [];
    for (var i = 0; i < count; i++) {
      var s = h("span", cls);
      if (indexed) s.style.setProperty("--i", String(i));
      out.push(s);
    }
    return out;
  }
  function duo(cls, before, after) {           /* two layers in one cell; CSS shows one per view */
    before.className += " kr-b";
    after.className += " kr-a";
    return h("div", "kr-duo " + cls, [before, after]);
  }

  /* ---- state ---- */
  function sync() {
    card.setAttribute("data-state", state);
    card.setAttribute("data-view", view);
    card.setAttribute("data-bet", bet);
    sw.setAttribute("aria-checked", view === "after" ? "true" : "false");
  }
  function say(msg) {
    clearTimeout(sayT);
    sayT = setTimeout(function () { live.textContent = msg; }, 150);   /* after the focus move is announced */
  }
  function setView(next, manual) {
    if (state !== "revealed" || next === view) return;
    view = next;
    sync();
    emit("kytes:view", { view: view });
    if (manual) {
      if (!flat) score(5, "Flipped Before and After.", "kytes:switch");   /* ?flat=1: only core's "visit" scores */
      say(SAY[view]);
    }
  }
  function reveal(choice) {
    if (state !== "ask") return;
    bet = choice || "skip";
    state = "revealed";
    view = "after";                               /* the one automatic flip */
    sync();
    if (choice) score(10, "Placed a bet on the Kytes rebuild.", "kytes:reveal");
    else score(5, "Skipped the game, took the result. Efficient.", "kytes:reveal");
    emit("kytes:reveal", { bet: choice || null });
    emit("kytes:view", { view: "after" });
    try { sw.focus(); } catch (e) {}              /* the switch sits in the same box, so this rarely scrolls */
    say(VERDICT[bet]);
  }

  /* ---- pieces ---- */
  function betButton(kind, label) {
    var glyph = h("span", "kr-glyph kr-glyph--" + kind, kind === "videos" ? many("", 7, true) : null, HIDE);
    var b = h("button", "btn kr-bet-btn", [glyph, h("span", "kr-bet-lab", label)], { type: "button", "data-bet": kind });
    b.addEventListener("click", function () { reveal(kind); });
    return b;
  }
  function option(side, key, rest) {
    return h("span", "kr-sw-opt", h("span", null, [h("span", "kr-sw-k", key), " ", rest], { id: "kr-sw-" + side }), { "data-side": side });
  }

  function build() {
    card = h("div", "card kr" + (still ? " kr-still" : ""));

    /* A: the bet. Once placed, the same box holds the verdict and the switch. */
    var betPanel = h("div", "kr-bet", [
      h("p", "mono-label", "Before the numbers, one question"),
      h("p", "kr-q", "Same buyers, same platform. Which would you back for week one?", { id: "kr-q" }),
      h("div", "kr-bet-btns", [betButton("document", "Long-form document ads"), betButton("videos", "Seven short videos")],
        { role: "group", "aria-labelledby": "kr-q" })
    ]);
    var skip = h("button", "btn btn--text kr-skip", "Skip the game, show the result", { type: "button" });
    skip.addEventListener("click", function () { reveal(null); });
    betPanel.appendChild(skip);

    /* All three verdicts sit in one cell, so the box is sized for the longest from the first paint
       and revealing never changes the page height. CSS shows the one that matches data-bet. */
    var vLine = h("p", "kr-v-line", ["videos", "document", "skip"].map(function (k) {
      return h("span", "kr-v", VERDICT[k], { "data-v": k });
    }));
    var verdict = h("div", "kr-verdict", [
      h("span", "kr-mark", null, HIDE), vLine,
      h("p", "kr-v-small", "Your bet changes this line, not the data.")
    ]);

    sw = h("button", "kr-switch", [
      h("span", "kr-sw-thumb", null, HIDE),
      option("before", "Before:", [h("span", "kr-nb", "long-form"), " document ads"]),
      option("after", "After:", ["seven short, ", h("span", "kr-nb", "problem-led"), " videos"])
    ], { type: "button", role: "switch", "aria-checked": "false", "aria-labelledby": "kr-sw-after", "aria-describedby": "kr-sw-desc" });
    /* The name is the visible After label (label in name, WCAG 2.5.3); on = After.
       The spec's "Show week one, after the rebuild" stays as the description. */
    /* A switch: any click, tap, Enter or Space toggles (so a screen reader's centre tap always works);
       the arrows pick a side. With two states, a click on the dim side always lands on that side. */
    sw.addEventListener("click", function () { setView(view === "after" ? "before" : "after", true); });
    sw.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowLeft" || k === "Left") { e.preventDefault(); setView("before", true); }
      else if (k === "ArrowRight" || k === "Right") { e.preventDefault(); setView("after", true); }
    });
    var done = h("div", "kr-done", [verdict, h("div", "kr-sw-wrap", [sw, h("span", null, "Show week one, after the rebuild.", { id: "kr-sw-desc", hidden: "" })])]);
    var colA = h("div", "kr-col kr-col--a", h("div", "kr-ask", [betPanel, done]));

    /* B: indexed bars, the day grid, the lead line */
    var rows = BARS.map(function (b, i) {
      var li = h("li", "kr-row", [
        h("p", "kr-row-lab", [h("strong", null, b[0]), h("span", null, " · " + b[1] + " · " + b[2])]),
        h("div", "kr-track", [h("span", "kr-bar kr-bar--b"), h("span", "kr-bar kr-bar--a"), h("span", "kr-marker")], HIDE),
        duo("kr-val", h("span", "kr-val-n", "100"),
          h("span", null, [h("span", "kr-val-n", String(b[3])), h("span", "kr-val-d", " · " + b[4])]))
      ]);
      li.style.setProperty("--r", String(i));
      li.style.setProperty("--s", (b[3] / 140).toFixed(4));
      return li;
    });
    var bars = h("div", "kr-bars", [
      h("p", "mono-label", "Indexed. Before = 100."),
      h("ul", "kr-bar-list", rows),
      h("div", "kr-axis", h("span", "mono-label", "before = 100"), HIDE),
      h("p", "kr-hint", "Place a bet, or skip, to see week one.")
    ]);

    function tally(n, rest) { return h("span", null, [h("span", "kr-big", n), rest]); }
    var days = h("div", "kr-days", [
      h("p", "mono-label", "Landing-page clicks"),
      duo("kr-tally", tally("4", " clicks in 190 days"), tally("19", " clicks in 7 days")),
      h("div", "kr-daybox", [h("div", "kr-d190 kr-b", many("", 190)), h("div", "kr-d7 kr-a", many("", 7, true))], HIDE),
      h("div", "kr-dots", [h("span", "kr-dots-b", many("kr-dot", 4)), h("span", "kr-dots-a", many("kr-dot", 19, true))], HIDE),
      h("p", "kr-cap", "Each square is a day. Each dot is a click. Dots are a count; they aren't pinned to dates.")
    ]);

    var lead = duo("kr-lead",
      h("p", "kr-none", [h("span", "kr-ring", null, HIDE), "Inbound leads: none yet."]),
      h("div", "kr-stamp-wrap", h("p", "kr-stamp", [
        h("span", "kr-stamp-big", "1st inbound lead"),
        h("span", "kr-stamp-small", [h("span", "sr-only", ", "), "the account's first, at ₹6,334"])
      ])));
    var colB = h("div", "kr-col kr-col--b", [bars, days, lead]);

    /* C: the illustrative mock-ups, drawn in CSS and labelled at all times */
    var sheet = h("div", "kr-sheet", [h("span", "kr-sheet-h")].concat(LINES.map(function (wd) {
      var s = h("span", "kr-line");
      s.style.width = wd + "%";
      return s;
    })));
    var frames = [];
    for (var i = 1; i <= 7; i++) {
      frames.push(h("span", "kr-frame" + (i % 2 ? "" : " kr-frame--dn"), [h("span", "kr-fn", String(i)), h("span", "kr-play"), h("span", "kr-sub")]));
      if (i === 4) frames.push(h("span", "kr-br"));          /* 4 + 3 on phones */
    }
    var mock = h("figure", "kr-mock", [
      h("figcaption", "kr-mcap", [
        duo("kr-mtitle", h("span", null, "Long-form document ad"), h("span", null, "Seven short, problem-led videos")),
        h("span", "illus", "Illustrative mock-up, not the real ad.")
      ]),
      h("div", "kr-mbox", [h("div", "kr-mlayer kr-b", sheet), h("div", "kr-mlayer kr-a", h("div", "kr-reel", frames))], HIDE)
    ]);
    var colC = h("div", "kr-col kr-col--c", mock);

    var note = h("p", "kr-note", "A before-and-after rebuild, not a controlled A/B test. Week-one numbers only. Bars are indexed because the published results are percentage changes. Mock-ups are illustrative, not the real ads.");

    /* the no-JS table stays available to everyone, folded away at the bottom */
    var det = null;
    if (fig) {
      det = h("details", "kr-table", h("summary", null, [h("span", "plus", null, HIDE), h("span", null, "The same numbers as a plain table")]));
      det.appendChild(fig);
      if (flat) det.open = true;                  /* core opened every <details> before this one existed */
    }

    live = h("div", "sr-only", null, { "aria-live": "polite" });

    card.appendChild(colA);
    card.appendChild(colB);
    card.appendChild(colC);
    card.appendChild(note);
    if (det) card.appendChild(det);
    card.appendChild(live);
    sync();
    mount.classList.add("is-enhanced");
    mount.appendChild(card);
  }

  try {
    build();
    emit("module:ready", { id: "kytes-rebuild" });
  } catch (err) {
    try {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      if (fig && fig.parentNode !== mount) mount.insertBefore(fig, mount.firstChild);
      mount.classList.remove("is-enhanced");
    } catch (e) {}
    setTimeout(function () { throw err; }, 0);
  }
})();
