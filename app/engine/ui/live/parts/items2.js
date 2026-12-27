// ОСОБЕННЫЕ ВЕЩИ И ПЕРВЫЕ ЧЕРТЫ (порция 6.3): куб силового поля, ковры-самолёты, колода многих вещей, рог Валгаллы, особенные мечи и черты
// от налётчика до пламени Флегетоса. Обычные вещи по родам живут в items.js: эти в род не попадают (OWN_ITEMS в ../item-kin.js).
//
// ГДЕ ЧТО. Сценарии словами в шапке каждого файла.
//  items2-field.js   куб силового поля (семь граней и дел) и четыре ковра
//  items2-things.js  боб, графин, колода, рог, дыра, кольцо, сфера, посох питона
//  items2-blades.js  Язык пламени, меч жадности, два солнечных меча, Танцующий меч, головоруб
//  items2-feats.js   черты на плитках
//  items2-rolls.js   то, что бьёт в кубики
//  items2-mats.js    материалы под стеклом
//  items2-draw.js, items2-cards.js, items2-kit.js  сами предметы, карты колоды и общие приёмы
// Людей, зверей и рук нет: видно их вес, след, оружие и то, что от них сдвинулось.
import * as blades from './items2-blades.js';
import * as feats from './items2-feats.js';
import * as field from './items2-field.js';
import * as things from './items2-things.js';
export const WAYS = { ...field.WAYS, ...things.WAYS, ...blades.WAYS, ...feats.WAYS };
