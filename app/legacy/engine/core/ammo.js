// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/ammo.js
import { newUid } from './things.js';
const WORDS = {
    arrow: ['Стрелы', 'стрелы'], bolt: ['Болты', 'болты'], 'sling-bullet': ['Снаряды для пращи', 'снаряды для пращи'],
    'blowgun-needle': ['Иглы', 'иглы'], 'firearm-bullet': ['Пули', 'пули'],
};
export const ammoWord = (rules, id) => { var _a, _b, _c, _d; return (_d = (_b = (_a = WORDS[id]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : (_c = rules.items.get(id)) === null || _c === void 0 ? void 0 : _c.n) !== null && _d !== void 0 ? _d : 'Боеприпасы'; };
const lost = (id) => id === 'firearm-bullet';
const plain = (h, id) => { var _a; return (((_a = h.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.id === id && !x.away); };
export function ammoRow(h, rules, id, none) {
    var _a;
    if (none)
        return {};
    const nock = (_a = h.state) === null || _a === void 0 ? void 0 : _a.nock;
    return { ammo: { id, n: ammoWord(rules, id), left: plain(h, id).reduce((s, x) => { var _a; return s + ((_a = x.n) !== null && _a !== void 0 ? _a : 1); }, 0), ...(nock ? { nock } : {}) } };
}
export function ammoNock(c, id) {
    c.st.nock = id;
}
function shotLeft(c, id) {
    var _a, _b;
    if (lost(id) || (((_a = c.rules.items.get(id)) === null || _a === void 0 ? void 0 : _a.magic) && id !== 'unbreakable-arrow'))
        return;
    c.st.shots = { ...(c.st.shots || {}), [id]: (((_b = c.st.shots) === null || _b === void 0 ? void 0 : _b[id]) || 0) + 1 };
}
export function ammoLack(h, rules, row) {
    var _a, _b, _c;
    const { id, n } = row.ammo;
    const more = (((_a = h.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => { var _a; return x.id !== id && ((_a = rules.items.get(x.id)) === null || _a === void 0 ? void 0 : _a.cat) === 'ammo'; }).map((x) => { var _a; return `«${(_a = rules.items.get(x.id)) === null || _a === void 0 ? void 0 : _a.n}»`; });
    return { go: 'bag', n: more.length ? `${n} кончились. Есть ${[...new Set(more)].join(', ')}: откройте в «Предметах» и нажмите «Выстрелить», а потом атакуйте`
            : `${n} кончились: «${row.n}» стрелять нечем. Добавьте ${(_c = (_b = WORDS[id]) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : 'боеприпасы'} в «Предметы»` };
}
export function ammoFire(c, row, spend) {
    const { id, n } = row.ammo;
    if (c.st.nock) {
        shotLeft(c, c.st.nock);
        delete c.st.nock;
        return;
    }
    const it = plain(c.h, id)[0];
    if (!it) {
        const no = ammoLack(c.h, c.rules, row);
        c.no('no-ammo', no.n, { go: no.go });
    }
    spend(it.uid, 1, n);
    shotLeft(c, id);
}
export const ammoBack = (st) => Object.entries((st === null || st === void 0 ? void 0 : st.shots) || {}).map(([id, shot]) => ({ id, shot: (shot), n: Math.floor((shot) / 2) })).filter((x) => x.n > 0);
export function ammoPick(c) {
    var _a;
    if (c.fight)
        c.no('fight', 'Боеприпасы собирают минуту: в бою не успеть. Закончите бой', { go: 'fight.end' });
    const back = ammoBack(c.st);
    if (!back.length)
        c.no('none', 'Подбирать нечего');
    const items = (c.h.bag = c.h.bag || { items: [], money: {} }).items;
    for (const x of back) {
        const it = plain(c.h, x.id)[0];
        if (it)
            it.n = ((_a = it.n) !== null && _a !== void 0 ? _a : 1) + x.n;
        else
            items.push({ uid: newUid(items.map((y) => y.uid), 'i'), id: x.id, ...(x.n > 1 ? { n: x.n } : {}) });
    }
    delete c.st.shots;
    c.emit('ammo.pick', { got: back.map((x) => ({ id: x.id, n: x.n })) });
    c.out.ammo = back;
    c.dirty();
}
