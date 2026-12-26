// Main pipe rack and pipe supports. Imported last, because the posts follow the finished pipe routes.
import { C, box, beam, rail, stairs, supports, zone } from './kit.js';
import { I } from './plant.js';
import './offsites.js';
zone('train');
// ---------------------------------------------------------------- rack and supports (drawn last: posts follow the pipe routes)
I('civil', 'PR-01', 'Main pipe rack', '390 m long, 14 m wide, 4 levels', '', 'The spine of the train. It carries process lines, cooling water, flare headers and cables, with air coolers on its top deck.', () => {
  for (let x = -195; x <= 195; x += 7.5) { for (const s of [-1, 1]) { beam([x, 0, s * 7], [x, 16, s * 7], .5); box(x, .3, s * 7, 1.4, .6, 1.4, C.conc); } for (const y of [5.9, 8.9, 11.9, 15.9]) beam([x, y, -7], [x, y, 7], .4); }
  for (const s of [-1, 1]) for (const y of [7.4, 10.4, 15.9]) beam([-195, y, s * 7], [195, y, s * 7], .35);
  for (let x = -195; x < 190; x += 37.5) for (const s of [-1, 1]) { beam([x, .4, s * 7], [x + 7.5, 7.4, s * 7], .25); beam([x + 7.5, .4, s * 7], [x, 7.4, s * 7], .25); }
  for (const z of [-5, -3.8, 3.8, 5]) box(0, 14.2, z, 388, .18, .8, C.clad); for (let x = -195; x < 195; x += 7.5) beam([x, 14, -7], [x, 14, 7], .25);
  box(0, 16, 7.6, 390, .12, 1.1, C.grate); rail(-195, 8.1, 195, 8.1, 16); stairs(-199, 2, 0, 16, 4); stairs(199, 2, 0, 16, 4); });
zone('site');
I('civil', 'PR-02', 'Pipe supports', 'Along every branch', '', 'Steel posts that carry the pipes between the rack and the equipment.', () => { for (const [x, y, z, ax] of supports) { beam([x, 0, z], [x, y, z], .28); ax ? box(x, y - .1, z, .3, .22, 1.7) : box(x, y - .1, z, 1.7, .22, .3); } });

