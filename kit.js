// Drawing kit: every helper appends simple solids to the current equipment item.
// Units are metres. x runs along the pipe rack (east), z south, y up.
import * as T from 'three';

export const C = { shell: 0xe9e7e0, clad: 0xd3dadd, steel: 0x7f8b91, conc: 0xbdbab1, rail: 0xf2b705, grate: 0x9aa4a8,
  motor: 0x3f7fa6, pump: 0x5b6b73, dark: 0x47525a, hot: 0xa9775a, inner: 0xc77d3a, coil: 0xd98b43, liquid: 0x2f8fd0,
  bldg: 0xe4e0d5, roof: 0xb9c2c4, cold: 0xf4f7f8, bed: 0xb98d5e, tray: 0x8c99a0, glass: 0x4f7384 };

export const items = [];   // equipment, in drawing order
export const lines = [];   // pipelines
let cur = null, zoneName = 'train';
export const zone = n => { zoneName = n; };                // tags later items and pipes: train (repeatable), site, or ccs

class Buf {                // growing triangle buffer with vertex colours
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.a = []; }
  add(geo, color, m) {
    if (m) geo.applyMatrix4(m);
    const base = this.p.length / 3, P = geo.attributes.position, N = geo.attributes.normal, k = new T.Color(color);
    for (let j = 0; j < P.count; j++) {
      this.p.push(P.getX(j), P.getY(j), P.getZ(j)); this.n.push(N.getX(j), N.getY(j), N.getZ(j)); this.c.push(k.r, k.g, k.b);
    }
    if (geo.index) for (let j = 0; j < geo.index.count; j++) this.i.push(base + geo.index.getX(j));
    else for (let j = 0; j < P.count; j++) this.i.push(base + j);
    geo.dispose();
  }
  geometry() {
    if (!this.i.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    if (this.a.length) g.setAttribute('along', new T.Float32BufferAttribute(this.a, 1));
    g.setIndex(this.i); g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
}

// Start an equipment item. layer: shell (goes see-through), steel (stays solid), inner (seen only see-through), roof
export function item(def, draw, place = null) {           // place: matrix that moves the whole item, used for ships
  cur = { ...def, zone: zoneName, place, shell: new Buf(), steel: new Buf(), inner: new Buf(), roof: new Buf() };
  draw(); items.push(cur); cur = null;
}
const put = (g, color, layer, m) => { if (m) g.applyMatrix4(m); cur[layer].add(g, color, cur.place); };
export const solid = put;
const M = (x, y, z, rx = 0, ry = 0, rz = 0, s) => new T.Matrix4().compose(new T.Vector3(x, y, z),
  new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), s || new T.Vector3(1, 1, 1));
const rot = ax => ax === 'x' ? [0, 0, Math.PI / 2] : ax === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];

export const box = (x, y, z, w, h, d, color = C.steel, layer = 'steel') => put(new T.BoxGeometry(w, h, d), color, layer, M(x, y, z));
export const cyl = (x, y, z, r, h, color = C.shell, ax = 'y', layer = 'shell', seg = 20, r2 = r) =>
  put(new T.CylinderGeometry(r2, r, h, seg), color, layer, M(x, y, z, ...rot(ax)));
export const ball = (x, y, z, rx, ry, rz, color, layer = 'shell') =>
  put(new T.SphereGeometry(1, 20, 10), color, layer, M(x, y, z, 0, 0, 0, new T.Vector3(rx, ry, rz)));
export const ring = (x, y, z, r, t, color = C.steel, ax = 'y', layer = 'steel') =>
  put(new T.TorusGeometry(r, t, 5, 24), color, layer, ax === 'y' ? M(x, y, z, Math.PI / 2) : ax === 'x' ? M(x, y, z, 0, Math.PI / 2) : M(x, y, z));
export function beam(a, b, t = .3, color = C.steel, layer = 'steel') {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), len = d.length();
  if (len < .01) return;
  const m = new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1));
  put(new T.BoxGeometry(t, len, t), color, layer, m);
}

