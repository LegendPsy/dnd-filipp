// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/window.js
import { el, btn } from '../tabs/parts.js';
import { pickRow, rowList } from '../rows.js';
import { deedBtn, softBtn } from '../buttons.js';
import { modeSwitch } from '../modes.js';
import { stepNode, stepIc } from '../steps.js';
import { lineIcon } from '../icons.js';
import { classGlyph } from '../class-signs.js';
import { partHead } from '../heads.js';
import { HELP, tabHelp } from '../tabs/help.js';
import { fightTop } from '../tabs/fight.js';
import { doorsFor, doorOf, classDoor, CLASSES, whereDone, alsoAt } from './plan.js';
import { doneSet, doneAt } from './seen.js';
const CHECK = '<path d="M6 12.8l4 4L18 8"/>';
let known = doneSet();
const passed = (l, done) => l.filter((x) => done.has(x.id)).length;
const classesOf = (ctx) => Object.keys(ctx.sheet.levels || {});
const doors = (ctx) => doorsFor(classesOf(ctx));
export function nextOf(l, t) {
    if (!t)
        return null;
    const done = doneSet(), i = t.lessons.findIndex((x) => x.id === l.id);
    return t.lessons.slice(i + 1).find((x) => !done.has(x.id)) || null;
}
function doorEl(d, done, open) {
    const all = [...new Map(d.topics.flatMap((t) => t.lessons).map((l) => [l.id, l])).values()], n = passed(all, done), b = btn('lr-door', open);
    const ic = el('span', 'lr-door-ic');
    if (d.cls)
        ic.innerHTML = classGlyph(d.cls);
    else
        ic.append(lineIcon(d.ic || ''));
    b.append(ic, el('b', '', d.n), el('span', 'lr-door-s', d.s));
    b.dataset.door = d.id;
    const run = el('span', 'lr-door-run'), bar = el('i', 'lr-door-bar');
    bar.style.setProperty('--p', String(n / all.length));
    run.append(bar, el('small', '', `${n} из ${all.length}`));
    b.append(run);
    return b;
}
const doorGrid = (list, cls = '') => { const g = el('div', 'lr-doors' + cls); g.dataset.stay = ''; g.append(...list); return g; };
export function learnSheet(ctx, own) {
    ctx.drawer.show({
        title: 'Обучение',
        body: (box) => {
            const done = doneSet();
            const all = doors(ctx).map((d) => ({ d, b: doorEl(d, done, () => doorSheet(ctx, d)) })), mine = all.filter((x) => x.d.cls).map((x) => x.b);
            if (mine.length)
                box.append(doorGrid(mine, ' is-own'));
            box.append(doorGrid(all.filter((x) => !x.d.cls).map((x) => x.b)));
            const help = el('div', 'lr-help');
            help.dataset.stay = '';
            if (own)
                help.append(softBtn('Об этой вкладке', own));
            help.append(softBtn(own ? 'О других' : 'Справка по вкладкам', () => helpList(ctx)));
            box.append(partHead('Прочитать словами', { s: true, cls: 'learn-part' }), help);
        },
    });
}
function doorSheet(ctx, d, at) {
    ctx.drawer.push({
        title: d.n, sub: d.s,
        body: (box) => {
            const done = doneSet(), way = el('div', 'lr-way');
            const first = d.topics.find((t) => t.id === at) || d.topics.find((t) => passed(t.lessons, done) < t.lessons.length) || d.topics[0];
            const show = (id) => trail(ctx, way, (d.topics.find((t) => t.id === id)));
            if (d.topics.length > 1)
                box.append(modeSwitch(d.topics.map((t) => ({ v: t.id, n: t.w })), first.id, show, { label: 'Тема', hide: true, key: 'learn' }));
            way.dataset.stay = '';
            box.append(way);
            show(first.id);
            if (d.cls && classesOf(ctx).includes(d.cls))
                box.append(softBtn('Другие классы', () => classList(ctx)));
        },
    });
}
function trail(ctx, way, t) {
    var _a;
    const done = doneSet(), at = doneAt(), was = known;
    known = done;
    const rows = [];
    const turn = (at) => rows.forEach((r, i) => {
        r.classList.toggle('is-open', i === at);
        (r.querySelector('.lr-name')).setAttribute('aria-expanded', String(i === at));
    });
    t.lessons.forEach((l, i) => {
        const ok = done.has(l.id), row = el('div', 'lr-step' + (ok ? ' is-done' : '') + (ok && !was.has(l.id) ? ' is-fresh' : ''));
        const node = stepNode({ icon: ok ? stepIc('', CHECK) : el('i', 'st-gl', String(i + 1)) }), name = btn('lr-name', () => turn(row.classList.contains('is-open') ? -1 : i));
        node.classList.toggle('is-done', ok);
        name.append(el('b', '', l.n));
        if (ok && t.door && at[l.id] && at[l.id] !== t.door)
            name.append(el('small', '', `уже прошли ${whereDone(at[l.id])}`));
        const more = el('div', 'lr-more'), inner = el('div', 'lr-more-in');
        const wide = !ok && t.cls ? alsoAt(l.id, t.cls) : '';
        inner.append(el('p', '', l.s), ...(wide ? [el('small', '', wide)] : []), ok ? softBtn('Пройти ещё раз', () => ctx.learn.start(l, t)) : deedBtn('Начать', () => ctx.learn.start(l, t)));
        more.append(inner);
        row.append(node, name, more);
        rows.push(row);
    });
    way.replaceChildren(...rows);
    const next = t.lessons.findIndex((l) => !done.has(l.id));
    if (next >= 0)
        (_a = rows[next].querySelector('.st-node')) === null || _a === void 0 ? void 0 : _a.classList.add('is-now');
    turn(next);
}
export function topicSheet(ctx, t) {
    const d = (t.door && doorOf(t.door)) || { id: t.id, n: t.n, s: t.s, topics: [{ ...t, w: t.n }] };
    doorSheet(ctx, d, t.id);
}
function classList(ctx) {
    ctx.drawer.show({
        title: 'Другие классы', sub: 'если выбираете нового героя',
        body: (box) => {
            const done = doneSet(), mine = classesOf(ctx);
            const grid = doorGrid(CLASSES.filter((c) => !mine.includes(c)).map(classDoor).map((d) => { var _a, _b, _c; return doorEl({ ...d, n: ((_c = (_b = (_a = ctx.rules.classes) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, d.cls)) === null || _c === void 0 ? void 0 : _c.n) || d.n, s: '' }, done, () => doorSheet(ctx, d)); }));
            grid.classList.add('is-small');
            box.append(grid);
        },
    });
}
function helpList(ctx) {
    ctx.drawer.show({
        title: 'Что на каждой вкладке', sub: 'справка',
        body: (box) => {
            const row = (n, open) => pickRow(n, '', open, { go: true });
            const tab = (id) => row(HELP[id].title, () => tabHelp(ctx, id));
            box.append(rowList([tab('char'), tab('talk'), row('Бой', () => fightTop(ctx).help()), tab('bag'), tab('gear'), tab('summon'), tab('party')]));
        },
    });
}
