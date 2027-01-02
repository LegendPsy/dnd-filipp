// @ts-check
// Волна дикой магии (чародей, происхождение «Дикая магия»): к20 после заклинания, таблица к100, «Поток хаоса» возвращается
// волной, «Контролируемый хаос» (14 уровень) — два броска по таблице и выбор, «Укрощённая волна» (18) — исход без броска.
//
// Сама таблица — данные (rules/2014/classes/sorcerer/wild-surge.js): строки — умения «само» с диапазоном lo–hi.
// Она же говорит, как приходит волна: at — на каком числе к20, slot — только от заклинания с потраченной ячейкой,
// auto — пока этот ресурс потрачен, такое заклинание приводит волну само. Ни года, ни книги здесь не знают.
// У строки бывает второй бросок (sub: «бросьте к8, какая причуда»): его исход играется как обычная строка.
// Здесь только порядок: бросить, выбрать, доиграть строку (эффект, лечение, урон, заклинание без ячейки и без
// концентрации, кость строки). Бросок никогда не повторяется: что выпало, то и было (кубик честный); если строке
// чего-то не хватает (сколько существ) или нужно выбрать из двух, выпавшее ждёт в state.surge.
// Волна случилась, а таблицу ещё не бросали (по шагам, step, или волна пришла сама): там же ждёт сам бросок, due.

import { breakConc, healBy } from './life.js';
import { addAct, cast } from './actions.js';
import { recharge } from './time.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Таблица волн героя: у умения с hook 'wild-surge'. @param {Ctx} c */
function tableOf(c) {
  const id = c.sheet().hooks?.['wild-surge'];
  const t = id ? c.rules.features.get(id)?.f.table : null;
  if (!t) c.no('none', 'У героя нет волны дикой магии');
  return t;
}

/** Строка таблицы по выпавшему. @param {any} t @param {number} v */
const rowOf = (t, v) => t.rows.find((/** @type {any} */ r) => v >= r.lo && v <= r.hi);

/** Строке нужно что-то от игрока: сколько существ получили урон (лечение «по сумме урона»). @param {any} row */
const needsN = (row) => typeof row.heal === 'string' && /\bn\b/.test(row.heal);
/** Сколько существ получили урон: без ответа — вопрос. @param {Ctx} c @param {any} row @param {any} opts */
function askN(c, row, opts) {
  const max = row.upTo?.n ?? 20;
  if (!needsN(row) || (Number.isInteger(opts.n) && opts.n >= 0 && opts.n <= max)) return;
  const ask = row.upTo?.ask ?? 'Сколько существ в 30 футах получили урон?';
  c.no('need', ask, { need: { field: 'n', n: 'Сколько существ', from: Array.from({ length: max + 1 }, (_, i) => i) } });
}

/**
 * Заклинание чародея наложено: звать ли волну. true — можно бросить к20 (out.cast.surgeAsk). Таблица с auto: «Поток хаоса» был
 * потрачен — заклинание вернуло его, и волна уже случилась: к100 ждёт в state.surge. Прошлая волна ещё не доиграна — новой нет.
 * @param {Ctx} c @param {any} rec @param {boolean} paid потрачена ячейка @returns {boolean}
 */
export function surgeAfter(c, rec, paid) {
  const sh = c.sheet(), t = c.rules.features.get(sh.hooks?.['wild-surge'])?.f.table;
  if (!t || rec.lvl < 1 || (t.slot && !paid)) return false;
  if (t.auto && !c.st.surge && sh.res[t.auto]?.left < sh.res[t.auto]?.max) {
    recharge(c, ['surge']);
    c.st.surge = { table: t.id, rolls: [], due: true, auto: true };
    c.dirty();
    return true;
  }
  return !(c.fight && c.st.turn?.used?.surge);
}

/**
 * surge {how?, step?}: мастер попросил бросок. 'd20' — к20 после заклинания чародея (раз в ход); число волны (at) — таблица;
 * 'table' — сразу таблица (мастер возвращает «Поток хаоса»: можно, только пока он потрачен).
 * step — по шагам, как за столом (Алексей 2026-12-23: кубик, которого ещё не бросили, не должен ничего показывать):
 * на числе волны к100 не бросается сам, волна ждёт в state.surge {due: true}, пока игрок не бросит таблицу ('due').
 * @param {Ctx} c @param {any} cmd
 */
