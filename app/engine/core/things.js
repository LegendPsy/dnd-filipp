// @ts-check
// Вещи, деньги, ручные правки, режимы, призванные, уровень — простые команды ядра.
// Подробные экраны этого (инвентарь C5, повышение уровня C6, призыв C7) строятся поверх этих команд.

import * as D from '../format/dict.js';
import { chargesOf } from './mods.js';
import { castOf, walkHero } from '../format/hero.js';
import { onList, tableOf } from '../format/allow.js';
import { kinId } from '../format/kin.js';
import { bookRules } from './book.js';
import { Report } from '../format/check.js';
import { cast } from './actions.js';
import { endOn } from './life.js';
import { attunedCount, derive } from './derive.js';
import { asideEntry, fitLevel, giveBack, levelState, putAside } from './level-fit.js';
import { fightNew, fightPlaces, fightPrefs } from './places.js';
import { gmClamp } from './gm.js';
import { restShort } from './time.js';
import { isArm, isUse } from './ready.js';
import { SOULS, soulDrop } from './souls.js';
import { pileOf } from './pile.js';
import { boxOf, boxContents, isInside, isMount, ownWeight, RIFT } from './load.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Новый uid вещи или призванного: приставка + следующий номер. @param {string[]} have @param {string} pre */
export function newUid(have, pre) {
  let n = 1;
  for (const u of have) {
    const m = new RegExp(`^${pre}(\\d+)$`).exec(u);
    if (m) n = Math.max(n, Number(m[1]) + 1);
  }
  return `${pre}${n}`;
}

