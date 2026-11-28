/* Crossfades the background photographs on /this-is-me/ as you scroll.

   Each section carries data-shot="<index>"; the photographs sit in one fixed
   stack, and whichever section is crossing the middle of the viewport decides
   which one is visible. Nothing here is required for the page to work — with
   JavaScript off the first photograph simply stays up. */

(function () {
  var layer = document.querySelector(".me-backdrop");
  if (!layer || !("IntersectionObserver" in window)) return;

  var shots = layer.querySelectorAll(".me-shot");
  var sections = document.querySelectorAll("[data-shot]");
  if (!shots.length || !sections.length) return;

  var current = -1;

  function show(i) {
    if (i === current || !shots[i]) return;
    current = i;
    for (var n = 0; n < shots.length; n++) {
      shots[n].classList.toggle("is-on", n === i);
    }
  }

  // The band is the middle 10% of the viewport: a section becomes "the" section
  // only once it is genuinely what you are looking at.
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(parseInt(entry.target.dataset.shot, 10) || 0);
        }
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
})();
