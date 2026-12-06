// @ts-check
// Цели боя и отметки на них (тред Б3, карта механик К2 и К3).
//
// Приложение — лист игрока, не стол мастера: хитов, КД и места врагов ядро не ведёт. Цель боя — только имя
// («Враг 1», «Гоблин»), которое появляется одним нажатием, и знак «упал» (у цели 0 хитов — говорит мастер).
// Этого хватает, чтобы эффекты «на цели» (Сглаз, Метка охотника, Клятва вражды, Предпочтительный противник,
// Добыча убийцы, Проклятие Ведьмовского клинка) помнили, на ком они, и добавка «+1к6 по этой цели» приходила сама.
//
// Эффект на цели — обычный действующий эффект героя (state.act) с opts.foe: концентрация, длительность,
// «прекратить» работают как у всех. В записи правил у такого эффекта есть eff.foe:
//   {}                  — эффект на одной цели;
//   {move: 'bonus'}     — когда у цели 0 хитов, метку можно перенести этой ценой хода в следующий свой ход (Сглаз, Метка охотника);
//   {end: 'down'}       — эффект кончается, когда у цели 0 хитов (Клятва вражды).
// Условие «эта атака — по отмеченной цели» в данных — слово foe:<id эффекта> (dict.IF).

import { actRec } from './ctx.js';
import { endAct } from './life.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Имя цели по умолчанию. */
const BASE = 'Враг';

/** Цели боя героя. @param {any} st @returns {Array<{id:string, n:string, down?:boolean}>} */
export function foesOf(st) {
  return st.foes || [];
}

/**
 * На ком какие отметки: id эффекта → id цели.
 * @param {any} st @returns {Record<string, string>}
 */
export function marksOf(st) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const a of st.act || []) if (a.opts?.foe) out[a.id] = a.opts.foe;
  return out;
}

/** Найти цель или отказать. @param {Ctx} c @param {any} id */
function foeGet(c, id) {
  const f = foesOf(c.st).find((x) => x.id === id);
  if (!f) c.no('no-foe', 'Такой цели нет. Добавь её кнопкой «+ враг»', { go: 'foe.add' });
  return f;
}

/** Следующий номер: f1, f2 … (номера не повторяются, пока список жив). @param {any} st */
function nextId(st) {
  const nums = foesOf(st).map((x) => Number(x.id.slice(1)) || 0);
  return `f${Math.max(0, ...nums) + 1}`;
}

/**
 * Новая цель. Без имени — «Враг N» (N — номер в бою); имя, которое уже есть, получает номер («Гоблин 2»).
 * @param {Ctx} c @param {string} [name] @returns {{id:string, n:string}}
 */
export function foeNew(c, name) {
  const st = c.st;
  const list = foesOf(st);
  const id = nextId(st);
  const taken = new Set(list.map((x) => x.n));
  let n = (name ?? '').trim().slice(0, 40);
  if (!n) n = `${BASE} ${id.slice(1)}`;
  if (taken.has(n)) {
    let k = 2;
    while (taken.has(`${n} ${k}`)) k++;
    n = `${n} ${k}`;
  }
  const f = { id, n };
  st.foes = [...list, f];
  c.emit('foe.add', { foe: id, n });
  c.dirty();
  return f;
}

/**
 * Какая цель для эффекта на цели (cast {opts.foe}, use {opts.foe}): id цели; 'new' — новая одним нажатием.
 * Целей нет — новая появляется сама. Есть несколько, а цель не названа — команда спрашивает (need), «новая» тоже в списке.
 * @param {Ctx} c @param {any} want @returns {string}
 */
export function pickFoe(c, want) {
  const st = c.st;
  if (want === 'new') return foeNew(c).id;
  if (want !== undefined) {
    if (typeof want !== 'string') c.no('bad', 'Цель — id из списка целей боя или «new»');
    const f = foeGet(c, want);
    if (f.down) c.no('foe-down', `У «${f.n}» 0 хитов: выбери другую цель`, { go: 'foe' });
    return f.id;
  }
  const up = foesOf(st).filter((x) => !x.down);
  if (!up.length) return foeNew(c).id;
  return c.no('need', 'На кого?', { need: { field: 'foe', n: 'Цель', from: [...up.map((x) => x.id), 'new'] } });
}

/** Эффект героя на этой цели и его запись правил. @param {Ctx} c @param {string} foe */
function marksOn(c, foe) {
  return (c.st.act || []).filter((/** @type {any} */ a) => a.opts?.foe === foe).map((/** @type {any} */ a) => ({ a, eff: actRec(c.rules, a)?.eff || {} }));
}

/** Имя эффекта (заклинание или умение). @param {Ctx} c @param {any} a */
function markName(c, a) {
  const r = actRec(c.rules, a);
  return r?.n || a.id;
}

// ——— команды ———

/** foe.add {n?}: новая цель боя одним нажатием. @param {Ctx} c @param {any} cmd */
export function foeAdd(c, cmd) {
  const f = foeNew(c, cmd.n);
  c.out.foe = f;
}

/** foe.name {foe, n}: назвать цель по-своему. @param {Ctx} c @param {any} cmd */
export function foeName(c, cmd) {
  const f = foeGet(c, cmd.foe);
  const n = String(cmd.n ?? '').trim().slice(0, 40);
  if (!n) c.no('bad', 'Напиши имя цели');
  if (foesOf(c.st).some((x) => x.id !== f.id && x.n === n)) c.no('taken', `«${n}» уже есть. Добавь номер или примету`);
  c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, n } : x));
  c.emit('foe.name', { foe: f.id, n });
  c.dirty();
}