// ---- access: platforms, handrails, ladders, stairs
export function rail(x0, z0, x1, z1, y) {
  beam([x0, y + 1.1, z0], [x1, y + 1.1, z1], .09, C.rail); beam([x0, y + .55, z0], [x1, y + .55, z1], .06, C.rail);
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.5));
  for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; beam([x, y, z], [x, y + 1.1, z], .07, C.rail); }
}
export function deck(x, y, z, w, d, legs = true) {
  box(x, y, z, w, .15, d, C.grate);
  rail(x - w / 2, z - d / 2, x + w / 2, z - d / 2, y); rail(x - w / 2, z + d / 2, x + w / 2, z + d / 2, y);
  rail(x - w / 2, z - d / 2, x - w / 2, z + d / 2, y); rail(x + w / 2, z - d / 2, x + w / 2, z + d / 2, y);
  if (legs) for (const i of [-1, 1]) for (const j of [-1, 1]) beam([x + i * (w / 2 - .2), 0, z + j * (d / 2 - .2)], [x + i * (w / 2 - .2), y, z + j * (d / 2 - .2)], .3);
}
export function ringDeck(x, y, z, r, w = 1.3) {             // circular platform round a column
  const s = new T.Shape().absarc(0, 0, r + w, 0, 7, false); s.holes.push(new T.Path().absarc(0, 0, r + .05, 0, 7, true));
  put(new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false, curveSegments: 14 }), C.grate, 'steel', M(x, y, z, Math.PI / 2));
  ring(x, y + 1.1, z, r + w, .05, C.rail); ring(x, y + .55, z, r + w, .035, C.rail);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, X = x + Math.cos(a) * (r + w), Z = z + Math.sin(a) * (r + w); beam([X, y, Z], [X, y + 1.1, Z], .07, C.rail); if (i % 2) beam([X, y - .1, Z], [x + Math.cos(a) * r, y - 1.3, z + Math.sin(a) * r], .1); }
}
export function ladder(x, z, y0, y1, dx = 0, dz = 1) {      // caged ladder; dx,dz points away from the vessel
  const px = -dz * .25, pz = dx * .25;
  for (const s of [-1, 1]) beam([x + s * px, y0, z + s * pz], [x + s * px, y1 + 1, z + s * pz], .07, C.rail);
  for (let y = y0 + .4; y < y1; y += .8) beam([x - px, y, z - pz], [x + px, y, z + pz], .05, C.rail);
  for (let y = y0 + 2.5; y < y1; y += 1.8) ring(x + dx * .35, y, z + dz * .35, .42, .03, C.rail);
}
export function stairs(x, z, y0, y1, run = 5, w = 1.1) {    // switchback stair tower
  let y = y0, dir = 1; const f = 3.2;
  while (y < y1 - .1) {
    const h = Math.min(f, y1 - y), a = x - dir * run / 2, b = x + dir * run / 2, zz = z + (dir > 0 ? 0 : w + .2);
    for (const o of [-w / 2, w / 2]) { beam([a, y, zz + o], [b, y + h, zz + o], .16); beam([a, y + 1.1, zz + o], [b, y + h + 1.1, zz + o], .07, C.rail); }
    for (let i = 1; i <= 9; i++) box(a + (b - a) * i / 10, y + h * i / 10, zz, .3, .06, w, C.grate);
    y += h; box(b + dir * .7, y, z + w / 2, 1.4, .12, 2 * w + .4, C.grate); dir = -dir;
  }
  for (const i of [-1, 1]) for (const j of [-.7, 2 * w]) beam([x + i * (run / 2 + 1.4), 0, z + j], [x + i * (run / 2 + 1.4), y1 + 1.2, z + j], .22);
}

