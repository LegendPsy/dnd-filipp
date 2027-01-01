// @ts-check
// Цели боя и отметки на них (тред Б3, карта механик К2 и К3).
//
// Цель боя появляется одним нажатием — имя («Враг 1», «Гоблин») и знак «упал». Этого хватает, чтобы эффекты «на цели»
// (Сглаз, Метка охотника, Клятва вражды, Предпочтительный противник, Добыча убийцы, Проклятие Ведьмовского клинка)
// помнили, на ком они, и добавка «+1к6 по этой цели» приходила сама.
//
// «Поле боя» (замысел Алексея 2026-12-11, меняет решение 2026-12-06 «без хитов»): по желанию у цели есть хиты, КД,
// состояния, вид существа, сопротивления, «застигнута врасплох» и «уже ходила». Всё необязательно: цель без хитов живёт
// как прежде. Враги добавляются пачкой (foe.add {count} — одинаковые, {list} — разные); урон своей атаки по цели с хитами
// отнимается сам (attack {foe}), остальной — foe.hurt. Состояния цели решают условия умений сами («цель — застигнута
// врасплох», «цель — сбита с ног»), преимущество по ним — тоже.
//
// Запись цели: {id, n, hp?: {cur, max}, ac?, cond?: [состояния], kind?: вид существа, res?/vul?/imm?: [виды урона],
//   surp?: застигнута врасплох, acted?: уже ходила в первом раунде, down?: 0 хитов}.
//
// Эффект на цели — обычный действующий эффект героя (state.act) с opts.foe: концентрация, длительность,
// «прекратить» работают как у всех. В записи правил у такого эффекта есть eff.foe:
//   {}                  — эффект на одной цели;
//   {move: 'bonus'}     — когда у цели 0 хитов, метку можно перенести этой ценой хода в следующий свой ход (Сглаз, Метка охотника);
//   {end: 'down'}       — эффект кончается, когда у цели 0 хитов (Клятва вражды).
// Условие «эта атака — по отмеченной цели» в данных — слово foe:<id эффекта> (dict.IF).

import * as D from '../format/dict.js';
import { actRec } from './ctx.js';
import { endAct } from './life.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Имя цели по умолчанию. */
const BASE = 'Враг';

/**
 * «Другой»: бьём не того, на ком отметка (attack {foe: 'other'}, offers {foe: 'other'}). Кто он, приложение не знает и в
 * список целей не пишет: важно только, что добавки по отмеченной цели (Метка охотника, Сглаз) к этому удару не идут.
 */
export const OTHER = 'other';

/**
 * @typedef {{id:string, n:string, down?:boolean, hp?:{cur:number, max:number}, ac?:number, cond?:string[], kind?:string,
 *   res?:string[], vul?:string[], imm?:string[], surp?:boolean, acted?:boolean}} Foe
 */

/** Цели боя героя. @param {any} st @returns {Foe[]} */
export function foesOf(st) {
  return st.foes || [];
}

/** На ком стоит эффект: одна цель или две («Удвоенное заклинание» на Сглазе). @param {any} a запись state.act @returns {string[]} */
export const markedBy = (a) => [a?.opts?.foe, a?.opts?.foe2].filter(Boolean);

/**
 * На ком какие отметки: id эффекта → цели.
 * @param {any} st @returns {Record<string, string[]>}
 */
export function marksOf(st) {
  /** @type {Record<string, string[]>} */
  const out = {};
  for (const a of st.act || []) if (a.opts?.foe) out[a.id] = [...(out[a.id] || []), ...markedBy(a)];
  return out;
}

/** Что прибавить к RollCtx, когда цель боя названа: отметки героя и слова о цели. @param {any} st @param {string} id */
export function foeCtx(st, id) {
  return { foe: id, marks: marksOf(st), ftags: foeTags(st, id) || undefined };
}

/** Найти цель или отказать. @param {Ctx} c @param {any} id */
function foeGet(c, id) {
  const f = foesOf(c.st).find((x) => x.id === id);
  if (!f) c.no('no-foe', 'Такой цели нет. Добавьте её кнопкой «+ враг»', { go: 'foe.add' });
  return f;
}

/** Следующий номер: f1, f2 … (номера не повторяются, пока список жив). @param {any} st */
function nextId(st) {
  const nums = foesOf(st).map((x) => Number(x.id.slice(1)) || 0);
  return `f${Math.max(0, ...nums) + 1}`;
}

/**
 * Новая цель. Без имени — «Враг N» (N — номер в бою); имя, которое уже есть, получает номер («Гоблин 2»).
 * @param {Ctx} c @param {string} [name] @param {Partial<Foe>} [more] хиты, КД и прочее (foe.add) @returns {Foe}
 */
export function foeNew(c, name, more = {}) {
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
  /** @type {Foe} */
  const f = { id, n, ...more };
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
  if (want === 'new' || want === OTHER) return foeNew(c).id;
  if (want !== undefined) {
    if (typeof want !== 'string') c.no('bad', 'Выберите цель из списка целей боя или добавьте новую');
    const f = foeGet(c, want);
    if (f.down) c.no('foe-down', `У «${f.n}» 0 хитов: выберите другую цель`, { go: 'foe' });
    return f.id;
  }
  const up = foesOf(st).filter((x) => !x.down);
  if (!up.length) return foeNew(c).id;
  return c.no('need', 'На кого?', { need: { field: 'foe', n: 'Цель', from: [...up.map((x) => x.id), 'new'] } });
}

