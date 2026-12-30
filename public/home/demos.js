// Small demos shown inside the project window. Each one gets an empty element and
// returns an optional clean-up function. Rules and drawings come from project-art.js.
const DEMOS = (() => {
const css = getComputedStyle(document.documentElement), FONT = css.getPropertyValue('--font-dmsans') || 'sans-serif', HEAD = css.getPropertyValue('--font-sora') || 'sans-serif';
const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)], rp = warungKit.rp;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const any = a => a[Math.random() * a.length | 0], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]] } return a };
// Runs f(dt) every frame until stopped.
const loop = f => { let on = true, last = performance.now(); requestAnimationFrame(function go(t) { if (!on) return; const dt = Math.min(.034, Math.max(0, (t - last) / 1000)); last = t; if (!document.hidden) f(dt); if (on) requestAnimationFrame(go) }); return () => on = false };

// ---------- Kang Parkir Legend ----------
function parkir(el, { beep, win }) {
  el.innerHTML = `<p class="ask">Guide the driver into the glowing spot. Hold left or right, then shout stop.</p>
    <div class="pk"><canvas tabindex="-1" aria-label="Parking game. Hold the left or right arrow key, press space to stop."></canvas><div class="pkh"><span></span><b></b></div><div class="pko" hidden></div></div>
    <div class="pkb"><button data-k="L">Left</button><button data-k="S" class="stop">Hop! Stop</button><button data-k="R">Right</button></div>`;
  const cv = q('canvas', el), K = parkirKit(cv), { G, SX, SY, START, DRIVERS, cen, place, corners, sat, box, rr, T, car, kang, cl, rnd, X } = K, held = { L: 0, R: 0 };
  Object.assign(G, { t: 0, kx: 0, sh: '', sht: 0, pr: 0, car: null });
  const NAMES = { santai: 'relaxed, follows your calls', chat: 'texting, reacts late', belajar: 'learning, mixes up left and right' };
  let cars, idx, total, slots, tgt, phase, pt, hist, msg, msgT, shake;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w) K.fit(w, h, Math.min(2, devicePixelRatio || 1)) }, ro = new ResizeObserver(fit); ro.observe(cv);
  const mk = k => ({ k, D: DRIVERS[k], rx: 0, ry: 0, th: 0, s: 0, col: DRIVERS[k].col });
  const set = p => { phase = p; pt = 0 }, say = (t, c) => { msg = [t, c]; msgT = 1.6 };
  function reset() { cars = ['santai', 'chat', 'belajar']; idx = 0; total = 0; q('.pko', el).hidden = true; arrive() }
  function arrive() {
    tgt = G.tgt = int(0, 3); slots = SX.map((_, i) => i === tgt || Math.random() < .35 ? null : mk(any(['santai', 'travel', 'sayur', 'raka'])));
    const c = G.car = mk(cars[idx]); let o = rnd(35, 62) * (Math.random() < .5 ? -1 : 1); const x = SX[tgt]; if (x + o < -160 || x + o > 150) o = -o;
    c.x0 = x + o; c.vv = 0; place(c, c.x0, START + 260, 0); hist = []; shake = 0;
    G.kx = x + (o > 0 ? -52 : 52); if (G.kx > 84) G.kx = x - 52; G.kx = Math.max(G.kx, -184); set('arrive');
    q('.pkh span', el).textContent = `${c.D.n}: ${NAMES[c.k]}`; q('.pkh b', el).textContent = `Car ${idx + 1} of 3`;
  }
  function next() { idx++; if (idx < 3) return arrive(); set('end'); const o = q('.pko', el); o.hidden = false; o.innerHTML = `<strong>${rp(total)} earned</strong><p>${total >= 13000 ? 'A real Kang Parkir Legend.' : 'Not bad for a first shift.'}</p><button class="btn main">Park again</button>`; q('button', o).onclick = reset; if (total) win() }
  const hop = () => { const c = G.car; if (phase === 'drive' && !c.hop) { c.hop = G.t + c.D.delay; G.sh = 'HOP HOP HOP!'; G.sht = .7; beep(500, .12, 'square') } };
  function judge() {
    const c = G.car, [x, y] = cen(c), sx = SX[tgt], inn = y < 217 && corners(c, 2).every(p => Math.abs(p[0] - sx) < 36);
    if (!inn) { say('Not in the spot, try again', '#fff'); beep(160, .2, 'sawtooth'); c.hop = 0; return set('retreat') }
    const s = 100 - Math.abs(x - sx) * 3 - Math.abs(c.th * 57.3) * 2 - Math.abs(y - SY) * 1.1, pay = Math.round((s >= 82 ? 5000 : s >= 58 ? 3000 : 2000) * c.D.pay / 500) * 500;
    total += pay; say(`${s >= 82 ? 'Perfect!' : s >= 58 ? 'Good enough' : 'A bit crooked'} +${rp(pay)}`, s >= 82 ? '#ffd21f' : '#8dfba0'); beep(880, .2); set('done');
  }
  const crash = t => { say(t, '#ff8a7d'); shake = .5; G.car.dent = 1; beep(90, .35, 'sawtooth'); set('crash') };
  const stop = loop(dt => {
    G.t += dt; pt += dt; G.sht -= dt; msgT -= dt; shake -= dt; const c = G.car, w = held.L - held.R; G.phase = phase;
    if (w && phase === 'drive' && G.sht < .15) { G.sh = w > 0 ? 'KIRI KIRI!' : 'KANAN KANAN!'; G.sht = .7; beep(w > 0 ? 330 : 390, .06, 'square') }
    if (phase === 'arrive') { const k = Math.min(1, pt / .8); place(c, c.x0, START + 260 * (1 - k) ** 2, 0); if (k === 1) set('drive') }
    else if (phase === 'drive') {
      hist.push([G.t, held.R - held.L]); while (hist.length > 1 && hist[1][0] <= G.t - c.D.delay) hist.shift();
      let want = hist[0][0] <= G.t - c.D.delay ? hist[0][1] : 0; if (c.D.rev) want = -want; c.s += cl(want - c.s, -6 * dt, 6 * dt);
      const V = 46 * c.D.v; if (c.hop && G.t >= c.hop) c.vv *= Math.exp(-dt * 15); else c.vv += (V - c.vv) * Math.min(1, dt * 4);
      c.th += c.s * c.vv / 68 * dt; if (!want) c.th -= c.th * c.D.assist * dt; c.th = cl(c.th, -1.15, 1.15); c.rx += Math.sin(c.th) * c.vv * dt; c.ry -= Math.cos(c.th) * c.vv * dt;
      const P = corners(c, 1), d = cen(c)[1] - SY; c.sn = d < 150 && !c.hop ? d : null;
      if (slots.some((s, i) => s && sat(P, box(SX[i] - s.D.w / 2 + 2, SY - s.D.l / 2 + 2, s.D.w - 4, s.D.l - 4)))) crash('Scratched another car!'); else if (sat(P, box(82, 125, 10, 130))) crash('That was the fence!'); else if (P.some(p => p[1] < 134)) crash('Too far, into the shop!'); else if (P.some(p => Math.abs(p[0]) > 200)) crash('That is not a parking spot!');
      else if (c.hop && G.t >= c.hop && c.vv < 4) judge();
    } else if (phase === 'retreat' && pt > .8) { const [x, y] = cen(c), k = Math.min(1, dt * 5); place(c, x + (c.x0 - x) * k, y + (START - y) * k, c.th * (1 - k)); if (Math.abs(y - START) < 4) { c.s = 0; c.vv = 0; hist = []; set('drive') } }
    else if (phase === 'crash' && pt > 1.2) next(); else if (phase === 'done' && pt > 1.5) next();
    if (!K.begin()) return; if (shake > 0) X.translate(rnd(-7, 7), rnd(-7, 7));
    if (phase !== 'end') { const x = SX[tgt]; rr(X, x - 31, 142, 62, 106, 6, '#ffd21f' + (Math.sin(G.t * 6) > 0 ? '77' : '44')) }
    if (phase === 'drive') { let x = c.rx, y = c.ry, th = c.th; X.fillStyle = '#ffffffb0'; for (let i = 0; i < 120; i++) { th = cl(th + c.s * 2 / 68, -1.15, 1.15); x += Math.sin(th) * 2; y -= Math.cos(th) * 2; if (y < 145) break; if (i % 7 === 5 && i > 8) { X.beginPath(); X.arc(x, y, 3, 0, 7); X.fill() } } }
    slots.forEach((s, i) => s && car(s, SX[i], SY, 0)); car(c, ...cen(c), c.th);
    kang(G.kx, 320, 1.05, G.sht > 0 ? (G.sh[0] === 'H' ? 'S' : G.sh[1] === 'I' ? 'L' : 'R') : '', G.t);
    if (G.sht > 0) { const h = G.sh[0] === 'H'; X.font = `700 17px ${FONT}`; const tw = X.measureText(G.sh).width + 24; rr(X, G.kx - tw / 2, 203, tw, 30, 10, h ? '#e0262b' : '#ffd21f'); X.fillStyle = h ? '#fff' : '#2a1a14'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(G.sh, G.kx, 219) }
    if (msgT > 0 && msg) { X.font = `800 25px ${HEAD}`; X.textAlign = 'center'; X.lineWidth = 7; X.lineJoin = 'round'; X.strokeStyle = '#2a1a14'; X.strokeText(msg[0], 0, 400); X.fillStyle = msg[1]; X.fillText(msg[0], 0, 400) }
  });
  qa('.pkb button', el).forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { if (k === 'S') return hop(); held[k] = 1; b.classList.add('on'); try { b.setPointerCapture(e.pointerId) } catch {} }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { if (k !== 'S') { held[k] = 0; b.classList.remove('on') } }; b.onclick = e => { if (k === 'S' && !e.detail) hop() } });
  const host = el.closest('dialog') || el, kd = e => { const k = { ArrowLeft: 'L', ArrowRight: 'R' }[e.key]; if (k) { held[k] = 1; e.preventDefault(); e.stopPropagation() } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); hop() } };
  const ku = e => { const k = { ArrowLeft: 'L', ArrowRight: 'R' }[e.key]; if (k) held[k] = 0 };
  host.addEventListener('keydown', kd, true); host.addEventListener('keyup', ku); reset(); return () => { host.removeEventListener('keydown', kd, true); host.removeEventListener('keyup', ku); stop(); ro.disconnect() };
}

