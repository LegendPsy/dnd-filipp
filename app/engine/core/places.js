// Что попадает в какое МЕСТО окна (Алексей 2026-12-20: «у каждого окна закреплённые места: здесь появляется вот это,
// здесь вот это, а заполняется по условиям»). Место — закреплённая зона окна (engine/ui/place.js); какие плитки
// в нём стоят у этого героя, решает ядро здесь, а не экран. Экран только рисует: имя, плитку, нажатие.
// План: /mnt/project-files/движок/ПЛАН-ШАБЛОНОВ-ОКОН.md. Первым сюда переехал «Бой» (поля по цене хода и блок класса).

import { grantOk } from './actions.js';

export { grantOk };
import { bodyBasic, wornAct } from './forms.js';
import { quickOff } from './when.js';
import { fightSpell, itemCast, turnCost } from './ready.js';
import { DRAKE, isDrake } from './drake.js';
import { STORED } from './artificer.js';

export { fightSpell, turnCost };

/**
 * Строка места: что стоит и чем это показать.
 * key — постоянное имя плитки (его помнит выбор игрока); place — имя места; rank — порядок внутри места;
 * g — группа блока класса: id общего запаса, 'own' (запас только этого умения) или 'none'.
 * @typedef {{key: string, place: string, kind: 'atk'|'spell'|'act'|'basic'|'sum', cost: string, rank: number,
 *   a?: any, rec?: any, sp?: any, act?: any, id?: string, g?: string, also?: string[], calm?: boolean}} PlaceRef
 * calm — поставить можно, но само на «Бой» не встаёт (быстрое, но не боевое: «Свет», «Врата»).
 * picked — стоит то, что игрок выбрал сам; mine — выбрал именно для нынешнего облика (без облика то же, что picked).
 * @typedef {{id: string, all: PlaceRef[], items: PlaceRef[], picked: boolean, mine?: boolean}} PlaceList
 */

/** Имена мест «Боя» сверху вниз. Порядок закреплён: у любого героя места стоят так. */
/** Места левой шторки (лист усилений), сверху вниз; лист один у всех героев, пустое место не рисуется. */
export const SIDE_PLACES = ['side.acts', 'side.spells', 'side.items', 'side.later'];
/** Места лотка под кубиками: что применить до броска (и к урону), «можно ещё к этому броску». */
export const TRAY_PLACES = ['tray.before', 'tray.more'];
/** Места правой шторки «Умения и магия»: по одному на раздел (умения, заклинания, предметы, особенности); группы раздела лежат в его месте. */
export const RIGHT_PLACES = ['right.acts', 'right.spells', 'right.items', 'right.feats'];
/** Места «Призванных»: поля хода существа, то, что срабатывает само, особенности и общие действия (на листе), чем призвать (окно «Призвать»). */
export const SUM_PLACES = ['sum.action', 'sum.basic', 'sum.bonus', 'sum.reaction', 'sum.auto', 'sum.trait', 'sum.call'];
export const FIGHT_PLACES = ['fight.action', 'fight.bonus', 'fight.reaction', 'fight.elements', 'fight.class'];

/** Кости псионики (пси-воин, клинок души): полоса на «Бое» и окно «Псионика» со всеми силами (ui/tabs/power.js). */
export const PSI_POOLS = ['psionic-energy', 'soulknife-energy'];
/** Вернуть одну кость: кнопка внизу окна «Псионика», своей плитки на «Бое» не занимает. */
export const PSI_BACK = ['psi-replenish', 'psionic-recover'];
/** Общие запасы, у которых на «Бое» своя полоса с окном: обычной полоской запаса они второй раз не стоят. */
export const BAR_POOLS = [...PSI_POOLS, 'soul-trinkets'];
/** Астральное тело монаха: руки, лик, пробуждение. Призывают их в одном окне, оно открывается полосой (ui/tabs/astral.js). */
export const ASTRAL = ['arms-of-the-astral-self', 'visage-of-the-astral-self', 'awakened-astral-self'];
/** Что делают в окне, которое открывает полоса: своей плитки на «Бое» не занимает. */
const IN_BAR = [...PSI_BACK, ...ASTRAL, 'soul-trinket-question'];
/** Что с эхом делают на его листе («Призванные»): на «Бое» от Рыцаря эха только «Призвать эхо» (ui/tabs/echo.js). */
export const ECHO_ACTS = ['echo-swap', 'unleash-incarnation', 'echo-avatar'];
/** Магическая защита живёт вторым сердцем в шапке (ui/tabs/ward.js). */
const WARD_ACTS = ['arcane-ward', 'projected-ward'];
/** Дрейк рядом: призыв, дыхание и общее сопротивление стоят на его листе и в его шторке (ui/tabs/drake.js). */
export const DRAKE_ACTS = ['drakes-breath', 'reflexive-resistance'];
/** Умение молчит, потому что закрыто окно, которое его включает (Защитное поле без мистического доспеха или у Лазутчика, вспышка оружия, в которое ничего не влито): об этом говорит само окно. @param {any} sheet @param {any} rules @param {string} id */
const shut = (sheet, rules, id) => (sheet.acts || []).some((/** @type {any} */ v) => v.id === id && v.ok === false)
  && [...String(rules.acts.get(id)?.a?.if || '').matchAll(/(?:^|& *)act:([\w-]+)/g)].some((m) => rules.acts.get(m[1])?.a?.spot);
