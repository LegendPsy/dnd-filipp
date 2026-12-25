// @ts-check
// РЕЖИМ «ПРО»: ПАЛЕЦ НЕ УХОДИТ С ПЛИТКИ (набросок, Алексей 2026-12-25: «помогает быстрее пользоваться приложением, не
// стопоря его на описаниях»).
//  • Нечего решать и нечего терять (заговор, удар оружием): нажал — сделано, кубик летит сразу.
//  • Дело тратит запас или ждёт выбора: у плитки короткая карточка, в ней только выбор и кнопка. Второе нажатие по той же
//    плитке — то же, что кнопка: кулдаун пальца, а не прицеливание.
//  • Удержал плитку — открылось полное описание, как у «Новичка».
// Дела и правила те же: здесь никто ничего не считает, «Про» нажимает те же кнопки тех же карточек.
import { skill } from './skill-mode.js';

const HOLD = 420;
const TILE = '.fight .ft-card[data-tile]';

/** @type {DOMRect | null} */
let from = null;
/** Откуда летит кубик, если дело сделали прямо с плитки. */
export const proFrom = () => from;

/** @param {HTMLElement} app корень листа @param {(e: {t: string, tile?: string, n?: string}) => void} [tell] что случилось (показ считает нажатия) */
export function mountProTap(app, tell = () => {}) {
  const html = document.documentElement;
  let timer = 0, x0 = 0, y0 = 0, eat = false, pass = false;
  /** @type {DOMRect | null} плитка, чья короткая карточка открыта */
  let armed = null;
  const tileAt = (/** @type {EventTarget | null} */ t) => (t instanceof Element ? /** @type {HTMLElement | null} */ (t.closest(TILE)) : null);
  const stop = () => { clearTimeout(timer); timer = 0; };
  const open = () => /** @type {HTMLElement | null} */ (document.querySelector('.drawer.is-in, .drawer:not(.is-out)'));
  const deed = () => /** @type {HTMLButtonElement[]} */ ([...(open()?.querySelectorAll('.drawer-acts .use-btn') || [])]).filter((b) => !b.disabled);

  app.addEventListener('pointerdown', (e) => {
    stop();
    eat = false;
    const el = skill() === 'pro' ? tileAt(e.target) : null;
    if (!el) return;
    x0 = e.clientX; y0 = e.clientY;
    timer = window.setTimeout(() => {
      timer = 0;
      eat = true;
      pass = true;
      html.dataset.card = 'full';
      el.click();
      pass = false;
      tell({ t: 'read', n: el.querySelector('.ft-card-nm')?.textContent || '' });
    }, HOLD);
  }, true);
  app.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > 9) stop(); }, true);
  for (const t of ['pointerup', 'pointercancel']) app.addEventListener(t, stop, true);
  app.addEventListener('contextmenu', (e) => { if (skill() === 'pro' && tileAt(e.target)) e.preventDefault(); });

  document.addEventListener('click', (e) => {
    if (pass || skill() !== 'pro') return;
    // палец поднялся после удержания: описание уже открыто
    if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); return; }
    // второе нажатие по той же плитке (она видна под затемнением): сделать
    if (armed && open() && !(e.target instanceof Element && e.target.closest('.drawer'))) {
      const r = armed;
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        const [b] = deed();
        if (b) { e.stopPropagation(); e.preventDefault(); armed = null; html.dataset.card = 'gone'; from = r; b.click(); from = null; tell({ t: 'twice' }); return; }
      }
    }
    const el = tileAt(e.target);
    if (!el) { if (!open()) armed = null; return; }
    html.dataset.card = 'brief';
    const free = !el.querySelector('.ft-res')?.childNodes.length;
    const rect = el.getBoundingClientRect();
    armed = null;
    // после своего обработчика плитки, до отрисовки: карточка уже собрана
    el.addEventListener('click', () => {
      const go = deed();
      const asks = open()?.querySelector('.drawer-acts :is(.slot-tile, input, .tk-ask)');
      if (free && go.length === 1 && !asks && /Бросить|Использовать|Ударить|Выстрелить/.test(go[0].textContent || '')) { html.dataset.card = 'gone'; from = rect; go[0].click(); from = null; tell({ t: 'go' }); } else if (go.length) armed = rect;
    }, { once: true });
  }, true);
}
