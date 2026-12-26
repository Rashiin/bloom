import * as T from './vendor/three.module.js';
// Procedural bouquet. n = how many flowers have grown (fractional), 0..MAX.
export const MAX = 30;
const R = 2.55, rad = Math.PI / 180, clamp = x => Math.min(1, Math.max(0, x)), ss = x => (x = clamp(x), x * x * (3 - 2 * x));
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// a petal grows along +Y, its inner face looks to -Z. shade: base/tip vertex colours
function petal({ w, len, cup, curl, prof, base = .62, notch = 0, wave = 0 }) {
  const U = 10, V = 12, p = [], c = [], ix = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    const v = 1 - Math.pow(1 - j / V, 1.7), u = i / U * 2 - 1, W = w * prof(v), y = len * v * (1 - notch * (1 - u * u) * v * v * .5);
    p.push(W * u, y, -cup * u * u * (W / w) + curl * v * v + wave * Math.sin(u * 5 + v * 3) * v * v);
    const k = base + (1 - base) * ss(v * 1.25) - .05 * Math.abs(Math.sin(u * 9)) * (1 - v); c.push(k, k, k);
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const round = v => v < .58 ? .3 + .7 * Math.sin(v / .58 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - ((v - .58) / .42) ** 2)), long = v => Math.pow(Math.sin(Math.PI * (.08 + v * .86)), .75), pointy = v => Math.pow(Math.sin(Math.PI * Math.pow(.05 + v * .93, .8)), .9);
const ball = (r, d) => { const g = new T.SphereGeometry(r, 18, 12), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 + d * Math.sin(a.getX(i) / r * 17) * Math.sin(a.getY(i) / r * 15) * Math.sin(a.getZ(i) / r * 16); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } g.computeVertexNormals(); const c = new Float32Array(a.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };

// rings: [petals, open tilt, closed tilt, size, distance from the axis]
const KIND = {
  rose: { geo: () => petal({ w: .3, len: .56, cup: .17, curl: .1, prof: round, base: .5, wave: .012 }), rings: [[3, 6, 2, .62, .02], [5, 17, 5, .74, .05], [6, 31, 8, .86, .08], [7, 47, 11, .97, .1], [8, 63, 14, 1.06, .11]], heart: [.1, 0, null] },
  anemone: { geo: () => petal({ w: .27, len: .62, cup: .08, curl: -.1, prof: round, base: .8 }), rings: [[6, 62, 10, .94, .06], [7, 74, 14, 1.05, .07]], heart: [.13, .12, '#1c1836'], dots: '#2a2350' },
  gerbera: { geo: () => petal({ w: .085, len: .62, cup: .02, curl: -.05, prof: long, base: .7 }), rings: [[14, 55, 8, .72, .1], [20, 70, 12, 1, .12]], heart: [.17, .14, '#e08a1c'] },
  tulip: { geo: () => petal({ w: .29, len: .8, cup: .2, curl: -.12, prof: pointy, base: .72 }), rings: [[3, 13, 5, 1, .12], [3, 21, 8, 1.04, .14]], lift: .1 },
  lily: { geo: () => petal({ w: .17, len: .86, cup: .06, curl: .38, prof: pointy, base: .7 }), rings: [[3, 40, 4, 1, .05], [3, 47, 6, .96, .05]], heart: [.05, 0, '#9dbb4f'], dots: '#a5461c' },
  billy: { heart: [.25, .1, null] }
};
export const NAMES = { rose: ['rose', 'roses'], anemone: ['anemone', 'anemones'], gerbera: ['gerbera', 'gerberas'], tulip: ['tulip', 'tulips'], lily: ['lily', 'lilies'], billy: ['billy button', 'billy buttons'] };
const MIX = ['rose', 'anemone', 'lily', 'rose', 'gerbera', 'billy', 'tulip', 'rose', 'anemone', 'gerbera', 'rose', 'billy', 'tulip', 'lily', 'rose', 'anemone', 'gerbera', 'rose', 'tulip', 'billy', 'rose', 'anemone', 'lily', 'gerbera', 'rose', 'tulip', 'anemone', 'rose', 'billy', 'gerbera'];
export const TONES = {
  mixed: { rose: ['#ff6a4d', '#ffb199', '#ff8f6b'], anemone: ['#fffaf2', '#ff5a5f'], gerbera: ['#ff9d2e', '#ff5f7a'], tulip: ['#ffd447', '#ff7a45'], lily: ['#ffffff', '#ffc9d2'], billy: ['#ffcf2b'] },
  pink: { rose: ['#ff7fa6', '#ffc2d3', '#f2457f'], anemone: ['#ffe9ef', '#ff8fb4'], gerbera: ['#ff5b93', '#ffb0c8'], tulip: ['#ff94b8', '#ffd6e2'], lily: ['#ffd3e0', '#ffffff'], billy: ['#ffd9a0'] },
  white: { rose: ['#fffdf6', '#fff1dc', '#ffffff'], anemone: ['#ffffff'], gerbera: ['#fffaf0', '#fff0cf'], tulip: ['#ffffff', '#f7f6e4'], lily: ['#ffffff'], billy: ['#ffe27a'] },
  yellow: { rose: ['#ffd84a', '#ffe99a', '#ffb92e'], anemone: ['#fffbe6'], gerbera: ['#ffc21f', '#ffe06b'], tulip: ['#ffd21f', '#ffec9c'], lily: ['#ffe98a', '#ffffff'], billy: ['#ffcf2b'] },
  red: { rose: ['#d3122e', '#f0344a', '#a90f2a'], anemone: ['#e4203a', '#fff3ee'], gerbera: ['#e8283c', '#ff5a4d'], tulip: ['#d8182f', '#ff4a3d'], lily: ['#ffffff'], billy: ['#ffb52b'] },
  purple: { rose: ['#8d4fd0', '#c39af0', '#6a35b4'], anemone: ['#7a4be0', '#f3ebff'], gerbera: ['#b04fd6', '#e2a6f2'], tulip: ['#7b3fc4', '#cfa8f5'], lily: ['#ffffff', '#e8d2ff'], billy: ['#ffd447'] }
};
export function plan(tones = [], avoid = [], only = null) {
  const ok = Object.keys(KIND).filter(k => !avoid.includes(k)), pool = only && only.length ? only.filter(k => ok.includes(k)) : ok, use = pool.length ? pool : ok;
  return MIX.map((k, i) => { if (!use.includes(k)) k = use[i % use.length]; const c = TONES[tones.length ? tones[i % tones.length] : 'mixed'][k]; return { k, c: c[Math.floor(rnd(i + 3) * c.length)] }; });
}