// ---------- Warung Madura 24 Jam ----------
function warung(el, { beep, win }) {
  const { WHO, note, coin } = warungKit, GOODS = [['noodles', 3500], ['eggs', 2500], ['water', 4000], ['bread', 5000], ['crackers', 2000], ['soap', 4500], ['batteries', 8000], ['rice', 14000], ['hot coffee', 5000]];
  const NAME = { mhs: 'Mas Yoga', eni: 'Bu Eni', ojol: 'Bang Ojol', bocil: 'Bocil', nenek: 'Mbah Sum' }, HI = { mhs: 'Another thesis revision. I need soup.', eni: 'My kid just told me: eggs for school tomorrow.', ojol: 'Quick, my passenger is waiting!', bocil: 'Mama sent me. Can I keep the change?', nenek: 'I had it memorised a minute ago.' };
  let who, n, ok, c, hand, picked, left, busy, till;
  function reset() { who = mix(Object.keys(WHO)).slice(0, 4); n = 0; ok = 0; till = 0; ask() }
  function ask() {
    const it = mix(GOODS).slice(0, 2).map(g => [g[0], g[1], int(1, 2)]), tot = it.reduce((a, g) => a + g[1] * g[2], 0), up = [10000, 20000, 50000, 100000].filter(v => v > tot);
    c = { k: who[n], it, tot, cash: Math.random() < .6 ? up[0] : up[1] || up[0], mood: 'biasa' }; hand = 0; picked = []; left = 1; busy = false; draw();
  }
  function draw(t) {
    el.innerHTML = `<p class="ask">Give the right change. Like in the game, nobody tells you how much.</p>
    <div class="wr"><div class="guy">${WHO[c.k].a(c.mood)}</div><div class="wtalk"><b>${NAME[c.k]}</b><span class="cnt">${n + 1} of ${who.length}</span><p>${t || HI[c.k]}</p><div class="pat"><i></i></div></div></div>
    <div class="bill"><div><span>Buys ${c.it.map(g => `${g[2]} ${g[0]}`).join(', ')}</span><b>${rp(c.tot)}</b></div><div class="paid"><span>Pays with</span><div class="nt">${note(c.cash, 'RUPIAH')}</div></div></div>
    <div class="den">${[500, 1000, 2000, 5000, 10000, 20000, 50000].map(v => `<button data-v="${v}" aria-label="Add ${rp(v)}">${v < 2000 ? coin(v) : note(v, 'RUPIAH')}</button>`).join('')}<button class="cl">Clear</button></div>
    <div class="give"><span>In your hand <b>${rp(hand)}</b></span><button class="btn main">Give change</button></div>`;
    qa('[data-v]', el).forEach(b => b.onclick = () => { if (busy) return; hand += +b.dataset.v; q('.give b', el).textContent = rp(hand); beep(700 + hand / 80, .05) });
    q('.cl', el).onclick = () => { if (busy) return; hand = 0; q('.give b', el).textContent = rp(0) }; q('.give .btn', el).onclick = give;
  }
  function react(m, t) { c.mood = m; q('.guy', el).innerHTML = WHO[c.k].a(m); q('.wtalk p', el).textContent = t }
  function go() { setTimeout(() => { if (!el.isConnected) return; n++; if (n < who.length) return ask(); busy = true; el.innerHTML = `<div class="done"><div class="guy">${WHO.eni.a('senang')}</div><strong>${ok} of ${who.length} exactly right</strong><p>${rp(till)} in the drawer. ${ok === who.length ? 'You could run the night shift.' : 'The dawn crowd will be harder.'}</p><button class="btn main">Open again</button></div>`; q('button', el).onclick = reset; if (ok) win() }, 1500) }
  function give() {
    if (busy) return; const need = c.cash - c.tot, d = hand - need;
    if (d < 0) { left -= .2; beep(180, .15, 'sawtooth'); return react('kesal', 'This is short, Cak.') }
    busy = true; if (d > 0) { till += c.tot - d; beep(240, .25); react('senang', `${rp(d)} too much. My lucky day!`) } else { ok++; till += c.tot; beep(880, .2); react('senang', left > .45 ? 'Exact, and fast!' : 'Exact. Thanks, Cak!') } go();
  }
  const stop = loop(dt => { if (busy) return; left -= dt / 32; const b = q('.pat i', el); if (b) { b.style.width = Math.max(0, left * 100) + '%'; b.style.background = left > .45 ? '#28a867' : left > .2 ? '#fbbf24' : '#e5322d' } if (left <= 0) { busy = true; react('marah', 'Too slow. I am leaving!'); beep(120, .3, 'sawtooth'); go() } });
  reset(); return stop;
}

