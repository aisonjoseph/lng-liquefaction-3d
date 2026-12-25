// The plant: equipment by area, then pipelines. Sizes are concept values for one 7.8 MMTPA AP-X train.
import { C, item, items, box, cyl, ball, ring, beam, deck, ringDeck, ladder, stairs, nozzle, tower, drum, exchanger, kettle, pump, airCooler,
  casing, gasTurbine, crane, building, stack, tank, coil, pipe, rackPipe, supports, rail } from './kit.js';

export const AREAS = {
  inlet: 'Gas reception', agru: 'Acid gas removal', dry: 'Dehydration and mercury', frac: 'Heavies removal and fractionation',
  c3: 'Propane precooling', mr: 'Mixed refrigerant and liquefaction', n2: 'Nitrogen subcooling', end: 'End flash and rundown',
  util: 'Utilities', flare: 'Flare', store: 'LNG storage', civil: 'Rack and structures' };
const I = (area, id, name, size, cond, text, draw) => item({ area, id, name, size, cond, text }, draw);

// ---------------------------------------------------------------- gas reception
I('inlet', 'SC-1001', 'Slug catcher', '8 fingers, 48 in, 70 m long', '75 bar, 25 °C', 'Catches the slugs of condensate and water that arrive with the wellstream, so that the train sees a steady gas flow.', () => {
  for (let i = 0; i < 8; i++) { const z = -58 - i * 2.6; cyl(-180, 2.2, z, .61, 66, C.shell, 'x'); cyl(-180, 1.65, z, .5, 64, C.liquid, 'x', 'inner', 10); for (const x of [-208, -190, -172, -154]) box(x, .8, z, .6, 1.6, 1.5, C.conc); }
  for (const [x, y] of [[-213, 2.6], [-147, 2.6], [-147, 4.8]]) cyl(x, y, -67, .75, 21, C.shell, 'z'); for (let i = 0; i < 8; i++) cyl(-148.5, 3.9, -58 - i * 2.6, .3, 2, C.steel, 'y', 'steel', 10); });
I('inlet', 'PR-1001', 'Pig receivers and inlet shutdown valves', '2 × 34 in lines', '75 bar', 'Pipeline cleaning tools are received here. The large actuated valves isolate the plant from the pipeline in an emergency.', () => {
  for (const z of [-34, -40]) { cyl(-206, 1.6, z, .55, 9, C.shell, 'x'); cyl(-210.8, 1.6, z, .75, .5, C.steel, 'x', 'steel'); cyl(-199, 1.6, z, .43, 6, C.shell, 'x'); box(-199, 1.7, z, 1.6, 1.9, 1.6, C.pump); cyl(-199, 3.6, z, .5, 2, 0xc8323a, 'y', 'steel'); cyl(-199, 4.6, z, .85, 1.1, 0xc8323a, 'x', 'steel'); for (const x of [-208, -203]) box(x, .5, z, .5, 1, 1, C.conc); } });
I('inlet', 'V-1001', 'Inlet separator', '3.8 m dia × 11 m', '72 bar, 25 °C', 'Knocks out the last free liquids before the gas is heated and treated.', () => tower(-165, -34, 1.9, 11, { liquid: .3, mist: 1 }));
I('inlet', 'E-1001', 'Feed gas heater', '1.8 m dia × 9 m', '72 bar, to 35 °C', 'Warms the gas a little above its hydrocarbon dew point so that no liquid condenses into the amine.', () => exchanger(-177, 2.6, -28, .9, 9));
I('inlet', 'F-1001 A/B', 'Filter coalescers', '2 × 2.4 m dia × 7 m', '71 bar', 'Remove droplets and fine solids that would make the amine foam.', () => { for (const x of [-153, -147.5]) tower(x, -32, 1.2, 7, { skirt: 2, pack: [[.35, .8]] }); });

// ---------------------------------------------------------------- acid gas removal
I('agru', 'C-1101', 'Acid gas absorber', '5.6 m dia × 36 m', '70 bar, 40 °C top', 'Activated amine flows down and takes up CO₂ and H₂S from the rising gas. Treated gas leaves with under 50 ppmv CO₂ and under 4 ppmv H₂S, so nothing freezes downstream.', () => tower(-125, -29, 2.8, 36, { skirt: 4, trays: 26, mist: 1, decks: [13, 22, 31, 39.6] }));
I('agru', 'V-1101', 'Rich amine flash drum', '4 m dia × 13 m', '7 bar', 'Lets dissolved hydrocarbons flash out of the rich amine, for use as fuel.', () => drum(-113, 5, -29, 2, 13, 'z', { liquid: .5, deck: 1 }));
I('agru', 'C-1102', 'Amine regenerator', '6.8 m dia × 31 m', '2 bar, 125 °C bottom', 'Steam strips the acid gas back out of the amine. The acid gas goes to sulphur recovery, which is outside this model.', () => tower(-97, -28, 3.4, 31, { skirt: 4, trays: 22, mist: 1, color: 0xe2d8c6, decks: [12, 22, 34.6] }));
I('agru', 'E-1102 A-D', 'Regenerator reboilers', '4 × 2.2 m dia × 10 m', 'Low-pressure steam', 'Boil the amine at the foot of the regenerator, using steam raised from gas turbine exhaust.', () => { for (const x of [-105, -100.5, -93.5, -89]) exchanger(x, 3, -44, 1.1, 10); });
I('agru', 'V-1102', 'Regenerator reflux drum', '3.2 m dia × 8 m', '1.8 bar, 50 °C', 'Separates condensed water from the acid gas and returns the water to the column.', () => tower(-84, -24, 1.6, 8, { liquid: .35 }));
I('agru', 'E-1101', 'Lean/rich amine exchangers', '4 plate units', '', 'Hot lean amine preheats the cold rich amine, which cuts the steam needed by about half.', () => { for (let i = 0; i < 4; i++) { const x = -118 + i * 3; box(x, 2.6, -47, 1.6, 3.6, 5, C.motor, 'shell'); for (const s of [-1, 1]) box(x, 2.6, -47 + s * 2.7, 1.9, 4.2, .3, C.steel); for (let k = 0; k < 14; k++) box(x, 2.6, -49.2 + k * .34, 1.4, 3.2, .08, C.tray, 'inner'); box(x, .4, -47, 2, .8, 6, C.conc); } });
I('agru', 'P-1101 A-C', 'Lean amine pumps', '3 × 50%', '2 to 72 bar', 'High-pressure pumps that lift the regenerated amine back to the top of the absorber.', () => { for (const x of [-130, -126.5, -123]) pump(x, -50, 1.25); });
I('agru', 'T-1101', 'Amine storage tank', '12 m dia × 10 m', 'Atmospheric', 'Holds the full solvent inventory during a shutdown.', () => tank(-122, -76, 6, 10));
I('agru', 'E-1103', 'Lean amine air cooler', '7 bays', 'to 45 °C', 'Trims the lean amine temperature before it enters the absorber.', () => { for (let i = 0; i < 7; i++) airCooler(-128 + i * 4.6, 0, 4.6, 13); });
I('agru', 'E-1104', 'Regenerator overhead condenser', '4 bays', '105 to 50 °C', 'Condenses the water vapour that leaves the top of the regenerator.', () => { for (let i = 0; i < 4; i++) airCooler(-93 + i * 4.6, 0, 4.6, 13); });

