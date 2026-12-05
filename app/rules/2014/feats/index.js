// Черты редакции 2014 (тред E8): все книги, по файлам. Формат — engine/format/README.md (Feature с pre, asi, choose).
import { phb } from './phb.js';
import { xge } from './xge.js';
import { tce } from './tce.js';
import { other } from './other.js';

/** @type {any[]} */
export const feats = [...phb, ...xge, ...tce, ...other];
