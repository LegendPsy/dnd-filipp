// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/path.js
import { ABILITY_NAMES, optOn } from '../format/dict.js';
import { textsOf } from './texts.js';
import { el, btn } from './tabs/parts.js';
import { settle, tray } from './picks.js';
import { tileOf, tileEl } from './tile.js';
import { descSheet, hasDesc } from './desc.js';
import { raceOf } from './origin.js';
import { deedBtn, riskBtn, softBtn } from './kit.js';
import { medal, takeWords } from './level-sign.js';
import { featRef, stepWords, optionRef } from './level-words.js';
import { levelerOf } from './level.js';
import { partHead } from './heads.js';
import { pickRow, rowList } from './rows.js';
import { sureAsk } from './ask-box.js';
import { hasTable, tableLink } from './table.js';
export function stairs(ctx) {
    const R = ctx.rules, L = levelerOf(R), hero = ctx.hero;
    const at = {};
    return hero.build.lv.map((e, i) => {
        var _a, _b, _c, _d, _e;
        const k = (at[e.cls] = (at[e.cls] || 0) + 1);
        const lvl = i + 1;
        const feats = ctx.sheet.feats.filter((f) => ((f.kind === 'class' || f.kind === 'subclass') && f.cls === e.cls && f.k === k) || (lvl > 1 && f.kind === 'race' && f.k === lvl));
        const name = (from, id) => L.nameOf(from, id) || id;
        const picks = [];
        if (e.sub && R.subclasses.has(e.sub))
            picks.push({ id: 'sub', n: ((_a = R.classes.get(e.cls)) === null || _a === void 0 ? void 0 : _a.sub.n) || '', xs: [{ id: e.sub, n: R.subclasses.get(e.sub).n, ref: 'sub:' + e.sub, spell: false }] });
        for (const [id, v] of Object.entries(e.picks || {})) {
            const c = (_b = R.choices.get(id)) === null || _b === void 0 ? void 0 : _b.c;
            if (id === 'asi' || ((_c = (v)) === null || _c === void 0 ? void 0 : _c.ab) || ((_d = (v)) === null || _d === void 0 ? void 0 : _d.feat)) {
                const x = (v);
                picks.push({ id, n: x.feat ? 'Черта' : 'Характеристики', xs: x.feat ? [{ id: x.feat, n: ((_e = R.feats.get(x.feat)) === null || _e === void 0 ? void 0 : _e.n) || x.feat, ref: 'feat:' + x.feat, spell: false }]
                        : Object.entries(x.ab || {}).map(([a, n]) => ({ id: a, n: `${ABILITY_NAMES[(a)]} +${n}`, ref: 'ab:' + a, spell: false })) });
                continue;
            }
            if (!c && id === `${e.cls}-skills`)
                picks.push({ id, n: 'Навыки', xs: [v].flat().map((x) => ({ id: x, n: name({ skills: 'any' }, x), ref: 'skill:' + x, spell: false })) });
            if (!c)
                continue;
            const ids = ([v].flat()).filter((x) => typeof x === 'string');
            if (ids.length)
                picks.push({ id, n: stepWords(({ title: c.n || '', n: ids.length, kind: 'pick', data: c })).title, xs: ids.map((x) => { var _a; return ({ id: x, n: name(c.from, x), ref: optionRef(c.from, x), spell: !!((_a = c.from) === null || _a === void 0 ? void 0 : _a.spells) }); }) });
        }
        const swaps = (e.swap || []).map((s) => { var _a; const c = (_a = R.choices.get(s.c)) === null || _a === void 0 ? void 0 : _a.c; return { from: name(c === null || c === void 0 ? void 0 : c.from, s.out), to: name(c === null || c === void 0 ? void 0 : c.from, s.in) }; });
        return { lvl, cls: e.cls, k, e, feats, picks: picks.filter((p) => p.xs.length), swaps };
    });
}
function hpText(ctx, s) {
    var _a, _b, _c;
    const die = ((_a = ctx.rules.classes.get(s.cls)) === null || _a === void 0 ? void 0 : _a.hd) || 0;
    const con = (_c = (_b = ctx.sheet.mod) === null || _b === void 0 ? void 0 : _b.con) !== null && _c !== void 0 ? _c : 0;
    const v = s.e.hp === 'max' ? die : s.e.hp === 'avg' ? die / 2 + 1 : Number(s.e.hp);
    const how = s.e.hp === 'max' ? 'вся кость' : s.e.hp === 'avg' ? 'среднее' : 'бросок';
    return `${v} (${how} к${die})${con ? ` ${con > 0 ? '+' : '−'} ${Math.abs(con)} от Телосложения` : ''}`;
}
export function pathSheet(ctx, note, o = {}) {
    const s = ctx.sheet, lv = ctx.hero.build.lv;
    const next = s.lvl + 1;
    ctx.drawer.show({
        title: 'Путь героя', sub: `${s.lvl} уровень`, now: o.now,
        body: (box) => {
            var _a;
            if (note) {
                const p = el('p', 'pt-note', note);
                p.setAttribute('role', 'status');
                box.append(p);
            }
            const who = rowList();
            const race = raceOf(ctx.rules, ctx.hero.build);
            if (race)
                who.append(pickRow(race.n, '', () => descSheet(ctx, race.ref), { side: 'Раса', go: true }));
            for (const [cls, k] of Object.entries(s.levels || {})) {
                const c = ctx.rules.classes.get(cls), sub = ctx.rules.subclasses.get((_a = s.subs) === null || _a === void 0 ? void 0 : _a[cls]);
                who.append(pickRow((c === null || c === void 0 ? void 0 : c.n) || cls, '', () => descSheet(ctx, 'cls:' + cls), { side: `${k} уровень`, go: true }));
                if (sub)
                    who.append(pickRow(sub.n, '', () => descSheet(ctx, 'sub:' + sub.id), { side: (c === null || c === void 0 ? void 0 : c.sub.n) || '', go: true }));
            }
            if (hasTable(ctx))
                who.append(tableLink(ctx));
            const h = partHead('Уровни');
            h.classList.add('pt-h');
            box.append(who, h);
            const list = el('div', 'pt');
            list.dataset.stay = '';
            for (const x of stairs(ctx).reverse())
                list.append(stairRow(ctx, x));
            box.append(list);
            const acts = el('div', 'pt-acts');
            acts.dataset.acts = '';
            const go = s.lvl < 20 ? takeWords(deedBtn('', () => ctx.level(go === null || go === void 0 ? void 0 : go.querySelector('.lv-m')), 'lv-go'), next) : null;
            if (lv.length > 1)
                acts.append(downBtn(ctx));
            if (go)
                acts.append(go);
            box.append(acts);
        },
    });
}
function downBtn(ctx) {
    const was = ctx.sheet.lvl;
    const b = riskBtn(`Отменить ${was}`, () => sureAsk(b, {
        title: `Отменить ${was} уровень?`, text: 'Всё, что он дал, уйдёт. Ваши выборы сохранятся: возьмёте уровень снова, и они уже будут стоять. Можно взять его и в другом классе.', yes: 'Отменить уровень',
        run: () => {
            var _a;
            const r = ctx.play({ t: 'level.down' });
            if (r.no) {
                pathSheet(ctx, r.no.n);
                return;
            }
            (_a = ctx.levelUndone) === null || _a === void 0 ? void 0 : _a.call(ctx);
            ctx.redraw();
            pathSheet(ctx, `${was} уровень отменён. Ваши выборы сохранены: возьмите его снова, и они уже будут стоять.${asideWords(ctx, was)}`);
        },
    }), 'pt-down');
    b.setAttribute('aria-label', `Отменить ${was} уровень`);
    return b;
}
function asideWords(ctx, lvl) {
    var _a, _b;
    const x = (((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.back) || []).find((b) => b.lvl === lvl);
    const what = [((_b = x === null || x === void 0 ? void 0 : x.parts) === null || _b === void 0 ? void 0 : _b.prep) && 'подготовленные заклинания', (x === null || x === void 0 ? void 0 : x.book) && 'переписанное в книгу', (x === null || x === void 0 ? void 0 : x.att) && 'настройка на вещи'].filter(Boolean);
    return what.length ? ` С ним вернётся и то, на что сейчас не хватает уровня: ${what.join(', ')}.` : '';
}
function canSwap(ctx, lvl) {
    if (lvl < 2)
        return false;
    const L = levelerOf(ctx.rules), p = L.past(ctx.hero, lvl), dr = p.start();
    return p.questions(dr).some((q) => q.kind === 'swap') || L.offer(p.hero, dr).length > 0;
}
function stairRow(ctx, x) {
    var _a;
    const b = btn('pt-row', () => stairSheet(ctx, x));
    b.dataset.lvl = String(x.lvl);
    if (x.lvl === ctx.sheet.lvl)
        b.classList.add('is-now');
    const m = el('span', 'pt-m');
    m.append(medal(x.lvl));
    const t = el('span', 'pt-t');
    const many = Object.keys(ctx.sheet.levels || {}).length > 1;
    const names = x.feats.map((f) => f.n).join(', ');
    const chosen = [...x.picks.flatMap((p) => p.xs.map((v) => v.n)), ...x.swaps.map((v) => `${v.from} → ${v.to}`)].join(', ');
    if (many)
        t.append(el('span', 'pt-c', `${((_a = ctx.rules.classes.get(x.cls)) === null || _a === void 0 ? void 0 : _a.n) || x.cls}, ${x.k} уровень`));
    t.append(el('b', '', names || chosen || 'Выросли хиты и числа'));
    if (names && chosen)
        t.append(el('span', '', chosen));
    b.append(m, t, el('span', 'pt-go', '›'));
    b.setAttribute('aria-label', `${x.lvl} уровень: ${[names, chosen].filter(Boolean).join('. ') || 'выросли хиты'}`);
    return b;
}
function stairSheet(ctx, x) {
    const c = ctx.rules.classes.get(x.cls);
    ctx.drawer.push({
        title: `${x.lvl} уровень`, sub: `${(c === null || c === void 0 ? void 0 : c.n) || x.cls}, ${x.k} уровень класса`,
        body: (host) => {
            var _a, _b, _c;
            const box = el('div', 'lv-page');
            host.append(box);
            if (x.feats.length) {
                const rows = rowList();
                for (const f of x.feats) {
                    const ref = featRef(f.kind === 'subclass' ? { ...f, from: ((_a = ctx.sheet.subs) === null || _a === void 0 ? void 0 : _a[x.cls]) || f.from } : f);
                    rows.append(pickRow(f.n, ((_c = textsOf(ctx.rules).feature(f.kind === 'subclass' ? { ...f, from: (_b = ctx.sheet.subs) === null || _b === void 0 ? void 0 : _b[x.cls] } : f)) === null || _c === void 0 ? void 0 : _c.s) || '', () => descSheet(ctx, ref), { go: hasDesc(ctx, ref) }));
                }
                box.append(partHead(x.feats.length > 1 ? 'Новые умения' : 'Новое умение'), rows);
            }
            const has = new Set((ctx.sheet.spells || []).map((s) => s.id));
            for (const p of x.picks) {
                const t = tray('path.' + p.id, p.xs.map((v) => {
                    const rec = v.spell ? ctx.rules.spells.get(v.id) : null;
                    return tileEl(tileOf(ctx, rec ? { kind: has.has(v.id) ? 'spell' : 'book', rec } : { kind: 'opt', id: v.id, n: v.n, gist: '' }), () => { if (hasDesc(ctx, v.ref))
                        descSheet(ctx, v.ref); }, { lit: true });
                }));
                box.append(partHead(p.n), t);
                settle(t);
            }
            if (x.swaps.length) {
                const rows = el('div', 'lv-tags');
                for (const v of x.swaps)
                    rows.append(el('p', 'lv-tag', `${v.from} → ${v.to}`));
                box.append(partHead('Заменено'), rows);
            }
            if (canSwap(ctx, x.lvl)) {
                const b = softBtn(x.swaps.length ? 'Изменить замену' : 'Заменить выбранное раньше', () => ctx.level(b, x.lvl), 'pt-swap');
                b.dataset.swapat = String(x.lvl);
                box.append(b);
            }
            box.append(partHead('Хиты'), el('p', 'lv-note', `${hpText(ctx, x)}.`));
            const top = ctx.sheet.lvl;
            if (x.lvl === top && top > 1) {
                const b = softBtn('Отдать другому классу', () => {
                    if (!optOn(ctx.hero.house, 'multi') && ctx.play({ t: 'house.set', opt: 'multi', on: true }).no)
                        return;
                    ctx.level(b, 0, '', true);
                }, 'pt-swap');
                b.dataset.recls = String(x.lvl);
                box.append(b, el('p', 'lv-note', 'Ошиблись с выбором? Отмените этот уровень и возьмите снова: прежние выборы уже будут стоять, поправите нужный.'));
            }
            else {
                box.append(el('p', 'lv-note', x.lvl > 1 || top > 1
                    ? `${x.lvl > 1 ? 'Нужен другой класс?' : 'Первый класс у героя навсегда. Нужен ещё один?'} Отдайте ему последний уровень, ${top}-й. Порядок уровней силу героя не меняет.`
                    : 'Первый класс у героя навсегда. Второй можно взять на следующем уровне.'));
                if (top > 1) {
                    const b = softBtn(`Открыть ${top} уровень`, () => stairSheet(ctx, stairs(ctx)[top - 1]), 'pt-swap');
                    b.dataset.toTop = String(top);
                    box.append(b);
                }
            }
        },
    });
}
