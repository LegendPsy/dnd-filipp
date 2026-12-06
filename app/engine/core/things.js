// @ts-check
// Вещи, деньги, ручные правки, режимы, призванные, уровень — простые команды ядра.
// Подробные экраны этого (инвентарь C5, повышение уровня C6, призыв C7) строятся поверх этих команд.

import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { walkHero, castOf, maxSpellLvl } from '../format/hero.js';
import { Report } from '../format/check.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Новый uid вещи или призванного: приставка + следующий номер. @param {string[]} have @param {string} pre */
function newUid(have, pre) {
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

/** item.add {id?, n?, name?}. @param {Ctx} c @param {any} cmd */
export function itemAdd(c, cmd) {
  if (cmd.id === undefined && !cmd.name) c.no('need', 'Что взять: вещь из правил или своё название', { need: { field: 'name', n: 'Название вещи' } });
  if (cmd.id !== undefined && !c.rules.items.has(cmd.id)) c.no('unknown', 'Такой вещи нет в правилах. Добавь её своей: с названием');
  const bag = (c.h.bag = c.h.bag || { items: [], money: {} });
  const uid = newUid(bag.items.map((/** @type {any} */ x) => x.uid), 'i');
  /** @type {any} */
  const it = { uid };
  if (cmd.id !== undefined) it.id = cmd.id;
  else it.name = cmd.name;
  if (cmd.n && cmd.n > 1) it.n = cmd.n;
  if (cmd.comp !== undefined) {
    if (!c.rules.spells.get(cmd.comp)?.mat?.gp) c.no('bad', 'У этого заклинания нет компонента с ценой');
    it.comp = cmd.comp;
  }
  bag.items.push(it);
  c.emit('item.add', { uid });
  c.out.uid = uid;
  c.dirty();
}

/** item.drop {uid, n?}: выбросить всё или часть. Что лежало внутри, остаётся в сумке. @param {Ctx} c @param {any} cmd */
export function itemDrop(c, cmd) {
  const it = itemOf(c, cmd.uid);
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

/** item.n {uid, n}: сколько штук теперь. Меньше — часть выброшена (item.drop), больше — прибавилось (item.add). @param {Ctx} c @param {any} cmd */
export function itemCount(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (!(cmd.n >= 1)) c.no('bad', 'Сколько штук: 1 и больше. Чтобы убрать вещь совсем, выбрось её');
  const have = it.n ?? 1;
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
  if (!D.EQ_SLOTS.includes(cmd.slot)) c.no('bad', 'Такого места на герое нет');
  const rec = c.rules.items.get(it.id ?? it.base);
  const cat = rec?.cat;
  if (cat === 'armor' && cmd.slot !== 'armor') c.no('bad', 'Доспех надевают на тело');
  if (cat === 'shield' && cmd.slot !== 'shield') c.no('bad', 'Щит держат в руке для щита');
  if (cat === 'weapon' && !['main', 'off', 'both'].includes(cmd.slot)) c.no('bad', 'Оружие держат в руках');
  if (cmd.slot === 'armor' && cat !== 'armor' && cat !== undefined) c.no('bad', 'На тело надевают только доспех');
  if (cmd.slot === 'shield' && cat !== 'shield' && cat !== undefined) c.no('bad', 'Сюда берут только щит');
  if (c.fight && cmd.slot === 'armor') c.no('fight', 'Доспех надевается минуты: в бою не успеть. Закончи бой', { go: 'fight.end' });
  if (c.fight && cmd.slot === 'shield') c.spend('action');
  for (const x of c.h.bag.items) {
    if (x === it || x.eq === undefined) continue;
    if (clash(cmd.slot).includes(x.eq) || (cmd.slot !== 'worn' && clash(x.eq).includes(cmd.slot))) {
      delete x.eq;
      c.emit('item.off', { uid: x.uid });
    }
  }
  it.eq = cmd.slot;
  delete it.in;
  c.emit('item.on', { uid: it.uid, slot: cmd.slot });
  c.dirty();
}

/** item.off {uid}. @param {Ctx} c @param {any} cmd */
export function itemOff(c, cmd) {
  const it = itemOf(c, cmd.uid);
  if (it.eq === undefined) c.no('none', 'Эта вещь и так не надета');
  if (c.fight && it.eq === 'armor') c.no('fight', 'Доспех снимается минуты: в бою не успеть. Закончи бой', { go: 'fight.end' });
  if (c.fight && it.eq === 'shield') c.spend('action');
  delete it.eq;
  c.emit('item.off', { uid: it.uid });
  c.dirty();
}

/** item.attune {uid, on}: настройка на вещь (не больше трёх; это короткий отдых — не в бою). @param {Ctx} c @param {any} cmd */
export function itemAttune(c, cmd) {
  const it = itemOf(c, cmd.uid);
  const rec = c.rules.items.get(it.id);
  if (!rec?.magic?.attune) c.no('bad', 'На эту вещь настраиваться не нужно');
  if (c.fight) c.no('fight', 'Настройка занимает короткий отдых: в бою не успеть', { go: 'fight.end' });
  if (cmd.on) {
    const n = c.h.bag.items.filter((/** @type {any} */ x) => x.att).length;
    // больше трёх — только умением (x.attune: Знаток волшебных вещей изобретателя — 4, 5, 6)
    const max = Math.max(3, c.sheet().x?.attune ?? 0);
    if (!it.att && n >= max) c.no('three', `Настроено уже ${max}. Сначала сними настройку с одной`);
    it.att = true;
  } else delete it.att;
  c.emit('item.attune', { uid: it.uid, on: !!cmd.on });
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
  const was = st.res?.[cmd.res] || 0;
  st.res = { ...(st.res || {}) };
  if (cmd.used) st.res[cmd.res] = cmd.used;
  else delete st.res[cmd.res];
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

/** insp.set {n}: вдохновение (даёт мастер). @param {Ctx} c @param {any} cmd */
export function inspSet(c, cmd) {
  if (cmd.n < 0) c.no('bad', 'Вдохновение — 0 и больше');
  c.st.insp = cmd.n;
  c.emit('insp', { n: cmd.n });
}

/** Самое длинное поле характера, в знаках: абзац-другой, а не повесть. */
const ABOUT_MAX = 600;

/** who.about {k, v}: записать поле характера своими словами; пустой текст стирает поле. @param {Ctx} c @param {any} cmd */
export function whoAbout(c, cmd) {
  if (!Object.hasOwn(D.ABOUT, cmd.k)) c.no('bad', `Такого поля характера нет. Есть: ${Object.values(D.ABOUT).join(', ')}`);
  const v = String(cmd.v).trim();
  if (v.length > ABOUT_MAX) c.no('long', `Сократи до ${ABOUT_MAX} знаков: сейчас ${v.length}`);
  const about = { ...(c.h.who.about || {}) };
  if (v) about[cmd.k] = v;
  else delete about[cmd.k];
  c.h.who = { ...c.h.who, about };
  if (!Object.keys(about).length) delete c.h.who.about;
  c.emit('who.about', { k: cmd.k });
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
  // первый выбор бесплатный; потом — тем способом, что в change (с его уровня и за его цену), иначе после отдыха
  if (now !== undefined && m.change) {
    const lvl = o.cls ? w.levels[o.cls] ?? 0 : Object.values(w.levels).reduce((s, k) => s + /** @type {number} */ (k), 0);
    if (m.change.at && lvl < m.change.at) c.no('later', `Сменить можно после продолжительного отдыха (так — с ${m.change.at} уровня)`, { go: 'rest.long' });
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
  } else if (now !== undefined) c.no('rest', 'Сменить можно после продолжительного отдыха', { go: 'rest.long' });
  c.st.modes = { ...(c.st.modes || {}), [cmd.mode]: cmd.opt };
  c.emit('mode', { mode: cmd.mode, opt: cmd.opt });
  c.dirty();
}

/** summon.add {creature, n?, via, opts?}: призванные (подробно — тред C7). @param {Ctx} c @param {any} cmd */
export function summonAdd(c, cmd) {
  const x = c.rules.creatures.get(cmd.creature);
  if (!x) c.no('unknown', 'Такого существа нет в правилах');
  const sh = c.sheet();
  if (!c.rules.spells.has(cmd.via) && !sh.acts.some((/** @type {any} */ a) => a.id === cmd.via)) c.no('none', 'Призвать можно только своим заклинанием или умением');
  const st = c.st;
  st.sum = st.sum || [];
  let hp = x.hpAvg;
  if (hp === undefined) {
    try {
      hp = Math.floor(average(x.hp, c.vars({}, { slot: cmd.opts?.slot ?? 0 })));
    } catch {
      hp = 1;
    }
  }
  /** @type {string[]} */
  const uids = [];
  for (let i = 0; i < (cmd.n ?? 1); i++) {
    const uid = newUid(st.sum.map((/** @type {any} */ s) => s.uid), 's');
    /** @type {any} */
    const one = { uid, id: x.id, via: cmd.via, hp: { cur: hp, temp: 0 } };
    if (cmd.opts) one.opts = cmd.opts;
    st.sum.push(one);
    uids.push(uid);
    c.emit('summon.in', { uid, creature: x.id });
  }
  c.out.uids = uids;
}

/** summon.end {uid}. @param {Ctx} c @param {any} cmd */
export function summonEnd(c, cmd) {
  const st = c.st;
  if (!(st.sum || []).some((/** @type {any} */ s) => s.uid === cmd.uid)) c.no('none', 'Такого призванного нет');
  st.sum = st.sum.filter((/** @type {any} */ s) => s.uid !== cmd.uid);
  c.emit('summon.out', { uid: cmd.uid });
}

/**
 * level.up {entry}: новый уровень (запись уровня формата A3). Хиты прибавляются на разницу максимума.
 * Правильность выборов проверяет общая проверка героя в apply.
 * @param {Ctx} c @param {any} cmd
 */
export function levelUp(c, cmd) {
  const b = c.h.build;
  if (b.lv.length >= 20) c.no('max', 'Уровень 20 — последний');
  const before = c.sheet().hp.max;
  b.lv = [...b.lv, cmd.entry];
  c.dirty();
  const after = c.sheet().hp.max;
  if (!c.st.form) c.st.hp.cur = Math.max(0, c.st.hp.cur + after - before);
  c.emit('level', { to: b.lv.length, cls: cmd.entry.cls });
}

/** level.down: отменить последний уровень. @param {Ctx} c */
export function levelDown(c) {
  const b = c.h.build;
  if (b.lv.length <= 1) c.no('min', 'Первый уровень отменить нельзя');
  const before = c.sheet().hp.max;
  const gone = b.lv[b.lv.length - 1];
  b.lv = b.lv.slice(0, -1);
  c.dirty();
  const sh = c.sheet();
  const after = sh.hp.max;
  const st = c.st;
  st.hp.cur = Math.max(0, Math.min(after, st.hp.cur - (before - after)));
  // потраченное не больше, чем теперь есть
  for (const [l, u] of Object.entries(st.slots?.used || {})) {
    const s = sh.slots[Number(l) - 1];
    const cap = s ? s.max + s.extra : 0;
    if (/** @type {number} */ (u) > cap) {
      if (cap) st.slots.used[l] = cap;
      else delete st.slots.used[l];
    }
  }
  for (const [id, u] of Object.entries(st.res || {})) {
    const r = sh.res[id];
    if (!r) delete st.res[id];
    else if (/** @type {number} */ (u) > r.max) st.res[id] = r.max;
  }
  for (const [d, u] of Object.entries(st.hd || {})) {
    const h = sh.hd[d];
    if (!h) delete st.hd[d];
    else if (/** @type {number} */ (u) > h.max) st.hd[d] = h.max;
  }
  c.dirty();
  c.emit('level', { to: b.lv.length, cls: gone.cls });
}

/**
 * Заплатить золотом из кошелька: сначала золотые, потом платиновые, электрум, серебро, медь; сдача — золотом, серебром, медью.
 * Денег не хватает — отказ с тем, что сделать.
 * @param {Ctx} c @param {number} gp
 */
function payGold(c, gp) {
  const money = { ...(c.h.bag?.money || {}) };
  const total = Object.entries(money).reduce((s, [k, v]) => s + (D.COINS[k] || 0) * /** @type {number} */ (v), 0);
  let rest = gp * D.COINS.gp;
  if (total < rest) c.no('no-money', `Нужно ${gp} зм, а в кошельке на ${Math.floor(total / D.COINS.gp)} зм. Добавь денег, когда найдёшь`, { go: 'money.add' });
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
 * свиток пропадает при любом исходе, работа и золото уходят тоже. free — мастер дал без золота.
 * @param {Ctx} c @param {any} cmd
 */
export function bookCopy(c, cmd) {
  const sh = c.sheet();
  const casters = sh.spellcasting.filter((/** @type {any} */ x) => sh.book?.[x.cls]);
  if (!casters.length) c.no('no-book', 'Книга заклинаний есть только у волшебника');
  const sc = cmd.cls ? casters.find((/** @type {any} */ x) => x.cls === cmd.cls) : casters[0];
  if (!sc) c.no('no-book', 'У этого класса нет книги заклинаний');
  const rec = c.rules.spells.get(cmd.spell);
  if (!rec) c.no('unknown', 'Такого заклинания нет в правилах');
  const cast = castOf(c.rules, sc.cls, sh.subs[sc.cls]);
  const tce = c.h.house?.opt?.tce === true;
  if (!rec.lists.includes(cast.list) && !(tce && rec.listsOpt?.includes(cast.list))) c.no('not-list', `«${rec.n}» не из списка заклинаний класса: в книгу его не записать`);
  if (rec.lvl < 1) c.no('cantrip', 'Заговоры в книгу не пишут: их знают наизусть. Новый заговор приходит с уровнем');
  const max = maxSpellLvl(cast, c.rules.classes.get(sc.cls), sh.levels[sc.cls]);
  if (rec.lvl > max) c.no('too-high', `«${rec.n}» ${rec.lvl} круга, а сейчас можно переписать до ${max}. Сохрани свиток до нового уровня`);
  if (sh.book[sc.cls].includes(rec.id)) c.no('have', `«${rec.n}» уже есть в книге`);
  const half = sh.flags.copyHalf.includes(rec.school);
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
    st.book = { ...(st.book || {}), [sc.cls]: [...(st.book?.[sc.cls] || []), rec.id] };
  }
  c.emit('book.copy', { spell: rec.id, ok, gp, h });
  c.dirty();
}