/**
 * Вторая цель метки с «Удвоенным заклинанием»: названная; не названа — единственная другая живая цель, иначе новая.
 * @param {Ctx} c @param {string} first @param {string} [want]
 */
export function pickOther(c, first, want) {
  const rest = foesOf(c.st).filter((x) => !x.down && x.id !== first);
  if (want === undefined && rest.length > 1) c.no('need', 'Кто второй?', { need: { field: 'foe2', n: 'Вторая цель', from: [...rest.map((x) => x.id), 'new'] } });
  const id = pickFoe(c, want ?? (rest.length ? rest[0].id : 'new'));
  if (id === first) c.no('same', 'Вторая цель удвоенного заклинания — другое существо');
  return id;
}

/** Эффект героя на этой цели и его запись правил. @param {Ctx} c @param {string} foe */
function marksOn(c, foe) {
  return (c.st.act || []).filter((/** @type {any} */ a) => markedBy(a).includes(foe)).map((/** @type {any} */ a) => ({ a, eff: actRec(c.rules, a)?.eff || {} }));
}

/** Имя эффекта (заклинание или умение). @param {Ctx} c @param {any} a */
function markName(c, a) {
  const r = actRec(c.rules, a);
  return r?.n || a.id;
}

// ——— команды ———

/** Сколько целей можно добавить одной пачкой. */
const BATCH = 20;

/**
 * Хиты, КД и прочее у цели из команды: проверить и привести к записи. Пустое — не меняется.
 * @param {Ctx} c @param {any} x @param {Foe} [was] прежняя запись (foe.set) @returns {Partial<Foe>}
 */
function foeFields(c, x, was) {
  /** @type {any} */
  const out = {};
  const int = (/** @type {any} */ v, /** @type {string} */ what, min = 0) => {
    if (!Number.isInteger(v) || v < min || v > 9999) c.no('bad', `${what}: целое число от ${min}`);
    return v;
  };
  if (x.max !== undefined || x.hp !== undefined) {
    const max = x.max !== undefined ? int(x.max, 'Максимум хитов', 1) : was?.hp?.max ?? int(x.hp, 'Хиты', 1);
    const cur = x.hp !== undefined ? int(x.hp, 'Хиты') : x.max !== undefined && was?.hp ? Math.min(was.hp.cur, max) : max;
    out.hp = { cur: Math.min(cur, max), max };
  }
  if (x.ac !== undefined) out.ac = int(x.ac, 'Класс доспеха', 1);
  if (x.kind !== undefined) {
    if (x.kind && !(x.kind in D.CREATURE_TYPES)) c.no('bad', 'Вид существа — слово из списка видов');
    out.kind = x.kind || undefined;
  }
  for (const k of ['res', 'vul', 'imm']) {
    if (x[k] === undefined) continue;
    if (!Array.isArray(x[k]) || x[k].some((/** @type {any} */ t) => !(t in D.DAMAGE))) c.no('bad', 'Виды урона — списком из 13 видов');
    out[k] = x[k].length ? [...new Set(x[k])] : undefined;
  }
  if (x.surp !== undefined) out.surp = x.surp ? true : undefined;
  if (x.acted !== undefined) out.acted = x.acted ? true : undefined;
  return out;
}

/** Убрать пустые поля записи. @param {any} f */
function tidy(f) {
  for (const k of Object.keys(f)) if (f[k] === undefined) delete f[k];
  return f;
}

/**
 * foe.add {n?, count?, hp?, ac?, kind?, surp?, list?}: новые цели. Одна — одним нажатием («Враг 1»);
 * count — пачка одинаковых («Гоблин 1» … «Гоблин 4», хиты и КД у всех одни); list [{n?, hp?, ac?, kind?}] — пачка разных.
 * out.foe — первая, out.foes — все.
 * @param {Ctx} c @param {any} cmd
 */
export function foeAdd(c, cmd) {
  /** @type {Foe[]} */
  const made = [];
  if (cmd.list !== undefined) {
    if (!Array.isArray(cmd.list) || !cmd.list.length || cmd.list.length > BATCH) c.no('bad', `Список целей: от 1 до ${BATCH}`);
    for (const x of cmd.list) {
      if (!x || typeof x !== 'object') c.no('bad', 'Впишите цель: имя, хиты, класс доспеха');
      made.push(foeNew(c, x.n, tidy(foeFields(c, { ...x, surp: x.surp ?? cmd.surp }))));
    }
  } else {
    const count = cmd.count ?? 1;
    if (!Number.isInteger(count) || count < 1 || count > BATCH) c.no('bad', `Сколько врагов: от 1 до ${BATCH}`);
    const more = tidy(foeFields(c, cmd));
    const base = String(cmd.n ?? '').trim().slice(0, 36);
    if (count === 1) made.push(foeNew(c, base, { ...more }));
    else {
      // пачка одинаковых: «Гоблин 1», «Гоблин 2» … (номер продолжается, если такие уже есть)
      const taken = new Set(foesOf(c.st).map((x) => x.n));
      let k = 1;
      for (let i = 0; i < count; i++) {
        if (!base) { made.push(foeNew(c, '', { ...more })); continue; }
        while (taken.has(`${base} ${k}`)) k++;
        taken.add(`${base} ${k}`);
        made.push(foeNew(c, `${base} ${k}`, { ...more }));
      }
    }
  }
  c.out.foe = made[0];
  if (made.length > 1) c.out.foes = made;
}

