// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/souls.js
import { el, useBtn } from './parts.js';
import { riskBtn, stripBar } from '../kit.js';
import { textField } from '../fields.js';
import { partHead } from '../heads.js';
import { fromTo } from '../nums.js';
import { tray, settle } from '../picks.js';
import { tile } from '../tile.js';
import { actsOf } from '../drawer.js';
import { SOULS, SOUL_N_MAX, soulsOf } from '../../core/souls.js';
import { leftOf } from '../res.js';
import { deeds, soulCell, soulGrid, soulMark, soulN, soulPip } from '../souls.js';
import { noLine } from './fight.js';
const FREE = 'В этот раз даром, все безделушки останутся целы. Потом, до долгого отдыха, за одну безделушку.';
const p = (t, cls = 'so-p') => el('p', cls, t);
const resOf = (ctx) => { var _a; return (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[SOULS]; };
const names = (ctx) => soulsOf(ctx.hero, ctx.sheet);
function pips(r, cls = '', n = r.left) {
    const s = el('span', 'so-pips' + (cls ? ' ' + cls : ''));
    s.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < r.max; i++)
        s.append(soulPip(r.src, i >= n));
    return s;
}
export function soulBars(ctx) {
    const r = resOf(ctx);
    if (!r)
        return [];
    const b = stripBar('Безделушки души', [pips(r)], () => soulSheet(ctx), { say: `Безделушки души: ${r.left} из ${r.max}. Открыть`, cls: 'is-soul' });
    b.dataset.res = SOULS;
    return [b];
}
export function soulOpen(ctx, a) {
    if (!resOf(ctx))
        return false;
    if (a.id === 'soul-trinket') {
        takeSheet(ctx);
        return true;
    }
    if (!deeds(ctx).some((x) => x.id === a.id))
        return false;
    deedSheet(ctx, a.id);
    return true;
}
function meter(ctx, d) {
    const r = resOf(ctx), m = fromTo({ n: '', sign: soulPip(r.src), kind: 'pool', under: pips(r, 'is-row', r.left + d) });
    m.set('Безделушки души', r.left, r.left + d, r.max);
    return m.el;
}
const word = (b, t) => { const w = b.querySelector('.use-btn-t'); if (w)
    w.textContent = t; };