// ---------- Awas Ketipu! ----------
function awas(el, { beep, win }) {
  // Chats follow the game's evidence types: phone book, notes, official sites, bank records. Translated from Indonesian.
  const PHONE = { 'My son Rudi': '0812-4471', 'Bank Kita': '0811-2090', 'Clinic Sehat': '0813-5582' }, NOTES = { 'Parcel, pan set': 'COD Rp85.000', 'Mas Joko, water': 'Rp19.000 each', 'Plumber': 'Thursday, Rp120.000' }, SITES = { 'Bank Kita': 'bankkita.example', 'Clinic Sehat': 'kliniksehat.example' }, BANK = { 'Bu Yuni': '+ Rp185.000', 'Electricity': '- Rp210.000' };
  const CH = [
    ['My son Rudi', '0812-4417', 'Mum, leave the spare key under the pot. My friend will pick it up.', 1, 'phone', 'Rudi is 0812-4471 in the phone book. The last two digits are swapped.'],
    ['My son Rudi', '0812-4471', 'Mum, I will drop by on Sunday. Want anything from town?', 0, 'phone', 'The number matches the phone book.'],
    ['Courier', 'Not saved', 'Your pan set is close. COD Rp58.000, please have cash ready.', 1, 'notes', 'The notes say COD Rp85.000, not Rp58.000.'],
    ['Water delivery', 'Not saved', 'This is Mas Joko. 2 refills are on the porch, that is Rp38.000.', 0, 'notes', 'Two times Rp19.000 is Rp38.000. It adds up.'],
    ['Plumber', 'Not saved', 'I will come on Thursday as agreed. The fee is Rp120.000.', 0, 'notes', 'The day and the fee match the notes.'],
    ['Bank Kita', '0811-2090', 'There is a service update. Read more: info.bankklta.example', 1, 'sites', 'The real site is bankkita.example. This one is spelled bankklta.'],
    ['Clinic Sehat', '0813-5582', 'This month\'s doctor schedule: jadwal.kliniksehat.example', 0, 'sites', 'The address really ends in kliniksehat.example.'],
    ['Bu Yuni', 'Not saved', 'I have transferred Rp185.000 for the cakes. I will collect them this afternoon.', 0, 'bank', 'Rp185.000 from Bu Yuni did arrive.'],
    ['Pak Yusuf', 'Not saved', 'I have transferred Rp150.000 for the cakes. Can my driver collect them now?', 1, 'bank', 'No money from Pak Yusuf in the bank records.']];
  const TOOL = { phone: ['Phone book', PHONE], notes: ['Notes', NOTES], sites: ['Official sites', SITES], bank: ['Bank', BANK] };
  let deck, n, ok, p, live, tool, c;
  const scene = m => `<svg viewBox="70 14 260 200" aria-hidden="true">${awasKit.gran(m)}</svg>`;
  function reset() { deck = mix([...mix(CH.filter(x => x[3])).slice(0, 3), ...mix(CH.filter(x => !x[3])).slice(0, 2)]); n = 0; ok = 0; tool = 'phone'; ask() }
  function ask() {
    c = deck[n]; p = 0; live = true;
    el.innerHTML = `<p class="ask">Check the evidence, then swipe left to block or right to reply.</p>
    <div class="ak"><div class="gran">${scene('biasa')}</div><div class="book"><div class="tt">${Object.entries(TOOL).map(([k, t]) => `<button data-t="${k}">${t[0]}</button>`).join('')}</div><dl></dl></div></div>
    <div class="fng"><i></i></div><div class="msgc"><b>${esc(c[0])}</b><small>${c[1]}</small><p>${esc(c[2])}</p></div>
    <div class="akb"><button class="blk">Block</button><span>${n + 1} of ${deck.length}</span><button class="rep">Reply</button></div>`;
    qa('[data-t]', el).forEach(b => b.onclick = () => { tool = b.dataset.t; book(); beep(500, .04) }); book();
    q('.blk', el).onclick = () => decide(1); q('.rep', el).onclick = () => decide(0);
    const m = q('.msgc', el); let x0 = null, dx = 0;
    m.onpointerdown = e => { if (!live) return; x0 = e.clientX; m.setPointerCapture(e.pointerId); m.style.transition = 'none' };
    m.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; m.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; m.dataset.d = dx < -40 ? 'b' : dx > 40 ? 'r' : '' };
    m.onpointerup = m.onpointercancel = () => { if (x0 === null) return; x0 = null; m.style.transition = ''; if (Math.abs(dx) > 80) decide(dx < 0 ? 1 : 0); else { m.style.transform = ''; m.dataset.d = '' } dx = 0 };
  }
  function book() { qa('[data-t]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tool)); q('dl', el).innerHTML = Object.entries(TOOL[tool][1]).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') }
  function decide(block, late) {
    if (!live) return; live = false; const good = !late && block === c[3]; if (good) ok++; tool = c[4]; book(); beep(good ? 880 : 150, .2, good ? 'sine' : 'sawtooth');
    q('.gran', el).innerHTML = scene(good ? 'senang' : 'panik'); const m = q('.msgc', el); m.style.transform = ''; m.dataset.d = ''; m.classList.add(good ? 'good' : 'bad');
    m.innerHTML = `<b>${late ? 'Grandma already tapped reply' : good ? 'Correct' : c[3] ? 'That was a scam' : 'That one was real'}</b><p>${esc(c[5])}</p>`;
    const b = q('.akb', el); b.innerHTML = `<button class="nx">${n + 1 < deck.length ? 'Next chat' : 'See result'}</button>`; q('.nx', b).onclick = () => { n++; if (n < deck.length) ask(); else end() }; q('.nx', b).focus({ preventScroll: true });
  }
  function end() { el.innerHTML = `<div class="done"><div class="gran">${scene(ok > 3 ? 'senang' : 'sebal')}</div><strong>${ok} of ${deck.length} correct</strong><p>${ok === deck.length ? 'Grandma\'s savings are safe.' : 'The full game has 200 chats to practise on.'}</p><button class="btn main">Play again</button></div>`; q('button', el).onclick = reset; if (ok > 2) win() }
  const stop = loop(dt => { if (!live) return; p += dt / 22; const i = q('.fng i', el); if (i) i.style.width = Math.max(0, 100 - p * 100) + '%'; if (p >= 1) decide(0, true) });
  reset(); return stop;
}

