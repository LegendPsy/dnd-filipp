// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/side.js
import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, ABILITY_OF, roman } from './words.js';
import { el, rerollOffer, diceText, armedRolls, modeRow } from './tabs/parts.js';
import { rollInfo } from '../core/rolls.js';
import { inspReroll } from '../core/derive.js';
import { explainTap, fromRoll, abilityFrom } from './roll-explain.js';
import { NOW_MOD, effMods, helpsOwnRoll, ownEff, rollActs } from '../core/gather.js';
export { effMods, helpsOwnRoll, ownEff, rollActs };
import { formNow, heroCtx, offSheet } from './form.js';
import { abilityTexts, skillTexts, ROLLS_FOOT } from '../../texts/ru/rolls.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { hasDesc } from './desc.js';
import { askNeed, concAsk, rollAt } from './tabs/fight.js';
import { tileOf, tileEl } from './tile.js';
import { rollTile, deedBtn, moreBtn } from './kit.js';
import { markPlace } from './place.js';
import { sideWay } from './side-way.js';
import { abilityBlock, blocksNote, rollSection, drawFoot, helpSheet, fit2 } from './side2.js';
import { rollNum, totalLine, numTop } from './nums.js';
import { omenSheet } from './tabs/omen.js';
import { partHead } from './heads.js';
import { petOf, petOnOpen, petRolls, petSwitch } from './tabs/drake.js';
function spellPrice(a) {
    const c = a.cmd || {};
    const what = !a.lvl ? 'заговор' : c.via === 'res' ? 'бесплатно' : c.slot ? `ячейка ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][c.slot]}` : '';
    return [what, a.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
}
function spellCost(a) {
    const c = a.cmd || {};
    const up = a.lvl && c.slot && c.slot > a.lvl ? `ячейкой ${roman(c.slot)}` : '';
    return [up, a.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
}
const AB_GEN = ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
function modWords(m) {
    var _a;
    const k = String(m.k);
    const ab = (x) => AB_GEN[x] ? ` ${AB_GEN[x]}` : '';
    const v = String((_a = m.v) !== null && _a !== void 0 ? _a : '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к');
    let r;
    if ((r = /^adv\.(d20|check|save|skill|init|death)[.-]?(.*)$/.exec(k))) {
        const what = { d20: 'следующий бросок к20', check: 'проверки', save: 'спасброски', skill: 'проверки навыка', init: 'инициативу', death: 'спасброски от смерти' }[r[1]];
        return `преимущество на ${what}${ab(r[2])}`;
    }
    if (/^luck\./.test(k))
        return 'ещё один к20, берётся наибольший';
    if (/^fate\./.test(k))
        return 'к20 заменяется числом знамения';
    if (/^roll\.min\./.test(k))
        return `на к20 не меньше ${m.v}`;
    if (/^total\.min\./.test(k))
        return 'итог не меньше значения характеристики';
    if ((r = /^(save|check)\.(all|[a-z]+)$/.exec(k)))
        return `+${v} к ${r[1] === 'save' ? 'спасброскам' : 'проверкам'}${r[2] === 'all' ? '' : ab(r[2])}`;
    if (/^skill\./.test(k))
        return `+${v} к навыку`;
    if (k === 'init')
        return `+${v} к инициативе`;
    if ((r = /^ab\.([a-z]+)\.min$/.exec(k)))
        return `${({ str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' })[r[1]] || r[1]} не меньше ${m.v}`;
    if ((r = /^ab\.([a-z]+)$/.exec(k)))
        return `+${m.v} к${ab(r[1])}`;
    return '';
}
function boostText(ctx, a) {
    var _a, _b, _c;
    if (a.kind === 'portent')
        return 'Число знамения выбрано и ждёт: оно встанет вместо к20 вашей следующей атаки, проверки или спасброска. Отключите, и оно вернётся.';
    if (!a.now)
        return `Применяется к уже выпавшему: ${a.when}. Появится под броском само.`;
    const rec = a.spell ? ctx.rules.spells.get(a.spell) : (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const words = [...new Set(effMods(rec === null || rec === void 0 ? void 0 : rec.eff).filter((m) => NOW_MOD.test(String(m.k))).map(modWords).filter(Boolean))].join('; ');
    const note = a.spell ? '' : (rec === null || rec === void 0 ? void 0 : rec.note) || '';
    const price = a.kind === 'spell' ? spellPrice(a) : '';
    const main = (note || words).replace(/^./, (c) => c.toUpperCase()).replace(/([^.])$/, '$1.');
    return [main, price ? `Цена: ${price}.` : ''].filter(Boolean).join(' ');
}
export const effWords = (eff) => [...new Set(effMods(eff).filter((m) => NOW_MOD.test(String(m.k))).map(modWords).filter(Boolean))];
export function mountSide(app, ctx) {
    const layer = el('div', 'side-layer');
    layer.hidden = true;
    const dim = el('div', 'side-dim');
    const panel = el('aside', 'side side2');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Все броски');
    const body = el('div', 'side-body ft-new');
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
    const foot = el('div', 's2-foot');
    panel.append(body, foot, float, el('i', 'side-spine'));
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
    let docked = false;
    const close = () => {
        if (!open || docked)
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
    const dock = (on) => {
        if (on) {
            docked = true;
            open = true;
            peeked = false;
            played = false;
            layer.hidden = false;
            layer.classList.add('is-open', 'is-docked');
            app.classList.remove('is-side-open');
            draw();
            layout();
            return;
        }
        if (!docked)
            return;
        docked = false;
        open = false;
        layer.classList.remove('is-open', 'is-docked');
        layer.hidden = true;
        body.replaceChildren();
        clearOut();
    };
    const show = () => {
        var _a, _b, _c;
        if (docked)
            return;
        if (peeked) {
            peeked = false;
            open = true;
            (_a = ctx.learn) === null || _a === void 0 ? void 0 : _a.did({ t: 'shade' });
            app.classList.add('is-side-open');
            layer.classList.add('is-open');
            return;
        }
        clearOut();
        draw();
        layer.hidden = false;
        open = true;
        (_b = ctx.learn) === null || _b === void 0 ? void 0 : _b.did({ t: 'shade' });
        app.classList.add('is-side-open');
        layout();
        (_c = document.fonts) === null || _c === void 0 ? void 0 : _c.ready.then(() => { if (open)
            layout(); });
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    dim.addEventListener('click', close);
    addEventListener('resize', () => { if (open)
        layout(); });
    body.addEventListener('scroll', () => lowMark(), { passive: true });
    const lowMark = () => {
        const b = (body.querySelector('.side-boost'));
        const low = !!b && body.scrollTop > 40 && (b.offsetTop - body.scrollTop < body.clientHeight / 2 || body.scrollTop + body.clientHeight >= body.scrollHeight - 2);
        panel.classList.toggle('is-low', low);
    };
    const layout = () => { fit2(body); lowMark(); panel.dataset.fit = '1'; };
    const keyOf = (cmd) => `${cmd.t}-${cmd.ab || ''}-${cmd.skill || ''}`;
    function draw() {
        var _a, _b, _c, _d;
        const s = ctx.sheet;
        const f = formNow(ctx);
        const n = f ? f : s;
        panel.classList.toggle('is-form', !!f);
        const blocks = sideWay() === 'blocks';
        panel.classList.toggle('is-blocks', blocks);
        const at = body.scrollTop;
        body.replaceChildren();
        const pet = petOf(ctx);
        if (pet) {
            if (!open)
                petOnOpen(ctx, app);
            body.append(petSwitch(ctx, pet, () => { draw(); layout(); body.scrollTop = 0; }));
            if (ctx.ui.pet) {
                petRolls(ctx, body, pet, () => { played = true; draw(); layout(); });
                foot.replaceChildren();
                return;
            }
        }
        const roll = (name, cmd, b) => {
            const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (cmd.t === 'roll.check' || cmd.t === 'roll.save') ? { insp: true } : {};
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
            if (res.back)
                return;
            if (res.no) {
                result.append(el('span', 'roll-no', res.no.n));
                float.classList.add('is-on');
                return;
            }
            const ev = res.events.find((e) => e.t === 'roll');
            if (!ev)
                return;
            b.classList.add('is-rolled');
            const tot = totalLine(ev.total, { mean: name, how: explainTap(ctx, el('small', 'tot-s', diceText(ev)), ev) });
            rollAt(tot.v, ev.id);
            result.append(tot.b);
            if (cmd.t === 'roll.save' || cmd.t === 'roll.check') {
                const t = cmd.t === 'roll.save' ? 'fail-save' : 'fail-check';
                rerollOffer(ctx, offer, ev.id, t);
            }
            float.classList.add('is-on');
        };
        const rb = (cls, label, v, cmd, prof, out) => {
            const b = rollTile(cls, label, v, (el) => roll(out || label, cmd, el), { prof });
            b.dataset.k = keyOf(cmd);
            const m = autoMark(cmd);
            if (m) {
                b.dataset.adv = String(m.adv);
                if (m.why)
                    b.title = m.why;
            }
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
        const infoRow = (n, text, src, prof, main) => {
            var _a;
            const r = el('div', 'si-row' + (main ? ' is-main' : '') + (text ? '' : ' is-solo'));
            const nm = el('div', 'si-n');
            if (prof !== undefined)
                nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
            nm.append(el('span', '', n));
            const go = rollNum(((_a = (src.querySelector('.side-r-v')).firstChild) === null || _a === void 0 ? void 0 : _a.textContent) || '', () => { info.hide(); src.click(); }, 'si-go');
            go.setAttribute('aria-label', `Бросить: ${n} ${go.textContent}`);
            r.append(nm, go);
            if (text)
                r.append(el('div', 'si-t', text));
            return r;
        };
        const init = f ? f.mod.dex + (s.init - s.mod.dex) : s.init;
        const top = el('div', 's2-top');
        const initB = rb('init', 'Инициатива', init, { t: 'roll.init' });
        const initInfo = () => info.show({
            title: 'Инициатива', sub: 'число героя',
            body: (box) => {
                box.append(numTop({ n: 'Инициатива', v: signed(init) }, fromRoll(s, { kind: 'init' }, init)));
                for (const t of ruleTips.init.f.split('\n'))
                    box.append(el('p', 'drawer-text', t));
                box.append(infoRow('Бросить инициативу', '', initB, undefined, true));
            },
        });
        top.append(initB, modeRow(ctx, () => { draw(); layout(); }, { compact: true }));
        body.append(top);
        if (blocks && f)
            body.append(blocksNote(`в облике «${f.n}»`));
        const all2 = { chk: [], sv: [], sk: [], help: [{ n: 'Инициатива', sub: ruleTips.init.s, open: initInfo }] };
        for (const ab of ABILITIES) {
            const check = f ? f.mod[ab] + (((_b = (_a = s.checks) === null || _a === void 0 ? void 0 : _a[ab]) !== null && _b !== void 0 ? _b : s.mod[ab]) - s.mod[ab]) : (_d = (_c = s.checks) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : s.mod[ab];
            const name = ABILITY_NAMES[ab];
            const chk = rb('check', name, check, { t: 'roll.check', ab }, undefined, `Проверка: ${name}`);
            chk.setAttribute('aria-label', `Проверка: ${name} ${signed(check)}`);
            chk.dataset.score = String(n.scores[ab]);
            const sv = rb('save', !blocks ? name : 'Спасбросок', n.saves[ab].v, { t: 'roll.save', ab }, n.saves[ab].prof ? 1 : 0, `Спасбросок: ${name}`);
            sv.setAttribute('aria-label', `Спасбросок: ${name} ${signed(n.saves[ab].v)}`);
            const skills = [];
            for (const [id, x] of Object.entries(SKILLS)) {
                if (x.ab !== ab)
                    continue;
                const k = n.skills[id];
                const b = rb('skill', x.n, k.v, { t: 'roll.check', ab, skill: id }, k.prof);
                b.dataset.skill = id;
                b.setAttribute('aria-label', `${x.n} (${ABILITY_OF[ab]}) ${signed(k.v)}`);
                skills.push(b);
            }
            const tx = abilityTexts[ab];
            const abInfo = () => info.show({
                title: name, sub: 'характеристика',
                body: (sb) => {
                    sb.append(numTop({ n: name, v: String(n.scores[ab]), mod: signed(n.mod[ab]), ab: true }, abilityFrom(n.scores[ab], n.mod[ab])), el('p', 'drawer-text', tx.lead));
                    sb.append(infoRow('Проверка', tx.chk, chk, undefined, true));
                    sb.append(infoRow('Спасбросок', tx.sv, sv, n.saves[ab].prof ? 1 : 0));
                    for (const b of skills) {
                        const id = (b.dataset.skill);
                        sb.append(infoRow(SKILLS[id].n, skillTexts[id], b, n.skills[id].prof));
                    }
                    if (f && ab === 'dex')
                        sb.append(infoRow('Инициатива', ruleTips.init.s, initB));
                    sb.append(el('p', 'si-foot', ROLLS_FOOT));
                },
            });
            if (blocks)
                body.append(abilityBlock(ab, name, [chk, sv, ...skills]));
            else {
                all2.chk.push(chk);
                all2.sv.push(sv);
                all2.sk.push(...skills);
            }
            all2.help.push({ n: name, sub: tx.lead, open: abInfo });
        }
        if (!blocks) {
            body.append(rollSection('check', 'Характеристики', all2.chk, f ? `в облике «${f.n}»` : ''), rollSection('save', 'Спасброски', all2.sv), rollSection('skill', 'Навыки', all2.sk));
        }
        const mine = heroCtx(ctx);
        const all = rollActs(ctx.rules, mine.sheet, ctx.hero);
        const nowN = new Set(all.filter((a) => a.now && a.kind === 'act').map((a) => a.n));
        const acts = all.filter((a) => a.now || !nowN.has(a.n));
        if (acts.length) {
            const boost = el('section', 'side-boost');
            const nNow = acts.filter((a) => a.now).length;
            boost.append(partHead('Усиления бросков'));
            const fire = (cmd) => {
                const r = ctx.play(cmd);
                if (r.no) {
                    clearOut();
                    if (r.no.need)
                        askNeed(ctx, result, r.no, cmd, (c2) => { clearOut(); fire(c2); });
                    else
                        result.append(el('span', 'roll-no', r.no.n));
                    if (result.childElementCount)
                        float.classList.add('is-on');
                    return;
                }
                played = true;
                ctx.redraw();
                draw();
                layout();
            };
            const cast = (cmd) => {
                clearOut();
                if (concAsk(ctx, result, cmd, () => { clearOut(); fire(cmd); }))
                    return;
                fire(cmd);
            };
            const readBoost = (a, o = {}) => info.show({
                title: a.n, sub: a.when,
                body: (sb) => {
                    sb.append(el('p', 'drawer-text', boostText(ctx, a)));
                    const ref = a.spell ? 'spell:' + a.spell : 'act:' + a.id;
                    if (hasDesc(ctx, ref)) {
                        const t = moreBtn(() => { }, { away: true });
                        t.dataset.desc = ref;
                        sb.append(t);
                    }
                    if (o.why)
                        sb.append(el('p', 'si-foot', o.why));
                    const row = el('div', 'si-acts');
                    if (o.go && o.run) {
                        const run = o.run;
                        row.append(deedBtn(o.go, () => { info.hide(); run(); }, 'si-do'));
                    }
                    if (row.childElementCount)
                        sb.append(row);
                },
            });
            const armedIds = new Map(armedRolls(ctx).map((x) => [x.id, x]));
            const card = (a, cls, tap, w = {}) => {
                var _a;
                const rec = a.kind === 'spell' && a.spell ? ctx.rules.spells.get(a.spell) : null;
                const act = rec ? null : (mine.sheet.acts || []).find((x) => x.id === a.id);
                const o = { cls: 'side-act' + (cls ? ' ' + cls : ''), lit: true, ...w };
                const t = rec ? tileOf(mine, { kind: 'spell', rec, cost: a.cost || '' })
                    : act ? tileOf(mine, { kind: 'act', act, cost: a.cost || '' })
                        : { kind: 'act', id: a.id, n: a.n, lvl: 0, cost: a.cost || '', gist: '', res: null, spent: false };
                if (rec && a.free && ((_a = mine.sheet.res) === null || _a === void 0 ? void 0 : _a[a.free]))
                    t.res = { id: a.free, r: mine.sheet.res[a.free] };
                const b = tileEl(t, tap, o);
                b.dataset.act = a.id;
                return b;
            };
            const group = (title, list, place) => {
                var _a, _b, _c, _d;
                if (!list.length)
                    return;
                const g = markPlace(el('div', 'side-pills side-cards'), place);
                for (const a of list) {
                    const rr = a.res ? (_a = mine.sheet.res) === null || _a === void 0 ? void 0 : _a[a.res] : null;
                    const spent = !!rr && !rr.left;
                    const armedAct = a.now && a.kind !== 'spell' ? (((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.act) || []).find((x) => x.id === a.id && x.left === 'roll') : null;
                    if (armedAct || (a.now && armedIds.has(a.id))) {
                        const v = (_c = armedAct === null || armedAct === void 0 ? void 0 : armedAct.opts) === null || _c === void 0 ? void 0 : _c.v;
                        const b = card(a, 'is-armed', () => readBoost(a, { go: 'Отключить', run: () => fire({ t: 'act.end', id: a.id }) }), { state: v !== undefined ? `к20 = ${v} · отменить` : 'включено · отменить' });
                        b.setAttribute('aria-pressed', 'true');
                        g.append(b);
                    }
                    else if (a.no && a.no !== 'worn' && !a.on) {
                        const b = card(a, 'is-spent', () => offSheet(ctx, mine, { no: a.no, n: a.n, refs: [a.spell ? `spell:${a.spell}` : `act:${a.id}`] }));
                        g.append(b);
                    }
                    else if (a.kind === 'portent') {
                        g.append(card(a, '', () => omenSheet(ctx)));
                    }
                    else if (a.now && (a.on || (a.kind === 'act' && (((_d = ctx.hero.state) === null || _d === void 0 ? void 0 : _d.act) || []).some((x) => x.id === a.id)))) {
                        g.append(card(a, 'is-on', () => readBoost(a), { state: 'действует' }));
                    }
                    else if (a.now) {
                        const note = a.kind === 'spell' ? a.lack || spellCost(a) : '';
                        const b = card(a, '', () => readBoost(a, { go: 'Включить', run: () => (a.kind === 'spell' ? cast(a.cmd) : fire(a.cmd)), why: a.lack || (a.left === 0 ? 'Запас кончился.' : '') }), { note });
                        if (a.left === 0 || a.lack)
                            b.classList.add('is-empty', 'is-spent');
                        g.append(b);
                    }
                    else {
                        const b = card(a, 'is-info', () => readBoost(a), spent ? {} : { state: a.when });
                        if (spent)
                            b.classList.add('is-spent');
                        g.append(b);
                    }
                }
                boost.append(el('div', 'side-lab', title), g);
            };
            group('Умения', acts.filter((a) => a.now && !a.item && a.kind !== 'spell'), 'side.acts');
            group('Заклинания на себя', acts.filter((a) => a.kind === 'spell'), 'side.spells');
            group('Предметы', acts.filter((a) => a.now && a.item), 'side.items');
            group('Сами предложат себя после броска', acts.filter((a) => !a.now), 'side.later');
            boost.dataset.now = String(nNow);
            body.append(boost);
        }
        drawFoot(foot, {
            n: acts.length, on: armedRolls(ctx).filter((x) => x.own).length,
            jump: () => {
                const b = (body.querySelector('.side-boost'));
                body.scrollTo({ top: panel.classList.contains('is-low') ? 0 : b.offsetTop - 8, behavior: 'smooth' });
            },
            help: () => helpSheet((spec) => info.show(spec), all2.help, blocks),
        });
        if (at)
            body.scrollTop = at;
    }
    return { open: show, close, dock, get docked() { return docked; }, get isOpen() { return open; }, panel, dim, prep, unprep };
}
