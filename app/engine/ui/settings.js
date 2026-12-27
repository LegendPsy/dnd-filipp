// «НАСТРОЙКИ» (шестерёнка на портрете). Алексей 2026-12-26: «всё ещё продолжают добавляться всякие штучки… очень громоздко
// и грязно… какими-то разделами». Поэтому окно — двери, как в «Обучении»: «Ваш герой» (имя, портрет, сохранение, другой
// телефон), «Мастер разрешил» (gm.js), «Оформление» (dress.js), «Кубики», «Вид листа». На двери сразу написано, что сейчас выбрано: открывать её, чтобы проверить, не нужно.
//
// НОВЫЙ ВЫБОР сюда — строка в ROLLS или LOOKS: заголовок, половинки с маленьким рисунком и одна строка о том, что будет.
// Сначала спросить себя, нужен ли он здесь: выбор про одно умение живёт на карточке этого умения (как к20 дикой магии).
// Больше четырёх выборов за одной дверью — пора заводить новую дверь.
import { el } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
import { facePic, pickRow } from './rows.js';
import { lineIcon } from './icons.js';
import { doorBtn, doorGrid } from './door.js';
import { whoEditSheet } from './who-edit.js';
import { rollWay, setRollWay } from './roll-way.js';
import { diceWay, setDiceWay } from './dice-way.js';
import { sideWay, setSideWay } from './side-way.js';
import { wide, byScreen } from './wide-mode.js';
import { wayPic } from './settings-pics.js';
import { dressDoor } from './dress.js';
import { shareLink, copyCode } from './hero-link.js';
import { gmDoor } from './gm.js';

/** @typedef {import('../store/cloud.js').Limit} Limit */

/**
 * Где сохранён герой и как перенести его на другой телефон (шаг 4 доделки, 2026-12-18).
 * @typedef {Object} SaveInfo
 * @property {string} id                 код героя (он же ключ на сервере)
 * @property {() => string} link         ссылка, которая открывает героя на другом телефоне
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'refused' | 'none', limit?: Limit}} status
 * @property {() => Promise<void>} flush отправить на сервер сейчас
 * @property {() => void} [kept]         игрок забрал ссылку или код себе: больше не предлагать
 */

/**
 * Один выбор: о чём он, коротко для двери, половинки (значение, слово, что будет), что выбрано, как запомнить.
 * @typedef {{cls: string, n: string, short: string, opts: [any, string, string][], now: () => any, set: (v: any) => void}} Way
 */

/** Сервер не взял запись из-за своих пределов: что случилось и что сделать. */
const LIMIT = /** @type {Record<Limit, string>} */ ({
  many: 'Сохранено на этом устройстве. С вашего интернета сейчас слишком много записей, поэтому сервер взял паузу. Делать ничего не нужно: играйте дальше, герой уйдёт на сервер сам.',
  room: 'Сохранено на этом устройстве. На сервере сейчас мало места, поэтому копии там пока нет. Играйте дальше, но не удаляйте приложение и скажите об этом тому, кто дал вам ссылку на него.',
  big: 'Сохранено на этом устройстве, но для сервера герой слишком большой. Уменьшите портрет или сократите самые длинные записи на «Отыгрыше», и герой уйдёт на сервер.',
});
const LIMIT_SHORT = /** @type {Record<Limit, string>} */ ({ many: 'Сервер взял паузу', room: 'На сервере мало места', big: 'Герой слишком большой для сервера' });

/** Что сказать о сохранении. @param {'same' | 'waiting' | 'refused' | 'none'} st @param {boolean} [phone] false — на устройстве кончилось место @param {Limit} [limit] */
export function saveWords(st, phone = true, limit) {
  if (!phone) return 'На этом устройстве кончилось место, последние шаги держатся, только пока открыт лист. Не закрывайте его и удалите ненужных героев на главной с другой вкладки.';
  if (limit) return LIMIT[limit];
  if (st === 'same') return 'Сохранено на сервере. Если с телефоном что-то случится, герой вернётся по своей ссылке или коду: держите их не только здесь.';
  if (st === 'waiting') return 'Сохранено на этом устройстве. На сервер уйдёт само, как только появится интернет.';
  if (st === 'refused') return 'Сохранено на этом устройстве, но сервер последнюю запись не принял. Герой цел: не удаляйте приложение, закройте его и откройте снова, чтобы взять свежую версию.';
  return 'Этот герой хранится только на этом устройстве, на сервер он не уходит.';
}

