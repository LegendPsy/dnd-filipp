// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/mark.js
import { el, useBtn, sayMarked } from './parts.js';
import { softBtn, moreBtn } from '../kit.js';
import { textField } from '../fields.js';
import { modeSwitch } from '../modes.js';
import { actsOf } from '../drawer.js';
import { descSheet } from '../desc.js';
import { flagSign, foeOf, foeName, marksNow, gainWords } from '../foe-mark.js';
import { OTHER, moveCost } from '../../core/foes.js';
import { actRec } from '../../core/ctx.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { actText } from '../../../texts/ru/describe.js';
import { noLine } from './fight.js';
import { COST_WORDS, spellGist } from '../tile.js';
export function markSwitch(ctx, a, now, set, label = 'По кому бьёте') {
    const parts = [];
    for (const m of marksNow(ctx)) {
        const id = m.opts.foe, by = gainWords(ctx, a, id);
        if (!by || parts.some((p) => p.v === id))
            continue;
        const n = foeName(foeOf(ctx, m));
        parts.push({ v: id, n: n ? n[0].toUpperCase() + n.slice(1) : 'Отмеченный', by, ic: flagSign() });
    }
    if (!parts.length)
        return null;
    parts.push({ v: OTHER, n: 'Другой', by: 'без метки' });
    return modeSwitch(parts, now, set, { label, key: 'mark' });
}
export function markSheet(ctx, m) {
    const spell = m.src === 'spell', rec = actRec(ctx.rules, m), f = foeOf(ctx, m), ref = `${spell ? 'spell' : 'act'}:${m.id}`;
    const text = spell ? spellTexts[m.id] : actText(rec || m.id);
    ctx.drawer.push({
        title: (rec === null || rec === void 0 ? void 0 : rec.n) || m.id, stay: { 'foe.name': 'имя записывается само, когда из поля ушли' }, sub: m.conc ? 'метка стоит · концентрация' : 'метка стоит',
        body: (box) => {
            var _a;
            const out = el('div', 'ft-note');
            const run = (cmd) => {
                const r = ctx.play(cmd);
                if (r.no) {
                    noLine(ctx, out, r.no, () => { ctx.redraw(); ctx.drawer.hide(); });
                    return;
                }
                ctx.ui.foe = undefined;
                ctx.redraw();
                ctx.drawer.hide();
            };
            const who = el('div', 'mark-who');
            const name = textField({ hint: 'Кто это? Можно не писать', label: 'На ком метка', value: foeName(f), max: 24 });
            name.enterKeyHint = 'done';
            name.addEventListener('change', () => { const n = name.value.trim(); ctx.play({ t: 'foe.name', foe: f.id, n: n || 'Враг' }); ctx.redraw(); });
            name.addEventListener('keydown', (e) => { if (e.key === 'Enter')
                name.blur(); });
            who.append(flagSign(), name);
            box.append(who);
            sayMarked(box, (text === null || text === void 0 ? void 0 : text.s) || (rec === null || rec === void 0 ? void 0 : rec.note) || '');
            const reward = (ctx.sheet.acts || []).find((a) => { var _a, _b; return a.when === 'kill' && ((_b = (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.ends) === m.id; });
            const gain = spell ? spellGist(ctx, rec) : '', move = moveCost(ctx.sheet, rec === null || rec === void 0 ? void 0 : rec.eff), kind = ((_a = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _a === void 0 ? void 0 : _a.foe) || {};
            sayMarked(box, [gain && /\d/.test(gain) ? `По отмеченному врагу: ${gain.replace(/^\+/, 'ещё ')}.` : '',
                move ? `Враг упал: метка переходит на другого${move === 'bonus' ? ' бонусным действием, но не раньше следующего вашего хода' : ''}${spell ? ', ячейка не тратится' : ''}${reward ? ', но тогда хиты за его смерть не возвращаются' : ''}.` : ''].filter(Boolean).join(' '));
            box.append(moreBtn(() => descSheet(ctx, ref), { away: true }));
            const bar = actsOf(box);
            if (move)
                bar.append(useBtn(() => run({ t: 'mark.move', id: m.id, foe: 'new', down: true }), { label: 'Враг упал: на другого', say: COST_WORDS[move] || '' }));
            if (reward) {
                const label = 'Враг упал: вернуть хиты', take = () => run({ t: 'use', act: reward.id });
                bar.append(move ? softBtn(label, take) : useBtn(take, { label }));
            }
            else if (kind.end === 'down' || (kind.move && !reward))
                bar.append(useBtn(() => run(kind.end === 'down' ? { t: 'foe.down', foe: f.id } : { t: 'act.end', id: m.id }), { label: 'Враг упал' }));
            else if (!spell && (ctx.sheet.acts || []).some((a) => a.id === m.id))
                bar.append(useBtn(() => run({ t: 'use', act: m.id, opts: { foe: 'new' } }), { label: 'Отметить другого' }));
            bar.append(softBtn('Снять метку', () => run(m.conc ? { t: 'conc.drop' } : { t: 'act.end', id: m.id })), out);
        },
    });
}
