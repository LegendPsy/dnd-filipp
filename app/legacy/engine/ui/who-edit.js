// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/who-edit.js
import { el, say } from './tabs/parts.js';
import { shrink } from './portrait.js';
import { deedBtn, softBtn } from './kit.js';
import { textField } from './fields.js';
import { facePic } from './rows.js';
export function whoEditSheet(ctx) {
    const was = ctx.hero.who || {};
    let face = was.portrait || '', name = was.name || '';
    const body = (box) => {
        const out = el('p', 'drawer-foot');
        out.setAttribute('role', 'status');
        const pic = el('div', 'we-pic');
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
            out.textContent = '';
            face = url;
            drawFace();
        });
        const drawFace = () => {
            const btns = el('div', 'we-btns');
            btns.append(softBtn(face ? 'Выбрать другую картинку' : 'Выбрать картинку', () => file.click()));
            if (face)
                btns.append(softBtn('Убрать портрет', () => { face = ''; drawFace(); }));
            pic.replaceChildren(facePic(face, name), btns, file);
            say(pic, 'Портрет стоит в шапке на каждой вкладке.');
        };
        drawFace();
        const lab = el('label', 'tk-field');
        const inp = textField({ name: 'name', max: 60, value: name });
        inp.addEventListener('input', () => { name = inp.value; if (!face)
            drawFace(); });
        lab.append(el('span', 'tk-field-n', 'Имя героя'), inp);
        const save = deedBtn('Сохранить', () => {
            const cmd = { ...(name.trim() !== (was.name || '') ? { name } : {}), ...(face !== (was.portrait || '') ? { portrait: face } : {}) };
            if (Object.keys(cmd).length) {
                const r = ctx.play({ t: 'who.set', ...cmd });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
            }
            ctx.drawer.hide();
        });
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter')
            save.click(); });
        box.append(pic, lab, out, save);
    };
    ctx.drawer.push({ title: 'Имя и портрет', body });
}