// ---------- Tabbit ----------
function tabbit(el, { beep, win }) {
  const people = [{ id: 'a', n: 'You', c: '#4f46e5' }, { id: 'b', n: 'Rani', c: '#e11d74' }, { id: 'c', n: 'Dimas', c: '#0f8a5f' }];
  const items = [{ n: 'Fried rice', price: 28000, who: ['a'] }, { n: 'Grilled chicken', price: 35000, who: ['b'] }, { n: 'Meatball soup', price: 25000, who: ['c'] }, { n: 'Fries to share', price: 24000, who: ['a', 'b', 'c'] }]; let sv = true, tx = true;
  el.innerHTML = `<p class="ask">Tap a name to change who ate what.</p><div class="tb"><div class="rc"></div><div class="chk"><label><input type="checkbox" checked data-c="s">Service 5%</label><label><input type="checkbox" checked data-c="t">Tax 10%</label></div><div class="sh"></div><p class="sum"></p></div>`;
  q('.rc', el).innerHTML = items.map((it, i) => `<div><span>${it.n}</span><b>${rp(it.price)}</b><div>${people.map(p => `<button data-i="${i}" data-p="${p.id}" style="--c:${p.c}">${p.n}</button>`).join('')}</div></div>`).join('');
  function paint() {
    const r = tabbitKit.splitBill({ people, items, servicePct: sv ? 5 : 0, taxPct: tx ? 10 : 0 });
    qa('[data-p]', el).forEach(b => b.setAttribute('aria-pressed', items[b.dataset.i].who.includes(b.dataset.p)));
    q('.sh', el).innerHTML = people.map((p, i) => `<div style="--c:${p.c}"><span>${p.n}</span><b>${rp(r.pays[i])}</b></div>`).join('');
    q('.sum', el).textContent = r.unassigned ? `${rp(r.unassigned)} has nobody yet.` : `Adds up to exactly ${rp(r.total)}. An even split would be ${rp(r.total / 3)} each.`;
  }
  qa('[data-p]', el).forEach(b => b.onclick = () => { const w = items[b.dataset.i].who, k = w.indexOf(b.dataset.p); k < 0 ? w.push(b.dataset.p) : w.splice(k, 1); beep(k < 0 ? 720 : 420, .06); paint(); win() });
  qa('[data-c]', el).forEach(b => b.onchange = () => { b.dataset.c === 's' ? sv = b.checked : tx = b.checked; beep(600, .06); paint(); win() }); paint();
}

