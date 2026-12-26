// Engineering data: metallurgy and design conditions, refrigerant circuits, and the Chiyoda-designed plants.

// Metal classes. s = allowable stress in MPa used for the wall estimate (ASME VIII-1 style, full joint efficiency).
export const METALS = {
  cs: { name: 'Carbon steel', color: 0x8b98a0, s: 138, range: 'Down to -29 °C' }, hic: { name: 'Carbon steel for sour service, lined or clad in stainless', color: 0xb5723c, s: 138, range: 'Wet H₂S and CO₂' },
  lt: { name: 'Low-temperature carbon steel', color: 0x3f9b6c, s: 138, range: '-29 to -46 °C' }, ss: { name: 'Stainless steel 304L or 316L', color: 0x4a90d9, s: 115, range: 'Down to -196 °C' },
  al: { name: 'Aluminium alloy 5083', color: 0xe3c33d, s: 78, range: 'Down to -269 °C' }, ni: { name: '9% nickel steel with concrete', color: 0x8c5fc2, s: 0, range: 'Down to -196 °C' },
  hot: { name: 'Refractory-lined and heat-resistant steel', color: 0xc8452f, s: 0, range: 'Above 400 °C' }, mc: { name: 'Machinery: cast and forged alloys', color: 0x4d5a63, s: 0, range: 'See item' }, st: { name: 'Structural steel and concrete', color: 0xcfcbc0, s: 0, range: 'Ambient' } };

