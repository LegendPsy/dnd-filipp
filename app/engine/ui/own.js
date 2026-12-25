// СВОИ МЕХАНИКИ: что о них говорит плитка (показ одобрен Алексеем 2026-12-25). У механики одно окно, и вход в него один:
// полоса на «Бое», плитка там же или плитка в «Запасах». Здесь только имя и подпись плитки, без окон: этот файл читает
// tile.js, а окна сами рисуют плитки. Какое окно открыть, решает tabs/own.js.

import { CATCH, WEAR, shadeOf } from '../core/shades.js';

/** Числа знамения; нет вовсе — ещё не брошены. @param {any} ctx @returns {number[] | undefined} */
export const omens = (ctx) => ctx.hero.state?.dice?.portent;

/** Чужая тень одной строкой: поймана ли и чья. @param {any} ctx */
function shadeGist(ctx) {
  const { at, now } = shadeOf(ctx.hero);
  return at ? now?.n || (at === 'worn' ? 'облик на вас' : 'поймана') : 'пока не поймана';
}

/** Как тень названа среди действующего: умение зовётся делом («Поймать тень»), а действует сама тень. @param {any} ctx @param {string} id */
export function shadeName(ctx, id) {
  if (id !== CATCH && id !== WEAR) return '';
  const n = shadeOf(ctx.hero).now?.n;
  return (id === WEAR ? 'Чужой облик' : 'Пойманная тень') + (n ? `: ${n}` : '');
}

/** Лицо плитки: умение, которым открывается окно механики. @type {Record<string, {n: string, gist: (ctx: any) => string}>} */
const FACE = {
  // ячейка в единицы и обратно — одно дело, одно окно
  'slot-to-points': { n: 'Чародейство', gist: () => 'обмен ячеек и единиц' },
  'portent-self': { n: 'Знамение', gist: (ctx) => (omens(ctx) || []).join(' и ') || 'чисел нет' },
  // три созвездия, а не одно: «Чаша» и «Дракон» живут в том же окне
  'starry-form-archer': { n: 'Звёздная карта', gist: () => 'три созвездия' },
  'barbarian-wild-surge': { n: 'Всплеск дикости', gist: () => 'вместе с яростью' },
  // поймать, надеть, снять
  'mantle-of-whispers-capture': { n: 'Чужая тень', gist: shadeGist },
};

/** Этой плиткой открывают окно механики. @param {string} id умение */
export const isDoor = (id) => Object.hasOwn(FACE, id);

/** Плитка входа в своё окно: сколько чего осталось, рассказывает само окно. @param {any} ctx @param {any} a @returns {Partial<import('./tile.js').Tile> | null} */
export function ownTile(ctx, a) {
  const f = isDoor(a.id) ? FACE[a.id] : null;
  return f && { n: f.n, gist: f.gist(ctx), res: null, pay: [], also: [], more: [], race: undefined, spent: false };
}
