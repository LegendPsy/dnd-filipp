// ЗНАК ЗВЕРЯ ИЗ СВЕТЯЩЕЙСЯ ЛИНИИ. Проба одобрена Алексеем 2026-12-27: «Это прям очень круто… все, что относится к друидовским
// призывам животных, менянием обликов всевозможных, делаем вот в таком стиле… для каждого зверя… свою».
//
// ЧЕМ ОН ДЕРЖИТСЯ
//  • Зверь — это знак, простой силуэт, а не портрет: одна линия, внутри почти прозрачно, лист сквозь него виден.
//  • Линия рисуется на глазах, где перо свернуло, там загорается звезда; потом звёзды внутри связываются в созвездие.
//  • Нарисованный, знак оживает по-своему: рычит, машет крыльями, встаёт на дыбы. Гнутся сами точки линии, поэтому швов нет.
//  • Линию даёт край плитки: он распускается, как нитка из вязанья, и нитка идёт рисовать.
// Кто из существ каким знаком рисуется и как движется: star-kin.js и gaits.js. Здесь только сам знак: силуэт, глаза и как он гнётся.
import { both, clamp, mix, out, part, rnd } from './kit.js';
import { coat } from './holds/first.js';
import { often } from './parts/circle1-draw.js';
import { LINES } from './star-lines.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Как знак изогнут: open пасть (клешни, жало) 0…1, flap крылья −1…1 (вверх…вниз), nod голова в радианах, run шаг ног 0…1, coil волна по телу 0…1, ph фаза шага и волны в радианах.
 * @typedef {{open?: number, flap?: number, nod?: number, run?: number, coil?: number, ph?: number}} Bend */
/** Где и какой он сейчас: x, y — середина; z — во сколько раз крупнее; a — видимость; line, fill, link, sky — сколько нарисовано линии, заливки, созвездия, зажглось звёзд; crack — насколько линия треснула.
 * @typedef {Bend & {x: number, y: number, z?: number, sx?: number, sy?: number, turn?: number, a?: number, line?: number, fill?: number, link?: number, sky?: number, eyes?: number, crack?: number, solid?: number}} Pose */
/** @typedef {(x: number, y: number, b: Bend, line: number) => P} Warp */
/** left — в силуэте смотрит влево; eyes — глаза: номера контуров или точки; bend — что у него гнётся. @typedef {{rgb?: string, left?: boolean, eyes?: (number | P)[], bend?: Warp}} Sign */

/** @param {number} a @param {number} b @param {number} x */
const ease = (a, b, x) => both(part(x, a, b));
/** Повернуть точку вокруг сустава. @param {number} x @param {number} y @param {number} cx @param {number} cy @param {number} a @returns {P} */
const spin = (x, y, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };

// ——— ЧТО У ЗНАКА ГНЁТСЯ ———
/** Пасть анфас закрыта (0) или раскрыта (1): низ морды сжимается к верхней губе. @param {number} top @param {number} low @param {number} half @param {number} shut @returns {Warp} */
const muzzle = (top, low, half, shut) => (x, y, { open = 0 }) => [x + (x - 255) * .1 * open * ease(top, low, y) * (1 - ease(half * .7, half * 1.4, Math.abs(x - 255))), y > top ? y + (y - top) * mix(-shut, .16, open) * (1 - ease(half * .8, half * 1.6, Math.abs(x - 255))) : y];
/** Пасть сбоку: сустав в (hx, hy), линия рта уходит от него с наклоном tilt; dir −1 — морда влево. @param {number} hx @param {number} hy @param {number} [tilt] @param {number} [dir] @param {number} [wide] @returns {Warp} */
const jaw = (hx, hy, tilt = 0, dir = 1, wide = .2) => (x, y, { open = 0 }) => { const w = ease(0, 90, (x - hx) * dir), low = y > hy + (x - hx) * tilt; return w ? spin(x, y, hx, hy, dir * w * (low ? mix(-.07, wide, open) : mix(.03, -wide * .7, open))) : [x, y]; };
/** Пасть, у которой губы идут наискось: ниже линии от (hx, hy) с наклоном tilt всё челюсть; x0…x1 — где она начинается. @param {number} hx @param {number} hy @param {number} tilt @param {number} x0 @param {number} x1 @param {number} [wide] @param {number} [shut] @returns {Warp} */
const bite = (hx, hy, tilt, x0, x1, wide = .24, shut = -.05) => (x, y, { open = 0 }) => { const w = ease(x0, x1, x), low = ease(-14, 14, y - hy - (x - hx) * tilt); return w ? spin(x, y, hx, hy, w * mix(mix(-shut * .4, -wide * .45, open), mix(shut, wide, open), low)) : [x, y]; };
/** Крылья анфас: машут вокруг плеч. @param {number} [cx] @param {number} [arm] плечо от середины @param {number} [cy] @param {number} [low] ниже этого уже хвост @param {number} [pow] @returns {Warp} */
const wings = (cx = 256, arm = 74, cy = 215, low = 330, pow = .62) => (x, y, { flap = 0 }) => { const s = x < cx ? -1 : 1, w = ease(arm - 8, arm + 96, Math.abs(x - cx)) * (1 - ease(low, low + 50, y)); return w ? spin(x, y, cx + s * arm, cy, s * flap * pow * w) : [x, y]; };
/** Крылья в стороны, тело посередине: концы ходят вверх и вниз. @param {number} cx @param {number} W @param {number} [A] @returns {Warp} */
const arch = (cx, W, A = 90) => (x, y, { flap = 0 }) => [x, y + flap * A * Math.min(1.4, ((x - cx) / W) ** 2)];
/** Ноги шагают: ниже y0 каждая качается в свой черёд. @param {number} y0 @param {number} y1 @param {number} [A] @param {number} [step] через сколько точек следующая нога @returns {Warp} */
const legs = (y0, y1, A = 34, step = 130) => (x, y, { run = 0, ph = 0 }) => [x + run * A * Math.sin(ph + x / step * Math.PI) * ease(y0, y1, y), y];
/** Голова кивает вокруг шеи: доля поворота where(x, y). @param {number} cx @param {number} cy @param {(x: number, y: number) => number} where @returns {Warp} */
const nods = (cx, cy, where) => (x, y, { nod = 0 }) => { const w = where(x, y); return w ? spin(x, y, cx, cy, nod * w) : [x, y]; };
/** Волна бежит по телу: up — тело стоит (качает вбок), иначе лежит (качает вверх и вниз); from…to — откуда докуда она растёт. @param {boolean} up @param {number} from @param {number} to @param {number} [A] @param {number} [len] @returns {Warp} */
const wave = (up, from, to, A = 20, len = 70) => (x, y, { coil = 0, ph = 0 }) => { const v = up ? y : x, d = coil * A * Math.sin(v / len - ph) * (from === to ? 1 : clamp((v - from) / (to - from))); return up ? [x + d, y] : [x, y + d]; };
/** Поворачиваются отдельные контуры, вокруг своей точки каждый: [номер, x, y, на сколько при open = 1]. @param {[number, number, number, number][]} l @returns {Warp} */
const parts = (l) => (x, y, { open = 0 }, line) => { const p = l.find((q) => q[0] === line); return p ? spin(x, y, p[1], p[2], p[3] * open) : [x, y]; };
/** Личина юголота: нижняя губа уходит вниз, и зубы расходятся. @type {Warp} */
const GRIN = (x, y, { open = 0 }) => [x, y + mix(-34, 40, open) * ease(318, 352, y)];
/** Несколько изгибов подряд. @param {...Warp} l @returns {Warp} */
const many = (...l) => (x, y, b, line) => { let p = /** @type {P} */ ([x, y]); for (const f of l) p = f(p[0], p[1], b, line); return p; };
/** Выше y. @param {number} a @param {number} b */
const upper = (a, b) => (/** @type {number} */ _x, /** @type {number} */ y) => 1 - ease(a, b, y);
/** Правее x. @param {number} a @param {number} b */
const ahead = (a, b) => (/** @type {number} */ x) => ease(a, b, x);

