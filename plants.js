// Published equipment facts for the Chiyoda plants, keyed by the item in this model that does the same job.
// Everything here comes from the linked source. Estimates for the same item live in data.js.
export const SRC = {
  bh: ['Baker Hughes, Qatargas case study', 'https://www.bakerhughes.com/sites/bakerhughes/files/2020-09/BakerHughes_Case_QatagasLNG_A4-092820.pdf'],
  ogj: ['Oil & Gas Journal, Qatargas II compressors', 'https://www.ogj.com/general-interest/companies/article/17228343/worlds-largest-lng-compressors-designed-tested-for-qatargas-ii'],
  ge: ['GE, propane string test', 'https://www.ge.com/news/press-releases/ge-completes-testing-qatargas-ii-propane-train'],
  conf: ['Qatargas II conference slides', 'https://www.slideshare.net/slideshow/ps42/1970596'],
  chy: ['Chiyoda, major projects', 'https://www.chiyodacorp.com/en/about/assets/MajorProjects_202512.pdf'],
  qe: ['QatarEnergy LNG, trains', 'https://www.qatarenergylng.qa/Operations/LNG-trains'],
  ap: ['LNG Prime, Air Products order', 'https://lngprime.com/contracts-and-tenders/air-products-to-supply-equipment-for-qatari-lng-expansion/3338/'],
  apef: ['Air Products, end flash exchangers', 'https://www.prnewswire.com/news-releases/air-products-to-provide-four-end-flash-coil-wound-heat-exchangers-for-qatar-north-field-east-lng-project-301612535.html'],
  tm: ['Turbomachinery, Baker Hughes order', 'https://www.turbomachinerymag.com/view/baker-hughes-receives-major-order-for-north-field-east-project-in-qatar'],
  ten: ['Technip Energies, case study', 'https://ten.com/sites/energies/files/2024-06/QatarEnergy-North-Field-East-Case-Study.pdf'],
  ot: ['Offshore Technology, project profile', 'https://www.offshore-technology.com/projects/north-field-expansion-project/'],
  ogs: ['Oil & Gas Journal, storage contract', 'https://www.ogj.com/general-interest/article/14198524/qatar-awards-north-field-storage-loading-epc-contract'],
  pio: ['Qatargas, The Pioneer 159', 'https://www.qatarenergylng.qa/Portals/0/DNNGalleryPro/uploads/2024/3/18/ThePioneer159English.pdf'] };

const each = (ids, f) => Object.fromEntries(ids.map(i => [i, f]));
const strings = ['1601', '1401', '1501'], of = p => strings.map(s => p + '-' + s);
const CHILL = [1, 2, 3, 4].flatMap(i => ['E-160' + i, 'E-161' + i]);

