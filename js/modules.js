// Course content, one file per lecture (with its lab or labs) in js/content/.
// A unit exports `lecture` and either `labs` (array) or `lab`. Units without a lab export neither.
import * as u1 from './content/u1.js';
import * as u2 from './content/u2.js';
import * as u3 from './content/u3.js';
import * as u4 from './content/u4.js';
import * as u5 from './content/u5.js';
import * as u6 from './content/u6.js';
import * as u7 from './content/u7.js';
import * as u8 from './content/u8.js';
import * as u9 from './content/u9.js';

export const UNITS = [u1, u2, u3, u4, u5, u6, u7, u8, u9];
const labsOf = u => (u.labs || (u.lab ? [u.lab] : [])).map(l => ({ ...l, lec: l.lec || u.lecture.id }));
const LECS = UNITS.map(u => u.lecture);
const LABS = UNITS.flatMap(labsOf).sort((a, b) => parseInt(a.id.slice(3)) - parseInt(b.id.slice(3)));
export const MODULES = [...LECS, ...LABS];
export const byId = Object.fromEntries(MODULES.map(m => [m.id, m]));
