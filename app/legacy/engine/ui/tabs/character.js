// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/character.js
import { ABILITY_NAMES, CONDITIONS, DAMAGE, SIZES } from '../../format/dict.js';
import { rollInfo } from '../../core/rolls.js';
import { condsText } from '../../core/when.js';
import { textsOf } from '../texts.js';
import { surgeTable } from '../surge-result.js';
import { signed, plural } from '../words.js';
import { remind, sayLine } from '../remind.js';
import { el, say, sayMarked, vals, rollSheet } from './parts.js';
import { condTile, deedBtn, softBtn, stepBtn } from '../kit.js';
import { illsSheet } from './ills.js';
import { stockWindow, resFixes } from '../fix.js';
import { dmgMark, condMark, linkDesc } from '../marks.js';
import { onName, fromLine, nameTag } from '../desc.js';
import { fromRoll, abilityFrom } from '../roll-explain.js';
import { numTop } from '../nums.js';
import { leftOf } from '../res.js';
import { noLine } from './fight.js';
import { condCheck } from '../cond-check.js';
import { formNow } from '../form.js';
import { proneWords } from '../now.js';
import { abilityTexts } from '../../../texts/ru/rolls.js';
import { stepRow } from '../fields.js';
import { gmFoot } from '../gm.js';
export function magSheet(ctx, sc, more, part) {
    var _a, _b, _c;
    const s = ctx.sheet;
    const cls = (s.spellcasting || []).length > 1 ? ((_c = (_b = (_a = ctx.rules.classes) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, sc.cls)) === null || _c === void 0 ? void 0 : _c.n) || '' : '';
    const dc = part === 'dc';
    const own = `бонус мастерства ${s.pb}, ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}`;
    const rest = dc ? sc.dc - 8 - s.pb - sc.mod : sc.atk - s.pb - sc.mod;
    numSheet(ctx, {
        title: dc ? 'Сложность заклинаний' : 'Атака заклинанием', sub: cls || undefined,
        tile: { n: dc ? 'Сложность' : 'Атака', v: dc ? `${sc.dc}` : signed(sc.atk) },
        from: `Откуда ${dc ? sc.dc : signed(sc.atk)}: ${dc ? '8, ' : ''}${own}${rest ? `, прочее ${signed(rest)}` : ''}`,
        text: dc ? 'Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.' : 'Прибавка к к20, когда заклинание бьёт атакой.',
        more,
    });
}
export function vitList(ctx) {
    var _a, _b;
    const s = ctx.sheet;
    const walk = (_a = s.speed.walk) !== null && _a !== void 0 ? _a : 0;
    const feet = plural(walk, 'фут', 'фута', 'футов');
    const lvl = (((_b = ctx.hero.build) === null || _b === void 0 ? void 0 : _b.levels) || []).length || s.lvl;
    const own = ownSpeed(ctx);
    const more0 = walk - own.v;
    return [
        { id: 'init', n: 'Инициатива', v: signed(s.init), unit: '', open: (more) => rollSheet(ctx, {
                title: 'Инициатива', sub: 'число героя',
                tile: { n: 'Инициатива', v: signed(s.init) }, from: fromRoll(s, { kind: 'init' }, s.init),
                text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
                rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
                more,
            }) },
        { id: 'speed', n: 'Скорость', v: `${walk}`, unit: feet, open: (more) => numSheet(ctx, {
                title: 'Скорость', tile: { n: 'Скорость', v: `${walk}`, unit: feet },
                from: `Откуда ${walk}: ${own.n}${more0 ? ` ${own.v}, ${more0 > 0 ? 'прибавки' : 'помехи'} ${signed(more0)}` : ''}`,
                text: 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.',
                more: (b) => {
                    var _a, _b;
                    const why = [...new Set([...s.changes.get('size'), ...s.changes.get('size.min')].filter((e) => e.src.kind !== 'race').map((e) => e.src.n).filter(Boolean))];
                    b.append(el('p', 'drawer-foot', `Размер: ${SIZES[(s.size)]}${why.length ? ` (${why.join(', ')})` : ''}.`));
                    if ((s.warn || []).some((w) => w.startsWith('heavy-armor-str:'))) {
                        const p = el('p', 'fix', 'Сейчас скорость меньше на 10 футов: для вашего тяжёлого доспеха не хватает Силы. Наденьте доспех полегче на вкладке «Экипировка», и скорость вернётся.');
                        p.dataset.why = 'speed-armor';
                        b.append(p);
                    }
                    for (const h of s.hints || []) {
                        const k = (_a = /^speed\.(\w+)$/.exec(h.k)) === null || _a === void 0 ? void 0 : _a[1], where = (h.ask || []).map((x) => SPEED_WHERE[x]).filter(Boolean);
                        const v = k && SPEED_N[k] && where.length ? s.valueOf(h) : 0;
                        if (v > 0)
                            b.append(el('p', 'drawer-foot', `${SPEED_N[(k)]} ${v} ${plural(v, 'фут', 'фута', 'футов')} ${where.join(', ')} (${h.src.n}).`));
                    }
                    for (const e of s.changes.get('jump.run')) {
                        const v = s.valueOf(e);
                        if (v > 0)
                            b.append(sayLine(ctx, 'speed', e.src, `прыжок в длину с разбега длиннее на ${v} ${plural(v, 'фут', 'фута', 'футов')}`, (_b = e.src) === null || _b === void 0 ? void 0 : _b.n));
                    }
                    remind(ctx, b, 'speed');
                    more === null || more === void 0 ? void 0 : more(b);
                },
            }) },
        { id: 'pb', n: 'Мастерство', v: signed(s.pb), unit: '', open: (more) => numSheet(ctx, {
                title: 'Бонус мастерства', tile: { n: 'Мастерство', v: signed(s.pb) }, from: `Откуда ${signed(s.pb)}: ${lvl} уровень героя`,
                text: 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.', more,
            }) },
    ];
}
function ownSpeed(ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const f = formNow(ctx);
    if (f)
        return { n: `облик «${f.n}»`, v: (_f = (_e = (_d = (_c = (_b = (_a = ctx.rules.creatures) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, f.id)) === null || _c === void 0 ? void 0 : _c.speed) === null || _d === void 0 ? void 0 : _d.walk) !== null && _e !== void 0 ? _e : ctx.sheet.speed.walk) !== null && _f !== void 0 ? _f : 0 };
    const race = (_h = (_g = ctx.rules.races) === null || _g === void 0 ? void 0 : _g.get) === null || _h === void 0 ? void 0 : _h.call(_g, (_j = ctx.hero.build) === null || _j === void 0 ? void 0 : _j.race);
    const sub = ((race === null || race === void 0 ? void 0 : race.subs) || []).find((x) => { var _a; return x.id === ((_a = ctx.hero.build) === null || _a === void 0 ? void 0 : _a.sub); });
    return { n: 'раса героя', v: (_p = (_o = (_l = (_k = sub === null || sub === void 0 ? void 0 : sub.speed) === null || _k === void 0 ? void 0 : _k.walk) !== null && _l !== void 0 ? _l : (_m = race === null || race === void 0 ? void 0 : race.speed) === null || _m === void 0 ? void 0 : _m.walk) !== null && _o !== void 0 ? _o : ctx.sheet.speed.walk) !== null && _p !== void 0 ? _p : 0 };
}
export function numSheet(ctx, o) {
    var _a;
    ctx.drawer.show({ title: o.title, sub: (_a = o.sub) !== null && _a !== void 0 ? _a : 'число героя', body: (b) => { var _a; b.append(numTop(o.tile, o.from)); say(b, o.text); (_a = o.more) === null || _a === void 0 ? void 0 : _a.call(o, b); } });
}
export function abilityList(ctx) {
    const s = ctx.sheet;
    const f = formNow(ctx);
    const n = f || s;
    return ['str', 'dex', 'con', 'int', 'wis', 'cha'].map((a) => {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        const v = (_b = (_a = n.scores) === null || _a === void 0 ? void 0 : _a[a]) !== null && _b !== void 0 ? _b : 10;
        const m = (_d = (_c = n.mod) === null || _c === void 0 ? void 0 : _c[a]) !== null && _d !== void 0 ? _d : Math.floor((v - 10) / 2);
        const check = f ? f.mod[a] + (((_f = (_e = s.checks) === null || _e === void 0 ? void 0 : _e[a]) !== null && _f !== void 0 ? _f : s.mod[a]) - s.mod[a]) : (_h = (_g = s.checks) === null || _g === void 0 ? void 0 : _g[a]) !== null && _h !== void 0 ? _h : m;
        const name = ABILITY_NAMES[a];
        return { a, n: name, v, m, open: (more) => {
                var _a;
                return rollSheet(ctx, {
                    title: name, sub: 'характеристика',
                    tile: { n: name, v: `${v}`, mod: signed(m), ab: true }, from: abilityFrom(v, m),
                    text: ((_a = abilityTexts[a]) === null || _a === void 0 ? void 0 : _a.lead) || '',
                    rows: [{ n: `Проверка: ${name}`, v: check, cmd: { t: 'roll.check', ab: a } }],
                    more,
                });
            } };
    });
}
export function quietList(ctx) {
    const s = ctx.sheet;
    const out = [];
    out.push({ id: 'pas.perception', kind: 'pas', n: 'Восприятие', v: `${s.passive.perception}`, title: 'Пассивное восприятие',
        text: 'Замечаете без броска: спрятавшегося врага, ловушку, тихие шаги. Мастер сравнивает с этим числом Скрытность противника.', from: `Откуда ${s.passive.perception}: 10 + Восприятие ${signed(s.skills.perception.v)}${tail(s.passive.perception, s.skills.perception.v)}` });
    out.push({ id: 'pas.insight', kind: 'pas', n: 'Чутьё на ложь', v: `${s.passive.insight}`, title: 'Пассивная проницательность',
        text: 'Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.', from: `Откуда ${s.passive.insight}: 10 + Проницательность ${signed(s.skills.insight.v)}${tail(s.passive.insight, s.skills.insight.v)}` });
    out.push({ id: 'pas.investigation', kind: 'pas', n: 'Анализ', v: `${s.passive.investigation}`, title: 'Пассивный анализ',
        text: 'Замечаете без броска: тайник, подделку, след механизма.', from: `Откуда ${s.passive.investigation}: 10 + Анализ ${signed(s.skills.investigation.v)}${tail(s.passive.investigation, s.skills.investigation.v)}` });
    for (const [k, v] of Object.entries(s.senses || {})) {
        const n = SENSES[k];
        if (!n || !v)
            continue;
        out.push({ id: 'sense.' + k, kind: 'sense', n, v: `${v}`, unit: plural(v, 'фут', 'фута', 'футов'), title: n, text: `${SENSE_TEXT[k]} Дальность ${v} ${plural(v, 'фут', 'фута', 'футов')}.` });
    }
    for (const [k, v] of Object.entries(s.speed || {})) {
        if (k === 'walk' || !SPEED_N[k] || !v)
            continue;
        out.push({ id: 'speed.' + k, kind: 'speed', n: SPEED_N[k], v: `${v}`, unit: plural(v, 'фут', 'фута', 'футов'), title: `Скорость: ${SPEED_N[k].toLowerCase()}`, text: `${SPEED_TEXT[k]} За ход до ${v} ${plural(v, 'фута', 'футов', 'футов')}.` });
    }
    return out;
}
export function defGroups(ctx) {
    var _a;
    const def = ctx.sheet.defense || {};
    const some = new Map();
    for (const h of ctx.sheet.hints || []) {
        const m = /^cimm\.(.+)$/.exec(h.k);
        if (!m || !((_a = h.ask) === null || _a === void 0 ? void 0 : _a.length) || (def.cimm || []).includes(m[1]))
            continue;
        const w = condsText(h.ask).join(', ');
        some.set(`${m[1]}|${w}`, { c: m[1], w, key: `cimm.${m[1]}|${w}`, src: [h.src] });
    }
    const groups = [];
    const group = (n, what, text, xs) => { if (xs.length)
        groups.push({ n, what, text, xs }); };
    group('Сопротивление', 'Сопротивление', 'Урон этих видов по вам уменьшается вдвое.', (def.res || []).map((d) => ({ d, key: 'res.' + d })));
    group('Иммунитет', 'Иммунитет', 'Урон этих видов вас не ранит, а эти состояния на вас не действуют: что бы ни случилось, они не включаются.', [
        ...(def.imm || []).map((d) => ({ d, key: 'imm.' + d })),
        ...(def.cimm || []).map((c) => ({ c, key: 'cimm.' + c })),
        ...[...new Set((def.immune || []).map((i) => (i === 'sleep' ? 'sleep-magic' : i)))].filter((i) => IMMUNE_N[i]).map((i) => ({ t: IMMUNE_N[i], key: 'immune.' + i })),
        ...some.values(),
    ]);
    group('Уязвимость', 'Уязвимость', 'Урон этих видов по вам удваивается.', (def.vuln || []).map((d) => ({ d, key: 'vuln.' + d })));
    return groups;
}
export const IMMUNE_N = {
    'sleep-magic': 'Магический сон', sleep: 'Магический сон', disease: 'Болезни', aging: 'Магическое старение', surprised: 'Внезапность',
    'magic-slow': 'Магическое замедление', falling: 'Урон от падения', airless: 'Дыхание не нужно', gas: 'Ядовитые газы', alcohol: 'Опьянение',
    divination: 'Магия прорицания', 'mind-read': 'Чтение мыслей', sunlight: 'Чувствительность к солнцу', 'magic-missile': 'Волшебная стрела', crit: 'Критические удары',
    'turn-undead': 'Изгнание нежити', illusion: 'Иллюзии', form: 'Смена облика против воли',
};
export const defName = (x) => x.t || (x.d ? DAMAGE[x.d] || x.d : CONDITIONS[(x.c)] || x.c || '');
export function defTag(x) {
    const t = nameTag(defName(x), 'ch-qt');
    if (x.w)
        t.append(el('span', 'ch-qt-w', ` · ${x.w}`));
    if (x.d)
        dmgMark(t, x.d);
    else if (x.c)
        condMark(t);
    return t;
}
export function defSheet(ctx, g, more) {
    var _a;
    const src = ((_a = ctx.sheet.defense) === null || _a === void 0 ? void 0 : _a.src) || {};
    ctx.drawer.show({
        title: g.what,
        body: (x) => {
            say(x, g.text);
            const bySrc = new Map();
            for (const v of g.xs) {
                const k = JSON.stringify(v.src || src[v.key] || []);
                bySrc.set(k, [...(bySrc.get(k) || []), v]);
            }
            for (const vs of bySrc.values()) {
                const tags = el('p', 'drawer-text ch-qtags');
                vs.forEach((v, i) => { tags.append(defTag(v)); if (i < vs.length - 1)
                    tags.append(el('span', 'val-sep', ', ')); });
                x.append(tags);
                const f = fromLine(ctx, vs[0].src || src[vs[0].key] || []);
                if (f)
                    x.append(f);
            }
            more === null || more === void 0 ? void 0 : more(x);
        },
    });
}
const tail = (pas, v) => (pas - 10 - v ? `, прочее ${signed(pas - 10 - v)}` : '');
export const SPEED_N = ({ fly: 'Полёт', swim: 'Плавание', climb: 'Лазание', burrow: 'Копание' });
export const SPEED_WHERE = { 'terrain:outdoors': 'под открытым небом, не в помещении и не под землёй', 'terrain:water': 'в воде' };
const SPEED_TEXT = ({
    fly: 'Летаете с этой скоростью.',
    swim: 'Плывёте с этой скоростью, без лишней траты движения в воде.',
    climb: 'Лазаете с этой скоростью, без лишней траты движения.',
    burrow: 'Прокапываете ход в земле с этой скоростью.',
});
export const SENSES = ({ darkvision: 'Тёмное зрение', blindsight: 'Слепое зрение', tremorsense: 'Чувство вибрации', truesight: 'Истинное зрение', devil: 'Дьявольское зрение' });
export const SENSE_TEXT = ({
    darkvision: 'Тусклый свет для вас как яркий, а тьма как тусклый свет. Цвета в темноте не различаете, только оттенки серого.',
    blindsight: 'Чувствуете всё вокруг, не глядя: невидимость и темнота не мешают.',
    tremorsense: 'Чувствуете дрожь земли: замечаете всех, кто касается той же поверхности.',
    devil: 'Темнота вам не мешает, даже магическая: видите в ней как при обычном свете.',
    truesight: 'Видите в любой темноте, видите невидимое, замечаете иллюзии и истинный облик.',
});
export const PROF_CAT = Object.assign((Object.create(null)), { light: 'Лёгкие доспехи', medium: 'Средние доспехи', heavy: 'Тяжёлые доспехи', shield: 'Щиты', simple: 'Простое оружие', martial: 'Воинское оружие', firearm: 'Огнестрельное оружие' });
export function profGroups(ctx) {
    var _a, _b, _c;
    const s = ctx.sheet;
    const name = (id) => { var _a, _b, _c; return PROF_CAT[id] || ((_c = (_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) === null || _c === void 0 ? void 0 : _c.n) || id; };
    return [
        ['Инструменты', (((_a = s.prof) === null || _a === void 0 ? void 0 : _a.tools) || []).map((id) => { var _a, _b; return name(id) + (((_b = (_a = s.prof) === null || _a === void 0 ? void 0 : _a.toolsExp) === null || _b === void 0 ? void 0 : _b.includes(id)) ? ' (бонус мастерства вдвое)' : ''); }), 'К проверке с этим инструментом прибавляется бонус мастерства.'],
        ['Оружие', (((_b = s.prof) === null || _b === void 0 ? void 0 : _b.weapons) || []).map(name), 'К атаке этим оружием прибавляется бонус мастерства.'],
        ['Доспехи', (((_c = s.prof) === null || _c === void 0 ? void 0 : _c.armor) || []).map(name), 'В этих доспехах нет помехи на броски и можно колдовать.'],
    ];
}
export function profList(ctx) {
    const { weapons = [], armor = [], tools = [] } = ctx.sheet.prof || {};
    const count = (xs) => (xs.length ? { v: `${xs.length}`, unit: plural(xs.length, 'вид', 'вида', 'видов') } : { v: 'Нет' });
    const all = weapons.includes('simple') && weapons.length > 1 ? [...ctx.rules.items.values()] : [];
    const simple = all.filter((it) => { var _a; return it.cat === 'weapon' && ((_a = it.weapon) === null || _a === void 0 ? void 0 : _a.cat) === 'simple' && it.book === 'phb'; }).map((it) => it.id);
    const w = weapons.includes('martial') && weapons.includes('simple') ? { v: 'Всё' }
        : weapons.includes('simple') && !simple.length ? { v: 'Простое' }
            : count([...new Set([...simple, ...weapons.filter((x) => x !== 'simple')])]);
    const has = (a) => armor.includes(a);
    const a = has('heavy') ? (has('medium') && has('light') && has('shield') ? 'Все' : 'Тяжёлые') : has('medium') ? 'Средние' : has('light') ? 'Лёгкие' : has('shield') ? 'Щиты' : 'Нет';
    return [{ id: 'weapons', n: 'Оружие', ...w }, { id: 'armor', n: 'Доспехи', v: a }, ...(tools.length ? [{ id: 'tools', n: 'Инструменты', ...count(tools) }] : [])];
}
export function toolSheet(ctx, id) {
    var _a;
    const s = ctx.sheet, rec = ctx.rules.items.get(id), n = (rec === null || rec === void 0 ? void 0 : rec.n) || 'Инструмент';
    const abs = Object.entries(ABILITY_NAMES).sort(([a], [b]) => (b === (rec === null || rec === void 0 ? void 0 : rec.ab) ? 1 : 0) - (a === (rec === null || rec === void 0 ? void 0 : rec.ab) ? 1 : 0));
    rollSheet(ctx, {
        title: n, sub: 'проверка инструментом', mode: true,
        text: `${(rec === null || rec === void 0 ? void 0 : rec.ab) ? `Обычно это ${ABILITY_NAMES[rec.ab]}, но последнее слово за мастером.` : 'Какую характеристику бросать, скажет мастер.'} ${((_a = s.prof.toolsExp) === null || _a === void 0 ? void 0 : _a.includes(id)) ? 'Бонус мастерства прибавлен дважды.' : 'Бонус мастерства уже прибавлен.'}`,
        rows: abs.map(([ab, name]) => ({ n: name, v: rollInfo(s, { kind: 'check', ab, tool: id }).mod, prof: 1, cmd: { t: 'roll.check', ab, tool: id } })),
    });
}
export function profsSheet(ctx, kind) {
    const [n, v, t] = (profGroups(ctx).find((g) => g[0] === kind));
    ctx.drawer.show({
        title: n, sub: 'чем герой владеет',
        body: (x) => {
            var _a;
            if (v.length)
                x.append(vals('drawer-vals', v), el('p', 'drawer-foot', t));
            else
                say(x, n === 'Доспехи' ? `Доспехам и щитам герой не обучен. ${ctx.rules.play.shieldNoProf === 'no-ac' ? 'Наденете доспех: помеха на броски Силы и Ловкости, и колдовать нельзя. Щит просто не прибавит к классу доспеха.' : 'Наденете их: помеха на броски Силы и Ловкости, и колдовать нельзя.'}` : 'Ничем из этого герой не владеет: бонус мастерства не прибавляется.');
            if (n === 'Инструменты')
                for (const id of ((_a = ctx.sheet.prof) === null || _a === void 0 ? void 0 : _a.tools) || [])
                    if (ctx.rules.items.get(id))
                        x.append(softBtn(`Бросить: ${ctx.rules.items.get(id).n}`, () => toolSheet(ctx, id)));
            const gm = gmFoot(ctx, n === 'Доспехи' ? 'armor' : n === 'Оружие' ? 'weapon' : 'tool');
            if (gm)
                x.append(gm);
        },
    });
}
export function resSheet(ctx, id) {
    const r = resList(ctx).find((x) => x.id === id);
    if (!r)
        return;
    const die = id.startsWith('hd') ? Number(id.slice(2)) : 0;
    stockWindow(ctx, {
        title: r.n, sub: r.sub, body: (box) => sayMarked(box, r.text), again: () => resSheet(ctx, id),
        fix: die ? [{ id, left: r.left, max: r.max, send: (used) => ctx.play({ t: 'hd.set', die, used }) }] : resFixes(ctx, id),
    });
}
export function resList(ctx) {
    var _a, _b, _c, _d, _e, _f;
    const { sheet: s, hero } = ctx;
    const out = [];
    const sp = (_a = s.res) === null || _a === void 0 ? void 0 : _a['sorcery-points'];
    if (sp)
        out.push({ id: 'sorcery-points', n: 'Единицы чародейства', sub: leftOf(sp.left, sp.max), icon: 'points', pip: 'star', max: sp.max, left: sp.left,
            text: 'Тратятся на метамагию и на новые ячейки заклинаний; ячейку можно и разменять на единицы. Все возвращаются после долгого отдыха.' });
    const tc = (_b = s.res) === null || _b === void 0 ? void 0 : _b['tides-of-chaos'];
    if (tc)
        out.push({ id: 'tides-of-chaos', n: 'Поток хаоса', sub: tc.left ? 'готов' : 'потрачен', icon: 'chaos', pip: 'star', max: tc.max, left: tc.left,
            text: `Один раз дать себе преимущество на бросок атаки, проверку или спасбросок. ${((_c = surgeTable(ctx)) === null || _c === void 0 ? void 0 : _c.auto) ? 'Вернётся после долгого отдыха или раньше, с вашим заклинанием чародея на ячейке: тогда волна придёт сама.' : 'Вернётся после долгого отдыха или раньше, если мастер бросит за вас волну дикой магии.'}` });
    for (const [die, h] of Object.entries(s.hd || {})) {
        const left = h.max - h.used;
        out.push({ id: 'hd' + die, n: 'Кости хитов', sub: `к${die} · ${leftOf(left, h.max)}`, icon: 'hd', pip: 'gem', max: h.max, left,
            text: `Во время короткого отдыха бросьте кость к${die} и прибавьте Телосложение: столько хитов вернётся. После долгого отдыха ${((_e = (_d = ctx.rules.play) === null || _d === void 0 ? void 0 : _d.longRest) === null || _e === void 0 ? void 0 : _e.hd) === 'all' ? 'возвращаются все кости' : 'возвращается половина костей, не меньше одной'}.` });
    }
    const insp = ((_f = hero.state) === null || _f === void 0 ? void 0 : _f.insp) ? 1 : 0;
    out.push({ id: 'insp', n: 'Вдохновение', sub: insp ? 'есть' : 'нет', icon: 'insp', pip: 'gem', max: 1, left: insp,
        text: s.inspReroll
            ? 'Даёт мастер. По правилам вашего стола можно перебросить один любой уже брошенный кубик.'
            : 'Даёт мастер. Можно бросить с преимуществом один бросок атаки, проверку или спасбросок.' });
    return out;
}
const condWords = (ctx, id) => { var _a; const t = ((_a = textsOf(ctx.rules).cond(id)) === null || _a === void 0 ? void 0 : _a.s) || ''; return id === 'prone' ? proneWords(ctx.sheet, t) : t; };
const EXH_STEPS = ['помеха на проверки характеристик', 'скорость вдвое меньше', 'помеха на атаки и спасброски', 'максимум хитов вдвое меньше', 'скорость 0', 'смерть'];
const EXH_SHORT = ['помеха проверкам', 'скорость пополам', 'помеха броскам', 'хиты пополам', 'скорость 0', 'смерть'];
export function exhWords(rules, n) {
    var _a, _b, _c, _d;
    const say = (_c = (_b = (_a = rules.conditions) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, 'exhaustion')) === null || _c === void 0 ? void 0 : _c.say, own = say === null || say === void 0 ? void 0 : say.steps[n - 1];
    return { all: own ? [own] : EXH_STEPS.slice(0, n), short: own !== null && own !== void 0 ? own : EXH_SHORT[n - 1], rest: (_d = say === null || say === void 0 ? void 0 : say.rest) !== null && _d !== void 0 ? _d : 'Долгий отдых с едой и водой снимает одну ступень.' };
}
function exhRow(rules, d, now, draw) {
    const n = d.exh;
    const row = el('div', `cond-b cond-exh${n ? ' is-on' : ''}`);
    const list = n ? exhWords(rules, n).all.join(', ') : 'нет. Мастер скажет, когда получить ступень';
    const nm = linkDesc(condMark(el('b', '', n ? `${CONDITIONS.exhaustion}: ${n} из 6` : CONDITIONS.exhaustion)), 'cond:exhaustion');
    nm.dataset.small = 'название в плитке';
    const set = (v) => { d.exh = Math.max(0, Math.min(6, v)); draw(); };
    const minus = stepBtn(-1, () => set(n - 1), { off: n <= 0, say: 'Снять ступень истощения' });
    const plus = stepBtn(1, () => set(n + 1), { off: n >= 6, say: n === 5 ? 'Шестая ступень истощения: смерть' : 'Ещё ступень истощения' });
    row.append(stepRow([minus, plus], nm, { w: n ? `${n === now ? 'Сейчас' : 'Будет'}: ${list}.` : `Ступеней ${list}.` }));
    return row;
}
export function condSheet(ctx) {
    var _a;
    const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
    const had = () => { var _a; return new Set((((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => c.id)); };
    const d = { on: had(), exh: ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.exh) || 0, last: '' };
    const why = (id, n) => ctx.drawer.push({
        title: CONDITIONS[id], sub: n.no ? 'не включится' : 'что учесть',
        body: (box) => {
            for (const l of n.lines) {
                box.append(el('p', 'drawer-text cond-why', l.t));
                const f = fromLine(ctx, l.src || []);
                if (f)
                    box.append(f);
            }
            const rule = el('p', 'drawer-text cond-why-rule');
            const nm = linkDesc(condMark(el('b', '', CONDITIONS[id])), 'cond:' + id);
            rule.append(nm, `: ${condWords(ctx, id)}`);
            box.append(rule);
        },
    });
    ctx.drawer.show({
        title: 'Состояния', sub: 'отметьте нужные и нажмите «Применить»',
        body: (box) => {
            const grid = el('div', 'cond-tiles');
            const hint = el('p', 'cond-hint');
            const exh = el('div', 'cond-exh-box');
            const stick = el('div', 'ft-sticky cond-foot');
            const sum = el('p', 'cond-sum');
            const out = el('p', 'ft-note');
            const go = deedBtn('Применить', () => applyDraft(), 'cond-apply');
            stick.append(sum, go, out);
            const draw = () => {
                var _a;
                const now = had();
                const nowExh = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.exh) || 0;
                const chk = condCheck(ctx.hero, ctx.rules, ids, d);
                grid.replaceChildren();
                for (const id of ids) {
                    const n = chk.notes[id];
                    const held = !!(n === null || n === void 0 ? void 0 : n.held) && !d.on.has(id);
                    const on = d.on.has(id) || held;
                    const t = condTile(id, (e) => {
                        if (onName(e))
                            return;
                        if (n && (held || (e.target instanceof Element && e.target.closest('.i-b.is-must')))) {
                            why(id, n);
                            return;
                        }
                        if (d.on.has(id))
                            d.on.delete(id);
                        else
                            d.on.add(id);
                        d.last = id;
                        out.replaceChildren();
                        draw();
                    }, { on, held, changed: d.on.has(id) !== now.has(id), no: !!(n === null || n === void 0 ? void 0 : n.no), warn: !!n && on });
                    grid.append(t);
                }
                const ln = d.last && chk.notes[d.last];
                hint.classList.toggle('is-no', !!(ln && ln.no && d.on.has(d.last)));
                hint.textContent = !d.last ? '«i»: правило целиком, золотой «i»: что учесть.'
                    : ln && d.on.has(d.last) ? `${CONDITIONS[d.last]}: ${ln.lines[0].t}${ln.lines.length > 1 ? ' Ещё под золотым «i».' : ''}`
                        : `${CONDITIONS[d.last]}: ${condWords(ctx, d.last)}`;
                exh.replaceChildren(exhRow(ctx.rules, d, nowExh, draw));
                const add = ids.filter((id) => d.on.has(id) && !now.has(id) && !chk.skip.has(id)).map((id) => CONDITIONS[id]);
                const off = ids.filter((id) => !d.on.has(id) && now.has(id)).map((id) => CONDITIONS[id]);
                const no = [...chk.skip].map((id) => CONDITIONS[id]);
                const parts = [];
                if (add.length)
                    parts.push(`Включится: ${add.join(', ')}.`);
                if (off.length)
                    parts.push(`Снимется: ${off.join(', ')}.`);
                if (d.exh !== nowExh)
                    parts.push(`Истощение: ${nowExh} → ${d.exh}.`);
                if (no.length)
                    parts.push(`Не включится: ${no.join(', ')}.`);
                sum.textContent = parts.length ? parts.join(' ') : '';
                const change = add.length + off.length > 0 || d.exh !== nowExh;
                stick.classList.toggle('has-change', change);
                go.disabled = !change;
            };
            const applyDraft = () => {
                var _a;
                const { cmds } = condCheck(ctx.hero, ctx.rules, ids, d);
                for (const [k, cmd] of cmds.entries()) {
                    const r = ctx.play(cmd);
                    if (!r.no)
                        continue;
                    ctx.redraw();
                    const rest = cmds.slice(k + 1).filter((c) => c.t === 'cond.on').map((c) => c.id);
                    d.on = new Set([...had(), ...rest]);
                    if (cmd.t === 'exh.set')
                        d.exh = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.exh) || 0;
                    draw();
                    noLine(ctx, out, r.no, () => { out.replaceChildren(); draw(); });
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            };
            draw();
            const ills = softBtn('Яды и болезни', () => illsSheet(ctx));
            ills.dataset.stay = '';
            box.append(grid, hint, exh, ills, stick);
        },
    });
}
