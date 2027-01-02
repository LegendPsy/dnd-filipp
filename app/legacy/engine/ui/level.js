// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/level.js
import { tableLeveler } from '../create/levelup.js';
import { needsPrep } from '../create/raise.js';
import { asideEntry } from '../core/level-fit.js';
import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';
import { KEY } from '../store/local.js';
import { ABILITY_NAMES, SKILLS, optOn } from '../format/dict.js';
import { sayLines } from '../../texts/ru/describe.js';
import { textsOf } from './texts.js';
import { classHints } from '../../texts/ru/create.js';
import { el, btn, sayMarked } from './tabs/parts.js';
import { defTag } from './tabs/character.js';
import { lineIcon } from './icons.js';
import { withArt } from './sign-art.js';
import { classGlyph } from './class-signs.js';
import { optionPicker, pickList, sayCard, OUT_GROUP, OUT_SAY, setPicked, settle, tray, fitTiles } from './picks.js';
import { tileOf, tileEl, freeTile, allDmg } from './tile.js';
import { modeSwitch } from './modes.js';
import { deedBtn, softBtn, closeBtn, linkBtn } from './kit.js';
import { descSheet, hasDesc, nameTag } from './desc.js';
import { anchorNext } from './cards.js';
import { medal, takeWords } from './level-sign.js';
import { stepNode, stepSeg, stepIc, stepMark } from './steps.js';
import { takeFx, takeNext, openFx, shutFx, flyTo, nudge } from './level-fx.js';
import { gainCells, gainPower, gainTags, gainFeats, newCircle, effectChips, stepWords, optionRef } from './level-words.js';
import { signed, spellFacts, roman } from './words.js';
import { tagEl, numTile, stepNum } from './nums.js';
import { partHead, stepHead } from './heads.js';
import { pickRow, rowList } from './rows.js';
import { edgeMelt } from './melt.js';
import { sureAsk } from './ask-box.js';
import { prepSheet } from './prep.js';
export const levelerOf = (rules) => tableLeveler(rules);
const listOf = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const HEART = '<path d="M12 19.6C7.4 15.9 4.2 13 4.2 9.3c0-2.5 1.9-4.3 4.2-4.3 1.5 0 2.8.8 3.6 2.1C12.8 5.8 14.1 5 15.6 5c2.3 0 4.2 1.8 4.2 4.3 0 3.7-3.2 6.6-7.8 10.3z"/>';
function stepIcon(s, cls) {
    var _a, _b, _c, _d, _e;
    const line = (id) => stepIc(id);
    const own = (d) => stepIc('', d);
    const glyph = () => { const g = el('i', 'st-ic st-gl'); g.innerHTML = classGlyph(cls); return g; };
    if (s.kind === 'new')
        return own(HEART);
    if (s.kind === 'sub')
        return own('<path d="M12 20.5v-6M12 14.5c0-4.6-5.6-3.8-5.6-9.5M12 14.5c0-4.6 5.6-3.8 5.6-9.5M3.8 7.6 6.4 5 9 7.6M15 7.6 17.6 5l2.6 2.6"/>');
    if (s.kind === 'asi')
        return own('<path d="M5.5 12.5 12 6l6.5 6.5M5.5 19 12 12.5 18.5 19"/>');
    if (s.kind === 'swap')
        return own('<path d="M4 8.5h14.5M15 5l3.5 3.5L15 12M20 15.5H5.5M9 12l-3.5 3.5L9 19"/>');
    if (s.kind === 'pick') {
        const f = ((_b = (_a = s.q) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.from) || {};
        if (f.spells)
            return line('int');
        if (f.skills)
            return line('tab-char');
        if (f.langs)
            return line('tab-talk');
        if (f.tools)
            return line('act-use-object');
        if (f.feats || ((_e = (_d = (_c = s.q) === null || _c === void 0 ? void 0 : _c.src) === null || _d === void 0 ? void 0 : _d.owner) === null || _e === void 0 ? void 0 : _e.kind) === 'feat')
            return line('points');
    }
    return glyph();
}
export function mountLevel(app, ctx, { kv = null, id = '' } = {}) {
    const L = levelerOf(ctx.rules);
    const layer = el('div', 'lv-layer');
    layer.hidden = true;
    const win = el('section', 'lv');
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    const head = el('header', 'lv-head');
    const name = el('div', 'lv-title');
    const body = el('div', 'lv-body');
    const melt = edgeMelt(body);
    const dock = el('footer', 'lv-dock');
    win.append(head, name, body, dock);
    layer.append(win);
    const raise = ctx.raise;
    const beside = el('aside', 'lv-side');
    if (raise)
        layer.append(beside);
    app.append(layer);
    let open = false;
    let lvl = 0;
    let dr;
    let steps = [];
    let at = 'new';
    let askCls = false;
    let wish = '';
    let look = null;
    let byFeat = false;
    const kept = new Map();
    let sure = '';
    let mem = null;
    let from = null;
    let card = false;
    let busy = false;
    let past = null;
    let redo = null;
    const lowered = () => {
        const src = ctx.hero, h = apply(src, { t: 'level.down' }, ctx.rules).hero;
        return { src, hero: h, sheet: derive(h, ctx.rules), was: src.build.lv[src.build.lv.length - 1].cls };
    };
    const redoNow = () => { if (redo && redo.src !== ctx.hero && ctx.hero.build.lv.length > 1)
        redo = lowered(); return redo; };
    const key = id ? KEY.grow(id) : '';
    const hero = () => { var _a; return (past ? past.hero : ((_a = redoNow()) === null || _a === void 0 ? void 0 : _a.hero) || ctx.hero); };
    const sheetNow = () => { var _a; return ((_a = redoNow()) === null || _a === void 0 ? void 0 : _a.sheet) || ctx.sheet; };
    const need = () => hero().build.lv.length + 1;
    const saved = () => readBegun(key && kv ? kv.getItem(key) : mem, hero(), ctx.rules);
    const write = (n, v) => {
        const by = drafts(key && kv ? kv.getItem(key) : mem);
        if (v)
            by[n] = v;
        else
            delete by[n];
        mem = JSON.stringify({ by });
        try {
            if (key)
                kv === null || kv === void 0 ? void 0 : kv.setItem(key, mem);
        }
        catch (_a) { }
    };
    const save = () => { if (!past)
        write(lvl, { dr, at, ...(redo ? { redo: true } : {}), ...(askCls ? { cls: true } : {}), ...(wish ? { wish } : {}) }); };
    const undone = () => write(need(), null);
    const questions = () => (past ? past.questions(dr) : L.questions(hero(), dr));
    const hpQ = () => (questions().find((q) => q.kind === 'hp'));
    const owed = () => questions().find((q) => q.kind === 'swap' && q.need && !q.done);
    const swaps = () => questions().filter((q) => { var _a; return q.kind === 'swap' && ((_a = q.from) === null || _a === void 0 ? void 0 : _a.length); });
    function stepsNow() {
        const qs = questions();
        const out = [];
        if (past) {
            for (const q of qs)
                if (q.kind === 'pick') {
                    const w = stepWords(q);
                    out.push({ id: q.id, kind: 'pick', q, short: w.short, title: w.title, done: q.done });
                }
            out.push({ id: 'end', kind: 'end', short: 'замены', title: `Замены на ${lvl} уровне`, done: out.every((s) => s.done) && !owed() });
            return out;
        }
        if (askCls)
            out.push({ id: 'class', kind: 'class', short: 'класс', title: `Чей ${lvl} уровень?`, done: !wish });
        out.push({ id: 'new', kind: 'new', q: hpQ(), short: `что даёт ${lvl} уровень`, title: `Что даёт ${lvl} уровень`, done: hpQ().done });
        for (const q of qs) {
            if (q.kind === 'hp' || q.kind === 'plus' || q.kind === 'swap' || q.auto)
                continue;
            const plus = qs.find((x) => { var _a, _b; return x.kind === 'plus' && ((_a = x.data) === null || _a === void 0 ? void 0 : _a.id) === ((_b = q.data) === null || _b === void 0 ? void 0 : _b.id); });
            const w = stepWords(q);
            out.push({ id: q.id, kind: (q.kind), q, plus, short: w.short, title: w.title, done: !!q.done && (!plus || !!plus.done) });
        }
        if (out.length > (askCls ? 2 : 1))
            out.push({ id: 'end', kind: 'end', short: 'итог', title: `Итог: ${lvl} уровень`, done: out.every((s) => s.done) && !owed() });
        return out;
    }
    const now = () => (swapStep() || steps.find((s) => s.id === at) || steps[0]);
    const swapStep = () => {
        if (!at.startsWith('swap:'))
            return null;
        const q = questions().find((x) => x.id === at);
        return q ? { id: q.id, kind: 'swap', q, short: 'замена', title: stepWords(q).swap, done: q.done } : null;
    };
    const home = () => (past || steps.some((s) => s.id === 'end') ? 'end' : 'new');
    const ready = () => steps.every((s) => s.done);
    function go(to) {
        var _a, _b;
        const order = (x) => (x.startsWith('swap:') ? 99 : steps.findIndex((s) => s.id === x));
        const dir = Math.sign(order(to) - order(at)) || 1;
        at = to;
        sure = '';
        const s = now();
        look = s.kind === 'class' ? wish || null : s.q && s.kind !== 'new' ? listOf(answerOf(s))[0] || null : null;
        byFeat = s.kind === 'asi' && !!((_b = (_a = s.q) === null || _a === void 0 ? void 0 : _a.value) === null || _b === void 0 ? void 0 : _b.feat);
        save();
        render(dir);
    }
    const answerOf = (s) => { var _a, _b, _c, _d; return (s.kind === 'asi' ? listOf((_b = (_a = s.q) === null || _a === void 0 ? void 0 : _a.value) === null || _b === void 0 ? void 0 : _b.feat) : s.kind === 'swap' ? listOf((_d = (_c = s.q) === null || _c === void 0 ? void 0 : _c.value) === null || _d === void 0 ? void 0 : _d.in) : s.q && s.kind !== 'new' ? listOf(s.q.value) : []); };
    function put(qid, v) {
        dr = L.answer(hero(), dr, qid, v);
        steps = stepsNow();
        save();
    }
    function render(dir = 0) {
        steps = stepsNow();
        if (!at.startsWith('swap:') && !steps.some((s) => s.id === at))
            at = 'new';
        drawHead();
        drawName();
        drawBody(dir);
        drawDock();
    }
    function drawSide() {
        var _a;
        if (!raise)
            return;
        raise.side(beside, { sheet: L.after(hero(), dr) || sheetNow(), lvl, ...(dr.hp === null ? { hp: sheetNow().hp.max } : {}),
            sub: [clsName(), subName(), (_a = ctx.rules.races.get(hero().build.race)) === null || _a === void 0 ? void 0 : _a.n].filter(Boolean).join(' · ') });
    }
    let headKey = '';
    function drawHead() {
        const path = steps.filter((s) => s.kind !== 'end');
        const k = `${past ? 'past' : ''}${lvl}|${dr.cls}|${path.map((s) => s.id).join()}`;
        if (k !== headKey) {
            headKey = k;
            const x = raise ? '' : closeBtn(() => close(), 'lv-x', past ? 'Закрыть, ничего не меняя' : 'Закрыть. Выборы сохранятся');
            const way = el('nav', 'lv-way');
            way.setAttribute('aria-label', `Шаги ${lvl} уровня`);
            way.append(medal(lvl - 1, { cls: 'lv-from' }), stepSeg());
            path.forEach((s, i) => {
                const b = stepNode({ icon: stepIcon(s, dr.cls), onTap: () => { if (at !== s.id)
                        go(s.id); } });
                b.dataset.step = s.id;
                b.dataset.i = String(i + 1);
                way.append(b, stepSeg());
            });
            const to = btn('lv-to', () => { if (steps.some((s) => s.id === 'end') && at !== 'end')
                go('end'); });
            to.append(medal(lvl, { up: true }));
            way.append(to);
            head.replaceChildren(way, x);
            if (!path.length)
                return;
            const nodes = ([...way.querySelectorAll('.st-node')]);
            const w = nodes[0].offsetWidth, gap = (way.clientWidth - 38 - 48 - nodes.length * w) / (nodes.length + 1);
            way.style.setProperty('--reach', `${Math.max(3, Math.min(14, gap / 2 + 1.5))}px`);
            if (w + gap < 45)
                for (const b of nodes)
                    b.dataset.small = 'узлы стоят тесно, то же делают «Назад» и «Дальше»';
        }
        const segs = ([...head.querySelectorAll('.st-seg')]);
        segs[0].classList.add('is-on');
        path.forEach((s, i) => {
            const b = (head.querySelectorAll('.st-node')[i]);
            stepMark(b, { now: at === s.id, done: s.done });
            b.setAttribute('aria-label', `Шаг ${i + 1} из ${path.length}: ${s.short}${s.done ? ', сделан' : ''}`);
            segs[i + 1].classList.toggle('is-on', s.done);
        });
        const to = (head.querySelector('.lv-to'));
        to.classList.toggle('is-lit', ready());
        to.classList.toggle('is-now', at === 'end');
        to.setAttribute('aria-label', steps.some((s) => s.id === 'end') ? `Итог: ${lvl} уровень` : `${lvl} уровень`);
        (to).disabled = !steps.some((s) => s.id === 'end');
    }
    const clsName = () => { var _a; return ((_a = ctx.rules.classes.get(dr.cls)) === null || _a === void 0 ? void 0 : _a.n) || dr.cls; };
    const subName = () => { var _a, _b; return ((_b = ctx.rules.subclasses.get(dr.sub || ((_a = hero().build.lv.find((e) => e.cls === dr.cls && e.sub)) === null || _a === void 0 ? void 0 : _a.sub))) === null || _b === void 0 ? void 0 : _b.n) || ''; };
    function drawName() {
        var _a, _b, _c, _d, _e, _f, _g;
        const s = now();
        let p = '';
        const many = Object.keys(sheetNow().levels || {}).length > 1 || !((_a = sheetNow().levels) === null || _a === void 0 ? void 0 : _a[dr.cls]);
        if (past && s.kind === 'end')
            p = 'Уровень уже взят: хиты и прежние выборы останутся';
        else if (s.kind === 'new' || s.kind === 'end')
            p = [clsName(), subName()].filter(Boolean).join(', ') + (many ? `: ${L.nextK(hero(), dr.cls)} уровень класса` : '') + (raise ? `. Создаём героя ${raise.aim} уровня` : '');
        else if (s.kind === 'class')
            p = redo ? `Пока не возьмёте новый, уровень остаётся у класса «${(_b = ctx.rules.classes.get(redo.was)) === null || _b === void 0 ? void 0 : _b.n}»` : 'Своего класса или нового';
        else if (s.kind === 'swap')
            p = ((_d = (_c = s.q) === null || _c === void 0 ? void 0 : _c.value) === null || _d === void 0 ? void 0 : _d.out) ? `Что взять вместо «${optN((s.q), s.q.value.out)}»?` : 'Что убрать? Можно ничего не менять';
        else if (s.kind === 'sub')
            p = 'Выбор на всю игру: от него зависят умения';
        else {
            const src = (_e = s.q) === null || _e === void 0 ? void 0 : _e.src, own = (_f = src === null || src === void 0 ? void 0 : src.owner) === null || _f === void 0 ? void 0 : _f.kind;
            const ref = own === 'feat' ? `feat:${src === null || src === void 0 ? void 0 : src.id}` : [`cf:${(_g = src === null || src === void 0 ? void 0 : src.owner) === null || _g === void 0 ? void 0 : _g.id}:${src === null || src === void 0 ? void 0 : src.id}`, `opt:${src === null || src === void 0 ? void 0 : src.id}`].find((r) => hasDesc(ctx, r)) || '';
            if (src && src.n !== s.title && hasDesc(ctx, ref)) {
                p = linkBtn(`${own === 'feat' ? 'Черта ' : ref.startsWith('cf:') ? 'Умение ' : ''}«${src.n}»`, () => descSheet(ctx, ref), 'lv-src');
            }
            else
                p = [clsName(), subName()].filter(Boolean).join(', ');
        }
        name.replaceChildren(stepHead(s.title, p));
        if (raise === null || raise === void 0 ? void 0 : raise.onMenu)
            name.append(softBtn('В меню', () => { var _a; if (!busy) {
                save();
                (_a = raise.onMenu) === null || _a === void 0 ? void 0 : _a.call(raise);
            } }, 'mk-menu'));
    }
    function drawBody(dir) {
        const s = now();
        const top = dir ? 0 : body.scrollTop;
        const box = el('div', 'lv-page');
        box.dataset.kind = s.kind;
        const draw = { class: classPage, new: newPage, sub: subPage, pick: pickPage, asi: asiPage, swap: swapPage, end: endPage }[s.kind];
        draw(box, s);
        body.replaceChildren(box);
        body.scrollTop = top;
        melt();
        if (dir && typeof box.animate === 'function' && !still()) {
            box.animate([{ transform: `translateX(${dir * 22}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' });
        }
    }
    if (typeof ResizeObserver === 'function')
        new ResizeObserver(() => { if (open)
            melt(); }).observe(body);
    function cell(g) {
        const tap = g.ref && hasDesc(ctx, g.ref) ? () => descSheet(ctx, (g.ref)) : null;
        const c = numTile({ n: g.n, v: stepNum(g.from, g.to, g.up) }, tap, 'lv-cell' + (g.wide ? ' is-wide' : ''));
        c.dataset.k = g.k;
        return c;
    }
    function cells(box, g, scores) {
        const many = (sheetNow().spellcasting || []).length > 1 || g.cast.length > 1;
        const list = gainCells(ctx.rules, g, { scores, many });
        const power = gainPower(ctx.rules, g);
        const tags = gainTags(ctx.rules, g);
        const feats = scores ? gainFeats(ctx.rules, g).filter((f) => !steps.some((s) => s.title.startsWith(f.n))) : [];
        if (list.length || power.length) {
            const grid = el('div', 'lv-grid');
            const small = list.map(cell);
            const n = small.length, pairs = n === 1 ? 0 : n % 3 === 0 ? 0 : n % 3 === 1 ? 4 : 2;
            small.forEach((c, i) => c.classList.add(n === 1 ? 'is-wide' : i >= n - pairs ? 'is-half' : 'is-third'));
            grid.append(...small, ...power.map(cell));
            box.append(partHead('Станет больше'), grid);
            if (g.pb.from !== g.pb.to)
                box.append(el('p', 'lv-note', 'С бонусом мастерства растёт всё, чем вы владеете: атаки, навыки, спасброски.'));
        }
        if (tags.length || feats.length) {
            const list2 = el('div', 'lv-tags');
            if (feats.length) {
                const row = el('p', 'lv-tag is-tap');
                row.append(el('span', 'lv-tag-n', feats.length > 1 ? 'Умения' : 'Умение'));
                for (const f of feats) {
                    row.append(tagEl(f.n, f.ref, 'lv-val'));
                }
                list2.append(row);
            }
            for (const t of tags) {
                const row = el('p', 'lv-tag');
                row.append(el('span', 'lv-tag-n', t.n));
                for (const x of t.xs)
                    row.append(x.d || x.c ? defTag(x) : nameTag(x.n));
                list2.append(row);
            }
            box.append(partHead('Теперь у вас есть'), list2);
        }
    }
    function newPage(box) {
        var _a, _b, _c, _d;
        const g = L.diff(hero(), dr);
        if (!g)
            return;
        const asks = new Set(steps.map((s) => { var _a, _b; return (_b = (_a = s.q) === null || _a === void 0 ? void 0 : _a.src) === null || _b === void 0 ? void 0 : _b.id; }).filter(Boolean));
        const feats = gainFeats(ctx.rules, g, (asks));
        const sub = (_a = steps.find((s) => s.kind === 'sub')) === null || _a === void 0 ? void 0 : _a.title;
        for (const f of feats)
            if (f.n === sub)
                f.ask = true;
        if (feats.length) {
            const rows = rowList();
            for (const f of feats) {
                const r = pickRow(f.n, f.s, () => descSheet(ctx, f.ref), { cls: 'lv-feat', go: true });
                if (f.ask)
                    (_b = r.querySelector('b')) === null || _b === void 0 ? void 0 : _b.append(' ', el('i', 'lv-ask', 'выбор дальше'));
                r.dataset.feat = f.id;
                rows.append(r);
            }
            box.append(partHead(feats.length > 1 ? 'Новые умения' : 'Новое умение'), rows);
        }
        const given = g.given.filter((x) => ctx.rules.spells.has(x.id));
        if (given.length) {
            const then = { ...ctx, sheet: L.after(hero(), dr) || sheetNow() };
            const t = tray('lv.given', given.map((x) => tileEl(tileOf(then, { kind: 'spell', rec: ctx.rules.spells.get(x.id) }), () => descSheet(ctx, 'spell:' + x.id), { lit: true })));
            box.append(partHead(given.length > 1 ? 'Новые заклинания, всегда с вами' : 'Новое заклинание, всегда с вами'), t);
            settle(t);
        }
        const c = newCircle(g);
        if (c.learn) {
            const prep = (_d = (_c = L.after(hero(), dr)) === null || _c === void 0 ? void 0 : _c.spellcasting) === null || _d === void 0 ? void 0 : _d.some((x) => x.cls === dr.cls && x.prep);
            const whose = hero().build.lv.some((e) => e.cls !== dr.cls) ? `${clsName()}: открылся` : 'Открылся';
            box.append(el('p', 'lv-note is-lead', `${whose} ${roman(c.learn)} круг, ${prep ? 'эти заклинания теперь можно готовить.' : 'теперь можно брать заклинания этого круга.'}`));
        }
        if (c.slots)
            box.append(el('p', 'lv-note is-lead', `Появились ячейки ${roman(c.slots)} круга. Заклинаний такого круга ни один ваш класс пока не знает: тратьте эти ячейки на младшие, многие от этого сильнее.`));
        cells(box, g, false);
        if (!feats.length && !given.length && !box.children.length)
            box.append(el('p', 'lv-note is-lead', 'На этом уровне растут хиты.'));
        if (home() === 'new')
            wishes(box);
        if (L.nextK(hero(), dr.cls) === 1)
            box.append(el('p', 'lv-note', 'Спасброски и снаряжение даёт только первый класс героя.'));
        if (!askCls)
            box.prepend(partHead('Чей это уровень'), whoseRow());
    }
    function whoseRow() {
        const b = pickRow(`Класс: ${clsName()}`, optOn(hero().house, 'multi') ? 'Можно взять уровень в другом классе' : 'Можно взять другой класс, если мастер разрешает', toClasses, { cls: 'lv-whose', side: 'Сменить', go: true });
        b.dataset.allow = 'multi';
        return rowList([b]);
    }
    function toClasses() {
        if (!optOn(hero().house, 'multi')) {
            if (ctx.play({ t: 'house.set', opt: 'multi', on: true }).no)
                return;
            ctx.redraw();
        }
        askCls = true;
        steps = stepsNow();
        go('class');
    }
    function classPage(box) {
        const opts = L.classes(hero());
        const own = (o) => hero().build.lv.some((e) => e.cls === o.id);
        const list = opts.filter((o) => own(o) || opts.off !== 'rule');
        const picks = list.map((o) => {
            const mine = own(o);
            const gist = mine ? `${Number(o.v) - 1} → ${o.v} уровень` : o.lack || (classHints[(o.id)] || '');
            const b = tileEl(tileOf(ctx, { kind: 'opt', id: o.id, n: o.n, gist }), () => pickClass(o), { lit: true });
            b.dataset.id = o.id;
            setPicked(b, !wish && dr.cls === o.id);
            return { el: b, n: o.n, g: mine ? 'own' : 'new' };
        });
        box.append(pickList('lv.cls', picks, { groups: [
                { key: 'own', title: picks.filter((x) => x.g === 'own').length > 1 ? 'Ваши классы' : 'Ваш класс', bare: true },
                { key: 'new', title: 'Другой класс', bare: true },
            ] }));
        if (opts.off === 'rule') {
            const b = linkBtn('Мастер разрешает второй класс? Выбрать', toClasses, 'lv-link');
            b.dataset.allow = 'multi';
            box.append(b);
        }
    }
    function turnTo(cls) {
        wish = '';
        if (cls !== dr.cls) {
            kept.set(dr.cls, dr);
            dr = draft(cls, kept.get(cls));
        }
        steps = stepsNow();
    }
    function pickClass(o) {
        look = o.id;
        turnTo(o.id);
        save();
        mark(body, [o.id]);
        drawHead();
        drawDock();
    }
    const allowed = () => { var _a; return ((_a = L.classes(hero()).find((o) => o.id === dr.cls)) === null || _a === void 0 ? void 0 : _a.gm) !== 'may' || !ctx.play({ t: 'gm.set', k: 'cls', id: dr.cls, v: 1 }).no; };
    function classDock() {
        var _a, _b;
        const opts = L.classes(hero());
        const o = opts.find((x) => x.id === look) || opts.find((x) => x.id === dr.cls);
        if (!o)
            return;
        const ref = 'cls:' + o.id;
        const onTap = hasDesc(ctx, ref) ? () => descSheet(ctx, ref) : null;
        if (!takes(o)) {
            dock.append(sayCard({ n: o.n, s: o.why, onTap }));
            return;
        }
        const feats = (((_a = L.diff(hero(), o.id === dr.cls ? dr : L.start(hero(), o.id))) === null || _a === void 0 ? void 0 : _a.feats) || []).map((f) => f.n);
        dock.append(sayCard({ n: o.n, facts: `${o.v} уровень класса · кость хитов к${ctx.rules.classes.get(o.id).hd}`,
            s: feats.length ? `Даст: ${feats.join(', ')}.` : 'Растут числа, новых умений нет.', onTap }));
        if (o.gm === 'may')
            dock.append(el('p', 'lv-note', `${(_b = o.why) === null || _b === void 0 ? void 0 : _b.replace(/^Нужно:/, 'По книге нужно:')} Мастер разрешил? Тогда берите.`));
    }
    function textOf(q, oid) {
        var _a, _b;
        const f = ((_a = q.data) === null || _a === void 0 ? void 0 : _a.from) || {};
        if (q.kind === 'sub') {
            const r = ctx.rules.subclasses.get(oid);
            const W = textsOf(ctx.rules);
            return W.feature({ id: oid, cls: r === null || r === void 0 ? void 0 : r.cls }) || W.pick('sub', { id: oid });
        }
        if (f.spells)
            return textsOf(ctx.rules).spell(oid);
        if (q.kind === 'asi' || f.feats)
            return textsOf(ctx.rules).feature({ id: oid, kind: 'feat' });
        return textsOf(ctx.rules).pick(((_b = q.data) === null || _b === void 0 ? void 0 : _b.id) || q.id, { id: oid }, f);
    }
    const refOf = (q, oid) => { var _a; return (q.kind === 'sub' ? 'sub:' + oid : q.kind === 'asi' ? 'feat:' + oid : optionRef((_a = q.data) === null || _a === void 0 ? void 0 : _a.from, oid)); };
    function read(q, oid) {
        const ref = refOf(q, oid);
        const t = textOf(q, oid);
        if (q.kind === 'sub') {
            subSheet(oid);
            return;
        }
        if (!(t === null || t === void 0 ? void 0 : t.f) && hasDesc(ctx, ref)) {
            descSheet(ctx, ref);
            return;
        }
        if (hasDesc(ctx, ref) && !ref.startsWith('opt:')) {
            descSheet(ctx, ref);
            return;
        }
        if (t)
            ctx.drawer.show({ title: optN(q, oid), sub: q.title, body: (x) => { for (const line of sayLines(t))
                    sayMarked(x, line); } });
    }
    const optN = (q, oid) => { var _a, _b; return (q.kind === 'sub' ? (_a = ctx.rules.subclasses.get(oid)) === null || _a === void 0 ? void 0 : _a.n : L.nameOf(q.kind === 'asi' ? { feats: 'any' } : (_b = q.data) === null || _b === void 0 ? void 0 : _b.from, oid)) || oid; };
    function withText(q, o) {
        var _a, _b, _c, _d, _e, _f;
        const f = ((_a = q.data) === null || _a === void 0 ? void 0 : _a.from) || {};
        const sh = L.before(hero());
        if (f.spells)
            return o;
        if (f.skills && o.ok)
            return { ...o, why: `${ABILITY_NAMES[((_b = SKILLS[o.id]) === null || _b === void 0 ? void 0 : _b.ab)]}: ${signed(sh.skills[o.id].v)} → ${signed(sh.skills[o.id].v + sh.pb)}` };
        const exp = (_e = (_d = (_c = f.opts) === null || _c === void 0 ? void 0 : _c.find((x) => x.id === o.id)) === null || _d === void 0 ? void 0 : _d.mods) === null || _e === void 0 ? void 0 : _e.map((m) => { var _a; return (_a = /^skill\.exp\.([a-z]+)$/.exec(m.k)) === null || _a === void 0 ? void 0 : _a[1]; }).find(Boolean);
        if (exp && o.ok)
            return { ...o, why: `${signed(sh.skills[exp].v)} → ${signed(sh.skills[exp].v + sh.pb)}` };
        if (f.langs || f.tools || f.dmg)
            return o;
        return { ...o, s: (_f = textOf(q, o.id)) === null || _f === void 0 ? void 0 : _f.s };
    }
    function chosenTile(q, oid, tap) {
        var _a, _b;
        const rec = ((_b = (_a = q.data) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b.spells) ? ctx.rules.spells.get(oid) : null;
        const tile = tileOf(ctx, rec ? { kind: 'book', rec } : { kind: 'opt', id: oid, n: optN(q, oid), gist: '' });
        const t = tileEl(allDmg([oid]) && !rec ? { ...tile, dmg: oid } : tile, tap, { lit: true, cls: 'lv-got' });
        t.dataset.id = oid;
        return t;
    }
    function take(s, oid) {
        const q = (s.q);
        const have = answerOf(s);
        const n = s.kind === 'pick' ? q.n : 1;
        look = oid;
        if (have.includes(oid) && s.kind === 'pick' && n > 1)
            return give(s, oid);
        if (!have.includes(oid)) {
            if (n > 1 && have.length >= n) {
                drawDock('Все места заняты. Нажмите на выбранное здесь, чтобы освободить место.');
                nudge(dock.querySelector('.lv-slots'));
                return have;
            }
            const next = n > 1 ? [...have, oid] : oid;
            put(q.id, s.kind === 'asi' ? { feat: oid } : next);
            fly(oid, n > 1 ? have.length : 0);
        }
        else
            drawDock();
        return answerOf(now());
    }
    function give(s, oid) {
        const q = (s.q);
        const left = answerOf(s).filter((x) => x !== oid);
        put(q.id, left.length ? left : null);
        look = left[0] || null;
        drawHead();
        drawDock();
        return left;
    }
    function fly(oid, i) {
        const src = (body.querySelector(`[data-id="${CSS.escape(oid)}"]`));
        drawHead();
        drawDock();
        const slot = (dock.querySelectorAll('.lv-slots > *')[i] || null);
        if (src && slot && !still())
            flyTo(layer, src, slot);
    }
    const outOf = (q, what) => L.outside(hero(), dr, q.id, what).map((o) => ({ ...o, out: true }));
    function pickPage(box, s) {
        var _a, _b;
        const q = (s.q);
        const opts = [...q.options, ...outOf(q)].map((o) => withText(q, o));
        const spells = !!((_b = (_a = q.data) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b.spells);
        if (!opts.some((o) => o.ok)) {
            box.append(el('p', 'lv-note is-lead', q.ofBook ? 'Выбирают из своей книги, а подходящих заклинаний в ней пока нет.' : 'Подходящих вариантов нет.'));
            const bookStep = steps.find((x) => { var _a, _b, _c; return x.id !== s.id && ((_c = (_b = (_a = x.q) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.from) === null || _c === void 0 ? void 0 : _c.spells) && x.kind === 'pick'; });
            if (q.ofBook && bookStep) {
                box.append(softBtn(`Сначала: ${bookStep.short} в книгу`, () => go(bookStep.id), 'lv-fix'));
            }
            return;
        }
        const pk = optionPicker(ctx, 'lv.' + q.id, opts, answerOf(s), (oid) => { const r = take(now(), oid); mark(pk, r); }, { high: spells });
        if (q.about)
            box.append(el('p', 'lv-note is-lead', q.about));
        if (spells)
            jumps(box, pk);
        box.append(pk);
    }
    const mark = (root, ids) => { for (const b of (root.querySelectorAll('[data-id]')))
        setPicked(b, ids.includes(b.dataset.id || '')); };
    function jumps(box, pk) {
        const secs = ([...pk.querySelectorAll('.pk-sec')]).filter((x) => /^\d$/.test(x.dataset.sec || ''));
        const find = (pk.querySelector('.fld-find'));
        if (!find || secs.length < 2)
            return;
        const inp = (find.querySelector('input'));
        const row = el('div', 'lv-jump');
        const rail = el('div', 'lv-jump-rail');
        const sw = modeSwitch(secs.map((x) => { const c = Number(x.dataset.sec); return { v: c, n: c ? roman(c) : '0', data: { word: c ? `${roman(c)} круг` : 'Заговоры' } }; }), Number(secs[0].dataset.sec), (c) => {
            const x = secs.find((y) => Number(y.dataset.sec) === c);
            if (x)
                body.scrollTo({ top: x.offsetTop - row.offsetHeight + 2, behavior: still() ? 'auto' : 'smooth' });
        }, { label: 'К какому кругу перейти', hide: true, again: true, key: 'jump', cols: secs.length });
        for (const b of (sw.querySelectorAll('.mode-sw-b')))
            b.setAttribute('aria-label', b.dataset.word || '');
        sw.style.setProperty('--many', String(secs.length));
        rail.append(sw);
        const edge = () => {
            rail.classList.toggle('is-long', rail.scrollWidth > rail.clientWidth + 1);
            rail.classList.toggle('is-end', rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 2);
        };
        rail.addEventListener('scroll', edge, { passive: true });
        requestAnimationFrame(edge);
        const look = btn('lv-jump-q', () => {
            const on = !row.classList.contains('is-find');
            row.classList.toggle('is-find', on);
            look.setAttribute('aria-label', on ? 'Закрыть поиск' : 'Найти по названию');
            if (on) {
                inp.focus();
                return;
            }
            inp.value = '';
            inp.dispatchEvent(new Event('input'));
        });
        look.setAttribute('aria-label', 'Найти по названию');
        const face = el('span');
        face.append(lineIcon('act-search', 'lv-ic'));
        look.append(face);
        row.append(rail, find, look);
        box.append(row);
    }
    function subPage(box, s) {
        const q = (s.q);
        const extra = outOf(q);
        const picks = [...q.options, ...extra].map((o) => {
            var _a;
            const b = pickRow(o.n, ((_a = textOf(q, o.id)) === null || _a === void 0 ? void 0 : _a.s) || '', () => { take(now(), o.id); mark(box, answerOf(now())); });
            b.dataset.id = o.id;
            setPicked(b, q.value === o.id);
            return { el: b, n: o.n, g: o.out ? OUT_GROUP.key : '' };
        });
        box.append(pickList('lv.sub', picks, { rows: true, find: false, groups: [{ key: '' }, { ...OUT_GROUP, fold: q.options.length > 0 && !extra.some((o) => o.id === q.value) }] }));
    }
    function subSheet(sid) {
        var _a;
        const rec = ctx.rules.subclasses.get(sid);
        const t = textOf(({ kind: 'sub', id: 'sub' }), sid);
        ctx.drawer.show({
            title: (rec === null || rec === void 0 ? void 0 : rec.n) || sid, sub: ((_a = ctx.rules.classes.get(rec === null || rec === void 0 ? void 0 : rec.cls)) === null || _a === void 0 ? void 0 : _a.sub.n) || '',
            body: (x) => {
                for (const line of sayLines(t))
                    sayMarked(x, line);
                x.append(partHead('Что даст по уровням'));
                const list = rowList();
                const names = (ids) => ids.map((fid) => { var _a; return (rec.feats || []).find((f) => f.id === fid) || ((_a = ctx.rules.features.get(fid)) === null || _a === void 0 ? void 0 : _a.f); }).filter((f) => f === null || f === void 0 ? void 0 : f.n);
                for (const [k, ids] of Object.entries((rec === null || rec === void 0 ? void 0 : rec.levels) || {})) {
                    for (const f of names((ids))) {
                        const ft = textsOf(ctx.rules).feature({ id: f.id, kind: 'subclass', from: sid, cls: rec.cls });
                        const ref = `cf:${sid}:${f.id}`;
                        list.append(pickRow(f.n, (ft === null || ft === void 0 ? void 0 : ft.s) || '', () => descSheet(ctx, ref), { side: `${k} уровень`, go: true }));
                    }
                }
                x.append(list);
            },
        });
    }
    function mainAbs() {
        var _a, _b;
        const c = ctx.rules.classes.get(dr.cls);
        const n = ((_a = c === null || c === void 0 ? void 0 : c.multi) === null || _a === void 0 ? void 0 : _a.need) || {};
        return new Set([(_b = c === null || c === void 0 ? void 0 : c.cast) === null || _b === void 0 ? void 0 : _b.ab, ...Object.keys(n.score || {}), ...(n.any || []).flatMap((x) => Object.keys(x))].filter(Boolean));
    }
    function asiPage(box, s) {
        var _a, _b, _c, _d;
        const q = (s.q);
        const feats = ((_b = (_a = hero().house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b.feats) === true;
        if (feats) {
            box.append(modeSwitch([{ v: false, n: 'Характеристики' }, { v: true, n: 'Черта' }], byFeat, (v) => {
                byFeat = v;
                put(q.id, null);
                look = null;
                render();
            }, { label: 'Что взять', hide: true, key: 'lv-asi' }));
        }
        if (byFeat && feats) {
            const opts = [...(q.feats || []), ...outOf(q, 'feats')].map((o) => { var _a; return ({ ...o, s: (_a = textOf(q, o.id)) === null || _a === void 0 ? void 0 : _a.s }); });
            const pk = optionPicker(ctx, 'lv.feat', opts, answerOf(s), (oid) => { const r = take(now(), oid); mark(pk, r); });
            box.append(pk);
            return;
        }
        const add = (((_c = q.value) === null || _c === void 0 ? void 0 : _c.ab) || {});
        const main = mainAbs();
        const mod = (v) => Math.floor((v - 10) / 2);
        const grid = el('div', 'lv-abs');
        for (const o of q.options) {
            const v = Number(o.v), up = add[o.id] || 0;
            const grew = mod(v + up) > mod(v);
            const b = numTile({ n: o.n, v: el('b', `num-n${up ? ' is-up' : ''}`, String(v + up)), mod: signed(mod(v + up)), note: up ? `было ${v}, +${up}` : main.has(o.id) ? 'главная' : ' ', ab: true }, () => bump(o.id), 'lv-ab');
            b.dataset.ab = o.id;
            b.classList.toggle('is-on', up > 0);
            b.classList.toggle('is-full', !o.ok);
            if (grew)
                (_d = b.querySelector('.num-m')) === null || _d === void 0 ? void 0 : _d.classList.add('is-up');
            b.setAttribute('aria-label', `${o.n} ${v}${up ? `, станет ${v + up}` : ''}. ${o.ok ? 'Нажмите, чтобы прибавить' : o.why || ''}`);
            grid.append(b);
        }
        box.append(grid, el('p', 'lv-note', 'Прибавка к броскам растёт на каждом чётном числе: 14, 16, 18, 20. Нажмите ещё раз, чтобы дать +2, и ещё раз, чтобы убрать.'));
        if (!feats) {
            box.append(linkBtn('Мастер разрешает черты? Взять черту', () => {
                const r = ctx.play({ t: 'house.set', opt: 'feats', on: true });
                if (r.no)
                    return;
                byFeat = true;
                ctx.redraw();
            }, 'lv-link'));
        }
    }
    function bump(ab) {
        var _a, _b, _c;
        const s = now(), q = (s.q);
        const add = { ...(((_a = q.value) === null || _a === void 0 ? void 0 : _a.ab) || {}) };
        const o = q.options.find((x) => x.id === ab);
        const left = 2 - Object.values(add).reduce((a, b) => a + b, 0);
        const v = Number(o === null || o === void 0 ? void 0 : o.v), up = add[ab] || 0, cap = (_c = (_b = q.cap) === null || _b === void 0 ? void 0 : _b[ab]) !== null && _c !== void 0 ? _c : 20;
        if (!(o === null || o === void 0 ? void 0 : o.ok)) {
            drawDock(`${o === null || o === void 0 ? void 0 : o.n}: ${o === null || o === void 0 ? void 0 : o.why}.`);
            nudge(dock.querySelector('.lv-gems'));
            return;
        }
        if (up && (!left || v + up >= cap))
            delete add[ab];
        else if (left && v + up < cap)
            add[ab] = up + 1;
        else {
            drawDock('Оба очка уже розданы. Нажмите на прибавленное, чтобы забрать очко назад.');
            nudge(dock.querySelector('.lv-gems'));
            return;
        }
        put(q.id, Object.keys(add).length ? { ab: add } : null);
        drawHead();
        drawBody(0);
        drawDock();
    }
    function wishes(box) {
        const list = swaps();
        if (!list.length) {
            box.append(...allow(true));
            return;
        }
        const rows = rowList();
        for (const q of list) {
            const v = q.value;
            const b = pickRow(stepWords(q).swap, (v === null || v === void 0 ? void 0 : v.in) ? `${optN(q, v.out)} → ${optN(q, v.in)}`
                : q.need ? `«${optN(q, v === null || v === void 0 ? void 0 : v.out)}» больше не подходит: выберите, что взять вместо.`
                    : q.instead ? `За уровень меняют что-то одно: эта замена снимет прежнюю («${q.instead}»).` : 'Одно из прежних можно сменить на другое.', () => go(q.id), { side: (v === null || v === void 0 ? void 0 : v.in) ? 'изменить' : q.need ? 'выбрать' : '', go: true });
            b.classList.toggle('is-todo', q.need && !(v === null || v === void 0 ? void 0 : v.in));
            b.dataset.swap = q.id;
            setPicked(b, !!(v === null || v === void 0 ? void 0 : v.in));
            rows.append(b);
        }
        box.append(partHead('По желанию'), rows, ...allow(false));
    }
    function allow(alone) {
        const list = L.offer(hero(), dr).filter((q) => { var _a; return (_a = q.from) === null || _a === void 0 ? void 0 : _a.length; });
        if (!list.length)
            return [];
        const what = [...new Set(list.map((q) => stepWords(q).todo.replace(/^Выберите /, '')))];
        const say = what.length > 1 ? `${what.slice(0, -1).join(', ')} или ${what[what.length - 1]}` : what[0];
        const b = linkBtn(`Мастер разрешает замены? Сменить ${say}`, () => {
            const r = ctx.play({ t: 'house.set', opt: 'swaps', on: true });
            if (!r.no)
                ctx.redraw();
        }, 'lv-link');
        b.dataset.allow = 'swaps';
        return [...(alone ? [partHead('По желанию')] : []), b];
    }
    function swapPage(box, s) {
        var _a, _b, _c, _d, _e, _f;
        const q = (s.q);
        const out = (_a = q.value) === null || _a === void 0 ? void 0 : _a.out;
        if (!out) {
            const opts = (q.from || []).map((o) => withText(q, { ...o, ok: true }));
            box.append(optionPicker(ctx, 'lv.out', opts, [], (oid) => { look = oid; put(q.id, { out: oid }); drawName(); drawBody(1); drawDock(); }));
            return;
        }
        const opts = [...q.options, ...outOf(q)].map((o) => withText(q, o));
        if (!opts.some((o) => o.ok)) {
            box.append(el('p', 'lv-note is-lead', 'Заменить это пока не на что.'));
            return;
        }
        const pk = optionPicker(ctx, 'lv.in', opts, listOf((_b = q.value) === null || _b === void 0 ? void 0 : _b.in), (oid) => {
            look = oid;
            put(q.id, { out, in: oid });
            mark(pk, [oid]);
            fly(oid, 1);
        }, { high: !!((_d = (_c = q.data) === null || _c === void 0 ? void 0 : _c.from) === null || _d === void 0 ? void 0 : _d.spells) });
        if ((_f = (_e = q.data) === null || _e === void 0 ? void 0 : _e.from) === null || _f === void 0 ? void 0 : _f.spells)
            jumps(box, pk);
        box.append(pk);
    }
    function endPage(box) {
        var _a;
        if (past) {
            const rows = rowList();
            for (const s of steps) {
                if (s.kind === 'end')
                    continue;
                const b = pickRow(s.title, answerWords(s), () => go(s.id), { cls: 'lv-ans', side: s.done ? 'изменить' : 'выбрать', go: true });
                b.classList.toggle('is-todo', !s.done);
                b.dataset.step = s.id;
                rows.append(b);
            }
            wishes(box);
            if (rows.children.length)
                box.append(partHead('Новые выборы'), rows);
            return;
        }
        const g = L.diff(hero(), dr);
        const rows = rowList();
        for (const s of steps) {
            if (s.kind === 'end')
                continue;
            const b = pickRow(s.kind === 'new' ? 'Хиты' : s.title, s.kind === 'new' ? '' : answerWords(s), () => go(s.id), { cls: 'lv-ans', side: s.done ? 'изменить' : 'выбрать', go: true });
            if (s.kind === 'new')
                (_a = b.querySelector('.pk-row-t')) === null || _a === void 0 ? void 0 : _a.append(hpWords(g));
            b.classList.toggle('is-todo', !s.done);
            b.dataset.step = s.id;
            rows.append(b);
        }
        box.append(partHead('Ваш выбор'), rows);
        wishes(box);
        if (g)
            cells(box, g, true);
        const again = linkBtn('Выбрать всё заново', () => {
            sureAsk(again, { title: 'Выбрать всё заново?', text: 'Выборы этого уровня сотрутся.', yes: 'Стереть выборы', run: () => {
                    dr = L.start(hero(), dr.cls);
                    byFeat = false;
                    go('new');
                } });
        }, 'lv-link is-quiet');
        box.append(again);
    }
    function hpWords(g) {
        const s = el('span');
        if (!g || dr.hp === null)
            s.append('не выбраны');
        else
            s.append(`${g.hp.from} → `, el('b', 'is-up', String(g.hp.to)), `: ${hpParts()}`);
        return s;
    }
    function answerWords(s) {
        var _a, _b;
        const q = s.q;
        if (s.kind === 'class')
            return `${clsName()}: ${L.nextK(hero(), dr.cls)} уровень класса`;
        if (!q)
            return '';
        if (s.kind === 'asi' && ((_a = q.value) === null || _a === void 0 ? void 0 : _a.ab) && !q.value.feat)
            return Object.entries(q.value.ab).map(([a, v]) => `${ABILITY_NAMES[(a)]} +${v}`).join(', ') || 'не выбрано';
        const plus = ((_b = s.plus) === null || _b === void 0 ? void 0 : _b.value) ? ` (${Object.keys(s.plus.value).map((a) => `${ABILITY_NAMES[(a)]} +1`).join(', ')})` : '';
        return (answerOf(s).map((x) => optN(q, x)).join(', ') || 'не выбрано') + plus;
    }
    function drawDock(words = '') {
        const s = now();
        drawSide();
        dock.replaceChildren();
        dock.dataset.kind = s.kind;
        if (s.kind === 'new')
            hpDock();
        else if (s.kind === 'class')
            classDock();
        else if (s.kind === 'asi' && !byFeat)
            asiDock(s, words);
        else if (s.kind === 'swap')
            swapDock(s, words);
        else if (s.kind === 'pick' || s.kind === 'sub' || s.kind === 'asi')
            slotDock(s, words);
        else if (words)
            dock.append(sayCard({ stop: words }));
        dock.append(acts(s));
    }
    function acts(s) {
        var _a, _b, _c, _d;
        const row = el('div', 'lv-acts');
        if (s.kind === 'swap') {
            const whole = !!((_b = (_a = s.q) === null || _a === void 0 ? void 0 : _a.value) === null || _b === void 0 ? void 0 : _b.in);
            const no = softBtn(((_c = s.q) === null || _c === void 0 ? void 0 : _c.need) ? 'Назад' : whole ? 'Не менять' : 'Ничего не менять', () => { var _a; if (((_a = s.q) === null || _a === void 0 ? void 0 : _a.value) && !s.q.need)
                put(s.id, null); go(home()); }, 'lv-back');
            no.classList.toggle('is-only', !whole);
            row.append(no);
            if (whole)
                row.append(deedBtn('Готово', () => go(home()), 'lv-go'));
            return row;
        }
        const i = steps.findIndex((x) => x.id === s.id);
        const next = steps.slice(i + 1).find((x) => !x.done) || steps[i + 1];
        const back = (_d = steps[i - 1]) === null || _d === void 0 ? void 0 : _d.id;
        if (back)
            row.append(softBtn('Назад', () => go(back), 'lv-back'));
        else if (raise)
            row.append(softBtn('Назад', prev, 'lv-back'));
        const g = deedBtn('', () => {
            var _a;
            if (busy)
                return;
            const must = s.kind === 'end' && steps.every((x) => x === s || x.done) ? owed() : null;
            if (must) {
                go(must.id);
                return;
            }
            if (past && s.kind === 'end' && s.done) {
                trade();
                return;
            }
            if (!s.done && s.kind !== 'end') {
                drawDock(((_a = s.q) === null || _a === void 0 ? void 0 : _a.bad) || todo(s));
                nudge(dock.querySelector('.lv-slots, .lv-gems, .lv-two') || dock.querySelector('.lv-acts'));
                return;
            }
            if (next && !(s.kind === 'end')) {
                go(next.id);
                return;
            }
            const left = steps.find((x) => !x.done);
            if (left) {
                go(left.id);
                return;
            }
            finish();
        }, 'lv-go');
        const last = s.kind === 'end' || !next;
        if (!s.done && s.kind !== 'end') {
            g.textContent = todo(s);
            g.classList.add('is-wait');
        }
        else if (past && last)
            g.textContent = ready() ? (fresh() ? 'Заменить' : 'Ничего не менять') : 'Выбрать замену';
        else if (last) {
            if (ready())
                takeWords(g, lvl, askCls || optOn(hero().house, 'multi') ? clsName().toLowerCase() : '');
            else {
                g.textContent = 'Дойти до невыбранного';
            }
        }
        else
            g.textContent = `Дальше: ${s.kind === 'class' ? clsName().toLowerCase() : next.short}`;
        row.append(g);
        return row;
    }
    function todo(s) {
        var _a;
        const q = s.q;
        if (s.kind === 'new')
            return 'Выберите хиты';
        if (s.kind === 'class')
            return 'Выберите класс';
        if (!q)
            return 'Сделайте выбор';
        if (q.bad)
            return s.kind === 'asi' ? 'Выберите другую черту' : 'Выберите другое';
        if (s.plus && !s.plus.done && answerOf(s).length)
            return 'Выберите характеристику';
        if (s.kind === 'asi') {
            if (byFeat)
                return 'Выберите черту';
            return Object.keys(((_a = q.value) === null || _a === void 0 ? void 0 : _a.ab) || {}).length ? 'Раздайте ещё +1' : 'Раздайте +2';
        }
        const have = answerOf(s).length;
        return q.n > 1 ? (have ? `Выберите ещё ${q.n - have}` : `Выберите ${q.n}`) : stepWords(q).todo;
    }
    function slotDock(s, words) {
        const q = (s.q);
        const have = answerOf(s);
        const n = s.kind === 'pick' ? q.n : 1;
        const box = tray('lv.slots');
        box.classList.add('lv-slots');
        for (let i = 0; i < n; i++) {
            const oid = have[i];
            if (oid)
                box.append(chosenTile(q, oid, () => { look = oid; if (n > 1) {
                    const r = give(now(), oid);
                    mark(body, r);
                }
                else
                    drawDock(); }));
            else {
                box.append(freeTile(s.kind === 'asi' ? 'Черта' : s.kind === 'sub' ? 'Путь' : n > 1 ? `Место ${i + 1}` : 'Свободно', 'выберите выше', null, 'lv-hole'));
            }
        }
        dock.append(box);
        if (s.plus)
            dock.append(plusRow(s.plus));
        dock.append(sayBox(q, words || q.bad || '', have.length ? '' : 'Нажмите на вариант: здесь будет сказано, что он даёт.'));
        fitTiles(box);
        settle(box);
    }
    function plusRow(p) {
        const row = el('div', 'lv-plus1');
        const have = Object.keys(p.value || {});
        if (p.options.length <= p.n) {
            for (const o of p.options)
                row.append(el('span', 'lv-plus1-n', o.why ? `${o.n} ${o.why}, остальное от черты вы получите` : `${o.n} ${o.v} → ${Number(o.v) + 1}`));
            return row;
        }
        row.classList.toggle('is-many', p.options.length > 3);
        row.append(el('span', 'lv-plus1-n', p.n > 1 ? `+1 к ${p.n} характеристикам на выбор` : '+1 к характеристике на выбор'));
        for (const o of p.options) {
            const b = numTile({ n: o.n, v: have.includes(o.id) && !o.why ? `${o.v} → ${Number(o.v) + 1}` : `${o.v}`, note: o.why ? 'не вырастет' : undefined, sm: true }, () => {
                const next = have.includes(o.id) ? have.filter((x) => x !== o.id) : p.n > 1 ? [...have, o.id].slice(-p.n) : [o.id];
                put(p.id, Object.fromEntries(next.map((x) => [x, 1])));
                drawHead();
                drawDock();
            }, 'lv-p1');
            b.dataset.ab = o.id;
            (b).disabled = !o.ok;
            setPicked(b, have.includes(o.id));
            row.append(b);
        }
        return row;
    }
    function sayBox(q, words, hint) {
        var _a, _b;
        const oid = look;
        const t = oid && !words ? textOf(q, oid) : null;
        if (words || !oid || (!t && !hasDesc(ctx, refOf(q, oid))))
            return sayCard({ stop: words, hint });
        const rec = ((_b = (_a = q.data) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b.spells) ? ctx.rules.spells.get(oid) : null;
        const f = rec ? spellFacts(rec) : null;
        const far = [...outOf(q), ...(q.kind === 'asi' ? outOf(q, 'feats') : [])].some((o) => o.id === oid) ? `${OUT_SAY} ` : '';
        return sayCard({ s: far + ((t === null || t === void 0 ? void 0 : t.s) || optN(q, oid)), facts: f ? [f.time, f.range, `${f.dur}${rec.conc ? ', концентрация' : ''}`].filter(Boolean).join(' · ') : '',
            more: q.kind === 'sub' ? 'Что даст по уровням' : undefined, onTap: () => read(q, oid) });
    }
    function asiDock(s, words) {
        var _a;
        const q = (s.q);
        const spent = Object.values(((_a = q.value) === null || _a === void 0 ? void 0 : _a.ab) || {}).reduce((a, b) => a + Number(b), 0);
        const gems = el('div', 'lv-gems');
        gems.append(el('i', 'lv-gem' + (spent > 0 ? ' is-spent' : '')), el('i', 'lv-gem' + (spent > 1 ? ' is-spent' : '')), el('span', '', spent === 0 ? 'Два очка: одной характеристике или двум' : spent === 1 ? 'Осталось одно очко' : 'Оба очка розданы'));
        dock.append(gems);
        if (words) {
            dock.append(sayBox(q, words, ''));
            return;
        }
        const box = el('div', 'lv-chips');
        const list = spent ? effectChips(ctx.rules, L.effect(hero(), dr, q.id, q.value)) : [];
        for (const c of list.slice(0, 6)) {
            const x = el('span', 'lv-chip');
            x.append(c.n, ' ', stepNum(c.from, c.to, c.up));
            box.append(x);
        }
        if (list.length > 6)
            box.append(el('span', 'lv-chip', `и ещё ${list.length - 6}`));
        if (!list.length)
            box.append(el('span', 'lv-chips-h', spent ? 'Прибавка к броскам пока не вырастет: она растёт на чётных числах.' : 'Нажмите на характеристику: здесь будет видно, что изменится.'));
        dock.append(box);
    }
    function swapDock(s, words) {
        const q = (s.q);
        const box = tray('lv.slots');
        box.classList.add('lv-slots', 'is-swap');
        const v = q.value;
        if (v === null || v === void 0 ? void 0 : v.out) {
            const t = chosenTile(q, v.out, () => { look = null; put(q.id, null); drawName(); drawBody(-1); drawDock(); });
            t.classList.add('is-off');
            box.append(t);
        }
        else
            box.append(freeTile('Что убрать', 'выберите выше', null, 'lv-hole'));
        box.append((v === null || v === void 0 ? void 0 : v.in) ? chosenTile(q, v.in, () => { look = v.in; put(q.id, { out: v.out }); mark(body, []); drawDock(); }) : freeTile('Что взять', (v === null || v === void 0 ? void 0 : v.out) ? 'выберите выше' : 'после того, что убрать', null, 'lv-hole'));
        dock.append(box, sayBox(q, words, (v === null || v === void 0 ? void 0 : v.out) ? 'Теперь выберите, что взять вместо.' : 'Нажмите на то, что хотите заменить.'));
        fitTiles(box);
        settle(box);
    }
    const plusOf = (v, w) => (v ? `${v > 0 ? '+' : '−'} ${Math.abs(v)} ${w}` : '');
    function hpParts() {
        const p = L.hpParts(hero(), dr);
        return p ? [String(p.got), plusOf(p.con, 'от Телосложения'), plusOf(p.past, 'за прошлые уровни'), plusOf(p.more, p.more < 0 ? 'из-за истощения' : 'от умений')].filter(Boolean).join(' ') : '';
    }
    function hpDock() {
        var _a, _b, _c, _d, _e;
        const q = hpQ();
        const g = L.diff(hero(), dr);
        if (!g)
            return;
        const die = q.die || 0;
        const mean = ((_a = q.options.find((o) => o.id === 'avg')) === null || _a === void 0 ? void 0 : _a.v) || 0;
        const only = !!((_c = (_b = hero().house) === null || _b === void 0 ? void 0 : _b.rules) === null || _c === void 0 ? void 0 : _c.hp_avg);
        const con = (_e = (_d = L.hpParts(hero(), dr)) === null || _d === void 0 ? void 0 : _d.con) !== null && _e !== void 0 ? _e : 0;
        const maxOf = (v) => { var _a, _b; return (_b = (_a = L.after(hero(), L.answer(hero(), { ...dr, roll: null }, 'hp', v))) === null || _a === void 0 ? void 0 : _a.hp.max) !== null && _b !== void 0 ? _b : 0; };
        const line = el('div', 'lv-hp');
        const heart = withArt(lineIcon('', 'lv-hp-i'), 'ic-on-g-hp');
        heart.innerHTML = HEART;
        line.append(heart, el('span', 'lv-hp-n', 'Хиты'));
        const v = stepNum(String(g.hp.from), dr.hp === null ? '?' : String(g.hp.to));
        v.classList.add('lv-num');
        line.append(v);
        if (dr.hp !== null)
            line.append(el('span', 'lv-hp-w lv-num', hpParts()));
        else
            line.append(el('span', 'lv-hp-w', [`к${die}`, plusOf(con, 'от Телосложения')].filter(Boolean).join(' ')));
        dock.append(line);
        if (only) {
            dock.append(sayCard({ hint: 'Мастер велел брать среднее. Это правило можно выключить в «Пути героя»: нажмите на имя героя.' }));
            return;
        }
        const two = tray('lv.hp');
        two.classList.add('lv-two');
        const own = !!dr.own && typeof dr.hp === 'number';
        const byDie = typeof dr.hp === 'number';
        const avg = tileEl(tileOf(ctx, { kind: 'opt', id: 'avg', n: `Среднее: ${mean}`, gist: sure === 'avg' ? 'мастер разрешил? ещё раз' : `станет ${maxOf('avg')}` }), () => {
            if (dr.roll && dr.hp === dr.roll && sure !== 'avg') {
                sure = 'avg';
                drawDock();
                return;
            }
            sure = '';
            put('hp', 'avg');
            drawHead();
            drawDock();
        });
        setPicked(avg, dr.hp === 'avg');
        const roll = tileEl(tileOf(ctx, own ? { kind: 'opt', id: 'roll', n: `За столом: ${dr.hp}`, gist: `станет ${g.hp.to}` }
            : dr.roll ? { kind: 'opt', id: 'roll', n: `Выпало: ${dr.roll}`, gist: `станет ${maxOf(dr.roll)}` }
                : { kind: 'opt', id: 'roll', n: `Бросить к${die}`, gist: `станет от ${maxOf(1)} до ${maxOf(die)}` }), () => {
            sure = '';
            if (own) {
                tableSheet(die);
                return;
            }
            if (dr.roll) {
                put('hp', 'roll');
                drawHead();
                drawDock();
                return;
            }
            const r = ctx.play({ t: 'level.roll', cls: dr.cls, ...(redo ? { redo: true } : {}) }, () => ctx.redraw());
            if (!r.no)
                ctx.redraw();
        });
        setPicked(roll, byDie);
        if (dr.roll || own)
            roll.classList.add('lv-num');
        two.append(avg, el('span', 'lv-or', 'или'), roll);
        dock.append(two);
        fitTiles(two);
        settle(two);
        if (!dr.roll) {
            dock.append(linkBtn(own ? 'Исправить число' : `Бросили настоящий к${die}? Впишите число`, () => tableSheet(die), 'lv-link is-quiet lv-table'));
        }
    }
    function tableSheet(die) {
        ctx.drawer.show({
            title: `Что выпало на к${die}?`, sub: 'бросок за столом',
            body: (x) => {
                const grid = el('div', 'lv-nums');
                for (let i = 1; i <= die; i++) {
                    const b = numTile({ n: '', v: String(i) }, () => { put('hp', i); ctx.drawer.hide(); drawHead(); drawDock(); }, 'lv-n');
                    setPicked(b, dr.hp === i);
                    grid.append(b);
                }
                grid.dataset.stay = '';
                x.append(grid);
            },
        });
    }
    const fresh = () => !!past && JSON.stringify(past.finish(dr).entry) !== JSON.stringify(past.entry);
    function trade() {
        var _a;
        if (!past)
            return;
        if (!fresh()) {
            close();
            return;
        }
        const { entry, problems } = past.finish(dr);
        const r = problems.length ? null : ctx.play({ t: 'level.swap', at: lvl, entry });
        if (!r || r.no) {
            drawDock(`${problems[0] || ((_a = r === null || r === void 0 ? void 0 : r.no) === null || _a === void 0 ? void 0 : _a.n)}.`);
            nudge(dock);
            return;
        }
        close();
    }
    function finish() {
        if (!allowed())
            return;
        const { entry, problems } = L.finish(hero(), dr);
        if (problems.length) {
            const s = steps.find((x) => problems[0].startsWith(x.title));
            if (s && s.id !== at)
                go(s.id);
            drawDock(problems[0] + '.');
            nudge(dock);
            return;
        }
        const g = L.diff(hero(), dr), before = sheetNow();
        const r = ctx.play({ t: redo ? 'level.redo' : 'level.up', entry });
        if (r.no) {
            drawDock(r.no.code === 'invalid' ? 'Ответы не сходятся с правилами. Нажмите «Выбрать всё заново».' : r.no.n);
            nudge(dock);
            return;
        }
        busy = true;
        open = false;
        if (raise) {
            const last = lvl >= raise.aim;
            ctx.redraw();
            takeNext({ layer, win, head, last, done: () => {
                    busy = false;
                    if (last) {
                        raise.onDone();
                        return;
                    }
                    begin();
                    open = true;
                    render(1);
                } });
            return;
        }
        if (redo) {
            write(lvl, null);
            redo = null;
        }
        const plusNow = () => (app.querySelector('.lv-plus'));
        ctx.redraw();
        takeFx({
            app, layer, win, head, lvl,
            plus: plusNow,
            grew: g ? keysOf(g) : [],
            done: () => { busy = false; layer.hidden = true; layer.classList.remove('is-open'); from = null; headKey = ''; firstDay(before); },
        });
    }
    function firstDay(was) {
        var _a;
        const had = new Set((was.spellcasting || []).filter((x) => x.prep).map((x) => x.cls));
        const sc = ctx.sheet.spellcasting.find((x) => x.prep && !had.has(x.cls));
        if (sc && ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen) && needsPrep(ctx.hero, ctx.rules))
            prepSheet(ctx, { cls: sc.cls, done: (r) => { ctx.redraw(); if (!r.no)
                    ctx.drawer.hide(); } });
    }
    const keysOf = (g) => gainCells(ctx.rules, g, { scores: true }).map((c) => c.k);
    function show(src = null, n = 0, cls, again = false) {
        var _a;
        if (open || busy)
            return;
        past = n ? L.past(ctx.hero, n) : null;
        redo = again && ctx.hero.build.lv.length > 1 ? lowered() : null;
        if (redo && !((_a = saved()) === null || _a === void 0 ? void 0 : _a.redo))
            undone();
        if (!past && hero().build.lv.length >= 20) {
            ctx.grow();
            return;
        }
        card = !!(src === null || src === void 0 ? void 0 : src.closest('.drawer-layer'));
        ctx.drawer.hide();
        begin();
        if (!past && cls !== undefined) {
            askCls = true;
            if (cls && fits(cls))
                turnTo(cls);
            else
                steps = stepsNow();
            at = 'class';
            look = wish || null;
        }
        open = true;
        from = src;
        layer.hidden = false;
        render();
        body.scrollTop = 0;
        openFx({ layer, win, from: src, still: still() });
        layer.classList.add('is-open');
    }
    function draft(cls, seed) {
        const lv = hero().build.lv, d = L.start(hero(), cls, seed);
        return raise && d.hp === null && lv.length > 1 && lv[lv.length - 1].hp === 'avg' ? L.answer(hero(), d, 'hp', 'avg') : d;
    }
    function begin() {
        var _a, _b, _c;
        lvl = need();
        win.setAttribute('aria-label', past ? `Замены на ${lvl} уровне` : `${lvl} уровень`);
        wish = '';
        if (past) {
            askCls = false;
            dr = past.start();
            at = 'end';
            steps = stepsNow();
            sure = headKey = '';
            look = null;
            byFeat = false;
            return;
        }
        const own = Object.keys(sheetNow().levels || {});
        const begun = saved(), was = begun && fits(begun.dr.cls) ? begun : null;
        askCls = own.length > 1 || !!(was === null || was === void 0 ? void 0 : was.cls) || !!(begun && !was) || !!(!raise && (begun === null || begun === void 0 ? void 0 : begun.back) && optOn(hero().house, 'multi'));
        const last = (_a = hero().build.lv[hero().build.lv.length - 1]) === null || _a === void 0 ? void 0 : _a.cls;
        kept.clear();
        dr = draft((was === null || was === void 0 ? void 0 : was.dr.cls) || last || own[0], was === null || was === void 0 ? void 0 : was.dr);
        if (begun && !was)
            wish = begun.dr.cls;
        else if ((was === null || was === void 0 ? void 0 : was.wish) && fits(was.wish)) {
            turnTo(was.wish);
            was.at = 'class';
        }
        else if ((was === null || was === void 0 ? void 0 : was.wish) && ctx.rules.classes.has(was.wish))
            wish = was.wish;
        steps = stepsNow();
        at = (was === null || was === void 0 ? void 0 : was.at) && !(was.back && askCls) && (was.at.startsWith('swap:') || steps.some((s) => s.id === was.at)) ? was.at : askCls ? 'class' : 'new';
        if (raise && was && ready() && !at.startsWith('swap:'))
            at = home();
        sure = '';
        headKey = '';
        const s = now();
        look = s.kind === 'class' ? wish || null : answerOf(s)[0] || null;
        byFeat = s.kind === 'asi' && !!((_c = (_b = s.q) === null || _b === void 0 ? void 0 : _b.value) === null || _c === void 0 ? void 0 : _c.feat);
        if (begun && !was)
            kept.set(begun.dr.cls, begun.dr);
    }
    const fits = (cls) => L.classes(hero()).some((o) => o.id === cls && takes(o));
    const takes = (o) => o.ok || o.gm === 'may';
    function prev() {
        if (!raise || busy)
            return;
        if (lvl <= 2) {
            save();
            raise.onBack();
            return;
        }
        open = false;
        ctx.play({ t: 'level.down' });
        ctx.redraw();
        begin();
        open = true;
        render(-1);
    }
    function close() {
        if (!open || busy || raise)
            return;
        save();
        past = null;
        redo = null;
        open = false;
        ctx.drawer.hide();
        layer.classList.remove('is-open');
        ctx.redraw();
        const to = (card && backToPath()) || ((from === null || from === void 0 ? void 0 : from.isConnected) ? from : (app.querySelector('.lv-plus') || app.querySelector('.hero-top .who-lvl b')));
        layer.classList.toggle('is-lift', card);
        shutFx({ layer, win, to, still: still(), done: () => { if (!open) {
                layer.hidden = true;
                from = null;
            } layer.classList.remove('is-lift'); } });
    }
    function backToPath() {
        const who = app.querySelector('.hero-top .who');
        if (who)
            anchorNext(who);
        ctx.grow({ now: true });
        const b = (app.querySelector('.drawer .lv-go'));
        const sign = ((b === null || b === void 0 ? void 0 : b.querySelector('.lv-m')) || null);
        return (sign === null || sign === void 0 ? void 0 : sign.getBoundingClientRect().width) ? sign : b;
    }
    function refresh() {
        if (!open)
            return;
        if (past) {
            if (!ctx.hero.build.lv[lvl - 1]) {
                open = false;
                layer.hidden = true;
                past = null;
                return;
            }
            past = L.past(ctx.hero, lvl);
        }
        if (need() !== lvl) {
            open = false;
            layer.hidden = true;
            return;
        }
        if (!past && !fits(dr.cls)) {
            save();
            begin();
            render();
            return;
        }
        dr = L.start(hero(), dr.cls, dr);
        steps = stepsNow();
        save();
        render();
    }
    return { open: show, close, refresh, undone, begun: () => answered(saved()), get isOpen() { return open || busy; } };
}
function drafts(text) {
    try {
        const v = JSON.parse(text || 'null');
        return (v === null || v === void 0 ? void 0 : v.by) && typeof v.by === 'object' ? v.by : (v === null || v === void 0 ? void 0 : v.lvl) ? { [v.lvl]: v } : {};
    }
    catch (_a) {
        return {};
    }
}
function readBegun(text, hero, rules) {
    var _a;
    const lvl = hero.build.lv.length + 1;
    const back = asideEntry(hero, lvl);
    const v = drafts(text)[lvl] || (back && { dr: back, at: 'new', back: true });
    return ((_a = v === null || v === void 0 ? void 0 : v.dr) === null || _a === void 0 ? void 0 : _a.cls) && rules.classes.has(v.dr.cls) ? { ...v, lvl } : null;
}
const answered = (s) => !!s && (s.dr.hp !== null || !!s.dr.sub || Object.keys(s.dr.picks || {}).length > 0);
export function levelBegun(kv, id, hero, rules) {
    try {
        return !!id && !!kv && answered(readBegun(kv.getItem(KEY.grow(id)), hero, rules));
    }
    catch (_a) {
        return false;
    }
}
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