// id | class | pressure parts | internals or tubes | design pressure, barg | design temperature, °C | corrosion allowance, mm | notes. "w" before the pressure asks for a wall estimate.
const ROWS = `
SC-1001|hic|SA-516 Gr 70N, HIC tested|None|85|-29 / 85|3|Line pipe API 5L X65; stress relieved; inhibitor injected
PR-1001|hic|Forged SA-350 LF2, X65 pipe|Alloy 625 overlay on seal faces|85|-46 / 85|3|Quick-opening closures; fail-closed valves
V-1001|hic|SA-516 Gr 70N, HIC tested, 316L clad|316L vane pack|w85|-29 / 85|3 (0 where clad)|Stress relieved for wet H₂S, NACE MR0175
E-1001|hic|SA-516 Gr 70N|316L tubes, 19 mm|85 shell, 10 tube|-29 / 150|3|TEMA type BEM
F-1001 A/B|hic|SA-516 Gr 70N, 316L clad|316L cartridge holders|w85|-29 / 85|3|Spare unit on line within minutes
C-1101|hic|SA-516 Gr 70N, 316L clad in the bottom section|316L valve trays|w78|-29 / 120|3 (0 where clad)|Stress relieved; field-assembled heavy wall
V-1101|hic|SA-516 Gr 70N, 316L clad|316L weirs|w12|-29 / 150|3|Stress relieved for amine cracking
C-1102|hic|SA-516 Gr 70N, 304L clad at top|304L valve trays|w3.5, full vacuum|-29 / 160|3 (0 where clad)|Stress relieved
E-1102 A-D|hic|SA-516 Gr 70N|316L tubes, 25 mm|7 shell, 10 tube|-29 / 190|3|Heat flux held low to protect the amine
V-1102|ss|SA-240 304L|304L|w3.5, full vacuum|-29 / 150|0|Wet acid gas is highly corrosive to carbon steel
E-1101|ss|316L plates, carbon steel frame|EPDM gaskets|12|-10 / 140|0|Welded plate pairs on the rich side
P-1101 A-C|mc|Duplex stainless casing and impeller|Dual mechanical seals|95|-10 / 100|0|About 5 MW each; API 610 type BB5
T-1101|cs|SA-36 plate|Internal epoxy coating|0.02|-10 / 90|1.5|Nitrogen blanket; API 650
E-1103|cs|SA-516 Gr 70 headers|304L tubes, aluminium fins|95|-29 / 130|3|API 661
E-1104|ss|SA-240 304L headers|304L tubes, aluminium fins|3.5|-29 / 150|0|API 661
V-1200|hic|SA-516 Gr 70N, 316L clad|316L mist mat|w76|-29 / 85|3|Water-wet CO₂ service
V-1201 A-F|cs|SA-516 Gr 70N, inside refractory lining|4A molecular sieve on 304L grids|w75|-29 / 320|1.5|Designed for pressure and temperature cycles; fatigue checked
V-1203 A/B|cs|SA-516 Gr 70N|Metal sulphide on 304L grids|w75|-29 / 85|1.5|Dry gas, so little corrosion
F-1201 A/B|lt|SA-516 Gr 70N|304L cartridges, 5 micron|w75|-46 / 85|1.5|Last filter before the cold section
H-1201|hot|SA-106 B and 9Cr-1Mo coil|347H radiant tubes|82 coil|-10 / 400|1.5|API 560; ceramic fibre lining
K-1201 A/B|mc|Forged steel casing|17-4 PH impellers|85|-29 / 120|0|About 2 MW motors; dry gas seals
V-1202|hic|SA-516 Gr 70N, 316L clad|316L mist mat|w75|-29 / 120|3|Hot wet gas quench
E-1201|cs|SA-516 Gr 70N headers|316L tubes, aluminium fins|75|-29 / 320|3|API 661
C-1301|lt|SA-203 Gr E (3.5% nickel) top, SA-516 Gr 70N bottom|304L trays|w70|-60 / 150|1.5|Two shell materials joined at the temperature break
V-1301|ss|SA-240 304L|304L mist mat|w70|-60 / 85|0|Cold insulated
E-1301|cs|SA-516 Gr 70N|SA-179 tubes|75 shell, 10 tube|-46 / 190|1.5|TEMA type BEU
C-1302|lt|SA-516 Gr 70N, impact tested|410S trays|w34|-46 / 150|1.5|Low-temperature steel for depressuring
C-1303|cs|SA-516 Gr 70N|410S trays|w20|-45 / 150|1.5|
C-1304|cs|SA-516 Gr 70N|410S trays|w10|-29 / 170|1.5|
E-1302|lt|SA-516 Gr 70N, impact tested|SA-334 Gr 6 tubes|34|-46 / 190|1.5|
E-1304|cs|SA-516 Gr 70N|SA-179 tubes|20|-45 / 190|1.5|
E-1306|cs|SA-516 Gr 70N|SA-179 tubes|10|-29 / 190|1.5|
E-1601|lt|SA-516 Gr 70N, impact tested|316L tubes, wet gas side|18 shell, 78 tube|-46 / 85|1.5|TEMA type BKU
E-1602|lt|SA-516 Gr 70N, impact tested|SA-334 Gr 6 tubes|18 shell, 75 tube|-46 / 85|1.5|TEMA type BKU
E-1603|lt|SA-516 Gr 70N, impact tested|SA-334 Gr 6 tubes|18 shell, 75 tube|-46 / 85|1.5|TEMA type BKU
E-1604|lt|SA-537 Cl 2, impact tested|SA-334 Gr 6 tubes|18 shell, 75 tube|-46 / 85|1.5|Coldest propane stage, -33 °C
E-1611|lt|SA-516 Gr 70N, impact tested|SA-334 Gr 6 tubes|18 shell, 65 tube|-46 / 85|1.5|TEMA type BKU
E-1612|lt|SA-516 Gr 70N, impact tested|SA-334 Gr 6 tubes|18 shell, 65 tube|-46 / 85|1.5|TEMA type BKU
E-1613|lt|SA-516 Gr 70N, impact tested|SA-334 Gr 6 tubes|18 shell, 65 tube|-46 / 85|1.5|TEMA type BKU
E-1614|lt|SA-537 Cl 2, impact tested|SA-334 Gr 6 tubes|18 shell, 65 tube|-46 / 85|1.5|Coldest propane stage, -33 °C
K-1601|mc|Low-temperature cast steel, ASTM A352 LCC|Forged AISI 4340 low-temperature rotor|22|-46 / 120|0|90 MW at 3,000 rpm; pressure ratio 11; dry gas seals; API 617
K-1401|mc|LCC cast split casing; forged steel barrel|Forged 3.5% nickel steel rotors|10 LP casing, 65 HP casing|-60 / 170|0|100 MW at 3,000 rpm; pressure ratio 16; dry gas seals; API 617
K-1501|mc|Cast steel split casing; forged steel barrel|Forged AISI 4340 rotors|45 LP casing, 70 HP casing|-29 / 170|0|85 MW at 3,000 rpm; pressure ratio 3; dry gas seals; API 617
MG-1601|mc|Fabricated steel frame|Forged rotor, copper windings|Not a pressure item|40 °C ambient, class F|0|45 MW continuous, 60 MW starting
MG-1401|mc|Fabricated steel frame|Forged rotor, copper windings|Not a pressure item|40 °C ambient, class F|0|45 MW continuous, 60 MW starting
MG-1501|mc|Fabricated steel frame|Forged rotor, copper windings|Not a pressure item|40 °C ambient, class F|0|45 MW continuous, 60 MW starting
GT-1601|mc|Cast steel and ductile iron casings|Nickel superalloy blades, thermal barrier coated|About 12 compressor delivery|About 1,125 firing, 540 exhaust|0|Low-NOx combustors; pressure ratio about 12.6; API 616
GT-1401|mc|Cast steel and ductile iron casings|Nickel superalloy blades, thermal barrier coated|About 12 compressor delivery|About 1,125 firing, 540 exhaust|0|Low-NOx combustors; pressure ratio about 12.6; API 616
GT-1501|mc|Cast steel and ductile iron casings|Nickel superalloy blades, thermal barrier coated|About 12 compressor delivery|About 1,125 firing, 540 exhaust|0|Low-NOx combustors; pressure ratio about 12.6; API 616
B-1601|hot|SA-516 Gr 70 drums, SA-178 and T11 tubes|Carbon steel fins|50 steam side|600 gas side, 420 steam side|1.5|Carbon steel casing, internally insulated
B-1401|hot|SA-516 Gr 70 drums, SA-178 and T11 tubes|Carbon steel fins|50 steam side|600 gas side, 420 steam side|1.5|Carbon steel casing, internally insulated
ST-1501|hot|Weathering steel shell|409 stainless liner and silencer|Atmospheric|600|1.5|
V-1601 A-D|lt|SA-516 Gr 70N, impact tested|304L mist mats|w18|-46 / 85|1.5|All four rated for the settle-out pressure
E-1621 A-H|cs|SA-516 Gr 70|SA-179 tubes|22 shell, 10 tube|-29 / 120|1.5 shell, 3 water side|Closed fresh water allows carbon steel tubes
V-1621|lt|SA-516 Gr 70N, impact tested|None|w22|-46 / 85|1.5|Fireproofed supports
E-1622|cs|SA-516 Gr 70|SA-179 tubes|22 shell, 10 tube|-46 / 85|1.5 shell, 3 water side|
V-1411|ss|SA-240 304L|304L mist mat|w12|-60 / 85|0|Cold insulated
E-1411 A/B|cs|SA-516 Gr 70|SA-179 tubes|30 shell, 20 tube|-29 / 150|1.5 shell, 3 water side|
E-1412 A/B|cs|SA-516 Gr 70N|SA-179 tubes|65 shell, 45 tube|-29 / 170|1.5 shell, 3 water side|
V-1401|lt|SA-203 Gr E (3.5% nickel)|304L mist mat|w62|-60 / 85|0|Cold insulated
E-1401|al|SB-209 5083-O shell; 304L base|5049 or 3003 aluminium tubes on an aluminium mandrel|w10 shell, 75 feed tubes, 62 refrigerant tubes|-196 / 65|0|No mercury allowed; aluminium-to-stainless transition joints; perlite or foam insulation
TX-1401|mc|A351 CF3M stainless casing|Aluminium runner|62|-196 / 65|0|About 1 MW recovered; submerged generator
JT-1401|ss|A351 CF3 stainless bodies|Stellite-faced trim|62|-196 / 65|0|Low-noise trim; fail closed
V-1901 A-D|lt|SA-516 Gr 70N, impact tested|None|w22|-46 / 65|1.5|Mounded or fireproofed
E-1501|al|SB-209 5083-O shell; 304L base|5049 or 3003 aluminium tubes|w24 shell, 75 tube|-196 / 65|0|Shell side runs at 20 bar, much higher than the main exchanger
E-1502 A/B|al|Brazed aluminium 3003 cores, 5083 headers|Aluminium fins|78 warm side, 24 cold side|-196 / 65|0|Carbon steel box filled with perlite and purged with nitrogen
KT-1501 A-C|mc|A351 CF3 expander casing; steel booster casing|Forged aluminium 7075 or titanium wheels|78|-196 / 150|0|Magnetic or oil bearings; about 11 MW each
V-1511|cs|SA-516 Gr 70|304L mist mat|w24|-29 / 85|1|Dry nitrogen: no corrosion
E-1511 A/B|cs|SA-516 Gr 70|SA-179 tubes|45 shell, 30 tube|-29 / 150|1 shell, 3 water side|
E-1512 A/B|cs|SA-516 Gr 70N|SA-179 tubes|78 shell, 55 tube|-29 / 150|1 shell, 3 water side|
TX-1701|mc|A351 CF3M stainless casing|Aluminium runner|75|-196 / 65|0|Submerged generator
V-1701|ss|SA-240 304L|304L inlet vane|w3.5, full vacuum|-196 / 65|0|Raised 9 m to give the pumps suction head
P-1701 A-C|mc|304L can, aluminium pump casing|Aluminium impellers, 304L shaft|18|-196 / 65|0|Submerged motors; no shaft seal to leak
E-1701|al|Brazed aluminium 3003 cores|Aluminium fins|75 feed, 6 flash gas|-196 / 65|0|Perlite-filled steel box
K-1701|mc|A352 LCC and CF3M casings|Stainless rotor|32|-170 / 150|0|About 12 MW motors
SS-01|st|Reinforced concrete|Gas-insulated switchgear|Not a pressure item|24 °C indoors|0|132 and 33 kV
CB-01|st|Reinforced concrete, blast rated|Control and safety systems|0.3 bar blast load|24 °C indoors|0|
VF-1601|st|Steel-framed modules|Power electronics|Not a pressure item|24 °C indoors|0|
VF-1401|st|Steel-framed modules|Power electronics|Not a pressure item|24 °C indoors|0|
VF-1501|st|Steel-framed modules|Power electronics|Not a pressure item|24 °C indoors|0|
P-1801 A-F|mc|Cast steel|Bronze-free stainless impellers|10|0 / 65|3|About 2.5 MW motors each
E-1801|mc|Titanium plates, carbon steel frame|EPDM or nitrile gaskets|10|0 / 65|0|Titanium because one side is seawater
T-1801|ss|SA-240 304L|None|0.02|0 / 65|0|API 650
T-1802|cs|SA-36 plate, epoxy lined|None|Atmospheric|0 / 65|1.5|API 650; NFPA pumps
G-1901|mc|Cr-Mo cast casing|12% chromium blades|50|420|0|About 40 MW each, assumed
A-1901|cs|SA-516 Gr 70 receivers|304L dryers|12|-29 / 65|1.5|
V-1902|cs|SA-516 Gr 70|304L mist mat|w30|-29 / 85|1.5|
D-1901|mc|Packaged sets|None|Not a pressure item|Ambient|0|
FL-1901|ss|304L dry-gas riser; carbon steel wet riser; 310 tips|None|3.5|-196 / 260|1.5 wet riser|Galvanised derrick
V-1911 A/B|ss|SA-240 304L dry drum; SA-516 Gr 70N wet drum|None|w7|-196 / 200|0 dry, 3 wet|
T-2001A|ni|9% nickel steel inner tank, SA-553 Type 1|Prestressed concrete outer wall, perlite between|0.29|-170 / 65|0|EN 14620 or API 625; foam-glass base insulation
T-2001B|ni|9% nickel steel inner tank, SA-553 Type 1|Prestressed concrete outer wall, perlite between|0.29|-170 / 65|0|EN 14620 or API 625; foam-glass base insulation
K-2001 A/B|mc|CF3M stainless casing|Aluminium or stainless wheels|32|-196 / 150|0|Low-temperature first stage
V-2101|ss|SA-240 304L|304L mist mat|w3.5|-29 / 150|0|
C-2101|hic|SA-516 Gr 70N, 304L clad|304L trays|w3.5|-29 / 120|3 (0 where clad)|Stress relieved
C-2102|hic|SA-516 Gr 70N, 304L clad|304L trays|w3.5, full vacuum|-29 / 160|3 (0 where clad)|Stress relieved
F-2101|hot|SA-516 Gr 70|90% alumina firebrick; carbon steel boiler tubes with ceramic ferrules|3.5 furnace, 50 boiler steam side|343 shell, 1,650 refractory|3|Shell kept at 150 to 340 °C, above acid dew point and below sulphidation
E-2101 A-D|cs|SA-516 Gr 70|Carbon steel tubes|3.5 process, 7 steam|-10 / 343|3|Sloped so that sulphur drains
R-2101 A-C|hot|SA-516 Gr 70, refractory lined|304 grids, alumina and titania catalyst|3.5|-10 / 343|3|
R-2102|hot|SA-387 Gr 11 (1¼Cr-½Mo)|Cobalt-molybdenum catalyst|3.5|-10 / 400|3|
C-2103|ss|SA-240 304L|304L packing|w3.5|-10 / 150|0|
C-2104|hic|SA-516 Gr 70N, stress relieved|304L trays|w3.5|-10 / 120|3|
F-2102|hot|SA-516 Gr 70, refractory lined; steel stack|310 stainless burner parts|0.1|343 shell, 1,000 inside|3|
T-2101|cs|SA-36 plate, steam coiled and insulated; concrete pit|316L coils in the pit|0.02|-10 / 175|3|Kept above 120 °C
G-2101|st|Galvanised steel, epoxy coated|316L granulator parts|Not a pressure item|Ambient|0|
K-2201 A/B|mc|Forged steel casing|Stainless rotor|32|-29 / 170|0|Oil-free, to protect the cold box
CB-2201|al|Brazed aluminium 3003 cores; 304L column|304L trays|32|-196 / 65|0|Perlite-filled steel box, nitrogen purged
A-2201|cs|SA-516 Gr 70N|Activated carbon and zeolite|w32|-29 / 85|1|Fatigue design for frequent pressure swings
K-2202 A-D|mc|Ductile iron and steel casings|Forged steel screws|21|-10 / 120|0|Oil removed to parts per billion
CB-2202|ss|304L vacuum shell|Aluminium plate-fin exchangers, multilayer insulation|21 inside; full vacuum jacket|-269 / 65|0|Gas-bearing turbines
T-2201 A-C|ss|316L inner vessel|Carbon steel or 304L vacuum jacket|6 inner|-269 / 65|0|Multilayer insulation with liquid nitrogen shield
L-2201|ss|316L inner vessel|304L vacuum jacket|6 inner|-269 / 65|0|ISO 40 ft container
T-2202|ss|304L inner vessel|Carbon steel vacuum jacket|8|-196 / 65|0|
K-2401 A/B|mc|Stainless casings and coolers|17-4 PH impellers|125|-29 / 180|0|Wet CO₂ needs stainless until it is dried
E-2401|ss|SA-240 316L|316L tubes|45|-29 / 180|0|
C-2401|ss|SA-516 Gr 70N, 316L clad|316L packing|w45|-29 / 120|0|
PL-2401|lt|API 5L X65, impact tested|None|125|-46 / 65|1.5|Dry CO₂ only
JT-2301|st|Tubular steel piles, precast concrete deck|None|Not a pressure item|Ambient|Coated, cathodic protection|
LP-2301|st|Tubular steel piles, reinforced concrete deck|304L spill trays|Not a pressure item|Ambient|Coated, cathodic protection|
MLA-2301 A-E|ss|304L product line|Carbon steel support structure|18|-196 / 65|0|Emergency release coupling; OCIMF
BD-2301|st|Tubular steel piles, concrete caps|Rubber fenders|Not a pressure item|Ambient|Coated, cathodic protection|
SHIP-1|ni|Cargo tanks: Invar (36% nickel) or corrugated 304L membrane|None|0.25|-163|0|Double hull in marine steel grades A to EH, with plywood and foam insulation; IGC Code
SHIP-2|ni|Cargo tanks: Invar (36% nickel) or corrugated 304L membrane|None|0.25|-163|0|Double hull in marine steel grades A to EH, with plywood and foam insulation; IGC Code
TUG-1|st|Marine steel|None|Not a pressure item|Ambient|Coated|
SH-1601|st|Galvanised structural steel|None|Not a pressure item|Ambient|0|
SH-1401|st|Galvanised structural steel|None|Not a pressure item|Ambient|0|
SH-1501|st|Galvanised structural steel|None|Not a pressure item|Ambient|0|
ST-1401|st|Galvanised structural steel|None|Not a pressure item|Ambient|0|
PR-01|st|Structural steel, fireproofed to 9 m|None|Not a pressure item|Ambient|0|
PR-02|st|Structural steel|None|Not a pressure item|Ambient|0|`;
export const SPEC = Object.fromEntries(ROWS.trim().split('\n').map(l => { const [id, m, shell, inner, p, t, ca, note] = l.split('|'); return [id, { m, shell, inner, p: p.replace(/^w/, ''), wall: p[0] === 'w', t, ca, note }]; }));

