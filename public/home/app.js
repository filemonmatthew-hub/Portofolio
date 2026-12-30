// Home page behaviour. Projects come from the database through the #data script tag.
{
const PROJECTS = JSON.parse(document.getElementById('data').textContent);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- sound: small synth effects, off until switched on ----------
let ctx = null, sound = false;
function beep(f = 520, d = .07, type = 'sine', v = .06) {
  if (!sound || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d);
}
// Background music: same track, volume and fade as the live site.
const song = $('#song'); let fade = 0;
function fadeTo(to, then) {
  clearInterval(fade);
  fade = setInterval(() => { const v = song.volume + (to > song.volume ? .02 : -.02); if (Math.abs(v - to) < .021) { song.volume = to; clearInterval(fade); then?.() } else song.volume = Math.max(0, Math.min(1, v)) }, 40);
}
function setSound(on) {
  sound = on; if (on) { try { ctx ??= new AudioContext(); ctx.resume() } catch {} }
  $('#snd').setAttribute('aria-pressed', on); $('#sndt').textContent = on ? 'Sound on' : 'Sound off'; $('#snd').setAttribute('aria-label', on ? 'Turn music and sounds off' : 'Turn music and sounds on'); store.set('portfolio-sound', on ? 'on' : 'off');
  if (on) { if (song.paused) song.volume = 0; song.play().then(() => sound && fadeTo(.3)).catch(() => {}) } else fadeTo(0, () => song.pause());
}
$('#snd').onclick = () => setSound(!sound);
// Browsers block music until the first click, so a returning visitor's choice resumes there.
if (store.get('portfolio-sound') === 'on') addEventListener('pointerdown', e => { if (!sound && !e.target.closest('#snd')) setSound(true) }, { once: true });
document.addEventListener('visibilitychange', () => { if (!sound) return; document.hidden ? song.pause() : song.play().catch(() => {}) });

// ---------- pointer: glow, lit grid, card tilt ----------
if (fine) {
  const glow = $('#glow'), hero = $('.hero');
  addEventListener('pointermove', e => {
    glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; glow.style.opacity = 1;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--gx', e.clientX - r.left + 'px'); hero.style.setProperty('--gy', e.clientY - r.top + 'px');
  }, { passive: true });
  $('#cards').addEventListener('pointermove', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    if (!calm) { c.style.setProperty('--ry', (x - .5) * 9 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 7 + 'deg') }
  });
  $('#cards').addEventListener('pointerout', e => {
    const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry') }
  });
}

// ---------- nav: the pill follows the section in view ----------
const links = $$('.links a'), pill = $('#pill');
function mark() {
  let on = null;
  for (const a of links) if ($(a.hash).getBoundingClientRect().top < innerHeight * .4) on = a;
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 80) on = links.at(-1);
  links.forEach(a => a.classList.toggle('on', a === on));
  pill.style.opacity = on ? 1 : 0;
  if (on) { pill.style.width = on.offsetWidth + 'px'; pill.style.transform = `translateX(${on.offsetLeft}px)` }
}
addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();

// ---------- hero tabs, linked to the headline ----------
const tabs = $$('.tabs button'), word = $('#word');
let touring = !calm, cur = 0;
function tab(i, focus) {
  cur = (i + tabs.length) % tabs.length;
  tabs.forEach((t, n) => { const on = n === cur; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).classList.toggle('on', on) });
  word.textContent = tabs[cur].dataset.w; word.classList.remove('sw'); void word.offsetWidth; word.classList.add('sw');
  if (focus) tabs[cur].focus();
  if (cur !== 1) endGame(true); else if (!G?.on) requestAnimationFrame(poster);
}
tabs.forEach((t, i) => {
  t.onclick = () => { touring = false; tab(i); beep(440 + i * 90) };
  t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); touring = false; tab(cur + d, true) } };
});
// The tour stops for good as soon as someone uses the card.
for (const ev of ['pointerenter', 'pointerdown', 'focusin']) $('#demo').addEventListener(ev, () => touring = false);
setInterval(() => { if (touring && !document.hidden && scrollY < 500 && !$('#dlg').open) tab(cur + 1) }, 5500);

// ---------- AI: draw a box, score by overlap with the bottle ----------
const TRUE = [6, 21, 90, 62], photo = $('#photo'), box = $('#box');
$('#bars').innerHTML = ['Plastic', 'Paper', 'Metal'].map(n => `<div class="bar"><span>${n}</span><u><i></i></u><span></span></div>`).join('');
function setBox(b, ease) {
  box.classList.toggle('ease', !!ease); box.classList.toggle('in', b[1] < 12);
  ['left', 'top', 'width', 'height'].forEach((k, i) => box.style[k] = b[i] + '%');
  const w = Math.max(0, Math.min(b[0] + b[2], TRUE[0] + TRUE[2]) - Math.max(b[0], TRUE[0]));
  const h = Math.max(0, Math.min(b[1] + b[3], TRUE[1] + TRUE[3]) - Math.max(b[1], TRUE[1]));
  const iou = w * h / (b[2] * b[3] + TRUE[2] * TRUE[3] - w * h || 1);
  const p = w * h ? Math.round(34 + 58 * Math.min(1, iou * 1.08)) : 34, pa = Math.round((100 - p) * .7), v = [p, pa, 100 - p - pa];
  $$('.bar').forEach((r, i) => { $('i', r).style.width = v[i] + '%'; r.lastChild.textContent = v[i] + '%' });
  $('#boxl').textContent = w * h < 60 ? 'No bottle here' : p < 55 ? `Not sure ${p}%` : `Plastic ${p}%`;
  return p;
}
setBox(TRUE);
let from = null, last = TRUE;
const at = e => { const r = photo.getBoundingClientRect(), c = v => Math.max(0, Math.min(100, v)); return [c((e.clientX - r.left) / r.width * 100), c((e.clientY - r.top) / r.height * 100)] };
photo.onpointerdown = e => { from = at(e); photo.setPointerCapture(e.pointerId) };
photo.onpointermove = e => { if (!from) return; const [x, y] = at(e); last = [Math.min(x, from[0]), Math.min(y, from[1]), Math.abs(x - from[0]), Math.abs(y - from[1])]; if (last[2] > 3 && last[3] > 3) setBox(last) };
photo.onpointerup = photo.onpointercancel = () => { if (from && last[2] > 3 && last[3] > 3) { const p = setBox(last); beep(p > 80 ? 880 : 300, .12); if (p > 80) found('ai') } from = null };
$('#auto').onclick = () => { setBox([40, 40, 20, 20]); requestAnimationFrame(() => requestAnimationFrame(() => setBox(TRUE, true))); beep(740, .12) };

