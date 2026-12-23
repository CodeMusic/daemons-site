// EUDAIMONIA PRAXIS -- the long button under the three (2026-12-22). It builds itself: green code runs along it, each
// digit becomes a coloured note, and each note settles into a letter. The link works from the first moment.
(function () {
  "use strict";
  var btn = document.getElementById("ep-btn");
  if (!btn) return;
  var word = btn.querySelector(".ep-word"), text = word.textContent;
  // the seven pure notes' colours, C to B (DAEMONS tools/gensongs.py, NOTE_COLOURS), lightened to read on the dark
  var COL = ["#E0726C", "#E8935A", "#E6C654", "#62C47B", "#5C9FDD", "#8583E0", "#B87BDB"];
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  word.textContent = "";
  var cells = text.split("").map(function (ch, i) {
    var el = document.createElement("i");
    if (ch === " ") el.className = "gap";
    el.dataset.ch = ch; el.style.color = COL[i % 7];
    word.appendChild(el);
    return el;
  });
  function settle(el) { el.className = el.dataset.ch === " " ? "gap" : ""; el.textContent = el.dataset.ch; el.style.transform = ""; }
  if (still) { cells.forEach(settle); return; }

  var started = 0, raf = 0;
  // one cell's life: nothing, code, note, letter
  function frame(now) {
    if (!started) started = now;
    var t = now - started, left = 0;
    cells.forEach(function (el, i) {
      if (el.dataset.ch === " ") return;
      var a = t - i * 70;
      if (a < 0) { el.textContent = "\u00a0"; left++; return; }
      if (a < 900) { el.className = "code"; el.textContent = (Math.floor(a / 90) * 7 + i * 3) % 5 < 2 ? "1" : "0"; left++; return; }
      if (a < 1900) {
        var p = (a - 900) / 1000;
        el.className = ""; el.textContent = i % 3 ? "\u266a" : "\u266b";
        el.style.transform = "translateY(" + (Math.sin(p * Math.PI * 2 + i * 0.8) * 7 * (1 - p)).toFixed(1) + "px)"; left++; return;
      }
      settle(el);
    });
    btn.style.setProperty("--built", (left ? Math.min(100, t / (cells.length * 70 + 1900) * 100) : 100) + "%");
    raf = left ? requestAnimationFrame(frame) : 0;
  }
  function play() { if (raf) return; started = 0; raf = requestAnimationFrame(frame); }
  btn.style.setProperty("--built", "0%");
  setTimeout(play, 600);

  // a hand on it: the word is sung through once, letter by letter
  function ripple() {
    if (raf) return;
    cells.forEach(function (el, i) {
      if (el.animate) el.animate([{ transform: "none" }, { transform: "translateY(-6px)" }, { transform: "none" }], { duration: 420, delay: i * 28, easing: "ease-out" });
    });
  }
  btn.addEventListener("pointerenter", ripple);
  btn.addEventListener("focus", ripple);
})();
