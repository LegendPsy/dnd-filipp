// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/side.js
import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, ABILITY_OF } from './words.js';
import { el, btn, modeRow, rerollOffer, diceText, armedRolls } from './tabs/parts.js';
import { rollInfo } from '../core/rolls.js';
import { AFTER_ROLL } from '../core/offers.js';
import { formNow } from './form.js';
import { abilityTexts, skillTexts, ROLLS_FOOT } from '../../texts/ru/rolls.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { hasDesc } from './desc.js';
import { resPipsEl } from './res.js';
const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'check', 'save'];
const WHEN_TEXT = ({
    'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
    check: 'к проверке', save: 'к спасброску',
});
const NOW_MOD = /^(adv\.(d20|check|save|skill|init|death)|roll\.min\.|(save|check|skill)\.(all|str|dex|con|int|wis|cha|[a-z]+)$|init$)/;
const NOT_NOW = /^(save|check|skill)\.(prof|exp|or|half|fail)/;
export function rollActs(rules, sheet) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const out = [];
    for (const a of sheet.acts || []) {
        const def = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
        if (!def || def.cost === 'auto')
            continue;
        const nowMod = (((_d = def.eff) === null || _d === void 0 ? void 0 : _d.mods) || []).some((m) => typeof m.k === 'string' && NOW_MOD.test(m.k) && !NOT_NOW.test(m.k));
        const when = ([]).concat((_e = def.when) !== null && _e !== void 0 ? _e : []).find((w) => ROLL_WHEN.includes(w));
        const after = !!when && (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook));
        if (!(nowMod && !when) && !after)
            continue;
        const res = (_f = sheet.res) === null || _f === void 0 ? void 0 : _f[a.res || a.id];
        const item = ((_g = a.src) === null || _g === void 0 ? void 0 : _g.kind) === 'item';
        out.push({
            id: a.id, n: (item ? a.src.n : def.n) || def.n || ((_h = a.src) === null || _h === void 0 ? void 0 : _h.n) || a.id, when: when ? WHEN_TEXT[when] : 'к броску',
            left: res === null || res === void 0 ? void 0 : res.left, max: res === null || res === void 0 ? void 0 : res.max, now: nowMod && !when, item, res: res ? a.res || a.id : undefined,
        });
    }
    return out;
}
export function mountSide(app, ctx) {
    const layer = el('div', 'side-layer');
    layer.hidden = true;
    const dim = el('div', 'side-dim');
    const panel = el('aside', 'side');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Все броски');
    const body = el('div', 'side-body');
    const float = el('div', 'side-float');
    const result = el('div', 'side-out');
    result.setAttribute('aria-live', 'polite');
    const offer = el('div', 'rr-box side-offer');
    float.append(result, offer);
    float.addEventListener('click', (e) => {
        if ((e.target).closest('button'))
            return;
        float.classList.remove('is-on');
    });
    panel.append(body, float, el('i', 'side-spine'));
    layer.append(dim, panel);
    app.append(layer);
    const info = {
        show(spec) {
            ctx.drawer.show({ ...spec, cls: 'side-info-sheet' });
        },
        hide() { ctx.drawer.hide(); },
    };
    let open = false;
    const clearOut = () => { result.replaceChildren(); offer.replaceChildren(); float.classList.remove('is-on'); };
    let played = false;
    const close = () => {
        if (!open)
            return;
        open = false;
        if (played) {
            played = false;
            ctx.redraw();
        }
        const tall = app.querySelector(':scope > .drawer-layer .side-info-sheet');
        if (tall)
            info.hide();
        app.classList.remove('is-side-open');
        layer.classList.remove('is-open');
        setTimeout(() => { if (!open && !peeked) {
            layer.hidden = true;
            body.replaceChildren();
            clearOut();
        } }, 260);
    };
    let peeked = false;
    const prep = () => {
        var _a;
        if (open || peeked)
            return;
        peeked = true;
        clearOut();
        draw();
        layer.hidden = false;
        layout();
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (peeked)
            layout(); });
    };
    const unprep = () => {
        if (!peeked || open)
            return;
        peeked = false;
        layer.hidden = true;
        body.replaceChildren();
        clearOut();
    };
    const show = () => {
        var _a;
        if (peeked) {
            peeked = false;
            open = true;
            app.classList.add('is-side-open');
            layer.classList.add('is-open');
            return;
        }
        clearOut();
        draw();
        layer.hidden = false;
        open = true;
        app.classList.add('is-side-open');
        layout();
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (open)
            layout(); });
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    dim.addEventListener('click', close);
    addEventListener('resize', () => { if (open)
        layout(); });
    body.addEventListener('scroll', () => body.classList.toggle('is-p2', body.scrollTop > 40), { passive: true });
    const fit = () => {
        for (const b of (body.querySelectorAll('.side-r'))) {
            const t = (b.querySelector('.side-r-t'));
            const v = (b.querySelector('.side-r-v'));
            t.style.fontSize = '';
            b.classList.remove('is-wide');
            const over = () => t.getBoundingClientRect().right > v.getBoundingClientRect().left - 3;
            let px = parseFloat(getComputedStyle(t).fontSize);
            while (over() && px > 11) {
                px -= 0.5;
                t.style.fontSize = px + 'px';
            }
            if (over()) {
                t.style.fontSize = '';
                b.classList.add('is-wide');
            }
        }
    };
    const layout = () => {
        const p1 = body.querySelector('.side-p1'), p2 = body.querySelector('.side-p2'), boost = body.querySelector('.side-boost');
        panel.classList.remove('is-two');
        body.classList.remove('is-p2');
        body.scrollTop = 0;
        if (boost && p1)
            p1.append(boost);
        fit();
        if (boost && p2 && body.scrollHeight > body.clientHeight + 1) {
            panel.classList.add('is-two');
            p2.append(boost);
            fit();
        }
        panel.dataset.pages = panel.classList.contains('is-two') ? '2' : '1';
        panel.dataset.fit = '1';
    };
    const keyOf = (cmd) => `${cmd.t}-${cmd.ab || ''}-${cmd.skill || ''}`;
    function draw() {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        const s = ctx.sheet;
        const f = formNow(ctx);
        const n = f ? f : s;
        panel.classList.toggle('is-form', !!f);
        body.replaceChildren();
        const p1 = el('div', 'side-page side-p1');
        const p2 = el('div', 'side-page side-p2');
        body.append(p1, p2);
        if (f) {
            const fh = el('div', 'side-form');
            fh.append(el('i', `side-pic bst-${(_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id}`));
            const t = el('div', 'side-t');
            t.append(el('b', 'side-title', f.n), el('span', 'side-sub', 'броски зверя; за себя — выйти из облика в окне «Бой»'));
            fh.append(t);
            p1.append(fh);
        }
        const roll = (name, cmd, b) => {
            var _a, _b;
            const insp = ctx.ui.insp && !((_b = (_a = ctx.hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any) && (cmd.t === 'roll.check' || cmd.t === 'roll.save') ? { insp: true } : {};
            const armedBefore = armedRolls(ctx).map((x) => x.id).join();
            const shown = shownOf(name, cmd, b, armedBefore, insp);
            const res = ctx.play({ ...cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => shown(r2, false));
            shown(res, true);
        };
        const shownOf = (name, cmd, b0, armedBefore, insp) => (res, first) => {
            let b = b0;
            if (res.cancelled || (!res.no && armedRolls(ctx).map((x) => x.id).join() !== armedBefore)) {
                ctx.redraw();
                draw();
                layout();
                b = (body.querySelector(`.side-r[data-k="${keyOf(cmd)}"]`) || b);
            }
            if (!res.no)
                played = true;
            if (!res.no && insp.insp && first)
                ctx.ui.insp = false;
            if (res.cancelled && insp.insp)
                ctx.ui.insp = true;
            clearOut();
            for (const x of body.querySelectorAll('.is-rolled'))
                x.classList.remove('is-rolled');
            if (res.no) {
                result.append(el('span', 'roll-no', res.no.n));
                float.classList.add('is-on');
                return;
            }
            const ev = res.events.find((e) => e.t === 'roll');
            if (!ev)
                return;
            b.classList.add('is-rolled');
            result.append(el('span', 'side-out-n', name), el('b', 'side-out-v', String(ev.total)), el('small', 'side-out-d', diceText(ev)));
            if (cmd.t === 'roll.save' || cmd.t === 'roll.check') {
                const t = cmd.t === 'roll.save' ? 'fail-save' : 'fail-check';
                rerollOffer(ctx, offer, ev.id, t);
            }
            float.classList.add('is-on');
        };
        const rb = (cls, label, v, cmd, prof, out) => {
            const b = btn('side-r ' + cls, () => roll(out || label, cmd, b));
            b.dataset.k = keyOf(cmd);
            const nm = el('span', 'side-r-n');
            if (prof !== undefined)
                nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
            nm.append(el('span', 'side-r-t', label));
            const val = el('b', 'side-r-v', signed(v));
            const m = autoMark(cmd);
            if (m) {
                b.dataset.adv = String(m.adv);
                if (m.why)
                    b.title = m.why;
            }
            b.append(nm, val);
            return b;
        };
        const autoMark = (cmd) => {
            const q = cmd.t === 'roll.init' ? { kind: 'init' } : cmd.t === 'roll.save' ? { kind: 'save', ab: cmd.ab }
                : cmd.skill ? { kind: 'skill', skill: cmd.skill } : { kind: 'check', ab: cmd.ab };
            const info = rollInfo(ctx.sheet, (q));
            const plus = info.dice.map((d) => (String(d.f).startsWith('-') ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
            if (!info.adv && !plus.length)
                return null;
            const names = [...info.why.adv, ...info.why.dis, ...info.dice].map((x) => { var _a, _b; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.n) || ((_b = x.src) === null || _b === void 0 ? void 0 : _b.id); }).filter(Boolean);
            return { adv: info.adv, text: [info.adv > 0 ? '▲' : info.adv < 0 ? '▼' : '', ...plus].filter(Boolean).join(' '), why: [...new Set(names)].join(', ') };
        };
        const infoBtn = (label, fn) => {
            const b = btn('side-i', fn);
            b.textContent = 'i';
            b.setAttribute('aria-label', label);
            return b;
        };
        const infoRow = (n, text, src, prof, main) => {
            var _a;
            const r = el('div', 'si-row' + (main ? ' is-main' : ''));
            const nm = el('div', 'si-n');
            if (prof !== undefined)
                nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
            nm.append(el('span', '', n));
            const go = btn('si-go', () => { info.hide(); src.click(); });
            go.textContent = ((_a = (src.querySelector('.side-r-v')).firstChild) === null || _a === void 0 ? void 0 : _a.textContent) || '';
            go.setAttribute('aria-label', `Бросить: ${n} ${go.textContent}`);
            r.append(nm, go);
            if (text)
                r.append(el('div', 'si-t', text));
            return r;
        };
        const init = f ? f.mod.dex + (s.init - s.mod.dex) : s.init;
        const top = el('div', 'side-top');
        const initB = rb('is-init', 'Инициатива', init, { t: 'roll.init' });
        const initW = el('span', 'side-init');
        initW.append(initB, infoBtn('Что такое инициатива', () => info.show({
            title: 'Инициатива', sub: ruleTips.init.s,
            body: (box) => {
                for (const t of ruleTips.init.f.split('\n'))
                    box.append(el('p', 'drawer-text', t));
                box.append(infoRow('Бросить инициативу', '', initB, undefined, true));
            },
        })));
        top.append(initW, modeRow(ctx, () => { draw(); layout(); }, { compact: true }));
        p1.append(top);
        for (const ab of ABILITIES) {
            const box = el('section', 'side-ab');
            box.dataset.ab = ab;
            const grid = el('div', 'side-grid');
            const check = f ? f.mod[ab] + (((_d = (_c = s.checks) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : s.mod[ab]) - s.mod[ab]) : (_f = (_e = s.checks) === null || _e === void 0 ? void 0 : _e[ab]) !== null && _f !== void 0 ? _f : s.mod[ab];
            const name = ABILITY_NAMES[ab];
            const chk = rb('is-check', name, check, { t: 'roll.check', ab }, undefined, `Проверка: ${name}`);
            chk.setAttribute('aria-label', `Проверка: ${name} ${signed(check)}`);
            chk.dataset.score = String(n.scores[ab]);
            grid.append(chk);
            const sv = rb('is-save', 'Спасбросок', n.saves[ab].v, { t: 'roll.save', ab }, n.saves[ab].prof ? 1 : 0, `Спасбросок: ${name}`);
            sv.setAttribute('aria-label', `Спасбросок: ${name} ${signed(n.saves[ab].v)}`);
            grid.append(sv);
            for (const [id, x] of Object.entries(SKILLS)) {
                if (x.ab !== ab)
                    continue;
                const k = n.skills[id];
                const b = rb('is-skill', x.n, k.v, { t: 'roll.check', ab, skill: id }, k.prof);
                b.dataset.skill = id;
                b.setAttribute('aria-label', `${x.n} (${ABILITY_OF[ab]}) ${signed(k.v)}`);
                grid.append(b);
            }
            const rows = Math.ceil(grid.children.length / 2);
            box.style.flexGrow = String(rows);
            box.style.maxHeight = rows * 46 + 'px';
            box.append(grid);
            const tx = abilityTexts[ab];
            box.append(infoBtn(`Что значит ${name}`, () => info.show({
                title: `${name} ${n.scores[ab]}`, sub: tx.lead,
                body: (sb) => {
                    sb.append(infoRow('Проверка', tx.chk, chk, undefined, true));
                    sb.append(infoRow('Спасбросок', tx.sv, sv, n.saves[ab].prof ? 1 : 0));
                    for (const b of (grid.querySelectorAll('.is-skill'))) {
                        const id = (b.dataset.skill);
                        sb.append(infoRow(SKILLS[id].n, skillTexts[id], b, n.skills[id].prof));
                    }
                    sb.append(el('p', 'si-foot', ROLLS_FOOT));
                },
            })));
            p1.append(box);
        }
        const poly = !!f && ((_h = (_g = ctx.rules.spells.get(f.via)) === null || _g === void 0 ? void 0 : _g.form) === null || _h === void 0 ? void 0 : _h.kind) === 'poly';
        const acts = poly ? [] : rollActs(ctx.rules, s);
        if (acts.length) {
            const boost = el('section', 'side-boost');
            const hd = el('div', 'side-bh');
            const nNow = acts.filter((a) => a.now).length;
            const go = btn('side-go', () => {
                const at2 = body.classList.contains('is-p2');
                (body.querySelector(at2 ? '.side-p1' : '.side-p2')).scrollIntoView({ behavior: 'smooth' });
            });
            go.append(el('i', ''), el('span', 'side-go-1', 'Открыть'), el('span', 'side-go-2', 'Назад'));
            hd.append(el('b', 'side-bt', 'Усиления бросков'), el('span', 'side-bn', String(acts.length)), go);
            hd.addEventListener('click', (e) => {
                if ((e.target).closest('button') || !panel.classList.contains('is-two') || body.classList.contains('is-p2'))
                    return;
                (body.querySelector('.side-p2')).scrollIntoView({ behavior: 'smooth' });
            });
            boost.append(hd);
            const group = (title, list) => {
                var _a, _b;
                if (!list.length)
                    return;
                const g = el('div', 'side-pills');
                for (const a of list) {
                    const left = a.left !== undefined ? `${a.left}${a.max ? ` из ${a.max}` : ''}` : '';
                    const armed = a.now && armedRolls(ctx).some((x) => x.id === a.id);
                    if (armed) {
                        const b = btn('side-act is-armed', () => {
                            ctx.play({ t: 'act.end', id: a.id });
                            ctx.redraw();
                            draw();
                            layout();
                        });
                        b.dataset.act = a.id;
                        b.setAttribute('aria-pressed', 'true');
                        b.append(el('b', '', a.n), el('span', '', 'включено · отменить'));
                        g.append(b);
                    }
                    else if (a.now) {
                        const b = btn('side-act', () => {
                            const r = ctx.play({ t: 'use', act: a.id });
                            if (r.no) {
                                clearOut();
                                result.append(el('span', 'roll-no', r.no.n));
                                float.classList.add('is-on');
                                return;
                            }
                            ctx.redraw();
                            draw();
                            layout();
                        });
                        b.dataset.act = a.id;
                        b.append(el('b', '', a.n));
                        const rr = a.res ? (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[a.res] : null;
                        if (rr && a.res)
                            b.append(resPipsEl(a.res, rr));
                        else if (left)
                            b.append(el('span', '', left));
                        if (a.left === 0)
                            b.disabled = true;
                        g.append(b);
                    }
                    else {
                        const p = el('div', 'side-act is-info');
                        p.dataset.act = a.id;
                        if (hasDesc(ctx, 'act:' + a.id)) {
                            p.dataset.desc = 'act:' + a.id;
                            p.setAttribute('role', 'button');
                            p.tabIndex = 0;
                            p.classList.add('is-read');
                        }
                        const rq = a.res ? (_b = ctx.sheet.res) === null || _b === void 0 ? void 0 : _b[a.res] : null;
                        p.append(el('b', '', a.n), el('span', '', `${a.when}${left && !rq ? ` · ${left}` : ''}`));
                        if (rq && a.res)
                            p.append(resPipsEl(a.res, rq));
                        g.append(p);
                    }
                }
                boost.append(el('div', 'side-lab', title), g);
            };
            group('Умения', acts.filter((a) => a.now && !a.item));
            group('Предметы', acts.filter((a) => a.now && a.item));
            group('Сами предложат себя после броска', acts.filter((a) => !a.now));
            boost.dataset.now = String(nNow);
            p1.append(boost);
        }
    }
    return { open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep };
}
