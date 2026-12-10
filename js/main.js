/* Swasth website: page interactions and animations. No dependencies. */
(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const onView = (el, cb, opts) => {
    if (!el) return;
    new IntersectionObserver((entries, obs) => {
      for (const e of entries) cb(e.isIntersecting, obs, e);
    }, opts || { threshold: 0.3 }).observe(el);
  };

  // ------------------------------------------------------------- nav
  const nav = $('.nav');
  const toggle = $('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.nav-links a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the menu link of the section on screen.
  const links = new Map($$('.nav-links a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
  for (const id of links.keys()) {
    const sec = document.getElementById(id);
    if (!sec || id === 'download') continue;
    onView(sec, (inView) => {
      if (!inView) return;
      links.forEach((a) => a.classList.remove('active'));
      links.get(id).classList.add('active');
    }, { rootMargin: '-45% 0px -50% 0px' });
  }

  // ---------------------------------------------------------- reveal
  const revealObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      revealObs.unobserve(e.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  // Stagger siblings so cards in a grid come in one after another.
  $$('.reveal').forEach((el) => {
    const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 80}ms`;
    revealObs.observe(el);
  });

  // --------------------------------------------------------- counters
  $$('[data-count]').forEach((el) => onView(el, (inView, obs) => {
    if (!inView) return;
    obs.disconnect();
    const end = Number(el.dataset.count), suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.6 }));

  // ------------------------------------- hero phone: a living Today screen
  (function heroPhone() {
    const toast = $('#toast'), dose = $('#dose'), greet = $('[data-greet]');
    const glasses = $$('#glasses i'), water = $('#water');
    const steps = $('#steps'), ring = $('#stepsRing');
    if (!toast) return;
    const greetings = ['Good morning, Asha', 'सुप्रभात, आशा', 'સુપ્રભાત, આશા', 'शुभ सकाळ, आशा'];
    const RING = 113.1, GOAL = 5000;
    let cycle = 0, timers = [];

    const setWater = (n) => {
      glasses.forEach((g, i) => g.classList.toggle('full', i < n));
      water.textContent = n;
    };
    const setSteps = (n) => {
      steps.textContent = n.toLocaleString('en-IN');
      ring.style.strokeDashoffset = String(RING * (1 - Math.min(n / GOAL, 1)));
    };
    const countSteps = (from, to) => {
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / 1200);
        setSteps(Math.round(from + (to - from) * t));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    function reset() {
      dose.classList.remove('done');
      setWater(4);
      setSteps(3240);
      greet.style.opacity = 0;
      setTimeout(() => {
        greet.textContent = greetings[cycle % greetings.length];
        greet.style.opacity = 1;
      }, 300);
    }

    function play() {
      timers.forEach(clearTimeout);
      reset();
      const at = (ms, fn) => timers.push(setTimeout(fn, ms));
      at(1000, () => toast.classList.add('show'));
      at(2700, () => { toast.classList.remove('show'); dose.classList.add('done'); });
      at(3600, () => setWater(5));
      at(4300, () => countSteps(3240, 4180));
      at(6200, () => setWater(6));
      at(9000, () => { cycle++; play(); });
    }

    if (reduce) {
      dose.classList.add('done');
      setWater(6);
      setSteps(4180);
      return;
    }
    let running = false;
    onView($('.hero .phone'), (inView) => {
      if (inView && !running) { running = true; play(); }
      if (!inView && running) { running = false; timers.forEach(clearTimeout); toast.classList.remove('show'); }
    }, { threshold: 0.2 });
  })();

  // ------------------------------------------------ family alert flow
  (function familyFlow() {
    const flow = $('.flow');
    if (!flow) return;
    if (reduce) { flow.classList.add('run'); return; }
    let loop = 0;
    onView(flow, (inView) => {
      clearInterval(loop);
      if (!inView) return;
      flow.classList.add('run');
      loop = setInterval(() => {
        flow.classList.remove('run');
        setTimeout(() => flow.classList.add('run'), 700);
      }, 7000);
    }, { threshold: 0.4 });
  })();

  // ---------------------------------------------------- languages
  (function languages() {
    const hello = $('#hello');
    if (!hello) return;
    const words = [
      ['en', 'Good morning'],
      ['hi', 'सुप्रभात'],
      ['gu', 'સુપ્રભાત'],
      ['mr', 'शुभ सकाळ'],
    ];
    const pills = $$('.lang-pills .pill');
    let i = 0, timer = 0;
    const show = () => {
      const [lang, word] = words[i];
      hello.classList.remove('swap');
      void hello.offsetWidth;
      hello.textContent = word;
      hello.lang = lang;
      hello.classList.add('swap');
      pills.forEach((p) => p.classList.toggle('on', p.dataset.lang === lang));
    };
    show();
    pills.forEach((p, idx) => p.addEventListener('mouseenter', () => { i = idx; show(); }));
    if (reduce) return;
    onView(hello, (inView) => {
      clearInterval(timer);
      if (inView) timer = setInterval(() => { i = (i + 1) % words.length; show(); }, 2200);
    }, { threshold: 0.5 });
  })();

  // --------------------------------------------------- Turf map game
  (function turf() {
    const canvas = $('#turfCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const counter = $('#tiles');
    const SQ3 = Math.sqrt(3);
    // A walking loop through the "neighbourhood", in 0..1 coordinates.
    const ROUTE = [[.16, .78], [.16, .46], [.30, .30], [.52, .30], [.66, .18], [.84, .26], [.84, .52], [.66, .62], [.60, .80], [.38, .84], [.16, .78]];
    const ROADS = [
      [[0, .46], [1, .46]], [[0, .78], [1, .82]], [[.16, 0], [.16, 1]], [[.52, 0], [.52, 1]],
      [[.84, 0], [.84, 1]], [[.30, .30], [.84, .26]], [[.66, .18], [.66, 1]], [[0, .18], [1, .14]],
    ];
    let W = 0, H = 0, R = 20, cells = new Map(), routeLen = 0, segs = [];
    let t0 = performance.now(), visible = false, raf = 0, claimed = 0;

    const hash = (q, r) => {
      let h = (q * 374761393 + r * 668265263) | 0;
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const center = (q, r) => [R * SQ3 * (q + r / 2), R * 1.5 * r];
    function pixelToHex(x, y) {
      const qf = (SQ3 / 3 * x - y / 3) / R, rf = (2 / 3 * y) / R, sf = -qf - rf;
      let q = Math.round(qf), r = Math.round(rf);
      const s = Math.round(sf);
      const dq = Math.abs(q - qf), dr = Math.abs(r - rf), ds = Math.abs(s - sf);
      if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
      return [q, r];
    }

    function layout() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(14, W / 17);
      cells = new Map();
      for (let r = -1; r * R * 1.5 < H + R * 2; r++) {
        for (let q = -Math.ceil(r / 2) - 1; R * SQ3 * (q + r / 2) < W + R * 2; q++) {
          const v = hash(q, r);
          cells.set(q + ',' + r, { q, r, state: v < 0.09 ? 'others' : v < 0.19 ? 'free' : 'empty', claimAt: 0 });
        }
      }
      segs = [];
      routeLen = 0;
      for (let i = 1; i < ROUTE.length; i++) {
        const a = [ROUTE[i - 1][0] * W, ROUTE[i - 1][1] * H], b = [ROUTE[i][0] * W, ROUTE[i][1] * H];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        segs.push({ a, b, len, start: routeLen });
        routeLen += len;
      }
    }

    function pointAt(d) {
      for (const s of segs) {
        if (d <= s.start + s.len) {
          const t = (d - s.start) / s.len;
          return [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
        }
      }
      return segs[segs.length - 1].b;
    }

    function hexPath(x, y, rad) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI / 180 * (60 * i - 30);
        const px = x + rad * Math.cos(ang), py = y + rad * Math.sin(ang);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    const FILL = { mine: 'rgba(61,181,160,', others: 'rgba(139,123,224,', free: 'rgba(242,169,59,' };

    function draw(now, walked) {
      ctx.clearRect(0, 0, W, H);
      // Streets.
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = Math.max(6, R * 0.5);
      for (const [a, b] of ROADS) {
        ctx.beginPath(); ctx.moveTo(a[0] * W, a[1] * H); ctx.lineTo(b[0] * W, b[1] * H); ctx.stroke();
      }
      // Tiles.
      for (const c of cells.values()) {
        const [x, y] = center(c.q, c.r);
        let state = c.state, grow = 1;
        if (c.claimAt) {
          state = 'mine';
          grow = Math.min(1, (now - c.claimAt) / 450);
        }
        hexPath(x, y, R - 1.5);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
        if (state === 'empty') continue;
        const alpha = state === 'mine' ? 0.8 : 0.3;
        hexPath(x, y, (R - 2.5) * (c.claimAt ? 0.4 + 0.6 * easeOut(grow) : 1));
        ctx.fillStyle = FILL[state] + alpha + ')';
        ctx.fill();
        if (c.claimAt && grow < 1) {
          hexPath(x, y, R * (1 + grow * 0.6));
          ctx.strokeStyle = 'rgba(61,181,160,' + (1 - grow) + ')';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      // The walked part of the route.
      if (walked > 0) {
        ctx.strokeStyle = '#7FE0CF';
        ctx.lineWidth = 3;
        ctx.setLineDash([2, 7]);
        ctx.beginPath();
        const first = pointAt(0);
        ctx.moveTo(first[0], first[1]);
        for (const s of segs) {
          if (s.start > walked) break;
          const p = s.start + s.len <= walked ? s.b : pointAt(walked);
          ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // The walker.
      const p = pointAt(walked);
      const pulse = (now / 900) % 1;
      ctx.fillStyle = 'rgba(232,102,74,' + (0.45 * (1 - pulse)) + ')';
      ctx.beginPath(); ctx.arc(p[0], p[1], 8 + pulse * 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8664A';
      ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2); ctx.fill();
    }

    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    function claimUpTo(walked, now) {
      const [x, y] = pointAt(walked);
      const [q, r] = pixelToHex(x, y);
      const c = cells.get(q + ',' + r);
      // Guarded tiles of other players can't be taken; everything else can.
      if (c && !c.claimAt && c.state !== 'others') {
        c.claimAt = now;
        claimed++;
        counter.textContent = claimed;
      }
    }

    function reset(now) {
      t0 = now;
      claimed = 0;
      counter.textContent = '0';
      for (const c of cells.values()) c.claimAt = 0;
    }

    const LOOP_MS = 14000, PAUSE_MS = 2500;
    function frame(now) {
      raf = 0;
      const t = now - t0;
      if (t > LOOP_MS + PAUSE_MS) reset(now);
      const walked = routeLen * Math.min(1, t / LOOP_MS);
      claimUpTo(walked, now);
      draw(now, walked);
      if (visible) raf = requestAnimationFrame(frame);
    }

    layout();
    new ResizeObserver(() => { layout(); reset(performance.now()); if (reduce) still(); }).observe(canvas);

    function still() {
      const now = performance.now();
      for (let d = 0; d <= routeLen; d += R / 3) claimUpTo(d, now - 1000);
      draw(now, routeLen);
    }
    if (reduce) { still(); return; }
    onView(canvas, (inView) => {
      visible = inView;
      if (inView && !raf) { reset(performance.now()); raf = requestAnimationFrame(frame); }
    }, { threshold: 0.25 });
  })();

  // --------------------------------------------------------- misc
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  $$('.store[aria-disabled="true"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
})();
