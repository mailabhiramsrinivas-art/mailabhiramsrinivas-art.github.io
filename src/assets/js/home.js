/* Home page behaviour: the scroll-driven stepper.

   The markup is complete and readable without this file — every step's detail
   is in the DOM, and the CSS collapses all but the selected one. All this does
   is turn scroll position inside .stepper-scroll into a selected index, and
   let a click on a step jump there. Below 900px the layout stops pinning and
   this bails out, so the steps read as a plain stacked list. */
(function () {
  var MQ = window.matchMedia('(min-width: 901px)');
  var scroller = document.querySelector('.stepper-scroll');
  if (!scroller) return;

  var steps = Array.prototype.slice.call(scroller.querySelectorAll('.step'));
  var figs = Array.prototype.slice.call(scroller.querySelectorAll('.step-fig'));
  if (!steps.length) return;

  var current = -1;

  function select(i) {
    if (i === current) return;
    current = i;
    steps.forEach(function (s, n) { s.setAttribute('aria-selected', String(n === i)); });
    figs.forEach(function (f, n) {
      if (n === i) f.setAttribute('data-active', '');
      else f.removeAttribute('data-active');
    });
  }

  /* Progress through the scroll box, mapped onto the steps. The pinned panel
     is one viewport tall, so the travel available is height minus that. */
  function onScroll() {
    if (!MQ.matches) return;
    var box = scroller.getBoundingClientRect();
    var travel = scroller.offsetHeight - window.innerHeight;
    if (travel <= 0) return select(0);
    var p = Math.min(Math.max(-box.top / travel, 0), 1);
    /* Nudged off the exact boundaries so the first and last steps each get a
       comfortable dwell rather than flicking at the very edges. */
    select(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)));
  }

  steps.forEach(function (step, i) {
    step.addEventListener('click', function () {
      if (!MQ.matches) return;
      var travel = scroller.offsetHeight - window.innerHeight;
      var top = scroller.offsetTop + travel * ((i + 0.5) / steps.length);
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
    step.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step.click(); }
    });
  });

  function sync() {
    if (MQ.matches) { current = -1; onScroll(); }
    else { current = -1; steps.forEach(function (s) { s.removeAttribute('aria-selected'); }); }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', sync);
  MQ.addEventListener ? MQ.addEventListener('change', sync) : MQ.addListener(sync);
  sync();
})();