// ---------- Nibble ----------
function nibble(el, { beep, win }) {
  const J = nibbleKit.Jatah, today = '2027-01-01', BUY = [['Coffee', 25000], ['Movie', 60000], ['Shoes', 350000]];
  let bal = 900000, days = 12, bill = true, buy = null, seeds = 0;
  el.innerHTML = `<p class="ask">How much is safe to spend today? Change anything and watch the hamster.</p><div class="nb"><div class="top"><button class="ham" aria-label="Pet the hamster"><img alt="Hamster"></button><div><span>Safe today</span><strong></strong><p></p></div></div>
    <label class="sl"><span>Money you have</span><b class="v1"></b></label><input type="range" class="r1" min="100000" max="3000000" step="50000" value="${bal}" aria-label="Money you have"><label class="sl"><span>Days until payday</span><b class="v2"></b></label><input type="range" class="r2" min="1" max="30" value="${days}" aria-label="Days until payday">
    <label class="ck"><input type="checkbox" checked>Unpaid electricity bill, ${rp(210000)}</label><p class="wt">What if I buy this?</p><div class="chips">${BUY.map((b, i) => `<button data-b="${i}" aria-pressed="false">${b[0]}, ${rp(b[1])}</button>`).join('')}</div></div>`;
  const [r1, r2] = [q('.r1', el), q('.r2', el)];
  function paint() {
    const s = { balance: bal, spend: [], bills: [{ amount: 210000, paid: !bill }], save: 0, payday: J.addDays(today, days), log: {} };
    const r = buy === null ? J.hitung(s, today) : J.coba(s, today, BUY[buy][1]), ratio = r.jatah ? Math.min(1, Math.max(0, r.left) / r.jatah) : 0, mood = r.left < 0 || r.jatah === 0 ? 'bad' : ratio < .3 ? 'warn' : ratio > .85 ? 'full' : ratio > .55 ? 'mid' : 'low';
    const img = q('.ham img', el); if (img.dataset.m !== mood) { img.dataset.m = mood; img.src = `/home/nibble/${mood}.webp` }
    q('.top strong', el).textContent = r.left < 0 ? `${rp(-r.left)} over` : rp(r.left); q('.nb', el).dataset.m = mood === 'bad' ? 'bad' : mood === 'warn' ? 'warn' : '';
    q('.top p', el).textContent = r.short ? `You are ${rp(r.short)} short for the bill.` : buy !== null && r.tomorrow !== null ? `Tomorrow you would have ${rp(r.tomorrow)} a day.` : `${rp(r.free)} free, spread over ${r.days} ${r.days === 1 ? 'day' : 'days'}.`;
    q('.v1', el).textContent = rp(bal); q('.v2', el).textContent = days; for (const x of [r1, r2]) x.style.setProperty('--p', (x.value - x.min) / (x.max - x.min) * 100 + '%');
  }
  r1.oninput = () => { bal = +r1.value; paint(); win() }; r2.oninput = () => { days = +r2.value; paint(); win() }; q('.ck input', el).onchange = e => { bill = e.target.checked; paint(); win() };
  qa('[data-b]', el).forEach(b => b.onclick = () => { const i = +b.dataset.b; buy = buy === i ? null : i; qa('[data-b]', el).forEach((x, j) => x.setAttribute('aria-pressed', j === buy)); beep(buy === null ? 420 : 640, .07); paint(); win() });
  q('.ham', el).onclick = e => { const h = e.currentTarget; h.classList.remove('hop'); void h.offsetWidth; h.classList.add('hop'); beep(900 + seeds++ % 4 * 100, .08); for (let i = 0; i < 5; i++) { const s = document.createElement('i'); s.style.cssText = `--x:${int(-60, 60)}px;--y:${int(-80, -30)}px`; h.append(s); setTimeout(() => s.remove(), 700) } win() };
  paint();
}

