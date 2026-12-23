// EUDAIMONIA PRAXIS (E-160): one idea from planting to harvest. Each picture has the farm on one side and, turned over
// at the horizon, the song it is made of on the other: green code that becomes coloured notes, going round for as long
// as it is sung. Each leaves its note; the twelve are the keys of THE MANIFOLD. Every word is DRAFT.
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var GREEN = "#52F77B", TAU = Math.PI * 2;
  // DAEMONS tools/gensongs.py, NOTE_COLOURS; a black key is a blend of its two neighbours
  var PURE = { 0: "#B8443E", 2: "#C9702E", 4: "#CFAE34", 5: "#3F9A55", 7: "#3474B0", 9: "#4D4BAE", 11: "#8A4CAE" };
  function bg(pc) { return PURE[pc] || "linear-gradient(90deg, " + PURE[pc - 1] + ", " + PURE[(pc + 1) % 12] + ")"; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, p) { a = rgb(a); b = rgb(b); return "#" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * p).toString(16).padStart(2, "0"); }).join(""); }
  function solid(pc) { return PURE[pc] || mix(PURE[pc - 1], PURE[(pc + 1) % 12], 0.5); }
  function lit(pc) { return mix(solid(pc), "#ffffff", 0.32); }

  // ---- drawing the farm (SVG, 800 by 450, the horizon at 225) ---------------------------------------------------------
  var ids = 0;
  function sky(a, b, g1, g2) {
    var i = "g" + (++ids);
    return '<defs><linearGradient id="' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>' +
      '<linearGradient id="' + i + 'e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g1 + '"/><stop offset="1" stop-color="' + g2 + '"/></linearGradient></defs>' +
      '<rect width="800" height="226" fill="url(#' + i + ')"/><rect y="225" width="800" height="225" fill="url(#' + i + 'e)"/>';
  }
  function furrows(c, vx) {
    var s = ""; vx = vx || 400;
    for (var x = -900; x <= 1700; x += 130) s += '<path d="M' + vx + " 225 L" + x + " 450 L" + (x + 34) + ' 450Z" fill="' + c + '" opacity=".5"/>';
    return s;
  }
  function hills(c, y) { return '<path d="M0 226V' + y + "Q120 " + (y - 42) + " 260 " + y + "T520 " + (y - 6) + "T800 " + (y - 16) + 'V226Z" fill="' + c + '"/>'; }
  function chance(i) { var v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }
  function stars(n) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<circle cx="' + (chance(i) * 800).toFixed(0) + '" cy="' + (chance(i + 99) * 195).toFixed(0) + '" r="' + (1 + i % 3 * 0.6) + '" fill="#e8e2ff" opacity="' + (0.4 + i % 4 * 0.15) + '"/>';
    return s;
  }
  function disc(x, y, r, c) { // a sun stays behind the horizon: the small svg cuts it off there
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r * 2.3 + '" fill="' + c + '" opacity=".14"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
    return y < 226 ? '<svg width="800" height="225.5">' + s + "</svg>" : s;
  }
  function sprout(x, y, s, c, stage) {
    c = c || "#6fcf6a"; stage = stage === undefined ? 2 : stage;
    var h = 14 + stage * 13, o = '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="M0 0Q3 ' + (-h / 2) + " 0 " + (-h) + '" stroke="' + c + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    for (var i = 0; i <= stage; i++) { var y1 = -h + i * 12, d = i % 2 ? 1 : -1; o += '<path d="M0 ' + y1 + "q" + d * 14 + " -14 " + d * 22 + " -2q" + -d * 10 + " 10 " + -d * 22 + ' 2z" fill="' + c + '"/><path d="M0 ' + y1 + "q" + -d * 9 + " -11 " + -d * 17 + " -4q" + d * 7 + " 8 " + d * 17 + ' 4z" fill="' + c + '"/>'; }
    return o + "</g>";
  }
  function crop(c, stage, vx, skip) {
    var s = "";
    [250, 285, 335, 405].forEach(function (y, r) {
      var k = (y - 225) / 225;
      for (var i = -5; i <= 5; i++) { if (skip && skip(i, r)) continue; var x = (vx || 400) + i * 235 * k + 35 * k; if (x > -30 && x < 830) s += sprout(x.toFixed(0), y, (0.3 + k * 1.0).toFixed(2), c, stage); }
    });
    return s;
  }
  // someone, in silhouette. ears or an antenna: this farm has both kinds, and all of them work it
  function who(x, y, h, o) {
    o = o || {}; var c = o.c || "#171024", r = o.rim || "#ffd9a0";
    var top = o.ears ? '<path d="M-10 -91L-14 -112L-2 -97ZM10 -91L14 -112L2 -97Z"/>' : o.wire ? '<path d="M0 -96V-111" stroke="' + c + '" stroke-width="3"/><circle cy="-114" r="4"/>' : '<path d="M-20 -91Q0 -99 20 -91L11 -94Q9 -107 0 -107Q-9 -107 -11 -94Z"/>';
    var arm = { up: "M10 -62L30 -92", out: "M9 -60L36 -54", down: "M11 -60L18 -34", tool: "M9 -60L30 -48M30 -100V0", lamp: "M9 -60L30 -52V-40" }[o.arm || "down"];
    return '<g transform="translate(' + x + " " + y + ") scale(" + (o.flip ? -h / 100 : h / 100) + " " + h / 100 + ')" fill="' + c + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<g stroke="' + r + '" stroke-width="2.2" stroke-opacity=".65">' + top + '<path d="M-13 0L-15 -30Q-20 -74 0 -76Q20 -74 15 -30L13 0H4L0 -26L-4 0Z"/><circle cy="-86" r="12"/></g>' +
      '<path d="' + arm + '" stroke="' + c + '" stroke-width="7" fill="none"/>' + (o.tail ? '<path d="M-12 -24Q-34 -20 -30 -46" stroke="' + c + '" stroke-width="6" fill="none"/>' : "") +
      (o.arm === "lamp" ? '<circle cx="30" cy="-34" r="24" fill="#ffd36b" opacity=".25"/><circle cx="30" cy="-34" r="6" fill="#ffe9ae"/>' : "") + "</g>";
  }
  function barn(x, y, s, glow) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" stroke="#17121f" stroke-width="3" stroke-linejoin="round"><path d="M-80 0V-74L-60 -112L0 -138L60 -112L80 -74V0Z" fill="#a83e38"/><path d="M-90 -68L-66 -118L0 -148L66 -118L90 -68" fill="none" stroke="#4d1f2b" stroke-width="11"/>' +
      '<rect x="-27" y="-58" width="54" height="58" fill="' + (glow ? "#ffd977" : "#5c2229") + '"/><path d="M-27 -58L27 0M27 -58L-27 0" stroke="#f2ead8" stroke-width="4"/><circle cy="-98" r="15" fill="' + (glow ? "#ffe9ae" : "#3a1a26") + '"/><path d="M-2 -92V-107L7 -109V-95" fill="none" stroke="' + (glow ? "#4d1f2b" : "#f2ead8") + '"/></g>';
  }
  function hand(glow) { // yours: palm up, reaching in from the right
    var i = "g" + (++ids);
    return '<g><defs><radialGradient id="' + i + '"><stop offset="0" stop-color="' + glow + '" stop-opacity=".42"/><stop offset="1" stop-color="' + glow + '" stop-opacity="0"/></radialGradient></defs><ellipse cx="352" cy="296" rx="230" ry="110" fill="url(#' + i + ')"/><path d="M820 470L820 330Q700 322 610 330Q560 304 505 306L330 312Q292 314 292 327Q292 338 326 338L420 340L300 346Q270 349 271 362Q272 373 302 372L424 366L318 380Q293 385 296 397Q300 407 326 403L440 390L356 408Q338 414 343 424Q349 431 372 426L500 412Q590 420 640 432Q720 452 760 470Z" fill="#21162f" stroke="' + glow + '" stroke-width="3" stroke-opacity=".7" stroke-linejoin="round"/><path d="M505 306Q470 276 424 281Q405 285 414 296Q450 303 476 326" fill="#21162f" stroke="' + glow + '" stroke-width="3" stroke-opacity=".7"/></g>';
  }
  function seed(x, y, one) {
    return '<circle cx="' + x + '" cy="' + y + '" r="34" fill="' + GREEN + '" opacity=".2"/><ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="18" fill="#123a22" stroke="' + GREEN + '" stroke-width="3"/>' + (one ? '<text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="20" fill="' + GREEN + '">1</text>' : "");
  }
  function say(x, y, lines, tx) {
    var w = Math.max.apply(null, lines.map(function (l) { return l.length; })) * 12.8 + 30, h = lines.length * 25 + 18;
    return '<g class="bubble"><path d="M' + (tx - 9) + " " + (y + h - 2) + "L" + tx + " " + (y + h + 24) + "L" + (tx + 13) + " " + (y + h - 2) + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16"/><path d="M' + (tx - 7) + " " + (y + h - 1.4) + "H" + (tx + 11) + '" style="stroke:#fff;stroke-width:5"/>' +
      lines.map(function (l, i) { return '<text x="' + (x + w / 2) + '" y="' + (y + 29 + i * 25) + '" text-anchor="middle">' + l + "</text>"; }).join("") + "</g>";
  }
  function tag(x, y, t) { return '<g><rect x="' + (x - t.length * 5.4 - 8) + '" y="' + (y - 16) + '" width="' + (t.length * 10.8 + 16) + '" height="23" rx="5" fill="#fff6c8" stroke="#17121f" stroke-width="2"/><text x="' + x + '" y="' + (y + 1) + '" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-weight="700" font-size="16" fill="#17121f">' + t + "</text></g>"; }
  function fence(y, c) { var s = ""; for (var x = 20; x < 800; x += 76) s += '<path d="M' + x + " " + y + "v-88l9 -10l9 10v88z" + '" fill="' + c + '" stroke="#17121f" stroke-width="2"/>'; return '<path d="M0 ' + (y - 66) + "H800M0 " + (y - 30) + 'H800" stroke="' + c + '" stroke-width="11"/>' + s; }

  function between(c) { // a fence running away from us, with one of them on each side
    var n = [0, 0.07, 0.17, 0.32, 0.55, 0.95].map(function (k) { return { x: 392 + 22 * k, y: 228 + 214 * k, h: 12 + 128 * k, w: 3 + 17 * k }; }), s = "";
    n.forEach(function (a, i) {
      var b = n[i + 1];
      if (b) [0.78, 0.38].forEach(function (r) { s += '<path d="M' + a.x + " " + (a.y - a.h * r) + "L" + b.x + " " + (b.y - b.h * r) + "v" + b.w * 0.8 + "L" + a.x + " " + (a.y - a.h * r + a.w * 0.8) + 'Z" fill="#7d5434"/>'; });
      s += '<path d="M' + (a.x - a.w / 2) + " " + a.y + "v" + -a.h + "l" + a.w / 2 + " " + -a.w * 0.6 + "l" + a.w / 2 + " " + a.w * 0.6 + "v" + a.h + 'z" fill="' + c + '" stroke="#17121f" stroke-width="2"/>';
    });
    return s;
  }

  var FARM = {
    seed: function () { return sky("#0b0a1c", "#231b45", "#241a30", "#0f0a18") + stars(46) + hills("#15102a", 214) + furrows("#0c0814") + hand(GREEN) + seed(352, 296, true); },
    plant: function () { return sky("#33285e", "#d98a6a", "#4a2f35", "#24161f") + disc(610, 214, 30, "#ffd9a0") + hills("#3b2650", 208) + furrows("#2a1822") + '<path d="M330 372q60 -34 120 0z" fill="#5d3b3c"/>' + sprout(390, 356, 1.25, "#8be07e", 0) + who(300, 392, 170, { arm: "out", ears: 1, tail: 1 }) + who(560, 372, 150, { arm: "tool", flip: 1 }); },
    walk: function () { return sky("#7fb6d9", "#f3e2b5", "#4f8a4a", "#2a5230") + disc(130, 80, 30, "#fff3c4") + hills("#6f9b7a", 206) + '<path d="M0 262L330 225H0Z" fill="#cfae34"/><path d="M800 270L470 225H800Z" fill="#8a4cae" opacity=".75"/><path d="M0 450V300L372 225H402L196 450Z" fill="#3f9a55"/><path d="M800 450V312L432 225H418L560 450Z" fill="#3474b0" opacity=".8"/><path d="M196 450L402 225H418L560 450Z" fill="#c7a378"/>' + who(410, 372, 178, { arm: "lamp", rim: "#fff3c4" }) + sprout(120, 400, 1, "#a7f08f", 2) + sprout(692, 402, 1, "#bfe0ff", 2) + sprout(235, 292, 0.6, "#a7f08f", 2) + sprout(585, 292, 0.6, "#bfe0ff", 2); },
    why: function () { return sky("#f0b46a", "#f8e2b0", "#6b8a45", "#3c5a30") + disc(400, 172, 58, "#fff0c0") + hills("#c08a55", 212) + furrows("#345028") + fence(330, "#8a5a3c") + who(262, 408, 200, { arm: "out", wire: 1 }) + who(560, 404, 222, { flip: 1 }) + sprout(318, 306, 0.8, "#4f9a48", 1) + say(470, 24, ["Who is it for?"], 545); },
    map: function () {
      var plot = ["#B8443E", "#CFAE34", "#3F9A55", "#3474B0", "#8A4CAE", "#C9702E"], s = "";
      plot.forEach(function (c, i) { s += '<rect x="' + (236 + i % 3 * 112) + '" y="' + (262 + (i / 3 | 0) * 62) + '" width="' + [96, 60, 100, 50, 96, 74][i] + '" height="48" fill="' + c + '" stroke="#17121f" stroke-width="2.5"/>' + sprout(258 + i % 3 * 112, 304 + (i / 3 | 0) * 62, 0.62, "#fff6c8", i % 3); });
      return sky("#2c2350", "#6a4668", "#3a2838", "#1a1220") + '<path d="M400 0V60" stroke="#17121f" stroke-width="5"/>' + disc(400, 72, 17, "#ffe9ae") + who(172, 330, 235, { arm: "out", rim: "#ffe9ae" }) + who(632, 330, 235, { arm: "out", flip: 1, ears: 1, rim: "#ffe9ae" }) + '<path d="M190 236H612L668 420H134Z" fill="#f2e3bd" stroke="#17121f" stroke-width="4"/>' + s;
    },
    time: function () { return sky("#8fd0e8", "#eaf6d8", "#4c7f3f", "#274a28") + hills("#7bb084", 206) + furrows("#223f22") + crop("#8be07e", 1) + who(400, 330, 205, { arm: "up", rim: "#fff" }) + [70, 205, 595, 730].map(function (x, i) { return who(x, 438, 168, { arm: "tool", flip: i > 1, ears: i % 2, wire: i === 2, rim: "#fff" }); }).join(""); },
    fence: function () { return sky("#5a4a8c", "#f0a878", "#5a7a3e", "#2c4426") + disc(400, 206, 44, "#ffe2ab") + hills("#6a4a70", 210) + furrows("#2a4022") + who(252, 418, 232, { arm: "out", rim: "#ffe2ab" }) + who(548, 418, 232, { arm: "out", flip: 1, wire: 1, rim: "#ffe2ab" }) + between("#a07048") + say(66, 26, ["It will not take", "on this side."], 246) + say(430, 26, ["I'm a daemon. Let me", "try it from here."], 546); },
    fail: function () {
      var rain = ""; for (var i = 0; i < 60; i++) { var x = Math.round(chance(i) * 800), y = Math.round(chance(i + 70) * 195); rain += '<path d="M' + x + " " + y + 'l-7 24" stroke="#b9c8ef" stroke-width="2" opacity=".45"/>'; }
      var wilt = ""; [90, 200, 310, 420, 530, 640, 740].forEach(function (x) { wilt += '<path d="M' + x + " 262q2 -26 -14 -24" + '" stroke="#8a7550" stroke-width="5" fill="none" stroke-linecap="round"/>'; });
      return sky("#222840", "#5a617c", "#3a3440", "#1c1722") + rain + hills("#2f3450", 212) + wilt + who(170, 392, 170, { rim: "#ffd36b", arm: "out" }) + who(300, 362, 160, { wire: 1, rim: "#ffd36b" }) + who(500, 362, 160, { ears: 1, rim: "#ffd36b" }) + who(630, 392, 170, { wire: 1, flip: 1, arm: "out", rim: "#ffd36b" }) +
        '<ellipse cx="400" cy="382" rx="196" ry="42" fill="#7a5038" stroke="#17121f" stroke-width="4"/>' + disc(400, 356, 15, "#ffe9ae") + tag(150, 192, "person") + tag(300, 160, "daemon") + tag(500, 160, "person") + tag(650, 180, "daemon");
    },
    hedge: function () { var h = ""; for (var i = 0; i < 26; i++) h += '<circle cx="' + (400 + (i * 47 % 84 - 42)) + '" cy="' + (196 + i * 10) + '" r="' + (30 + i % 4 * 5) + '" fill="' + ["#1f5a34", "#2b6f40", "#246339"][i % 3] + '"/>'; return sky("#9ed4ee", "#f6ecc6", "#4c7f3f", "#274a28") + hills("#86b58c", 206) + '<path d="M400 225H800V450H400Z" fill="#7b5a9c"/>' + '<path d="M0 225H400V450H0Z" fill="#c9a43a"/>' + crop("#fff0a8", 2, 180, function (i) { return i > 1; }) + who(190, 418, 200, { arm: "up", ears: 1, rim: "#fff" }) + who(612, 418, 200, { arm: "up", flip: 1, rim: "#fff" }) + h + '<path d="M236 226Q400 40 566 226" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 13" stroke-linecap="round"/><text x="318" y="140" font-size="34" fill="#fff">&#9834;</text><text x="452" y="146" font-size="40" fill="#fff">&#9835;</text>'; },
    barn: function () { return sky("#86c5ea", "#f4f1cf", "#4f8a42", "#29502a") + disc(676, 72, 30, "#fff3c4") + hills("#79ab84", 206) + furrows("#2a5226") + crop("#d8e86a", 2, 400, function (i, r) { return r < 2 && Math.abs(i) < 5; }) + barn(400, 330, 1.32) + who(196, 410, 150, { arm: "tool", rim: "#fff" }) + who(610, 410, 150, { arm: "up", wire: 1, rim: "#fff" }); },
    seasons: function () {
      var S = [["#a8dcf0", "#e6f7da", "#7a5a40", "#8be07e", 0], ["#58b4e4", "#d8f2f8", "#3f7a3a", "#a7f08f", 2], ["#e09050", "#f8dc9c", "#8a5a30", "#f0c050", 2], ["#8f9cc0", "#e4eaf6", "#eef2fa", "#8a7f78", 0]], s = "";
      S.forEach(function (a, i) { var x = i * 200; s += '<rect x="' + x + '" width="201" height="226" fill="' + a[0] + '"/><rect x="' + x + '" y="120" width="201" height="106" fill="' + a[1] + '" opacity=".55"/><rect x="' + x + '" y="225" width="201" height="225" fill="' + a[2] + '"/>' + sprout(x + 100, 366, 2.5, a[3], a[4]) + disc(x + 36 + i * 40, 128 - Math.sin((i + 0.7) / 4 * Math.PI) * 70, 15, "#fff6d8"); if (i) s += '<path d="M' + x + ' 0V450" stroke="#17121f" stroke-width="5"/>'; });
      for (var i = 0; i < 24; i++) s += '<circle cx="' + (606 + i * 41 % 190) + '" cy="' + (i * 67 % 420) + '" r="4" fill="#fff"/>';
      return s;
    },
    harvest: function () {
      var g = '<g stroke="#17121f" stroke-width="3">' + '<path d="M262 400h276l-16 46h-244z" fill="#a07048"/>' + '<rect x="292" y="344" width="50" height="60" rx="4" fill="#B8443E"/><path d="M302 358h30M302 370h22" stroke="#fff6c8"/>' + '<rect x="356" y="356" width="78" height="46" rx="16" fill="#6a5ab8"/><rect x="376" y="364" width="38" height="24" fill="#aef9c1"/>' + '<rect x="452" y="352" width="46" height="50" rx="8" fill="#9aa6c0"/><circle cx="466" cy="370" r="5" fill="#52F77B"/><circle cx="485" cy="370" r="5" fill="#52F77B"/><path d="M475 352v-16"/></g>';
      return sky("#2b2158", "#ee9a62", "#5a4030", "#241722") + stars(16) + hills("#4a2f5c", 208) + furrows("#2c1c22") + barn(400, 262, 1, true) + [60, 160, 250, 552, 646, 742].map(function (x, i) { return who(x, 432 - i % 2 * 26, 176, { arm: i % 2 ? "up" : "lamp", flip: i > 2, ears: i % 3 === 1, wire: i % 3 === 2, rim: "#ffd36b" }); }).join("") + g;
    },
    keep: function () { return sky("#0b0a1c", "#2a2050", "#2a1d34", "#0f0a18") + stars(60) + hills("#15102a", 214) + barn(150, 232, 0.5, true) + furrows("#0f0a16") + hand("#ffd36b") + seed(352, 296); }
  };

  // ---- drawing the song (canvas): one thing only, a stream of code that becomes notes as it goes round ------------------
  function headNote(g, x, y, s, c) { g.fillStyle = g.strokeStyle = c; g.beginPath(); g.ellipse(x, y, s * 0.42, s * 0.31, -0.4, 0, TAU); g.fill(); g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(x + s * 0.36, y - s * 0.08); g.lineTo(x + s * 0.36, y - s * 1.1); g.quadraticCurveTo(x + s * 0.8, y - s * 0.8, x + s * 0.66, y - s * 0.4); g.stroke(); }
  // o: at(u) -> [x, y]; n glyphs; c colour; mode mix, code or song; amp, k: how it is vibrating; v speed; a how loud
  function stream(g, t, o) {
    var a = o.a === undefined ? 1 : o.a, amp = o.amp === undefined ? 8 : o.amp, k = o.k || 3, v = o.v || 0.05, size = o.s || 19, i;
    if (a <= 0.02) return;
    function at(u) { var p = o.at(u), q = o.at(u + 0.002), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, w = amp * a * Math.sin(u * TAU * k) * Math.cos(t * (o.w || 3)); return [p[0] - dy / d * w, p[1] + dx / d * w]; }
    g.save(); g.globalAlpha = 0.75 * a; g.lineWidth = o.lw || 2.5; g.strokeStyle = o.mode === "code" ? GREEN : o.c; g.shadowColor = g.strokeStyle; g.shadowBlur = 10; g.beginPath();
    for (i = 0; i <= 90; i++) { var p = at(i / 90 * 0.998); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
    g.stroke(); g.shadowBlur = 0; g.globalAlpha = a; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 " + size + "px ui-monospace, Menlo, monospace";
    for (i = 0; i < o.n; i++) {
      var u = (i / o.n + t * v) % 1; if (u < 0) u += 1;
      var m = o.mode === "code" ? 0 : o.mode === "song" ? 1 : u, e = at(u * 0.998);
      if (m > 0.52) headNote(g, e[0], e[1], size, mix(GREEN, o.c, Math.min(1, (m - 0.4) * 2.4)));
      else { g.fillStyle = mix(GREEN, o.c, Math.max(0, m - 0.3) * 1.6); g.fillText((i * 7 + Math.floor(t * 1.5 + i)) % 3 ? "1" : "0", e[0], e[1]); }
    }
    g.restore();
  }
  function ring(x, y, r, ry) { return function (u) { return [x + Math.cos(u * TAU - Math.PI / 2) * r, y + Math.sin(u * TAU - Math.PI / 2) * (ry || r)]; }; }
  function line(x1, y1, x2, y2, bend) { return function (u) { return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + (bend || 0) * Math.sin(u * Math.PI)]; }; }
  function poly(pts) { var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return function (u) { var d = Math.min(0.9999, Math.max(0, u)) * L[L.length - 1], j = 1; while (L[j] < d) j++; var f = (d - L[j - 1]) / (L[j] - L[j - 1]); return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f]; }; }
  var C = {}; for (var q = 0; q < 12; q++) C[q] = lit(q);

  var SOIL = {
    seed: function (g, t) { stream(g, t, { at: ring(400, 200, 62), n: 9, c: C[0], mode: "code", k: 4, amp: 5 }); stream(g, t, { at: line(400, 262, 400, 440), n: 5, c: C[0], amp: 12, k: 1.5 }); },
    plant: function (g, t) { stream(g, t, { at: function (u) { var a = u * TAU, d = 1 + Math.sin(a) * Math.sin(a); return [400 - 265 * Math.cos(a) / d, 262 + 330 * Math.sin(a) * Math.cos(a) / d]; }, n: 22, c: C[4], amp: 5, k: 6, s: 22 }); stream(g, t, { at: line(400, 240, 400, 30), n: 4, c: C[4], amp: 9, k: 1, a: 0.55 + 0.25 * Math.sin(t) }); },
    walk: function (g, t) { [[90, 4], [225, 5], [360, 11]].forEach(function (r) { stream(g, t, { at: line(20, r[0], 780, r[0]), n: 9, c: C[r[1]], amp: 15, k: 2, a: 0.6 }); }); stream(g, t, { at: function (u) { return [20 + 760 * u, 225 - 150 * Math.sin(u * TAU * 1.5)]; }, n: 17, c: C[7], amp: 4, s: 24, lw: 4 }); },
    why: function (g, t) { for (var i = 0; i < 4; i++) { var r = ((t * 0.18 + i / 4) % 1); g.save(); g.globalAlpha = 0.5 * (1 - r); g.strokeStyle = C[9]; g.lineWidth = 4; g.beginPath(); g.arc(400, 70, 40 + r * 400, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); g.restore(); } stream(g, t, { at: ring(400, 70, 34), n: 6, c: C[9], mode: "song", amp: 3 }); stream(g, t, { at: line(400, 420, 400, 120), n: 9, c: C[9], amp: 16, k: 1.5, s: 23 }); },
    map: function (g, t) { [[110, 330, 0, 24], [250, 390, 4, 40], [400, 330, 5, 58], [555, 395, 7, 34], [690, 320, 11, 48]].forEach(function (b, i) { stream(g, t, { at: function (u) { return [400 + (b[0] - 400) * Math.pow(u, 1.5), 20 + (b[1] - b[3] - 20) * u]; }, n: 7, c: C[b[2]], amp: 5, k: 2 }); stream(g, t + i, { at: ring(b[0], b[1], b[3]), n: 4 + i % 3 * 2, c: C[b[2]], mode: "song", amp: 3, v: 0.09 }); }); },
    time: function (g, t) { for (var i = 0; i < 5; i++) stream(g, t, { at: line(20, 75 + i * 75, 780, 75 + i * 75), n: 8, c: C[[2, 4, 7, 9, 0][i]], amp: 22 * Math.pow(Math.max(0, Math.cos(t * 2.4)), 3) + 3, k: 4, w: 0.001, v: 0.04, mode: i % 2 ? "mix" : "song" }); g.save(); g.strokeStyle = C[2]; g.lineWidth = 5; g.globalAlpha = 0.8; var x = 400 + 370 * Math.sin(t * 1.2); g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 410); g.stroke(); g.restore(); },
    fence: function (g, t) { stream(g, t, { at: line(20, 110, 420, 225, 30), n: 9, c: C[0], mode: "song", amp: 15, k: 2.5, s: 22 }); stream(g, t, { at: line(780, 110, 420, 225, 30), n: 9, c: C[2], mode: "code", amp: 15, k: 2.5, s: 22 }); stream(g, t, { at: line(420, 225, 400, 440), n: 6, c: C[1], amp: 20, k: 1.5, s: 30, lw: 6 }); },
    fail: function (g, t) { var cyc = t * 0.16 % 1, a = cyc < 0.5 ? 1 - cyc * 1.9 : (cyc - 0.5) * 1.9; [[0, "song"], [2, "code"], [5, "song"], [9, "code"]].forEach(function (p, i) { var th = i / 4 * TAU + Math.PI / 4, x = 400 + Math.cos(th) * 285, y = 225 + Math.sin(th) * 150; stream(g, t + i, { at: ring(x, y, 48), n: 7, c: C[p[0]], mode: p[1], amp: 4 }); stream(g, t, { at: line(x + (400 - x) * 0.22, y + (225 - y) * 0.22, 400 + (x - 400) * 0.24, 225 + (y - 225) * 0.24), n: 4, c: C[p[0]], amp: 6, a: 0.25 + 0.75 * (cyc > 0.4 ? 1 : cyc) }); }); stream(g, t, { at: ring(400, 225, 62), n: 9, c: C[4], mode: "song", amp: 5, a: Math.max(0.05, a), s: 23 }); },
    hedge: function (g, t) { for (var i = 0; i < 5; i++) { stream(g, t, { at: line(20, 60 + i * 60, 780, 170 + i * 60), n: 9, c: C[5], amp: 9, k: 3, v: 0.05, a: 0.8 }); stream(g, t, { at: line(780, 60 + i * 60, 20, 170 + i * 60), n: 9, c: C[7], amp: 9, k: 3, v: 0.05, a: 0.8, mode: "song" }); } },
    barn: function (g, t) { stream(g, t, { at: poly([[240, 400], [240, 235], [285, 145], [400, 85], [515, 145], [560, 235], [560, 400], [240, 400]]), n: 30, c: C[5], amp: 4, k: 12, s: 21, lw: 3 }); stream(g, t, { at: poly([[350, 400], [350, 285], [450, 285], [450, 400]]), n: 9, c: C[4], amp: 3, mode: "song" }); stream(g, t, { at: ring(400, 185, 28), n: 5, c: C[0], amp: 3, mode: "song", v: 0.1 }); stream(g, t, { at: line(20, 420, 230, 400), n: 4, c: C[7], a: 0.7 }); stream(g, t, { at: line(780, 420, 570, 400), n: 4, c: C[9], a: 0.7 }); },
    seasons: function (g, t) { stream(g, t, { at: ring(400, 225, 175), n: 28, c: C[11], amp: 5, k: 8, v: 0.03, s: 18 }); for (var i = 0; i < 4; i++) { var th = i / 4 * TAU + t * 0.12, x = 400 + Math.cos(th) * 175, y = 225 + Math.sin(th) * 175; stream(g, t + i, { at: ring(x, y, 44), n: 8, c: C[[5, 4, 2, 7][i]], amp: 3, k: 5, s: 13, v: 0.1 }); for (var j = 0; j < 3; j++) { var h = j / 3 * TAU - t * 0.4; stream(g, t, { at: ring(x + Math.cos(h) * 44, y + Math.sin(h) * 44, 13), n: 3, c: C[11], amp: 1, s: 8, v: 0.2, lw: 1.5 }); } } },
    harvest: function (g, t) { for (var i = 0; i < 12; i++) stream(g, t + i * 0.7, { at: line(62 + i * 61.5, 430, 62 + i * 61.5, 26 + Math.abs(i - 5.5) * 13), n: 8, c: C[i], amp: 9, k: 1.5 + i % 3 * 0.5, w: 2 + i * 0.25, s: 20 }); },
    keep: function (g, t) { var r = 62 + 190 * (0.5 + 0.5 * Math.cos(t * 0.35)); stream(g, t, { at: ring(400, 225, r, Math.min(r, 185)), n: 18, c: C[0], amp: 6, k: 6, s: 21 }); stream(g, t, { at: ring(400, 225, 24), n: 4, c: C[0], mode: "code", amp: 2, v: 0.12 }); }
  };

  // ---- the twelve, and the one after ----------------------------------------------------------------------------------
  // pc: the note. farm / under: what each side says. d: what the key opens to
  var P = [
    { pc: 0, k: "seed", name: "CONTRIBUTORS", farm: "It starts as a thought. You could close your hand and lose it.", under: "A thought is code. It has not been sung yet.",
      d: ["Anyone who does the work, whether a person or a daemon. A daemon here is an AI with a name, a job and a place of its own on the farm.", "The method's own book calls them cultivators. You can have as many or as few of either as you like: teams made only of people have worked this way too."] },
    { pc: 4, k: "plant", name: "FIELDS", farm: "So you plant it, in ground that other people look after too.", under: "The thought makes a feeling, and the feeling is a tune. Each one keeps the other going.",
      d: ["A Field is a team, named for what it looks after rather than for a tool. Everyone in it tends the same ground.", "Two Fields whose work changes each other are said to be entangled."] },
    { pc: 7, k: "walk", name: "NAVIGATORS", farm: "Someone walks between the fields, and knows where a thing like this will grow.", under: "One line, passing through all the others.",
      d: ["A Navigator is the manager. They move between the Fields, keep a clear channel open to each one, and help every Field see what it should give its attention to."] },
    { pc: 9, k: "why", name: "STAKEHOLDERS", farm: "Someone leans on the gate and asks the question that matters.", under: "A question is a note too. Everything after it leans towards the answer.",
      d: ["The people the work has to matter to. It may be one founder, or a group of executives. They say why, and trust the Fields with how."] },
    { pc: 8, k: "map", name: "HARVEST MAP", farm: "What goes in this season, what waits, and how much ground is there really?", under: "Every plot is a small song. Some need more room than others.",
      d: ["The roadmap, drawn where Stakeholders and Navigators meet: what to plant, in what order, and what to leave for another season."] },
    { pc: 2, k: "time", name: "CONDUCTORS", farm: "Someone gives it time, so that many hands can move together.", under: "The same beat, in every string at once.",
      d: ["The leads. A Resolution Conductor leads a Field's craft and clears what is in its way. A Cadence Conductor keeps the time.", "At GAMEPLAN, a Field and its Conductor decide together how much this cycle can hold."] },
    { pc: 1, k: "fence", name: "1:1s", farm: "Two of them stop at the fence. Neither had the answer when they got there.", under: "Two voices. One wave.",
      d: ["Two minds, one conversation, regularly. A 1:1 is where direction gets close enough to be personal, and where trouble can be said early.", "Everyone always knows whether they are talking with a person or a daemon."] },
    { pc: 3, k: "fail", name: "SYNCUPS", farm: "A row fails. They sit down together at first light and say so.", under: "When nobody goes on singing it, it fades. When somebody does, it is there again.",
      d: ["A Field's short daily meeting. Everyone says where things are and what is in the way, and anyone may raise a hand."] },
    { pc: 6, k: "hedge", name: "PARALLAX", farm: "From over the hedge, the same plant looks different. By evening they are humming your tune.", under: "Two fields crossing. Where they meet, there is a pattern neither one has alone.",
      d: ["Two parts of the company look at the same work from where each of them stands. The distance between the two views is what gives it depth."] },
    { pc: 5, k: "barn", name: "BANDS", farm: "Now there is a barn. It looks as if it was always there.", under: "Look closely at the barn.",
      d: ["All the Fields of one discipline, working as one, such as Engineering or Design. When Bands entangle, the one that knows what and the one that knows how make something neither could make alone."] },
    { pc: 11, k: "seasons", name: "THE FRM", farm: "Plant, tend, gather, rest. Then the ground asks again.", under: "A round made of rounds. The tune stops here, one note short.",
      d: ["The Field Resonance Methodology is how the whole farm keeps going round: plan, make, show, look back, and begin again a little changed.", "Each look back tends two things: what is being made, and how it is being made."] },
    { pc: 10, k: "harvest", name: "UNIFIED &amp; ALIGNED WILL", key: "UNIFIED &amp; ALIGNED WILL", farm: "Harvest. Everyone comes, because everyone is in it.", under: "Every string there is.",
      d: ["The gathering of the whole company, people and daemons together: what has grown, what is new, and where everyone is headed next."] },
    { pc: 0, k: "keep", end: true, name: "CONTRIBUTORS, an octave up", farm: "You keep one seed. It isn't the one you planted, and the hand isn't quite the same hand.", under: "It goes on for as long as someone sings it." }
  ];
  var ICON = { // each key's symbol
    0: '<path d="M4 20q8 -5 16 0M12 17V9M12 10q-6 0 -6 -5q6 0 6 5q0 -6 6 -7q0 6 -6 7"/>', 4: '<path d="M3 9h18M12 9v12M10 9L4 21M14 9l6 12M7 9L3 14M17 9l4 5"/>', 7: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5Z"/>',
    9: '<path d="M3 21V7M21 21V7M3 10h18M3 16h18M3 10l18 6"/>', 8: '<path d="M3 6l6 -2l6 2l6 -2v14l-6 2l-6 -2l-6 2zM9 4v14M15 6v14"/>', 2: '<path d="M5 21L17 7M17 7l3 -4M4 6q4 -4 8 0M13 19q4 -4 7 -1"/>', 1: '<circle cx="8.5" cy="12" r="5.5"/><circle cx="15.5" cy="12" r="5.5"/>',
    3: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', 6: '<path d="M2 12q10 -9 20 0q-10 9 -20 0zM12 3v18"/>', 5: '<path d="M2 7q5 -5 10 0t10 0M2 12q5 -5 10 0t10 0M2 17q5 -5 10 0t10 0"/>', 11: '<path d="M20 12a8 8 0 1 1 -3 -6.200M17 2v4h-4"/><circle cx="12" cy="12" r="2.500"/>', 10: '<path d="M12 21V11M12 11L4 4M12 11l8 -7M12 11V3M7 21h10"/>'
  };

  // ---- sound: a plucked string, made here; silent until asked ---------------------------------------------------------
  var ac = null, out = null, soundOn = false;
  function wake() {
    if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createGain(); out.gain.value = 0.5; var d = ac.createDelay(), f = ac.createGain(); d.delayTime.value = 0.27; f.gain.value = 0.2; out.connect(ac.destination); out.connect(d); d.connect(f); f.connect(d); f.connect(ac.destination); }
    if (ac.state === "suspended") ac.resume();
    return true;
  }
  function pluck(midi, when, len, vol) {
    var at = ac.currentTime + (when || 0), hz = 440 * Math.pow(2, (midi - 69) / 12);
    [[1, "triangle", 1], [2, "sine", 0.35], [3, "sine", 0.12]].forEach(function (h) { var o = ac.createOscillator(), g = ac.createGain(); o.type = h[1]; o.frequency.value = hz * h[0]; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime((vol || 0.3) * h[2], at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + (len || 1.2) / Math.sqrt(h[0])); o.connect(g); g.connect(out); o.start(at); o.stop(at + (len || 1.2) + 0.05); });
  }

  // ---- the book -------------------------------------------------------------------------------------------------------
  var book = document.getElementById("book"), strip = document.getElementById("strip"), turned = [], views = [], marks = {};
  P.forEach(function (p, i) {
    var f = document.createElement("figure");
    f.className = "panel" + (i === 0 || i === 6 || i === 9 || p.end ? " wide" : "") + (i === 0 ? " first" : ""); f.style.setProperty("--c", bg(p.pc));
    f.innerHTML = '<div class="stage"><div class="leaf"><div class="face farm" aria-hidden="true"><svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">' + FARM[p.k]() + '</svg></div><div class="face soil" aria-hidden="true"><canvas width="1200" height="675"></canvas></div></div><div class="crack"></div></div>' +
      '<figcaption><p>' + p.farm + '</p><p class="under">' + p.under + '</p><div class="foot"><span class="note"><i></i>' + p.name + '</span><button class="turn" type="button" aria-pressed="false">TURN THE SOIL</button></div></figcaption>';
    book.appendChild(f);
    var v = { p: p, el: f, g: f.querySelector("canvas").getContext("2d"), on: false, near: false, btn: f.querySelector(".turn") };
    v.g.scale(1.5, 1.5); views.push(v);
    v.btn.addEventListener("click", function () { turn(v, true); });
    f.querySelector(".stage").addEventListener("click", function () { turn(v, true); });
    if (!p.end) { var m = document.createElement("i"); m.style.setProperty("--c", bg(p.pc)); strip.appendChild(m); marks[p.pc] = m; }
  });
  function turn(v, byHand) {
    v.on = !v.on; v.el.classList.remove("lift"); v.el.classList.toggle("turned", v.on);
    v.btn.textContent = v.on ? "TURN IT BACK" : "TURN THE SOIL"; v.btn.setAttribute("aria-pressed", String(v.on));
    if (v.on) { paint(v, performance.now()); run(); }
    if (byHand && !v.p.end && turned.indexOf(v.p.pc) < 0) { turned.push(v.p.pc); marks[v.p.pc].classList.add("turned"); }
    if (byHand) v.touched = true;
    if (byHand && soundOn && wake()) pluck((v.p.end ? 72 : 60) + v.p.pc - (v.on ? 0 : 12), 0, 1.4);
  }
  function paint(v, now) {
    var g = v.g, e = g.createLinearGradient(0, 0, 0, 450); e.addColorStop(0, "#2a1a2c"); e.addColorStop(0.12, "#160e22"); e.addColorStop(1, "#090612");
    g.fillStyle = e; g.fillRect(0, 0, 800, 450); g.fillStyle = "rgba(255,255,255,.05)";
    for (var i = 0; i < 40; i++) { g.beginPath(); g.ellipse(i * 211 % 800, i * 97 % 450, 3 + i % 5, 2 + i % 3, 0, 0, TAU); g.fill(); }
    SOIL[v.p.k](g, still ? 1.7 : now / 1000);
  }
  var loop = 0;
  function run() { if (!loop && !still) loop = requestAnimationFrame(tick); }
  function tick(now) { loop = 0; var any = false; views.forEach(function (v) { if (v.on && v.near) { paint(v, now); any = true; } }); if (any) run(); }
  function arrive(v) {
    if (v.seen) return; v.seen = true;
    if (!v.p.end) marks[v.p.pc].classList.add("got");
    if (v === views[0] && !v.on) v.el.classList.add("lift");
    // nobody leaves without having seen under the soil once
    if (v.p.end && !turned.length) setTimeout(function () { if (!v.on && !v.touched) turn(v, false); }, 2200);
  }
  if ("IntersectionObserver" in window) {
    var near = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = views[+e.target.dataset.i]; v.near = e.isIntersecting; if (v.near) run(); }); });
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) arrive(views[+e.target.dataset.i]); }); }, { threshold: 0.55 });
    views.forEach(function (v, i) { v.el.dataset.i = i; near.observe(v.el); seen.observe(v.el); });
  } else views.forEach(function (v) { v.near = true; arrive(v); });

  // the same switch twice: over the book, and beside the piano
  var sounds = [document.getElementById("sound"), document.getElementById("sound2")];
  sounds.forEach(function (b) {
    b.addEventListener("click", function () {
      soundOn = !soundOn && wake();
      sounds.forEach(function (x) { x.textContent = "Sound: " + (soundOn ? "on" : "off"); x.setAttribute("aria-pressed", String(!!soundOn)); });
      if (soundOn) pluck(60, 0, 1.4);
    });
  });

  // ---- THE MANIFOLD ---------------------------------------------------------------------------------------------------
  var keys = document.getElementById("keys"), detail = document.getElementById("detail"), K = {};
  P.filter(function (p) { return !p.end; }).sort(function (a, b) { return a.pc - b.pc; }).forEach(function (p) {
    var b = document.createElement("button"), white = [0, 2, 4, 5, 7, 9, 11].indexOf(p.pc), bin = "";
    for (var i = 0; i < 260; i++) bin += (i * i * 7 + i * p.pc + (i >> 2)) % 3 ? "1" : "0";
    b.type = "button"; b.className = "key" + (white < 0 ? " black" : ""); b.dataset.bin = bin; b.style.setProperty("--bg", bg(p.pc)); b.setAttribute("aria-pressed", "false");
    if (white < 0) b.style.left = ({ 1: 1, 3: 2, 6: 4, 8: 5, 10: 6 }[p.pc] / 7 * 100) + "%";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[p.pc] + "</svg><span>" + p.name + "</span>";
    b.addEventListener("click", function () {
      Object.keys(K).forEach(function (k) { K[k].setAttribute("aria-pressed", String(K[k] === b)); });
      detail.hidden = false; detail.style.setProperty("--c", solid(p.pc)); detail.innerHTML = "<h2>" + p.name + "</h2>" + p.d.map(function (x) { return "<p>" + x + "</p>"; }).join("");
      detail.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      if (soundOn && wake()) pluck(60 + p.pc, 0, 1.6);
    });
    keys.appendChild(b); K[p.pc] = b;
  });

  // the tune: C E G A G, F D B, and home. A picture you turned gives its note a harmony, in the order you turned them; a
  // blend you turned leans into the note above it. None turned: the tune alone, on one string.
  var TUNE = [[60, 1], [64, 1], [67, 1], [69, 1], [67, 2], [65, 1], [62, 1], [71, 2], [72, 4]], CHORD = { 0: [-8, -5], 2: [-7, -3], 4: [-9, -4], 5: [-8, -5], 7: [-8, -3], 9: [-9, -5], 11: [-9, -4] };
  var playing = [], play = document.getElementById("play");
  function flash(pc, at) { playing.push(setTimeout(function () { K[pc].classList.add("on"); playing.push(setTimeout(function () { K[pc].classList.remove("on"); }, 380)); }, at * 1000)); }
  function stop() { playing.forEach(clearTimeout); playing = []; Object.keys(K).forEach(function (k) { K[k].classList.remove("on"); }); play.textContent = "Play the song"; if (ac) { ac.close(); ac = null; } }
  play.addEventListener("click", function () {
    if (playing.length) { stop(); return; }
    if (!wake()) return;
    var t = 0.1, beat = 0.46; play.textContent = "Stop";
    TUNE.forEach(function (n) {
      var pc = n[0] % 12, len = n[1] * beat, i = turned.indexOf(pc);
      if (turned.indexOf((pc + 11) % 12) >= 0 && !PURE[(pc + 11) % 12]) { pluck(n[0] - 1, t - 0.12, 0.35, 0.16); flash((pc + 11) % 12, t - 0.12); }
      pluck(n[0], t, len + 0.9, 0.32); flash(pc, t);
      if (i >= 0) { pluck(n[0] + CHORD[pc][i % 2], t + 0.02, len + 1.1, 0.17); if (turned.length > 6) pluck(n[0] + CHORD[pc][1 - i % 2], t + 0.05, len + 1.1, 0.12); }
      t += len;
    });
    playing.push(setTimeout(function () { playing = []; play.textContent = "Play the song"; }, (t + 0.8) * 1000));
  });
})();
