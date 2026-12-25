// Предыстории редакции 2014 одним списком (тред E3): 84 из 18 книг + 5 разновидностей «Книги игрока»,
// 5 предысторий «Уайлдмаунта» на основе «Книги игрока» (egw.js) и «Своя предыстория» (custom.js).
// Сверено со страницами dnd.su «Предыстории» (список из 89 страниц, из них 5 «Адаптации» — это необязательные умения, см. options.js).
import { phb } from './phb.js';
import { scag } from './scag.js';
import { ggr } from './ggr.js';
import { ai } from './ai.js';
import { avernus } from './avernus.js';
import { other } from './other.js';
import { egw } from './egw.js';
import { customBackground } from './custom.js';
import { bgFeatureOptions } from './options.js';
import { vehicleProfs } from './vehicles.js';

/** @type {any[]} */
const ready = [...phb, ...scag, ...ggr, ...ai, ...avernus, ...other, ...egw];

/** @type {any[]} */
export const backgrounds = [...ready, customBackground(ready, bgFeatureOptions)];
export { bgFeatureOptions, vehicleProfs };
