// ОДИН БРОСОК — ОДНО УСИЛЕНИЕ С ЭФФЕКТОМ. Алексей 2026-12-26: играет сам бросок и с ним эффект ПЕРВОГО выбранного усиления;
// остальные считаются, но без эффекта. Числа здесь не меняются: лишние кости падают обычными кубиками.
//
// КТО ПЕРВЫЙ
//  1. Выбранное в окне броска, в том порядке, как нажимали. Сняли первое — первым становится следующее.
//  2. Не выбирали ничего: первое из того, что сработало само (Метка охотника, Благословение, наложенное раньше).
//  У усиления, которое на кубиках не видно (простое преимущество), рисунка нет, и оно очередь не занимает.
// Нажатое уже ПОСЛЕ броска (переброс вдохновением, кость вдогонку) — отдельное дело: сюда не приходит и играет само.

/** Что усиление делает с самим к20 в полёте. @type {[RegExp, string][]} */
const WAY = [
  [/tides-of-chaos/, 'chaos'], [/steady-aim|true-strike|vow-of-enmity|guided|ambush-master|precise|zephyr|fighting-spirit/, 'aim'],
  [/reckless|rage/, 'heavy'], [/shadow-step|invis/, 'dark'], [/portent/, 'fate'],
];

/** @typedef {{way?: string, of?: string}} Lead way — что с к20 в полёте; of — чья кость отдаёт себя к20 или чья прибавка урона летит со своим рисунком */

/** Все имена одного пункта окна: ключ, команды до броска, источник вопроса. @param {any} x @returns {string[]} */
const namesOf = (x) => [x.key, ...(x.pre || []).flatMap((/** @type {any} */ p) => [p.act, p.spell, p.id]), ...(x.patch?.add || []).map((/** @type {any} */ a) => a.act), x.src?.id, x.osrc?.id].filter(Boolean).flatMap((k) => String(k).split(':'));
/** Умения одного источника называются с хвостом: кость даёт potion-of-heroism, пьют potion-of-heroism-use. @param {string[]} names @param {string} of */
const from = (names, of) => names.some((k) => k === of || k.startsWith(`${of}-`));

/** Выбранное в окне по порядку. «Снять включённое» (end:) — не усиление. @param {any} spec @returns {string[][]} */
const chosen = (spec) => [...(spec?.cmd?.add || []).map((/** @type {any} */ a) => [String(a.act)]), ...(spec?.on || []).filter((/** @type {any} */ x) => !String(x.key).startsWith('end:')).map(namesOf)];

/**
 * Чей эффект играет у броска к20. @param {any} e бросок @param {any} spec что к нему применили @param {string[]} active что уже действует на герое
 * @returns {Lead}
 */
export function leadD20(e, spec, active) {
  const plus = (e.plus || []).filter((/** @type {any} */ p) => p.d).map((/** @type {any} */ p) => String(p.of || ''));
  /** @param {string[]} names @returns {Lead | null} */
  const look = (names) => {
    const of = plus.find((/** @type {string} */ p) => p && from(names, p));
    if (of) return { of };
    const way = WAY.find(([re]) => names.some((k) => re.test(k)))?.[1];
    return way ? { way } : null;
  };
  for (const names of chosen(spec)) { const l = look(names); if (l) return l; }
  // само: сперва то, что изменило число, потом то, что просто действует
  if (e.fate) return { way: 'fate' };
  if (plus.length) return { of: plus[0] };
  for (const id of active) { const l = look([id]); if (l) return l; }
  return {};
}

/**
 * Первым до броска выбрали прибавку-число (убийца врагов): кости у неё нет, свой рисунок бьёт в лёгший кубик.
 * @param {any} spec @param {(id: string) => boolean} has есть ли у умения такой рисунок @returns {string} чей рисунок играть; пусто — ничей
 */
export const leadGift = (spec, has) => chosen(spec)[0]?.find(has) || '';

/**
 * Чья прибавка к урону летит со своим рисунком; у броска удар сам по себе играет всегда. @param {any[]} rolls броски одного нажатия @param {any} spec
 * @param {(of: string) => boolean} [once] заряд на один удар (кара-заклинание): он важнее прибавки, которая есть у каждого удара
 * @returns {(e: any) => boolean} играет ли эффект у этого броска
 */
export function leadDmg(rolls, spec, once = () => false) {
  const dmg = rolls.filter((e) => e.kind === 'dmg'), own = dmg[0]?.of, more = [...new Set(dmg.map((e) => e.of).filter((of) => of !== own))];
  if (more.length < 2) return () => true;
  const first = chosen(spec).map((names) => more.find((of) => names.includes(of))).find(Boolean) ?? more.find(once) ?? more[0];
  return (e) => e.kind !== 'dmg' || e.of === own || e.of === first;
}

/**
 * Метамагия, «Перегрузка» или вещь («Жезл адского пламени»), выбранная первой: на плитке заклинания (она в самой команде) или в окне. «Усиленное» перебрасывает лежащие кубики, у него свой рисунок в change.js.
 * @param {any} spec @param {(id: string) => boolean} has есть ли у неё рисунок @returns {string} её id или пусто
 */
export const leadMeta = (spec, has) => {
  const cast = [...(spec?.cmd?.meta || []), ...(spec?.cmd?.opts?.with || [])].find(has); if (cast) return cast;
  const first = chosen(spec)[0] || [];
  return /^(meta|with)$/.test(first[0]) && has(first[1]) ? first[1] : '';
};