// ---------------------------------------------------------------- dehydration, mercury
I('dry', 'V-1200', 'Wet gas knock-out drum', '4 m dia × 9 m', '68 bar, 22 °C', 'Chilling the wet gas with propane condenses most of its water here, which unloads the molecular sieves.', () => tower(-66, -24, 2, 9, { liquid: .25, mist: 1 }));
I('dry', 'V-1201 A-F', 'Molecular sieve dryers', '6 × 4.6 m dia × 9 m', '67 bar; 280 °C regeneration', 'Four beds dry the gas to under 0.1 ppmv water while two are regenerated with hot gas. Any more water would freeze in the cryogenic exchangers.', () => { for (let i = 0; i < 6; i++) { const x = -56 + (i % 3) * 8.5, z = i < 3 ? -26 : -39; tower(x, z, 2.3, 9, { skirt: 4, pack: [[.12, .5], [.55, .85]], decks: [13] }); box(x + 1.4, 1.4, z + 3.4, .9, .9, .9, 0xc8323a); box(x - 1.4, 1.4, z + 3.4, .9, .9, .9, 0xc8323a); } });
I('dry', 'V-1203 A/B', 'Mercury guard beds', '2 × 4.2 m dia × 8 m', 'to 0.01 µg/Nm³', 'Sulphided adsorbent takes out trace mercury, which would otherwise attack the aluminium tubes of the main exchanger.', () => { for (const x of [-28, -20]) tower(x, -26, 2.1, 8, { skirt: 3.5, pack: [[.15, .8]] }); });
I('dry', 'F-1201 A/B', 'Dry gas dust filters', '2 × 1.6 m dia × 6 m', '66 bar', 'Stop sieve and adsorbent dust from reaching the cold section.', () => { for (const x of [-27, -21]) tower(x, -38, .8, 6, { skirt: 1.6, pack: [[.2, .8]], decks: [] }); });
I('dry', 'H-1201', 'Regeneration gas heater', '8 × 9 × 12 m, 34 m stack', '290 °C outlet', 'Fired heater for the gas that dries out the sieve beds.', () => { box(-46, 6.6, -62, 8, 9, 10, C.hot, 'shell'); for (const i of [-3.7, 0, 3.7]) for (const j of [-4.8, 4.8]) beam([-46 + i, 0, -62 + j], [-46 + i, 11, -62 + j], .4); for (let i = 0; i < 9; i++) for (const s of [-3.2, 3.2]) cyl(-46 + s, 3 + i * .8, -62, .16, 9, C.coil, 'z', 'inner', 6); box(-46, 12.6, -62, 4.6, 3, 6, C.steel); cyl(-46, 24, -62, 1.1, 20, C.clad, 'y', 'steel'); ringDeck(-46, 28, -62, 1.1); deck(-40.8, 7, -62, 2, 9); });
I('dry', 'K-1201 A/B', 'Regeneration gas compressors', '2 × 100%', '64 to 71 bar', 'Return the spent regeneration gas to the absorber inlet.', () => { for (const x of [-62, -57]) { pump(x, -57, 1.4); box(x, 4.8, -57, 4.4, .3, 9, C.roof, 'roof'); } });
I('dry', 'V-1202', 'Regeneration gas knock-out drum', '2.4 m dia × 6 m', '64 bar, 50 °C', 'Separates the water driven off the sieves.', () => tower(-34, -55, 1.2, 6, { liquid: .3 }));
I('dry', 'E-1201', 'Regeneration gas cooler', '3 bays', '260 to 50 °C', 'Air cooler that condenses water from the spent regeneration gas.', () => { for (let i = 0; i < 3; i++) airCooler(-58 + i * 4.6, 0, 4.6, 13); });

// ---------------------------------------------------------------- heavies, fractionation
I('frac', 'C-1301', 'Scrub column', '4.8 m dia × 27 m', '62 bar, -35 °C top', 'Washes out C₅+ and benzene, which would freeze, and recovers the ethane and propane used as refrigerant make-up.', () => tower(-4, -27, 2.4, 27, { skirt: 4, trays: 18, mist: 1, color: C.cold, decks: [14, 23, 30.6] }));
I('frac', 'V-1301', 'Scrub column reflux drum', '3.6 m dia × 8 m', '61 bar, -35 °C', 'Splits the chilled overhead: liquid returns as reflux and gas goes on to liquefaction.', () => tower(5, -24, 1.8, 8, { liquid: .35, color: C.cold }));
I('frac', 'E-1301', 'Scrub column reboiler', '1.8 m dia × 8 m', 'Low-pressure steam', 'Drives light gas back up the column.', () => exchanger(-4, 2.6, -42, .9, 8));
const frac = [[13, 1.5, 28, 'C-1302', 'Deethanizer', '30 bar', 'Takes ethane overhead for refrigerant make-up or fuel.', 24], [22, 1.4, 32, 'C-1303', 'Depropanizer', '17 bar', 'Makes the propane for refrigerant make-up and LPG export.', 28], [31, 1.1, 25, 'C-1304', 'Debutanizer', '7 bar', 'Splits butane from stabilised condensate.', 22]];
frac.forEach(([x, r, h, id, n, p, t, tr], i) => {
  I('frac', id, n, `${(r * 2).toFixed(1)} m dia × ${h} m`, p, t, () => tower(x, -46, r, h, { skirt: 3, trays: tr, decks: [h * .45, h + 2.4] }));
  I('frac', `E-130${i * 2 + 2}`, `${n} reboiler and condenser`, 'Shell and tube, drum above', p, 'The reboiler boils the column bottoms. The overhead condenser and reflux drum sit on the structure beside the column.', () => { exchanger(x, 2, -56, .75, 6); deck(x, 6, -33, 6, 9); drum(x + 1, 8.4, -33, .9, 5, 'z', { liquid: .5 }); exchanger(x - 1.6, 7.7, -33, .55, 5); pump(x, -35, .7); });
});

// ---------------------------------------------------------------- propane precooling
const lv = [['HP', '7.3 bar', 15], ['MP', '4.7 bar', 0], ['LP', '2.7 bar', -18], ['LLP', '1.5 bar', -33]];
lv.forEach(([l, p, t], i) => {
  const x = 45 + i * 8.6;
  I('c3', `E-160${i + 1}`, `${l} propane feed chiller`, '4.4 m dia × 15 m kettle', `Propane boils at ${p}, ${t} °C`, i ? 'Dry feed gas passes through the tubes and gives up its heat to boiling propane.' : 'Chills the wet gas ahead of the dryers to about 22 °C, just above the hydrate point.', () => kettle(x, 4, -23, 2.2, 13));
  I('c3', `E-161${i + 1}`, `${l} propane MR chiller`, '5.2 m dia × 17 m kettle', `Propane boils at ${p}, ${t} °C`, 'Cools and partly condenses the high-pressure mixed refrigerant. This is the largest duty on the propane circuit.', () => kettle(x, 4.4, -47, 2.6, 15));
});
const X1 = 20, X2 = 78, X3 = 136;                       // centrelines of the three compressor strings
const vfd = (x, id) => I('util', id, 'Variable-frequency drive house', '4 × 15 MW modules', '45 MW continuous, 60 MW peak', 'Feeds the starter motor-generator, for starting a pressurised string, helping on hot days, or exporting spare power.', () => building(x - 15, 76, 9, 5.5, 22, 1));
const string = (x, tag, area, name, a, b, txt) => {
  I(area, 'K-' + tag, name + ' compressor', a.s + '; ' + b.s, a.c, txt, () => {
    casing(x, 7, 27, b.r, b.l, b.n, b.barrel, [[-b.l * .3, .7], [b.l * .3, .55]]); casing(x, 7, 39, a.r, a.l, a.n, false, [[-a.l * .34, .95], [-a.l * .08, .7], [a.l * .3, .7]]);
    box(x, 3.9, 33, 7, .6, 24, C.conc); for (const z of [22.5, 33, 43.5]) for (const s of [-3, 3]) box(x + s, 1.8, z, 1.2, 3.6, 1.4, C.conc); cyl(x, 7, 33, .5, 4, C.rail, 'z', 'steel');
    deck(x + 5.4, 5.2, 33, 3, 23); deck(x - 5.4, 5.2, 33, 3, 23); stairs(x + 9, 24, 0, 5.2, 4); });
  I(area, 'MG-' + tag, name + ' starter motor-generator', '45 MW, 60 MW peak', '3,000 rpm', 'Starts the string while it is still pressurised, adds power on hot days and generates when the turbine has power to spare.', () => {
    cyl(x, 7, 49.4, 2, 6, C.motor, 'z', 'shell'); box(x, 9.6, 49.4, 3.4, 2.4, 5.4, C.motor, 'shell'); cyl(x, 7, 49.4, 1.1, 5.4, C.inner, 'z', 'inner'); cyl(x, 7, 49.4, .35, 12, C.grate, 'z', 'inner', 10); box(x, 3.9, 49.4, 5, 2, 7, C.conc); box(x, 1.5, 49.4, 4, 3, 5, C.conc); cyl(x, 7, 45, .4, 3, C.rail, 'z', 'steel'); cyl(x, 7, 54, .4, 3, C.rail, 'z', 'steel'); });
  I(area, 'GT-' + tag, name + ' gas turbine', 'Frame 9E class, 130 MW ISO', 'About 100 MW on site at 49 °C', 'Single-shaft gas turbine driving the compressors directly at 3,000 rpm. The load sits at the hot, exhaust end, and air enters through the filter house at the far end.', () => gasTurbine(x, 56));
  I('civil', 'SH-' + tag, name + ' compressor shelter', '20 × 32 m, 17 m eaves', '', 'Open-sided shelter with a travelling crane for lifting casings and rotors. Its roof sheeting can be shown under Layers.', () => crane(x, 20, 52, 21, 17));
};
string(X1, '1601', 'c3', 'Propane', { r: 2.1, l: 7.6, n: 4, s: 'Two horizontally split casings', c: '1.5 to 16 bar' }, { r: 1.9, l: 6, n: 3, s: '1.4 m class impellers' }, 'Lifts propane vapour from four chilling levels to condensing pressure, with side streams entering between the wheels.');
string(X2, '1401', 'mr', 'Mixed refrigerant', { r: 2.5, l: 8, n: 5, s: 'Low-pressure split casing, 1.8 m class impellers', c: '3.5 to 55 bar' }, { r: 1.5, l: 6.4, n: 6, barrel: 1, s: 'high-pressure barrel casing' }, 'Compresses the mixed refrigerant that liquefies the gas. The low-pressure casing is among the largest centrifugals built for LNG.');
string(X3, '1501', 'n2', 'Nitrogen', { r: 2.1, l: 7.6, n: 4, s: 'Low-pressure split casing', c: '20 to about 60 bar' }, { r: 1.5, l: 6, n: 4, barrel: 1, s: 'high-pressure barrel casing' }, 'Drives the closed nitrogen loop that subcools the LNG. The companders add the final pressure boost.');
vfd(X1, 'VF-1601'); vfd(X2, 'VF-1401'); vfd(X3, 'VF-1501');
const hrsg = (x, id, s) => I('util', id, `Waste heat boiler, ${s} turbine`, '10 × 24 × 19 m, 45 m stack', '540 °C exhaust in', 'Raises steam from the turbine exhaust for the amine reboilers, fractionation and power generation.', () => {
  box(x + 6, 7.2, 58.5, 7, 5, 4.4, C.hot, 'shell'); box(x + 14.5, 9.5, 61, 9, 13, 9, C.hot, 'shell'); box(x + 14.5, 10.5, 75, 9, 17, 19, C.clad, 'shell'); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) cyl(x + 11 + j * 1.15, 10.5, 68 + i * 2.8, .22, 15, C.coil, 'y', 'inner', 5);
  for (const z of [66, 72, 78, 84]) for (const s2 of [-1, 1]) beam([x + 14.5 + s2 * 4.8, 0, z], [x + 14.5 + s2 * 4.8, 19.4, z], .45); for (const z of [70, 80]) cyl(x + 14.5, 20.4, z, 1, 8.4, C.shell, 'x'); deck(x + 14.5, 19.2, 75, 11, 20, false); stairs(x + 21.6, 72, 0, 19.2, 5); stack(x + 14.5, 90, 2.6, 45); box(x + 14.5, 8, 86.5, 5, 9, 5, C.clad); });