/** @param {Ctx} c @param {string} uid */
function itemOf(c, uid) {
  const it = (c.h.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
  if (!it) c.no('none', 'Такой вещи в сумке нет');
  return it;
}

/** Проклятие записи вещи: объект (И9) или просто true. @param {any} rec @returns {any} */
export const curseOf = (rec) => (rec?.curse ? (rec.curse === true ? {} : rec.curse) : undefined);

/**
 * Проклятие сработало: вещь помечается it.cu, событие item.curse. Проклятие известно игроку только с этой минуты (DMG, «Проклятия»).
 * @param {Ctx} c @param {any} it
 */
function curseOn(c, it) {
  if (it.cu) return;
  it.cu = true;
  c.emit('item.curse', { uid: it.uid });
}

/**
 * Проклятие не пускает: снять настройку (attune), снять с себя (wear), расстаться с вещью (part) — отказ «что сделать».
 * @param {Ctx} c @param {any} it @param {'attune'|'wear'|'part'} what
 */
function curseLock(c, it, what) {
  if (!it.cu) return;
  const cu = curseOf(c.rules.items.get(it.id));
  if (!cu?.lock?.includes(what)) return;
  const end = cu.end === 'wish' ? 'заклинание «Исполнение желаний»' : cu.end === 'dm' ? 'то, что назовёт мастер' : 'заклинание «Снятие проклятия» или похожая магия';
  const msg = { attune: 'Проклятие держит настройку', wear: 'Проклятая вещь не снимается', part: 'Проклятие не даёт расстаться с вещью' }[what];
  c.no('curse', `${msg}. Снимет его ${end}: когда проклятие снято, нажмите «Проклятие снято»`, { go: 'item.uncurse' });
}

/**
 * Подходит ли основа волшебной вещи: rec.base {cat, of?} — из списка of или любая вещь этой категории.
 * @param {any} rules @param {any} rec @param {string} id
 */
export function baseFits(rules, rec, id) {
  if (!rec?.base) return false;
  if (rec.base.of) return rec.base.of.includes(id);
  const b = rules.items.get(id);
  // у ружья с магазином заряды — патроны: вещи со своими зарядами оно основой не станет
  return !!b && !b.magic && b.cat === rec.base.cat && !(b.charges && chargesOf(rec));
}

/** Из чего может быть волшебная вещь поверх обычной, по алфавиту. @param {any} rules @param {any} rec @returns {string[]} */
export function basesOf(rules, rec) {
  if (!rec?.base) return [];
  const all = rec.base.of || [...rules.items.values()].filter((/** @type {any} */ b) => !b.archive).map((/** @type {any} */ b) => b.id);
  return all.filter((/** @type {string} */ id) => rules.items.has(id) && baseFits(rules, rec, id))
    .sort((/** @type {string} */ a, /** @type {string} */ b) => rules.items.get(a).n.localeCompare(rules.items.get(b).n, 'ru'));
}

/** item.add {id?, n?, name?, note?, base?, hid?, price?, sp?, ch?}: hid — находка не изучена (что это и волшебная ли — неизвестно); note — описание словами игрока. @param {Ctx} c @param {any} cmd @param {boolean} [alone] не в стопку: вещь уйдёт вместе с эффектом */
export function itemAdd(c, cmd, alone = false) {
  if (cmd.id === undefined && !cmd.name) c.no('need', 'Что взять: вещь из правил или своё название', { need: { field: 'name', n: 'Название вещи' } });
  if (cmd.id !== undefined && !c.rules.items.has(cmd.id)) c.no('unknown', 'Такой вещи нет в правилах. Добавьте её своей: с названием');
  const bag = (c.h.bag = c.h.bag || { items: [], money: {} });
  const uid = newUid(bag.items.map((/** @type {any} */ x) => x.uid), 'i');
  /** @type {any} */
  const it = { uid };
  if (cmd.id !== undefined) it.id = cmd.id;
  else it.name = cmd.name;
  if (cmd.note?.trim()) it.note = cmd.note.trim();
  if (cmd.n && cmd.n > 1) it.n = cmd.n;
  if (cmd.comp !== undefined) {
    if (!c.rules.spells.get(cmd.comp)?.mat?.gp) c.no('bad', 'У этого заклинания нет компонента с ценой');
    it.comp = cmd.comp;
  }
  if (cmd.base !== undefined) {
    const rec = c.rules.items.get(cmd.id);
    if (!baseFits(c.rules, rec, cmd.base)) c.no('bad', 'Эта вещь не бывает из такой основы. Выберите основу из списка');
    it.base = cmd.base;
  }
  else if (cmd.id !== undefined) {
    // основа одна (абордажная сабля пирата — всегда короткий меч): выбирать нечего
    const of = c.rules.items.get(cmd.id)?.base?.of;
    if (of?.length === 1) it.base = of[0];
  }
  if (cmd.hid) it.hid = true;
  // свиток-находка книги приключения: заклинание на нём уже записано (И12)
  const rec0 = cmd.id !== undefined ? c.rules.items.get(cmd.id) : null;
  if (rec0?.sp) it.sp = rec0.sp;
  // вещь приходит не полной: в ней копят (жезл поглощения начинает с нуля, сколько уже есть — говорит мастер)
  const start = rec0?.magic?.charges?.start;
  if (start !== undefined && Number.isInteger(rec0?.magic?.charges?.max)) it.ch = rec0.magic.charges.max - start;
  // из запасов партии: что записано на свитке и сколько зарядов потрачено — как положили (ОЩ-49)
  if (cmd.sp !== undefined && rec0 && !rec0.sp && c.rules.spells.has(cmd.sp) && (rec0.acts || []).some((/** @type {any} */ a) => a.scroll !== undefined || a.store)) it.sp = cmd.sp;
  if (cmd.ch > 0 && rec0 && chargesOf(rec0)) it.ch = cmd.ch;
  if (cmd.price !== undefined) {
    if (!(cmd.price >= 0)) c.no('bad', 'Цена: 0 и больше');
    it.price = cmd.price;
  }
  // новая вещь к бою сама не встаёт: то, что было на «Бое», остаётся там отметками (ready.js)
  readyInit(c);
  // такая же уже лежит: одна плитка «Зелье лечения · 3», и «Бой» считает все (ПТ-6)
  const pile = alone ? undefined : pileOf(bag.items, it, c.rules);
  if (pile) {
    pile.n = (pile.n ?? 1) + (it.n ?? 1);
    c.emit('item.add', { uid: pile.uid });
    c.out.uid = pile.uid;
    c.dirty();
    return;
  }
  bag.items.push(it);
  c.emit('item.add', { uid });
  // проклятие «при себе» (камень неудачи) действует сразу, как вещь у героя — если он уже знает, что это за вещь
  if (it.id !== undefined && !it.hid && curseOf(c.rules.items.get(it.id))?.on === 'carry') curseOn(c, it);
  c.out.uid = uid;
  c.dirty();
}

/**
 * Вещь ушла из сумки (продана, выброшена, выпита, рассыпалась на последнем заряде, стала другой вещью):
 * её счётчики «раз в день» (state.res по id действия вещи) уходят вместе с ней, если такой вещи в сумке больше нет.
 * Иначе запись героя держала бы ресурс без хозяина и следующая команда получала бы отказ. Зовётся из apply после каждой команды.
 * @param {Ctx} c @param {any} before герой до команды
 */
export function itemResTidy(c, before) {
  const res = c.h.state?.res;
  if (!res || !Object.keys(res).length) return;
  const now = new Set((c.h.bag?.items || []).map((/** @type {any} */ x) => x.id));
  /** @param {any[]|undefined} list @param {string[]} out */
  const ids = (list, out) => { for (const a of list || []) { out.push(a.id); ids(a.eff?.acts, out); } return out; };
  for (const x of before.bag?.items || []) {
    if (x.id === undefined || now.has(x.id)) continue;
    for (const id of ids(c.rules.items.get(x.id)?.acts, [])) delete res[id];
  }
}

/** item.drop {uid, n?}: выбросить всё или часть. Что лежало внутри, остаётся в сумке. @param {Ctx} c @param {any} cmd */
export function itemDrop(c, cmd) {
  const it = itemOf(c, cmd.uid);
  curseLock(c, it, 'part');
  const have = it.n ?? 1;
  const n = Math.min(have, cmd.n ?? have);
  if (n < 1) c.no('bad', 'Сколько выбросить: 1 и больше');
  if (n < have) {
    it.n = have - n;
    if (it.n === 1) delete it.n;
  } else {
    if (it.eq) c.emit('item.off', { uid: it.uid });
    c.h.bag.items = c.h.bag.items.filter((/** @type {any} */ x) => x !== it);
    for (const x of c.h.bag.items) if (x.in === it.uid) delete x.in;
  }
  c.emit('item.drop', { uid: cmd.uid, n });
  c.dirty();
}

/**
 * Подходит ли заклинание вещи, которая его хранит (Act.store): круг и, если названы, списки классов (учебник Стриксхейвена:
 * только из своих двух). null — подходит, иначе слова отказа.
 * @param {Ctx} c @param {any} s store @param {any} sp запись заклинания @returns {string|null}
 */
export function storeWhy(c, s, sp) {
  const lo = s.lvl ?? s.min ?? 1;
  const hi = s.lvl ?? s.max ?? 9;
  if (sp.lvl < lo || sp.lvl > hi) return lo === hi ? (lo ? `В этой вещи заклинание ${lo} круга` : 'В этой вещи заговор') : `В этой вещи заклинание ${lo}–${hi} круга`;
  // вложить можно только то, что накладывают действием или от минуты (самоцветы заклинаний)
  if (s.long && ['bonus', 'reaction'].includes(sp.time)) return `«${sp.n}» накладывают ${sp.time === 'bonus' ? 'бонусным действием' : 'реакцией'}, а эта вещь принимает заклинания, которые накладывают действием или от минуты`;
  // заклинание даёт само умение, и только такое, что накладывают действием (Магия джиннов)
  if (s.act && sp.time !== 'action') return `«${sp.n}» накладывают не действием, а здесь нужно такое`;
  if (s.cls && !onList(c.h, sp, s.cls.map((/** @type {string} */ x) => castOf(c.rules, x)?.list ?? x))) {
    return `«${sp.n}» нет в списках этой вещи: ${s.cls.map((/** @type {string} */ x) => (c.rules.classes.get(x)?.n ?? x).toLowerCase()).join(' или ')}`;
  }
  return null;
}

/**
 * item.write {uid, spell}: какое заклинание записано на свитке заклинания. Круг заклинания — круг свитка;
 * чтобы поменять запись, пишут заново.
 * @param {Ctx} c @param {any} cmd
 */
export function itemWrite(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const rec = it.id !== undefined ? c.rules.items.get(it.id) : null;
  const act = (rec?.acts || []).find((/** @type {any} */ a) => a.scroll !== undefined || a.store);
  if (!act) c.no('bad', 'Заклинание записывают только на свиток заклинания или в вещь, которая хранит заклинания');
  const sp = c.rules.spells.get(cmd.spell);
  if (!sp) c.no('unknown', 'Такого заклинания нет в правилах');
  if (act.store) {
    const why = storeWhy(c, act.store, sp);
    if (why) c.no('bad', why);
  } else if (sp.lvl !== act.scroll) c.no('bad', act.scroll ? `На этот свиток записывают заклинание ${act.scroll} круга` : 'На этот свиток записывают заговор');
  it.sp = cmd.spell;
  c.emit('item.write', { uid: it.uid, spell: cmd.spell });
  c.dirty();
}

/** item.n {uid, n}: сколько штук теперь. Меньше — часть выброшена (item.drop), больше — прибавилось (item.add). @param {Ctx} c @param {any} cmd */
export function itemCount(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (!(cmd.n >= 1)) c.no('bad', 'Сколько штук: 1 и больше. Чтобы убрать вещь совсем, выбросьте её');
  const have = it.n ?? 1;
  if (cmd.n < have) curseLock(c, it, 'part');
  if (cmd.n === have) c.no('same', `Их и так ${have}`);
  if (cmd.n > 1) it.n = cmd.n;
  else delete it.n;
  if (cmd.n < have) c.emit('item.drop', { uid: it.uid, n: have - cmd.n });
  else c.emit('item.add', { uid: it.uid });
  c.dirty();
}

/**
 * item.unpack {uid}: набор снаряжения раскладывается на вещи из него (contains), сам набор уходит.
 * Вещи набора кладутся отдельными строками, чтобы у каждой был свой вес и своё число.
 * @param {Ctx} c @param {any} cmd
 */
export function itemUnpack(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const rec = c.rules.items.get(it.id);
  if (rec?.cat !== 'pack' || !rec.contains?.length) c.no('bad', 'Разобрать можно только набор снаряжения');
  const packs = it.n ?? 1;
  const bag = c.h.bag;
  readyInit(c);
  bag.items = bag.items.filter((/** @type {any} */ x) => x !== it);
  c.emit('item.drop', { uid: it.uid, n: packs });
  /** @type {string[]} */
  const uids = [];
  for (const x of rec.contains) {
    if (!c.rules.items.has(x.id)) continue;
    const one = c.rules.items.get(x.id);
    const uid = newUid(bag.items.map((/** @type {any} */ y) => y.uid), 'i');
    /** @type {any} */
    const add = { uid, id: x.id };
    // пачка в наборе (стрелы, шарики) — целая пачка штук
    const n = (x.n ?? 1) * (one.qty ?? 1) * packs;
    if (n > 1) add.n = n;
    bag.items.push(add);
    uids.push(uid);
    c.emit('item.add', { uid });
  }
  c.out.uids = uids;
  c.dirty();
}

/** С чем не уживается место: щит занимает вторую руку, двуручное — обе (PHB, «Щит», свойство «двуручное»). @type {Record<string, string[]>} */
const HANDS = { main: ['main', 'both'], off: ['off', 'both', 'shield'], shield: ['off', 'both', 'shield'], both: ['main', 'off', 'both', 'shield'] };
/** Какие места освобождаются, когда вещь кладут сюда. @param {string} slot */
const clash = (slot) => HANDS[slot] ?? (slot === 'worn' ? [] : [slot]);

/**
 * item.wear {uid, slot}: надеть или взять в руки; что было на этом месте — снимается.
 * В бою: доспех не надеть (это минуты), щит — действием (PHB, «Надевание и снятие доспехов»).
 * @param {Ctx} c @param {any} cmd
 */
export function itemWear(c, cmd) {
  const it = itemOf(c, cmd.uid);
  readyInit(c);
  if (!D.EQ_SLOTS.includes(cmd.slot)) c.no('bad', 'Такого места на герое нет');
  const rec = c.rules.items.get(it.id ?? it.base);
  const cat = rec?.cat;
  if (cat === 'armor' && cmd.slot !== 'armor') c.no('bad', 'Доспех надевают на тело');
  if (cat === 'shield' && cmd.slot !== 'shield') c.no('bad', 'Щит держат в руке для щита');
  if (cat === 'weapon' && !['main', 'off', 'both'].includes(cmd.slot)) c.no('bad', 'Оружие держат в руках');
  if (cmd.slot === 'armor' && cat !== 'armor' && cat !== undefined) c.no('bad', 'На тело надевают только доспех');
  if (cmd.slot === 'shield' && cat !== 'shield' && cat !== undefined) c.no('bad', 'Сюда берут только щит');
  if (c.fight && cmd.slot === 'armor') c.no('fight', 'Доспех надевается минуты: в бою не успеть. Закончите бой', { go: 'fight.end' });
  if (c.fight && cmd.slot === 'shield') c.spend('action');
  // из стопки (два кинжала) берётся одна штука: остальные остаются в сумке новой строкой и идут во вторую руку
  if ((it.n ?? 1) > 1) {
    const bag = c.h.bag;
    const rest = { ...structuredClone(it), uid: newUid(bag.items.map((/** @type {any} */ x) => x.uid), 'i') };
    rest.n = it.n - 1;
    if (rest.n === 1) delete rest.n;
    delete rest.eq;
    delete rest.att;
    delete it.n;
    bag.items.splice(bag.items.indexOf(it) + 1, 0, rest);
    c.emit('item.split', { uid: it.uid, to: rest.uid });
    c.out.rest = rest.uid;
  }
  const off = c.h.bag.items.filter((/** @type {any} */ x) => x !== it && x.eq !== undefined
    && (clash(cmd.slot).includes(x.eq) || (cmd.slot !== 'worn' && clash(x.eq).includes(cmd.slot))));
  for (const x of off) curseLock(c, x, 'wear');
  for (const x of off) {
    delete x.eq;
    // оружие, ушедшее из рук, остаётся подготовленным к бою: «Бой» по-прежнему его показывает
    if (isArm(c.rules, x)) x.rdy = true;
    c.emit('item.off', { uid: x.uid });
  }
  it.eq = cmd.slot;
  delete c.st.thrown;
  delete it.away;
  delete it.in;
  c.emit('item.on', { uid: it.uid, slot: cmd.slot });
  // «кончается, если наденет доспех» (Доспехи мага)
  if (cmd.slot === 'armor') endOn(c, 'don-armor');
  // «кончается от среднего или тяжёлого доспеха и щита» (Песнь клинка): снял их потом — сама не вернётся
  if (cmd.slot === 'shield' || (cmd.slot === 'armor' && ['medium', 'heavy'].includes(rec?.armor?.cat))) endOn(c, 'don-bulk');
  // проклятие «как наденешь» (демонический доспех, шлем твердолобости): срабатывает сразу
  if (curseOf(rec)?.on === 'wear' && !it.hid) curseOn(c, it);
  c.dirty();
}

/** item.off {uid}. @param {Ctx} c @param {any} cmd */
export function itemOff(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (it.eq === undefined) c.no('none', 'Эта вещь и так не надета');
  curseLock(c, it, 'wear');
  if (c.fight && it.eq === 'armor') c.no('fight', 'Доспех снимается минуты: в бою не успеть. Закончите бой', { go: 'fight.end' });
  if (c.fight && it.eq === 'shield') c.spend('action');
  delete it.eq;
  c.emit('item.off', { uid: it.uid });
  c.dirty();
}

/**
 * item.ready {uid, on}: взять к бою или убрать из боя (ready.js): оружие и вещи, которыми пользуются из сумки.
 * Взятого может быть сколько угодно; оружие «Бой» при атаке берёт в руку сам, без траты хода. Лежало в рюкзаке — достаётся.
 * Убрать из боя — и из рук тоже.
 * @param {Ctx} c @param {any} cmd
 */
export function itemReady(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (!isArm(c.rules, it) && !isUse(c.rules, it)) c.no('bad', 'К бою берут оружие, зелья, свитки и то, чем пользуются из сумки. Другие вещи надевают или берут в руку на «Экипировке»');
  readyInit(c);
  if (cmd.on) {
    it.rdy = true;
    if (it.in !== undefined) {
      const from = it.in;
      delete it.in;
      c.emit('item.put', { uid: it.uid, from });
    }
  } else {
    if (['main', 'off', 'both'].includes(it.eq)) {
      curseLock(c, it, 'wear');
      delete it.eq;
      c.emit('item.off', { uid: it.uid });
    }
    it.rdy = false;
  }
  c.emit('item.ready', { uid: it.uid, on: !!cmd.on });
  c.dirty();
}

/**
 * Герой, у которого вещи этого вида ещё не отмечали (оружие; вещи из сумки): на «Бое» было видно всё, так и записать,
 * прежде чем что-то менять. Дальше новая вещь (находка) к бою только по отметке.
 * @param {Ctx} c
 */
export function readyInit(c) {
  for (const kind of [isArm, isUse]) {
    const list = (c.h.bag?.items || []).filter((/** @type {any} */ x) => kind(c.rules, x));
    if (list.some((/** @type {any} */ x) => x.rdy !== undefined)) continue;
    for (const x of list) if (!x.eq) x.rdy = true;
  }
}

/** item.pick {uid}: поднять брошенное оружие — оно снова наготове (в руку возьмётся при атаке). @param {Ctx} c @param {any} cmd */
export function itemPick(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (!it.away) c.no('none', 'Это оружие не брошено: оно у вас');
  delete it.away;
  delete c.st.thrown;
  it.rdy = true;
  c.emit('item.pick', { uid: it.uid });
  c.dirty();
}

/**
 * Брошенное оружие уходит из руки и лежит, пока его не поднимут (item.pick). Из стопки уходит одна штука.
 * @param {Ctx} c @param {string} uid
 */
export function itemAway(c, uid) {
  const it = itemOf(c, uid);
  readyInit(c);
  const bag = c.h.bag;
  if ((it.n ?? 1) > 1) {
    const one = { ...structuredClone(it), uid: newUid(bag.items.map((/** @type {any} */ x) => x.uid), 'i') };
    delete one.n;
    delete one.eq;
    delete one.att;
    one.away = 'bag';
    it.n -= 1;
    if (it.n === 1) delete it.n;
    bag.items.splice(bag.items.indexOf(it) + 1, 0, one);
    c.emit('item.split', { uid: it.uid, to: one.uid });
    c.emit('item.away', { uid: one.uid });
    c.out.away = one.uid;
  } else {
    it.away = it.eq ?? 'bag';
    delete it.eq;
    it.rdy = true;
    c.emit('item.away', { uid: it.uid });
    c.out.away = it.uid;
  }
  c.dirty();
}

/**
 * Кто может настроиться на вещь (DMG, «Настройка»; magic.by). Кто — любой из списков: класс (cls), заклинатель (caster),
 * раса или её разновидность (race: dwarf, gnome-mark-of-scribing), вид существа (type), предыстория (bg), владение навыком
 * (skill), язык (lang), Интеллект не ниже (int). И вместе с этим — все «и»: мировоззрение (align: коды dict.ALIGNMENTS),
 * размер (size). «Использование магических предметов» вора и «Учёный по магическим предметам» изобретателя (x.anyitem)
 * снимают требования класса, расы и уровня. Мировоззрение, которое герой не записал, не мешает: его знает только игрок.
 * @param {Ctx} c @param {any} by @returns {boolean}
 */
export function attuneFits(c, by) {
  const sh = c.sheet();
  const h = c.h;
  const b = h.build || {};
  const race = c.rules.races.get(b.race);
  const races = new Set([b.race, b.sub ? `${b.race}-${b.sub}` : '', ...(race?.kin || [])]);
  const who = [
    by.cls && by.cls.some((/** @type {string} */ k) => (sh.levels?.[k] ?? 0) > 0),
    by.caster && (sh.spellcasting || []).length > 0,
    by.race && by.race.some((/** @type {string} */ r) => races.has(r)),
    by.type && by.type.includes(race?.type ?? 'humanoid'),
    by.bg && by.bg.includes(b.bg),
    by.skill && by.skill.some((/** @type {string} */ s) => sh.prof?.skills?.includes(s)),
    by.lang && by.lang.some((/** @type {string} */ l) => sh.langs?.includes(l)),
    by.int !== undefined && (sh.scores?.int ?? 0) >= by.int,
  ];
  const asked = ['cls', 'caster', 'race', 'type', 'bg', 'skill', 'lang', 'int'].some((k) => by[k] !== undefined);
  if (asked && !who.some(Boolean) && !(sh.x?.anyitem && (by.cls || by.caster || by.race || by.type))) return false;
  const al = h.who?.align;
  if (by.align && al && al !== 'any' && !by.align.includes(al)) return false;
  if (by.size && !by.size.includes(race?.size ?? 'medium')) return false;
  return true;
}

/** item.attune {uid, on}: настройка на вещь (не больше трёх; это короткий отдых — не в бою). @param {Ctx} c @param {any} cmd */
export function itemAttune(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const rec = c.rules.items.get(it.id);
  if (!rec?.magic?.attune) c.no('bad', 'На эту вещь настраиваться не нужно');
  if (c.fight) c.no('fight', 'Настройка занимает короткий отдых: в бою не успеть', { go: 'fight.end' });
  if (cmd.on) {
    // кто может настроиться (DMG, «Настройка»: «требуется настройка волшебником» и т. п.)
    const by = rec.magic.by;
    if (by && !it.att && !attuneFits(c, by)) c.no('who', `Требуется настройка ${rec.magic.attune}. Отдайте вещь тому, кто может`);
    // вещи с вливанием изобретателя, которым нужна настройка, тоже занимают место
    const n = attunedCount(c.h, c.rules);
    // больше трёх — только умением (x.attune: Знаток волшебных вещей изобретателя — 4, 5, 6)
    const max = Math.max(3, c.sheet().x?.attune ?? 0);
    if (!it.att && n >= max) c.no('three', `Настроено уже ${max}. Сначала снимите настройку с одной`);
    it.att = true;
  } else {
    curseLock(c, it, 'attune');
    delete it.att;
  }
  c.emit('item.attune', { uid: it.uid, on: !!cmd.on });
  // проклятие по умолчанию срабатывает при настройке (DMG: «настройка на вещь распространяет проклятие на вас»)
  const cu = curseOf(rec);
  if (cmd.on && cu && (cu.on ?? 'attune') === 'attune') curseOn(c, it);
  c.dirty();
}

/** money.add {cp?, sp?, ep?, gp?, pp?}: прибавить или убавить монеты (не ниже нуля). @param {Ctx} c @param {any} cmd */
export function moneyAdd(c, cmd) {
  const money = { ...(c.h.bag.money || {}) };
  /** @type {Record<string, number>} */
  const delta = {};
  for (const k of Object.keys(D.COINS)) {
    const v = cmd[k];
    if (!v) continue;
    const now = (money[k] || 0) + v;
    if (now < 0) c.no('no-money', `Монет «${k}» не хватает: есть ${money[k] || 0}`);
    if (now) money[k] = now;
    else delete money[k];
    delta[k] = v;
  }
  c.h.bag.money = money;
  c.emit('money', delta);
}

/** res.set {res, used}: поправить ресурс вручную. @param {Ctx} c @param {any} cmd */
export function resSet(c, cmd) {
  const r = c.sheet().res[cmd.res];
  if (!r) c.no('none', 'Такого ресурса у героя нет');
  if (cmd.used < 0 || cmd.used > r.max) c.no('bad', `Потрачено от 0 до ${r.max}`);
  const st = c.st;
  const was = r.gain ? r.used : st.res?.[cmd.res] || 0;
  st.res = { ...(st.res || {}) };
  // запас, который копят, помнит накопленное с минусом
  const next = r.gain ? cmd.used - r.max : cmd.used;
  if (next) st.res[cmd.res] = next;
  else delete st.res[cmd.res];
  if (cmd.res === SOULS && cmd.used > was) soulDrop(st, cmd.used - was);
  if (cmd.used > was) c.emit('res.spend', { res: cmd.res, n: cmd.used - was });
  if (cmd.used < was) c.emit('res.gain', { res: cmd.res, n: was - cmd.used });
  c.dirty();
}

/** slot.set {lvl, used}: поправить ячейки вручную. @param {Ctx} c @param {any} cmd */
export function slotSet(c, cmd) {
  const s = c.sheet().slots[cmd.lvl - 1];
  if (!s) c.no('none', `Ячеек ${cmd.lvl} круга у героя нет`);
  if (cmd.used < 0 || cmd.used > s.max + s.extra) c.no('bad', `Потрачено от 0 до ${s.max + s.extra}`);
  const st = c.st;
  st.slots = st.slots || {};
  const was = st.slots.used?.[cmd.lvl] || 0;
  st.slots.used = { ...(st.slots.used || {}) };
  if (cmd.used) st.slots.used[cmd.lvl] = cmd.used;
  else delete st.slots.used[cmd.lvl];
  for (let i = was; i < cmd.used; i++) c.emit('slot.spend', { lvl: cmd.lvl });
  for (let i = cmd.used; i < was; i++) c.emit('slot.gain', { lvl: cmd.lvl });
  c.dirty();
}

/** hd.set {die, used}: поправить кости хитов вручную. @param {Ctx} c @param {any} cmd */
export function hdSet(c, cmd) {
  const h = c.sheet().hd[cmd.die];
  if (!h) c.no('none', `Костей хитов к${cmd.die} у героя нет`);
  if (cmd.used < 0 || cmd.used > h.max) c.no('bad', `Потрачено от 0 до ${h.max}`);
  const hd = { ...(c.st.hd || {}) };
  if (cmd.used) hd[cmd.die] = cmd.used;
  else delete hd[cmd.die];
  c.st.hd = hd;
  c.dirty();
}

/** insp.set {n}: вдохновение (даёт мастер). @param {Ctx} c @param {any} cmd */
export function inspSet(c, cmd) {
  if (cmd.n < 0) c.no('bad', 'Вдохновение — 0 и больше');
  c.st.insp = cmd.n;
  c.emit('insp', { n: cmd.n });
}

/** Без этого правила запись героя уже не сходится: что-то взято по нему. @param {Ctx} c @param {any} house */
function used(c, house) {
  const before = new Report(), after = new Report();
  walkHero(c.h, c.rules, before);
  const next = { ...c.h, house };
  walkHero(next, tableOf(c.rules, next), after);
  return after.errs.some((e) => !before.errs.includes(e));
}

/**
 * Домашние правила после одного решения; черновик создания (create.js) решает так же.
 * @param {any} hero @param {'opt'|'rules'} kind @param {string} k @param {boolean} on @param {import('../format/allow.js').Tables} [table]
 */
export function houseWith(hero, kind, k, on, table) {
  // «Дополнительные умения классов» записаны по-старому одной отметкой вместе с заменами: разделить, чтобы снять только замены
  const split = k === 'swaps' && !on && hero.house?.opt?.tce && table;
  /** @type {any} */
  const house = { ...((split ? split.set(hero, { k: 'book:tce/cf', v: 'yes' }) : hero.house) || {}) };
  const part = { ...(house[kind] || {}) };
  if (on) part[k] = true;
  else delete part[k];
  if (Object.keys(part).length) house[kind] = part;
  else delete house[kind];
  return { house, split: !!split };
}

/**
 * house.set {opt|rule, on}: домашнее правило включено или выключено (черты, мультикласс, средние хиты, вдохновение-переброс).
 * Выключить можно, только если герой без него остаётся верным: иначе общая проверка героя откажет.
 * @param {Ctx} c @param {any} cmd
 */
export function houseSet(c, cmd) {
  const [kind, k] = /** @type {['opt'|'rules'|null, any]} */ (cmd.opt !== undefined ? ['opt', cmd.opt] : cmd.rule !== undefined ? ['rules', cmd.rule] : [null, null]);
  if (!kind) c.no('bad', 'Выберите правило из списка');
  const dict = kind === 'opt' ? D.OPTIONAL : D.HOUSE_RULES;
  if (!Object.hasOwn(dict, k)) c.no('bad', 'Такого правила нет');
  const { house, split } = houseWith(c.h, kind, k, !!cmd.on, c.rules.table);
  // правилом уже пользуются (взят второй класс, черта): выключить — значит сломать взятое. Говорим, что сделать
  if (!cmd.on && used(c, house)) {
    const two = k === 'multi' ? [...new Set(c.h.build.lv.map((/** @type {any} */ e) => c.rules.classes.get(e.cls)?.n || e.cls))] : [];
    c.no('in-use', two.length > 1 ? `У героя уже не один класс: ${two.join(', ')}. Чтобы выключить правило, отмените в «Пути героя» уровни второго класса`
      : 'Герой уже пользуется этим правилом. Чтобы выключить его, отмените в «Пути героя» уровень, где оно понадобилось', { go: 'grow' });
  }
  if (Object.keys(house).length) c.h.house = house;
  else delete c.h.house;
  if (split) { c.rules = tableOf(c.rules, c.h); c._subst = null; }
  c.dirty();
  c.emit('house', { k: `${kind}.${k}`, on: !!cmd.on });
}

/** Самое длинное поле характера, в знаках: абзац-другой, а не повесть. Заметки игрока длиннее. */
const ABOUT_MAX = 600;
const NOTES_MAX = 3000;

/**
 * who.about {k, v}: записать поле характера своими словами или заметки игрока (k = 'notes': имена, места, обещания);
 * пустой текст стирает поле. @param {Ctx} c @param {any} cmd
 */
export function whoAbout(c, cmd) {
  const notes = cmd.k === 'notes';
  if (!notes && !Object.hasOwn(D.ABOUT, cmd.k)) c.no('bad', `Такого поля характера нет. Есть: ${Object.values(D.ABOUT).join(', ')}, Заметки`);
  const v = String(cmd.v).trim();
  const max = notes ? NOTES_MAX : ABOUT_MAX;
  if (v.length > max) c.no('long', `Сократите до ${max} знаков: сейчас ${v.length}`);
  const about = { ...(c.h.who.about || {}) };
  if (v) about[cmd.k] = v;
  else delete about[cmd.k];
  c.h.who = { ...c.h.who, about };
  if (!Object.keys(about).length) delete c.h.who.about;
  c.emit('who.about', { k: cmd.k });
}

/** Самый большой портрет в знаках (картинка уменьшена экраном до 384 точек, webp; с запасом). */
const PORTRAIT_MAX = 400_000;

/**
 * who.set {name?, portrait?}: поменять имя или портрет после создания (имя не пустое, до 60 знаков;
 * портрет — картинка data:image/…, пустая строка убирает портрет). @param {Ctx} c @param {any} cmd
 */
export function whoSet(c, cmd) {
  const who = { ...c.h.who };
  if (cmd.name === undefined && cmd.portrait === undefined) c.no('bad', 'Напишите новое имя или выберите картинку');
  if (cmd.name !== undefined) {
    const n = String(cmd.name).trim();
    if (!n) c.no('empty', 'Напишите имя героя');
    if (n.length > 60) c.no('long', `Сократите имя до 60 знаков: сейчас ${n.length}`);
    who.name = n;
  }
  if (cmd.portrait !== undefined) {
    const p = String(cmd.portrait);
    if (!p) delete who.portrait;
    else {
      if (!/^data:image\/(webp|png|jpeg);base64,/.test(p)) c.no('bad', 'Выберите картинку со своего устройства');
      if (p.length > PORTRAIT_MAX) c.no('long', 'Картинка слишком большая: выберите другую');
      who.portrait = p;
    }
  }
  c.h.who = who;
  c.emit('who.set', { name: cmd.name !== undefined, portrait: cmd.portrait !== undefined });
}

/** Свои записи игрока (hero.who.notes): границы, чтобы запись оставалась заметкой, а герой — лёгким для сервера. */
export const NOTE_LIM = { cat: 40, n: 80, t: 3000, count: 300 };

/**
 * note.set {id?, cat, n, text, old?}: своя запись на «Отыгрыше» — категория (тег), название и текст.
 * Без id — новая запись в конец, с id — правка той же записи (может уйти в другую категорию).
 * old — запись сделана из прежних общих заметок (who.about.notes): они стираются, чтобы не было двух копий.
 * @param {Ctx} c @param {any} cmd
 */
export function noteSet(c, cmd) {
  const cat = String(cmd.cat ?? '').trim().replace(/\s+/g, ' ');
  const n = String(cmd.n ?? '').trim().replace(/\s+/g, ' ');
  const t = String(cmd.text ?? '').trim();
  if (!cat) c.no('empty', 'Выберите категорию или напишите новую');
  if (!n) c.no('empty', 'Напишите название записи');
  if (cat.length > NOTE_LIM.cat) c.no('long', `Сократите категорию до ${NOTE_LIM.cat} знаков: сейчас ${cat.length}`);
  if (n.length > NOTE_LIM.n) c.no('long', `Сократите название до ${NOTE_LIM.n} знаков: сейчас ${n.length}`);
  if (t.length > NOTE_LIM.t) c.no('long', `Сократите текст до ${NOTE_LIM.t} знаков: сейчас ${t.length}`);
  const list = [...(c.h.who.notes || [])];
  let id = cmd.id;
  if (id) {
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) c.no('none', 'Такой записи нет: возможно, её уже удалили');
    list[i] = { id, cat, n, t };
  } else {
    if (list.length >= NOTE_LIM.count) c.no('many', `Записей уже ${NOTE_LIM.count}: удалите ненужные, чтобы добавить новую`);
    id = newUid(list.map((x) => x.id), 'n');
    list.push({ id, cat, n, t });
  }
  const who = { ...c.h.who, notes: list };
  if (cmd.old && who.about?.notes !== undefined) {
    const { notes: _, ...about } = who.about;
    if (Object.keys(about).length) who.about = about;
    else delete who.about;
  }
  c.h.who = who;
  c.emit('note.set', { id, new: !cmd.id });
}

