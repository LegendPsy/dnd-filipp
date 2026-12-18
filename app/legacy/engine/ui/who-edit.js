// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/who-edit.js
import { el, btn, say } from './tabs/parts.js';
import { shrink } from './portrait.js';
export function whoEditSheet(ctx) {
    const body = (box) => {
        const who = ctx.hero.who || {};
        const out = el('p', 'drawer-foot');
        const run = (cmd, done) => {
            const r = ctx.play({ t: 'who.set', ...cmd });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            ctx.drawer.show({ title: 'Имя и портрет', body: (b) => { body(b); (b.querySelector('.drawer-foot')).textContent = done; } });
        };
        const lab = el('label', 'tk-field we-name');
        lab.append(el('span', 'tk-field-n', 'Имя героя'));
        const inp = (el('input', 'tk-ta we-input'));
        inp.type = 'text';
        inp.name = 'name';
        inp.maxLength = 60;
        inp.autocomplete = 'off';
        inp.value = who.name || '';
        lab.append(inp);
        const saveName = btn('go', () => {
            if (inp.value.trim() === (who.name || '')) {
                out.textContent = 'Имя то же самое: впишите новое.';
                return;
            }
            run({ name: inp.value }, 'Имя записано.');
        });
        saveName.textContent = 'Записать имя';
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter')
            saveName.click(); });
        const pic = el('div', 'we-pic ch-pic');
        if (who.portrait) {
            const img = (el('img', 'ch-face'));
            img.src = who.portrait;
            img.alt = '';
            pic.append(img);
        }
        else
            pic.append(el('span', 'ch-mono', (who.name || '?').trim().charAt(0).toUpperCase()));
        const file = (el('input'));
        file.type = 'file';
        file.accept = 'image/*';
        file.hidden = true;
        file.addEventListener('change', async () => {
            var _a;
            const f = (_a = file.files) === null || _a === void 0 ? void 0 : _a[0];
            if (!f)
                return;
            const url = await shrink(f, 384);
            if (!url) {
                out.textContent = 'Эта картинка не открылась: выберите другую.';
                return;
            }
            run({ portrait: url }, 'Портрет записан.');
        });
        const pick = btn('go go-soft', () => file.click());
        pick.textContent = who.portrait ? 'Выбрать другую картинку' : 'Выбрать картинку';
        const row = el('div', 'we-row');
        row.append(pic, el('div', 'we-btns'));
        (row.lastChild).append(pick, file);
        if (who.portrait) {
            const del = btn('go go-soft', () => run({ portrait: '' }, 'Портрет убран: на его месте первая буква имени.'));
            del.textContent = 'Убрать портрет';
            (row.lastChild).append(del);
        }
        box.append(lab, saveName);
        say(box, 'Портрет стоит в шапке на каждой вкладке.');
        box.append(row, out);
    };
    ctx.drawer.push({ title: 'Имя и портрет', body });
}