hrsg(X1, 'B-1601', 'propane'); hrsg(X2, 'B-1401', 'mixed refrigerant');
I('n2', 'ST-1501', 'Nitrogen turbine exhaust stack', '6 m dia × 40 m', '540 °C', 'Exhaust silencer and stack. This turbine has no waste heat boiler.', () => { box(X3 + 6, 7.2, 58.5, 7, 5, 4.4, C.hot, 'shell'); box(X3 + 13, 7.5, 58.5, 8, 9, 8, C.hot, 'shell'); stack(X3 + 13, 58.5, 2.8, 40); });
I('c3', 'V-1601 A-D', 'Propane suction drums', '4 × 5 m dia × 8 m', '1.5 to 7.3 bar', 'One drum for each propane pressure level. They keep liquid droplets out of the compressor.', () => { for (let i = 0; i < 4; i++) tower(i % 2 ? 6 : -1.5, i < 2 ? 20 : 30, 2.5, 7, { color: C.cold, mist: 1, liquid: .15, skirt: 2.5 }); });
I('c3', 'E-1621 A-H', 'Propane condensers', '8 × 3.2 m dia × 18 m', '16 bar, 47 °C', 'Reject the heat of the propane circuit, the largest single cooling load in the train, to cooling water.', () => { for (let i = 0; i < 4; i++) { const x = -38 + i * 7.5; exchanger(x, 3, 31, 1.6, 17); exchanger(x, 7.6, 31, 1.6, 17); for (const z of [26, 36]) for (const s of [-1.9, 1.9]) beam([x + s, 0, z], [x + s, 8, z], .4); box(x, 5.4, 26, 4.2, .5, .6); box(x, 5.4, 36, 4.2, .5, .6); } });
I('c3', 'V-1621', 'Propane accumulator', '5 m dia × 22 m', '16 bar, 47 °C', 'Holds the liquid propane inventory and feeds the chillers.', () => drum(-27, 4.6, 51, 2.5, 21, 'x', { liquid: .5, deck: 1 }));
I('c3', 'E-1622', 'Propane subcooler', '2.4 m dia × 14 m', 'to 40 °C', 'Cools the liquid propane a little further so that less of it flashes to vapour.', () => exchanger(-27, 2.8, 60, 1.2, 14, 'x'));

// ---------------------------------------------------------------- mixed refrigerant, MCHE
I('mr', 'V-1411', 'MR suction drum', '5.6 m dia × 9 m', '3.5 bar, -36 °C', 'Protects the mixed refrigerant compressor from liquid.', () => tower(63, 26, 2.8, 9, { color: C.cold, mist: 1, liquid: .12 }));
I('mr', 'E-1411 A/B', 'MR intercoolers', '2 × 3 m dia × 16 m', 'to 40 °C', 'Cool the refrigerant between the two compressor casings.', () => { for (const y of [2.8, 7.2]) exchanger(47, y, 31, 1.5, 15); for (const z of [27, 35]) for (const s of [-1.8, 1.8]) beam([47 + s, 0, z], [47 + s, 7, z], .4); });
I('mr', 'E-1412 A/B', 'MR aftercoolers', '2 × 3 m dia × 16 m', '55 bar, to 40 °C', 'Cool the compressed refrigerant before the propane chillers.', () => { for (const y of [2.8, 7.2]) exchanger(54, y, 31, 1.5, 15); for (const z of [27, 35]) for (const s of [-1.8, 1.8]) beam([54 + s, 0, z], [54 + s, 7, z], .4); });
I('mr', 'V-1401', 'High-pressure MR separator', '5 m dia × 13 m', '50 bar, -33 °C', 'Splits the partly condensed refrigerant. The heavy liquid does the first part of the liquefaction and the light vapour the last.', () => tower(86, -27, 2.5, 13, { color: C.cold, liquid: .4, mist: 1 }));
I('mr', 'E-1401', 'Main cryogenic heat exchanger (MCHE)', '5.2 m dia × 54 m, about 500 t', '-33 °C bottom, -115 °C top', 'The heart of the plant. Gas rises through hundreds of kilometres of aluminium tube wound round a mandrel, while mixed refrigerant falls and boils over the outside. LNG leaves the top at about -115 °C.', () => {
  const x = 104, z = -32; cyl(x, 2, z, 2.9, 4, C.conc, 'y', 'steel', 12); cyl(x, 24, z, 2.9, 40, C.cold, 'y', 'shell', 30); cyl(x, 45.4, z, 2.5, 3, C.cold, 'y', 'shell', 30, 2.3); cyl(x, 50.4, z, 2.3, 7, C.cold, 'y', 'shell', 30); ball(x, 53.9, z, 2.3, 1.3, 2.3, C.cold); ball(x, 4, z, 2.9, 1, 2.9, C.cold);
  for (let y = 7; y < 52; y += 4.5) ring(x, y, z, y > 44 ? 2.4 : 2.92, .05, C.clad, 'y', 'shell');
  cyl(x, 29, z, .5, 48, C.grate, 'y', 'inner', 12); for (const [a, b, c] of [[6, 23, 0xd98b43], [25.5, 42, 0xc9b04a], [47, 52.5, 0x4f9fd6]]) { for (const [r, p] of [[.95, .75], [1.55, .7], [2.1, .65]]) coil(x, z, r, a, b, p, .17, c, r * 3); cyl(x, b + .9, z, 2.1, .25, C.tray, 'y', 'inner'); cyl(x, a - .5, z, 2.1, .2, C.tray, 'y', 'inner'); }
  for (const y of [24.2, 44]) { nozzle(x + 3.1, y, z, .5, 1.4, 'x', C.clad); } nozzle(x, 5.2, z + 3.1, .9, 1.4, 'z', C.clad);
  for (let y = 9; y < 55; y += 9) ringDeck(x, y, z, y > 44 ? 2.35 : 2.92, 1.7); });
I('civil', 'ST-1401', 'Cold section stair tower', '56 m high', '', 'Access to every platform on the main and subcooling exchangers.', () => { stairs(104, -39.6, 0, 54.6, 6, 1.2); for (const a of [-1, 1]) for (const b of [-40.6, -37]) beam([104 + a * 4.5, 0, b], [104 + a * 4.5, 56, b], .35); for (let y = 9; y < 55; y += 9) box(104, y, -36.2, 2, .15, 2.4, C.grate); });
I('mr', 'TX-1401', 'MR liquid expander', '1 × 100%, in-line turbine', '50 to 8 bar', 'Recovers power from the high-pressure refrigerant liquid in place of a throttling valve, which adds a little LNG for free.', () => { cyl(95, 3, -47, 1.1, 5, C.cold, 'y'); cyl(95, 6.2, -47, .7, 1.6, C.motor, 'y', 'steel'); box(95, .3, -47, 4, .6, 4, C.conc); cyl(95, 3, -47, .6, 3, C.inner, 'y', 'inner'); });
I('mr', 'JT-1401', 'Refrigerant letdown valves', '2 × 24 in', '', 'Expand the two refrigerant streams into the shell of the main exchanger.', () => { for (const [y, z] of [[24.2, -32], [44, -32]]) { cyl(108.6, y, z, .5, 1.6, C.cold, 'x', 'steel'); cyl(108.6, y + 1.2, z, .16, 1.4, C.steel, 'y', 'steel'); cyl(108.6, y + 2.2, z, .8, .5, 0xc8323a, 'y', 'steel'); } });
I('mr', 'V-1901 A-D', 'Refrigerant make-up storage', '4 × 4 m dia × 24 m bullets', 'Ethane and propane', 'Stores the refrigerant components made in the fractionation unit.', () => { for (let i = 0; i < 4; i++) drum(-78, 3.6, 76 + i * 6.5, 2, 24, 'x', { liquid: .7 }); for (const [a, b, c, d] of [[-94, 71, -62, 71], [-94, 100, -62, 100], [-94, 71, -94, 100], [-62, 71, -62, 100]]) box((a + c) / 2, .6, (b + d) / 2, Math.abs(a - c) + .3, 1.2, Math.abs(b - d) + .3, C.conc); });

