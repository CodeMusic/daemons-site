// DAEMONS -- shared by every page: the bar, the footer, and THE DAY (one seed for every visitor).
(function () {
  "use strict";

  // ---- THE DAY ----------------------------------------------------------------------------------------------
  // Everyone sees the same daemon and the same deck on the same day, wherever they are: the day is the date in
  // Toronto (the project's own clock), and refreshing never changes it. Tomorrow does.
  function today() {
    var f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" });
    return f.format(new Date()); // YYYY-MM-DD
  }
  function hash(s) { // FNV-1a, 32 bits
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // A separate stream for each thing the day decides, so adding one never reshuffles the others
  function dayRng(what, day) { return rng(hash("DAEMONS/" + (day || today()) + "/" + what)); }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function shuffle(r, list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function untilTomorrow() {
    // hours and minutes until midnight in Toronto
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date());
    var h = +p.find(function (x) { return x.type === "hour"; }).value, m = +p.find(function (x) { return x.type === "minute"; }).value;
    var left = 24 * 60 - (h * 60 + m);
    return Math.floor(left / 60) + "h " + (left % 60) + "m";
  }

  function rgb(t, types) { var c = (types[t] || {}).rgb || [120, 120, 140]; return "rgb(" + c.join(",") + ")"; }
  function chip(t, types) {
    var c = (types[t] || {}).rgb || [120, 120, 140];
    var light = (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 150;
    return '<span class="chip" style="background:' + rgb(t, types) + (light ? ';color:#1a1530;text-shadow:none' : '') + '">' + t + "</span>";
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var cache = {};
  function data(name) {
    if (!cache[name]) cache[name] = fetch("/data/" + name + ".json").then(function (r) { return r.json(); });
    return cache[name];
  }

  window.DAEMONS = { today: today, dayRng: dayRng, pick: pick, shuffle: shuffle, untilTomorrow: untilTomorrow,
    chip: chip, rgb: rgb, esc: esc, data: data };

  // ---- the bar and the footer ---------------------------------------------------------------------------------
  var here = location.pathname.replace(/index\.html$/, "");
  var links = [["/", "HOME"], ["/today/", "TODAY"], ["/library/", "LIBRARY"], ["/story/", "STORY"], ["/play/", "PLAY"], ["/apps/", "APPS"],
    ["https://blog.daemons.codemusic.ca/", "BLOG"], ["https://dashboard.daemons.codemusic.ca/", "DASHBOARD"]];
  var bar = document.createElement("header");
  bar.className = "bar";
  bar.innerHTML = '<div class="wrap"><a class="brand" href="/"><span class="dot"></span>DAEMONS</a><nav class="nav" aria-label="Pages">' +
    links.map(function (l) { return '<a href="' + l[0] + '"' + (here === l[0] ? ' aria-current="page"' : "") + (l[0] === "/" ? ' class="home"' : "") + ">" + l[1] + "</a>"; }).join("") +
    "</nav></div>";
  document.body.insertBefore(bar, document.body.firstChild);
  // THE d-SUITE (2026-12-14): the launcher of every app, in the bar of every page (suite.js)
  var suite = document.createElement("script"); suite.src = "/js/suite.js"; suite.defer = true; document.head.appendChild(suite);

  var foot = document.createElement("footer");
  foot.innerHTML = '<div class="wrap"><div class="cols">' +
    '<div><h4>The game</h4><ul><li><a href="/play/">How to play it</a></li><li><a href="https://github.com/CodeMusic/DAEMONS">DAEMONS on GitHub</a></li>' +
    '<li><a href="https://github.com/CodeMusic/DAEMONS/releases/latest">The latest patches</a></li><li><a href="https://github.com/CodeMusic/DAEMONS/wiki">The wiki</a></li></ul></div>' +
    '<div><h4>Here</h4><ul><li><a href="/today/">Daemon of the day</a></li><li><a href="/library/">The LIBRARY</a></li><li><a href="/story/">What happened to Crystal</a></li><li><a href="/apps/">Every app</a></li><li><a href="/eudaimonia-praxis/">EUDAIMONIA PRAXIS</a></li><li><a href="/perspective/">The Triad</a></li><li><a href="/play/#elsewhere">Where it came from</a></li></ul></div>' +
    '<div><h4>Elsewhere</h4><ul><li><a href="https://blog.daemons.codemusic.ca/">THE BLOG</a></li><li><a href="https://dashboard.daemons.codemusic.ca/">THE DASHBOARD</a></li><li><a href="https://eudaimonia.daemons.codemusic.ca/privacy">Privacy</a></li><li><a href="https://status.daemons.codemusic.ca/">Site status</a></li><li><a href="https://seeingsharp.ca">Seeing Sharp</a></li><li><a href="https://neuralcrossroads.wordpress.com">Neural Crossroads</a></li>' +
    '<li><a href="https://github.com/CodeMusic/DAEMONS/tree/main/docs/archive/psychologycode">PsychologyCode (archived)</a></li><li><a href="https://codemusic.ca">CodeMusic</a></li></ul></div>' +
    "</div>" +
    '<p class="small">DAEMONS is said <b>DAY-mons</b>. It is a fan-made total conversion, built on the community decompilation of a ' +
    "2004 handheld game. This site never offers the game itself: you patch a cartridge you own. The daemons, words and pictures here are the project's own, " +
    'and every word is a draft. <span class="draft">DRAFT &middot; ' + today() + "</span></p></div>";
  document.body.appendChild(foot);

  var con = document.createElement("script");
  con.src = "/js/console.js";
  document.body.appendChild(con);
})();