/** foe.set {foe, n?, hp?, max?, ac?, kind?, res?, vul?, imm?, surp?, acted?}: поправить цель (хиты сказал мастер, нашли сопротивление). @param {Ctx} c @param {any} cmd */
export function foeSet(c, cmd) {
  const f = foeGet(c, cmd.foe);
  if (cmd.n !== undefined) foeName(c, { foe: f.id, n: cmd.n });
  const more = foeFields(c, cmd, f);
  const now = /** @type {Foe} */ (tidy({ ...foesOf(c.st).find((x) => x.id === f.id), ...more }));
  c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? now : x));
  c.emit('foe.set', { foe: f.id });
  c.dirty();
  // хиты поправили до 0 — цель упала; подняли с 0 — снова на ногах
  if (now.hp && now.hp.cur <= 0 && !now.down) setDown(c, now, false);
  else if (now.hp && now.hp.cur > 0 && now.down) setDown(c, now, true);
}

/**
 * Урон по цели с учётом её иммунитетов, сопротивлений и уязвимостей (сначала иммунитет, потом половина вниз, потом вдвое).
 * by — урон по видам {fire: 7, pierce: 5}; half — спасся от заклинания «половина урона» (половина каждого вида, вниз, до сопротивления).
 * У цели без хитов ничего не отнимается: out.hurt говорит, сколько было бы. На 0 хитов цель падает (метки ждут переноса).
 * @param {Ctx} c @param {string} id @param {Record<string, number>} by @param {{half?: boolean, through?: Record<string, number>, vul?: boolean}} [o]
 * @returns {{foe:string, n:number, left?:number, down?:boolean, res?:string[]}}
 */
export function hurtFoe(c, id, by, o = {}) {
  const f = foeGet(c, id);
  const { n, why } = hurtSum(f, by, o);
  /** @type {{foe:string, n:number, left?:number, down?:boolean, res?:string[]}} */
  const out = { foe: f.id, n, ...(why.length ? { res: why } : {}) };
  if (f.hp) {
    const cur = Math.max(0, f.hp.cur - n);
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
    out.left = cur;
    c.emit('foe.hp', { foe: f.id, n: -n, cur });
    c.dirty();
    if (cur <= 0 && !f.down) {
      setDown(c, /** @type {Foe} */ (foesOf(c.st).find((x) => x.id === f.id)), false);
      out.down = true;
    }
  }
  // несколько ударов одного шага по той же цели (лучи) — складываются
  const was = c.out.hurt;
  c.out.hurt = was && was.foe === f.id ? { ...out, n: was.n + n, ...(was.res || out.res ? { res: [...new Set([...(was.res || []), ...(out.res || [])])] } : {}) } : out;
  return out;
}

/**
 * Сколько урона по видам дойдёт до цели: половина от спасброска, потом иммунитет, сопротивление, уязвимость.
 * through — сколько урона каждого вида сопротивление не смягчает (Неотвратимое разрушение, Адепт стихий); vul — уязвимость ко всему этому удару (Путь в могилу).
 * @param {any} f цель @param {Record<string, number>} by @param {{half?: boolean, through?: Record<string, number>, thru?: string[], vul?: boolean}} [o] @returns {{n: number, why: string[]}}
 */
export function hurtSum(f, by, o = {}) {
  let n = 0;
  /** @type {string[]} */
  const why = [];
  for (const [t, v0] of Object.entries(by)) {
    let v = Math.max(0, Math.floor(Number(v0) || 0));
    // половина от спасброска — раньше сопротивления (PHB гл. 9: сопротивление и уязвимость — после всех прочих изменений)
    if (o.half) v = Math.floor(v / 2);
    if (f.imm?.includes(t)) { if (v) why.push(`иммунитет: ${D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)].toLowerCase()}`); v = 0; }
    else {
      const thru = o.thru?.includes(t) ? v : Math.min(v, Math.floor((o.through?.[t] || 0) / (o.half ? 2 : 1)));
      if (f.res?.includes(t) && thru < v) { v = thru + Math.floor((v - thru) / 2); why.push(`сопротивление: ${D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)].toLowerCase()}`); }
      if (f.vul?.includes(t) || o.vul) { if (v) why.push(`уязвимость: ${(D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)] ?? 'весь урон').toLowerCase()}`); v *= 2; }
    }
    n += v;
  }
  return { n, why };
}

/**
 * Урон по цели уже отнят, а бросок потом изменился (Разрушительный гнев, лишняя кость): поправить хиты на разницу d.
 * Цель с хитами 0 падает; разница вниз хиты возвращает, но поднятую не поднимает (это решает мастер).
 * @param {Ctx} c @param {string} id @param {number} d насколько больше урона (меньше нуля — меньше)
 * @returns {{foe:string, n:number, left?:number, down?:boolean} | null}
 */