export function surge(c, cmd) {
  const how = cmd.how ?? 'd20';
  if (how !== 'd20' && how !== 'table' && how !== 'due') c.no('bad', 'Выберите, что бросать: к20 на волну или таблицу волны');
  if (c.st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  const t = tableOf(c);
  if (how === 'due') {
    if (!c.st.surge?.due) c.no('none', 'Волна не ждёт броска по таблице. К20 на волну просит мастер', { go: 'surge' });
    delete c.st.surge;
    rollTable(c, t, false);
    return;
  }
  if (c.st.surge?.due) c.no('wait', 'Волна уже случилась: бросьте к100 по таблице', { go: 'surge' });
  if (c.st.surge) c.no('wait', 'Прошлая волна ждёт: выберите, какой бросок взять', { go: 'surge.pick' });
  if (how === 'table') {
    // мастер может сказать «кидай к100» когда угодно (Алексей 2026-12-25), «Поток хаоса» для этого тратить не нужно
    rollTable(c, t, false);
    return;
  }
  if (c.fight) {
    /** @type {any} */
    const u = (c.st.turn.used = c.st.turn.used || {});
    if (u.surge) c.no('once', 'В этот ход к20 на волну уже бросали: мастер просит не больше раза за ход');
    u.surge = 1;
  }
  const at = t.at ?? 1;
  const e = c.dice('1d20', { kind: 'surge', of: 'wild-magic-surge', wave: t.at });
  c.out.surge = { d20: e.total, roll: e.id };
  if (e.total !== at) return;
  if (!cmd.step) { rollTable(c, t, false); return; }
  c.st.surge = { table: t.id, rolls: [], due: true };
  c.out.surge.due = true;
  c.dirty();
}

/**
 * В начале хода, пока идёт первая строка, «бросать снова каждый ход»: ещё бросок по таблице; эта строка теперь не в счёт.
 * @param {Ctx} c
 */
export function surgeTurn(c) {
  const id = c.sheet().hooks?.['wild-surge'];
  const t = id ? c.rules.features.get(id)?.f.table : null;
  if (!t) return;
  if (c.st.surge) {
    c.out.surgeWait = true; // прошлая волна ещё ждёт выбора: новая не бросается поверх
    return;
  }
  rollTable(c, t, true);
}

/**
 * Бросок по таблице: один, при «Контролируемом хаосе» — два. «Поток хаоса» возвращается (кроме повторов каждый ход).
 * Один бросок и строке ничего не нужно — строка играется сразу; иначе ждёт выбора (surge.pick).
 * @param {Ctx} c @param {any} t @param {boolean} again бросок «снова каждый ход»: первая строка не в счёт
 */
function rollTable(c, t, again) {
  const was = snap(c);
  const two = !!c.sheet().hooks?.['controlled-chaos'];
  /** @type {number[]} */
  const rolls = [];
  for (let i = 0; i < (two ? 2 : 1); i++) rolls.push(c.dice(`1d${t.die}`, { kind: 'surge-table', of: t.id }).total);
  // «Поток хаоса» возвращает бросок после своего заклинания, а не те, что первая строка велит делать каждый ход
  if (!again) recharge(c, ['surge']);
  if (!two && !needsN(rowOf(t, rolls[0]))) {
    runRow(c, t, rowOf(t, rolls[0]), rolls[0], {}, again);
    count(c, was);
    return;
  }
  /** @type {any} */
  const wait = { table: t.id, rolls };
  if (again) wait.again = true;
  c.st.surge = wait;
  for (const v of rolls) c.emit('surge', { roll: v, row: rowOf(t, v).id, wait: true });
  c.out.surge = { ...(c.out.surge || {}), rolls, rows: rolls.map((v) => rowOf(t, v).id), wait: true, need: rolls.some((v) => needsN(rowOf(t, v))) ? 'n' : undefined };
  c.dirty();
  count(c, was); // «Поток хаоса» вернулся уже при броске, до выбора
}

/**
 * surge.pick {roll, opts?}: какое из выпавших взять (при двух бросках) и чего не хватало строке (opts.n — сколько существ).
 * @param {Ctx} c @param {any} cmd
 */
export function pick(c, cmd) {
  const w = c.st.surge;
  if (!w || w.due) c.no('none', w ? 'Сначала бросьте к100 по таблице волн' : 'Волна не ждёт выбора. Бросок просит мастер', { go: 'surge' });
  if (!w.rolls.includes(cmd.roll)) c.no('bad', `Выбрать можно из выпавшего: ${w.rolls.join(' или ')}`);
  const t = c.rules.tables.get(w.table)?.t;
  const row = rowOf(t, cmd.roll);
  const opts = cmd.opts || {};
  askN(c, row, opts);
  const was = snap(c);
  delete c.st.surge;
  c.dirty();
  runRow(c, t, row, cmd.roll, opts, !!w.again);
  count(c, was);
}

/**
 * «Укрощённая волна» (умение с hook 'tamed-surge'): исход не бросают, а выбирают, любой, кроме последнего. Кости самого исхода,
 * второй бросок тоже, игрок бросает. Волна, что уже ждёт броска по таблице, этим и доиграна.
 * @param {Ctx} c @param {any} opts row — id строки, n — сколько существ, если строке нужно
 */
export function tameCheck(c, opts) {
  const t = tableOf(c), free = t.rows.slice(0, -1), row = free.find((/** @type {any} */ r) => r.id === opts.row);
  if (c.st.surge && !c.st.surge.due) c.no('wait', 'По таблице уже бросили: выберите, какой бросок взять', { go: 'surge.pick' });
  if (!row) c.no('need', 'Какой исход случится?', { need: { field: 'row', n: 'Исход', from: free.map((/** @type {any} */ r) => r.id) } });
  askN(c, row, opts);
}
/** @param {Ctx} c @param {any} opts */
export function tame(c, opts) {
  const t = tableOf(c), was = snap(c);
  delete c.st.surge;
  c.dirty();
  c.out.surge = { tame: true };
  runRow(c, t, t.rows.find((/** @type {any} */ r) => r.id === opts.row), undefined, opts, false);
  count(c, was);
}

/**
 * Числа листа, которые волна может поменять сама. @param {Ctx} c
 * @returns {{conc: any, nums: Array<{k: string, lvl?: number, v: number | undefined}>}}
 */
function snap(c) {
  const sh = c.sheet();
  return {
    conc: c.st.conc?.id,
    nums: [
      { k: 'hp', v: c.st.hp.cur },
      { k: 'ac', v: sh.ac },
      { k: 'points', v: sh.res['sorcery-points']?.left },
      ...(sh.slots || []).map((/** @type {any} */ s) => ({ k: 'slot', lvl: s.lvl, v: s.left })),
      { k: 'tides', v: sh.res['tides-of-chaos']?.left },
    ],
  };
}

/**
 * Что волна поменяла в листе числом: out.surge.diff [{k, lvl?, was, now}], прерванная концентрация — out.surge.lost.
 * Сравнивается лист до и после броска, а не пересказывается строка таблицы: чего ядро не сделало, того здесь нет.
 * @param {Ctx} c @param {ReturnType<typeof snap>} was
 */
function count(c, was) {
  const now = snap(c);
  const diff = [];
  for (const a of was.nums) {
    const b = now.nums.find((x) => x.k === a.k && x.lvl === a.lvl);
    if (a.v === undefined || b?.v === undefined || a.v === b.v) continue;
    diff.push({ k: a.k, ...(a.lvl ? { lvl: a.lvl } : {}), was: a.v, now: b.v });
  }
  c.out.surge.diff = diff;
  if (was.conc && !now.conc) c.out.surge.lost = true;
}

/**
 * Доиграть строку таблицы.
 * @param {Ctx} c @param {any} t @param {any} row @param {number | undefined} v выпавшее; нет — исход выбрали, не бросая
 * @param {any} opts @param {boolean} again
 */
function runRow(c, t, row, v, opts, again) {
  const own = c.rules.tables.get(t.id)?.owner;
  const owner = { cls: own?.cls };
  // второй бросок: какой именно исход у этой строки
  if (row.sub) {
    const e = c.dice(`1d${row.sub.die}`, { kind: 'die', of: row.id, owner });
    c.out.surge = { ...(c.out.surge || {}), up: row.id, die2: e.total };
    return runRow(c, t, rowOf(row.sub, e.total), v, opts, false);
  }
  c.emit('surge', { ...(v === undefined ? {} : { roll: v }), row: row.id });
  /** @type {any} */
  const out = { ...(v === undefined ? {} : { roll: v }), row: row.id };
  c.out.surge = { ...(c.out.surge || {}), ...out };
  if (again && row.lo === 1) {
    c.out.surge.skip = true; // «бросать снова каждый ход» в повторных бросках ничего не делает
    return;
  }
  // все исходы другой строки разом
  for (const x of t.rows.find((/** @type {any} */ r) => r.id === row.every)?.sub.rows || []) addAct(c, { id: x.id, src: 'act', left: x.eff.dur, opts: { self: true } });
  // кость строки: рост, возраст, сколько фламфов, сколько дней
  if (row.roll !== undefined) out.die = c.dice(String(row.roll), { kind: 'die', of: row.id, owner }).total;
  // урон вокруг (существам рядом) и лечение по сумме урона
  /** @type {number|undefined} */
  let dealt;
  for (const d of row.dmg || []) {
    const e = c.dice(d.d, { kind: 'dmg', of: row.id, tags: Array.isArray(d.t) ? d.t : [d.t], owner });
    dealt = (dealt ?? 0) + e.total;
    out.dmg = [...(out.dmg || []), e.id];
  }
  if (row.heal !== undefined) {
    if (/\bdmg\b/.test(String(row.heal))) {
      const n = c.num(row.heal, owner, { dmg: dealt ?? 0, n: opts.n ?? 0 });
      out.heal = n;
      healBy(c, n);
    } else {
      const e = c.dice(String(row.heal), { kind: 'heal', of: row.id, owner });
      out.heal = e.total;
      healBy(c, e.total);
    }
  }
  // спасбросок строки против своей же Сл (превращение в овцу): эффект — только при провале
  let hit = true;
  if (row.save) {
    const sc = c.sheet().spellcasting.find((/** @type {any} */ x) => x.cls === owner.cls);
    const e = c.d20({ kind: 'save', ab: row.save.ab }, { dc: sc?.dc, of: row.id });
    out.saved = !!e.ok;
    hit = !e.ok;
  } else if (row.spell) out.spell = surgeCast(c, row, opts, owner);
  // эффект на себе; «special» с костью — длится выпавшее число дней (иммунитет к алкоголю)
  if (row.eff && hit) {
    const left = row.eff.dur === 'special' && out.die !== undefined ? `${out.die} d` : row.eff.dur === 'inst' ? undefined : row.eff.dur;
    addAct(c, { id: row.id, src: 'act', left, opts: { self: true } });
    // недееспособность от эффекта (горшок с цветами) прерывает концентрацию
    if (c.st.conc && c.sheet().cond.includes('incapacitated')) breakConc(c, 'incapacitated');
  }
  if (row.hook) SURGE_HOOKS[row.hook]?.(c, out);
  c.out.surge = { ...(c.out.surge || {}), ...out };
}

/**
 * Заклинание из волны: без ячейки и времени хода, без метамагии, без концентрации, на полную длительность.
 * Сл и атака — чародея. Заклинания ещё нет в правилах (его вносит тред заклинаний) — волна всё равно случилась:
 * экран покажет, что наложено, а ядро вернёт {id, missing}.
 * @param {Ctx} c @param {any} row @param {any} opts @param {{cls?: string}} owner
 */
function surgeCast(c, row, opts, owner) {
  const rec = c.rules.spells.get(row.spell);
  if (!rec) return { id: row.spell, missing: true };
  const slot = row.slot !== undefined ? c.num(row.slot, owner) : rec.lvl;
  c.viaAct = { slot, surge: true, cls: owner.cls };
  try {
    cast(c, { t: 'cast', spell: rec.id, opts: { ...(opts.spell || {}), ...(row.tgt?.self === 'only' ? { self: true } : {}) } });
  } finally {
    c.viaAct = null;
  }
  const done = c.out.cast;
  delete c.out.cast;
  return { id: rec.id, slot, rolls: done?.rolls, dc: done?.dc };
}

/** Особые строки таблицы (hook строки). @type {Record<string, (c: Ctx, out: any) => void>} */
const SURGE_HOOKS = {
  // вернуть самую младшую потраченную ячейку
  'regain-slot': (c, out) => {
    const st = c.st;
    const used = Object.entries(st.slots?.used || {}).filter(([, n]) => /** @type {number} */ (n) > 0).map(([l]) => Number(l)).sort((a, b) => a - b);
    if (!used.length) {
      out.slot = 0; // потраченных ячеек нет — ничего не вернулось
      return;
    }
    const l = used[0];
    const left = st.slots.used[l] - 1;
    if (left) st.slots.used[l] = left;
    else delete st.slots.used[l];
    c.emit('slot.gain', { lvl: l });
    out.slot = l;
    c.dirty();
  },
  // все потраченные единицы чародейства возвращаются
  'regain-points': (c, out) => {
    const n = c.st.res?.['sorcery-points'] ?? 0;
    if (n) {
      delete c.st.res['sorcery-points'];
      c.emit('res.gain', { res: 'sorcery-points', n });
      c.dirty();
    }
    out.points = n;
  },
  // ещё одно действие прямо сейчас: в свой ход — лишнее действие в этом ходу; в чужой считать нечего, действие словами мастеру
  'extra-action': (c, out) => {
    const t = c.st.turn;
    if (t?.me) {
      t.used = t.used || {};
      t.used.extra = (t.used.extra || 0) + 1;
      out.action = true;
    }
  },
};