/** Лежит ли заклинание в хранящем предмете: тогда оно на «Бое» всегда, для боя оно или нет, и стоит сразу после оружия. @param {any} sheet @param {string} id */
const stored = (sheet, id) => (sheet.spells || []).some((/** @type {any} */ x) => x.id === id && x.by === STORED);
/** Цена хода заклинания у этого героя; '' — на «Бое» ему не место: долгое или только ритуалом. @param {any} sheet @param {any} rec @returns {string} */
const spellCost = (sheet, rec) => turnCost(rec, (sheet.spells || []).filter((/** @type {any} */ s) => s.id === rec.id)) || (stored(sheet, rec.id) ? 'action' : '');
/** Своей плитки на «Бое» не занимает: для этого есть своё место рядом (слово правил spot или список выше). @param {any} sheet @param {any} rules @param {string} id */
const elsewhere = (sheet, rules, id) => ['bar', 'window'].includes(rules.acts.get(id)?.a?.spot) || shut(sheet, rules, id) || IN_BAR.includes(id) || ECHO_ACTS.includes(id) || WARD_ACTS.includes(id)
  || ([DRAKE, ...DRAKE_ACTS].includes(id) && (sheet.sum || []).some(isDrake));
/** Плитка-дверь: стоит на «Бое», хотя само дело «когда случится» (Чужая тень). @param {any} rules @param {string} id */
const door = (rules, id) => rules.acts.get(id)?.a?.spot === 'door';
/** Сколько мест в поле «Стихии»: приёмов стихий у монаха к 17 уровню четыре. */
const ELEMENT_SEATS = 4;
/** Мелкие чудеса есть у каждого монаха стихий: занимают место, пока приёмов меньше четырёх. */
export const ELEMENT_ANY = 'elemental-attunement';
/** Дисциплина стихий, которую нажимают сами (или «Созвучие стихиям»). @param {any} rules @param {any} a */
export const isElement = (rules, a) => a?.id === ELEMENT_ANY || (a?.src?.kind === 'option' && !a.when && rules.options?.get?.(a.src.id)?.grp === 'elemental-discipline');

/** Облик зверя сейчас (лист зверя), если герой в облике. @param {any} hero @param {any} sheet */
const formOf = (hero, sheet) => (hero.state?.form && sheet.form && !sheet.form.missing ? sheet.form : null);

/** Оружие в руках? @param {any} hero @param {any} a строка атаки */
export function heldWeapon(hero, a) {
  if (a.kind !== 'weapon') return true;
  const it = (hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === a.uid);
  return !!it && ['main', 'off', 'both'].includes(it.eq);
}

/** Цена атаки: оружие — действие «Атака»; заклинание — время накладывания. @param {any} hero @param {any} rules @param {any} a */
export function attackCost(hero, rules, a) {
  const used = hero.state?.turn?.used;
  // атака уже оплачена умением (Шквал ударов): без цены хода
  const g = used?.grant;
  if (g?.n > 0 && a.kind !== 'spell' && grantOk(g.only, a)) return 'free';
  // умение-атака: своя цена хода («действие» — одна из атак действия «Атака»); вторая той же ценой (два луча) — без цены
  if (a.kind === 'act') {
    const again = used?.again;
    return again?.with === a.with && again.n > 0 ? 'free' : a.cost || 'action';
  }
  // вторая рука в бою двумя оружиями — бонусное действие, а «Быстрое» входит в саму атаку
  if (a.kind === 'weapon' && a.hand === 'off') return used?.twf && quickOff(used, a) ? 'free' : 'bonus';
  // удар чужого тела бонусным действием (укус после «Прыжка на добычу»)
  if (a.kind === 'creature') return a.cost || 'action';
  if (a.kind !== 'spell') return 'action';
  return a.cost || rules.spells.get(a.with)?.time || 'action';
}

