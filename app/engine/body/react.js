// @ts-check
// ТАБЛИЦА РЕАКЦИЙ: общий ответ живой панели на 13 видов урона D&D (план 4.2–4.3, тред B3).
//
// Материал один, универсальный (решение Алексея 2026-12-02). Поэтому строк две:
// «тело» (панель, карточка, фишка, шапка, вкладки) и «кубик». Столбцов тринадцать.
// Таблица — только данные: числа, имена рисунков и цвета. Как это двигается,
// считает мир (forces.js, world.js); как это выглядит, рисует paint.js.
// Второй материал (платное украшение «на потом») — вторая такая таблица.
//
// Правила таблицы:
//  — у каждого вида свой ответ: ни один не делит движение и рисунок с другим
//    (это проверяет tests/body/react.test.js);
//  — только светлое (завет 5): все цвета светлые, остывание — это угасание;
//  — это ОБЩИЙ ответ, которым приложение живёт до этапа G. Авторские эффекты
//    заклинаний рисуются отдельно и зовут те же воздействия мира.

/** @typedef {[number, number, number]} RGB */

/**
 * Что делает удар этого вида с телами (движение). Множители к обычному удару B1.
 * @typedef {object} BodyMove
 * @property {'hit'|'cut'} act          главное воздействие: удар в точку или разрез линией
 * @property {import('./forces.js').Feel} [feel]  характер удара
 * @property {{delay: number, ms: number, min: number, crack: number}} [lock]  сковать (холод): через delay мс на ms мс, потом «хруст» силой crack
 * @property {{f?: number, z?: number, ms: number, min: number}} [tune]  перенастроить пружину: f частота, z затухание
 * @property {{n: number, gap: number, amp: number, min: number}} [shake]  дрожь: n мелких толчков через gap мс
 * @property {{n: number, gap: number, amp: number, min: number}} [sway]   покачивание: n раз туда-обратно, медленно
 * @property {{amp: number, min: number}} [drift]   плывёт вбок и разворачивается (психическая)
 * @property {{delay: number, s: number, y?: number, tx?: number, min: number}} [settle]  второй, медленный толчок после удара: s проминание (<0 распирает), y вниз, tx клонится
 * @property {boolean} [sideOnly]  толчок без проминания и наклона (силовое поле: «плоская стена»)
 */

/**
 * Что остаётся на теле (покрытие) и что вылетает (частицы, дуги, лучи).
 * @typedef {object} BodyLook
 * @property {string|null} coat     рисунок покрытия (paint.js), null — без следа
 * @property {number} min           с какой доли силы тело получает покрытие (1 — только тело под ударом)
 * @property {number} life          сколько живёт покрытие до полного угасания, мс
 * @property {number} grow          за сколько оно ложится (ползёт), мс
 * @property {string[]} burst       что вылетает в точке удара (paint.js, SPRITES)
 */

/**
 * Ответ кубика: как он двигается (подскок, скольжение) и что ложится на грани.
 * Грань от этого НИКОГДА не меняется (завет 14).
 * @typedef {object} DieReact
 * @property {{up: number, slide: number, spin: number, sway: number, shake?: number, stiff?: boolean, flat?: boolean, float?: boolean}} move
 *   up — подскок, slide — отъезд, spin — поворот вокруг вертикали, sway — качание,
 *   shake — сколько раз дрогнуть, stiff — сковало (не подпрыгивает), flat — едет ровно без кувырка,
 *   float — подплывает мягко (лёгкая тяжесть)
 * @property {{ch: string, amount: number, life: number}|null} coat
 *   канал покрытия на гранях (draw.js): heat, ice, acid, poi, necro, rad, elec; life 0 — держится до следующего броска
 * @property {string[]} around      что рисуется вокруг кубика (paint.js, SPRITES)
 */