// ---------------------------------------------------------------- nitrogen loop
I('n2', 'E-1501', 'Subcooling heat exchanger (SCHE)', '4.4 m dia × 34 m', '-115 to -150 °C', 'A second coil-wound exchanger. Cold nitrogen on the shell side takes the LNG from -115 to -150 °C. Moving this duty out of the main exchanger is what lets one train reach 7 to 8 MMTPA.', () => {
  const x = 122, z = -32; cyl(x, 2, z, 2.4, 4, C.conc, 'y', 'steel', 12); cyl(x, 20, z, 2.3, 32, C.cold, 'y', 'shell', 28); ball(x, 36, z, 2.3, 1.2, 2.3, C.cold); ball(x, 4, z, 2.3, 1, 2.3, C.cold); for (let y = 8; y < 36; y += 4.5) ring(x, y, z, 2.32, .05, C.clad, 'y', 'shell');
  cyl(x, 20, z, .45, 30, C.grate, 'y', 'inner', 12); for (const [r, p] of [[.9, .75], [1.45, .7], [1.9, .65]]) coil(x, z, r, 7, 33, p, .16, 0x4f9fd6, r * 2); for (const y of [6.3, 33.8]) cyl(x, y, z, 1.95, .2, C.tray, 'y', 'inner'); for (const y of [10, 19, 28, 35.4]) ringDeck(x, y, z, 2.3, 1.5); ladder(x - 1.6, z - 2.9, 0, 35.4, 0, -1); });
I('n2', 'E-1502 A/B', 'Nitrogen economizer cold boxes', '2 × 6 × 7 × 24 m', '40 to -112 °C', 'Plate-fin exchangers in perlite-filled boxes. Returning cold nitrogen precools the high-pressure nitrogen on its way to the expanders.', () => { for (const x of [137, 146]) { box(x, 13, -30, 6, 24, 7, C.cold, 'shell'); for (let y = 4; y < 25; y += 5) box(x, y, -30, 6.2, .2, 7.2, C.steel, 'shell'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) box(x - 1.8 + i * 1.2, 7.5 + j * 10.5, -30, .9, 8.5, 2.4, C.tray, 'inner'); box(x, .5, -30, 7, 1, 8, C.conc); ladder(x, -33.9, 0, 25, 0, -1); } });
I('n2', 'KT-1501 A-C', 'Nitrogen companders', '3 units, about 11 MW each', '70 to 20 bar, -112 to -153 °C', 'Expander-boosters. Expanding nitrogen makes the coldest refrigerant in the plant, and the work it gives up drives a booster wheel on the same shaft.', () => { for (const x of [130, 139, 148]) { box(x, .6, -52, 5.4, 1.2, 9, C.conc); cyl(x, 3.4, -52, .75, 2.6, C.steel, 'z'); cyl(x, 3.4, -49.9, 1.45, 1.3, C.cold, 'z'); cyl(x, 3.4, -54.2, 1.55, 1.4, C.motor, 'z'); cyl(x, 3.4, -48.6, .6, 1.6, C.cold, 'z', 'steel'); cyl(x, 3.4, -55.8, .65, 1.8, C.motor, 'z', 'steel'); cyl(x, 3.4, -52, .25, 6, C.grate, 'z', 'inner'); cyl(x, 3.4, -49.9, 1.1, .3, C.inner, 'z', 'inner'); cyl(x, 3.4, -54.2, 1.2, .3, C.inner, 'z', 'inner'); box(x + 1.9, 2.4, -52, .9, 2, 3, C.pump); box(x, 7.4, -52, 7, .25, 11, C.roof, 'roof'); for (const a of [-3.2, 3.2]) for (const b of [-57, -47]) beam([x + a, 0, b], [x + a, 7.3, b], .3); } });
I('n2', 'V-1511', 'Nitrogen suction drum', '4 m dia × 8 m', '20 bar, 37 °C', 'Settles the return flow at the compressor inlet.', () => tower(121, 26, 2, 8, { mist: 1 }));
I('n2', 'E-1511 A/B', 'Nitrogen intercoolers', '2 × 3 m dia × 16 m', 'to 40 °C', 'Remove the heat of compression between the casings.', () => { for (const y of [2.8, 7.2]) exchanger(104, y, 31, 1.5, 15); for (const z of [27, 35]) for (const s of [-1.8, 1.8]) beam([104 + s, 0, z], [104 + s, 7, z], .4); });
I('n2', 'E-1512 A/B', 'Nitrogen aftercoolers', '2 × 3 m dia × 16 m', '60 to 70 bar, to 40 °C', 'Return the compressed nitrogen to near ambient temperature.', () => { for (const y of [2.8, 7.2]) exchanger(111, y, 31, 1.5, 15); for (const z of [27, 35]) for (const s of [-1.8, 1.8]) beam([111 + s, 0, z], [111 + s, 7, z], .4); });

// ---------------------------------------------------------------- end flash, rundown
I('end', 'TX-1701', 'LNG liquid expander', '1 × 100%', '55 to 5 bar, -150 °C', 'Drops the LNG pressure through a turbine, which cools it slightly and generates power.', () => { cyl(160, 3, -48, 1.1, 5, C.cold, 'y'); cyl(160, 6.2, -48, .7, 1.6, C.motor, 'y', 'steel'); box(160, .3, -48, 4, .6, 4, C.conc); cyl(160, 3, -48, .6, 3, C.inner, 'y', 'inner'); });
I('end', 'V-1701', 'End flash drum', '5.2 m dia × 13 m', '1.1 bar, -161 °C', 'The last pressure drop takes the LNG to its storage temperature. The gas that flashes off carries away nitrogen and becomes turbine fuel.', () => tower(161, -29, 2.6, 13, { skirt: 9, color: C.cold, liquid: .4, mist: 1, decks: [12, 21.4] }));
I('end', 'P-1701 A-C', 'LNG rundown pumps', '3 × 50%, canned', '1 to 8 bar', 'Vertical canned pumps that send LNG to the storage tanks.', () => { for (const x of [168, 172.5, 177]) { box(x, .3, -47, 3.4, .6, 3.4, C.conc); cyl(x, 1.8, -47, .75, 2.6, C.cold, 'y'); cyl(x, 4, -47, .5, 2, C.motor, 'y', 'steel'); cyl(x, 1.8, -47, .3, 2.2, C.inner, 'y', 'inner'); } });
I('end', 'E-1701', 'Flash gas cold recovery exchanger', '4 × 4 × 14 m cold box', '-161 to 30 °C', 'Recovers the cold in the flash gas by liquefying a small slip of feed gas.', () => { box(172, 8, -27, 4, 14, 4, C.cold, 'shell'); for (let i = 0; i < 3; i++) box(171 + i, 8, -27, .7, 11, 2.4, C.tray, 'inner'); box(172, .5, -27, 5, 1, 5, C.conc); });
I('end', 'K-1701', 'Fuel gas compressor', '2 × 100%, motor driven', '1 to 27 bar', 'Boosts end-flash and boil-off gas to the pressure the gas turbines need.', () => { for (const z of [-36, -29]) { box(183, 1, z, 11, 2, 4, C.conc); cyl(180, 3.6, z, 1.2, 3, C.motor, 'x', 'steel'); cyl(183, 3.6, z, .3, 3, C.rail, 'x', 'steel'); cyl(186, 3.6, z, 1.35, 3, 0x86a0ab, 'x'); cyl(186, 3.6, z, .9, 2, C.inner, 'x', 'inner'); } box(183, 9, -32.5, 14, .25, 14, C.roof, 'roof'); for (const a of [176.5, 189.5]) for (const b of [-39, -26]) beam([a, 0, b], [a, 9, b], .35); });

