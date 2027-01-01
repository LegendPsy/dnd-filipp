// @ts-check
// Союзники на «Поле боя» (замысел Алексея 2026-12-11; список механик, волна 2 «эффекты на союзниках»).
//
// Союзник — лёгкая запись: имя, хиты, КД, состояния и эффекты, которые на нём. Сейчас игрок записывает её сам
// (ally.add, ally.hurt …). Формат заложен под живую связь с сопартийцами, которые играют в этом же приложении:
// у такой записи будет live {hero, at} — id героя на сервере и время последнего обновления, а поля n, hp, ac, cond, eff
// будут приходить оттуда целиком (allyLive). Своими командами такую запись не правят: отказ live.
//
// Эффекты моих заклинаний и умений на союзнике не копируются в его запись: это мой действующий эффект (state.act)
// с opts.allies [id союзников]. Кончилась концентрация — эффект ушёл и с союзника (allyView). Эффекты, которые
// наложил кто-то другой, игрок отмечает словами: ally.eff.
//
// Нажатие на союзника (allyOffers): из моих заклинаний и умений только подходящее ему сейчас: лечение, если хиты не полные
// («Уход за умирающим» — если 0); снятие состояния, которое на нём есть; усиление, которого на нём ещё нет. Можно ли —
// проверяет пробный запуск той же команды, что потом нажмёт игрок (как offers).
//
// Запись: {id: 'a1', n, hp?: {cur, max, temp?}, ac?, cond?: [состояния], eff?: [{n, by?}], live?: {hero, at}}.

import * as D from '../format/dict.js';
import { Ctx, Refuse, actRec } from './ctx.js';

/** @typedef {import('./ctx.js').Ctx} C */
/**
 * @typedef {{id:string, n:string, hp?:{cur:number, max:number, temp?:number}, ac?:number, cond?:string[],
 *   eff?:Array<{n:string, by?:string}>, live?:{hero:string, at:string}}} Ally
 */

/** Союзники героя. @param {any} st @returns {Ally[]} */
export function alliesOf(st) {
  return st.allies || [];
}

/** Найти союзника или отказать. @param {C} c @param {any} id @returns {Ally} */
export function allyGet(c, id) {
  const a = alliesOf(c.st).find((x) => x.id === id);
  if (!a) c.no('no-ally', 'Такого союзника нет. Добавьте его на «Поле боя»', { go: 'ally.add' });
  return /** @type {Ally} */ (a);
}

/** Запись с живой связью правится только с сервера. @param {C} c @param {Ally} a */
function notLive(c, a) {
  if (a.live) c.no('live', `«${a.n}» обновляется из его приложения: хиты и состояния он ведёт сам`);
}

/** Заменить запись союзника. @param {C} c @param {string} id @param {(a: Ally) => Ally} fn */
function put(c, id, fn) {
  c.st.allies = alliesOf(c.st).map((x) => (x.id === id ? tidy(fn(x)) : x));
  c.dirty();
}

/** Убрать пустые поля. @param {any} a */
function tidy(a) {
  for (const k of Object.keys(a)) if (a[k] === undefined || (Array.isArray(a[k]) && !a[k].length)) delete a[k];
  return a;
}

/** Целое в пределах или отказ. @param {C} c @param {any} v @param {string} what @param {number} [min] */
function int(c, v, what, min = 0) {
  if (!Number.isInteger(v) || v < min || v > 9999) c.no('bad', `${what}: целое число от ${min}`);
  return v;
}

// ——— команды ———

/** ally.add {n, hp?, max?, ac?}: союзник на поле боя. Имя обязательно, повторов нет. @param {C} c @param {any} cmd */
export function allyAdd(c, cmd) {
  const list = alliesOf(c.st);
  const n = String(cmd.n ?? '').trim().slice(0, 40);
  if (!n) c.no('bad', 'Напишите имя союзника');
  if (list.some((x) => x.n === n)) c.no('taken', `«${n}» уже есть. Добавьте примету к имени`);
  const nums = list.map((x) => Number(x.id.slice(1)) || 0);
  /** @type {Ally} */
  const a = { id: `a${Math.max(0, ...nums) + 1}`, n };
  if (cmd.max !== undefined || cmd.hp !== undefined) {
    const max = int(c, cmd.max ?? cmd.hp, 'Максимум хитов', 1);
    a.hp = { cur: Math.min(max, cmd.hp !== undefined ? int(c, cmd.hp, 'Хиты') : max), max };
  }
  if (cmd.ac !== undefined) a.ac = int(c, cmd.ac, 'Класс доспеха', 1);
  c.st.allies = [...list, a];
  c.emit('ally.add', { ally: a.id, n });
  c.out.ally = a;
  c.dirty();
}

