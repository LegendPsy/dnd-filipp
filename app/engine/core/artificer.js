// @ts-check
// ИЗОБРЕТАТЕЛЬ: в какой вещи лежит вливание, что хранит заклинание, склянки у друзей, какая пушка сработала
// (показ одобрен Алексеем 2026-12-25). Какая вещь под вливание годится, говорят правила (Effect.on), вид пушки = выбор
// существа (choose), вещь эффекта помнит запись state.act (opts.uid, opts.part). Экран: ui/tabs/infuse.js, store-item.js,
// elixir.js, arcane-armor.js, cannon.js.

import { ARMOR_PARTS } from '../format/dict.js';
import { actRec } from './ctx.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Мистический доспех Бронника, мистическая пушка, полка эликсиров, выбор «Заклинание в хранилище». */
export const SUIT = 'arcane-armor', CANNON = 'eldritch-cannon', CANNON_KIND = 'cannon-kind', SHELF = 'experimental-elixir', STORED = 'spell-storing-spell';

const bagOf = (/** @type {any} */ hero) => hero.bag?.items || [];
const recOf = (/** @type {any} */ rules, /** @type {any} */ it) => rules.items.get(it.id ?? it.base);
/** Доспех, который сейчас на герое. @param {any} hero */
export const wornArmor = (hero) => bagOf(hero).find((/** @type {any} */ x) => x.eq === 'armor');

// ——— вещь эффекта ———

/**
 * Эффект молчит: доспех или щит, в котором он живёт, сейчас не на герое. Часть мистического доспеха, кроме самого
 * нагрудника, держится, только пока доспех мистический.
 * @param {any} hero @param {any} rules @param {any} a запись state.act
 */
export function idleAct(hero, rules, a) {
  const eff = a.src === 'act' ? rules.acts.get(a.id)?.a?.eff : null;
  if (!eff || !(eff.on || eff.suit) || a.opts?.uid === undefined) return false;
  const it = bagOf(hero).find((/** @type {any} */ x) => x.uid === a.opts.uid);
  if (!it) return true;
  if (!['armor', 'shield'].includes(recOf(rules, it)?.cat)) return false;
  if (!it.eq) return true;
  return !!a.opts.part && a.opts.part !== 'chest' && !suitOn(hero, rules);
}
/** Мистический доспех действует и на герое. @param {any} hero @param {any} rules */
export function suitOn(hero, rules) {
  const a = (hero.state?.act || []).find((/** @type {any} */ x) => x.id === SUIT);
  return !!a && !idleAct(hero, rules, a);
}

/** Доспех считается четырьмя вещами (Бронник, «Модификации доспеха»): он мистический, на герое и сам не волшебный. @param {any} hero @param {any} rules @param {any} sheet */
export const suitParts = (hero, rules, sheet) => (sheet.x?.armor_infusions || 0) > 0 && suitOn(hero, rules) && !!wornArmor(hero) && !recOf(rules, wornArmor(hero))?.magic;

/** Годится ли вещь под вливание: нужного вида и не волшебная. @param {any} rules @param {any} on Effect.on @param {any} it */
function itemFits(rules, on, it) {
  const rec = recOf(rules, it);
  if (!rec || rec.magic || it.hid || it.via) return false;
  if (on.ids?.includes(rec.id)) return true;
  return !!on.cat?.includes(rec.cat) && (!on.prop || (rec.weapon?.props || []).includes(on.prop));
}
/** Место: вещь и часть доспеха; нагрудник = сам доспех. @param {string} uid @param {string} [part] */
const keyOf = (uid, part) => (part && part !== 'chest' ? `${uid}/${part}` : uid);
/** Какое вливание где лежит: место → id умения. @param {any} hero @param {any} rules @returns {Map<string, string>} */
export function seated(hero, rules) {
  const m = new Map();
  for (const a of hero.state?.act || []) if (a.src === 'act' && a.opts?.uid !== undefined && rules.acts.get(a.id)?.a?.eff?.on) m.set(keyOf(a.opts.uid, a.opts.part), a.id);
  return m;
}