export function foeShift(c, id, d) {
  const f = foesOf(c.st).find((x) => x.id === id);
  if (!f) return null;
  /** @type {{foe:string, n:number, left?:number, down?:boolean}} */
  const out = { foe: f.id, n: d };
  if (!f.hp || !d) return out;
  const cur = Math.min(f.hp.max, Math.max(0, f.hp.cur - d));
  c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
  out.left = cur;
  c.emit('foe.hp', { foe: f.id, n: -d, cur });
  c.dirty();
  if (cur <= 0 && !f.down) {
    setDown(c, /** @type {Foe} */ (foesOf(c.st).find((x) => x.id === f.id)), false);
    out.down = true;
  }
  return out;
}

/** foe.hurt {foe, n?, type?, by?, half?, again?}: урон по цели (заклинание со спасброском, чужой удар). @param {Ctx} c @param {any} cmd */
export function foeHurt(c, cmd) {
  /** @type {Record<string, number>} */
  let by;
  if (cmd.by !== undefined) {
    if (!cmd.by || typeof cmd.by !== 'object' || Object.entries(cmd.by).some(([t, v]) => !(t in D.DAMAGE || t === 'none') || !Number.isInteger(v) || /** @type {number} */ (v) < 0)) c.no('bad', 'Впишите урон числом по каждому виду');
    by = cmd.by;
  } else {
    if (!Number.isInteger(cmd.n) || cmd.n < 0) c.no('bad', 'Урон — целое число не меньше 0');
    by = { [cmd.type || 'none']: cmd.n };
  }
  // удар удвоился, когда цель провалила спасбросок (Смертельный удар): сам урон уже снят, добавить разницу. Считается от
  // целого числа: сопротивление делит удвоенный урон, а не две половины
  if (cmd.again) {
    const f = foeGet(c, cmd.foe);
    const two = Object.fromEntries(Object.entries(by).map(([t, n]) => [t, n * 2]));
    c.out.hurt = foeShift(c, f.id, hurtSum(f, two).n - hurtSum(f, by).n);
    return;
  }
  hurtFoe(c, cmd.foe, by, { half: !!cmd.half });
}

/** foe.heal {foe, n}: цель вылечилась (сказал мастер). С 0 хитов — снова на ногах. @param {Ctx} c @param {any} cmd */
export function foeHeal(c, cmd) {
  const f = foeGet(c, cmd.foe);
  if (!f.hp) c.no('no-hp', `Хиты «${f.n}» не записаны. Запишите их в шторке цели`, { go: 'foe.set' });
  if (!Number.isInteger(cmd.n) || cmd.n < 0) c.no('bad', 'Лечение — целое число не меньше 0');
  const cur = Math.min(f.hp.max, f.hp.cur + cmd.n);
  c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
  c.emit('foe.hp', { foe: f.id, n: cur - f.hp.cur, cur });
  c.dirty();
  if (cur > 0 && f.down) setDown(c, /** @type {Foe} */ (foesOf(c.st).find((x) => x.id === f.id)), true);
}

/** foe.cond {foe, id, off?}: на цели состояние (сбита с ног, опутана, ослеплена) — условия умений и преимущество решаются сами. @param {Ctx} c @param {any} cmd */
export function foeCond(c, cmd) {
  const f = foeGet(c, cmd.foe);
  if (!(cmd.id in D.CONDITIONS) || cmd.id === 'exhaustion') c.no('bad', 'Состояние — одно из 14 состояний');
  const has = (f.cond || []).includes(cmd.id);
  if (cmd.off ? !has : has) c.no('already', cmd.off ? 'Этого состояния на цели нет' : 'Это состояние уже на цели');
  const cond = cmd.off ? (f.cond || []).filter((x) => x !== cmd.id) : [...(f.cond || []), cmd.id];
  c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? tidy({ ...x, cond: cond.length ? cond : undefined }) : x));
  c.emit('foe.cond', { foe: f.id, id: cmd.id, on: !cmd.off });
  c.dirty();
}

/** foe.name {foe, n}: назвать цель по-своему. @param {Ctx} c @param {any} cmd */
export function foeName(c, cmd) {
  const f = foeGet(c, cmd.foe);
  const n = String(cmd.n ?? '').trim().slice(0, 40);
  if (!n) c.no('bad', 'Напишите имя цели');
  if (foesOf(c.st).some((x) => x.id !== f.id && x.n === n)) c.no('taken', `«${n}» уже есть. Добавьте номер или примету`);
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
  setDown(c, f, up);
  // у цели с хитами: упала — хиты 0; встала без хитов — 1
  if (f.hp) {
    const cur = up ? Math.max(1, f.hp.cur) : 0;
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
  }
}

/**
 * Цель упала или встала: знак down; при падении эффекты с eff.foe.end 'down' кончаются, переносимые метки ждут — out.down.
 * @param {Ctx} c @param {Foe} f @param {boolean} up
 */
function setDown(c, f, up) {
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
    if (eff.foe?.end === 'down' && a.opts.foe2) {
      const { foe2, ...o } = a.opts;
      c.st.act = c.st.act.map((/** @type {any} */ x) => (x === a ? { ...x, opts: { ...o, foe: o.foe === f.id ? foe2 : o.foe } } : x));
    } else if (eff.foe?.end === 'down') {
      endAct(c, a);
      ended.push(a.id);
    } else if (moveCost(c.sheet(), eff)) move.push(a.id);
  }
  c.out.down = { foe: f.id, ...(ended.length ? { ended } : {}), ...(move.length ? { move } : {}) };
}