/**
 * Действие «Атака» уже оплачено, и этой атакой можно ударить ещё (Дополнительная атака): те же условия, что в attack()
 * (actions.js). Нужно плиткам: действие потрачено, а меч ещё бьёт (ПВ-1).
 * @param {any} hero @param {any} a @returns {boolean}
 */
export function atkLeft(hero, a) {
  const t = hero.state?.turn, u = t?.used;
  return !!t?.me && a.kind !== 'spell' && u?.atk > 0 && (!u.per || u.per === a.uid) && !(a.one && (u.one || []).includes(a.uid));
}

/** Атаки по порядку: оружие в руках, заклинания, оружие не в руках, удар без оружия. @param {any} hero @param {any} sheet */
export function fightAttacks(hero, sheet) {
  // в чужом теле первыми — атаки этого тела; чего в нём нельзя, в листе уже нет (core/forms.js)
  const form = formOf(hero, sheet);
  // оружие — только наготове («Экипировка» — список подготовленного, Алексей 2026-12-18) и брошенное (поднять)
  // умение-атака (Психический клинок, когти в облике зверя, Звёздная стрела) — пока его условие выполнено (Ярость, облик)
  /** @type {any[]} */
  const all = (sheet.attacks || []).filter((/** @type {any} */ a) => (a.kind !== 'weapon' || a.ready || a.away) && !(a.kind === 'act' && a.ok === false));
  if (form) all.unshift(...form.attacks);
  const rank = (/** @type {any} */ a) => (a.kind === 'creature' ? -1 : a.kind === 'weapon' ? (a.away ? 3 : heldWeapon(hero, a) ? 0 : 2) : a.kind === 'spell' || a.kind === 'act' ? 1 : 4);
  const sorted = all.map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || (x.a.lvl || 0) - (y.a.lvl || 0) || x.i - y.i).map((x) => x.a);
  // одно и то же оружие одной карточкой: топор в руке и запасной наготове — карточка того, что в руке;
  // брошенные одного вида — одной карточкой «лежит»
  const seen = new Set();
  // одно заклинание одной плиткой: «Адское возмездие» и от расы, и от класса — это одно дело; берём тот вход, где
  // попадание или сложность выше (Алексей 2026-12-23: одно и то же дело не показывать двумя кнопками)
  /** @type {Map<string, any>} */
  const best = new Map();
  const strong = (/** @type {any} */ a) => (a.dc || a.hit || 0) + (a.cls ? 0.5 : 0);
  for (const a of sorted) if (a.kind === 'spell' && (!best.has(a.with) || strong(a) > strong(best.get(a.with)))) best.set(a.with, a);
  return sorted.filter((a) => {
    if (a.kind === 'spell') return best.get(a.with) === a;
    if (a.kind !== 'weapon') return true;
    const k = `${a.away ? 'away:' : ''}${a.with}`;
    if (seen.has(k) && !(a.eq && !a.away)) return false;
    seen.add(k);
    return true;
  });
}

/** Боеприпас (болты, стрелы): тратится атакой оружия, отдельной плитки на «Бое» у него нет. @param {any} rules @param {any} a */
const ammoAct = (rules, a) => !!a.item && rules.items?.get?.(a.src?.id)?.cat === 'ammo';

/**
 * Заклинания без атаки и умения с ценой хода (всё, что успевают за ход, кроме атак). calm — само на «Бой» не встаёт.
 * @param {any} sheet @param {any} rules @param {any} [hero] чем сейчас можно платить за дело с двумя ценами хода (actsOnce)
 * @returns {({kind: 'spell', rec: any, sp: any, cost: string, calm?: boolean} | {kind: 'act', act: any, cost: string, calm?: boolean})[]}
 */
