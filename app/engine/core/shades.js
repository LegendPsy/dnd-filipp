// @ts-check
// Чужая тень (бард, Мантия шёпотов): чья она и что герой о нём знает. Записи лежат списком state.shades, новая сверху:
// {n, know}. Верхняя принадлежит нынешней тени, пока та поймана или надета; ушла тень — запись остаётся, её читают
// в «Отыгрыше». Пустая запись, о которой игрок ничего не написал, уходит, как только поймана следующая.

/** @typedef {import('./ctx.js').Ctx} Ctx */
/** @typedef {{n: string, know: string}} Shade */

export const CATCH = 'mantle-of-whispers-capture';
export const WEAR = 'mantle-of-whispers';
export const SHADE_N_MAX = 40;
export const SHADE_KNOW_MAX = 600;
/** Сколько записей помним. */
export const SHADES_MAX = 30;

const on = (/** @type {any} */ st, /** @type {string} */ id) => (st?.act || []).some((/** @type {any} */ a) => a.id === id);

/**
 * Что с тенью сейчас и кто был раньше.
 * @param {any} hero @returns {{at: 'worn'|'have'|'', now: Shade|null, was: Array<Shade & {i: number}>}} i — номер записи для команд
 */
export function shadeOf(hero) {
  const st = hero.state, at = on(st, WEAR) ? 'worn' : on(st, CATCH) ? 'have' : '';
  const l = (st?.shades || []).map((/** @type {Shade} */ s, /** @type {number} */ i) => ({ ...s, i }));
  return { at, now: at ? { n: l[0]?.n || '', know: l[0]?.know || '' } : null, was: (at ? l.slice(1) : l).filter((/** @type {Shade} */ s) => s.n || s.know) };
}

/** @param {Ctx} c @param {any} v @param {number} max */
function text(c, v, max) {
  const t = String(v ?? '').trim();
  if (t.length > max) c.no('long', `Сократите до ${max} знаков`);
  return t;
}
/** @param {Ctx} c @param {Shade[]} l */
function put(c, l) {
  if (l.length) c.st.shades = l.slice(0, SHADES_MAX);
  else delete c.st.shades;
  c.dirty();
}

/** Поймали тень: новая запись сверху (hook 'shade'). @param {Ctx} c @param {any} opts name — чей это облик */
export function shadeTake(c, opts) {
  put(c, [{ n: text(c, opts?.name, SHADE_N_MAX), know: '' }, ...(c.st.shades || []).filter((/** @type {Shade} */ s) => s.n || s.know)]);
}

/** shade.note {i, n, know}: чей это облик и что о нём знаю. @param {Ctx} c @param {any} cmd */
export function shadeNote(c, cmd) {
  const l = [...(c.st.shades || [])];
  // тень поймана раньше, чем появились записи: первая заводится сейчас
  if (!l.length && cmd.i === 0 && (on(c.st, WEAR) || on(c.st, CATCH))) l.push({ n: '', know: '' });
  if (!l[cmd.i]) c.no('none', 'Такой записи нет');
  l[cmd.i] = { n: text(c, cmd.n, SHADE_N_MAX), know: text(c, cmd.know, SHADE_KNOW_MAX) };
  put(c, l);
  c.emit('shade.note', { i: cmd.i });
}

/** shade.drop {i}: убрать запись о прежнем облике. @param {Ctx} c @param {any} cmd */
export function shadeDrop(c, cmd) {
  const l = [...(c.st.shades || [])];
  if (!l[cmd.i]) c.no('none', 'Такой записи нет');
  if (!cmd.i && (on(c.st, WEAR) || on(c.st, CATCH))) c.no('now', 'Это запись о нынешней тени: сотрите слова в ней самой');
  l.splice(cmd.i, 1);
  put(c, l);
  c.emit('shade.drop', { i: cmd.i });
}