/** То же одной короткой строкой, для двери. @param {'same' | 'waiting' | 'refused' | 'none'} st @param {boolean} phone @param {Limit} [limit] */
function saveShort(st, phone, limit) {
  if (!phone) return 'На устройстве нет места';
  if (limit) return LIMIT_SHORT[limit];
  return { same: 'Сохранён на сервере', waiting: 'Ждёт интернета', refused: 'Сервер не принял запись', none: 'Только на этом устройстве' }[st];
}

/** Строка о сохранении с цветной точкой. @param {SaveInfo} save @param {(st: any, phone: boolean, limit?: Limit) => string} words @param {string} cls */
function statusLine(save, words, cls) {
  const line = el('span', cls);
  const paint = () => {
    const { server: st, phone, limit } = save.status();
    line.dataset.st = phone ? st : 'waiting';
    line.replaceChildren(el('i', 'set-dot'), el('span', '', words(st, phone, limit)));
  };
  paint();
  return { line, paint };
}

/** Ждёт сети: пробуем отправить сейчас и сразу пишем, что вышло. @param {SaveInfo} save @param {{line: HTMLElement, paint: () => void}} s */
function sendNow(save, s) {
  const st = save.status().server;
  if (st === 'waiting' || st === 'refused') save.flush().catch(() => {}).finally(() => { if (s.line.isConnected) s.paint(); });
}

/** «Кубики»: как бросается кубик (Алексей 2026-12-23) и как он уходит (2026-12-25: «пускай оба будут, оба классные»). @returns {Way[]} */
const ROLLS = () => [
  { cls: 'set-roll', n: 'Бросок кубика', short: 'Бросок', now: rollWay, set: setRollWay, opts: [
    ['auto', 'Сразу результат', 'Нажали «Бросить»: кубик вылетает и падает сам.'],
    ['self', 'Бросаю сам', 'Нажали «Бросить»: кубик ложится в руку, смахните его сами.'],
  ] },
  { cls: 'set-dice', n: 'Кубики после броска', short: 'После', now: diceWay, set: setDiceWay, opts: [
    ['fade', 'Растворяются', 'Закрыли окно броска: оно быстро тает вместе с кубиками.'],
    ['run', 'Разбегаются', 'Закрыли окно броска: кубики раскатываются в разные стороны.'],
  ] },
];

/**
 * «Вид листа»: порядок бросков (Алексей 2026-12-23: «люди разделятся, кому удобнее искать») и вкладки внизу (2026-12-20:
 * «кто как хочет»; на планшете и компьютере их вида не выбирают). @param {any} ctx @returns {Way[]}
 */
const LOOKS = (ctx) => [
  { cls: 'set-side', n: byScreen('Порядок бросков в левой шторке', 'Порядок бросков', 'Порядок бросков в левой шторке'), short: 'Порядок', now: sideWay, set: setSideWay, opts: [
    ['kinds', 'По видам', 'Сначала характеристики, потом спасброски, потом навыки.'],
    ['blocks', 'Блоками', 'У каждой характеристики свой блок с её навыками.'],
  ] },
  ...(ctx.setCoins && !wide() ? [{ cls: 'set-tabs', n: 'Вкладки внизу', short: 'Вкладки', now: () => !!ctx.coins, set: (/** @type {boolean} */ v) => ctx.setCoins(v), opts: /** @type {[any, string, string][]} */ ([
    [true, 'Монетками', 'Второе нажатие переворачивает «Персонаж» на «Отыгрыш», «Предметы» на «Экипировку».'],
    [false, 'Все сразу', 'Каждый раздел своей вкладкой.'],
  ]) }] : []),
];

/** Что выбрано, строками для двери: «Бросок: сразу результат». @param {Way[]} ways */
function nowLines(ways) {
  const f = document.createDocumentFragment();
  for (const w of ways) {
    const word = (w.opts.find((o) => o[0] === w.now()) || w.opts[0])[1], row = el('span', 'set-now', `${w.short}: `);
    row.append(el('em', '', word.charAt(0).toLowerCase() + word.slice(1)));
    f.append(row);
  }
  return f;
}

