// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/words.js
import { costNow } from '../format/retime.js';
import { SIZES, CREATURE_TYPES } from '../format/dict.js';
export function signed(n) {
    return (n < 0 ? '−' : '+') + Math.abs(n);
}
export function plural(n, one, few, many) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20)
        return many;
    if (b === 1)
        return one;
    if (b >= 2 && b <= 4)
        return few;
    return many;
}
export const ABILITY_OF = {
    str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы',
};
export function minsWords(mins) {
    const h = Math.floor(mins / 60), m = mins % 60;
    return [h ? `${h} ${plural(h, 'час', 'часа', 'часов')}` : '', m ? `${m} ${plural(m, 'минута', 'минуты', 'минут')}` : ''].filter(Boolean).join(' ');
}
export function roman(n) {
    return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n] || String(n);
}
export const SPAN_WORDS = ({
    roll: 'до следующего броска',
    'next-turn-end': 'до конца следующего хода',
    'turn-end': 'до конца хода',
    disp: 'пока не рассеют',
    special: 'по-разному',
    inst: 'мгновенно',
});
export function leftSay(left, fight) {
    const m = /^(?:upto )?(\d+) (round|min|h|d)$/.exec(left || '');
    if (!m)
        return { 'next-turn-end': 'ещё ход', 'turn-end': 'до конца хода', roll: 'ждёт броска' }[(left)] || 'действует';
    if (m[0] === '1 round')
        return 'до вашего хода';
    if (fight && m[0] === '1 min')
        return 'ещё 10 раундов';
    let n = Number(m[1]), k = m[2];
    if (k === 'round' && n > 10) {
        n = Math.ceil(n / 10);
        k = 'min';
    }
    if (k === 'min' && n > 90) {
        n = Math.round(n / 60);
        k = 'h';
    }
    return `ещё ${span(`${n} ${k}`)}`;
}
export function span(t) {
    t = String(t !== null && t !== void 0 ? t : '');
    if (SPAN_WORDS[t])
        return SPAN_WORDS[t];
    const up = t.startsWith('upto ');
    const m = /^(\d+) (min|h|d|round)$/.exec(up ? t.slice(5) : t);
    if (!m)
        return t;
    const n = Number(m[1]);
    const word = m[2] === 'min'
        ? (up ? plural(n, 'минуты', 'минут', 'минут') : plural(n, 'минута', 'минуты', 'минут'))
        : m[2] === 'h'
            ? (up ? plural(n, 'часа', 'часов', 'часов') : plural(n, 'час', 'часа', 'часов'))
            : m[2] === 'd'
                ? (up ? plural(n, 'дня', 'дней', 'дней') : plural(n, 'день', 'дня', 'дней'))
                : (up ? plural(n, 'раунда', 'раундов', 'раундов') : plural(n, 'раунд', 'раунда', 'раундов'));
    return `${up ? 'до ' : ''}${n} ${word}`;
}
const SIZES_BY = {
    f: { tiny: 'Крошечная', small: 'Маленькая', medium: 'Средняя', large: 'Большая', huge: 'Огромная', gargantuan: 'Громадная' },
    n: { tiny: 'Крошечное', small: 'Маленькое', medium: 'Среднее', large: 'Большое', huge: 'Огромное', gargantuan: 'Громадное' },
};
const KIND_SEX = { aberration: 'f', fey: 'f', ooze: 'f', undead: 'f', fiend: 'n', plant: 'n' };
export function kindWords(size, type, it) {
    const of = SIZES_BY[it ? 'n' : KIND_SEX[type || '']] || SIZES;
    return [(of)[size || ''], it || ((CREATURE_TYPES)[type || ''] || '').toLowerCase()].filter(Boolean).join(' ');
}
export const spellTime = (sheet, rec) => { var _a, _b, _c; return costNow(sheet, (_c = (_b = (_a = sheet === null || sheet === void 0 ? void 0 : sheet.spells) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === rec.id && s.time)) === null || _b === void 0 ? void 0 : _b.time) !== null && _c !== void 0 ? _c : rec.time); };
export function spellFacts(rec, far, sheet) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const own = (_a = sheet === null || sheet === void 0 ? void 0 : sheet.spells) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === rec.id && (s.time || s.range));
    const time = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция' }[(costNow(sheet, (_b = own === null || own === void 0 ? void 0 : own.time) !== null && _b !== void 0 ? _b : rec.time))] || span(String(rec.time));
    const r = (_c = far !== null && far !== void 0 ? far : own === null || own === void 0 ? void 0 : own.range) !== null && _c !== void 0 ? _c : rec.range;
    const range = typeof r === 'number' ? `${r} ${plural(r, 'фут', 'фута', 'футов')}`
        : { self: 'на себя', touch: 'касание', unlimited: 'без ограничений', '1 mi': '1 миля', sight: 'пока видите', special: 'по-разному' }[(r)] || String(r);
    const dur = { inst: 'мгновенно', special: 'по-разному' }[(rec.dur)] || span(String(rec.dur));
    const free = (((_e = (_d = sheet === null || sheet === void 0 ? void 0 : sheet.spells) === null || _d === void 0 ? void 0 : _d.find((s) => s.id === rec.id)) === null || _e === void 0 ? void 0 : _e.alter) || []).filter((a) => a.k === 'comp' && !a.if).map((a) => a.v).join('');
    const bare = ((_f = sheet === null || sheet === void 0 ? void 0 : sheet.changes) === null || _f === void 0 ? void 0 : _f.get('cast.nocomp', { spell: true, spellId: rec.id, school: rec.school, lvl: rec.lvl, slotted: rec.lvl > 0 }, sheet.hpOk).length) ? (((_g = rec.mat) === null || _g === void 0 ? void 0 : _g.gp) || ((_h = rec.mat) === null || _h === void 0 ? void 0 : _h.eat) ? 'VS' : 'VSM') : '';
    const comp = [...String(rec.comp || '')].filter((c) => !free.includes(c) && !bare.includes(c)).map((c) => ({ V: 'голос', S: 'жесты', M: 'материал' })[(c)]).filter(Boolean).concat(rec.royal === undefined ? [] : rec.royal === 'slot' ? 'сбор 1 зм за круг ячейки' : `сбор ${rec.royal} зм`).join(', ');
    return { time, range, dur, comp };
}
export const COIN_WORDS = {
    pp: ['платиновая', 'платиновые', 'платиновых'],
    gp: ['золотая', 'золотые', 'золотых'],
    ep: ['электрумовая', 'электрумовые', 'электрумовых'],
    sp: ['серебряная', 'серебряные', 'серебряных'],
    cp: ['медная', 'медные', 'медных'],
};
export function coins(n, coin) {
    const [one, few, many] = COIN_WORDS[coin];
    return `${num(n)} ${plural(n, one, few, many)}`;
}
export function costWords(cost) {
    const m = /^([\d.]+) (cp|sp|ep|gp|pp)$/.exec(String(cost || ''));
    return m ? coins(Number(m[1]), m[2]) : '';
}
export const MOVE_WORDS = { fly: 'летает', swim: 'плавает', walk: 'ходит', climb: 'лазает', burrow: 'копает' };
export function num(n) {
    const r = Math.round(n * 100) / 100;
    return r.toLocaleString('ru-RU', { maximumFractionDigits: 2 }).replace(/ /g, ' ');
}
export function pounds(lb) {
    const r = Math.round(lb * 100) / 100;
    const word = Number.isInteger(r) ? plural(r, 'фунт', 'фунта', 'фунтов') : 'фунта';
    return `${num(r)} ${word}`;
}
export const listWords = (l, w = 'и') => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ${w} ${l[l.length - 1]}` : l[0] || '');
