// Безделушки души (Плут, архетип Фантом): чья душа в каждой. Сколько их, помнит запас (state.res['soul-trinkets'] = −n),
// имена лежат рядом списком state.souls в том же порядке. Имя можно не писать: пустая строка. Списка нет — все безымянные,
// поэтому герои, начатые до имён, играются как раньше. Рука игрока и правила меняют только число — список подстраивается сам.

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Запас безделушек. */
export const SOULS = 'soul-trinkets';
/** Самое длинное имя души. */
export const SOUL_N_MAX = 40;

/** Сколько безделушек записано в состоянии. @param {any} st */
const countOf = (st) => Math.max(0, -(st.res?.[SOULS] || 0));

/**
 * Имена душ, по одному на безделушку; '' — безымянная.
 * @param {any} hero @param {any} sheet @returns {string[]}
 */
export function soulsOf(hero, sheet) {
  const n = sheet.res?.[SOULS]?.left || 0;
  const l = (hero.state?.souls || []).slice(0, n);
  while (l.length < n) l.push('');
  return l;
}

/** Записать список: одни безымянные — поля нет вовсе. @param {any} st @param {string[]} l */
function put(st, l) {
  if (l.some(Boolean)) st.souls = l;
  else delete st.souls;
}

/** Имя от игрока: без лишних пробелов, не длиннее предела. @param {Ctx} c @param {any} v */
function nameOf(c, v) {
  const n = String(v ?? '').trim();
  if (n.length > SOUL_N_MAX) c.no('long', `Сократите до ${SOUL_N_MAX} знаков`);
  return n;
}

/** Есть ли безделушка с этим номером. @param {Ctx} c @param {any} i */
function has(c, i) {
  if (!(Number.isInteger(i) && i >= 0 && i < countOf(c.st))) c.no('none', 'Этой безделушки у вас уже нет');
}

/** Можно ли разбить именно эту (до оплаты). @param {Ctx} c @param {any} opts */
export const soulCheck = (c, opts) => { if (opts?.soul !== undefined) has(c, opts.soul); };

/** Новая безделушка уже в запасе: дописать, чья душа. @param {Ctx} c @param {any} name */
export function soulTake(c, name) {
  const n = nameOf(c, name);
  const l = (c.st.souls || []).slice(0, countOf(c.st) - 1);
  while (l.length < countOf(c.st) - 1) l.push('');
  put(c.st, [...l, n]);
}

/**
 * Запас уже уменьшился: какие имена ушли. Номер i назвал игрок; не назвал — уходит последняя безымянная, а если все
 * с именами, последняя.
 * @param {any} st @param {number} n сколько ушло @param {number} [i]
 */
export function soulDrop(st, n, i) {
  if (!st.souls) return;
  const l = [...st.souls];
  while (l.length < countOf(st) + n) l.push('');
  for (let k = 0; k < n; k++) {
    const free = l.lastIndexOf('');
    l.splice(k === 0 && i !== undefined ? i : free < 0 ? l.length - 1 : free, 1);
  }
  put(st, l);
}

/** soul.name {i, n}: назвать душу по-своему; пустое имя — безымянная. @param {Ctx} c @param {any} cmd */
export function soulName(c, cmd) {
  has(c, cmd.i);
  const l = soulsOf(c.h, c.sheet());
  l[cmd.i] = nameOf(c, cmd.n);
  put(c.st, l);
  c.emit('soul.name', { i: cmd.i, n: l[cmd.i] });
  c.dirty();
}

/** soul.lose {i}: безделушка потерялась или её отняли. @param {Ctx} c @param {any} cmd */
export function soulLose(c, cmd) {
  has(c, cmd.i);
  c.st.res = { ...c.st.res, [SOULS]: c.st.res[SOULS] + 1 };
  if (!c.st.res[SOULS]) delete c.st.res[SOULS];
  soulDrop(c.st, 1, cmd.i);
  c.emit('res.spend', { res: SOULS, n: 1 });
  c.dirty();
}