// counts such as {rose: 5, tulip: 3} spread evenly through the bouquet
export function fromCounts(counts, tones = []) {
  const left = { ...counts }, tot = { ...counts }, out = []; let n = Object.values(counts).reduce((a, b) => a + b, 0);
  while (n-- > 0) { const k = Object.keys(left).filter(k => left[k] > 0).sort((a, b) => left[b] / tot[b] - left[a] / tot[a] || tot[b] - tot[a])[0]; left[k]--; const i = out.length, c = TONES[tones.length ? tones[i % tones.length] : 'mixed'][k]; out.push({ k, c: c[Math.floor(rnd(i + 3) * c.length)] }); }
  return out;
}
export const WRAPS = { sun: ['Yellow', '#ffd23f', '#fffaf0'], coral: ['Coral', '#ff6f52', '#ffe3d6'], white: ['White', '#fffdf8', '#f3ecff'], green: ['Green', '#1c6b4c', '#e9f5e4'], blue: ['Blue', '#4b7df0', '#eaf1ff'] };

export function bouquet() {
  const root = new T.Group(), mat = (o = {}) => new T.MeshPhysicalMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .58, sheen: .35, sheenRoughness: .6, sheenColor: new T.Color('#ffffff'), ...o });
  const inst = (g, m, n) => { const x = new T.InstancedMesh(g, m, n); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < n; i++) x.setColorAt(i, new T.Color('#fff')); root.add(x); return x; };
  const P = {}, H = {}; let D;
  for (const k in KIND) { const d = KIND[k]; if (d.geo) { d.n = d.rings.reduce((s, r) => s + r[0], 0); P[k] = inst(d.geo(), mat(), d.n * MAX); } if (d.heart) H[k] = inst(ball(d.heart[0], d.heart[1]), mat({ roughness: .85 }), MAX); }
  D = inst(ball(.028, 0), mat({ roughness: .8 }), MAX * 14);
  const LV = 4, leaf = inst(petal({ w: .2, len: .82, cup: -.05, curl: .16, prof: pointy, base: .72 }), mat({ roughness: .5 }), MAX * LV), euc = inst(petal({ w: .17, len: .32, cup: .03, curl: .03, prof: round, base: .85 }), mat({ roughness: .7 }), 12 * 11);
  const stem = new T.InstancedMesh(new T.CylinderGeometry(.035, .035, 1, 7), new T.MeshStandardMaterial({ color: '#4f8a3f', roughness: .7 }), MAX); stem.frustumCulled = false; stem.castShadow = true; root.add(stem);
  // paper: a pleated cone that opens as the bouquet grows
  const PU = 96, PV = 8, mk = (color, seed) => { const g = new T.BufferGeometry(), ix = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((PU + 1) * (PV + 1) * 3), 3)); for (let j = 0; j < PV; j++) for (let i = 0; i < PU; i++) { const a = j * (PU + 1) + i, b = a + PU + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(ix); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: .9, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.s = seed; root.add(m); return m; };
  const paper = [mk('#fffaf0', 1), mk('#ffd23f', 4)], BY = -3.5;
  const skirt = new T.Mesh(new T.CylinderGeometry(.4, .82, .85, 60, 6, true), new T.MeshStandardMaterial({ color: '#ffd23f', roughness: .9, side: T.DoubleSide })), sp = skirt.geometry.attributes.position; for (let i = 0; i < sp.count; i++) { const k = .5 - sp.getY(i) / .85, a = Math.atan2(sp.getZ(i), sp.getX(i)), m = 1 + Math.sin(a * 11) * .1 * k; sp.setXYZ(i, sp.getX(i) * m, sp.getY(i) - Math.sin(a * 5) * .08 * k, sp.getZ(i) * m); } skirt.geometry.computeVertexNormals(); skirt.position.y = BY + .1; skirt.castShadow = skirt.receiveShadow = true; root.add(skirt);
  const feet = new T.InstancedMesh(new T.CylinderGeometry(.045, .045, .9, 7), new T.MeshStandardMaterial({ color: '#5a9a45', roughness: .7 }), 14); for (let i = 0; i < 14; i++) { const a = i * 2.4, q = .07 * Math.sqrt(i) + .02; feet.setMatrixAt(i, new T.Matrix4().makeRotationFromEuler(new T.Euler(-Math.sin(a) * q, 0, Math.cos(a) * q)).setPosition(Math.cos(a) * q * 1.3, BY - .35 - (i % 3) * .06, Math.sin(a) * q * 1.3)); } root.add(feet);
  const ribbon = new T.Mesh(new T.TorusGeometry(.44, .1, 10, 40), new T.MeshStandardMaterial({ color: '#0f4a33', roughness: .5 })); ribbon.rotation.x = Math.PI / 2; ribbon.scale.z = 2.1; ribbon.castShadow = true; root.add(ribbon);
  const tails = [-1, 1].map(s => { const m = new T.Mesh(petal({ w: .13, len: 1.15, cup: 0, curl: .3, prof: () => 1, base: 1 }), ribbon.material); m.rotation.set(Math.PI - .25, 0, s * .28); m.castShadow = true; root.add(m); return m; });

  // two more designs: a ceramic vase and a round box
  const pot = new T.MeshPhysicalMaterial({ color: '#ffd23f', roughness: .32, clearcoat: .5, clearcoatRoughness: .3, side: T.DoubleSide }), vase = new T.Mesh(new T.LatheGeometry([[0, -4.3], [.62, -4.3], [.78, -4.15], [1.12, -3.4], [1.2, -2.8], [1.02, -2.1], [.74, -1.6], [.7, -1.3], [.86, -1.02], [.8, -1.0], [.62, -1.3]].map(p => new T.Vector2(...p)), 64), pot), box = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 64, 1, true), pot), base = new T.Mesh(new T.CircleGeometry(1, 64), pot), band = new T.Mesh(new T.CylinderGeometry(1.012, 1.012, .13, 64, 1, true), ribbon.material);
  base.rotation.x = Math.PI / 2; for (const m of [vase, box, base, band]) { m.castShadow = m.receiveShadow = true; m.visible = false; root.add(m); }
  let style = 'paper';
  const wrap = (st, c) => { style = st; const [, a, b] = WRAPS[c]; paper[1].material.color.set(a); skirt.material.color.set(a); paper[0].material.color.set(b); pot.color.set(a); ribbon.material.color.set(c === 'green' ? '#ffd23f' : '#0f4a33'); for (const m of [...paper, skirt, feet, ribbon, ...tails]) m.visible = st === 'paper'; vase.visible = st === 'vase'; box.visible = base.visible = band.visible = st === 'box'; stem.visible = st !== 'box'; last = -1; };

  const spot = i => { const r = .56 * Math.sqrt(i + (i ? .35 : 0)), th = r / R * .93 + (i ? .02 : 0), ph = i * 2.39996 + .5, n = new T.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); return { n, th, ph }; };
  const spots = Array.from({ length: MAX }, (_, i) => spot(i));
  let flowers = plan(), last = -1;
  const O = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), v = new T.Vector3(), s3 = new T.Vector3(), M = new T.Matrix4(), A = new T.Matrix4(), B = new T.Matrix4(), col = new T.Color(), zero = new T.Matrix4().makeScale(0, 0, 0), E = new T.Euler(), q2 = new T.Quaternion();
  const put = (m, i, tilt, phi, dist, sz, lift = 0) => { q2.setFromEuler(E.set(tilt * rad, 0, 0)); A.makeRotationY(phi); B.compose(v.set(0, lift, dist), q2, s3.set(sz, sz, sz)); m.setMatrixAt(i, M.multiplyMatrices(O, A).multiply(B)); };
  function paint() {
    const cn = Object.fromEntries(Object.keys(KIND).map(k => [k, 0]));
    flowers.forEach((f, i) => { const d = KIND[f.k], j = f.j = cn[f.k]++; col.set(f.c);
      if (P[f.k]) for (let a = 0, r = 0; r < d.rings.length; r++) for (let q = 0; q < d.rings[r][0]; q++, a++) { const c = col.clone().offsetHSL((rnd(i * 31 + a) - .5) * .018, 0, (rnd(i * 17 + a) - .5) * .05 - (f.k === 'rose' ? (4 - r) * .018 : 0)); P[f.k].setColorAt(j * d.n + a, c); }
      if (H[f.k]) H[f.k].setColorAt(j, new T.Color(d.heart[2] || f.c)); for (let q = 0; q < 14; q++) D.setColorAt(i * 14 + q, new T.Color(d.dots || '#fff'));
      for (let q = 0; q < LV; q++) leaf.setColorAt(i * LV + q, new T.Color(['#2f7a45', '#4c9a4f', '#256b4a', '#6fae58'][Math.floor(rnd(i * 5 + q) * 4)])); });
    for (let i = 0; i < 132; i++) euc.setColorAt(i, new T.Color(['#8fbfa4', '#a6cfb4', '#7bb097'][i % 3]));
    root.traverse(o => { if (o.instanceColor) o.instanceColor.needsUpdate = true; }); last = -1;
  }
  function grow(n, force) {
    n = Math.min(MAX, Math.max(0, n)); if (!force && Math.abs(n - last) < 1e-4) return; last = n;
    for (const k in P) for (let i = 0; i < P[k].count; i++) P[k].setMatrixAt(i, zero); for (const k in H) for (let i = 0; i < MAX; i++) H[k].setMatrixAt(i, zero); for (let i = 0; i < D.count; i++) D.setMatrixAt(i, zero);
    const edge = spot(Math.max(1.5, Math.min(n, MAX - 1))), rr = Math.sin(edge.th) * R, ry = Math.cos(edge.th) * R;
    flowers.forEach((f, i) => { const d = KIND[f.k], g = clamp((n - i) / 2.2), up = ss(g * 1.6), b = ss((g - .25) / .75), S = spots[i], size = (.35 + .65 * up) * (f.k === 'billy' ? 1 : 1.06 + rnd(i) * .16) * (g > 0 ? 1 : 0), dist = R + (rnd(i + 9) - .5) * .28 - (1 - up) * 1.1 + (f.k === 'billy' ? .32 : 0) + (d.lift || 0);
      Q.setFromUnitVectors(Y, S.n); q2.setFromAxisAngle(Y, rnd(i) * 6); Q.multiply(q2); O.compose(v.copy(S.n).multiplyScalar(dist), Q, s3.set(size, size, size));
      const p = v.copy(S.n).multiplyScalar(dist).clone();
      if (P[f.k]) for (let a = 0, r = 0; r < d.rings.length; r++) { const [c, open, shut, sz, off] = d.rings[r]; for (let q = 0; q < c; q++, a++) put(P[f.k], f.j * d.n + a, shut + (open - shut) * b + (rnd(i * 7 + a) - .5) * 9 * b, (q + r * .5 + rnd(i * 3 + a) * .22) / c * Math.PI * 2 + r * .7, off * (.4 + .6 * b), sz * (.75 + .25 * b)); }
      if (H[f.k]) { B.makeTranslation(0, f.k === 'billy' ? 0 : .06, 0); H[f.k].setMatrixAt(f.j, M.multiplyMatrices(O, B)); }
      if (d.dots) for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283, lily = f.k === 'lily'; if (lily && q > 5) break; B.compose(v.set(Math.cos(a) * (lily ? .15 : .22) * b, lily ? .42 * b : .1, Math.sin(a) * (lily ? .15 : .22) * b), q2.identity(), s3.setScalar(lily ? 1.5 : 1)); D.setMatrixAt(i * 14 + q, M.multiplyMatrices(O, B)); }
      // leaves sit under the flower, stems run to the ribbon
      O.compose(v.copy(S.n).multiplyScalar(dist - .42), Q, s3.setScalar(up)); for (let q = 0; q < LV; q++) put(leaf, i * LV + q, 58 + rnd(i * 9 + q) * 22, (q + rnd(i + q)) / LV * 6.283, .12, .8 + rnd(i * 4 + q) * .45);
      const e = v.set(p.x * .06, style === 'vase' ? -1.5 : BY + .5, p.z * .06).clone(), dir = p.clone().sub(e), L = dir.length(); M.compose(e.clone().add(p).multiplyScalar(.5), q2.setFromUnitVectors(Y, dir.normalize()), s3.set(g > 0 ? 1 : 0, L, g > 0 ? 1 : 0)); stem.setMatrixAt(i, M); });
    for (let e = 0; e < 12; e++) { const g = ss((n - 2 - e * 1.7) / 4), ph = e / 12 * 6.283 + .3 * rnd(e), th = Math.min(1.25, edge.th + .16 + rnd(e + 2) * .1), len = 1.15 + rnd(e + 5) * .4; Q.setFromUnitVectors(Y, v.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)).clone()); const st = v.clone().multiplyScalar(R - .75); for (let a = 0; a < 11; a++) { const t = a / 10; O.compose(st.clone().addScaledVector(v.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), t * len * g), Q, s3.setScalar(g * (1.15 - t * .5))); put(euc, e * 11 + a, a === 10 ? 5 : 58, a * 2.6, .01, 1); } }
    { const w = Math.max(.95, rr + .12), top = ry - .3; box.scale.set(w, 2.3, w); box.position.y = top - 1.15; base.scale.setScalar(w); base.position.y = top - 2.3; band.scale.set(w, 1, w); band.position.y = top - .55; }
    for (const m of paper) { const a = m.geometry.attributes.position, s = m.userData.s, rim = rr + (s > 1 ? .46 : .3), top = ry - (s > 1 ? .5 : .16);
      for (let j = 0; j <= PV; j++) for (let i = 0; i <= PU; i++) { const t = j / PV, ph = i / PU * 6.28319, r0 = .4 - (s > 1 ? 0 : .02), pl = Math.sin(ph * 14 + s) * .06 * t * t + Math.sin(ph * 5 + s * 2) * .1 * t * t, r = r0 + (rim - r0) * Math.pow(t, .82) + pl, y = BY + .55 + (top - BY - .55 + Math.sin(ph * 6 + s) * .17 + Math.abs(Math.sin(ph * 3.5 + s)) * .2) * t; a.setXYZ(j * (PU + 1) + i, Math.cos(ph) * r, y, Math.sin(ph) * r); }
      a.needsUpdate = true; m.geometry.computeVertexNormals(); }
    ribbon.position.y = BY + .55; tails.forEach((m, i) => m.position.set(i ? .12 : -.12, BY + .55, .5));
    root.traverse(o => { if (o.isInstancedMesh) o.instanceMatrix.needsUpdate = true; });
  }
  paint();
  return { root, grow, wrap, get style() { return style; }, set(p) { flowers = p; paint(); }, get flowers() { return flowers; }, count(n) { const c = {}; flowers.slice(0, Math.round(n)).forEach(f => c[f.k] = (c[f.k] || 0) + 1); return c; } };
}