/** note.del {id}: удалить свою запись (отмена вернёт её журналом). @param {Ctx} c @param {any} cmd */
export function noteDel(c, cmd) {
  const list = c.h.who.notes || [];
  if (!list.some((/** @type {any} */ x) => x.id === cmd.id)) c.no('none', 'Такой записи нет: возможно, её уже удалили');
  const rest = list.filter((/** @type {any} */ x) => x.id !== cmd.id);
  const who = { ...c.h.who, notes: rest };
  if (!rest.length) delete who.notes;
  c.h.who = who;
  c.emit('note.del', { id: cmd.id });
}

/** mode.set {mode, opt}: выбрать режим (фаза луны). Смена в бою стоит, как сказано в режиме. @param {Ctx} c @param {any} cmd */
export function modeSet(c, cmd) {
  const w = walkHero(c.h, c.rules, new Report());
  const o = w.owned.find((x) => (x.f.modes || []).some((/** @type {any} */ y) => y.id === cmd.mode));
  const m = o?.f.modes.find((/** @type {any} */ x) => x.id === cmd.mode);
  if (!o || !m) return c.no('none', 'Такого режима у героя нет');
  if (!m.opts.some((/** @type {any} */ x) => x.id === cmd.opt)) c.no('bad', 'Такого варианта у режима нет');
  const now = c.st.modes?.[cmd.mode];
  if (now === cmd.opt) c.no('same', 'Этот вариант уже выбран');
  // первый выбор бесплатный, после отдыха (modesOpen) — тоже; потом — тем способом, что в change (с его уровня и за его цену)
  const open = (c.st.modesOpen || []).includes(cmd.mode);
  if (open) {
    c.st.modesOpen = c.st.modesOpen.filter((/** @type {string} */ id) => id !== cmd.mode);
    if (!c.st.modesOpen.length) delete c.st.modesOpen;
  } else if (now !== undefined && m.change) {
    const lvl = o.cls ? w.levels[o.cls] ?? 0 : Object.values(w.levels).reduce((s, k) => s + /** @type {number} */ (k), 0);
    if (m.change.at && lvl < m.change.at) c.no('later', `Сменить можно после долгого отдыха (так — с ${m.change.at} уровня)`, { go: 'rest.long' });
    c.spend(m.change.cost);
    const sh = c.sheet();
    for (const p of m.change.pay || []) {
      if (!p.res) continue;
      const n = typeof p.n === 'number' ? p.n : 1;
      const r = sh.res[p.res];
      if (!r || r.left < n) c.no('no-res', `Не хватает: «${r?.n ?? p.res}» осталось ${r?.left ?? 0}, нужно ${n}`, { go: 'rest.long' });
      c.st.res = { ...(c.st.res || {}), [p.res]: (c.st.res?.[p.res] || 0) + n };
      c.emit('res.spend', { res: p.res, n });
    }
    c.emit('use', { act: m.change.id });
    // то же бонусное действие годится на действие нового режима («Лунный феномен» при «Убывании и росте»)
    if (m.change.cost === 'bonus' && c.fight && c.st.turn.me) c.st.turn.used.mode = `${cmd.mode}=${cmd.opt}`;
  } else if (now !== undefined) c.no('rest', m.set === 'short' ? 'Сменить можно после короткого или долгого отдыха' : 'Сменить можно после долгого отдыха', { go: m.set === 'short' ? 'rest.short' : 'rest.long' });
  c.st.modes = { ...(c.st.modes || {}), [cmd.mode]: cmd.opt };
  c.emit('mode', { mode: cmd.mode, opt: cmd.opt });
  endOn(c, `mode:${cmd.mode}`); // то, что держалось на прежнем варианте (Лунный свет полнолуния), гаснет
  c.dirty();
}

