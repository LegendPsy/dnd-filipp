// Черты 2024 года. Изменённые — правкой записи 2014, новые — целиком (их в 2014 не было). Сверка — по английским оригиналам.
import { au } from './au.js';
import { efa } from './efa.js';
import { frhof } from './frhof.js';
import { phb } from './phb.js';
import { phbNew } from './phb-new.js';
import { rhw } from './rhw.js';

/** @type {Record<string, any>} */
export const feats = { ...phb, ...phbNew, ...efa, ...frhof, ...au, ...rhw };