export function fightMore(sheet, rules, hero = {}) {
  const inAtk = new Set((sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'spell').map((/** @type {any} */ a) => a.with));
  /** @type {any[]} */
  const out = [];
  const seen = new Set();
  for (const sp of sheet.spells || []) {
    if (seen.has(sp.id) || inAtk.has(sp.id)) continue;
    const rec = rules.spells.get(sp.id);
    if (!rec) continue;
    const cost = spellCost(sheet, rec);
    if (!cost) continue;
    seen.add(sp.id);
    out.push({ kind: 'spell', rec, sp, cost, ...(fightSpell({ ...rec, time: cost }) || stored(sheet, rec.id) ? {} : { calm: true }) });
  }
  out.sort((x, y) => x.rec.lvl - y.rec.lvl || x.rec.n.localeCompare(y.rec.n, 'ru'));
  for (const a of actsOnce(hero, sheet, rules)) {
    // метамагия (mm-) выбирается при накладывании, а приёмы, руны, дисциплины стихий и воззвания нажимают в бою; «когда случится» — ядро предложит само после события; «само» — не нажимается
    // (действия тела, чей облик принят, на виду всегда: Чернильное облако осьминога)
    if (a.id.startsWith('mm-') || (a.when && a.src?.kind !== 'creature' && !door(rules, a.id)) || a.cost === 'auto' || !a.cost || seen.has(a.id)) continue;
    // умение-атака — карточкой среди атак
    if (a.row) continue;
    if (wornAct(sheet, a.id)) continue;
    // кнопка вещи, которую открывает другая (заклинание, выпавшее Палочке чудес), — только пока открыта
    if (a.item && a.ok === false) continue;
    // зелье или свиток, которые не взяли к бою («Экипировка», ready.js): лежат в сумке, на «Бое» их нет
    if (a.stow) continue;
    // боеприпасы тратит атака оружием — карточки «Использовать» без имени на «Бое» нет (шаг 2 доделки)
    if (ammoAct(rules, a)) continue;
    if (!['action', 'bonus', 'reaction', 'free'].includes(a.cost)) continue;
    seen.add(a.id);
    // заклинание из вещи (Свет из шара): поставить можно, само встаёт только боевое
    out.push({ kind: 'act', act: a, cost: a.cost, ...(itemCast(a) && !fightSpell(rules.spells.get(a.spell) || {}) ? { calm: true } : {}) });
  }
  return out;
}

/** Умение блока класса (класс, раса, черта), а не кнопка вещи и не действие тела облика. @param {any} a */
const isCls = (a) => !a.item && a.src?.kind !== 'creature';
/**
 * ОДНО ДЕЛО — ОДНА ПЛИТКА (Алексей 2026-12-23). Умение с полем as делает то же самое, что другое умение героя, только за
 * другую цену хода: «Дикий облик» Круга Луны бонусным действием. Списки берут умения отсюда, а не из sheet.acts: стоит
 * одно, то, чем сейчас можно (сначала as: оно дешевле), второе выбирают в карточке (actWays).
 * @param {any} hero @param {any} sheet @param {any} rules @returns {any[]}
 */
export function actsOnce(hero, sheet, rules) {
  const acts = /** @type {any[]} */ (sheet.acts || []);
  const hide = new Set();
  for (const a of acts) {
    const ways = actWays(sheet, rules, a);
    if (ways.length < 2) continue;
    const t = hero.state?.turn;
    const face = (t?.me && ways.find((x) => !t.used?.[x.cost])) || ways[0];
    for (const x of ways) if (x !== face) hide.add(x);
  }
  // одно умение, которое в каждом режиме действует по-своему («Лунные дары»: фаза луны), стоит одной плиткой: та, чей
  // режим сейчас выбран; ни один не выбран — первая
  /** @type {Map<string, {a: any, on: boolean}[]>} */
  const byMode = new Map();
  for (const a of acts) {
    const m = /(?:^|& *)mode:([\w-]+)=([\w-]+)/.exec(String(rules.acts?.get?.(a.id)?.a?.if || ''));
    if (!m || !a.n) continue;
    const key = `${a.src?.id}|${a.n}|${m[1]}`;
    byMode.set(key, [...(byMode.get(key) || []), { a, on: hero.state?.modes?.[m[1]] === m[2] }]);
  }
  for (const l of byMode.values()) {
    const face = l.find((x) => x.on) || l[0];
    for (const x of l) if (x !== face) hide.add(x.a);
  }
  // общий запас, у которого есть своё имя («Божественный канал»): все способы его потратить стоят одной плиткой
  /** @type {Map<any, any>} */
  const one = new Map();
  for (const id of Object.keys(ONE_TILE)) {
    const g = actGroup(sheet, rules, id);
    if (!g) continue;
    // лицо — то, что нажимают сами: «когда случится» на «Бое» своей плитки не имеет
    const pick = g.ways.filter((x) => !x.when && !hide.has(x));
    const face = pick.find((x) => x.cost === 'action') || pick[0];
    if (!face) continue;
    for (const x of g.ways) if (x !== face) hide.add(x);
    one.set(face, { ...face, one: g });
  }
  if (!hide.size && !one.size) return acts;
  return acts.filter((a) => !hide.has(a)).map((a) => one.get(a) || a);
}

/** Запасы, все умения которых — одна плитка (Алексей 2026-12-24): запас → имя плитки. @type {Record<string, string>} */
const ONE_TILE = { 'lay-on-hands': 'Наложение рук', 'channel-divinity': 'Божественный канал' };