// ---------------------------------------------------------------- utilities
I('util', 'SS-01', 'Main substation', '38 × 16 m', 'Plant power distribution', 'Receives the power exported by the string generators and the steam turbines, and feeds every motor.', () => { building(-190, 32, 38, 8, 16, 4); for (let i = 0; i < 4; i++) { const x = -204 + i * 9; box(x, 2.4, 47, 4, 3.6, 3, C.pump); for (const s of [-1, 0, 1]) cyl(x + s, 4.9, 47, .18, 1.4, C.hot, 'y', 'steel', 8); for (const s of [-1, 1]) box(x + s * 2.6, 2.4, 47, .6, 3, 2.6, C.steel); box(x + 4.5, 2.5, 47, .3, 5, 5, C.conc); } });
I('util', 'CB-01', 'Local control building', '30 × 16 m, blast resistant', '', 'Houses the control and safety systems for the train.', () => building(-192, 74, 30, 6, 16, 3));
I('util', 'P-1801 A-F', 'Cooling water pumps', '6 pumps, one spare', 'About 42,000 m³/h in total', 'Circulate the closed fresh cooling water loop.', () => { for (let i = 0; i < 6; i++) pump(-160 + i * 5, 24, 1.7); });
I('util', 'E-1801', 'Seawater plate exchangers', '12 plate units', '37 to 47 °C loop', 'Pass the train’s waste heat, close to 500 MW, from the closed loop to seawater.', () => { for (let i = 0; i < 12; i++) { const x = -160 + (i % 6) * 5, z = i < 6 ? 42 : 53; box(x, 2.9, z, 2.2, 4.2, 6, C.motor, 'shell'); for (const s of [-1, 1]) box(x, 2.9, z + s * 3.2, 2.6, 4.8, .35, C.steel); for (let k = 0; k < 14; k++) box(x, 2.9, z - 2.8 + k * .43, 2, 3.8, .08, C.tray, 'inner'); box(x, .4, z, 2.8, .8, 7, C.conc); } for (const z of [37.4, 58]) cyl(-147, 1.6, z, .9, 32, 0x3d6f8e, 'x', 'steel'); });
I('util', 'T-1801', 'Demineralised water tank', '14 m dia × 12 m', '', 'Boiler and amine make-up water.', () => tank(-110, 32, 7, 12));
I('util', 'T-1802', 'Firewater tanks and pumps', '2 × 18 m dia × 12 m', '', 'Dedicated firewater with diesel and electric pumps.', () => { tank(-110, 60, 9, 12); tank(-110, 84, 9, 12); for (const z of [64, 70, 76]) pump(-125, z, 1.2, 'x'); });
I('util', 'G-1901', 'Steam turbine generators', '2 machines', 'Fed by the waste heat boilers', 'Turn surplus boiler steam into the plant’s electricity.', () => { building(-155, 84, 30, 15, 18, 3); for (const x of [-162, -148]) { cyl(x, 5, 84, 1.8, 6, C.motor, 'z', 'inner'); cyl(x, 5, 90, 1.6, 4, C.inner, 'z', 'inner'); } });
I('util', 'A-1901', 'Instrument air and nitrogen package', '4 compressors, 3 receivers', '8 bar', 'Dry air for the control valves and nitrogen for purging, seals and loop make-up.', () => { for (let i = 0; i < 4; i++) box(-88 + i * 4.5, 1.8, 22, 3.4, 3.4, 5, i % 2 ? C.motor : C.clad); for (let i = 0; i < 3; i++) tower(-86 + i * 5, 32, 1.3, 6, { skirt: 1.2, decks: [] }); box(-66, 11, 24, 4, 20, 4, C.cold); box(-66, .5, 24, 5, 1, 5, C.conc); });
I('util', 'V-1902', 'Fuel gas mixing drum', '3 m dia × 9 m', '26 bar', 'Blends end-flash gas and make-up gas for the turbines.', () => tower(-60, 36, 1.5, 9, { mist: 1 }));
I('util', 'D-1901', 'Emergency diesel generators', '3 containers', '', 'Keep safety systems and lighting alive in a blackout.', () => { for (let i = 0; i < 3; i++) { box(-199 + i * 9, 2, 98, 7, 3.4, 3.2, 0x5c7f52); cyl(-201 + i * 9, 4.6, 98, .22, 2, C.dark, 'y', 'steel', 8); } });

// ---------------------------------------------------------------- flare
I('flare', 'FL-1901', 'Wet and dry flare stack', '3 risers, 125 m derrick', 'Emergency relief', 'Burns gas released in an upset, set well away to keep its heat off the plant. Cold dry gas and warm wet gas have separate risers so that nothing freezes.', () => {
  const x = -262, z = -150, H = 125, w = y => 11 * (1 - y / H * .78); for (let y = 0; y < H; y += 12.5) { const a = w(y), b = w(y + 12.5), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const [p, r] = [q[i], q[(i + 1) % 4]], P = (m, k, yy) => [x + m[0] * k, yy, z + m[1] * k]; beam(P(p, a, y), P(p, b, y + 12.5), .55); beam(P(p, a, y), P(r, b, y + 12.5), .3); beam(P(p, b, y + 12.5), P(r, b, y + 12.5), .3); } }
  for (const [d, r] of [[-1.6, .75], [0, .75], [1.6, .55]]) { cyl(x + d, 66, z, r, 132, C.clad, 'y', 'steel', 14); cyl(x + d, 133.5, z, r * 1.2, 3, C.dark, 'y', 'steel', 14); } ringDeck(x, 124, z, 2.6, 1.6); });
I('flare', 'V-1911 A/B', 'Flare knock-out drums', '2 × 4.4 m dia × 14 m', 'Near atmospheric', 'Catch liquids so that the flare never rains burning droplets.', () => { for (const z of [-118, -127]) drum(-225, 4, z, 2.2, 14, 'x', { liquid: .2 }); });

// ---------------------------------------------------------------- storage
for (const [i, z] of [[0, -62], [1, 62]]) I('store', `T-2001${'AB'[i]}`, `LNG storage tank ${'AB'[i]}`, '180,000 m³, 88 m outer dia', '1.1 bar, -161 °C', 'Full-containment tank: a 9% nickel steel inner tank inside a concrete outer wall. The two tanks together hold more than seven days of output at 7.8 MMTPA. Every connection goes through the roof.', () => {
  const x = 292; cyl(x, 20, z, 44, 40, 0xdad8d0, 'y', 'shell', 64); put(x, z); for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; box(x + Math.cos(a) * 44, 20.5, z + Math.sin(a) * 44, 3, 41, 3, 0xcfccc2); }
  cyl(x, 18.5, z, 42, 33, C.liquid, 'y', 'inner', 48); cyl(x, 1, z, 42.6, 1, C.bed, 'y', 'inner', 48); ring(x, 36.5, z, 42.4, .35, C.steel, 'y', 'inner');
  deck(x - 24, 52, z, 14, 12, false); for (const a of [-5, 5]) for (const b of [-4, 4]) beam([x - 24 + a, 44, z + b], [x - 24 + a, 52, z + b], .5); for (const b of [-3, 0, 3]) { cyl(x - 24, 53.6, z + b, .6, 3, C.pump, 'y', 'steel'); } beam([x - 20, 52, z + 5], [x - 20, 60, z + 5], .5, C.rail); beam([x - 20, 60, z + 5], [x - 30, 61, z + 5], .4, C.rail);
  stairs(x - 48, z - 8, 0, 46, 7, 1.4); box(x - 40, 46, z - 7, 12, .3, 2, C.grate); });
function put(x, z) { for (let i = 0; i < 9; i++) { const a0 = i / 9, a1 = (i + 1) / 9, f = t => 44 * Math.cos(t * Math.PI / 2 * .98), g = t => 40 + 12 * Math.sin(t * Math.PI / 2); cyl(x, (g(a0) + g(a1)) / 2, z, f(a0), g(a1) - g(a0), 0xe3e1d9, 'y', 'shell', 64, Math.max(.4, f(a1))); } }
I('store', 'K-2001 A/B', 'Boil-off gas compressors', '2 × 100%', '1 to 27 bar', 'Recover the vapour that boils off the tanks and send it to fuel.', () => { for (const z of [-9, 9]) { box(226, 1, z, 12, 2, 5, C.conc); cyl(223, 3.8, z, 1.3, 3.4, C.motor, 'x', 'steel'); cyl(229, 3.8, z, 1.5, 3.4, C.cold, 'x'); cyl(226, 3.8, z, .3, 3, C.rail, 'x', 'steel'); box(226, 9.4, z, 16, .25, 9, C.roof, 'roof'); for (const a of [-7, 7]) for (const b of [-4, 4]) beam([226 + a, 0, z + b], [226 + a, 9.3, z + b], .35); } });

