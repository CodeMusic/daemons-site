// THE d-SUITE (the user, 2026-12-14): the launcher on the front door. A button of nine dots in the bar opens a panel of
// every app of the house, read from /data/apps.json (copied in from EUDAIMONIA by tools/build_data.py), with PRAXIS's orb
// at its middle, as on EUDAIMONIA's HOME. The front door never knows who is signed in: an app for members shows a lock and
// leads to EUDAIMONIA's sign-in. The same list fills THE d-SUITE row on the home page. Every word DRAFT.
(function () {
  "use strict";
  var RANK = { anyone: 0, member: 1, admin: 2 };
  function hrefOf(data, row) {
    if (!row.site || row.path == null) return null;
    if (row.site === "front") return row.path;
    var base = data.sites && data.sites[row.site];
    return base ? base + row.path : null;
  }
  // as EUDAIMONIA's web/suite_model.js tiles(), for a visitor: the orb in the middle, the members' apps locked
  function tiles(data) {
    var signIn = ((data.sites && data.sites.eudaimonia) || "") + "/";
    var all = (data.apps || []).map(function (row) {
      var locked = !row.soon && (RANK[row.who] || 0) > 0;
      return { id: row.id, name: row.name, line: locked ? "members: sign in" : row.soon ? "soon" : row.line,
               face: "/img/daemons/" + row.face.img + ".png", href: row.soon ? null : locked ? signIn : hrefOf(data, row),
               locked: locked, soon: !!row.soon, orb: !!row.orb };
    });
    var orb = all.filter(function (t) { return t.orb; })[0], rest = all.filter(function (t) { return !t.orb; });
    if (!orb) return rest;
    var mid = Math.floor(rest.length / 2);
    return rest.slice(0, mid).concat([orb], rest.slice(mid));
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function tile(t) {
    var e = el(t.href ? "a" : "div", "suite-tile" + (t.orb ? " orb-tile" : "") + (t.locked ? " locked" : "") + (t.soon ? " soon" : ""));
    if (t.href) e.href = t.href;
    if (t.orb) { var ring = el("span", "suite-orb"); ring.append(el("i", null, "01"), el("i", null, "♫")); e.append(ring); }
    else { var img = document.createElement("img"); img.src = t.face; img.alt = ""; img.width = 48; img.height = 48; img.loading = "lazy"; img.className = "px"; e.append(img); }
    e.append(el("b", null, t.name), el("span", null, t.line));
    if (t.locked) e.setAttribute("aria-label", t.name + ": for members, sign in to open");
    return e;
  }

  fetch("/data/apps.json").then(function (r) { return r.json(); }).then(function (data) {
    var list = tiles(data);
    // the panel, from the bar
    var wrap = document.querySelector(".bar .wrap");
    if (wrap) {
      var button = el("button", "suite-open");
      button.type = "button"; button.title = "THE d-SUITE";
      button.setAttribute("aria-label", "THE d-SUITE: every app"); button.setAttribute("aria-expanded", "false"); button.setAttribute("aria-controls", "suite-panel");
      for (var i = 0; i < 9; i++) button.append(document.createElement("i"));
      var panel = el("div", "suite-panel"); panel.id = "suite-panel"; panel.hidden = true;
      panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "THE d-SUITE");
      var head = el("div", "suite-head"), signin = el("a", null, "SIGN IN");
      signin.href = ((data.sites && data.sites.eudaimonia) || "") + "/";
      head.append(el("strong", null, "THE d-SUITE"), signin);
      var grid = el("div", "suite-grid");
      list.forEach(function (t) { grid.append(tile(t)); });
      var foot = el("nav", "suite-foot"); foot.setAttribute("aria-label", "More");
      (data.more || []).forEach(function (m) { var h = hrefOf(data, m); if (h) { var a = el("a", null, m.name); a.href = h; foot.append(a); } });
      panel.append(head, grid, foot);
      var open = function (on) {
        panel.hidden = !on; button.setAttribute("aria-expanded", String(on));
        if (on) { var a = panel.querySelector("a"); if (a) a.focus(); }
      };
      button.addEventListener("click", function () { open(panel.hidden); });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !panel.hidden) { open(false); button.focus(); } });
      document.addEventListener("click", function (ev) { if (!panel.hidden && !panel.contains(ev.target) && !button.contains(ev.target)) open(false); });
      wrap.append(button);
      wrap.append(panel);
    }
    // the row on the home page, for a newcomer who does not know what the nine dots mean
    var row = document.getElementById("suite-row");
    if (row) list.forEach(function (t) { row.append(tile(t)); });
  }).catch(function () { /* no list, no launcher: the page is whole without it */ });
})();
