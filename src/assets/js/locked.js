/* Opens /this-is-me/. The films are published encrypted (tools/lock.mjs); the
   password never leaves this page, it only turns into the key. A right answer
   is remembered until the tab closes. */
(function () {
  "use strict";
  var root = document.querySelector("[data-locked]"); if (!root) return;
  var form = root.querySelector("form"), input = form.querySelector("input"), button = form.querySelector("button"), said = root.querySelector("[data-said]");
  var S = window.crypto && window.crypto.subtle, SLOT = "this-is-me", enc = new TextEncoder(), timer = 0, box = null;

  function tidy(s) { return s.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase(); }
  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  function get(f) { return fetch("/assets/locked/" + f, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("fetch"); return r; }); }
  function unseal(key, name, b) { return S.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12), additionalData: enc.encode(name) }, key, b.subarray(12)); }
  function aes(raw) { return S.importKey("raw", raw, "AES-GCM", false, ["decrypt"]); }
  function file(key, n) { return get(n + ".bin").then(function (r) { return r.arrayBuffer(); }).then(function (b) { return unseal(key, n, new Uint8Array(b)); }); }

  /* password → the films' key, or null */
  function unlock(word) {
    return get("lock.json").then(function (r) { return r.json(); }).then(function (lock) {
      return S.importKey("raw", enc.encode(tidy(word)), "PBKDF2", false, ["deriveKey"])
        .then(function (k) { return S.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(lock.salt), iterations: lock.rounds }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]); })
        .then(function (k) { return Promise.all(lock.keys.map(function (w) { return unseal(k, "key", bytes(w)).catch(function () { return null; }); })); })
        .then(function (r) { return r.filter(Boolean)[0] || null; });
    });
  }
  function run(src) { var s = document.createElement("script"); s.textContent = src; document.head.appendChild(s); s.remove(); }
  /* each film brings its own copy of the pen, so the two never share a stage */
  function engine(f) { f.scripts.forEach(function (n) { run(box.js[n]); }); return window.Film; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function enter(raw) {
    return aes(raw).then(function (key) { return file(key, "0").then(function (b) { box = JSON.parse(new TextDecoder().decode(b)); box.key = key; box.films.forEach(function (f) { f.engine = engine(f); f.engine.loadSet("/assets/img/notes/ann-building.webp"); }); show(); }); });
  }
  function show() {
    var want = box.films.filter(function (f) { return "#" + f.id === location.hash; })[0];
    if (want) play(want); else choose();
    window.addEventListener("hashchange", function () { location.reload(); });
  }

  function choose() {
    var page = el("div", "films"), h = el("h1", "", "This is me"), list = el("div", "films-list"), P = [], calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    h.tabIndex = -1; page.append(h, list);
    box.films.forEach(function (f) { var a = el("a", "films-card"), c = el("canvas"); a.href = "#" + f.id; c.width = 960; c.height = 540; c.setAttribute("aria-hidden", "true"); a.append(c, el("strong", "", f.title), el("span", "", f.note)); list.append(a); P.push([f.engine, c.getContext("2d")]); });
    root.replaceWith(page); h.focus({ preventScroll: true });
    /* the posters are the films themselves, a few seconds round and round */
    function draw() { var n = calm ? 1 : performance.now() / 1000; P.forEach(function (p) { if (p[0].idle) p[0].idle(p[1], n, 960, 540); else p[0].draw(p[1], 8 + n % 3.84, 960, 540); }); }
    draw(); if (!calm) timer = setInterval(function () { if (!document.hidden) draw(); }, 1000 / 12);
  }

  function play(f) {
    clearInterval(timer); var hold = el("div"), back = el("a", "film-back", "← Both films"); hold.innerHTML = f.html; back.href = "#"; var film = hold.firstElementChild, audio = film.querySelector("audio"), starts = [].slice.call(film.querySelectorAll("[data-start]"));
    film.append(back); root.replaceWith(film); document.title = document.title.replace(/^[^·]*/, f.title + " ");
    var label = starts[0].textContent; starts[0].disabled = true; starts[0].textContent = "One moment…";
    window.Film = f.engine; run(box.player);
    file(box.key, f.audio).then(function (b) { audio.src = URL.createObjectURL(new Blob([b], { type: "audio/mp4" })); starts[0].disabled = false; starts[0].textContent = label; starts[0].focus({ preventScroll: true }); })
      .catch(function () { starts[0].textContent = "The song did not load. Reload the page?"; });
  }

  function busy(on) { button.disabled = input.readOnly = on; button.textContent = on ? "Opening…" : "Open"; }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); if (button.disabled || !tidy(input.value)) return; said.textContent = ""; busy(true);
    unlock(input.value).then(function (raw) {
      if (!raw) { busy(false); said.textContent = "That’s not it."; input.select(); return; }
      try { sessionStorage.setItem(SLOT, btoa(String.fromCharCode.apply(null, new Uint8Array(raw)))); } catch (x) { /* private window: ask again next time */ }
      return enter(raw);
    }).catch(function () { busy(false); said.textContent = "Something went wrong. Try again?"; });
  });

  if (!S) { said.textContent = "This page needs a secure (https) connection."; button.disabled = true; return; }
  var kept = null; try { kept = sessionStorage.getItem(SLOT); } catch (x) { /* fine */ }
  if (kept) { busy(true); enter(bytes(kept)).catch(function () { try { sessionStorage.removeItem(SLOT); } catch (x) { /* fine */ } busy(false); }); }
})();