// ================================================================ pipelines
const F = 'feed', L = 'lng', P = 'c3', R = 'mr', G = 'n2', A = 'amine', H = 'ngl', U = 'fuel', W = 'cw', S = 'steam', X = 'flare';
pipe(F, 'Wellstream from offshore, line A', .43, [[-330, 1.6, -34], [-196, 1.6, -34], [-196, 1.6, -50], [-213, 1.6, -50], [-213, 2.6, -56.5]]);
pipe(F, 'Wellstream from offshore, line B', .43, [[-330, 1.6, -40], [-194, 1.6, -40], [-194, 1.6, -52], [-215, 1.6, -52], [-215, 2.6, -67], [-213, 2.6, -67]]);
pipe(F, 'Gas from slug catcher to inlet separator', .5, [[-147, 4.8, -57], [-147, 4.8, -46], [-165, 4.8, -46], [-165, 7.5, -46], [-165, 7.5, -35.6]]);
pipe(F, 'Separator gas to feed heater', .45, [[-165, 16, -34], [-165, 17, -34], [-171, 17, -34], [-171, 5, -34], [-177, 5, -34], [-177, 5, -30.7], [-177, 3.4, -30.7]]);
pipe(F, 'Heated gas to filters', .45, [[-177, 3.4, -23], [-177, 5.4, -23], [-153, 5.4, -23], [-153, 5.4, -31]]);
pipe(F, 'Heated gas to second filter', .4, [[-153, 5.4, -25], [-147.5, 5.4, -25], [-147.5, 5.4, -31]]);
pipe(F, 'Filtered gas to absorber', .5, [[-147.5, 10, -32], [-147.5, 10.8, -32], [-140, 10.8, -32], [-140, 6, -32], [-127, 6, -30]]);
rackPipe(F, 'Treated wet gas to HP propane chiller', .5, 2, [-125, 41, -29, -24], [45, 7, -17, -12]);
rackPipe(F, 'Chilled wet gas to knock-out drum', .5, 1, [47, 4, -14.6, -13], [-66, 7, -22.2, -15]);
pipe(F, 'Gas to molecular sieves', .45, [[-66, 14, -24], [-66, 15.4, -24], [-66, 15.4, -32.5], [-36.5, 15.4, -32.5]]);
for (let i = 0; i < 3; i++) { const x = -56 + i * 8.5; pipe(F, 'Sieve inlet header branches', .3, [[x, 15.4, -32.5], [x, 15.4, -26], [x, 13.6, -26]]); pipe(F, 'Sieve inlet header branches', .3, [[x, 15.4, -32.5], [x, 15.4, -39], [x, 13.6, -39]]); pipe(F, 'Dry gas from sieve beds', .3, [[x, 1.4, -26], [x, 1.4, -39]]); }
pipe(F, 'Dry gas to mercury guard beds', .45, [[-56, 1.4, -32.5], [-32.5, 1.4, -32.5], [-32.5, 14.4, -32.5], [-32.5, 14.4, -26], [-20, 14.4, -26], [-20, 12.4, -26]]);
pipe(F, 'Dry gas to first mercury bed', .4, [[-28, 14.4, -26], [-28, 12.4, -26]]);
pipe(F, 'Mercury-free gas to dust filters', .4, [[-20, 2, -26], [-20, 2, -32], [-27, 2, -32], [-27, 4.6, -32], [-27, 4.6, -37.2]]);
pipe(F, 'Mercury-free gas to dust filters', .4, [[-24, 2, -32], [-21, 2, -32], [-21, 4.6, -32], [-21, 4.6, -37.2]]);
rackPipe(F, 'Dry gas to MP propane chiller', .5, 2, [-21, 8, -38, -36, -15.5], [53.6, 7, -17, -12]);
pipe(F, 'Feed between propane chillers', .42, [[53.6, 3, -14], [53.6, 3, -12], [62.2, 3, -12], [62.2, 3, -14]]); pipe(F, 'Feed between propane chillers', .42, [[62.2, 4.8, -14], [62.2, 4.8, -11], [70.8, 4.8, -11], [70.8, 3, -14]]);
rackPipe(F, 'Chilled gas to scrub column', .45, 0, [72, 3.5, -14, -12.5], [-4, 9, -24.8, -14]);
pipe(F, 'Scrub column overhead to reflux drum', .42, [[-4, 32, -27], [-4, 33.4, -27], [5, 33.4, -27], [5, 12.4, -25]]);
rackPipe(F, 'Clean cold gas to MCHE', .45, 1, [5, 12, -24, -16], [104, 4.6, -30, -20, 99]);
pipe(H, 'Scrub column liquids to deethanizer', .22, [[-4, 3, -28], [-4, 2, -34], [9, 2, -34], [9, 14, -34], [9, 14, -46], [12, 14, -46]]);
frac.forEach(([x, r, h], i) => { pipe(H, frac[i][4] + ' overhead', .22, [[x, h + 4, -46], [x, h + 5, -46], [x + 3, h + 5, -46], [x + 3, 9.6, -46], [x + 3, 9.6, -35], [x + 1.4, 9, -35]]); pipe(H, frac[i][4] + ' reboiler loop', .25, [[x, 2.4, -47], [x + 2.4, 2.4, -50], [x + 2.4, 2, -56], [x, 2, -56]]); if (i < 2) pipe(H, frac[i][4] + ' bottoms', .18, [[x, 2, -48], [x + 4, 2, -50], [x + 4, h * .5, -50], [x + 4, h * .5, -46], [x + 9, h * .5, -46]]); });
rackPipe(H, 'Condensate to storage', .16, 0, [31, 2, -45, -28, 36.5], [-200, 6.4, -12, -10]);
rackPipe(H, 'Refrigerant make-up to storage', .14, 0, [14, 8.4, -30.5, -20], [-70, 5.8, 74, 14]);

pipe(L, 'LNG at -115 °C to subcooler', .4, [[104, 55, -32], [104, 57, -32], [112.5, 57, -32], [112.5, 5.2, -32], [120, 5.2, -32]]);
pipe(L, 'Subcooled LNG at -150 °C to expander', .4, [[122, 37, -32], [122, 38.4, -32], [122, 38.4, -42], [155, 38.4, -42], [155, 5, -42], [155, 5, -48], [159, 4.4, -48]]);
pipe(L, 'LNG to end flash drum', .5, [[161, 2, -48], [164.5, 2, -48], [164.5, 14, -40], [161, 14, -31.4]]);
pipe(L, 'LNG to rundown pumps', .5, [[161, 9, -29], [161, 5.6, -29], [166, 5.6, -29], [166, 5.6, -43], [177, 5.6, -43], [177, 2.4, -43], [177, 2.4, -46.3]]);
for (const x of [168, 172.5]) pipe(L, 'LNG to rundown pumps', .35, [[x, 5.6, -43], [x, 2.4, -43], [x, 2.4, -46.3]]);
pipe(L, 'LNG rundown header', .4, [[168, 3, -47.8], [168, 3, -51], [193, 3, -51], [193, 7, -51], [193, 7, -3], [240, 7, -3]]);
pipe(L, 'LNG to tank A', .4, [[240, 7, -3], [240, 7, -62], [246, 7, -62], [246, 54, -62], [268, 54, -62], [268, 50, -62]]);
pipe(L, 'LNG to tank B', .4, [[240, 7, -3], [240, 7, 62], [246, 7, 62], [246, 54, 62], [268, 54, 62], [268, 50, 62]]);
for (const s of [-1, 1]) pipe(L, 'LNG loading line to jetty', .5, [[272, 53, s * 65], [272, 56, s * 65], [246.6, 56, s * 65], [246.6, 9.4, s * 65], [246.6, 9.4, s * 4], [360, 9.4, s * 4], [390, 9.4, s * 4]]);

const sd = [[6, 30], [-1.5, 30], [6, 20], [-1.5, 20]];     // suction drum for each propane level
lv.forEach(([l], i) => { const x = 45 + i * 8.6, r = [.55, .65, .75, .9][i], [dx, dz] = sd[i];
  rackPipe(P, `${l} propane vapour to suction drum`, r, i < 2 ? 1 : 2, [x, 10.5, -23, -11 - i * .3], dz === 20 ? [dx, 8, 17.6, 12.5] : [dx + (dx > 0 ? 2.4 : -2.4), 8, 30, 30, dx + (dx > 0 ? 4.4 : -4.4)]);
  pipe(P, `${l} vapour from MR chiller`, r * .85, [[x, 8.8, -47], [x, 10.5, -47], [x + 3.6, 10.5, -47], [x + 3.6, 10.5, -23], [x, 10.5, -23]]);
  pipe(P, `${l} vapour from feed chiller`, r * .85, [[x, 7.8, -23], [x, 10.7, -23]]);
  pipe(P, `${l} vapour to compressor`, r * .85, [[dx, 12, dz], [dx, 14.5 + i * .4, dz], [13, 14.5 + i * .4, dz], [13, 2.6, dz], [13, 2.6, 36 + i * 1.8], [20, 2.6, 36 + i * 1.8], [20, 4, 36 + i * 1.8]]); });