/**
 * Куда можно вложить: свои подходящие вещи и часть мистического доспеха. by — какое вливание там уже лежит.
 * @param {any} hero @param {any} rules @param {any} sheet @param {any} on Effect.on
 * @returns {Array<{key: string, uid: string, part?: string, it: any, by?: string}>}
 */
export function seats(hero, rules, sheet, on) {
  const suit = suitParts(hero, rules, sheet) ? wornArmor(hero) : null, busy = seated(hero, rules);
  /** @type {Array<{key: string, uid: string, part?: string, it: any, by?: string}>} */
  const out = [];
  const add = (/** @type {any} */ it, /** @type {string} */ part) => { const key = keyOf(it.uid, part), by = busy.get(key); out.push({ key, uid: it.uid, ...(part ? { part } : {}), it, ...(by ? { by } : {}) }); };
  if (suit && on.part) add(suit, on.part);
  for (const it of bagOf(hero)) if (it !== suit && itemFits(rules, on, it)) add(it, '');
  return out;
}
/** Имя места: вещь или часть доспеха. @param {any} rules @param {any} it @param {string} [part] */
export const seatName = (rules, it, part) => (part ? `${/** @type {any} */ (ARMOR_PARTS)[part]}, мистический доспех` : it.name || recOf(rules, it)?.n || 'Вещь');

/**
 * Куда ложится вливание: opts.uid = место из seats, 'mine' (вещь на вас, но в «Предметах» её нет) или 'other' (вещь друга).
 * Прежний ответ opts.self тоже понятен: true ложится в подходящую надетую вещь, когда она одна.
 * @param {Ctx} c @param {any} raw @param {any} opts @returns {{self: boolean, uid?: string, part?: string} | undefined} undefined — вещь сама по себе (копия)
 */
export function pickSeat(c, raw, opts) {
  const on = raw.eff.on, all = seats(c.h, c.rules, c.sheet(), on);
  const sit = (/** @type {any} */ s) => {
    if (s.by && s.by !== raw.id) c.no('busy', `На этой вещи уже лежит «${c.rules.options.get(c.rules.acts.get(s.by)?.owner?.id)?.n || 'другое вливание'}», а помещается одно. Выберите другую вещь или уберите то, что там лежит`);
    return { self: true, uid: s.uid, ...(s.part ? { part: s.part } : {}) };
  };
  if (opts.uid === 'other' || (opts.uid === undefined && opts.self === false)) return on.free ? undefined : { self: false };
  if (opts.uid === 'mine' && on.loose) return { self: true };
  if (opts.uid !== undefined) {
    const s = all.find((x) => x.key === opts.uid);
    if (!s) c.no('need-weapon', `«${raw.n}» на эту вещь не ложится. Нужно: ${on.n}, обычное, не волшебное${on.prop ? ', и с нужным свойством' : ''}`);
    return sit(s);
  }
  if (on.free) return undefined;
  if (opts.self === true) {
    const worn = all.filter((x) => x.it.eq);
    return worn.length === 1 ? sit(worn[0]) : { self: true };
  }
  const free = all.filter((x) => !x.by || x.by === raw.id);
  /** @type {Record<string, string>} */
  const words = { other: 'Вещь друга', ...(on.loose ? { mine: on.loose } : {}) };
  for (const s of free) words[s.key] = seatName(c.rules, s.it, s.part);
  return c.no('need', `«${raw.n}»: в какую вещь? Нужно: ${on.n}`, { need: { field: 'uid', n: 'Вещь', from: [...free.map((s) => s.key), ...(on.loose ? ['mine'] : []), 'other'], words } });
}

/**
 * Лишнее вливание: самое старое из тех, что не помещаются. Лишние места Бронника (cap.part) годятся только частям доспеха.
 * @param {Ctx} c @param {any} raw @param {any[]} list прежние эффекты того же счёта, от старых к новым
 * @param {{uid?: string, part?: string} | undefined} seat куда ложится новое @param {number} max @param {number} extra из них только частям доспеха
 */