/**
 * Что о цели знает ядро для условий умений («цель — застигнута врасплох», «цель — нежить»): слова и какие слова решаются.
 * Состояния, «застигнута врасплох» и «ещё не ходила» решаются всегда; вид существа — только если он записан.
 * @param {any} st @param {string} id @returns {{tags: string[], known: string[]} | null}
 */
export function foeTags(st, id) {
  const f = foesOf(st).find((x) => x.id === id);
  if (!f) return null;
  const round = st.turn?.round ?? 0;
  const first = !!st.turn && round <= 1;
  const tags = [...(f.cond || [])];
  // застигнута врасплох — до конца своего первого хода; ещё не ходила — первый раунд, пока не отмечено «уже ходила»
  if (f.surp && first) tags.push('surprised');
  if (first && (f.surp || !f.acted)) tags.push('not-acted');
  if (f.down) tags.push('dying');
  if (f.kind) tags.push(f.kind);
  const known = [...Object.keys(D.CONDITIONS), 'surprised', 'not-acted', 'dying', ...(f.kind ? Object.keys(D.CREATURE_TYPES) : [])];
  return { tags, known };
}

/**
 * Невидимость цели герою не мешает: видит невидимое далеко (заклинание, истинное зрение) или бьёт невидимого без помехи.
 * Чутьё на 10 футов сюда не входит: расстояние знает игрок.
 * @param {any} sh
 */
const seesHidden = (sh) => (sh.senses?.invisible ?? 0) >= 60 || (sh.senses?.truesight ?? 0) >= 60 || !!sh.changes?.get('foe.unseen').length;

/**
 * Преимущество и помеха атаки по цели из её состояний (PHB, приложение А): ослеплена, опутана, парализована, окаменела,
 * ошеломлена, без сознания — преимущество; сбита с ног — рукопашной преимущество, дальнобойной помеха; невидима — помеха.
 * Парализованная и бессознательная: попадание с 5 футов — критическое (подсказка, расстояние говорит игрок).
 * Эффекты героя «атаки по цели с преимуществом» (eff.foeAdv: Огонь фей на провалившей спасбросок, Направляющий снаряд
 * после попадания) — тоже здесь; out.used — одноразовые из них (гаснут после этой атаки).
 * Невидимую цель герой может видеть (Видение невидимого, истинное зрение) или бить её без помехи (Дикие чувства): sh.
 * @param {any} st @param {string} id @param {any} row строка атаки @param {any} [rules] @param {any} [sh] лист героя: что он видит
 * @returns {{adv: number[], why: string[], critNear?: boolean, used?: any[]}}
 */
export function foeAdv(st, id, row, rules, sh) {
  const f = foesOf(st).find((x) => x.id === id);
  /** @type {{adv: number[], why: string[], critNear?: boolean, used?: any[]}} */
  const out = { adv: [], why: [] };
  if (!f) return out;
  if (rules) {
    for (const a of st.act || []) {
      const rec = actRec(rules, a);
      if (!rec?.eff?.foeAdv || !(markedBy(a).includes(id) || (a.opts?.foes || []).includes(id))) continue;
      out.adv.push(1);
      out.why.push(`${rec.n}: преимущество`);
      if (rec.eff.once) (out.used = out.used || []).push(a);
    }
  }
  const name = (/** @type {string} */ k) => D.CONDITIONS[/** @type {keyof typeof D.CONDITIONS} */ (k)].toLowerCase();
  for (const k of f.cond || []) {
    if (['blinded', 'paralyzed', 'petrified', 'restrained', 'stunned', 'unconscious'].includes(k)) { out.adv.push(1); out.why.push(`цель ${name(k)}: преимущество`); }
    // без сознания цель лежит ничком, даже если «Сбит с ног» отдельно не отмечено
    if (k === 'prone' || (k === 'unconscious' && row.range === 'ranged' && !(f.cond || []).includes('prone'))) {
      if (row.range === 'ranged') { out.adv.push(-1); out.why.push('цель сбита с ног: дальнобойная атака с помехой'); }
      else { out.adv.push(1); out.why.push('цель сбита с ног: рукопашная атака с преимуществом'); }
    }
    if (k === 'invisible' && !(sh && seesHidden(sh))) { out.adv.push(-1); out.why.push('цель невидима: помеха'); }
    if ((k === 'paralyzed' || k === 'unconscious') && row.range !== 'ranged') out.critNear = true;
  }
  return out;
}

/**
 * foe.off {foe}: цель ушла из боя (сбежала, договорились). Пока на ней отметка героя, убрать нельзя: метка помнит её.
 * @param {Ctx} c @param {any} cmd
 */
export function foeOff(c, cmd) {
  const f = foeGet(c, cmd.foe);
  const on = marksOn(c, f.id);
  if (on.length) {
    c.no('marked', `На «${f.n}» ещё ${on.map(({ a }) => `«${markName(c, a)}»`).join(', ')}. Перенесите метку или закончите эффект`, { go: 'act.end' });
  }
  c.st.foes = foesOf(c.st).filter((x) => x.id !== f.id);
  if (!c.st.foes.length) delete c.st.foes;
  c.emit('foe.off', { foe: f.id });
  c.dirty();
}

