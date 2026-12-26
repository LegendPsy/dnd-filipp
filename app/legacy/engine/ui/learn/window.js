// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/window.js
import { say } from '../tabs/parts.js';
import { pickRow, rowList } from '../rows.js';
import { plural } from '../words.js';
import { partHead } from '../heads.js';
import { HELP, tabHelp } from '../tabs/help.js';
import { fightTop } from '../tabs/fight.js';
import { topicsFor, classTopic, lessonOf, fits, CLASSES, EASY_TO_MISS } from './plan.js';
import { doneSet, usedSet } from './seen.js';
const score = (t, done) => {
    const n = t.lessons.length, d = t.lessons.filter((l) => done.has(l.id)).length;
    return d ? `${d} из ${n}` : `${n} ` + plural(n, 'урок', 'урока', 'уроков');
};
const wordsRow = (n, open) => {
    const list = rowList([pickRow(n, 'коротко, словами', open, { go: true })]);
    list.dataset.stay = '';
    return list;
};
function untried(n) {
    const done = doneSet(), used = usedSet();
    return EASY_TO_MISS.map((id) => (lessonOf(id)))
        .filter((l) => { var _a; return fits(l) && !done.has(l.id) && !((_a = l.use) === null || _a === void 0 ? void 0 : _a.some((u) => used.has(u))); }).slice(0, n);
}
const classesOf = (ctx) => Object.keys(ctx.sheet.levels || {});
export function nextOf(l, t) {
    if (!t)
        return null;
    const done = doneSet(), i = t.lessons.findIndex((x) => x.id === l.id);
    return t.lessons.slice(i + 1).find((x) => !done.has(x.id)) || null;
}
export function learnSheet(ctx, own) {
    ctx.drawer.show({
        title: 'Обучение',
        body: (box) => {
            const done = doneSet();
            box.append(own ? wordsRow('Что на этой вкладке', own) : wordsRow('Что на каждой вкладке', () => helpList(ctx)));
            const miss = untried(3);
            if (miss.length)
                box.append(partHead('Вы ещё не пробовали', { s: true, cls: 'learn-part' }), rowList(miss.map((l) => pickRow(l.n, l.s, () => ctx.learn.start(l), { go: true }))));
            box.append(partHead('Уроки по темам', { s: true, cls: 'learn-part' }));
            say(box, 'Каждый около минуты, на настоящем листе. Герой пробный, с вашим ничего не случится.');
            const topics = topicsFor(classesOf(ctx)).map((t) => pickRow(t.n, t.s, () => topicSheet(ctx, t), { go: true, side: score(t, done) }));
            topics.push(pickRow('Другие классы', 'если выбираете нового героя', () => classList(ctx), { go: true }));
            box.append(rowList(topics));
            if (own)
                box.append(partHead('Справка', { s: true, cls: 'learn-part' }), wordsRow('Что на каждой вкладке', () => helpList(ctx)));
        },
    });
}
export function topicSheet(ctx, t) {
    ctx.drawer.push({
        title: t.n, sub: t.s,
        body: (box) => {
            const done = doneSet();
            box.append(rowList(t.lessons.map((l) => pickRow(l.n, l.s, () => ctx.learn.start(l, t), { go: true, side: done.has(l.id) ? 'пройден' : '' }))));
        },
    });
}
function classList(ctx) {
    ctx.drawer.show({
        title: 'Другие классы', sub: 'что умеет каждый',
        body: (box) => {
            const done = doneSet(), mine = classesOf(ctx);
            box.append(rowList(CLASSES.filter((c) => !mine.includes(c)).map(classTopic).map((t) => pickRow(t.n, t.s, () => topicSheet(ctx, t), { go: true, side: score(t, done) }))));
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
