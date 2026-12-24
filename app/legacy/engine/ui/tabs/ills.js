// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/ills.js
import { el } from './parts.js';
import { deedBtn, softBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { textField } from '../fields.js';
import { workRow } from '../rows.js';
import { partHead } from '../heads.js';
import { noLine } from './fight.js';
import { cureList } from '../../core/life.js';
export function illsSheet(ctx) {
    let kind = 'poison';
    ctx.drawer.push({
        title: 'Яды и болезни', sub: 'что сейчас на герое',
        body: (box) => {
            const list = el('div', 'ills'), out = el('p', 'ft-note');
            const draw = () => {
                const all = cureList(ctx.hero.state || {}, ['poisoned', 'disease']);
                list.replaceChildren(...all.map((x) => workRow(x.n, x.id === 'disease' ? 'что она делает, скажет мастер' : 'помеха на атаки и проверки', [softBtn('Снять', () => {
                        var _a;
                        run(x.id === 'disease' ? { t: 'ill.off', n: x.by } : { t: 'cond.off', id: x.id, by: (_a = x.by) !== null && _a !== void 0 ? _a : null });
                    })])));
                if (!all.length)
                    list.append(el('p', 'drawer-text', 'Сейчас на вас нет ни яда, ни болезни.'));
            };
            const run = (cmd) => {
                const r = ctx.play(cmd);
                out.replaceChildren();
                if (r.no) {
                    noLine(ctx, out, r.no, () => { out.replaceChildren(); draw(); });
                    return false;
                }
                ctx.redraw();
                draw();
                return true;
            };
            const name = textField({ hint: 'Укус паука. Можно не писать', label: 'Название', max: 40 });
            name.enterKeyHint = 'done';
            const add = () => {
                const n = name.value.trim();
                if (run(kind === 'poison' ? { t: 'cond.on', id: 'poisoned', ...(n ? { by: n } : {}) } : { t: 'ill.on', n }))
                    name.value = '';
            };
            name.addEventListener('keydown', (e) => { if (e.key === 'Enter') {
                name.blur();
                add();
            } });
            const form = el('div', 'ills-new');
            form.dataset.stay = '';
            form.append(partHead('Записать новое', { s: true }), modeSwitch([{ v: 'poison', n: 'Яд' }, { v: 'disease', n: 'Болезнь' }], kind, (v) => { kind = v; name.placeholder = v === 'poison' ? 'Укус паука. Можно не писать' : 'Название болезни'; }, { label: 'Что', hide: true, key: 'ill' }), name, deedBtn('Записать', add), out);
            draw();
            box.append(list, form);
        },
    });
}
