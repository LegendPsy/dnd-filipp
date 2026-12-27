// РОД ВЕЩИ. Рисунок не у каждой вещи, а у рода дела (Алексей 2026-12-26: «давай тогда категории плюс несколько особенных»). Род узнаётся
// по тому, что вещь делает; если дело обычное («просто сработала»), то по тому, из чего она сделана. Рисунок играет на плитке самой вещи и
// веществом самой вещи (toneOf), поэтому две вещи одного рода не выглядят одинаковыми.
//
// Новая вещь в правилах попадает в свой род сама: приложение узнаёт вещи из правил, когда открывает лист (learnKin), а список эффектов
// (tools/fx) спрашивает род здесь же. Сверяет их tests/ui/live-part-items.test.js. Рисунки родов: parts/items.js.
//
// Особенным вещам (OWN_ITEMS) рисунок свой: их роды не трогают.

import { AROUND } from '../../core/offers.js';
import { MATS } from './glass-mats.js';
import { OWN, scene } from './panel-own.js';
import { PART_GUARDS, PART_WAYS } from './parts/index.js';
import { BOOK } from '../roll-fx/book.js';
import { PART_GIFTS, PART_GROW, PART_META, PART_REDO } from './parts/rolls.js';
import { KINS } from './parts/items.js';
import { SAVERS } from './parts/items-hurt.js';
import { MAT_OF } from './parts/items-mats.js';
import { ROLL_OF } from './parts/items-rolls.js';
import { toneOf } from './parts/items-tone.js';

/** Особенные вещи: начало id → как зовём в списке. @type {[RegExp, string][]} */
export const OWN_ITEMS = [
  [/^carpet-of-flying/, 'Ковёр-самолёт'], [/^deck-of-many-things/, 'Колода многих вещей'], [/^dancing-sword/, 'Танцующий меч'], [/^flame-tongue/, 'Язык пламени'], [/^(sun-blade|sunsword)/, 'Солнечный клинок'], [/^vorpal-sword/, 'Меч головоруб'],
  [/^ring-of-invisibility/, 'Кольцо невидимости'], [/^horn-of-valhalla/, 'Рог Валгаллы'], [/^decanter-of-endless-water/, 'Графин бесконечной воды'], [/^portable-hole/, 'Переносная дыра'], [/^boots-of-speed/, 'Сапоги скорости'], [/^cube-of-force/, 'Куб силового поля'],
  [/^staff-of-the-python/, 'Посох питона'], [/^bag-of-beans/, 'Сумка с бобами'], [/^sphere-of-annihilation/, 'Сфера аннигиляции'],
];
/** @param {any} it */
export const ownItem = (it) => OWN_ITEMS.find(([re]) => re.test(it.id))?.[1] || '';

/** Из чего вещь сделана: как она оживает, когда сработала. Порядок важен, первое подошедшее. @type {[RegExp, string][]} */
const STUFF = [
  [/книг|том|трактат|гримуар|учебник|справочник|манускрипт|атлас|альбом|сборник|хроник|дневник|кодицил|архив|руководств|свит|карт|колод|письм|бумаг|пергамент/i, 'книга или карта раскрылась'],
  [/лютн|лир|цитр|мандолин|арф|рог|барабан|флейт|свист|колокол|бубен|волынк|дудк|драакхорн|инструмент бардов/i, 'инструмент зазвучал волной'],
  [/пушк|пистолет|винтовк|револьвер|дробовик|гранат|аппарат|машин|механ|мотор|двигател|рычаг|ключ|часы|хроно|контроллер|руль|крепост|корабл|замок|дирижабл|махол|арбалет|силовой доспех/i, 'механизм щёлкнул и пошёл'],
  [/плащ|мант|накидк|шарф|плать|одежд|одеян|ковёр|шляп|сапог|ботин|перчат|пояс|рубах|фартук|венок|маск|татуиров|шапк|капюшон|крыл|покров|сумк|мешоч|мешок/i, 'ткань и кожа взмахнули'],
  [/камен|камн|кристалл|самоцвет|осколок|сфера|шар|руна|руной|магнетит|алмаз|рубин|сапфир|жемчуж|призм|слиток|опал|око|глаз|драгоценность|амулет|медальон|ожерель|подвеск|брошь|талисман|кольцо|корон|диадем|тиара|браслет|наруч|лампа|фонар|свеч|зеркал|линз/i, 'камень или украшение зажглось'],
  [/статуэт|фигур|кукл|кость|череп|рука|зуб|коготь|перо|тотем|идол/i, 'фигурка или кость ожила'],
  [/порош|пыль|пыльц|флакон|бутыл|кувшин|чаша|котёл|кубок|масло|яд|мазь|духи|благовон|трав|корень|лепест/i, 'порошок или склянка'],
];
const BY_CAT = /** @type {Record<string, string>} */ ({ weapon: 'клинок отозвался', ammo: 'клинок отозвался', armor: 'доспех отозвался', shield: 'доспех отозвался', staff: 'посох или жезл ударил светом', rod: 'посох или жезл ударил светом', wand: 'посох или жезл ударил светом', ring: 'камень или украшение зажглось', scroll: 'книга или карта раскрылась', gem: 'камень или украшение зажглось' });

