// Что попадает в какое МЕСТО окна (Алексей 2026-12-20: «у каждого окна закреплённые места: здесь появляется вот это,
// здесь вот это, а заполняется по условиям»). Место — закреплённая зона окна (engine/ui/place.js); какие плитки
// в нём стоят у этого героя, решает ядро здесь, а не экран. Экран только рисует: имя, плитку, нажатие.
// План: /mnt/project-files/движок/ПЛАН-ШАБЛОНОВ-ОКОН.md. Первым сюда переехал «Бой» (поля по цене хода и блок класса).

import { grantFits } from './actions.js';
import { bodyBasic, wornAct } from './forms.js';

/**
 * Строка места: что стоит и чем это показать.
 * key — постоянное имя плитки (его помнит выбор игрока); place — имя места; rank — порядок внутри места;
 * g — группа блока класса: id общего запаса, 'own' (запас только этого умения) или 'none'.
 * @typedef {{key: string, place: string, kind: 'atk'|'spell'|'act'|'basic'|'sum', cost: string, rank: number,
 *   a?: any, rec?: any, sp?: any, act?: any, id?: string, g?: string}} PlaceRef
 * picked — стоит то, что игрок выбрал сам; mine — выбрал именно для нынешнего облика (без облика то же, что picked).
 * @typedef {{id: string, all: PlaceRef[], items: PlaceRef[], picked: boolean, mine?: boolean}} PlaceList
 */

/** Имена мест «Боя» сверху вниз. Порядок закреплён: у любого героя места стоят так. */
/** Места левой шторки (лист усилений), сверху вниз; лист один у всех героев, пустое место не рисуется. */
export const SIDE_PLACES = ['side.acts', 'side.spells', 'side.items', 'side.later'];
/** Места лотка под кубиками: что применить до броска (и к урону), «можно ещё к этому броску». */
export const TRAY_PLACES = ['tray.before', 'tray.more'];
/** Места правой шторки «Умения и магия»: по одному на раздел (умения, заклинания, книга, предметы, особенности); группы раздела лежат в его месте. */
export const RIGHT_PLACES = ['right.acts', 'right.spells', 'right.book', 'right.items', 'right.feats'];
/** Места «Призванных»: поля хода существа и то, что срабатывает само (на листе), чем призвать (окно «Призвать»). */
export const SUM_PLACES = ['sum.action', 'sum.bonus', 'sum.reaction', 'sum.auto', 'sum.call'];
export const FIGHT_PLACES = ['fight.action', 'fight.bonus', 'fight.reaction', 'fight.class'];

/** Облик зверя сейчас (лист зверя), если герой в облике. @param {any} hero @param {any} sheet */
const formOf = (hero, sheet) => (hero.state?.form && sheet.form && !sheet.form.missing ? sheet.form : null);

/**
 * Заклинание нужно в бою: что-то делает (урон, эффект, спасбросок, лечение, состояние) или идёт бонусным действием
 * и реакцией. @param {any} rec
 */
export function fightSpell(rec) {
  if (rec.where && !rec.where.includes('fight')) return false;
  if (rec.where?.includes('fight')) return true;
  // спасбросок сам по себе не значит бой (Свет: спасбросок, если предмет держит враг)
  return !!(rec.eff || rec.heal || rec.cond || rec.summon || rec.atk || rec.dmg || rec.area) || rec.time === 'bonus' || rec.time === 'reaction';
}

/** Оружие в руках? @param {any} hero @param {any} a строка атаки */
export function heldWeapon(hero, a) {
  if (a.kind !== 'weapon') return true;
  const it = (hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === a.uid);
  return !!it && ['main', 'off', 'both'].includes(it.eq);
}