/** ally.set {ally, n?, hp?, max?, ac?, temp?}: поправить союзника. @param {C} c @param {any} cmd */
export function allySet(c, cmd) {
  const a = allyGet(c, cmd.ally);
  notLive(c, a);
  const n = cmd.n !== undefined ? String(cmd.n).trim().slice(0, 40) : a.n;
  if (!n) c.no('bad', 'Напишите имя союзника');
  if (alliesOf(c.st).some((x) => x.id !== a.id && x.n === n)) c.no('taken', `«${n}» уже есть`);
  let hp = a.hp;
  if (cmd.max !== undefined || cmd.hp !== undefined || cmd.temp !== undefined) {
    const max = cmd.max !== undefined ? int(c, cmd.max, 'Максимум хитов', 1) : hp?.max ?? int(c, cmd.hp, 'Хиты', 1);
    const cur = Math.min(max, cmd.hp !== undefined ? int(c, cmd.hp, 'Хиты') : hp?.cur ?? max);
    const temp = cmd.temp !== undefined ? int(c, cmd.temp, 'Временные хиты') : hp?.temp;
    hp = { cur, max, ...(temp ? { temp } : {}) };
  }
  put(c, a.id, (x) => ({ ...x, n, hp, ac: cmd.ac !== undefined ? int(c, cmd.ac, 'Класс доспеха', 1) : x.ac }));
  c.emit('ally.set', { ally: a.id });
}

/**
 * ally.off {ally}: союзник ушёл с поля боя. Мои эффекты на нём (Благословение) с него снимаются; эффект, который был
 * только на нём, остаётся у меня — его можно закончить кнопкой.
 * @param {C} c @param {any} cmd
 */
export function allyOff(c, cmd) {
  const a = allyGet(c, cmd.ally);
  c.st.allies = alliesOf(c.st).filter((x) => x.id !== a.id);
  if (!c.st.allies.length) delete c.st.allies;
  for (const x of c.st.act || []) {
    if (!x.opts?.allies?.includes(a.id)) continue;
    const rest = x.opts.allies.filter((/** @type {string} */ y) => y !== a.id);
    x.opts = { ...x.opts };
    if (rest.length) x.opts.allies = rest;
    else delete x.opts.allies;
  }
  c.emit('ally.off', { ally: a.id });
  c.dirty();
}

/** Урон союзнику: временные хиты первыми. @param {C} c @param {string} id @param {number} n */
export function hurtAlly(c, id, n) {
  const a = allyGet(c, id);
  notLive(c, a);
  if (!a.hp) c.no('no-hp', `Хиты «${a.n}» не записаны. Запишите их в его шторке`, { go: 'ally.set' });
  const hp = /** @type {{cur:number, max:number, temp?:number}} */ (a.hp);
  const t = Math.min(hp.temp || 0, n);
  const cur = Math.max(0, hp.cur - (n - t));
  put(c, a.id, (x) => ({ ...x, hp: { cur, max: hp.max, ...((hp.temp || 0) - t ? { temp: (hp.temp || 0) - t } : {}) } }));
  c.emit('ally.hp', { ally: a.id, n: -n, cur });
  return cur;
}

/** Лечение союзника: не выше максимума. @param {C} c @param {string} id @param {number} n @returns {number} сколько вылечено */
export function healAlly(c, id, n) {
  const a = allyGet(c, id);
  notLive(c, a);
  if (!a.hp) return 0; // хиты не записаны: лечение бросается, игрок называет число вслух
  const hp = a.hp;
  const cur = Math.min(hp.max, hp.cur + Math.max(0, n));
  put(c, a.id, (x) => ({ ...x, hp: { ...hp, cur } }));
  c.emit('ally.hp', { ally: a.id, n: cur - hp.cur, cur });
  return cur - hp.cur;
}