export function overSeat(c, raw, list, seat, max, extra) {
  const suit = extra && suitParts(c.h, c.rules, c.sheet()) ? wornArmor(c.h)?.uid : undefined;
  const inSuit = (/** @type {any} */ o) => !!o?.part || (suit !== undefined && o?.uid === suit);
  const rest = list.filter((a) => !inSuit(a.opts));
  if (!inSuit(seat) && rest.length >= max - extra) return rest[0];
  return list.length >= max ? list[0] : undefined;
}

/**
 * Вливания, что лежат сейчас, от старых к новым; max — сколько помещается всего, extra — из них только частям
 * мистического доспеха (Бронник 9 уровня), free — сколько мест свободно для обычных вещей.
 * @param {any} hero @param {any} rules @param {any} sheet
 */
export function infusions(hero, rules, sheet) {
  const cls = [...rules.classes.values()].find((/** @type {any} */ k) => k.cols?.infused), extra = Math.max(0, sheet.x?.armor_infusions || 0);
  const base = cls?.cols.infused[(sheet.levels?.[cls.id] || 0) - 1] || 0, max = base + extra;
  const suit = suitParts(hero, rules, sheet) ? wornArmor(hero)?.uid : undefined;
  const list = (hero.state?.act || []).filter((/** @type {any} */ a) => a.src === 'act' && rules.acts.get(a.id)?.a?.eff?.tags?.includes('infusion'))
    .map((/** @type {any} */ a) => ({ id: a.id, inf: rules.acts.get(a.id).owner?.id, opts: a.opts || {}, suit: !!a.opts?.part || (suit !== undefined && a.opts?.uid === suit) }));
  return { list, max, extra, free: Math.max(0, Math.min(base - list.filter((/** @type {any} */ x) => !x.suit).length, max - list.length)) };
}
/** Какое вливание уйдёт, если вложить id на это место (key из seats): самое старое из лишних. @param {any} hero @param {any} rules @param {any} sheet @param {string} id умение @param {{uid?: string, part?: string} | undefined} seat */
export function goesOut(hero, rules, sheet, id, seat) {
  const { list, max, extra } = infusions(hero, rules, sheet);
  return overSeat(/** @type {any} */ ({ h: hero, rules, sheet: () => sheet }), null, list.filter((/** @type {any} */ x) => x.id !== id), seat, max, extra);
}

/**
 * Вещь ушла из сумки: вливание в ней осталось, но носит её уже не герой, и место настройки свободно; что хранило
 * заклинание, тоже у другого. Надели другой доспех: мистический стал обычным. Зовётся из apply после каждой команды.
 * @param {Ctx} c @param {(c: any, a: any) => void} endAct
 */
export function seatTidy(c, endAct) {
  const st = c.h.state;
  if (!st) return;
  const has = (/** @type {string} */ uid) => bagOf(c.h).some((/** @type {any} */ x) => x.uid === uid);
  if (st.store?.uid && st.store.uid !== 'other' && !has(st.store.uid)) { st.store = { ...st.store, uid: 'other' }; c.dirty(); }
  for (const a of [...(st.act || [])]) {
    if (a.src !== 'act' || a.opts?.uid === undefined) continue;
    const eff = actRec(c.rules, a)?.eff;
    if (eff?.on && !has(a.opts.uid)) { const { uid: _u, part: _p, ...o } = a.opts; a.opts = { ...o, self: false }; c.dirty(); }
    else if (eff?.suit && (wornArmor(c.h)?.uid ?? a.opts.uid) !== a.opts.uid) endAct(c, a);
  }
}

// ——— хранящий заклинания предмет ———

