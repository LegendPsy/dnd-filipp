// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/steps.js
import { q, has, tile, btnOf, shown, tab, wordsOf, now, col, SLOTS, x } from './find.js';
export const QUIET = { say: 'Запомните это место', more: () => 'Здесь написано, что на вас действует. Сейчас ничего.', at: now };
const paid = (d, n) => d.pick.split(' ')[0] || n;
export const spent = (n, more) => ({ say: (d) => `Одна клетка под «${paid(d, n)}» погасла`, more, at: SLOTS, sign: (d) => col(paid(d, n))() });
export const tap = (say, at, more, o) => ({ say, at, act: 'tap', ...(more ? { more } : {}), ...o });
export const read = (say, more, at, o) => ({ say, more, ...(at ? { at } : {}), ...o });
export const type = (say, at, text, more, ok, won) => ({ say, at, act: 'type', text, ok, ...(more ? { more } : {}), ...(won ? { won } : {}) });
export const number = (a, b, big = `Для урока хватит числа до ${b}.`) => (v) => (!/^\d+$/.test(v) || Number(v) < a ? `Впишите целое число, от ${a}.` : Number(v) > b ? big : '');
export const words = (v) => (v.length < 2 ? 'Впишите хотя бы одно слово.' : '');
export const any = (sel) => () => [...document.querySelectorAll(sel)].filter(shown);
export const shut = (say = 'Закройте окно') => tap(say, x);
const left = () => !!q('.sheet.is-side-open'), right = () => !!q('.mg-layer.is-open');
export const openLeft = (say, more) => ({ say, act: 'swipe', dir: 'right', done: left, side: 'bottom', wide: null, ...(more ? { more } : {}) });
export const shutLeft = (say, more) => ({ say, act: 'swipe', dir: 'left', done: () => !left(), wide: null, ...(more ? { more } : {}) });
export const openRight = (say, more) => ({ say, act: 'swipe', dir: 'left', done: right, side: 'bottom', desk: null, wide: { say: 'Откройте вкладку «Умения»', at: tab('Умения'), act: 'tap', ...(more ? { more } : {}) }, ...(more ? { more } : {}) });
export const shutRight = (say, more) => ({ say, act: 'swipe', dir: 'right', done: () => !right(), desk: null, wide: { say: 'Вернитесь на «Бой»', at: tab('Бой'), act: 'tap' }, ...(more ? { more } : {}) });
export const backToSheet = () => ({ ...shutRight('Шторка ждёт вас. Проведите вправо, чтобы убрать'), wide: null });
export const USE = '.drawer.is-in .use-btn';
export const open = (n, say, more) => tap(say || `Нажмите «${n}»`, tile(n), more);
export const press = (words, say, more) => tap(say || `Нажмите «${words}»`, btnOf(words), more);
export const say = (n) => has('.app-notice button, .drawer.is-in button', n);
export const FRIEND = [
    press('Выбрать, на кого'),
    tap('Лечим друга: «Другого»', say('Другого'), 'Выберете себя, и хиты прибавятся сами.', { or: () => [say('Себя')()].filter((e) => !!e) }),
];
export const OTHERS = tap('Хиты друзьям: «Только другие»', say('Только другие'), 'Были бы среди целей и вы, ваши хиты встали бы сами.');
export const toss = (say = 'Бросайте', more = '') => tap(say, () => q('.r2-foot .r3-go') || q('.drawer.is-in .r3-go'), more);
export const RES = () => (q('.r2-foot .go:not(.r3-go)') ? q('.r2-res.is-shown') : null);
export const result = (say, more) => read(say, more, RES);
export const answer = (w, say, more) => tap(say, has('.r2-step', w), more);
export const ready = (say = 'Нажмите «Готово»', more = '') => tap(say, '.r2-done', more, { done: () => !q('.r2-layer.is-open') });
const slotTile = (n) => () => ([...document.querySelectorAll('.slot-tile')]).find((e) => shown(e) && wordsOf(e).startsWith(n + ' ')) || null;
export const slot = (n, more = '') => tap(`Выберите ячейку ${n} круга`, slotTile(n), more, { or: any('.slot-tile'), name: (e) => `${roman(e)} круг` });
export const roman = (e) => { var _a; return ((_a = wordsOf(e).match(/^[IVX]+/)) === null || _a === void 0 ? void 0 : _a[0]) || ''; };
