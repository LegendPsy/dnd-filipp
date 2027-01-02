// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tray-boost.js
import { upLine } from './up-line.js';
import { askWords } from './foes-lands.js';
import { soulPick, wailWords } from './souls.js';
import { SOULS, soulsOf } from '../core/souls.js';
import { play } from '../core/journal.js';
import { derive } from '../core/derive.js';
import { rollInfo } from '../core/rolls.js';
import { onOne } from '../core/ctx.js';
import { AFTER_ROLL, fixOf, foeSaid, offers, slotTo } from '../core/offers.js';
import { sayLines } from '../../texts/ru/describe.js';
import { textsOf } from './texts.js';
import { numField } from './fields.js';
import { el } from './tabs/parts.js';
import { advSwitch, deedBtn, softBtn } from './kit.js';
import { plural, roman, ABILITY_OF } from './words.js';
import { RECHARGE_NAMES, DAMAGE } from '../format/dict.js';
import { rollOffers, REST_WHEN } from '../core/gather.js';
import { tileOf, tileEl, wayTile } from './tile.js';
import { markPlace, wholeWords } from './place.js';
import { markInto } from './marks.js';
import { descOf, srcLinks, originBox, actOrigin } from './desc.js';
import { tipOf } from './tips.js';
import { condsText, kindFits, nextBlow } from '../core/when.js';
import { attackCls, spellRow } from '../core/whose.js';
import { spendable, spendName } from '../core/spend.js';
import { GIFTS } from '../format/dict.js';
import { modeSwitch } from './modes.js';
import { liftText } from './lifts.js';
import { workRow } from './rows.js';
const KIND_OF = ({ 'roll.check': 'check', 'roll.save': 'save', 'roll.init': 'init', 'roll.death': 'death', attack: 'attack', 'hp.damage': 'conc', 'conc.check': 'conc' });
export function rollQuery(cmd, sheet, rolled, rules, hero) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _o, _p, _q, _r, _s, _t, _u, _v;
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast') {
        if (cmd.held || !Array.isArray(rolled))
            return null;
        if (rolled.includes('attack')) {
            const a = spellRow(sheet, cmd.spell, cmd.cls) || { kind: 'spell', with: cmd.spell, range: 'ranged', hit: 0 };
            return { kind: 'attack', attack: a, cast: true };
        }
        if (rolled.includes('dmg'))
            return { kind: 'sdmg', spell: cmd.spell };
        return null;
    }
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && cmd.mode === 'hit') {
        const a = (_c = (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, cmd.act)) === null || _c === void 0 ? void 0 : _c.a;
        return { kind: 'attack', attack: { kind: 'item', with: cmd.act, range: String(a === null || a === void 0 ? void 0 : a.atk).startsWith('melee') ? 'melee' : 'ranged', hit: 0 } };
    }
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && !cmd.mode && (rolled === null || rolled === void 0 ? void 0 : rolled.includes('attack'))) {
        const id = (_o = (_k = (_h = (_g = (_f = (_e = (_d = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, cmd.act)) === null || _f === void 0 ? void 0 : _f.a) === null || _g === void 0 ? void 0 : _g.spell) !== null && _h !== void 0 ? _h : (_j = cmd.opts) === null || _j === void 0 ? void 0 : _j.scroll) !== null && _k !== void 0 ? _k : (_l = sheet === null || sheet === void 0 ? void 0 : sheet.shot) === null || _l === void 0 ? void 0 : _l.with) !== null && _o !== void 0 ? _o : '';
        return { kind: 'attack', attack: { kind: 'spell', with: id, range: String((_r = (_q = (_p = rules === null || rules === void 0 ? void 0 : rules.spells) === null || _p === void 0 ? void 0 : _p.get) === null || _q === void 0 ? void 0 : _q.call(_p, id)) === null || _r === void 0 ? void 0 : _r.atk).startsWith('melee') ? 'melee' : 'ranged', hit: 0 }, cast: true };
    }
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && !cmd.mode && (rolled === null || rolled === void 0 ? void 0 : rolled.includes('dmg'))) {
        const by = ((sheet === null || sheet === void 0 ? void 0 : sheet.acts) || []).find((a) => a.id === cmd.act);
        const mine = ((_s = by === null || by === void 0 ? void 0 : by.src) === null || _s === void 0 ? void 0 : _s.kind) === 'spell' && by.from && sheet.acts.some((a) => a.id === 'mm-empowered');
        return mine ? { kind: 'sdmg', spell: by.src.id, act: cmd.act } : null;
    }
    const k = KIND_OF[cmd === null || cmd === void 0 ? void 0 : cmd.t];
    if (!k)
        return null;
    if (k === 'check')
        return cmd.skill ? { kind: 'skill', skill: cmd.skill, ab: cmd.ab } : { kind: 'check', ab: cmd.ab, ...(cmd.tool ? { tool: cmd.tool } : {}) };
    if (k === 'save')
        return { kind: 'save', ab: cmd.ab };
    if (k === 'conc')
        return { kind: 'conc', yes: ['vs:concentration'] };
    if (k === 'attack') {
        const a = ((_t = sheet === null || sheet === void 0 ? void 0 : sheet.shot) === null || _t === void 0 ? void 0 : _t.with) === cmd.with ? sheet.shot : ((_u = sheet === null || sheet === void 0 ? void 0 : sheet.attacks) === null || _u === void 0 ? void 0 : _u.find((x) => x.uid === cmd.with)) || spellRow(sheet, cmd.with, attackCls(hero, cmd)) || ((_v = sheet === null || sheet === void 0 ? void 0 : sheet.attacks) === null || _v === void 0 ? void 0 : _v.find((x) => x.with === cmd.with));
        if (cmd.mode === 'dmg' || cmd.mode === 'crit')
            return { kind: 'dmg', attack: a };
        if (cmd.mode && cmd.mode !== 'hit')
            return null;
        return { kind: 'attack', attack: a };
    }
    return { kind: k };
}
const NOS = (new WeakMap());
export function yesOf(on, cmd) {
    return [...new Set([...((cmd === null || cmd === void 0 ? void 0 : cmd.yes) || []), ...on.flatMap((x) => { var _a; return ((_a = x.patch) === null || _a === void 0 ? void 0 : _a.yes) || []; })])];
}
export function withOn(cmd, on) {
    var _a;
    const out = { ...cmd, ...Object.assign({}, ...on.map((x) => x.patch || {})) };
    const adds = [...(cmd.add || []), ...on.flatMap((x) => { var _a; return ((_a = x.patch) === null || _a === void 0 ? void 0 : _a.add) || []; })];
    if (adds.length)
        out.add = adds;
    const meta = [...new Set([...(cmd.meta || []), ...on.flatMap((x) => { var _a; return ((_a = x.patch) === null || _a === void 0 ? void 0 : _a.meta) || []; })])];
    if (meta.length)
        out.meta = meta;
    const wth = [...new Set([...(((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || []), ...on.flatMap((x) => { var _a, _b; return ((_b = (_a = x.patch) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.with) || []; })])];
    if (cmd.opts || on.some((x) => { var _a; return (_a = x.patch) === null || _a === void 0 ? void 0 : _a.opts; }))
        out.opts = { ...(cmd.opts || {}), ...Object.assign({}, ...on.map((x) => { var _a; return ((_a = x.patch) === null || _a === void 0 ? void 0 : _a.opts) || {}; })), ...(wth.length ? { with: wth } : {}) };
    const yes = yesOf(on, cmd);
    if (yes.length)
        out.yes = yes;
    else
        delete out.yes;
    return out;
}
const NO_RAY = { ray: false, twin: false, twice: '', both: false, kept: false };
export function boostModel(rules, spec) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4;
    const sh0 = derive(spec.base.hero, rules);
    const q0 = rollQuery(spec.cmd, sh0, spec.rolled, rules, spec.base.hero);
    if (!q0)
        return null;
    if (q0.kind === 'dmg')
        return { ...NO_RAY, ...dmgModel(rules, spec, q0, sh0) };
    if (q0.kind === 'sdmg')
        return { ...NO_RAY, ...spellDmgModel(rules, spec, q0, sh0) };
    const yes = yesOf(spec.on, spec.cmd);
    const q = yes.length ? { ...q0, yes: [...(q0.yes || []), ...yes] } : q0;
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
    const patch = Object.assign({}, ...spec.on.map((x) => x.patch || {}));
    const said = (_b = (_a = spec.adv) !== null && _a !== void 0 ? _a : spec.cmd.adv) !== null && _b !== void 0 ? _b : 0;
    const foeBy = q.kind === 'attack' ? foeSaid(hero, rules, q.attack, spec.cmd.foe) : [];
    const effOf = (i, insp = !!(patch.insp || spec.cmd.insp)) => {
        const up = (i.why.adv.length > 0 && i.why.noadv.length === 0) || said > 0 || insp || foeBy.some((x) => x.d > 0);
        const down = !i.nodis && (i.why.dis.length > 0 || said < 0 || foeBy.some((x) => x.d < 0));
        return up === down ? 0 : up ? 1 : -1;
    };
    const sig = (i) => `${effOf(i)}|${i.dice.map((d) => d.f).sort().join(',')}|${i.min}|${i.mod}|${i.luck ? 1 : 0}|${i.fate ? 1 : 0}|${i.fail ? 1 : 0}`;
    const s0 = sig(info);
    const onKeys = new Set(spec.on.map((x) => x.key));
    const stillRolls = (j1) => {
        const r1 = play(j1, { ...spec.cmd, ...patch }, rules, {});
        return !r1.no || r1.no.code === 'need';
    };
    const items = [];
    const tctx = { rules, sheet: sh, hero };
    const inspAny = !!sh.inspReroll;
    if (!inspAny && ((_c = sh.insp) !== null && _c !== void 0 ? _c : 0) > 0 && ['check', 'skill', 'save', 'attack', 'init', 'death', 'conc'].includes(q.kind) && !spec.cmd.insp && !patch.insp && effOf(info, true) !== effOf(info)) {
        items.push({ key: 'insp', n: 'Вдохновение', what: 'преимущество', left: String(sh.insp), cost: ['вдохновение'], text: ((_d = textsOf(rules).rule('insp')) === null || _d === void 0 ? void 0 : _d.f) || '', patch: { insp: true } });
    }
    const offered = rollOffers(sh, rules, hero);
    const armed = new Set((((_e = hero.state) === null || _e === void 0 ? void 0 : _e.act) || []).map((a) => a.id));
    for (const { a, def } of offered.acts) {
        if (armed.has(a.id) || spec.on.some((x) => x.key === 'act:' + a.id || x.key.startsWith('act:' + a.id + ':')))
            continue;
        const res = (_f = sh.res) === null || _f === void 0 ? void 0 : _f[a.res || a.id];
        const item = ((_g = a.src) === null || _g === void 0 ? void 0 : _g.kind) === 'item';
        const t = textsOf(rules).act(a);
        for (const v of actWays(jj, { t: 'use', act: a.id }, rules)) {
            const sh2 = derive(v.r.journal.hero, rules);
            const i1 = rollInfo(sh2, q);
            if (sig(i1) === s0 || !stillRolls(v.r.journal))
                continue;
            const cost = costOf(def, sh, sh2, hero, v.r.journal.hero, a.res || a.id);
            const n = (item ? a.src.n : def.n) || def.n || a.n || ((_h = a.src) === null || _h === void 0 ? void 0 : _h.n) || a.id;
            items.push({
                key: 'act:' + a.id + (v.tag ? ':' + v.tag : ''),
                n: v.word ? `${n} ${v.word}` : n,
                what: def.hook === 'portent' && v.word ? `к20 станет ${v.word}` : whatOf(info, i1),
                left: (res === null || res === void 0 ? void 0 : res.left) !== undefined ? `${res.left}${res.max ? ` из ${res.max}` : ''}` : undefined,
                res: res ? { id: a.res || a.id, r: res } : undefined,
                cost,
                back: (res === null || res === void 0 ? void 0 : res.on) ? [res.on].flat().map((w) => (RECHARGE_NAMES)[w] || '').filter(Boolean).join(' или ') || undefined : undefined,
                text: t ? [liftText({ sheet: sh, rules }, a), ...sayLines(t)].filter(Boolean).join('\n') : (def.note || ''),
                pre: [v.cmd],
                dir: Math.sign(i1.adv - info.adv),
                osrc: a.src,
                econ: def.cost,
                tile: tileOf(tctx, { kind: 'act', act: a }),
                way: v.word || undefined,
            });
        }
    }
    for (const a of offered.spells) {
        if (!a.now || a.on || a.lack || !a.cmd || onKeys.has('act:' + a.id))
            continue;
        const rec = (_k = (_j = rules.spells) === null || _j === void 0 ? void 0 : _j.get) === null || _k === void 0 ? void 0 : _k.call(_j, a.spell);
        const ways = ((_o = (_l = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _l === void 0 ? void 0 : _l.pick) === null || _o === void 0 ? void 0 : _o.length) ? rec.eff.pick.map((p) => p.id) : [undefined];
        for (const way of ways) {
            const cmd = way ? { ...a.cmd, opts: { ...a.cmd.opts, way } } : a.cmd;
            const r = play(jj, cmd, rules, {});
            if (r.no)
                continue;
            const pre = [cmd];
            let j2 = r.journal;
            for (const { a: e } of spendable(rules, j2.hero.state)) {
                if (e.id !== rec.id)
                    continue;
                const r2 = play(j2, { t: 'eff.spend', id: e.id }, rules, {});
                if (!r2.no) {
                    j2 = r2.journal;
                    pre.push({ t: 'eff.spend', id: e.id });
                }
            }
            const sh2 = derive(j2.hero, rules);
            const i1 = rollInfo(sh2, q);
            if (sig(i1) === s0 || !stillRolls(j2))
                continue;
            const pick = way ? rec.eff.pick.find((p) => p.id === way) : undefined;
            const cost = costOf({ cost: rec.time }, sh, sh2, hero, j2.hero, '');
            if (rec.conc || ((_p = rec.eff) === null || _p === void 0 ? void 0 : _p.conc))
                cost.push('концентрация');
            items.push({
                key: 'act:' + a.id,
                n: (pick === null || pick === void 0 ? void 0 : pick.n) ? `${rec.n}: ${pick.n}` : rec.n,
                what: whatOf(info, i1),
                cost,
                text: [rec.note || '', 'Заклинание накладывается на вас: как если бы вы сотворили его перед броском.'].filter(Boolean).join('\n'),
                pre,
                dir: Math.sign(i1.adv - info.adv),
                osrc: { kind: 'spell', id: rec.id, n: rec.n },
                econ: rec.time,
                tile: tileOf(tctx, { kind: 'spell', rec, sp: (sh.spells || []).find((x) => x.id === rec.id) }),
                way: (pick === null || pick === void 0 ? void 0 : pick.n) || undefined,
            });
            break;
        }
    }
    for (const { a, rec } of spendable(rules, hero.state)) {
        if (onKeys.has('spend:' + a.id))
            continue;
        const cmd = { t: 'eff.spend', id: a.id };
        const r = play(jj, cmd, rules, {});
        if (r.no)
            continue;
        const i1 = rollInfo(derive(r.journal.hero, rules), q);
        if (sig(i1) === s0)
            continue;
        const n = spendName(a, rec, rules);
        items.push({
            key: 'spend:' + a.id,
            n,
            what: whatOf(info, i1),
            ...(rec.eff.once ? { cost: [n] } : {}),
            text: [a.by ? `Наложил: ${a.by}.` : '', giftOrSpellText(rules, a)].filter(Boolean).join('\n'),
            pre: [cmd],
            dir: Math.sign(i1.adv - info.adv),
            spend: true,
        });
    }
    const asks = [];
    const onKeysAll = new Set(spec.on.map((x) => x.key));
    const groups = new Map();
    for (const h of info.hints) {
        if (!((_q = h.ask) === null || _q === void 0 ? void 0 : _q.length))
            continue;
        if (h.k === 'check.fail' && !(q.kind === 'skill' && /^(perception|investigation)$/.test(q.skill || '')))
            continue;
        if (q.kind === 'conc' && h.ask.some((a) => a.startsWith('vs:') && a !== 'vs:concentration'))
            continue;
        if (q.kind === 'death')
            continue;
        const g = `yes:${((_r = h.src) === null || _r === void 0 ? void 0 : _r.kind) || ''}:${((_s = h.src) === null || _s === void 0 ? void 0 : _s.id) || ((_t = h.src) === null || _t === void 0 ? void 0 : _t.n) || ''}:${h.k}`;
        const list = groups.get(g) || [];
        list.push(h);
        groups.set(g, list);
    }
    for (const [key, hs] of groups) {
        if (onKeysAll.has(key))
            continue;
        const words = [...new Set(hs.flatMap((h) => h.ask.map((a) => a.trim())))];
        const i1 = rollInfo(sh, { ...q, yes: [...yes, ...words] });
        if (sig(i1) === s0)
            continue;
        const vs = words.every((w) => w.startsWith('vs:') && !w.includes('&')) && hs.every((h) => h.ask.length === 1);
        const phrase = vs
            ? condsText([`vs:${[...new Set(words.flatMap((w) => w.slice(3).split('|')))].join('|')}`])[0]
            : [...new Set(hs.map((h) => condsText(h.ask).join(' и ')))].join(' или ');
        const from = ((_u = hs[0].src) === null || _u === void 0 ? void 0 : _u.n) || ((_v = hs[0].src) === null || _v === void 0 ? void 0 : _v.id) || '';
        const what = whatOf(info, i1);
        asks.push({
            key,
            n: from,
            ask: askWords(sh, words) || (words.length === 1 && /^near:\d+$/.test(words[0]) ? `Цель не дальше ${words[0].slice(5)} футов?` : '') || phrase.charAt(0).toUpperCase() + phrase.slice(1) + '?',
            from,
            src: hs[0].src,
            what,
            text: `${from}: ${what}, если ${phrase}. Это знает только игрок (или скажет мастер), поэтому лист спрашивает.`,
            patch: { yes: words },
            dir: Math.sign(i1.adv - info.adv),
        });
    }
    let no = NOS.get(spec.base);
    if (!no)
        NOS.set(spec.base, (no = new Set()));
    const active = [...new Set([...info.why.adv, ...info.why.dis, ...info.dice].map((x) => { var _a, _b; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.n) || ((_b = x.src) === null || _b === void 0 ? void 0 : _b.id); }).filter(Boolean))];
    const activeSrc = new Map();
    for (const x of [...info.why.adv, ...info.why.dis, ...info.dice])
        if (x.src && (x.src.n || x.src.id) && !activeSrc.has(x.src.n || x.src.id))
            activeSrc.set(x.src.n || x.src.id, x.src);
    const after = [];
    const afterInfo = [];
    for (const o of afterWill(rules, hero, sh, q)) {
        const def = (_y = (_x = (_w = rules.acts) === null || _w === void 0 ? void 0 : _w.get) === null || _x === void 0 ? void 0 : _x.call(_w, o.id)) === null || _y === void 0 ? void 0 : _y.a;
        const c = payWords(def, sh, o.id);
        const view = (sh.acts || []).find((x) => x.id === o.id);
        const t = view ? textsOf(rules).act(view) : undefined;
        const n = (((_z = view === null || view === void 0 ? void 0 : view.src) === null || _z === void 0 ? void 0 : _z.kind) === 'item' ? view.src.n : def === null || def === void 0 ? void 0 : def.n) || o.n;
        afterInfo.push({ n, cost: c.join(', '), src: view === null || view === void 0 ? void 0 : view.src, text: t ? [liftText({ sheet: sh, rules }, view), t.f || t.s, t.up].filter(Boolean).join('\n') : ((def === null || def === void 0 ? void 0 : def.note) || '') });
        after.push(c.length ? `${n} (${c.join(', ')})` : n);
    }
    for (const it of items) {
        if (!it.spend || it.dir)
            continue;
        after.push(it.n);
        afterInfo.push({ n: it.n, cost: (it.cost || []).join(', '), text: `${it.text}\nМожно добавить и после броска, пока мастер не объявил итог: кнопка будет под броском.` });
    }
    if (inspAny && ((_0 = sh.insp) !== null && _0 !== void 0 ? _0 : 0) > 0) {
        after.push('Вдохновение, переброс (вдохновение)');
        afterInfo.push({ n: 'Вдохновение, переброс', cost: 'вдохновение', text: ((_1 = textsOf(rules).rule('insp')) === null || _1 === void 0 ? void 0 : _1.f) || '' });
    }
    const seen = new Set(items.map((x) => x.n));
    const info2 = afterInfo.filter((x) => !seen.has(x.n) && seen.add(x.n));
    const afterL = after.filter((x) => !items.some((it) => x === it.n || x.startsWith(it.n + ' (')));
    const adv = said;
    const eff = effOf(info);
    const src = eff > 0 ? info.why.adv : eff < 0 ? info.why.dis : [];
    const by = [...new Set([...src.map((x) => { var _a; return (_a = x.src) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean), ...(eff > 0 && patch.insp ? ['Вдохновение'] : []), ...foeBy.filter((x) => x.d === eff).map((x) => x.n)])];
    const armedOwn = (((_2 = spec.base.hero.state) === null || _2 === void 0 ? void 0 : _2.act) || []).filter((a) => { var _a, _b, _c, _d, _e; return a.src !== 'other' && (a.left === 'roll' || ((_e = (_d = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.eff) === null || _e === void 0 ? void 0 : _e.once)); });
    const armedDir = (id) => (info.why.adv.some((x) => { var _a; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.id) === id; }) ? 1 : info.why.dis.some((x) => { var _a; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.id) === id; }) ? -1 : 0);
    const armedL = armedOwn.map((a) => { var _a, _b, _c, _d; return ({ id: a.id, n: ((_d = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n) || a.id, dir: armedDir(a.id) }); }).filter((a) => a.dir);
    const ray = !!spec.cmd.ray;
    const advAny = info.why.adv.length > 0 || said > 0 || !!patch.insp || foeBy.some((x) => x.d > 0);
    const disAny = !info.nodis && (info.why.dis.length > 0 || said < 0 || foeBy.some((x) => x.d < 0));
    let twice = '';
    if (ray) {
        const lucky = (x) => /^act:lucky/.test(x.key) && !x.dir;
        const drop = items.filter((x) => (advAny && ((x.dir || 0) > 0 || x.key === 'insp')) || (disAny && (x.dir || 0) < 0) || lucky(x));
        if (drop.some((x) => (x.dir || 0) > 0 || x.key === 'insp'))
            twice = 'Преимущество уже есть. Второе ничего не добавит, поэтому другие способы скрыты.';
        for (const x of drop)
            items.splice(items.indexOf(x), 1);
        const own = spec.on.find((x) => x.dir > 0 || x.key === 'insp');
        if (own && adv > 0)
            twice = `Преимущество уже дал мастер. Отмените «${own.n}», чтобы не тратить впустую.`;
        for (const x of drop.filter(lucky)) {
            const y = info2.some((z) => z.n === x.n) ? null : afterInfo.find((z) => z.n === x.n);
            if (y) {
                info2.push(y);
                afterL.push(y.n);
            }
        }
    }
    return { ray, twin: ray && !!((_4 = (_3 = spec.base.hero.state) === null || _3 === void 0 ? void 0 : _3.rays) === null || _4 === void 0 ? void 0 : _4.twin), twice, both: ray && advAny && disAny, kept: false, q, items, asks, no, on: spec.on, adv, eff, by, armed: armedL, active, activeSrc: [...activeSrc.values()], after: [...new Set(afterL)], afterInfo: info2, rules, sheet: sh };
}
function trayTile(it, onTap, o = {}) {
    const t = it.tile || { kind: 'basic', id: it.key, n: it.n, lvl: 0, cost: '', gist: '', res: null, spent: false };
    const num = /^\d+$/.test(it.way || '');
    const state = o.on ? 'применено' : it.same ? it.way : num || !t.gist ? it.what : undefined;
    const b = tileEl(t, onTap, { cls: 'tb-item' + (o.cls ? ' ' + o.cls : '') + (o.on ? ' is-on' : ''), state, note: num || it.same ? undefined : it.way, lit: true });
    b.dataset.key = it.key;
    return b;
}
function costSay(c) {
    const [n, what] = c.split(' · ');
    return what ? `${what}: ${n}` : c;
}
export function pairAfter(m, list) {
    if (!m)
        return list;
    const many = new Set(list.filter((a) => a.same).map((a) => a.same));
    if (many.size)
        m.items = m.items.filter((x) => !many.has(x.n));
    return list.filter((a) => {
        if (a.same)
            return true;
        if (m.on.some((x) => !x.ask && x.n === a.n))
            return false;
        const i = m.items.findIndex((x) => x.n === a.n);
        if (i < 0)
            return true;
        const x = m.items[i];
        m.items[i] = { ...x, what: a.what, text: a.text || x.text, tile: x.tile && a.tile ? { ...x.tile, gist: a.tile.gist } : x.tile || a.tile };
        return false;
    });
}
export { REST_WHEN };
export const AFTER_EVENT = ({ check: 'fail-check', skill: 'fail-check', init: 'fail-check', save: 'fail-save', death: 'fail-save', conc: 'fail-save' });
export function afterWill(rules, hero, sh, q) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const evs = q.kind === 'attack'
        ? [{ t: 'attack', with: (_b = (_a = q.attack) === null || _a === void 0 ? void 0 : _a.uid) !== null && _b !== void 0 ? _b : (_c = q.attack) === null || _c === void 0 ? void 0 : _c.with }, { t: 'miss', with: (_e = (_d = q.attack) === null || _d === void 0 ? void 0 : _d.uid) !== null && _e !== void 0 ? _e : (_f = q.attack) === null || _f === void 0 ? void 0 : _f.with }]
        : AFTER_EVENT[q.kind] ? [{ t: AFTER_EVENT[q.kind] }] : [];
    const out = [];
    for (const ev of evs) {
        for (const o of offers(hero, (ev), rules).list) {
            const fix = o.kind === 'act' || o.kind === 'spell' ? fixOf(rules, o) : undefined;
            if ((o.kind !== 'act' && !fix) || o.auto || out.some((x) => x.id === o.id))
                continue;
            const { hook, kinds } = fix || {};
            if (kinds && q.kind !== 'attack' && !kindFits(kinds, { kind: q.kind, of: (_g = q.skill) !== null && _g !== void 0 ? _g : q.ab }))
                continue;
            const fits = q.kind === 'attack' ? true : hook === 'reroll-fail' || AFTER_ROLL.has(hook);
            if (!fits)
                continue;
            const ok = o.can || !!o.need || ((_h = o.no) === null || _h === void 0 ? void 0 : _h.code) === 'need' || (q.kind === 'death' && ((_j = o.no) === null || _j === void 0 ? void 0 : _j.code) === 'zero');
            if (ok)
                out.push({ id: o.id, n: o.n });
        }
    }
    return out;
}
export function actWays(jj, cmd, rules) {
    var _a, _b;
    const r = play(jj, cmd, rules, {});
    if (!r.no)
        return [{ cmd, r }];
    const need = r.no.code === 'need' ? r.no.need : undefined;
    if (!(need === null || need === void 0 ? void 0 : need.field) || !Array.isArray(need.from))
        return [];
    if (need.field === 'self') {
        const c2 = { ...cmd, opts: { ...(cmd.opts || {}), self: true } };
        const r2 = play(jj, c2, rules, {});
        return r2.no ? [] : [{ cmd: c2, r: r2 }];
    }
    const out = [];
    for (const v of need.from.slice(0, 8)) {
        const id = v && typeof v === 'object' ? v.id : v;
        const c2 = { ...cmd, opts: { ...(cmd.opts || {}), [need.field]: id } };
        const r2 = play(jj, c2, rules, {});
        if (!r2.no)
            out.push({ cmd: c2, r: r2, tag: String(id), word: String((_b = (v && typeof v === 'object' ? v.n : (_a = need.words) === null || _a === void 0 ? void 0 : _a[String(v)])) !== null && _b !== void 0 ? _b : v) });
    }
    return out;
}
function giftOrSpellText(rules, a) {
    var _a, _b, _c, _d, _e, _f;
    const g = a.gift ? (GIFTS)[a.gift] : undefined;
    if (g)
        return g.note.charAt(0).toUpperCase() + g.note.slice(1) + '.';
    const sp = (_b = (_a = rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.spell || a.id);
    if (sp === null || sp === void 0 ? void 0 : sp.note)
        return sp.note.charAt(0).toUpperCase() + sp.note.slice(1) + '.';
    return ((_f = (_e = (_d = (_c = rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, a.id)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.note) || '';
}
const diceLine = (e) => {
    var _a, _b, _c, _d;
    const by = new Map();
    for (const d of e.dice || [])
        by.set((_b = (_a = d.d) !== null && _a !== void 0 ? _a : d.f) !== null && _b !== void 0 ? _b : d, (by.get((_d = (_c = d.d) !== null && _c !== void 0 ? _c : d.f) !== null && _d !== void 0 ? _d : d) || 0) + 1);
    const parts = [...by].map(([f, n]) => `${n}к${f}`);
    if (e.mod)
        parts.push(String(Math.abs(e.mod)));
    return parts.join(e.mod < 0 && parts.length > 1 ? ' − ' : ' + ') || '0';
};
const noteLine = (n) => (n ? `${n[0].toUpperCase()}${n.slice(1)}${/[.!?]$/.test(n) ? '' : '.'}` : '');
function dmgModel(rules, spec, q, sh0) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x;
    const hero = spec.base.hero;
    const cmd0 = spec.cmd;
    const onKeys = new Set(spec.on.map((x) => x.key));
    const adds0 = [...(cmd0.add || []), ...spec.on.flatMap((x) => { var _a; return ((_a = x.patch) === null || _a === void 0 ? void 0 : _a.add) || []; })];
    const cur = withOn(cmd0, spec.on);
    const r0 = play(spec.base, cur, rules, {});
    const crit = cmd0.mode === 'crit';
    const o = offers(hero, { t: 'my-hit', with: cmd0.with, crit, ...(cmd0.foe ? { foe: cmd0.foe } : {}) }, rules);
    const wName = ((_a = q.attack) === null || _a === void 0 ? void 0 : _a.n) || ((_b = q.attack) === null || _b === void 0 ? void 0 : _b.name) || '';
    const lines = [];
    if (!r0.no) {
        const byDice = !!((_c = r0.out) === null || _c === void 0 ? void 0 : _c.chaos);
        for (const e of (r0.events || []).filter((x) => x.t === 'roll' && !x.re)) {
            const kind = byDice ? '· вид урона решат к8' : (e.tags || []).map((t) => dmgW(t)).filter(Boolean).join(', ');
            lines.push(`${diceLine(e)}${kind ? ' ' + kind : ''}`);
        }
    }
    const why = [];
    if (crit)
        why.push('крит: кости урона удвоены');
    for (const x of o.list)
        if (x.auto && x.can)
            why.push(x.n);
    for (const p of o.plus || [])
        why.push(`${p.n} +${p.v}`);
    if (cur.power)
        why.push('−5 к атаке, +10 к урону');
    const items = [];
    const nope = [];
    const sh1 = r0.no ? sh0 : derive(r0.journal.hero, rules);
    const done = new Set(adds0.map((c) => JSON.stringify(c)));
    for (const x of o.list.flatMap((v) => byType(v, rules))) {
        if (x.auto || nextBlow(rules, x.id) || onKeys.has('add:' + x.id) || done.has(JSON.stringify(x.cmd)))
            continue;
        if (!x.can) {
            if ((_d = x.no) === null || _d === void 0 ? void 0 : _d.n)
                nope.push({ n: x.n, no: x.no.n });
            continue;
        }
        const r1 = play(spec.base, { ...cur, add: [...adds0, x.cmd] }, rules, {});
        if (r1.no) {
            nope.push({ n: x.n, no: r1.no.n });
            continue;
        }
        const id = ((_e = x.cmd) === null || _e === void 0 ? void 0 : _e.spell) || ((_f = x.cmd) === null || _f === void 0 ? void 0 : _f.act) || x.id;
        const def = (((_g = x.cmd) === null || _g === void 0 ? void 0 : _g.spell) ? (_j = (_h = rules.spells) === null || _h === void 0 ? void 0 : _h.get) === null || _j === void 0 ? void 0 : _j.call(_h, id) : ((_o = (_l = (_k = rules.acts) === null || _k === void 0 ? void 0 : _k.get) === null || _l === void 0 ? void 0 : _l.call(_k, id)) === null || _o === void 0 ? void 0 : _o.a) || ((_q = (_p = rules.spells) === null || _p === void 0 ? void 0 : _p.get) === null || _q === void 0 ? void 0 : _q.call(_p, id))) || {};
        const t = ((_r = x.cmd) === null || _r === void 0 ? void 0 : _r.spell) ? textsOf(rules).spell(id) : textsOf(rules).act({ id });
        const cry = wailWords(sh0, id);
        const dice = (x.dmg || []).filter((d) => String(d.d) !== '0');
        const whatOf = (list) => [list.length ? list.map((d) => `+${String(d.d).replace(/^1d/, 'к').replace(/(\d+)d/, '$1к')} ${dmgW(d.t)}`.trim()).join(', ') : '', x.save ? 'цель делает спасбросок' : ''].filter(Boolean).join(' · ');
        const what = whatOf(dice);
        const costBy = (r) => costOf({ cost: x.cost || def.cost }, sh1, derive(r.journal.hero, rules), r0.no ? hero : r0.journal.hero, r.journal.hero, id);
        items.push({
            key: 'add:' + x.id,
            n: x.n,
            what: (cry === null || cry === void 0 ? void 0 : cry.what) || what || addWord(def, x),
            cost: costBy(r1),
            text: (cry === null || cry === void 0 ? void 0 : cry.text) || [((_s = x.ask) === null || _s === void 0 ? void 0 : _s.length) ? `Только если ${x.ask.join('; ')}.` : '', t ? sayLines(t).join('\n') : noteLine(x.note || def.note)].filter(Boolean).join('\n'),
            patch: { add: [x.cmd] },
            ...(dice.length || cry ? {} : { mute: true }),
            ...(((_t = x.slots) === null || _t === void 0 ? void 0 : _t.length) > 1 ? {
                slots: x.slots,
                slotAt: (s) => {
                    var _a;
                    const add = slotTo(x.cmd, s);
                    const r = play(spec.base, { ...cur, mode: 'dmg', add: [...adds0, add] }, rules, {});
                    const mine = r.no ? [] : (((_a = r.out) === null || _a === void 0 ? void 0 : _a.adds) || []).filter((y) => { var _a, _b; return y.act === id || ((_b = (_a = def.eff) === null || _a === void 0 ? void 0 : _a.acts) === null || _b === void 0 ? void 0 : _b.some((a) => a.id === y.act)); }).flatMap((y) => y.rolls);
                    const rolls = r.no ? [] : (r.events || []).filter((e) => e.t === 'roll' && mine.includes(e.id));
                    return { what: whatOf(rolls.map((e) => { var _a, _b; return ({ d: `${e.dice.length}d${(_a = e.dice[0]) === null || _a === void 0 ? void 0 : _a.d}`, t: (_b = e.tags) === null || _b === void 0 ? void 0 : _b[0] }); })) || what, cost: r.no ? [] : costBy(r), patch: { add: [add] } };
                },
            } : {}),
            ...(((_u = def.pay) === null || _u === void 0 ? void 0 : _u.some((p) => p.res === SOULS)) ? { souls: { names: soulsOf(hero, sh0), src: (_v = sh0.res[SOULS]) === null || _v === void 0 ? void 0 : _v.src } } : {}),
        });
    }
    if (((_w = q.attack) === null || _w === void 0 ? void 0 : _w.kind) === 'spell') {
        for (const mm of ['empowered', 'transmuted']) {
            if ((cur.meta || []).includes(mm) || [...onKeys].some((k) => k === 'meta:' + mm || k.startsWith(`meta:${mm}:`)))
                continue;
            items.push(...metaItem(rules, spec.base, cur, sh0, r0, 'mm-' + mm, { meta: [mm] }, nope));
        }
    }
    if (((_x = q.attack) === null || _x === void 0 ? void 0 : _x.savage) && !cur.savage && !onKeys.has('savage')) {
        items.push({ key: 'savage', n: 'Дикий атакующий', what: 'кости оружия дважды, лучшее', text: 'Перебросить кости урона оружия и взять лучший результат. Раз в ход.', patch: { savage: true } });
    }
    items.push(...inspDmg(sh0, spec, r0));
    return { kind: 'dmg', q, items, asks: [], no: new Set(), on: spec.on, adv: 0, eff: 0, by: [], armed: [], active: [], activeSrc: [], after: [], afterInfo: [], rules, sheet: sh0, lines, why, nope, wName, crit };
}
function byType(x, rules) {
    var _a, _b, _c, _d, _e, _f, _g;
    const kinds = x.can && ((_a = x.cmd) === null || _a === void 0 ? void 0 : _a.act) && !((_b = x.cmd.opts) === null || _b === void 0 ? void 0 : _b.type) ? (_g = (((_f = (_e = (_d = (_c = rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, x.cmd.act)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.dmg) || []).find((d) => Array.isArray(d.t))) === null || _g === void 0 ? void 0 : _g.t : null;
    if (!kinds || x.auto || (x.dmg || []).some((d) => typeof d.t === 'string'))
        return [x];
    return kinds.map((t) => { var _a; return ({ ...x, id: `${x.id}:${t}`, n: `${x.n}: ${dmgW(t)}`, dmg: (_a = x.dmg) === null || _a === void 0 ? void 0 : _a.map((d) => ({ ...d, t })), cmd: { ...x.cmd, opts: { ...x.cmd.opts, type: t } } }); });
}
const DMG_ALTER = new Set(['dmg.reroll', 'dmg.max', 'dmg.type']);
function metaItem(rules, base, cur, sh0, r0, id, patch, nope) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const view = (sh0.acts || []).find((a) => a.id === id);
    const def = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) === null || _c === void 0 ? void 0 : _c.a;
    if (!view || !def)
        return [];
    const n = def.n || ((_d = view.src) === null || _d === void 0 ? void 0 : _d.n) || id;
    const r1 = play(base, withOn(cur, [{ patch }]), rules, {});
    if (r1.no) {
        if (r1.no.code === 'need' && ((_e = r1.no.need) === null || _e === void 0 ? void 0 : _e.field) === 'to' && !patch.to && !((_f = patch.opts) === null || _f === void 0 ? void 0 : _f.to)) {
            return (r1.no.need.from || []).flatMap((to) => metaItem(rules, base, cur, sh0, r0, id, cur.t === 'cast' ? { ...patch, opts: { ...(patch.opts || {}), to } } : { ...patch, to }, nope));
        }
        if (!['meta-if', 'meta-atk', 'with-if', 'none', 'meta-one', 'meta-dmg'].includes(r1.no.code))
            nope.push({ n, no: r1.no.n });
        return [];
    }
    const alter = (def.alter || []).find((a) => DMG_ALTER.has(a.k));
    const t = textsOf(rules).act(view);
    const h0 = r0.no ? base.hero : r0.journal.hero;
    const to = patch.to || ((_g = patch.opts) === null || _g === void 0 ? void 0 : _g.to);
    const toW = to ? dmgW(to) : '';
    const emp = (alter === null || alter === void 0 ? void 0 : alter.k) === 'dmg.reroll' && cur.t === 'attack' && cur.from > 0 ? (_h = base.hero.state) === null || _h === void 0 ? void 0 : _h.emp : null;
    const left = emp && emp.spell === cur.with ? emp.left : 0;
    return [{
            key: (patch.meta ? 'meta:' : 'with:') + (((_j = patch.meta) === null || _j === void 0 ? void 0 : _j[0]) || id) + (to ? ':' + to : ''), n: to ? `${n}: ${toW}` : n,
            what: (alter === null || alter === void 0 ? void 0 : alter.k) === 'dmg.max' ? 'урон по максимуму' : (alter === null || alter === void 0 ? void 0 : alter.k) === 'dmg.type' ? `вид урона станет: ${toW}` : left ? `уже оплачено, осталось костей: ${left}` : 'перебросить кубики урона',
            cost: costOf({ cost: def.cost }, derive(h0, rules), derive(r1.journal.hero, rules), h0, r1.journal.hero, view.res || id),
            text: t ? sayLines(t).join('\n') : def.note || '',
            osrc: view.src,
            patch,
            ...(to ? { tile: { kind: 'basic', id: id + ':' + to, n: `${n}: ${toW}`, lvl: 0, cost: '', gist: '', res: null, spent: false, dmg: to } } : {}),
            ...((alter === null || alter === void 0 ? void 0 : alter.k) === 'dmg.reroll' && ((_k = r1.out) === null || _k === void 0 ? void 0 : _k.empowered) ? { pick: { max: r1.out.empowered.max, of: cur.id || cur.act || cur.with } } : {}),
        }];
}
function spellDmgModel(rules, spec, q, sh0) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _o, _p, _q;
    const rec = rules.spells.get(q.spell);
    const onKeys = new Set(spec.on.map((x) => x.key));
    const cur = withOn(spec.cmd, spec.on);
    const r0 = play(spec.base, cur, rules, {});
    const rolls = r0.no ? [] : (r0.events || []).filter((x) => x.t === 'roll' && x.kind === 'dmg' && !x.re);
    const lines = [];
    for (const e of rolls) {
        const kind = (e.tags || []).map((t) => dmgW(t)).filter(Boolean).join(', ');
        lines.push(`${diceLine(e)}${kind ? ' ' + kind : ''}`);
    }
    const c0 = r0.no ? {} : ((_a = r0.out) === null || _a === void 0 ? void 0 : _a.cast) || {};
    const why = [];
    if (c0.max)
        why.push('урон по максимуму');
    if (!r0.no && ((_b = r0.out) === null || _b === void 0 ? void 0 : _b.swap))
        why.push(`вид урона: ${dmgW(r0.out.swap.to)} вместо «${dmgW(r0.out.swap.from)}»`);
    for (const id of c0.auto || [])
        why.push(((_f = (_e = (_d = (_c = rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, id)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.n) || id);
    const items = [];
    const nope = [];
    const seen = new Set();
    for (const v of sh0.acts || []) {
        const def = (_j = (_h = (_g = rules.acts) === null || _g === void 0 ? void 0 : _g.get) === null || _h === void 0 ? void 0 : _h.call(_g, v.id)) === null || _j === void 0 ? void 0 : _j.a;
        if (q.act && v.id !== 'mm-empowered')
            continue;
        if (seen.has(v.id) || !((def === null || def === void 0 ? void 0 : def.alter) || []).some((a) => DMG_ALTER.has(a.k)))
            continue;
        seen.add(v.id);
        const meta = v.id.startsWith('mm-');
        if (!meta && !([]).concat(def.when || []).includes('cast'))
            continue;
        const key = meta ? v.id.slice(3) : v.id;
        const k0 = (meta ? 'meta:' : 'with:') + key;
        if ([...onKeys].some((k) => k === k0 || k.startsWith(k0 + ':')) || (meta ? cur.meta || [] : ((_k = cur.opts) === null || _k === void 0 ? void 0 : _k.with) || []).includes(key))
            continue;
        const card = !meta && def.alter.some((x) => x.k === 'dmg.max');
        items.push(...metaItem(rules, spec.base, cur, sh0, r0, v.id, meta ? { meta: [key] } : { opts: { with: [v.id] } }, nope).map((x) => (card ? { ...x, card } : x)));
    }
    const afterInfo = [];
    if (!r0.no && rolls.length && !q.act) {
        const sh1 = derive(r0.journal.hero, rules);
        for (const o of offers(r0.journal.hero, { t: 'my-dmg', rolls: rolls.map((e) => e.id), spell: q.spell, ...(c0.cls ? { cls: c0.cls } : {}), ...(c0.slot ? { slot: c0.slot } : {}) }, rules).list) {
            if (o.auto || (!o.can && !o.need && ((_l = o.no) === null || _l === void 0 ? void 0 : _l.code) !== 'need') || afterInfo.some((x) => x.n === o.n))
                continue;
            const def = (_q = (_p = (_o = rules.acts) === null || _o === void 0 ? void 0 : _o.get) === null || _p === void 0 ? void 0 : _p.call(_o, o.id)) === null || _q === void 0 ? void 0 : _q.a;
            const view = (sh1.acts || []).find((a) => a.id === o.id);
            const t = view ? textsOf(rules).act(view) : undefined;
            afterInfo.push({ n: o.n, cost: payWords(def, sh1, (view === null || view === void 0 ? void 0 : view.res) || o.id).join(', '), text: t ? [liftText({ sheet: sh1, rules }, view), t.f || t.s, t.up].filter(Boolean).join('\n') : (def === null || def === void 0 ? void 0 : def.note) || '', src: view === null || view === void 0 ? void 0 : view.src });
        }
    }
    items.push(...inspDmg(sh0, spec, r0));
    return { kind: 'dmg', q, items, asks: [], no: new Set(), on: spec.on, adv: 0, eff: 0, by: [], armed: [], active: [], activeSrc: [], after: afterInfo.map((x) => x.n), afterInfo, rules, sheet: sh0, lines, why, nope, wName: (rec === null || rec === void 0 ? void 0 : rec.n) || '', crit: false, spell: true };
}
const dmgW = (t) => ((DAMAGE)[t] || '').toLowerCase();
const ECON = ({ action: 'действие', bonus: 'бонусное действие', reaction: 'реакция' });
export function costOf(def, sh, sh2, h, h2, own) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _o, _p, _q, _r;
    const out = [];
    if (ECON[def.cost])
        out.push(ECON[def.cost]);
    for (const [id, r] of Object.entries(sh.res || {})) {
        const d = ((_a = (r).left) !== null && _a !== void 0 ? _a : 0) - ((_d = (_c = (_b = sh2.res) === null || _b === void 0 ? void 0 : _b[id]) === null || _c === void 0 ? void 0 : _c.left) !== null && _d !== void 0 ? _d : 0);
        if (!(d > 0))
            continue;
        const rr = (r);
        if (id === own)
            out.push(`${d} ${plural(d, 'использование', 'использования', 'использований')}`);
        else
            out.push(`${d} · ${rr.n || id}`);
    }
    const lv = (s) => (s.slots || []).map((x) => x.left);
    const s0 = lv(sh), s1 = lv(sh2);
    (sh.slots || []).forEach((x, k) => {
        var _a;
        const d = s0[k] - ((_a = s1[k]) !== null && _a !== void 0 ? _a : 0);
        if (d > 0)
            out.push(`${d > 1 ? d + ' ' : ''}${plural(d, 'ячейка', 'ячейки', 'ячеек')} ${roman(x.lvl)} круга`);
    });
    for (const [uid, c] of Object.entries(sh.charges || {})) {
        const d = ((_e = (c).left) !== null && _e !== void 0 ? _e : 0) - ((_h = (_g = (_f = sh2.charges) === null || _f === void 0 ? void 0 : _f[uid]) === null || _g === void 0 ? void 0 : _g.left) !== null && _h !== void 0 ? _h : 0);
        if (d > 0)
            out.push(`${d} ${plural(d, 'заряд', 'заряда', 'зарядов')}`);
    }
    const bag = (x) => { var _a; return new Map((((_a = x.bag) === null || _a === void 0 ? void 0 : _a.items) || []).map((i) => { var _a; return [i.uid, (_a = i.n) !== null && _a !== void 0 ? _a : 1]; })); };
    const b0 = bag(h), b1 = bag(h2);
    for (const [uid, n] of b0) {
        const d = n - ((_j = b1.get(uid)) !== null && _j !== void 0 ? _j : 0);
        if (d > 0)
            out.push(`вещь расходуется${b1.has(uid) ? `, останется ${b1.get(uid)}` : ', это последняя'}`);
    }
    const hp = ((_o = (_l = (_k = h.state) === null || _k === void 0 ? void 0 : _k.hp) === null || _l === void 0 ? void 0 : _l.cur) !== null && _o !== void 0 ? _o : 0) - ((_r = (_q = (_p = h2.state) === null || _p === void 0 ? void 0 : _p.hp) === null || _q === void 0 ? void 0 : _q.cur) !== null && _r !== void 0 ? _r : 0);
    if (hp > 0)
        out.push(`${hp} ${plural(hp, 'хит', 'хита', 'хитов')}`);
    return [...new Set(out)];
}
export function payWords(def, sh, own) {
    var _a, _b, _c, _d, _e;
    if (!def)
        return [];
    const out = [];
    if (ECON[def.cost])
        out.push(ECON[def.cost]);
    if (((_b = (_a = sh.res) === null || _a === void 0 ? void 0 : _a[def.res || own]) === null || _b === void 0 ? void 0 : _b.max) !== undefined)
        out.push('1 использование');
    for (const p of def.pay || []) {
        const n = typeof p.n === 'number' ? p.n : typeof p.charges === 'number' ? p.charges : typeof p.hp === 'number' ? p.hp : undefined;
        if (p.soft || p.gain)
            continue;
        if (p.res && !Array.isArray(p.res)) {
            const r = (_d = (_c = sh.res) === null || _c === void 0 ? void 0 : _c[p.res]) !== null && _d !== void 0 ? _d : (_e = sh.res) === null || _e === void 0 ? void 0 : _e[p.also];
            if (r === null || r === void 0 ? void 0 : r.free)
                continue;
            out.push(`${n !== null && n !== void 0 ? n : ''}${n !== undefined ? ' · ' : ''}${(r === null || r === void 0 ? void 0 : r.n) || p.res}`);
        }
        else if (p.slot !== undefined)
            out.push(p.slot === 'any' ? 'ячейка' : `ячейка ${roman(p.slot)} круга`);
        else if (p.charges !== undefined)
            out.push(n !== undefined ? `${n} ${plural(n, 'заряд', 'заряда', 'зарядов')}` : 'заряды');
        else if (p.item !== undefined)
            out.push('вещь расходуется');
        else if (p.gp !== undefined)
            out.push(`${p.gp} зм`);
        else if (p.hd !== undefined)
            out.push('кость хитов');
        else if (p.hp !== undefined)
            out.push(n !== undefined ? `${n} ${plural(n, 'хит', 'хита', 'хитов')}` : 'хиты');
    }
    return [...new Set(out)];
}
function whatOf(a, b) {
    const out = [];
    if (b.fail && !a.fail)
        return 'провал без броска';
    if (b.adv > a.adv)
        out.push(a.adv < 0 && b.why.dis.length < a.why.dis.length ? 'без помехи' : 'преимущество');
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
    if (b.luck && !a.luck)
        out.push('ещё один к20, берётся наибольший');
    if (b.fate && !a.fate)
        out.push('к20 не бросается: число уже выбрано');
    if (b.mod !== a.mod)
        out.push(`${b.mod > a.mod ? '+' : '−'}${Math.abs(b.mod - a.mod)}`);
    return out.join(', ') || 'меняет бросок';
}
export function drawBoost(zone, m, act) {
    var _a;
    const again = act.again || (() => drawBoost(zone, m, act));
    if (m) {
        readLinks(zone, m.rules);
        ZONE_CTX.set(zone, { rules: m.rules, sheet: m.sheet });
    }
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why');
    if (!m) {
        zone.append(el('p', 'tb-calm', 'На этот бросок ничего не влияет'));
        return;
    }
    const out = el('p', 'tb-no');
    out.setAttribute('aria-live', 'polite');
    if (((m)).kind === 'dmg') {
        drawDmg();
        return;
    }
    const eff = (_a = m.eff) !== null && _a !== void 0 ? _a : m.adv;
    const mode = m.ray ? advSwitch({ on: m.adv, by: [] }, (v) => { const no = act.mode(v, {}); if (no)
        say(no); }) : advSwitch({ on: eff, by: eff && m.adv !== eff ? m.by : [] }, (v) => {
        const clash = (d) => !!d && d !== v;
        const drop = m.on.filter((it) => clash(it.dir)).map((it) => it.key);
        const end = (m.armed || []).filter((a) => clash(a.dir)).map((a) => a.id);
        const no = act.mode(v, { drop, end });
        if (no)
            say(no);
    });
    zone.append(el('p', 'tb-mode-l', m.ray ? (m.twin ? 'Мастер сказал про эту цель' : 'Мастер сказал про этот луч') : 'Мастер сказал'), mode);
    if (m.ray) {
        if (m.kept)
            zone.append(el('p', 'tb-calm ray-kept', m.twin ? 'Осталось от прошлой цели. К этой не относится? Нажмите ещё раз, чтобы снять.' : 'Осталось от прошлого луча. Этот летит в другую цель? Нажмите ещё раз, чтобы снять.'));
        if (m.both)
            zone.append(el('p', 'ray-say', 'Преимущество и помеха гасят друг друга: обычный бросок'));
        else if (m.twice)
            zone.append(el('p', 'tb-calm', m.twice));
    }
    const asksOn = m.on.filter((it) => it.ask);
    const asksNew = (m.asks || []).filter((it) => { var _a; return !((_a = m.no) === null || _a === void 0 ? void 0 : _a.has(it.key)); });
    if (asksOn.length || asksNew.length) {
        const box = el('div', 'tb-asks');
        for (const it of [...asksOn, ...asksNew])
            box.append(askRow(it, asksOn.includes(it)));
        zone.append(box);
    }
    const list = markPlace(el('div', 'tb-list'), 'tray.before');
    for (const it of m.on)
        if (!it.hide && !it.ask)
            list.append(card(it, true));
    for (const it of m.items)
        list.append(card(it, false));
    if (list.children.length)
        zone.append(list);
    else if (!asksOn.length && !asksNew.length && !m.twice)
        zone.append(el('p', 'tb-calm', 'Умений и вещей, которые меняют этот бросок, сейчас нет'));
    const mine = new Set(m.on.map((x) => x.n));
    const active = (m.activeSrc || []).filter((x) => !mine.has(x.n || x.id));
    if (active.length) {
        const p = el('p', 'tb-note src-of');
        p.append('Уже в броске: ', srcLinks(ZONE_CTX.get(zone) || { rules: m.rules }, active));
        zone.append(p);
    }
    if (m.after.length)
        zone.append(afterBox(m.afterInfo || m.after.map((x) => ({ n: x, cost: '', text: '', src: undefined }))));
    zone.append(out);
    wholeWords(zone);
    function say(t) { out.textContent = t; }
    function drawDmg() {
        var _a;
        const dm = (m);
        const head = el('div', 'tb-dmg');
        head.append(el('p', 'tb-mode-l', dm.crit ? 'Бросок урона крита' : 'Бросок урона'));
        const what = el('p', 'tb-dmg-what');
        what.append(el('b', '', dm.lines.join(' + ') || '—'));
        if (dm.wName)
            what.append(el('span', '', ` · ${dm.wName}`));
        head.append(what);
        if (dm.why.length)
            head.append(el('p', 'tb-note', 'Уже в броске: ' + dm.why.join(', ')));
        zone.append(head);
        const list = markPlace(el('div', 'tb-list'), 'tray.before');
        for (const it of dm.on)
            if (!it.hide)
                list.append(card(it, true));
        for (const it of dm.items)
            list.append(card(it, false));
        if (list.children.length) {
            zone.append(el('p', 'tb-mode-l', dm.spell ? 'Можно изменить урон' : 'Можно добавить к урону'), list);
        }
        else
            zone.append(el('p', 'tb-calm', dm.spell ? 'Изменить этот урон сейчас нечем' : 'Добавить к этому урону сейчас нечего'));
        if (dm.nope.length) {
            const box = el('div', 'tb-after');
            box.append(el('p', 'tb-after-h', 'Сейчас нельзя'));
            for (const x of dm.nope) {
                box.append(workRow(x.n, x.no, []));
            }
            zone.append(box);
        }
        if ((_a = dm.afterInfo) === null || _a === void 0 ? void 0 : _a.length)
            zone.append(afterBox(dm.afterInfo));
        zone.append(out);
        wholeWords(zone);
    }
    function afterBox(list) {
        const box = el('div', 'tb-after tb-later');
        box.append(el('p', 'tb-after-h', 'После броска можно'));
        for (const a of list) {
            const row = wayTile(a.n, a.cost ? costSay(a.cost) : 'после броска', () => { const c0 = ZONE_CTX.get(zone) || { rules: m === null || m === void 0 ? void 0 : m.rules, sheet: m === null || m === void 0 ? void 0 : m.sheet }; read(zone, { title: a.n, sub: a.cost ? `после броска · тратит: ${a.cost}` : 'после броска', text: a.text || 'Предложит себя после броска.', origin: a.src ? actOrigin(c0, { src: a.src }, a.n) : undefined, kind: true }, m === null || m === void 0 ? void 0 : m.rules); });
            box.append(row);
        }
        return box;
    }
    function askRow(it, on) {
        const w = el('span', 'tb-ask-w');
        if (it.src)
            w.append(srcLinks(ZONE_CTX.get(zone) || { rules: m === null || m === void 0 ? void 0 : m.rules }, [it.src]), `: ${it.what}`);
        else
            w.textContent = `${it.from || it.n}: ${it.what}`;
        const sw = modeSwitch([{ v: 'yes', n: 'Да' }, { v: 'no', n: 'Нет' }], on ? 'yes' : undefined, (v) => {
            var _a;
            if (v === 'no' && !on) {
                (_a = m === null || m === void 0 ? void 0 : m.no) === null || _a === void 0 ? void 0 : _a.add(it.key);
                again();
                return;
            }
            const r = v === 'yes' ? act.apply(it) : act.drop(it.key);
            if (r)
                say(r);
        }, { label: it.ask || it.n, hide: true, key: 'ask' });
        const row = workRow(it.ask || it.n, w, [sw], 'tb-ask' + (on ? ' is-yes' : ''));
        row.dataset.key = it.key;
        return row;
    }
    function card(it, on) {
        const b = trayTile(it, () => desc(it, on), { on });
        return b;
    }
    function desc(it, on) {
        var _a;
        zone.replaceChildren();
        zone.classList.add('is-desc');
        const head = el('div', 'tb-desc-h');
        const gives = el('span', 'tb-desc-w', it.what + (it.left && !on ? ` · осталось ${it.left}` : ''));
        head.append(el('b', 'tb-desc-n', it.n), gives);
        const body = el('div', 'tb-desc-t');
        const costSays = (c) => (on ? 'Потрачено: ' : 'Тратит: ') + c.join(', ') + (on ? '. «Отменить» вернёт.' : '.') + (it.back && !on ? ` Вернётся: ${it.back.toLowerCase()}.` : '');
        const price = ((_a = it.cost) === null || _a === void 0 ? void 0 : _a.length) ? el('p', 'tb-desc-c', costSays(it.cost)) : null;
        if (price)
            body.append(price);
        const ctx0 = ZONE_CTX.get(zone) || { rules: m === null || m === void 0 ? void 0 : m.rules, sheet: m === null || m === void 0 ? void 0 : m.sheet };
        const og = it.osrc ? originBox(ctx0, actOrigin(ctx0, { src: it.osrc }, it.n), it.n, true) : null;
        if (og)
            body.append(og);
        markInto(body, String(it.text || ''));
        const row = el('div', 'tb-desc-go');
        const no = el('p', 'tb-no');
        const back = zoneUp(again);
        let one = it;
        const go = (on ? softBtn : deedBtn)(on ? 'Отменить' : it.spend ? 'Добавить' : 'Применить', () => {
            const r = on ? act.drop(it.key) : act.apply(one);
            if (r)
                no.textContent = r;
        }, 'tb-apply');
        row.append(go);
        if (!on && it.pick && act.pick) {
            zone.append(back, head, el('p', 'tb-pick', pickWords(it.pick.max)), row, no, body);
            act.pick(it, (go));
        }
        else {
            const soul = !on && it.souls ? soulPick(it.souls.names, it.souls.src, (go), (i) => {
                var _a;
                one = { ...it, patch: { add: (((_a = it.patch) === null || _a === void 0 ? void 0 : _a.add) || []).map((c) => ({ ...c, opts: { ...(c.opts || {}), soul: i } })) } };
            }) : null;
            const cell = !on && it.slots && it.slotAt ? slotSwitch(it.slots, (s) => {
                const x = (it.slotAt)(s);
                one = { ...it, ...x };
                gives.textContent = x.what;
                if (price && x.cost.length)
                    price.textContent = costSays(x.cost);
            }) : null;
            if (cell) {
                if (price)
                    price.after(cell);
                else
                    body.prepend(cell);
            }
            zone.append(back, head, body, ...(soul ? [soul] : []), no, row);
        }
    }
}
export const slotSwitch = (slots, set) => modeSwitch(slots.map((s) => ({ v: s, n: `${roman(s)} круг` })), slots[0], set, { label: 'Ячейкой', key: 'slot', cols: Math.min(slots.length, 5) });
export function drawBoostDone(zone, m) {
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why');
    const used = [...((m === null || m === void 0 ? void 0 : m.on) || []).filter((x) => !x.hide).map((x) => (x.ask ? `${x.from} (${x.ask.replace(/\?$/, '').toLowerCase()})` : x.n)), ...(m && m.adv ? [m.adv > 0 ? 'преимущество от мастера' : 'помеха от мастера'] : [])];
    zone.append(el('p', 'tb-calm', used.length ? `В этом броске: ${used.join(', ')}` : 'Бросок сделан'));
}
export function zoneUp(onTap, from = 'К броску') {
    const { b, say } = upLine('tb-back', onTap);
    say(from);
    return b;
}
export function read(zone, d, rules) {
    var _a;
    readLinks(zone, rules);
    const from = ((_a = zone.querySelector(':scope > .tb-desc-h > .tb-desc-n')) === null || _a === void 0 ? void 0 : _a.textContent) || undefined;
    const same = `${d.title}|${d.sub || ''}|${d.text}`;
    if (zone.classList.contains('is-desc') && from && OPEN_DESC.get(zone) === same)
        return;
    const before = OPEN_DESC.get(zone);
    OPEN_DESC.set(zone, same);
    const prev = [...zone.childNodes];
    const wasDesc = zone.classList.contains('is-desc');
    zone.replaceChildren();
    zone.classList.add('is-desc');
    const head = el('div', 'tb-desc-h');
    head.append(el('b', 'tb-desc-n', d.title));
    if (d.sub)
        head.append(el('span', 'tb-desc-w', d.sub));
    const body = el('div', 'tb-desc-t');
    const og = originBox(ZONE_CTX.get(zone) || { rules }, d.origin, d.title, !!d.kind);
    if (og)
        body.append(og);
    markInto(body, d.text, d.ref ? { self: d.ref } : {});
    const back = zoneUp(() => {
        zone.replaceChildren(...prev);
        zone.classList.toggle('is-desc', wasDesc);
        if (before)
            OPEN_DESC.set(zone, before);
        else
            OPEN_DESC.delete(zone);
    }, from);
    back.classList.add('tb-read-back');
    zone.append(back, head, body);
    zone.scrollTop = 0;
}
const OPEN_DESC = new WeakMap();
const ZONE_CTX = new WeakMap();
function readLinks(zone, rules) {
    if (zone.dataset.read)
        return;
    zone.dataset.read = '1';
    zone.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc]')) : null;
        if (!t)
            return;
        e.stopPropagation();
        readLink(zone, t, rules);
    });
}
export function readLink(zone, t, rules) {
    const ref = t.dataset.tip ? 'cond:' + t.dataset.tip : String(t.dataset.desc);
    const ctx = ZONE_CTX.get(zone) || { rules }, tip = t.dataset.tip ? tipOf(ctx, t.dataset.tip) : undefined;
    const d = descOf(ctx, ref) || (tip ? { title: tip.n, sub: '', text: tip.f } : undefined);
    if (d)
        read(zone, { title: d.title, sub: d.sub, text: d.text, ref, origin: 'origin' in d ? d.origin : undefined }, rules);
    return !!d;
}
function rollW(f) {
    const s = String(f !== null && f !== void 0 ? f : '').replace(/(\d*)d(?=\d|\()/g, (_m, n) => `${n === '1' ? '' : n}к`).replace(/\s+/g, ' ').trim();
    return /^\d+$/.test(s) ? `+${s}` : s || 'кость';
}
export function afterItems(ctx, roll, t, extra = {}, then) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const out = [];
    const sh = ctx.sheet;
    for (const o of offers(ctx.hero, { t, roll, ...extra }, ctx.rules).list) {
        if (o.kind === 'spend' && o.can) {
            out.push(spendItem(ctx, o));
            continue;
        }
        if (o.kind === 'back' && !o.auto) {
            out.push({ key: 'die-back', n: o.n, what: 'проверка всё равно не удалась', cost: [], text: o.note || '', cmd: o.cmd, throw: false });
            continue;
        }
        const spell = o.kind === 'spell';
        const def = o.kind === 'act' || spell ? fixOf(ctx.rules, o) : undefined;
        if ((o.kind !== 'act' && !def) || !o.can)
            continue;
        const hook = def === null || def === void 0 ? void 0 : def.hook;
        const re = hook === 'reroll-fail';
        const next = hook === 'new-attack' && !!then;
        if (!re && !next && !(AFTER_ROLL.has(hook) && ((_b = (_a = o.cmd) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.roll) === roll))
            continue;
        const rid = ((_c = (sh.acts || []).find((a) => a.id === o.id)) === null || _c === void 0 ? void 0 : _c.res) || o.id;
        const rr = (_d = sh.res) === null || _d === void 0 ? void 0 : _d[rid];
        const view = (sh.acts || []).find((x) => x.id === o.id);
        const tx = spell ? textsOf(ctx.rules).spell(o.id) : view ? textsOf(ctx.rules).act(view) : undefined;
        const nums = hook === 'add-to-roll' && ((_e = o.need) === null || _e === void 0 ? void 0 : _e.field) === 'n' ? (o.need.from) : [undefined];
        const what = next ? 'ещё одна атака, бросок откроется следом'
            : re ? ((def === null || def === void 0 ? void 0 : def.advReroll) ? 'перебросить к20 с преимуществом, берётся лучший' : 'если провал: перебросить к20, берётся новый')
                : hook === 'lucky' ? 'ещё к20, берётся больший'
                    : hook === 'roll-pass' ? 'если провал: считать успехом'
                        : hook === 'roll-twenty' ? ((def === null || def === void 0 ? void 0 : def.to) ? `на к20 считать ${def.to}` : t === 'miss' ? 'промах станет попаданием' : 'если провал: на к20 считать 20')
                            : `прибавить ${rollW(o.roll)}`;
        for (const v of nums)
            out.push({
                key: v === undefined ? o.id : `${o.id}:${v}`, n: v === undefined ? o.n : `${o.n} +${v}`, what: v === undefined ? what : `прибавить ${v}`, res: rr ? { id: rid, r: rr } : undefined, cost: spell ? payWords({ cost: o.cost, pay: ((_f = o.slots) === null || _f === void 0 ? void 0 : _f.length) ? [{ slot: o.slots[0] }] : [] }, sh, rid) : payWords(def, sh, rid),
                text: tx ? [view && liftText(ctx, view), tx.f || tx.s, tx.up].filter(Boolean).join('\n') : (def === null || def === void 0 ? void 0 : def.note) || '', src: view === null || view === void 0 ? void 0 : view.src,
                cmd: spell ? o.cmd : re ? { t: 'reroll', roll, via: o.id } : next ? { t: 'use', act: o.id, ...(((_g = o.cmd) === null || _g === void 0 ? void 0 : _g.opts) ? { opts: o.cmd.opts } : {}) } : { t: 'use', ...o.cmd, ...(v === undefined ? {} : { opts: { ...(_h = o.cmd) === null || _h === void 0 ? void 0 : _h.opts, n: v } }) },
                ...(v === undefined ? {} : { way: String(v) }),
                ...(next ? { then } : {}),
                tile: spell ? tileOf(ctx, { kind: 'spell', rec: def, sp: (sh.spells || []).find((x) => x.id === o.id) }) : view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
                throw: re || hook === 'lucky' || (hook === 'add-to-roll' && /d/.test(String((_j = o.roll) !== null && _j !== void 0 ? _j : ''))),
            });
    }
    return oneItems(ctx, roll).concat(out, initItems(ctx, roll), t === 'miss' ? [] : inspItems(ctx, roll), takeItems(ctx, roll));
}
export function oneItems(ctx, roll) {
    const cap = (s) => s.slice(0, 1).toUpperCase() + s.slice(1);
    const log = ctx.hero.log || [], i = log.findIndex((x) => x.id === roll);
    if (!onOne(log[i]))
        return [];
    return offers(ctx.hero, { t: 'one' }, ctx.rules).list.filter((o) => o.kind === 'act' && o.can && !log.slice(i + 1).some((e) => e.of === o.id)).map((o) => {
        const view = (ctx.sheet.acts || []).find((x) => x.id === o.id), tr = view === null || view === void 0 ? void 0 : view.trial;
        return {
            key: o.id, n: o.n, what: tr ? `выпала 1: спасбросок ${(ABILITY_OF)[tr.ab]}, Сл ${tr.dc}` : 'на к20 выпала 1', cost: [], text: cap((view === null || view === void 0 ? void 0 : view.note) || o.note || ''), src: view === null || view === void 0 ? void 0 : view.src,
            cmd: { t: 'use', act: o.id }, tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined, throw: false,
        };
    });
}
export function takeItems(ctx, roll) {
    var _a;
    const e = (ctx.hero.log || []).find((x) => x.id === roll);
    if (!(e === null || e === void 0 ? void 0 : e.luck) || !(((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length) > 1))
        return [];
    const out = [];
    const seen = new Set([e.nat]);
    e.dice.forEach((d, i) => {
        if (!d.off || seen.has(d.v))
            return;
        seen.add(d.v);
        out.push({
            key: `take:${i}:${e.re || 0}`, n: `Взять к20: ${d.v}`, what: `вместо ${e.nat}`, cost: [],
            text: `Везунчик: вы сами выбираете, какой из к20 использовать. Сейчас взят ${e.nat}. Очко удачи уже потрачено, выбор ничего не стоит.`,
            cmd: { t: 'roll.take', roll, die: i }, throw: false,
        });
    });
    return out;
}
const addWord = (def, x) => (def.grant ? 'ещё одна атака' : def.thp !== undefined ? 'временные хиты вам' : def.heal !== undefined || def.drain ? 'хиты вам' : def.hook === 'contest' ? 'попытка захвата' : x.save ? 'цель делает спасбросок' : 'добавка к попаданию');
const pickWords = (max) => (max === 1 ? 'Нажмите на кубик, который перебросить' : `Нажмите на кубики, которые перебросить: до ${max}`);
const INSP_TEXT = 'Кубик бросается заново. Новое число берётся обязательно, даже если оно хуже.';
export function inspItems(ctx, roll) {
    var _a, _b;
    if (!((_a = ctx.sheet) === null || _a === void 0 ? void 0 : _a.inspReroll) || !(ctx.sheet.insp > 0))
        return [];
    const e = (ctx.hero.log || []).find((x) => x.id === roll);
    if (!e || e.sum || e.nat === undefined || !((_b = e.dice) === null || _b === void 0 ? void 0 : _b.length))
        return [];
    return e.dice.map((d, i) => ({
        key: `insp:${i}`, n: 'Вдохновение', what: `перебросить ${d.v}`, cost: ['вдохновение'], text: `На к20 выпало ${d.v}. ${INSP_TEXT}`,
        cmd: { t: 'reroll', roll, via: 'insp', die: i }, throw: true,
    }));
}
function inspDmg(sh, spec, r0) {
    if (!sh.inspReroll || !(sh.insp > 0) || r0.no || spec.on.some((x) => x.key === 'insp-die'))
        return [];
    const rolls = (r0.events || []).filter((e) => e.t === 'roll' && e.kind === 'dmg');
    if (!rolls.some((e) => { var _a; return (_a = e.dice) === null || _a === void 0 ? void 0 : _a.length; }) || rolls.some((e) => e.sum))
        return [];
    return [{ key: 'insp-die', n: 'Вдохновение', what: 'перебросить один кубик', cost: ['вдохновение'], text: INSP_TEXT, pick: { max: 1 } }];
}
function initItems(ctx, roll) {
    const e = (ctx.hero.log || []).find((x) => x.id === roll);
    if ((e === null || e === void 0 ? void 0 : e.kind) !== 'init')
        return [];
    return offers(ctx.hero, { t: 'init' }, ctx.rules).list.filter((o) => o.kind === 'act' && o.can).map((o) => {
        var _a, _b;
        const swap = ((_b = (_a = ctx.rules.acts.get(o.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hook) === 'init-swap';
        const view = (ctx.sheet.acts || []).find((x) => x.id === o.id);
        const tx = view ? textsOf(ctx.rules).act(view) : undefined;
        return {
            key: o.id, n: o.n, what: swap ? 'поменяться местом с союзником' : 'сразу после инициативы', cost: [], src: view === null || view === void 0 ? void 0 : view.src, throw: false,
            text: (tx === null || tx === void 0 ? void 0 : tx.f) || (tx === null || tx === void 0 ? void 0 : tx.s) || '', cmd: { t: 'use', act: o.id }, ...(swap ? { num: { n: 'Инициатива союзника', min: 1, max: 40 } } : {}),
            tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
        };
    });
}
function spendItem(ctx, o) {
    var _a, _b;
    const neg = String((_a = o.roll) !== null && _a !== void 0 ? _a : '').startsWith('-');
    const f = neg ? String(o.roll).slice(1) : o.roll;
    const view = (ctx.sheet.acts || []).find((x) => x.id === o.id);
    const tx = view ? textsOf(ctx.rules).act(view) : undefined;
    return {
        key: 'spend:' + o.id, n: o.n, what: neg ? `вычесть ${rollW(f).replace(/^\+/, '')}` : `прибавить ${rollW(f)}`, cost: /уйдёт/.test(String(o.note || '')) ? ['уйдёт с этим броском'] : [],
        text: tx ? [liftText(ctx, view), tx.f || tx.s, tx.up].filter(Boolean).join('\n') : o.note || '', src: view === null || view === void 0 ? void 0 : view.src,
        cmd: o.cmd, throw: /d/.test(String((_b = o.roll) !== null && _b !== void 0 ? _b : '')),
        tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
    };
}
export function attackItems(ctx, ev) {
    const sh = ctx.sheet;
    return offers(ctx.hero, ev, ctx.rules).list.filter((x) => { var _a; return x.can && !x.auto && ((_a = x.cmd) === null || _a === void 0 ? void 0 : _a.t); }).map((x) => {
        var _a, _b, _c, _d;
        if (x.kind === 'spend')
            return spendItem(ctx, x);
        const def = (_a = ctx.rules.acts.get(x.id)) === null || _a === void 0 ? void 0 : _a.a;
        const view = (sh.acts || []).find((a) => a.id === x.id);
        const rid = (view === null || view === void 0 ? void 0 : view.res) || x.id;
        const rr = (_b = sh.res) === null || _b === void 0 ? void 0 : _b[rid];
        const tx = view ? textsOf(ctx.rules).act(view) : undefined;
        const lucky = (def === null || def === void 0 ? void 0 : def.hook) === 'lucky';
        const what = lucky ? 'ещё к20, берётся больший' : x.roll ? `прибавить ${rollW(x.roll)}` : x.note || 'к этому броску атаки';
        return {
            key: x.id + (x.cmd.slot ? ':' + x.cmd.slot : ''), n: x.n + (((_c = x.slots) === null || _c === void 0 ? void 0 : _c.length) ? `, ячейкой ${roman(x.cmd.slot)} круга` : x.cmd.via === 'pact' ? ', ячейкой договора' : ''), what,
            res: rr ? { id: rid, r: rr } : undefined, cost: payWords(def, sh, rid),
            text: tx ? [liftText(ctx, view), tx.f || tx.s, tx.up].filter(Boolean).join('\n') : (def === null || def === void 0 ? void 0 : def.note) || x.note || '', src: view === null || view === void 0 ? void 0 : view.src,
            cmd: x.cmd, throw: lucky || /d/.test(String((_d = x.roll) !== null && _d !== void 0 ? _d : '')),
            tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
        };
    }).concat(ev.roll ? [...inspItems(ctx, ev.roll), ...takeItems(ctx, ev.roll)] : []);
}
export function drawAfter(zone, list, apply, pick = (null)) {
    if (!list.length)
        return;
    let grid = (zone.querySelector('.tb-list'));
    if (!grid) {
        grid = markPlace(el('div', 'tb-list'), 'tray.more');
        const calm = zone.querySelector('.tb-calm');
        if (calm)
            calm.replaceWith(grid);
        else
            zone.append(grid);
    }
    for (const it of list)
        grid.append(trayTile(it, () => desc(it), { cls: 'tb-more-i' }));
    wholeWords(zone);
    function desc(it) {
        const prev = [...zone.childNodes];
        const cls = zone.className;
        zone.replaceChildren();
        zone.classList.remove('has-why');
        zone.classList.add('is-desc');
        const head = el('div', 'tb-desc-h');
        head.append(el('b', 'tb-desc-n', it.n), el('span', 'tb-desc-w', it.what));
        const body = el('div', 'tb-desc-t');
        if (it.cost.length)
            body.append(el('p', 'tb-desc-c', 'Тратит: ' + it.cost.join(', ') + '.'));
        const c0 = ZONE_CTX.get(zone);
        const og = it.src && c0 ? originBox(c0, actOrigin(c0, { src: it.src }, it.n), it.n, true) : null;
        if (og)
            body.append(og);
        markInto(body, it.text || it.what);
        const no = el('p', 'tb-no');
        const row = el('div', 'tb-desc-go');
        const back = zoneUp(() => {
            zone.replaceChildren(...prev);
            zone.className = cls;
        });
        const num = it.num ? numField(it.num.n) : null;
        const go = deedBtn('Применить', () => {
            if (num && it.num) {
                const v = Number(num.inp.value);
                if (!num.inp.value || v < it.num.min || v > it.num.max) {
                    no.textContent = `Впишите число: ${it.num.n.toLowerCase()}`;
                    num.inp.focus();
                    return;
                }
                it = { ...it, cmd: { ...it.cmd, opts: { ...it.cmd.opts, n: v } } };
            }
            const r = apply(it);
            if (r)
                no.textContent = r;
        }, 'tb-apply');
        if ((it).pick && pick) {
            const max = (it).pick.max;
            const do1 = deedBtn('Выберите кубик', () => { const r = pick.apply(); if (r)
                no.textContent = r; }, 'tb-apply');
            row.append(do1);
            zone.append(zoneUp(pick.again), head, el('p', 'tb-pick', pickWords(max)), row, no, body);
            pick.on(it, do1);
            zone.scrollTop = 0;
            return;
        }
        row.append(go);
        zone.append(back, head, ...(num ? [num.lab] : []), body, no, row);
        zone.scrollTop = 0;
    }
}