/**
 * Поправить хиты союзника на d (лечение уже легло, а бросок потом изменился: «Усиленное лечение», лишняя кость).
 * Хиты не записаны или связь живая — ничего. @param {C} c @param {string} id @param {number} d @returns {number} на сколько изменились
 */
export function shiftAlly(c, id, d) {
  const a = alliesOf(c.st).find((x) => x.id === id);
  if (!a?.hp || a.live || !d) return 0;
  const hp = a.hp;
  const cur = Math.min(hp.max, Math.max(0, hp.cur + d));
  put(c, a.id, (x) => ({ ...x, hp: { ...hp, cur } }));
  c.emit('ally.hp', { ally: a.id, n: cur - hp.cur, cur });
  return cur - hp.cur;
}

/** Временные хиты союзнику: берётся большее (временные хиты не складываются). @param {C} c @param {string} id @param {number} n */
export function tempAlly(c, id, n) {
  const a = allyGet(c, id);
  notLive(c, a);
  if (!a.hp) return;
  const hp = a.hp;
  const temp = Math.max(hp.temp || 0, n);
  put(c, a.id, (x) => ({ ...x, hp: { ...hp, temp } }));
}

/** Снять с союзника состояния из списка. @param {C} c @param {string} id @param {string[]} list @returns {string[]} что снято */
export function cureAlly(c, id, list) {
  const a = allyGet(c, id);
  notLive(c, a);
  const done = (a.cond || []).filter((x) => list.includes(x));
  if (done.length) {
    put(c, a.id, (x) => ({ ...x, cond: (x.cond || []).filter((y) => !done.includes(y)) }));
    for (const k of done) c.emit('ally.cond', { ally: a.id, id: k, on: false });
  }
  return done;
}

/** ally.hurt {ally, n}: союзника ранили. @param {C} c @param {any} cmd */
export function allyHurt(c, cmd) {
  c.out.left = hurtAlly(c, cmd.ally, int(c, cmd.n, 'Урон'));
}

/** ally.heal {ally, n}: союзника вылечили. @param {C} c @param {any} cmd */
export function allyHeal(c, cmd) {
  const a = allyGet(c, cmd.ally);
  if (!a.hp) c.no('no-hp', `Хиты «${a.n}» не записаны. Запишите их в его шторке`, { go: 'ally.set' });
  c.out.healed = healAlly(c, a.id, int(c, cmd.n, 'Лечение'));
}

/** ally.cond {ally, id, off?}: на союзнике состояние (испуган, отравлен). @param {C} c @param {any} cmd */
export function allyCond(c, cmd) {
  const a = allyGet(c, cmd.ally);
  notLive(c, a);
  if (!(cmd.id in D.CONDITIONS) || cmd.id === 'exhaustion') c.no('bad', 'Состояние — одно из 14 состояний');
  const has = (a.cond || []).includes(cmd.id);
  if (cmd.off ? !has : has) c.no('already', cmd.off ? 'Этого состояния на союзнике нет' : 'Это состояние уже на союзнике');
  put(c, a.id, (x) => ({ ...x, cond: cmd.off ? (x.cond || []).filter((y) => y !== cmd.id) : [...(x.cond || []), cmd.id] }));
  c.emit('ally.cond', { ally: a.id, id: cmd.id, on: !cmd.off });
}

/** ally.eff {ally, n, by?, off?}: эффект на союзнике, который наложил кто-то другой (проклятие, Ускорение от мага). @param {C} c @param {any} cmd */
export function allyEff(c, cmd) {
  const a = allyGet(c, cmd.ally);
  notLive(c, a);
  const n = String(cmd.n ?? '').trim().slice(0, 40);
  if (!n) c.no('bad', 'Напишите, что на союзнике');
  const has = (a.eff || []).some((x) => x.n === n);
  if (cmd.off ? !has : has) c.no('already', cmd.off ? 'Этого эффекта на союзнике нет' : 'Этот эффект уже записан');
  const by = cmd.by !== undefined ? String(cmd.by).trim().slice(0, 40) : undefined;
  put(c, a.id, (x) => ({ ...x, eff: cmd.off ? (x.eff || []).filter((y) => y.n !== n) : [...(x.eff || []), { n, ...(by ? { by } : {}) }] }));
  c.emit('ally.eff', { ally: a.id, n, on: !cmd.off });
}