// item: { lead: one line for the list, rows: [label, value], src: [source keys] }
export const PLANTS = {
  qg2: { trains: ['Train 4', 'Train 5'], cap: 7.8, items: {
    'K-1601': { lead: '3MCL1403 and MCL1402', rows: [['Low-pressure casing', '3MCL1403, horizontally split, with two side streams'], ['High-pressure casing', 'MCL1402, horizontally split'], ['Maker', 'GE Oil & Gas, now Baker Hughes'], ['Shop test', 'Full string at Massa, Italy; more than 86 MW absorbed'], ['Impellers', 'Milled from solid forgings, no welds']], src: ['bh', 'ge', 'ogj'] },
    'K-1401': { lead: 'MCL1805 and 2BCL1006', rows: [['Low-pressure casing', 'MCL1805, horizontally split'], ['High-pressure casing', '2BCL1006, barrel type'], ['Maker', 'GE Oil & Gas, now Baker Hughes'], ['Casing and impeller sizes', 'Up to 1,800 mm across the train'], ['Seals', 'Dry gas, up to 350 mm bore'], ['Barrel weight', 'Up to 115 t']], src: ['bh', 'ogj'] },
    'K-1501': { lead: 'MCL1402 and BCL1003', rows: [['Low-pressure casing', 'MCL1402, horizontally split'], ['High-pressure casing', 'BCL1003, barrel type'], ['Maker', 'GE Oil & Gas, now Baker Hughes'], ['Barrel weight', 'Up to 115 t']], src: ['bh', 'ogj'] },
    ...each(of('GT'), { lead: 'GE Frame 9E, 130 MW ISO', rows: [['Model', 'GE Frame 9E, single shaft'], ['Rating', '130 MW ISO; 100 MW on site at 49 °C'], ['Speed', '3,000 rpm, 96% to 102% continuous'], ['Combustion', 'DLN1, NOx under 25 ppm'], ['Air temperature range', '4 to 49 °C'], ['Fuel', 'Tested with 4% to 48% nitrogen']], src: ['bh', 'conf', 'ogj'] }),
    ...each(of('MG'), { lead: 'Ansaldo, 45 MW', rows: [['Maker', 'Ansaldo Sistemi Industriali'], ['Type', 'Synchronous, flanged between turbine and compressors'], ['Rating', '45 MW, 143 kN·m'], ['Peak', '60 MW, 190 kN·m, for 90 s at starting'], ['Export to the plant grid', 'Up to 45 MW per string']], src: ['ogj'] }),
    ...each(of('VF'), { lead: 'Siemens, 4 × 15 MW', rows: [['Maker', 'Siemens'], ['Arrangement', 'Four 15 MW drives per string, each on its own stator winding'], ['Redundancy', 'Three drives carry 45 MW']], src: ['ogj'] }),
    'E-1401': { lead: 'Air Products, spiral wound', rows: [['Process', 'AP-X, Air Products'], ['Type', 'Spiral wound, one of two per train'], ['Cooling range', '-30 to -114 °C with mixed refrigerant']], src: ['conf'] },
    'E-1501': { lead: 'Air Products, spiral wound', rows: [['Process', 'AP-X, Air Products'], ['Type', 'Spiral wound, one of two per train'], ['Cooling range', '-114 to -160 °C with nitrogen gas']], src: ['conf'] },
    'KT-1501 A-C': { lead: 'Nitrogen, -114 to -160 °C', rows: [['Cooling range', '-114 to -160 °C']], src: ['conf'] },
    ...each(CHILL, { lead: 'Propane, 45 to -30 °C', rows: [['Propane cooling range', '45 to -30 °C']], src: ['conf'] }),
    'C-1101': { lead: 'Activated MDEA', rows: [['Solvent', 'aMDEA as built; Ucarsol at front-end design'], ['Chiyoda’s scope', 'Front-end design 2004; built 2008 (Train 4) and 2009 (Train 5)']], src: ['chy'] },
    'C-1102': { lead: 'Activated MDEA', rows: [['Solvent', 'aMDEA as built; Ucarsol at front-end design']], src: ['chy'] },
    'PR-1001': { lead: 'Two 34 in pipelines', rows: [['Pipelines', 'Two, 34 in, wet gas'], ['Feed gas', '2.9 Bscf/d for both trains']], src: ['conf'] },
    'SC-1001': { lead: '90,000 barrels of condensate a day', rows: [['Feed gas', '2.9 Bscf/d for both trains'], ['Condensate', '90,000 barrels a day for both trains']], src: ['conf', 'qe'] },
    ...each(['C-1303', 'C-1304'], { lead: '0.85 MMTPA of LPG per train', rows: [['LPG', '0.85 MMTPA per train']], src: ['qe'] }),
    ...each(['B-1601', 'B-1401'], { lead: 'Turbine waste heat recovery', rows: [['Waste heat', 'Recovered from the gas turbine exhaust']], src: ['conf'] }),
    'F-2101': { lead: '600 t/d of sulphur per train', rows: [['Capacity', '600 t/d per train'], ['Chiyoda’s scope', 'Front-end design 2004; built 2008 (Train 4) and 2009 (Train 5)']], src: ['chy'] },
    'G-2101': { lead: 'Shared system, 12,000 t/d', rows: [['Sulphur handling', 'Common system for all Ras Laffan ventures, 12,000 t/d']], src: ['qe'] },
    'CB-2201': { lead: 'Helium 2 plant, 2013', rows: [['Helium', 'Chiyoda built the Helium 2 plant for Qatargas and RasGas, listed 2013']], src: ['chy'] },
    ...each(['T-2001A', 'T-2001B'], { lead: 'Five tanks, 145,000 m³ each', rows: [['Tanks in the real plant', 'Five, 145,000 m³ each']], src: ['qe'] }),
    ...each(['LP-2301', 'MLA-2301 A-E'], { lead: 'Three LNG berths', rows: [['LNG berths', 'Three']], src: ['qe'] }) } },

  nfe: { trains: ['Train 1', 'Train 2', 'Train 3', 'Train 4'], cap: 8, items: {
    ...each(of('K'), { lead: 'Baker Hughes, 24 in all', rows: [['Maker', 'Baker Hughes, built at Florence and Massa, Italy'], ['Type', 'Centrifugal, two on each turbine'], ['Quantity', '6 per train, 24 in the plant'], ['Against the older trains', 'About 5% less CO₂, or 60,000 t a year per train']], src: ['tm'] }),
    ...each(of('GT'), { lead: 'Frame 9E ultra-low NOx, 12 in all', rows: [['Model', 'Baker Hughes Frame 9E'], ['Quantity', '3 per train, 12 in the plant'], ['Combustion', 'Ultra-low-NOx DLN1+, 60% less NOx']], src: ['tm', 'ten'] }),
    'E-1401': { lead: 'Air Products AP-X', rows: [['Maker', 'Air Products, Port Manatee, Florida'], ['Typical size', 'Up to about 5 m by 55 m and 500 t']], src: ['ap'] },
    'E-1501': { lead: 'Air Products AP-X', rows: [['Maker', 'Air Products, Port Manatee, Florida'], ['Typical size', 'Up to about 5 m by 55 m and 500 t']], src: ['ap'] },
    'KT-1501 A-C': { lead: 'Rotoflow companders', rows: [['Maker', 'Rotoflow, through Air Products']], src: ['ap'] },
    'E-1502 A/B': { lead: 'Air Products cold boxes', rows: [['Supplier', 'Air Products']], src: ['ap'] },
    'E-1701': { lead: 'Coil wound end flash exchanger', rows: [['Type', 'Coil wound; this model draws a plate-fin cold box instead'], ['Maker', 'Air Products, Port Manatee, Florida'], ['Quantity', '1 per train, 4 in the plant'], ['Purpose', 'Recovers cold from the flash gas and makes extra LNG']], src: ['apef'] },
    'C-1101': { lead: 'BASF solvent process', rows: [['Process', 'BASF'], ['Chiyoda’s scope', 'Engineering, procurement and construction']], src: ['chy', 'ot'] },
    'C-1102': { lead: 'BASF solvent process', rows: [['Process', 'BASF']], src: ['chy', 'ot'] },
    'SC-1001': { lead: 'About 6 Bscf/d for four trains', rows: [['Feed gas', 'About 6 Bscf/d for four trains'], ['Condensate', '260,000 barrels a day for the plant']], src: ['ten', 'ot'] },
    'C-1302': { lead: '4,000 t/d of ethane', rows: [['Ethane', '4,000 t/d for the plant']], src: ['ot'] },
    ...each(['C-1303', 'C-1304'], { lead: '11,000 t/d of LPG', rows: [['LPG', '11,000 t/d for the plant']], src: ['ot'] }),
    ...each(['B-1601', 'B-1401'], { lead: 'Turbine waste heat recovery', rows: [['Waste heat', 'Recovered, as part of the 25% emissions cut']], src: ['ten', 'pio'] }),
    'SS-01': { lead: 'Power from the national grid', rows: [['Supply', 'National grid, to include solar power']], src: ['ten'] },
    'K-2401 A/B': { lead: 'Largest of its kind in LNG', rows: [['Duty', 'Compresses CO₂ taken from the feed gas'], ['Scale', 'Described as the largest such unit in the LNG industry']], src: ['ten'] },
    'PL-2401': { lead: 'Injection into a saline aquifer', rows: [['Destination', 'Disposal wells in a saline aquifer'], ['Linked to', 'Ras Laffan’s existing 2.1 MMTPA CO₂ system']], src: ['ten', 'ot'] },
    ...each(['T-2101', 'G-2101'], { lead: 'Separate handling and loading contract', rows: [['Contractor', 'Técnicas Reunidas (70%) and Wison Engineering (30%)'], ['Scope', 'Sulphur handling, storage and loading']], src: ['ot'] }),
    ...each(['CB-2201', 'CB-2202'], { lead: 'About 20 t/d of helium', rows: [['Helium', 'About 20 t/d of pure helium for the plant'], ['Contractor', 'Chiyoda and Technip Energies']], src: ['ot'] }),
    ...each(['T-2001A', 'T-2001B'], { lead: 'Three tanks, 187,000 m³ each', rows: [['Tanks in the real plant', 'Three, 187,000 m³ each'], ['Contractor', 'Samsung C&T']], src: ['ot', 'ogs'] }),
    'K-2001 A/B': { lead: 'Jetty boil-off gas recovered', rows: [['Jetty boil-off', 'Recovered, saving about 1 million t of CO₂-equivalent a year']], src: ['ot', 'pio'] },
    ...each(['LP-2301', 'MLA-2301 A-E'], { lead: 'Three LNG berths', rows: [['LNG berths', 'Three'], ['Contractor', 'Samsung C&T']], src: ['ogs'] }) } } };