/**
 * Одна плитка общего запаса: имя и способы его потратить. Способ один — собирать нечего.
 * @param {any} sheet @param {any} rules @param {any} x id запаса или умение, которое из него платит
 * @returns {{id: string, n: string, ways: any[]} | null}
 */
export function actGroup(sheet, rules, x) {
  const id = typeof x === 'string' ? x : x.item ? undefined : (x.pay || []).map((/** @type {any} */ p) => p.res).find((/** @type {any} */ r) => typeof r === 'string' && ONE_TILE[r]);
  if (!id || !sheet.res?.[id]) return null;
  const ways = (sheet.acts || []).filter((/** @type {any} */ a) => !a.item && a.cost !== 'auto' && (a.pay || []).some((/** @type {any} */ p) => p.res === id));
  return ways.length > 1 ? { id, n: ONE_TILE[id], ways } : null;
}

/**
 * Чем делается то же самое дело: умение и его пара по полю as. Одно — пары нет.
 * @param {any} sheet @param {any} rules @param {any} act @returns {any[]}
 */
export function actWays(sheet, rules, act) {
  const as = (/** @type {any} */ a) => rules.acts?.get?.(a.id)?.a?.as;
  const base = as(act) || act.id;
  const acts = /** @type {any[]} */ (sheet.acts || []);
  const fast = acts.filter((a) => as(a) === base);
  const own = fast.length ? acts.find((a) => a.id === base) : null;
  return own ? [...fast, own] : [act];
}

/** @type {WeakMap<object, Map<string, any[]>>} */
const USERS = new WeakMap();

/**
 * Кто тратит какой запас: запас → умения героя, которые за него платят (нажимаемые умения класса, расы и черт;
 * кнопки вещей не в счёт). По этому решается одно и то же во всех окнах: запас одного умения показан на его плитке
 * («сколько осталось»), общий запас — заголовком над своими умениями, а на плитке его цена.
 * @param {any} sheet @param {any} rules
 * @returns {Map<string, any[]>}
 */
export function poolUsers(sheet, rules) {
  const hit = USERS.get(sheet);
  if (hit) return hit;
  /** @type {Map<string, any[]>} */
  const users = new Map();
  for (const x of fightMore(sheet, rules)) {
    if (x.kind !== 'act' || !isCls(x.act)) continue;
    for (const p of x.act.pay || []) {
      if (!p.res || !sheet.res?.[p.res]) continue;
      const u = users.get(p.res) || [];
      if (!u.includes(x.act)) u.push(x.act);
      users.set(p.res, u);
    }
  }
  USERS.set(sheet, users);
  return users;
}

/**
 * Группа умения в блоке класса: id общего запаса (его тратят несколько умений), 'own' (запас только этого умения,
 * живёт в его плитке) или 'none'.
 * @param {any} sheet @param {any} rules @param {any} a
 */
export function poolOf(sheet, rules, a) {
  const users = poolUsers(sheet, rules);
  const shared = (a.pay || []).map((/** @type {any} */ p) => p.res).find((/** @type {string} */ id) => (users.get(id)?.length || 0) > 1);
  if (shared) return /** @type {string} */ (shared);
  if ((a.pay || []).some((/** @type {any} */ p) => users.has(p.res))) return 'own';
  return a.res && sheet.res?.[a.res] ? 'own' : 'none';
}

/**
 * Свои наборы плиток «Боя»: prefs.fight — у своего тела, prefs.forms[облик] — у каждого облика отдельно (Алексей
 * 2026-12-23: «для облика должно быть свой набор… в следующий раз предоставляется то заполнение, которое он в прошлый
 * раз для себя сделал»). Облик — sheet.look (core/forms.js): существо или облик своего тела.
 * @param {any} hero @param {any} [look] @returns {Record<string, string[]>}
 */
export const fightPrefs = (hero, look) => (look ? hero.prefs?.forms?.[look.key] : hero.prefs?.fight) || {};

/**
 * Герой вырос: к полям, где плитки расставил игрок, добавить то новое, что встало бы само. Его порядок остаётся, новое — за ним;
 * поле, которое он опустошил, остаётся пустым.
 * @param {Record<string, string[]>} mine наборы игрока @param {ReturnType<typeof fightPlaces>} was места до уровня @param {ReturnType<typeof fightPlaces>} now после
 * @param {number} max больше плиток в поле не бывает @returns {Record<string, string[]>}
 */
