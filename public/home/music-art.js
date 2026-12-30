// The wave and status line of Music Bar, ported from its C# source (GarisMusik.cs and Media.cs):
// same spectrum split, automatic gain, colours, spring and drawing order.
function musicKit(cv) {
  const N = 2048, BANDS = 48, win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)));
  const re = new Float32Array(N), im = new Float32Array(N), level = new Float32Array(BANDS), blur = new Float32Array(BANDS);
  const ctx = cv.getContext('2d'), ease = (dt, s) => 1 - Math.exp(-dt * s), clamp = v => Math.max(0, Math.min(1, v));
  const THIN = [6, 10, 18, 28], TALL = [8, 22, 36, 56];
  const S = { size: 3, pal: [[255, 128, 80], [255, 214, 80], [255, 80, 150]], target: null, calm: 1, reach: 0, energy: 0, clock: 0 };
  let gain = 1, speed = 0, img, px;
  function fft(x, y) {
    for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let a = x[i]; x[i] = x[j]; x[j] = a; a = y[i]; y[i] = y[j]; y[j] = a } }
    for (let len = 2; len <= N; len <<= 1) for (let k = 0, h = len / 2; k < h; k++) { const c = Math.cos(-2 * Math.PI * k / len), d = Math.sin(-2 * Math.PI * k / len); for (let i = k; i < N; i += len) { const j = i + h, a = x[j] * c - y[j] * d, e = x[j] * d + y[j] * c; x[j] = x[i] - a; y[j] = y[i] - e; x[i] += a; y[i] += e } }
  }
  const mag = j => Math.hypot(re[j], im[j]);
  function analyze(dt, samples, rate, sound) {
    for (let i = 0; i < N; i++) { re[i] = samples[i] * win[i]; im[i] = 0 } fft(re, im);
    const now = [], hz = rate / N; let top = .0001, sum = 0;
    for (let i = 0; i < BANDS; i++) {
      const p0 = 45 * (12000 / 45) ** (i / BANDS) / hz, p1 = 45 * (12000 / 45) ** ((i + 1) / BANDS) / hz; let m = 0;
      if (p1 - p0 < 1) { const j = p0 | 0, f = p0 - j; m = mag(j) * (1 - f) + mag(j + 1) * f } else for (let j = p0 | 0; j <= (p1 | 0) && j < N / 2; j++) m = Math.max(m, mag(j));
      now[i] = m = Math.sqrt(m) * (.6 + 1.4 * i / BANDS); top = Math.max(top, m); // highs are naturally quieter
    }
    gain += (top - gain) * ease(dt, top > gain ? 20 : .6); // quiet and loud songs look alike
    for (let i = 0; i < BANDS; i++) { const v = sound ? Math.min(1, now[i] / Math.max(gain, .05)) : 0; level[i] += (v - level[i]) * ease(dt, v > level[i] ? 38 : 7); sum += level[i] }
    S.energy = sum / BANDS;
    for (let i = 0; i < BANDS; i++) { const at = j => level[Math.max(0, Math.min(BANDS - 1, j))]; blur[i] = (at(i - 2) + 2 * at(i - 1) + 3 * level[i] + 2 * at(i + 1) + at(i + 2)) / 9 }
  }
  // quiet: typing or cursor at the bottom. up: the taskbar is showing.
  function step(dt, samples, rate, sound, quiet, up) {
    const t = quiet ? 0 : 1, w = 2 / (quiet ? .32 : .5), x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = S.calm - t, k = (speed + w * d) * dt;
    speed = (speed - w * k) * e; S.calm = clamp(t + (d + k) * e); // critically damped spring
    S.reach += ((up ? 1 : 0) - S.reach) * ease(dt, 12);
    if (S.target) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S.pal[i][j] += (S.target[i][j] - S.pal[i][j]) * ease(dt, 2.5);
    if (sound || S.energy > .01) analyze(dt, samples, rate, sound);
    S.clock += dt * (.5 + 1.2 * S.energy);
  }
  function tint(u) { u = (u - Math.floor(u)) * 3; const i = (u | 0) % 3, j = (i + 1) % 3, a = S.pal[i], b = S.pal[j]; let f = u - (u | 0); f = f * f * (3 - 2 * f); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f] }
  function blend(i, r, g, b, a) { if (a <= 0) return; if (a > 1) a = 1; i *= 4; const v = 1 - a; px[i] = r * a + px[i] * v; px[i + 1] = g * a + px[i + 1] * v; px[i + 2] = b * a + px[i + 2] * v; px[i + 3] = a + px[i + 3] * v }
  // st: { prog, len, solid: [r, g, b], strength, sweep, low, mic }
  function draw(k, st = {}) {
    const w = cv.width, h = cv.height, time = S.clock, prog = st.prog ?? -1;
    if (!img || img.width !== w || img.height !== h) { img = ctx.createImageData(w, h); px = new Float32Array(w * h * 4) } px.fill(0);
    if (S.energy > .01 && S.calm > .004 && S.size > 0) {
      const lo = THIN[S.size], hi = TALL[S.size], maxH = ((lo + (hi - lo) * S.reach) * k - 2) * S.calm, glow = 2.5 * k;
      // back to front: highs, vocals, bass; each layer reads its own part of the spectrum
      const from = [28, 13, 0], to = [46, 32, 15], amp = [.75, .95, 1], freq = [21, 13, 7.5], sp = [2.1, -1.5, 1];
      for (let x = 0; x < w; x++) {
        const u = Math.abs(x - w / 2) / (w / 2), taper = 1 - .7 * u * u, side = x / w, dim = prog >= 0 && side > prog ? .62 : 1; // the part still to come is darker
        for (let l = 0; l < 3; l++) {
          const p = from[l] + (to[l] - from[l]) * u, i = p | 0; let f = p - i; f = f * f * (3 - 2 * f);
          const v = blur[i] * (1 - f) + blur[Math.min(47, i + 1)] * f, swell = .62 + .25 * Math.sin(side * freq[l] + time * sp[l] + l * 2) + .13 * Math.sin(side * freq[l] * 2.3 - time * sp[l] * 1.4);
          const hh = Math.min(1, 1.55 * v ** .75) * amp[l] * swell * taper * maxH, [r, g, b] = tint(side * .8 + l * .33 + time * .02), rows = Math.min(h, (hh + glow | 0) + 1);
          for (let y = 0; y < rows; y++) {
            const d = y - hh; let a; if (d > 0) { const e = 1 - d / glow; if (e <= 0) break; a = .5 * e * e } else a = .06 + .24 * y / Math.max(1, hh);
            const line = k + .5 - Math.abs(d); if (line > 0) a += (.8 - a) * Math.min(1, line);
            blend((h - 1 - y) * w + x, r, g, b, a * dim * Math.min(1, hh / (3 * k)));
          }
        }
      }
    }
    const len = st.len ?? 1, strength = st.strength ?? .55, core = Math.max(2, Math.round(1.5 * k)), halo = 3 * k | 0, sec = performance.now() / 1000, head = sec * .35 % 1.3 - .15;
    for (let x = 0; x < w; x++) {
      const u = Math.abs(x - w / 2) / (w / 2), side = x / w, inside = clamp((len - u) * w / 2 / (6 * k) + (len >= 1 ? 1 : 0)); let [r, g, b] = st.solid || tint(side * .8 + time * .02), a = strength * inside;
      if (st.sweep) { let z = 1 - Math.abs(side - head) / .12; if (z > 0) { z *= z; r += (255 - r) * z; g += (255 - g) * z; b += (255 - b) * z; a = Math.max(a, z) } }
      const tip = st.low ? Math.max(0, (u - .9) / .1) : 0; if (tip > 0) { const t = Math.min(1, tip * 1.6); r += (255 - r) * t; g += (70 - g) * t; b += (70 - b) * t; a = Math.max(a, t) }
      if (a <= .01) { if (len < 1) blend((h - 1) * w + x, r, g, b, .18); continue }
      for (let y = 0; y < core + halo; y++) blend((h - 1 - y) * w + x, r, g, b, a * (y < core ? 1 : .35 * (1 - (y - core + 1) / (halo + 1)) ** 2));
    }
    if (st.mic) { const R = 3 * k, cy = h - 1 - R; for (let y = Math.max(0, cy - R - 1 | 0); y < h; y++) for (let x = w / 2 - R - 1 | 0; x <= w / 2 + R + 1; x++) blend(y * w + x, 255, 70, 70, clamp(R - Math.hypot(x - w / 2, y - cy) + .5)) }
    const o = img.data; for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; if (a) { o[i] = px[i] / a; o[i + 1] = px[i + 1] / a; o[i + 2] = px[i + 2] / a } o[i + 3] = a * 255 } ctx.putImageData(img, 0, 0);
  }
  return { S, step, draw };
}
// Three dominant, colourful hues of a cover picture (Media.cs, Extract).
musicKit.extract = (data, w, h) => {
  const hsv = (H, s) => { H = ((H % 360) + 360) % 360 / 60; const x = s * (1 - Math.abs(H % 2 - 1)), m = 1 - s, t = [[s, x, 0], [x, s, 0], [0, s, x], [0, x, s], [x, 0, s], [s, 0, x]][H | 0]; return t.map(v => (v + m) * 255) };
  const W = Array(24).fill(0), HS = [...W], SS = [...W]; let total = 0, n = 0;
  for (let y = 2; y < h; y += 4) for (let x = 2; x < w; x += 4) {
    const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0, v = mx / 255; n++; if (s < .2 || v < .15) continue;
    let H = mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn); H = (H * 60 + 360) % 360; const k = (H / 15 | 0) % 24, q = s * v; W[k] += q; HS[k] += H * q; SS[k] += s * q; total += q;
  }
  if (total < n * .02) return null; const pick = [];
  for (let c = 0; c < 3; c++) { let best = -1; for (let i = 0; i < 24; i++) if (W[i] > total * .04 && (best < 0 || W[i] > W[best])) best = i; if (best < 0) break; pick.push([HS[best] / W[best], Math.min(.85, Math.max(.5, SS[best] / W[best]))]); for (let d = -1; d <= 1; d++) W[(best + d + 24) % 24] = 0 }
  while (pick.length < 3) pick.push([pick[0][0] + [0, 35, -40][pick.length], Math.max(.45, pick[0][1])]); return pick.map(p => hsv(...p));
};
