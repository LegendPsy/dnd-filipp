// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/level-words.js
import { ABILITY_NAMES, SKILLS, LANGS, DAMAGE, CONDITIONS } from '../format/dict.js';
import { moved } from '../create/grown.js';
import { featureText } from '../../texts/ru/describe.js';
import { shortStock } from '../../texts/ru/short-names.js';
import { signed, plural, ABILITY_OF } from './words.js';
import { SPEED_N, SENSES, PROF_CAT } from './tabs/character.js';
export const dice = (d) => String(d !== null && d !== void 0 ? d : '').replace(/d(?=\d)/g, 'к').replace(/×/g, ' × ').replace(/\s+/g, ' ').trim();
const cr = (v) => (v === 0.125 ? '1/8' : v === 0.25 ? '1/4' : v === 0.5 ? '1/2' : String(v));
const feet = (v) => (v ? `${v} фт` : 'нет');
const critW = (v) => (v >= 20 ? '20' : `${v}–20`);
const X = {
    'col.rage': { n: 'Урон ярости', v: signed },
    'col.infused': { n: 'Вливаний сразу' },
    armor_infusions: { n: 'Вливаний в доспех' },
    attune: { n: 'Настроенных вещей', base: 3, ref: 'rule:attune' },
    anyitem: { n: '', hide: true },
    aura: { n: 'Аура, футов' },
    glory_aura: { n: 'Аура, футов' },
    destroy_cr: { n: 'Губит нежить: опасность', v: (v) => (v ? `до ${cr(v)}` : 'нет') },
    echo_ac: { n: 'Доспех эха' },
    martial: { n: 'Кость боевых искусств', v: (v) => `к${v}` },
    wild_cr: { n: 'Облик зверя: опасность', v: (v) => (v ? `до ${cr(v)}` : 'нет') },
    wild_fly: { n: '', hide: true },
    wild_swim: { n: '', hide: true },
};
const FORM_CAN = { wild_swim: 'умеющих плавать', wild_fly: 'умеющих летать' };
export function gainCells(rules, g, o = {}) {
    var _a;
    const out = [];
    const put = (k, n, p, w = String, ref) => { if (moved(p))
        out.push({ k, n, from: w(p.from), to: w(p.to), up: k === 'crit' ? p.to < p.from : p.to > p.from, ...(ref ? { ref } : {}) }); };
    if (o.scores)
        for (const s of g.scores)
            put('ab.' + s.id, ABILITY_NAMES[(s.id)], s, String);
    put('per', 'Атак за действие', g.per);
    put('pb', 'Бонус мастерства', g.pb, signed);
    put('ac', 'Класс доспеха', g.ac);
    put('init', 'Инициатива', g.init, signed, 'rule:init');
    put('crit', 'Крит при', g.crit, critW, 'rule:crit');
    for (const s of g.slots)
        put('slot.' + s.lvl, `Ячейки ${s.lvl} круга`, s, String, 'rule:slots');
    if (g.pact) {
        put('pact.n', 'Ячейки договора', g.pact.n, String, 'rule:slots');
        put('pact.lvl', 'Круг ячеек', g.pact.lvl, (v) => (v ? String(v) : ''), 'rule:slots');
    }
    for (const c of g.cast) {
        const of = o.many ? `: ${(((_a = rules.classes.get(c.cls)) === null || _a === void 0 ? void 0 : _a.n) || '').toLowerCase()}` : '';
        if (c.fresh) {
            out.push({ k: 'dc.' + c.cls, n: 'Сложность заклинаний' + of, from: '', to: String(c.dc.to), up: true });
            out.push({ k: 'atk.' + c.cls, n: 'Атака заклинанием' + of, from: '', to: signed(c.atk.to), up: true });
        }
        else {
            put('dc.' + c.cls, 'Сложность заклинаний' + of, c.dc);
            put('atk.' + c.cls, 'Атака заклинанием' + of, c.atk, signed);
        }
        if (c.known)
            put('known.' + c.cls, 'Знаете заклинаний' + of, c.known);
        if (c.prep)
            put('prep.' + c.cls, 'Готовите заклинаний' + of, c.prep);
        if (c.cantrips)
            put('cantrips.' + c.cls, 'Заговоров' + of, c.cantrips);
    }
    if (g.dc && !g.cast.some((c) => { var _a; return moved(c.dc) && c.dc.to === ((_a = g.dc) === null || _a === void 0 ? void 0 : _a.to); }))
        put('dc', 'Сложность умений', g.dc);
    for (const r of g.res) {
        if (r.id === 'pact-slots')
            continue;
        if (r.fresh && r.to <= 1 && !r.die)
            continue;
        const n = shortStock(r.n) || r.n;
        const w = r.die ? (k) => (r[k] ? `${r[k]}к${(r.die)[k]}` : '0') : (k) => String(r[k]);
        out.push({ k: 'res.' + r.id, n, from: w('from'), to: w('to'), up: r.to > r.from || !!(r.die && r.die.to > r.die.from) });
    }
    for (const h of g.hd)
        out.push({ k: 'hd' + h.d, n: 'Кости хитов', from: h.from ? `${h.from}к${h.d}` : '0', to: `${h.to}к${h.d}`, up: h.to > h.from, ref: 'rule:hd' });
    for (const s of g.speed)
        put(s.id === 'walk' ? 'speed' : 'speed.' + s.id, s.id === 'walk' ? 'Скорость' : SPEED_N[s.id] || 'Скорость', s, feet);
    for (const s of g.senses)
        if (SENSES[s.id])
            put('sense.' + s.id, SENSES[s.id], s, feet);
    for (const x of g.x) {
        const w = X[x.id];
        if (!w || w.hide)
            continue;
        put('x.' + x.id, w.n, w.base && !x.from ? { from: w.base, to: x.to } : x, w.v || String, w.ref);
    }
    if (!g.x.some((x) => x.id === 'martial'))
        for (const a of g.weapon)
            if (a.uid === 'unarmed')
                out.push({ k: 'unarmed', n: 'Удар рукой', from: dice(a.dmg.from), to: dice(a.dmg.to), up: true, ref: 'rule:unarmed' });
    return out;
}
export const nameless = (g) => g.x.filter((x) => !X[x.id]).map((x) => x.id);
export function gainPower(rules, g) {
    var _a;
    const dies = g.res.filter((r) => r.die && r.die.from !== r.die.to).map((r) => { var _a, _b; return [`1d${(_a = r.die) === null || _a === void 0 ? void 0 : _a.from}`, `1d${(_b = r.die) === null || _b === void 0 ? void 0 : _b.to}`]; });
    const same = (a) => dies.some(([f, t]) => a.from.startsWith(f) && a.to.startsWith(t));
    const out = [];
    for (const c of g.cantrips)
        out.push({ k: 'cantrip.' + c.id, n: ((_a = rules.spells.get(c.id)) === null || _a === void 0 ? void 0 : _a.n) || c.id, from: dice(c.from), to: dice(c.to), up: true, wide: true, ref: 'spell:' + c.id });
    for (const a of g.acts) {
        if (same(a) || out.some((x) => x.n === a.n && x.from === dice(a.from) && x.to === dice(a.to)))
            continue;
        out.push({ k: `act.${a.id}.${a.part}`, n: a.n, from: a.from === '0' ? '' : dice(a.from), to: dice(a.to), up: true, wide: true, ref: 'act:' + a.id });
    }
    return out;
}
const profN = (rules, k, id) => { var _a, _b, _c, _d; return (k === 'skills' ? (_a = SKILLS[id]) === null || _a === void 0 ? void 0 : _a.n : k === 'saves' ? ABILITY_NAMES[(id)] : PROF_CAT[id] || ((_d = (_c = (_b = rules.items) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, id)) === null || _d === void 0 ? void 0 : _d.n)) || id; };
const PROF_H = { skills: 'Навыки', saves: 'Спасброски', weapons: 'Оружие', armor: 'Доспехи', tools: 'Инструменты' };
const DEF_H = { res: 'Сопротивление', imm: 'Иммунитет', cimm: 'Иммунитет', immune: 'Не страшны' };
const IMMUNE_N = { aging: 'Старение', disease: 'Болезни', 'sleep-magic': 'Магический сон', sleep: 'Магический сон' };
export function gainTags(rules, g) {
    const out = [];
    const put = (n, x, k) => {
        let one = out.find((t) => t.n === n);
        if (!one)
            out.push((one = { k, n, xs: [] }));
        if (!one.xs.some((y) => y.n === x.n))
            one.xs.push(x);
    };
    for (const p of g.prof)
        put(PROF_H[p.k] || 'Владения', { n: profN(rules, p.k, p.id) }, 'prof');
    for (const l of g.langs)
        put('Языки', { n: LANGS[l] || l }, 'langs');
    for (const r of g.res2) {
        if (r.k === 'cimm')
            put(DEF_H.cimm, { n: (CONDITIONS)[r.id] || r.id, c: r.id }, 'def');
        else if (r.k === 'immune')
            put(DEF_H.immune, { n: IMMUNE_N[r.id] || r.id }, 'def');
        else
            put(DEF_H[r.k], { n: (DAMAGE)[r.id] || r.id, d: r.id }, 'def');
    }
    for (const s of g.senses)
        if (!SENSES[s.id] && s.to > s.from)
            put('Чувства', { n: s.id === 'invisible' ? `чуете невидимых за ${s.to} футов` : s.id }, 'sense');
    for (const x of g.x)
        if (FORM_CAN[x.id] && x.to > x.from)
            put('Облик зверей', { n: FORM_CAN[x.id] }, 'form');
    return out;
}
export function gainFeats(rules, g, asks = new Set()) {
    return g.feats.filter((f) => f.kind !== 'common').map((f) => {
        var _a;
        return ({
            id: f.id, n: f.n, s: ((_a = featureText((f))) === null || _a === void 0 ? void 0 : _a.s) || '', ref: featRef(f), ask: asks.has(f.id), ...(f.cls ? { cls: f.cls } : {}),
        });
    });
}
export const featRef = (f) => (f.kind === 'race' ? `rf:${String(f.from).split('/')[0]}:${f.id}` : `cf:${f.kind === 'subclass' ? f.from : f.cls || f.from}:${f.id}`);
export const optionRef = (from, id) => `${(from === null || from === void 0 ? void 0 : from.spells) ? 'spell' : (from === null || from === void 0 ? void 0 : from.feats) ? 'feat' : (from === null || from === void 0 ? void 0 : from.skills) ? 'skill' : (from === null || from === void 0 ? void 0 : from.langs) ? 'lang' : (from === null || from === void 0 ? void 0 : from.tools) ? 'item' : (from === null || from === void 0 ? void 0 : from.dmg) ? 'dmg' : 'opt'}:${id}`;
export function newCircle(g) {
    const s = g.slots.filter((x) => !x.from && x.to).map((x) => x.lvl);
    return Math.max(0, ...s, g.pact && g.pact.lvl.to > g.pact.lvl.from ? g.pact.lvl.to : 0);
}
export function effectChips(rules, g) {
    var _a, _b;
    if (!g)
        return [];
    const out = [];
    if (moved(g.hp))
        out.push({ k: 'hp', n: 'Хиты', from: String(g.hp.from), to: String(g.hp.to), up: g.hp.to > g.hp.from });
    const cells = gainCells(rules, g).filter((c) => !c.k.startsWith('hd'));
    out.push(...cells);
    const hits = g.weapon.filter((w) => w.uid !== 'unarmed' && moved(w.hit));
    if (hits.length)
        out.push({ k: 'hit', n: hits.length === 1 ? hits[0].n || 'Оружие' : 'Атаки оружием', from: hits.length === 1 ? signed(hits[0].hit.from) : '', to: hits.length === 1 ? signed(hits[0].hit.to) : signed(g.hit), up: g.hit > 0 });
    for (const s of g.saves)
        out.push({ k: 'save.' + s.id, n: `Спасбросок ${ABILITY_OF[s.id]}`, from: signed(s.from), to: signed(s.to), up: s.to > s.from });
    const by = new Map();
    for (const s of g.skills) {
        const ab = ((_a = SKILLS[s.id]) === null || _a === void 0 ? void 0 : _a.ab) || '';
        by.set(ab, [...(by.get(ab) || []), s]);
    }
    for (const [ab, xs] of by) {
        if (xs.length === 1)
            out.push({ k: 'skill.' + xs[0].id, n: ((_b = SKILLS[xs[0].id]) === null || _b === void 0 ? void 0 : _b.n) || '', from: signed(xs[0].from), to: signed(xs[0].to), up: xs[0].to > xs[0].from });
        else
            out.push({ k: 'skills.' + ab, n: `Навыки ${ABILITY_OF[ab] || ''}`.trim(), from: '', to: signed(Math.max(...xs.map((x) => x.to - x.from))), up: true });
    }
    for (const p of gainPower(rules, g))
        out.push(p);
    return out;
}
export const hpWord = (n) => `${n} ${plural(n, 'хит', 'хита', 'хитов')}`;
const STEP = {
    'Известные заклинания': { t: ['Новое заклинание', 'Новые заклинания'], w: 'Заменить заклинание' },
    'Тайны магии': { w: 'Заменить заклинание из «Тайн магии»' },
    'Дополнительные тайны магии': { w: 'Заменить заклинание из дополнительных тайн' },
    'Книга заклинаний': { t: ['Новое заклинание в книгу', 'Новые заклинания в книгу'] },
    Заговоры: { t: ['Новый заговор', 'Новые заговоры'], w: 'Заменить заговор' },
    'Заговоры волшебника': { t: ['Новый заговор', 'Новые заговоры'], w: 'Заменить заговор' },
    'Заклинание волшебника любой школы': { t: ['Новое заклинание любой школы', ''], w: 'Заменить заклинание любой школы' },
    'Заклинания волшебника (ограждение, воплощение)': { t: ['Новое заклинание: ограждение или воплощение', 'Новые заклинания: ограждение или воплощение'], w: 'Заменить заклинание (ограждение, воплощение)' },
    'Заклинания волшебника (очарование, иллюзия)': { t: ['Новое заклинание: очарование или иллюзия', 'Новые заклинания: очарование или иллюзия'], w: 'Заменить заклинание (очарование, иллюзия)' },
    'Заводная магия': { w: 'Заменить заклинание заводной магии' },
    'Псионические заклинания': { w: 'Заменить псионическое заклинание' },
    Добро: { w: 'Заменить заклинание сродства' },
    Зло: { w: 'Заменить заклинание сродства' },
    Закон: { w: 'Заменить заклинание сродства' },
    Хаос: { w: 'Заменить заклинание сродства' },
    Нейтральность: { w: 'Заменить заклинание сродства' },
    Вливания: { t: ['Новое вливание', 'Новые вливания'], s: ['вливание', 'вливания'], a: 'вливание', w: 'Заменить вливание' },
    Воззвания: { t: ['Новое воззвание', 'Новые воззвания'], s: ['воззвание', 'воззвания'], a: 'воззвание', w: 'Заменить воззвание' },
    Приёмы: { t: ['Новый приём', 'Новые приёмы'], s: ['приём', 'приёмы'], a: 'приём', w: 'Заменить приём' },
    'Варианты метамагии': { t: ['Новый вид метамагии', 'Метамагия: два вида'], s: ['метамагия', 'метамагия'], a: 'метамагию', w: 'Заменить метамагию' },
    'Варианты магического выстрела': { t: ['Новый магический выстрел', 'Магические выстрелы'], s: ['выстрел', 'выстрелы'], a: 'выстрел' },
    'Стихийные дисциплины': { t: ['Новая стихийная дисциплина', 'Новые стихийные дисциплины'], s: ['дисциплина', 'дисциплины'], a: 'дисциплину', w: 'Заменить стихийную дисциплину' },
    'Боевой стиль': { a: 'боевой стиль', w: 'Сменить боевой стиль' },
    'Дополнительный боевой стиль': { t: ['Ещё один боевой стиль', ''], s: ['боевой стиль', ''], a: 'боевой стиль', w: 'Сменить дополнительный боевой стиль' },
    'Дар договора': { a: 'дар договора', w: 'Сменить дар договора' },
    'Избранный враг': { a: 'избранного врага' },
    'Избранная местность': { s: ['местность', ''], a: 'местность' },
    Местность: { a: 'местность' },
    'Компетентность: навыки': { s: ['компетентность', 'компетентность'], a: 'навык', w: 'Сменить навык компетентности' },
    'Компетентность: навыки или воровские инструменты': { s: ['компетентность', 'компетентность'], a: 'навык или инструменты' },
    'Свойство камня': { a: 'свойство камня', w: 'Сменить свойство камня' },
    'Среда бури': { a: 'среду бури', w: 'Сменить среду бури' },
    'Рукопашное оружие кэнсэя': { s: ['оружие вблизи', ''], a: 'оружие' },
    'Дальнобойное оружие кэнсэя': { s: ['оружие издали', ''], a: 'оружие' },
    'Ещё оружие кэнсэя': { s: ['оружие кэнсэя', ''], a: 'оружие' },
    'Улучшенная защита охотника': { s: ['защита охотника', ''], a: 'защиту' },
    Оружие: { a: 'оружие' },
    Руны: { t: ['Новая руна', 'Новые руны'], s: ['руна', 'руны'], a: 'руну', w: 'Заменить руну' },
    'Навык или язык': { a: 'навык или язык' },
    'Какое умение взять': { s: ['умение', ''], a: 'умение' },
    'Добыча охотника': { s: ['добыча охотника', ''], a: 'умение' },
    'Оборонительная тактика': { s: ['тактика', ''], a: 'тактику' },
    Мультиатака: { a: 'вид атаки' },
    'Тотемный дух': { s: ['тотем', ''], a: 'тотем' },
    'Аспект зверя': { a: 'зверя' },
    'Гармония тотема': { s: ['тотем', ''], a: 'тотем' },
    'Вид урона': { a: 'вид урона' },
    Спутник: { a: 'спутника' },
    Класс: { t: ['Заклинания какого класса?', ''], s: ['класс заклинаний', ''], a: 'класс' },
    'Два ритуала 1 круга': { s: ['ритуал', 'ритуалы'], a: 'ритуал' },
    'Два приёма': { s: ['приём', 'приёмы'], a: 'приём' },
    'Навыки или инструменты на выбор': { t: ['', 'Навыки или инструменты'], s: ['навыки', 'навыки'], a: 'навык или инструмент' },
    'Оружие на выбор': { s: ['оружие', 'оружие'], a: 'оружие' },
    'Компетентность в навыке, которым вы владеете': { t: ['Компетентность: навык', ''], s: ['компетентность', ''], a: 'навык' },
    'Характеристика заклинаний': { s: ['характеристика', ''], a: 'характеристику' },
    Факультет: { a: 'факультет' },
    'Какой удар': { s: ['удар', ''], a: 'удар' },
    Мировоззрение: { a: 'мировоззрение' },
    'Внешний План': { s: ['внешний план', ''], a: 'план' },
    Воззвание: { a: 'воззвание' },
    'Два варианта метамагии': { t: ['', 'Метамагия: два вида'], s: ['метамагия', 'метамагия'], a: 'метамагию', w: 'Заменить метамагию от черты' },
    Руна: { t: ['Руна', 'Руны'], s: ['руна', 'руны'], a: 'руну' },
    Луна: { a: 'луну' },
    'Туз в рукаве: из какого списка': { s: ['список карты', ''], a: 'список' },
    'Заклинание в карте': { s: ['заклинание карты', ''], a: 'заклинание' },
};
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export function stepWords(q) {
    var _a, _b, _c, _d;
    const w = STEP[q.title] || {};
    const f = ((_a = q.data) === null || _a === void 0 ? void 0 : _a.from) || {};
    const i = q.n > 1 ? 1 : 0;
    const had = ((_b = w.t) === null || _b === void 0 ? void 0 : _b[i]) || q.title;
    const [one, many, what] = q.kind === 'sub' ? ['подкласс', '', 'подкласс']
        : q.kind === 'asi' ? ['характеристики', '', 'характеристики']
            : w.s || w.a ? [((_c = w.s) === null || _c === void 0 ? void 0 : _c[0]) || low(q.title), ((_d = w.s) === null || _d === void 0 ? void 0 : _d[1]) || '', w.a || '']
                : f.spells ? ([f.spells.lvl].flat().every((l) => l === 0) ? ['заговор', 'заговоры', 'заговор'] : ['заклинание', 'заклинания', 'заклинание'])
                    : f.skills ? ['навык', 'навыки', 'навык']
                        : f.langs ? ['язык', 'языки', 'язык']
                            : f.tools ? ['инструмент', 'инструменты', 'инструмент']
                                : f.feats ? ['черта', 'черты', 'черту']
                                    : f.dmg ? ['вид урона', '', 'вид урона']
                                        : [low(q.title), '', ''];
    return { title: had, short: i && many ? many : one, todo: what ? `Выберите ${what}` : 'Сделайте выбор', swap: w.w || `Заменить: ${low(q.title)}` };
}
