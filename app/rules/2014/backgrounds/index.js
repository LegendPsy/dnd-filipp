// Предыстории редакции 2014 одним списком (тред E3): 84 из 18 книг + 5 разновидностей «Книги игрока».
// Сверено со страницами dnd.su «Предыстории» (список из 89 страниц, из них 5 «Адаптации» — это необязательные умения, см. options.js).
import { phb } from './phb.js';
import { scag } from './scag.js';
import { ggr } from './ggr.js';
import { ai } from './ai.js';
import { avernus } from './avernus.js';
import { other } from './other.js';
import { bgFeatureOptions } from './options.js';
import { vehicleProfs } from './vehicles.js';

/** @type {any[]} */
export const backgrounds = [...phb, ...scag, ...ggr, ...ai, ...avernus, ...other];
export { bgFeatureOptions, vehicleProfs };
