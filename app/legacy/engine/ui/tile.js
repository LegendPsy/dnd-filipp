// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tile.js
import { DAMAGE, CONDITIONS, CREATURE_TYPES } from '../format/dict.js';
import { textsOf } from './texts.js';
import { surgeWay } from './surge-way.js';
import { surgeTable } from './surge-result.js';
import { kinOf } from './live/kin-way.js';
import { evaluate } from '../format/formula.js';
import { tierOf } from '../core/derive.js';
import { castWays, spendsOf } from '../core/gather.js';
import { slotOwn } from '../core/ritual.js';
import { cellKind } from '../core/slots.js';
import { altOpen } from '../core/spend.js';
import { poolUsers } from '../core/places.js';
import { costNow, itemCast } from '../core/ready.js';
import { sumFree } from '../core/summons.js';
import { roman, signed, spellFacts, spellTime, plural, costWords, num, leftSay, MOVE_WORDS } from './words.js';
import { pane } from './live/glass.js';
import { el, btn } from './tabs/parts.js';
import { dice, nameOf, recOf, iconOf } from './tabs/bag.js';
import { itemGist, itemTitle, itemBad, recGist } from './item-gist.js';
import { beingGlyph } from './being-signs.js';
import { spellCost, spellReady } from './tabs/charges.js';
import { resKind, costPips, resPipsEl, leftOf, spentWords, backWords, timesWords } from './res.js';
import { srcRef, hasDesc } from './desc.js';
import { markHead, concSign, dmgSign } from './marks.js';
import { raceGlyph } from './race-signs.js';
import { effWords } from './eff-words.js';
import { lineIcon } from './icons.js';
import { flagSign, flagMark, markOf, markWho } from './foe-mark.js';
import { VESSEL } from '../core/vessel.js';
import { powerTile } from './power.js';
import { soulTile } from './souls.js';
import { astralTile } from './astral.js';
import { insideNow, isStoreRes, ownTile, storeFrom, storeOnly } from './own.js';
import { DRAKE, isDrake } from '../core/drake.js';
import { withArt } from './sign-art.js';
export const COST_WORDS = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция', free: 'без траты действия' };
export const dmgWord = (t) => (DAMAGE[(t)] || '').toLowerCase();
export function turnState(ctx) {
    var _a;
    const t = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn;
    if (!t)
        return null;
    const u = t.used || {};
    return {
        round: t.round || 0, me: !!t.me, init: t.init,
        action: t.me && (u.action || 0) < 1 + (u.extra || 0),
        bonus: t.me && !u.bonus,
        reaction: !u.reaction,
        extra: u.extra || 0,
    };
}
export function costOpen(ctx, cost) {
    const ts = turnState(ctx);
    if (!ts)
        return true;
    if (cost === 'action')
        return ts.action;
    if (cost === 'bonus')
        return ts.bonus;
    if (cost === 'reaction')
        return ts.reaction;
    return !/^\d+ (min|h)$/.test(cost);
}
const swapOpen = (ctx, a, cost) => { var _a, _b, _c, _d, _e; return cost === 'action' && !!((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.me) && ((_c = ctx.hero.state.turn.used) === null || _c === void 0 ? void 0 : _c.atk) > 0 && !!((_e = (_d = ctx.rules.acts.get(a.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.instead); };
const joinOpen = (ctx, a, cost) => { var _a, _b, _c, _d, _e, _f; return (cost === 'bonus' || cost === 'action') && !!((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.me) && !!((_e = (_d = (_c = ctx.rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.joins) === null || _e === void 0 ? void 0 : _e.includes((_f = ctx.hero.state.turn.used) === null || _f === void 0 ? void 0 : _f[cost + 'By'])); };
export function costSign(cost) {
    const k = { action: 'action', bonus: 'bonus', reaction: 'reaction' }[cost];
    if (!k)
        return null;
    const s = el('i', 'cost cost-' + k);
    s.setAttribute('aria-label', COST_WORDS[cost]);
    s.title = COST_WORDS[cost];
    return s;
}
export const POINTS_FOR_SLOT = ({ 1: 2, 2: 3, 3: 5, 4: 6, 5: 7 });
export const RITUAL_WAIT = { n: 'Ритуал идёт на 10 минут дольше обычного: в бою не успеть. Проведите его, когда бой закончится.', go: 'fight.end' };
export function spellLack(ctx, rec, sp) {
    var _a, _b, _c, _d, _e;
    if (!(rec === null || rec === void 0 ? void 0 : rec.lvl))
        return null;
    const s = ctx.sheet;
    const all = (s.spells || []).filter((x) => x.id === rec.id);
    const mine = all.length ? all : sp ? [sp] : [];
    if (!mine.length)
        return null;
    const inFight = !!((_b = (_a = ctx.hero) === null || _a === void 0 ? void 0 : _a.state) === null || _b === void 0 ? void 0 : _b.turn);
    const ways = castWays(s, ctx.rules, rec.id);
    if (ways.some((w) => w.ok && !(w.via === 'ritual' && !w.quick && inFight)))
        return null;
    if (ways.length && ways.every((w) => w.via === 'ritual'))
        return RITUAL_WAIT;
    const bySlot = mine.some(slotOwn);
    if (!bySlot)
        return { n: 'Бесплатный раз уже потрачен. Он вернётся после долгого отдыха на «Персонаже».', go: 'rest.long' };
    const top = Math.max(0, ...(s.slots || []).filter((y) => y.max > 0).map((y) => y.lvl), ((_c = s.pact) === null || _c === void 0 ? void 0 : _c.lvl) || 0);
    const pts = (_d = s.res) === null || _d === void 0 ? void 0 : _d['sorcery-points'];
    const need = POINTS_FOR_SLOT[rec.lvl];
    const make = need && pts && pts.left >= need && (s.acts || []).some((a) => a.id === 'points-to-slot');
    const pact = ((_e = s.pact) === null || _e === void 0 ? void 0 : _e.n) > 0 && s.pact.lvl >= rec.lvl, cells = (s.slots || []).some((y) => y.max > 0 && y.lvl >= rec.lvl);
    const two = pact && cells;
    const back = pact && !cells ? 'после короткого или долгого отдыха' : 'после долгого отдыха';
    return {
        n: `Ячеек ${roman(rec.lvl)} круга${rec.lvl < top ? ' и выше' : ''} не осталось. `
            + (make ? `Сделайте ячейку из ${need} единиц чародейства бонусным действием или дождитесь отдыха: ` + (two ? 'ячейки договора вернёт и короткий, остальные только долгий.' : `ячейки вернутся ${back}.`)
                : two ? 'Ячейки договора вернёт и короткий отдых на «Персонаже», остальные только долгий.' : `Ячейки вернутся ${back} на «Персонаже».`),
        go: make ? 'slot.make' : 'rest.long',
    };
}
export function gistDice(f, slot, lvl) {
    var _a;
    const out = [];
    for (const m of String(f).matchAll(/(\(([^()]*)\)|\d+)d(\d+)/g)) {
        let n = 0;
        try {
            n = evaluate((_a = m[2]) !== null && _a !== void 0 ? _a : m[1], { slot, lvl, clvl: lvl, tier: tierOf(lvl) });
        }
        catch (_b) {
            continue;
        }
        if (n > 0)
            out.push(`${n}к${m[3]}`);
    }
    return out.join(' + ');
}
export function castLvl(ctx, rec) {
    const own = rec.lvl || 0;
    if (!own || !ctx.sheet.pact || !ctx.hero)
        return own;
    const ways = castWays(ctx.sheet, ctx.rules, rec.id).filter((w) => w.via !== 'ritual').map((w) => Number(w.lvl) || own);
    return ways.length ? Math.max(own, Math.min(...ways)) : own;
}
export function spellGist(ctx, rec, at) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const slot = at !== null && at !== void 0 ? at : castLvl(ctx, rec), lvl = ctx.sheet.lvl || 1;
    if (rec.dmg) {
        const list = Array.isArray(rec.dmg) ? rec.dmg : [{ d: rec.dmg, t: rec.t }];
        const p = list.map((x) => { const d = gistDice(x.d, slot, lvl); return d ? `${d}${x.t && x.t !== 'roll' ? ' ' + dmgWord(x.t) : ' урона'}` : ''; }).filter(Boolean);
        if (p.length)
            return p.join(' + ');
    }
    if (rec.heal) {
        const d = gistDice(rec.heal, slot, lvl);
        return d ? `лечение ${d}` : 'лечение';
    }
    const cond = [].concat(rec.cond || [])[0];
    if (cond) {
        const c = CONDITIONS[(cond.id || cond)];
        if (c)
            return c.toLowerCase();
    }
    if (rec.summon) {
        const who = whoComes(ctx, rec.summon);
        return [who && who !== String(rec.n || '').toLowerCase() ? who : 'призыв', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
    }
    const tags = rec.tags || [];
    if (tags.includes('teleport'))
        return 'перемещение';
    const mods = ((_a = rec.eff) === null || _a === void 0 ? void 0 : _a.mods) || [];
    const ac = mods.find((m) => m.k === 'ac');
    if (ac)
        return `защита: КД +${ac.v}`;
    if (mods.some((m) => /^(atk|save)/.test(m.k)))
        return 'усиление бросков';
    const own = textsOf(ctx.rules).spellGist(rec);
    if (own)
        return own;
    const later = ((_c = (_b = rec.later) === null || _b === void 0 ? void 0 : _b.dmg) === null || _c === void 0 ? void 0 : _c[0]) || ((_g = (_f = (_e = (_d = rec.eff) === null || _d === void 0 ? void 0 : _d.acts) === null || _e === void 0 ? void 0 : _e.find((a) => a.dmg)) === null || _f === void 0 ? void 0 : _f.dmg) === null || _g === void 0 ? void 0 : _g[0]) || rec.hurts;
    if (later) {
        const d = gistDice(later.d, slot, lvl);
        if (d)
            return typeof later.t === 'string' && !rec.hurts ? `${d} ${dmgWord(later.t)}` : `${d} урона`;
    }
    const heal = ((_h = rec.later) === null || _h === void 0 ? void 0 : _h.heal) || ((_l = (_k = (_j = rec.eff) === null || _j === void 0 ? void 0 : _j.acts) === null || _k === void 0 ? void 0 : _k.find((a) => a.heal)) === null || _l === void 0 ? void 0 : _l.heal);
    if (heal) {
        const d = gistDice(heal, slot, lvl);
        if (d)
            return `лечение ${d}`;
    }
    if (rec.note)
        return String(rec.note).split(/[;.]/)[0];
    return '';
}
export const actN = (a) => { var _a; return (itemVerb(a) ? a.src.n : a.n || ((_a = a.src) === null || _a === void 0 ? void 0 : _a.n) || a.id); };
export const ofCls = (a, gist) => [a.of, gist].filter(Boolean).join(' · ');
export function itemVerb(a) {
    var _a;
    return (a === null || a === void 0 ? void 0 : a.item) && !a.spell && ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item' && a.src.n && /^(Выпить|Прочесть|Использовать|Применить|Съесть|Нанести)$/.test(a.n || '') ? a.n : '';
}
export function actHint(ctx, a) {
    var _a, _b, _c;
    if (itemCast(a)) {
        const ch = (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[a.item];
        return [(_b = a.src) === null || _b === void 0 ? void 0 : _b.n, spellCost(ctx, a).replace(/ · осталось .*/, ''), ch ? leftOf(ch.left) : ''].filter(Boolean).join(' · ');
    }
    const r = a.res ? (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c[a.res] : null;
    if (r)
        return r.left ? '' : spentWords(r);
    const pay = (a.pay || [])[0];
    if ((pay === null || pay === void 0 ? void 0 : pay.res) === 'sorcery-points' || (pay === null || pay === void 0 ? void 0 : pay.also))
        return 'за единицы чародейства';
    if ((pay === null || pay === void 0 ? void 0 : pay.slot) !== undefined)
        return 'за ячейку';
    return '';
}
export function whoComes(ctx, sum) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    const list = (sum === null || sum === void 0 ? void 0 : sum.creature) ? [].concat(sum.creature) : (sum === null || sum === void 0 ? void 0 : sum.by) ? sum.by.flatMap((r) => [].concat(r.creature)) : [];
    if (list.length && list.every((c) => isDrake({ via: DRAKE, id: c })))
        return `на выбор из ${((_h = (_g = (_f = (_e = (_d = (_c = (_b = (_a = ctx.rules) === null || _a === void 0 ? void 0 : _a.creatures) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, list[0])) === null || _d === void 0 ? void 0 : _d.choose) === null || _e === void 0 ? void 0 : _e[0]) === null || _f === void 0 ? void 0 : _f.from) === null || _g === void 0 ? void 0 : _g.opts) === null || _h === void 0 ? void 0 : _h.length) || 5}`;
    if (list.length === 1)
        return (((_m = (_l = (_k = (_j = ctx.rules) === null || _j === void 0 ? void 0 : _j.creatures) === null || _k === void 0 ? void 0 : _k.get) === null || _l === void 0 ? void 0 : _l.call(_k, list[0])) === null || _m === void 0 ? void 0 : _m.n) || '').toLowerCase();
    if (list.length > 1)
        return `на выбор из ${list.length}`;
    const types = ((_o = sum === null || sum === void 0 ? void 0 : sum.from) === null || _o === void 0 ? void 0 : _o.type) ? [].concat(sum.from.type) : [];
    if (types.length > 2)
        return 'существо на выбор';
    if (types.length)
        return types.map((t) => (CREATURE_TYPES[(t)] || '').toLowerCase()).join(', ') + ' на выбор';
    return '';
}
export const ACT_WHEN = {
    'lucky-pre': 'заранее', 'lucky-roll': 'после броска', 'lucky-foe': 'по вам атакуют',
};
export const isAuto = (ctx, a) => { var _a, _b, _c; return (((_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) || a).cost === 'auto'; };
const SRC_WORDS = { race: 'раса', bg: 'предыстория', feat: 'черта', option: 'умение класса', class: 'умение класса', subclass: 'умение подкласса', item: 'предмет' };
export function autoMark() {
    const m = el('em', 'auto-mark', 'само');
    m.title = 'Срабатывает само, нажимать не нужно';
    return m;
}
export function tileRes(ctx, a) {
    var _a, _b, _c;
    const def = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const raw = a.pay || (def === null || def === void 0 ? void 0 : def.pay) || [];
    const users = poolUsers(ctx.sheet, ctx.rules);
    for (const s of spendsOf(ctx.sheet, ctx.rules, a)) {
        if (s.k === 'use')
            return { id: s.id, r: s.r };
        if (s.k !== 'res' || !s.r)
            continue;
        const u = users.get(s.id) || [];
        if (u.length <= 1 && (!u.length || (u[0].id === a.id && !u[0].one)))
            return { id: s.id, r: s.r };
        const explicit = raw.some((p) => { var _a; return ([]).concat((_a = p === null || p === void 0 ? void 0 : p.res) !== null && _a !== void 0 ? _a : []).includes(s.id) && typeof p.n === 'number'; });
        if (explicit && s.n !== null)
            return { id: s.id, r: s.r, price: s.n };
        const least = raw.find((p) => { var _a; return ([]).concat((_a = p === null || p === void 0 ? void 0 : p.res) !== null && _a !== void 0 ? _a : []).includes(s.id) && p.n === 'n' && typeof p.min === 'number'; });
        if (least)
            return { id: s.id, r: s.r, price: least.min, from: true };
        const perSlot = raw.some((p) => { var _a; return ([]).concat((_a = p === null || p === void 0 ? void 0 : p.res) !== null && _a !== void 0 ? _a : []).includes(s.id) && typeof p.n === 'string' && /^max\(1,\s*slot\)$/.test(p.n); });
        return perSlot ? { id: s.id, r: s.r, price: 1, per: 'за круг' } : { id: s.id, r: s.r };
    }
    return null;
}
const COST_ONLY = new Set([...Object.values(COST_WORDS), 'за единицы чародейства', 'за ячейку']);
export function spellFreeRes(ctx, id) {
    const ways = castWays(ctx.sheet, ctx.rules, id).filter((w) => { var _a; return w.via === 'res' && w.res && ((_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[w.res]); });
    const w = ways.find((x) => x.ok) || ways[0];
    return (w === null || w === void 0 ? void 0 : w.res) ? { id: w.res, r: ctx.sheet.res[w.res] } : null;
}
export function tilePay(ctx, a) {
    var _a, _b;
    const out = [];
    for (const s of spendsOf(ctx.sheet, ctx.rules, a)) {
        if (s.k === 'slot')
            out.push({ kind: 'slot', n: 1, off: !s.ok });
        else if (s.k === 'charges')
            out.push({ kind: 'charge', n: (_a = s.n) !== null && _a !== void 0 ? _a : 1, off: s.left !== null && s.left < ((_b = s.n) !== null && _b !== void 0 ? _b : 1) });
        else if (s.k === 'hd')
            out.push({ kind: 'hd', n: s.n, off: false });
    }
    return out;
}
export function spellPay(ctx, rec, cls) {
    if (!(rec === null || rec === void 0 ? void 0 : rec.lvl))
        return [];
    const cell = castWays(ctx.sheet, ctx.rules, rec.id).filter((w) => w.via === 'slot' || w.via === 'pact');
    return cell.length ? [{ kind: cellKind(ctx.sheet, ctx.rules, rec, cls), n: 1, off: !cell.some((w) => w.ok) }] : [];
}
export function payMarks(pay) {
    const out = [];
    for (const p of pay) {
        const m = costPips(p.kind, Math.min(p.n, 6));
        if (!m)
            continue;
        m.dataset.pay = p.kind;
        if (p.off)
            for (const i of m.children)
                i.classList.add('is-spent');
        out.push(m);
    }
    return out;
}
export function actGist(ctx, a) {
    var _a, _b, _c, _d, _e, _f, _g;
    const def = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    if (ACT_WHEN[a.id])
        return ACT_WHEN[a.id];
    if (a.id === 'wild-magic-surge') {
        const w = (_d = ctx.hero.state) === null || _d === void 0 ? void 0 : _d.surge;
        return w ? (w.due ? 'ждёт броска к100' : 'ждёт выбора') : { self: ((_e = surgeTable(ctx)) === null || _e === void 0 ? void 0 : _e.slot) ? 'после заклинания' : 'когда просит мастер', ask: 'спросит сама', auto: 'к20 летит сам' }[surgeWay()];
    }
    const verb = itemVerb(a);
    if (verb) {
        const what = a.heal ? `лечение ${dice(a.heal)}` : effWords((_f = def === null || def === void 0 ? void 0 : def.eff) !== null && _f !== void 0 ? _f : a.eff)[0] || '';
        return [/^(Использовать|Применить)$/.test(verb) && !what ? '' : verb.toLowerCase(), what].filter(Boolean).join(' · ');
    }
    if (def === null || def === void 0 ? void 0 : def.summon) {
        const who = whoComes(ctx, def.summon);
        if (who && who !== String(a.n || '').toLowerCase())
            return who;
    }
    const sp = a.spell ? ctx.rules.spells.get(a.spell) : null;
    const g = sp ? spellGist(ctx, sp, Number(def === null || def === void 0 ? void 0 : def.slot) || sp.lvl || 0) : '';
    if (g)
        return g;
    if (itemCast(a))
        return actHint(ctx, a);
    const own = tileRes(ctx, a);
    if (own && own.price === undefined && !own.r.left)
        return spentWords(own.r);
    const w = effWords((_g = def === null || def === void 0 ? void 0 : def.eff) !== null && _g !== void 0 ? _g : a.eff)[0];
    if (w)
        return w;
    if (own && own.price === undefined)
        return '';
    const h = actHint(ctx, a);
    return COST_ONLY.has(h) || /^за /.test(h) ? '' : h;
}
export const spendsSelf = (a) => (a.pay || []).some((p) => p.item !== undefined);
export function tileOf(ctx, x) {
    var _a;
    const t = tileSay(ctx, x), live = x.kind === 'spell' ? liveNow(ctx, t.id) : x.kind === 'act' ? liveNow(ctx, t.id) || (((_a = x.act) === null || _a === void 0 ? void 0 : _a.spell) ? liveNow(ctx, x.act.spell) : '') || (insideNow(ctx, t.id) ? 'act' : '') : '';
    return live ? Object.assign(t, { live, mat: matId(ctx, x, t), way: wayNow(ctx, matId(ctx, x, t)), left: t.flag || t.says || t.id === VESSEL ? undefined : leftNow(ctx, matId(ctx, x, t)), from: t.res || (x.kind === 'act' && x.head ? tileSay(ctx, { ...x, head: undefined }).res : null) }, live === 'hold' ? { conc: true } : {}) : t;
}
export function liveNow(ctx, id) {
    var _a, _b;
    const st = ((_a = ctx.hero) === null || _a === void 0 ? void 0 : _a.state) || {};
    if (((_b = st.conc) === null || _b === void 0 ? void 0 : _b.id) === id && st.conc.src !== 'other')
        return 'hold';
    const a = (st.act || []).find((y) => y.id === id && y.src !== 'other');
    return !a ? '' : a.left === 'roll' ? 'wait' : 'act';
}
const matId = (ctx, x, t) => {
    var _a, _b, _c, _d, _e, _f, _g;
    return insideNow(ctx, t.id) || (((_a = x.act) === null || _a === void 0 ? void 0 : _a.spell) && !liveNow(ctx, t.id) && liveNow(ctx, x.act.spell) ? x.act.spell
        : ((_g = (((_f = (_e = (_d = (_c = (_b = ctx.rules) === null || _b === void 0 ? void 0 : _b.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, t.id)) === null || _e === void 0 ? void 0 : _e.a.eff) === null || _f === void 0 ? void 0 : _f.acts) || []).find((y) => { var _a; return ((_a = y.eff) === null || _a === void 0 ? void 0 : _a.with) === t.id && liveNow(ctx, y.id); })) === null || _g === void 0 ? void 0 : _g.id) || t.id);
};
const wayNow = (ctx, id) => { var _a, _b, _c, _d; const o = (_b = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((y) => y.id === id && y.src !== 'other')) === null || _b === void 0 ? void 0 : _b.opts; return (_d = (_c = o === null || o === void 0 ? void 0 : o.way) !== null && _c !== void 0 ? _c : o === null || o === void 0 ? void 0 : o.type) !== null && _d !== void 0 ? _d : kinOf(ctx.hero, id); };
const leftNow = (ctx, id) => { var _a, _b, _c; return leftSay((_b = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((y) => y.id === id && y.src !== 'other')) === null || _b === void 0 ? void 0 : _b.left, !!((_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.turn)); };
function tileSay(ctx, x) {
    const t = tileWhat(ctx, x);
    const own = x.kind === 'act' ? powerTile(ctx, x.act) || soulTile(ctx, x.act) || astralTile(ctx, x.act) : null;
    if (own)
        Object.assign(t, own, { spent: own.spent || !costOpen(ctx, t.cost) });
    const door = x.kind === 'act' ? ownTile(ctx, x.act) : null;
    if (door)
        return Object.assign(t, door, { says: !!door.gist });
    if (t.kind === 'spell' && x.kind === 'spell' && storeOnly(ctx, t.id))
        Object.assign(t, { gist: storeFrom(ctx), more: [] });
    if (t.gist && plain(t.gist) === plain(t.n))
        t.gist = '';
    const m = t.kind === 'spell' || t.kind === 'act' ? markOf(ctx, t.id) : null;
    if (m)
        Object.assign(t, { gist: markWho(ctx, m), spent: false, res: null, race: undefined, pay: [], flag: 'метка стоит' });
    return t;
}
const plain = (w) => String(w || '').toLowerCase().replace(/ё/g, 'е').trim();
export function sumGist(a) {
    const k = (d) => String(d).replace(/d/g, 'к').replace(/\s*\+\s*/g, ' + ');
    if (a.recharge && !a.recharge.ready)
        return `ждёт ${a.recharge.at}–6 на к6`;
    if (a.left !== undefined && a.left <= 0)
        return a.legend ? 'вернётся в его ход' : 'кончилось до отдыха';
    const dmg = (a.dmg || []).map((d) => `${k(d.d)}${dmgWord(d.t) ? ` ${dmgWord(d.t)}` : ''}`).join(' + ');
    if (a.with !== undefined)
        return [a.hit === null || a.hit === undefined ? '' : signed(a.hit), dmg].filter(Boolean).join(' · ');
    return [dmg, a.heal ? `лечит ${k(a.heal)}` : '', a.thp ? `${k(a.thp)} врем. хитов` : '', a.save ? `Сл ${a.save.dc}` : '',
        a.left !== undefined ? `осталось ${a.left}` : ''].filter(Boolean).join(' · ') || (a.cost === 'auto' ? 'срабатывает само' : '');
}
function tileWhat(ctx, x) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0;
    if (x.kind === 'item') {
        const it = x.it;
        const ch = !it.hid ? (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[it.uid] : undefined;
        return {
            kind: 'item', id: it.uid, n: itemTitle(ctx, it), lvl: 0, cost: '', gist: itemGist(ctx, it),
            res: (ch === null || ch === void 0 ? void 0 : ch.max) ? { id: 'item-charges', r: ch } : null, pay: [], spent: false,
            q: ((_b = it.n) !== null && _b !== void 0 ? _b : 1) > 1 ? it.n : undefined, ic: iconOf(it, recOf(ctx, it)), att: !!it.att, worn: it.eq !== undefined, hid: !!it.hid, bad: !!itemBad(ctx, it),
        };
    }
    if (x.kind === 'ware') {
        const r = x.rec;
        return { kind: 'ware', id: r.id, n: r.n, lvl: 0, cost: '', gist: [recGist(r), costWords(r.cost)].filter(Boolean).join(' · '), res: null, pay: [], spent: false, ic: iconOf({}, r) };
    }
    if (x.kind === 'being') {
        const c = x.c;
        const move = Object.keys(MOVE_WORDS).filter((k) => { var _a; return ((_a = c.speed) === null || _a === void 0 ? void 0 : _a[k]) > 0; }).map((k) => `${MOVE_WORDS[k]} ${c.speed[k]}`);
        const hp = ((_c = x.own) === null || _c === void 0 ? void 0 : _c.hp) || c.hpAvg, ac = ((_d = x.own) === null || _d === void 0 ? void 0 : _d.ac) || (typeof c.ac === 'number' ? c.ac : 0);
        return { kind: 'being', id: c.id, n: c.n, lvl: 0, cost: '',
            gist: [hp ? num(hp) + ' ' + plural(hp, 'хит', 'хита', 'хитов') : '', ac ? `КД ${ac}` : '', ...move].filter(Boolean).join(' · '),
            res: null, pay: [], spent: false, glyph: beingGlyph(c.id, c.type) };
    }
    if (x.kind === 'opt')
        return { kind: 'opt', id: x.id, n: x.n, lvl: 0, cost: '', gist: x.gist || '', res: null, spent: false };
    if (x.kind === 'feat')
        return { kind: 'feat', id: x.f.id, n: x.f.n, lvl: 0, cost: '', gist: '', res: null, spent: false };
    if (x.kind === 'sum') {
        const cost = (_e = x.a.cost) !== null && _e !== void 0 ? _e : 'action';
        return { kind: 'sum', id: (_f = x.a.with) !== null && _f !== void 0 ? _f : x.a.id, n: x.a.n, lvl: 0, cost: cost === 'auto' ? '' : cost, gist: (_g = x.gist) !== null && _g !== void 0 ? _g : (x.basic ? '' : sumGist(x.a)), res: null,
            spent: !sumFree(x.s, x.a, { fight: !!((_h = ctx.hero.state) === null || _h === void 0 ? void 0 : _h.turn), basic: x.basic }) };
    }
    if (x.kind === 'book') {
        const rec = x.rec;
        const f = spellFacts(rec, undefined, ctx.sheet);
        return { kind: 'spell', id: rec.id, n: rec.n, lvl: rec.lvl || 0, cost: '', gist: spellGist(ctx, rec) || (rec.dur === 'inst' ? f.range : f.dur) || '',
            res: null, pay: [], spent: !castWays(ctx.sheet, ctx.rules, rec.id).some((w) => { var _a, _b; return w.ok && (w.quick || !((_b = (_a = ctx.hero) === null || _a === void 0 ? void 0 : _a.state) === null || _b === void 0 ? void 0 : _b.turn)); }), conc: !!rec.conc, more: [rec.conc ? 'концентрация' : '', rec.ritual ? 'ритуал' : ''].filter(Boolean) };
    }
    if (x.kind === 'spell') {
        const rec = x.rec;
        const ways = rec.ritual ? castWays(ctx.sheet, ctx.rules, rec.id) : [];
        const cost = ways.length && ways.every((w) => w.via === 'ritual') ? '' : costNow(ctx.sheet, (_k = (_j = x.cost) !== null && _j !== void 0 ? _j : spellTime(ctx.sheet, rec)) !== null && _k !== void 0 ? _k : '');
        const far = (_m = (_l = ctx.sheet.attacks) === null || _l === void 0 ? void 0 : _l.find((a) => a.with === rec.id)) === null || _m === void 0 ? void 0 : _m.far;
        const f = spellFacts(rec, far, ctx.sheet);
        const srcs = ((_o = x.srcs) === null || _o === void 0 ? void 0 : _o.length) ? x.srcs : (ctx.sheet.spells || []).filter((y) => y.id === rec.id);
        const free = spellFreeRes(ctx, rec.id);
        const race = free && srcs.some((y) => y.res === free.id && y.from === 'race') ? ((_p = ctx.hero.build) === null || _p === void 0 ? void 0 : _p.race) || 'human' : '';
        return {
            kind: 'spell', id: rec.id, n: rec.n, lvl: rec.lvl || 0, cost,
            gist: spellGist(ctx, rec) || (rec.dur === 'inst' ? f.range : f.dur) || '',
            res: free, race,
            pay: spellPay(ctx, rec, (_q = x.sp) === null || _q === void 0 ? void 0 : _q.cls),
            spent: !costOpen(ctx, cost) || !!spellLack(ctx, rec, x.sp),
            conc: !!rec.conc,
            more: [rec.conc ? 'концентрация' : '', rec.ritual ? 'ритуал' : ''].filter(Boolean),
        };
    }
    const a = x.act;
    if (a.one) {
        const g = a.one, r = ctx.sheet.res[g.id];
        const what = g.id === 'lay-on-hands' ? 'лечение или яд' : `на выбор из ${g.ways.length}`;
        return { kind: 'act', id: g.id, n: g.n, lvl: 0, cost: a.cost || '', gist: r.left ? what : spentWords(r), res: { id: g.id, r }, pay: [],
            spent: !r.left || !g.ways.some((y) => costOpen(ctx, y.cost)) };
    }
    const cost = (_s = (_r = x.cost) !== null && _r !== void 0 ? _r : a.cost) !== null && _s !== void 0 ? _s : '';
    const head = x.head || '';
    let res = tileRes(ctx, a);
    if (res === null || res === void 0 ? void 0 : res.r.free)
        res = null;
    const alt = !a.item && altOpen(ctx.sheet, (_t = ctx.rules.acts.get(a.id)) === null || _t === void 0 ? void 0 : _t.a, (_u = a.src) === null || _u === void 0 ? void 0 : _u.cls);
    const out = (!alt && !!res && res.price === undefined && !res.r.left) || (!!res && res.price !== undefined && res.r.left < res.price)
        || (itemCast(a) && !spellReady(ctx, a));
    if (res && res.price === undefined && res.id === head)
        res = null;
    const auto = isAuto(ctx, a);
    let pay = tilePay(ctx, a);
    const t = { kind: ('act'), id: a.id, n: actN(a), lvl: 0, cost: auto ? '' : cost, gist: auto ? SRC_WORDS[(_v = a.src) === null || _v === void 0 ? void 0 : _v.kind] || '' : ofCls(a, actGist(ctx, a)), res, pay,
        spent: out || pay.some((p) => p.off) || (!auto && !costOpen(ctx, cost) && !swapOpen(ctx, a, cost) && !joinOpen(ctx, a, cost)), auto };
    if (a.id === VESSEL) {
        const inside = (((_w = ctx.hero.state) === null || _w === void 0 ? void 0 : _w.act) || []).some((y) => y.id === VESSEL);
        if (inside)
            Object.assign(t, { gist: 'вы внутри', spent: false });
        else if (!out)
            t.gist = 'укрыться внутри';
    }
    const uid = ((_x = a.src) === null || _x === void 0 ? void 0 : _x.kind) === 'item' && !a.spell ? a.item || a.src.uid : '';
    if (uid) {
        const it = (((_y = ctx.hero.bag) === null || _y === void 0 ? void 0 : _y.items) || []).find((y) => y.uid === uid);
        const itemN = it ? nameOf(ctx, it) : a.src.n || '';
        if (it && spendsSelf(a))
            t.q = (_z = it.n) !== null && _z !== void 0 ? _z : 1;
        const ch = (_0 = ctx.sheet.charges) === null || _0 === void 0 ? void 0 : _0[uid];
        if (!t.res && (ch === null || ch === void 0 ? void 0 : ch.max) && head !== uid) {
            t.res = { id: 'item-charges', r: ch };
            t.pay = pay.filter((p) => p.kind !== 'charge');
            t.also = pay.filter((p) => p.kind === 'charge');
        }
        if (head === uid) {
            t.n = a.n || itemN;
            t.q = undefined;
        }
        else if (itemN && !itemVerb(a)) {
            const verb = plain(a.n) === plain(itemN) ? '' : (a.n || '').toLowerCase();
            t.n = itemN;
            t.gist = [verb, t.gist && plain(t.gist) !== plain(a.n) ? t.gist : ''].filter(Boolean).join(' · ');
        }
    }
    return t;
}
export function raceSign(race, on) {
    const m = el('i', 'tk-mk tk-mk-race' + (on ? ' is-on' : ''));
    m.innerHTML = raceGlyph(race || '');
    m.title = on ? 'Бесплатный раз от расы' : 'Бесплатный раз потрачен';
    return m;
}
const raceMark = (t) => raceSign(t.race || '', !!t.res && t.res.r.left > 0);
export const usesPact = (sheet, id, res) => !!res && (sheet.spells || []).some((s) => s.id === id && s.res === res && s.pact);
export function resWords(r, times, pact) {
    if (r.left <= 0)
        return pact ? `${times[0].toUpperCase()}${times.slice(1)} уже потрачен.` : `Ячейка заклинаний не тратится, но ${times} уже потрачен.`;
    return pact ? `Тратится ячейка договора, и это можно только ${times}: ${leftOf(r.left, r.max)}.` : `Ячейка заклинаний не тратится, тратится ${times}: ${leftOf(r.left, r.max)}.`;
}
const RES_RULE = { sorc: 'rule:sorc', hd: 'rule:hd', charge: 'rule:charges', insp: 'rule:insp' };
export function tileMarks(ctx, t) {
    var _a, _b, _c;
    const out = t.flag ? [flagMark(t.flag)] : [];
    const r = (_a = t.res) === null || _a === void 0 ? void 0 : _a.r;
    let free = false;
    if (t.res && r) {
        const back = backWords(r);
        const ref = r.src ? srcRef(ctx, r.src) : undefined;
        const src = ref && hasDesc(ctx, ref) ? ref : undefined;
        const kind = resKind(t.res.id);
        const rule = RES_RULE[kind] || (t.res.id === 'ki' ? 'rule:ki' : undefined);
        const name = r.n || ((_b = r.src) === null || _b === void 0 ? void 0 : _b.n) || '';
        const left = () => { var _a; const m = resPipsEl((t.res).id, r, 4); (_a = m.querySelector('b')) === null || _a === void 0 ? void 0 : _a.remove(); return m; };
        const price = (t.res.price);
        const lead = name && plain(name) !== plain(t.n) ? `${name}: ` : '';
        if (t.kind === 'spell') {
            free = true;
            const own = isStoreRes(r), times = own ? 'раз из вещи' : timesWords(r);
            out.push({
                k: t.race ? 'race' : 'left', mark: t.race ? () => raceMark(t) : left,
                say: own ? `из вещи: ${storeFrom(ctx)}, ${r.left} из ${r.max}` : r.left > 0 ? usesPact(ctx.sheet, t.id, t.res.id) ? `ячейкой договора: ${times}` : `без ячейки: ${times}` : `${times} потрачен`,
                title: ((_c = r.src) === null || _c === void 0 ? void 0 : _c.n) || (t.race ? 'Знак расы' : 'Раз без ячейки'),
                text: [resWords(r, times, usesPact(ctx.sheet, t.id, t.res.id)),
                    back, 'Знак горит, пока раз есть, и гаснет, когда потрачен.'].filter(Boolean).join(' '),
                more: src,
            });
        }
        else if (t.res.price === undefined) {
            const charge = kind === 'charge';
            out.push({
                k: 'left', mark: left,
                say: r.left > 0 ? `${charge ? 'заряды: ' : lead}${leftOf(r.left, r.max)}` : (charge ? 'заряды кончились' : `${lead}${spentWords(r)}`),
                title: charge ? 'Заряды вещи' : name || t.n,
                text: [charge ? `Заряды этой вещи: ${leftOf(r.left, r.max)}.` : `Запас этого умения: ${leftOf(r.left, r.max)}.`,
                    r.max > 3 ? 'На плитке один знак и число рядом: столько осталось.' : 'Знак горит: запас есть. Погас: потрачен.', back].filter(Boolean).join(' '),
                more: rule || src,
            });
        }
        else {
            const id = t.res.id, per = t.res.per;
            if (per || (price >= 1 && price <= 6))
                out.push({
                    k: 'price', mark: () => costPips(kind, price, per, id, r.src),
                    say: `${t.res.per ? `цена: 1 ${t.res.per}` : `цена: ${t.res.from ? 'от ' : ''}${t.res.price}`}${name ? ` из запаса «${name}»` : ''}`,
                    title: name || 'Цена из запаса',
                    text: [per ? `Одно применение стоит по одному знаку ${per} заклинания.` : `Одно применение стоит ${t.res.from ? 'не меньше ' : ''}${price} из этого запаса: столько знаков и нарисовано.`,
                        `В запасе сейчас: ${leftOf(r.left, r.max)}.`, back].filter(Boolean).join(' '),
                    more: rule || src,
                });
        }
    }
    for (const p of [...(t.pay || []), ...(t.also || [])]) {
        const mark = () => payMarks([p])[0] || null;
        if (p.kind === 'pact') {
            const P = ctx.sheet.pact || {}, other = (ctx.sheet.slots || []).some((x) => x.max > 0);
            out.push({
                k: 'pact', mark,
                say: p.off ? (other ? 'подходящих ячеек не осталось' : 'ячеек договора не осталось') : `${free ? 'или ячейку' : 'тратит ячейку'} договора${P.lvl ? ` ${roman(P.lvl)} круга` : ''}`,
                title: 'Ячейка договора',
                text: p.off ? `Квадратик погас: ${other ? 'подходящих ячеек' : 'ячеек договора'} не осталось. Ячейки договора возвращает и короткий отдых.`
                    : `Квадратик с прорезью горит: ячейка договора есть${free ? ', ею можно наложить и после того, как свой раз потрачен' : ''}. Она потратится, когда вы нажмёте «Использовать»${other ? ', или выберите над кнопкой обычную ячейку' : ''}.`,
                more: 'rule:pact',
            });
        }
        else if (p.kind === 'slot') {
            const lvl = t.lvl ? ` ${roman(t.lvl)} круга${t.lvl < 9 ? ' или выше' : ''}` : ' заклинаний';
            out.push({
                k: 'slot', mark,
                say: p.off ? (t.lvl ? `ячеек ${roman(t.lvl)} круга${t.lvl < 9 ? ' и выше' : ''} не осталось` : 'ячеек не осталось') : `${free ? 'или ячейку' : 'тратит ячейку'}${lvl}`,
                title: 'Ячейка заклинаний',
                text: p.off ? 'Квадратик погас: подходящих ячеек не осталось. Ячейки возвращает отдых.'
                    : `Квадратик горит: подходящая ячейка есть${free ? ', ею можно наложить и после того, как свой раз потрачен' : ''}. Она потратится, когда вы нажмёте «Использовать».`,
                more: 'rule:slots',
            });
        }
        else if (p.kind === 'charge') {
            out.push({
                k: 'charge', mark,
                say: p.off ? 'зарядов не хватает' : `тратит ${p.n > 1 ? `${p.n} ${plural(p.n, 'заряд', 'заряда', 'зарядов')}` : 'заряд'} вещи`,
                title: 'Заряды вещи',
                text: p.off ? 'Знак погас: зарядов вещи не хватает. Когда они вернутся, сказано в описании вещи.' : 'Столько зарядов вещи уйдёт за один раз. Сколько осталось, видно у самой вещи.',
                more: 'rule:charges',
            });
        }
        else {
            out.push({
                k: 'hd', mark,
                say: `тратит ${p.n > 1 ? `${p.n} ${plural(p.n, 'кость', 'кости', 'костей')}` : 'кость'} хитов`,
                title: 'Кости хитов',
                text: 'Столько костей хитов уйдёт за один раз. Кости хитов возвращает долгий отдых.',
                more: 'rule:hd',
            });
        }
    }
    return out;
}
export const marksOf = (ctx, x) => tileMarks(ctx, tileOf(ctx, x));
export function attSign(on = true) {
    const w = el('span', 'rs-cost tk-att');
    w.dataset.pay = 'att';
    const m = el('i', 'tk-mk tk-mk-att' + (on ? ' is-on' : ''));
    m.title = on ? 'Настроено' : 'Свободно';
    m.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6 14.4 8 8 14.4 1.6 8Z" fill="currentColor"/></svg>';
    w.append(m);
    return w;
}
function placeMarks(res, t) {
    const marks = ([...res.querySelectorAll('.pip, .tk-mk')]);
    const own = t.res && t.res.price === undefined ? t.res.r.left : null;
    const mine = marks.filter((m) => !m.closest('[data-pay]'));
    const many = !!res.querySelector('b') || marks.length > 3;
    const show = many ? [mine[0] || marks[0], ...marks.filter((m) => m.closest('[data-pay]') && m !== marks[0]).slice(0, 1)] : marks;
    for (const m of marks)
        m.dataset.at = show.includes(m) ? String(show.indexOf(m)) : 'no';
    if (many)
        res.append(el('u', 'ft-res-n', String(mine.length ? own !== null && own !== void 0 ? own : mine.length : marks.length)));
}
export function tileEl(t, onTap, o = {}) {
    var _a, _b, _c, _d;
    const b = btn('ft-card' + (o.cls ? ' ' + o.cls : ''), onTap);
    b.dataset.tile = t.kind;
    b.dataset[t.kind] = t.id;
    if (t.mat || t.kind === 'spell' || t.kind === 'act')
        b.dataset.mat = t.mat || t.id;
    const n = el('span', 'ft-card-n');
    const sign = costSign(t.cost);
    if (sign)
        n.append(sign);
    if (t.lvl)
        n.append(el('i', 'tk-lvl', roman(t.lvl)));
    const nm = el('span', 'ft-card-nm', t.n);
    if (t.q !== undefined)
        nm.append(el('span', 'tk-q', ` · ${t.q}`));
    if (t.ic) {
        n.append(withArt(el('i', 'ft-kind bg-ic it-' + t.ic), 'it-' + t.ic));
        b.classList.add('has-ic');
    }
    if (t.glyph) {
        const g = el('i', 'ft-kind tk-being');
        g.innerHTML = t.glyph;
        n.append(g);
    }
    if (t.sign) {
        const g = el('i', 'ft-kind tk-sign');
        g.append(lineIcon(t.sign, 'ft-bact-ic'));
        n.append(g);
    }
    if (t.dmg) {
        const g = el('i', 'ft-kind tk-dmg');
        g.append(dmgSign(t.dmg));
        n.append(g);
        b.style.setProperty('--dm', `var(--mk-${t.dmg})`);
        b.classList.add('is-dmg');
    }
    n.append(nm);
    if (t.auto)
        b.classList.add('is-auto');
    if (t.conc) {
        const c = el('i', 'ft-conc' + (t.live === 'hold' ? ' is-live' : ''));
        c.title = 'Концентрация';
        const g = concSign();
        if (t.live === 'hold')
            [...g.children].forEach((x, i) => x.setAttribute('class', `r${i + 1}`));
        c.append(g);
        n.insertBefore(c, nm);
        b.classList.add('has-conc');
        if (!t.lvl)
            b.classList.add('conc-solo');
    }
    const waits = t.live && t.live !== 'hold' && t.from && !t.lvl && !t.ic && !t.conc && !t.race ? (_b = costPips(resKind(t.from.id), 1, '', t.from.id, (_a = t.from.r) === null || _a === void 0 ? void 0 : _a.src)) === null || _b === void 0 ? void 0 : _b.firstElementChild : null;
    if (waits) {
        const c = el('i', `ft-wait is-${t.live}`);
        c.append(waits);
        n.insertBefore(c, nm);
    }
    if (t.live && t.live !== 'hold')
        b.classList.add('is-acting');
    const res = el('span', 'ft-res');
    if (t.res && t.race) {
        res.append(raceMark(t));
    }
    else if (t.res) {
        const cp = t.res.price === undefined ? resPipsEl(t.res.id, t.res.r, 4) : costPips(resKind(t.res.id), t.res.price, t.res.per, t.res.id, (_c = t.res.r) === null || _c === void 0 ? void 0 : _c.src);
        if (cp)
            res.append(cp);
    }
    res.append(...payMarks(t.pay || []));
    if (t.flag) {
        const w = el('span', 'rs-cost');
        w.dataset.pay = 'mark';
        w.append(flagSign());
        res.append(w);
    }
    if (t.att)
        res.append(attSign());
    if (res.childNodes.length) {
        placeMarks(res, t);
        n.append(res);
        b.classList.add('has-res');
    }
    if (t.lvl || t.conc || t.ic || t.glyph || t.sign || t.dmg || waits)
        b.classList.add('has-lvl');
    if (t.worn)
        b.classList.add('is-worn');
    if (t.hid)
        b.classList.add('is-hid');
    if (t.bad)
        b.classList.add('is-bad');
    const words = t.left && (!o.state || o.state === 'действует') ? t.left : (_d = o.state) !== null && _d !== void 0 ? _d : [...new Set([t.gist, ...(t.more || []), o.note].filter(Boolean).flatMap((w) => String(w).split(' · ')))].join(' · ');
    const h = el('span', 'ft-card-h' + (words ? '' : ' is-gone'), words);
    if (t.conc && !t.left)
        h.dataset.short = words.split(' · ').filter((w) => w !== 'концентрация').join(' · ');
    if (!t.left)
        markHead(h);
    b.append(n, h);
    if (t.spent && !o.lit)
        b.classList.add('is-spent');
    if (t.live) {
        b.classList.add('is-lv');
        pane(b, t.mat || t.id, t.way);
    }
    return b;
}
const ON_STATE = ['rage', 'echo-avatar'];
export const tile = (ctx, x, onTap, o) => { var _a, _b, _c; return tileEl(tileOf(ctx, x), onTap, x.kind === 'act' && ON_STATE.includes((_a = x.act) === null || _a === void 0 ? void 0 : _a.id) && ((_c = (_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.act) === null || _c === void 0 ? void 0 : _c.some((e) => e.id === x.act.id)) ? { ...o, state: 'действует', lit: true } : o); };
export function signTile(ic, n, onTap, o = {}) {
    const card = el('div', 'ft-bact k-act ft-new');
    card.append(tileEl({ kind: 'sign', id: ic, n, lvl: 0, cost: o.cost || '', gist: o.sub || '', res: null, spent: !!o.spent, sign: ic, live: o.live ? 'act' : '', mat: o.live }, onTap, { cls: 'ft-bact-h' }));
    return card;
}
export const basicLive = (ctx, id) => { var _a, _b; return (((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) === null || _b === void 0 ? void 0 : _b.some((x) => x.src !== 'other' && x.id === id)) ? id : ''); };
const ACT_SIGN = { study: 'int', influence: 'cha' };
export function actTile(a, onTap, o = {}) {
    const cost = o.cost || 'action';
    const card = signTile(ACT_SIGN[a.id] || `act-${a.id}`, a.n, onTap, { cost: cost === 'attack' ? 'action' : cost === 'free' ? '' : cost, spent: o.spent, live: o.live });
    card.dataset.basic = a.id;
    card.dataset.cost = cost;
    return card;
}
export const allDmg = (ids) => ids.length > 0 && ids.every((id) => typeof id === 'string' && Object.hasOwn(DAMAGE, id));
export const dmgTile = (type, onTap, gist = '') => tileEl({ kind: 'opt', id: type, n: DAMAGE[(type)] || type, lvl: 0, cost: '', gist, res: null, spent: false, dmg: type }, onTap);
export function freeTile(n, what, onTap, cls) {
    const b = tileEl({ kind: 'free', id: '', n, lvl: 0, cost: '', gist: what, res: null, spent: false }, onTap || (() => { }), { cls: 'is-free' + (cls ? ' ' + cls : '') });
    if (!onTap)
        b.disabled = true;
    return b;
}
export const wayTile = (n, what, onTap, cls) => tileEl({ kind: 'opt', id: '', n, lvl: 0, cost: '', gist: what, res: null, spent: false }, onTap, { cls });
