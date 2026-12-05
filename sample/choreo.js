// Shared 30 s choreography (room metres). x: left(-)/right(+), z: back wall(-2.5) .. camera side(+).
// Both art styles read this so the "script" is identical.
(function (G) {
  const FPS = 30, DUR = 30;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sstep = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  // ---- kid path: waypoints [t, x, z] (Catmull-Rom) ----
  const kidLoop = [];
  for (let i = 0; i <= 8; i++) { // loop around the coffee table
    const t = 3 + i * 0.9, th = Math.PI / 2 + (i / 8) * Math.PI * 2.1;
    kidLoop.push([t, -1.3 + 1.5 * Math.cos(th), -0.55 + 0.95 * Math.sin(th)]);
  }
  const WP = [
    [-1.0, -3.3, 1.0], [0, -3.0, 0.95], [1.6, -2.0, 1.15],
    ...kidLoop,                                     // 3 .. 10.2
    [11.6, -0.2, -1.05], [12.8, -1.4, -1.15], [14.0, -2.5, -0.9], [15.2, -2.7, 0.2],       // swoop past the sofa
    [16.4, -1.3, 0.15], [17.6, 0.6, 0.3], [18.8, 1.4, -1.15], [20.0, 2.2, -1.2],        // behind the adults
    [21.2, 3.0, 0.1], [22.4, 2.2, 1.1], [23.6, 0.4, 1.3], [24.8, -1.4, 1.2],             // big zig across the front
    [26.0, -2.8, 0.6], [27.2, -2.3, -0.7], [28.4, -1.45, -1.05], [29.4, -1.3, -1.02], [31, -1.3, -1.0],
  ];
  function cr(p0, p1, p2, p3, u) {
    const u2 = u * u, u3 = u2 * u;
    return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
  }
  function kidPos(t) {
    let i = 0; while (i < WP.length - 2 && t > WP[i + 1][0]) i++;
    const a = WP[Math.max(0, i - 1)], b = WP[i], c = WP[i + 1], d = WP[Math.min(WP.length - 1, i + 2)];
    const u = clamp((t - b[0]) / (c[0] - b[0]), 0, 1);
    return [cr(a[1], b[1], c[1], d[1], u), cr(a[2], b[2], c[2], d[2], u)];
  }
  // pre-integrate distance
  const DT = 1 / 120, N = Math.ceil(33 / DT), DIST = new Float32Array(N + 1);
  { let p = kidPos(-1); let s = 0; for (let i = 1; i <= N; i++) { const q = kidPos(-1 + i * DT); s += Math.hypot(q[0] - p[0], q[1] - p[1]); DIST[i] = s; p = q; } }
  const kidDist = t => { const f = clamp((t + 1) / DT, 0, N - 1), i = Math.floor(f); return DIST[i] + (DIST[i + 1] - DIST[i]) * (f - i); };

  const blink = (t, seed) => { const v = ((t * 0.29 + seed) % 1); return v < 0.05 ? 1 : 0; };
  const talkAmt = (t, ivs, seed) => { for (const [a, b] of ivs) if (t >= a && t <= b) { const e = Math.min(sstep(a, a + .15, t), 1 - sstep(b - .15, b, t)); return e * (0.35 + 0.65 * Math.abs(Math.sin(t * 9.3 + seed) * Math.sin(t * 4.1 + seed * 2))); } return 0; };
  const inAny = (t, ivs) => ivs.some(([a, b]) => t >= a && t <= b);

  const MAN_TALK = [[0.4, 3.4], [7.0, 10.0], [17.0, 19.2], [24.0, 26.6]];
  const WOMAN_TALK = [[3.5, 6.8], [12.0, 14.8], [19.4, 23.6], [27.0, 29.2]];
  const OLDMAN_TALK = [[15.4, 16.6], [26.2, 27.6]];
  const OLDWOMAN_TALK = [[6.6, 7.6], [20.5, 21.6]];

  const POS = { man: [1.65, -0.7], woman: [2.45, -0.25], oldman: [-1.95, -1.72], oldwoman: [-0.65, -1.72] };

  function state(t) {
    const kp = kidPos(t), kq = kidPos(t + 0.05), kv = [(kq[0] - kp[0]) / 0.05, (kq[1] - kp[1]) / 0.05];
    const sp = Math.hypot(kv[0], kv[1]);
    const ph = kidDist(t) * 7.0;
    const facing = kv[0] >= 0 ? 1 : -1;
    const kidNearSofa = Math.hypot(kp[0] + 1.3, kp[1] + 1.2);

    // kid
    const kid = {
      x: kp[0], z: kp[1], vx: kv[0], vz: kv[1], speed: sp, flip: kv[0] < 0,
      pose: {
        walk: ph, stride: clamp(sp * 26, 0, 62), expr: sp > 0.5 ? 'laugh' : 'happy', talk: 0.5 + 0.5 * Math.sin(t * 7),
        armR: [2.35 + 0.1 * Math.sin(t * 5), 0.15], armL: [0.5 + 0.7 * Math.sin(ph), 0.5], bob: Math.abs(Math.sin(ph)) * 14,
        lean: clamp(kv[0] * 0.07, -0.14, 0.14), blink: blink(t, 0.4), look: clamp(kv[0] * 0.3, -1, 1), headTilt: 0.06 * Math.sin(ph),
      },
      bank: clamp(-kv[0] * 0.18, -0.5, 0.5) + 0.12 * Math.sin(t * 3.1), pitch: 0.18 * Math.sin(t * 2.3 + 1) + clamp(kv[1] * 0.2, -0.3, 0.3),
    };
    if (t > 28.6) { kid.pose.walk = 0; kid.pose.stride = 0; kid.pose.bob = 0; kid.pose.armR = [2.5 + 0.05 * Math.sin(t * 4), 0.1]; kid.pose.expr = 'happy'; kid.pose.talk = 0; }
    kid.pose.stride = t > 28.6 ? 0 : kid.pose.stride;

    // helper: who is the character looking at
    const lookAt = (self, tx) => clamp((tx - self) * 0.5, -1, 1);
    const swoopLaugh = t > 11.2 && t < 15.2;
    const endSmile = t > 27.5;

    const man = { x: POS.man[0], z: POS.man[1], flip: false, pose: {
      expr: inAny(t, MAN_TALK) ? 'happy' : (t > 16 && t < 18.4 ? 'surprise' : 'happy'), talk: talkAmt(t, MAN_TALK, 1.3), blink: blink(t, 0.1),
      look: inAny(t, MAN_TALK) ? lookAt(POS.man[0], -0.8) : lookAt(POS.man[0], POS.woman[0]), lookY: 0,
      armR: inAny(t, MAN_TALK) ? [0.8 + 0.5 * Math.sin(t * 2.6), 1.0 + 0.7 * Math.sin(t * 3.7)] : [0.18, 0.15],
      armL: inAny(t, MAN_TALK) ? [0.35 + 0.2 * Math.sin(t * 2.0 + 1), -0.9] : [0.14, 0.12],
      headTilt: 0.05 * Math.sin(t * 1.7), lean: 0.02 * Math.sin(t * 1.1), bob: 3 * Math.abs(Math.sin(t * 2.2)),
    } };
    // man ducks when the kid zooms by (t~18-19.5)
    const duck = sstep(17.4, 18.1, t) * (1 - sstep(18.8, 19.6, t));
    man.pose.lean += -0.2 * duck; man.pose.headTilt += 0.18 * duck; man.pose.armL = [0.3 + 1.6 * duck, 0.4]; man.pose.bob += 0;
    if (duck > 0.2) { man.pose.expr = 'surprise'; man.pose.look = -1; }

    const woman = { x: POS.woman[0], z: POS.woman[1], flip: false, pose: {
      expr: inAny(t, WOMAN_TALK) ? 'happy' : (inAny(t, [[8, 11], [18, 19.6]]) ? 'laugh' : 'happy'), talk: talkAmt(t, WOMAN_TALK, 2.1), blink: blink(t, 0.55),
      look: inAny(t, WOMAN_TALK) ? lookAt(POS.woman[0], 0.2) : lookAt(POS.woman[0], POS.man[0]), lookY: 0,
      armL: inAny(t, WOMAN_TALK) ? [0.7 + 0.5 * Math.sin(t * 2.2 + 2), 0.9 + 0.6 * Math.sin(t * 3.1)] : [0.14, 0.12],
      armR: inAny(t, WOMAN_TALK) ? [0.25, -0.8] : [0.14, 0.14],
      headTilt: 0.06 * Math.sin(t * 1.4 + 1), lean: 0.02 * Math.sin(t * 1.3), bob: 3 * Math.abs(Math.sin(t * 2.0 + 1)),
    } };
    if (inAny(t, [[8, 11]])) woman.pose.armL = [0.2, -1.5]; // hand to mouth laughing

    // old couple (seated)
    const kidSide = kp[0];
    const oldman = { x: POS.oldman[0], z: POS.oldman[1], flip: false, pose: {
      legLen: 215, expr: swoopLaugh || endSmile ? 'laugh' : (inAny(t, OLDMAN_TALK) ? 'happy' : 'happy'), talk: talkAmt(t, OLDMAN_TALK, 3.3), blink: blink(t, 0.7),
      look: lookAt(POS.oldman[0], kidSide), lookY: kp[1] > -0.5 ? 0.4 : 0,
      armL: swoopLaugh ? [1.9 + 0.2 * Math.sin(t * 6), 0.4] : [0.55, -0.7], armR: inAny(t, OLDMAN_TALK) ? [1.0 + 0.4 * Math.sin(t * 4), 0.9] : [0.4, -0.9],
      headTilt: 0.07 * Math.sin(t * 1.2) + (swoopLaugh ? 0.12 * Math.sin(t * 8) : 0), lean: 0.02, bob: swoopLaugh ? 5 * Math.abs(Math.sin(t * 8)) : 0,
    } };
    if (kidSide < -0.6 && !swoopLaugh) oldman.pose.look = lookAt(POS.oldman[0], kidSide);
    const oldwoman = { x: POS.oldwoman[0], z: POS.oldwoman[1], flip: false, pose: {
      legLen: 215, expr: swoopLaugh || endSmile ? 'laugh' : 'happy', talk: talkAmt(t, OLDWOMAN_TALK, 4.4), blink: blink(t, 0.25),
      look: lookAt(POS.oldwoman[0], kidSide), lookY: kp[1] > -0.5 ? 0.4 : 0,
      armL: [0.45, -0.8], armR: swoopLaugh ? [0.5 + 0.1 * Math.sin(t * 10), -1.45 + 0.15 * Math.sin(t * 10)] : [0.5, -0.8],
      headTilt: 0.06 * Math.sin(t * 1.5 + 1) + (swoopLaugh ? 0.1 * Math.sin(t * 7) : 0), lean: 0.02, bob: swoopLaugh ? 6 * Math.abs(Math.sin(t * 7)) : 0,
    } };
    if (swoopLaugh) oldwoman.pose.armL = [0.5 - 0.1 * Math.sin(t * 10), -1.45];
    return { t, kid, man, woman, oldman, oldwoman };
  }
  G.CHOREO = { FPS, DUR, state, POS, kidPos, clamp, sstep };
})(typeof window !== 'undefined' ? window : globalThis);
