/* Jerry (8 Dec 2026): the site's guide character, an original drawing.
   1. Companion: starts standing on the header, parachutes down as you scroll, then walks with the scroll
      in the bottom-left corner and reacts to the section on screen.
   2. Contact: walks off, and a big Jerry in #contact writes a note, folds it into a paper plane and throws it
      at "Email me". Every contact pose is a function of scroll position, so scrolling up plays it backwards.
   Off for reduced motion (static wave in contact) and ?flat=1. */
(function () {
  "use strict";
  var w = window, d = document, root = d.documentElement;
  var PI = Math.PI;
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var flat = /[?&]flat=1/.test(w.location.search);

  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ---------- the drawing: Harsh as an animated-film character (v3, 8 Dec 2026) ----------
     Look D (curly hair, full beard) in outfit 2 (gold check overshirt, sleeves rolled, white tee, black jeans,
     white sneakers, steel watch), both chosen by Harsh.
     Same joints as before (hips 182/218,332 · waist 200,345 · neck 200,190 · shoulders 152/248,220 · elbows 152/248,282),
     so every pose keeps working. Ids are prefixed per drawing so two Jerrys on one page never share gradients. */
  function legPath(x, k) {
    var a = k * PI / 180, dx = -Math.sin(a), dy = Math.cos(a);
    return "M" + x + " 341 V382 Q" + x + " 398 " + (x + dx * 16).toFixed(1) + " " + (398 + dy * 16).toFixed(1) + " L" + (x + dx * 56).toFixed(1) + " " + (398 + dy * 56).toFixed(1);
  }
  var uid = 0;
  function art() {
    var P = "jy" + (++uid) + "-", u = function (n) { return "url(#" + P + n + ")"; };
    var OL = "#2B1B14", GOLD = "#E0A93A", GOLD2 = "#B9852A";
    var sneaker = function (x, dir) {
      return '<path d="M' + x + ' 468 q0 -15 ' + (19 * dir) + ' -15 h' + (15 * dir) + ' q' + (11 * dir) + ' 0 ' + (11 * dir) + ' 12 v9 q0 6 ' + (-6 * dir) + ' 6 h' + (-33 * dir) + ' q' + (-6 * dir) + ' 0 ' + (-6 * dir) + ' -6z" fill="#F4F5F7"/>' +
        '<path d="M' + x + ' 474 h' + (45 * dir) + '" stroke="#9AA3AE" stroke-width="2"/>';
    };
    /* a leg is one line drawn twice (outline, then denim), so the knee bends without a seam (30 Dec 2026) */
    var leg = function (x) { var p = legPath(x, 0); return '<path class="j-lp" d="' + p + '" fill="none" stroke-width="35"/><path class="j-lp" d="' + p + '" fill="none" stroke="#232A38" stroke-width="29"/><path class="j-lp" d="' + p + '" fill="none" stroke="#343E52" stroke-width="3"/>'; };
    var hand = function (x) { return '<path d="M' + (x - 13) + ' 340 C' + (x - 13) + ' 326 ' + (x + 13) + ' 326 ' + (x + 13) + ' 340 C' + (x + 13) + ' 352 ' + (x - 13) + ' 352 ' + (x - 13) + ' 340Z" fill="' + u("limb") + '"/>'; };
    var fore = function (x) { return '<rect x="' + (x - 11) + '" y="276" width="22" height="56" rx="11" fill="' + u("limb") + '"/>'; };
    var cuff = function (x) { return '<rect x="' + (x - 15) + '" y="270" width="30" height="14" rx="7" fill="' + GOLD + '"/>'; };
    var sleeve = function (x) { return '<rect x="' + (x - 15) + '" y="206" width="30" height="76" rx="15" fill="' + u("check") + '"/>'; };
    var wedges = function () {   /* eight slices in the site's own colours: cyan, navy, gold, white */
      var cols = ["#5CCBFF", "#1E2B4A", "#FFC857", "#EEF2FA"], out = "";
      for (var i = 0; i < 8; i++) {
        var a0 = (i * 45 - 90) * PI / 180, a1 = ((i + 1) * 45 - 90) * PI / 180;
        out += '<path d="M300 300 L' + (300 + 50 * Math.cos(a0)).toFixed(1) + ' ' + (300 + 50 * Math.sin(a0)).toFixed(1) +
          ' A50 50 0 0 1 ' + (300 + 50 * Math.cos(a1)).toFixed(1) + ' ' + (300 + 50 * Math.sin(a1)).toFixed(1) + 'Z" fill="' + cols[i % 4] + '" stroke-width="2"/>';
      }
      return out;
    };
    /* a clapperboard in the right hand ("film") and an envelope in the left ("mail"); pose() keeps both upright */
    var clapper = '<g class="j-clap" opacity="0"><rect x="224" y="330" width="48" height="32" rx="3" fill="#1E2B4A"/><path d="M231 342 h34 M231 351 h22" stroke="#EEF2FA" stroke-width="3"/>' +
      '<g class="j-clap-top"><rect x="224" y="319" width="48" height="11" rx="2" fill="#F4F5F7"/><path d="M233 319 l-6 11 M245 319 l-6 11 M257 319 l-6 11 M269 319 l-6 11" stroke="' + OL + '" stroke-width="4"/></g></g>';
    var envelope = '<g class="j-env" opacity="0"><rect x="130" y="330" width="44" height="30" rx="3" fill="#FFF7DF"/><path d="M132 358 l15 -13 M172 358 l-15 -13" fill="none" stroke="#C9B48A" stroke-width="2"/>' +
      '<g class="j-env-flap"><path d="M131 331 L152 347 L173 331Z" fill="#FFE9B0"/><circle cx="152" cy="340" r="4" fill="#E24B4B" stroke="none"/></g></g>';
    return '<defs>' +
        '<radialGradient id="' + P + 'skin" cx="42%" cy="34%" r="75%"><stop offset="0" stop-color="#E7B48A"/><stop offset="0.6" stop-color="#CC9066"/><stop offset="1" stop-color="#A8693F"/></radialGradient>' +
        '<linearGradient id="' + P + 'limb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D49A6F"/><stop offset="1" stop-color="#A9693F"/></linearGradient>' +
        '<linearGradient id="' + P + 'hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A21"/><stop offset="1" stop-color="#110C0A"/></linearGradient>' +
        '<linearGradient id="' + P + 'beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E211B"/><stop offset="1" stop-color="#140E0B"/></linearGradient>' +
        '<linearGradient id="' + P + 'tee" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE2EC"/></linearGradient>' +
        '<linearGradient id="' + P + 'jeans" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2C3444"/><stop offset="1" stop-color="#171C26"/></linearGradient>' +
        '<pattern id="' + P + 'check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="' + GOLD + '"/><rect width="16" height="5" fill="' + GOLD2 + '" opacity="0.8"/><rect width="5" height="16" fill="' + GOLD2 + '" opacity="0.8"/><rect x="10" width="1.5" height="16" fill="#FFF3D6" opacity="0.6"/></pattern>' +
        '<clipPath id="' + P + 'eyes"><ellipse cx="181" cy="123" rx="10.5" ry="11.5"/><ellipse cx="219" cy="123" rx="10.5" ry="11.5"/></clipPath>' +
      '</defs>' +
      '<g class="j-chute" opacity="0">' +
        '<path d="M50 -10 Q200 -170 350 -10 Q312 -32 275 -10 Q238 -34 200 -10 Q162 -34 125 -10 Q88 -32 50 -10Z" fill="#FFC857" stroke="' + OL + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M125 -10 Q200 -150 275 -10" fill="none" stroke="' + OL + '" stroke-width="3" opacity="0.45"/>' +
        '<path d="M52 -8 L150 205 M125 -10 L156 205 M275 -10 L244 205 M348 -8 L250 205" fill="none" stroke="' + OL + '" stroke-width="2.5"/>' +
      '</g>' +
      '<ellipse class="j-shadow" cx="200" cy="492" rx="92" ry="11" fill="#0A1020" opacity="0.16"/>' +
      VEH.back +
      '<g class="j-fig"><g class="j-face" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
        /* legs: black jeans, white sneakers */
        '<g class="j-skate" opacity="0"><rect x="132" y="479" width="136" height="11" rx="5.5" fill="#E0A93A"/><circle cx="158" cy="497" r="7.5" fill="#2B1B14"/><circle cx="242" cy="497" r="7.5" fill="#2B1B14"/></g>' +
        '<g class="j-leg-l">' + leg(182) + '<g class="j-foot-l">' + sneaker(156, 1) + '</g></g>' +
        '<g class="j-leg-r">' + leg(218) + '<g class="j-foot-r">' + sneaker(244, -1) + '</g></g>' +
        /* prize wheel on a stand at his right, for the "spin" gesture (builds, 9 Dec 2026) */
        '<g class="j-wheel" opacity="0"><path d="M300 350 V484 M270 486 H330" fill="none" stroke="#9AA3AE" stroke-width="7"/>' +
          '<g class="j-wheel-spin">' + wedges() + '</g>' +
          '<circle cx="300" cy="300" r="50" fill="none" stroke-width="4"/><circle cx="300" cy="300" r="9" fill="#FFC857"/>' +
          '<path d="M290 238 h20 l-10 17z" fill="#F4F5F7"/></g>' +
        '<g class="j-body">' +
          '<g class="j-jet" opacity="0"><path class="j-flame" d="M138 318 Q147 384 156 318Z M244 318 Q253 384 262 318Z" fill="#FFC23D" stroke="#FF6B3D" stroke-width="3"/><rect x="124" y="214" width="152" height="92" rx="22" fill="#6B7785"/><rect x="134" y="302" width="26" height="18" rx="5" fill="#2B1B14"/><rect x="240" y="302" width="26" height="18" rx="5" fill="#2B1B14"/></g>' +
          '<path d="M187 172 h26 v40 h-26z" fill="#B47650"/>' +
          /* white tee under an open gold check overshirt */
          '<path d="M144 234 q0 -32 32 -32 h48 q32 0 32 32 v102 q0 14 -14 14 h-84 q-14 0 -14 -14z" fill="' + u("tee") + '"/>' +
          '<path d="M180 203 Q200 222 220 203" fill="#B47650"/><path d="M178 202 Q200 226 222 202" fill="none"/>' +
          '<path d="M144 234 q0 -32 32 -32 h4 l8 26 l-6 122 h-24 q-14 0 -14 -14z" fill="' + u("check") + '"/>' +
          '<path d="M256 234 q0 -32 -32 -32 h-4 l-8 26 l6 122 h24 q14 0 14 -14z" fill="' + u("check") + '"/>' +
          '<path d="M180 202 L190 228 L176 222Z M220 202 L210 228 L224 222Z" fill="' + GOLD2 + '"/>' +
          /* head */
          '<g class="j-head">' +
            '<path d="M146 128 C134 140 136 168 150 172 L158 140Z" fill="' + u("hair") + '"/><path d="M254 128 C266 140 264 168 250 172 L242 140Z" fill="' + u("hair") + '"/>' +
            '<ellipse cx="146" cy="134" rx="10" ry="14" fill="#C2845A"/><ellipse cx="254" cy="134" rx="10" ry="14" fill="#C2845A"/>' +
            '<path d="M146 92 C146 58 172 44 200 44 C230 44 254 58 254 94 L254 150 C254 186 230 204 200 204 C170 204 146 186 146 150Z" fill="' + u("skin") + '"/>' +
            '<ellipse cx="166" cy="146" rx="11" ry="6" fill="#E07A5F" opacity="0.22" stroke="none"/><ellipse cx="234" cy="146" rx="11" ry="6" fill="#E07A5F" opacity="0.22" stroke="none"/>' +
            '<path d="M145 130 C143 196 172 216 200 216 C228 216 257 196 255 130 C250 154 240 162 230 160 C218 157 208 160 200 160 C192 160 182 157 170 160 C160 162 150 154 145 130Z" fill="' + u("beard") + '"/>' +
            '<path d="M176 160 C184 150 195 151 200 156 C205 151 216 150 224 160 C216 161 207 162 200 165 C193 162 184 161 176 160Z" fill="#15100D"/>' +
            '<g class="j-blink"><ellipse cx="181" cy="123" rx="10.5" ry="11.5" fill="#FFFFFF" stroke-width="2"/><ellipse cx="219" cy="123" rx="10.5" ry="11.5" fill="#FFFFFF" stroke-width="2"/>' +
            '<g clip-path="' + u("eyes") + '"><g class="j-eyes" stroke="none">' +
              '<circle cx="182" cy="124" r="7.5" fill="#5A3720"/><circle cx="182" cy="124" r="4" fill="#120C0A"/><circle cx="185" cy="120.5" r="2.4" fill="#FFFFFF"/>' +
              '<circle cx="218" cy="124" r="7.5" fill="#5A3720"/><circle cx="218" cy="124" r="4" fill="#120C0A"/><circle cx="221" cy="120.5" r="2.4" fill="#FFFFFF"/>' +
            '</g></g>' +
            '<path d="M169 117 Q181 107 193 116 M207 116 Q219 107 231 117" fill="none" stroke="#120C0A" stroke-width="3.5"/></g>' +
            '<path class="j-brows" d="M166 104 C174 96 188 96 195 102 C188 104 177 105 168 109Z M205 102 C212 96 226 96 234 104 C223 105 212 104 205 102Z" fill="#17110E" stroke="none"/>' +
            '<path d="M201 126 C199 136 195 142 196 146 C199 150 205 150 208 146" fill="none" stroke="#8E5434" stroke-width="2.6"/>' +
            '<path class="j-mouth" d="M186 168 Q200 176 214 168 Q200 172 186 168Z" fill="#FFFFFF" stroke="#4A1F14" stroke-width="2"/>' +
            /* curly hair */
            '<g class="j-hair"><path d="M136 128 C120 112 126 92 138 86 C128 70 142 50 160 52 C164 34 186 26 200 34 C214 24 238 30 242 46 C262 46 278 64 270 84 C284 96 280 118 264 128 C262 108 254 96 244 92 C248 104 244 114 238 118 C236 100 226 88 210 84 C198 92 180 94 168 88 C160 96 154 106 154 122 C148 114 142 118 136 128Z" fill="' + u("hair") + '"/>' +
            '<path d="M168 46 C176 40 186 40 192 46 M208 42 C218 36 230 40 234 48 M146 72 C152 64 160 62 166 66 M244 64 C254 62 262 68 264 78" fill="none" stroke="#6E5444" stroke-width="3.5" opacity="0.75"/></g>' +
          '</g>' +
          /* laptop for the "type" gesture (builds section, 9 Dec 2026): the lid's back faces us, his hands rest on the keys */
          '<g class="j-laptop" opacity="0"><rect x="158" y="214" width="84" height="46" rx="6" fill="#C9D0D8" stroke="#2B1B14" stroke-width="3"/><circle cx="200" cy="237" r="6" fill="#FFC857" stroke="none"/><rect x="146" y="258" width="108" height="10" rx="4" fill="#9AA3AE" stroke="#2B1B14" stroke-width="3"/></g>' +
          '<g class="j-paper" opacity="0"><rect x="168" y="226" width="64" height="46" rx="4" fill="#FFF7DF"/><path class="j-lines" d="M178 240 h44 M178 250 h44 M178 260 h28" fill="none" stroke-width="3" stroke="#24345E" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></g>' +
          /* arms: check sleeves rolled to the elbow, watch on the left wrist */
          '<g class="j-arm-l"><g class="j-fore-l">' + fore(152) + '<rect x="139" y="314" width="26" height="9" rx="3" fill="#9AA3AE"/><circle cx="152" cy="318.5" r="6" fill="#47515C" stroke="#C9D0D8" stroke-width="2"/>' + hand(152) + envelope + cuff(152) + '</g>' + sleeve(152) + '</g>' +
          '<g class="j-arm-r"><g class="j-fore-r">' + fore(248) + hand(248) + clapper + '<rect class="j-phone" x="237" y="318" width="22" height="38" rx="5" fill="#1E2B4A" stroke="#C9D0D8" stroke-width="2" opacity="0"/><path class="j-pen" d="M248 338 l-16 20" stroke="#FFB020" stroke-width="6" opacity="0"/><circle class="j-hand" cx="248" cy="340" r="1" fill="none" stroke="none"/>' + cuff(248) + '</g>' + sleeve(248) + '</g>' +
          '<circle class="j-chest" cx="200" cy="248" r="1" fill="none" stroke="none"/>' +
        '</g>' +
      '</g>' +
      '<g class="j-bar" opacity="0"><path d="M124 104 L176 -900 M276 104 L224 -900" fill="none" stroke="' + OL + '" stroke-width="3"/><path d="M112 104 H288" stroke="#E0A93A" stroke-width="9" stroke-linecap="round"/></g>' +
      '</g>' + VEH.front;
  }

  /* ---------- the rides (v4, 8 Dec 2026): one per part of the page, never repeated (Harsh: "dont repeat the animation") ----------
     Drawn side-on around the same joints. Each sits at offset 0 when Jerry is aboard; Rig.pose moves it with vx/vy. */
  var VEH = (function () {
    var OL = "#2B1B14", GOLD = "#E0A93A", CY = "#3FC1D9", NV = "#1E2B4A", TY = "#1A1F2B";
    var g = function (n, body) { return '<g class="j-v j-v-' + n + '" opacity="0" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + body + '</g>'; };
    var wheel = function (cx, cy, r) {
      return '<g class="j-wh" data-c="' + cx + ' ' + cy + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + TY + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.5) + '" fill="#C9D0D8"/>' +
        '<path d="M' + (cx - r * 0.5) + ' ' + cy + ' h' + r + ' M' + cx + ' ' + (cy - r * 0.5) + ' v' + r + '" stroke="#47515C" stroke-width="4"/></g>';
    };
    var spoke = function (cx, cy) {
      var r = 46, k = 33;
      return '<g class="j-wh" data-c="' + cx + ' ' + cy + '"><circle cx="' + cx + '" cy="' + cy + '" r="50" fill="none" stroke="' + TY + '" stroke-width="9"/>' +
        '<path d="M' + (cx - r) + ' ' + cy + ' H' + (cx + r) + ' M' + cx + ' ' + (cy - r) + ' V' + (cy + r) + ' M' + (cx - k) + ' ' + (cy - k) + ' L' + (cx + k) + ' ' + (cy + k) + ' M' + (cx - k) + ' ' + (cy + k) + ' L' + (cx + k) + ' ' + (cy - k) + '" stroke="#9AA3AE" stroke-width="2"/></g>';
    };
    var hleg = function (x) { return '<g class="j-hl" data-c="' + (x + 10) + ' 410"><rect x="' + x + '" y="402" width="20" height="80" rx="9" fill="#7A4A22"/><rect x="' + (x - 2) + '" y="474" width="24" height="15" rx="4" fill="' + OL + '"/></g>'; };
    var puff = '<circle class="j-puff" cx="340" cy="255" r="12" fill="#EEF0E4" stroke="none"/>';
    var waves = "M-300 470"; for (var i = 0; i < 12; i++) waves += " q25 -14 50 0 q25 14 50 0"; waves += " V520 H-300Z";
    return {
      back:
        g("bike", spoke(95, 440) + spoke(305, 440) + '<path d="M95 440 L200 440 L188 335 Z M188 335 L288 340 L200 440 M288 340 L305 440 M288 340 L280 312 L310 306" fill="none" stroke="' + CY + '" stroke-width="9"/><path d="M163 330 h46" stroke="' + TY + '" stroke-width="11"/><circle cx="200" cy="440" r="14" fill="' + GOLD + '"/>') +
        g("scooter", wheel(110, 462, 30) + wheel(305, 462, 30) + '<path d="M290 300 L305 462" stroke="#9AA3AE" stroke-width="7" fill="none"/><path d="M50 440 Q40 380 110 365 L215 365 Q235 400 225 445Z" fill="' + GOLD + '"/><rect x="80" y="348" width="122" height="18" rx="9" fill="' + TY + '"/><rect x="200" y="438" width="82" height="12" rx="4" fill="#C9D0D8"/><path d="M270 448 L290 445 Q300 360 292 292 L276 292 Q282 360 270 448Z" fill="' + GOLD + '"/><path d="M262 290 H318" stroke="' + TY + '" stroke-width="8"/><circle cx="306" cy="304" r="9" fill="#FFE08A"/>') +
        g("skate", '<rect x="132" y="479" width="136" height="11" rx="5.5" fill="' + GOLD + '"/>' + wheel(158, 497, 8) + wheel(242, 497, 8)) +
        g("balloon", '<path d="M180 0 L126 344 M220 0 L274 344" fill="none"/><path d="M200 -10 C120 -10 40 -90 50 -170 C60 -260 140 -300 200 -300 C260 -300 340 -260 350 -170 C360 -90 280 -10 200 -10Z" fill="' + GOLD + '" stroke-width="4"/><path d="M200 -300 C150 -250 150 -60 200 -10 C250 -60 250 -250 200 -300Z" fill="' + CY + '"/><rect x="175" y="-14" width="50" height="16" rx="4" fill="#9B6B3A"/>') +
        g("jet", '<path d="M138 318 Q147 384 156 318Z M244 318 Q253 384 262 318Z" fill="#FFC23D" stroke="#FF6B3D"/><rect x="124" y="214" width="152" height="92" rx="22" fill="#6B7785"/><rect x="134" y="302" width="26" height="18" rx="5" fill="' + OL + '"/><rect x="240" y="302" width="26" height="18" rx="5" fill="' + OL + '"/>') +
        g("pogo", '<path d="M200 270 V470" stroke="#9AA3AE" stroke-width="8" fill="none"/><path d="M200 450 l12 6 l-24 6 l24 6 l-24 6 l24 6 l-12 4" fill="none" stroke="#C9D0D8" stroke-width="4"/><rect x="191" y="486" width="18" height="10" rx="4" fill="' + TY + '"/><path d="M160 445 H240" stroke="' + GOLD + '" stroke-width="9"/><path d="M163 282 H237" stroke="' + TY + '" stroke-width="10"/>') +
        /* flying carpet (builds, 9 Dec 2026): cyan with a navy band and gold tassels; Rig.pose ripples it (.j-rip) */
        g("carpet", '<path class="j-rip" data-k="0" fill="' + CY + '"/><path class="j-rip" data-k="1" fill="' + NV + '" stroke="none"/><path class="j-rip" data-k="2" fill="none" stroke="' + GOLD + '" stroke-width="4"/>'),
      front:
        g("plane", '<path d="M-40 360 L-84 222 L-30 222 L24 320Z" fill="' + CY + '"/><path d="M-70 396 Q-62 292 10 292 L340 292 Q446 300 466 396 Q446 500 340 502 L10 502 Q-62 498 -70 396Z" fill="#F4F5F7"/><path d="M-60 420 H462" stroke="' + GOLD + '" stroke-width="12" fill="none"/><path d="M236 292 L214 240 L232 238 L272 292Z" fill="#BFE9F2" opacity="0.75"/><circle cx="318" cy="350" r="11" fill="#BFE9F2"/><circle cx="364" cy="350" r="11" fill="#BFE9F2"/><circle cx="410" cy="350" r="11" fill="#BFE9F2"/><ellipse cx="170" cy="452" rx="140" ry="22" fill="' + CY + '"/><ellipse class="j-prop" data-c="474 396" data-v="1" cx="474" cy="396" rx="7" ry="80" fill="#9AA3AE" opacity="0.85"/><circle cx="472" cy="396" r="12" fill="' + TY + '"/>') +
        g("car", '<path d="M262 300 L252 346" stroke="' + TY + '" stroke-width="6" fill="none"/><ellipse cx="262" cy="300" rx="8" ry="24" fill="none" stroke="' + TY + '" stroke-width="7"/><path d="M280 346 L262 282 L273 280 L298 346Z" fill="#BFE9F2" opacity="0.6"/><path d="M-10 420 Q-10 352 40 348 L300 345 Q380 345 405 395 Q412 430 395 446 L0 446 Q-10 440 -10 420Z" fill="' + CY + '"/><path d="M0 392 H404" stroke="' + GOLD + '" stroke-width="8" fill="none"/><path d="M130 352 V440" fill="none" stroke-width="2" opacity="0.5"/><circle cx="399" cy="374" r="9" fill="#FFE08A"/><rect x="-14" y="364" width="10" height="16" rx="3" fill="#E24B4B"/>' + wheel(80, 452, 36) + wheel(320, 452, 36)) +
        g("balloon", '<rect x="108" y="336" width="184" height="18" rx="8" fill="#8A5A2E"/><path d="M116 352 H284 L270 456 H130Z" fill="#B07A45" stroke-width="4"/><path d="M121 388 H279 M126 422 H274 M160 352 L165 456 M200 352 V456 M240 352 L235 456" fill="none" stroke="#7A5230"/>') +
        g("horse", '<path d="M80 360 C40 370 30 420 45 458 C60 430 72 400 94 385Z" fill="#3A2416"/>' + hleg(104) + hleg(140) + hleg(262) + hleg(298) + '<ellipse cx="200" cy="385" rx="126" ry="52" fill="#8B5A2B"/><path d="M280 372 C285 330 300 290 328 262 L356 285 C336 315 330 350 322 396Z" fill="#8B5A2B"/><path d="M324 262 C345 238 382 250 402 286 C406 300 392 307 380 301 L352 292Z" fill="#8B5A2B"/><path d="M334 252 L340 230 L350 254Z" fill="#7A4A22"/><path d="M282 342 C290 300 305 274 328 254 C322 285 312 312 302 348Z" fill="#3A2416"/><circle cx="362" cy="266" r="3.5" fill="' + OL + '" stroke="none"/><path d="M150 334 Q200 348 250 334 L246 362 Q200 374 154 362Z" fill="' + GOLD + '"/><path d="M246 300 Q300 315 384 292" fill="none" stroke-width="2"/>') +
        g("train", '<rect x="25" y="-12" width="202" height="24" rx="6" fill="#E24B4B"/><rect x="34" y="10" width="12" height="314" fill="' + NV + '"/><rect x="206" y="10" width="12" height="314" fill="' + NV + '"/>' + puff + puff + puff + '<path d="M326 338 L320 268 H362 L356 338Z" fill="' + NV + '"/><rect x="214" y="334" width="172" height="98" rx="24" fill="' + CY + '"/><path d="M262 334 V432 M324 334 V432" stroke="' + GOLD + '" stroke-width="8" fill="none"/><circle cx="288" cy="334" r="15" fill="' + GOLD + '"/><circle cx="388" cy="360" r="10" fill="#FFE08A"/><rect x="24" y="320" width="202" height="124" rx="8" fill="#E24B4B"/><rect x="18" y="440" width="374" height="16" rx="5" fill="' + NV + '"/><path d="M382 440 L418 478 H372Z" fill="#9AA3AE"/>' + wheel(80, 464, 30) + wheel(160, 464, 30) + wheel(282, 466, 26) + wheel(346, 466, 26)) +
        g("bar", '<path d="M124 104 L176 -1400 M276 104 L224 -1400" fill="none"/><path d="M112 104 H288" stroke="' + GOLD + '" stroke-width="9"/>') +
        g("boat", '<g class="j-oar"><path d="M250 330 L388 468" stroke="#8A5A2E" stroke-width="8" fill="none"/><ellipse cx="392" cy="474" rx="10" ry="24" transform="rotate(-45 392 474)" fill="#8A5A2E"/></g><path d="M8 392 H392 Q374 470 300 478 H100 Q26 470 8 392Z" fill="#C9783F"/><path d="M30 432 H370" stroke="#9A5A2B" fill="none"/><path d="M8 392 H392" stroke="' + GOLD + '" stroke-width="9" fill="none"/><path class="j-wave" d="' + waves + '" fill="' + CY + '" opacity="0.85" stroke="none"/>') +
        g("drone", '<path d="M150 40 L150 104 M250 40 L250 104" fill="none"/><path d="M128 104 H272" stroke="' + GOLD + '" stroke-width="9"/><path d="M140 22 L70 2 M260 22 L330 2" stroke="' + NV + '" stroke-width="8" fill="none"/><rect x="140" y="8" width="120" height="36" rx="12" fill="' + NV + '"/><circle cx="200" cy="48" r="11" fill="#0A1020"/><circle cx="200" cy="48" r="4" fill="#E24B4B" stroke="none"/><ellipse class="j-prop" data-c="70 -6" cx="70" cy="-6" rx="50" ry="6" fill="#9AA3AE" opacity="0.85"/><ellipse class="j-prop" data-c="330 -6" cx="330" cy="-6" rx="50" ry="6" fill="#9AA3AE" opacity="0.85"/>')
    };
  })();
  var VEH_NAMES = ["plane", "bike", "scooter", "skate", "balloon", "jet", "pogo", "car", "horse", "train", "bar", "boat", "drone", "carpet"];
  /* the carpet's outline for a ripple phase: k 0 = the rug, 1 = its band, 2 = the tassels at both ends */
  function rug(k, ph) {
    var yy = function (x) { return 484 + Math.sin(ph + x * 0.035) * 5; }, x, top = [], bot = [];
    if (k === 2) {
      var a = yy(70), b = yy(330);
      return "M70 " + (a + 1).toFixed(1) + " l-13 -3 M70 " + (a + 6).toFixed(1) + " l-14 0 M70 " + (a + 11).toFixed(1) + " l-13 3" +
        " M330 " + (b + 1).toFixed(1) + " l13 -3 M330 " + (b + 6).toFixed(1) + " l14 0 M330 " + (b + 11).toFixed(1) + " l13 3";
    }
    var t0 = k === 1 ? 4 : -1, t1 = k === 1 ? 8 : 13, x0 = k === 1 ? 80 : 70, x1 = k === 1 ? 320 : 330;
    for (x = x0; x <= x1; x += 20) { top.push(x + " " + (yy(x) + t0).toFixed(1)); bot.unshift(x + " " + (yy(x) + t1).toFixed(1)); }
    return "M" + top.join(" L") + " L" + bot.join(" L") + "Z";
  }

  function Rig(svg) {
    svg.innerHTML = art();
    var q = function (c) { return svg.querySelector(".j-" + c); };
    this.svg = svg;
    this.p = { fig: q("fig"), face: q("face"), body: q("body"), head: q("head"), legL: q("leg-l"), legR: q("leg-r"),
      armL: q("arm-l"), foreL: q("fore-l"), armR: q("arm-r"), foreR: q("fore-r"), paper: q("paper"), lines: q("lines"),
      pen: q("pen"), mouth: q("mouth"), eyes: q("eyes"), brows: q("brows"), shadow: q("shadow"), chute: q("chute"), hand: q("hand"), chest: q("chest"),
      skate: q("skate"), bar: q("bar"), jet: q("jet"), flame: q("flame"), phone: q("phone"), laptop: q("laptop"),
      wheel: q("wheel"), wheelSpin: q("wheel-spin"), clap: q("clap"), clapTop: q("clap-top"), env: q("env"), envFlap: q("env-flap"),
      blink: q("blink"), hair: q("hair"), footL: q("foot-l"), footR: q("foot-r"),
      lpL: [].slice.call(q("leg-l").querySelectorAll(".j-lp")), lpR: [].slice.call(q("leg-r").querySelectorAll(".j-lp")) };
    var veh = this.veh = {};
    VEH_NAMES.forEach(function (n) {
      var els = [].slice.call(svg.querySelectorAll(".j-v-" + n));
      var all = function (sel) { var a = []; els.forEach(function (e) { [].forEach.call(e.querySelectorAll(sel), function (x) { a.push(x); }); }); return a; };
      var cc = function (x) { var c = (x.getAttribute("data-c") || "0 0").split(" "); return { el: x, cx: +c[0], cy: +c[1], v: x.getAttribute("data-v") === "1" }; };
      veh[n] = { els: els, wh: all(".j-wh").map(cc), hl: all(".j-hl").map(cc), prop: all(".j-prop").map(cc), puff: all(".j-puff"), wave: all(".j-wave")[0], oar: all(".j-oar")[0], rip: all(".j-rip"), op: -1 };
    });
  }
  function rot(el, a, x, y) { el.setAttribute("transform", "rotate(" + a.toFixed(2) + " " + x + " " + y + ")"); }
  function armSwing(k) { return k > 0 ? k * 9 : k * 24; }   /* wide outwards, small inwards, so his hands never bunch up */
  function knee(lines, foot, x, l, k) {
    var p = legPath(x, k);
    lines.forEach(function (e) { e.setAttribute("d", p); });
    foot.setAttribute("transform", "rotate(" + k.toFixed(2) + " " + x + " 398) rotate(" + (-(l + k) * 0.55).toFixed(2) + " " + x + " 458)");   /* the ankle keeps the sole near flat */
  }
  /* joints on springs (30 Dec 2026): each one chases its pose, so gestures start softly, overshoot a little and settle.
     [ speed, damping ]: arms are loose, the head trails behind, legs are tight so the feet don't slide. */
  var SPR = { aL: [20, 0.6], aR: [20, 0.6], fL: [24, 0.58], fR: [24, 0.58], hd: [13, 0.55], tilt: [14, 0.65], lL: [36, 0.95], lR: [36, 0.95], kL: [36, 0.95], kR: [36, 0.95], smile: [14, 1], brow: [16, 0.7], look: [16, 1], lookX: [12, 1], sq: [19, 0.36], turn: [16, 0.95] };
  Rig.prototype.settle = function (s, dt) {
    var st = this.st || (this.st = {}), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (var key in SPR) {
      var goal = s[key] || 0, c = st[key] || (st[key] = { x: goal, v: 0 }), W = SPR[key][0], Z = SPR[key][1];
      for (var i = 0; i < n; i++) { c.v += (W * W * (goal - c.x) - 2 * Z * W * c.v) * h; c.x += c.v * h; }
      s[key] = c.x;
    }
    s.smile = clamp(s.smile);
    s.hair = Math.max(-5, Math.min(5, -st.hd.v * 0.035 - st.tilt.v * 0.03));   /* curls lag behind the head */
  };
  var HL = [0, 0.9, PI, PI + 0.9];
  /* s: { x, y, bob, tilt, lL, lR, aL, fL, aR, fR, hd, smile, look, brow, paper, fold, lines, pen, phone, chute, flip,
          veh, vx, vy, vrot, vop, spin, gal, prop, puff, wave, oar } */
  Rig.prototype.pose = function (s) {
    var p = this.p, x = s.x || 0;
    p.fig.setAttribute("transform", "translate(" + x.toFixed(1) + " " + ((s.bob || 0) + (s.y || 0)).toFixed(1) + ")" +
      " translate(200 490) scale(" + ((s.turn == null ? (s.flip ? -1 : 1) : s.turn) * (1 - (s.sq || 0) * 0.6)).toFixed(3) + " " + (1 + (s.sq || 0)).toFixed(3) + ") translate(-200 -490)");
    rot(p.legL, s.lL || 0, 182, 332); rot(p.legR, s.lR || 0, 218, 332);
    knee(p.lpL, p.footL, 182, s.lL || 0, s.kL || 0); knee(p.lpR, p.footR, 218, s.lR || 0, s.kR || 0);
    var br = s.breath || 0;
    p.body.setAttribute("transform", "rotate(" + (s.tilt || 0).toFixed(2) + " 200 345) translate(200 345) scale(" + (1 + br * 0.006).toFixed(4) + " " + (1 + br * 0.012).toFixed(4) + ") translate(-200 -345)");
    var bk = 1 - 0.93 * (s.blink || 0);
    p.blink.setAttribute("transform", "translate(0 " + (124 * (1 - bk)).toFixed(2) + ") scale(1 " + bk.toFixed(3) + ")");
    rot(p.hair, s.hair || 0, 200, 120); rot(p.head, s.hd || 0, 200, 190);
    rot(p.armL, s.aL || 0, 152, 220); rot(p.foreL, s.fL || 0, 152, 282);
    rot(p.armR, s.aR || 0, 248, 220); rot(p.foreR, s.fR || 0, 248, 282);
    var grounded = !s.veh || s.veh === "skate" || s.veh === "pogo";
    p.shadow.setAttribute("transform", "translate(" + x.toFixed(1) + " 0)");
    p.shadow.setAttribute("opacity", (0.16 * (1 - (s.chute || 0)) * (grounded && !(s.y < -20) ? 1 : 0)).toFixed(3));
    p.eyes.setAttribute("transform", "translate(" + ((s.lookX || 0) * 3.4).toFixed(1) + " " + ((s.look || 0) * 5).toFixed(1) + ")");
    p.brows.setAttribute("transform", "translate(0 " + (-(s.brow || 0) * 6).toFixed(1) + ")");
    var o = 3 + (s.smile || 0) * 13;
    p.mouth.setAttribute("d", "M184 166 Q200 " + (168 + o).toFixed(1) + " 216 166 Q200 " + (169 + o * 0.25).toFixed(1) + " 184 166Z");
    var fold = s.fold || 0;
    p.paper.setAttribute("opacity", ((s.paper || 0) * (1 - fold)).toFixed(2));
    p.paper.setAttribute("transform", "translate(" + (170 * fold).toFixed(1) + " 0) scale(" + (1 - fold * 0.85).toFixed(3) + " 1)");
    p.lines.setAttribute("stroke-dashoffset", (100 - (s.lines || 0) * 100).toFixed(1));
    p.pen.setAttribute("opacity", (s.pen || 0).toFixed(2));
    if (p.phone) p.phone.setAttribute("opacity", (s.phone || 0).toFixed(2));
    if (p.laptop) p.laptop.setAttribute("opacity", (s.laptop || 0).toFixed(2));
    if (p.wheel) { var wo = s.wheel || 0; p.wheel.setAttribute("opacity", wo.toFixed(2)); if (wo > 0) rot(p.wheelSpin, (s.wheelA || 0) % 360, 300, 300); }
    if (p.clap) {
      var co = s.clap || 0; p.clap.setAttribute("opacity", co.toFixed(2));
      if (co > 0) { rot(p.clap, -((s.aR || 0) + (s.fR || 0)), 248, 340); rot(p.clapTop, s.clapA || 0, 224, 330); }
    }
    if (p.env) {
      var eo = s.env || 0; p.env.setAttribute("opacity", eo.toFixed(2));
      if (eo > 0) { rot(p.env, -((s.aL || 0) + (s.fL || 0)), 152, 345); p.envFlap.setAttribute("transform", "translate(0 331) scale(1 " + (s.flap == null ? 1 : s.flap).toFixed(3) + ") translate(0 -331)"); }
    }
    p.chute.setAttribute("opacity", (s.chute || 0).toFixed(2));
    p.chute.setAttribute("transform", "translate(" + x.toFixed(1) + " " + (mix(60, 0, s.chute || 0) + (s.bob || 0) + (s.y || 0)).toFixed(1) + ") scale(" + mix(0.4, 1, ease(s.chute || 0)).toFixed(3) + " 1)");
    p.chute.style.transformOrigin = "200px 200px";
    if (p.skate) p.skate.setAttribute("opacity", "0");
    if (p.bar) p.bar.setAttribute("opacity", "0");
    if (p.jet) { p.jet.setAttribute("opacity", (s.jet || 0).toFixed(2)); p.flame.setAttribute("transform", "translate(0 318) scale(1 " + (s.flame || 1).toFixed(2) + ") translate(0 -318)"); }
    for (var n in this.veh) {
      var V = this.veh[n], on = n === s.veh, op = on ? (s.vop == null ? 1 : s.vop) : 0;
      if (op !== V.op) { V.els.forEach(function (e) { e.setAttribute("opacity", op.toFixed(2)); }); V.op = op; }
      if (!on || op <= 0) continue;
      var tf = "translate(" + (s.vx || 0).toFixed(1) + " " + (s.vy || 0).toFixed(1) + ") rotate(" + (s.vrot || 0).toFixed(2) + " 200 440)";
      V.els.forEach(function (e) { e.setAttribute("transform", tf); });
      V.wh.forEach(function (c) { rot(c.el, (s.spin || 0) % 360, c.cx, c.cy); });
      V.hl.forEach(function (c, i) { rot(c.el, 26 * Math.sin((s.gal || 0) + HL[i]), c.cx, c.cy); });
      V.prop.forEach(function (c, i) {
        var k = (0.15 + 0.85 * Math.abs(Math.cos((s.prop || 0) + i))).toFixed(3);
        c.el.setAttribute("transform", "translate(" + c.cx + " " + c.cy + ") scale(" + (c.v ? "1 " + k : k + " 1") + ") translate(" + (-c.cx) + " " + (-c.cy) + ")");
      });
      V.puff.forEach(function (e, i) {
        var k = ((s.puff || 0) * 0.9 + i / 3) % 1;
        e.setAttribute("cx", (340 - k * 110).toFixed(1)); e.setAttribute("cy", (262 - k * 150).toFixed(1));
        e.setAttribute("r", (10 + k * 24).toFixed(1)); e.setAttribute("opacity", ((1 - k) * 0.9).toFixed(2));
      });
      if (V.wave) V.wave.setAttribute("transform", "translate(" + ((s.wave || 0) % 100).toFixed(1) + " 0)");
      if (V.oar) rot(V.oar, s.oar || 0, 250, 330);
      V.rip.forEach(function (e) { e.setAttribute("d", rug(+e.getAttribute("data-k"), s.rip || 0)); });
    }
  };
  function centre(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* ================= 1. contact story ================= */
  var sec = d.getElementById("contact");
  var contactP = -1;
  (function () {
    if (!sec) return;
    var svg = sec.querySelector(".cs-svg"), track = sec.querySelector(".cs-track"), stage = sec.querySelector(".cs-stage");
    var plane = d.getElementById("cs-plane"), bubble = d.getElementById("cs-bubble"), target = sec.querySelector(".btn--marigold");
    if (!svg || !track || !plane) return;
    var rig = new Rig(svg);
    var LINES = ["Made it to the end!", "Hi again, it's Jerry.", "Let me write you a quick note…", "…fold it up…", "…and off it goes.", "Your turn. Hit “Email me”."];
    var wide = w.matchMedia ? w.matchMedia("(min-width: 900px) and (min-height: 560px)") : null;
    var line = -1, rel = null;

    function pose(p) {
      var wt = seg(p, 0, 0.22), amp = 1 - ease(seg(p, 0.17, 0.22)), cyc = wt * PI * 7;
      var sw = Math.sin(cyc) * amp;
      var s = { x: -(1 - ease(wt)) * 380, bob: sw * sw * 5, tilt: 2 * amp + sw * 2, lL: sw * 16, lR: -sw * 16, kL: Math.max(0, -Math.cos(cyc)) * 40 * amp, kR: Math.max(0, Math.cos(cyc)) * 40 * amp, aL: -armSwing(sw), aR: armSwing(sw), fL: -6 * amp, fR: -4 * amp - Math.max(0, -sw) * 20, hd: -sw * 3, smile: 0.25, look: 0 };
      var wv = ease(seg(p, 0.22, 0.27)) * (1 - ease(seg(p, 0.37, 0.42)));
      s.aR = mix(s.aR, -152, wv); s.fR = mix(s.fR, -18 + Math.sin(seg(p, 0.24, 0.40) * PI * 6) * 30, wv); s.hd = mix(s.hd, 7, wv); s.smile = Math.max(s.smile, wv); s.brow = wv;
      var hold = ease(seg(p, 0.40, 0.46)) * (1 - ease(seg(p, 0.76, 0.80)));
      var wr = Math.sin(seg(p, 0.47, 0.60) * PI * 9) * 9, fo = Math.sin(seg(p, 0.61, 0.76) * PI * 6) * 7;
      s.aL = mix(s.aL, -24, hold); s.fL = mix(s.fL, -96 - fo, hold);
      s.aR = mix(s.aR, 26, hold); s.fR = mix(s.fR, 94 + wr + fo, hold);
      s.look = hold; s.hd = mix(s.hd, 0, hold);
      s.paper = ease(seg(p, 0.42, 0.46)); s.fold = ease(seg(p, 0.62, 0.74)); s.lines = seg(p, 0.47, 0.60);
      s.pen = ease(seg(p, 0.44, 0.47)) * (1 - ease(seg(p, 0.60, 0.63)));
      var wind = ease(seg(p, 0.78, 0.86)), swing = ease(seg(p, 0.86, 0.91)), end = ease(seg(p, 0.93, 1));
      s.aR = mix(s.aR, -205, wind); s.fR = mix(s.fR, -25, wind);
      s.aR = mix(s.aR, -95, swing); s.fR = mix(s.fR, 0, swing);
      s.aR = mix(s.aR, -148, end); s.fR = mix(s.fR, -30 + Math.sin(end * PI * 4) * 14, end);
      s.aL = mix(s.aL, 26, end); s.fL = mix(s.fL, -118, end);
      s.tilt += -6 * wind + 10 * swing - 4 * end; s.smile = Math.max(s.smile, swing, end); s.brow = Math.max(s.brow, end);
      rig.pose(s);

      var fly = seg(p, 0.875, 0.985), px, py, ang = -18, sc = 1, op = s.fold;
      if (fly <= 0) {
        var c = centre(rig.p.chest), h = centre(rig.p.hand), t = ease(seg(p, 0.76, 0.80));
        px = mix(c.x, h.x, t); py = mix(c.y, h.y, t); ang = mix(-18, -40, wind); rel = { x: px, y: py };
      } else {
        var a = rel || centre(rig.p.hand), b;
        if (target && wide && wide.matches) b = centre(target);
        else if (target) { var tb = centre(target); b = { x: tb.x, y: Math.min(tb.y, -60) }; }   /* phones: the button is above now, so the plane flies up to it */
        else { var sr = stage.getBoundingClientRect(); b = { x: sr.left + sr.width * 0.5, y: w.innerHeight + 90 }; }
        var cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 170, e = ease(fly), u = 1 - e;
        px = u * u * a.x + 2 * u * e * cx + e * e * b.x; py = u * u * a.y + 2 * u * e * cy + e * e * b.y;
        var dx = 2 * u * (cx - a.x) + 2 * e * (b.x - cx), dy = 2 * u * (cy - a.y) + 2 * e * (b.y - cy);
        ang = Math.atan2(dy, dx) * 180 / PI + 22; sc = mix(1, 0.6, e); op = fly >= 1 ? 0 : 1;
      }
      plane.style.opacity = op.toFixed(2);
      plane.style.transform = "translate3d(" + (px - 24).toFixed(1) + "px," + (py - 24).toFixed(1) + "px,0) rotate(" + ang.toFixed(1) + "deg) scale(" + sc.toFixed(2) + ")";
      if (target) target.classList.toggle("is-hit", fly >= 1);
      var n = p < 0.02 ? -1 : p < 0.22 ? 0 : p < 0.40 ? 1 : p < 0.60 ? 2 : p < 0.78 ? 3 : p < 0.95 ? 4 : 5;
      if (n !== line) { line = n; bubble.textContent = n < 0 ? "" : LINES[n]; bubble.classList.toggle("is-on", n >= 0); bubble.classList.toggle("is-last", n === 5); }
    }

    if (reduce || flat) { pose(0.34); plane.style.opacity = "0"; bubble.textContent = LINES[1]; bubble.classList.add("is-on"); return; }
    sec.classList.add("has-story");
    var raf = 0;
    function progress() {
      var vh = w.innerHeight, r, span;
      if (wide && wide.matches) { r = sec.getBoundingClientRect(); span = r.height - vh; return span > 0 ? clamp(-r.top / span) : 1; }
      r = track.getBoundingClientRect(); span = r.height - stage.offsetHeight;
      return span > 0 ? clamp((vh * 0.35 - r.top) / (span + vh * 0.35)) : 1;
    }
    function tick() {
      raf = 0;
      var r = sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > w.innerHeight + 200) { plane.style.opacity = "0"; contactP = -1; return; }
      contactP = progress(); pose(contactP);
    }
    function ask() { if (!raf) raf = w.requestAnimationFrame(tick); }
    w.addEventListener("scroll", ask, { passive: true });
    w.addEventListener("resize", ask);
    if (wide && wide.addEventListener) wide.addEventListener("change", ask);
    pose(0); ask();
  })();

  /* ================= 2. companion ================= */
  if (reduce || flat) return;
  var box = d.createElement("div");
  box.id = "jerry"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<p class="j-bubble"></p><div class="j-win"><svg class="j-svg" viewBox="0 -170 400 690" preserveAspectRatio="xMidYMax meet" focusable="false"></svg></div>';
  d.body.appendChild(box);
  var bub = box.querySelector(".j-bubble"), svgEl = box.querySelector(".j-svg"), rig = new Rig(svgEl);

  /* Where Jerry lives: free on every screen, bottom-left, walking over the page (Harsh's call, 8 Dec 2026).
     At the top he stands under the header and parachutes down with the first scroll. On phones he lands above the dock. */
  var mode = "";
  function layout() {
    var vw = w.innerWidth, W = vw < 720 ? 84 : vw < 1100 ? 104 : 124;
    mode = "margin";
    box.classList.add("is-margin"); box.classList.remove("is-window");
    box.style.width = W + "px"; box.style.height = Math.round(W * 1.3) + "px";
    var bw = Math.round(Math.min(240, vw - 32));
    box.style.setProperty("--j-bw", bw + "px");
    box.classList.toggle("is-narrow", vw < 720);
    box.style.setProperty("--j-top", (vw < 720 ? 14 : 64) + "px");
    svgEl.setAttribute("viewBox", "0 -170 400 690");
  }
  /* the story (v4, 8 Dec 2026): a plane flies Jerry in, he parachutes down at the first scroll, then every part of the page
     has its own ride and its own gesture, each used once (Harsh: "dont repeat the animation which has been used once").
     The walk-and-talk is the contact scene at the end. Lines only restate the page's own headings. */
  var BEATS = [
    ["top", "wave", "", "Hi, I'm Jerry! Scroll and I'll show you around."],
    ["person", "point", "", "First stop: Harsh finds where the money leaks."],
    ["picks", "clap", "bike", "Pedalled over: eight projects, one result each."],
    ["work", "read", "car", "Next stop, the real campaigns. Real numbers."],
    ["work-audit", "look", "scooter", "An audit. Can you spot the leak?"],
    ["work-booth", "present", "skate", "Booths in 3D! Drag them around."],
    ["work-simpleworks", "cheer", "balloon", "Up here: an award, too. Not bad."],
    /* builds (9 Dec 2026): a flying carpet brings him in, then he acts out each kind of build as its row passes:
       spins a prize wheel (events), snaps a clapperboard (content), waves an envelope (CRM and email), types (AI and data) */
    ["builds", "spin", "carpet", "Thirteen things he built. Open any row."],
    ["build-01", "spin", "", "Booth quiz wheel: a prize wheel that makes leads."],
    ["build-02", "spin", "", "Event meeting hub: one live schedule for the team."],
    ["build-03", "spin", "", "An invite that opens like an envelope."],
    ["build-04", "spin", "", "Pre-show LinkedIn outreach: meetings booked early."],
    ["build-05", "film", "", "Videos made with code. One script, every format."],
    ["build-06", "mail", "", "Low-score leads, kept warm until they're ready."],
    ["build-07", "mail", "", "One piece of content, sent by region."],
    ["build-08", "type", "", "Does AI name your brand? This tracker checks."],
    ["build-09", "type", "", "Dashboards that refresh every morning."],
    ["build-10", "type", "", "Marketing ops on autopilot."],
    ["build-11", "film", "", "Gaps in AI answers, turned into pages."],
    ["build-12", "type", "", "Search ads that look for buyers, not clicks."],
    ["build-13", "mail", "", "Every lead shows where it came from."],
    ["proof", "hips", "horse", "The numbers, company by company."],
    ["career", "think", "train", "All aboard: six roles since 2020."],
    ["method", "write", "jet", "Five rules he works by."],
    ["skills", "flex", "bar", "Swinging into the toolbox."],
    ["about", "heart", "boat", "Now, the person behind the work."],
    ["channels", "selfie", "drone", "His own audience, built after hours."],
    ["faq", "shrug", "pogo", "Questions? Probably answered here."]
  ].map(function (b) { return { el: d.getElementById(b[0]), act: b[1], ride: b[2], say: b[3] }; }).filter(function (b) { return b.el; });

  /* each ride: where it comes from, where Jerry sits on it (mx, my), and his riding pose */
  var RIDE = {
    bike: { from: "left", mx: 0, my: -6, f: function (t) { var c = Math.sin(t * 9); return { p: { lL: -35 + c * 14, kL: 60 - c * 20, lR: -35 - c * 14, kR: 60 + c * 20, aL: -35, fL: -25, aR: -55, fR: -15, tilt: 4, smile: 1 }, ry: -Math.abs(c) * 2 }; } },
    car: { from: "left", mx: -40, my: 25, f: function (t) { return { p: { aL: -30, fL: -50, aR: -35, fR: -25, smile: 1, brow: 1, hd: Math.sin(t * 2) * 3 }, ry: Math.sin(t * 13) * 1.5 }; } },
    scooter: { from: "left", mx: -60, my: 10, f: function (t) { return { p: { lL: -72, kL: 72, lR: -72, kR: 72, aL: -45, fL: -40, aR: -40, fR: -40, tilt: -3, smile: 1 }, ry: Math.sin(t * 11) * 1.5 }; } },
    skate: { from: "left", mx: 0, my: -14, f: function (t) { var c = Math.sin(t * 2.4); return { p: { aL: 70, fL: -20, aR: -70, fR: 20, lL: 6, lR: -6, tilt: c * 6, smile: 1, brow: 1 }, rx: c * 45 }; } },
    balloon: { from: "top", mx: 0, my: -22, f: function (t) { return { p: { aR: -165, fR: 0, aL: 40, fL: -20 + Math.sin(t * 6) * 25, smile: 1, brow: 1 }, ry: Math.sin(t * 1.6) * 10 }; } },
    horse: { from: "left", mx: 0, my: -12, f: function (t) { var g = t * 11; return { p: { aL: -35, fL: -55, aR: -45, fR: -35, lL: 8, lR: -8, smile: 1, brow: 1, tilt: Math.sin(g) * 3 }, ry: -Math.abs(Math.sin(g)) * 12, vrot: Math.sin(g) * 2.5 }; } },
    train: { from: "left", mx: -75, my: 0, f: function (t) { return { p: { aR: -160, fR: -10 + Math.sin(t * 5) * 6, aL: 0, smile: 1, brow: 1 }, ry: Math.sin(t * 16) * 1.5 }; } },
    jet: { from: "left", worn: true, mx: 0, my: 0, f: function (t, tr) { return { p: { aL: 25, fL: -30, aR: -25, fR: 30, lL: 3, lR: -3, smile: 1, brow: 1 }, lift: -Math.sin(seg(tr, T_B, T_C) * PI) * 150 }; } },
    bar: { from: "top", carry: true, mx: 0, my: -60, f: function (t) { var c = Math.sin(t * 2.6); return { p: { aL: 165, aR: -165, fL: 0, fR: 0, lL: c * 20, lR: c * 20, tilt: -c * 8, smile: 1 }, rx: c * 40 }; } },
    boat: { from: "left", mx: 0, my: 22, f: function (t) { var c = Math.sin(t * 3); return { p: { aL: -20 + c * 20, fL: -40, aR: -30 + c * 25, fR: -30, smile: 1 }, ry: Math.sin(t * 2.2) * 7, vrot: Math.sin(t * 1.7) * 3, oar: c * 18 }; } },
    drone: { from: "top", carry: true, mx: 0, my: -70, f: function (t) { return { p: { aL: 165, aR: -165, fL: 0, fR: 0, lL: Math.sin(t * 2) * 10, lR: Math.sin(t * 2 + 0.5) * 10, smile: 1, brow: 1 }, ry: Math.sin(t * 3) * 8 }; } },
    pogo: { from: "left", mx: 0, my: -40, f: function (t) { return { p: { aL: -15, fL: -25, aR: 15, fR: 25, lL: 4, lR: -4, smile: 1, brow: 1 }, ry: -Math.abs(Math.sin(t * 7)) * 45 }; } },
    carpet: { from: "left", carry: true, mx: 0, my: -34, f: function (t) { var c = Math.sin(t * 1.8); return { p: { aL: 78, fL: -24, aR: -78, fR: 24, lL: 5, lR: -5, tilt: c * 3, smile: 1, brow: 1, hd: c * 3 }, ry: c * 7, vrot: c * 1.5 }; } }
  };
  /* seconds: ride pulls in · hop on · ride · hop off · ride leaves */
  var T_A = 0.8, T_B = 1.05, T_C = 2.25, T_D = 2.5, T_E = 3.2;

  var lastY = w.scrollY, vel = 0, phase = 0, face = 1, beat = null, bubbleT = -1e9, t0 = w.performance.now(), raf = 0, prevNow = t0;
  var ptr = null, nextBlink = t0 + 2500, blinkT = -1e9, wasAir = false;
  w.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") ptr = { x: e.clientX, y: e.clientY }; }, { passive: true });
  var trip = null, tIntro = -1, wasLanded = false, begun = false;                /* trip: { kind, t0 } */

  function current() {
    var mid = w.innerHeight * 0.45, best = null;
    for (var i = 0; i < BEATS.length; i++) {
      var r = BEATS[i].el.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) { if (!best || r.height < best.h) best = { b: BEATS[i], h: r.height }; }
    }
    return best ? best.b : null;
  }

  function frame(now) {
    raf = 0;
    if (d.hidden || !mode) return;
    var dt = Math.min(0.05, (now - prevNow) / 1000); prevNow = now;
    var hide = root.classList.contains("trailer-on") || root.classList.contains("trailer-pending");
    box.classList.toggle("is-hidden", hide);
    if (hide) { raf = w.requestAnimationFrame(frame); return; }
    if (tIntro < 0) tIntro = now;

    var y = w.scrollY, dy = y - lastY; lastY = y;
    vel = mix(vel, dy / Math.max(dt, 0.008), 0.25);
    var speed = Math.min(1, Math.abs(vel) / 900);
    phase += dy / 46;
    if (Math.abs(dy) > 0.5) face = dy > 0 ? 1 : -1;
    var t = (now - t0) / 1000, vh = w.innerHeight;

    /* stands in the plane at the top, parachutes down with the first scroll */
    var H = box.offsetHeight, Wd = box.offsetWidth, sc = (H * 1.33) / 690;
    var drop = ease(clamp(y / (vh * 0.8)));
    var bs = w.getComputedStyle(box);
    var topY = parseFloat(bs.getPropertyValue("--j-top")) || 64;
    var dockH = w.innerWidth < 720 ? (parseFloat(w.getComputedStyle(root).getPropertyValue("--dock-h")) || 64) : 0;
    var floorY = vh - H - dockH - (parseFloat(bs.getPropertyValue("--j-floor")) || 14);
    var intro = drop > 0.02 && drop < 0.98 ? Math.min(1, Math.sin(drop * PI) * 3) : 0;
    var boxY = mix(topY, floorY, drop);
    var landed = drop >= 0.98;

    /* walks off into the contact story */
    var out = 0;
    if (sec) { var cr = sec.getBoundingClientRect(); out = ease(seg(vh * 0.85 - cr.top, 0, vh * 0.55)); }

    /* a new part of the page: its own ride brings him there */
    var b = current();
    if (y < 40 && !b && BEATS.length && BEATS[0].el.id === "top") b = BEATS[0];
    if (b !== beat) {
      var first = !begun; if (b) begun = true;
      var back = beat && b && b.el.contains(beat.el);   /* from a row back to its own section: no second ride */
      beat = b;
      if (b) {
        bub.textContent = b.say;
        if (landed && out === 0 && !first && !back && RIDE[b.ride]) { trip = { kind: b.ride, t0: now }; bubbleT = now + T_D * 1000; }
        else { trip = null; bubbleT = b.el.id === "top" ? tIntro + 1800 : now; }
      }
    }
    if (trip && (!landed || out > 0)) trip = null;
    if (landed && !wasLanded && !trip) bubbleT = now;
    wasLanded = landed;
    var tr = trip ? (now - trip.t0) / 1000 : 99;
    if (trip && tr >= T_E) { trip = null; tr = 99; }

    var s = { smile: 0.3 };
    var walk = trip ? 0 : Math.max(speed, out > 0 && out < 1 ? 1 : 0) * (1 - intro);
    var ph = phase + (out > 0 && out < 1 ? t * 11 : 0), sw = Math.sin(ph) * walk, cw = Math.cos(ph) * walk;
    /* a real step: the foot coming forward lifts from the knee, arms swing against the legs, the body dips as the legs part */
    s.lL = sw * 17; s.lR = -sw * 17; s.kL = Math.max(0, -cw) * 44; s.kR = Math.max(0, cw) * 44;
    s.aL = -armSwing(sw); s.aR = armSwing(sw); s.fL = -6 * walk - Math.max(0, -sw) * 6; s.fR = -4 * walk - Math.max(0, -sw) * 20;
    s.bob = sw * sw * 5.5; s.tilt = 3 * walk + sw * 1.5; s.hd = -2 * walk;
    s.flip = out > 0 && out < 1 ? true : (walk > 0.15 && face < 0);

    /* the plane: flies in on arrival, waits at the top, flies off when he jumps */
    var inP = 0, plane = null;
    if (drop < 0.7 && !trip) {
      var pin = ease(clamp((now - tIntro) / 1800)), pl = ease(seg(drop, 0.03, 0.6));
      var pvx = mix(-1500, 260, pin) + pl * 1600, pvy = -(boxY - topY) / sc + Math.sin(now / 600) * 6 - pl * 120;
      s.veh = "plane"; s.vx = pvx; s.vy = pvy; s.vop = 1 - seg(pl, 0.7, 1); s.prop = t * 40;
      inP = 1 - ease(seg(drop, 0, 0.05));
      plane = { x: pvx - 40, y: pvy + 10 };
    }

    if (intro > 0) {
      var cl = intro;
      s.aL = mix(s.aL, 150, cl); s.fL = mix(0, -10, cl); s.aR = mix(s.aR, -150, cl); s.fR = mix(0, 10, cl);
      s.lL = mix(s.lL, 8 + Math.sin(t * 3) * 10, cl); s.lR = mix(s.lR, -6 - Math.sin(t * 3 + 1) * 10, cl); s.kL = mix(s.kL, 26 + Math.sin(t * 3) * 12, cl); s.kR = mix(s.kR, 18 + Math.sin(t * 3 + 1) * 12, cl); s.smile = mix(s.smile, 1, cl); s.brow = cl;
      s.tilt += Math.sin(now / 420) * 4 * cl; s.chute = cl;
    }

    /* once there, the section's own gesture */
    var idle = (1 - Math.max(walk, intro, trip ? 1 : 0)) * (1 - out);
    var act = beat ? beat.act : "wave";
    if (drop < 0.02) act = "wave";
    if (idle > 0.01) {
      var q = idle, wob = Math.sin(t * 7), k;
      if (act === "wave") { s.aR = mix(s.aR, -152, q); s.fR = mix(s.fR || 0, -18 + wob * 28, q); s.smile = mix(s.smile, 1, q); s.hd = 6 * q; s.brow = q; }
      else if (act === "point") { s.aR = mix(s.aR, -92 + Math.sin(t * 2) * 4, q); s.fR = mix(0, -8, q); s.aL = mix(s.aL, 12, q); s.fL = mix(0, -100, q); s.hd = -4 * q; s.smile = mix(s.smile, 0.8, q); }
      else if (act === "cheer") { k = Math.abs(Math.sin(t * 5)); s.aL = mix(s.aL, 150, q); s.aR = mix(s.aR, -150, q); s.fL = -15 * q; s.fR = 15 * q; s.bob = mix(s.bob, -14 * k, q); s.lL = 6 * k * q; s.lR = -6 * k * q; s.kL = 16 * k * q; s.kR = -16 * k * q; s.smile = mix(s.smile, 1, q); s.brow = q; }
      else if (act === "think") { s.aR = mix(s.aR, -18, q); s.fR = mix(0, 150 + Math.sin(t * 3) * 6, q); s.aL = mix(s.aL, -20, q); s.fL = mix(0, -70, q); s.hd = mix(0, -8 + Math.sin(t * 1.3) * 3, q); s.smile = mix(s.smile, 0, q); s.look = -0.6 * q; }
      else if (act === "read" || act === "write") {
        s.aL = mix(s.aL, -24, q); s.fL = mix(0, -96, q); s.aR = mix(s.aR, 26, q); s.fR = mix(0, 94 + (act === "write" ? Math.sin(t * 14) * 8 : 0), q);
        s.paper = q; s.look = q; s.lines = act === "write" ? (t * 0.35) % 1 : 1; s.pen = act === "write" ? q : 0; s.smile = mix(s.smile, 0.4, q);
      }
      else if (act === "clap") { k = Math.abs(Math.sin(t * 9)); s.aL = mix(s.aL, -25, q); s.fL = mix(0, -75 + k * 16, q); s.aR = mix(s.aR, 25, q); s.fR = mix(0, 75 - k * 16, q); s.smile = mix(s.smile, 1, q); s.brow = q; }
      else if (act === "look") { k = Math.sin(t * 1.2); s.aR = mix(s.aR, 150, q); s.fR = mix(0, 25, q); s.aL = mix(s.aL, -10, q); s.tilt = mix(s.tilt, k * 6, q); s.hd = -k * 6 * q; s.brow = 0.5 * q; s.smile = mix(s.smile, 0.2, q); }
      else if (act === "present") { s.aL = mix(s.aL, 55, q); s.fL = mix(0, 15, q); s.aR = mix(s.aR, -55, q); s.fR = mix(0, -15, q); s.bob = mix(s.bob, -Math.abs(Math.sin(t * 3)) * 4, q); s.smile = mix(s.smile, 1, q); s.brow = q; }
      else if (act === "hips") { s.aL = mix(s.aL, 35, q); s.fL = mix(0, -72, q); s.aR = mix(s.aR, -35, q); s.fR = mix(0, 72, q); s.hd = Math.sin(t * 4) * 4 * q; s.tilt = mix(s.tilt, Math.sin(t * 1.5) * 2, q); s.smile = mix(s.smile, 0.8, q); }
      else if (act === "flex") { k = 0.5 + 0.5 * Math.sin(t * 4); s.aL = mix(s.aL, 95, q); s.fL = mix(0, 85 + k * 15, q); s.aR = mix(s.aR, -95, q); s.fR = mix(0, -85 - k * 15, q); s.bob = mix(s.bob, -k * 4, q); s.smile = mix(s.smile, 1, q); s.brow = k * q; }
      else if (act === "heart") { s.aL = mix(s.aL, -15, q); s.fL = mix(0, -110, q); s.aR = mix(s.aR, 15, q); s.fR = mix(0, 110, q); s.hd = (6 + Math.sin(t * 1.5) * 2) * q; s.tilt = mix(s.tilt, Math.sin(t * 1.2) * 2, q); s.smile = mix(s.smile, 1, q); }
      else if (act === "selfie") { s.aR = mix(s.aR, -140, q); s.fR = mix(0, -15, q); s.aL = mix(s.aL, 20, q); s.fL = mix(0, -10, q); s.phone = q; s.hd = 8 * q; s.smile = mix(s.smile, 1, q); s.brow = q; s.look = -0.3 * q; }
      else if (act === "type") { k = t * 16; s.aL = mix(s.aL, -24, q); s.fL = mix(0, -98 + Math.sin(k) * 7, q); s.aR = mix(s.aR, 24, q); s.fR = mix(0, 98 + Math.sin(k + 2.1) * 7, q); s.laptop = q; s.look = q; s.hd = mix(0, Math.sin(t * 1.4) * 2, q); s.smile = mix(s.smile, 0.7, q); s.brow = 0.4 * q; }
      /* builds (9 Dec 2026): spin a prize wheel, snap a clapperboard, wave an envelope that opens */
      else if (act === "spin") {
        var P2 = 2.6, fr = (t % P2) / P2, flick = fr < 0.14 ? Math.sin(fr / 0.14 * PI) : 0;
        s.wheel = q; s.wheelA = Math.floor(t / P2) * 540 + 540 * (1 - Math.pow(1 - fr, 3));
        s.aR = mix(s.aR, -52 + flick * 24, q); s.fR = mix(0, -28 + flick * 18, q); s.aL = mix(s.aL, 14, q); s.fL = mix(0, -60, q);
        s.hd = 6 * q; s.tilt = mix(s.tilt, 3 + flick * 2, q); s.smile = mix(s.smile, 0.6 + 0.4 * (1 - fr), q); s.brow = (1 - fr) * q;
      }
      else if (act === "film") {
        var cf = (t % 1.8) / 1.8, open = cf < 0.72 ? ease(cf / 0.72) : Math.max(0, 1 - (cf - 0.72) / 0.06), snap = cf >= 0.78 && cf < 0.9 ? Math.sin((cf - 0.78) / 0.12 * PI) : 0;
        s.clap = q; s.clapA = -32 * open;
        s.aR = mix(s.aR, -112 + snap * 6, q); s.fR = mix(0, -30, q); s.aL = mix(s.aL, 30, q); s.fL = mix(0, -24, q);
        s.hd = (5 - snap * 4) * q; s.bob = mix(s.bob, -snap * 6, q); s.smile = mix(s.smile, 0.5 + snap * 0.5, q); s.brow = (0.3 + snap * 0.7) * q;
      }
      else if (act === "mail") {
        k = Math.sin(t * 4);
        s.env = q; s.flap = 1 - 2 * (0.5 - 0.5 * Math.cos(t * 2.2));
        s.aL = mix(s.aL, 108 + k * 10, q); s.fL = mix(0, 22 - k * 8, q); s.aR = mix(s.aR, 14, q); s.fR = mix(0, 40, q);
        s.hd = -6 * q; s.tilt = mix(s.tilt, -2, q); s.smile = mix(s.smile, 1, q); s.brow = 0.6 * q;
      }
      else if (act === "shrug") { k = Math.abs(Math.sin(t * 2.2)); s.aL = mix(s.aL, 30, q); s.fL = mix(0, 100, q); s.aR = mix(s.aR, -30, q); s.fR = mix(0, -100, q); s.bob = mix(s.bob, -k * 5, q); s.brow = k * q; s.hd = Math.sin(t * 2.2) * 6 * q; s.smile = mix(s.smile, 0.3, q); }
    }

    /* the ride: pulls in, he hops on, rides, hops off, it leaves */
    if (trip) {
      var R = RIDE[trip.kind], aK = ease(clamp(tr / T_A)), eK = seg(tr, T_D, T_E), eE = eK * eK;
      var m = tr < T_A ? 0 : tr < T_B ? ease((tr - T_A) / (T_B - T_A)) : tr < T_C ? 1 : tr < T_D ? 1 - ease((tr - T_C) / (T_D - T_C)) : 0;
      var hop = tr > T_A && tr < T_B ? Math.sin((tr - T_A) / (T_B - T_A) * PI) : tr > T_C && tr < T_D ? Math.sin((tr - T_C) / (T_D - T_C) * PI) : 0;
      var o = R.f(t, tr), vx = 0, vy = 0;
      if (R.from === "top") { var farY = (boxY + H * 1.33) / sc + 350; vy = -(1 - aK) * farY - eE * farY; }
      else { var farX = (Wd + 40) / sc + 500; vx = -(1 - aK) * farX + eE * (farX + 400); }
      s.veh = trip.kind; s.vx = vx + (o.rx || 0); s.vy = vy + (o.ry || 0) + (R.carry ? R.my * m : 0); s.vrot = o.vrot || 0;
      s.vop = R.from === "top" ? 1 : 1 - seg(eK, 0.4, 1);
      if (R.worn && m > 0.5) { s.vop = 0; s.jet = 1; s.flame = 0.75 + Math.random() * 0.5; }
      s.spin = t * 420; s.gal = t * 11; s.prop = t * 40; s.puff = t; s.wave = t * 50; s.oar = o.oar || 0; s.rip = t * 5;
      for (var key in o.p) s[key] = mix(s[key] || 0, o.p[key], m);
      s.x = (R.mx + (o.rx || 0)) * m; s.y = (R.my + (o.ry || 0) + (o.lift || 0)) * m - hop * 45;
      s.kL = (s.kL || 0) + hop * 34; s.kR = (s.kR || 0) + hop * 26; s.lL = (s.lL || 0) - hop * 16; s.lR = (s.lR || 0) - hop * 8;   /* tucks his feet up in the hop */
      s.sq = hop * 0.05;
      if (tr < T_A) s.hd = -6 * aK;
    }
    if (plane && inP > 0) {
      s.x = mix(s.x || 0, plane.x, inP);
      s.y = mix(s.y || 0, plane.y, inP) - Math.sin(seg(drop, 0, 0.05) * PI) * 50;
    }

    /* place him */
    var px = -out * (Wd + 30);
    var py = boxY + Math.sin(now / 520) * 4 * intro;
    box.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0)";
    s.breath = Math.sin(t * 2.1);
    if (idle > 0.01) { s.tilt += Math.sin(t * 0.9) * 1.1 * idle; s.hd = (s.hd || 0) + Math.sin(t * 0.7 + 1) * 1.6 * idle; }
    /* blinks every few seconds, sometimes twice */
    if (now > nextBlink) { blinkT = now; nextBlink = now + (Math.random() < 0.2 ? 260 : 2200 + Math.random() * 2800); }
    var bl = (now - blinkT) / 170; s.blink = bl < 1 ? Math.sin(bl * PI) : 0;
    /* his eyes follow the pointer, unless he is looking at something in his hands */
    s.turn = s.flip ? -1 : 1;
    if (ptr && !(s.look > 0.3)) {
      var ex = ptr.x - (px + 6 + Wd / 2), ey = ptr.y - (py + H * 0.12), el = Math.sqrt(ex * ex + ey * ey) || 1, near = Math.min(1, el / 160);
      s.lookX = ex / el * near * s.turn; s.look = (s.look || 0) + ey / el * near * 0.6;
    }
    /* lands with a little squash: off the parachute, onto a ride, off a ride */
    var air = trip ? (tr > T_A && tr < T_B) || (tr > T_C && tr < T_D) : intro > 0.5;
    if (wasAir && !air && rig.st) rig.st.sq.v -= 1.7;
    wasAir = air;
    rig.settle(s, dt);
    rig.pose(s);
    box.style.opacity = (1 - seg(out, 0.6, 1)).toFixed(2);
    var ready = drop < 0.02 ? now - tIntro > 1800 : landed;
    var showBubble = beat && ready && now >= bubbleT && now - bubbleT < 4200 && (!trip || tr >= T_D) && intro === 0 && out === 0 && speed < 0.6;
    bub.classList.toggle("is-on", !!showBubble);
    box.classList.toggle("is-up", drop < 0.5);
    raf = w.requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { prevNow = w.performance.now(); raf = w.requestAnimationFrame(frame); } }
  d.addEventListener("visibilitychange", wake);
  w.addEventListener("scroll", wake, { passive: true });
  w.addEventListener("resize", function () { layout(); wake(); });
  w.addEventListener("load", function () { layout(); wake(); });
  layout(); wake();
})();