export const HOOK_RE = /^(reroll-fail|reroll-die|reroll-dmg|max-roll|lucky|roll-pass|roll-twenty|new-attack|portent)$/;
export const HOOK_ADD = /^(add-to-roll|add-die|extra-dmg|spell-bombardment|drake-strike|maneuver)$/;
export const HOOK_LESS = /^(half-dmg|res-dmg|void-dmg|arcane-ward|relentless|zero-awake|end-infusion)$/;
export const HOOK_BACK = /^(regain|regain-one|regain-slot|regain-points|recover-slots|refuel-slot|divination-slot|harness-divine-power|item-slot|charge-slot|pact-one|pact-restore|grim-harvest|flexible-casting|action-surge|extra-action)$/;

/** @param {any} v @returns {any[]} */
const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

/** Дело что-то тратит: действие, реакцию, время, ячейку, запас, число использований. @param {any} a */
export const spends = (a) => !/^(free|auto)?$/.test(a.cost || '') || !!a.pay || !!a.use || !!a.less || a.hook === 'portent' || !!a.payAlt;
/** Бесплатная добавка: ничего не тратит и только прибавляет условие к броску. Алексей 2026-12-26: такое остаётся фантазии игрока. Не добавка: то,
 * что включается на герое и держится; призыв; строка таблицы. @param {any} a */
export const freeAdd = (a) => !(spends(a) || a.summon || a.lo !== undefined || (a.eff && !list(a.when).some((/** @type {string} */ w) => /hit|crit|miss/.test(w))));
/** Лишний второй эффект на одно нажатие: умение только даёт удар (играет удар) или двигает то, что уже есть. @param {any} a @param {string} n */
export const again = (a, n) => !(a.summon || a.eff || a.heal || a.thp || a.pay || list(a.dmg).length) && ((!!a.grant && !list(a.grant.dmg).length) || /^(Сдвинуть|Передвинуть|Двигать|Управлять|Приказ|Сменить)/.test(n));
/** Срабатывает само, но от того, о чём лист не узнает: врага убили, на вас напал зверь. @param {any} a */
export const unknown = (a) => { const w = list(a.when); return a.cost === 'auto' && (/target:surprised/.test(a.if || '') || (!!w.length && w.every((x) => x === 'hit' || AROUND.includes(x)))); };

/**
 * Род дела вещи. '' — урон: его по веществу рисует окно броска. @param {any} it вещь @param {any} a умение @param {string} n кнопка @returns {string}
 */
