/* In-page slide viewer.

   Progressive enhancement: the slides are already in the document as plain
   images and read fine stacked without this file. All this does is show one at
   a time and wire up the controls. Neighbouring slides are promoted to eager
   loading as you go, so paging never waits on a fetch, while the other fifteen
   stay unrequested. */
(function () {
  document.querySelectorAll("[data-deck]").forEach(function (deck) {
    var slides = Array.prototype.slice.call(deck.querySelectorAll(".deck-slides img"));
    if (slides.length < 2) return;

    var prev = deck.querySelector("[data-prev]");
    var next = deck.querySelector("[data-next]");
    var label = deck.querySelector("[data-current]");
    var stage = deck.querySelector(".deck-stage");
    var i = 0;

    function warm(n) {
      if (slides[n]) slides[n].loading = "eager";
    }

    function show(n) {
      i = Math.min(Math.max(n, 0), slides.length - 1);
      slides.forEach(function (s, k) {
        if (k === i) s.setAttribute("data-active", "");
        else s.removeAttribute("data-active");
      });
      if (label) label.textContent = String(i + 1);
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
      warm(i + 1);
      warm(i - 1);
    }

    if (prev) prev.addEventListener("click", function () { show(i - 1); });
    if (next) next.addEventListener("click", function () { show(i + 1); });

    /* Arrows are scoped to the deck rather than the document, so they cannot
       hijack ordinary page scrolling for someone who is only reading past it. */
    deck.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(i - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(i + 1); }
      else if (e.key === "Home") { e.preventDefault(); show(0); }
      else if (e.key === "End") { e.preventDefault(); show(slides.length - 1); }
    });

    if (stage) stage.tabIndex = 0;
    show(0);
  });
})();