// ---------- Music recommendation: a real first-order Markov chain ----------
function markov(el, { play, win }) {
  const S = [['Calm', '#22d3ee', 261.6], ['Pop', '#f472b6', 329.6], ['Rock', '#fb923c', 392], ['Jazz', '#a78bfa', 493.9]], M = S.map(() => S.map(() => 0)); let last = -1, auto = 0, guess = -1, right = 0, asked = 0;
  el.innerHTML = `<p class="ask">Tap songs in any pattern. The model counts what follows what, then guesses your next pick.</p><div class="mk"><div class="pads">${S.map((s, i) => `<button data-i="${i}" style="--c:${s[1]}"><span>${s[0]}</span></button>`).join('')}</div><p class="gs" aria-live="polite"></p>
    <div class="scr2"><table><caption>Chance of the next song</caption><thead><tr><th scope="col">After</th>${S.map(s => `<th scope="col">${s[0]}</th>`).join('')}</tr></thead><tbody>${S.map((s, i) => `<tr><th scope="row">${s[0]}</th>${S.map(() => '<td></td>').join('')}</tr>`).join('')}</tbody></table></div><div class="row2"><button class="btn main au">Let the model play</button><button class="btn rs">Forget everything</button></div></div>`;
  const rows = qa('tbody tr', el), pads = qa('.pads button', el), sum = i => M[i].reduce((a, b) => a + b, 0);
  function paint() {
    rows.forEach((r, i) => { r.classList.toggle('now', i === last); qa('td', r).forEach((d, j) => { const p = sum(i) ? M[i][j] / sum(i) : 0; d.textContent = sum(i) ? Math.round(p * 100) + '%' : '–'; d.style.setProperty('--h', p) }) });
    guess = last >= 0 && sum(last) ? M[last].indexOf(Math.max(...M[last])) : -1; pads.forEach((b, i) => b.classList.toggle('nxt', i === guess));
    q('.gs', el).textContent = last < 0 ? 'Start with any song.' : guess < 0 ? `I have never seen what follows ${S[last][0]}. Keep going.` : `After ${S[last][0]} I expect ${S[guess][0]}.${asked ? ` ${right} of ${asked} guesses right.` : ''}`;
  }
  function tap(i, me) { if (last >= 0) { if (me) { if (guess >= 0) { asked++; if (guess === i) right++ } M[last][i]++ } } last = i; play(S[i][2], .35); const b = pads[i]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); paint(); if (asked > 3) win() }
  const halt = () => { clearInterval(auto); auto = 0; q('.au', el).textContent = 'Let the model play' };
  pads.forEach((b, i) => b.onclick = () => { halt(); tap(i, true) });
  // Weighted random sampling over the learned row, as in the paper.
  q('.au', el).onclick = () => { if (auto) return halt(); if (!M.some((_, i) => sum(i))) { q('.gs', el).textContent = 'Teach me first: tap at least two songs.'; return } q('.au', el).textContent = 'Stop'; win(); auto = setInterval(() => { let i = last; if (i < 0 || !sum(i)) i = M.findIndex((_, k) => sum(k)); let r = Math.random() * sum(i), j = 0; while ((r -= M[i][j]) > 0) j++; tap(j, false) }, 480) };
  q('.rs', el).onclick = () => { halt(); M.forEach(r => r.fill(0)); last = -1; right = asked = 0; paint() }; paint(); return halt;
}