/** @type {Record<string, Sign>} */
export const SIGNS = {
  // первые восемь — из пробы, одобрены
  'bear-face': { rgb: '240, 222, 190', eyes: [[195, 206], [316, 206]], bend: (x, y, b, line) => (line === 1 ? muzzle(306, 440, 110, .74) : muzzle(330, 450, 175, .1))(x, y, b, line) },
  'eagle-emblem': { rgb: '190, 222, 255', bend: wings() },
  pegasus: { rgb: '255, 226, 160', eyes: [[409, 117]], bend: many((x, y, { flap = 0 }, line) => (line ? [x, y] : spin(x, y, 300, 350, -flap * .55 * (1 - ease(220, 335, x)))), (x, y, { nod = 0 }, line) => { const w = line ? 1 - ease(150, 330, y) : 0; return w ? spin(x, y, 330, 270, nod * w) : [x, y]; }) },
  'tiger-head': { rgb: '172, 236, 150', eyes: [[177, 229], [335, 229]], bend: muzzle(352, 470, 120, .2) },
  'wolf-head': { rgb: '200, 222, 248', eyes: [[297, 171]], bend: (x, y, { open = 0 }) => { const low = ease(226, 246, y) * ease(250, 380, x), up = (1 - ease(200, 222, y)) * ease(250, 380, x); return low ? spin(x, y, 300, 262, mix(-.09, .2, open) * low) : up ? spin(x, y, 300, 200, -.14 * open * up) : [x, y]; } },
  'deer-head': { rgb: '255, 216, 150', eyes: [[218, 358], [327, 358]] },
  owl: { rgb: '222, 200, 255', eyes: [[170, 142], [350, 142]] },
  feline: { rgb: '160, 234, 220', eyes: [[452, 152]], bend: many(legs(260, 440, 40, 150), nods(360, 190, ahead(330, 420))) },
  // звери с пастью
  badger: { eyes: [3, 4] }, 'bear-head': { eyes: [2], bend: jaw(300, 345, -.03) }, 'polar-bear': { eyes: [3, 4], bend: legs(300, 430, 30) }, 'hyena-head': { eyes: [5, 6], bend: muzzle(400, 480, 90, .1) }, 'fox-head': { eyes: [1, 2] }, fox: { bend: nods(280, 220, upper(150, 240)) }, lion: { eyes: [2], bend: jaw(330, 325, -.12) }, 'saber-toothed-cat-head': { eyes: [4], bend: jaw(235, 290, -.05, 1, .16) },
  dog: { left: true, eyes: [1], bend: many(legs(330, 470, 34), nods(170, 230, (x) => 1 - ease(130, 230, x))) }, 'sitting-dog': { bend: (x, y, { nod = 0, open = 0 }, line) => (line === 1 ? spin(x, y, 270, 150, nod - .3 * open) : [x, y]) }, leopard: { left: true, eyes: [4], bend: many(legs(370, 480, 34), nods(150, 260, (x) => 1 - ease(110, 200, x))) }, cat: { eyes: [2, 3], bend: nods(330, 230, upper(200, 250)) }, 'hollow-cat': { eyes: [3], bend: nods(140, 250, upper(190, 270)) },
  // копыта и тяжёлые
  bison: { eyes: [3], bend: many(legs(310, 410, 30), nods(330, 210, ahead(300, 390))) }, boar: { eyes: [3], bend: many(legs(320, 460, 30), nods(280, 260, ahead(270, 350))) }, stegosaurus: { eyes: [[457, 293]], bend: many(legs(350, 440, 30), nods(400, 300, ahead(380, 480))) }, ankylosaurus: { eyes: [[452, 294]], bend: many(legs(345, 420, 30), nods(410, 300, ahead(390, 480))) }, parasaurolophus: { left: true, eyes: [1], bend: many(legs(330, 480, 26), nods(400, 200, upper(150, 240))) }, 'buffalo-head': { eyes: [4] }, camel: { eyes: [2], bend: many(legs(290, 470, 30, 100), nods(340, 200, ahead(320, 400))) },
  cow: { bend: many(legs(290, 400, 26, 110), nods(350, 170, ahead(340, 420))) }, ox: { left: true, eyes: [1], bend: many(legs(380, 480, 24, 110), nods(150, 230, (x) => 1 - ease(110, 210, x))) }, 'water-buffalo': { left: true, eyes: [2], bend: many(legs(350, 470, 24, 110), nods(160, 190, (x) => 1 - ease(110, 200, x))) }, zebra: { left: true, eyes: [7], bend: many(legs(360, 480, 34), nods(170, 200, upper(110, 200))) }, horse: { left: true, eyes: [4], bend: many(legs(330, 470, 44), nods(150, 190, upper(120, 200))) }, 'horse-head': { eyes: [9], bend: many(nods(200, 400, upper(200, 420)), jaw(330, 330, .3, 1, .06)) }, donkey: { eyes: [2], bend: nods(160, 380, ahead(120, 280)) },
  deer: { bend: many(legs(290, 470, 40), nods(330, 200, upper(140, 210))) }, 'stag-head': {}, goat: { eyes: [7], bend: nods(200, 330, (x, y) => Math.max(ahead(150, 300)(x), upper(130, 210)(x, y))) }, 'ram-profile': { eyes: [8], bend: nods(230, 430, upper(330, 440)) }, sheep: { eyes: [7], bend: legs(320, 440, 22, 90) }, pig: { eyes: [6], bend: legs(320, 400, 22, 110) }, elephant: { eyes: [6], bend: many(legs(290, 430, 24, 120), nods(270, 170, ahead(250, 330))) }, mammoth: { eyes: [6], bend: many(legs(290, 440, 24, 120), nods(300, 150, ahead(290, 370))) }, 'rhinoceros-horn': { eyes: [3], bend: nods(60, 260, ahead(60, 220)) }, unicorn: { eyes: [5], bend: nods(140, 420, upper(230, 430)) },
  // мелкие
  rat: { eyes: [3], bend: nods(230, 160, upper(110, 180)) }, mouse: { bend: many(nods(330, 330, ahead(300, 360)), wave(true, 230, 0, 26, 60)) }, skunk: { left: true, eyes: [4], bend: many(legs(390, 470, 24, 110), nods(150, 280, (x) => 1 - ease(100, 190, x))) }, hamster: { eyes: [4, 5] }, rabbit: { eyes: [4], bend: nods(320, 220, (x, y) => upper(170, 230)(x, y) * ahead(150, 240)(x)) }, sloth: { eyes: [4] },
  gorilla: { bend: many(legs(330, 460, 26, 150), nods(330, 130, ahead(320, 370))) }, monkey: { eyes: [4, 5] },
  // птицы и летучие
  'barn-owl': { bend: nods(150, 220, upper(180, 250)) }, 'eagle-head': { eyes: [1], bend: jaw(330, 170, 0, 1, .1) }, 'hawk-emblem': { eyes: [5], bend: wings(250, 70, 230, 310, .5) }, 'egyptian-bird': { eyes: [5], bend: many(nods(340, 130, upper(100, 160)), arch(380, 420, -40)) }, vulture: { eyes: [1], bend: nods(320, 180, upper(130, 220)) }, raven: { eyes: [2], bend: nods(200, 150, upper(110, 200)) }, crow: { eyes: [1], bend: many(nods(330, 170, upper(120, 200)), legs(310, 400, 20, 80)) }, 'crow-dive': { bend: (x, y, { flap = 0 }) => { const d = (x + y - 500) * .7071, q = Math.min(1.3, ((x - y) / 300) ** 2); void d; return [x + flap * 34 * q, y + flap * 34 * q]; } },
  dove: { eyes: [2], bend: (x, y, { flap = 0 }, line) => (line === 1 ? spin(x, y, 290, 170, -flap * .5) : x < 170 && y < 380 ? spin(x, y, 250, 330, -flap * .3 * (1 - ease(90, 200, x))) : [x, y]) }, goose: { eyes: [4], bend: nods(330, 240, upper(150, 270)) }, swan: { eyes: [2], bend: nods(320, 260, (x, y) => upper(150, 260)(x, y) * ahead(260, 300)(x)) }, 'kiwi-bird': { eyes: [3], bend: many(nods(330, 180, ahead(320, 380)), legs(390, 470, 24, 80)) }, rooster: { eyes: [4], bend: nods(300, 260, (x, y) => upper(220, 290)(x, y) * ahead(250, 300)(x)) }, peacock: {},
  bat: { bend: wings(256, 40, 190, 420, .5) }, 'evil-bat': { bend: wings(256, 40, 130, 420, .34) }, pterodactylus: { bend: arch(270, 240, 80) }, wyvern: { eyes: [2], bend: many(wings(256, 60, 230, 380, .3), nods(205, 190, (x, y) => ease(170, 215, x) * (1 - ease(342, 356, x)) * (1 - ease(200, 240, y))), bite(262, 166, 0, 262, 300, .3, 0)) },
  // драконы
  'spiked-dragon-head': { eyes: [4], bend: many(bite(262, 284, .36, 290, 370), (x, y, { nod = 0 }, line) => spin(x, y, 170, 400, nod * (line === 0 || line === 3 || line === 4 ? 1 : 1 - ease(330, 490, y)))) }, 'dragon-head': { eyes: [4], bend: many(bite(285, 270, .75, 300, 380, .3, 0), (x, y, { nod = 0 }, line) => spin(x, y, 130, 340, nod * (line ? 1 : Math.max(1 - ease(230, 470, y), ease(245, 300, x))))) },
  'drakkar-dragon': { eyes: [4], bend: many(bite(285, 230, .3, 300, 380, .16, -.12), (x, y, { nod = 0 }, line) => spin(x, y, 150, 390, nod * (line === 0 ? 1 - ease(300, 480, y) : line === 3 ? 0 : 1))) }, 'griffin-symbol': { eyes: [2], bend: (x, y, { flap = 0 }, line) => (line === 1 || (x < 240 && y < 250) ? spin(x, y, 210, 270, -flap * .3 * (line === 1 ? 1 : 1 - ease(150, 250, y))) : [x, y]) },
  bee: { eyes: [2], bend: (x, y, { flap = 0 }) => { const w = (1 - ease(200, 262, y)) * (1 - ease(290, 330, x)); return w ? spin(x, y, 290, 260, flap * .35 * w) : [x, y]; } }, dragonfly: { bend: parts([[1, 250, 270, .3], [2, 250, 230, -.3], [3, 250, 230, -.3], [4, 250, 270, .3]]) }, fly: { eyes: [8, 9], bend: (x, y, { flap = 0 }, line) => (line === 0 || line === 1 ? spin(x, y, 256, 190, (x < 256 ? 1 : -1) * .2 * (1 + flap)) : [x, y]) }, mosquito: { bend: (x, y, { flap = 0 }) => { const w = 1 - ease(110, 190, y); return w ? spin(x, y, 230, 180, flap * .3 * w) : [x, y]; } }, 'scarab-beetle': { bend: legs(0, 1, 8, 60) },
  // чешуя, раковины, лапки
  snake: { eyes: [1], bend: wave(true, 0, 0, 16, 70) }, 'snake-spiral': { eyes: [1], bend: many(nods(380, 70, (x, y) => ahead(330, 400)(x) * upper(110, 150)(x, y)), wave(true, 0, 0, 8, 60)) }, rattlesnake: { eyes: [7], bend: many(nods(330, 290, (x, y) => upper(230, 300)(x, y) * (1 - ease(360, 400, x))), (x, y, { coil = 0, ph = 0 }) => (x > 390 && y < 340 ? [x + coil * 9 * Math.sin(ph * 5) * (1 - ease(160, 340, y)), y] : [x, y])) }, 'sand-snake': { eyes: [1], bend: wave(true, 0, 0, 18, 80) }, eel: { eyes: [4], bend: wave(true, 0, 0, 18, 80) },
  'sea-serpent': { eyes: [1], bend: many(jaw(300, 170, .7, 1, .22), nods(140, 330, upper(200, 380))) }, 'sea-dragon': { eyes: [1], bend: nods(260, 170, (x, y) => ahead(230, 300)(x) * upper(200, 250)(x, y)) }, 'croc-jaws': { bend: jaw(110, 240, .06, 1, .16) }, gecko: { bend: many(wave(true, 0, 0, 16, 90), legs(0, 1, 8, 90)) }, 'chameleon-glyph': { eyes: [5], bend: nods(180, 240, upper(210, 260)) }, tortoise: { eyes: [14], bend: many(legs(350, 390, 20, 120), (x, y, { nod = 0 }) => (x > 385 ? [x - 60 * Math.max(0, nod), y] : [x, y])) }, turtle: { bend: (x, y, { flap = 0 }) => { const s = x < 256 ? -1 : 1, w = ease(110, 190, Math.abs(x - 256)); return w ? spin(x, y, 256 + s * 110, 230, s * flap * .4 * w) : [x, y]; } },
  frog: { eyes: [4, 5] }, toad: { eyes: [1], bend: jaw(330, 230, -.1, 1, .05) }, snail: { bend: nods(420, 330, (x, y) => ahead(360, 420)(x) * upper(200, 330)(x, y)) }, caterpillar: { bend: wave(false, 0, 0, 16, 50) }, centipede: { bend: wave(true, 0, 0, 12, 40) }, crab: { eyes: [3, 4], bend: parts([[1, 60, 330, -.16], [2, 450, 330, .16]]) }, lobster: { eyes: [1, 2], bend: (x, y, { open = 0 }) => { const s = x < 235 ? -1 : 1, w = 1 - ease(190, 260, y); return w && Math.abs(x - 235) > 70 ? spin(x, y, 235 + s * 100, 250, s * .22 * open * w) : [x, y]; } }, shrimp: { eyes: [11], bend: wave(true, 200, 480, 22, 90) }, scorpion: { bend: (x, y, { open = 0 }) => { const w = 1 - ease(190, 250, y - (x < 120 ? 60 : 0)); return w ? spin(x, y, 110, 220, .3 * open * w) : [x, y]; } },
  'spider-alt': { eyes: [12, 13], bend: legs(0, 1, 10, 60) }, 'angular-spider': { eyes: [9, 10], bend: legs(0, 1, 10, 60) }, 'hanging-spider': { eyes: [1, 2], bend: legs(0, 1, 10, 60) },
  // вода
  // стихии, исчадия, нежить и прочие
  whirlwind: { bend: wave(true, 480, 40, 26, 90) }, tornado: { bend: wave(true, 480, 40, 28, 80) }, 'big-wave': { bend: wave(false, 0, 500, 16, 90) }, djinn: { bend: wave(true, 220, 500, 26, 80) }, ghost: { bend: wave(true, 200, 500, 18, 70) }, spectre: { bend: wave(true, 200, 500, 20, 70) }, haunting: { bend: wave(true, 220, 500, 18, 70) }, slime: { bend: wave(true, 260, 500, 12, 60) }, 'tentacles-skull': { bend: wave(true, 280, 500, 22, 60) }, 'small-fire': { bend: wave(true, 420, 20, 22, 90) },
  'angel-wings': { bend: wings(256, 50, 330, 512, .34) }, gargoyle: { bend: wings(256, 90, 210, 330, .4) }, 'toad-teeth': { bend: muzzle(260, 420, 170, .14) }, 'fanged-skull': { bend: muzzle(330, 440, 90, .1) }, 'orc-head': { bend: muzzle(340, 440, 100, .08) }, 'horned-reptile': { bend: muzzle(350, 470, 80, .08) }, 'golem-head': { bend: muzzle(330, 440, 160, .08) }, lizardman: { bend: muzzle(270, 430, 130, .12) },
  // феи
  hound: { eyes: [2], bend: jaw(130, 320, 0, 1, .16) }, 'lynx-head': { eyes: [[182, 272], [328, 272]], bend: muzzle(390, 450, 110, .1) }, penguin: { eyes: [3], bend: nods(260, 160, upper(110, 180)) },
  fairy: { bend: wings(240, 40, 290, 380, .4) }, 'fairy-wings': { bend: wings(256, 20, 256, 512, .3) }, 'open-book': { bend: arch(256, 240, 60) }, imp: { bend: wings(270, 50, 240, 330, .4) }, 'wing-cloak': { bend: wings(256, 30, 140, 470, .3) },
  goblin: { eyes: [4, 5], bend: muzzle(300, 400, 110, .14) }, 'goblin-head': { eyes: [18, 19], bend: muzzle(290, 380, 90, .1) }, 'imp-laugh': { eyes: [2, 3], bend: muzzle(300, 440, 100, .14) }, 'spark-spirit': { eyes: [2, 3], bend: muzzle(340, 440, 100, .12) }, 'gooey-daemon': { eyes: [2, 3], bend: wave(true, 210, 480, 16, 60) }, 'devil-mask': { bend: muzzle(360, 460, 90, .1) },
  'witch-face': { bend: nods(250, 230, upper(200, 260)) }, 'jester-hat': { bend: wave(true, 330, 30, 18, 90) }, beech: { bend: wave(true, 380, 30, 14, 110) }, 'vine-leaf': { bend: wave(true, 200, 500, 20, 90) }, lotus: { bend: wave(true, 420, 60, 12, 110) }, mermaid: { bend: wave(true, 240, 500, 22, 80) }, torch: { bend: (x, y, { coil = 0, ph = 0 }, line) => (line ? [x, y] : [x + 12 * Math.max(.4, coil) * Math.sin(y / 40 - ph), y]) }, 'dandelion-flower': { bend: (x, y, { open = 0, flap = 0 }) => { const d = Math.hypot(x - 256, y - 256), w = ease(60, 240, d) * (.16 * open + .05 * flap); return [x + (x - 256) * w, y + (y - 256) * w]; } },
  orca: { eyes: [[446, 196]], bend: wave(true, 200, 500, 34, 110) }, dolphin: { eyes: [1], bend: wave(true, 200, 500, 34, 110) }, 'reef-shark': { eyes: [1], bend: wave(false, 330, 0, 34, 80) }, 'shark-jaws': { bend: (x, y, { open = 0 }) => [x + (x - 255) * .1 * open * ease(150, 330, y), y + (y > 300 && Math.abs(x - 255) < 150 ? 1 : 0) * 26 * (open - .4)] }, 'sperm-whale': { eyes: [1], bend: wave(false, 260, 0, 34, 90) }, seal: { eyes: [2], bend: many(nods(330, 330, upper(200, 340)), wave(false, 150, 0, 24, 70)) }, piranha: { eyes: [], bend: many(jaw(280, 320, 0, 1, .14), wave(false, 150, 0, 24, 60)) }, flatfish: { eyes: [5], bend: wave(false, 220, 0, 22, 60) }, 'tropical-fish': { eyes: [5], bend: wave(false, 220, 0, 24, 60) }, seahorse: { eyes: [3], bend: wave(true, 150, 480, 18, 70) }, octopus: { eyes: [1, 2], bend: (x, y, { coil = 0, ph = 0 }) => { const d = Math.hypot(x - 230, y - 240), w = ease(110, 230, d) * coil * 16; return [x + w * Math.sin(d / 40 - ph), y + w * Math.cos(d / 46 - ph)]; } }, 'walrus-head': { eyes: [7, 8] },
  // дух исчадия: у демона каждый нижний клык отдельно, у дьявола крылья и зубы, у юголота пасть; ухмылка юголота живёт и без личины
  'sharped-teeth-skull': { eyes: [[178, 172], [342, 172]], bend: (x, y, { open = 0 }, line) => (line > 3 ? [x + (x - 261) * .06 * open, y + mix(-12, 74, open)] : [x, y - 16 * open]) },
  'fiend-wings': { eyes: [[222, 300], [290, 300]], bend: many((x, y, { open = 0 }, line) => (line > 3 ? [x, y + 34 * open] : [x, y]), wings(256, 78, 235, 372, .46)) },
  'trap-mask': { eyes: [[176, 160], [338, 160]], bend: GRIN }, 'trap-grin': { bend: GRIN },
  // ящеры
  'dinosaur-rex': { eyes: [1], bend: many(jaw(215, 270, -.02, 1, .16), nods(110, 400, upper(330, 420))) }, 't-rex': { left: true, eyes: [1], bend: many(legs(390, 470, 30, 140), nods(160, 230, upper(170, 260))) }, velociraptor: { eyes: [4], bend: many(nods(340, 200, (x, y) => ahead(320, 370)(x) * upper(190, 240)(x, y)), legs(330, 440, 40, 160)) }, 'triceratops-head': { eyes: [5], bend: nods(80, 430, (x, y) => Math.max(ahead(60, 220)(x), upper(320, 470)(x, y))) }, diplodocus: { bend: many(legs(340, 460, 26, 120), nods(370, 280, upper(170, 320))) },
};

