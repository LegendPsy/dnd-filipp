// ИЗ ЧЕГО СОБИРАЮТ УРОК: короткие заготовки шагов. Сами уроки — first.js, fight.js, magic.js, things.js, classes.js; порядок — plan.js.
// Место на листе ищем по словам, которые видит игрок (find.js).
import { q, has, tile, btnOf, shown, tab, wordsOf, now, col, SLOTS, x } from './find.js';

/**
 * Шаг. say — что сделать, одной фразой; more — зачем, мелко; at — к чему относится (селектор или функция).
 * sign — о чём именно на этом месте слова: обведено всё место, а стрелка стоит точно у знака или строки (рамка вокруг кружка сама
 * похожа на знак). Селектор ищут внутри места, функция находит где угодно: «7 из 8» написано наверху, а обведено поле с плитками.
 * act — что делает игрок: tap (нажать at), hold (задержать на at палец), drag (перетащить at на to), swipe (провести по
 * экрану в сторону dir), type (вписать text в at); нет act — прочитать и нажать «Дальше».
 * БЫЛО И СТАЛО (Алексей 2026-12-26: «нужно заранее указать, как было, чтобы потом указать, как стало»). Шаг говорит об одном месте, и стрелка
 * стоит на нём. Меняется число, ячейка или плитка — урок сначала показывает прежнее (read на том же месте), потом новое, по шагу на каждое.
 * long — перед тем как тащить, палец задерживают. done — чем шаг кончается, если не самим нажатием; skip — шаг сейчас не нужен;
 * wide — чем заменить шаг на планшете и компьютере, где шторок нет (null — ничем); desk — то же для компьютера, если там
 * не так, как на планшете: обе шторки стоят по бокам, открывать нечего.
 *
 * СВОЙ ПУТЬ (Алексей 2026-12-26: «если хочешь, чтобы человек научился вписывать, то ура, он уже вписал, просто подкрепи»).
 * Урок учит действию, а не слову: предложенное годится, но своё годится тоже.
 *   ok(v) — вписал своё: '' — подходит, иначе короткий совет, что поправить (не «впишите именно это»); won — чем подкрепить;
 *   or — что ещё можно нажать вместо предложенного; name — как назвать выбранное.
 * Дальше урок говорит уже о сделанном: say, more и at могут быть функцией от Did — что вписано и что выбрано по-своему.
 * Просит число или вещь мастер (вид урона, навык) — своего пути нет: учим слышать мастера.
 * @typedef {{ typed: string, pick: string }} Did typed — последнее вписанное, pick — выбрано вместо предложенного (пусто — предложенное)
 * @typedef {string | ((did: Did) => string)} Say
 * @typedef {string | ((did: Did) => Element | null)} Where
 * @typedef {{ say: Say, more?: Say, ok?: (v: string) => string, won?: Say, or?: () => Element[], name?: (e: Element) => string, at?: Where, sign?: Where, to?: Where, act?: 'tap'|'hold'|'drag'|'swipe'|'type', long?: boolean, dir?: 'right'|'left', text?: string, done?: () => boolean, skip?: (did: Did) => boolean, side?: 'top'|'bottom', wide?: Step | null, desk?: Step | null }} Step
 */
/**
 * Урок. n — имя, s — о чём, can — что теперь умеет игрок (последняя строка урока); hero — класс пробного героя
 * (heroes.js, пусто — чародей), set — в каком он состоянии, before — что ядро делает до показа (бой уже идёт), tab — с какой вкладки начать; dice — что выпадет на кубиках
 * (грани → числа по порядку), чтобы слова урока совпали с экраном; use — команды ядра, по которым видно, что игрок этим
 * уже пользовался у себя (seen.js); party — учебная партия (none — её ещё нет, full — с друзьями), save — в «Настройках» есть
 * перенос на другой телефон; first — плитки, без которых урока нет: на «Бое» они стоят первыми, и на маленьком телефоне
 * тоже видны; on — где урок к месту: 'phone' телефон, 'wide' планшет и компьютер, пусто — везде.
 * @typedef {{ id: string, n: string, s: string, can: string, steps: Step[], hero?: string, set?: (h: any) => void, before?: any[], tab?: string, dice?: Record<number, number[]>, first?: string[], party?: string, save?: boolean, on?: 'phone'|'wide', byTable?: (rules: any) => Partial<Lesson> }} Lesson
 *   byTable — что в уроке иначе, когда за столом игрока эта вещь по другим правилам: урок учит тому, как играют здесь
 * Тема: cls — чей класс; door — за дверью какого класса открыта общая тема, чтобы после урока вернуться туда же.
 * @typedef {{ id: string, n: string, s: string, lessons: Lesson[], cls?: string, door?: string }} Topic
 */

/** «Как было» для строки «что на вас действует»: потом она заговорит. @type {Step} */
export const QUIET = { say: 'Запомните это место', more: () => 'Здесь написано, что на вас действует. Сейчас ничего.', at: now };
/** Какой ячейкой заплатил игрок: предложенной или своей. @param {Did} d @param {string} n предложенный круг */
const paid = (d, n) => d.pick.split(' ')[0] || n;
/** «Как стало» после траты ячейки: стрелка на потраченном круге. @param {string} n предложенный круг @param {Say} more @returns {Step} */
export const spent = (n, more) => ({ say: (d) => `Одна клетка под «${paid(d, n)}» погасла`, more, at: SLOTS, sign: (d) => col(paid(d, n))() });

