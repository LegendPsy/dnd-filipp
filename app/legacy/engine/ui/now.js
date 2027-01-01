// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/now.js
import { CONDITIONS, DAMAGE, GIFTS } from '../format/dict.js';
import { conditionTexts, condGist } from '../../texts/ru/features/conditions.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { actText } from '../../texts/ru/describe.js';
import { markedBy } from '../core/foes.js';
import { onMeEff, onMeNote, otherRec } from '../core/onme.js';
import { ONME_GROUPS, ONME_ICON, ONME_SHORT, onMeGroup } from './onme-groups.js';
import { el, say, sayMarked } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { actName, beadNow, concRings, concWords, giftShort, leftWords, onMeTagShort, zoneRow } from './tabs/fight.js';
import { EXH_STEPS } from './tabs/character.js';
import { actRef, descLink } from './desc.js';
import { effSays, effWords, saidIn } from './eff-words.js';
import { VESSEL } from '../core/vessel.js';
import { vesselSheet } from './tabs/vessel.js';
import { formNow, leaveSheet, leftText } from './form.js';
import { spellGist, tileEl } from './tile.js';
import { lineIcon } from './icons.js';
import { roman, span, SPAN_WORDS } from './words.js';
import { settle } from './picks.js';
import { partHead } from './heads.js';
import { markPlace } from './place.js';
import { hideRow } from './party-mates.js';
import { actKey } from '../core/see.js';
const SIDES = ([[['hold', 'Держу'], ['good', 'Помогает'], ['them', 'На других']], [['bad', 'Мешает']]]);
const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
const leftShort = (t) => (!t || t === 'special' || t === 'inst' ? '' : SPAN_WORDS[t] || span(t));
const EXH_SHORT = ['помеха проверкам', 'скорость пополам', 'помеха броскам', 'хиты пополам', 'скорость 0', 'смерть'];
const GIVE_TO = { 'aura-of-protection': 'к спасброскам', 'flash-of-genius': 'к броску', 'emboldening-bond': 'к броску' };
const gistShort = (s) => s.replace(/^защита: /, '').replace(/(^| · )концентрация$/, '').replace(/^.*на выбор( из \d+)?$/, '')
    .replace(/^преимущество на /, 'преим. на ').replace(/ая энергия/g, 'ая');