// призванные — в summons.js (summon.add, summon.end и остальные команды призванных)

/**
 * Кость хитов нового уровня, если её уже бросили. Кубик честный: за уровень его бросают один раз, поэтому выпавшее лежит
 * в записи героя (prefs.grow), пока уровень не взят, а после отмены шага — в журнале бросков (он не откатывается).
 * @param {any} hero @param {number} lvl уровень героя, который берут @param {string} cls @param {number} d кость хитов класса
 * @returns {number | null}
 */
export function grownRoll(hero, lvl, cls, d) {
  const g = hero.prefs?.grow;
  if (g && g.lvl === lvl && g.cls === cls && g.d === d) return g.v;
  // отменили несколько уровней подряд: у каждого своё выпавшее, оно лежит в его отложенной записи (level-fit.js)
  const was = asideEntry(hero, lvl);
  if (was && was.cls === cls && Number.isInteger(was.hp) && was.hp >= 1 && was.hp <= d) return was.hp;
  const log = hero.log || [];
  for (let i = log.length - 1; i >= 0; i--) if (log[i].kind === 'lvhp' && log[i].of === `level-${lvl}-${cls}`) return log[i].total;
  return null;
}

/** Запомнить или забыть кость хитов нового уровня. @param {Ctx} c @param {{lvl: number, cls: string, d: number, v: number} | null} g */
function keepRoll(c, g) {
  const { grow: _was, ...prefs } = c.h.prefs || {};
  if (g) prefs.grow = g;
  if (Object.keys(prefs).length) c.h.prefs = prefs;
  else delete c.h.prefs;
}