/**
 * Живая связь (на будущее): запись союзника из его приложения целиком. Своё id и мои эффекты на нём не трогаются.
 * Команды нет: её позовёт слой связи, когда будет сделан. @param {C} c @param {string} id @param {any} from {n, hp, ac, cond, eff} @param {{hero:string, at:string}} live
 */
export function allyLive(c, id, from, live) {
  const a = allyGet(c, id);
  put(c, a.id, () => ({ id: a.id, n: String(from.n || a.n), hp: from.hp, ac: from.ac, cond: from.cond, eff: from.eff, live }));
}

// ——— цели союзников для заклинаний и умений (cast, use) ———

/** Дело только для самого героя. «На себя» у ауры с выбором целей (Заводная кавалькада) — откуда она идёт, а не кого лечит. @param {any} rec */
const onlyMe = (rec) => rec.tgt?.self === 'only' || (rec.range === 'self' && rec.tgt?.self !== true && rec.tgt?.self !== 'also');

/**
 * Союзники, на которых накладывают (opts.ally — один, opts.allies — список): проверить и вернуть id.
 * Целей не больше, чем у заклинания (tgt.n, вместе с собой, если opts.self).
 * @param {C} c @param {any} opts @param {any} rec заклинание или умение @param {number} [cap] сколько целей можно
 * @returns {string[]}
 */
export function allyTargets(c, opts, rec, cap) {
  const raw = opts.allies !== undefined ? opts.allies : opts.ally !== undefined ? [opts.ally] : [];
  if (!Array.isArray(raw)) c.no('bad', 'Выберите союзников из списка партии');
  if (!raw.length) return [];
  const ids = [...new Set(raw)];
  for (const id of ids) allyGet(c, id);
  if (onlyMe(rec)) c.no('self-only', `«${rec.n}» действует только на вас`);
  const n = ids.length + (opts.self ? 1 : 0);
  if (cap !== undefined && n > cap) c.no('too-many', `«${rec.n}»: целей не больше ${cap}. Уберите лишних`);
  return ids;
}

/**
 * Мои эффекты на союзниках: id эффекта → имя (для «на нём»).
 * @param {any} st @param {any} rules @param {string} id союзник @returns {Array<{id:string, n:string, conc?:boolean}>}
 */
export function myEffOn(st, rules, id) {
  return (st.act || []).filter((/** @type {any} */ a) => a.opts?.allies?.includes(id)).map((/** @type {any} */ a) => {
    const r = actRec(rules, a);
    return { id: a.id, n: r?.n || a.id, ...(a.conc ? { conc: true } : {}) };
  });
}

/**
 * Союзники для экрана: запись и мои эффекты на нём.
 * @param {any} hero @param {any} rules собранные правила @returns {Array<Ally & {mine: Array<{id:string, n:string, conc?:boolean}>}>}
 */
export function allyView(hero, rules) {
  const st = hero.state || {};
  return alliesOf(st).map((a) => ({ ...a, mine: myEffOn(st, rules, a.id) }));
}

// ——— что я могу сделать союзнику ———

/** Заклинания, которые поднимают с 0 хитов без лечения (стабилизация). */
const DOWN_ONLY = new Set(['spare-the-dying']);

/**
 * Что из моего подходит этому союзнику сейчас. Тот же вид предложения, что у offers (Offer), плюс why — зачем:
 * heal (хиты не полные), cure (снимает его состояние), buff (усиление, которого на нём нет), down (у него 0 хитов).
 * Порядок: можно — сначала, внутри — лечение, снятие, усиление.
 * @param {any} hero @param {string} id союзник @param {any} rules собранные правила
 * @param {(c: Ctx, cmd: any) => void} castFn команда cast (из actions.js; offers.js передаёт) @param {(c: Ctx, cmd: any) => void} useFn команда use
 * @returns {Array<import('./offers.js').Offer & {why: 'heal'|'cure'|'buff'|'down', cure?: string[]}>}
 */
