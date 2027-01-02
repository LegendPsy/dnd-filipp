// «НАСТРОЙКИ» (шестерёнка на портрете). Алексей 2026-12-26: «всё ещё продолжают добавляться всякие штучки… очень громоздко
// и грязно… какими-то разделами». Поэтому окно — двери, как в «Обучении»: «Ваш герой» (имя, портрет, сохранение),
// «Правила стола» (table.js), «Мастер разрешил» (gm.js), «Оформление» (dress.js), «Кубики», «Вид листа». На двери сразу написано, что сейчас выбрано: открывать её, чтобы проверить, не нужно.
//
// НОВЫЙ ВЫБОР сюда — строка в ROLLS или LOOKS: заголовок, половинки с маленьким рисунком и одна строка о том, что будет.
// Сначала спросить себя, нужен ли он здесь: выбор про одно умение живёт на карточке этого умения (как к20 дикой магии).
// Больше четырёх выборов за одной дверью — пора заводить новую дверь.
import { el } from './tabs/parts.js';
import { deedBtn, softBtn } from './kit.js';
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
import { gmDoor } from './gm.js';
import { hasTable, tableDoor } from './table.js';

/** @typedef {import('../store/cloud.js').Limit} Limit @typedef {import('../store/cloud.js').Own} Own */

/**
 * Где сохранён герой.
 * @typedef {Object} SaveInfo
 * @property {string} id                 код героя
 * @property {() => boolean} account     вошли ли через Google
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'refused' | 'none' | 'old' | 'view', limit?: Limit, own?: Own}} status  view — открыли
 *   «Просто посмотреть»: что меняют, не сохраняется
 * @property {() => void} [play]         из просмотра в игру
 * @property {() => Promise<void>} flush отправить на сервер сейчас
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

/** Сервер не взял запись, потому что герой в аккаунте, а здесь не тот человек. */
const OWN = /** @type {Record<Own, string>} */ ({
  sign: 'Сохранено на этом устройстве. Этот герой в аккаунте Google: войдите в главном меню, и он снова будет уходить на сервер сам.',
  other: 'Сохранено на этом устройстве. Этот герой в другом аккаунте Google, поэтому на сервер ваши шаги не уходят.',
  left: 'Сохранено на этом устройстве. Аккаунт, в котором жил этот герой, удалён. Передумали? Войдите через Google снова.',
});
const OWN_SHORT = /** @type {Record<Own, string>} */ ({ sign: 'Войдите через Google', other: 'Герой другого аккаунта', left: 'Аккаунт удалён' });

/**
 * Что сказать о сохранении. @param {'same' | 'waiting' | 'refused' | 'none' | 'old' | 'view'} st @param {boolean} [phone] false — на устройстве
 *   кончилось место @param {Limit} [limit] @param {Own} [own] @param {boolean} [account] вошли через Google
 */
export function saveWords(st, phone = true, limit, own, account = false) {
  if (st === 'view') return 'Вы просто смотрите лист: изменения не сохраняются. Чтобы сохранялись, нажмите «Играю на сессии».';
  if (!phone) return 'На этом устройстве кончилось место, последние шаги держатся, только пока открыт лист. Не закрывайте его и удалите ненужных героев на главной с другой вкладки.';
  if (st === 'old') return 'Этого героя сохранила более новая версия приложения. Здесь его пока можно только смотреть: нажатия не сохраняются. Обновите приложение, и играйте дальше.';
  if (limit) return LIMIT[limit];
  if (own) return OWN[own];
  if (st === 'same') return account ? 'Сохранено в вашем аккаунте. На другом телефоне или компьютере войдите в него, и герой появится сам.' : 'Сохранено на сервере. Чтобы герой открывался и на других устройствах и не потерялся вместе с этим, войдите через Google в главном меню.';
  if (st === 'waiting') return 'Сохранено на этом устройстве. На сервер уйдёт само, как только появится интернет.';
  if (st === 'refused') return 'Сохранено на этом устройстве, но сервер последнюю запись не принял. Герой цел: не удаляйте приложение, закройте его и откройте снова, чтобы взять свежую версию.';
  return 'Этот герой хранится только на этом устройстве, на сервер он не уходит.';
}

/** То же одной короткой строкой, для двери. @param {'same' | 'waiting' | 'refused' | 'none' | 'old' | 'view'} st @param {boolean} phone @param {Limit} [limit] @param {Own} [own] @param {boolean} [account] */
function saveShort(st, phone, limit, own, account) {
  if (st === 'view') return 'Просмотр: не сохраняется';
  if (!phone) return 'На устройстве нет места';
  if (limit) return LIMIT_SHORT[limit];
  if (own) return OWN_SHORT[own];
  return { same: account ? 'Сохранён в аккаунте' : 'Сохранён на сервере', waiting: 'Ждёт интернета', refused: 'Сервер не принял запись', none: 'Только на этом устройстве', old: 'Только смотреть: обновите приложение' }[st];
}

/** Строка о сохранении с цветной точкой. @param {SaveInfo} save @param {(st: any, phone: boolean, limit?: Limit, own?: Own, account?: boolean) => string} words @param {string} cls */
function statusLine(save, words, cls) {
  const line = el('span', cls);
  const paint = () => {
    const { server: st, phone, limit, own } = save.status();
    line.dataset.st = phone && !own && st !== 'old' && st !== 'view' ? st : 'waiting';
    line.replaceChildren(el('i', 'set-dot'), el('span', '', words(st, phone, limit, own, save.account())));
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
      box.append(doorGrid([hero], ' is-own'), ...(hasTable(ctx) ? [doorGrid([tableDoor(ctx)], ' is-own')] : []), doorGrid([gmDoor(ctx)], ' is-own'), doorGrid([dressDoor(ctx)], ' is-own'), doorGrid([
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

/** За дверью героя: имя и портрет, где он сохранён. @param {any} ctx */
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
      const { play } = save;
      if (play && save.status().server === 'view') wrap.append(deedBtn('Играю на сессии', () => { ctx.drawer.hide(); play(); }, 'set-play'));
      box.append(wrap);
    },
  });
}