pipe(P, 'Propane discharge to condensers', .7, [[20, 4, 25], [20, 1.8, 25], [15, 1.8, 25], [15, 1.8, 17], [15, 13, 17], [-10, 13, 17], [-10, 13, 24], [-38, 13, 24], [-38, 9.6, 24]]);
for (const x of [-30.5, -23, -15.5]) pipe(P, 'Propane discharge to condensers', .4, [[x, 13, 24], [x, 9.6, 24]]);
pipe(P, 'Condensed propane to accumulator', .5, [[-38, 1.4, 37], [-34.2, 1.2, 37], [-34.2, 1.2, 43], [-15, 1.2, 43], [-15, 8, 43], [-20, 8, 51], [-20, 7, 51]]);
pipe(P, 'Liquid propane to subcooler', .4, [[-35, 2, 51], [-35, 1, 51], [-39, 1, 51], [-39, 2.8, 60], [-34.8, 2.8, 60]]);
rackPipe(P, 'Liquid propane to chillers', .42, 0, [-19, 2.8, 60, 60, -5], [41, 3, -34, -34]);
pipe(P, 'Liquid propane chiller header', .36, [[41, 3, -34], [71, 3, -34]]);
for (let i = 0; i < 4; i++) { const x = 45 + i * 8.6; pipe(P, 'Liquid propane to feed chillers', .24, [[x, 3, -34], [x, 3, -30]]); pipe(P, 'Liquid propane to MR chillers', .26, [[x, 3, -34], [x, 3, -39.4]]); }

rackPipe(R, 'Low-pressure MR from MCHE shell', 1, 1, [104, 5.2, -28.4, -13.5], [63, 9, 23.4, 13]);
pipe(R, 'MR to low-pressure casing', .95, [[63, 14.8, 26], [63, 16.2, 26], [70, 16.2, 26], [70, 2.4, 26], [70, 2.4, 36.3], [78, 2.4, 36.3], [78, 3, 36.3]]);
pipe(R, 'MR to intercoolers', .65, [[78, 3, 41.4], [78, 1.6, 41.4], [58.5, 1.6, 42.5], [47, 1.6, 42.5], [47, 9.8, 42.5], [47, 9.8, 38.4], [47, 9, 38.4]]);
pipe(R, 'MR to high-pressure barrel', .6, [[47, 1.2, 25], [47, 1.2, 20], [73.4, 1.2, 20], [73.4, 1.2, 25], [78, 1.2, 25], [78, 4, 25]]);
pipe(R, 'High-pressure MR to aftercoolers', .5, [[78, 4, 29], [78, 2.8, 29], [67.6, 2.8, 31], [59, 2.8, 31], [59, 11, 41], [54, 11, 41], [54, 9, 38.4]]);
rackPipe(R, 'High-pressure MR to propane chillers', .55, 0, [54, 1.2, 25, 14], [45, 3, -56.5, -58, 40.4]);
for (let i = 0; i < 3; i++) { const x = 45 + i * 8.6; pipe(R, 'MR between propane chillers', .5, [[x, i % 2 ? 2.4 : 4.2, -38], [x, i % 2 ? 2.4 : 4.2, -36.2], [x + 8.6, i % 2 ? 2.4 : 4.2, -36.2], [x + 8.6, 3, -38]]); }
pipe(R, 'Two-phase MR to separator', .6, [[70.8, 3, -56], [70.8, 3, -59], [80, 3, -59], [80, 10, -59], [80, 10, -28], [84, 10, -27.5]]);
pipe(R, 'MR vapour to MCHE', .45, [[86, 17, -27], [86, 19, -27], [98, 19, -27], [98, 5.6, -27], [101.6, 5.6, -31]]);
pipe(R, 'MR liquid to expander', .4, [[86, 3, -28], [86, 1.4, -32], [90, 1.4, -47], [93.8, 2, -47]]); pipe(R, 'MR liquid to middle of MCHE', .4, [[95, 1.4, -48], [95, 1.4, -52], [111, 1.4, -52], [111, 24.2, -52], [111, 24.2, -32], [107, 24.2, -32]]);
pipe(R, 'Condensed MR vapour to top of MCHE', .32, [[104, 53, -30], [109.8, 53, -30], [109.8, 44, -30], [109.8, 44, -32], [106, 44, -32]]);

rackPipe(G, 'Warm nitrogen to compressor suction', .75, 2, [137, 25, -28, -23, 141.5], [121, 9, 24.2, 13]);
pipe(G, 'Nitrogen to low-pressure casing', .7, [[121, 13, 26], [121, 15, 26], [128, 15, 26], [128, 2.4, 26], [128, 2.4, 36.4], [136, 2.4, 36.4], [136, 4, 36.4]]);
pipe(G, 'Nitrogen to intercoolers', .5, [[136, 4, 41.4], [136, 1.6, 41.4], [104, 1.6, 42.5], [104, 9.8, 42.5], [104, 9.8, 38.4], [104, 9, 38.4]]);
pipe(G, 'Nitrogen to high-pressure barrel', .5, [[104, 1.2, 25], [104, 1.2, 20], [131.5, 1.2, 20], [131.5, 1.2, 25], [136, 1.2, 25], [136, 4, 25]]);
rackPipe(G, 'Nitrogen to booster wheels', .5, 1, [136, 2.2, 29, 29, 143.6], [130, 3.4, -57, -60, 152.6]);
pipe(G, 'Booster suction header', .45, [[130, 3.4, -60], [148, 3.4, -60]]); for (const x of [139, 148]) pipe(G, 'Booster suction header', .35, [[x, 3.4, -60], [x, 3.4, -56]]);
pipe(G, 'Booster discharge header', .45, [[148, 9, -61.5], [130, 9, -61.5]]);
for (const x of [130, 139, 148]) pipe(G, 'Booster discharge', .35, [[x, 4.6, -54.2], [x, 9, -54.2], [x, 9, -61.5]]);
rackPipe(G, 'Boosted nitrogen to aftercoolers', .5, 0, [130, 9, -61.5, -61.5, 125.4], [111, 9, 38.4, 38.4, 107.5]);
rackPipe(G, 'High-pressure nitrogen to economizers', .5, 0, [111, 1.2, 25, 14], [146, 24.6, -28, -20, 151]);
pipe(G, 'High-pressure nitrogen to economizers', .45, [[146, 25.4, -30], [146, 27, -30], [137, 27, -30], [137, 25.4, -30]]);
pipe(G, 'Cold high-pressure nitrogen to expanders', .5, [[146, 3, -33], [146, 3, -38], [130, 3, -38], [130, 6.2, -44], [130, 6.2, -49.9], [130, 4.6, -49.9]]);
for (const x of [139, 148]) pipe(G, 'Cold high-pressure nitrogen to expanders', .35, [[x, 3, -38], [x, 6.2, -44], [x, 6.2, -49.9], [x, 4.6, -49.9]]);
pipe(G, 'Expanded nitrogen at -153 °C to SCHE', .6, [[148, 3.4, -47.8], [148, 3.4, -46], [126.4, 3.4, -46], [126.4, 32, -44], [126.4, 32, -32], [124, 32, -32]]); for (const x of [130, 139]) pipe(G, 'Expander discharge', .45, [[x, 3.4, -47.8], [x, 3.4, -46]]);
pipe(G, 'Nitrogen return to economizers', .65, [[122, 6, -30], [122, 6, -24], [137, 6, -24], [137, 6, -26.4]]); pipe(G, 'Nitrogen return to economizers', .5, [[137, 6, -24], [146, 6, -24], [146, 6, -26.4]]);

pipe(A, 'Rich amine to flash drum', .35, [[-125, 4, -30], [-125, 2, -38], [-118, 2, -38], [-118, 9, -38], [-113, 9, -33], [-113, 7, -33]]);
pipe(A, 'Rich amine to exchangers', .35, [[-113, 3, -26], [-116, 1.6, -26], [-116, 1.6, -42], [-116, 1.6, -44]]);
pipe(A, 'Hot rich amine to regenerator', .4, [[-109, 3.4, -44.2], [-109, 28, -40], [-109, 28, -28], [-100.4, 28, -28]]);
pipe(A, 'Hot lean amine to exchangers', .4, [[-97, 4, -31], [-97, 1.4, -38], [-107.4, 1.4, -38], [-107.4, 1.4, -51.5], [-109, 2, -49.8]]);
pipe(A, 'Lean amine to pumps', .4, [[-118, 2, -49.8], [-118, 1.6, -54], [-130, 1.6, -54], [-130, 1.5, -51.5]]);
rackPipe(A, 'Lean amine to air cooler', .35, 0, [-126.5, 3, -48.4, -41, -135], [-131, 12.5, -6, -9.5]);
rackPipe(A, 'Cool lean amine to absorber', .35, 1, [-100, 18, 6, 9, -99], [-128, 34, -29, -22, -131]);
for (const x of [-105, -89]) pipe(A, 'Reboiler loop', .4, [[x, 4.6, -44], [x, 7.4, -44], [x < -97 ? -101 : -93, 7.4, -36], [x < -97 ? -99.6 : -94.6, 7.4, -30]]);
rackPipe(X, 'Regenerator overhead to condenser', .6, 2, [-97, 37, -28, -22, -91], [-93, 18, -6, -9]);
pipe(X, 'Acid gas to sulphur recovery', .4, [[-84, 12, -24], [-84, 13.4, -24], [-84, 13.4, -70], [-84, 6, -70], [-84, 6, -120]]);

