/* <nav-graph layout="radial|tree|constellation" grid> — draggable, physics-y site map.
   Dot + label under it, hairline connectors, on an optional dotted field.
   Light DOM so the design-system stylesheet applies. */
(function () {
  var TONE = {
    accent: { dot: 'var(--color-accent, #c67139)', hub: 'var(--color-accent-600, #b2622d)', ink: 'var(--color-accent-800, #643312)' },
    accent2: { dot: 'var(--color-accent-2-400, #aebf92)', hub: 'var(--color-accent-2-600, #728157)', ink: 'var(--color-accent-2-800, #3d472b)' },
    neutral: { dot: 'var(--color-neutral-500, #a19786)', hub: 'var(--color-neutral-700, #645c50)', ink: 'var(--color-neutral-900, #2e2b25)' }
  };

  var HUBS = [
    { id: 'research', label: 'Research', href: '/research/', tone: 'accent2' },
    { id: 'talks', label: 'Talks', href: '/talks/', tone: 'accent' },
    { id: 'outreach', label: 'Teaching & Notes', href: '/teaching/', tone: 'neutral' }
  ];
  var LEAVES = [
    { id: 'thesis', hub: 'research', label: 'Yang–Mills thesis', href: '/research/#thesis' },
    { id: 'homotopy', hub: 'research', label: 'Stable homotopy', href: '/research/#projects' },
    { id: 'projects', hub: 'research', label: 'Projects', href: '/research/#projects' },
    { id: 'talking', hub: 'talks', label: 'Talking Physics', href: '/talks/' },
    { id: 'about', hub: 'talks', label: 'About me', href: '/#about' },
    { id: 'contact', hub: 'talks', label: 'Contact', href: '/#contact' },
    { id: 'mentoring', hub: 'outreach', label: 'Mentoring', href: '/teaching/#mentoring' },
    { id: 'writing', hub: 'outreach', label: 'Notes & writing', href: '/teaching/#notes' },
    { id: 'cv', hub: 'outreach', label: 'CV', href: '/cv/' }
  ];

  /* curated relative scatter — deterministic, deliberately uneven */
  var SCATTER = {
    me: [0.44, 0.50],
    home: [0.23, 0.26], about: [0.10, 0.46], interests: [0.36, 0.13], contact: [0.09, 0.14],
    research: [0.68, 0.67], thesis: [0.87, 0.79], homotopy: [0.56, 0.87], tqft: [0.86, 0.56],
    outreach: [0.74, 0.27], mentoring: [0.91, 0.16], writing: [0.60, 0.16], cv: [0.94, 0.40]
  };

  function anchors(layout, W, H) {
    var a = {}, j, S = Math.min(W, H);
    if (layout === 'tree') {
      a.me = [W * 0.11, H * 0.5];
      var order = { home: [], research: [], outreach: [] };
      LEAVES.forEach(function (l) { order[l.hub].push(l); });
      var row = 0, total = LEAVES.length;
      HUBS.forEach(function (h, hi) {
        var kids = order[h.id];
        var mid = row + (kids.length - 1) / 2;
        a[h.id] = [W * 0.40, H * (0.10 + 0.80 * (mid / (total - 1)))];
        kids.forEach(function (l) {
          a[l.id] = [W * 0.755, H * (0.10 + 0.80 * (row / (total - 1)))];
          row++;
        });
        if (hi < 2) row += 0.25;
      });
      return a;
    }
    if (layout === 'constellation') {
      Object.keys(SCATTER).forEach(function (k) { a[k] = [SCATTER[k][0] * W, SCATTER[k][1] * H]; });
      return a;
    }
    a.me = [W * 0.5, H * 0.5];
    var base = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
    var R1 = S * 0.235, R2 = S * 0.255;
    HUBS.forEach(function (h, hi) {
      var ang = base[hi];
      a[h.id] = [W * 0.5 + Math.cos(ang) * R1 * (W / S) * 0.92, H * 0.5 + Math.sin(ang) * R1];
      var kids = LEAVES.filter(function (l) { return l.hub === h.id; });
      for (j = 0; j < kids.length; j++) {
        var t = kids.length === 1 ? 0 : (j / (kids.length - 1)) - 0.5;
        var la = ang + t * 1.16;
        a[kids[j].id] = [a[h.id][0] + Math.cos(la) * R2 * (W / S) * 0.95, a[h.id][1] + Math.sin(la) * R2];
      }
    });
    return a;
  }

  var SVGNS = 'http://www.w3.org/2000/svg';

  if (!document.getElementById('nav-graph-base-css')) {
    var st = document.createElement('style');
    st.id = 'nav-graph-base-css';
    st.textContent =
      'nav-graph{display:block;position:relative;width:100%;touch-action:none;user-select:none}' +
      'nav-graph[grid]{background-image:radial-gradient(circle,color-mix(in srgb,var(--color-neutral-500,#a19786) 42%,transparent) 1px,transparent 1px);background-size:26px 26px}' +
      '.ng-node{position:absolute;left:0;top:0;width:0;height:0;cursor:grab;text-decoration:none;will-change:transform}' +
      '.ng-dot{position:absolute;left:0;top:0;border-radius:999px;transform:translate(-50%,-50%);transition:transform .18s ease,box-shadow .18s ease}' +
      '.ng-label{position:absolute;left:0;transform:translateX(-50%);white-space:nowrap;text-align:center;line-height:1.25;transition:color .18s ease}' +
      '.ng-node:focus-visible{outline:none}.ng-node:focus-visible .ng-dot{outline:2px solid var(--color-accent,#c67139);outline-offset:3px}';
    (document.head || document.documentElement).appendChild(st);
  }

  class NavGraph extends HTMLElement {
    static get observedAttributes() { return ['layout']; }
    attributeChangedCallback(n, o, v) {
      if (n === 'layout' && this._built && v && v !== this.layoutName) { this.layoutName = v; this.relayout(); }
    }
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      var self = this;

      var svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.style.position = 'absolute';
      svg.style.inset = '0';
      svg.style.overflow = 'visible';
      svg.style.pointerEvents = 'none';
      this.appendChild(svg);

      this.nodes = [];
      this.edges = [];
      var byId = {};

      var mk = function (spec, kind) {
        var tone = TONE[spec.tone || 'neutral'];
        var isC = kind === 'center', isH = kind === 'hub';
        var size = isC ? 30 : (isH ? 20 : 13);
        var el = document.createElement('a');
        el.className = 'ng-node';
        el.href = spec.href;
        var dot = document.createElement('span');
        dot.className = 'ng-dot';
        Object.assign(dot.style, {
          width: size + 'px', height: size + 'px',
          background: isC ? 'var(--color-accent, #c67139)' : (isH ? tone.hub : tone.dot),
          boxShadow: isC ? '0 0 0 6px color-mix(in srgb, var(--color-accent,#c67139) 18%, transparent)' : 'none'
        });
        var lab = document.createElement('span');
        lab.className = 'ng-label';
        lab.textContent = spec.label;
        Object.assign(lab.style, {
          top: (size / 2 + 9) + 'px',
          fontFamily: isC ? 'var(--font-heading, serif)' : 'var(--font-body, system-ui)',
          fontWeight: isC ? '400' : (isH ? '700' : '500'),
          fontSize: isC ? '20px' : (isH ? '14px' : '12.5px'),
          letterSpacing: isH ? '.03em' : '0',
          color: isC ? 'var(--color-text, #201e1d)' : tone.ink
        });
        el.appendChild(dot); el.appendChild(lab);
        self.appendChild(el);
        return { el: el, dot: dot, lab: lab, size: size };
      };

      var push = function (spec, kind) {
        var v = mk(spec, kind);
        var n = { id: spec.id, kind: kind, el: v.el, dot: v.dot, lab: v.lab, size: v.size,
          x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, rx: 44, ry: 30 };
        self.nodes.push(n); byId[spec.id] = n; return n;
      };
      push({ id: 'me', label: this.getAttribute('center') || 'Abhiram Srinivas', href: '/', tone: 'accent' }, 'center');
      HUBS.forEach(function (h) { push(h, 'hub'); });
      LEAVES.forEach(function (l) {
        var tone = HUBS.filter(function (h) { return h.id === l.hub; })[0].tone;
        push({ id: l.id, label: l.label, href: l.href, tone: tone }, 'leaf');
      });

      var addEdge = function (a, b, tone, strong) {
        var ln = document.createElementNS(SVGNS, 'line');
        ln.setAttribute('stroke', TONE[tone].hub);
        ln.setAttribute('stroke-width', strong ? '1.6' : '1.1');
        ln.setAttribute('stroke-linecap', 'round');
        ln.setAttribute('opacity', strong ? '0.45' : '0.26');
        svg.appendChild(ln);
        self.edges.push({ a: byId[a], b: byId[b], el: ln, strong: !!strong });
      };
      HUBS.forEach(function (h) { addEdge('me', h.id, h.tone, true); });
      LEAVES.forEach(function (l) {
        addEdge(l.hub, l.id, HUBS.filter(function (h) { return h.id === l.hub; })[0].tone, false);
      });

      this.layoutName = this.getAttribute('layout') || 'constellation';
      this._seeded = false;
      requestAnimationFrame(function () {
        self.nodes.forEach(function (n) {
          n.rx = Math.max(38, n.lab.offsetWidth / 2 + 16);
          n.ry = n.kind === 'center' ? 40 : 30;
        });
      });
      this._ro = new ResizeObserver(function () { self.relayout(); });
      this._ro.observe(this);
      this.relayout();
      this.wire();
      this._raf = requestAnimationFrame(function tick() { self.step(); self._raf = requestAnimationFrame(tick); });
    }

    disconnectedCallback() { cancelAnimationFrame(this._raf); if (this._ro) this._ro.disconnect(); }

    relayout() {
      var W = this.clientWidth, H = this.clientHeight;
      if (!W || !H) { this._W = 0; return; }
      var a = anchors(this.layoutName, W, H);
      var seeded = this._seeded, self = this;
      this.nodes.forEach(function (n) {
        var p = a[n.id] || [W / 2, H / 2];
        var padX = Math.min(n.rx, W * 0.2), padY = 26;
        n.ax = Math.max(padX, Math.min(W - padX, p[0]));
        n.ay = Math.max(padY, Math.min(H - padY - 22, p[1]));
        if (!seeded) {
          n.x = W / 2 + (n.ax - W / 2) * 0.4;
          n.y = H / 2 + (n.ay - H / 2) * 0.4;
        }
      });
      this._seeded = true;
      this._W = W; this._H = H;
      void self;
    }

    wire() {
      var self = this;
      this.nodes.forEach(function (n) {
        n.el.addEventListener('pointerenter', function () {
          n.hot = true;
          n.dot.style.transform = 'translate(-50%,-50%) scale(1.55)';
          n.lab.style.color = 'var(--color-accent-700, #8c491a)';
          self.edges.forEach(function (e) {
            var on = e.a === n || e.b === n;
            e.el.setAttribute('opacity', on ? '0.9' : '0.1');
            e.el.setAttribute('stroke-width', on ? '2' : '1');
          });
        });
        n.el.addEventListener('pointerleave', function () {
          n.hot = false;
          n.dot.style.transform = 'translate(-50%,-50%)';
          n.lab.style.color = '';
          n.lab.style.color = n.el.dataset.ink || '';
          self.edges.forEach(function (e) {
            e.el.setAttribute('opacity', e.strong ? '0.45' : '0.26');
            e.el.setAttribute('stroke-width', e.strong ? '1.6' : '1.1');
          });
        });
        n.el.addEventListener('pointerdown', function (ev) {
          ev.preventDefault();
          n.el.setPointerCapture(ev.pointerId);
          var r = self.getBoundingClientRect();
          n.drag = true; n.moved = 0;
          n.ox = n.x - (ev.clientX - r.left); n.oy = n.y - (ev.clientY - r.top);
          n.el.style.cursor = 'grabbing'; n.el.style.zIndex = '5';
        });
        n.el.addEventListener('pointermove', function (ev) {
          if (!n.drag) return;
          var r = self.getBoundingClientRect();
          var nx = ev.clientX - r.left + n.ox, ny = ev.clientY - r.top + n.oy;
          n.moved += Math.abs(nx - n.x) + Math.abs(ny - n.y);
          n.vx = (nx - n.x) * 0.5; n.vy = (ny - n.y) * 0.5;
          n.x = nx; n.y = ny;
        });
        var up = function (ev) {
          if (!n.drag) return;
          n.drag = false;
          n.el.style.cursor = 'grab'; n.el.style.zIndex = '';
          if (n.moved > 6 && ev.type === 'pointerup') { n._sup = true; setTimeout(function () { n._sup = false; }, 0); }
        };
        n.el.addEventListener('pointerup', up);
        n.el.addEventListener('pointercancel', up);
        n.el.addEventListener('click', function (ev) { if (n._sup) ev.preventDefault(); });
      });
    }

    step() {
      var W = this._W, H = this._H, ns = this.nodes, i, j;
      if (!W) return;
      for (i = 0; i < ns.length; i++) {
        var n = ns[i];
        if (n.drag) continue;
        n.vx += (n.ax - n.x) * 0.013;
        n.vy += (n.ay - n.y) * 0.013;
      }
      for (i = 0; i < ns.length; i++) {
        for (j = i + 1; j < ns.length; j++) {
          var a = ns[i], b = ns[j];
          var rx = a.rx + b.rx, ry = a.ry + b.ry;
          var dx = b.x - a.x, dy = b.y - a.y;
          var ux = dx / rx, uy = dy / ry, d2 = ux * ux + uy * uy;
          if (d2 < 1 && d2 > 0.0001) {
            var d = Math.sqrt(d2), f = (1 - d) * 0.30;
            if (!a.drag) { a.vx -= ux / d * f * rx * 0.25; a.vy -= uy / d * f * ry * 0.25; }
            if (!b.drag) { b.vx += ux / d * f * rx * 0.25; b.vy += uy / d * f * ry * 0.25; }
          }
        }
      }
      for (i = 0; i < ns.length; i++) {
        var m = ns[i];
        if (!m.drag) { m.vx *= 0.88; m.vy *= 0.88; m.x += m.vx; m.y += m.vy; }
        var pX = Math.min(m.rx, W * 0.22), pT = m.size / 2 + 6, pB = m.size / 2 + 26;
        m.x = Math.max(pX, Math.min(W - pX, m.x));
        m.y = Math.max(pT, Math.min(H - pB, m.y));
        m.el.style.transform = 'translate(' + (m.x | 0) + 'px,' + (m.y | 0) + 'px)';
      }
      for (i = 0; i < this.edges.length; i++) {
        var e = this.edges[i];
        e.el.setAttribute('x1', e.a.x); e.el.setAttribute('y1', e.a.y);
        e.el.setAttribute('x2', e.b.x); e.el.setAttribute('y2', e.b.y);
      }
    }
  }
  if (!customElements.get('nav-graph')) customElements.define('nav-graph', NavGraph);
})();
