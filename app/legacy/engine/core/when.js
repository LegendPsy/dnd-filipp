// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/when.js
import * as D from '../format/dict.js';
import { parseToken, rollToken, ROLL_WORDS, fitsRoll } from './mods.js';
export const ELEMENTAL = ['acid', 'cold', 'fire', 'elec', 'snd'];
export function whenOf(raw) {
    var _a;
    return ([]).concat((_a = raw === null || raw === void 0 ? void 0 : raw.when) !== null && _a !== void 0 ? _a : []);
}
export function triggersOf(ev, atk) {
    const set = new Set([ev.t]);
    const kind = atk || new Set(ev.atk || []);
    if (ev.t === 'hit' && (kind.has('melee') || !kind.size))
        set.add('hit-melee');
    if (ev.t === 'damage' && (ev.type ? ELEMENTAL.includes(ev.type) : true))
        set.add('damage-elemental');
    if (ev.t === 'my-hit' && ev.crit)
        set.add('crit');
    if (ev.t === 'miss' && kind.has('spell'))
        set.add('spell-miss');
    if (ev.t === 'fail-check')
        set.add('check').add('check-or-save');
    if (ev.t === 'fail-save')
        set.add('save').add('check-or-save');
    if (ev.t === 'my-dmg' && ev.spell)
        set.add('dmg-roll').add('cast-dmg');
    if (ev.t === 'my-heal')
        set.add('heal-roll');
    return set;
}
export function guessed(raw, ev, atk) {
    const when = whenOf(raw);
    const kind = atk || new Set(ev.atk || []);
    if (when.includes(ev.t))
        return undefined;
    if (ev.t === 'hit' && !kind.size && when.includes('hit-melee'))
        return 'atk:melee';
    if (ev.t === 'damage' && !ev.type && when.includes('damage-elemental'))
        return `type:${ELEMENTAL.join('|')}`;
    return undefined;
}
export function whenFits(raw, trig) {
    return whenOf(raw).some((w) => trig.has(w));
}
export const onBlow = (rec) => whenOf(rec).includes('my-hit');
export const faceWords = (face) => (face === 20 ? 'выпало 20' : face === 19 ? 'выпало 19 или 20' : `выпало ${face} или больше`);
export function hitNat(log, row, crit) {
    const mine = (e) => e.of !== undefined && (e.of === row.with || e.of === row.uid);
    const at = log.findLastIndex((e) => e.kind === 'attack' && !e.sum);
    const e = log[at];
    if (!e || !mine(e) || e.nat === undefined || log.slice(at + 1).some((x) => x.kind === 'dmg' && mine(x)))
        return undefined;
    return crit && !e.crit && e.nat < 20 ? undefined : e.nat;
}
export function throwRow(row) {
    const t = row.throw;
    return { ...row, ...t, abBy: t.abBy, dry: t.dry, range: 'ranged', reach: undefined, thrown: true, props: t.impro ? [] : row.props, power: t.power, extra: t.extra, savage: undefined };
}
export const dryRow = (row) => (row.dry === undefined ? row : { ...row, dmg: row.dry, dry: undefined, offNoMod: true });
export const quickOff = (used, row) => (row.mastery === 'nick' || !!(used === null || used === void 0 ? void 0 : used.quick)) && !(row.twfMore && ((used === null || used === void 0 ? void 0 : used.off) || !(row.props || []).includes('light')));
export const nextBlow = (rules, id) => { var _a, _b, _c; return ((_c = (_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.grant) === null || _c === void 0 ? void 0 : _c.only) === 'same'; };
export const offOpen = (used, row) => !!(used === null || used === void 0 ? void 0 : used.twf) && (row.twfMore || !used.off) && (!used.bonus || quickOff(used, row));
export function rowCtx(row) {
    if (row.kind === 'spell') {
        return {
            full: true, atk: new Set(['spell', row.range].filter(Boolean)), weapon: new Set(), spell: true, spellId: row.with, with: row.with,
            cls: row.cls, lvl: row.lvl, type: [row.t].flat(),
        };
    }
    if (row.kind === 'act' && row.spell) {
        return { full: true, atk: new Set(['spell', row.range].filter(Boolean)), weapon: new Set(), spell: false, ab: row.ab, type: [row.t].flat(), with: row.with };
    }
    const atk = new Set(['weapon', row.range].filter(Boolean));
    if (row.kind === 'unarmed')
        atk.add('unarmed');
    if (row.thrown)
        atk.add('throw');
    if (row.impro)
        atk.add('improvised');
    return { full: true, atk, weapon: new Set(row.props || []), ab: row.ab, prof: !!row.prof, type: [row.t].flat(), spell: false, magic: !!row.magic, bonus: !!row.bonus, ...(row.mastery && !row.impro ? { mastery: row.mastery } : {}), ...(row.item ? { item: row.item } : {}), with: row.with, ...(row.base !== undefined ? { base: row.base } : {}), ...(row.uid !== undefined ? { uid: row.uid } : {}) };
}
export const kindFits = (kinds, e) => kinds.includes(e.kind) || (typeof e.of === 'string' && kinds.includes(e.of));
export const dieGiven = (a, e, log) => { var _a, _b; return !!a.check && a.hook === 'add-to-roll' && (!!((_a = e.one) === null || _a === void 0 ? void 0 : _a.includes(a.id)) || ((_b = log[log.indexOf(e) - 1]) === null || _b === void 0 ? void 0 : _b.of) === a.id); };
export function asHitOf(a, attacks) {
    const ids = String(a.if || '').split(' & ').filter((t) => t.startsWith('with:')).flatMap((t) => t.slice(5).split('|'));
    const fit = attacks.filter((x) => x.kind === 'weapon' && !x.away && (ids.includes(x.with) || ids.includes(x.base)));
    const row = fit.find((x) => ['main', 'both', 'off'].includes(x.eq)) || fit[0];
    if (!row)
        return null;
    const t = [row.t].flat()[0];
    return { row, dmg: [{ d: row.dmg, t }, ...(row.extra || []).filter((x) => !String(x.d).startsWith('-')).map((x) => ({ d: x.d, t: x.t || t }))] };
}
const FIELD = ({
    atk: 'atk', weapon: 'weapon', mastery: 'mastery', ab: 'ab', spell: 'spell', cls: 'cls', lvl: 'lvl', cantrip: 'lvl', school: 'school',
    type: 'type', prof: 'prof', has: 'has', time: 'time', pay: 'alt', with: 'with', magic: 'magic', bonus: 'bonus', skill: 'skill', tool: 'tool',
});
export function fitIf(cond, ctx) {
    const out = { ok: true, ask: [], bad: [], roll: [] };
    if (!cond)
        return out;
    for (const raw of cond.split(' & ')) {
        const t = parseToken(raw);
        const rule = D.IF[t.key];
        if (!rule)
            continue;
        const fk = foeKnown(t, ctx);
        if (fk !== undefined) {
            if (!fk) {
                out.ok = false;
                out.bad.push(raw.trim());
            }
            continue;
        }
        if (t.key === 'item' && ctx.item && t.vals.every((v) => { var _a; return ((_a = ctx.item) === null || _a === void 0 ? void 0 : _a[v]) !== undefined; })) {
            if (t.vals.some((v) => { var _a; return (_a = ctx.item) === null || _a === void 0 ? void 0 : _a[v]; }) === t.neg) {
                out.ok = false;
                out.bad.push(raw.trim());
            }
            continue;
        }
        if (rule.kind === 'ask') {
            out.ask.push(raw.trim());
            continue;
        }
        if (!ROLL_WORDS.has(t.key))
            continue;
        out.roll.push(raw.trim());
        const field = FIELD[t.key];
        const known = ctx.full || (field !== undefined && (ctx)[field] !== undefined);
        if (!known) {
            out.ask.push(raw.trim());
            continue;
        }
        if (!rollToken(t, ctx)) {
            out.ok = false;
            out.bad.push(raw.trim());
        }
    }
    return out;
}
export function foeKnown(t, ctx) {
    if (t.key === 'target' && ctx.foe !== undefined && ctx.ftags) {
        const known = ctx.ftags.known;
        if (!t.vals.length || !t.vals.every((v) => known.includes(v)))
            return undefined;
        const ok = t.vals.some((v) => { var _a; return (_a = ctx.ftags) === null || _a === void 0 ? void 0 : _a.tags.includes(v); });
        return t.neg ? !ok : ok;
    }
    if (t.key !== 'foe' || ctx.foe === undefined || !ctx.marks)
        return undefined;
    const ok = t.vals.some((v) => { var _a, _b; return (_b = (_a = ctx.marks) === null || _a === void 0 ? void 0 : _a[v]) === null || _b === void 0 ? void 0 : _b.includes((ctx.foe)); });
    return t.neg ? !ok : ok;
}
export function foeMods(sh, keys, ctx) {
    if (ctx.foe === undefined || (!ctx.marks && !ctx.ftags))
        return [];
    return sh.hints.filter((h) => {
        if (!keys.includes(h.k) || !h.ask.length)
            return false;
        if (!h.ask.every((raw) => foeKnown(parseToken(raw), ctx) === true))
            return false;
        const roll = String(h.if || '').split(' & ').map((x) => x.trim()).filter((x) => ROLL_WORDS.has(parseToken(x).key));
        return fitsRoll(({ roll }), ctx);
    });
}
const ATK_WORDS = ({
    melee: 'рукопашная', ranged: 'дальнобойная', weapon: 'оружием', spell: 'заклинанием', unarmed: 'безоружный удар', throw: 'брошенным рукопашным оружием', improvised: 'оружием не по назначению',
});
const PROP_WORDS = ({
    finesse: 'фехтовальное оружие', ammunition: 'стрелковое оружие (лук, арбалет, праща)', thrown: 'метательное оружие',
    heavy: 'тяжёлое оружие', light: 'лёгкое оружие', reach: 'оружие с досягаемостью', 'two-handed': 'двуручное оружие', versatile: 'универсальное оружие',
    firearm: 'огнестрельное оружие', loading: 'оружие с перезарядкой', reload: 'оружие с магазином', burst: 'оружие со стрельбой очередью',
});
const HAS_WORDS = ({
    save: 'заклинание со спасброском', atk: 'заклинание с броском атаки', dmg: 'заклинание с уроном', heal: 'заклинание с лечением', conc: 'заклинание с концентрацией',
    touch: 'заклинание касанием', range: 'заклинание с дальностью', dur: 'заклинание с длительностью', vs: 'заклинание со словами или жестами', 'one-target': 'заклинание с одной целью', voice: 'заклинание со словами',
});
const ITEM_WORDS = ({
    magic: 'волшебной вещью', infused: 'вещью с вашим вливанием', alchemist: 'через инструменты алхимика', pact: 'оружием договора', kensei: 'выбранным оружием кэнсэя', monk: 'оружием монаха',
});
export function condsText(list, nameOf = (id) => id) {
    const atk = list.map(parseToken).filter((t) => t.key === 'atk' && !t.neg && t.vals.length === 1);
    const rest = list.filter((raw) => !atk.some((t) => raw.trim() === `atk:${t.val}`));
    if (!atk.length)
        return rest.map((raw) => condText(raw, nameOf));
    const has = (v) => atk.some((t) => t.val === v);
    let phrase;
    if (has('unarmed'))
        phrase = 'безоружный удар';
    else {
        const adj = has('melee') ? 'рукопашная ' : has('ranged') ? 'дальнобойная ' : '';
        const how = has('weapon') ? ' оружием' : has('spell') ? ' заклинанием' : '';
        phrase = `${adj}атака${how}`;
    }
    return [phrase, ...rest.map((raw) => condText(raw, nameOf))];
}
const TURN_WORDS = {
    own: 'идёт ваш ход', other: 'идёт чужой ход', first: 'идёт ваш первый ход', before: 'бой начался, а ваш первый ход ещё не пришёл',
    round1: 'идёт первый раунд', fight: 'идёт бой',
};
function tagName(v) {
    const ct = (D.CREATURE_TYPES)[v];
    if (ct)
        return ct.toLowerCase();
    const sz = (D.SIZES)[v];
    if (sz)
        return sz.toLowerCase();
    return D.TAGS[v] || v;
}
export function condText(raw, nameOf = (id) => id) {
    var _a;
    const t = parseToken(raw);
    const not = t.neg ? 'не ' : '';
    const or = (f) => t.vals.map(f).join(' или ');
    switch (t.key) {
        case 'atk': return t.vals.length === 1 && t.val === 'unarmed' ? `${not}безоружный удар` : `${not}атака: ${or((v) => ATK_WORDS[v] || v)}`;
        case 'weapon': return `${not}${or((v) => PROP_WORDS[v] || v)}`;
        case 'mastery': return `${not}освоенное оружие со свойством ${or((v) => `«${(D.MASTERY)[v] || v}»`)}`;
        case 'target': return `цель — ${not}${or(tagName)}`;
        case 'near': return `в ${t.val} футах`;
        case 'item': return `${not}${or((v) => ITEM_WORDS[v] || v)}`;
        case 'vs': return `против: ${or(tagName)}`;
        case 'light': return `свет: ${or((v) => ({ bright: 'яркий', dim: 'тусклый', dark: 'темнота', sun: 'солнечный' })[v] || v)}`;
        case 'type': return `урон: ${or((v) => (D.DAMAGE[v] || v).toLowerCase())}`;
        case 'lvl': return t.neg ? 'заговор или не заклинание' : `заклинание ${t.val} круга и выше`;
        case 'cantrip': return `${not}заговор`;
        case 'spell': return t.neg ? 'не заклинание' : 'заклинание';
        case 'has': return `${not}${or((v) => HAS_WORDS[v] || v)}`;
        case 'moved': return t.val === 'none' ? 'в этот ход не перемещались' : 'в этот ход прошли не больше половины скорости';
        case 'ally': return 'рядом с целью ваш союзник';
        case 'tool': return `${not}проверка инструментом`;
        case 'skilled': return `${not}подходит навык, которым вы владеете`;
        case 'sense': return `${not}полагается на ${or((v) => ({ sight: 'зрение', hear: 'слух', smell: 'нюх' })[v] || v)}`;
        case 'terrain': return `${not}${or((v) => ({ water: 'под водой', rocky: 'среди камней', snow: 'на снегу', undergrowth: 'в зарослях', grassland: 'в поле или степи', climb: 'на скалах и деревьях', outdoors: 'под открытым небом', favored: 'на вашей местности' })[v] || v)}`;
        case 'turn': return `${not}${or((v) => TURN_WORDS[v] || v)}`;
        case 'hp': return `${not}${or((v) => ({ half: 'осталось не больше половины хитов', under: 'осталось меньше половины хитов', zero: '0 хитов', temp: 'есть временные хиты' })[v] || v)}`;
        case 'align': return `мировоззрение: ${not}${or((v) => String((D.ALIGNMENTS)[v] || v).toLowerCase())}`;
        case 'with': return `атака ${t.neg ? 'другой вещью' : 'этой вещью или этим заклинанием'}`;
        case 'pay': return `${not}${or((v) => ({ alt: 'оплачено другим способом', free: 'наложено даром, без ячейки', slot: 'потрачена ячейка' })[v] || v)}`;
        case 'unspent': return `бесплатный раз ${t.neg ? 'уже потрачен' : 'ещё цел'}`;
        case 'skill': return `проверка ${t.neg ? 'другого' : 'этого'} навыка`;
        case 'foe': return `цель — ${t.neg ? 'не ' : ''}та, на ком ${or((v) => `«${nameOf(v)}»`)}`;
    }
    return `${not}${(((_a = D.IF[t.key]) === null || _a === void 0 ? void 0 : _a.n) || 'так, как сказано в описании').split(/ — |;/)[0].replace(/\s*[(:][^а-яё]*[a-z][^)]*\)?.*$/i, '')}`;
}