export function fightNew(mine, was, now, max) {
  const names = (/** @type {PlaceRef} */ x) => [x.key, ...(x.also || [])];
  return Object.fromEntries(Object.entries(mine).map(([k, list]) => {
    const f = /** @type {'action' | 'bonus' | 'reaction' | 'cls'} */ (k);
    if (!list.length || !now[f]) return [k, list];
    const had = new Set([...was[f].all.flatMap(names), ...list]);
    return [k, [...list, ...now[f].items.filter((x) => x.kind !== 'basic' && !names(x).some((n) => had.has(n))).map((x) => x.key)].slice(0, Math.max(max, list.length))];
  }));
}

/**
 * Выбор игрока поверх списка «само»: выбранные по порядку (пропавшие пропускаются).
 * @param {string[]|undefined} keys что выбрал игрок @param {PlaceRef[]} all
 * @param {PlaceRef[]} [auto] что стоит само, пока игрок не выбирал (обычно всё)
 * @returns {{items: PlaceRef[], picked: boolean}}
 */
function picked(keys, all, auto = all) {
  if (!keys) return { items: auto, picked: false };
  // also — прежние имена той же плитки: выбор игрока не пропадает, когда два дела стали одним
  const at = new Map(all.flatMap((x) => [x.key, ...(x.also || [])].map((key) => /** @type {const} */ ([key, x]))));
  return { items: /** @type {PlaceRef[]} */ ([...new Set(keys.map((key) => at.get(key)).filter((x) => !!x))]), picked: true };
}

/** Условие умения называет это слово состояния: form, act:rage. @param {any} rules @param {string} id умение @param {string} word */
const asks = (rules, id, word) => {
  const [k, v] = word.split(':');
  return String(rules.acts.get(id)?.a?.if || '').split('&').some((t) => {
    const [tk, tv] = t.trim().split(':');
    return tk === k && (v === undefined || (tv || '').split('|').includes(v));
  });
};

/**
 * Места «Боя» и что в них стоит у этого героя сейчас.
 *  fight.action / fight.bonus / fight.reaction — атаки, заклинания боя и кнопки вещей по цене хода;
 *  fight.class — умения класса, расы и черт (общие запасы, pools, экран показывает полоской над плитками).
 * Порядок внутри места: чем бьют чаще — первым (оружие в руках, атаки заклинаниями и умениями, заклинания боя, вещи;
 * удар без оружия и оружие не в руках — в конце). Свой выбор игрока (fight.pick) стоит поверх.
 *  fight.elements — приёмы стихий монаха, четыре места по порядку уровней (Алексей 2026-12-24); выбирать здесь нечего: что
 *  монах выучил, то и стоит, свободное место занимает «Созвучие стихиям».
 * «Провоцированная атака» есть у каждого героя: сама встаёт у пустой реакции, поставить её можно всегда.
 *
 * ОБЛИК (sheet.look) — свой набор мест. Чужое тело: атаки существа, его особые действия и реакции с провоцированной
 * атакой, потом то своё, что в нём осталось (недоступного в листе нет). Своё тело с новыми силами (Звёздный облик):
 * первыми действия самого облика, дальше — прежний набор героя. Вышел из облика — стоит то, что было до него.
 * @param {any} hero @param {any} sheet @param {any} rules
 * @returns {{action: PlaceList, bonus: PlaceList, reaction: PlaceList, cls: PlaceList, elements: PlaceList, pools: string[]}}
 */