/** Уровень героя, на котором стоит выбор заклинания в хранилище. @param {any} hero @param {any} rules @returns {number} место в build.lv или −1 */
function storeLevel(hero, rules) {
  const cls = [...rules.classes.values()].find((/** @type {any} */ k) => Object.values(k.levels || {}).some((/** @type {any} */ l) => l.includes?.('spell-storing-item')));
  const at = Number(Object.entries(cls?.levels || {}).find(([, l]) => /** @type {any} */ (l).includes('spell-storing-item'))?.[0]);
  let n = 0;
  return (hero.build.lv || []).findIndex((/** @type {any} */ l) => l.cls === cls?.id && ++n === at);
}
/** Через что ещё колдует артиллерист («Магическое огнестрельное оружие»): палочка, посох или жезл; кристалл и сфера — нет. */
const WANDS = ['arcane-wand', 'arcane-staff', 'arcane-rod'];
/** Во что можно вложить заклинание: простое и воинское оружие, инструменты, через которые колдует изобретатель, и вещь с его вливанием. @param {any} hero @param {any} rules @param {any} sheet */
export function storeItems(hero, rules, sheet) {
  const held = new Set([...seated(hero, rules).keys()].map((k) => k.split('/')[0]));
  const wand = (sheet.feats || []).some((/** @type {any} */ f) => f.id === 'arcane-firearm');
  // мистический доспех Бронника — его фокусировка
  const suit = suitOn(hero, rules) ? wornArmor(hero) : undefined;
  return bagOf(hero).filter((/** @type {any} */ x) => {
    const rec = recOf(rules, x);
    return !!rec && (!!rec.weapon || rec.cat === 'weapon' || (rec.cat === 'tool' && rec.kind === 'artisan') || rec.id === 'thieves-tools' || (wand && WANDS.includes(rec.id)) || (x.eq && x === suit) || held.has(x.uid) || !!x.via);
  });
}
/**
 * store.set {spell?, uid?}: после долгого отдыха вложить в вещь другое заклинание (или то же в другую), счёт с начала;
 * без spell вещь пустая. Какое заклинание, помнит выбор уровня (build.lv[].picks), какая вещь — state.store.uid.
 * @param {Ctx} c @param {any} cmd
 */
export function storeSet(c, cmd) {
  const i = storeLevel(c.h, c.rules);
  if (i < 0) c.no('none', 'Хранящий предмет появляется на 11 уровне изобретателя');
  if (c.fight) c.no('fight', 'Заклинание вкладывают после долгого отдыха. Сначала закончите бой', { go: 'fight.end' });
  const lv = c.h.build.lv, was = lv[i].picks?.[STORED]?.[0], uid = cmd.uid ?? c.st.store?.uid;
  const spent = was ? [was, `${was}@spell-storing-item`].some((id) => c.st.res?.[id]) : false;
  if (cmd.spell && ((c.st.rest && c.st.rest.k !== 'long') || spent)) c.no('rest', spent && c.st.rest?.k === 'long' ? 'Из вещи уже накладывали: наполнить её заново можно после следующего продолжительного отдыха' : 'Заклинание вкладывают в конце продолжительного отдыха. Сначала отдохните', { go: 'rest.long' });
  if (!cmd.spell) {
    if (!was || c.st.store?.off) c.no('same', 'Вещь и так пустая');
    c.st.store = { ...(uid ? { uid } : {}), off: true };
  } else {
    const sp = c.rules.spells.get(cmd.spell), from = c.rules.features.get('spell-storing-item')?.f?.choose?.[0]?.from?.spells;
    if (!sp) c.no('unknown', 'Такого заклинания нет в правилах');
    if (!from?.lvl.includes(sp.lvl) || sp.time !== from.time) c.no('bad', 'Сюда помещается заклинание изобретателя I или II круга, которое накладывают действием');
    if (uid !== undefined && uid !== 'other' && !storeItems(c.h, c.rules, c.sheet()).some((/** @type {any} */ x) => x.uid === uid)) c.no('bad', 'Эта вещь не подходит. Нужно оружие, инструменты или то, через что вы колдуете');
    c.h.build = { ...c.h.build, lv: lv.map((/** @type {any} */ l, /** @type {number} */ j) => (j === i ? { ...l, picks: { ...(l.picks || {}), [STORED]: [cmd.spell] } } : l)) };
    if (uid !== undefined) c.st.store = { uid };
    else delete c.st.store;
  }
  // счёт раз и у прежнего заклинания, и у нового начинается заново
  if (c.st.res) { c.st.res = { ...c.st.res }; for (const k of [was, cmd.spell]) if (k) for (const id of [k, `${k}@spell-storing-item`]) delete c.st.res[id]; }
  c.emit('store.set', { ...(cmd.spell ? { spell: cmd.spell } : {}), ...(uid !== undefined ? { uid } : {}) });
  c.dirty();
}

