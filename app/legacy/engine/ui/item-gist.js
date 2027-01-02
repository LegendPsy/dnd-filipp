// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/item-gist.js
import { ABILITY_NAMES, SKILLS, DAMAGE } from '../format/dict.js';
import { loadOf } from '../core/load.js';
import { num, plural, span, roman } from './words.js';
import { recOf, nameOf, dice, SLOT_WORDS, CAT_WORDS } from './tabs/bag.js';
const plus = (v) => (typeof v === 'number' && v ? (v > 0 ? `+${v}` : `−${-v}`) : '');
export function gainWords(rec) {
    var _a, _b, _c, _d, _e;
    const mods = (rec === null || rec === void 0 ? void 0 : rec.mods) || [];
    const out = [];
    const put = (w) => { w = w.replace(/ ([+−]\d+)$/, '\u00A0$1'); if (w && !out.includes(w))
        out.push(w); };
    const get = (k) => mods.find((m) => m.k === k);
    const every = (re) => mods.map((m) => re.exec(String(m.k))).filter(Boolean).map((r) => (r)[1]);
    const bare = (m) => (/armor:none/.test((m === null || m === void 0 ? void 0 : m.if) || '') ? ' без доспеха' : '');
    const ac = get('ac');
    const all = get('save.all');
    if (plus(ac === null || ac === void 0 ? void 0 : ac.v))
        put(`КД ${plus(ac.v)}${bare(ac)}`);
    const calc = /^(\d+)( \+ mod\.dex)?$/.exec(String((_b = (_a = get('ac.calc')) === null || _a === void 0 ? void 0 : _a.v) !== null && _b !== void 0 ? _b : ''));
    if (calc)
        put(`КД ${calc[1]}${calc[2] ? ' + Ловкость' : ''}`);
    if (plus(all === null || all === void 0 ? void 0 : all.v))
        put(`спасброски ${plus(all.v)}`);
    for (const m of mods) {
        const to = /^ab\.([a-z]+)\.min$/.exec(m.k);
        if (to && typeof m.v === 'number')
            put(`${ABILITY_NAMES[to[1]]} ${m.v}`);
        const by = /^ab\.([a-z]+)$/.exec(m.k);
        if (by && plus(m.v))
            put(`${ABILITY_NAMES[by[1]]} ${plus(m.v)}`);
    }
    const sp = get('spell.atk') || get('spell.dc');
    if (plus(sp === null || sp === void 0 ? void 0 : sp.v))
        put(`заклинания ${plus(sp.v)}`);
    if (plus((_c = get('atk.weapon')) === null || _c === void 0 ? void 0 : _c.v))
        put(`попадание ${plus(get('atk.weapon').v)}`);
    if (plus((_d = get('dmg.weapon')) === null || _d === void 0 ? void 0 : _d.v))
        put(`урон ${plus(get('dmg.weapon').v)}`);
    if (get('speed.fly'))
        put('полёт');
    if (plus((_e = get('speed.walk.add')) === null || _e === void 0 ? void 0 : _e.v))
        put(`скорость ${plus(get('speed.walk.add').v)}`);
    if (get('speed.climb'))
        put('лазание');
    if (get('breathe.water'))
        put('дыхание под водой');
    else if (get('speed.swim'))
        put('плавание');
    const imm = every(/^imm\.([a-z]+)$/).filter((t) => DAMAGE[t]), res = every(/^res\.([a-z]+)$/);
    if (imm.length === 1)
        put(`иммунитет: ${DAMAGE[imm[0]].toLowerCase()}`);
    else if (imm.length)
        put('иммунитет к урону');
    if (res.length === 1 && DAMAGE[res[0]])
        put(`сопротивление: ${DAMAGE[res[0]].toLowerCase()}`);
    else if (res.length)
        put('сопротивление урону');
    if (get('adv.save'))
        put('преимущество: спасброски');
    if (get('dis.attacked'))
        put('атаки по вам с помехой');
    if (get('adv.init'))
        put('преимущество: инициатива');
    for (const s of every(/^adv\.skill-([a-z]+)$/))
        if ((SKILLS)[s])
            put(`преимущество: ${(SKILLS)[s].n}`);
    if (get('sense.darkvision') || get('sense.darkvision.or'))
        put('тёмное зрение');
    return out;
}
function useWords(a) {
    var _a, _b;
    if (a.heal)
        return `лечит ${dice(a.heal)}`;
    const d = [].concat(a.dmg || [])[0];
    if (d === null || d === void 0 ? void 0 : d.d)
        return `${dice(d.d)} ${(DAMAGE[d.t] || '').toLowerCase()}`.trim();
    const long = /^\d+ (min|h|d|round)$/.test(String(((_a = a.eff) === null || _a === void 0 ? void 0 : _a.dur) || '')) ? span(a.eff.dur) : '';
    const what = /^\d+$/.test(String((_b = a.thp) !== null && _b !== void 0 ? _b : '')) ? `${a.thp} временных хитов` : gainWords(a.eff)[0] || '';
    return what.includes(':') ? what : what ? [what, long].filter(Boolean).join(' · ') : long && `действует ${long}`;
}
export function itemTitle(ctx, it) {
    var _a;
    const sp = !it.hid && it.sp !== undefined && ((_a = recOf(ctx, it)) === null || _a === void 0 ? void 0 : _a.cat) === 'scroll' ? ctx.rules.spells.get(it.sp) : null;
    return sp ? sp.n : nameOf(ctx, it);
}
const WEAR = ['ring', 'wondrous', 'armor', 'shield'];
function whatGives(rules, rec, baseId) {
    var _a;
    const use = ((rec === null || rec === void 0 ? void 0 : rec.acts) || []).find((a) => (a.pay || []).some((p) => p.item));
    if (use) {
        const w = useWords(use);
        if (w)
            return w;
    }
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'pack')
        return `внутри ${rec.contains.length} ${plural(rec.contains.length, 'вещь', 'вещи', 'вещей')}`;
    const base = baseId !== undefined ? rules === null || rules === void 0 ? void 0 : rules.items.get(baseId) : undefined;
    const wp = (rec === null || rec === void 0 ? void 0 : rec.weapon) || (base === null || base === void 0 ? void 0 : base.weapon);
    if (wp)
        return `${dice(wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}`;
    const body = (rec === null || rec === void 0 ? void 0 : rec.armor) && rec.cat === 'armor' ? rec.armor : (base === null || base === void 0 ? void 0 : base.armor) && base.cat === 'armor' ? base.armor : null;
    const more = ((_a = ((rec === null || rec === void 0 ? void 0 : rec.mods) || []).find((m) => m.k === 'ac' && typeof m.v === 'number' && !m.if)) === null || _a === void 0 ? void 0 : _a.v) || 0;
    if (body)
        return `КД ${body.ac + more}${body.dex ? ' + Ловкость' : ''}${body.stealth === 'dis' && !((rec === null || rec === void 0 ? void 0 : rec.mods) || []).some((m) => m.k === 'stealth.armor') ? ' · помеха Скрытности' : body.dex && body.dex !== true ? ' · до 2' : ''}`;
    const shield = (rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield' && rec.armor ? rec.armor : (base === null || base === void 0 ? void 0 : base.cat) === 'shield' ? base.armor : null;
    if (shield)
        return `КД +${shield.ac + more}`;
    return gainWords(rec).join(' · ');
}
function doWords(rules, rec) {
    const acts = ((rec === null || rec === void 0 ? void 0 : rec.acts) || []).filter((a) => !a.when && a.cost !== 'auto' && !(a.pay || []).some((p) => p.item));
    const spells = [...new Set(acts.filter((a) => a.spell).map((a) => { var _a; return (_a = rules.spells.get(a.spell)) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean))];
    if (spells.length)
        return spells.length === 1 ? `заклинание «${spells[0]}»` : `${spells.length} ${plural(spells.length, 'заклинание', 'заклинания', 'заклинаний')}`;
    const own = acts.find((a) => a.n && !/^(Использовать|Применить)$/.test(a.n));
    if (own === null || own === void 0 ? void 0 : own.heal)
        return `лечит ${dice(own.heal)}`;
    if (!own)
        return '';
    return own.n.length > 16 ? (own.atk && own.dmg ? 'удар ' : '') + useWords(own) || 'особое умение' : own.n;
}
export function itemBad(ctx, it) {
    const warn = ctx.sheet.warn || [];
    if (it.hid)
        return '';
    if (warn.includes(`no-prof-armor:${it.uid}`))
        return 'нет владения';
    if (warn.includes(`heavy-armor-str:${it.uid}`))
        return 'скорость −10';
    return it.cu ? 'проклята' : '';
}
export function recGist(rec) {
    return whatGives(null, rec) || (['gear', 'wondrous'].includes(rec.cat) ? '' : CAT_WORDS[rec.cat] || '');
}
export function itemGist(ctx, it) {
    return [itemBad(ctx, it), gistOf(ctx, it)].filter(Boolean).join(' · ');
}
function gistOf(ctx, it) {
    var _a, _b, _c, _d, _e;
    if (it.hid)
        return it.mg === true ? 'не изучено · волшебная' : 'не изучено';
    const rec = recOf(ctx, it);
    const where = it.eq !== undefined ? SLOT_WORDS[it.eq] || 'надето' : '';
    if (((_a = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _a === void 0 ? void 0 : _a.attune) && !it.att)
        return 'нужна настройка';
    if (it.att && !where && WEAR.includes(rec === null || rec === void 0 ? void 0 : rec.cat))
        return 'не надето';
    if (it.comp !== undefined)
        return `для «${(_c = (_b = ctx.rules.spells.get(it.comp)) === null || _b === void 0 ? void 0 : _b.n) !== null && _c !== void 0 ? _c : it.comp}»`;
    if (it.in !== undefined) {
        const box = (((_d = ctx.hero.bag) === null || _d === void 0 ? void 0 : _d.items) || []).find((x) => x.uid === it.in);
        if (box)
            return `в «${nameOf(ctx, box)}»`;
    }
    const atk = (ctx.sheet.attacks || []).find((a) => a.uid === it.uid && a.kind === 'weapon');
    if (atk === null || atk === void 0 ? void 0 : atk.away)
        return 'брошено · поднять';
    if (atk)
        return [`${dice(atk.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[atk.t] || '').toLowerCase()}`, doWords(ctx.rules, rec)].filter(Boolean).join(' · ');
    if (rec === null || rec === void 0 ? void 0 : rec.box) {
        const b = loadOf(ctx.hero, ctx.rules).boxes[it.uid];
        if (b && (b.n || b.lb))
            return b.capN !== undefined ? `внутри ${num(b.n)} из ${num(b.capN)}` : `внутри ${num(b.n)} ${plural(b.n, 'вещь', 'вещи', 'вещей')}`;
        return rec.cat === 'mount' ? 'везёт поклажу' : 'вместилище';
    }
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'scroll' && it.sp !== undefined)
        return ['свиток', (((_e = /\(([^)]+)\)/.exec(rec.n)) === null || _e === void 0 ? void 0 : _e[1]) || '').replace(/\d/, (d) => roman(Number(d)))].filter(Boolean).join(' · ');
    const given = [whatGives(ctx.rules, rec, it.base), doWords(ctx.rules, rec)].filter(Boolean).join(' · ');
    if (given)
        return given;
    if (where)
        return where;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        return 'фокусировка';
    if (!rec)
        return 'своя вещь';
    return rec.cat === 'gear' ? '' : CAT_WORDS[rec.cat] || '';
}
