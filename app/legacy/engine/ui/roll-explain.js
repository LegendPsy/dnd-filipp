// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-explain.js
import { rollInfo, modParts } from '../core/rolls.js';
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
const signed = (v) => (v < 0 ? `−${-v}` : `+${v}`);
const list = (l) => ((l === null || l === void 0 ? void 0 : l.length) ? l.join(', ') : '');
export function explainRoll(e) {
    var _a;
    if (!e || (e.fail && !((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length)))
        return (e === null || e === void 0 ? void 0 : e.fail) ? ['Провал сам, без броска: так велят правила (состояние или условие)'] : [];
    return D20.has(e.kind) && e.dice.every((d) => d.d === 20) ? d20Lines(e) : diceLines(e);
}
export function explainShort(e) {
    const full = explainRoll(e);
    const t = full.findIndex((l) => l.startsWith('Итого'));
    if (t < 0)
        return full.slice(0, 1);
    return [full[0], LABELED.get(e) || full[t]];
}
const LABELED = new WeakMap();
function shortOf(p) {
    var _a;
    if (p.k === 'ab')
        return AB_SHORT[((_a = /^модификатор (\S+)/.exec(p.n)) === null || _a === void 0 ? void 0 : _a[1]) || ''] || p.n;
    if (p.k === 'pb')
        return /×2|компетентность/.test(p.n) ? 'мастерство ×2' : /половина/.test(p.n) ? 'половина мастерства' : 'мастерство';
    return p.n.replace(/^бонус самого оружия /, '');
}
const AB_SHORT = ({ Силы: 'Сила', Ловкости: 'Ловкость', Телосложения: 'Телосложение', Интеллекта: 'Интеллект', Мудрости: 'Мудрость', Харизмы: 'Харизма' });
export function luckyLine(e) {
    const d = ((e === null || e === void 0 ? void 0 : e.dice) || []).find((x) => x.by);
    return d ? `${d.by}: ${d.was} переброшена, выпало ${d.v}` : '';
}
function d20Lines(e) {
    var _a, _b, _c, _d, _e, _f, _g;
    const out = [];
    const vals = e.dice.map((d) => `${d.v}${d.by ? ` (${d.by}: сначала была ${d.was}, перебросили)` : ''}`);
    const kept = (_a = e.dice.find((d) => !d.off)) !== null && _a !== void 0 ? _a : e.dice[0];
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    const nat = (_b = kept === null || kept === void 0 ? void 0 : kept.v) !== null && _b !== void 0 ? _b : 0;
    const why = e.why || {};
    const re = (d) => (d.by ? `. ${d.by}: сначала была ${d.was}, единицу перебросили` : d.was !== undefined ? ` (сначала было ${d.was}, перебросили)` : '');
    if (e.fate)
        out.push(`к20: ${nat}. ${e.fate === 'set' ? 'Это' : 'Знамение: это'} число выбрано заранее и встаёт вместо броска`);
    else if (e.dice.length === 1)
        out.push(`к20: выпало ${nat}${re(kept)}`);
    else if (e.luck)
        out.push(`к20: выпало ${vals.join(' и ')}. Везунчик дал ещё один к20, ${nat < Math.max(...e.dice.map((d) => d.v)) ? 'вы сами выбрали' : 'берётся больший'}: ${nat}. ${list(off.map(String))} не в счёт`);
    else if (e.adv > 0)
        out.push(`к20: выпало ${vals.join(' и ')}. Преимущество${((_c = why.adv) === null || _c === void 0 ? void 0 : _c.length) ? ` (${list(why.adv)})` : ''}: бросают ${e.dice.length > 2 ? 'два к20, «Эльфийская точность» даёт третий,' : 'два к20'} и берут больший, это ${nat}. ${list(off.map(String))} не в счёт`);
    else if (e.adv < 0)
        out.push(`к20: выпало ${vals.join(' и ')}. Помеха${((_d = why.dis) === null || _d === void 0 ? void 0 : _d.length) ? ` (${list(why.dis)})` : ''}: бросают два к20 и берут меньший, это ${nat}. ${list(off.map(String))} не в счёт`);
    else
        out.push(`к20: выпало ${vals.join(' и ')}, взято ${nat}`);
    if (e.dice.length === 1 && !e.fate && ((_e = why.adv) === null || _e === void 0 ? void 0 : _e.length) && ((_f = why.dis) === null || _f === void 0 ? void 0 : _f.length)) {
        out.push(`Преимущество (${list(why.adv)}) и помеха (${list(why.dis)}) гасят друг друга: один к20, как обычно`);
    }
    if (((_g = why.no) === null || _g === void 0 ? void 0 : _g.length) && !(e.adv > 0))
        out.push(`Преимущества нет: его гасит ${list(why.no)}`);
    let base = nat;
    if (e.min && nat < e.min) {
        out.push(`Меньше ${e.min} на кубике не считается: вместо ${nat} берётся ${e.min}`);
        base = e.min;
    }
    return [...out, ...addLines(e, base)];
}
function diceLines(e) {
    const out = [];
    const by = new Map();
    for (const d of e.dice) {
        if (d.off)
            continue;
        if (!by.has(d.d))
            by.set(d.d, []);
        (by.get(d.d)).push(d);
    }
    let sum = 0;
    for (const [sides, ds] of by) {
        const vals = ds.map((d) => {
            const v = e.min && d.v < e.min ? e.min : d.v;
            sum += v;
            const notes = [d.was !== undefined ? `сначала ${d.was}, перебросили` : '', e.min && d.v < e.min ? `выпало ${d.v}, меньше ${e.min} не считается` : ''].filter(Boolean);
            return notes.length ? `${v} (${notes.join('; ')})` : String(v);
        });
        out.push(`${ds.length}к${sides}: ${vals.join(' + ')}${ds.length > 1 ? ` = ${ds.reduce((s, d) => s + (e.min && d.v < e.min ? e.min : d.v), 0)}` : ''}`);
    }
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    if (off.length)
        out.push(`${list(off.map(String))} не в счёт`);
    if (e.crit && e.kind === 'dmg')
        out.push('Критическое попадание: кости урона бросают вдвое больше');
    if (e.max)
        out.push('Урон по максимуму: каждая кость считается наибольшей');
    return [...out, ...addLines(e, sum, by.size > 1)];
}
function addLines(e, base, many) {
    const out = [];
    const terms = [base];
    const labels = [''];
    const plus = (e.plus || []).map((x) => ({ v: x.neg ? -x.v : x.v, n: x.n, d: x.d }));
    const plusSum = plus.reduce((s, x) => s + x.v, 0);
    const flat = e.mod - plusSum;
    const parts = (e.parts || []).filter((x) => x.v);
    for (const p of parts) {
        out.push(`${signed(p.v)} ${p.n}`);
        terms.push(p.v);
        labels.push(shortOf(p));
    }
    const named = parts.reduce((s, x) => s + x.v, 0);
    if (flat !== named) {
        const rest = flat - named;
        out.push(`${signed(rest)} ${parts.length ? 'другие прибавки' : D20.has(e.kind) ? 'бонус броска' : 'прибавка из описания'}`);
        terms.push(rest);
        labels.push(parts.length ? 'другое' : '');
    }
    for (const x of plus) {
        out.push(`${signed(x.v)} ${x.n || 'кость'} (бросок к${x.d})`);
        terms.push(x.v);
        labels.push(`${x.n || 'кость'}, к${x.d}`);
    }
    const counted = base + e.mod;
    let low = '';
    const total = e.total;
    if (typeof total === 'number' && counted !== total) {
        if (counted < 0 && total === 0)
            out.push('Меньше нуля не бывает: итог 0');
        else if (e.low === total && counted < total)
            low = `Вышло ${counted}, но итог этой проверки не бывает меньше ${total}: берётся ${total}`;
        else {
            out.push(`${signed(total - counted)} добавлено после броска`);
            terms.push(total - counted);
            labels.push('после броска');
        }
    }
    const sum = low ? counted : total;
    if (terms.length > 1) {
        const term = (v, i, lab) => `${v < 0 ? ` −\u00a0${-v}` : ` +\u00a0${v}`}${lab && labels[i + 1] ? `\u00a0(${labels[i + 1]})` : ''}`;
        out.push(`Итого: ${terms[0]}${terms.slice(1).map((v, i) => term(v, i, false)).join('')} = ${sum}`);
        LABELED.set(e, `Итого: ${terms[0]}${terms.slice(1).map((v, i) => term(v, i, true)).join('')} = ${sum}${low ? `, берётся ${total}` : ''}`);
    }
    else if (many && typeof total === 'number')
        out.push(`Итого: ${sum}`);
    if (low)
        out.push(low);
    return out;
}
export function fromRoll(sheet, q, v) {
    const info = rollInfo(sheet, q);
    const parts = modParts(sheet, q, info);
    const words = parts.map((x) => x.n.replace(/^модификатор /, 'прибавка ') + (parts.length > 1 ? ` ${signed(x.v)}` : '')).join(', ');
    return `Откуда ${signed(v !== null && v !== void 0 ? v : info.mod)}: ${words || 'ничего не прибавляет'}`;
}
export const abilityFrom = (v, m) => `Откуда ${signed(m)}: (${v} − 10) ÷ 2, с округлением вниз`;
export function explainTap(_ctx, node, e) {
    const lines = explainRoll(e);
    if (!lines.length)
        return node;
    node.classList.add('desc-link', 'roll-why');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-expanded', 'false');
    node.tabIndex = 0;
    node.title = 'Откуда число';
    let box = null;
    const open = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        if (box === null || box === void 0 ? void 0 : box.isConnected) {
            box.remove();
            node.setAttribute('aria-expanded', 'false');
            return;
        }
        box = document.createElement('div');
        box.className = 'roll-why-box';
        for (const t of lines) {
            const p = document.createElement('p');
            p.className = t.startsWith('Итого') ? 'roll-why-l is-total' : 'roll-why-l';
            p.textContent = t;
            box.append(p);
        }
        (node.closest('.roll, .tot') || node).after(box);
        node.setAttribute('aria-expanded', 'true');
    };
    node.addEventListener('click', open);
    node.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ')
        open(ev); });
    return node;
}
