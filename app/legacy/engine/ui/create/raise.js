// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/create/raise.js
import { mountSheet } from '../sheet.js';
import { prepSheet } from '../prep.js';
import { heroCard } from './hero-card.js';
import { el } from '../tabs/parts.js';
import { partHead } from '../heads.js';
import { needsPrep, done } from '../../create/raise.js';
export function plan(aim, lvl, now = 'выбираете сейчас') {
    const list = el('ol', 'lv-plan');
    for (let i = 1; i <= aim; i++) {
        const li = el('li', i < lvl ? 'is-done' : i === lvl ? 'is-now' : '');
        li.append(el('b', '', String(i)), el('span', '', i < lvl ? 'готово' : i === lvl ? now : i === aim ? 'последний' : 'впереди'));
        list.append(li);
    }
    return list;
}
export function mountRaise(root, o) {
    let begun = o.begun || '';
    let hero = o.hero;
    const keep = () => o.onStep(hero, begun);
    const kv = (({ getItem: () => begun || null, setItem: (_k, v) => { begun = v; keep(); } }));
    function finish() {
        var _a, _b;
        hero = done(sheet.ctx.hero, o.rules);
        if (!needsPrep(hero, o.rules)) {
            o.onDone(hero);
            return;
        }
        sheet.swap({ hero, past: [] });
        (_a = root.querySelector('.lv-layer')) === null || _a === void 0 ? void 0 : _a.classList.add('is-past');
        (_b = root.querySelector('.lv-side .lv-plan')) === null || _b === void 0 ? void 0 : _b.replaceWith(plan(o.aim, o.aim + 1));
        prepSheet(sheet.ctx, { done: () => sheet.ctx.drawer.hide(), gone: () => o.onDone(sheet.ctx.hero) });
    }
    const sheet = mountSheet(root, {
        hero, rules: o.rules, tab: 'char',
        onStep: (j) => { hero = j.hero; keep(); },
        raise: { aim: o.aim, kv, onBack: o.onBack, onMenu: o.onMenu, onDone: finish, side },
    });
    sheet.ctx.level();
    return sheet;
    function side(box, x) {
        var _a;
        box.replaceChildren(partHead('Ваш герой'), heroCard({ name: (_a = hero.who) === null || _a === void 0 ? void 0 : _a.name, sub: x.sub, sheet: x.sheet, hp: x.hp }), partHead(`Создаём героя ${o.aim} уровня`), plan(o.aim, x.lvl));
    }
}