// ---- vessels
export function nozzle(x, y, z, r, len, ax = 'z', color = C.steel) {
  cyl(x, y, z, r, len, color, ax, 'steel', 12);
  const s = len / 2; ax === 'z' ? cyl(x, y, z + s, r * 1.5, .18, C.steel, 'z', 'steel', 12) : ax === 'x' ? cyl(x + s, y, z, r * 1.5, .18, C.steel, 'x', 'steel', 12) : cyl(x, y + s, z, r * 1.5, .18, C.steel, 'y', 'steel', 12);
}
// Vertical vessel. h is the straight side; opts: skirt, trays, bed, liquid, decks[], color, coils
export function tower(x, z, r, h, o = {}) {
  const s = o.skirt ?? 3, col = o.color ?? C.shell, top = s + h;
  cyl(x, .3, z, r * 1.25, .6, C.conc, 'y', 'steel', 8);
  cyl(x, s / 2 + .3, z, r * 1.06, s - .4, C.steel, 'y', 'steel');
  cyl(x, s + h / 2, z, r, h, col); ball(x, s, z, r, r / 2, r, col); ball(x, top, z, r, r / 2, r, col);
  for (let y = s + 3; y < top; y += 6) ring(x, y, z, r, .05, col, 'y', 'shell');
  cyl(x, top + r / 2 + .5, z, r * .16, 1.2, C.steel, 'y', 'steel', 10); cyl(x, top + r / 2 + 1.1, z, r * .25, .18, C.steel, 'y', 'steel', 10);
  nozzle(x + r + .35, s + 1.5, z, .45, .8, 'x'); nozzle(x, s + h * .6, z + r + .3, .3, .7, 'z');
  if (o.trays) for (let i = 1; i < o.trays; i++) { const y = s + h * i / o.trays; cyl(x, y, z, r * .95, .08, C.tray, 'y', 'inner'); box(x + (i % 2 ? 1 : -1) * r * .72, y - h / o.trays / 2, z, .07, h / o.trays * .8, r * 1.2, C.inner, 'inner'); }
  if (o.pack) for (const [a, b] of o.pack) { cyl(x, s + h * (a + b) / 2, z, r * .94, h * (b - a), C.bed, 'y', 'inner'); cyl(x, s + h * b + .5, z, r * .9, .15, C.tray, 'y', 'inner'); }
  if (o.liquid) cyl(x, s + h * o.liquid / 2, z, r * .94, h * o.liquid, C.liquid, 'y', 'inner');
  if (o.mist) cyl(x, top - r * .3, z, r * .9, .35, C.tray, 'y', 'inner');
  const decks = o.decks ?? [top - .6]; let y0 = 0;
  decks.forEach((y, i) => { ringDeck(x, y, z, r); const a = i % 2 ? 1 : -1; ladder(x + a * r * .5, z - r - .35, y0, y, 0, -1); y0 = y; });
}
// Horizontal vessel on saddles
export function drum(x, y, z, r, len, ax = 'z', o = {}) {
  const col = o.color ?? C.shell, X = ax === 'x';
  cyl(x, y, z, r, len, col, ax);
  for (const s of [-1, 1]) {
    ball(x + (X ? s * len / 2 : 0), y, z + (X ? 0 : s * len / 2), X ? r / 2 : r, r, X ? r : r / 2, col);
    const px = x + (X ? s * len * .3 : 0), pz = z + (X ? 0 : s * len * .3);
    box(px, (y - r * .6) / 2, pz, X ? .7 : r * 1.6, y - r * .6, X ? r * 1.6 : .7, C.conc);
    ring(px, y, pz, r + .02, .07, C.steel, ax);
  }
  nozzle(x + (X ? len * .2 : 0), y + r + .4, z + (X ? 0 : len * .2), .3, .9, 'y'); nozzle(x - (X ? len * .3 : 0), y + r + .3, z - (X ? 0 : len * .3), .4, .6, 'y');
  if (o.liquid) { const h = r * 2 * o.liquid; box(x, y - r + h / 2 + .1, z, X ? len * .97 : r * 1.35, h, X ? r * 1.35 : len * .97, C.liquid, 'inner'); }
  if (o.tubes) bundle(x, y - r * .35, z, r * .55, len * .95, ax);
  if (o.deck) { const w = 1.4; box(x, y + r + .15, z, X ? len * .8 : w, .12, X ? w : len * .8, C.grate); X ? (rail(x - len * .4, z - w / 2, x + len * .4, z - w / 2, y + r + .2), rail(x - len * .4, z + w / 2, x + len * .4, z + w / 2, y + r + .2)) : (rail(x - w / 2, z - len * .4, x - w / 2, z + len * .4, y + r + .2), rail(x + w / 2, z - len * .4, x + w / 2, z + len * .4, y + r + .2)); }
}
function bundle(x, y, z, r, len, ax) {
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j < 11) cyl(x + (ax === 'x' ? 0 : i * r / 3.3), y + j * r / 3.3, z + (ax === 'x' ? i * r / 3.3 : 0), r * .09, len, C.coil, ax, 'inner', 5);
}
export function exchanger(x, y, z, r, len, ax = 'z', color = C.clad) {     // shell and tube
  const X = ax === 'x', at = (d, f) => f(x + (X ? d : 0), z + (X ? 0 : d));
  cyl(x, y, z, r, len, color, ax);
  at(len / 2 + r * .5, (a, b) => cyl(a, y, b, r * 1.02, r, C.steel, ax, 'steel')); at(-len / 2 - r * .25, (a, b) => ball(a, y, b, X ? r * .55 : r, r, X ? r : r * .55, color));
  for (const d of [len / 2, len / 2 + r]) at(d, (a, b) => cyl(a, y, b, r * 1.16, .22, C.steel, ax, 'steel'));
  for (const s of [-.3, .3]) at(s * len, (a, b) => box(a, (y - r * .6) / 2, b, X ? .6 : r * 1.5, y - r * .6, X ? r * 1.5 : .6, C.conc));
  at(-len * .3, (a, b) => nozzle(a, y + r + .3, b, r * .28, .8, 'y')); at(len / 2 + r * .5, (a, b) => nozzle(a, y + r + .3, b, r * .28, .8, 'y'));
  bundle(x, y, z, r * .85, len, ax);
  for (let i = -3; i <= 3; i++) at(i * len / 7, (a, b) => cyl(a, y - r * .12, b, r * .86, .06, C.tray, ax, 'inner', 16));
}
export function kettle(x, y, z, r, len, ax = 'z') {          // boiling propane outside the tubes
  drum(x, y, z, r, len, ax, { color: C.cold, liquid: .55, tubes: 1, deck: 1 });
  const X = ax === 'x', d = len / 2 + r * .9; cyl(x + (X ? d : 0), y - r * .35, z + (X ? 0 : d), r * .62, r * 1.3, C.steel, ax, 'steel'); cyl(x + (X ? d + r * .65 : 0), y - r * .35, z + (X ? 0 : d + r * .65), r * .72, .22, C.steel, ax, 'steel');
  cyl(x, y + r + .9, z, r * .28, 1.6, C.cold, 'y', 'shell', 14);
}