/** Нажать. @param {Say} say @param {Where} at @param {Say} [more] @param {Partial<Step>} [o] @returns {Step} */
export const tap = (say, at, more, o) => ({ say, at, act: 'tap', ...(more ? { more } : {}), ...o });
/** Прочитать и нажать «Дальше». @param {Say} say @param {Say} more @param {Where} [at] @param {Partial<Step>} [o] @returns {Step} */
export const read = (say, more, at, o) => ({ say, more, ...(at ? { at } : {}), ...o });
/** Вписать: text предлагаем, своё принимаем (ok). @param {string} say @param {Where} at @param {string} text @param {string} more @param {(v: string) => string} ok @param {Say} [won] @returns {Step} */
export const type = (say, at, text, more, ok, won) => ({ say, at, act: 'type', text, ok, ...(more ? { more } : {}), ...(won ? { won } : {}) });
/** Любое целое число от a до b. @param {number} a @param {number} b @param {string} [big] что сказать, когда больше */
export const number = (a, b, big = `Для урока хватит числа до ${b}.`) => (/** @type {string} */ v) => (!/^\d+$/.test(v) || Number(v) < a ? `Впишите целое число, от ${a}.` : Number(v) > b ? big : '');
/** Любые слова, не короче двух букв. @param {string} v */
export const words = (v) => (v.length < 2 ? 'Впишите хотя бы одно слово.' : '');
/** Всё видимое по селектору: из чего игрок может выбрать своё. @param {string} sel */
export const any = (sel) => () => [...document.querySelectorAll(sel)].filter(shown);
/** Закрыть карточку. @param {string} [say] @returns {Step} */
export const shut = (say = 'Закройте окно') => tap(say, x);

const left = () => !!q('.sheet.is-side-open'), right = () => !!q('.mg-layer.is-open');
/** @param {string} say @param {string} [more] @returns {Step} */
export const openLeft = (say, more) => ({ say, act: 'swipe', dir: 'right', done: left, side: 'bottom', wide: null, ...(more ? { more } : {}) });
/** @param {string} say @param {string} [more] @returns {Step} */
export const shutLeft = (say, more) => ({ say, act: 'swipe', dir: 'left', done: () => !left(), wide: null, ...(more ? { more } : {}) });
/** @param {string} say @param {string} [more] @returns {Step} */
export const openRight = (say, more) => ({ say, act: 'swipe', dir: 'left', done: right, side: 'bottom', desk: null, wide: { say: 'Откройте вкладку «Умения»', at: tab('Умения'), act: 'tap', ...(more ? { more } : {}) }, ...(more ? { more } : {}) });
/** @param {string} say @param {string} [more] @returns {Step} */
export const shutRight = (say, more) => ({ say, act: 'swipe', dir: 'right', done: () => !right(), desk: null, wide: { say: 'Вернитесь на «Бой»', at: tab('Бой'), act: 'tap' }, ...(more ? { more } : {}) });

/** Дело сделано из правой шторки, она осталась открытой, а дальше нужен лист. На широком экране лист и так виден. @returns {Step} */
export const backToSheet = () => ({ ...shutRight('Шторка ждёт вас. Проведите вправо, чтобы убрать'), wide: null });

/** Зелёная кнопка открытой карточки. */
export const USE = '.drawer.is-in .use-btn';
/** Плитка: нажать, откроется карточка. @param {string} n @param {string} [say] @param {string} [more] */
export const open = (n, say, more) => tap(say || `Нажмите «${n}»`, tile(n), more);
/** Кнопка по словам на ней. @param {string} words @param {string} [say] @param {string} [more] */
export const press = (words, say, more) => tap(say || `Нажмите «${words}»`, btnOf(words), more);
/** Ответ в вопросе «На кого?», «Сколько потратить?». @param {string} n */
export const say = (n) => has('.app-notice button, .drawer.is-in button', n);
/** Лечение спрашивает «на кого»: урок лечит друга, можно и себя. */
export const FRIEND = [
  press('Выбрать, на кого'),
  tap('Лечим друга: «Другого»', say('Другого'), 'Выберете себя, и хиты прибавятся сами.', { or: () => [say('Себя')()].filter((e) => !!e) }),
];
/** Хиты нескольким сразу: себя среди них нет. */
export const OTHERS = tap('Хиты друзьям: «Только другие»', say('Только другие'), 'Были бы среди целей и вы, ваши хиты встали бы сами.');

// ── окно броска ──
/** «Бросить …» в окне броска или на карточке. @param {string} [say] @param {string} [more] */
export const toss = (say = 'Бросайте', more = '') => tap(say, () => q('.r2-foot .r3-go') || q('.drawer.is-in .r3-go'), more);
/** Итог броска: кубик лёг, внизу уже есть следующая кнопка. */
export const RES = () => (q('.r2-foot .go:not(.r3-go)') ? q('.r2-res.is-shown') : null);
/** @param {Say} say @param {Say} more */
export const result = (say, more) => read(say, more, RES);
/** «Попал» или «Мимо». @param {string} w @param {string} say @param {string} [more] */
export const answer = (w, say, more) => tap(say, has('.r2-step', w), more);
/** @param {string} [say] @param {string} [more] */
export const ready = (say = 'Нажмите «Готово»', more = '') => tap(say, '.r2-done', more, { done: () => !q('.r2-layer.is-open') });
/** Плитка ячейки в вопросе «чем наложить». @param {string} n римская цифра круга @returns {() => HTMLElement | null} */
const slotTile = (n) => () => /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.slot-tile')]).find((e) => shown(e) && wordsOf(e).startsWith(n + ' ')) || null;
/** Выбрать ячейку: предложенную или любую другую. @param {string} n @param {string} [more] */
export const slot = (n, more = '') => tap(`Выберите ячейку ${n} круга`, slotTile(n), more, { or: any('.slot-tile'), name: (e) => `${roman(e)} круг` });
/** Римская цифра плитки. @param {Element} e */
export const roman = (e) => wordsOf(e).match(/^[IVX]+/)?.[0] || '';
