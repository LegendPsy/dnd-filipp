// @ts-check
// «НАЗАД» ТЕЛЕФОНА И БРАУЗЕРА ЗАКРЫВАЕТ ОКНО, А НЕ ЛИСТ (ЛМ-7). Кнопка или жест «назад» андроида, стрелка браузера и Esc на
// компьютере делают одно и то же: закрывают самое верхнее, что открыто, тем же нажатием, каким его закрыл бы игрок (крестик,
// «‹ откуда пришли», мимо шторки). Незаконченное применение поэтому спрашивает, как при крестике. Окон нет — «назад»
// уходит с листа, как раньше.
//
// КАК УСТРОЕНО. Браузер отдаёт странице «назад», только если в его истории есть лишняя запись этой же страницы. Открылось
// окно — запись добавляется, по одной на каждое окно в стопке. Добавлять её можно только вслед за нажатием: записи, сделанные без
// него, Chrome на кнопке «назад» перепрыгивает. Окно закрыли крестиком — запись остаётся и ждёт следующего окна: убирать её
// нельзя, на айфоне появилась бы запись «вперёд», и свайп от правого края листал бы страницы вместо правой шторки.
// Лишние записи не заметны: окон нет, и «назад» проходит их все разом.
//
// НОВОЕ ОКНО со своим слоем встаёт в WINDOWS (сверху вниз, как лежат на экране). Проверка: tests/ui/win-back.test.js.

/** @typedef {{ sel: string, off: string[] | ((w: HTMLElement) => void), n?: (w: HTMLElement) => number }} Win
 *  sel — окно открыто; off — чем закрыть: первая видимая из кнопок или своё дело; n — сколько записей держать (нет — одну) */

/** @type {Win[]} */
const WINDOWS = [
  { sel: '.learn', off: ['.learn-x'] },
  { sel: '.card-hint:not(.is-out)', off: (w) => w.dispatchEvent(new Event('away')) },
  // «Приложение закрылось, пока шло…» закрыть нельзя, только ответить: «назад» отвечает безопасное «Продолжить»
  { sel: '.app-notice:not(.is-off)', off: ['.ask-no', '.r2-quit-stay', '.ask-yes:only-child'] },
  { sel: '.r2-quit:not([hidden])', off: ['.r2-quit-stay'] },
  // с запасом: «назад» посреди применения открывает вопрос, следующее закрывает его, а новых записей между ними не добавить
  { sel: '.r2-layer:not([hidden]):not(.is-leaving)', off: ['.tray-zone .up-line', '.r2-x', '.r2-done'], n: () => 5 },
  { sel: '.drawer-layer:not([hidden]) > .drawer:not(.is-out)', off: ['.drawer-up', '.drawer-close'], n: (w) => 1 + (w.parentElement?.querySelectorAll(':scope > .is-behind').length ?? 0) },
  { sel: '.lv-layer.is-open', off: ['.lv-x'] },
  { sel: '.side-layer.is-open:not(.is-docked)', off: ['.side-dim'] },
  { sel: '.mg-layer.is-open:not(.is-docked)', off: ['.mg-dim'] },
  { sel: '.party-layer.is-open', off: ['.party-dim'] },
  // создание героя: «назад» — та же кнопка «Назад», вопрос за вопросом; на первом её нет, и «назад» уходит в меню (ответы целы).
  // Записи с запасом: экран остаётся, а новых без нажатия не добавить
  { sel: '.mk-back:not([disabled])', off: (w) => w.click(), n: () => 5 },
];

/** @param {Element} e */
const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

/** Открытые окна, верхнее первым. @param {ParentNode} root @returns {Array<{win: Win, el: HTMLElement}>} */
const opened = (root) => WINDOWS.flatMap((win) => /** @type {HTMLElement[]} */ ([...root.querySelectorAll(win.sel)]).filter(seen).reverse().map((el) => ({ win, el })));

/** Закрыть самое верхнее окно. @param {ParentNode} [root] @returns {boolean} false — закрывать нечего */
export function closeTop(root = document) {
  const [t] = opened(root);
  if (!t) return false;
  const { off } = t.win;
  if (typeof off === 'function') off(t.el);
  else /** @type {HTMLElement | undefined} */ (off.flatMap((s) => [...t.el.querySelectorAll(s)]).find(seen))?.click();
  return true;
}

/** Сколько лишних записей под нынешней. */
const depth = () => Number(history.state?.win) || 0;

/** Включить на странице (boot.js). */
export function mountWinBack() {
  let at = depth();
  /** «Назад» оставил записи «вперёд»: их снимет следующая же добавленная. */
  let ahead = false;
  const need = () => opened(document).reduce((n, { win, el }) => n + (win.n?.(el) ?? 1), 0);
  const push = () => { history.pushState({ ...history.state, win: ++at }, ''); ahead = false; };
  const arm = () => {
    if (ahead) push();
    for (let n = need(); at < n;) push();
  };
  // окно открывается сразу за нажатием или чуть погодя (шторка едет, кубики легли, и появился вопрос), а на слабом телефоне ещё позже
  /** @type {any[]} */
  let timers = [];
  const soon = () => {
    for (const t of timers) clearTimeout(t);
    timers = [60, 300, 900, 2500].map((ms) => setTimeout(arm, ms));
  };
  // только палец и клавиша игрока: closeTop() тоже шлёт «click», а запись вслед за ним Chrome счёл бы сделанной без нажатия
  for (const t of ['click', 'pointerup', 'keyup']) addEventListener(t, (e) => { if (e.isTrusted) soon(); }, true);

  addEventListener('popstate', () => {
    const from = at;
    at = depth();
    if (at >= from) return; // «вперёд»: закрытое окно само не откроется
    ahead = true;
    // до следующего нажатия ничего не добавлять: из-за записи без нажатия Chrome перепрыгнул бы и все прежние
    for (const t of timers) clearTimeout(t);
    if (closeTop()) return;
    // окон нет: уходим со страницы, минуя свои записи; уходить некуда — встаём на первую, следующее «назад» закроет приложение
    const left = at;
    history.go(-(left + 1));
    if (left) setTimeout(() => { if (at === left) history.go(-left); }, 400);
  });
  addEventListener('pageshow', () => { at = depth(); });
}

/** Встать на первую запись этой страницы: дальше её заменят другой (создание героя → его лист). @returns {Promise<void>} */
export function toBase() {
  const n = depth();
  if (!n) return Promise.resolve();
  return new Promise((ok) => {
    const done = (/** @type {Event} */ e) => { e.stopImmediatePropagation(); removeEventListener('popstate', done, true); ok(); };
    addEventListener('popstate', done, true);
    history.go(-n);
    setTimeout(() => { removeEventListener('popstate', done, true); ok(); }, 1000);
  });
}