export function itemKind(it, a, n) {
  const w = [a.when].flat().join(' '), mods = JSON.stringify(a.eff?.mods || []), say = `${n} ${a.note || ''}`, h = a.hook || '', picks = list(a.eff?.pick), rolls = !!(list(a.dmg).length || a.hit !== undefined || a.atk);
  if (it.cat === 'scroll' && n === 'Прочесть') return 'прочитали свиток, он рассыпался';
  if (it.cat === 'mount' || a.summon) return 'призвали помощника';
  if (it.cat === 'potion' && a.cost !== 'auto' || /^(Выпить|Проглотить|Съесть|Втереть|Натереть|Угостить)/.test(n)) return 'выпили, съели, намазали';
  // ленты не разбиваются и не рассыпаются: долетели и стянули
  if (/^Метнуть ленты/.test(n)) return 'наложила беду на врага';
  if (/^(Бросить|Рассыпать|Посыпать|Метнуть|Облить|Высыпать)/.test(n)) return 'бросили или рассыпали';
  if (rolls || a.multi || list(a.later?.dmg).length || list(a.grant?.dmg).length) return '';
  if (/speed\.fly/.test(mods)) return 'полёт';
  if (/телепорт|перенос(ит|и)тесь/i.test(say)) return 'перенос в другое место';
  if (/(стать |становитесь |вы )(не)?видим/i.test(say)) return 'невидимость';
  if (/"sense\./.test(mods)) return 'особое зрение';
  if (a.heal || a.healHalf || a.healMin || a.later?.heal || a.eff?.turn?.heal || list(a.eff?.mods).some((m) => m.k === 'hp.max') || a.thp || a.eff?.turn?.thp || picks.some((p) => p.thp) || a.cure || a.cureOne) return 'лечит или снимает беду';
  if (HOOK_BACK.test(h) || a.regain) return 'вернула запас';
  if (HOOK_LESS.test(h) || a.less || /(^|[ ,])(hit|damage|attack|hit-melee|damage-elemental)/.test(w)) return 'вещь защитила';
  if (/my-hit|crit/.test(w)) return 'особый удар оружием';
  if (HOOK_RE.test(h) || a.redo || a.advReroll || HOOK_ADD.test(h)) return 'вмешалась в бросок';
  if (a.alter || a.eff?.alter) return 'усилила заклинание';
  if (a.save || a.cond) return 'наложила беду на врага';
  if (a.table) return 'случайность: карта, зуб, находка';
  if (/"(ac|res|imm|cimm|save|adv\.save)/.test(mods)) return 'включилась и держит защиту';
  return STUFF.find(([re]) => re.test(it.n))?.[1] || BY_CAT[it.cat] || 'предмет сработал в руке';
}

/** Чем играет это дело вещи; '' — не своим рисунком: накладывает заклинание, особенная вещь, бесплатная добавка, лист о нём не знает.
 * @param {any} it @param {any} a */
export const kinOf = (it, a) => { const n = a.n || it.n; return a.spell || a.store || ownItem(it) || unknown(a) || freeAdd(a) || again(a, n) ? '' : itemKind(it, a, n); };

/** Дела вещей, которые играют рисунком своего рода: имя умения → род. @type {Map<string, string>} */
export const KIN_ACTS = new Map();
/** @type {WeakSet<object>} */
const known = new WeakSet();
/** Раздать вещам правил рисунки их рода: дальше сцены, материалы и броски находят их по имени умения, как у всех. @param {any} rules */
export function learnKin(rules) {
  if (!rules?.acts || known.has(rules)) return;
  known.add(rules);
  for (const [id, { a, owner }] of rules.acts) {
    const it = owner?.kind === 'item' && rules.items.get(owner.id), kin = it && kinOf(it, a), draw = kin && KINS[kin];
    if (!draw) continue;
    KIN_ACTS.set(id, kin);
    const thing = { id: it.id, n: it.n, cat: it.cat, act: a.n || it.n, tone: toneOf(it, a), a };
    if (draw.tile && !PART_WAYS[id]) {
      const [make, ms] = draw.tile;
      /** @type {import('./ways.js').Way} */ const way = (w) => { /** @type {any} */ (w).thing = thing; return make(w); };
      PART_WAYS[id] = [way, ms];
      OWN[id] = { still: true, ms, go: (x) => scene(x, way, ms) };
    }
    // урон меньше умеет не только род «вещь защитила»: маска уносит героя прочь из-под удара
    const guard = draw.guard || KINS['вещь защитила'].guard;
    if (guard && (a.less || HOOK_LESS.test(a.hook || ''))) { PART_GUARDS[id] ||= guard(thing); SAVERS.set(id, thing); }
    const mat = a.eff || a.conc ? MAT_OF(kin, thing.tone) : undefined; if (mat) MATS[id] ||= mat;
    const r = ROLL_OF(kin, thing);
    if (r.book) BOOK[id] ||= r.book;
    if (r.redo) PART_REDO[id] ||= r.redo;
    // вещь меняет само заклинание: выбрана в его окне и играет, как метамагия, на плитке заклинания или у его кубиков
    if (r.meta) { PART_META[id] ||= r.meta; if (draw.tile) PART_WAYS[`mm-${id}`] ||= PART_WAYS[id]; }
    if (r.gift) PART_GIFTS[id] ||= r.gift;
    if (r.grow) PART_GROW[id] ||= r.grow;
  }
}