/**
 * level.roll {cls, redo?}: бросить кость хитов нового уровня в классе cls. Второй раз за уровень её не бросают.
 * redo — последнего взятого уровня, который отдают другому классу. @param {Ctx} c @param {any} cmd
 */
export function levelRoll(c, cmd) {
  const lvl = c.h.build.lv.length + (cmd.redo ? 0 : 1);
  if (lvl < 2) c.no('min', 'Первый уровень не меняют');
  if (lvl > 20) c.no('max', 'Уровень 20 — последний');
  if (c.h.house?.rules?.hp_avg) c.no('hp-avg', 'Мастер велел брать среднее: кость хитов на новом уровне не бросают');
  const cls = c.rules.classes.get(cmd.cls);
  if (!cls) c.no('bad', 'Такого класса нет');
  const was = grownRoll(c.h, lvl, cls.id, cls.hd);
  if (was) c.no('rolled', `Кость хитов уже брошена: выпало ${was}. Второй раз за уровень её не бросают`);
  const e = c.dice(`1d${cls.hd}`, { kind: 'lvhp', of: `level-${lvl}-${cls.id}` });
  keepRoll(c, { lvl, cls: cls.id, d: cls.hd, v: e.total });
  c.out.v = e.total;
}

/**
 * level.up {entry}: новый уровень (запись уровня формата A3). Хиты прибавляются на разницу максимума.
 * Правильность выборов проверяет общая проверка героя в apply.
 * @param {Ctx} c @param {any} cmd
 */
export function levelUp(c, cmd) {
  const b = c.h.build;
  if (b.lv.length >= 20) c.no('max', 'Уровень 20 — последний');
  const before = c.sheet().hp.max, hp = c.st.hp.cur;
  const own = c.h.prefs?.fight && seats(c);
  const readied = new Set(readies(c)), again = asideEntry(c.h, b.lv.length + 1)?.cls === cmd.entry.cls;
  b.lv = [...b.lv, cmd.entry];
  c.dirty();
  c.st.hp.cur = Math.max(0, hp + c.sheet().hp.max - before);
  keepRoll(c, null);
  // этот уровень уже был и его отменили: отложенное тогда возвращается
  giveBack(c, hp);
  fitLevel(c, true);
  // класс, который готовит заклинания на день, пришёл только что: готового у него ещё нет, и первый день можно собрать сразу,
  // как при создании. Иначе выбранное в книгу нигде не видно до долгого отдыха. Уровень вернули после отмены — всё как было
  if (!again && readies(c).some((x) => !readied.has(x))) c.st.prepOpen = true;
  // игрок расставил плитки «Боя» сам: новое встаёт за ними, иначе взятое на уровне на «Бое» не появилось бы вовсе
  if (own) c.h.prefs = { ...c.h.prefs, fight: fightNew(c.h.prefs.fight, own, seats(c), FIGHT_PICK_MAX) };
  c.emit('level', { to: b.lv.length, cls: cmd.entry.cls });
}

/** Классы героя, которые готовят заклинания на день. @param {Ctx} c @returns {string[]} */
const readies = (c) => c.sheet().spellcasting.filter((/** @type {any} */ x) => x.prep?.max > 0).map((/** @type {any} */ x) => x.cls);

/** Места «Боя» в своём теле: что стояло бы само. Облик свой набор хранит отдельно. @param {Ctx} c */
function seats(c) {
  const h = { ...c.h, state: { ...c.st, form: null }, prefs: { ...c.h.prefs, fight: undefined } };
  return fightPlaces(h, derive(h, c.rules), c.rules);
}

/**
 * level.down: отменить последний уровень. Состояние подгоняется под прежний уровень (level-fit.js); что не поместилось,
 * ждёт в записи героя, пока уровень не возьмут снова.
 * @param {Ctx} c
 */
export function levelDown(c) {
  const b = c.h.build;
  if (b.lv.length <= 1) c.no('min', 'Первый уровень отменить нельзя');
  const before = c.sheet().hp.max;
  const was = levelState(c), lvl = b.lv.length;
  const gone = b.lv[lvl - 1];
  // уровень отменили, чтобы выбрать заново: выпавшее на кости хитов остаётся тем же
  const hd = c.rules.classes.get(gone.cls)?.hd;
  // кость уже бросили другому классу, которому этот уровень отдают (level.roll {redo}): она остаётся
  const grow = c.h.prefs?.grow;
  keepRoll(c, grow?.lvl === lvl ? grow : typeof gone.hp === 'number' && hd ? { lvl, cls: gone.cls, d: hd, v: gone.hp } : null);
  b.lv = b.lv.slice(0, -1);
  gmClamp(b, b.lv.length);
  c.dirty();
  const after = c.sheet().hp.max;
  const st = c.st;
  // раненый герой от отмены уровня без сознания не падает: один хит остаётся
  st.hp.cur = Math.min(after, Math.max(Math.min(st.hp.cur, 1), st.hp.cur - (before - after)));
  fitLevel(c);
  putAside(c, was, lvl, before - after, gone);
  c.emit('level', { to: b.lv.length, cls: gone.cls });
}

/**
 * level.redo {entry}: отдать последний взятый уровень другому классу. Отмена и новый уровень одним шагом: пока новый не
 * собран целиком, прежний у героя; передумал на полпути — ничего не потерял, «Отменить» возвращает тоже сразу.
 * (2027-01-02: уровень снимали до выбора, закрыл окно — и герой молча стал на уровень ниже.) @param {Ctx} c @param {any} cmd
 */
export function levelRedo(c, cmd) {
  levelDown(c);
  c.events.pop(); // снаружи это один новый уровень
  levelUp(c, cmd);
}

/**
 * level.swap {at, entry}: замены на уже взятом уровне at. Меняются только swap и ответы, которые замена открыла или закрыла
 * (в том числе «взамен повторного»: новый вариант дал навык, который у героя уже есть): хиты, класс, подкласс и прежние ответы
 * должны остаться теми же. Верен ли герой целиком и столько ли взято взамен, смотрит общая проверка в apply.
 * @param {Ctx} c @param {any} cmd
 */
