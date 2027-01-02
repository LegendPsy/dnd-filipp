// @ts-check
// Ни одного молчаливого отказа (Алексей 2026-12-19: «долгий отдых в режиме боя просто не срабатывает, не объясняя
// почему… ничего не подсказывает»). Ядро отказало (play вернул no) — игрок это видит ВСЕГДА:
//  1. обычно отказ показывает сам экран, рядом с кнопкой: noLine/fixLine (tabs/fight.js), вид «Записка»;
//  2. если экран отказ не показал (забыл, закрыл шторку), через кадр его показывает этот файл: записка шторкой
//     «Сначала вот что» с теми же словами и кнопкой туда, где это решается;
//     Так же с вопросом ядра (need): экран его не прочёл — спросит окно «Остался вопрос», и дело дойдёт до конца;
//  3. то, что мешает (идущий бой, чужой ход, 0 хитов, состояние), загорается ровной рамкой и горит, пока шаг не
//     получится. Ничего не мигает по таймеру: рамка появляется в ответ на нажатие и стоит неподвижно.
// Проверка tests/ui/refuse.test.js: нажимает всё подряд в состояниях «бой», «чужой ход», «0 хитов», «запасы пусты»
// и падает, если после отказа ядра его слов нет на экране.

import { el, scrollNear } from './tabs/parts.js';
import { noLine, askNeed } from './tabs/fight.js';

/** Что загорается: по тому, куда ведёт отказ (go), и по его коду. Ключ — слово в data-blocker листа (стили в sheet.css). */
const BLOCKER = /** @type {Record<string, string>} */ ({
  'fight.end': 'fight', fight: 'fight',
  'turn.end': 'turn', 'turn.start': 'turn',
  'hp.heal': 'hp', 'roll.death': 'hp', zero: 'hp', dead: 'hp',
  cond: 'cond', 'form.leave': 'form',
});

/**
 * Где на экране прямо сейчас видны слова отказа (не под другой деталью, не за краем): самая маленькая деталь с ними.
 * @param {HTMLElement} app @param {string} text @returns {HTMLElement|null}
 */
export function refusalAt(app, text) {
  const key = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!key) return null;
  const w = document.createTreeWalker(app, NodeFilter.SHOW_ELEMENT);
  /** @type {HTMLElement|null} */ let found = null;
  /** @type {Node|null} */ let n;
  while ((n = w.nextNode())) {
    const e = /** @type {HTMLElement} */ (n);
    if (e.children.length > 6 || !(e.textContent || '').replace(/\s+/g, ' ').includes(key)) continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const y = r.top + Math.min(r.height / 2, 12);
    if (y < 0 || y > innerHeight) continue;
    const h = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 40))), y);
    if (h && (e.contains(h) || h.contains(e))) found = e; // обход идёт вглубь: последняя найденная — самая маленькая
  }
  return found;
}

/**
 * Экран написал отказ ниже края окна (длинное окно «Отдых»): докрутить до него, иначе слова есть, а игрок их не видит.
 * @param {HTMLElement} app @param {string} text
 */
function showWords(app, text) {
  const say = String(text).trim();
  const top = [...app.querySelectorAll('.drawer-layer.is-open')].at(-1);
  for (const e of top?.querySelectorAll('.drawer-body p, .drawer-body div, .drawer-body span') || []) {
    if (!e.firstElementChild && (e.textContent || '').trim() === say) { scrollNear(e); return; }
  }
}

/**
 * Вопрос ядра, который экран пропустил: своим окном, ответ доводит дело до конца.
 * @param {import('./sheet.js').SheetCtx} ctx @param {any} no @param {any} cmd
 */
function askLost(ctx, no, cmd) {
  ctx.drawer.push({
    title: 'Остался вопрос',
    body: (/** @type {HTMLElement} */ box) => {
      // вопрос собирается до показа: тогда ответы стоят в самом окне, а не вторым окошком поверх пустого
      const ask = (/** @type {any} */ q, /** @type {any} */ c) => {
        const out = el('div', 'ft-note refuse-ask');
        askNeed(ctx, out, q, c, send);
        box.replaceChildren(out);
      };
      const send = (/** @type {any} */ c) => {
        const r = ctx.play(c);
        if (r.no?.need) { ask(r.no, c); return; }
        ctx.redraw();
        if (r.no) noLine(ctx, /** @type {HTMLElement} */ (box.firstElementChild), r.no, () => send(c));
        else if (box.isConnected) ctx.drawer.back();
      };
      ask(no, cmd);
    },
  });
}

/**
 * @param {HTMLElement} app лист (.sheet)
 * @param {import('./sheet.js').SheetCtx} ctx
 */
export function mountRefuse(app, ctx) {
  app.addEventListener('app-refused', (ev) => {
    const { no, cmd, heard } = /** @type {CustomEvent} */ (ev).detail || {};
    if (!no?.n) return;
    // need — не отказ, а вопрос («В кого превратиться?»): экран сам показывает выбор и повторяет шаг. Не прочёл вопроса
    // (пропустил, дело не сделано: ОБ-2, урон по стае зомби) — спрашиваем здесь
    if (no.need) {
      requestAnimationFrame(() => requestAnimationFrame(() => { if (heard && !heard()) askLost(ctx, no, cmd); }));
      return;
    }
    const key = BLOCKER[no.go] || BLOCKER[no.code];
    if (key) app.dataset.blocker = key;
    else delete app.dataset.blocker;
    // кадр хозяину кнопки: обычно он пишет отказ сам, рядом с ней
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const done = (/** @type {HTMLElement} */ out) => () => { out.replaceChildren(el('span', '', 'Готово. Теперь нажмите ещё раз то, что хотели.')); };
      showWords(app, no.n);
      const at = refusalAt(app, no.n);
      if (at) {
        // экран написал отказ простыми словами, а решается он в одно нажатие: под словами встаёт кнопка «что сделать»
        const plain = !at.closest('.fix') && !at.querySelector('.fix') && (at.textContent || '').trim() === String(no.n).trim() && !at.closest('button');
        if (plain) { noLine(ctx, at, no, done(at)); scrollNear(at); }
        return;
      }
      ctx.drawer.push({
        title: 'Сначала вот что',
        body: (/** @type {HTMLElement} */ box) => {
          const out = el('div', 'ft-note refuse-note');
          box.append(out);
          noLine(ctx, out, no, done(out));
        },
      });
    }));
  });
  // шаг получился — мешать больше нечему
  app.addEventListener('app-played', () => { delete app.dataset.blocker; });
}