// ---- machines
export function pump(x, z, s = 1, ax = 'z') {
  const X = ax === 'x', p = (d, y, f) => f(x + (X ? d * s : 0), y * s, z + (X ? 0 : d * s));
  box(x, .25, z, X ? 5 * s : 1.7 * s, .5, X ? 1.7 * s : 5 * s, C.conc);
  p(-1.2, 1.2, (a, y, b) => { cyl(a, y, b, .62 * s, 1.9 * s, C.motor, ax, 'steel', 14); box(a, y + .65 * s, b, .5 * s, .4 * s, .5 * s, C.motor); });
  p(.35, 1.2, (a, y, b) => cyl(a, y, b, .16 * s, 1.4 * s, C.rail, ax, 'steel', 8));
  p(1.4, 1.2, (a, y, b) => { cyl(a, y, b, .8 * s, .8 * s, C.pump, ax, 'steel', 16); cyl(a, y + .9 * s, b, .25 * s, 1.2 * s, C.pump, 'y', 'steel', 10); });
}
export function airCooler(x, z, w, d, y = 16.2, fans = 2) {  // one bay on the rack
  box(x, y + 2.3, z, w - .3, .5, d, C.clad); box(x, y + 2.9, z, w - .6, .7, d - 1, C.steel);
  for (const s of [-1, 1]) { box(x, y + 2.9, z + s * (d / 2 - .3), w - .3, 1.1, .6, C.shell); for (const t of [-1, 1]) beam([x + s * (w / 2 - .2), y - .2, z + t * (d / 2 - .4)], [x + s * (w / 2 - .2), y + 2.2, z + t * (d / 2 - .4)], .25); }
  for (let i = 0; i < fans; i++) { const zz = z + (i - (fans - 1) / 2) * d / fans, r = Math.min(w, d / fans) * .42;
    cyl(x, y + 1.7, zz, r, .8, C.shell, 'y', 'steel', 18); cyl(x, y + 3.32, zz, r, .16, C.dark, 'y', 'steel', 18); for (const a of [0, 1, 2]) { const c = Math.cos(a * 1.05) * r, e = Math.sin(a * 1.05) * r; beam([x - c, y + 3.45, zz - e], [x + c, y + 3.45, zz + e], .18, C.grate); } }
}
// Centrifugal casing along z: impellers show when shells are see-through
export function casing(x, y, z, r, len, stages, barrel, noz = []) {
  cyl(x, y, z, r, len, barrel ? 0x6f8794 : 0x86a0ab, 'z', 'shell', 24);
  for (const s of [-1, 1]) { cyl(x, y, z + s * (len / 2 + .3), r * .62, .7, C.steel, 'z', 'steel'); if (barrel) { cyl(x, y, z + s * len / 2, r * 1.06, .4, C.steel, 'z', 'steel', 24); } }
  if (!barrel) { box(x, y, z, r * 2.35, .35, len * .98, C.steel, 'shell'); for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) cyl(x + s * r * 1.1, y + .3, z + i * len / 9.5, .1, .5, C.dark, 'y', 'steel', 6); }
  cyl(x, y, z, .32, len + 2.4, C.grate, 'z', 'inner', 12);
  for (let i = 0; i < stages; i++) { const zz = z - len / 2 + len * (i + .7) / (stages + .4); cyl(x, y, zz, r * .72, .16, C.inner, 'z', 'inner', 22); put(new T.CylinderGeometry(r * .28, r * .66, .5, 18), C.coil, 'inner', M(x, y, zz + .3, Math.PI / 2)); }
  for (const s of [-1, 1]) box(x + s * r * .7, (y - r * .4) / 2 + .6, z, .8, y - r * .4 - 1.2, len * .9, C.conc);
  for (const [dz, nr] of noz) { cyl(x, y - r - 1, z + dz, nr, 2, C.clad, 'y', 'steel', 14); cyl(x, y - r - .3, z + dz, nr * 1.25, .2, C.steel, 'y', 'steel', 14); }
}
// Frame 9E class string along z, load at the exhaust (hot) end. z0 is the rack end.
export function gasTurbine(x, z, y = 7) {
  box(x, y - 2.6, z + 13, 6, .8, 27, C.conc);
  for (const d of [1, 9, 17, 25]) for (const s of [-1, 1]) box(x + s * 2.3, (y - 3) / 2, z + d, 1.1, y - 3, 1.4, C.conc);
  box(x, y + .2, z + 2.5, 5.6, 5.4, 5, C.hot, 'shell');                                   // exhaust plenum
  cyl(x, y, z + 7, 2.1, 4, C.hot, 'z', 'shell', 24, 2.1); cyl(x, y, z + 10.4, 2.35, 2.8, 0xb7bcbd, 'z', 'shell', 24);
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, r = 2.45; put(new T.CylinderGeometry(.32, .32, 2.2, 10), 0xd9c9a5, 'steel', M(x + Math.cos(a) * r, y + Math.sin(a) * r, z + 11.6, Math.PI / 2 - .25 * Math.sin(a), 0, .25 * Math.cos(a))); }  // 14 combustors
  cyl(x, y, z + 15.8, 1.9, 6.6, 0xa7b2b6, 'z', 'shell', 24, 1.65); for (let i = 0; i < 6; i++) ring(x, y, z + 13.4 + i, 1.86, .07, C.steel, 'z');
  box(x, y + 1.4, z + 21, 5.4, 7.4, 3.4, C.clad, 'shell');                                 // inlet plenum
  cyl(x, y, z + 11, .55, 23, C.grate, 'z', 'inner', 12);
  for (let i = 0; i < 17; i++) cyl(x, y, z + 12.9 + i * .37, 1.55 - i * .012, .13, i % 2 ? C.tray : 0xb9c6cc, 'z', 'inner', 20);
  for (let i = 0; i < 3; i++) cyl(x, y, z + 6 + i * 1, 1.75, .35, C.inner, 'z', 'inner', 22);
  box(x, y + 9.5, z + 21, 5, 9, 3, C.clad); box(x, y + 11, z + 26, 13, 9, 7, C.shell);     // duct and filter house
  for (let i = 0; i < 6; i++) box(x - 5.2 + i * 2.1, y + 10.6, z + 29.9, 1.8, 7.5, .9, C.roof);
  for (const i of [-1, 1]) for (const j of [23.5, 29]) beam([x + i * 6, 0, z + j], [x + i * 6, y + 6.5, z + j], .5);
  deck(x + 4.8, y - 2, z + 12, 2.6, 24); deck(x - 4.8, y - 2, z + 12, 2.6, 24); ladder(x + 6.3, z + 22, 0, y - 2, 1, 0);
}
export function crane(x, z0, z1, w, h) {                     // compressor shelter with bridge crane
  const n = Math.round((z1 - z0) / 8);
  for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; for (const s of [-1, 1]) beam([x + s * w / 2, 0, z], [x + s * w / 2, h, z], .55); beam([x - w / 2, h, z], [x, h + 2.2, z], .4); beam([x + w / 2, h, z], [x, h + 2.2, z], .4); }
  for (const s of [-1, 1]) { beam([x + s * w / 2, h, z0], [x + s * w / 2, h, z1], .4); box(x + s * (w / 2 - .7), h - 2.6, (z0 + z1) / 2, .5, .8, z1 - z0, C.rail); const a = Math.atan2(2.2, w / 2); put(new T.BoxGeometry(Math.hypot(w / 2, 2.2) + .8, .18, z1 - z0 + 2), C.roof, 'roof', M(x + s * w / 4, h + 1.35, (z0 + z1) / 2, 0, 0, -s * a)); }
  const zc = z0 + (z1 - z0) * .22; for (const d of [-.9, .9]) box(x, h - 1.7, zc + d, w - 1.4, 1, .6, C.rail); box(x + 2, h - 1, zc, 2, 1, 2.4, C.dark); beam([x + 2, h - 1.5, zc], [x + 2, h - 4.5, zc], .12, C.dark);
}
export function building(x, z, w, h, d, doors = 3) {
  box(x, h / 2, z, w, h, d, C.bldg, 'shell'); box(x, h + .25, z, w + .8, .5, d + .8, C.roof, 'shell');
  for (let i = 0; i < doors; i++) box(x - w / 2 + w * (i + .5) / doors, 1.5, z - d / 2 - .06, 1.8, 3, .1, C.glass);
  for (let i = 0; i < Math.floor(w / 7); i++) { box(x - w / 2 + 4 + i * 7, h + 1.3, z, 2.6, 1.6, 2.6, C.clad); cyl(x - w / 2 + 4 + i * 7, h + 2.2, z, .9, .2, C.dark, 'y', 'steel', 14); }
}
export function stack(x, z, r, h, color = C.clad) {
  cyl(x, h / 2, z, r, h, color, 'y', 'steel', 20, r * .85); ring(x, h, z, r * .9, .12); ringDeck(x, h - 4, z, r * .87, 1.1); ladder(x, z + r + .3, 0, h - 4, 0, 1);
}
export function tank(x, z, r, h, color = C.shell) {
  cyl(x, h / 2 + .3, z, r, h, color, 'y', 'shell', 36); put(new T.ConeGeometry(r, r * .22, 36), color, 'shell', M(x, h + .3 + r * .11, z)); cyl(x, .2, z, r + 1, .4, C.conc, 'y', 'steel', 36);
  ring(x, h + .3, z, r, .12); for (let i = 1; i < 4; i++) ring(x, h * i / 4, z, r, .05, color, 'y', 'shell'); ladder(x, z - r - .3, 0, h, 0, -1); cyl(x, h * .35, z, r * .96, h * .68, C.liquid, 'y', 'inner', 30);
}
// Helically wound tube layers for coil-wound exchangers
export function coil(x, z, r, y0, y1, pitch, tube, color, phase = 0) {
  const turns = (y1 - y0) / pitch, n = Math.ceil(turns * 20), pts = [];
  for (let i = 0; i <= n; i++) { const a = phase + i / n * turns * 2 * Math.PI; pts.push(new T.Vector3(x + Math.cos(a) * r, y0 + (y1 - y0) * i / n, z + Math.sin(a) * r)); }
  put(sweep(pts, tube, 5).geo, color, 'inner');
}