// Estimated cylinder wall in mm: t = P·R / (S - 0.6·P) + allowance, rounded up to 2 mm, never under 10
export function wall(spec, size) {
  if (!spec.wall || !METALS[spec.m].s) return null; const d = /([\d.]+) m dia/.exec(size); if (!d) return null;
  const P = parseFloat(spec.p) / 10, R = d[1] * 500, t = P * R / (METALS[spec.m].s - .6 * P) + (/^\d/.test(spec.ca) ? parseFloat(spec.ca) : 0); return Math.max(10, Math.ceil(t / 2) * 2);
}
// Pipe metal by service; a function where it depends on the line
export const PIPE = {
  feed: n => /Wellstream|slug|Separator|Heated|Filtered/.test(n) ? ['hic', 'Carbon steel for sour service', '85 barg'] : /wet|Gas to molecular|Chilled wet|Sieve inlet/.test(n) ? ['ss', '316L or 316L-clad steel', '78 barg'] : /scrub|MCHE|overhead/i.test(n) ? ['ss', '304L stainless', '75 barg'] : ['lt', 'Low-temperature carbon steel', '75 barg'],
  lng: n => ['ss', '304L stainless, pre-insulated', /-1[15]|expander/.test(n) ? '75 barg' : '18 barg'], c3: () => ['lt', 'Low-temperature carbon steel', '18 to 22 barg'],
  mr: n => /casing|intercool|barrel|aftercool|between|to propane/.test(n) ? ['lt', 'Low-temperature carbon steel', 'Up to 65 barg'] : ['ss', '304L stainless', 'Up to 62 barg'],
  n2: n => /Warm|casing|intercool|barrel|ooster|oosted|to economizers/.test(n) && !/return/.test(n) ? ['cs', 'Carbon steel', 'Up to 78 barg'] : ['ss', '304L stainless', 'Up to 78 barg'],
  amine: n => /[Rr]ich|Reboiler|Hot/.test(n) ? ['ss', '304L stainless', '12 to 78 barg'] : ['cs', 'Carbon steel, stress relieved', '12 to 95 barg'], ngl: () => ['lt', 'Low-temperature carbon steel', '10 to 34 barg'],
  fuel: n => /Flash|Boil|vapour|cold/.test(n) ? ['ss', '304L stainless', '3.5 to 32 barg'] : ['cs', 'Carbon steel', '32 to 82 barg'], cw: n => /Sea/.test(n) ? ['mc', 'Glass-reinforced plastic', '7 barg'] : ['cs', 'Carbon steel', '10 barg'],
  steam: () => ['cs', 'Carbon steel', '7 to 50 barg'], flare: n => /Dry|CO₂|[Aa]cid|egenerator/.test(n) ? ['ss', '304L or 316L stainless', /Dense/.test(n) ? '125 barg' : '3.5 to 7 barg'] : ['cs', 'Carbon steel', '7 barg'],
  sulphur: n => /Liquid/.test(n) ? ['cs', 'Carbon steel, steam jacketed', '7 barg'] : ['cs', 'Carbon steel, hot insulated', '3.5 barg'], helium: n => /Liquid/.test(n) ? ['ss', '316L, vacuum jacketed', '6 barg'] : ['ss', '304L stainless', '32 barg'] };