/** Подходит ли атака под оплаченные умением (grant.only). @param {string} only @param {any} a */
export function grantOk(only, a) {
  // то же, что grantFits; метательным — и оружием, которое можно метнуть (метнут при атаке)
  if (only === 'thrown') return a.kind === 'weapon' && ((a.range === 'ranged' && (a.props || []).includes('thrown')) || (!!a.throw && !a.throw.impro));
  return grantFits(only, a);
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
  // вторая рука в бою двумя оружиями — бонусное действие
  if (a.kind === 'weapon' && a.hand === 'off') return 'bonus';
  if (a.kind !== 'spell') return 'action';
  return rules.spells.get(a.with)?.time || 'action';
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
  return sorted.filter((a) => {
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
 * Заклинания боя без атаки и умения с ценой хода (то, что нажимают в бою, кроме атак).
 * @param {any} sheet @param {any} rules
 * @returns {({kind: 'spell', rec: any, sp: any, cost: string} | {kind: 'act', act: any, cost: string})[]}
 */
export function fightMore(sheet, rules) {
  const inAtk = new Set((sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'spell').map((/** @type {any} */ a) => a.with));
  /** @type {any[]} */
  const out = [];
  const seen = new Set();
  for (const sp of sheet.spells || []) {
    if (seen.has(sp.id) || inAtk.has(sp.id)) continue;
    const rec = rules.spells.get(sp.id);
    if (!rec || !fightSpell(rec)) continue;
    seen.add(sp.id);
    out.push({ kind: 'spell', rec, sp, cost: rec.time });
  }
  out.sort((x, y) => x.rec.lvl - y.rec.lvl || x.rec.n.localeCompare(y.rec.n, 'ru'));
  for (const a of sheet.acts || []) {
    // метамагия выбирается при накладывании; «когда случится» — ядро предложит само после события; «само» — не нажимается
    // (действия тела, чей облик принят, на виду всегда: Чернильное облако осьминога)
    if (a.src?.kind === 'option' || (a.when && a.src?.kind !== 'creature') || a.cost === 'auto' || !a.cost || seen.has(a.id)) continue;
    // умение-атака — карточкой среди атак
    if (a.row) continue;
    if (wornAct(sheet, a.id)) continue;
    // кнопка вещи, которую открывает другая (заклинание, выпавшее Палочке чудес), — только пока открыта
    if (a.item && a.ok === false) continue;
    // боеприпасы тратит атака оружием — карточки «Использовать» без имени на «Бое» нет (шаг 2 доделки)
    if (ammoAct(rules, a)) continue;
    if (!['action', 'bonus', 'reaction', 'free'].includes(a.cost)) continue;
    // заклинание из вещи — в бою, только если оно для боя (Свет из шара — нет)
    if (a.item && a.spell && !fightSpell(rules.spells.get(a.spell) || {})) continue;
    seen.add(a.id);
    out.push({ kind: 'act', act: a, cost: a.cost });
  }
  return out;
}

/** Умение блока класса (класс, раса, черта), а не кнопка вещи и не действие тела облика. @param {any} a */
const isCls = (a) => !a.item && a.src?.kind !== 'creature';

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
 * Выбор игрока поверх списка «само»: выбранные по порядку (пропавшие пропускаются).
 * @param {string[]|undefined} keys что выбрал игрок @param {PlaceRef[]} all
 * @param {PlaceRef[]} [auto] что стоит само, пока игрок не выбирал (обычно всё)
 * @returns {{items: PlaceRef[], picked: boolean}}
 */
function picked(keys, all, auto = all) {
  if (!keys) return { items: auto, picked: false };
  const at = new Map(all.map((x) => [x.key, x]));
  return { items: /** @type {PlaceRef[]} */ (keys.map((key) => at.get(key)).filter((x) => !!x)), picked: true };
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
 * «Провоцированная атака» есть у каждого героя: сама встаёт у пустой реакции, поставить её можно всегда.
 *
 * ОБЛИК (sheet.look) — свой набор мест. Чужое тело: атаки существа, его особые действия и реакции с провоцированной
 * атакой, потом то своё, что в нём осталось (недоступного в листе нет). Своё тело с новыми силами (Звёздный облик):
 * первыми действия самого облика, дальше — прежний набор героя. Вышел из облика — стоит то, что было до него.
 * @param {any} hero @param {any} sheet @param {any} rules
 * @returns {{action: PlaceList, bonus: PlaceList, reaction: PlaceList, cls: PlaceList, pools: string[]}}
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
  const fist = (/** @type {any} */ a) => ((!armed && /d/.test(a.dmg || '')) || (!other && !atks.some((x) => x.kind === 'weapon')) ? 0 : 4);
  const byId = new Map((sheet.acts || []).map((/** @type {any} */ x) => [x.id, x]));
  for (const a of atks) {
    const rank = a.kind === 'creature' || (a.kind === 'act' && ofLook(byId.get(a.act))) ? -1 : a.kind === 'weapon' ? (heldWeapon(hero, a) ? 0 : 5) : a.kind === 'spell' || a.kind === 'act' ? 1 : fist(a);
    put({ key: `atk:${a.uid || a.with}`, kind: 'atk', cost: attackCost(hero, rules, a), rank, a });
  }
  /** @type {PlaceRef[]} */
  const cls = [];
  for (const x of fightMore(sheet, rules)) {
    if (x.kind === 'act' && isCls(x.act)) {
      cls.push({ key: `act:${x.act.id}`, place: 'fight.class', kind: 'act', cost: x.act.cost, rank: ofLook(x.act) ? -1 : 0, act: x.act, g: poolOf(sheet, rules, x.act) });
      continue;
    }
    if (x.kind === 'spell') put({ key: `spell:${x.rec.id}`, kind: 'spell', cost: x.cost, rank: 2, rec: x.rec, sp: x.sp });
    else put({ key: `act:${x.act.id}`, kind: 'act', cost: x.cost, rank: ofLook(x.act) ? -0.5 : 3, act: x.act });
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
  const order = ['own', 'none', ...pools];
  const rank = (/** @type {PlaceRef} */ x) => order.indexOf(x.g || 'none');
  // в группе запаса сначала то, что меняет само тело: у Круга Луны «Дикий облик» и «быстрый» бонусным действием
  // стоят раньше «Дикого спутника»
  const body = (/** @type {PlaceRef} */ x) => (x.act?.form ? 0 : 1);
  const auto = cls.map((x, i) => ({ x, i })).sort((a, b) => a.x.rank - b.x.rank || rank(a.x) - rank(b.x) || body(a.x) - body(b.x) || a.i - b.i).map((y) => y.x);
  // чего в своём теле не сделать («Лечение ячейкой в облике»), само не встаёт: место занимает то, что можно нажать
  const can = beast ? auto : auto.filter((x) => !asks(rules, x.act.id, 'form'));

  /** @type {Record<string, {all: PlaceRef[], auto: PlaceRef[]}>} */
  const f = {
    action: { all: by.action, auto: by.action }, bonus: { all: by.bonus, auto: by.bonus },
    reaction: { all: by.reaction, auto: own.length && !beast ? own : by.reaction }, cls: { all: auto, auto: can },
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
  return { action: mk('action'), bonus: mk('bonus'), reaction: mk('reaction'), cls: mk('cls'), pools };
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
    if (rec?.summon && !out.some((y) => y.kind === 'spell' && y.rec.id === rec.id)) out.push({ kind: 'spell', rec, sp, cost: rec.time });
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