// ---------- game: a 40 second slice of Last Sorter ----------
// Same art, enemy stats, shot speed and fire rate as the full game.
const cv = $('#gcv'), g = cv.getContext('2d'), arena = $('#arena'), LEN = 40, Z = .78;
const TYPES = { bag: [15, 20, 62, 9, '#e8eef2'], can: [12, 14, 112, 7, '#ff8a5c'], slime: [19, 40, 52, 10, '#9be34f'], bottle: [15, 30, 70, 8, '#6fd8ff'], banana: [13, 22, 86, 8, '#ffe14d'], battery: [15, 34, 95, 8, '#ff5d6c'] };
const WAVE = [['bag', 0], ['banana', 4], ['can', 7], ['slime', 12], ['bottle', 18], ['battery', 24]];
const UPS = [['multi', 'Double shot', '+1 bullet per shot'], ['rate', 'Turbo motor', 'Fires faster'], ['drone', 'Sorter drone', 'Circles and hits'], ['laser', 'Recycling laser', 'Bullets pierce'], ['power', 'Dense battery', 'More damage']];
let A = null, G = null, W = 0, H = 0, best = +store.get('ls-best') || 0; const held = {}; let aim = null;
$('#best').textContent = best;
function size() { const d = Math.min(devicePixelRatio || 1, 2), w = arena.clientWidth, h = arena.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d) } W = w / Z; H = h / Z; return d * Z }
function fresh() { return { on: false, T: 0, x: 200, y: 200, hp: 100, inv: 0, cd: 0, aim: 0, kick: 0, face: 1, kills: 0, gems: 0, lv: 1, need: 5, up: {}, foes: [], shots: [], drops: [], bits: [], spawn: .2, boss: null, shake: 0, move: 0, pick: false } }
function foe(type, x, y) { const [r, hp, sp, dmg, c] = TYPES[type]; return { type, x, y, r, hp, sp, dmg, c, hit: 0, s: Math.random() * 7 } }
function poster() { // still picture behind the start button
  A ??= lastSorterArt(g); G = fresh(); size();
  G.foes = [['bag', -170, -90], ['slime', 175, -60], ['can', -120, 95], ['bottle', 140, 100], ['banana', -215, 25], ['battery', 225, 40]].map(([t, x, y]) => foe(t, 200 + x, 200 + y)); render();
}
function start() {
  touring = false; A ??= lastSorterArt(g); G = fresh(); G.on = true; aim = null; for (const k in held) delete held[k];
  $('#over').hidden = true; $('#pick').hidden = true; arena.classList.add('live'); cv.focus({ preventScroll: true }); hud(); beep(660);
  let last = performance.now(); const me = G;
  requestAnimationFrame(function loop(now) { if (G !== me || !G.on) return; const dt = Math.min(.034, Math.max(0, (now - last) / 1000)); last = now; if (!G.pick && !document.hidden) step2(dt); if (G === me && G.on) { render(); requestAnimationFrame(loop) } });
}
function hud() { $('#score').textContent = G.kills; $('#left').textContent = Math.max(0, Math.ceil(LEN - G.T)) + 's'; $('#hp').style.width = Math.max(0, G.hp) + '%' }
function bits(x, y, c, n) { for (let i = 0; i < n && G.bits.length < 140; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 190; G.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .4, c }) } }
function hitFoe(e, d) {
  if (e.hp <= 0) return; e.hp -= d * (1 + .4 * (G.up.power || 0)); e.hit = .08; if (e.hp > 0) return;
  G.kills++; bits(e.x, e.y, e.c, e === G.boss ? 60 : 10); beep(e === G.boss ? 90 : 190 + Math.random() * 80, e === G.boss ? .5 : .07, 'square', .03);
  if (e === G.boss) { G.boss = null; G.shake = 14; for (let i = 0; i < 8; i++) G.drops.push({ x: e.x + Math.random() * 90 - 45, y: e.y + Math.random() * 90 - 45, c: '#ffd04d' }) } else G.drops.push({ x: e.x, y: e.y, c: e.c });
  if (G.kills === 20) found('game');
}
function step2(dt) {
  G.T += dt; if (G.T >= LEN) return endGame();
  let mx = (held.d || held.arrowright ? 1 : 0) - (held.a || held.arrowleft ? 1 : 0), my = (held.s || held.arrowdown ? 1 : 0) - (held.w || held.arrowup ? 1 : 0);
  if (!mx && !my && aim) { const dx = aim.x - W / 2, dy = aim.y - H / 2, l = Math.hypot(dx, dy); if (l > 14) { const k = Math.min(1, l / 70); mx = dx / l * k; my = dy / l * k } }
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml } G.move = ml; G.x += mx * 170 * dt; G.y += my * 170 * dt; if (mx) G.face = mx > 0 ? 1 : -1;
  G.inv -= dt; G.kick -= dt; G.shake = Math.max(0, G.shake - 40 * dt);
  const edge = () => { const a = Math.random() * 6.283, d = Math.hypot(W, H) / 2 + 30; return [G.x + Math.cos(a) * d, G.y + Math.sin(a) * d] };
  if ((G.spawn -= dt) <= 0 && G.foes.length < 60) { G.spawn = Math.max(.26, .72 - G.T / 70) * (G.boss ? 1.8 : 1); const p = WAVE.filter(w => G.T >= w[1]); G.foes.push(foe(p[Math.random() * p.length | 0][0], ...edge())) }
  if (G.T > 25 && !G.met) { G.met = true; const [x, y] = edge(); G.boss = { type: 'king', x, y, r: 48, hp: 420, max: 420, sp: 58, dmg: 20, c: '#4de3ff', hit: 0, s: 0 }; G.foes.push(G.boss); G.shake = 8; beep(80, .5, 'sawtooth', .05) }
  if ((G.cd -= dt) <= 0) {
    let t = null, m = 420 * 420; for (const e of G.foes) { const d = (e.x - G.x) ** 2 + (e.y - G.y) ** 2; if (d < m) { m = d; t = e } }
    if (t) { const n = 1 + (G.up.multi || 0), b = Math.atan2(t.y - G.y, t.x - G.x); for (let i = 0; i < n; i++) { const a = b + (i - (n - 1) / 2) * .17; G.shots.push({ x: G.x, y: G.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, l: .9, p: G.up.laser || 0, seen: new Set }) } G.cd = .42 * .72 ** (G.up.rate || 0); G.aim = b; G.kick = .07; beep(700, .04, 'square', .012) }
  }
  for (const s of G.shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; for (const e of G.foes) { if (s.l <= 0) break; if (e.hp > 0 && !s.seen.has(e) && (e.x - s.x) ** 2 + (e.y - s.y) ** 2 < (e.r + 5) ** 2) { s.seen.add(e); if (e !== G.boss) { e.x += s.vx * .014; e.y += s.vy * .014 } bits(s.x, s.y, '#ffd04d', 3); hitFoe(e, 12); if (s.p-- <= 0) s.l = 0 } } }
  for (const [x, y] of drones()) for (const e of G.foes) if (e.hp > 0 && !(e.dc > G.T) && (e.x - x) ** 2 + (e.y - y) ** 2 < (e.r + 12) ** 2) { e.dc = G.T + .35; hitFoe(e, 12) }
  for (const e of G.foes) {
    const dx = G.x - e.x, dy = G.y - e.y, l = Math.hypot(dx, dy) || 1; e.x += dx / l * e.sp * dt; e.y += dy / l * e.sp * dt; e.hit -= dt;
    for (const o of G.foes) if (o !== e) { const ax = e.x - o.x, ay = e.y - o.y, q = ax * ax + ay * ay, r = (e.r + o.r) * .8; if (q < r * r && q > 0 && e !== G.boss) { const k = (r - Math.sqrt(q)) / Math.sqrt(q) * .25; e.x += ax * k; e.y += ay * k } }
    if (e.hp > 0 && l < e.r + 14 && G.inv <= 0) { G.hp -= e.dmg; G.inv = .6; G.shake = 9; arena.classList.remove('bad'); void arena.offsetWidth; arena.classList.add('bad'); beep(120, .15, 'sawtooth', .05) }
  }
  for (const m of G.drops) { const dx = G.x - m.x, dy = G.y - m.y, l = Math.hypot(dx, dy) || 1; if (l < 95) { m.x += dx / l * 330 * dt; m.y += dy / l * 330 * dt } if (l < 20) { m.got = 1; G.gems++; beep(880, .05, 'sine', .04) } }
  for (const b of G.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt }
  G.foes = G.foes.filter(e => e.hp > 0); G.shots = G.shots.filter(s => s.l > 0); G.drops = G.drops.filter(m => !m.got); G.bits = G.bits.filter(b => b.l > 0);
  hud(); if (G.hp <= 0) return endGame();
  if (G.gems >= G.need) { G.gems -= G.need; G.need += 5; G.lv++; choose() }
}
function drones() { const n = G.up.drone || 0; return Array.from({ length: n * 2 }, (_, i) => { const a = G.T * 2.6 + i * 6.283 / (n * 2); return [G.x + Math.cos(a) * 70, G.y + Math.sin(a) * 70] }) }
function choose() {
  G.pick = true; aim = null; for (const k in held) held[k] = false;
  const three = [...UPS].sort(() => Math.random() - .5).slice(0, 3);
  $('#pick').innerHTML = `<strong>Level ${G.lv}! Pick an upgrade</strong><div>${three.map((u, i) => `<button data-u="${u[0]}"><kbd>${i + 1}</kbd><b>${u[1]}</b><span>${u[2]}</span></button>`).join('')}</div>`;
  $('#pick').hidden = false; beep(660, .1); setTimeout(() => beep(990, .15), 90);
  $$('#pick button').forEach(b => b.onclick = () => { if (!G.pick) return; G.up[b.dataset.u] = (G.up[b.dataset.u] || 0) + 1; G.pick = false; G.inv = 1; $('#pick').hidden = true; cv.focus({ preventScroll: true }); beep(780, .1) });
}
function endGame(quit) {
  if (!G || !G.on) return; const n = G.kills, won = !quit && G.hp > 0, rec = n > best; G.on = false; G.pick = false; arena.classList.remove('live'); $('#pick').hidden = true; $('#over').hidden = false;
  if (quit) { $('#overt').textContent = 'Last Sorter'; $('#overp').textContent = 'Move the robot. It shoots by itself.'; $('#play').textContent = 'Start game'; return }
  render(); hud(); if (rec) { best = n; store.set('ls-best', n); $('#best').textContent = n }
  $('#overt').textContent = won ? 'You survived!' : 'Overrun by trash'; $('#overp').textContent = `${n} monsters defeated. ${rec ? 'New best!' : `Your best is ${best}.`}`; $('#play').textContent = 'Play again'; $('#play').focus({ preventScroll: true });
  beep(won ? 520 : 200, .2); setTimeout(() => beep(won ? 780 : 140, .3), 150);
}
function render() {
  const k = size(), t = G.T, { SP, WH, INK, circ, rr, blit, glow, shadow, tile } = A;
  g.setTransform(k, 0, 0, k, 0, 0); const cx = G.x - W / 2 + (Math.random() - .5) * G.shake, cy = G.y - H / 2 + (Math.random() - .5) * G.shake;
  g.fillStyle = '#343a78'; g.fillRect(0, 0, W, H); g.save(); g.translate(-cx, -cy);
  for (let i = Math.floor(cx / 400); i * 400 < cx + W; i++) for (let j = Math.floor(cy / 400); j * 400 < cy + H; j++) g.drawImage(tile(0, ((i * 7 + j * 3) % 4 + 4) % 4), i * 400, j * 400, 401, 401);
  for (const m of G.drops) { glow(m.x, m.y, 18, '#4dffb0'); g.fillStyle = m.c; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(m.x, m.y - 8); g.lineTo(m.x + 6, m.y); g.lineTo(m.x, m.y + 8); g.lineTo(m.x - 6, m.y); g.closePath(); g.fill(); g.stroke() }
  for (const e of [...G.foes].sort((a, b) => a.y - b.y)) {
    const w = Math.sin(t * 8 + e.s), s = (e.hit > 0 ? WH : SP)[e.type], hop = /slime|banana/.test(e.type) ? Math.abs(w) * .18 : 0;
    shadow(e.x, e.y + e.r, e.r); if (e === G.boss) glow(e.x, e.y, 115, e.c);
    g.save(); g.translate(e.x, e.y + e.r); g.rotate(w * .07); g.scale(1 - w * .04 + hop, 1 + w * .04 - hop); blit(s, 0, -e.r); g.restore();
    if (e === G.boss) { rr(e.x - 42, e.y - 82, 84, 9, 4, INK); rr(e.x - 40, e.y - 80, 80 * Math.max(0, e.hp / e.max), 5, 2, '#ff5cc8') }
  }
  g.lineCap = 'round'; for (const s of G.shots) { const c = s.p > 0 || G.up.laser ? '#ff5cc8' : '#ffd04d'; glow(s.x, s.y, 14, c); g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * .05, s.y - s.vy * .05); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke() }
  // robot
  shadow(G.x, G.y + 22, 18); g.strokeStyle = '#ffffffd9'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(G.x, G.y + 24, 26, 10, 0, 0, 7); g.stroke();
  g.save(); g.translate(G.x, G.y + Math.sin(t * (G.move > .1 ? 14 : 4)) * (G.move > .1 ? 3 : 1.5)); g.scale(1.2, 1.2); if (G.inv > 0 && Math.floor(t * 16) % 2) g.globalAlpha = .4;
  blit(SP.bot, 0, 0); glow(G.face * 2, -1, 15, '#4de3ff'); g.fillStyle = '#bffaff'; for (const q of [-5, 5]) { g.beginPath(); g.ellipse(q + G.face * 2, -1.5, 3, 3.4, 0, 0, 7); g.fill() }
  g.translate(0, 6); g.rotate(G.aim); const kk = G.kick > 0 ? -4 : 0; rr(8 + kk, -6, 20, 12, 5, INK); rr(10 + kk, -4, 14, 8, 3, '#dfe6ff'); rr(21 + kk, -5, 6, 10, 2, '#ffd04d'); if (G.kick > 0) { glow(32, 0, 22, '#ffd04d'); g.fillStyle = '#fff6d0'; g.beginPath(); g.moveTo(27, -7); g.lineTo(44, 0); g.lineTo(27, 7); g.fill() } g.restore();
  for (const [x, y] of drones()) { glow(x, y, 26, '#4dffb0'); rr(x - 15, y - 9, 30, 3, 1, '#c9d6ff'); circ(x, y, 10, INK); circ(x, y, 8, '#dfe6ff'); circ(x, y, 3.5, '#17b877') }
  for (const b of G.bits) { g.globalAlpha = Math.min(1, b.l * 3); circ(b.x, b.y, 3, b.c) } g.globalAlpha = 1; g.restore();
}
$('#play').onclick = start;
const point = e => { const r = cv.getBoundingClientRect(); aim = { x: (e.clientX - r.left) / Z, y: (e.clientY - r.top) / Z } };
cv.addEventListener('pointermove', e => { if (G?.on && (e.pointerType === 'mouse' || e.buttons)) point(e) });
cv.addEventListener('pointerdown', e => { if (G?.on) { try { cv.setPointerCapture(e.pointerId) } catch {} point(e) } });
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => { if (e.pointerType !== 'mouse') aim = null });
cv.addEventListener('pointerleave', () => aim = null);
addEventListener('keydown', e => {
  if (!G?.on || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (G.pick) { if ('123'.includes(k)) $$('#pick button')[k - 1].click(); return }
  if (/^(arrow(up|down|left|right)|[wasd])$/.test(k)) { e.preventDefault(); held[k] = true }
});
addEventListener('keyup', e => held[e.key.toLowerCase()] = false); addEventListener('blur', () => { for (const k in held) held[k] = false });

// ---------- scam check: a few plain rules ----------
const SAMPLES = [
  ['Family in trouble', "Mom, it's me. This is my new number, my phone broke. Please transfer 2 million urgently, I'll explain later."],
  ['Bank alert', 'Your account will be blocked today. Verify now at http://bank-secure-login.xyz and enter your OTP code.'],
  ['Lunch plan', "Are you still coming for lunch tomorrow? I'll book a table for four at 12."]];
const RULES = [
  [/\b(new number|phone (is )?(broke|broken|lost)|nomor baru)\b/i, 'Claims to be someone you know on a new number', 2],
  [/\b(transfer|send money|send me|pay (a|the) fee|2 million|kirim uang)\b/i, 'Asks for money', 2],
  [/\b(urgent(ly)?|right now|immediately|today|segera|within \d+ (hours?|minutes?))\b/i, 'Pushes you to hurry', 1],
  [/\b(otp|pin|password|verification code|kode)\b/i, 'Asks for a secret code', 3],
  [/(https?:\/\/\S+|\b\S+\.(xyz|top|click|apk)\b|bit\.ly\S*)/i, 'Contains a link to check', 2],
  [/\b(you('ve| have)? won|winner|prize|hadiah|free gift)\b/i, 'Promises a prize', 2],
  [/\b(blocked|suspended|diblokir|locked)\b/i, 'Threatens to lock your account', 2]];
const msg = $('#msg');
function check() {
  const t = msg.value.trim(), hit = RULES.map(([r, w, n]) => [t.match(r), w, n]).filter(h => h[0]), sum = hit.reduce((a, h) => a + h[2], 0), v = $('#verdict');
  const [c, title] = !t ? ['#9a9fb3', 'Waiting for a message'] : sum >= 4 ? ['#fb7185', 'Looks like a scam'] : sum >= 2 ? ['#fbbf24', 'Be careful'] : ['#34d399', 'No warning signs found'];
  v.style.setProperty('--v', c);
  v.innerHTML = `<strong>${title}</strong>` + (hit.length ? `<ul>${hit.slice(0, 4).map(h => `<li>${h[1]}: <mark>${esc(h[0][0].slice(0, 26))}</mark></li>`).join('')}</ul>` : t ? '<ul><li>Still, never share codes or passwords in a chat.</li></ul>' : '');
}
$('#samples').innerHTML = SAMPLES.map((s, i) => `<button aria-pressed="${!i}">${s[0]}</button>`).join('');
$$('#samples button').forEach((b, i) => b.onclick = () => { msg.value = SAMPLES[i][1]; press('#samples', b); check(); beep(i === 2 ? 700 : 240, .12); if (i < 2) found('app') });
function press(sel, b) { $$(sel + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)) }
msg.value = SAMPLES[0][1]; msg.oninput = () => { press('#samples', null); check() }; check();

// ---------- IoT fan: on when temperature reaches the threshold ----------
$('#bl').innerHTML = [0, 72, 144, 216, 288].map((a, i) => `<path transform="rotate(${a} 100 100)" d="M100 92C84 70 80 40 98 22c22-2 34 14 28 34-4 14-14 26-22 37Z" fill="${i % 2 ? '#22d3ee' : '#8b5cf6'}" stroke="none" opacity=".88"/>`).join('');
const temp = $('#temp'), thr = $('#thr'); let speed = 0, ang = 0, wasOn = false, spinning = false;
const isOn = () => +temp.value >= +thr.value;
function room() {
  const on = isOn();
  $('#tv').textContent = temp.value + '°C'; $('#hv').textContent = thr.value + '°C';
  for (const r of [temp, thr]) r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');
  $('#lcd').textContent = `TEMP ${temp.value}C\nFAN  ${on ? 'ON' : 'OFF'}`; $('#fan').classList.toggle('live', on);
  if (on !== wasOn) beep(on ? 620 : 260, .14); wasOn = on;
  if (!spinning && !calm) { spinning = true; requestAnimationFrame(spin) }
}
function spin() {
  speed += ((isOn() ? 13 : 0) - speed) * .03; ang = (ang + speed) % 360; $('#blades').style.transform = `rotate(${ang}deg)`;
  if (speed > .05 || isOn()) requestAnimationFrame(spin); else { speed = 0; spinning = false }
}
temp.oninput = thr.oninput = () => { room(); if (isOn()) found('iot') }; room();

// ---------- projects ----------
const HERO = { 'waste-classification-convnext-tiny': 0, 'last-sorter': 1, verity: 2, 'smart-fan-iot-arduino': 3 }, canTry = p => p.s in DEMOS || p.s in HERO, pic = s => PROJECTS.find(p => p.s === s)?.img || '';
const state = { cat: 'All', q: '', pick: null }; // pick = {label, test}
const cats = ['All', ...new Set(PROJECTS.map(p => p.c))], hay = p => [p.t, p.tag, p.c, p.k, ...p.tech].join(' ').toLowerCase();
const cards = $('#cards');
$('#cats').innerHTML = cats.map(c => `<button data-c="${c}">${c}<span>${c === 'All' ? PROJECTS.length : PROJECTS.filter(p => p.c === c).length}</span></button>`).join('') + `<button id="trycat">Try it here<span>${PROJECTS.filter(canTry).length}</span></button>`;
let shown = PROJECTS; const TRY = { label: 'projects you can try', test: canTry };
function paint() {
  const q = state.q.trim().toLowerCase();
  shown = PROJECTS.filter(p => (state.cat === 'All' || p.c === state.cat) && (!state.pick || state.pick.test(p)) && (!q || hay(p).includes(q)));
  for (const el of $$('.card')) el.hidden = !shown.some(p => p.s === el.dataset.s), el.style.display = el.hidden ? 'none' : '';
  $('.none').hidden = !!shown.length;
  $$('#cats [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === state.cat && state.pick !== TRY)); $('#trycat').setAttribute('aria-pressed', state.pick === TRY);
  $$('#marq button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === state.pick?.label));
  const all = shown.length === PROJECTS.length;
  $('#note').innerHTML = all ? 'Click a project for the details.' : `<span>Showing ${shown.length} of ${PROJECTS.length}${state.pick ? ` for <b>${esc(state.pick.label)}</b>` : ''}</span><button id="clear">Show all projects</button>`;
  if (!all) $('#clear').onclick = () => show({});
}
function show(s, scroll) {
  Object.assign(state, { cat: 'All', q: '', pick: null }, s); if ($('#q').value !== state.q) $('#q').value = state.q;
  if (scroll) $('#projects').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  if (calm || scroll || !document.startViewTransition) return paint();
  // Name only the cards near the screen, so the shuffle stays cheap.
  const els = $$('.card'), near = () => els.forEach((c, i) => { const r = c.getBoundingClientRect(); c.style.viewTransitionName = r.height && r.bottom > -200 && r.top < innerHeight + 200 ? 'c' + i : '' });
  near(); const vt = document.startViewTransition(() => { paint(); near() });
  vt.ready.catch(() => {}); vt.finished.finally(() => els.forEach(c => c.style.viewTransitionName = ''));
}
$$('#cats [data-c]').forEach(b => b.onclick = () => { show({ cat: b.dataset.c }); beep(480) }); $('#trycat').onclick = () => { show({ pick: TRY }); beep(640) };
$('#q').oninput = e => { state.q = e.target.value; state.cat = 'All'; state.pick = null; paint() };

const SKILLS = ['Python', 'PyTorch', 'Machine Learning', 'Computer Vision', 'Google Colab', 'Arduino', 'JavaScript', 'Next.js', 'Three.js', 'WebGL', 'Supabase', 'Android', 'C#', 'Figma'];
const has = k => p => p.tech.includes(k) || (p.k || '').includes(k.toLowerCase());
const skill = hide => SKILLS.map(k => `<button data-k="${k}"${hide ? ' tabindex="-1" aria-hidden="true"' : ''}>${k}<sup>${PROJECTS.filter(has(k)).length}</sup></button>`).join('');
$('#marq').innerHTML = skill() + skill(true);
$('#marq').onclick = e => { const b = e.target.closest('button'); if (b) { show({ pick: { label: b.dataset.k, test: has(b.dataset.k) } }, true); beep(600) } };
$$('[data-cat]').forEach(b => b.onclick = () => show({ cat: b.dataset.cat }, true));
$('[data-go]').onclick = () => $('#about').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });

const com = { label: 'Community impact', test: p => p.com };
const FOCUS = [
  ['AI & ML', 'Training and comparing vision models such as ConvNeXt-Tiny, EfficientNet and Swin, and measuring speed and memory for real.', { cat: 'AI / ML' }, ['music-recommendation-markov-chain', 'concurrent-vs-parallel-ai-workloads', 'waste-classification-convnext-tiny']],
  ['IoT & Embedded', 'Connecting cameras, microcontrollers and displays into devices that react to the physical world.', { cat: 'IoT' }, ['smart-fan-iot-arduino', 'smart-waste-sorter']],
  ['Apps & Games', 'Browser games with online leaderboards, plus web, mobile and desktop apps built with Next.js, Supabase and C#.', { pick: { label: 'Apps & Games', test: p => /Games|Web|Mobile|Desktop/.test(p.c) } }, ['nibble', 'kang-parkir', 'last-sorter']],
  ['Community impact', 'Drawn to waste sorting, scam awareness, education and healthcare: problems people actually have.', { pick: com }, ['airvue', 'planet-of-the-aves', 'awas-ketipu']]];
$('#focus').innerHTML = FOCUS.map(([h, p, s, im]) => `<button><div class="fan">${im.filter(pic).map(i => `<img src="${pic(i)}" alt="" loading="lazy">`).join('')}</div><h3>${esc(h)}</h3><p>${esc(p)}</p><span>See ${PROJECTS.filter(x => s.cat ? x.c === s.cat : s.pick.test(x)).length} projects</span></button>`).join('');
$$('#focus button').forEach((b, i) => b.onclick = () => show(FOCUS[i][2], true));
paint();

// ---------- project window ----------
const dlg = $('#dlg'); let list = PROJECTS, idx = 0, stopDemo = null;
const note = (f, d) => { try { ctx ??= new AudioContext(); ctx.resume() } catch { return } const o = ctx.createOscillator(), g2 = ctx.createGain(), t = ctx.currentTime; o.type = 'triangle'; o.frequency.value = f; g2.gain.setValueAtTime(.09, t); g2.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g2).connect(ctx.destination); o.start(t); o.stop(t + d) };
function side(s, view) {
  stopDemo?.(); stopDemo = null; const box = $('#side'), p = PROJECTS.find(x => x.s === s);
  $$('#sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view));
  if (sound) view === 'full' ? song.pause() : song.play().catch(() => {}); // the game brings its own sound
  if (view === 'demo') { box.className = 'try'; box.innerHTML = ''; stopDemo = DEMOS[s](box, { beep, play: note, win: () => { found('demo'); track('try_demo', s) } }) || null }
  else if (view === 'full') { box.className = 'try full'; box.innerHTML = `<iframe src="${esc(p.play)}" title="${esc(p.t)}" allow="autoplay; fullscreen"></iframe><small>In Indonesian. To save a score online, use the full screen version.</small>`; track('play_here', s) }
  else { box.className = 'dimg'; box.innerHTML = p.full ? `<img src="${esc(p.full)}" alt="${esc(p.t)} cover">` : '' }
}
// Counted once per project and visit, through the site's own click counter.
const counted = new Set;
function track(label, slug) { if (counted.has(label + slug)) return; counted.add(label + slug); dispatchEvent(new CustomEvent('site:track', { detail: { type: 'click', label, slug } })) }
function fill() {
  const p = list[idx], demo = p.s in DEMOS, hero = p.s in HERO, views = [demo && ['demo', 'Try it'], p.play && ['full', 'Full game'], (demo || p.play) && ['pic', 'Poster']].filter(Boolean);
  const link = (url, text, label, main) => url ? `<a class="btn${main ? ' main' : ''}" href="${esc(url)}" target="_blank" rel="noreferrer" data-track="${label}" data-slug="${esc(p.s)}">${text}</a>` : '';
  const host = p.repo ? p.repo.includes('github.com') ? 'Source code' : 'Project files' : '';
  $('#dpos').textContent = `${idx + 1} of ${list.length}`;
  $('#dbody').innerHTML = `<div>${views.length ? `<div id="sw" role="group" aria-label="View">${views.map(v => `<button data-v="${v[0]}">${v[1]}</button>`).join('')}</div>` : ''}<div id="side"></div></div><div>
    <p class="kind">${esc(p.c)}${p.st ? ', ' + esc(p.st.toLowerCase()) : ''}</p><h2 id="dt">${esc(p.t)}</h2><p class="d">${esc(p.d[0] || p.tag)}</p>${p.d.length > 1 ? `<div id="rest" hidden>${p.d.slice(1).map(x => `<p class="d">${esc(x)}</p>`).join('')}</div><button id="more">Read more</button>` : ''}
    <div class="facts">${p.f.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div>
    <div class="row">${hero ? `<button class="btn main" id="jump" data-n="${HERO[p.s]}">Try the mini version</button>` : ''}${link(p.play, 'Play full screen', 'play_full', !hero)}${link(p.demo, p.play && p.demo && p.demo.includes('itch.io') ? 'itch.io page' : 'Live demo', 'live_demo', !hero && !p.play)}${link(p.win, 'Download for Windows', 'windows_app', true)}${link(p.apk, 'Android app', 'android_app')}${link(p.repo, host, 'source_code')}</div>
    <h3>Built with</h3><div class="chips" id="tech">${p.tech.map(t => `<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><p class="page"><a href="/projects/${esc(p.s)}">Open as a page</a></p></div>`;
  side(p.s, demo ? 'demo' : 'pic'); $$('#sw button').forEach(b => b.onclick = () => side(p.s, b.dataset.v));
  const more = $('#more'); if (more) more.onclick = () => { $('#rest').hidden = false; more.remove() };
  const jump = $('#jump'); if (jump) jump.onclick = () => { dlg.close(); $('#top').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); tabs[+jump.dataset.n].click(); track('try_demo', p.s) };
  $$('#tech [data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; dlg.close(); show({ pick: { label: k, test: has(k) } }, true) });
  dispatchEvent(new CustomEvent('site:track', { detail: { type: 'project_view', slug: p.s } }));
}
const thumb = s => { const c = $(`.card[data-s="${s}"]`); return c && !c.hidden ? $('.pic img', c) : null };
function morph(a, change, b) {
  if (calm || !document.startViewTransition || !a()) return change();
  const x = a(); x.style.viewTransitionName = 'cover';
  const vt = document.startViewTransition(async () => { change(); x.style.viewTransitionName = ''; const y = b(); if (y) { y.style.viewTransitionName = 'cover'; await y.decode?.().catch(() => {}) } });
  vt.ready.catch(() => {}); vt.finished.finally(() => { const y = b(); if (y) y.style.viewTransitionName = '' });
}
const seen = new Set;
function open(s, near) {
  if (!PROJECTS.some(p => p.s === s)) return;
  seen.add(s); if (seen.size > 2) found('proj');
  list = shown.some(p => p.s === s) ? shown : PROJECTS; idx = list.findIndex(p => p.s === s); touring = false; endGame(true); beep(560);
  morph(() => near ? thumb(s) : null, () => { fill(); dlg.classList.remove('flip'); dlg.showModal(); $('#side canvas')?.focus({ preventScroll: true }); dlg.scrollTop = 0; document.documentElement.style.overflow = 'hidden' }, () => $('.dimg img', dlg));
}
function step(d) { idx = (idx + d + list.length) % list.length; seen.add(list[idx].s); if (seen.size > 2) found('proj'); dlg.style.setProperty('--dx', d * 28 + 'px'); fill(); dlg.scrollTop = 0; dlg.classList.remove('flip'); void dlg.offsetWidth; dlg.classList.add('flip'); beep(500 + d * 60) }
cards.onclick = e => { const c = e.target.closest('.card'); if (!c || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(c.dataset.s, true) };
$$('[data-open]').forEach(b => { b.hidden = !PROJECTS.some(p => p.s === b.dataset.open) }); $$('[data-open]').forEach(b => b.onclick = () => open(b.dataset.open));
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#shut').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close() };
dlg.onclose = () => { stopDemo?.(); stopDemo = null; if (sound && song.paused) song.play().catch(() => {}); document.documentElement.style.overflow = ''; $('#dbody').innerHTML = '' };
dlg.onkeydown = e => { if (e.target.closest('#side.try')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) };

// ---------- contact ----------
const TOPICS = [
  ['an internship', 'Internship opportunity', 'We have an internship opening and your projects caught our eye. Do you have time for a short call this week?'],
  ['a project together', 'Project idea', 'I have a project in mind that fits what you build. Can I tell you more about it?'],
  ['one of your projects', 'Question about your project', 'I tried one of your projects and would like to know how you built it.']];
function topic(i) {
  const [, su, body] = TOPICS[i], full = `Hi Filemon,\n\n${body}\n\n`;
  $('#mail').textContent = body; press('#topics', $$('#topics button')[i]);
  $('#send').href = `https://mail.google.com/mail/?view=cm&fs=1&to=filemonmatthew%40gmail.com&su=${encodeURIComponent(su)}&body=${encodeURIComponent(full)}`;
}
$('#topics').innerHTML = TOPICS.map(t => `<button>${t[0]}</button>`).join('');
$$('#topics button').forEach((b, i) => b.onclick = () => { topic(i); beep(520 + i * 80) }); topic(0);
$('#copy').onclick = async e => {
  const b = e.currentTarget, was = 'Copy filemonmatthew@gmail.com';
  try { await navigator.clipboard.writeText('filemonmatthew@gmail.com'); b.textContent = 'Email copied' } catch { b.textContent = 'filemonmatthew@gmail.com' }
  beep(880); setTimeout(() => b.textContent = was, 2000);
};

// ---------- numbers count up once ----------
if (!calm) $$('[data-n]').forEach(b => { const n = +b.dataset.n, t0 = performance.now(); (function up(t) { const k = Math.min(1, Math.max(0, (t - t0) / 900)); b.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(up) })(t0) });

// ---------- skill map: drag any circle, everything it touches follows ----------
{
  const box = $('#map'), net = $('#net'), x = net.getContext('2d'), HUE = { Games: '#fb923c', Web: '#38bdf8', 'AI / ML': '#a78bfa', Mobile: '#f472b6', IoT: '#34d399', Desktop: '#facc15' };
  const N = [], E = [], KEYS = ['Python', 'Machine Learning', 'Computer Vision', 'Google Colab', 'Arduino', 'JavaScript', 'Web Audio', 'Supabase', 'Android', 'Vercel', 'C#', 'Figma'];
  PROJECTS.forEach(p => N.push({ p, id: p.t, c: HUE[p.c] })); KEYS.forEach(k => N.push({ k, id: k, c: '#22d3ee' }));
  N.forEach((n, i) => { if (n.k) N.forEach((m, j) => { if (m.p && has(n.k)(m.p)) E.push([i, j]) }) });
  const link = N.map((_, i) => new Set(E.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : [])));
  box.insertAdjacentHTML('beforeend', N.map((n, i) => n.p ? `<button class="nd" data-i="${i}" style="--c:${n.c}" aria-label="${esc(n.id)}">${n.p.img ? `<img src="${n.p.img}" alt="" draggable="false" loading="lazy">` : ''}</button>` : `<button class="nd sk" data-i="${i}">${n.k}</button>`).join(''));
  $('#legend').innerHTML = Object.entries(HUE).map(([k, c]) => `<span style="--c:${c}">${k}</span>`).join('');
  const els = $$('.nd', box); let w = 0, h = 0, heat = 0, run = false, hot = -1, pin = -1, drag = null, seenMap = false;
  const say = i => { const n = N[i]; $('#cap').innerHTML = i < 0 ? 'Point at a project or a skill to see what connects.' : n.p ? `<b>${esc(n.id)}</b> <span>${esc(n.p.tag)}</span>` : `<b>${esc(n.k)}</b> <span>used in ${link[i].size} projects: ${[...link[i]].map(j => esc(N[j].p.t.split(':')[0])).join(', ')}</span>` };
  function light(i) { hot = i; els.forEach((e, j) => { e.classList.toggle('dim', i >= 0 && j !== i && !link[i].has(j)); e.classList.toggle('hot', j === i) }); say(i); paintMap() }
  function fit() {
    const W0 = w; w = box.clientWidth; h = box.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio || 1, 2); net.width = w * d; net.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
    N.forEach((n, i) => { const e = els[i]; n.w = e.offsetWidth / 2; n.h = e.offsetHeight / 2; if (!W0) { const a = i * 2.4, r = .1 + .36 * Math.sqrt(i / N.length); n.x = w * (.5 + Math.cos(a) * r); n.y = h * (.5 + Math.sin(a) * r); n.vx = n.vy = 0 } });
    if (calm || !W0) for (let i = 0; i < 260; i++) sim(1 - i / 300); wake(.35); paintMap();
  }
  function sim(k) {
    const L = Math.sqrt(w * h / N.length);
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j]; let dx = a.x - b.x || .1, dy = a.y - b.y || .1; const d = Math.hypot(dx, dy); let f = d < L * 2.2 ? L * L / d * .0065 : 0; const lap = a.w + b.w + 6 - Math.abs(dx), lap2 = a.h + b.h + 8 - Math.abs(dy); if (lap > 0 && lap2 > 0) f += Math.min(lap, lap2) * .16; f = Math.min(f, 9) / d; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f }
    for (const [i, j] of E) { const a = N[i], b = N[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - L * 1.05) * .006 / d * k; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f }
    for (const n of N) { n.vx += (w / 2 - n.x) * .0024 * k; n.vy += (h / 2 - n.y) * .006 * k; n.vx *= .8; n.vy *= .8; if (n !== drag?.n) { n.x += n.vx; n.y += n.vy } n.x = Math.max(n.w + 4, Math.min(w - n.w - 4, n.x)); n.y = Math.max(n.h + 4, Math.min(h - n.h - 4, n.y)) }
  }
  function paintMap() {
    if (!w) return; x.clearRect(0, 0, w, h);
    for (const [i, j] of E) { const on = hot === i || hot === j, a = N[i], b = N[j]; x.globalAlpha = hot < 0 ? .3 : on ? 1 : .07; x.strokeStyle = on ? b.c : '#7c83a8'; x.lineWidth = on ? 2.2 : 1; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo((a.x + b.x) / 2 + (b.y - a.y) * .12, (a.y + b.y) / 2 - (b.x - a.x) * .12, b.x, b.y); x.stroke() } x.globalAlpha = 1;
    N.forEach((n, i) => els[i].style.transform = `translate(${n.x - n.w}px,${n.y - n.h}px)`);
  }
  function wake(v) { heat = Math.max(heat, v); if (!run && !calm) { run = true; requestAnimationFrame(function f() { sim(1); paintMap(); heat -= .006; if (heat > 0 || drag) requestAnimationFrame(f); else run = false }) } }
  box.addEventListener('pointerdown', e => { const b = e.target.closest('.nd'); if (!b) { pin = -1; return light(-1) } const n = N[b.dataset.i], r = box.getBoundingClientRect(); drag = { n, b, i: +b.dataset.i, ox: e.clientX - r.left - n.x, oy: e.clientY - r.top - n.y, sx: e.clientX, sy: e.clientY, far: false }; b.setPointerCapture(e.pointerId); light(drag.i) });
  box.addEventListener('pointermove', e => { if (!drag) return; const r = box.getBoundingClientRect(); if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.far = true; if (drag.far) { drag.n.x = e.clientX - r.left - drag.ox; drag.n.y = e.clientY - r.top - drag.oy; if (calm) { sim(1); paintMap() } wake(1) } });
  for (const ev of ['pointerup', 'pointercancel']) box.addEventListener(ev, () => { if (!drag) return; const d = drag; drag = null; if (d.far) { d.b.dataset.moved = 1; found('map'); beep(420, .08) } setTimeout(() => delete d.b.dataset.moved) });
  box.addEventListener('click', e => { const b = e.target.closest('.nd'); if (!b || b.dataset.moved) return; const i = +b.dataset.i; if (N[i].p) open(N[i].p.s); else { pin = pin === i ? -1 : i; light(pin); beep(600) } });
  box.addEventListener('pointerover', e => { const b = e.target.closest('.nd'); if (b && !drag && e.pointerType === 'mouse') light(+b.dataset.i) });
  box.addEventListener('pointerleave', () => { if (!drag) light(pin) });
  box.addEventListener('focusin', e => { const b = e.target.closest('.nd'); if (b && !drag) light(+b.dataset.i) });
  new ResizeObserver(fit).observe(box);
}