// ---------------------------------------------------------------- refrigeration
// Each step: name, item to show, pressure bar, temperature °C, phase, what happens
export const CIRCUITS = {
  c3: { name: 'Propane', service: 'c3', from: 40, to: -30, power: '90 MW', flow: '~2,200 t/h', fluid: 'Pure propane',
    intro: 'Propane does the first and warmest part of the cooling. It is pure, so it boils at one temperature for each pressure. Four pressures give four steps, which follow the cooling curve more closely than one step would and save power. The circuit cools two streams: the feed gas and the mixed refrigerant.',
    steps: [
      ['Compression', 'K-1601', '1.5 → 16.3', '-33 → about 75', 'Vapour', 'The coldest vapour enters first. Vapour from the three warmer levels joins between the wheels, so it is never compressed from a lower pressure than it needs to be.'],
      ['Condensing', 'E-1621 A-H', '16.3', '75 → 47', 'Vapour to liquid', 'Cooling water takes out all the heat that the propane picked up, plus the compressor work: roughly 270 MW. The water temperature sets this pressure, so hot weather costs power.'],
      ['Accumulator', 'V-1621', '16.0', '47', 'Liquid', 'Holds the working inventory and gives the chillers a steady liquid supply.'],
      ['Subcooling', 'E-1622', '15.8', '47 → 40', 'Liquid', 'Every degree of subcooling means less liquid is lost to flash vapour at the first valve.'],
      ['High-pressure chilling', 'E-1601', '7.3', '15', 'Boiling', 'A level valve drops the pressure, and part of the liquid flashes to cool the rest. Wet feed gas is cooled to about 22 °C here. It goes no colder, because hydrates would form.'],
      ['Medium-pressure chilling', 'E-1602', '4.7', '0', 'Boiling', 'Liquid left over from the first level is let down again. From here on the feed gas is dry.'],
      ['Low-pressure chilling', 'E-1603', '2.7', '-18', 'Boiling', 'The same step again, colder.'],
      ['Lowest-pressure chilling', 'E-1604', '1.5', '-33', 'Boiling', 'Feed gas and mixed refrigerant leave at about -30 °C. The pressure stays above atmospheric so that air can never be drawn in.'],
      ['Suction drums', 'V-1601 A-D', '1.5 / 2.7 / 4.7 / 7.3', '-33 / -18 / 0 / 15', 'Vapour', 'Four drums catch droplets before the vapour returns to the compressor, and the loop closes.'] ],
    notes: ['The mixed refrigerant takes the larger share of the propane duty, because much of it condenses here.', 'An anti-surge line on each compressor stage recycles gas at low flow.'] },
  mr: { name: 'Mixed refrigerant', service: 'mr', from: -30, to: -114, power: '100 MW', flow: '~1,250 t/h', fluid: 'Ethane 50%, methane 27%, propane 20%, nitrogen and butane 1 to 2% each (molar, from a university optimisation study of this process)',
    intro: 'This circuit liquefies the gas. A mixture boils over a range of temperatures, so its warming curve can run just a few degrees below the cooling curve of the natural gas all the way up the exchanger. That small gap is what makes the process efficient. Changing the recipe retunes the plant for a different gas or season.',
    steps: [
      ['Suction drum', 'V-1411', '3.5', '-36', 'Vapour', 'Vapour from the bottom of the main exchanger must be slightly superheated, so that no liquid reaches the compressor.'],
      ['Low-pressure compression', 'K-1401', '3.4 → 18', '-36 → about 65', 'Vapour', 'The suction flow is enormous, so this casing has impellers of 1.8 m class.'],
      ['Intercooling', 'E-1411 A/B', '17.5', '65 → 40', 'Vapour', 'Cooler gas takes less work to compress in the next casing.'],
      ['High-pressure compression', 'K-1401', '17.5 → 55', '40 → about 115', 'Vapour', 'A barrel casing holds the higher pressure.'],
      ['Aftercooling', 'E-1412 A/B', '54', '115 → 40', 'Vapour', 'Cooling water does what it can. Propane does the rest.'],
      ['Propane chilling', 'E-1614', '53 → 50', '40 → -30', 'Partly condensed', 'Four propane levels in series condense the heavier parts: propane, butane and much of the ethane.'],
      ['Separation', 'V-1401', '50', '-30', 'Liquid and vapour', 'The split makes two refrigerants from one. The liquid (MRL) is rich in ethane and propane. The vapour (MRV) is rich in methane and nitrogen.'],
      ['Warm bundle, liquid stream', 'E-1401', '50 → 45', '-30 → about -75', 'Liquid', 'MRL rises through its own tubes in the warm bundle and is subcooled. It leaves part of the way up.'],
      ['Liquid expander', 'TX-1401', '45 → 5', 'about -75 → -78', 'Liquid', 'A turbine takes work out as the pressure falls. A valve would waste that energy as heat. The stream then sprays onto the warm bundle.'],
      ['Full height, vapour stream', 'E-1401', '50 → 42', '-30 → -114', 'Vapour to liquid', 'MRV climbs through every bundle, condensing and then subcooling beside the natural gas.'],
      ['Letdown at the top', 'JT-1401', '42 → 4', '-114 → about -118', 'Partly flashed', 'A valve drops the pressure. This is the coldest point of the circuit, and the liquid is spread over the top bundle.'],
      ['Shell-side boiling', 'E-1401', '4 → 3.6', '-118 → -36', 'Liquid to vapour', 'The refrigerant falls over the outside of the tubes as a film. As it boils it takes heat from three tube circuits: natural gas, MRL and MRV. It leaves the bottom as vapour, and the loop closes.'] ],
    notes: ['The natural gas goes the other way. It enters at the bottom at about -30 °C, condenses, and leaves the top as LNG at about -115 °C.', 'In a normal C3MR plant this loop must reach about -150 °C. Stopping at -115 °C cuts its flow per tonne of LNG by about 40%.', 'Make-up ethane and propane come from the plant’s own fractionation columns, methane from the scrub column overhead, and nitrogen from the nitrogen package.'] },
  n2: { name: 'Nitrogen', service: 'n2', from: -114, to: -160, power: '85 MW', flow: '~2,700 t/h', fluid: 'Nitrogen, a gas all the way round',
    intro: 'The third loop is a reverse Brayton cycle: compress, cool, expand, warm up. Nitrogen never condenses here. It gets cold by driving a turbine. It is less efficient than a boiling refrigerant at warm temperatures but works well at the cold end. It takes the last cooling step away from the mixed refrigerant, which lets the main exchanger and compressors stay at sizes that can be built.',
    steps: [
      ['Suction drum', 'V-1511', '19.5', '37', 'Gas', 'Nitrogen comes back near ambient temperature.'],
      ['Low-pressure compression', 'K-1501', '19.5 → 36', '37 → about 105', 'Gas', 'The whole loop runs at high pressure. That keeps pipes and exchangers small.'],
      ['Intercooling', 'E-1511 A/B', '35', '105 → 40', 'Gas', 'Heat goes to the cooling water.'],
      ['High-pressure compression', 'K-1501', '35 → 58', '40 → about 95', 'Gas', 'The barrel casing.'],
      ['Booster wheels', 'KT-1501 A-C', '58 → 71', '95 → about 118', 'Gas', 'The expanders drive these wheels. Their work, about 34 MW in all, goes straight back into the loop.'],
      ['Aftercooling', 'E-1512 A/B', '70', '118 → 40', 'Gas', 'The last heat leaves the loop here.'],
      ['Economizer, cooling', 'E-1502 A/B', '70', '40 → -112', 'Gas', 'High-pressure nitrogen is precooled by the cold low-pressure nitrogen on its way back.'],
      ['Expansion', 'KT-1501 A-C', '70 → 20.5', '-112 → -153', 'Gas', 'The turbine takes work out of the gas, so the temperature drops about 40 degrees. The outlet stays just above the point where nitrogen would condense.'],
      ['Subcooling the LNG', 'E-1501', '20.5', '-153 → -118', 'Gas', 'Nitrogen warms on the shell side as LNG in the tubes cools from -115 to -150 °C: about 32 MW of duty.'],
      ['Economizer, warming', 'E-1502 A/B', '20', '-118 → 37', 'Gas', 'The remaining cold is given up to the incoming high-pressure nitrogen, and the loop closes.'] ],
    notes: ['Load is adjusted by changing the nitrogen inventory. Bleeding gas out lowers every pressure and the cooling in proportion.', 'A leak is harmless to the process, and make-up comes from the plant nitrogen package.'] } };
