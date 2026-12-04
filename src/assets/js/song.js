/* The song attached to a note.

   Deliberately opt-in: there is no autoplay path here at all. The markup ships
   a paused <audio preload="none">, so nothing is fetched until someone presses
   the button, and nobody reading at a desk gets ambushed by music.

   Only one track plays at a time, across every player on the page. */
(function () {
  var players = Array.prototype.slice.call(document.querySelectorAll("[data-song]"));
  if (!players.length) return;

  var PLAY = "▶";
  var PAUSE = "❚❚";

  function render(fig, playing) {
    var icon = fig.querySelector("[data-play-icon]");
    var btn = fig.querySelector("[data-play]");
    if (playing) fig.setAttribute("data-playing", "");
    else fig.removeAttribute("data-playing");
    if (icon) icon.innerHTML = playing ? PAUSE : PLAY;
    if (btn) btn.setAttribute("aria-label",
      (playing ? "Pause" : "Play") + " the song attached to this note");
  }

  players.forEach(function (fig) {
    var audio = fig.querySelector("audio");
    var btn = fig.querySelector("[data-play]");
    if (!audio || !btn) return;

    btn.addEventListener("click", function () {
      if (audio.paused) {
        players.forEach(function (other) {
          if (other !== fig) {
            var a = other.querySelector("audio");
            if (a && !a.paused) { a.pause(); render(other, false); }
          }
        });
        /* play() rejects if the browser blocks it; leave the button showing
           its real state rather than lying about what is happening. */
        var p = audio.play();
        if (p && p.catch) p.catch(function () { render(fig, false); });
        render(fig, true);
      } else {
        audio.pause();
        render(fig, false);
      }
    });

    audio.addEventListener("ended", function () { render(fig, false); });
    audio.addEventListener("pause", function () { render(fig, false); });
    audio.addEventListener("play", function () { render(fig, true); });
  });
})();