// ---------- hero ripple ----------
{
  const c = $('#rip'), r = c.getContext('2d'), hero = $('.hero'); let waves = [], live = false;
  hero.addEventListener('click', e => {
    if (e.target.closest('a,button,.demo,input')) return; const b = hero.getBoundingClientRect();
    if (!calm) { waves.push({ x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }); if (!live) { live = true; c.width = b.width; c.height = b.height; requestAnimationFrame(go) } }
    beep(300 + e.clientX / innerWidth * 500, .3, 'sine', .05); found('ripple');
  });
  function go(now) {
    r.clearRect(0, 0, c.width, c.height); waves = waves.filter(w => now - w.t < 1700);
    for (const w of waves) { const R = Math.max(0, now - w.t) * .62, f = 1 - (now - w.t) / 1700; for (let x = Math.floor((w.x - R - 60) / 24) * 24; x < w.x + R + 60; x += 24) for (let y = Math.floor((w.y - R - 60) / 24) * 24; y < w.y + R + 60; y += 24) { const dx = x - w.x, dy = y - w.y, d = Math.hypot(dx, dy), k = 1 - Math.abs(d - R) / 60; if (k <= 0) continue; r.globalAlpha = k * f; r.fillStyle = (x / 24 + y / 24) % 2 ? '#22d3ee' : '#a78bfa'; r.beginPath(); r.arc(x + dx / (d || 1) * k * 12, y + dy / (d || 1) * k * 12, 1 + k * 3.2, 0, 7); r.fill() } }
    if (waves.length) requestAnimationFrame(go); else { live = false; r.clearRect(0, 0, c.width, c.height) }
  }
}