/** @typedef {{lines: {p: P[], L: number[]}[], box: {x: number, y: number, w: number, h: number}, len: number, stars: P[], links: [number, number][]}} Shape */
/** @type {Map<string, Shape>} */
const SHAPES = new Map();
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** Площадь контура со знаком: в какую сторону он обойдён. @param {P[]} p */
const area = (p) => p.reduce((a, [x, y], i) => { const [X, Y] = p[(i + 1) % p.length]; return a + x * Y - X * y; }, 0);
/** Числа из записи star-lines.js: по два знака на число, начало отсчёта −100. @param {string} s @returns {P[]} */
const unpack = (s) => Array.from({ length: s.length / 4 }, (_, i) => { const n = (/** @type {number} */ j) => AZ.indexOf(s[i * 4 + j]) * 64 + AZ.indexOf(s[i * 4 + j + 1]) - 100; return /** @type {P} */ ([n(0), n(2)]); });
/** Контуры точками через каждые 12: чтобы гнулись плавно. @param {string} id @returns {Shape} */
function shape(id) {
  const has = SHAPES.get(id); if (has) return has;
  let l = 1e9, t = 1e9, r = 0, b = 0, len = 0;
  const [body, sky, web] = LINES[id].split(';'), lines = body.split('|').map((s) => {
    const raw = unpack(s), p = /** @type {P[]} */ ([]), L = [0];
    raw.push(raw[0]);
    raw.forEach(([x, y], i) => { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); if (!i) { p.push([x, y]); return; } const [u, v] = raw[i - 1], d = Math.hypot(x - u, y - v), m = Math.max(1, Math.round(d / 12)); for (let j = 1; j <= m; j++) { p.push([mix(u, x, j / m), mix(v, y, j / m)]); L.push(L[L.length - 1] + d / m); } });
    len += L[L.length - 1]; return { p, L };
  });
  const out = { lines, box: { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t }, len, stars: unpack(sky), links: Array.from({ length: web.length / 2 }, (_, i) => /** @type {[number, number]} */ ([AZ.indexOf(web[i * 2]), AZ.indexOf(web[i * 2 + 1])])) }; SHAPES.set(id, out); return out;
}

