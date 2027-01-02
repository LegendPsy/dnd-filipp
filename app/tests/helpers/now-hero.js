// Герой сразу нужного уровня для проверок: отвечает на вопросы создания по одному, как игрок (engine/create/now.js).

/** Числа «с бумаги»: хватает любому второму классу. */
export const NUMS = { str: 14, dex: 14, con: 15, int: 13, wis: 13, cha: 19 };

/**
 * @param {any} C nowCreator @param {{cls: string, lvl: number, mix?: string, mixn?: number, gen?: string, base?: Record<string, number>, race?: string, feat?: string,
 *   hp?: any, high?: boolean, d?: any, until?: string, say?: (q: any) => any}} o high — заклинания самых высоких кругов, пока правила пускают; feat — брать эту черту,
 *   где предложат; until — остановиться на этом вопросе; say — свой ответ на вопрос (undefined — обычный)
 * @returns {{d: any, ids: string[]}}
 */
export function nowDraft(C, o) {
  let d = o.d || C.answer(C.start(), 'level', o.lvl);
  /** @type {string[]} */
  const ids = [];
  for (let i = 0; i < 260; i++) {
    const q = C.questions(d).find((/** @type {any} */ x) => (x.need && !x.done) || (x.id === 'mix' && o.mix && x.value !== o.mix) || (o.feat && x.inc && x.value === 'inc' && !ids.includes(x.id)));
    if (!q || q.id === o.until) break;
    ids.push(q.id);
    const ok = q.options.filter((/** @type {any} */ x) => x.ok).map((/** @type {any} */ x) => x.id);
    const own = o.say?.(q);
    if (own !== undefined) { d = C.answer(d, q.id, own); continue; }
    if (q.id === 'mix') { d = C.answer(C.answer(d, 'mix', o.mix), 'mixn', o.mixn || 1); continue; }
    if (o.high && q.step === 'magic' && q.n > 1) { d = topSpells(C, d, q, ok); continue; }
    d = C.answer(d, q.id, answerOf(o, q, ok));
  }
  if (o.hp) d = C.answer(d, 'hp@', typeof o.hp === 'function' ? o.hp(C.questions(d).find((/** @type {any} */ q) => q.id === 'hp@').hp) : o.hp);
  return { d, ids };
}

/** @param {any} o @param {any} q @param {string[]} ok @returns {any} */
function answerOf(o, q, ok) {
  if (q.id === 'class') return o.cls;
  if (q.id === 'race') return o.race || 'half-elf';
  if (q.id === 'gen') return o.gen || 'manual';
  if (q.id === 'scores') return (o.gen || 'manual') === 'manual' ? o.base || NUMS : q.rec;
  if (q.kind === 'text') return 'Проба';
  if (q.kind === 'yesno') return true;
  if (q.two) { const two = q.options.find((/** @type {any} */ x) => x.ok && !['cha'].includes(x.id)); return { [two.id]: 1, [ok.find((x) => x !== two.id) || '']: 1 }; }
  if (q.kind === 'plus') return q.rec || Object.fromEntries(ok.slice(0, q.n).map((x) => [x, 1]));
  if (q.id.startsWith('asi@')) return o.feat && ok.includes(o.feat) ? o.feat : 'inc';
  if (q.rec && !Array.isArray(q.rec) && typeof q.rec !== 'object') return q.rec;
  return q.n > 1 ? ok.slice(0, q.n) : ok[0];
}

/** Самые высокие круги; что по книге не складывается, по одному меняем на низкие. @param {any} C @param {any} d @param {any} q @param {string[]} ok */
function topSpells(C, d, q, ok) {
  let take = ok.slice(-q.n);
  let x = C.answer(d, q.id, take);
  for (let j = 0; j < ok.length && !C.questions(x).find((/** @type {any} */ y) => y.id === q.id).done; j++) {
    if (take.includes(ok[j])) break;
    take = [ok[j], ...take.slice(0, -1)];
    x = C.answer(d, q.id, take);
  }
  return x;
}