// ---------- surprise me ----------
$('#luck').onclick = () => {
  const near = $$('.card').filter(c => { const r = c.getBoundingClientRect(); return !c.hidden && r.bottom > 80 && r.top < innerHeight - 40 }), pool = shown.length ? shown : PROJECTS, win = pool[Math.random() * pool.length | 0].s;
  if (calm || near.length < 2) return open(win); let n = 0; $('#luck').disabled = true;
  (function hop() { near.forEach(c => c.classList.remove('hop')); if (n > 9) { $('#luck').disabled = false; return open(win) } near[n % near.length].classList.add('hop'); beep(400 + n * 45, .05); n++; setTimeout(hop, 50 + n * n * 2) })();
};

// ---------- quick search (Ctrl K or /) ----------
const pal = $('#pal'), pq = $('#pq'), pl = $('#pl'); let hits = [], at2 = 0;
const goTo = id => () => $(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
const ACTS = [
  ['Go to projects', 'Page', goTo('#projects')], ['Go to the skill map', 'Page', goTo('#skills')], ['Go to about', 'Page', goTo('#about')], ['Contact Filemon', 'Page', goTo('#contact')],
  ['Play the mini game', 'Action', () => { goTo('#top')(); tabs[1].click(); setTimeout(start, 500) }], ['Projects you can try here', 'Page', () => show({ pick: TRY }, true)], ['Surprise me with a project', 'Action', () => open(PROJECTS[Math.random() * PROJECTS.length | 0].s)], ['Turn sound on or off', 'Action', () => $('#snd').click()],
  ...PROJECTS.map(p => [p.t, p.c, () => open(p.s), hay(p)]), ...SKILLS.map(k => [k, 'Skill', () => show({ pick: { label: k, test: has(k) } }, true)])];
function look() {
  const q = pq.value.trim().toLowerCase(), rank = a => a[0].toLowerCase().startsWith(q) ? 0 : a[0].toLowerCase().includes(q) ? 1 : 2;
  hits = (q ? ACTS.filter(a => (a[0] + ' ' + a[1] + ' ' + (a[3] || '')).toLowerCase().includes(q)).sort((a, b) => rank(a) - rank(b)) : ACTS).slice(0, 9); at2 = 0;
  pl.innerHTML = hits.map((a, i) => `<li role="option" id="o${i}" data-i="${i}">${esc(a[0])}<span>${a[1]}</span></li>`).join('') || '<li class="nil">Nothing found. Try "game" or "Python".</li>'; mark2();
}
function mark2() { $$('li', pl).forEach((l, i) => l.setAttribute('aria-selected', i === at2)); pq.setAttribute('aria-activedescendant', 'o' + at2); $(`#o${at2}`)?.scrollIntoView({ block: 'nearest' }) }
function runHit(i) { const h = hits[i]; if (!h) return; pal.close(); h[2]() }
function palette() { if (dlg.open || pal.open) return; pq.value = ''; look(); pal.showModal(); pq.focus() }
$('#kbtn').onclick = palette; pq.oninput = look; pal.onclick = e => { if (e.target === pal) pal.close() };
pl.onclick = e => { const l = e.target.closest('[data-i]'); if (l) runHit(+l.dataset.i) };
pl.onpointermove = e => { const l = e.target.closest('[data-i]'); if (l && +l.dataset.i !== at2) { at2 = +l.dataset.i; $$('li', pl).forEach((x, i) => x.setAttribute('aria-selected', i === at2)) } };
pq.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && hits.length) { e.preventDefault(); at2 = (at2 + d + hits.length) % hits.length; mark2() } if (e.key === 'Enter') { e.preventDefault(); runHit(at2) } };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); palette() } });