export function levelSwap(c, cmd) {
  const b = c.h.build, was = b.lv[cmd.at - 1], e = cmd.entry;
  if (!was || cmd.at < 2) c.no('bad', 'Такого уровня у героя нет');
  const same = (/** @type {any} */ x, /** @type {any} */ y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
  if (['cls', 'hp', 'sub'].some((k) => !same(was[k], e[k]))) c.no('bad', 'На взятом уровне меняют только замены');
  // свои вопросы варианта: он лежит в справочнике или прямо в списке выбора («Камень преобразователя»: к какому урону сопротивление)
  const rec = (/** @type {any} */ x, /** @type {string} */ id) => c.rules.choices.get(x.c)?.c.from.opts?.find((/** @type {any} */ o) => o.id === id) || c.rules.options.get(id);
  const inner = new Set([...Object.keys(D.DUP_CHOICES), ...[...(was.swap || []), ...(e.swap || [])].flatMap((x) => [rec(x, x.in), rec(x, x.out)]).flatMap((o) => (o?.choose || []).map((/** @type {any} */ y) => y.id))]);
  for (const k of new Set([...Object.keys(was.picks || {}), ...Object.keys(e.picks || {})])) {
    if (!same(was.picks?.[k], e.picks?.[k]) && !inner.has(k)) c.no('bad', 'На взятом уровне меняют только замены');
  }
  if (same(was.swap, e.swap) && same(was.picks, e.picks)) c.no('same', 'Ничего не изменилось: выберите, что заменить');
  const before = c.sheet().hp.max;
  b.lv = b.lv.map((/** @type {any} */ x, /** @type {number} */ i) => (i === cmd.at - 1 ? e : x));
  c.dirty();
  c.st.hp.cur = Math.max(0, c.st.hp.cur + c.sheet().hp.max - before);
  fitLevel(c, true);
  c.emit('level.swap', { at: cmd.at });
}

/**
 * Заплатить золотом из кошелька: сначала золотые, потом платиновые, электрум, серебро, медь; сдача — золотом, серебром, медью.
 * Денег не хватает — отказ с тем, что сделать.
 * @param {Ctx} c @param {number} gp
 */
export function payGold(c, gp) {
  const money = { ...(c.h.bag?.money || {}) };
  const total = Object.entries(money).reduce((s, [k, v]) => s + (D.COINS[k] || 0) * /** @type {number} */ (v), 0);
  let rest = gp * D.COINS.gp;
  if (total < rest) c.no('no-money', `Нужно ${gp} зм, а в кошельке на ${Math.floor(total / D.COINS.gp)} зм. Добавьте денег, когда найдёте`, { go: 'money.add' });
  /** @type {Record<string, number>} */
  const delta = {};
  for (const k of ['gp', 'pp', 'ep', 'sp', 'cp']) {
    while (rest > 0 && (money[k] || 0) > 0) {
      money[k] -= 1;
      delta[k] = (delta[k] || 0) - 1;
      rest -= D.COINS[k];
    }
  }
  let change = -rest;
  for (const k of ['gp', 'sp', 'cp']) {
    const n = Math.floor(change / D.COINS[k]);
    if (!n) continue;
    money[k] = (money[k] || 0) + n;
    delta[k] = (delta[k] || 0) + n;
    change -= n * D.COINS[k];
  }
  for (const k of Object.keys(money)) if (!money[k]) delete money[k];
  for (const k of Object.keys(delta)) if (!delta[k]) delete delta[k];
  c.h.bag.money = money;
  c.emit('money', delta);
}

/**
 * book.copy {spell, cls?, scroll?, free?}: переписать заклинание в книгу заклинаний (волшебник, PHB 2014 «Ваша книга заклинаний»).
 * Заклинание списка класса, 1 круга и выше, круга, который класс может готовить. 50 зм и 2 часа за круг;
 * Знаток своей школы — вдвое меньше (copy.half.<школа>). Со свитка — проверка Интеллекта (Магия) Сл 10 + круг;
 * свиток пропадает при любом исходе, работа и золото уходят тоже. В книгу ритуалов (Книга древних секретов, Ритуальный
 * заклинатель; core/book.js) так же пишут найденные ритуалы: cls — ключ книги. free — мастер дал без золота.
 * uid — свиток из сумки (на нём записано это заклинание): тогда это переписывание со свитка, и свиток уходит сам.
 * @param {Ctx} c @param {any} cmd
 */
export function bookCopy(c, cmd) {
  const scrollIt = cmd.uid !== undefined ? itemOf(c, cmd.uid) : null;
  if (scrollIt && scrollIt.sp !== cmd.spell) c.no('bad', 'На этом свитке записано другое заклинание');
  if (scrollIt) cmd = { ...cmd, scroll: true };
  const sh = c.sheet();
  const books = bookRules(sh, c.rules, c.h);
  if (!books.length) c.no('no-book', 'У героя нет книги, в которую переписывают заклинания');
  const book = cmd.cls ? books.find((x) => x.key === cmd.cls) : books[0];
  if (!book) c.no('no-book', 'У этого класса нет книги заклинаний');
  const rec = c.rules.spells.get(cmd.spell);
  if (!rec) c.no('unknown', 'Такого заклинания нет в правилах');
  if (!book.ok(rec)) c.no('not-list', book.main ? `«${rec.n}» не из списка заклинаний класса: в книгу его не записать` : rec.ritual ? `«${rec.n}» не из списка класса, который вы выбрали для книги ритуалов` : `«${rec.n}» нельзя наложить ритуалом: в книгу ритуалов его не записать`);
  if (rec.lvl < 1) c.no('cantrip', 'Заговоры в книгу не пишут: их знают наизусть. Новый заговор приходит с уровнем');
  const max = book.max;
  if (rec.lvl > max) c.no('too-high', `«${rec.n}» ${rec.lvl} круга, а сейчас можно переписать до ${max}. Сохраните свиток до нового уровня${book.main && Object.keys(sh.levels).length > 1 ? ` класса «${c.rules.classes.get(book.key)?.n}»` : ''}`);
  if (sh.book[book.key].includes(rec.id)) c.no('have', `«${rec.n}» уже есть в книге`);
  const half = book.half(rec);
  const gp = cmd.free ? 0 : (50 * rec.lvl) / (half ? 2 : 1);
  const h = (2 * rec.lvl) / (half ? 2 : 1);
  if (gp) payGold(c, gp);
  let ok = true;
  if (cmd.scroll) {
    const e = c.d20({ kind: 'skill', skill: 'arcana' }, { of: 'arcana', kind: 'skill', dc: 10 + rec.lvl });
    c.out.roll = e.id;
    ok = !!e.ok;
  }
  if (ok) {
    const st = c.st;
    st.book = { ...(st.book || {}), [book.key]: [...(st.book?.[book.key] || []), rec.id] };
  }
  c.emit('book.copy', { spell: rec.id, ok, gp, h });
  if (scrollIt) itemDrop(c, { uid: scrollIt.uid, n: 1 });
  c.dirty();
}

// ——— находки: опознание, цена, продажа (этап И2) ———

/** Сколько медяков в цене строкой ('5 gp', '2 sp'). @param {string|undefined} cost */
export function costCp(cost) {
  const m = /^(\d+(?:\.\d+)?) (cp|sp|ep|gp|pp)$/.exec(cost || '');
  return m ? Math.round(Number(m[1]) * D.COINS[/** @type {keyof typeof D.COINS} */ (m[2])]) : undefined;
}

/**
 * Почём продать одну штуку, в медяках, и почему (PHB, «Продажа сокровищ»).
 * Слово мастера или торговца (it.price, зм) главнее книги. Не изучено, волшебная или своя вещь — цену называет мастер.
 * @param {any} rules @param {any} it вещь сумки
 * @returns {{cp:number, why:'price'|'full'|'half'} | {cp:undefined, why:'ask'}}
 */
export function sellPrice(rules, it) {
  if (it.price !== undefined) return { cp: Math.round(it.price * 100), why: 'price' };
  const rec = it.id !== undefined ? rules.items.get(it.id) : undefined;
  if (!rec || it.hid || rec.magic) return { cp: undefined, why: 'ask' };
  const base = it.base !== undefined ? rules.items.get(it.base) : undefined;
  const own = costCp(rec.cost), was = costCp(base?.cost);
  // обычная вещь поверх основы (посеребрённый меч, адамантиновые стрелы): цена отделки и сама основа; без цены отделки — мастер
  if (rec.base && base) {
    if (own === undefined || was === undefined) return { cp: undefined, why: 'ask' };
    return { cp: Math.floor((own / (rec.qty ?? 1) + was / (base.qty ?? 1)) / 2), why: 'half' };
  }
  const cp = own ?? was;
  if (cp === undefined) return { cp: undefined, why: 'ask' };
  const qty = rec.qty ?? 1;
  if (D.SELL_FULL.includes(rec.cat)) return { cp: Math.floor(cp / qty), why: 'full' };
  return { cp: Math.floor(cp / qty / 2), why: 'half' };
}

/**
 * Ориентир цены волшебной вещи по редкости (DMG, XGE): {from, to} зм, to=null — без верха. Расходуемые вещи (зелья, свитки, боеприпасы) вдвое дешевле.
 * Это подсказка: цену называет мастер или торговец. Вещи без редкости или с ценой «по-разному» ориентира не имеют.
 * @param {any} rec @returns {{from:number, to:number|null, half:boolean} | undefined}
 */
export function priceHint(rec) {
  const v = rec?.magic ? /** @type {Record<string, any>} */ (D.MAGIC_VALUE)[rec.magic.rarity] : undefined;
  if (!v) return undefined;
  const half = ['potion', 'scroll', 'ammo'].includes(rec.cat);
  const f = (/** @type {number|null} */ x) => (x === null ? null : half ? Math.floor(x / 2) : x);
  return { from: /** @type {number} */ (f(v[0])), to: f(v[1]), half };
}

/** Как изучают находку. rest — короткий отдых в контакте с вещью; spell — «Опознание»; taste — пригубить зелье; detect — «Обнаружение магии». */
const STUDY = ['rest', 'spell', 'taste', 'detect'];

/**
 * item.study {uid, how, as?, magic?}: изучить находку (DMG, «Опознание волшебного предмета»).
 * detect: узнаём только, волшебная ли (magic — что сказал мастер). rest, spell, taste: узнаём, что это:
 * as — вещь из правил, которой она оказалась; без as и с magic: false — обычная вещь. Проклятие так не узнаётся.
 * @param {Ctx} c @param {any} cmd
 */
export function itemStudy(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (!STUDY.includes(cmd.how)) c.no('bad', 'Как изучить: короткий отдых, «Опознание», пригубить или «Обнаружение магии»');
  if (c.fight && cmd.how !== 'detect') c.no('fight', 'Изучать вещь можно после боя: это короткий отдых или минута с заклинанием', { go: 'fight.end' });
  // Как платят за изучение (DMG): короткий отдых — это час времени на самом деле (rest:false — отдых уже был),
  // «Опознание» накладывает сам герой (by:'me': ячейкой или ритуалом, нужна жемчужина в сумке) или другой, тогда герою оно ничего не стоит
  const pay = () => {
    if (cmd.how === 'rest' && cmd.rest !== false) {
      restShort(c, { hd: cmd.hd ?? 0 });
    }
    if (cmd.how === 'spell' && cmd.by === 'me') {
      if (!c.rules.spells.get('identify')) c.no('unknown', 'Заклинания «Опознание» нет в правилах');
      cast(c, { t: 'cast', spell: 'identify', via: cmd.via ?? 'slot', ...(cmd.slot !== undefined ? { slot: cmd.slot } : {}), ...(cmd.comp !== undefined ? { opts: { comp: cmd.comp } } : {}) });
    }
  };
  if (cmd.how === 'detect') {
    if (typeof cmd.magic !== 'boolean') c.no('need', 'Что сказал мастер: вещь волшебная или нет?', { need: { field: 'magic', n: 'Волшебная?' } });
    it.mg = cmd.magic;
    c.emit('item.study', { uid: it.uid, how: 'detect', magic: cmd.magic });
    c.dirty();
    return;
  }
  if (cmd.as !== undefined) {
    const rec = c.rules.items.get(cmd.as);
    if (!rec) c.no('unknown', 'Такой вещи нет в правилах. Оставьте её своей: впишите, что сказал мастер');
    if (cmd.how === 'taste' && rec.cat !== 'potion') c.no('bad', 'Пригубить можно только зелье. Изучите вещь коротким отдыхом или «Опознанием»');
    if (it.id !== undefined && it.id !== cmd.as) c.no('bad', 'Эта вещь уже записана как другая из правил');
    if (it.id === undefined) { it.id = cmd.as; it.found = it.name; delete it.name; }
  } else if (it.id === undefined && cmd.magic !== false) {
    c.no('need', 'Чем она оказалась? Выберите вещь из правил или отметьте, что она обычная', { need: { field: 'as', n: 'Что это' } });
  }
  pay();
  const rec = it.id !== undefined ? c.rules.items.get(it.id) : undefined;
  delete it.hid;
  it.mg = !!rec?.magic;
  c.emit('item.study', { uid: it.uid, how: cmd.how, magic: it.mg });
  c.dirty();
}

/**
 * item.curse {uid}: проклятие сработало (сбросил камень на бегу) или мастер объявил, что вещь проклята.
 * Что делает проклятие и что оно запрещает — в записи вещи (curse); у вещи без записи — что скажет мастер.
 * @param {Ctx} c @param {any} cmd
 */
export function itemCurse(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (it.cu) c.no('same', 'Проклятие этой вещи уже известно');
  curseOn(c, it);
  c.dirty();
}

/**
 * item.uncurse {uid, how?}: проклятие снято. how: spell — «Снятие проклятия» или похожая магия (по умолчанию), wish — «Исполнение желаний»,
 * dm — мастер сказал. «Снятие проклятия» рвёт настройку на вещь (PHB): после него вещь можно снять и выбросить;
 * настроитесь снова — проклятие вернётся.
 * @param {Ctx} c @param {any} cmd
 */
export function itemUncurse(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (!it.cu) c.no('none', 'Проклятие этой вещи не сработало');
  const how = cmd.how ?? 'spell';
  if (!D.CURSE_END.includes(how)) c.no('bad', 'Чем снято: «Снятие проклятия», «Исполнение желаний» или словом мастера');
  const end = curseOf(c.rules.items.get(it.id))?.end ?? 'spell';
  if (end === 'wish' && how === 'spell') c.no('curse', 'Это проклятие «Снятие проклятия» не берёт: только «Исполнение желаний» или то, что назовёт мастер', { need: { field: 'how', n: 'Чем снято', from: ['wish', 'dm'] } });
  if (end === 'dm' && how !== 'dm') c.no('curse', 'Это проклятие снимается только тем, что назовёт мастер', { need: { field: 'how', n: 'Чем снято', from: ['dm'] } });
  delete it.cu;
  if (it.att) {
    delete it.att;
    c.emit('item.attune', { uid: it.uid, on: false });
  }
  c.emit('item.uncurse', { uid: it.uid, how });
  c.dirty();
}

/** item.price {uid, gp?}: цену назвал мастер или торговец (зм за штуку); без gp — забыть цену. @param {Ctx} c @param {any} cmd */
export function itemPrice(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (cmd.gp === undefined) delete it.price;
  else {
    if (!(cmd.gp >= 0)) c.no('bad', 'Цена: 0 и больше');
    it.price = Math.round(cmd.gp * 100) / 100;
  }
  c.emit('item.price', { uid: it.uid });
  c.dirty();
}

/**
 * item.sell {uid, n?, gp?}: продать (PHB, «Продажа сокровищ»): снаряжение — за половину цены, камни, искусство и товары — за полную,
 * волшебное и не изученное — за цену мастера. gp — сколько дали за штуку здесь и сейчас (главнее всего). Деньги ложатся в кошелёк сами.
 * @param {Ctx} c @param {any} cmd
 */
export function itemSell(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const have = it.n ?? 1;
  const n = cmd.n ?? have;
  if (!(n >= 1 && n <= have)) c.no('bad', `Сколько продать: от 1 до ${have}`);
  curseLock(c, it, 'part');
  let each = cmd.gp !== undefined ? Math.round(cmd.gp * 100) : sellPrice(c.rules, it).cp;
  if (cmd.gp !== undefined && !(cmd.gp >= 0)) c.no('bad', 'Цена: 0 и больше');
  if (each === undefined) c.no('price', 'Сколько дают за эту вещь, скажет мастер или торговец. Впишите цену', { need: { field: 'gp', n: 'Цена за штуку, зм' } });
  if (c.fight) c.no('fight', 'Торговать можно после боя', { go: 'fight.end' });
  const total = each * n;
  if (n < have) {
    it.n = have - n;
    if (it.n === 1) delete it.n;
  } else {
    if (it.eq) c.emit('item.off', { uid: it.uid });
    c.h.bag.items = c.h.bag.items.filter((/** @type {any} */ x) => x !== it);
    for (const x of c.h.bag.items) if (x.in === it.uid) delete x.in;
  }
  c.emit('item.sell', { uid: it.uid, n, cp: total });
  // монеты: золото, серебро, медь — как отсчитал бы торговец
  /** @type {Record<string, number>} */
  const got = {};
  let left = total;
  for (const [k, v] of [['gp', 100], ['sp', 10], ['cp', 1]]) {
    const q = Math.floor(left / /** @type {number} */ (v));
    if (q) got[k] = q;
    left -= q * /** @type {number} */ (v);
  }
  if (total) moneyAdd(c, got);
  c.dirty();
}

/**
 * item.charges {uid, n}: заряды вещи вручную. n > 0 — потрачено столько (свойство вещи, у которого нет своей кнопки:
 * «Ударить посохом с зарядом»), n < 0 — вернулось (мастер решил, вещь поглотила заклинание). Последний заряд — бросок к20.
 * @param {Ctx} c @param {any} cmd
 */
export function itemCharges(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const ch = c.sheet().charges[it.uid];
  if (!ch) c.no('none', 'У этой вещи нет зарядов');
  if (!Number.isInteger(cmd.n) || cmd.n === 0) c.no('bad', 'Сколько зарядов: целое, не ноль');
  if (cmd.n > 0) {
    if (ch.left < cmd.n) c.no('no-charges', `Зарядов осталось ${ch.left}${ch.on ? '. Вернутся на рассвете' : ''}`, { go: ch.on ? 'rest.long' : undefined });
    it.ch = (it.ch || 0) + cmd.n;
    c.emit('charge.spend', { uid: it.uid, n: cmd.n });
    if (ch.left - cmd.n <= 0) lastCharge(c, it.uid);
  } else {
    const n = Math.min(-cmd.n, it.ch || 0);
    if (!n) c.no('full', `Все заряды на месте: ${ch.max} из ${ch.max}`);
    if (ch.ever) {
      everFits(c, ch, n);
      it.sum = (it.sum || 0) + n;
    }
    it.ch -= n;
    if (!it.ch) delete it.ch;
    c.emit('charge.gain', { uid: it.uid, n });
  }
  c.dirty();
}

/**
 * Предел «за всё время» (magic.charges.ever; Жезл поглощения: 50 кругов за весь его век): больше вещь не примет, сколько бы
 * ни было потрачено. Сколько уже принято, помнит сама вещь (bag.items[].sum). @param {Ctx} c @param {any} ch sheet.charges[uid] @param {number} n
 */
export function everFits(c, ch, n) {
  const room = ch.ever - ch.sum;
  if (room <= 0) c.no('full', `За всё время вещь уже приняла ${ch.ever} из ${ch.ever}: больше она не поглощает${ch.left ? '. Осталось потратить то, что в ней есть' : ' и стала обычной'}`);
  if (n > room) c.no('full', `За всё время вещь примет ещё ${room} (уже ${ch.sum} из ${ch.ever}), а здесь ${n}: она не сработает`);
}

/**
 * Последний заряд потрачен (DMG: «If you expend the wand's last charge, roll a d20»): бросок к20 по magic.charges.last вещи.
 * Вещь исчезает (gone), становится другой (into: посох — обычным боевым посохом) или заряды возвращаются броском (gain).
 * Итог — c.out.last {uid, n, roll, did: 'gone'|'into'|'gain'|'keep', into?, got?}.
 * @param {Ctx} c @param {string} uid
 */
export function lastCharge(c, uid) {
  const items = c.h.bag?.items || [];
  const it = items.find((/** @type {any} */ x) => x.uid === uid);
  const rec = it && c.rules.items.get(it.id);
  const last = rec?.magic?.charges?.last;
  if (!it || !last) return;
  const always = last.length === 1 && last[0].on[0] === 1 && last[0].on[1] === 20;
  const e = always ? null : c.dice('1d20', { kind: 'charges-last', of: uid });
  const roll = e ? e.total : 0;
  const o = always ? last[0] : last.find((/** @type {any} */ x) => roll >= x.on[0] && roll <= x.on[1]);
  /** @type {any} */
  const out = { uid, n: rec.n, roll: e ? roll : undefined, rollId: e?.id, did: 'keep' };
  c.out.last = out;
  if (!o) return;
  if (o.gone) {
    out.did = 'gone';
    if (it.eq) c.emit('item.off', { uid });
    c.h.bag.items = items.filter((/** @type {any} */ x) => x !== it);
    for (const x of c.h.bag.items) if (x.in === uid) delete x.in;
    c.emit('item.gone', { uid });
  } else if (o.into) {
    out.did = 'into';
    it.id = o.into;
    if (o.base) it.base = o.base;
    else delete it.base;
    delete it.ch;
    delete it.att;
    out.into = c.rules.items.get(o.into)?.n ?? o.into;
    c.emit('item.into', { uid, id: o.into });
  } else if (o.gain) {
    out.did = 'gain';
    const got = Math.min(it.ch || 0, c.dice(String(o.gain), { kind: 'charges', of: uid }).total);
    out.got = got;
    it.ch = (it.ch || 0) - got;
    if (!it.ch) delete it.ch;
    if (got) c.emit('charge.gain', { uid, n: got });
  }
  c.dirty();
}

// ——— свои плитки «Де/бафф» (Алексей 2026-12-14) ———

/** Сколько своих плиток держит «Де/бафф»: столько же, сколько видно частых без поиска. */
export const ONME_PINS_MAX = 18;

/**
 * onme.pin {id, on}: закрепить плитку (заклинание или дар) в «Де/бафф» или открепить. Привычка игрока: prefs.onMe.
 * @param {Ctx} c @param {any} cmd
 */
export function onMePin(c, cmd) {
  const id = String(cmd.id ?? '');
  if (!id) c.no('bad', 'Выберите, что закрепить');
  const prefs = { ...(c.h.prefs || {}) };
  /** @type {string[]} */
  const ids = [...(prefs.onMe || [])];
  const at = ids.indexOf(id);
  if (cmd.on) {
    if (at >= 0) c.no('same', 'Уже закреплено');
    if (ids.length >= ONME_PINS_MAX) c.no('full', `Закреплено уже ${ONME_PINS_MAX}: удержите закреплённую плитку, чтобы открепить`);
    ids.push(id);
  } else {
    if (at < 0) c.no('none', 'Это не закреплено');
    ids.splice(at, 1);
  }
  if (ids.length) prefs.onMe = ids;
  else delete prefs.onMe;
  if (Object.keys(prefs).length) c.h.prefs = prefs;
  else delete c.h.prefs;
  c.emit('onme.pin', { id, on: !!cmd.on });
}

// ——— любимые облики (Алексей 2026-12-25) ———

/** loved.set {id, on}: любимый зверь Дикого облика. Привычка игрока: prefs.loved. @param {Ctx} c @param {any} cmd */
export function lovedSet(c, cmd) {
  if (!c.rules.creatures.has(cmd.id)) c.no('none', 'Такого существа в правилах нет');
  const { loved = [], ...prefs } = c.h.prefs || {};
  // любят зверя, а не его версию: звезда одна на обе
  const id = kinId(cmd.id), l = loved.filter((/** @type {string} */ x) => x !== id);
  if (cmd.on) l.push(id);
  if (l.length) prefs.loved = l;
  if (Object.keys(prefs).length) c.h.prefs = prefs;
  else delete c.h.prefs;
  c.emit('loved.set', { id: cmd.id, on: !!cmd.on });
}

// ——— что держать на «Бое» (Алексей 2026-12-14): монета поля открывает выбор плиток ———

/** Поля «Боя», в которых игрок сам выбирает плитки. */
export const FIGHT_FIELDS = ['action', 'bonus', 'reaction', 'cls'];
/** Больше плиток в поле не бывает (мест на экране меньше; выбор с запасом под большие телефоны). */
export const FIGHT_PICK_MAX = 24;

/**
 * Свой набор плиток поля «Боя»: list — ключи плиток по порядку («atk:fire-bolt», «spell:shield», «act:rage»);
 * без list — поле снова заполняется само. Привычка героя: prefs.fight[field]; в облике — prefs.forms[облик][field],
 * у каждого облика свой набор (core/places.js fightPrefs).
 * @param {any} c @param {{field: string, list?: string[]}} cmd
 */
export function fightPick(c, cmd) {
  if (!FIGHT_FIELDS.includes(cmd.field)) c.no('bad', `Поле: ${FIGHT_FIELDS.join(', ')}`);
  // список (даже пустой) — свой выбор игрока; без списка — поле снова заполняется само
  const auto = cmd.list === undefined;
  const list = cmd.list || [];
  if (!Array.isArray(list) || list.some((x) => typeof x !== 'string' || !x)) c.no('bad', 'Плитки — список ключей');
  if (new Set(list).size !== list.length) c.no('bad', 'Плитка в списке дважды');
  if (list.length > FIGHT_PICK_MAX) c.no('full', `В поле не больше ${FIGHT_PICK_MAX} плиток`);
  const prefs = { ...(c.h.prefs || {}) };
  const look = c.sheet().look;
  const fight = { ...fightPrefs(c.h, look) };
  if (auto) delete fight[cmd.field];
  else fight[cmd.field] = [...list];
  const some = Object.keys(fight).length > 0;
  if (look) {
    const forms = { ...(prefs.forms || {}) };
    if (some) forms[look.key] = fight;
    else delete forms[look.key];
    if (Object.keys(forms).length) prefs.forms = forms;
    else delete prefs.forms;
  } else if (some) prefs.fight = fight;
  else delete prefs.fight;
  if (Object.keys(prefs).length) c.h.prefs = prefs;
  else delete c.h.prefs;
  c.emit('fight.pick', { field: cmd.field, n: list.length });
}

// ——— любимые наверху листа (идея 1 из сравнения с Foundry) ———

/** Сколько любимых держит лист: одна строка плиток на первом экране. */
export const PINS_MAX = 6;
/** Что можно закрепить: умение, заклинание, атака (оружие), вещь, проверка навыка, спасбросок. */
export const PIN_KINDS = ['act', 'spell', 'atk', 'item', 'skill', 'save'];

/**
 * pin {k, id, on}: закрепить на первом экране или убрать. Порядок — как закрепляли; on без места — отказ «что сделать».
 * Привычка игрока, не правило: лежит в prefs.pins. Что закреплённое значит сейчас (можно ли, сколько осталось), решает экран по листу.
 * @param {Ctx} c @param {any} cmd
 */
export function pinSet(c, cmd) {
  if (!PIN_KINDS.includes(cmd.k)) c.no('bad', `Закрепить можно: ${PIN_KINDS.join(', ')}`);
  const id = String(cmd.id ?? '');
  if (!id) c.no('bad', 'Выберите, что закрепить');
  const prefs = { ...(c.h.prefs || {}) };
  /** @type {Array<{k: string, id: string}>} */
  const pins = [...(prefs.pins || [])];
  const at = pins.findIndex((p) => p.k === cmd.k && p.id === id);
  if (cmd.on) {
    if (at >= 0) c.no('same', 'Уже закреплено');
    if (pins.length >= PINS_MAX) c.no('full', `Наверху уже ${PINS_MAX}: открепите одно, чтобы закрепить это`);
    pins.push({ k: cmd.k, id });
  } else {
    if (at < 0) c.no('none', 'Это не закреплено');
    pins.splice(at, 1);
  }
  if (pins.length) prefs.pins = pins;
  else delete prefs.pins;
  if (Object.keys(prefs).length) c.h.prefs = prefs;
  else delete c.h.prefs;
  c.emit('pin', { k: cmd.k, id, on: !!cmd.on });
}

// ——— вместилища (идея 8): вещь в рюкзаке, мешке, сумке хранения ———

/**
 * item.put {uid, into?}: положить вещь во вместилище (into — uid рюкзака, сумки хранения) или достать (into нет).
 * Вместимость по таблице Книги игрока и описаниям Руководства мастера (rules/2014/items/boxes.js): по весу или по штукам.
 * Надетое сначала снимают. Сумку хранения, удобный рюкзак и переносную дыру друг в друга не кладут: это рвёт оба (DMG).
 * Вещь, лежащая в волшебном вместилище, не тянет ношу (core/load.js).
 * @param {Ctx} c @param {any} cmd
 */
export function itemPut(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const items = c.h.bag.items;
  const name = (/** @type {any} */ x) => c.rules.items.get(x.id)?.n ?? x.name ?? 'вещь';
  if (cmd.into === undefined) {
    if (it.in === undefined) c.no('none', 'Вещь и так не во вместилище');
    const from = items.find((/** @type {any} */ x) => x.uid === it.in);
    delete it.in;
    c.emit('item.put', { uid: it.uid, from: from?.uid });
    c.dirty();
    return;
  }
  const box = itemOf(c, cmd.into);
  const cap = boxOf(c.rules, box);
  if (!cap) c.no('bad', `В «${name(box)}» вещи не кладут. Выберите рюкзак, мешок или сумку`);
  if (isMount(c.rules, it)) c.no('bad', `«${name(it)}» никуда не кладут: это скакун или повозка. Поклажу кладут на них`);
  if (box === it) c.no('bad', 'Вещь в саму себя не положить');
  if (it.in === box.uid) c.no('same', `Уже лежит в «${name(box)}»`);
  if (isInside(items, box, it.uid)) c.no('bad', `«${name(box)}» сейчас лежит внутри «${name(it)}». Сначала достаньте её`);
  if (it.eq !== undefined) c.no('worn', `«${name(it)}» надета или в руках. Сначала снимите`, { go: 'item.off' });
  // межпространственное в межпространственном (на любой глубине): оба рвутся (DMG, «Сумка хранения»)
  const riftIn = items.find((/** @type {any} */ x) => RIFT.includes(x.id) && (x === it || isInside(items, x, it.uid)));
  const riftOut = items.find((/** @type {any} */ x) => RIFT.includes(x.id) && (x === box || isInside(items, box, x.uid)));
  if (riftIn && riftOut) {
    const what = riftIn === it ? `«${name(it)}»` : `«${name(it)}» (в ней «${name(riftIn)}»)`;
    c.no('rift', `Так нельзя: ${what} внутри «${name(riftOut)}» разрывает обе и открывает проход в Астральный план. Положите в обычный рюкзак или мешок`);
  }
  const rec = c.rules.items.get(it.id);
  if (cap.cat && !cap.cat.includes(rec?.cat)) c.no('bad', `В «${name(box)}» кладут только ${cap.cat.map((/** @type {string} */ k) => ({ ammo: 'боеприпасы', scroll: 'свитки и карты' })[k] || k).join(', ')}`);
  const inside = boxContents(c.rules, items, box.uid);
  const n = it.n ?? 1;
  if (cap.n !== undefined && inside.n + n > cap.n) c.no('full', `Не влезет: в «${name(box)}» ${inside.n} из ${cap.n} штук. Положите часть или в другое место`);
  const lb = ownWeight(c.rules, it) + (boxOf(c.rules, it) && !boxOf(c.rules, it).fixed ? boxContents(c.rules, items, it.uid).lb : 0);
  if (cap.lb !== undefined && inside.lb + lb > cap.lb + 1e-9) {
    c.no('full', `Не влезет: в «${name(box)}» уже ${fmtLb(inside.lb)} из ${cap.lb} фунтов, а «${name(it)}» весит ${fmtLb(lb)}. Выложите что-то или положите в другое место`);
  }
  const from = it.in;
  it.in = box.uid;
  c.emit('item.put', { uid: it.uid, into: box.uid, ...(from !== undefined ? { from } : {}) });
  c.dirty();
}

/** Фунты без лишних нулей: 2.5, 30. @param {number} x */
const fmtLb = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
