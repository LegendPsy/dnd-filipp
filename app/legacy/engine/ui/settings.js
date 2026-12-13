// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/settings.js
import { leanOn, setLeanOn, hasSensor, mustAsk, askSensor } from './lean-sensor.js';
export function settingsBlock() {
    const box = document.createElement('section');
    box.className = 'set';
    box.setAttribute('aria-label', 'Настройки');
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'set-row';
    row.setAttribute('role', 'switch');
    const t = document.createElement('span');
    t.className = 'set-t';
    const n = document.createElement('b');
    n.className = 'set-n';
    n.textContent = 'Катать кубик наклоном телефона';
    const s = document.createElement('span');
    s.className = 'set-s';
    s.textContent = 'Пока кубик ждёт броска, наклоняй телефон: кубик покатится по лотку. Взял кубик пальцем или нажал — наклон больше не влияет.';
    t.append(n, s);
    const sw = document.createElement('i');
    sw.className = 'set-sw';
    row.append(t, sw);
    const note = document.createElement('p');
    note.className = 'set-note';
    note.setAttribute('aria-live', 'polite');
    const paint = () => {
        const on = leanOn();
        row.setAttribute('aria-checked', String(on));
        row.classList.toggle('is-on', on);
        note.textContent = !hasSensor() ? 'На этом устройстве нет датчика наклона: кубик просто ждёт броска.' : '';
    };
    row.addEventListener('click', async () => {
        if (leanOn()) {
            setLeanOn(false);
            paint();
            return;
        }
        setLeanOn(true);
        paint();
        if (mustAsk()) {
            const ok = await askSensor();
            if (!ok)
                note.textContent = 'Телефон не дал доступ к наклону. Разреши «Движение и ориентация» в настройках Safari и включи ещё раз.';
        }
    });
    paint();
    box.append(row, note);
    return box;
}