// ---------- Smart Waste Sorter ----------
function sorter(el, { beep, win }) {
  const B = [['Recycle', '#b6e61d'], ['Non-recycle', '#cfcac4'], ['Hazardous', '#eab08f'], ['Organic', '#8fd48a']];
  const IT = [['Bottle', 0, '<rect x="42" y="4" width="16" height="11" rx="3" fill="#2563eb"/><path d="M43 15h14v9c0 7 12 9 12 22v42c0 5-3 8-8 8H39c-5 0-8-3-8-8V46c0-13 12-15 12-22Z" fill="#7dd3fc"/><rect x="31" y="50" width="38" height="20" fill="#2563eb"/>'], ['Banana', 3, '<path d="M22 20c2 34 22 56 60 54 6 0 7-8 1-10C58 58 42 42 34 18c-2-6-12-5-12 2Z" fill="#facc15"/><path d="M22 20c0-7 10-8 12-2l-2-8h-8Z" fill="#854d0e"/>'], ['Battery', 2, '<rect x="40" y="6" width="20" height="10" rx="3" fill="#cbd5e1"/><rect x="28" y="14" width="44" height="78" rx="8" fill="#334155"/><path d="M28 22c0-5 3-8 8-8h28c5 0 8 3 8 8v14H28Z" fill="#f97316"/><path d="m54 42-14 22h9l-3 18 15-24h-9Z" fill="#facc15"/>'], ['Snack bag', 1, '<path d="M24 12l6 5 7-5 6 5 7-5 7 5 6-5 7 5 6-5-5 38 5 38-6-5-7 5-6-5-7 5-7-5-6 5-7-5-6 5 5-38Z" fill="#ef4444"/><ellipse cx="50" cy="50" rx="19" ry="15" fill="#fde047"/><path d="M40 50q10-9 20 0-10 8-20 0Z" fill="#b45309"/>'], ['Can', 0, '<path d="M32 14h36l5 9v56l-5 9H32l-5-9V23Z" fill="#fb7185"/><path d="M32 14h36l5 9H27ZM27 79h46l-5 9H32Z" fill="#cbd5e1"/><path d="M27 56 73 36v14L27 70Z" fill="#fff"/>'], ['Lamp', 2, '<path d="M50 6c-19 0-30 14-30 29 0 14 11 19 13 33h34c2-14 13-19 13-33C80 20 69 6 50 6Z" fill="#fde68a"/><path d="M34 70h32v7H34ZM36 79h28v7H36ZM43 88h14l-3 6h-8Z" fill="#94a3b8"/>']];
  const N = [0, 0, 0, 0]; let busy = false, T = [];
  const pic = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`, later = (f, t) => T.push(setTimeout(f, t));
  el.innerHTML = `<p class="ask">Hold something up to the camera and see which lid opens.</p><div class="bin4"><div class="cam"><i class="lens"></i><div class="eye"></div><div class="lcd2">READY</div></div><div class="bn">${B.map(b => `<div style="--c:${b[1]}"><i class="lid"></i><span class="hole"></span><b>${b[0]}</b><em>0</em></div>`).join('')}</div><div class="its">${IT.map((t, i) => `<button data-i="${i}">${pic(t[2])}<span>${t[0]}</span></button>`).join('')}</div><small>Simulated results. The real one uses a ConvNeXt-Tiny classifier.</small></div>`;
  const lcd = q('.lcd2', el), eye = q('.eye', el), bins = qa('.bn>div', el);
  qa('[data-i]', el).forEach(b => b.onclick = () => {
    if (busy) return; busy = true; const t = IT[b.dataset.i], bin = bins[t[1]]; eye.className = 'eye scan'; eye.innerHTML = pic(t[2]); lcd.textContent = 'SCANNING...'; beep(420, .08);
    later(() => { lcd.textContent = `${B[t[1]][0].toUpperCase()} ${int(89, 97)}%\nLID: OPEN`; bin.classList.add('up'); beep(760, .12); eye.className = 'eye';
      const a = eye.firstChild.getBoundingClientRect(), z = bin.getBoundingClientRect(); eye.firstChild.style.cssText = `transform:translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top + 34 - a.top - a.height / 2}px) scale(.35);opacity:0` }, 900);
    later(() => { N[t[1]]++; q('em', bin).textContent = N[t[1]]; beep(300, .1); win() }, 1500); later(() => { bin.classList.remove('up'); eye.innerHTML = ''; lcd.textContent = 'READY'; busy = false }, 2100);
  });
  return () => T.forEach(clearTimeout);
}
// ---------- Music Bar: the wave on the bottom screen edge, driven by the song of this site ----------
function musicbar(el, { beep, win }) {
  const ART = [['Sunset', ['#ff7a3c', '#ffc53d', '#e0397a']], ['Lagoon', ['#1fb6ff', '#2ee6a6', '#6b5bff']], ['Orchid', ['#c04dff', '#ff5fa8', '#4d6bff']]], SIZE = ['Line', 'Thin', 'Medium', 'Tall'];
  const SAY = { idle: 'Press play. The wave follows the sound you hear.', play: 'Now type in the note, or point at the bottom edge.', type: 'Calm mode: you are typing, so the wave ducks.', edge: 'Taskbar up: the line rides on it and the card opens.', vol: 'The line shows the volume.', timer: 'Focus timer: the line shrinks until time is up.', done: 'Time is up: the line pulses amber.', low: 'Battery low: both ends turn red.', down: 'Something is downloading: a light runs along the line.', got: 'Download finished: the line turns green.', event: 'Calendar: violet means something starts within 10 minutes.', mic: 'Red dot: an app is using the microphone.' };
  el.innerHTML = `<div class="mbd"><label class="mbn"><span>Notes</span><textarea rows="3" spellcheck="false" aria-label="Type here to see calm mode" placeholder="Type here and watch the wave"></textarea></label>
    <div class="mbc" aria-hidden="true"><canvas width="160" height="160"></canvas><div><b>Warm Spot</b><span>Song of this site</span></div><p><b class="bt"></b><span class="vl"></span></p><em></em></div><div class="mbt" aria-hidden="true"><i></i><i></i><i></i><i></i><time></time></div><canvas class="mbw" aria-hidden="true"></canvas><button class="mbe" aria-label="Show the taskbar and the card"></button></div>
    <p class="mbs" aria-live="polite"></p><div class="mbp"><button class="btn main">Play the song</button>${ART.map((a, i) => `<button class="mba" data-a="${i}" aria-pressed="${!i}" aria-label="Cover art ${a[0]}"><canvas width="160" height="160"></canvas></button>`).join('')}</div>
    <div class="chips mbh" role="group" aria-label="Wave height">${SIZE.map((s, i) => `<button data-h="${i}" aria-pressed="${i === 3}">${s}</button>`).join('')}</div>
    <div class="chips mbh" role="group" aria-label="What the line can show"><button data-l="dn">Quieter</button><button data-l="up">Louder</button><button data-l="timer">10 s timer</button><button data-l="down">Download</button><button data-l="event">Next event</button><button data-l="low" aria-pressed="false">Low battery</button><button data-l="mic" aria-pressed="false">Mic in use</button></div>
    <small>The wave and line are ported from the app's own code. The real one is a Windows app in Indonesian and sits on top of everything you open.</small>`;
  const cv = q('.mbw', el), K = musicKit(cv), S = K.S, desk = q('.mbd', el), site = document.querySelector('#song'), go = q('.mbp .btn', el), buf = new Float32Array(2048);
  let ac, an, gn, au, playing = false, vol = .6, volAt = -9, typeAt = -9, near = false, latch = false, since = 0, over = 0, tEnd = 0, doneAt = -99, downAt = -99, evAt = -99, low = false, mic = false, last = 'low', said = '', gone = false;
  const now = () => performance.now() / 1000;
  const paintArt = (c, col) => { const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, col[2]); g.addColorStop(1, col[0]); x.fillStyle = g; x.fillRect(0, 0, 160, 160); x.fillStyle = col[1]; x.beginPath(); x.arc(80, 78, 40, 0, 7); x.fill(); x.fillStyle = col[2]; for (let i = 0; i < 4; i++) x.fillRect(0, 84 + i * 19, 160, 4 + i * 4); return x };
  function art(i) { const x = paintArt(q('.mbc canvas', el), ART[i][1]); S.target = musicKit.extract(x.getImageData(0, 0, 160, 160).data, 160, 160); qa('[data-a]', el).forEach((b, j) => b.setAttribute('aria-pressed', i === j)) }
  qa('.mba', el).forEach((b, i) => { paintArt(q('canvas', b), ART[i][1]); b.onclick = () => { art(i); beep(560 + i * 90, .06) } }); art(0); S.pal = S.target.map(c => [...c]);
  // The demo plays the song itself so it can read the sound; the site's own player waits meanwhile.
  const hush = () => { if (playing) site.pause() }; site?.addEventListener('play', hush);
  function play() {
    if (!au) { au = new Audio('/audio/warm-spot.mp3'); au.loop = true; ac = new AudioContext(); an = ac.createAnalyser(); an.fftSize = 2048; gn = ac.createGain(); gn.gain.value = vol * .6; ac.createMediaElementSource(au).connect(an).connect(gn).connect(ac.destination); if (site) au.currentTime = site.currentTime || 0 }
    ac.resume(); au.play().then(() => { if (gone) return au.pause(); playing = true; site?.pause(); go.textContent = 'Pause'; win() }).catch(() => { go.textContent = 'Play the song' });
  }
  function pause() { playing = false; au?.pause(); go.textContent = 'Play the song' }
  go.onclick = () => playing ? pause() : play(); if (site && !site.paused) play();
  const hid = () => { if (playing) document.hidden ? au.pause() : au.play().catch(() => {}) }; document.addEventListener('visibilitychange', hid);
  q('textarea', el).oninput = () => typeAt = now();
  qa('[data-h]', el).forEach(b => b.onclick = () => { S.size = +b.dataset.h; qa('[data-h]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); beep(480 + S.size * 80, .06) });
  const L = { dn: () => setVol(-.1), up: () => setVol(.1), timer: () => { tEnd = now() + 10; doneAt = -99 }, down: () => downAt = now(), event: () => evAt = now(), low: () => { low = !low; last = 'low' }, mic: () => { mic = !mic; last = 'mic' } };
  function setVol(d) { vol = Math.max(0, Math.min(1, vol + d)); volAt = now(); if (gn) gn.gain.value = vol * .6 }
  qa('[data-l]', el).forEach(b => b.onclick = () => { L[b.dataset.l](); if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', b.dataset.l === 'low' ? low : mic); if (!'dnup'.includes(b.dataset.l)) beep(640, .06); win() });
  // The bottom edge: 40 px on the way in, 65 px on the way out, and the open card counts too.
  desk.onpointermove = e => { if (e.pointerType !== 'mouse') return; const r = desk.getBoundingClientRect(), y = r.bottom - e.clientY; near = y < (near ? 65 : 40) || since && now() - since > .25 && !!e.target.closest('.mbc') };
  desk.onpointerleave = e => { if (e.pointerType === 'mouse') near = false };
  desk.onpointerdown = e => { if (e.pointerType !== 'mouse' && !e.target.closest('.mbe')) latch = false };
  let how = 'mouse'; q('.mbe', el).onpointerup = e => how = e.pointerType; q('.mbe', el).onclick = e => { if (e.detail && how === 'mouse') return; latch = !latch };
  const tick = loop(dt => {
    const t = now(), k = Math.min(2, devicePixelRatio || 1), w = Math.round(desk.clientWidth * k), h = Math.round(90 * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    if (an) an.getFloatTimeDomainData(buf); const up = near || latch, typed = t - typeAt < 1.2; if (up) { since ||= t; over = t } else if (t - over > .09) since = 0;
    K.step(dt, buf, ac?.sampleRate || 48000, playing, typed || up, up); desk.style.setProperty('--up', S.reach); desk.classList.toggle('mbopen', !!since && t - since > .25);
    if (tEnd && t >= tEnd) { tEnd = 0; doneAt = t; beep(880, .25) }
    const st = { prog: au && au.duration ? au.currentTime / au.duration : -1, low, mic }, dl = t - downAt; let s = playing ? 'play' : 'idle';
    if (last === 'mic' ? mic : low) s = last; else if (mic || low) s = mic ? 'mic' : 'low'; if (up) s = 'edge'; if (typed) s = 'type';
    if (dl < 4) { st.sweep = true; s = 'down' }
    if (t - volAt < 1.5) { st.len = vol; st.strength = 1; st.sweep = false; s = 'vol' } else if (t - doneAt < 6) { st.solid = [255, 190, 70]; st.strength = .55 + .45 * Math.sin(t * 7); st.sweep = false; s = 'done' } else if (tEnd) { st.len = (tEnd - t) / 10; st.solid = [255, 190, 70]; st.strength = .95; s = 'timer' }
    else if (t - evAt < 5) { st.solid = [190, 140, 255]; st.strength = .65 + .35 * Math.sin(t * 2.5); s = 'event' } else if (dl >= 4 && dl < 7) { st.solid = [80, 225, 130]; st.strength = .9; s = 'got' }
    K.draw(k * 1.5, st); // drawn 1.5 times larger, since this desktop is a miniature
    if (s !== said) { said = s; q('.mbs', el).textContent = SAY[s] }
    q('.bt', el).textContent = low ? '18%' : '82%'; q('.bt', el).classList.toggle('lw', low); q('.vl', el).textContent = `vol ${Math.round(vol * 100)}%`; q('.mbc em', el).textContent = tEnd ? `Focus, 0:${String(Math.ceil(tEnd - t)).padStart(2, '0')} left` : 'Focus timer: 15, 25 or 50 minutes'; q('time', el).textContent = new Date().toTimeString().slice(0, 5);
  });
  return () => { gone = true; playing = false; tick(); au?.pause(); ac?.close(); site?.removeEventListener('play', hush); document.removeEventListener('visibilitychange', hid) };
}
return { 'music-bar': musicbar, 'kang-parkir': parkir, 'warung-madura': warung, 'awas-ketipu': awas, tabbit, nibble, 'music-recommendation-markov-chain': markov, 'smart-waste-sorter': sorter };
})();
