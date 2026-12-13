// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tray-boost.js
import { play } from '../core/journal.js';
import { derive } from '../core/derive.js';
import { rollInfo } from '../core/rolls.js';
import { AFTER_ROLL } from '../core/offers.js';
import { actText } from '../../texts/ru/describe.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { el, btn } from './tabs/parts.js';
import { rollActs } from './side.js';
const KIND_OF = ({ 'roll.check': 'check', 'roll.save': 'save', 'roll.init': 'init', 'roll.death': 'death', attack: 'attack' });
export function rollQuery(cmd, sheet) {
    var _a, _b;
    const k = KIND_OF[cmd === null || cmd === void 0 ? void 0 : cmd.t];
    if (!k)
        return null;
    if (k === 'check')
        return cmd.skill ? { kind: 'skill', skill: cmd.skill, ab: cmd.ab } : { kind: 'check', ab: cmd.ab };
    if (k === 'save')
        return { kind: 'save', ab: cmd.ab };
    if (k === 'attack') {
        if ((cmd.mode && cmd.mode !== 'hit') || cmd.ray || cmd.rays)
            return null;
        const a = ((_a = sheet === null || sheet === void 0 ? void 0 : sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((x) => x.uid === cmd.with)) || ((_b = sheet === null || sheet === void 0 ? void 0 : sheet.attacks) === null || _b === void 0 ? void 0 : _b.find((x) => x.with === cmd.with));
        return { kind: 'attack', attack: a };
    }
    return { kind: k };
}
export function boostModel(rules, spec) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    const sh0 = derive(spec.base.hero, rules);
    const q = rollQuery(spec.cmd, sh0);
    if (!q)
        return null;
    let jj = spec.base;
    for (const it of spec.on)
        for (const p of it.pre || []) {
            const r = play(jj, p, rules, {});
            if (!r.no)
                jj = r.journal;
        }
    const hero = jj.hero;
    const sh = derive(hero, rules);
    const info = rollInfo(sh, q);
    const sig = (i) => `${i.adv}|${i.dice.map((d) => d.f).sort().join(',')}|${i.min}|${i.mod}`;
    const s0 = sig(info);
    const onKeys = new Set(spec.on.map((x) => x.key));
    const patch = Object.assign({}, ...spec.on.map((x) => x.patch || {}));
    const items = [];
    const inspAny = !!((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any);
    if (!inspAny && ((_c = sh.insp) !== null && _c !== void 0 ? _c : 0) > 0 && ['check', 'skill', 'save', 'attack'].includes(q.kind) && !spec.cmd.insp && !patch.insp) {
        items.push({ key: 'insp', n: 'Вдохновение', what: 'преимущество', left: String(sh.insp), text: ruleTips.insp.f || ruleTips.insp.s, patch: { insp: true } });
    }
    const armed = new Set((((_d = hero.state) === null || _d === void 0 ? void 0 : _d.act) || []).map((a) => a.id));
    for (const a of sh.acts || []) {
        if (onKeys.has('act:' + a.id) || armed.has(a.id))
            continue;
        const def = (_g = (_f = (_e = rules.acts) === null || _e === void 0 ? void 0 : _e.get) === null || _f === void 0 ? void 0 : _f.call(_e, a.id)) === null || _g === void 0 ? void 0 : _g.a;
        if (!def || def.cost === 'auto' || !def.eff)
            continue;
        if (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook))
            continue;
        const cmd = { t: 'use', act: a.id };
        const r = play(jj, cmd, rules, {});
        if (r.no)
            continue;
        const i1 = rollInfo(derive(r.journal.hero, rules), q);
        if (sig(i1) === s0)
            continue;
        const res = (_h = sh.res) === null || _h === void 0 ? void 0 : _h[a.res || a.id];
        const item = ((_j = a.src) === null || _j === void 0 ? void 0 : _j.kind) === 'item';
        const t = actText(a);
        items.push({
            key: 'act:' + a.id,
            n: (item ? a.src.n : def.n) || def.n || a.n || ((_k = a.src) === null || _k === void 0 ? void 0 : _k.n) || a.id,
            what: whatOf(info, i1),
            left: (res === null || res === void 0 ? void 0 : res.left) !== undefined ? `${res.left}${res.max ? ` из ${res.max}` : ''}` : undefined,
            text: t ? [t.s, t.f].filter(Boolean).filter((x, k, all) => all.indexOf(x) === k).join('\n') : (def.note || ''),
            pre: [cmd],
        });
    }
    const active = [...new Set([...info.why.adv, ...info.why.dis, ...info.dice].map((x) => { var _a, _b; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.n) || ((_b = x.src) === null || _b === void 0 ? void 0 : _b.id); }).filter(Boolean))];
    const WHEN = ({ check: ['после проваленной проверки', 'к проверке или спасброску', 'к проверке'], skill: ['после проваленной проверки', 'к проверке или спасброску', 'к проверке'], save: ['после проваленного спасброска', 'к проверке или спасброску', 'к спасброску'] });
    const after = rollActs(rules, sh).filter((a) => !a.now && (WHEN[q.kind] || []).includes(a.when) && a.left !== 0).map((a) => a.n);
    if (inspAny && ((_l = sh.insp) !== null && _l !== void 0 ? _l : 0) > 0)
        after.push('Вдохновение (переброс)');
    return { q, items, on: spec.on, adv: (_o = (_m = spec.adv) !== null && _m !== void 0 ? _m : spec.cmd.adv) !== null && _o !== void 0 ? _o : 0, active, after: [...new Set(after)] };
}
function whatOf(a, b) {
    const out = [];
    if (b.adv > a.adv)
        out.push('преимущество');
    if (b.adv < a.adv)
        out.push('помеха');
    const was = a.dice.map((d) => d.f);
    for (const d of b.dice) {
        const i = was.indexOf(d.f);
        if (i >= 0) {
            was.splice(i, 1);
            continue;
        }
        const neg = String(d.f).startsWith('-');
        out.push((neg ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
    }
    if (b.min > a.min)
        out.push(`на к20 не меньше ${b.min}`);
    if (b.mod !== a.mod)
        out.push(`${b.mod > a.mod ? '+' : '−'}${Math.abs(b.mod - a.mod)}`);
    return out.join(', ') || 'меняет бросок';
}
export function drawBoost(zone, m, act) {
    zone.replaceChildren();
    zone.classList.remove('is-desc');
    if (!m) {
        zone.append(el('p', 'tb-calm', 'На этот бросок ничего не влияет'));
        return;
    }
    const mode = el('div', 'tb-mode');
    mode.setAttribute('role', 'radiogroup');
    mode.setAttribute('aria-label', 'Мастер сказал');
    for (const [v, n] of ([[-1, 'Помеха'], [0, 'Обычно'], [1, 'Преимущество']])) {
        const b = btn('tb-mode-b' + (v > 0 ? ' is-adv' : v < 0 ? ' is-dis' : ''), () => {
            if (m.adv === v)
                return;
            const no = act.mode(v);
            if (no)
                say(no);
        });
        b.textContent = n;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(m.adv === v));
        if (m.adv === v)
            b.classList.add('is-on');
        mode.append(b);
    }
    zone.append(el('p', 'tb-mode-l', 'Мастер сказал'), mode);
    const list = el('div', 'tb-list');
    for (const it of m.on)
        list.append(card(it, true));
    for (const it of m.items)
        list.append(card(it, false));
    if (list.children.length)
        zone.append(list);
    else
        zone.append(el('p', 'tb-calm', 'Умений и вещей, которые меняют этот бросок, сейчас нет'));
    const quiet = [];
    const mine = new Set(m.on.map((x) => x.n));
    const active = m.active.filter((n) => !mine.has(n));
    if (active.length)
        quiet.push(`Уже в броске: ${active.join(', ')}`);
    if (m.after.length)
        quiet.push(`После броска можно: ${m.after.join(', ')}`);
    for (const q of quiet)
        zone.append(el('p', 'tb-note', q));
    const out = el('p', 'tb-no');
    out.setAttribute('aria-live', 'polite');
    zone.append(out);
    function say(t) { out.textContent = t; }
    function card(it, on) {
        const b = btn('tb-item' + (on ? ' is-on' : ''), () => desc(it, on));
        b.dataset.key = it.key;
        const top = el('span', 'tb-item-t');
        top.append(el('b', 'tb-item-n', it.n));
        if (it.left && !on)
            top.append(el('span', 'tb-item-left', it.left));
        b.append(top, el('span', 'tb-item-w', on ? `применено · ${it.what}` : it.what));
        return b;
    }
    function desc(it, on) {
        zone.replaceChildren();
        zone.classList.add('is-desc');
        const head = el('div', 'tb-desc-h');
        head.append(el('b', 'tb-desc-n', it.n), el('span', 'tb-desc-w', it.what + (it.left && !on ? ` · осталось ${it.left}` : '')));
        const body = el('div', 'tb-desc-t');
        for (const line of String(it.text || '').split('\n').filter(Boolean))
            body.append(el('p', '', line.replace(/\{[a-z]+\|([^}]*)\}/g, '$1')));
        const row = el('div', 'tb-desc-go');
        const no = el('p', 'tb-no');
        const back = btn('tb-back', () => drawBoost(zone, m, act));
        back.textContent = 'Назад';
        const go = btn('tb-apply', () => {
            const r = on ? act.drop(it.key) : act.apply(it);
            if (r)
                no.textContent = r;
        });
        go.textContent = on ? 'Отменить' : 'Применить';
        row.append(back, go);
        zone.append(head, body, no, row);
    }
}
export function drawBoostDone(zone, m) {
    zone.replaceChildren();
    zone.classList.remove('is-desc');
    const used = [...((m === null || m === void 0 ? void 0 : m.on) || []).map((x) => x.n), ...(m && m.adv ? [m.adv > 0 ? 'преимущество от мастера' : 'помеха от мастера'] : [])];
    zone.append(el('p', 'tb-calm', used.length ? `В этом броске: ${used.join(', ')}` : 'Бросок сделан'));
}