/**
 * Чем платят за перенос метки: цена хода; нет — метка не переносится (или ещё рано: foe.at — уровень колдуна).
 * @param {any} sheet @param {any} eff @returns {string|undefined}
 */
export function moveCost(sheet, eff) {
  return eff?.foe?.at !== undefined && (sheet?.levels?.warlock ?? 0) < eff.foe.at ? undefined : eff?.foe?.move;
}

/**
 * mark.move {id, foe, from?, down?}: перенести метку (Сглаз, Метка охотника) на новую цель. Можно, только когда у прежней цели
 * 0 хитов (foe.down; down: true — отметить это той же командой), ценой eff.foe.move (бонусное действие) и не в тот же ход, когда эффект наложен
 * («в один из следующих ходов»). Длительность и концентрация остаются прежними. Метка на двоих: from — с кого переносим
 * (не назван — с того, кто упал).
 * @param {Ctx} c @param {any} cmd
 */
export function markMove(c, cmd) {
  const st = c.st;
  const a = (st.act || []).find((/** @type {any} */ x) => x.id === cmd.id && x.opts?.foe);
  if (!a) c.no('none', 'Такой метки на цели нет');
  const eff = actRec(c.rules, a)?.eff || {};
  const name = markName(c, a);
  const cost = moveCost(c.sheet(), eff);
  if (!cost) c.no('no-move', `«${name}» на другую цель не переносится`);
  const on = markedBy(a), fell = on.find((id) => foesOf(st).some((x) => x.id === id && x.down));
  if (cmd.from !== undefined && !on.includes(cmd.from)) c.no('none', 'На этой цели такой метки нет');
  const from = cmd.from ?? (cmd.down ? undefined : fell) ?? a.opts.foe;
  if (cmd.down && foesOf(st).some((x) => x.id === from && !x.down)) foeDown(c, { foe: from });
  const was = foesOf(st).find((x) => x.id === from);
  if (was && !was.down) c.no('foe-up', `Перенести «${name}» можно, когда у «${was.n}» 0 хитов. Отметьте, что цель упала`, { go: 'foe.down' });
  if (cost !== 'free' && c.fight && st.turn.me && a.opts.r === st.turn.round) c.no('same-turn', `«${name}» переносится в следующий свой ход`, { go: 'turn.end' });
  const foe = pickFoe(c, cmd.foe);
  if (on.includes(foe)) c.no('same', 'Метка уже на этой цели');
  c.spend(cost);
  st.act = st.act.map((/** @type {any} */ x) => (x === a ? { ...x, opts: { ...x.opts, [from === x.opts.foe2 ? 'foe2' : 'foe']: foe, ...(c.fight ? { r: st.turn.round } : {}) } } : x));
  c.emit('mark', { id: a.id, foe });
  c.out.mark = { id: a.id, foe };
  c.dirty();
}

/**
 * Положить отметку эффекта на цель: opts действующего эффекта получают foe (и раунд, чтобы перенос был со следующего хода).
 * Зовут cast и use, когда у записи eff.foe.
 * @param {Ctx} c @param {string} id эффект @param {string} foe @param {Record<string, any>} o2 opts эффекта
 * @param {string} [foe2] вторая цель («Удвоенное заклинание»)
 */
export function markOn(c, id, foe, o2, foe2) {
  o2.foe = foe;
  if (foe2) o2.foe2 = foe2;
  if (c.fight) o2.r = c.st.turn.round;
  c.emit('mark', { id, foe });
}

/** Конец боя: цели без отметок уходят; цель под действующей меткой остаётся (Сглаз на час живёт и после боя). @param {Ctx} c */
export function foesAfterFight(c) {
  const st = c.st;
  foesForget(c, 'fight');
  if (!st.foes) return;
  const held = new Set(Object.values(marksOf(st)).flat());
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
  const was = new Set(Object.values(marksOf(before)).flat());
  const now = new Set(Object.values(marksOf(st)).flat());
  const gone = [...was].filter((id) => !now.has(id));
  if (!gone.length) return;
  st.foes = st.foes.filter((/** @type {any} */ x) => !gone.includes(x.id));
  if (!st.foes.length) delete st.foes;
}

// ——— умение, которое помнит цель ———

/** Имя цели, которое дало приложение («Враг 3»): в другом бою так зовут другого. @param {string} n */
const plainName = (n) => new RegExp(`^${BASE} \\d+$`).test(n);

/**
 * Умение со спасброском на одну цель, которое помнит, на ком уже было (Act.sameFoe), — до оплаты.
 *   'use'  — на то же существо снова нельзя до продолжительного отдыха, чем бы ни кончилось (Гипнотический взгляд);
 *   'save' — нельзя, если оно устояло (Чтение мыслей, Инстинктивное очарование);
 *   'ever' — устояло — больше никогда (Подчинение нежити).
 * Спасбросок бросает мастер: спаслась ли цель — вопрос saves.<цель>. Устояла — true: цена уплачена, эффекта нет.
 * @param {Ctx} c @param {any} raw @param {string} foe @param {any} opts @param {number} [dc] @returns {boolean}
 */