/**
 * foe.down {foe, up?}: у цели 0 хитов (сказал мастер). Эффекты с eff.foe.end 'down' кончаются (Клятва вражды);
 * метки, которые переносятся (Сглаз, Метка охотника), ждут переноса: out.down.move. up: true — цель снова на ногах (ошибка, вылечили).
 * @param {Ctx} c @param {any} cmd
 */
export function foeDown(c, cmd) {
  const f = foeGet(c, cmd.foe);
  const up = !!cmd.up;
  if (!up === !!f.down) c.no('already', up ? `«${f.n}» и так на ногах` : `У «${f.n}» уже 0 хитов`);
  c.st.foes = foesOf(c.st).map((x) => {
    if (x.id !== f.id) return x;
    const { down: _d, ...rest } = x;
    return up ? rest : { ...rest, down: true };
  });
  c.emit('foe.down', { foe: f.id, ...(up ? { up: true } : {}) });
  c.dirty();
  if (up) return;
  /** @type {string[]} */
  const ended = [];
  /** @type {string[]} */
  const move = [];
  for (const { a, eff } of marksOn(c, f.id)) {
    if (eff.foe?.end === 'down') {
      endAct(c, a);
      ended.push(a.id);
    } else if (eff.foe?.move) move.push(a.id);
  }
  c.out.down = { foe: f.id, ...(ended.length ? { ended } : {}), ...(move.length ? { move } : {}) };
}

/**
 * foe.off {foe}: цель ушла из боя (сбежала, договорились). Пока на ней отметка героя, убрать нельзя: метка помнит её.
 * @param {Ctx} c @param {any} cmd
 */
export function foeOff(c, cmd) {
  const f = foeGet(c, cmd.foe);
  const on = marksOn(c, f.id);
  if (on.length) {
    c.no('marked', `На «${f.n}» ещё ${on.map(({ a }) => `«${markName(c, a)}»`).join(', ')}. Перенеси метку или закончи эффект`, { go: 'act.end' });
  }
  c.st.foes = foesOf(c.st).filter((x) => x.id !== f.id);
  if (!c.st.foes.length) delete c.st.foes;
  c.emit('foe.off', { foe: f.id });
  c.dirty();
}

/**
 * mark.move {id, foe}: перенести метку (Сглаз, Метка охотника) на новую цель. Можно, только когда у прежней цели
 * 0 хитов (foe.down), ценой eff.foe.move (бонусное действие) и не в тот же ход, когда эффект наложен
 * («в один из следующих ходов»). Длительность и концентрация остаются прежними.
 * @param {Ctx} c @param {any} cmd
 */
export function markMove(c, cmd) {
  const st = c.st;
  const a = (st.act || []).find((/** @type {any} */ x) => x.id === cmd.id && x.opts?.foe);
  if (!a) c.no('none', 'Такой метки на цели нет');
  const eff = actRec(c.rules, a)?.eff || {};
  const name = markName(c, a);
  if (!eff.foe?.move) c.no('no-move', `«${name}» на другую цель не переносится`);
  const was = foesOf(st).find((x) => x.id === a.opts.foe);
  if (was && !was.down) c.no('foe-up', `Перенести «${name}» можно, когда у «${was.n}» 0 хитов. Отметь, что цель упала`, { go: 'foe.down' });
  if (c.fight && st.turn.me && a.opts.r === st.turn.round) c.no('same-turn', `«${name}» переносится в следующий свой ход`, { go: 'turn.end' });
  const foe = pickFoe(c, cmd.foe);
  if (foe === a.opts.foe) c.no('same', 'Метка уже на этой цели');
  c.spend(eff.foe.move);
  st.act = st.act.map((/** @type {any} */ x) => (x === a ? { ...x, opts: { ...x.opts, foe, ...(c.fight ? { r: st.turn.round } : {}) } } : x));
  c.emit('mark', { id: a.id, foe });
  c.out.mark = { id: a.id, foe };
  c.dirty();
}

/**
 * Положить отметку эффекта на цель: opts действующего эффекта получают foe (и раунд, чтобы перенос был со следующего хода).
 * Зовут cast и use, когда у записи eff.foe.
 * @param {Ctx} c @param {string} id эффект @param {string} foe @param {Record<string, any>} o2 opts эффекта
 */
export function markOn(c, id, foe, o2) {
  o2.foe = foe;
  if (c.fight) o2.r = c.st.turn.round;
  c.emit('mark', { id, foe });
}

/** Конец боя: цели без отметок уходят; цель под действующей меткой остаётся (Сглаз на час живёт и после боя). @param {Ctx} c */
export function foesAfterFight(c) {
  const st = c.st;
  if (!st.foes) return;
  const held = new Set(Object.values(marksOf(st)));
  st.foes = st.foes.filter((/** @type {any} */ x) => held.has(x.id));
  if (!st.foes.length) delete st.foes;
}

/**
 * После любой команды вне боя: цель, с которой только что ушла последняя отметка (кончился Сглаз, прервана концентрация),
 * уходит из списка — в бою цели живут до конца боя.
 * @param {Ctx} c @param {any} before state героя до команды
 */
export function foesTidy(c, before) {
  const st = c.st;
  if (st.turn || !st.foes) return;
  const was = new Set(Object.values(marksOf(before)));
  const now = new Set(Object.values(marksOf(st)));
  const gone = [...was].filter((id) => !now.has(id));
  if (!gone.length) return;
  st.foes = st.foes.filter((/** @type {any} */ x) => !gone.includes(x.id));
  if (!st.foes.length) delete st.foes;
}
