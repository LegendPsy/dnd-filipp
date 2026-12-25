// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/index.js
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
const ready = [...phb, ...scag, ...ggr, ...ai, ...avernus, ...other, ...egw];
export const backgrounds = [...ready, customBackground(ready, bgFeatureOptions)];
export { bgFeatureOptions, vehicleProfs };