function cameWords(ctx, id) {
    var _a, _b, _c, _d;
    const came = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.sum) || []).filter((s) => s.via === id || String(s.via).endsWith(`:${id}`));
    const n = came.length ? String(((_d = (_c = (_b = ctx.rules.creatures) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, came[0].id)) === null || _d === void 0 ? void 0 : _d.n) || '').toLowerCase() : '';
    return n && came.length > 1 ? `${n} × ${came.length}` : n;
}
const takeOff = (ctx) => ({ n: 'Снять облик', run: () => leaveSheet(ctx) });
function giveWords(ctx, a, rec) {
    var _a, _b, _c;
    const own = [...(((_a = ctx.sheet.changes) === null || _a === void 0 ? void 0 : _a.all) || []), ...(((_b = ctx.sheet.changes) === null || _b === void 0 ? void 0 : _b.hints) || [])].filter((e) => { var _a; return ((_a = e.src) === null || _a === void 0 ? void 0 : _a.id) === a.id; });
    const eff = (rec === null || rec === void 0 ? void 0 : rec.eff) && { ...rec.eff, mods: (rec.eff.mods || []).flatMap((m) => (!String(m.k).includes('$') ? [m] : own.filter((e) => e.k.startsWith(String(m.k).split('$')[0])).map((e) => ({ k: e.k, if: m.if, v: m.v })))) };
    const val = (m) => {
        if (typeof m.v === 'number' || /^-?\d*d?\d+$/.test(String(m.v)))
            return m.v;
        const e = own.find((x) => x.k === m.k);
        const n = e && !/d/.test(String(e.v).replace(/mod|cond/g, '')) ? ctx.sheet.valueOf(e) : undefined;
        return Number.isFinite(n) ? n : m.v;
    };
    const note = (rec === null || rec === void 0 ? void 0 : rec.note) || '';
    const more = effSays(eff, { way: (_c = a.opts) === null || _c === void 0 ? void 0 : _c.way, val }).filter((w) => !saidIn(w, note)).join('; ');
    return [note, more].filter(Boolean).map((t) => cap(t)).join('. ').replace(/([.!?…])\. /g, '$1 ');
}
function actItem(ctx, a) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w;
    const st = ctx.hero.state || {};
    const other = a.src === 'other';
    const spell = other ? a.spell : a.src === 'spell' ? a.id : undefined;
    const sp = spell ? ctx.rules.spells.get(spell) : undefined;
    const gift = other && a.gift ? (GIFTS)[a.gift] : undefined;
    const rec = sp ? (other ? otherRec(sp) : sp) : gift || ((_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a);
    const foe = markedBy(a).map((x) => { var _a; return (_a = (st.foes || []).find((f) => f.id === x)) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean).join(', ');
    const picks = !sp ? (_d = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _d === void 0 ? void 0 : _d.pick : other ? onMeEff(sp).pick : ((_e = sp.eff) === null || _e === void 0 ? void 0 : _e.pick) || ((_f = onMeEff(sp)) === null || _f === void 0 ? void 0 : _f.pick);
    const way = ((_g = picks === null || picks === void 0 ? void 0 : picks.find((w) => { var _a; return w.id === ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.way); })) === null || _g === void 0 ? void 0 : _g.n) || (typeof ((_h = a.opts) === null || _h === void 0 ? void 0 : _h.type) === 'string' && !Array.isArray(a.opts.res) ? String(DAMAGE[(a.opts.type)] || '').toLowerCase() : '');
    const kin = !way && a.src === 'act' && (((_j = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _j === void 0 ? void 0 : _j.mods) || []).some((m) => /^(res|imm)\.\$/.test(m.k))
        ? Object.entries(((_k = ctx.sheet.defense) === null || _k === void 0 ? void 0 : _k.src) || {}).filter(([, l]) => l.some((x) => x.id === a.id)).map(([k1]) => String(DAMAGE[(k1.split('.')[1])] || '').toLowerCase()).filter(Boolean).join(', ') : '';
    const them = !other && !!((_l = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _l === void 0 ? void 0 : _l.them) && ((_m = a.opts) === null || _m === void 0 ? void 0 : _m.self) !== true;
    const dc = them && sp.save ? (_o = (ctx.sheet.spells || []).find((x) => x.id === sp.id)) === null || _o === void 0 ? void 0 : _o.dc : undefined;
    const id = spell || a.gift || a.id;
    const k = sp ? onMeGroup(sp, false) : gift ? onMeGroup({ id: a.gift, ...gift }, true) : '';
    const words = effWords(rec === null || rec === void 0 ? void 0 : rec.eff);
    const grp = a.conc ? 'hold' : other ? (k === 'foe' ? 'bad' : 'good') : foe || ((_p = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _p === void 0 ? void 0 : _p.foe) || them ? 'them' : 'good';
    const n = gift ? gift.n : actName(ctx, a);
    const give = gift && (a.die || a.num) ? `${gift.sign === -1 ? '−' : '+'}${a.die ? 'к' : ''}${a.die || a.num}` : '';
    const gist = give ? `${give}${GIVE_TO[id] ? ` ${GIVE_TO[id]}` : ''}` : other
        ? [ONME_SHORT[id] || words[0] || (gift ? giftShort(gift) : sp ? onMeTagShort(sp) : ''), way].filter(Boolean).join(': ').replace(' 1 хар.', '')
        : cameWords(ctx, a.id) || (sp ? spellGist(ctx, sp) : words[0]) || words[0] || '';
    const what = other ? (sp ? onMeNote(sp) : (gift === null || gift === void 0 ? void 0 : gift.note) || '')
        : sp ? (((_q = spellTexts[spell]) === null || _q === void 0 ? void 0 : _q.s) || sp.note || words.join('; ')).replace(/^(Реакция|Действие|Бонусное действие|Бонусным действием): /, '')
            : giveWords(ctx, a, rec) || (a.src === 'act' ? (_r = actText(a.id)) === null || _r === void 0 ? void 0 : _r.s : '') || '';
    const bead = !other && ((rec === null || rec === void 0 ? void 0 : rec.hook) === 'bead' || (rec === null || rec === void 0 ? void 0 : rec.hook) === 'contingency') && ((_s = a.opts) === null || _s === void 0 ? void 0 : _s.spell) ? beadNow(ctx, a.opts.spell) : null;
    const it = {
        key: `act:${a.id}`, hide: actKey(a, ctx.rules), grp, n, ref: actRef(ctx, a), conc: !!a.conc,
        ic: ONME_ICON[id] || ((_t = ONME_GROUPS.find((g) => g.k === k)) === null || _t === void 0 ? void 0 : _t.ic) || 'act-on-me',
        gist: gist.toLowerCase() === n.toLowerCase() ? '' : gistShort(gist), left: leftShort(a.left), what,
        facts: [leftShort(a.left) ? leftWords(a.left) : '', foe ? `на цели «${foe}»` : '', way ? `выбрано: ${way}` : '', kin ? `вид урона: ${kin}` : '', bead ? `${bead.when ? 'ждёт' : 'в бусине'} «${bead.rec.n}», ${roman(bead.slot)} круг` : '', (bead === null || bead === void 0 ? void 0 : bead.when) ? `когда: ${bead.when}` : '', dc ? `Сл ${dc}` : '', give ? `прибавка ${give}`.replace('прибавка −', 'вычесть ') : '',
            other ? (a.by ? `наложил ${a.by}` : 'наложил другой') : '', a.held ? 'концентрацию держит он' : ''].filter(Boolean),
        acts: ((_u = ctx.sheet.look) === null || _u === void 0 ? void 0 : _u.own) && ctx.sheet.look.id === a.id ? [takeOff(ctx)] : a.id === VESSEL ? [{ n: 'Кто внутри и выход', run: () => vesselSheet(ctx) }] : [{
                n: a.conc ? 'Прекратить' : 'Закончить',
                run: (tell) => {
                    var _a, _b;
                    const paid = ((_a = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _a === void 0 ? void 0 : _a.quit) && !other && ((_b = st.turn) === null || _b === void 0 ? void 0 : _b.me);
                    const r = ctx.play(a.conc ? { t: 'conc.drop' } : { t: paid ? 'act.leave' : 'act.end', id: a.id });
                    tell(r.no ? r.no.n : `«${n}» закончилось.`);
                },
            }],
    };
    if (bead)
        it.acts.unshift({ n: 'Выпустить', run: bead.open });
    if (a.conc && ((_v = st.conc) === null || _v === void 0 ? void 0 : _v.id) === a.id) {
        if ((_w = st.concDue) === null || _w === void 0 ? void 0 : _w.length)
            it.acts.push({ n: 'Бросить спасбросок за урон', run: (tell) => concCheck(ctx, tell, true) });
        it.acts.push({ n: 'Мастер просит спасбросок', run: (tell) => concCheck(ctx, tell) });
    }
    if (a.src === 'spell' && (sp === null || sp === void 0 ? void 0 : sp.zone))
        it.zone = sp;
    return it;
}
function concCheck(ctx, tell, due) {
    let first;
    const done = (r) => {
        var _a;
        if (r.cancelled) {
            tell('');
            return;
        }
        if (r.no) {
            tell(r.no.n);
            return;
        }
        if ((_a = r.out) === null || _a === void 0 ? void 0 : _a.conc)
            first = r;
        tell(concWords(ctx, first.out.conc));
    };
    done(ctx.play({ t: 'conc.check', ...(due ? { due } : {}) }, done));
}
function condItem(ctx, c) {
    var _a, _b;
    const twin = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).filter((x) => x.id === c.id).length > 1;
    const it = {
        key: `cond:${c.id}${twin ? `:${c.by}` : ''}`, grp: c.id === 'invisible' ? 'good' : 'bad', n: CONDITIONS[(c.id)] || c.id, ref: `cond:${c.id}`,
        ic: 'cond', gist: c.id === 'poisoned' && c.by ? c.by : condGist[c.id] || '', left: leftShort(c.left), what: ((_b = conditionTexts[c.id]) === null || _b === void 0 ? void 0 : _b.s) || '',
        facts: [leftShort(c.left) ? leftWords(c.left) : '', c.by ? `от чего: ${c.by}` : ''].filter(Boolean), acts: [],
    };
    if (c.id === 'prone') {
        it.acts.push({ n: 'Встать', run: (tell) => {
                var _a;
                const r = ctx.play({ t: 'stand' });
                tell(r.no ? r.no.n : `Вы встали: ушло ${(_a = r.out.move) !== null && _a !== void 0 ? _a : 'полскорости'} футов передвижения.`);
            } });
    }
    if (c.src !== 'zero') {
        it.acts.push({ n: 'Снять', run: (tell) => { const r = ctx.play({ t: 'cond.off', id: c.id, ...(c.by ? { by: c.by } : {}) }); tell(r.no ? r.no.n : `«${it.n}» снято.`); } });
    }
    return it;
}
export function nowList(ctx) {
    const st = ctx.hero.state || {};
    const out = (st.act || []).map((a) => actItem(ctx, a));
    const f = formNow(ctx);
    if (f) {
        out.push({
            key: 'form', grp: 'good', n: f.n, ic: 'on-g-move', gist: 'облик', left: leftText(ctx).replace('осталось ', ''),
            what: 'Вы в облике: хиты, класс доспеха и атаки этого существа. Хиты облика кончатся — вернётесь в свой.',
            facts: ['облик', leftText(ctx)].filter(Boolean), acts: [takeOff(ctx)],
        });
    }
    for (const c of st.cond || [])
        out.push(condItem(ctx, c));
    for (const n of st.ills || []) {
        out.push({ key: `ill:${n}`, grp: 'bad', n, ic: 'cond', gist: 'болезнь', left: '', what: 'Болезнь. Что она делает и как проходит, скажет мастер. Снимают её руки паладина и заклинания лечения болезней.', facts: [],
            acts: [{ n: 'Снять', run: (tell) => { const r = ctx.play({ t: 'ill.off', n }); tell(r.no ? r.no.n : `«${n}» снята.`); } }] });
    }
    if (st.exh) {
        out.push({
            key: 'exh', grp: 'bad', n: `${CONDITIONS.exhaustion} ${st.exh}`, ref: 'cond:exhaustion', ic: 'cond', gist: EXH_SHORT[st.exh - 1], left: '',
            what: `${cap(EXH_STEPS.slice(0, st.exh).join('; '))}. Долгий отдых с едой и водой снимает одну ступень.`, facts: [`ступень ${st.exh} из 6`],
            acts: [{ n: 'Снять ступень', run: (tell) => { const r = ctx.play({ t: 'exh.set', n: st.exh - 1 }); tell(r.no ? r.no.n : 'Одна ступень истощения снята.'); } }],
        });
    }
    return out;
}
function pane(ctx, it, tell) {
    const p = el('div', 'nw-pane ft-act');
    p.dataset.grp = it.grp;
    const h = el('div', 'nw-h');
    h.append(it.conc ? concRings() : lineIcon(it.ic, 'nw-ic'), descLink(ctx, it.n, it.ref));
    const act = (a) => softBtn(a.n, () => a.run(tell), 'nw-b');
    h.append(...it.acts.filter((a) => a.n.length < 16).map(act));
    p.append(h);
    if (it.what)
        sayMarked(p, /[.!?…]$/.test(it.what) ? cap(it.what) : `${cap(it.what)}.`, { self: it.ref });
    if (it.conc)
        sayMarked(p, `Концентрация${it.facts.map((f) => `, ${f}`).join('')}. При уроне лист сам бросит спасбросок.`, { self: it.ref });
    else if (it.facts.length)
        p.append(el('p', 'nw-facts', cap(it.facts.join(' · '))));
    if (it.zone)
        p.append(zoneRow(ctx, it.zone, tell));
    p.append(...it.acts.filter((a) => a.n.length >= 16).map(act));
    const secret = it.hide && hideRow(ctx, it.hide);
    if (secret)
        p.append(secret);
    return p;
}
export function nowSheet(ctx, note) {
    let at = '';
    ctx.drawer.show({
        title: 'Действует сейчас',
        body: (box) => {
            const root = el('div', 'nw');
            root.dataset.stay = '';
            box.append(root);
            const tell = (t) => { ctx.redraw(); draw(t); };
            const draw = (t) => {
                root.replaceChildren();
                if (t)
                    root.append(el('p', 'ft-note', t));
                const list = nowList(ctx);
                const seen = ctx.ui.nowSeen;
                const fresh = seen && !at ? list.filter((x) => !seen.has(x.key)).pop() : undefined;
                ctx.ui.nowSeen = new Set(list.map((x) => x.key));
                if (!list.length) {
                    say(root, 'Сейчас на вас ничего не действует. Заклинания с длительностью, чужие эффекты и состояния появятся здесь сами.');
                    return;
                }
                if (!list.some((x) => x.key === at))
                    at = (fresh || list.find((x) => x.conc) || list[0]).key;
                const panes = el('div', 'nw-panes');
                const all = [];
                const pick = (key) => {
                    var _a;
                    at = key;
                    for (const x of all) {
                        const on = x.key === key;
                        (_a = x.tile) === null || _a === void 0 ? void 0 : _a.setAttribute('aria-pressed', String(on));
                        x.pane.classList.toggle('is-off', !on);
                        x.pane.inert = !on;
                    }
                };
                const groups = el('div', 'nw-groups');
                for (const side of SIDES) {
                    const col = el('div', 'nw-side');
                    groups.append(col);
                    for (const [k, n] of side) {
                        const mine = list.filter((x) => x.grp === k);
                        if (!mine.length)
                            continue;
                        const sec = el('section', 'nw-group');
                        sec.dataset.grp = k;
                        const tiles = markPlace(el('div', 'nw-tiles ft-new is-roomy'), 'now.list');
                        for (const it of mine) {
                            const b = tileEl({ kind: 'sign', id: it.key, n: it.n, lvl: 0, cost: '', gist: it.gist, more: [it.left], res: null, spent: false, conc: !!it.conc, sign: it.conc ? '' : it.ic }, () => pick(it.key), { cls: 'nw-tile' });
                            b.dataset.now = it.key;
                            tiles.append(b);
                            all.push({ key: it.key, tile: b, pane: pane(ctx, it, tell) });
                        }
                        sec.append(partHead(n, { s: true }), tiles);
                        col.append(sec);
                    }
                    if (!col.children.length)
                        col.remove();
                }
                groups.classList.toggle('is-both', groups.children.length > 1);
                if (list.length > 1)
                    root.append(groups);
                panes.append(...all.map((x) => x.pane));
                root.append(panes);
                pick(at);
                if (list.length > 1)
                    settle(groups);
            };
            draw(note);
        },
    });
}
