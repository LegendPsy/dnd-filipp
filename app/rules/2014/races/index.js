// Расы редакции 2014 (тред E2). Файлы по книгам; каждая запись — Race формата (engine/format/types.js).
import { phb } from './phb.js';
import { vgm } from './vgm.js';
import { other } from './other.js';
import { ggr } from './ggr.js';
import { mpmm } from './mpmm.js';
import { aag } from './aag.js';
import { dragons } from './dragons.js';

/** @type {any[]} */
export const races = [...phb, ...vgm, ...ggr, ...other, ...dragons, ...aag, ...mpmm];
