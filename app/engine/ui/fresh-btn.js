// @ts-check
// «ОБНОВИТЬ» НА ГЛАВНОЙ: маленький знак «две стрелки по кругу» справа от входа (Алексей 2026-12-27; строка с кнопкой была с 2026-12-19:
// часто открывалась старая версия). При показе главной проверяет молча: сама скажет, только если новая версия есть или не скачалась.
// Нажали — стрелки крутятся, пока идёт проверка, и останавливаются, дойдя до конца круга; под входом ответ словами.
import { askFresh } from '../shell/fresh.js';

/** Ответ «всё свежее» виден столько, мс: дальше он только занимает место на картинке. */
const TOLD_MS = 7000;
const ARROWS = 'M20.1 10.2A8.4 8.4 0 0 0 5.6 6.6L3.4 8.9M3.4 3.9v5h5M3.9 13.8a8.4 8.4 0 0 0 14.5 3.6l2.2-2.3M20.6 20.1v-5h-5';

/** @returns {{btn: HTMLButtonElement, say: HTMLElement}} знак и слова ответа: место им даёт экран */
export function freshBtn() {
  const btn = document.createElement('button'), say = document.createElement('p');
  btn.type = 'button'; btn.className = 'fresh-b'; btn.setAttribute('aria-label', 'Обновить'); btn.dataset.press = '';
  btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${ARROWS}"/></svg>`;
  say.className = 'fresh-t'; say.setAttribute('aria-live', 'polite'); say.hidden = true;
  let busy = false, asked = false, timer = 0;
  // дело кончилось: стрелки докручивают начатый круг, а не замирают на полпути
  btn.addEventListener('animationiteration', () => { if (!busy) btn.classList.remove('is-spin'); });
  /** @param {{ state: string, text: string }} s */
  const show = (s) => {
    busy = s.state === 'checking' || s.state === 'old';
    btn.dataset.state = say.dataset.state = s.state;
    if (busy && (asked || s.state === 'old')) btn.classList.add('is-spin');
    say.textContent = s.text;
    say.hidden = !(asked || s.state === 'old' || s.state === 'failed');
    clearTimeout(timer);
    if (s.state === 'fresh') timer = window.setTimeout(() => { say.hidden = true; }, TOLD_MS);
  };
  const run = () => { askFresh(show).catch(() => show({ state: 'offline', text: 'Не вышло проверить. Нажмите на стрелки ещё раз.' })); };
  btn.addEventListener('click', () => {
    asked = true; btn.classList.add('is-spin');
    if (busy) say.hidden = false; else run();
  });
  // не было интернета, появился: проверяем сами, как и обещано словами
  window.addEventListener('online', () => { if (btn.dataset.state === 'offline') run(); });
  run();
  return { btn, say };
}
