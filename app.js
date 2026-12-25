import * as T from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { items, lines, SERVICES } from './kit.js';
import { AREAS, TOUR } from './plant.js';

const $ = id => document.getElementById(id), view = $('view'), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`).replace(/ °C/g, '\u00a0°C');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('load').textContent = 'This device could not start 3D graphics (WebGL). Try another browser.'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
view.prepend(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 1, 4000), ctl = new OrbitControls(cam, renderer.domElement);
ctl.enableDamping = !calm; ctl.dampingFactor = .09; ctl.maxPolarAngle = 1.53; ctl.minDistance = 6; ctl.maxDistance = 1300; ctl.zoomToCursor = true;
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(); scene.add(hemi, sun, sun.target);
sun.position.set(-190, 330, 230); sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth < 700 ? 2048 : 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .25;
Object.assign(sun.shadow.camera, { left: -350, right: 360, top: 250, bottom: -250, near: 10, far: 900 });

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

// ---- ground
const G = { sand: new T.MeshLambertMaterial(), pad: new T.MeshLambertMaterial(), road: new T.MeshLambertMaterial(), line: new T.MeshLambertMaterial(), fence: new T.LineBasicMaterial() };
function plate(x, z, w, d, m, y) { const p = new T.Mesh(new T.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); }
plate(0, 0, 7000, 7000, G.sand, -.35);
plate(-6, 8, 452, 250, G.pad, -.12); plate(262, 0, 170, 262, G.pad, -.14); plate(-245, -138, 70, 60, G.pad, -.13);
for (const [x, z, w, d] of [[-6, 122, 470, 9], [-6, -104, 470, 9], [-236, 8, 9, 226], [211, 8, 9, 226], [-6, -14, 0, 0], [346, 0, 9, 270], [279, 134, 143, 9], [279, -134, 143, 9], [-6, 200, 9, 160]]) if (w) { plate(x, z, w, d, G.road, -.05); w > d ? plate(x, z, w - 8, .3, G.line, -.02) : plate(x, z, .3, d - 8, G.line, -.02); }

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

// ---- theme: the plant by day or at dusk
function theme() {
  const d = document.documentElement.dataset.theme, dark = d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches, c = (m, h) => m.color.set(h);
  const sky = dark ? 0x23373d : 0xcfe3e6; scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 520, 1500);
  hemi.color.set(dark ? 0x9fbac6 : 0xffffff); hemi.groundColor.set(dark ? 0x3b3a36 : 0xaaa598); hemi.intensity = dark ? 1.25 : 1.9; sun.color.set(dark ? 0xffc79a : 0xfff3df); sun.intensity = dark ? 1.5 : 2.3;
  c(G.sand, dark ? 0x7d776a : 0xd3c6aa); c(G.pad, dark ? 0x8f9189 : 0xc9c7bd); c(G.road, dark ? 0x3f4648 : 0x6f7779); c(G.line, 0xf2efe4); dirty = 2;
}
let dirty = 2, xray = false, flow = !calm, labelsOn = true, sel = null, solo = false, tour = 0; const off = new Set(); let roofs = false;
uni.on.value = flow ? 1 : 0; $('flow').setAttribute('aria-pressed', flow);
theme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); const themeObs = new MutationObserver(theme); themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ---- state to scene
function apply() {
  for (const it of items) for (const k in it.mesh) { const m = it.mesh[k], s = it === sel, set = s && !(k === 'inner') ? hot : mats; m.material = k === 'shell' && xray ? set.glass : set[k];
    m.visible = (!solo || s) && (k === 'inner' ? xray : k === 'roof' ? roofs && !xray : true); if (k === 'shell') m.renderOrder = xray ? 2 : 0; }
  for (const l of lines) { l.mesh.pipe.visible = !off.has(l.service) && !solo; l.mesh.pipe.material = l === sel ? pipeHot : pipeMat; }
  scale.visible = !solo; $('xray').setAttribute('aria-pressed', xray); renderer.shadowMap.needsUpdate = true; dirty = 2;
}
// ---- camera
let fly = null; const v = () => new T.Vector3();
function goTo(box, dir, pad = 1.25) {
  const c = box.getCenter(v()), s = box.getBoundingSphere(new T.Sphere()).radius * pad, half = cam.fov * Math.PI / 360, r = s / Math.sin(Math.min(half, Math.atan(Math.tan(half) * cam.aspect)));
  const to = c.clone().addScaledVector(dir.clone().normalize(), Math.max(r, 14)); to.y = Math.max(to.y, 4);
  if (calm) { cam.position.copy(to); ctl.target.copy(c); ctl.update(); dirty = 2; return; }
  fly = { t: 0, a: cam.position.clone(), b: to, c: ctl.target.clone(), d: c };
}
const plant = new T.Box3(new T.Vector3(-215, 0, -88), new T.Vector3(205, 40, 104)), HOME = new T.Vector3(-.3, .5, 1), LOOK = { 'E-1401': [-1, .22, -.12], 'E-1501': [.55, .3, -1], 'V-1701': [.3, .4, -1], 'FL-1901': [.6, .12, 1], 'T-2001A': [-1, .45, .5], 'T-2001B': [-1, .45, .5] },
  side = b => new T.Vector3(b.getCenter(v()).z > 0 && b.max.y < 30 ? .8 : -.55, .55, b.getCenter(v()).z > 8 ? .9 : -1);
for (const s of ['1601', '1401', '1501']) { LOOK['K-' + s] = LOOK['MG-' + s] = [-1, .55, .1]; LOOK['GT-' + s] = [-1, .62, .75]; }
const NARROW = new T.Vector3(-1, .62, .5), whole = () => cam.aspect < 1.05 ? [plant, NARROW, .46] : [plant, HOME, .53];
function home() { goTo(...whole()); }
function select(it, move = true, open = true) {
  sel = it; if (!it) solo = false; $('goto').value = it && it.area && it.area !== 'civil' ? it.area : ''; apply(); card(); if (!it) return; if (open) tab('item'); if (move) goTo(it.box, LOOK[it.id] ? new T.Vector3(...LOOK[it.id]) : side(it.box), it.box.max.y > 45 ? 1.05 : 1.5);
}
// ---- panel
function tab(n) { for (const k of ['tour', 'item', 'layers', 'basis']) { $('p-' + k).hidden = k !== n; $('t-' + k).setAttribute('aria-selected', k === n); } }
for (const k of ['tour', 'item', 'layers', 'basis']) $('t-' + k).onclick = () => tab(k);
function card() {
  const el = $('card'); if (!sel) { el.innerHTML = '<p>Tap any vessel, machine or pipe in the model, or pick one below.</p>'; return; }
  const pipe = !!sel.service, rows = pipe ? [['Service', SERVICES[sel.service].name], ['Diameter', `${(sel.r * 2).toFixed(1)} m, insulation included`], ['Drawn length', Math.round(sel.len) + ' m']] : [['Tag', sel.id], ['Area', AREAS[sel.area]], ['Size', sel.size], ['Conditions', sel.cond]];
  el.innerHTML = `<h2>${esc(sel.name)}</h2>${sel.text ? `<p>${esc(sel.text)}</p>` : ''}<dl>${rows.filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><div class="row" style="margin-bottom:16px">${pipe ? '' : `<button id="solo" aria-pressed="${solo}">Show alone</button>`}<button id="clr">Clear</button></div>`;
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
  if (move) { solo = false; xray = !!inside; select(it, true, false); }
}
$('p-layers').innerHTML = '<h3 style="margin-top:0">Pipe services</h3>' + Object.entries(SERVICES).map(([k, s]) => `<label class="sw"><input type="checkbox" id="s-${k}" checked>${s.name}<i style="background:#${s.color.toString(16).padStart(6, '0')}"></i></label>`).join('') + '<h3>Structure</h3><label class="sw"><input type="checkbox" id="roofs">Shelter roofs</label><label class="sw"><input type="checkbox" id="steelwork" checked>Pipe rack and structures</label>';
for (const k in SERVICES) $('s-' + k).onchange = e => { e.target.checked ? off.delete(k) : off.add(k); apply(); };
$('roofs').onchange = e => { roofs = e.target.checked; apply(); };
$('steelwork').onchange = e => { for (const i of items) if (i.area === 'civil') for (const k in i.mesh) i.mesh[k].layers.set(e.target.checked ? 0 : 5); renderer.shadowMap.needsUpdate = true; dirty = 2; };
$('xray').onclick = () => { xray = !xray; apply(); };
$('flow').onclick = () => { flow = !flow; uni.on.value = flow ? 1 : 0; $('flow').setAttribute('aria-pressed', flow); dirty = 2; };
$('lab').onclick = () => { labelsOn = !labelsOn; $('lab').setAttribute('aria-pressed', labelsOn); dirty = 2; };
const areaBox = {}; for (const it of items) (areaBox[it.area] ??= new T.Box3()).union(it.box);
$('goto').insertAdjacentHTML('beforeend', Object.entries(AREAS).filter(([k]) => k !== 'civil').map(([k, n]) => `<option value="${k}">${n}</option>`).join(''));
$('goto').onchange = e => { const k = e.target.value; solo = false; select(null); e.target.value = k; k ? goTo(areaBox[k], new T.Vector3(-.4, .6, areaBox[k].getCenter(v()).z > 8 ? 1 : -1), .8) : home(); };

// ---- design figures: 93% on-stream time, LNG at 450 kg/m³, 275 MW at 7.8 MMTPA
function basis() {
  const c = +$('cap').value, k = c / 7.8, tph = c * 1e6 / (8760 * .93), n = (x, d = 3) => Number(x.toPrecision(d)).toLocaleString('en');
  $('capv').textContent = c.toFixed(1);
  $('nums').innerHTML = [['LNG while running', n(tph) + ' t/h'], ['LNG volume', n(tph / .45) + ' m³/h'], ['Feed gas', '~' + (1.4 * k).toFixed(2) + ' Bscf/d'], ['On-stream time', '93% (8,150 h a year)'], ['Propane circulated', '~' + n(2150 * k, 2) + ' t/h'], ['Mixed refrigerant', '~' + n(1250 * k, 2) + ' t/h'], ['Nitrogen circulated', '~' + n(2700 * k, 2) + ' t/h'], ['Refrigeration power', n(275 * k) + ' MW'], ['Specific power', '~' + n(275e3 * k / tph, 2) + ' kWh/t'], ['Turbine fuel', '~' + n(275 * k / .338 * 3.6 / 49, 2) + ' t/h'], ['Cooling water', '~' + n(42000 * k, 2) + ' m³/h']].map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
  $('power').innerHTML = [['Mixed refrigerant', 100, 'mr'], ['Propane', 90, 'c3'], ['Nitrogen', 85, 'n2']].map(([a, p, s]) => `<div class="pw"><span>${a}</span><i style="width:${p * k / 1.05}%;background:#${SERVICES[s].color.toString(16).padStart(6, '0')}"></i><b>${Math.round(p * k)}</b></div>`).join('');
}
$('cap').oninput = basis;

// ---- picking: a tap, not a drag
const ray = new T.Raycaster(); let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; fly = null; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || performance.now() - down[2] > 600) return; const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const h = ray.intersectObjects(pick.filter(m => m.visible), false).filter(q => q.object.userData.it.area !== 'civil'); if (h[0]) { solo = false; select(h[0].object.userData.it, false); }
});
ctl.addEventListener('change', () => { dirty = Math.max(dirty, 1); });

// ---- labels, nearest first, dropped where they would overlap
const KEY = { 'SC-1001': 'Slug catcher', 'C-1101': 'Absorber', 'C-1102': 'Regenerator', 'V-1201 A-F': 'Dryers', 'V-1203 A/B': 'Mercury beds', 'C-1301': 'Scrub column', 'C-1303': 'Fractionation', 'E-1602': 'Propane chillers', 'E-1401': 'Main cryogenic exchanger', 'E-1501': 'Subcooler', 'E-1502 A/B': 'Nitrogen cold boxes', 'KT-1501 A-C': 'Companders', 'V-1701': 'End flash', 'P-1701 A-C': 'LNG pumps', 'K-1601': 'Propane compressor', 'K-1401': 'MR compressor', 'K-1501': 'Nitrogen compressor', 'GT-1601': 'Gas turbine', 'GT-1401': 'Gas turbine', 'GT-1501': 'Gas turbine', 'MG-1401': 'Motor-generator', 'B-1601': 'Waste heat boiler', 'E-1621 A-H': 'Propane condensers', 'V-1621': 'Propane accumulator', 'V-1901 A-D': 'Refrigerant storage', 'SS-01': 'Substation', 'P-1801 A-F': 'Cooling water', 'G-1901': 'Steam turbines', 'T-1802': 'Firewater', 'FL-1901': 'Flare', 'T-2001A': 'LNG tank A', 'T-2001B': 'LNG tank B', 'K-2001 A/B': 'Boil-off compressors' };
const FIRST = ['E-1401', 'K-1401', 'C-1101', 'E-1501', 'T-2001A', 'FL-1901', 'K-1601', 'K-1501', 'SC-1001'];
const tags = Object.entries(KEY).map(([id, n]) => { const s = document.createElement('span'), b = byId[id].box, c = b.getCenter(v()); s.textContent = n; if (FIRST.includes(id)) s.className = 'area'; $('labels').append(s); return { s, id, p: new T.Vector3(c.x, b.max.y + 2, c.z), w: 0, k: FIRST.includes(id) ? .35 : 1 }; });
document.fonts?.ready.then(() => { for (const t of tags) t.w = 0; dirty = 2; });
let W = 1, Hh = 1;
function label() {
  const put = [], q = v(); for (const t of tags) { t.d = t.p.distanceTo(cam.position) * t.k; if (sel && sel.id === t.id) t.d = 0; } tags.sort((a, b) => a.d - b.d);
  for (const t of tags) { q.copy(t.p).project(cam); if (!t.w) { t.s.style.display = ''; t.w = t.s.offsetWidth; } const x = (q.x + 1) / 2 * W - t.w / 2, y = (1 - q.y) / 2 * Hh - 26;
    const ok = labelsOn && !solo && q.z < 1 && x > 2 && x + t.w < W - 2 && y > 2 && y < Hh - 84 && put.length < (W < 600 ? 9 : 18) && !put.some(o => x < o[0] + o[2] + 6 && x + t.w + 6 > o[0] && Math.abs(y - o[1]) < 26);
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
card(); list(); basis(); apply(); showTour(false); tab('tour');
{ cam.position.set(-260, 330, 520); home(); if (fly) { cam.position.copy(fly.b); ctl.target.copy(fly.d); fly = null; } ctl.update(); }
$('p-tour').querySelector('#next').textContent = 'Start the tour'; $('p-tour').querySelector('h2').textContent = 'From wellstream to LNG in one train'; $('p-tour').querySelector('p').textContent = 'A full 7.8 million tonne a year liquefaction train, drawn at true scale. Follow the gas through twelve stops, or tap any item to see its data.'; $('p-tour').querySelector('.mute').textContent = 'Drag to turn, pinch or scroll to zoom, use two fingers or right-drag to move.';
$('next').onclick = () => { tour = 0; showTour(); };
$('load').remove();
window.__plant = { scene, cam, ctl, items, lines, select, byId, goTo, renderer, T, set: o => { if ('xray' in o) xray = o.xray; if ('solo' in o) solo = o.solo; apply(); }, jump: () => { if (fly) { cam.position.copy(fly.b); ctl.target.copy(fly.d); fly = null; ctl.update(); dirty = 2; } } };
if (!window.__still) renderer.setAnimationLoop(frame);