/** Само окно: двери и выход в начальное меню. @param {any} ctx */
export function settingsSheet(ctx) {
  ctx.drawer.show({
    title: 'Настройки',
    body: (/** @type {HTMLElement} */ box) => {
      const who = ctx.hero.who || {};
      /** @type {SaveInfo | undefined} */ const save = ctx.save;
      const s = el('span', 'set-hero-s', save ? 'Имя, портрет, другой телефон' : 'Имя и портрет');
      if (save) {
        const st = statusLine(save, saveShort, 'set-short');
        s.append(st.line);
        sendNow(save, st);
      }
      const hero = doorBtn({ id: 'hero', ic: facePic(who.portrait, who.name || ''), n: 'Ваш герой', s }, () => heroPage(ctx));
      box.append(doorGrid([hero], ' is-own'), doorGrid([gmDoor(ctx)], ' is-own'), doorGrid([dressDoor(ctx)], ' is-own'), doorGrid([
        wayDoor(ctx, 'rolls', 'rolls', 'Кубики', ROLLS),
        wayDoor(ctx, 'look', 'about', 'Вид листа', () => LOOKS(ctx)),
      ], ' is-now'), softBtn('Выйти в начальное меню', () => ctx.home(), 'set-home'));
    },
  });
}

/** Дверь с выборами: на ней видно, что стоит сейчас, и слова меняются вместе с выбором за ней. @param {any} ctx @param {string} id @param {string} ic @param {string} n @param {() => Way[]} ways */
function wayDoor(ctx, id, ic, n, ways) {
  const sign = el('span');
  sign.append(lineIcon(ic));
  const b = doorBtn({ id, ic: sign, n, s: nowLines(ways()) }, () => ctx.drawer.push({
    title: n,
    body: (/** @type {HTMLElement} */ box) => box.append(...ways().map((w) => setBlock(w, () => b.querySelector('.lr-door-s')?.replaceChildren(nowLines(ways()))))),
  }));
  return b;
}

/** Выбор: заголовок, половинки с рисунком и строка о том, что значит выбранное. Помнит устройство. @param {Way} w @param {() => void} after */
function setBlock(w, after) {
  const wrap = el('div', 'set-way ' + w.cls), hint = el('p', 'set-say');
  const paint = () => { hint.textContent = (w.opts.find((o) => o[0] === w.now()) || w.opts[0])[2]; };
  const parts = w.opts.map(([v, n]) => {
    const t = el('span', 'set-opt');
    t.append(wayPic(w.cls, String(v)), el('span', 'mode-sw-n', n));
    return { v, n: t };
  });
  const sw = modeSwitch(parts, w.now(), (v) => {
    w.set(v);
    paint();
    after();
    // выбранный рисунок один раз показывает, что будет
    for (const p of sw.querySelectorAll('.set-pic')) p.classList.toggle('is-play', !!p.closest('.is-on'));
  }, { label: w.n, hide: true, key: w.cls });
  paint();
  wrap.append(partHead(w.n, { s: true }), sw, hint);
  return wrap;
}

/** За дверью героя: имя и портрет, где он сохранён, как открыть его на другом телефоне. @param {any} ctx */
function heroPage(ctx) {
  ctx.drawer.push({
    title: 'Ваш герой',
    body: (/** @type {HTMLElement} */ box) => {
      const who = ctx.hero.who || {};
      box.append(pickRow(who.name || 'Герой', 'имя и портрет', () => whoEditSheet(ctx), { go: true, pic: facePic(who.portrait, who.name || ''), cls: 'set-who' }));
      /** @type {SaveInfo | undefined} */ const save = ctx.save;
      if (!save) return;
      const wrap = el('div', 'set-save'), st = statusLine(save, saveWords, 'set-status');
      wrap.append(partHead('Сохранение', { s: true }), st.line);
      sendNow(save, st);
      if (save.status().server !== 'none') movePart(wrap, save);
      box.append(wrap);
    },
  });
}

/** Перенос на другой телефон: ссылка и код. @param {HTMLElement} box @param {SaveInfo} save */
function movePart(box, save) {
  const tell = (/** @type {string} */ t) => box.append(el('p', 'set-say', t));
  box.append(partHead('На другой телефон', { s: true }));
  tell('Откройте там ссылку, и герой появится со всем, что с ним было. Нужен интернет. Отправьте её себе, в заметки или сообщения: по ней герой вернётся и сюда, если пропадёт.');
  box.append(...shareLink(save));
  tell('Или наберите этот код на главной другого телефона: «Открыть героя по ссылке или коду».');
  box.append(...copyCode(save));
  tell('Играйте за раз с одного телефона. Меняли героя на двух сразу: останется тот, где играли, второй вариант сохранится на сервере, и его можно вернуть.');
}
