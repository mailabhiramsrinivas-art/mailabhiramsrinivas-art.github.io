// Ported from the scroll handler in the original Home.dc.html design canvas
// (DCLogic#componentDidMount). Same clamp/parallax maths, minus React.
//
// Nothing here is required to read the page: every element it touches is fully
// visible with JavaScript disabled, and this script only ever tightens that
// starting state. It bails out entirely on narrow viewports and when the
// visitor has asked for reduced motion.
(function () {
  "use strict";

  var GHOST_OPACITY = 0.14;
  var MIN_WIDTH = 900;

  var stage = document.getElementById("stage");
  if (!stage) return;

  var hero = document.getElementById("heroLayer");
  var graph = document.getElementById("graphLayer");
  var cream = document.getElementById("creamLayer");
  var caption = document.getElementById("graphCap");
  var cue = document.getElementById("cue");
  if (!hero || !graph || !cream || !caption || !cue) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function clamp(v) {
    return Math.max(0, Math.min(1, v));
  }

  function reset() {
    [hero, graph, cream, caption, cue].forEach(function (el) {
      el.style.opacity = "";
      el.style.transform = "";
      el.style.pointerEvents = "";
    });
  }

  function active() {
    return window.innerWidth >= MIN_WIDTH && !reduceMotion.matches;
  }

  function onScroll() {
    if (!active()) return;

    var span = stage.offsetHeight - window.innerHeight;
    if (span <= 0) return;

    var p = clamp(-stage.getBoundingClientRect().top / span);
    var out = clamp(p / 0.42);

    hero.style.opacity = String(1 - out);
    hero.style.transform = "translateY(" + -46 * out + "px)";
    hero.style.pointerEvents = out > 0.45 ? "none" : "auto";

    cream.style.opacity = String(1 - clamp(p / 0.85));

    graph.style.opacity = String(GHOST_OPACITY + (1 - GHOST_OPACITY) * clamp((p - 0.1) / 0.7));
    graph.style.pointerEvents = p > 0.7 ? "auto" : "none";

    caption.style.opacity = String(clamp((p - 0.55) / 0.35));
    cue.style.opacity = String(1 - clamp(p / 0.22));
  }

  function refresh() {
    if (active()) onScroll();
    else reset();
  }

  document.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", refresh);
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", refresh);

  refresh();
  requestAnimationFrame(refresh);
})();
