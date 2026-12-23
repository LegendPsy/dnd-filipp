// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tryon.js
import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';
import { ABILITIES, ABILITY_NAMES, DAMAGE } from '../format/dict.js';
import { signed } from './words.js';
import { el } from './tabs/parts.js';
import { dice } from './tabs/bag.js';
const SPEED = ({ walk: 'скорость', fly: 'полёт', swim: 'плавание', climb: 'лазание', burrow: 'копание' });
const SAVE = ({ str: 'спасбросок Силы', dex: 'спасбросок Ловкости', con: 'спасбросок Телосложения', int: 'спасбросок Интеллекта', wis: 'спасбросок Мудрости', cha: 'спасбросок Харизмы' });
const NO_PROF = 'нет владения';
function hitOf(sheet, uid) {
    const a = (sheet.attacks || []).find((x) => x.uid === uid && x.kind === 'weapon');
    return a ? { hit: a.hit, dmg: dice(a.dmg).replace(/ - /g, ' − '), t: (DAMAGE[a.t] || '').toLowerCase() } : null;
}
export function tryOn(ctx, uid, slot) {
    var _a, _b, _c;
    const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
    if (!it || it.hid)
        return null;
    const r = slot === undefined ? { hero: ctx.hero, no: null, events: [] } : apply(ctx.hero, { t: 'item.wear', uid, slot }, ctx.rules);
    if (r.no)
        return null;
    const hero = structuredClone(r.hero);
    const on = hero.bag.items.find((x) => x.uid === uid);
    if (it.cu === undefined)
        delete on.cu;
    const need = !!((_c = (_b = ctx.rules.items.get(it.id)) === null || _b === void 0 ? void 0 : _b.magic) === null || _c === void 0 ? void 0 : _c.attune) && !it.att;
    const a = ctx.sheet, bare = need && slot !== undefined ? diff(a, derive(hero, ctx.rules), uid) : null;
    if (need)
        on.att = true;
    const b = derive(hero, ctx.rules);
    const out = diff(a, b, uid);
    const h = hitOf(b, uid);
    return {
        shifts: out, hit: h ? `попадание ${signed(h.hit)} · ${h.dmg} ${h.t}`.trim() : '',
        tune: !!bare && JSON.stringify(bare) !== JSON.stringify(out),
        off: r.events.filter((e) => e.t === 'item.off').map((e) => e.uid),
    };
}
export function tryOff(ctx, uid) {
    const r = apply(ctx.hero, { t: 'item.off', uid }, ctx.rules);
    return r.no ? [] : diff(ctx.sheet, derive(r.hero, ctx.rules), uid);
}
export function tryWords(t, off = []) {
    if (!t)
        return { words: '', dir: '' };
    const news = t.shifts.filter((s) => !off.some((o) => o.n === s.n && o.now === s.now));
    const kept = off.filter((o) => o.was && !t.shifts.some((s) => s.n === o.n));
    const say = (s) => [s.n, s.was ? `${s.was} → ${s.now}` : s.now].filter(Boolean).join(' ');
    const hit = t.hit.split(' · ').reverse().filter(Boolean);
    const bad = news.filter((s) => !s.up), good = news.filter((s) => s.up);
    const no = bad.findIndex((s) => s.n === NO_PROF);
    return {
        words: [...(no >= 0 ? bad.splice(no, 1).map(say) : []), ...hit, ...good.map(say), ...kept.map((o) => `${o.n} ${o.was} как сейчас`), ...bad.map(say), t.tune ? 'после настройки' : ''].filter(Boolean).join(' · '),
        dir: no >= 0 ? 'low' : good.length && !bad.length ? 'up' : bad.length && !good.length ? 'low' : '',
    };
}
function diff(a, b, uid) {
    var _a, _b, _c, _d;
    const out = [];
    const put = (n, was, now, say = String) => {
        const x = was !== null && was !== void 0 ? was : 0, y = now !== null && now !== void 0 ? now : 0;
        if (x !== y)
            out.push({ n, was: say(x), now: say(y), up: y > x });
    };
    put('КД', a.ac, b.ac);
    for (const k of ABILITIES)
        put(ABILITY_NAMES[k], a.scores[k], b.scores[k]);
    const d = ABILITIES.map((k) => b.saves[k].v - a.saves[k].v);
    if (d[0] && d.every((v) => v === d[0]))
        out.push({ n: 'все спасброски', was: '', now: signed(d[0]), up: d[0] > 0 });
    else
        ABILITIES.forEach((k) => put(SAVE[k], a.saves[k].v, b.saves[k].v, signed));
    for (const k of Object.keys(SPEED))
        put(SPEED[k], (_a = a.speed) === null || _a === void 0 ? void 0 : _a[k], (_b = b.speed) === null || _b === void 0 ? void 0 : _b[k]);
    put('инициатива', a.init, b.init, signed);
    put('хиты', (_c = a.hp) === null || _c === void 0 ? void 0 : _c.max, (_d = b.hp) === null || _d === void 0 ? void 0 : _d.max);
    (b.spellcasting || []).forEach((sc, i) => {
        var _a, _b, _c, _d;
        put('сложность заклинаний', (_b = (_a = a.spellcasting) === null || _a === void 0 ? void 0 : _a[i]) === null || _b === void 0 ? void 0 : _b.dc, sc.dc);
        put('атака заклинанием', (_d = (_c = a.spellcasting) === null || _c === void 0 ? void 0 : _c[i]) === null || _d === void 0 ? void 0 : _d.atk, sc.atk, signed);
    });
    const quiet = (s) => s.changes.get('dis.skill-stealth', undefined, s.hpOk).length > 0;
    if (quiet(a) !== quiet(b))
        out.push({ n: quiet(b) ? 'Скрытность с помехой' : 'Скрытность без помехи', was: '', now: '', up: !quiet(b) });
    if ((b.warn || []).includes(`no-prof-armor:${uid}`))
        out.push({ n: NO_PROF, was: '', now: '', up: false });
    return out;
}
export function tryLine(t) {
    if (!t || !t.shifts.length)
        return null;
    const row = el('span', 'try-row');
    for (const s of t.shifts) {
        const c = el('span', 'try-c ' + (s.up ? 'is-up' : 'is-low'));
        c.append(el('span', 'try-n', s.n));
        if (s.was)
            c.append(el('span', 'try-was', s.was), el('span', 'try-to', '→'));
        if (s.now)
            c.append(el('b', '', s.now));
        c.append(el('i', 'try-a', s.up ? '▲' : '▼'));
        row.append(c);
    }
    if (t.tune)
        row.append(el('span', 'try-tune', 'после настройки'));
    return row;
}