// ---------- visitor missions ----------
const QUEST = [['ripple', 'Click an empty spot at the top of the page', '#top'], ['ai', 'Box the bottle with over 80% confidence', '#top', 0], ['game', 'Defeat 20 trash monsters', '#top', 1], ['app', 'Catch a scam message', '#top', 2], ['iot', 'Get the fan to switch on', '#top', 3], ['map', 'Drag something on the skill map', '#skills'], ['demo', 'Try a demo inside a project', '#projects'], ['proj', 'Look inside 3 projects', '#projects']];
let done = new Set((store.get('quest') || '').split(',').filter(k => QUEST.some(q => q[0] === k))), tt;
function quests() {
  $('#qn').textContent = `${done.size}/${QUEST.length}`; $('#quest').style.setProperty('--p', done.size / QUEST.length * 360 + 'deg');
  $('#ql').innerHTML = QUEST.map(([k, t], i) => `<button data-i="${i}" class="${done.has(k) ? 'ok' : ''}"><i>${done.has(k) ? '<svg viewBox="0 0 24 24"><path d="m5 13 5 5 9-11"/></svg>' : ''}</i>${t}</button>`).join('');
  $$('#ql button').forEach((b, i) => b.onclick = () => { $('#qbox').hidden = true; $('#quest').setAttribute('aria-expanded', false); goTo(QUEST[i][2])(); if (QUEST[i][3] !== undefined) tabs[QUEST[i][3]].click() });
}
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2600) }
function found(k) {
  if (done.has(k)) return; done.add(k); store.set('quest', [...done].join()); quests(); beep(660, .1); setTimeout(() => beep(990, .16), 100);
  if (done.size < QUEST.length) toast(`Mission done, ${QUEST.length - done.size} to go`); else { toast('All missions done. Thanks for exploring!'); party() }
}
$('#quest').onclick = () => { const b = $('#qbox'); b.hidden = !b.hidden; $('#quest').setAttribute('aria-expanded', !b.hidden) };
$('#qreset').onclick = () => { done = new Set; store.set('quest', ''); quests() };
addEventListener('pointerdown', e => { if (!e.target.closest('#qbox,#quest')) { $('#qbox').hidden = true; $('#quest').setAttribute('aria-expanded', false) } });
function party() {
  if (calm) return; const c = document.createElement('canvas'); c.className = 'party'; c.width = innerWidth; c.height = innerHeight; (dlg.open ? dlg : document.body).append(c);
  const p = c.getContext('2d'), P = Array.from({ length: 150 }, (_, i) => ({ x: c.width * (i % 2 ? .05 : .95), y: c.height * .8, vx: (i % 2 ? 1 : -1) * (3 + Math.random() * 13), vy: -8 - Math.random() * 15, r: Math.random() * 6, c: ['#a78bfa', '#22d3ee', '#fff', '#f472b6'][i % 4] })), t0 = performance.now();
  requestAnimationFrame(function f(t) { p.clearRect(0, 0, c.width, c.height); for (const q of P) { q.vy += .42; q.vx *= .985; q.x += q.vx; q.y += q.vy; q.r += .15; p.save(); p.translate(q.x, q.y); p.rotate(q.r); p.fillStyle = q.c; p.fillRect(-6, -4, 12, 8 * Math.abs(Math.cos(q.r))); p.restore() } if (t - t0 < 3400) requestAnimationFrame(f); else c.remove() });
}
quests();

// ---------- buttons lean toward the mouse ----------
if (fine && !calm) $$('.hero .btn, .cta .btn, .hire').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .16}px ${(e.clientY - r.top - r.height / 2) * .28}px` }); b.addEventListener('pointerleave', () => b.style.translate = '') });

// A link such as /#p-nibble opens that project.
if (location.hash.startsWith('#p-')) { const s = location.hash.slice(3); $('#projects').scrollIntoView(); open(s) }
}