// This model's flows and powers per train at 7.8 MMTPA, scaled to the plant's own train size
const LOAD = { 'K-1601': ['Shaft power', 90, 'MW'], 'K-1401': ['Shaft power', 100, 'MW'], 'K-1501': ['Shaft power', 85, 'MW'], 'V-1621': ['Propane circulated', 2150, 't/h'], 'V-1401': ['Mixed refrigerant circulated', 1250, 't/h'], 'V-1511': ['Nitrogen circulated', 2700, 't/h'], 'P-1801 A-F': ['Cooling water', 42000, 'm³/h'], 'P-1701 A-C': ['LNG while running', 957, 't/h'] };
export function load(id, cap) { const q = LOAD[id]; return q && [q[0] + ', per train', `About ${Number((q[1] * cap / 7.8).toPrecision(2 + (q[1] < 1000))).toLocaleString('en')} ${q[2]}`]; }

// How many the model draws per train, read from the tag ("A-F" is six, "A/B" is two)
const MANY = { 'K-1701': 2, 'T-1802': 2, 'G-1901': 2, 'E-1101': 4, 'E-1103': 7, 'E-1104': 4, 'E-1201': 3, 'E-1801': 12, 'JT-1401': 2, 'D-1901': 3, 'PR-1001': 2 };
export function count(id) { const m = / ([A-Z])([-/])([A-Z])$/.exec(id); return MANY[id] || (m ? m[3].charCodeAt(0) - m[1].charCodeAt(0) + 1 : 1); }
