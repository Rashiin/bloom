import * as T from './vendor/three.module.js';
import { bouquet, plan, fromCounts, WRAPS, TONES, MAX, NAMES } from './flowers.js';
import { parse, reply, dayName } from './parse.js';
const $ = s => document.querySelector(s), B = document.body, TOP = 90, GOAL = 50, cap = new URLSearchParams(location.search).has('capture'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const EX = { Birthday: 'Birthday flowers for my mum on Friday, around €50. She loves pink, no lilies please!', Sorry: 'Need roses tomorrow by 5pm to 12 Harbour Street, budget 60. Card: "Sorry, love"', Wedding: 'White and yellow for a wedding on 14 Feb, €80. We will pick it up.' };

/* scene */
const r = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, alpha: true, preserveDrawingBuffer: cap }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 80), bq = bouquet(), holder = new T.Group(); holder.add(bq.root); sc.add(holder);
sc.add(new T.HemisphereLight('#ffffff', '#f0d2e6', 2.5)); const sun = new T.DirectionalLight('#fff3dc', 2.7); sun.position.set(-4, 6.5, 8.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 }); sc.add(sun);
const rim = new T.DirectionalLight('#ffd0e8', 1.1); rim.position.set(5, 2, -4); sc.add(rim);
const front = new T.DirectionalLight('#fff6ea', 1.25); front.position.set(1, -1.5, 9); sc.add(front);
let W = 0, H = 0;
function size() { const c = $('#shop').getBoundingClientRect(); W = c.width; H = c.height; r.setPixelRatio(cap ? devicePixelRatio : Math.min(2, devicePixelRatio)); r.setSize(W, H, false); fit(); }
// frame the bouquet in the space between the price and the dock
const view = { y: 0, h: 1, x: .5 };
function fit(k = 1) {
  const side = B.dataset.step === 'make' && innerWidth >= 1130 && H > 480, land = side || H < 480 && W > H, a = land && !side ? 8 : (['write', 'sent'].includes(B.dataset.step) ? 54 : $('#top').getBoundingClientRect().bottom - $('#shop').getBoundingClientRect().top - 4), b = land ? H - 8 : $('#dock').getBoundingClientRect().top - $('#shop').getBoundingClientRect().top;
  const to = { y: (a + b) / 2 / H, h: Math.max(.16, (b - a) / H), x: land ? .25 : .5 }; for (const q in to) view[q] += (to[q] - view[q]) * k;
  const w = land ? .5 : 1, dist = Math.max((B.dataset.step === 'make' ? 7.9 : 7.1) / view.h, 6 / (W / H * w)) / 2 / Math.tan(13 * Math.PI / 180);
  cam.aspect = W / H; cam.position.set(0, .3, dist); cam.lookAt(0, .3, 0); cam.setViewOffset(W, H, (.5 - view.x) * W, (.5 - view.y) * H, W, H); cam.updateProjectionMatrix();
}
const el = (tag, cls, txt) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }, capit = s => s[0].toUpperCase() + s.slice(1);
/* state */
let price = 0, target = null, held = false, t = 0, spin = 0, n = 0;
const show = p => $('#price').textContent = '€' + Math.floor(p + 1e-6);
const step = s => { B.dataset.step = s; };
const setPrice = p => { price = Math.min(TOP, Math.max(0, p)); show(price); };
function tick(dt) {
  t += dt;
  if (held) { setPrice(price + dt * (9 + price * .15)); if (price >= TOP) stop(); }
  if (target != null) { price += (target - price) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(target - price) < .15) { price = target; target = null; } show(price); }
  n += (price / TOP * MAX - n) * (1 - Math.exp(-dt * 14)); bq.grow(n);
  spin += dt * (held ? .5 : .16); if (!calm || cap) { holder.rotation.y = Math.sin(spin * .8) * .5; holder.rotation.z = Math.sin(t * .9) * .018; }
  holder.rotation.x = .74; const s = 1.06 - .16 * (n / MAX); holder.scale.setScalar(s); holder.position.y = .38 + .3 * (1 - n / MAX);
  fit(1 - Math.exp(-dt * 7)); r.render(sc, cam);
}
/* the game */
const down = e => { if (B.dataset.step !== 'play' || held) return; e.preventDefault?.(); if (price > 0) return; held = true; $('#hold').classList.add('held'); $('#hold').textContent = 'Let go at €50'; };
function stop() {
  if (!held) return; held = false; $('#hold').classList.remove('held'); $('#hold').textContent = 'Hold to grow';
  const p = Math.floor(price + 1e-6), d = p - GOAL; if (p < 3) { setPrice(0); return; }
  setPrice(p); $('#title').textContent = d === 0 ? 'Exactly €50. Perfect!' : Math.abs(d) <= 2 ? 'So close!' : d < 0 ? `€${-d} short` : `€${d} over`; step('done');
}
$('#hold').addEventListener('pointerdown', e => { e.target.setPointerCapture?.(e.pointerId); down(e); }); $('#c').addEventListener('pointerdown', down);
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, stop); $('#hold').addEventListener('contextmenu', e => e.preventDefault());
$('#hold').addEventListener('keydown', e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) down(e); } }); addEventListener('keyup', e => [' ', 'Enter'].includes(e.key) && stop());
const restart = () => { target = null; mine = null; setPrice(0); bq.set(plan()); bq.wrap('paper', 'sun'); $('#title').textContent = 'Stop at exactly €50'; step('play'); };
$('#again').onclick = restart; $('#new').onclick = restart; $('#back').onclick = () => step(mine ? 'make' : 'done');
$('#order').onclick = () => { mine = null; step('write'); asks(); if (matchMedia('(hover:hover)').matches) $('#msg').focus(); };
document.querySelectorAll('.tips button').forEach(b => b.onclick = () => { $('#msg').value = EX[b.textContent]; });
/* choose every flower yourself: ready-made ideas, stems, colour, design */
const STEM = 3, KINDS = Object.keys(NAMES), READY = [
  ['Birthday', { rose: 4, gerbera: 4, tulip: 3, billy: 3, anemone: 2 }, [], 'paper', 'sun'], ['Love', { rose: 15 }, ['red'], 'box', 'white'], ['Wedding', { rose: 8, lily: 4, anemone: 6, tulip: 4 }, ['white'], 'paper', 'white'],
  ['Thank you', { gerbera: 5, tulip: 5, billy: 4 }, ['yellow'], 'vase', 'blue'], ['New baby', { tulip: 7, rose: 4, anemone: 3 }, ['pink'], 'vase', 'white'], ['Sympathy', { lily: 6, rose: 6, anemone: 4 }, ['white', 'purple'], 'paper', 'green']];
