/*
 * Swasth exercise figure: a JavaScript port of the app's Flutter painter
 * (swasth-app: lib/features/exercise/presentation/figure/). The keyframes are
 * copied from figure_animations.dart, so the website shows the same moves as
 * the app.
 *
 * Angles are in degrees. Limbs: 0 = straight down, 90 = forward (right).
 * Body (torso, head): 0 = straight up, 90 = forward.
 */
(function () {
  'use strict';

  const L = { torso: 30, shoulderAt: 27, neckToHead: 10, headR: 7.5, upperArm: 15, foreArm: 14, thigh: 22, shin: 21, foot: 6 };
  const BOX = { minX: -58, maxX: 58, minY: -100, maxY: 10 };

  const STAND = {
    hip: [0, -43], torso: 0, spine: 0, head: 0, shoulder: [0, 0],
    uaN: 4, laN: 4, uaF: -4, laF: -4,
    thN: 0, shN: 0, ftN: 90, thF: 0, shF: 0, ftF: 90,
    handN: null, handF: null, footN: null, footF: null, breath: 0,
  };
  const STAND_FRONT = Object.assign({}, STAND, { uaN: 10, laN: 6, uaF: -10, laF: -6, thN: 3, thF: -3, ftN: 70, ftF: -70 });

  const stand = (o) => Object.assign({}, STAND, o);
  const front = (o) => Object.assign({}, STAND_FRONT, o);
  const key = (pose, ms, hold) => ({ pose, ms: ms || 600, hold: hold || 0 });
  const leanHip = (deg) => {
    const r = (deg * Math.PI) / 180;
    return [42.8 * Math.sin(r), -42.8 * Math.cos(r)];
  };

  const ANIMS = {
    run: {
      label: 'Running',
      keys: [
        key(stand({ hip: [0, -41], torso: 10, head: 8, thN: 32, shN: 8, thF: -22, shF: -75, ftF: 40, uaN: -40, laN: 45, uaF: 40, laF: 130 }), 210),
        key(stand({ hip: [0, -44], torso: 10, head: 8, thN: 0, shN: -15, thF: 45, shF: -45, uaN: 0, laN: 85, uaF: 0, laF: 85 }), 210),
        key(stand({ hip: [0, -41], torso: 10, head: 8, thF: 32, shF: 8, thN: -22, shN: -75, ftN: 40, uaF: -40, laF: 45, uaN: 40, laN: 130 }), 210),
        key(stand({ hip: [0, -44], torso: 10, head: 8, thF: 0, shF: -15, thN: 45, shN: -45, uaN: 0, laN: 85, uaF: 0, laF: 85 }), 210),
      ],
    },
    walk: {
      label: 'Brisk walking',
      keys: [
        key(stand({ hip: [0, -42], torso: 3, thN: 22, shN: 12, thF: -18, shF: -20, uaN: -22, laN: -10, uaF: 22, laF: 40 }), 420),
        key(stand({ hip: [0, -43], torso: 3, thN: 0, shN: 0, thF: 10, shF: -30, uaN: 0, laN: 10, uaF: 0, laF: 10 }), 420),
        key(stand({ hip: [0, -42], torso: 3, thF: 22, shF: 12, thN: -18, shN: -20, uaF: -22, laF: -10, uaN: 22, laN: 40 }), 420),
        key(stand({ hip: [0, -43], torso: 3, thF: 0, shF: 0, thN: 10, shN: -30, uaN: 0, laN: 10, uaF: 0, laF: 10 }), 420),
      ],
    },
    march: {
      label: 'March in place',
      keys: [
        key(stand({ thN: 70, shN: -10, uaN: -30, laN: 40, uaF: 30, laF: 110 }), 450),
        key(stand({}), 350),
        key(stand({ thF: 70, shF: -10, uaF: -30, laF: 40, uaN: 30, laN: 110 }), 450),
        key(stand({}), 350),
      ],
    },
    squat: {
      label: 'Squat',
      still: 1,
      keys: [
        key(stand({ hip: [0, -42.6], footN: [2, 0], footF: [0, 0], uaN: 15, laN: 20, uaF: 10, laF: 15 }), 900, 200),
        key(stand({ hip: [-11, -26], torso: 38, head: 22, footN: [2, 0], footF: [0, 0], uaN: 88, laN: 88, uaF: 85, laF: 85 }), 1100, 300),
      ],
    },
    armCircles: {
      label: 'Arm circles',
      front: true,
      keys: [
        key(front({ uaN: 88, laN: 88, uaF: -88, laF: -88 }), 300),
        key(front({ uaN: 96, laN: 100, uaF: -96, laF: -100 }), 300),
        key(front({ uaN: 92, laN: 92, uaF: -92, laF: -92, shoulder: [0, -1.5] }), 300),
        key(front({ uaN: 84, laN: 80, uaF: -84, laF: -80 }), 300),
      ],
    },
    lunge: {
      label: 'Lunge',
      still: 1,
      keys: [
        key(stand({ hip: [0, -41], footN: [16, 0], footF: [-16, 0], uaN: 0, laN: 10, uaF: 0, laF: 10 }), 900, 200),
        key(stand({ hip: [-1, -27], footN: [16, 0], footF: [-16, 0], ftF: 60, uaN: 0, laN: 10, uaF: 0, laF: 10 }), 1100, 500),
      ],
    },
    highKnees: {
      label: 'High knees',
      keys: [
        key(stand({ hip: [0, -44], torso: 4, thN: 100, shN: 5, uaN: -40, laN: 50, uaF: 40, laF: 130 }), 300),
        key(stand({ hip: [0, -42], torso: 4, uaN: 0, laN: 80, uaF: 0, laF: 80 }), 220),
        key(stand({ hip: [0, -44], torso: 4, thF: 100, shF: 5, uaF: -40, laF: 50, uaN: 40, laN: 130 }), 300),
        key(stand({ hip: [0, -42], torso: 4, uaN: 0, laN: 80, uaF: 0, laF: 80 }), 220),
      ],
    },
    hipCircles: {
      label: 'Hip circles',
      front: true,
      keys: [
        key(front({ hip: [4, -43], torso: -5, uaN: 35, laN: -40, uaF: -35, laF: 40 }), 500),
        key(front({ hip: [0, -41.5], uaN: 35, laN: -40, uaF: -35, laF: 40 }), 500),
        key(front({ hip: [-4, -43], torso: 5, uaN: 35, laN: -40, uaF: -35, laF: 40 }), 500),
        key(front({ hip: [0, -43.5], uaN: 35, laN: -40, uaF: -35, laF: 40 }), 500),
      ],
    },
    wallPushup: {
      label: 'Wall push-up',
      still: 1,
      props: [{ kind: 'wall', x: 50 }],
      keys: [
        key(stand({ hip: leanHip(24), torso: 24, head: 26, footN: [0, 0], footF: [2, 0], handN: [49, -62], handF: [49, -60] }), 900, 200),
        key(stand({ hip: leanHip(33), torso: 33, head: 35, footN: [0, 0], footF: [2, 0], handN: [49, -62], handF: [49, -60] }), 900, 200),
      ],
    },
  };

  // ---------------------------------------------------------------- maths
  const lerpN = (a, b, t) => a + (b - a) * t;
  const lerpP = (a, b, t) => [lerpN(a[0], b[0], t), lerpN(a[1], b[1], t)];
  const lerpOpt = (a, b, t) => (a && b ? lerpP(a, b, t) : t < 0.5 ? a : b);
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  function lerpPose(a, b, t) {
    const out = {};
    for (const k of Object.keys(STAND)) {
      if (k === 'hip' || k === 'shoulder') out[k] = lerpP(a[k], b[k], t);
      else if (k.startsWith('hand') || k.startsWith('foot')) out[k] = lerpOpt(a[k], b[k], t);
      else out[k] = lerpN(a[k], b[k], t);
    }
    return out;
  }

  function duration(anim) {
    return anim.keys.reduce((s, k) => s + k.ms + k.hold, 0);
  }

  function poseAt(anim, ms) {
    const keys = anim.keys;
    if (keys.length === 1) return keys[0].pose;
    let t = ms % duration(anim);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const prev = keys[(i - 1 + keys.length) % keys.length].pose;
      if (t < k.ms) return lerpPose(prev, k.pose, ease(t / k.ms));
      t -= k.ms;
      if (t < k.hold) return k.pose;
      t -= k.hold;
    }
    return keys[keys.length - 1].pose;
  }

  const rad = (d) => (d * Math.PI) / 180;
  const limbDir = (d) => [Math.sin(rad(d)), Math.cos(rad(d))];
  const bodyDir = (d) => [Math.sin(rad(d)), -Math.cos(rad(d))];
  const add = (a, b, s) => [a[0] + b[0] * (s === undefined ? 1 : s), a[1] + b[1] * (s === undefined ? 1 : s)];

  // Two-bone IK: the joint bends towards `pref`.
  function solve(root, target, l1, l2, pref) {
    const dx = target[0] - root[0], dy = target[1] - root[1];
    const dist = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
    const base = Math.atan2(dy, dx);
    const a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist))));
    const at = (ang) => [root[0] + Math.cos(ang) * l1, root[1] + Math.sin(ang) * l1];
    const j1 = at(base + a), j2 = at(base - a);
    const score = (j) => (j[0] - root[0]) * pref[0] + (j[1] - root[1]) * pref[1];
    return [score(j1) >= score(j2) ? j1 : j2, [root[0] + Math.cos(base) * dist, root[1] + Math.sin(base) * dist]];
  }

  // ------------------------------------------------------------- drawing
  const COLORS = { body: '#0E7C72', far: '#7DBDB6', head: '#E8664A', bg: '#E3F3F0', prop: '#B8AFA2' };

  function draw(ctx, w, h, anim, p, opts) {
    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w / (BOX.maxX - BOX.minX), h / (BOX.maxY - BOX.minY));
    if (opts.backdrop !== false) {
      ctx.fillStyle = COLORS.bg;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(w / 2 - ((BOX.minX + BOX.maxX) / 2) * scale, h / 2 - ((BOX.minY + BOX.maxY) / 2) * scale);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Ground and props.
    ctx.strokeStyle = 'rgba(184,175,162,0.7)';
    ctx.lineWidth = 2;
    line(ctx, [-50, 1.5], [50, 1.5]);
    for (const pr of anim.props || []) {
      if (pr.kind === 'wall') {
        ctx.fillStyle = 'rgba(184,175,162,0.55)';
        ctx.fillRect(pr.x, -96, 6, 97.5);
      }
    }

    const isFront = !!anim.front;
    const elbowPref = anim.elbowPref || [0, 1];
    const kneePref = anim.kneePref || [1, 0];
    const tDir = bodyDir(p.torso);
    const neck = add(p.hip, tDir, L.torso);
    const shoulderBase = add(add(p.hip, tDir, L.shoulderAt), p.shoulder);
    const headC = add(neck, bodyDir(p.head), L.neckToHead);
    const across = [Math.cos(rad(p.torso)), Math.sin(rad(p.torso))];
    const shN = isFront ? add(shoulderBase, across, 8) : shoulderBase;
    const shF = isFront ? add(shoulderBase, across, -8) : shoulderBase;
    const hipN = isFront ? add(p.hip, across, 4.5) : p.hip;
    const hipF = isFront ? add(p.hip, across, -4.5) : p.hip;

    const farColor = isFront ? COLORS.body : COLORS.far;

    function arm(root, ua, la, hand, color) {
      let elbow, wrist;
      if (hand) [elbow, wrist] = solve(root, hand, L.upperArm, L.foreArm, elbowPref);
      else {
        elbow = add(root, limbDir(ua), L.upperArm);
        wrist = add(elbow, limbDir(la), L.foreArm);
      }
      stroke(ctx, color, 6.5, [root, elbow, wrist]);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(wrist[0], wrist[1], 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    function leg(root, th, sh, ft, foot, color) {
      let knee, ankle;
      if (foot) [knee, ankle] = solve(root, foot, L.thigh, L.shin, kneePref);
      else {
        knee = add(root, limbDir(th), L.thigh);
        ankle = add(knee, limbDir(sh), L.shin);
      }
      const toe = add(ankle, limbDir(ft), isFront ? 3.5 : L.foot);
      stroke(ctx, color, 6.5, [root, knee, ankle, toe]);
    }

    leg(hipF, p.thF, p.shF, p.ftF, p.footF, farColor);
    arm(shF, p.uaF, p.laF, p.handF, farColor);

    // Torso, slightly curved by `spine`.
    const mid = [(p.hip[0] + neck[0]) / 2, (p.hip[1] + neck[1]) / 2];
    const ctrl = add(mid, [-tDir[1], tDir[0]], p.spine * 9);
    ctx.strokeStyle = COLORS.body;
    ctx.lineWidth = isFront ? 12 : 10;
    ctx.beginPath();
    ctx.moveTo(p.hip[0], p.hip[1]);
    ctx.quadraticCurveTo(ctrl[0], ctrl[1], neck[0], neck[1]);
    ctx.stroke();
    if (isFront) {
      stroke(ctx, COLORS.body, 7, [shN, shF]);
      stroke(ctx, COLORS.body, 8, [hipN, hipF]);
    }

    stroke(ctx, COLORS.body, 5, [neck, headC]);
    ctx.fillStyle = COLORS.head;
    ctx.beginPath();
    ctx.arc(headC[0], headC[1], L.headR, 0, Math.PI * 2);
    ctx.fill();

    leg(hipN, p.thN, p.shN, p.ftN, p.footN, COLORS.body);
    arm(shN, p.uaN, p.laN, p.handN, COLORS.body);
    ctx.restore();
  }

  function line(ctx, a, b) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  function stroke(ctx, color, width, pts) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  // --------------------------------------------------------- the widget
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /**
   * <canvas data-figure="run"> plays one move.
   * <canvas data-figure="run,squat,march" data-label="#id"> cycles through
   * several, writing the current name into the element `data-label` points at.
   */
  function mount(canvas) {
    const names = canvas.dataset.figure.split(',').map((s) => s.trim()).filter((n) => ANIMS[n]);
    if (!names.length) return;
    const label = canvas.dataset.label ? document.querySelector(canvas.dataset.label) : null;
    const backdrop = canvas.dataset.backdrop !== 'false';
    const ctx = canvas.getContext('2d');
    let index = 0, started = performance.now(), visible = true, raf = 0;
    const cycleMs = Number(canvas.dataset.cycle || 4200);

    function size() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return r;
    }
    let rect = size();
    new ResizeObserver(() => { rect = size(); render(performance.now()); }).observe(canvas);

    function setLabel() {
      if (!label) return;
      label.classList.remove('swap');
      void label.offsetWidth; // restart the CSS animation
      label.textContent = ANIMS[names[index]].label;
      label.classList.add('swap');
    }
    setLabel();

    function render(now) {
      const anim = ANIMS[names[index]];
      const p = reduceMotion.matches ? anim.keys[anim.still || 0].pose : poseAt(anim, now - started);
      draw(ctx, rect.width, rect.height, anim, p, { backdrop });
    }

    function frame(now) {
      raf = 0;
      if (names.length > 1 && now - started > cycleMs) {
        index = (index + 1) % names.length;
        started = now;
        setLabel();
      }
      render(now);
      if (visible && !reduceMotion.matches) raf = requestAnimationFrame(frame);
    }

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(canvas);
    reduceMotion.addEventListener('change', () => { if (!raf) raf = requestAnimationFrame(frame); });
    raf = requestAnimationFrame(frame);
  }

  window.SwasthFigure = { mount, names: Object.keys(ANIMS) };
  document.querySelectorAll('canvas[data-figure]').forEach(mount);
})();