const fg = rackPipe(U, 'Fuel gas to mixing drum', .3, 0, [186, 5.4, -29, -14], [-60, 8, 34, 12]);
const ft = rackPipe(U, 'Fuel gas to gas turbines', .28, 1, [-60, 12.6, 36, 13, -56], [155.5, 3, 72, 14]);
pipe(U, 'Fuel gas to nitrogen turbine', .22, [[155.5, 3, 72], [139, 3, 72], [139, 5, 68]]);
[X1, X2].forEach(x => pipe(U, 'Fuel gas to turbine', .22, [[x - 8.5, ft.y, ft.z], [x - 8.5, ft.yc, ft.z], [x - 8.5, ft.yc, 15], [x - 8.5, 3, 15], [x - 8.5, 3, 68], [x - 2.6, 5, 68]]));
pipe(U, 'Flash gas to cold recovery', .45, [[161, 22, -29], [161, 24, -29], [172, 24, -29], [172, 15, -28]]); pipe(U, 'Flash gas to fuel compressor', .4, [[172, 2, -29], [172, 2, -32.5], [186, 2, -32.5], [186, 2.4, -31]]);
pipe(U, 'Boil-off gas from tank A', .4, [[270, 52, -58], [270, 54, -56], [243, 54, -56], [243, 5.4, -56], [243, 5.4, -9], [231, 4, -9]]); pipe(U, 'Boil-off gas from tank B', .4, [[270, 52, 66], [270, 54, 68], [243, 54, 68], [243, 5.4, 68], [243, 5.4, 9], [231, 4, 9]]);
pipe(U, 'Boil-off gas to fuel system', .3, [[229, 5.4, 9], [229, 11, 9], [229, 11, 5], [185, 11, 5], [185, 11, fg.z], [185, fg.y, fg.z]]);
pipe(U, 'Hot regeneration gas to sieves', .3, [[-46, 11, -57], [-46, 16.6, -57], [-46, 16.6, -34], [-47.5, 15.4, -33]]); pipe(U, 'Spent regeneration gas', .3, [[-39, 13.8, -37], [-39, 17.6, -37], [-39, 17.6, -8], [-48, 17.6, -5]]); pipe(U, 'Regeneration gas to compressors', .28, [[-34, 12, -55], [-34, 13, -55], [-34, 13, -70], [-57, 5, -70], [-57, 2, -61]]);

const cs = rackPipe(W, 'Cooling water supply', 1, 0, [-147, 1.6, 37.4, 16, -126], [98, 2, 40, 16]); rackPipe(W, 'Cooling water return', 1, 1, [98, 4.4, 43.6, 14.5, 96], [-131, 1.6, 58, 58, -128]);
for (const x of [-38, -30.5, -23, -15.5, 47, 54, 104, 111]) pipe(W, 'Cooling water branches', .38, [[x + 2.3, 1, 42], [x + 2.3, 4.6, 42], [x + .3, 7.4, 40.6]]);
pipe(W, 'Condenser cooling water header', .7, [[-45, cs.y, cs.z], [-45, cs.yc + 1, cs.z], [-45, cs.yc + 1, 9.6], [-45, 1, 9.6], [-45, 1, 42], [-13, 1, 42]]); pipe(W, 'MR cooler water header', .55, [[40.5, cs.y, cs.z], [40.5, cs.yc + 1, cs.z], [40.5, cs.yc + 1, 9.6], [40.5, 1, 9.6], [40.5, 1, 44.4], [56.3, 1, 44.4], [56.3, 1, 42]]); pipe(W, 'Nitrogen cooler water header', .55, [[98, 1, 40], [98, 1, 44.4], [113.3, 1, 44.4], [113.3, 1, 42]]);
pipe(W, 'Seawater from intake', 1, [[-147, 1.4, 170], [-147, 1.4, 102], [-172, 1.4, 102], [-172, 1.4, 58], [-163, 1.6, 58]]);
rackPipe(S, 'Steam to amine reboilers', .4, 2, [34.5, 20.4, 68, 12, 41.8], [-93.5, 4.8, -40, -36, -86.6]); rackPipe(S, 'Steam to generators', .4, 2, [92.5, 20.4, 68, 12.8, 99.8], [-140, 10, 78, 14]);
rackPipe(X, 'Dry flare header', .6, 2, [161, 24, -27, -12, 157], [-219, 6.4, -118, -20]); rackPipe(X, 'Wet flare header', .5, 1, [-84, 12.8, -22, -15, -80], [-219, 6.4, -127, -22, -216.4]);
pipe(X, 'Flare header to stack', .6, [[-232, 5, -118], [-262, 5, -118], [-262, 5, -150]]); pipe(X, 'Flare header to stack', .5, [[-232, 5, -127], [-260, 5, -127], [-260, 5, -150]]);

// ---------------------------------------------------------------- rack and supports (drawn last: posts follow the pipe routes)
I('civil', 'PR-01', 'Main pipe rack', '390 m long, 14 m wide, 4 levels', '', 'The spine of the train. It carries process lines, cooling water, flare headers and cables, with air coolers on its top deck.', () => {
  for (let x = -195; x <= 195; x += 7.5) { for (const s of [-1, 1]) { beam([x, 0, s * 7], [x, 16, s * 7], .5); box(x, .3, s * 7, 1.4, .6, 1.4, C.conc); } for (const y of [5.9, 8.9, 11.9, 15.9]) beam([x, y, -7], [x, y, 7], .4); }
  for (const s of [-1, 1]) for (const y of [7.4, 10.4, 15.9]) beam([-195, y, s * 7], [195, y, s * 7], .35);
  for (let x = -195; x < 190; x += 37.5) for (const s of [-1, 1]) { beam([x, .4, s * 7], [x + 7.5, 7.4, s * 7], .25); beam([x + 7.5, .4, s * 7], [x, 7.4, s * 7], .25); }
  for (const z of [-5, -3.8, 3.8, 5]) box(0, 14.2, z, 388, .18, .8, C.clad); for (let x = -195; x < 195; x += 7.5) beam([x, 14, -7], [x, 14, 7], .25);
  box(0, 16, 7.6, 390, .12, 1.1, C.grate); rail(-195, 8.1, 195, 8.1, 16); stairs(-199, 2, 0, 16, 4); stairs(199, 2, 0, 16, 4); });
I('civil', 'PR-02', 'Pipe supports', 'Along every branch', '', 'Steel posts that carry the pipes between the rack and the equipment.', () => { for (const [x, y, z, ax] of supports) { beam([x, 0, z], [x, y, z], .28); ax ? box(x, y - .1, z, .3, .22, 1.7) : box(x, y - .1, z, 1.7, .22, .3); } });

export const TOUR = [
  ['SC-1001', 'Gas arrives from offshore', 'About 1.4 billion standard cubic feet a day comes ashore at 75 bar. The slug catcher settles out condensate and water.'],
  ['C-1101', 'CO₂ and H₂S are washed out', 'Amine solvent strips the gas to under 50 ppmv CO₂. More than that would freeze solid in the cold section.'],
  ['V-1201 A-F', 'The gas is dried', 'Molecular sieves take water down to under 0.1 ppmv. Two of the six beds are always being regenerated.'],
  ['V-1203 A/B', 'Mercury is removed', 'Even traces would corrode the aluminium tubes ahead, so guard beds hold it to 0.01 µg/Nm³.'],
  ['E-1604', 'Propane chills the gas to about -30 °C', 'Propane boils at four falling pressures. The same circuit also chills the mixed refrigerant.'],
  ['C-1301', 'Heavy hydrocarbons drop out', 'The scrub column removes benzene and C₅+. The three columns behind it split the liquids into ethane, propane, butane and condensate.'],
  ['GT-1601', 'Three gas turbines supply the cold', 'Each Frame 9E class turbine drives one refrigerant: propane, mixed refrigerant or nitrogen. Together they deliver about 275 MW.'],
  ['E-1401', 'The gas turns to liquid', 'In the main cryogenic exchanger, mixed refrigerant takes the gas from about -33 to -115 °C, and it condenses under pressure.', true],
  ['KT-1501 A-C', 'Nitrogen expands to -153 °C', 'Companders make the coldest refrigerant in the plant. This third loop is what separates the AP-X design from smaller trains.'],
  ['E-1501', 'LNG is subcooled to -150 °C', 'The nitrogen loop takes the last of the heat, which cuts mixed refrigerant flow per tonne by about 40%.', true],
  ['V-1701', 'Pressure drops and nitrogen flashes off', 'At close to atmospheric pressure the LNG settles at about -161 °C. The flash gas becomes turbine fuel.'],
  ['T-2001A', 'LNG goes to storage', 'At 7.8 MMTPA the train fills about 47,000 m³ a day, on yearly average. That is a large LNG carrier every four days or so.'] ];
export { items };
