/* ==========================================================================
   Harsh Kanojiya portfolio · ad-fixer.js  (spec 7.4)
   "Fix this ad": a deliberately bad ad for Imaginary Software Co., drawn in
   HTML and CSS, and five native controls that fix it. CSS transitions only:
   no animation loop, no storage, no network. Keyboard and touch come from
   the native inputs.
   ========================================================================== */
(function () {
  "use strict";
  var mount = document.getElementById("ad-fixer-mount");
  if (!mount) return;
  var d = document, w = window;
  var HK = w.HK || null;
  function score(points, reason, key) { try { if (HK && HK.score) HK.score.add(points, reason, key); } catch (e) {} }
  function emit(name, data) { try { if (HK && HK.emit) HK.emit(name, data); } catch (e) {} }
  var q = w.location.search || "";
  var flat = !!(HK && HK.flags && HK.flags.flat) || /[?&]flat=1(?:&|$)/.test(q);
  var mq = null;
  try { mq = w.matchMedia("(prefers-reduced-motion: reduce)"); } catch (e) {}
  /* checked on every change, so a change of the OS setting is honoured without a reload */
  function isStill() {
    return flat || !!(HK && HK.flags && HK.flags.reducedMotion) || !!(mq && mq.matches) ||
      d.documentElement.classList.contains("no-motion");
  }

  /* ---- copy (spec 7.4, exact) ---- */
  var ILLUS = "A deliberately bad ad. Illustrative. Not a real client, product or campaign.";
  /* each message is the spec's line, split into a headline and a sub-line */
  var MSG = {
    3: ["Leveraging next-gen synergies", "to empower your end-to-end digital transformation journey, at scale, seamlessly, today!"],
    2: ["Faster approvals.", "Smarter dashboards. Better teamwork."],
    1: ["Approvals stuck in someone's inbox?", "See where the days go."]
  };
  var CTA = { vague: "Learn more", clear: "Watch the 2-minute walkthrough" };
  var NOTES = [
    "The logo survived. So did the message.",
    "One font is plenty.",
    "A problem the buyer already has. Now they're listening.",
    "Nobody has ever shaken hands like that.",
    "Now I know what the click gets me."
  ];
  var LINES = [
    "Where do I look first? Everywhere, apparently.",
    "Better. It still reads like a brochure.",
    "Getting there. The logo is not the hero. The buyer's problem is.",
    "Now it says one thing. One thing is plenty.",
    "One change left. You know which one.",
    "Fine. Ship it."
  ];
  var AGAIN = "Break it again";
  var DEF = { logo: 5, fonts: 4, msg: 3, photo: true, cta: "vague" };

  function fixes(s) { return [s.logo <= 2, s.fonts === 1, s.msg === 1, !s.photo, s.cta === "clear"]; }
  function same(a, b) {
    return a.logo === b.logo && a.fonts === b.fonts && a.msg === b.msg && a.photo === b.photo && a.cta === b.cta;
  }

  /* ---- helpers ---- */
  function el(tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function set(n, o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n.setAttribute(k, o[k]); return n; }
  function hide(n) { n.setAttribute("aria-hidden", "true"); return n; }
  function restart(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function fireInput(n) {
    var e;
    try { e = new Event("input", { bubbles: true }); }
    catch (x) { e = d.createEvent("Event"); e.initEvent("input", true, false); }
    n.dispatchEvent(e);
  }

  var card = null, fallback = [], cur = null, ui = { ctls: [], blocks: [] }, fitTimer = 0;

  /* ---- build: the ad ---- */
  function buildAd() {
    var fig = el("figure", "af-figure");
    fig.appendChild(el("figcaption", "illus af-illus", ILLUS));
    var frame = el("div", "af-frame");
    var ad = el("div", "af-ad");
    var logo = el("div", "af-logo");
    logo.appendChild(el("span", "af-logo-t", "YOUR LOGO"));
    var msg = el("div", "af-msg"), inn = el("div", "af-msg-in");
    ui.head = el("p", "af-head");
    ui.sub = el("p", "af-sub");
    inn.appendChild(ui.head); inn.appendChild(ui.sub); msg.appendChild(inn);
    var photo = el("div", "af-photo");
    photo.appendChild(el("span", null, "STOCK HANDSHAKE PHOTO"));
    ui.cta = el("span", "af-cta");
    ad.appendChild(logo); ad.appendChild(msg); ad.appendChild(photo); ad.appendChild(ui.cta);
    ad.appendChild(el("p", "af-adv", "Imaginary Software Co."));
    ui.stamp = hide(el("div", "af-stamp", "APPROVED"));
    frame.appendChild(ad); frame.appendChild(ui.stamp);
    fig.appendChild(frame);
    ui.ad = ad; ui.msg = msg; ui.msgIn = inn; ui.frame = frame;
    return fig;
  }

  /* ---- build: the feedback meter ---- */
  function sayNodes(n, ghost) {
    var frag = d.createDocumentFragment();
    frag.appendChild(el("p", "mono-label af-count", n + " of 5 fixed"));
    var p = el("p", "af-line");
    p.appendChild(el("span", null, LINES[n]));
    frag.appendChild(p);
    if (ghost) frag.appendChild(el("span", "btn af-again", AGAIN));
    return frag;
  }
  function buildMeter() {
    var m = el("div", "af-meter");
    m.appendChild(el("p", "mono-label", "Feedback"));
    var blocks = hide(el("div", "af-blocks"));
    for (var i = 0; i < 5; i++) {
      var b = el("span", "af-block", String(i + 1));
      ui.blocks.push(b);
      blocks.appendChild(b);
    }
    m.appendChild(blocks);
    /* every line shares one grid cell with invisible copies of all six, so the meter never changes height */
    var box = el("div", "af-saybox");
    for (var k = 0; k <= 5; k++) {
      var s = hide(el("div", "af-sizer"));
      s.appendChild(sayNodes(k, k === 5));
      box.appendChild(s);
    }
    ui.say = set(el("div", "af-say"), { "aria-live": "polite", "aria-atomic": "true" });
    ui.say.appendChild(sayNodes(0, false));
    ui.count = ui.say.firstChild;
    ui.line = ui.say.lastChild.firstChild;
    box.appendChild(ui.say);
    var wrap = el("div", "af-again-wrap");
    ui.again = el("button", "btn af-again", AGAIN);
    ui.again.type = "button";
    ui.again.addEventListener("click", breakAgain);
    wrap.appendChild(ui.again);
    box.appendChild(wrap);
    m.appendChild(box);
    return m;
  }

  /* ---- build: the five controls ---- */
  function ctl(i, label, id, kind) {
    var wrap = el("div", "af-ctl" + (kind ? " af-ctl--" + kind : ""));
    var head = el("div", "af-ctl-head");
    head.appendChild(hide(el("span", "af-badge", String(i + 1))));
    var lab;
    if (kind === "group") { lab = el("p", "af-lab", label); lab.id = id; }
    else { lab = el("label", "af-lab", label); lab.htmlFor = id; }
    head.appendChild(lab);
    var body = el("div", "af-ctl-body");
    wrap.appendChild(head);
    wrap.appendChild(body);
    wrap.appendChild(el("p", "af-note", NOTES[i]));
    ui.ctls.push(wrap);
    return body;
  }
  function radios(body, name, labId, opts, checked) {
    var g = set(el("div", "af-opts"), { role: "radiogroup", "aria-labelledby": labId });
    var list = [];
    opts.forEach(function (o) {
      var l = el("label", "af-opt");
      var r = set(el("input", "af-rad"), { type: "radio", name: name, value: o[0] });
      r.checked = o[0] === checked;
      l.appendChild(r);
      l.appendChild(el("span", "af-chip", o[1]));
      g.appendChild(l);
      list.push(r);
    });
    body.appendChild(g);
    return list;
  }
  function stepBtn(txt, name, dir) {
    var b = set(el("button", "btn af-stepbtn", txt), { type: "button", "aria-label": name, "aria-controls": "af-fonts-in" });
    b.addEventListener("click", function () {
      var v = clamp((parseInt(ui.num.value, 10) || cur.fonts) + dir, 1, 4);
      if (String(v) === ui.num.value) return;
      ui.num.value = String(v);
      fireInput(ui.num);
    });
    return b;
  }
  function buildControls() {
    var list = el("div", "af-ctls");

    var b = ctl(0, "Logo size", "af-logo-in");
    var rb = el("div", "af-range-box");
    ui.range = set(el("input", "af-range"), { type: "range", id: "af-logo-in", min: "1", max: "5", step: "1", value: "5" });
    rb.appendChild(ui.range);
    var ends = hide(el("div", "mono-label af-ends"));
    ends.appendChild(el("span", null, "Small"));
    ends.appendChild(el("span", null, "Enormous"));
    rb.appendChild(ends);
    b.appendChild(rb);

    b = ctl(1, "Fonts in use", "af-fonts-in");
    var st = el("div", "af-step");
    ui.minus = stepBtn("−", "Fewer fonts", -1);
    ui.num = set(el("input", "af-num"), { type: "number", id: "af-fonts-in", min: "1", max: "4", step: "1", value: "4", inputmode: "numeric" });
    ui.plus = stepBtn("+", "More fonts", 1);
    st.appendChild(ui.minus); st.appendChild(ui.num); st.appendChild(ui.plus);
    b.appendChild(st);

    b = ctl(2, "Message", "af-msg-lab", "group");
    ui.msgR = radios(b, "af-msg", "af-msg-lab",
      [["3", "Everything we do"], ["2", "Three features"], ["1", "One buyer problem"]], "3");

    b = ctl(3, "Stock handshake photo", "af-photo-in", "check");
    ui.photo = set(el("input", "af-box"), { type: "checkbox", id: "af-photo-in" });
    ui.photo.checked = true;
    b.appendChild(ui.photo);

    b = ctl(4, "Call to action", "af-cta-lab", "group");
    ui.ctaR = radios(b, "af-cta", "af-cta-lab",
      [["vague", "Learn more"], ["clear", "Watch the 2-minute walkthrough"]], "vague");

    ui.ctls.forEach(function (c) { list.appendChild(c); });
    list.addEventListener("input", onInput);
    list.addEventListener("change", onChange);
    return list;
  }

  /* ---- reading the controls ---- */
  function checkedValue(list, fb) {
    for (var i = 0; i < list.length; i++) if (list[i].checked) return list[i].value;
    return fb;
  }
  function read() {
    var f = parseInt(ui.num.value, 10);
    return {
      logo: clamp(parseInt(ui.range.value, 10) || cur.logo, 1, 5),
      fonts: f >= 1 && f <= 4 ? f : cur.fonts,      /* half-typed values wait for a valid one */
      msg: parseInt(checkedValue(ui.msgR, String(cur.msg)), 10),
      photo: !!ui.photo.checked,
      cta: checkedValue(ui.ctaR, cur.cta)
    };
  }
  function onInput() {
    var s = read();
    if (!same(s, cur)) apply(s, true);
  }
  function onChange(e) {
    if (e.target === ui.num && ui.num.value !== String(cur.fonts)) ui.num.value = String(cur.fonts);
    onInput();
  }

  /* ---- fit the message into the room the logo and photo leave it ----
     Sizes are in ad-width units, so the fit holds at any width; it re-runs on resize
     and font load only as a guard against fallback-font metrics. */
  function fit() {
    var box = ui.msg, inn = ui.msgIn;
    if (!box || !inn) return;
    var k = 1;
    inn.style.setProperty("--af-k", "1");
    var room = box.getBoundingClientRect().height;
    if (!(room > 0)) return;
    for (var i = 0; i < 14; i++) {
      var need = inn.getBoundingClientRect().height;
      if (need <= room + 0.5 || k <= 0.4) break;
      k = Math.max(0.4, k * clamp(Math.sqrt(room / need), 0.85, 0.97));
      inn.style.setProperty("--af-k", k.toFixed(3));
    }
  }
  function refit() { clearTimeout(fitTimer); fitTimer = setTimeout(fit, 80); }

  /* ---- render a state ---- */
  function apply(s, user) {
    var still = isStill(), prev = cur, ad = ui.ad;
    cur = s;
    card.classList.toggle("af-still", still);

    ad.setAttribute("data-logo", String(s.logo));
    ad.style.setProperty("--af-logo", String(s.logo));
    ad.setAttribute("data-fonts", String(s.fonts));
    ad.setAttribute("data-msg", String(s.msg));
    ad.setAttribute("data-photo", s.photo ? "on" : "off");
    ad.setAttribute("data-cta", s.cta);
    if (!prev || prev.msg !== s.msg) {
      ui.head.textContent = MSG[s.msg][0];
      ui.sub.textContent = MSG[s.msg][1];
      if (prev && !still) restart(ui.msgIn, "af-swap");
    }
    if (!prev || prev.cta !== s.cta) {
      ui.cta.textContent = CTA[s.cta];
      if (prev && !still) restart(ui.cta, "af-pop");
    }
    fit();

    ui.range.setAttribute("aria-valuetext", s.logo + " of 5" + (s.logo === 1 ? ", small" : s.logo === 5 ? ", enormous" : ""));
    ui.range.style.setProperty("--af-p", ((s.logo - 1) / 4).toFixed(2));
    ui.minus.setAttribute("aria-disabled", s.fonts <= 1 ? "true" : "false");
    ui.plus.setAttribute("aria-disabled", s.fonts >= 4 ? "true" : "false");

    var f = fixes(s), n = 0;
    for (var i = 0; i < 5; i++) {
      if (f[i]) n++;
      ui.ctls[i].classList.toggle("is-fixed", f[i]);
      ui.blocks[i].classList.toggle("is-on", f[i]);
    }
    ui.count.textContent = n + " of 5 fixed";
    ui.line.textContent = LINES[n];

    var was = card.classList.contains("af-approved"), now = n === 5;
    card.classList.toggle("af-approved", now);
    if (now && !was && !still) { restart(ui.stamp, "af-land"); restart(ad, "af-thud"); }
    if (!now) { ui.stamp.classList.remove("af-land"); ad.classList.remove("af-thud"); }

    if (!user) return;
    if (!flat) score(5, "Started fixing the bad ad.", "adfix:touch");   /* ?flat=1 is a test mode: only core's "visit" scores */
    emit("adfix:change", { fixed: n });
    if (now && !was) {
      if (!flat) score(10, "Got the ad approved.", "adfix:approved");
      emit("adfix:approved", {});
    }
  }

  /* resets every control to its default; the button hides, so focus goes back to control one */
  function breakAgain() {
    ui.range.value = String(DEF.logo);
    ui.num.value = String(DEF.fonts);
    ui.msgR.forEach(function (r) { r.checked = r.value === String(DEF.msg); });
    ui.photo.checked = DEF.photo;
    ui.ctaR.forEach(function (r) { r.checked = r.value === DEF.cta; });
    apply(read(), true);
    try { ui.range.focus(); } catch (e) {}
  }

  /* ---- init ---- */
  try {
    mount.classList.add("is-enhanced");
    while (mount.firstChild) { fallback.push(mount.firstChild); mount.removeChild(mount.firstChild); }
    card = el("div", "card af-card");
    var grid = el("div", "af-grid");
    grid.appendChild(buildAd());
    var panel = el("div", "af-panel");
    panel.appendChild(buildMeter());
    panel.appendChild(buildControls());
    grid.appendChild(panel);
    card.appendChild(grid);
    mount.appendChild(card);
    apply({ logo: DEF.logo, fonts: DEF.fonts, msg: DEF.msg, photo: DEF.photo, cta: DEF.cta }, false);
    try { if (w.ResizeObserver) new w.ResizeObserver(refit).observe(ui.frame); } catch (e) {}
    try {
      if (d.fonts) {
        if (d.fonts.ready) d.fonts.ready.then(fit, function () {});
        if (d.fonts.addEventListener) d.fonts.addEventListener("loadingdone", refit);
      }
    } catch (e) {}
    emit("module:ready", { id: "ad-fixer" });
  } catch (err) {
    try {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      while (fallback.length) mount.appendChild(fallback.shift());
      mount.classList.remove("is-enhanced");
    } catch (e) {}
    setTimeout(function () { throw err; }, 0);
  }
})();
