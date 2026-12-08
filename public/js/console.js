// The hidden console: the >_ at the top left drops it down over the whole screen. `exit` or Esc puts it away.
// `help` shows some of what it does; `help_for_admins` shows all of it. Every word here is DRAFT.
(function () {
  "use strict";
  var D = window.DAEMONS;

  // The public sites, and what each one is. No machine names, ports or addresses: only what a visitor could open.
  var SITES = [
    ["daemons.codemusic.ca", "open", "DAEMONS' front door: today's daemon and its cards, the LIBRARY, the story, how to play"],
    ["blog.daemons.codemusic.ca", "open", "THE BLOG: what is being thought and made"],
    ["dashboard.daemons.codemusic.ca", "sign-in", "EUDAIMONIA: where the work is kept, every lane's tickets and spaces"],
    ["downdrift.daemons.codemusic.ca", "sign-in", "THE DOWNDRIFT STUDIO"],
    ["play.daemons.codemusic.ca", "sign-in", "the game in a browser, for testers"],
    ["projects.daemons.codemusic.ca", "sign-in", "the tickets"],
    ["n8n.daemons.codemusic.ca", "sign-in", "the workflows that carry a daemon's messages"],
    ["codemusic.ca", "open", "CodeMusic, the studio"],
    ["story.codemusic.ca", "sign-in", "the storybook"],
    ["seeingsharp.ca", "open", "Seeing Sharp, the blog (2021 to now)"],
    ["neuralcrossroads.wordpress.com", "open", "Neural Crossroads, the first blog (2011 to 2012)"],
    ["github.com/CodeMusic", "open", "all of the code, in the open"],
  ];
  var PAGES = { home: "/", today: "/today/", cards: "/today/#cards", library: "/library/", story: "/story/", play: "/play/" };

  var el, out, input, hist = [], at = 0, isOpen = false;

  function build() {
    var css = document.createElement("style");
    css.textContent =
      ".con-btn{display:inline-grid;place-items:center;width:30px;height:26px;border-radius:6px;border:1px solid var(--line);background:rgba(31,24,64,.8);color:var(--emerald);font-family:var(--mono);font-size:12px;font-weight:800;cursor:pointer;margin-right:4px;flex:0 0 auto}" +
      ".con-btn:hover{border-color:var(--emerald);box-shadow:0 0 12px rgba(63,220,143,.35)}" +
      ".con{position:fixed;inset:0;z-index:100;background:rgba(6,10,9,.985);color:#bff5d9;font-family:var(--mono);font-size:14px;line-height:1.55;display:flex;flex-direction:column;" +
      "transform:translateY(-102%);transition:transform .32s cubic-bezier(.2,.9,.25,1);border-bottom:2px solid var(--emerald);box-shadow:0 10px 60px rgba(63,220,143,.18)}" +
      ".con.on{transform:none}" +
      ".con::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}" +
      ".con-out{flex:1;overflow-y:auto;padding:18px 20px 6px;white-space:pre-wrap;word-break:break-word}" +
      ".con-row{display:flex;gap:8px;padding:10px 20px 18px;align-items:center}" +
      ".con-row b{color:var(--emerald)}" +
      ".con-in{flex:1;background:transparent;border:0;outline:0;color:#e9fff3;font:inherit;caret-color:var(--emerald)}" +
      ".con .d{color:#6fa88c}.con .h{color:var(--emerald);font-weight:800}.con .g{color:var(--gold)}.con .r{color:#ff8a7a}.con .p{color:#c9b6ff}" +
      ".con a{color:#9ff0d0}.con img{image-rendering:pixelated;vertical-align:middle}" +
      ".con-x{position:absolute;top:10px;right:14px;z-index:2;background:none;border:1px solid #2c5a45;color:#9ff0d0;border-radius:6px;font:inherit;font-size:12px;padding:4px 9px;cursor:pointer}";
    document.head.appendChild(css);

    el = document.createElement("div");
    el.className = "con";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Console");
    el.innerHTML = '<button class="con-x" aria-label="Close the console">ESC</button><div class="con-out" aria-live="polite"></div>' +
      '<div class="con-row"><b>daemons:~$</b><input class="con-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Command"></div>';
    document.body.appendChild(el);
    out = el.querySelector(".con-out");
    input = el.querySelector(".con-in");
    el.querySelector(".con-x").onclick = close;
    el.addEventListener("click", function (e) { if (e.target === el || e.target === out) input.focus(); });
    input.addEventListener("keydown", key);

    var brand = document.querySelector(".bar .brand");
    if (brand) {
      var b = document.createElement("button");
      b.className = "con-btn";
      b.textContent = ">_";
      b.title = "Console";
      b.setAttribute("aria-label", "Open the console");
      b.onclick = open;
      brand.parentNode.insertBefore(b, brand);
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) { e.preventDefault(); close(); }
      // the backquote opens it too, as consoles in games always have
      if (e.key === "`" && !isOpen && !/input|textarea/i.test((e.target.tagName || ""))) { e.preventDefault(); open(); }
    });
  }

  function print(html, cls) { var d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function open() {
    if (isOpen) return;
    isOpen = true;
    if (!out.childNodes.length) {
      print('<span class="h">DAEMONS</span> <span class="d">console &middot; ' + D.today() + "</span>");
      print('<span class="d">Type</span> help <span class="d">to see what it does.</span> <span class="d">Type</span> exit <span class="d">or press Esc to close.</span>');
    }
    el.classList.add("on");
    document.body.style.overflow = "hidden";
    setTimeout(function () { input.focus(); }, 80);
  }
  function close() {
    isOpen = false;
    el.classList.remove("on");
    document.body.style.overflow = "";
    input.blur();
  }

  var NAMES = [];
  function key(e) {
    if (e.key === "Enter") {
      var line = input.value.trim();
      input.value = "";
      print('<b class="h">daemons:~$</b> ' + D.esc(line));
      if (line) { hist.push(line); at = hist.length; run(line); }
    } else if (e.key === "ArrowUp") {
      if (at > 0) { at--; input.value = hist[at]; } e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (at < hist.length - 1) { at++; input.value = hist[at]; } else { at = hist.length; input.value = ""; } e.preventDefault();
    } else if (e.key === "Tab") {
      e.preventDefault();
      var v = input.value.toLowerCase(), m = NAMES.filter(function (n) { return n.indexOf(v) === 0; });
      if (m.length === 1) input.value = m[0] + " ";
      else if (m.length > 1) print('<span class="d">' + m.join("  ") + "</span>");
    }
  }

  function table(rows) {
    var w = Math.max.apply(null, rows.map(function (r) { return r[0].length; }));
    return rows.map(function (r) { return '<span class="h">' + D.esc(r[0]) + "</span>" + " ".repeat(w - r[0].length + 2) + '<span class="d">' + D.esc(r[1]) + "</span>"; }).join("\n");
  }

  // ---- the commands ----
  // [name, what it does, shown in plain help?, run]
  var CMDS = [
    ["help", "what this console does", true, function () {
      print(table(CMDS.filter(function (c) { return c[2]; }).map(function (c) { return [c[0], c[1]]; })) + '\n<span class="d">There is more. There always is.</span>');
    }],
    ["today", "today's daemon, the same for everyone", true, function () {
      return Promise.all([D.data("daemons"), D.data("types")]).then(function (a) {
        var m = D.pick(D.dayRng("daemon"), a[0]);
        print('<img src="/img/daemons/' + m.img + '.png" width="64" height="64" alt=""> <span class="h">' + D.esc(m.name) + "</span>  " + m.types.join(" / ") + '  <span class="d">' + D.esc(m.category) + " DAEMON</span>\n" +
          D.esc(m.content) + '\n<span class="d">A new one in ' + D.untilTomorrow() + ".</span>");
      });
    }],
    ["daemon", "daemon NAME: its INDEX entry", true, function (args) {
      return Promise.all([D.data("daemons"), D.data("types")]).then(function (a) {
        var q = (args[0] || "").toUpperCase();
        if (!q) return print('<span class="d">Which one? Try</span> daemon ' + D.esc(D.pick(Math.random, a[0]).name));
        var m = a[0].filter(function (d) { return d.name === q; })[0] || a[0].filter(function (d) { return d.name.indexOf(q) === 0; })[0];
        if (!m) return print('<span class="r">The INDEX has no record of ' + D.esc(q) + ".</span> <span class=\"d\">That does not mean it isn't there.</span>");
        print('<img src="/img/daemons/' + m.img + '.png" width="64" height="64" alt=""> <span class="h">' + D.esc(m.name) + "</span>  " + m.types.join(" / ") + '  <span class="d">No. ' + m.n + "</span>\n" +
          '<span class="d">CONTENT</span>  ' + D.esc(m.content) + "\n" + '<span class="d">CONTEXT</span>  ' + D.esc(m.context || m.content) + (m.said ? '\n<span class="p">"' + D.esc(m.said) + '"</span>' : ""));
      });
    }],
    ["types", "the seventeen types, one clause each", true, function () {
      return D.data("types").then(function (t) { print(table(Object.keys(t).map(function (k) { return [k, t[k].clause]; }))); });
    }],
    ["draw", "the card of the day", true, function () {
      return D.data("deck").then(function (deck) {
        var c = D.pick(D.dayRng("console-card"), deck), faces = ["reason", "instinct", "above", "below", "dawn"].filter(function (f) { return c[f]; });
        var f = D.pick(D.dayRng("console-face"), faces), v = c[f];
        print('<span class="g">' + c.roman + " &middot; " + D.esc(v.keyword) + "</span>  " + (v.img ? '<img src="/img/daemons/' + v.img + '.png" width="48" height="48" alt="">' : "") + "\n" + D.esc(v.phrase) +
          '\n<span class="d">The whole spread is on</span> <a href="/today/#cards">/today/</a>');
      });
    }],
    ["books", "what is lit in the LIBRARY", true, function () {
      var lit = [["guide", "THE PROGRAMMER'S GUIDE TO THE HUMAN MIND"], ["subtle", "THE SUBTLE LAYER"], ["rumour", "LIBER VNVS"], ["textbook", "PRINCIPLES OF MIND"], ["word", "THE OLD WORD"]];
      print(table(lit) + '\n<span class="d">open NAME takes you to it. The rest of the shelf is dark.</span>');
    }],
    ["open", "open BOOK: take a lit book off the shelf", true, function (args) {
      var id = (args[0] || "").toLowerCase();
      if (!id) return print('<span class="d">open which? Try</span> books');
      location.href = "/library/#" + id; close();
    }],
    ["goto", "goto PAGE: home, today, cards, library, story, play", true, function (args) {
      var p = PAGES[(args[0] || "").toLowerCase()];
      if (!p) return print('<span class="d">goto</span> ' + Object.keys(PAGES).join(" | "));
      location.href = p; close();
    }],
    ["say", "how to say it", true, function () { print('<span class="h">DAY-mons.</span> <span class="d">From the Greek daimon, the one who hands out shares. Ask THE OLD WORD.</span>'); }],
    ["clear", "clear the screen", true, function () { out.innerHTML = ""; }],
    ["exit", "close the console (Esc does too)", true, function () { close(); }],

    ["help_for_admins", "everything", false, function () {
      print(table(CMDS.map(function (c) { return [c[0], c[1]]; })) + '\n<span class="d">aliases: q, quit, cls, ls, cd, man, whoami</span>');
    }],
    ["site_list", "every site, and what each one is", false, function () {
      var w = Math.max.apply(null, SITES.map(function (s) { return s[0].length; }));
      print(SITES.map(function (s) {
        var url = s[0].indexOf("github.com") === 0 ? "https://" + s[0] : "https://" + s[0];
        return '<a href="' + url + '">' + s[0] + "</a>" + " ".repeat(w - s[0].length + 2) + (s[1] === "open" ? '<span class="h">open   </span>' : '<span class="g">sign-in</span>') + "  " + '<span class="d">' + D.esc(s[2]) + "</span>";
      }).join("\n"));
    }],
    ["status", "is the front door up", false, function () {
      var t0 = performance.now();
      return fetch("/healthz", { cache: "no-store" }).then(function (r) { return r.text().then(function (x) {
        print((r.ok ? '<span class="h">up</span>' : '<span class="r">' + r.status + "</span>") + '  <span class="d">' + Math.round(performance.now() - t0) + " ms</span>");
      }); }).catch(function () { print('<span class="r">no answer</span>'); });
    }],
    ["seed", "what the day's draws are seeded from", false, function () {
      print('<span class="d">day</span> ' + D.today() + ' <span class="d">(Toronto)</span>\n<span class="d">Every visitor gets the same daemon and the same cards until midnight there. Nothing here can reroll it.</span>');
    }],
    ["stats", "how much is in here", false, function () {
      return Promise.all([D.data("daemons"), D.data("deck"), D.data("types")]).then(function (a) {
        print(table([["daemons", String(a[0].length)], ["cards", a[1].length + " (five faces each)"], ["types", String(Object.keys(a[2]).length)], ["books lit", "5"]]));
      });
    }],
    ["random", "a daemon, any daemon", false, function () {
      return D.data("daemons").then(function (a) { var m = D.pick(Math.random, a); run("daemon " + m.name); });
    }],
    ["source", "where this site's code is", false, function () { print('<a href="https://github.com/CodeMusic/daemons-site">github.com/CodeMusic/daemons-site</a>  <span class="d">and the game:</span> <a href="https://github.com/CodeMusic/DAEMONS">github.com/CodeMusic/DAEMONS</a>'); }],
    ["patches", "where the game is", false, function () { print('<a href="https://github.com/CodeMusic/DAEMONS/releases/latest">the latest BPS patches</a>  <span class="d">for a cartridge you own. Never the game itself.</span>'); }],
    ["echo", "echo WORDS", false, function (args) { print(D.esc(args.join(" "))); }],
    ["date", "the date, and the hour where the day turns", false, function () {
      print(new Date().toString() + '\n<span class="d">The day turns in ' + D.untilTomorrow() + ".</span>");
    }],
    ["history", "what you typed", false, function () { print(hist.map(function (h, i) { return (i + 1) + "  " + D.esc(h); }).join("\n")); }],
    ["sudo", "no", false, function () { print('<span class="r">This incident will be reported.</span> <span class="d">To whom, nobody has ever said.</span>'); }],
  ];
  var ALIAS = { q: "exit", quit: "exit", cls: "clear", ls: "books", cd: "goto", man: "help", "?": "help" };

  function run(line) {
    var parts = line.split(/\s+/), name = parts[0].toLowerCase(), args = parts.slice(1);
    if (name === "whoami") return print('<span class="d">A USER. The INDEX has you down as a long shot.</span>');
    name = ALIAS[name] || name;
    var c = CMDS.filter(function (x) { return x[0] === name; })[0];
    if (!c) return print('<span class="r">' + D.esc(name) + ': not found.</span> <span class="d">Try</span> help');
    try { var p = c[3](args); if (p && p.catch) p.catch(function () { print('<span class="r">Something did not load.</span>'); }); }
    catch (err) { print('<span class="r">' + D.esc(String(err)) + "</span>"); }
  }
  NAMES = CMDS.map(function (c) { return c[0]; });

  build();
})();