/** Звезда с четырьмя лучами. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a */
export function ray(g, x, y, r, a) { if (a <= 0 || r <= .2) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? r * .13 : i % 4 ? r * .62 : r, c = i * Math.PI / 4; g.lineTo(Math.sin(c) * R, -Math.cos(c) * R); } g.closePath(); g.fill(); g.restore(); }

/** Знак зверя: size — рост большей стороны в точках, f = −1 — смотрит влево, как бы ни был нарисован сам силуэт. @param {string} id @param {number} size @param {{f?: number, rgb?: string, k?: number}} [o] */
export function sign(id, size, { f: look = 1, rgb, k = 1 } = {}) {
  const f = SIGNS[id]?.left ? -look : look;
  const S = SIGNS[id] || {}, { lines, box, stars, links } = shape(id), s = size / Math.max(box.w, box.h), C = rgb || S.rgb || '226, 236, 250', eyes = (S.eyes || []).map((e) => { if (Array.isArray(e)) return e; const p = lines[e]?.p; return /** @type {P} */ (p ? [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length] : [0, 0]); }), still = (/** @type {number} */ x, /** @type {number} */ y) => /** @type {P} */ ([x, y]), warp = S.bend || still;
  /** Точка знака на листе. @param {P} p @param {Pose} o @param {number} [line] @returns {P} */
  const at = ([x, y], o, line = 0) => { const [u, v] = warp(x, y, o, line), a = (u - box.x) * s * f * (o.z ?? 1) * (o.sx ?? 1), b = (v - box.y) * s * (o.z ?? 1) * (o.sy ?? 1), c = Math.cos((o.turn || 0) * f), d = Math.sin((o.turn || 0) * f); return [o.x + a * c - b * d, o.y + a * d + b * c]; };
  /** Чей это контур: звёзды крыла едут вместе с крылом. @param {P} p */
  const own = ([x, y]) => { let best = 1e9, n = 1; lines.forEach((l, i) => { for (const q of l.p) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; n = i; } } }); return n; };
  const homes = stars.map(own), W = box.w * s, H = box.h * s;
  // звезда загорается, когда до неё дошло перо: какая доля линии к этому мигу нарисована
  const when = stars.map(([x, y], n) => { const { p, L } = lines[homes[n]]; let best = 1e9, q = 0; p.forEach((v, i) => { const d = Math.hypot(v[0] - x, v[1] - y); if (d < best) { best = d; q = L[i] / L[L.length - 1]; } }); return best > 26 ? .9 : homes[n] ? .3 + .7 * q : q; });
  return {
    id, W, H, rgb: C, at,
    /** Звёзды на листе. @param {Pose} o */
    stars: (o) => stars.map((p, i) => at(p, o, homes[i])),
    /** Место на линии, где сейчас перо самого длинного контура. @param {number} q @param {Pose} o */
    tip(q, o) { const { p, L } = lines[0], d = q * L[L.length - 1], i = Math.max(0, L.findIndex((v) => v >= d)); return at(p[i], o, 0); },
    /** Крошки вдоль всей линии. @param {number} n @param {Pose} o @returns {P[]} */
    crumbs(n, o) { const all = lines.flatMap((l, i) => l.p.map((p) => /** @type {[P, number]} */ ([p, i]))); return Array.from({ length: n }, (_, i) => { const [p, l] = all[Math.floor((i + rnd(0, 1)) * all.length / n) % all.length]; return at(p, o, l); }); },
    /** Иглы, капли, язычки сидят на линии: n мест, у каждого q — когда до него дошло перо, at(поза) — где оно и куда торчит. @param {number} n */
    pins(n) {
      const all = lines.flatMap((l, i) => l.p.map((p, j) => ({ p, i, j }))), step = all.length / n;
      return Array.from({ length: n }, (_, m) => { const { p, i, j } = all[Math.floor((m + .5) * step) % all.length], l = lines[i], q = l.L[j] / l.L[l.L.length - 1], a = l.p[(j + l.p.length - 2) % (l.p.length - 1)], b = l.p[(j + 1) % (l.p.length - 1)], nx = b[1] - a[1], ny = a[0] - b[0], d = Math.hypot(nx, ny) || 1, turned = area(l.p) < 0 ? -1 : 1;
        return { q: i ? .3 + .7 * q : q, at: (/** @type {Pose} */ o) => { const [x, y] = at(p, o, i), [X, Y] = at([p[0] + nx / d * 10 * turned, p[1] + ny / d * 10 * turned], o, i); return { x, y, a: Math.atan2(Y - y, X - x) }; } }; });
    },
    /** Нарисовать. @param {G} g @param {Pose} o */
    draw(g, o) {
      const a = o.a ?? 1, line = o.line ?? 1, fill = o.fill ?? 1, link = o.link ?? 1, sky = o.sky ?? 1, z = Math.min(1.25, o.z ?? 1); if (a <= 0) return;
      const pts = lines.map((l, i) => l.p.map((p) => at(p, o, i)));
      g.save(); g.globalAlpha *= a; g.lineJoin = g.lineCap = 'round';
      if (fill > 0) { const y0 = o.y - H / 2 * z, d = g.createLinearGradient(0, y0, 0, y0 + H * z); d.addColorStop(0, `rgba(${C}, ${.25 * fill})`); d.addColorStop(.5, `rgba(${C}, ${.13 * fill})`); d.addColorStop(1, `rgba(${C}, ${.04 * fill})`); g.beginPath(); for (const l of pts) { l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); } g.fillStyle = d; g.fill('evenodd'); }
      const u = k * (.55 + .45 * z);
      // отлит из света: тело залито, по краю рельеф, как у чеканного герба: свет сверху слева, тень снизу справа
      if (o.solid) {
        const y0 = o.y - H / 2 * z, d = g.createLinearGradient(0, y0, 0, y0 + H * z); d.addColorStop(0, `rgba(255, 252, 238, ${.88 * o.solid})`); d.addColorStop(.42, `rgba(${C}, ${.8 * o.solid})`); d.addColorStop(1, `rgba(${C}, ${.5 * o.solid})`);
        const body = new Path2D(); for (const l of pts) { l.forEach(([x, y], i) => (i ? body.lineTo(x, y) : body.moveTo(x, y))); body.closePath(); }
        g.fillStyle = d; g.fill(body, 'evenodd'); g.save(); g.clip(body, 'evenodd'); g.lineJoin = 'round';
        for (const [n, c, a] of /** @type {[number, string, number][]} */ ([[-1, '40, 16, 6', .045], [1, '255, 255, 246', .08]])) for (const m of [12, 10, 8, 6.2, 4.6, 3.2, 2]) { g.save(); g.translate(n * m * .5 * u, n * m * .62 * u); g.strokeStyle = `rgba(${c}, ${a * o.solid})`; g.lineWidth = m * 1.5 * u; g.stroke(body); g.restore(); }
        g.restore();
      }
      const path = () => { g.beginPath(); pts.forEach((l, i) => { const { L } = lines[i], q = line >= 1 ? 1 : clamp((line - (i ? .3 : 0)) / (i ? .7 : 1)), d = q * L[L.length - 1]; if (q <= 0) return; for (let j = 0; j < l.length; j++) { if (L[j] > d) { const u = (d - L[j - 1]) / (L[j] - L[j - 1]); g.lineTo(mix(l[j - 1][0], l[j][0], u), mix(l[j - 1][1], l[j][1], u)); break; } if (j) g.lineTo(l[j][0], l[j][1]); else g.moveTo(l[j][0], l[j][1]); } }); };
      const c = o.crack || 0;
      // треснула: линия рвётся на куски, просветы растут
      if (c > 0) { const d = Math.max(4, 22 - 14 * c) * u; g.setLineDash([d, d * c * 1.5]); g.lineCap = 'butt'; }
      coat(g, path, [[11 * u, `rgba(${C}, .1)`], [5.4 * u, `rgba(${C}, .26)`], [1.9 * u, 'rgba(250, 253, 255, .96)']]); g.setLineDash([]);
      const st = stars.map((p, i) => at(p, o, homes[i]));
      if (link > 0) { g.beginPath(); links.forEach(([p, q], i) => { const v = clamp(link * links.length - i); if (v <= 0) return; const [x, y] = st[p], [X, Y] = st[q]; g.moveTo(x, y); g.lineTo(mix(x, X, v), mix(y, Y, v)); }); g.strokeStyle = `rgba(${C}, .8)`; g.lineWidth = 1.2 * u; g.stroke(); }
      st.forEach(([x, y], i) => { const u0 = (sky * 1.12 - when[i]) / .12, v = clamp(u0 * 3), fresh = Math.sin(clamp(u0) * Math.PI); if (v <= 0) return; const R = (2.1 + (i % 3 ? 0 : .9)) * u; g.fillStyle = `rgba(${C}, .3)`; g.beginPath(); g.arc(x, y, R * 2.3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R * (.7 + .3 * v), 0, 7); g.fill(); ray(g, x, y, (i % 3 ? 7 : 11) * u + 13 * u * fresh, .55 + .45 * fresh); });
      if (o.eyes) for (const p of eyes) { const [x, y] = at(p, o, own(p)); ray(g, x, y, 30 * u * o.eyes, o.eyes); }
      g.restore();
    },
  };
}