/**
 * @typedef {object} DamageKind
 * @property {string} id
 * @property {string} name           полное имя (на экране без сокращений)
 * @property {string} say            что видно, простыми словами (для стенда и справки)
 * @property {RGB} glow              главный цвет (светлый)
 * @property {RGB} core              самый яркий цвет (сердцевина, искра)
 * @property {BodyMove} move
 * @property {BodyLook} look
 * @property {DieReact} die
 */

/** Порядок на стенде и в справке: физические, стихии, особые. */
export const DAMAGE_ORDER = /** @type {const} */ ([
  'blunt',
  'pierce',
  'slash',
  'fire',
  'cold',
  'elec',
  'snd',
  'acid',
  'poi',
  'necro',
  'rad',
  'psy',
  'force',
]);

/** @type {Record<string, DamageKind>} */
export const DAMAGE = {
  // ── физические ──
  blunt: {
    id: 'blunt',
    name: 'Дробящий',
    say: 'тяжёлый тупой удар: панель проседает и колется, осколки взлетают и падают, волна идёт широко, пыль',
    glow: [236, 224, 198],
    core: [255, 248, 232],
    move: {
      act: 'hit',
      feel: { imp: 1.35, reach: 1.7, neigh: 1.1, wave: 0.72, spin: 0.45, tilt: 1.35, press: 2.2, sink: 1.5, jit: 0.6 },
      tune: { f: 0.82, z: 1.25, ms: 700, min: 0.25 },
    },
    look: { coat: 'dust', min: 0.45, life: 1500, grow: 160, burst: ['quakeRing', 'chips', 'rubble', 'dustPuff'] },
    die: { move: { up: 2.0, slide: 0.35, spin: 0.3, sway: 1.0 }, coat: null, around: ['dustPuff'] },
  },
  pierce: {
    id: 'pierce',
    name: 'Колющий',
    say: 'укол в точку: одно тело уходит вглубь, соседи почти не чувствуют',
    glow: [255, 240, 214],
    core: [255, 255, 246],
    move: {
      act: 'hit',
      feel: { imp: 1.15, reach: 0.32, neigh: 0.18, wave: 1.6, spin: 0.25, tilt: 1.9, press: 2.6, sink: 1.2, jit: 0.3 },
    },
    look: { coat: 'puncture', min: 1, life: 1300, grow: 70, burst: ['needle'] },
    die: { move: { up: 0.4, slide: 1.6, spin: 0.1, sway: 0.4 }, coat: null, around: [] },
  },
  slash: {
    id: 'slash',
    name: 'Рубящий',
    say: 'светлый росчерк через карточки: края расходятся и сходятся',
    glow: [255, 236, 206],
    core: [255, 252, 240],
    move: { act: 'cut', feel: { jit: 0.5 } },
    look: { coat: 'scratch', min: 0.999, life: 1700, grow: 90, burst: ['streak'] },
    die: { move: { up: 0.7, slide: 1.2, spin: 2.6, sway: 0.5 }, coat: null, around: [] },
  },

  // ── стихии ──
  fire: {
    id: 'fire',
    name: 'Огонь',
    say: 'жар: край тлеет и светится, искры летят вверх, тело распирает',
    glow: [255, 162, 74],
    core: [255, 226, 150],
    move: {
      act: 'hit',
      feel: { imp: 0.6, reach: 1.05, neigh: 0.8, wave: 1.0, spin: 0.35, tilt: 0.6, press: -0.9, sink: 0.6 },
      settle: { delay: 140, s: -0.55, y: -0.18, min: 0.35 },
    },
    look: { coat: 'ember', min: 0.5, life: 2300, grow: 260, burst: ['sparks'] },
    die: { move: { up: 0.9, slide: 0.3, spin: 0.6, sway: 0.5 }, coat: { ch: 'heat', amount: 1, life: 2600 }, around: ['embers', 'sparks'] },
  },
  cold: {
    id: 'cold',
    name: 'Холод',
    say: 'иней ползёт от точки, лёд сковывает тело, потом хруст',
    glow: [196, 230, 255],
    core: [244, 252, 255],
    move: {
      act: 'hit',
      feel: { imp: 0.75, reach: 0.95, neigh: 0.85, wave: 0.85, spin: 0.5, tilt: 0.9, press: 1.0, sink: 0.9 },
      lock: { delay: 75, ms: 380, min: 0.3, crack: 0.22 },
    },
    look: { coat: 'frost', min: 0.5, life: 2800, grow: 420, burst: [] },
    die: { move: { up: 0.15, slide: 0.15, spin: 0.1, sway: 0.15, stiff: true }, coat: { ch: 'ice', amount: 1, life: 0 }, around: ['frostBurst'] },
  },
  elec: {
    id: 'elec',
    name: 'Электричество',
    say: 'мелкая дрожь, дуги перескакивают между телами и бегут по рамке',
    glow: [166, 212, 255],
    core: [240, 248, 255],
    move: {
      act: 'hit',
      feel: { imp: 0.38, reach: 1.25, neigh: 0.9, wave: 3.2, spin: 0.3, tilt: 0.4, press: 0.5, sink: 0.4 },
      shake: { n: 9, gap: 34, amp: 0.12, min: 0.3 },
    },
    look: { coat: 'charge', min: 0.5, life: 900, grow: 40, burst: ['arcs'] },
    die: { move: { up: 0.25, slide: 0.1, spin: 0.2, sway: 0.2, shake: 8 }, coat: { ch: 'elec', amount: 1, life: 900 }, around: ['cage'] },
  },
  snd: {
    id: 'snd',
    name: 'Звук',
    say: 'волна расталкивает всё от точки, тела звенят, углы хлопают',
    glow: [214, 226, 255],
    core: [248, 250, 255],
    move: {
      act: 'hit',
      feel: { imp: 1.05, reach: 2.1, neigh: 1.15, wave: 1.45, spin: 0.7, tilt: 1.2, press: 0.6, sink: 0.7, corner: true },
      tune: { z: 0.28, ms: 1100, min: 0.12 },
    },
    look: { coat: 'chime', min: 0.5, life: 1400, grow: 0, burst: ['rings'] },
    die: { move: { up: 1.3, slide: 2.0, spin: 1.8, sway: 1.6 }, coat: null, around: [] },
  },
  acid: {
    id: 'acid',
    name: 'Кислота',
    say: 'кислота разъедает: от точки расползается пятно с шипящей светлой кромкой, брызги-оспинки, пар; тело вязнет и оседает',
    glow: [212, 255, 118],
    core: [244, 255, 214],
    move: {
      act: 'hit',
      feel: { imp: 0.5, reach: 0.8, neigh: 0.7, wave: 0.55, spin: 0.2, tilt: 0.5, press: 1.1, sink: 0.8 },
      tune: { f: 0.5, z: 1.5, ms: 1300, min: 0.3 },
      settle: { delay: 0, s: 0.55, y: 0.3, tx: -0.35, min: 0.45 },
    },
    look: { coat: 'acid', min: 0.5, life: 2500, grow: 700, burst: ['steam'] },
    die: { move: { up: 0.2, slide: 0.2, spin: 0.2, sway: 0.3 }, coat: { ch: 'acid', amount: 1, life: 2600 }, around: ['bubbles', 'steam'] },
  },
  poi: {
    id: 'poi',
    name: 'Яд',
    say: 'зелёная плёнка по краю, пузырьки, тело мутит и покачивает',
    glow: [136, 234, 136],
    core: [214, 255, 206],
    move: {
      act: 'hit',
      feel: { imp: 0.4, reach: 0.9, neigh: 0.75, wave: 0.8, spin: 0.3, tilt: 0.5, press: 0.6, sink: 0.6 },
      tune: { f: 0.6, z: 0.9, ms: 1700, min: 0.35 },
      sway: { n: 4, gap: 330, amp: 0.55, min: 0.35 },
    },
    look: { coat: 'film', min: 0.5, life: 2700, grow: 520, burst: [] },
    die: { move: { up: 0.25, slide: 0.15, spin: 0.2, sway: 2.2 }, coat: { ch: 'poi', amount: 1, life: 2800 }, around: ['bubbles'] },
  },

  // ── особые ──
  necro: {
    id: 'necro',
    name: 'Некротическая энергия',
    say: 'удар рвёт только ту плитку, по которой пришёлся (панель и соседи целы): от точки бегут трещины, до края — насквозь, материал расходится, в щелях мятная магма, у точки отваливаются кусочки, из щелей идёт могильный туман; потом трещины зашиваются, кусочки встают на место, туман перестаёт идти',
    glow: [104, 240, 184],
    core: [226, 255, 240],
    move: {
      act: 'hit',
      feel: { imp: 0.5, reach: 0.9, neigh: 0.7, wave: 0.6, spin: 0.25, tilt: 0.7, press: 1.4, sink: 0.7 },
      tune: { f: 0.48, z: 1.6, ms: 1600, min: 0.35 },
      settle: { delay: 0, s: 0.8, y: 0.12, tx: 0.45, min: 0.35 },
    },
    look: { coat: 'rift', min: 0.99, life: 2700, grow: 600, burst: ['riftFog'] },
    die: { move: { up: 0.15, slide: 0.1, spin: 0.15, sway: 0.4 }, coat: { ch: 'necro', amount: 1, life: 2800 }, around: [] },
  },
  rad: {
    id: 'rad',
    name: 'Излучение',
    say: 'свет бьёт изнутри тела, мягкие лучи и блик наружу, по лучам летят искорки, тело распирает к глазу',
    glow: [255, 240, 192],
    core: [255, 253, 240],
    move: {
      act: 'hit',
      feel: { imp: 0.45, reach: 1.1, neigh: 0.7, wave: 2.6, spin: 0.15, tilt: 0.3, press: -1.8, sink: 0.4, jit: 0.4 },
      settle: { delay: 60, s: -0.7, min: 0.4 },
    },
    look: { coat: 'radiance', min: 0.4, life: 1500, grow: 90, burst: ['rays'] },
    die: { move: { up: 0.6, slide: 0.05, spin: 0.3, sway: 0.2 }, coat: { ch: 'rad', amount: 1, life: 1500 }, around: ['rays'] },
  },
  psy: {
    id: 'psy',
    name: 'Психическая энергия',
    say: 'тело двоится и плывёт, цифры на миг расходятся и сходятся',
    glow: [212, 164, 255],
    core: [156, 236, 255],
    move: {
      act: 'hit',
      feel: { imp: 0.3, reach: 1.0, neigh: 0.6, wave: 1.2, spin: 0.2, tilt: 0.3, press: 0.3, sink: 0.3 },
      tune: { f: 0.42, z: 0.6, ms: 1500, min: 0.35 },
      drift: { amp: 0.42, min: 0.35 },
    },
    look: { coat: 'ghost', min: 0.5, life: 1400, grow: 0, burst: [] },
    die: { move: { up: 0.35, slide: 0.6, spin: 0.4, sway: 0.6, float: true }, coat: null, around: ['dieGhost'] },
  },
  force: {
    id: 'force',
    name: 'Силовое поле',
    say: 'чистый толчок без следа: тело вдавливает невидимой стеной, ровно, без поворота',
    glow: [222, 236, 255],
    core: [250, 252, 255],
    move: {
      act: 'hit',
      feel: { imp: 1.55, reach: 0.95, neigh: 0.95, wave: 2.2, spin: 0, tilt: 0, press: 1.7, sink: 1.25, jit: 0 },
      sideOnly: true,
    },
    look: { coat: null, min: 1, life: 0, grow: 0, burst: ['pane'] },
    die: { move: { up: 0.05, slide: 1.8, spin: 0, sway: 0, flat: true }, coat: null, around: [] },
  },
};

/** Все 13 видов в порядке стенда. */
export function damageKinds() {
  return DAMAGE_ORDER.map((id) => DAMAGE[id]);
}
