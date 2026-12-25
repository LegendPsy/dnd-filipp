// «Обучение» в «Настройках» (Алексей 2026-12-25: функцию «?» с портрета «перенесём в настройки, в обучение»).
// Первой строкой раздел, из которого открыли настройки, ниже остальные разделы листа и режимы «Про» и «Новичок».
// Тексты прежние: help.js, у «Боя» — helpSheet в fight.js.

import { say } from './parts.js';
import { pickRow, rowList } from '../rows.js';
import { partHead } from '../heads.js';
import { HELP, tabHelp } from './help.js';
import { helpSheet } from './fight.js';

/** Разделы по порядку вкладок и о чём каждый, в несколько слов. @type {[string, string, string][]} */
export const LEARN = [
  ['char', 'Персонаж', 'числа героя и то, что с ним сейчас'],
  ['talk', 'Отыгрыш', 'роль, характер, языки, записи'],
  ['fight', 'Бой', 'ход, атаки, заклинания, хиты'],
  ['bag', 'Предметы', 'сумка, деньги, полки'],
  ['gear', 'Экипировка', 'что в руках, что надето'],
  ['summon', 'Призванные', 'лист существа, которое вы призвали'],
  ['party', 'Партия', 'соратники, казна, общие запасы'],
];

/** Про режимы. @param {any} ctx */
function skillHelp(ctx) {
  ctx.drawer.show({ title: '«Новичок» и «Про»', sub: 'справка', body: (/** @type {HTMLElement} */ box) => {
    say(box, 'Режим меняет кнопка на правом верхнем углу портрета: росток — «Новичок», корона — «Про». Правила и числа одни и те же, разница в том, сколько лист объясняет.');
    say(box, '«Новичок»: у полей «Боя» написано, что это и сколько раз за ход, а описание открывается сразу целиком.');
    say(box, '«Про»: на листе только числа и знаки, в карточке коротко самое нужное. Полный текст остаётся за «Читать целиком».');
  } });
}

/**
 * Окно «Обучение». @param {any} ctx @param {() => void} [help] справка открытой вкладки
 */
export function learnSheet(ctx, help) {
  const at = document.querySelector('.sheet')?.getAttribute('data-tab') || '';
  const row = (/** @type {[string, string, string]} */ [id, n, s]) => {
    const open = id === at && help ? help : () => (id === 'fight' ? helpSheet(ctx) : HELP[id] && tabHelp(ctx, id));
    const r = pickRow(n, s, open, { go: true });
    r.dataset.learn = id;
    return r;
  };
  ctx.drawer.show({ title: 'Обучение', body: (/** @type {HTMLElement} */ box) => {
    const here = LEARN.find((x) => x[0] === at);
    if (here) box.append(partHead('Вы сейчас здесь', { s: true }), rowList([row(here)]));
    box.append(partHead(here ? 'Остальные разделы' : 'Разделы листа', { s: true, cls: 'set-rest' }), rowList([...LEARN.filter((x) => x !== here).map(row), pickRow('«Новичок» и «Про»', 'кнопка на портрете', () => skillHelp(ctx), { go: true })]));
  } });
}