// ——— эликсиры ———

/**
 * elixir.give {row, back?}: флакон уходит с полки к другу без траты хода (выпьет он сам, своим действием); back — друг вернул.
 * У кого сколько, помнит state.flasks; к новому утру склянки пусты (time.restLong).
 * @param {Ctx} c @param {any} cmd
 */
export function elixirGive(c, cmd) {
  const st = c.st, pool = (st.act || []).find((/** @type {any} */ x) => x.id === SHELF);
  const shelf = [...(pool?.opts?.rows || [])], lent = [...(st.flasks || [])];
  const [from, to] = cmd.back ? [lent, shelf] : [shelf, lent];
  const i = from.indexOf(cmd.row);
  if (i < 0) c.no('none', cmd.back ? 'Такого флакона у друзей нет' : 'Такого эликсира на полке нет');
  from.splice(i, 1);
  to.push(cmd.row);
  const eff = c.rules.acts.get(SHELF)?.a?.eff;
  const now = { ...(pool || { id: SHELF, src: 'act', left: eff?.dur }), opts: { ...(pool?.opts || {}), rows: shelf } };
  st.act = pool ? st.act.flatMap((/** @type {any} */ x) => (x === pool ? (shelf.length ? [now] : []) : [x])) : [...(st.act || []), now];
  if (lent.length) st.flasks = lent;
  else delete st.flasks;
  c.emit('elixir.give', { row: cmd.row, ...(cmd.back ? { back: true } : {}) });
  c.dirty();
}

// ——— мистическая пушка ———

/** Пушки, которые сейчас стоят. @param {any} st state или лист */
export const cannons = (st) => (st?.sum || []).filter((/** @type {any} */ s) => s.id === CANNON);
/** Чем такая пушка срабатывает (id вида = id умения). @param {any} s */
export const cannonKind = (s) => s.pick?.[CANNON_KIND] || 'cannon-flamethrower';
/**
 * Какая пушка делает это дело: opts.sum или первая свободная этого вида. Каждая срабатывает раз за ход; взорвать можно любую.
 * @param {Ctx} c @param {any} raw @param {any} opts
 */
export function cannonFor(c, raw, opts) {
  const boom = raw.id === 'cannon-detonate';
  const kinds = c.rules.creatures.get(CANNON)?.choose?.[0]?.from?.opts || [];
  if (!boom && !kinds.some((/** @type {any} */ o) => o.id === raw.id)) return null;
  const all = cannons(c.st).filter((/** @type {any} */ s) => boom || cannonKind(s) === raw.id), shot = c.fight ? c.st.turn.used?.guns || [] : [];
  if (!all.length) c.no('no-gun', 'Такой пушки сейчас нет. Поставьте её: вид выбирают, когда ставят', { go: 'act:' + CANNON });
  const free = boom ? all : all.filter((/** @type {any} */ s) => !shot.includes(s.uid));
  const s = opts.sum === undefined ? free[0] : free.find((/** @type {any} */ x) => x.uid === opts.sum);
  if (!s) c.no('gun-shot', 'Эта пушка в этот ход уже сработала. Снова сможет в ваш следующий ход', { go: 'turn.start' });
  return s;
}