export function allyOffers(hero, id, rules, castFn, useFn) {
  const base = new Ctx(hero, rules, { src: () => 0 });
  const st = base.st;
  const a = alliesOf(st).find((x) => x.id === id);
  if (!a) return [];
  const sh = base.sheet();
  const hurt = !a.hp || a.hp.cur < a.hp.max;
  const down = !!a.hp && a.hp.cur <= 0;
  const on = new Set(myEffOn(st, rules, id).map((x) => x.id));
  const conds = a.cond || [];
  const free = (/** @type {number} */ min) => sh.slots.filter((/** @type {any} */ s) => s.lvl >= min && s.left > 0).map((/** @type {any} */ s) => s.lvl);
  /** @type {any[]} */
  const list = [];
  /** @param {(c: Ctx) => void} fn */
  const dry = (fn) => {
    const c = new Ctx(hero, rules, { src: () => 0 });
    c._sheet = sh;
    try {
      fn(c);
      return null;
    } catch (err) {
      if (err instanceof Refuse) return err;
      throw err;
    }
  };
  /** @param {any} o @param {Refuse|null} r */
  const judge = (o, r) => {
    if (!r) return;
    if (r.code === 'need' && r.need && (r.need.from === undefined || r.need.from.length)) { o.need = r.need; return; }
    o.can = false;
    o.no = { code: r.code, n: r.n, ...(r.go ? { go: r.go } : {}) };
  };
  /** Зачем это союзнику, или null — не к месту. @param {any} rec */
  const why = (rec) => {
    if (onlyMe(rec) || rec.summon || rec.form) return null;
    if (DOWN_ONLY.has(rec.id)) return down ? 'down' : null;
    const cure = (rec.cure || []).filter((/** @type {string} */ k) => conds.includes(k));
    if (cure.length) return 'cure';
    if (rec.heal) return hurt ? 'heal' : null;
    // усиление: свой эффект на другом, без вреда (урона, спасброска, атаки) и не метка на враге
    if (rec.eff && !rec.eff.foe && !rec.dmg && !rec.save && !rec.atk && rec.tgt) return on.has(rec.id) ? null : 'buff';
    return null;
  };
  const seen = new Set();
  for (const s of sh.spells) {
    if (seen.has(s.id)) continue;
    const rec = rules.spells.get(s.id);
    const w = rec && why(rec);
    if (!w) continue;
    seen.add(s.id);
    /** @type {any} */
    const o = { id: rec.id, kind: 'spell', n: rec.n, cost: rec.time, can: true, why: w };
    if (w === 'cure') o.cure = rec.cure.filter((/** @type {string} */ k) => conds.includes(k));
    if (rec.heal) o.heal = rec.heal;
    /** @type {any} */
    const cmd = { t: 'cast', spell: rec.id, opts: { ally: id } };
    if (rec.lvl > 0) {
      const sl = free(rec.lvl);
      o.slots = sl;
      if (sl.length) cmd.slot = sl[0];
    }
    judge(o, dry((c) => castFn(c, cmd)));
    o.cmd = cmd;
    list.push(o);
  }
  for (const view of sh.acts) {
    if (seen.has(view.id) || view.ok === false) continue;
    const raw = rules.acts.get(view.id)?.a || view;
    if (raw.cost === 'auto' || raw.when) continue;
    const w = why({ ...raw, tgt: raw.tgt || (raw.heal || raw.cure ? { n: 1 } : undefined) });
    if (!w) continue;
    seen.add(view.id);
    /** @type {any} */
    const o = { id: view.id, kind: 'act', n: raw.n || view.src?.n || view.id, cost: raw.cost, can: true, why: w };
    if (w === 'cure') o.cure = raw.cure.filter((/** @type {string} */ k) => conds.includes(k));
    if (view.heal) o.heal = view.heal;
    const cmd = { t: 'use', act: view.id, opts: { ally: id } };
    judge(o, dry((c) => useFn(c, cmd)));
    o.cmd = cmd;
    list.push(o);
  }
  const W = { down: 0, heal: 1, cure: 2, buff: 3 };
  list.sort((x, y) => (x.can === y.can ? 0 : x.can ? -1 : 1) || W[/** @type {keyof typeof W} */ (x.why)] - W[/** @type {keyof typeof W} */ (y.why)]);
  return list;
}