export function fightPlaces(hero, sheet, rules) {
  const look = sheet.look || null;
  const beast = !!look && !look.own;
  /** Действие самого облика: дано его эффектом или работает только в нём. @param {any} act */
  const ofLook = (act) => !!act && (beast ? act.src?.kind === 'creature' || asks(rules, act.id, 'form') : !!look && (act.from === look.id || asks(rules, act.id, `act:${look.key}`)));
  /** @type {Record<string, PlaceRef[]>} */
  const by = { action: [], bonus: [], reaction: [] };
  const put = (/** @type {Omit<PlaceRef, 'place'>} */ x) => {
    const k = x.cost === 'bonus' || x.cost === 'reaction' ? x.cost : 'action';
    by[k].push({ ...x, place: 'fight.' + k });
  };
  const atks = fightAttacks(hero, sheet);
  const armed = atks.some((a) => a.kind === 'creature' || (a.kind === 'weapon' && heldWeapon(hero, a)));
  const other = armed || atks.some((a) => a.kind === 'spell');
  // удар без оружия первым только у монаха без оружия в руках (кость Боевых искусств) или когда больше бить нечем;
  // у героя с оружием (пусть и не в руках), магией или зубами зверя — после них (шаг 2 доделки: у жреца с булавой был первым)
  const fist = (/** @type {any} */ a) => (a.nat || (!armed && /d/.test(a.dmg || '')) || (!other && !atks.some((x) => x.kind === 'weapon')) ? 0 : 4);
  const byId = new Map((sheet.acts || []).map((/** @type {any} */ x) => [x.id, x]));
  for (const a of atks) {
    if (a.kind === 'act' && elsewhere(sheet, rules, a.act)) continue;
    // заклинание с уроном, которое накладывают минуту и дольше («Цунами», «Запрет»)
    if (a.kind === 'spell' && rules.spells.get(a.with) && !spellCost(sheet, rules.spells.get(a.with))) continue;
    const rank = a.kind === 'creature' || (a.kind === 'act' && ofLook(byId.get(a.act))) ? -1 : a.kind === 'weapon' ? (heldWeapon(hero, a) ? 0 : 5) : a.kind === 'spell' && stored(sheet, a.with) ? 0.5 : a.kind === 'spell' || a.kind === 'act' ? 1 : fist(a);
    put({ key: `atk:${a.uid || a.with}`, kind: 'atk', cost: attackCost(hero, rules, a), rank, a });
  }
  /** @type {PlaceRef[]} */
  const cls = [];
  const more = fightMore(sheet, rules, hero);
  const known = more.filter((x) => x.kind === 'act' && isElement(rules, x.act)).map((x) => /** @type {any} */ (x).act);
  const at = (/** @type {any} */ a) => rules.options?.get?.(a.src?.id)?.lvl || 0;
  const learned = known.filter((a) => a.id !== ELEMENT_ANY).sort((a, b) => at(a) - at(b));
  const seats = [...learned, ...(learned.length < ELEMENT_SEATS ? known.filter((a) => a.id === ELEMENT_ANY) : [])];
  /** @type {PlaceRef[]} */
  const elements = seats.map((a, i) => ({ key: `act:${a.id}`, place: 'fight.elements', kind: 'act', cost: a.cost, rank: i, act: a, g: poolOf(sheet, rules, a) }));
  for (const x of more) {
    if (x.kind === 'act' && (elsewhere(sheet, rules, x.act.id) || seats.includes(x.act))) continue;
    if (x.kind === 'act' && isCls(x.act)) {
      // одна плитка запаса: also — прежние плитки её способов, выбор игрока не пропадает
      const g = x.act.one;
      if (g) {
        cls.push({ key: `act:${g.id}`, also: g.ways.map((/** @type {any} */ a) => `act:${a.id}`), place: 'fight.class', kind: 'act', cost: x.act.cost, rank: 0, act: x.act, g: 'own' });
        continue;
      }
      const ways = actWays(sheet, rules, x.act);
      cls.push({ key: `act:${/** @type {any} */ (ways[ways.length - 1]).id}`, ...(ways.length > 1 ? { also: ways.map((a) => `act:${a.id}`) } : {}), place: 'fight.class', kind: 'act', cost: x.act.cost, rank: ofLook(x.act) ? -1 : 0, act: x.act, g: poolOf(sheet, rules, x.act) });
      continue;
    }
    if (x.kind === 'spell') put({ key: `spell:${x.rec.id}`, kind: 'spell', cost: x.cost, rank: stored(sheet, x.rec.id) ? 0.5 : 2, rec: x.rec, sp: x.sp, ...(x.calm ? { calm: true } : {}) });
    else put({ key: `act:${x.act.id}`, kind: 'act', cost: x.cost, rank: ofLook(x.act) ? -0.5 : 3, act: x.act, ...(x.calm ? { calm: true } : {}) });
  }
  for (const k of Object.keys(by)) by[k].sort((x, y) => x.rank - y.rank);
  // «Провоцированная атака» есть у каждого героя: её всегда можно поставить; сама она встаёт, если больше нечем, и у
  // зверя рядом с его реакцией. Облаку атаковать нечем — нет и её
  const own = by.reaction.slice();
  if (!bodyBasic(sheet.body, 'opportunity', rules)) by.reaction.push({ key: 'basic:opportunity', place: 'fight.reaction', kind: 'basic', id: 'opportunity', cost: 'reaction', rank: 9 });

  // блок класса «само»: свой запас и без запаса, потом общие запасы (как встретились). Выбрал игрок — ровно его порядок:
  // плитка стоит там, куда её поставили (Алексей 2026-12-23: «какие-то конфликтуют»; раньше выбор пересобирали по группам)
  const users = poolUsers(sheet, rules);
  const pools = [...users.keys()].filter((id) => (users.get(id)?.length || 0) > 1);
  // под полем стихий сначала то, что тратит те же очки ци
  const ki = elements.length ? pools.filter((id) => String(id) === 'ki') : [];
  const order = [...ki, 'own', 'none', ...pools.filter((id) => !ki.includes(id))];
  // готовый эликсир и выпавшая строка таблицы лежат на столе сейчас: они раньше умений, что есть всегда
  const drawn = (/** @type {PlaceRef} */ x) => !!rules.acts.get(x.act?.from)?.a?.eff?.rows;
  const rank = (/** @type {PlaceRef} */ x) => (door(rules, x.act.id) ? -1 : drawn(x) ? 0.5 : order.indexOf(x.g || 'none'));
  // в группе запаса сначала то, что меняет само тело: у Круга Луны «Дикий облик» и «быстрый» бонусным действием
  // стоят раньше «Дикого спутника»
  const body = (/** @type {PlaceRef} */ x) => (x.act?.form ? 0 : 1);
  const auto = cls.map((x, i) => ({ x, i })).sort((a, b) => a.x.rank - b.x.rank || rank(a.x) - rank(b.x) || body(a.x) - body(b.x) || a.i - b.i).map((y) => y.x);
  // чего в своём теле не сделать («Лечение ячейкой в облике»), само не встаёт: место занимает то, что можно нажать
  const can = beast ? auto : auto.filter((x) => !asks(rules, x.act.id, 'form'));

  // само встаёт боевое; нет его вовсе — то, что есть: поле не пустует, когда нажать есть что
  const keen = (/** @type {PlaceRef[]} */ l) => { const k = l.filter((x) => !x.calm); return k.length ? k : l; };
  /** @type {Record<string, {all: PlaceRef[], auto: PlaceRef[]}>} */
  const f = {
    action: { all: by.action, auto: keen(by.action) }, bonus: { all: by.bonus, auto: keen(by.bonus) },
    reaction: { all: by.reaction, auto: keen(own.length && !beast ? own : by.reaction) }, cls: { all: auto, auto: can },
  };
  const base = fightPrefs(hero);
  const mine = fightPrefs(hero, look);
  /** @param {string} k @returns {PlaceList} */
  const mk = (k) => {
    const { all, auto: own1 } = f[k];
    const id = k === 'cls' ? 'fight.class' : 'fight.' + k;
    if (mine[k]) return { id, all, ...picked(mine[k], all), mine: true };
    if (!look || beast) return { id, all, ...picked(undefined, all, own1) };
    // свой облик без своего набора: действия облика, за ними то, что герой держит всегда
    const was = picked(base[k], all, own1);
    const first = own1.filter((x) => x.rank < 0 && !was.items.includes(x));
    return { id, all, items: [...first, ...was.items], picked: was.picked };
  };
  return { action: mk('action'), bonus: mk('bonus'), reaction: mk('reaction'), cls: mk('cls'),
    elements: { id: 'fight.elements', all: elements, items: elements, picked: false }, pools };
}

