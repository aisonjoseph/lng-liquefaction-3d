import * as T from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { items, lines, SERVICES } from './kit.js';
import { AREAS, TOUR } from './plant.js';
import './rack.js';
import { SEA } from './offsites.js';
import { PLANTS, SRC, load, count } from './plants.js';
import { METALS, SPEC, PIPE, wall, CIRCUITS, PASSES, CHIYODA, TRACK } from './data.js';

const $ = id => document.getElementById(id), view = $('view'), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`).replace(/ °C/g, '\u00a0°C');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('load').textContent = 'This device could not start 3D graphics (WebGL). Try another browser.'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
view.prepend(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 1.5, 7000), ctl = new OrbitControls(cam, renderer.domElement);
ctl.enableDamping = !calm; ctl.dampingFactor = .09; ctl.maxPolarAngle = 1.53; ctl.minDistance = 6; ctl.maxDistance = 2600; ctl.zoomToCursor = true;
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(); scene.add(hemi, sun, sun.target);
sun.position.set(-190, 330, 230); sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth < 700 ? 2048 : 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .25;
Object.assign(sun.shadow.camera, { left: -370, right: 420, top: 280, bottom: -290, near: 10, far: 950 });

// ---- materials: one set shared by everything, plus highlighted copies for the selected item
const uni = { t: { value: 0 }, on: { value: 1 } };
const mats = { shell: new T.MeshPhongMaterial({ vertexColors: true, specular: 0x2c2c2c, shininess: 35 }), steel: new T.MeshLambertMaterial({ vertexColors: true }),
  inner: new T.MeshLambertMaterial({ vertexColors: true }), roof: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  glass: new T.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: .16, depthWrite: false, specular: 0x555555 }) };
const hot = Object.fromEntries(Object.entries(mats).map(([k, m]) => { const c = m.clone(); c.color.set(0xffa468); c.emissive.set(0xff5a00); c.emissiveIntensity = k === 'glass' ? .5 : .16; return [k, c]; }));
const pipeMat = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x222222 }), pipeHot = pipeMat.clone(); pipeHot.emissive.set(0xff5a00); pipeHot.emissiveIntensity = .5;
for (const m of [pipeMat, pipeHot]) m.onBeforeCompile = s => {              // bright pulses travel in the flow direction
  s.uniforms.uT = uni.t; s.uniforms.uOn = uni.on;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float along;varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=along;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT,uOn;varying float vA;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat f=fract(vA/14.-uT);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),uOn*.5*smoothstep(.0,.05,f)*(1.-smoothstep(.14,.3,f)));');
};

for (const k in METALS) { const c = METALS[k].color, tint = m => { const q = m.clone(); q.vertexColors = false; q.color.set(c); return q; }; METALS[k].mat = tint(mats.shell); METALS[k].pipe = tint(pipeMat); METALS[k].pipe.onBeforeCompile = pipeMat.onBeforeCompile; }
const ghost = new T.MeshLambertMaterial({ color: 0x8fa3a6, transparent: true, opacity: .1, depthWrite: false });

// ---- ground
const G = { sand: new T.MeshLambertMaterial(), pad: new T.MeshLambertMaterial(), road: new T.MeshLambertMaterial(), line: new T.MeshLambertMaterial(), rock: new T.MeshLambertMaterial(), sea: new T.MeshPhongMaterial({ specular: 0x31474d, shininess: 60 }) };
function plate(x, z, w, d, m, y, into = scene) { const p = new T.Mesh(new T.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; into.add(p); return p; }
plate(-3108, 0, 7000, 9000, G.sand, -.35); plate(4390, 0, 8000, 9000, G.sea, SEA); { const q = plate(398, 0, 14, 9000, G.rock, -2.4); q.rotation.set(-Math.PI / 2, .34, 0); }
plate(-6, 8, 452, 250, G.pad, -.12); plate(262, 0, 170, 262, G.pad, -.14); plate(-245, -138, 70, 60, G.pad, -.13); plate(98, 171, 220, 78, G.pad, -.13);
const ccsPad = plate(-66, 168, 84, 70, G.pad, -.13);
for (const [x, z, w, d] of [[-6, 122, 470, 9], [-6, -104, 470, 9], [-236, 8, 9, 226], [211, 8, 9, 226], [-6, -14, 0, 0], [346, 0, 9, 270], [279, 134, 143, 9], [279, -134, 143, 9], [-18, 203, 9, 154]]) if (w) { plate(x, z, w, d, G.road, -.05); w > d ? plate(x, z, w - 8, .3, G.line, -.02) : plate(x, z, .3, d - 8, G.line, -.02); }

// ---- equipment and pipe meshes
const pick = [], byId = {}, meshes = { shell: [], steel: [], inner: [], roof: [] };
for (const it of items) {
  it.box = new T.Box3(); it.mesh = {};
  for (const k of ['shell', 'steel', 'inner', 'roof']) {
    const g = it[k].geometry(); it[k] = null; if (!g) continue;
    const m = it.mesh[k] = new T.Mesh(g, mats[k]); m.userData.it = it; m.castShadow = k === 'shell' || k === 'steel'; m.receiveShadow = k !== 'inner'; if (k === 'inner' || k === 'roof') m.visible = false;
    scene.add(m); meshes[k].push(m); if (k !== 'roof') { it.box.union(g.boundingBox); pick.push(m); }
  }
  byId[it.id] = it;
}
for (const l of lines) { const g = l.buf.geometry(); l.buf = null; l.box = g.boundingBox; l.mesh = { pipe: new T.Mesh(g, pipeMat) }; const m = l.mesh.pipe; m.userData.it = l; m.castShadow = m.receiveShadow = true; scene.add(m); pick.push(m); }

// flare flame, people and vehicles for scale
const scale = new T.Group(); scene.add(scale);
const flame = new T.Group(); for (const [s, c, o] of [[1, 0xff7a1c, .75], [.6, 0xffd24a, .95]]) { const f = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); f.scale.set(2.3 * s, 7 * s, 2.3 * s); f.position.y = 6 * s; flame.add(f); } flame.position.set(-262, 135, -150); scene.add(flame);
{ const body = new T.CapsuleGeometry(.24, 1.1, 3, 8), head = new T.SphereGeometry(.17, 8, 6), spots = [[-119, -58], [-60, -46], [30, 14], [32, 15], [98, -18], [113, -20], [150, -40], [66, 14], [90, 34], [-140, 34], [-24, 68], [170, -20]];
  const a = new T.InstancedMesh(body, new T.MeshLambertMaterial({ color: 0xff6b1a }), spots.length), b = new T.InstancedMesh(head, new T.MeshLambertMaterial({ color: 0xffffff }), spots.length), m = new T.Matrix4();
  spots.forEach(([x, z], i) => { a.setMatrixAt(i, m.makeTranslation(x, .8, z)); b.setMatrixAt(i, m.makeTranslation(x, 1.72, z)); }); a.castShadow = true; scale.add(a, b);
  const box = (x, y, z, w, h, d, c) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c })); q.position.set(x, y, z); q.castShadow = true; scale.add(q); };
  for (const [x, z, c] of [[-60, -106, 0xf3f3ee], [120, 124, 0x2f6fa3], [-150, 120, 0xf3f3ee]]) { box(x, 1, z, 5, 1.1, 2, c); box(x - .5, 1.8, z, 2.4, .8, 1.8, 0x2d3a40); } box(20, 2.2, -106, 10, 2.8, 2.5, 0xd9dee0); box(27, 1.7, -106, 2.4, 2.4, 2.4, 0xc8323a); }

// ---- repeated trains for the multi-train plants: one merged copy, drawn up to three times
let copies = null, unit = 0; const PITCH = -245, multi = () => PLANTS[plan], shift = it => it.zone === 'train' ? PITCH * unit : 0;   // unit: the train drawn in full
const pads = [1, 2, 3].map(k => { const g = new T.Group(); plate(-6, 8, 452, 236, G.pad, -.11, g); plate(-6, 122, 470, 9, G.road, -.05, g); g.position.z = PITCH * k; g.visible = false; scene.add(g); return g; });
function merge(ms, along) {
  let nv = 0, ni = 0; for (const m of ms) { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
  const g = new T.BufferGeometry(), idx = new Uint32Array(ni), out = { position: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), color: new Float32Array(nv * 3) }, metal = new Float32Array(nv * 3); if (along) out.along = new Float32Array(nv);
  let v = 0, i = 0; for (const m of ms) { const a = m.geometry, n = a.attributes.position.count, it = m.userData.it, c = METALS[along ? PIPE[it.service](it.name)[0] : SPEC[it.id].m].mat.color; for (const k in out) out[k].set(a.attributes[k].array, v * (k === 'along' ? 1 : 3)); for (let j = v; j < v + n; j++) c.toArray(metal, j * 3); const q = a.index.array; for (let j = 0; j < q.length; j++) idx[i + j] = q[j] + v; v += n; i += q.length; }
  for (const k in out) g.setAttribute(k, new T.BufferAttribute(out[k], k === 'along' ? 1 : 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.userData = { own: g.attributes.color, metal: new T.BufferAttribute(metal, 3) }; return g;
}
function trains(n) {
  if (n > 1 && !copies) { const tr = items.filter(i => i.zone === 'train'), body = [...tr.map(i => i.mesh.shell), byId['PR-01'].mesh.steel, ...['GT-1601', 'GT-1401', 'GT-1501', 'B-1601', 'B-1401', 'ST-1501', 'E-1103', 'E-1104', 'E-1201'].map(k => byId[k].mesh.steel)].filter(Boolean), pipes = lines.filter(l => l.zone === 'train').map(l => l.mesh.pipe), geo = [merge(body), merge(pipes, true)];
    copies = [1, 2, 3].map(() => { const g = new T.Group(); g.add(new T.Mesh(geo[0], mats.steel), new T.Mesh(geo[1], pipeMat)); scene.add(g); return g; }); copies.geo = geo; copies.pick = [...body.filter(m => m.userData.it.area !== 'civil'), ...pipes]; }
  const slots = [0, 1, 2, 3].filter(k => k !== unit && k < n); copies?.forEach((g, i) => { g.visible = i < slots.length; if (g.visible) g.position.z = PITCH * slots[i]; }); copies?.geo.forEach(g => g.setAttribute('color', byMetal ? g.userData.metal : g.userData.own));
  pads.forEach((g, i) => { g.visible = i + 1 < n || i + 1 === unit; }); sun.position.z = 230 + PITCH * unit; sun.target.position.z = PITCH * unit;
}

// ---- theme: the plant by day or at dusk
function theme() {
  const d = document.documentElement.dataset.theme, dark = d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches, c = (m, h) => m.color.set(h);
  const sky = dark ? 0x23373d : 0xcfe3e6; scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 900, 3400);
  hemi.color.set(dark ? 0x9fbac6 : 0xffffff); hemi.groundColor.set(dark ? 0x3b3a36 : 0xaaa598); hemi.intensity = dark ? 1.25 : 1.9; sun.color.set(dark ? 0xffc79a : 0xfff3df); sun.intensity = dark ? 1.5 : 2.3;
  c(G.sand, dark ? 0x7d776a : 0xd3c6aa); c(G.pad, dark ? 0x8f9189 : 0xc9c7bd); c(G.road, dark ? 0x3f4648 : 0x6f7779); c(G.line, 0xf2efe4); c(G.rock, dark ? 0x55524b : 0x9b9484); c(G.sea, dark ? 0x1d4152 : 0x3f8aa3); dirty = 2;
}
let byMetal = false, circuit = null, plan = 'one', member = new Set();
let dirty = 2, xray = false, flow = !calm, labelsOn = true, sel = null, solo = false, tour = 0; const off = new Set(); let roofs = false;
uni.on.value = flow ? 1 : 0; $('flow').setAttribute('aria-pressed', flow);
theme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); const themeObs = new MutationObserver(theme); themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ---- state to scene
function apply() {
  const ccs = plan === 'nfe'; ccsPad.visible = ccs; if (!multi()) unit = 0; trains(circuit || solo ? 1 : CHIYODA[plan].n);
  for (const it of items) for (const k in it.mesh) { const m = it.mesh[k]; m.position.z = shift(it); const s = it === sel, faded = circuit && !s && !member.has(it.id), metal = byMetal && k !== 'inner' && METALS[SPEC[it.id].m].mat, set = s && k !== 'inner' && !it.id.startsWith('SHIP') ? hot : mats;
    m.material = faded ? ghost : k === 'shell' && xray ? set.glass : metal && !s ? metal : set[k];
    m.visible = (!solo || s) && (it.zone !== 'ccs' || ccs) && (!faded || k === 'shell') && (k === 'inner' ? xray : k === 'roof' ? roofs && !xray : true); if (k === 'shell') m.renderOrder = xray || faded ? 2 : 0; m.userData.faded = faded; m.castShadow = !faded && (k === 'shell' || k === 'steel'); }
  for (const l of lines) { l.mesh.pipe.position.z = shift(l); l.mesh.pipe.visible = !off.has(l.service) && !solo && (l.zone !== 'ccs' || ccs) && (!circuit || l.service === CIRCUITS[circuit].service); l.mesh.pipe.material = l === sel ? pipeHot : byMetal ? METALS[PIPE[l.service](l.name)[0]].pipe : pipeMat; }
  $('p-chiyoda').querySelectorAll('[data-u]').forEach((b, i) => b.setAttribute('aria-pressed', i === unit)); scale.visible = !solo; $('xray').setAttribute('aria-pressed', xray); renderer.shadowMap.needsUpdate = true; dirty = 2;
}
// ---- camera
let fly = null; const v = () => new T.Vector3();
function goTo(box, dir, pad = 1.25) {
  const c = box.getCenter(v()), s = box.getBoundingSphere(new T.Sphere()).radius * pad, half = cam.fov * Math.PI / 360, r = s / Math.sin(Math.min(half, Math.atan(Math.tan(half) * cam.aspect)));
  const to = c.clone().addScaledVector(dir.clone().normalize(), Math.min(2500, Math.max(r, 14))); to.y = Math.max(to.y, 4);
  if (calm) { cam.position.copy(to); ctl.target.copy(c); ctl.update(); dirty = 2; return; }
  fly = { t: 0, a: cam.position.clone(), b: to, c: ctl.target.clone(), d: c };
}
const plant = new T.Box3(new T.Vector3(-215, 0, -88), new T.Vector3(205, 40, 104)), HOME = new T.Vector3(-.3, .5, 1), LOOK = { 'E-1401': [-1, .22, -.12], 'E-1501': [.55, .3, -1], 'V-1701': [.3, .4, -1], 'FL-1901': [.6, .12, 1], 'T-2001A': [-1, .45, .5], 'T-2001B': [-1, .45, .5], 'SHIP-1': [-.75, .42, .8], 'SHIP-2': [-.6, .35, .8], 'MLA-2301 A-E': [-.6, .35, .8], 'F-2101': [-.4, .5, 1], 'JT-2301': [-.6, .5, .8] },
  side = b => new T.Vector3(b.getCenter(v()).z > 0 && b.max.y < 30 ? .8 : -.55, .55, b.getCenter(v()).z > 8 ? .9 : -1);
for (const s of ['1601', '1401', '1501']) { LOOK['K-' + s] = LOOK['MG-' + s] = [-1, .55, .1]; LOOK['GT-' + s] = [-1, .62, .75]; }
const NARROW = new T.Vector3(-1, .62, .5), whole = () => cam.aspect < 1.05 ? [plant, NARROW, .46] : [plant, HOME, .53];
const trainBox = k => plant.clone().translate(new T.Vector3(0, 0, PITCH * k)), boxOf = it => it.box.clone().translate(new T.Vector3(0, 0, shift(it)));
function home() { const n = CHIYODA[plan].n; n === 1 ? goTo(...whole()) : goTo(new T.Box3(new T.Vector3(-236, 0, PITCH * (n - 1) - 104), new T.Vector3(211, 30, 200)), cam.aspect < 1.05 ? new T.Vector3(-.35, .8, 1) : new T.Vector3(-1, .62, .42), n === 2 ? .72 : .66); }
function select(it, move = true, open = true) {
  if (it?.zone === 'ccs' && plan !== 'nfe') { plan = 'nfe'; plans(); }
  sel = it; if (!it) solo = false; $('goto').value = it && it.area && it.area !== 'civil' ? it.area : ''; apply(); card(); if (!it) return; if (open) tab('item'); if (move) goTo(boxOf(it), LOOK[it.id] ? new T.Vector3(...LOOK[it.id]) : side(it.box), it.box.max.y > 45 ? 1.05 : 1.5);
}
// ---- panel
const TABS = ['tour', 'item', 'cool', 'chiyoda', 'basis', 'layers'];
function tab(n) { if (n !== 'cool' && circuit) { circuit = null; apply(); } for (const k of TABS) { $('p-' + k).hidden = k !== n; $('t-' + k).setAttribute('aria-selected', k === n); } }
for (const k of TABS) $('t-' + k).onclick = () => { tab(k); if (k === 'cool') showCircuit(lastCircuit); };
function card() {
  const el = $('card'); if (!sel) { el.innerHTML = '<p>Tap any vessel, machine or pipe in the model, or pick one below.</p>'; return; }
  const pipe = !!sel.service, dl = r => `<dl>${r.filter(q => q[1]).map(q => `<dt>${q[0]}</dt><dd>${esc(q[1])}</dd>`).join('')}</dl>`; let rows, eng;
  if (pipe) { const [m, mat, p] = PIPE[sel.service](sel.name); rows = [['Service', SERVICES[sel.service].name], ['Diameter', `${(sel.r * 2).toFixed(1)} m, insulation included`], ['Drawn length', Math.round(sel.len) + ' m']]; eng = [['Material', mat], ['Design pressure', p], ['Suited to', METALS[m].range]]; }
  else { const q = SPEC[sel.id], t = wall(q, sel.size), num = v => /^[-\d ./]+$/.test(v), label = (n, v, u) => num(v) ? [n, v + ' ' + u] : [/\d/.test(v) && !/^(About|40)/.test(v) && !/bar blast/.test(v) ? `${n}, ${u}` : n, v]; rows = [['Tag', sel.id], ['Area', AREAS[sel.area]], ['Size', sel.size], ['Operating', sel.cond]];
    eng = [['Material', q.shell], ['Internals', q.inner === 'None' ? '' : q.inner], label('Design pressure', q.p, 'barg'), label('Design temperature', q.t, '°C'), ['Wall, estimated', t && t + ' mm'], ['Corrosion allowance', /^\d/.test(q.ca) ? q.ca.replace(/^([\d.]+)/, '$1 mm') : q.ca], ['Notes', q.note]]; }
  const pl = multi(), mine = sel.zone === 'train', civil = sel.area === 'civil', P = pl && !pipe && pl.items[sel.id];
  if (pl && !pipe && !civil) { const c = count(sel.id), l = load(sel.id, pl.cap), n = CHIYODA[plan].n; rows.push(['Drawn', mine ? `${c} per train, ${c * n} for ${n} trains` : 'Once, for the whole plant']); if (l) rows.push(l); }
  const plantTop = pl ? `<div class="row seg">${mine ? pl.trains.map((t, i) => `<button data-u="${i}" aria-pressed="${i === unit}">${t}</button>`).join('') : ''}</div><p class="mute">${CHIYODA[plan].name}${mine ? ', ' + pl.trains[unit] : ', shared by all trains'}</p>` : '';
  const plantRows = !pl || pipe || civil ? '' : P ? `<h3>Published for ${CHIYODA[plan].name}</h3>${dl(P.rows)}<p class="mute">Source: ${P.src.map(k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`).join('; ')}</p><h3>This model’s estimates</h3>` : `<p class="mute">Nothing is published for this item at ${CHIYODA[plan].name}. The figures below are this model’s estimates.</p>`;
  el.innerHTML = `${plantTop}<h2>${esc(sel.name)}</h2>${sel.text ? `<p>${esc(sel.text)}</p>` : ''}${plantRows}${dl(rows)}<h3>Metallurgy and design</h3>${dl(eng)}<div class="row" style="margin-bottom:16px">${pipe ? '' : `<button id="solo" aria-pressed="${solo}">Show alone</button>`}${pl ? `<button id="back">${CHIYODA[plan].name} list</button>` : ''}<button id="clr">Clear</button></div>`;
  if (pl) $('back').onclick = () => tab('chiyoda'); el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { unit = +b.dataset.u; select(sel); });
  if (!pipe) $('solo').onclick = () => { solo = !solo; apply(); card(); }; $('clr').onclick = () => select(null);
  $('p-item').scrollTop = 0;
}
function list() {
  const q = $('find').value.trim().toLowerCase();
  $('list').innerHTML = Object.entries(AREAS).map(([a, n]) => { const r = items.filter(i => i.area === a && (!q || (i.id + ' ' + i.name + ' ' + n).toLowerCase().includes(q))); return r.length ? `<h3>${n}</h3>` + r.map(i => `<button data-id="${esc(i.id)}"><b>${esc(i.id)}</b><span>${esc(i.name)}</span></button>`).join('') : ''; }).join('') || '<p style="margin-top:14px">Nothing matches that search.</p>';
}
$('find').oninput = list; $('list').onclick = e => { const b = e.target.closest('button'); if (b) { solo = false; select(byId[b.dataset.id]); } };
function showTour(move = true) {
  const [id, h, p, inside] = TOUR[tour], it = byId[id];
  $('p-tour').innerHTML = `<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="row"><button id="prev" ${tour ? '' : 'disabled'}>Back</button><button id="next" class="go">${tour < TOUR.length - 1 ? 'Next: ' + esc(byId[TOUR[tour + 1][0]].name.replace(/ \(.*/, '')) : 'Start again'}</button></div><p class="mute" style="margin-top:12px">Stop ${tour + 1} of ${TOUR.length}, following the gas. Drag to turn, pinch or scroll to zoom, use two fingers or right-drag to move.</p>`;
  $('prev').onclick = () => { tour--; showTour(); }; $('next').onclick = () => { tour = (tour + 1) % TOUR.length; showTour(); };
  if (move) { unit = 0; solo = false; xray = !!inside; select(it, true, false); }
}
// ---- refrigeration circuits
let lastCircuit = 'c3';
const hex = c => '#' + c.toString(16).padStart(6, '0'), pos = t => (45 - t) / 2.1;
function showCircuit(k, move = true) {
  circuit = lastCircuit = k; unit = 0; const c = CIRCUITS[k]; member = new Set(c.steps.map(s => s[1])); if (k === 'c3') ['E-1611', 'E-1612', 'E-1613', 'E-1614'].forEach(i => member.add(i)); if (k === 'mr') ['E-1611', 'E-1612', 'E-1613'].forEach(i => member.add(i)); sel = null; solo = false; xray = false;
  $('p-cool').innerHTML = `<h2>Three circuits share the cooling</h2><div class="cas">${Object.entries(CIRCUITS).map(([j, q]) => `<button data-c="${j}" aria-pressed="${j === k}"><span>${q.name}</span><i><b style="left:${pos(q.from)}%;width:${pos(q.to) - pos(q.from)}%;background:${hex(SERVICES[q.service].color)}"></b></i><small>${q.from} to ${q.to}&nbsp;°C</small></button>`).join('')}</div>
   <p class="mute">Each bar shows the range of gas temperature that circuit covers. The model shows the chosen circuit alone.</p><h2 style="margin-top:18px">${c.name} circuit</h2><p>${esc(c.intro)}</p><dl><dt>Fluid</dt><dd>${esc(c.fluid)}</dd><dt>Circulation</dt><dd>${c.flow}</dd><dt>Compressor power</dt><dd>${c.power}</dd></dl>
   <h3>Step by step</h3><ol class="steps" style="--c:${hex(SERVICES[c.service].color)}">${c.steps.map((s, i) => `<li><button data-i="${i}"><strong>${esc(s[0])}</strong><em>${esc(s[2])} bar, ${esc(s[3])}&nbsp;°C</em><em>${esc(s[4])}, ${esc(s[1])}</em><span>${esc(s[5])}</span></button></li>`).join('')}</ol>
   ${k === 'mr' ? `<h3>What flows through the main exchanger</h3><dl class="pass">${PASSES.map(q => `<dt>${q[0]}</dt><dd>${esc(q[1])}</dd>`).join('')}</dl>` : ''}<ul>${c.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul><p class="mute">Pressures are absolute. Pressures, temperatures and flows inside the circuits are estimates for this model. The temperature range of each circuit is published.</p>`;
  $('p-cool').querySelectorAll('[data-c]').forEach(b => b.onclick = () => showCircuit(b.dataset.c)); $('p-cool').scrollTop = 0;
  $('p-cool').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { $('p-cool').querySelectorAll('[data-i]').forEach(q => q.removeAttribute('aria-current')); b.setAttribute('aria-current', 'step'); const id = c.steps[b.dataset.i][1]; xray = ['E-1401', 'E-1501', 'E-1502 A/B'].includes(id); select(byId[id], true, false); });
  apply(); card(); if (move) { const b = new T.Box3(); member.forEach(i => b.union(byId[i].box)); goTo(b, cam.aspect < 1.05 ? new T.Vector3(-1, .7, .35) : new T.Vector3(-.5, .75, 1), .85); }
}
// ---- Chiyoda plants
function equipment() {
  const pl = multi(); if (!pl) return ''; const it = i => items.find(q => q.id === i), row = (i, sub) => `<button data-id="${esc(i.id)}"><b>${esc(i.id)}</b><span>${esc(i.name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`, here = items.filter(i => i.area !== 'civil' && (i.zone !== 'ccs' || plan === 'nfe'));
  return `<h3>Equipment</h3><p>Pick a train, then tap an item here or in the model. Each card gives what is published for this plant, then the design conditions and metallurgy estimated in this model.</p><div class="row seg">${pl.trains.map((t, i) => `<button data-u="${i}" aria-pressed="${i === unit}">${t}</button>`).join('')}</div>
   <details class="eq" open><summary>With published details (${Object.keys(pl.items).length})</summary>${here.filter(i => pl.items[i.id]).map(i => row(i, pl.items[i.id].lead)).join('')}</details>
   ${Object.entries(AREAS).map(([a, n]) => { const r = here.filter(i => i.area === a); return r.length ? `<details class="eq"><summary>${n.replace(/ \(.*/, '')} (${r.length})</summary>${r.map(i => row(i)).join('')}</details>` : ''; }).join('')}`;
}
function plans() {
  const c = CHIYODA[plan]; $('p-chiyoda').innerHTML = `<h2>LNG plants designed by Chiyoda</h2><p>Chiyoda is the engineering contractor behind this size of train. With Technip, it designed and built all six of Qatar’s 7.8 MMTPA trains, and the two are building four more at North Field East. The liquefaction process inside them is licensed by Air Products.</p><div class="row">${Object.entries(CHIYODA).map(([k, q]) => `<button data-p="${k}" aria-pressed="${k === plan}">${q.name}</button>`).join('')}</div>
   <h2 style="margin-top:18px">${c.head}</h2><p>${esc(c.text)}</p>${c.facts.length ? `<details class="eq"><summary>Plant facts</summary><dl style="margin-top:10px">${c.facts.map(f => `<dt>${f[0]}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></details>` : ''}${c.n > 1 ? equipment() + `<p class="mute" style="margin-top:14px">Plant facts and the details marked as published come from the linked sources. Chiyoda’s own plot plans are not, so the model repeats this train at an assumed 245 m spacing. Sulphur, helium, tanks and jetty are drawn once.</p>` : ''}
   <h3>Its AP-X trains in Qatar</h3><table><thead><tr><th>Plant</th><th>MMTPA</th><th>Status</th></tr></thead><tbody>${TRACK.map(t => `<tr><td><strong>${t[0]}</strong><br>${t[1]}</td><td>${t[2]}</td><td>${t[3]}</td></tr>`).join('')}</tbody></table>`;
  $('p-chiyoda').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { plan = b.dataset.p; unit = 0; sel = null; solo = false; plans(); apply(); card(); home(); });
  $('p-chiyoda').querySelectorAll('[data-u]').forEach(b => b.onclick = () => { unit = +b.dataset.u; sel = null; solo = false; plans(); apply(); card(); goTo(trainBox(unit), ...whole().slice(1)); });
  $('p-chiyoda').querySelectorAll('[data-id]').forEach(b => b.onclick = () => { solo = false; select(byId[b.dataset.id]); });
}
$('p-layers').innerHTML = '<h3 style="margin-top:0">Metallurgy</h3><label class="sw"><input type="checkbox" id="metal">Colour everything by metal</label><div id="mkey" hidden>' + Object.values(METALS).map(m => `<div class="key"><i style="background:${hex(m.color)}"></i><span>${m.name}<small>${m.range}</small></span></div>`).join('') + '</div>' + '<h3>Pipe services</h3>' + Object.entries(SERVICES).map(([k, s]) => `<label class="sw"><input type="checkbox" id="s-${k}" checked>${s.name}<i style="background:#${s.color.toString(16).padStart(6, '0')}"></i></label>`).join('') + '<h3>Structure</h3><label class="sw"><input type="checkbox" id="roofs">Shelter roofs</label><label class="sw"><input type="checkbox" id="steelwork" checked>Pipe rack and structures</label>';
for (const k in SERVICES) $('s-' + k).onchange = e => { e.target.checked ? off.delete(k) : off.add(k); apply(); };
$('metal').onchange = e => { byMetal = e.target.checked; $('mkey').hidden = !byMetal; apply(); };
$('roofs').onchange = e => { roofs = e.target.checked; apply(); };
$('steelwork').onchange = e => { for (const i of items) if (i.area === 'civil') for (const k in i.mesh) i.mesh[k].layers.set(e.target.checked ? 0 : 5); renderer.shadowMap.needsUpdate = true; dirty = 2; };
$('xray').onclick = () => { xray = !xray; apply(); };
$('flow').onclick = () => { flow = !flow; uni.on.value = flow ? 1 : 0; $('flow').setAttribute('aria-pressed', flow); dirty = 2; };
$('lab').onclick = () => { labelsOn = !labelsOn; $('lab').setAttribute('aria-pressed', labelsOn); dirty = 2; };
const areaBox = {}; for (const it of items) (areaBox[it.area] ??= new T.Box3()).union(it.box);
$('goto').insertAdjacentHTML('beforeend', Object.entries(AREAS).filter(([k]) => k !== 'civil').map(([k, n]) => `<option value="${k}">${n}</option>`).join(''));
$('goto').onchange = e => { const k = e.target.value; solo = false; if (circuit) tab('item'); if (k === 'ccs') { plan = 'nfe'; plans(); } select(null); e.target.value = k; k === 'jetty' ? goTo(areaBox[k], new T.Vector3(-.75, .36, .8), cam.aspect < 1.05 ? .8 : .58) : k ? goTo(items.find(i => i.area === k).zone === 'train' ? areaBox[k].clone().translate(new T.Vector3(0, 0, PITCH * unit)) : areaBox[k], new T.Vector3(-.4, .6, areaBox[k].getCenter(v()).z > 8 ? 1 : -1), .8) : home(); };

// ---- design figures: 93% on-stream time, LNG at 450 kg/m³, 275 MW at 7.8 MMTPA
function basis() {
  const c = +$('cap').value, k = c / 7.8, tph = c * 1e6 / (8760 * .93), n = (x, d = 3) => Number(x.toPrecision(d)).toLocaleString('en');
  $('capv').textContent = c.toFixed(1);
  $('nums').innerHTML = [['LNG while running', n(tph) + ' t/h'], ['LNG volume', n(tph / .45) + ' m³/h'], ['Feed gas', '~' + (1.4 * k).toFixed(2) + ' Bscf/d'], ['On-stream time', '93% (8,150 h a year)'], ['Propane circulated', '~' + n(2150 * k, 2) + ' t/h'], ['Mixed refrigerant', '~' + n(1250 * k, 2) + ' t/h'], ['Nitrogen circulated', '~' + n(2700 * k, 2) + ' t/h'], ['Refrigeration power', n(275 * k) + ' MW'], ['Specific power', '~' + n(275e3 * k / tph, 2) + ' kWh/t'], ['Turbine fuel', '~' + n(275 * k / .338 * 3.6 / 49, 2) + ' t/h'], ['Cooling water', '~' + n(42000 * k, 2) + ' m³/h'], ['Sulphur', '~' + n(375 * k, 2) + ' t/d at 0.7% H₂S in feed'], ['Helium', '~' + n(2.7 * k, 2) + ' t/d at 0.04% in feed']].map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
  $('power').innerHTML = [['Mixed refrigerant', 100, 'mr'], ['Propane', 90, 'c3'], ['Nitrogen', 85, 'n2']].map(([a, p, s]) => `<div class="pw"><span>${a}</span><i style="width:${p * k / 1.05}%;background:#${SERVICES[s].color.toString(16).padStart(6, '0')}"></i><b>${Math.round(p * k)}</b></div>`).join('');
}
$('cap').oninput = basis;

// ---- picking: a tap, not a drag
const ray = new T.Raycaster(); let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; fly = null; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || performance.now() - down[2] > 600) return; const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const h = ray.intersectObjects(pick.filter(m => m.visible), false).filter(q => q.object.userData.it.area !== 'civil' && !q.object.userData.faded); let hit = h[0], u = unit;
  if (multi() && !solo && !circuit) { const z = ray.ray.origin.z; for (let k = 0; k < CHIYODA[plan].n; k++) if (k !== unit) { ray.ray.origin.z = z + PITCH * (unit - k); const q = ray.intersectObjects(copies.pick, false)[0]; if (q && (!hit || q.distance < hit.distance)) { hit = q; u = k; } } ray.ray.origin.z = z; }
  if (hit) { solo = false; unit = u; select(hit.object.userData.it, false); }
});
ctl.addEventListener('change', () => { dirty = Math.max(dirty, 1); });

// ---- labels, nearest first, dropped where they would overlap
const KEY = { 'SC-1001': 'Slug catcher', 'C-1101': 'Absorber', 'C-1102': 'Regenerator', 'V-1201 A-F': 'Dryers', 'V-1203 A/B': 'Mercury beds', 'C-1301': 'Scrub column', 'C-1303': 'Fractionation', 'E-1602': 'Propane chillers', 'E-1401': 'Main cryogenic exchanger', 'E-1501': 'Subcooler', 'E-1502 A/B': 'Nitrogen cold boxes', 'KT-1501 A-C': 'Companders', 'V-1701': 'End flash', 'P-1701 A-C': 'LNG pumps', 'K-1601': 'Propane compressor', 'K-1401': 'MR compressor', 'K-1501': 'Nitrogen compressor', 'GT-1601': 'Gas turbine', 'GT-1401': 'Gas turbine', 'GT-1501': 'Gas turbine', 'MG-1401': 'Motor-generator', 'B-1601': 'Waste heat boiler', 'E-1621 A-H': 'Propane condensers', 'V-1621': 'Propane accumulator', 'V-1901 A-D': 'Refrigerant storage', 'SS-01': 'Substation', 'P-1801 A-F': 'Cooling water', 'G-1901': 'Steam turbines', 'T-1802': 'Firewater', 'FL-1901': 'Flare', 'F-2101': 'Sulphur recovery', 'CB-2201': 'Helium recovery', 'T-2201 A-C': 'Liquid helium', 'K-2401 A/B': 'CO₂ compression', 'SHIP-1': 'Q-Max, loading', 'SHIP-2': 'Q-Flex, waiting', 'JT-2301': 'Jetty', 'F-2102': 'Incinerator', 'E-1611': 'MR chillers', 'V-1401': 'MR separator', 'E-1412 A/B': 'MR aftercoolers', 'E-1512 A/B': 'Nitrogen aftercoolers', 'V-1601 A-D': 'Suction drums', 'T-2001A': 'LNG tank A', 'T-2001B': 'LNG tank B', 'K-2001 A/B': 'Boil-off compressors' };
const FIRST = ['E-1401', 'K-1401', 'C-1101', 'E-1501', 'T-2001A', 'FL-1901', 'K-1601', 'K-1501', 'SC-1001', 'F-2101', 'CB-2201', 'SHIP-1', 'SHIP-2', 'K-2401 A/B'];
const tags = Object.entries(KEY).map(([id, n]) => { const s = document.createElement('span'), b = byId[id].box, c = b.getCenter(v()); s.textContent = n; if (FIRST.includes(id)) s.className = 'area'; $('labels').append(s); return { s, id, p: new T.Vector3(c.x, b.max.y + 2, c.z), w: 0, k: FIRST.includes(id) ? .35 : 1 }; });
document.fonts?.ready.then(() => { for (const t of tags) t.w = 0; dirty = 2; });
for (let i = 0; i < 4; i++) { const s = document.createElement('span'); s.className = 'area'; $('labels').append(s); tags.push({ s, train: i, p: new T.Vector3(-150, 62, PITCH * i), w: 0, k: .1 }); }
let W = 1, Hh = 1;
function label() {
  const put = [], q = v(); const pl = multi(), at = t => { q.copy(t.p); if (t.id) q.z += shift(byId[t.id]); return q; };
  for (const t of tags) { t.d = at(t).distanceTo(cam.position) * t.k; if (sel && sel.id === t.id) t.d = 0; } tags.sort((a, b) => a.d - b.d);
  for (const t of tags) { const name = t.id ? '' : pl?.trains[t.train] || ''; if (!t.id && t.s.textContent !== name) { t.s.textContent = name; t.w = 0; } at(t).project(cam); if (!t.w) { t.s.style.display = ''; t.w = t.s.offsetWidth; } const x = (q.x + 1) / 2 * W - t.w / 2, y = (1 - q.y) / 2 * Hh - 26;
    const ok = labelsOn && !solo && (!circuit || (t.id && member.has(t.id))) && (t.id ? byId[t.id].zone !== 'ccs' || plan === 'nfe' : name) && q.z < 1 && x > 2 && x + t.w < W - 2 && y > 2 && y < Hh - 84 && put.length < (W < 600 ? 9 : 18) && !put.some(o => x < o[0] + o[2] + 6 && x + t.w + 6 > o[0] && Math.abs(y - o[1]) < 26);
    t.s.style.display = ok ? '' : 'none'; if (ok) { put.push([x, y, t.w]); t.s.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
}
function size() { W = view.clientWidth; Hh = view.clientHeight; if (!W || !Hh) return; renderer.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 1.75 : 2)); renderer.setSize(W, Hh); cam.aspect = W / Hh; cam.updateProjectionMatrix(); dirty = 2; }
const sizeObs = new ResizeObserver(size); sizeObs.observe(view); size();

let last = 0;
export function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (fly) { fly.t = Math.min(1, fly.t + dt / 1.5); const e = fly.t * fly.t * (3 - 2 * fly.t); cam.position.lerpVectors(fly.a, fly.b, e); cam.position.y += Math.sin(Math.PI * e) * fly.a.distanceTo(fly.b) * .12; ctl.target.lerpVectors(fly.c, fly.d, e); if (fly.t === 1) fly = null; dirty = 2; }
  ctl.update();
  if (flow) { uni.t.value = (uni.t.value + dt * .55) % 1; flame.children.forEach((f, i) => { f.scale.y = (7 + Math.sin(now / 130 + i) * .7) * (i ? .6 : 1); }); }
  if (dirty || flow) { if (dirty) label(); dirty = Math.max(0, dirty - 1); renderer.render(scene, cam); }
}
card(); list(); basis(); plans(); apply(); showTour(false); tab('tour');
{ cam.position.set(-260, 330, 520); home(); if (fly) { cam.position.copy(fly.b); ctl.target.copy(fly.d); fly = null; } ctl.update(); }
$('p-tour').querySelector('#next').textContent = 'Start the tour'; $('p-tour').querySelector('h2').textContent = 'From wellstream to LNG in one train'; $('p-tour').querySelector('p').textContent = 'A full 7.8 million tonne a year liquefaction train, drawn at true scale, with its sulphur and helium units, tanks and jetty. Follow the gas through fifteen stops, or tap any item to see its data.'; $('p-tour').querySelector('.mute').textContent = 'Drag to turn, pinch or scroll to zoom, use two fingers or right-drag to move.';
$('next').onclick = () => { tour = 0; showTour(); };
$('load').remove();
window.__plant = { scene, cam, ctl, items, lines, select, byId, goTo, renderer, T, set: o => { if ('xray' in o) xray = o.xray; if ('solo' in o) solo = o.solo; apply(); }, jump: () => { if (fly) { cam.position.copy(fly.b); ctl.target.copy(fly.d); fly = null; ctl.update(); dirty = 2; } } };
if (!window.__still) renderer.setAnimationLoop(frame);