export function foeSaves(c, raw, foe, opts, dc) {
  const st = c.st;
  const f = foeGet(c, foe);
  if (st.met?.[raw.id]?.includes(f.n)) {
    c.no('met', `«${f.n}»: на это существо «${raw.n}» больше не действует${raw.sameFoe === 'ever' ? '' : ' до вашего продолжительного отдыха'}. Выберите другую цель`, { go: 'foe' });
  }
  const said = opts.saves?.[foe];
  if (said !== 'ok' && said !== 'fail') {
    c.no('need', `«${f.n}»: спасбросок ${GEN[raw.save.ab] ?? raw.save.ab}${dc ? ` Сл ${dc}` : ''}. Спаслась?`, { need: { field: `saves.${foe}`, n: f.n, from: ['fail', 'ok'] } });
  }
  if (raw.sameFoe === 'use' || said === 'ok') st.met = { ...(st.met || {}), [raw.id]: [...(st.met?.[raw.id] || []), f.n] };
  if (said === 'ok') c.out.stood = foe;
  return said === 'ok';
}

/** Состояния умения (Act.cond) — на цель, которая не устояла; кончится эффект — уйдут и они. @param {Ctx} c @param {any} raw @param {string} foe @param {any} o2 opts эффекта */
export function condOn(c, raw, foe, o2) {
  const conds = (raw.cond || []).map((/** @type {any} */ x) => x.id).filter((/** @type {string} */ k) => k in D.CONDITIONS);
  if (!conds.length) return;
  c.st.foes = foesOf(c.st).map((f) => (f.id === foe ? { ...f, cond: [...new Set([...(f.cond || []), ...conds])] } : f));
  for (const k of conds) c.emit('foe.cond', { foe, id: k, on: true });
  Object.assign(o2, { foes: [foe], fcond: conds });
}

/**
 * Забыть, на ком умения уже были: after 'long' — продолжительный отдых (кроме «никогда»), 'fight' — конец боя: безымянные «Враг 3»
 * в другом бою уже другие. @param {Ctx} c @param {'long'|'fight'} after
 */
export function foesForget(c, after) {
  if (!c.st.met) return;
  /** @type {Record<string, string[]>} */
  const left = {};
  for (const [id, list] of Object.entries(c.st.met)) {
    if (after === 'long' && c.rules.acts.get(id)?.a?.sameFoe !== 'ever') continue;
    const keep = /** @type {string[]} */ (list).filter((n) => !plainName(n));
    if (keep.length) left[id] = keep;
  }
  if (Object.keys(left).length) c.st.met = left;
  else delete c.st.met;
}

/**
 * Урон, который не смягчается сопротивлением (ignore.res.<вид>: Адепт стихий, Неотвратимое разрушение): сколько его в этих бросках.
 * @param {any} sh лист @param {any[]} rolls записи урона @param {import('./mods.js').RollCtx} ctx @param {string} [own] вид урона самого удара
 * @returns {Record<string, number>}
 */
export function throughOf(sh, rolls, ctx, own) {
  /** @type {Record<string, number>} */
  const out = {};
  for (const e of rolls) {
    const t = e?.tags?.[0] ?? own;
    if (!t || !sh.changes.get(`ignore.res.${t}`, { ...ctx, type: [t], with: e.of ?? ctx.with }, sh.hpOk).length) continue;
    out[t] = (out[t] || 0) + e.total;
  }
  return out;
}

// ——— заклинание со спасброском по группе целей ———

/** Спасбросок чего. @type {Record<string, string>} */
const GEN = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/**
 * Заклинание со спасброском по целям боя (cast opts.foes): до оплаты — цели есть, их не больше, чем позволяет заклинание,
 * и про каждую сказано, спаслась ли она (opts.saves[id]: 'ok' | 'fail' — так ответил мастер); нет ответа — вопрос need
 * по одной цели (поле saves.<id>), ячейка не тратится. Спасбросок бросает мастер: Сл заклинания у героя.
 * @param {Ctx} c @param {any} rec заклинание @param {any} opts @param {number} cap сколько целей можно @param {number} [dc] Сл заклинаний героя
 * @returns {{ids: string[], fail: string[], ok: string[]} | null}
 */
export function foesPlan(c, rec, opts, cap, dc) {
  if (opts.foes === undefined) return null;
  if (!rec.save || rec.atk) c.no('bad', `У «${rec.n}» нет спасброска: цели называют для заклинаний со спасброском`);
  if (rec.eff?.foe) c.no('bad', `«${rec.n}» кладёт метку на одну цель: выберите её как обычно`);
  const ids = [...new Set(/** @type {string[]} */ ([]).concat(opts.foes))];
  if (!ids.length) c.no('bad', 'Назовите хотя бы одну цель');
  for (const id of ids) foeGet(c, id);
  if (ids.length > cap) c.no('too-many', `Целей у «${rec.n}» не больше ${cap}. Уберите лишние`);
  for (const id of ids) {
    const v = opts.saves?.[id];
    if (v !== 'ok' && v !== 'fail') {
      const f = /** @type {Foe} */ (foesOf(c.st).find((x) => x.id === id));
      c.no('need', `«${f.n}»: спасбросок ${GEN[rec.save.ab] ?? rec.save.ab}${dc ? ` Сл ${dc}` : ''}. Спаслась?`, { need: { field: `saves.${id}`, n: f.n, from: ['fail', 'ok'] } });
    }
  }
  return { ids, fail: ids.filter((id) => opts.saves[id] === 'fail'), ok: ids.filter((id) => opts.saves[id] === 'ok') };
}

