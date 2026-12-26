// «Обучение» за кнопкой «?» на портрете.
// Алексей 2026-12-26: «оставляем кнопку вопросика в правом верхнем углу портрета, и там будет обучение… не в настройках».
// Здесь только связь с листом. Окно и уроки грузятся, когда их открыли: лист от них тяжелее не становится.
import { markUsed } from './seen.js';

/**
 * @typedef {{ did: (cmd: {t: string}) => void, open: (ctx: any, own: () => void) => void, start: (l: any, topic?: any) => void, readonly busy: boolean }} Learn
 *   did — игрок что-то сделал у себя; open — открыть «Обучение» (own — справка открытой вкладки); busy — идёт урок
 * @param {HTMLElement} root корень приложения
 * @param {{ rules: any, show: (tab?: string) => any }} o show — поставить лист игрока на место; возвращает собранный лист
 * @returns {Learn}
 */
export function makeLearn(root, o) {
  let busy = false;
  const start = async (/** @type {any} */ l, /** @type {any} */ topic) => {
    const [{ runLesson }, win] = await Promise.all([import('./run.js'), import('./window.js')]);
    const tab = /** @type {HTMLElement | null} */ (root.querySelector('.sheet'))?.dataset.tab;
    const run = (/** @type {any} */ x) => {
      busy = true;
      runLesson(root, {
        rules: o.rules, lesson: x, next: win.nextOf(x, topic),
        onEnd: (n) => {
          if (n) { run(n); return; }
          busy = false;
          const sheet = o.show(tab);
          // обратно туда, откуда уходили: к списку уроков этой темы
          win.learnSheet(sheet.ctx);
          if (topic) win.topicSheet(sheet.ctx, topic);
        },
      });
    };
    run(l);
  };
  return {
    did: markUsed,
    // окно ещё грузится, а игрок нажал другое: оно опоздало и поверх нового не встаёт
    open: (ctx, own) => {
      let late = false;
      const other = () => { late = true; };
      window.addEventListener('click', other, { capture: true, once: true });
      import('./window.js').then((m) => () => m.learnSheet(ctx, own), () => own).then((show) => { window.removeEventListener('click', other, true); if (!late) show(); });
    },
    start,
    get busy() { return busy; },
  };
}