export const PASSES = [['Natural gas', 'Enters at the bottom at -30 °C, 60 bar. Leaves the top as LNG at -115 °C.', 'feed'], ['MRL, refrigerant liquid', 'Warm bundle only: -30 to about -75 °C.', 'mr'], ['MRV, refrigerant vapour', 'All bundles: -30 to -114 °C.', 'mr'], ['Shell side', 'Boiling refrigerant falls from -118 °C at the top to -36 °C at the bottom.', 'lng']];

// ---------------------------------------------------------------- plants designed by Chiyoda
export const CHIYODA = {
  one: { name: 'This train', n: 1, head: 'One 7.8 MMTPA train', text: 'The detailed model: one AP-X train with its own sulphur, helium, storage and jetty.', facts: [] },
  qg2: { name: 'Qatargas II', n: 2, head: 'Qatargas II, Trains 4 and 5', text: 'The first plants of this size. Chiyoda did the front-end design in 2004, then engineered and built both trains in a joint venture with Technip.', facts: [['Location', 'Ras Laffan, Qatar'], ['Capacity', '2 × 7.8 MMTPA'], ['Process', 'AP-X, by Air Products'], ['Compressor drive', 'Three Frame 9E gas turbines per train, each with a 45 MW motor-generator'], ['Refrigeration', 'About 280 MW per train'], ['Contract', 'EPC awarded December 2004'], ['Completed', 'Train 4 in 2008, Train 5 in 2009'], ['Feed', 'About 2.9 Bscf/d through two 34 in pipelines'], ['Ships', 'Planned around LNG carriers of 200,000 m³ and more']] },
  nfe: { name: 'North Field East', n: 4, head: 'North Field East, four trains', text: 'The same train type, updated. The main change is that CO₂ from the feed gas is captured and injected underground. Turn to the CO₂ compression unit south of the main plant to see it.', facts: [['Location', 'Ras Laffan, Qatar'], ['Capacity', '4 × 8 MMTPA, about 33 MMTPA in all'], ['Process', 'AP-X, by Air Products'], ['Contract', 'EPC awarded to Chiyoda and Technip Energies, February 2021'], ['Feed', 'About 6 Bscf/d'], ['CO₂', 'Captured, compressed and injected into a saline aquifer'], ['Emissions', 'About 25% less CO₂-equivalent than a similar plant'], ['Turbines', 'Ultra-low-NOx burners, 60% less NOx'], ['Power', 'Mostly from the national grid, with solar'], ['Other products', 'Condensate, LPG, ethane, sulphur and helium']] } };
export const TRACK = [['Qatargas II', 'Trains 4 and 5', '2 × 7.8', '2008 to 2009'], ['RasGas 3', 'Trains 6 and 7', '2 × 7.8', '2009'], ['Qatargas 3', 'Train 6', '7.8', '2010'], ['Qatargas 4', 'Train 7', '7.8', '2010'], ['North Field East', 'Four trains', '4 × 8.0', 'Awarded 2021'], ['North Field West', 'Two trains', '2 × 8.0', 'Front-end design']];