function go(ctx, out, cmd, again) {
    const q = ctx.play(cmd);
    if (q.no) {
        noLine(ctx, out, q.no, again);
        return;
    }
    ctx.redraw();
    if (!(q.events || []).some((e) => e.t === 'roll'))
        ctx.drawer.hide();
}
const outLine = () => { const o = el('p', 'drawer-foot'); o.setAttribute('aria-live', 'polite'); return o; };
export function soulSheet(ctx) {
    const r = resOf(ctx), l = names(ctx), full = r.left >= r.max;
    ctx.drawer.push({
        title: 'Безделушки души', sub: `при вас ${r.left} из ${r.max}`,
        body: (box) => {
            var _a;
            const g = el('div', 'so-grid');
            g.dataset.stay = '';
            g.append(...l.map((n, i) => soulCell([soulPip(r.src), el('span', '', soulN(n))], () => oneSheet(ctx, i))));
            for (let i = l.length; i < r.max; i++) {
                const s = el('span', 'so-free');
                s.append(soulPip(r.src, true), el('span', '', 'свободно'));
                g.append(s);
            }
            const keep = el('div', 'so-keep' + (l.length ? ' is-on' : ''));
            keep.append(el('b', '', l.length ? 'Берегут вас, пока при вас хоть одна' : 'Не берегут: при вас ни одной'), el('span', '', l.length ? 'Преимущество на спасброски Телосложения и от смерти. Приложение учтёт само.' : 'Появится хоть одна, и вернётся преимущество на спасброски Телосложения и от смерти.'));
            const acts = deeds(ctx).map((x) => (ctx.sheet.acts || []).find((a) => a.id === x.id));
            const t = tray('souls.deeds', acts.map((a) => tile(ctx, { kind: 'act', act: a }, () => deedSheet(ctx, a.id))));
            t.dataset.stay = '';
            box.append(g, keep, partHead('На что разбить', { s: true, cls: 'ps-h' }), settle(t));
            if ((_a = r.back) === null || _a === void 0 ? void 0 : _a['long-empty'])
                box.append(p('После долгого отдыха без единой безделушки одна появится у вас сама.', 'ps-note'));
            actsOf(box).append(useBtn(() => takeSheet(ctx), { label: 'Рядом кто-то умер', off: full }), p(full ? 'Все места заняты: новая не появится, пока не разобьёте одну.' : 'В 30 футах, и вы это видели: душу можно забрать реакцией.', 'drawer-foot'));
        },
    });
}
const nameField = (v, hint) => {
    const f = textField({ hint, label: 'Чья это душа', max: SOUL_N_MAX, value: v, cls: 'so-inp' });
    f.enterKeyHint = 'done';
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter')
        f.blur(); });
    return f;
};
function takeSheet(ctx) {
    const r = resOf(ctx), full = r.left >= r.max;
    ctx.drawer.push({
        title: 'Забрать душу', sub: 'реакция',
        body: (box) => {
            const f = nameField('', 'Например: капитан стражи'), out = outLine();
            box.append(p('Рядом, в 30 футах, на ваших глазах кто-то умер. В свободной руке у вас появляется маленькая вещица с частицей его души. Как она выглядит, скажет мастер.'), p('Чья это душа? Можно не писать, но потом её можно будет о чём-то спросить.', 'so-l'), f);
            actsOf(box).append(meter(ctx, full ? 0 : 1), useBtn(() => {
                const n = f.value.trim();
                go(ctx, out, { t: 'use', act: 'soul-trinket', ...(n ? { opts: { name: n } } : {}) }, () => out.replaceChildren());
            }, { label: full ? 'Все места заняты' : 'Забрать душу', off: full }), out);
        },
    });
}
function deedText(box, x) {
    box.append(...(x.text || []).map((t) => p(t)));
    if (!x.list)
        return;
    const u = el('ul', 'so-ul');
    u.append(...x.list.map((t) => el('li', '', t)));
    box.append(u);
}
const doDeed = (ctx, out, x, i) => {
    const opts = { ...(x.opts || {}), ...(x.free ? {} : { soul: i }) };
    go(ctx, out, { t: 'use', act: x.id, ...(Object.keys(opts).length ? { opts } : {}) }, () => out.replaceChildren());
};
function deedSheet(ctx, id) {
    const x = (deeds(ctx).find((y) => y.id === id)), l = names(ctx);
    ctx.drawer.push({
        title: x.title, sub: x.sub,
        body: (box) => {
            const top = actsOf(box), out = outLine();
            deedText(box, x);
            const own = id === 'soul-trinket-wail' && ctx.sheet.res['wails-from-the-grave'];
            if (own)
                box.append(p(`Без безделушки «Могильные вопли» тратят свой запас: ${leftOf(own.left, own.max)}. Их добавляют прямо в броске урона.`, 'ps-note'));
            if (x.on)
                top.append(useBtn(() => go(ctx, out, { t: 'act.leave', id }, () => out.replaceChildren()), { label: 'Вернуться в тело' }), p('Бонусное действие. Само кончится через 10 минут.', 'drawer-foot'), out);
            else if (x.free)
                top.append(useBtn(() => doDeed(ctx, out, x, -1), { label: x.go }), p(FREE, 'drawer-foot'), out);
            else if (!l.length)
                top.append(useBtn(() => { }, { label: 'Разбить нечего', off: true }), p('Новая появится, когда рядом кто-то умрёт.', 'drawer-foot'));
            if (x.on || x.free || !l.length)
                return;
            let at = l.length === 1 ? 0 : -1;
            const use = useBtn(() => doDeed(ctx, out, x, at), { label: ' ' }), m = el('div');
            const draw = () => { word(use, at < 0 ? 'Отметьте душу' : x.go); use.disabled = at < 0; m.replaceChildren(meter(ctx, at < 0 ? 0 : -1)); };
            box.append(p('Какую душу разбить?', 'so-l'), soulGrid(l, resOf(ctx).src, at, (i) => { at = i; draw(); }));
            draw();
            top.append(m, use, out);
        },
    });
}
function oneSheet(ctx, i) {
    const was = names(ctx)[i], all = deeds(ctx);
    ctx.drawer.push({
        title: soulN(was), sub: 'безделушка души',
        body: (box) => {
            let x = null;
            const top = actsOf(box), out = outLine(), f = nameField(was, 'Например: капитан, медная пуговица');
            const back = () => out.replaceChildren();
            f.addEventListener('change', () => {
                const q = ctx.play({ t: 'soul.name', i, n: f.value.trim() });
                if (q.no)
                    noLine(ctx, out, q.no, back);
                else
                    ctx.redraw();
            });
            const g = el('div', 'so-grid'), info = el('div', 'so-info'), m = el('div'), foot = p('', 'drawer-foot');
            g.dataset.stay = '';
            g.setAttribute('role', 'radiogroup');
            g.setAttribute('aria-label', 'Что сделать с душой');
            const bs = all.map((y) => {
                const b = soulCell([el('b', '', y.n), el('small', '', y.short)], () => { x = y; draw(); }, true);
                b.classList.add('is-deed');
                b.disabled = !!y.on;
                return b;
            });
            g.append(...bs);
            const use = useBtn(() => { if (x)
                doDeed(ctx, out, x, i); }, { label: ' ' });
            const draw = () => {
                soulMark(bs, x ? all.indexOf(x) : -1);
                info.replaceChildren();
                if (x) {
                    info.append(p(x.sub[0].toUpperCase() + x.sub.slice(1), 'so-when'));
                    deedText(info, x);
                }
                m.replaceChildren(meter(ctx, x && !x.free ? -1 : 0));
                word(use, x ? x.go : 'Отметьте, что сделать');
                use.disabled = !x;
                foot.textContent = (x === null || x === void 0 ? void 0 : x.free) ? FREE : '';
                foot.hidden = !(x === null || x === void 0 ? void 0 : x.free);
            };
            draw();
            let sure = false;
            const lost = riskBtn('Потерялась или отняли', () => {
                if (!sure) {
                    sure = true;
                    lost.textContent = 'Да, её больше нет';
                    return;
                }
                go(ctx, out, { t: 'soul.lose', i }, back);
            });
            lost.dataset.stay = '';
            box.append(p('Чья это душа и как выглядит вещица', 'so-l'), f, p('Что с ней сделать?', 'so-l'), g, info, lost);
            top.append(m, use, foot, out);
        },
    });
}
