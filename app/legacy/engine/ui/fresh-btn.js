// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/fresh-btn.js
import { askFresh } from '../shell/fresh.js';
const TOLD_MS = 7000;
const ARROWS = 'M20.1 10.2A8.4 8.4 0 0 0 5.6 6.6L3.4 8.9M3.4 3.9v5h5M3.9 13.8a8.4 8.4 0 0 0 14.5 3.6l2.2-2.3M20.6 20.1v-5h-5';
export function freshBtn() {
    const btn = document.createElement('button'), say = document.createElement('p');
    btn.type = 'button';
    btn.className = 'fresh-b';
    btn.setAttribute('aria-label', 'Обновить');
    btn.dataset.press = '';
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${ARROWS}"/></svg>`;
    say.className = 'fresh-t';
    say.setAttribute('aria-live', 'polite');
    say.hidden = true;
    let busy = false, asked = false, timer = 0;
    btn.addEventListener('animationiteration', () => { if (!busy)
        btn.classList.remove('is-spin'); });
    const show = (s) => {
        busy = s.state === 'checking' || s.state === 'old';
        btn.dataset.state = say.dataset.state = s.state;
        if (busy && (asked || s.state === 'old'))
            btn.classList.add('is-spin');
        say.textContent = s.text;
        say.hidden = !(asked || s.state === 'old' || s.state === 'failed');
        clearTimeout(timer);
        if (s.state === 'fresh')
            timer = window.setTimeout(() => { say.hidden = true; }, TOLD_MS);
    };
    const run = () => { askFresh(show).catch(() => show({ state: 'offline', text: 'Не вышло проверить. Нажмите на стрелки ещё раз.' })); };
    btn.addEventListener('click', () => {
        asked = true;
        btn.classList.add('is-spin');
        if (busy)
            say.hidden = false;
        else
            run();
    });
    window.addEventListener('online', () => { if (btn.dataset.state === 'offline')
        run(); });
    run();
    return { btn, say };
}