const TONE = { '': 'Mixed', pink: 'Pink', white: 'White', yellow: 'Yellow', red: 'Red', purple: 'Purple' }, STYLES = { paper: 'Paper', vase: 'Vase', box: 'Box' };
let mine = null, tab = 'ready';
const total = c => Object.values(c).reduce((a, b) => a + b, 0), blank = () => { const c = {}; bq.flowers.slice(0, Math.max(5, Math.round(price / STEM))).forEach(f => c[f.k] = (c[f.k] || 0) + 1); return { counts: c, tones: [], style: 'paper', wrap: 'sun', name: '' }; };
function apply(redraw = true) { bq.set(fromCounts(mine.counts, mine.tones)); bq.wrap(mine.style, mine.wrap); target = null; setPrice(total(mine.counts) * STEM); $('#take').textContent = `Order ${total(mine.counts)} stems`; $('#take').disabled = !total(mine.counts); if (redraw) pane(); }
function pane() {
  const P = $('#pane'), x = P.scrollLeft; P.replaceChildren(); P.className = ['ready', 'flowers', 'colour'].includes(tab) ? 'flow' : ''; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  const dots = t => { const i = el('i'); const l = t.length ? t : ['mixed']; for (const c of [0, 1, 2].map(n => { const z = TONES[l[n % l.length]]; return [z.rose[0], z.gerbera[0], z.tulip[0]][n]; })) { const b = el('b'); b.style.background = c; i.append(b); } return i; };
  const pick = (name, sub, t, on, fn) => { const b = el('button', 'pk'); b.setAttribute('aria-pressed', on); b.append(dots(t), el('span', '', name)); if (sub) b.append(el('small', '', sub)); b.onclick = fn; P.append(b); };
  if (tab === 'ready') for (const [name, c, t, st, w] of READY) pick(name, '€' + total(c) * STEM, t, mine.name === name, () => { mine = { counts: { ...c }, tones: [...t], style: st, wrap: w, name }; apply(); });
  if (tab === 'colour') for (const t in TONE) { const v = t ? [t] : []; pick(TONE[t], '', v, mine.tones.join() === v.join(), () => { mine.tones = v; mine.name = ''; apply(); }); }
  if (tab === 'flowers') for (const k of KINDS) { const f = el('div', 'f'), im = el('img'); im.src = `img/${k}.webp`; im.alt = ''; const q = el('div', 'q'), n = mine.counts[k] || 0, bt = (s, d, off) => { const b = el('button', '', s); b.setAttribute('aria-label', (d > 0 ? 'Add one ' : 'Remove one ') + NAMES[k][0]); b.dataset.k = k + d; b.disabled = off; b.onclick = () => { mine.counts[k] = n + d; mine.name = ''; apply(); const again = $(`[data-k="${k + d}"]`); (again.disabled ? $(`[data-k="${k + -d}"]`) : again).focus({ preventScroll: true }); }; return b; }; q.append(bt('−', -1, n < 1), el('span', '', n), bt('+', 1, total(mine.counts) >= MAX)); f.append(im, el('span', '', capit(NAMES[k][1])), q); P.append(f); }
  if (tab === 'wrap') { const g = el('div', 'g2'), a = el('div', 'sg'), c = el('div', 'sw'); for (const k in STYLES) { const b = el('button', '', STYLES[k]); b.setAttribute('aria-pressed', mine.style === k); b.onclick = () => { mine.style = k; mine.name = ''; apply(); }; a.append(b); } for (const k in WRAPS) { const b = el('button'); b.style.background = WRAPS[k][1]; b.setAttribute('aria-label', WRAPS[k][0]); b.setAttribute('aria-pressed', mine.wrap === k); b.onclick = () => { mine.wrap = k; mine.name = ''; apply(); }; c.append(b); } g.append(a, c); P.append(g); }
  P.scrollLeft = x;
}
document.querySelectorAll('.mk').forEach(b => b.onclick = () => { mine ||= blank(); step('make'); apply(); }); document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; pane(); $('#pane').scrollLeft = 0; });
$('#leave').onclick = () => restart(); $('#take').onclick = () => { step('write'); asks(); };
function asks() { $('#ask').textContent = mine ? 'Who is it for, when and where?' : 'Tell us in your own words'; $('#msg').placeholder = mine ? 'For my mum, Friday at 2 pm, to 12 Harbour Street' : 'Who is it for, when, and how much?'; $('.tips').hidden = !!mine; }
/* the message becomes a bouquet and an order */
const KEY = 'fennel-orders'; let orders = []; try { orders = JSON.parse(localStorage.getItem(KEY)) || []; } catch {} if (cap) orders = [];
const seed = () => [['Red tulips for our anniversary tomorrow at 6 pm, €45, we will pick them up', 1], ['Something white for a new baby on Sunday, 30 euros, deliver to 8 Mill Lane', 0]].map(([m, s], i) => make(m, s, 101 + i));
function make(m, s = 0, id, own) { const o = parse(m); if (own) { o.budget = total(own.counts) * STEM; o.ask = o.ask.filter(a => a !== 'budget'); o.avoid = []; o.occasion ||= ['Love', 'Thank you'].includes(own.name) ? '' : own.name; } const c = plan(o.tones, o.avoid, o.only), k = {}; c.slice(0, Math.round((o.budget || 45) / TOP * MAX)).forEach(f => k[f.k] = (k[f.k] || 0) + 1); const w = own || { style: 'paper', wrap: 'sun', tones: o.tones }; return { wrap: `${STYLES[w.style]}, ${WRAPS[w.wrap][0].toLowerCase()}`, colour: w.tones.map(t => TONE[t].toLowerCase()).join(' and ') || 'mixed', id: id || Math.max(100, ...orders.map(x => x.id)) + 1, m: o.raw, s, budget: o.budget, day: o.day && +o.day, time: o.time, occasion: o.occasion, who: o.who, way: o.way, address: o.address, card: o.card, avoid: o.avoid, ask: o.ask, stems: own ? Object.fromEntries(Object.entries(own.counts).filter(x => x[1])) : k, reply: reply(o) }; }
if (!orders.length) orders = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(orders)); } catch {} };
const DO = ['Start making', 'Mark as ready', 'Hand it over', 'Done']; 
function draw(fresh) {
  const L = $('#list'); L.textContent = '';
  for (const o of orders) {
    const li = el('li', 'o' + (o.id === fresh ? ' in' : '')), h = el('div', 'h'); h.append(el('strong', '', (o.occasion || 'Bouquet') + (o.who ? ', for ' + o.who : '')), el('em', '', o.budget ? '€' + o.budget : '€?')); li.append(h, el('blockquote', '', `“${o.m}”`));
    const d = el('dl'), add = (a, b, c) => { d.append(el('dt', '', a), el('dd', c, b)); };
    add('When', o.day ? dayName(new Date(o.day)) + (o.time ? ', ' + o.time : '') : 'Ask the customer', o.day ? '' : 'ask');
    if (!o.budget) add('Budget', 'Ask the customer', 'ask'); add('How', o.address ? 'Deliver to ' + o.address : o.way === 'Pick up' ? 'Pick up' : 'Ask for the address', o.address || o.way === 'Pick up' ? '' : 'ask');
    add('Pick', Object.entries(o.stems).sort((a, b) => b[1] - a[1]).map(([k, q]) => `${q} ${NAMES[k][q > 1 ? 1 : 0]}`).join(', ')); if (o.colour) add('Colour', capit(o.colour)); if (o.wrap) add('Design', o.wrap); if (o.avoid.length) add('Leave out', capit(o.avoid.map(k => NAMES[k][1]).join(', ')), 'no'); if (o.card) add('Card', o.card); li.append(d);
    if (o.s === 0) { const q = el('div', 'r'); q.append(el('span', '', o.reply)); const b = el('button', '', o.sent ? 'Reply sent' : 'Send this reply'); b.disabled = !!o.sent; b.onclick = () => { o.sent = 1; save(); draw(); }; q.append(b); li.append(q); }
    const g = el('button', 'go', DO[o.s]); g.dataset.s = o.s; g.disabled = o.s > 2; g.onclick = () => { o.s++; save(); draw(); }; li.append(g); L.append(li);
  }
  const w = orders.filter(o => o.s === 0).length, v = orders.filter(o => o.s < 3).reduce((a, o) => a + (o.budget || 0), 0); $('#sum').textContent = `${w} new, €${v} in open orders`; $('#badge').hidden = !w; $('#badge').textContent = w;
}
function send(m) {
  if (!m.trim()) { $('#msg').focus(); return; } const o = make(m, 0, 0, mine), p = parse(m), own = mine; orders.unshift(o); orders = orders.slice(0, 30); save(); draw(o.id);
  if (!own) { bq.set(plan(p.tones, p.avoid, p.only)); if (price < 6 || calm) price = 6; n = Math.min(n, 5); price = Math.min(price, 15); target = o.budget || 45; }
  $('#chat').replaceChildren(el('p', 'say me', o.m), el('p', 'say', o.reply)); $('#msg').value = ''; step('sent'); $('#panel').scrollTop = 0; return o;
}
$('#form').onsubmit = e => { e.preventDefault(); document.activeElement?.blur(); send($('#msg').value); };
$('#msg').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(hover:hover)').matches) { e.preventDefault(); $('#form').requestSubmit(); } };
const go = v => { B.dataset.view = v; $('#shop').inert = v === 'panel' && innerWidth < 900; }; $('#toPanel').onclick = $('#see').onclick = () => go('panel'); $('#toShop').onclick = () => go('shop'); $('#clear').onclick = () => { orders = []; orders = seed(); save(); draw(); };
draw(); addEventListener('resize', () => { size(); if (innerWidth >= 900) go('shop'); }); await document.fonts.ready; size(); fit(1); setPrice(0);
if (cap) Object.assign(window, { __tick: tick, __price: p => { target = null; setPrice(p); }, __snap: () => { n = price / TOP * MAX; }, __send: send, __step: step, __go: go, __plan: (...a) => bq.set(plan(...a)), __spin: v => spin = v, __mine: (m, t) => { mine = m && { name: '', ...m }; if (t) tab = t; if (m) { step('make'); apply(); } else { bq.wrap('paper', 'sun'); asks(); } }, __pop: k => { n *= k; }, __one: k => { bq.set(fromCounts({ [k]: 1 })); bq.wrap('box', 'sun'); bq.root.children.forEach(o => { if (!o.isInstancedMesh) o.visible = false; }); bq.root.children.filter(o => o.isInstancedMesh && o.count === 132).forEach(o => o.visible = false); n = 6; bq.grow(6); holder.rotation.set(k === 'tulip' ? .5 : .85, .4, 0); holder.scale.setScalar(1); holder.position.y = 0; const v = new T.Vector3(0, 2.62, 0).applyEuler(holder.rotation); cam.clearViewOffset(); cam.aspect = W / H; cam.position.set(v.x, v.y, v.z + 4.3); cam.lookAt(v); cam.updateProjectionMatrix(); r.render(sc, cam); }, __cover: () => { n = price / TOP * MAX; bq.grow(n); holder.rotation.set(.74, .3, 0); holder.scale.setScalar(.97); holder.position.y = .5; cam.aspect = W / H; cam.position.set(0, .3, 16.5); cam.lookAt(0, .3, 0); cam.setViewOffset(W, H, -W * .22, 0, W, H); cam.updateProjectionMatrix(); r.render(sc, cam); }, __title: s => $('#title').textContent = s });
else { let a = performance.now(); const loop = b => { const dt = Math.min(.05, (b - a) / 1000); a = b; if (!(B.dataset.view === 'panel' && innerWidth < 900)) tick(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
window.__ready = true;
