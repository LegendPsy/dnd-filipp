// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/hands.js
import { el, useBtn, sayMarked } from './parts.js';
import { stepBtn, softBtn, condTile, moreBtn } from '../kit.js';
import { setWords } from '../buttons.js';
import { modeSwitch } from '../modes.js';
import { stepRow } from '../fields.js';
import { fromTo } from '../nums.js';
import { plural } from '../words.js';
import { resLook } from '../res.js';
import { actsOf } from '../drawer.js';
import { descSheet } from '../desc.js';
import { noLine } from './fight.js';
import { illsSheet } from './ills.js';
import { cureList } from '../../core/life.js';
import { CONDITIONS } from '../../format/dict.js';
import { artAttr } from '../sign-art.js';
const HEAL = 'lay-on-hands-heal', CURE = 'lay-on-hands-cure', POOL = 'lay-on-hands';
const HEART = `<svg${artAttr('ic-on-g-hp')} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5C5.4 15.8 2.8 12.4 2.8 8.7 2.8 5.9 4.9 4 7.4 4c1.9 0 3.6 1 4.6 2.8C13 5 14.7 4 16.6 4c2.5 0 4.6 1.9 4.6 4.7 0 3.7-2.6 7.1-9.2 11.8z"/></svg>`;
const hits = (n) => plural(n, 'хит', 'хита', 'хитов');
const sign = (html) => { const s = el('span'); s.innerHTML = html; return s; };
export function handsSheet(ctx, first = 'heal') {
    const st = { what: first, self: true, n: 0, k: 1, on: null };
    ctx.drawer.push({ title: 'Наложение рук', sub: 'действие · касание', body: (box) => draw(ctx, box, st) });
}
function draw(ctx, box, st) {
    var _a, _b, _c, _d, _e, _f, _g;
    const pool = ctx.sheet.res[POOL];
    const step = 5;
    const form = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) && ctx.sheet.form && !ctx.sheet.form.missing;
    const cur = form ? ctx.hero.state.form.hp.cur : (_d = (_c = (_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.hp) === null || _c === void 0 ? void 0 : _c.cur) !== null && _d !== void 0 ? _d : ctx.sheet.hp.max;
    const max = form ? ctx.sheet.form.hp.max : ctx.sheet.hp.max;
    const lack = Math.max(0, max - cur);
    const list = (((_f = (_e = ctx.rules.acts.get(CURE)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.cure) || []);
    const mine = cureList(ctx.hero.state || {}, list);
    const rest = [...new Set((((_g = ctx.hero.state) === null || _g === void 0 ? void 0 : _g.cond) || []).map((c) => c.id))]
        .filter((id) => !list.includes((id))).map((id) => CONDITIONS[(id)] || id);
    const most = Math.floor(pool.left / step);
    st.on = st.on === null ? (mine.length === 1 ? [mine[0].key] : []) : st.on.filter((k) => mine.some((x) => x.key === k));
    const top = (self) => (self ? Math.min(lack, pool.left) : pool.left);
    const setN = () => { st.n = st.self ? top(true) : Math.min(5, pool.left); };
    sayMarked(box, 'Отдаёте из своего запаса лечения, раненый получает столько же хитов. Снять яд или болезнь стоит 5.');
    box.append(moreBtn(() => descSheet(ctx, `act:${st.what === 'heal' ? HEAL : CURE}`), { away: true }));
    const root = el('div', 'hands');
    root.dataset.stay = '';
    const hp = fromTo({ n: 'Ваше здоровье', sign: sign(HEART), kind: 'hp' });
    const store = fromTo({ n: 'Запас лечения', sign: el('i', `pip ${resLook(POOL, pool.src)}`), kind: 'pool' });
    const count = el('div', 'hands-n'), onMe = el('div', 'hands-on'), fast = el('div', 'hands-all'), out = el('p', 'drawer-foot');
    out.setAttribute('aria-live', 'polite');
    const act = useBtn(() => {
        const opts = st.what === 'heal' ? { n: st.n, self: st.self } : { n: (st.self ? st.on.length : st.k) * step, self: st.self, ...(st.self ? { what: st.on } : {}) };
        const r = ctx.play({ t: 'use', act: st.what === 'heal' ? HEAL : CURE, opts });
        if (r.no) {
            noLine(ctx, out, r.no, () => handsSheet(ctx, st.what));
            return;
        }
        ctx.redraw();
        ctx.drawer.hide();
    }, { label: ' ' });
    const word = (t) => { const w = act.querySelector('.use-btn-t'); if (w)
        w.textContent = t; };
    const show = () => {
        var _a;
        const heal = st.what === 'heal', selfCure = !heal && st.self, none = selfCure && !mine.length, whole = heal && st.self && !lack;
        const cured = selfCure ? st.on.length : st.k;
        const spend = heal ? st.n : none ? 0 : cured * step;
        hp.el.hidden = !heal;
        store.el.hidden = none;
        if (st.self)
            hp.set('Ваше здоровье', cur, cur + st.n, max);
        else
            hp.set('Здоровье другого', null, st.n, 0);
        store.set('Запас лечения', pool.left, pool.left - spend, pool.max);
        count.replaceChildren();
        if (heal && !whole && pool.left) {
            const go = (d) => stepBtn(d, () => { st.n = Math.max(1, Math.min(top(st.self), st.n + d)); show(); }, { num: true, off: d < 0 ? st.n <= 1 : st.n >= top(st.self) });
            count.append(stepRow([-10, -1, 1, 10].map(go), String(st.n), { w: hits(st.n) }));
        }
        else if (!heal && !st.self && most) {
            const go = (d) => stepBtn(d, () => { st.k = Math.max(1, Math.min(most, st.k + d)); show(); }, { off: d < 0 ? st.k <= 1 : st.k >= most });
            count.append(el('p', 'hands-ask', 'Сколько ядов и болезней снять? Скажет мастер или тот, кого лечите.'), stepRow([-1, 1].map(go), String(st.k), { w: `за ${spend} из запаса` }));
        }
        onMe.replaceChildren();
        if (selfCure) {
            onMe.append(el('p', 'hands-h', none ? 'На вас нет ни яда, ни болезни: снимать нечего.' : mine.length > 1 ? 'Сейчас на вас. Отметьте, что снять:' : 'Сейчас на вас'));
            for (const x of mine) {
                const on = st.on.includes(x.key);
                const t = condTile(x.id, (e) => {
                    if (e.target instanceof Element && e.target.closest('.i-b'))
                        return;
                    st.on = on ? st.on.filter((k) => k !== x.key) : [...st.on, x.key];
                    show();
                }, { on, n: x.n });
                t.disabled = !on && cured >= most;
                onMe.append(t);
            }
            if (rest.length)
                onMe.append(el('p', 'hands-rest', `${rest.join(', ')}: руки это не снимают, только яд и болезнь.`));
            onMe.append(softBtn(none ? 'Записать яд или болезнь' : 'Яды и болезни', () => illsSheet(ctx)));
        }
        fast.replaceChildren();
        if (heal && !whole && pool.left && st.n < top(st.self))
            fast.append(softBtn(st.self && lack <= pool.left ? 'До полного здоровья' : 'Отдать весь запас', () => { st.n = top(st.self); show(); }));
        const picked = selfCure ? mine.filter((x) => st.on.includes(x.key)) : [];
        word(!pool.left ? 'Запас потрачен' : heal ? (whole ? 'Здоровье полное' : `Вылечить ${st.self ? 'себя ' : ''}на ${st.n} ${hits(st.n)}`)
            : none ? 'Снимать нечего' : selfCure && !cured ? 'Отметьте, что снять'
                : selfCure ? (cured > 1 ? `Снять ${cured}` : ((_a = picked[0]) === null || _a === void 0 ? void 0 : _a.id) === 'disease' ? 'Снять болезнь' : 'Снять яд')
                    : st.k > 1 ? `Снять ${st.k} ${plural(st.k, 'недуг', 'недуга', 'недугов')}` : 'Снять яд или болезнь');
        act.disabled = !pool.left || whole || none || (!heal && (!most || !cured));
        out.textContent = !pool.left ? 'Запас вернётся после долгого отдыха.' : !heal && !none && !most ? `Нужно хотя бы ${step} в запасе. Он вернётся после долгого отдыха.` : '';
    };
    root.append(modeSwitch([{ v: 'heal', n: 'Вылечить' }, { v: 'cure', n: 'Снять яд, болезнь' }], st.what, (v) => { st.what = v; st.k = 1; show(); }, { label: 'Что делаете', hide: true, key: 'hands' }), modeSwitch([{ v: true, n: 'Себя' }, { v: false, n: 'Другого' }], st.self, (v) => { st.self = v; st.k = 1; setN(); show(); }, { label: 'Кого', hide: true, key: 'who' }), hp.el, onMe, count, fast, store.el);
    setN();
    show();
    const bar = actsOf(box);
    if (bar === box)
        box.append(root, act, out);
    else {
        box.append(root);
        bar.append(act, out);
    }
}
