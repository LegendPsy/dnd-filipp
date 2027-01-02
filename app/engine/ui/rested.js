// @ts-check
// Окно «Отдых»: дела, для которых отдых — повод (when: rest-short / rest-long; проверяет core/rested.js). Раньше после отдыха
// приложение о них молчало, а нажать их можно было когда угодно (ОЩ-83, ПМ-4). Сам отдых по-прежнему ничего не спрашивает:
// закончился, и на луне загорается знак, а дела лежат плитками наверху окна. Плитка открывает ту же карточку, что в шторке.

import { apply } from '../core/apply.js';
import { restKinds, restedFor } from '../core/rested.js';
import { el } from './tabs/parts.js';
import { tile } from './tile.js';
import { partHead } from './heads.js';
import { infoEl } from './buttons.js';
import { tray, settle } from './picks.js';
import { openPinned } from './tabs/fight.js';

/** Отказ «ответьте на вопрос» — дело можно. @param {any} ctx @param {any} a */
function can(ctx, a) {
  const no = apply(ctx.hero, { t: 'use', act: a.id }, ctx.rules).no;
  return !no || no.code === 'need';
}

/** Что стало можно после этого отдыха. @param {any} ctx @returns {any[]} действия листа */
export function restDeeds(ctx) {
  const st = ctx.hero.state || {};
  if (!st.rest || st.rest.k === 'no' || st.turn) return [];
  return ctx.sheet.acts.filter((/** @type {any} */ a) => {
    const raw = ctx.rules.acts.get(a.id)?.a;
    return raw && restKinds(raw).length && restedFor(st, raw) && !(raw.auto && st.rest.done?.includes(raw.id)) && can(ctx, a);
  });
}

/** Что делают в начале отдыха (Очаг лунного света и тени). @param {any} ctx @returns {any[]} */
const startDeeds = (ctx) => (ctx.hero.state?.turn ? [] : ctx.sheet.acts.filter((/** @type {any} */ a) => [].concat(ctx.rules.acts.get(a.id)?.a?.when ?? []).some((w) => w === 'resting') && can(ctx, a)));

/** Плитки раздела. @param {any} ctx @param {string} id @param {string} n @param {any[]} acts @param {any} [o] */
function block(ctx, id, n, acts, o = {}) {
  if (!acts.length) return null;
  const wrap = el('div', 'rest-kind rest-deeds');
  wrap.dataset.deeds = id;
  wrap.append(partHead(n, o), settle(tray(`rest.${id}`, acts.map((a) => tile(ctx, { kind: 'act', act: a }, () => { openPinned(ctx, { k: 'act', id: a.id }); })))));
  return wrap;
}

/** Разделы окна «Отдых»: что можно после отдыха (наверх) и что начинают вместе с ним. @param {any} ctx */
export const restedBlock = (ctx) => block(ctx, 'after', 'После отдыха можно', restDeeds(ctx), { sign: infoEl({ must: true, in: true }) });
/** @param {any} ctx */
export const restingBlock = (ctx) => block(ctx, 'start', 'В начале отдыха', startDeeds(ctx));
