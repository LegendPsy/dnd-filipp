// @ts-check
// Магическая защита (волшебник, школа Ограждения; PHB 2014, стр. 115): второй запас хитов, который берёт урон раньше героя.
// Всё происходит само: первое заклинание ограждения 1 круга и выше создаёт её, следующие возвращают по 2 хита за круг,
// урон из hp.damage сначала берёт она. Своих кнопок у создания и наполнения нет; реакцией (projected-ward) она берёт чужой урон.
// Сколько осталось, помнит запас ward-hp; создана ли она после долгого отдыха — потраченное использование arcane-ward.

/** @typedef {import('./ctx.js').Ctx} Ctx */

export const WARD = 'arcane-ward';
export const WARD_HP = 'ward-hp';

/**
 * Защита, если она создана (пустая тоже: на нуле она не поглощает, но остаётся).
 * @param {any} hero @param {any} sheet @returns {{left: number, max: number} | null}
 */
export function wardOf(hero, sheet) {
  const w = sheet?.res?.[WARD_HP];
  return w && (hero.state?.res?.[WARD] || 0) > 0 ? { left: w.left, max: w.max } : null;
}

/** Сделать хитов защиты ровно left. @param {Ctx} c @param {number} left */
function setTo(c, left) {
  const w = c.sheet().res[WARD_HP];
  const d = left - w.left;
  if (!d) return;
  const res = { ...(c.st.res || {}), [WARD_HP]: w.max - left };
  if (!res[WARD_HP]) delete res[WARD_HP];
  c.st.res = res;
  c.emit(d > 0 ? 'res.gain' : 'res.spend', { res: WARD_HP, n: Math.abs(d) });
  c.dirty();
}

/**
 * Урон берёт защита: сколько взяла. Своих сопротивлений у неё нет, поэтому это урон до сопротивлений героя.
 * @param {Ctx} c @param {number} n @returns {number}
 */
export function wardTakes(c, n) {
  const w = wardOf(c.h, c.sheet());
  if (!w || !w.left || !(n > 0)) return 0;
  const took = Math.min(w.left, n);
  setTo(c, w.left - took);
  c.out.ward = { took, rest: n - took, hp: w.left - took, max: w.max };
  return took;
}

/** Герой наложил заклинание ограждения этим кругом: защита появилась или наполнилась. @param {Ctx} c @param {any} rec @param {number} slot */
export function wardOnCast(c, rec, slot) {
  const full = c.sheet().res[WARD_HP];
  const lvl = Math.max(slot || 0, rec.lvl);
  if (!full || rec.school !== 'abjuration' || rec.lvl < 1) return;
  const w = wardOf(c.h, c.sheet());
  if (!w) {
    c.st.res = { ...(c.st.res || {}), [WARD]: 1 };
    c.emit('res.spend', { res: WARD, n: 1 });
    c.dirty();
    setTo(c, full.max);
    c.out.ward = { made: true, hp: full.max, max: full.max };
    return;
  }
  const hp = Math.min(w.max, w.left + 2 * lvl);
  setTo(c, hp);
  if (hp > w.left) c.out.ward = { plus: hp - w.left, hp, max: w.max };
}

/** Проекция защиты: проверить до оплаты реакции. @param {Ctx} c @param {any} opts */
export function wardCheck(c, opts) {
  const w = wardOf(c.h, c.sheet());
  if (!w) c.no('no-ward', 'Защиты ещё нет: она появится вместе с заклинанием ограждения 1 круга и выше', { go: 'cast' });
  if (!w.left) c.no('empty', 'Защита пуста. Её наполнит любое заклинание ограждения 1 круга и выше', { go: 'cast' });
  if (!(Number.isInteger(opts.n) && opts.n > 0)) c.no('need', 'Сколько урона пришло?', { need: { field: 'n', n: 'Урон' } });
}