// ---- pipes
function sweep(pts, r, seg) {
  const p = [], nn = [], idx = [], al = []; let d = 0, N = new T.Vector3(), prev = null;
  for (let i = 0; i < pts.length; i++) {
    const t = new T.Vector3(); if (i) t.add(pts[i].clone().sub(pts[i - 1]).normalize()); if (i < pts.length - 1) t.add(pts[i + 1].clone().sub(pts[i]).normalize()); t.normalize();
    if (!prev) { N.set(Math.abs(t.y) > .9 ? 1 : 0, Math.abs(t.y) > .9 ? 0 : 1, 0); N.sub(t.clone().multiplyScalar(N.dot(t))).normalize(); }
    else N.applyQuaternion(new T.Quaternion().setFromUnitVectors(prev, t)).normalize();
    prev = t; const B = t.clone().cross(N); if (i) d += pts[i].distanceTo(pts[i - 1]);
    for (let k = 0; k < seg; k++) { const a = k / seg * 2 * Math.PI, u = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); p.push(pts[i].x + u.x * r, pts[i].y + u.y * r, pts[i].z + u.z * r); nn.push(u.x, u.y, u.z); al.push(d); }
    if (i) for (let k = 0; k < seg; k++) { const a = (i - 1) * seg + k, b = (i - 1) * seg + (k + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  }
  for (const [e, o] of [[0, -1], [pts.length - 1, 1]]) {                     // close both ends
    const t = pts[e ? e : 1].clone().sub(pts[e ? e - 1 : 0]).normalize().multiplyScalar(o), c = p.length / 3; p.push(pts[e].x, pts[e].y, pts[e].z); nn.push(t.x, t.y, t.z); al.push(e ? d : 0);
    for (let k = 0; k < seg; k++) { const q = (e * seg + k) * 3; p.push(p[q], p[q + 1], p[q + 2]); nn.push(t.x, t.y, t.z); al.push(e ? d : 0); }
    for (let k = 0; k < seg; k++) { const a = c + 1 + k, b = c + 1 + (k + 1) % seg; o > 0 ? idx.push(c, a, b) : idx.push(c, b, a); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setIndex(idx);
  return { geo: g, al, len: d };
}
function fillet(raw, r) {
  const v = raw.map(a => new T.Vector3(...a)).filter((a, i, l) => !i || a.distanceTo(l[i - 1]) > .02), out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1].clone().sub(v[i]), b = v[i + 1].clone().sub(v[i]), la = a.length(), lb = b.length(); a.normalize(); b.normalize();
    if (a.dot(b) < -.999) continue;
    const c = Math.min(Math.max(r * 2.6, .5), la * .49, lb * .49), p = v[i].clone().addScaledVector(a, c), q = v[i].clone().addScaledVector(b, c);
    for (let k = 0; k <= 5; k++) { const t = k / 5; out.push(p.clone().multiplyScalar((1 - t) ** 2).addScaledVector(v[i], 2 * t * (1 - t)).addScaledVector(q, t * t)); }
  }
  out.push(v[v.length - 1]); return out;
}
export const supports = [];                                  // posts under runs away from the rack
export function pipe(service, name, r, raw, posts = true) {
  const s = sweep(fillet(raw, r), r, r > .5 ? 14 : 9), b = new Buf(); b.add(s.geo, SERVICES[service].color); b.a = s.al;
  lines.push({ zone: zoneName, service, name, r, len: s.len, buf: b, raw });
  if (posts) for (let i = 1; i < raw.length; i++) { const [a, c] = [raw[i - 1], raw[i]], L = Math.hypot(a[0] - c[0], a[2] - c[2]);
    if (Math.abs(a[1] - c[1]) < .1 && L > 9 && a[1] > 1.2) { const n = Math.floor(L / 9); for (let k = 1; k <= n; k++) { const f = k / (n + 1), x = a[0] + (c[0] - a[0]) * f, z = a[2] + (c[2] - a[2]) * f; if (Math.abs(z) > 9 || x > 188 || x < -196) supports.push([x, a[1] - r, z, Math.abs(a[0] - c[0]) > 1]); } } }
}
const TIERS = [6, 9, 12], used = [[], [], []];
// Route through the rack. Ends are [x, y, z, riserZ, riserX?]; lanes are allotted so runs never share a slot.
export function rackPipe(service, name, r, tier, A, B) {
  const x0 = A[4] ?? A[0], x1 = B[4] ?? B[0], lo = Math.min(x0, x1) - 1.5, hi = Math.max(x0, x1) + 1.5, u = used[tier]; let z = 0;
  const free = q => u.every(w => w.hi < lo || w.lo > hi || Math.abs(w.z - q) > w.r + r + .18), pref = (A[2] + B[2]) < 0 ? -1 : 1;
  let ok = false; for (let k = 0; k <= 60 && !ok; k++) { z = pref * (6.3 - r - k * .2); ok = Math.abs(z) <= 6.3 - r && free(z); }
  if (!ok) console.warn('rack tier full', name);
  u.push({ lo, hi, z, r });
  const y = TIERS[tier] + r + .2, yc = TIERS[tier] + 1.75, e = (P, X) => [[P[0], P[1], P[2]], [P[0], P[1], P[3]], [X, P[1], P[3]], [X, yc, P[3]], [X, yc, z], [X, y, z]];
  pipe(service, name, r, [...e(A, x0), ...e(B, x1).reverse()]);
  return { y, yc, z };
}
export const SERVICES = {
  feed: { name: 'Feed and treated gas', color: 0xe3b505 }, lng: { name: 'LNG', color: 0x1769c2 }, c3: { name: 'Propane refrigerant', color: 0x2c9c5a },
  mr: { name: 'Mixed refrigerant', color: 0x8e44ad }, n2: { name: 'Nitrogen refrigerant', color: 0x25b3c2 }, amine: { name: 'Amine solvent', color: 0x8a5a2b },
  ngl: { name: 'NGL and condensate', color: 0xe8762c }, fuel: { name: 'Fuel, regeneration and boil-off gas', color: 0xc9a27a }, cw: { name: 'Cooling water', color: 0x3d6f8e },
  steam: { name: 'Steam', color: 0xb8bec2 }, flare: { name: 'Flare, acid gas and CO₂', color: 0xc8323a },
  sulphur: { name: 'Sulphur', color: 0xe9e04a }, helium: { name: 'Helium', color: 0xe58fb5 } };

// ---- ships: drawn along z, bow at +z, waterline at y = 0
function loft(L, y0, y1, w0, w1) {                         // hull band between two heights; w(t) is the half-breadth, t from -0.5 to 0.5
  const n = 48, p = [], ix = [];
  for (let i = 0; i <= n; i++) { const t = -.5 + i / n, z = t * L; for (const s of [-1, 1]) p.push(s * w0(t), y0, z, s * w1(t), y1, z); }
  for (let i = 0; i < n; i++) { const a = i * 4, b = a + 4; ix.push(a, a + 1, b, b, a + 1, b + 1, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3, a + 1, a + 3, b + 1, b + 1, a + 3, b + 3); }
  ix.push(0, 2, 1, 1, 2, 3); for (let i = 0; i < n; i++) { const a = i * 4 + 1, b = a + 4; ix.push(a, a + 2, b, b, a + 2, b + 2); } ix.push(...ix.slice().reverse()); /* deck, then both faces */ const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}
export function carrier(L, B, free, tanks) {
  const h = B / 2, full = t => h * Math.min(1, t < -.38 ? .8 + (t + .5) * 1.67 : 1) * (t > .34 ? Math.sqrt(Math.max(.0004, 1 - ((t - .34) / .16) ** 2)) : 1), low = t => full(t) * (t < -.3 ? Math.max(.12, 1 - (-.3 - t) * 4.2) : t > .26 ? Math.max(.03, 1 - ((t - .26) / .235) ** 2) : 1);
  put(loft(L, -12, 1.4, low, t => (full(t) + low(t)) / 2), 0xa63a2e, 'shell'); put(loft(L, 1.4, free, t => (full(t) + low(t)) / 2, full), 0x1f4e79, 'shell');
  const z0 = -.315 * L, z1 = .36 * L, len = (z1 - z0) / tanks, w = h * .82;
  const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w * .8, 7.5); s.lineTo(-w * .8, 7.5); s.closePath(); put(new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), 0xb5483a, 'shell', M(0, free, z0));
  for (let i = 0; i < tanks; i++) { const z = z0 + len * (i + .5), k = i === tanks - 1 ? .8 : 1; box(0, free - 8.5, z, w * 1.9 * k, 23, len - 4, C.liquid, 'inner'); box(0, free + 4, z, w * 1.55 * k, 2, len - 5, C.liquid, 'inner'); cyl(0, free + 9, z, 2.2, 3.4, C.shell, 'y', 'steel'); box(4, free + 8.6, z + 3, 3, 2.2, 5, C.steel); cyl(-5, free + 9.6, z - 4, .3, 4.5, C.steel, 'y', 'steel', 8); }
  for (const [x, c] of [[-3.2, C.shell], [-1.6, 0xc9a27a], [1.6, C.shell]]) cyl(x, free + 9.6, (z0 + z1) / 2, .45, z1 - z0 - 6, c, 'z', 'steel', 10); rail(-w * .8, z0, -w * .8, z1, free + 7.5); rail(w * .8, z0, w * .8, z1, free + 7.5);
  for (const e of [-1, 1]) for (const z of [-9, -4.5, 0, 4.5, 9]) { cyl(e * h * .62, free + 9.4, z, .4, h * .72, z ? C.shell : 0xc9a27a, 'x', 'steel', 10); cyl(e * (h - 1.1), free + 9.4, z, .65, .3, C.steel, 'x', 'steel', 12); } for (const e of [-1, 1]) box(e * (h - 2.6), free + 4, 0, 3.6, 8, 24, C.steel);
  const zs = -.385 * L; box(0, free + 11, zs, B * .72, 22, 15, C.shell, 'shell'); box(0, free + 24, zs + 1, B * .98, 4, 9, C.shell, 'shell'); box(0, free + 24.6, zs + 5.6, B * .95, 1.6, .2, C.glass); for (let i = 0; i < 5; i++) box(0, free + 4 + i * 3.8, zs + 7.6, B * .64, 1.1, .2, C.glass); cyl(0, free + 31, zs, .5, 10, C.shell, 'y', 'steel', 8); box(0, free + 32, zs, 7, .4, .5, C.shell);
  for (const e of [-1, 1]) { box(e * 7, free + 14, zs - 15, 6, 28, 8, 0x1f4e79, 'shell'); box(e * 7, free + 24, zs - 15, 6.2, 3, 8.2, C.shell, 'shell'); cyl(e * 7, free + 29, zs - 15, 1, 3, C.dark, 'y', 'steel', 12); box(e * h * .84, free + 7, zs - 3, 3, 3, 10, 0xff6b1a); }
  box(-h * .42, free + 10.5, z0 + 13, 11, 6, 17, C.clad, 'shell'); box(0, free + .8, .43 * L, 6, 1.6, 5, C.steel); cyl(0, free + 8, .455 * L, .4, 16, C.shell, 'y', 'steel', 8); for (const e of [-1, 1]) for (const t of [.42, -.47]) cyl(e * 7, free + 1, t * L, .9, 3, C.steel, 'x', 'steel', 10);
}
export function tug(x, z, y) { put(loft(32, -2, 3, t => 5.5 * (t > .2 ? Math.sqrt(Math.max(.01, 1 - ((t - .2) / .3) ** 2)) : .95), t => 6 * (t > .2 ? Math.sqrt(Math.max(.02, 1 - ((t - .2) / .3) ** 2)) : 1)), 0x2d3a40, 'shell', M(x, y, z)); box(x, y + 5, z + 1, 7, 4, 10, C.shell, 'shell'); box(x, y + 8.4, z + 2, 5, 2.8, 5, C.glass, 'shell'); cyl(x, y + 12, z, .25, 6, C.steel, 'y', 'steel', 8); cyl(x, y + 7, z - 6, .8, 5, 0xff6b1a, 'y', 'steel', 10); box(x, y + 2.6, z - 1, 13, .8, 30, C.dark); }