/**
 * После накладывания: урон заклинания — каждой цели (одним броском на всех, PHB гл. 10: успех — половина или ничего),
 * состояния заклинания (rec.cond) — тем, кто провалил. У заклинания с длительностью проваливших помнит действующий эффект
 * (opts.foes, opts.fcond): кончится эффект — его состояния с них уйдут (Удержание личности, Опутывание); Порча и
 * Вызов на дуэль без состояния — просто отметка «на нём» (что она значит, решает мастер по тексту).
 * @param {Ctx} c @param {any} rec @param {{ids: string[], fail: string[], ok: string[]}} plan @param {string[]} rolls броски урона заклинания
 * @param {import('./mods.js').RollCtx} [ctx] какое это заклинание (чей класс, круг, школа): для урона, который не смягчает сопротивление
 */
export function foesApply(c, rec, plan, rolls, ctx = {}) {
  /** @type {Record<string, number>} */
  const by = {};
  for (const id of rolls) {
    const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
    if (!e || e.kind !== 'dmg') continue;
    const t = e.tags?.[0] ?? 'none';
    by[t] = (by[t] || 0) + e.total;
  }
  const through = throughOf(c.sheet(), (c.h.log || []).filter((/** @type {any} */ x) => x.kind === 'dmg' && rolls.includes(x.id)), ctx);
  const thru = Object.keys(through);
  /** @type {any[]} */
  const hits = [];
  if (Object.keys(by).length) {
    /** @type {Array<{id:string, half?:boolean, thru?:string[]}>} */
    const to = [];
    for (const id of plan.ids) {
      const ok = plan.ok.includes(id) && !rec.save.full; // full — урон и при успехе целиком
      if (ok && !rec.save.half) continue;
      delete c.out.hurt;
      hits.push(hurtFoe(c, id, by, { half: ok, through }));
      to.push({ id, ...(ok ? { half: true } : {}), ...(thru.length ? { thru } : {}) });
    }
    delete c.out.hurt;
    // броски помнят, по кому ушёл урон: умение после броска (Разрушительный гнев) поправит хиты целей само
    markTo(c, rolls, to);
  }
  const conds = (rec.cond || []).map((/** @type {any} */ x) => (typeof x === 'string' ? x : x.id)).filter((/** @type {string} */ k) => k in D.CONDITIONS);
  if (conds.length) {
    c.st.foes = foesOf(c.st).map((f) => (plan.fail.includes(f.id) ? { ...f, cond: [...new Set([...(f.cond || []), ...conds])] } : f));
    for (const id of plan.fail) for (const k of conds) c.emit('foe.cond', { foe: id, id: k, on: true });
  }
  // действующий эффект помнит проваливших
  const a = (c.st.act || []).find((/** @type {any} */ x) => x.id === rec.id && x.src === 'spell');
  if (a && plan.fail.length) {
    a.opts = { ...(a.opts || {}), foes: plan.fail, ...(conds.length ? { fcond: conds } : {}) };
  }
  c.out.foes = { fail: plan.fail, ok: plan.ok, ...(hits.length ? { hurt: hits } : {}), ...(conds.length ? { cond: conds } : {}) };
  c.dirty();
}

/**
 * Записать на брошенный урон, по каким целям он ушёл (to.foes) и какие броски шли вместе (to.ev).
 * @param {Ctx} c @param {string[]} rolls @param {Array<{id:string, half?:boolean, thru?:string[], vul?:boolean}>} foes
 */
export function markTo(c, rolls, foes) {
  if (!foes.length) return;
  const log = c.h.log || [];
  const ev = rolls.filter((id) => log.some((/** @type {any} */ x) => x.id === id && x.kind === 'dmg'));
  for (const e of log) if (ev.includes(e.id)) e.to = { ...(e.to || {}), foes, ev };
}

/**
 * Эффекты кончились: их состояния уходят с целей, которые провалили спасбросок (act.opts.fcond).
 * @param {Ctx} c @param {any[]} acts ушедшие эффекты
 */
export function foesEffGone(c, acts) {
  for (const a of acts) {
    const ids = a.opts?.foes;
    const conds = a.opts?.fcond;
    if (!ids || !conds || !c.st.foes) continue;
    c.st.foes = foesOf(c.st).map((f) => {
      if (!ids.includes(f.id) || !f.cond) return f;
      const left = f.cond.filter((k) => !conds.includes(k));
      for (const k of conds) if (f.cond.includes(k)) c.emit('foe.cond', { foe: f.id, id: k, on: false });
      const { cond, ...rest } = f;
      return left.length ? { ...rest, cond: left } : rest;
    });
    c.dirty();
  }
}

/** На каких целях действует эффект героя (группа после спасброска). @param {any} st @param {string} foe @returns {string[]} id эффектов */
export function groupOn(st, foe) {
  return (st.act || []).filter((/** @type {any} */ a) => (a.opts?.foes || []).includes(foe)).map((/** @type {any} */ a) => a.id);
}