/**
 * Знак рождается: лист чуть гаснет, край плитки распускается, нитка идёт рисовать зверя, на поворотах загораются звёзды, потом созвездие внутри.
 * @param {import('./holds/world.js').World} w @param {ReturnType<typeof import('./parts/trace.js').visit>} V @param {ReturnType<typeof sign>} Z
 * @param {{T: number, dt?: number, end: number, pose: (t: number) => Pose, trail?: [number, number]}} o pose — где он и что делает; trail — когда за ним тянется след
 */
export function born(w, V, Z, { T, dt = 900, end, pose, trail }) {
  const { F, lo, hi: g, me, k } = w, D = T + 180, DONE = D + dt;
  V.show(T, DONE, (_, t) => { const a = both(part(t, T, T + 120)), q = part(t, D, DONE - 80); V.on(me, t, () => { const l = me.w * 2 + me.h * 2; lo.globalAlpha = a * (1 - part(q, .85, 1)); lo.setLineDash([l * (1 - q), l]); lo.lineDashOffset = 0; coat(lo, () => { lo.beginPath(); lo.roundRect(-me.w / 2 - 1, -me.h / 2 - 1, me.w + 2, me.h + 2, 10); }, [[8, `rgba(${Z.rgb}, .2)`], [4, `rgba(${Z.rgb}, .5)`], [1.8, '#ffffff']]); lo.setLineDash([]); }, false, lo); });
  // нитка от плитки к перу
  V.show(D - 60, D + 260, (_, t) => { const q = part(t, D - 60, D + 60), e = part(t, D + 60, D + 260), [x, y] = Z.tip(0, pose(D)), X = me.x - me.w * .42, Y = me.t, cx = mix(X, x, .5) - 40 * k, cy = Math.min(Y, y) - 20 * k, at = (/** @type {number} */ u) => [mix(mix(X, cx, u), mix(cx, x, u), u), mix(mix(Y, cy, u), mix(cy, y, u), u)]; coat(g, () => { g.beginPath(); for (let i = 0; i <= 14; i++) { const [a, b] = at(mix(e, q, i / 14)); g.lineTo(a, b); } }, [[6, `rgba(${Z.rgb}, .24)`], [1.8, '#ffffff']]); });
  V.show(D, end, (_, t) => {
    const o = pose(t), q = part(t, D, DONE), line = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2;
    F.light(lo, o.x, o.y, Math.max(Z.W, Z.H) * .72 * (o.z ?? 1), .2 * part(t, D, DONE) * (o.a ?? 1), Z.rgb);
    if (trail && t > trail[0]) for (const b of [150, 100, 50]) if (t - b > trail[0]) { const p = pose(Math.min(t - b, trail[1])); Z.draw(g, { ...p, a: (p.a ?? 1) * (.34 - b / 600) * (1 - part(t, trail[1], end)), fill: 0, link: 0, sky: 0 }); }
    Z.draw(g, { line, sky: line, link: both(part(t, DONE - 60, DONE + 320)), fill: out(part(t, DONE - 120, DONE + 200)), ...o });
    if (t < DONE) { const [x, y] = Z.tip(line, o); ray(g, x, y, 15 * k, 1); F.light(g, x, y, 20 * k, .8, Z.rgb); if (often(.9)) F.spark(x, y, rnd(-60, 60), rnd(-60, 30), 'ice', { life: rnd(.25, .5), fall: 120, ramp: [[.4, '#ffffff'], [1, `rgb(${Z.rgb})`]] }); }
  });
  return DONE;
}
/** Лист гаснет, чтобы линию было видно, и загорается обратно. @param {import('./holds/world.js').World} w @param {ReturnType<typeof import('./parts/trace.js').visit>} V @param {number} T @param {number} end @param {number} [deep] */
export const dusk = (w, V, T, end, deep = .5) => V.show(T, end, (_, t) => { const { lo, view: v } = w; lo.globalAlpha = deep * both(part(t, T, T + 380)) * (1 - both(part(t, end - 420, end))); lo.fillStyle = '#0a0e16'; lo.fillRect(v.l, v.t, v.w, v.h); });
/** Линия осыпалась звёздной крошкой. @param {import('./holds/world.js').World} w @param {ReturnType<typeof sign>} Z @param {Pose} o @param {{n?: number, up?: number, blow?: number}} [q] */
export function shed({ F, k }, Z, o, { n = 110, up = 60, blow = 120 } = {}) { for (const [x, y] of Z.crumbs(n, o)) { const d = Math.hypot(x - o.x, y - o.y) || 1, s = rnd(.2, 1) * blow; F.dot('s', x, y, (x - o.x) / d * s, (y - o.y) / d * s - rnd(0, up), { ramp: [[.35, '#ffffff'], [1, `rgb(${Z.rgb})`]], r: rnd(.7, 1.9) * k, life: rnd(.45, 1), fall: 260, drag: 1.4 }); } }