/**
 * Чем призвать: заклинания и умения героя с призывом, по кругу заклинания.
 * @param {any} sheet @param {any} rules
 * @returns {({kind: 'spell', rec: any, sp: any, cost: string} | {kind: 'act', act: any, cost: string})[]}
 */
export function callList(sheet, rules) {
  /** @type {any[]} */
  const out = [];
  for (const sp of sheet.spells || []) {
    const rec = rules.spells.get(sp.id);
    if (rec?.summon && !out.some((y) => y.kind === 'spell' && y.rec.id === rec.id)) out.push({ kind: 'spell', rec, sp, cost: (sheet.spells || []).find((/** @type {any} */ s) => s.id === rec.id && s.time)?.time ?? rec.time });
  }
  for (const a of sheet.acts || []) {
    if (rules.acts.get(a.id)?.a?.summon) out.push({ kind: 'act', act: a, cost: a.cost });
  }
  return out.sort((p, q) => (p.rec?.lvl ?? 0) - (q.rec?.lvl ?? 0));
}

/**
 * Чем герой может призвать (окно «Призвать» у «Призванных»), общими плитками. Свой выбор игрока тут не стоит.
 * @param {any} sheet @param {any} rules
 * @returns {{call: PlaceList}}
 */
export function summonPlaces(sheet, rules) {
  /** @type {PlaceRef[]} */
  const call = callList(sheet, rules).map((x) => (x.kind === 'spell'
    ? { key: `spell:${x.rec.id}`, place: 'sum.call', kind: 'spell', cost: x.cost, rank: 0, rec: x.rec, sp: x.sp }
    : { key: `act:${x.act.id}`, place: 'sum.call', kind: 'act', cost: x.cost, rank: 0, act: x.act }));
  return { call: { id: 'sum.call', all: call, items: call, picked: false } };
}
