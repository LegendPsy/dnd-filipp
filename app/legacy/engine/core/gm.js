// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/gm.js
import * as D from '../format/dict.js';
import { gmIsNum, gmKey, gmKnown, gmNow, gmTook, OWN_N_MAX } from '../format/gm.js';
import { walkHero } from '../format/hero.js';
import { derive } from './derive.js';
import { fitLevel } from './level-fit.js';
export const GM_SRC = { kind: 'over', id: 'gm', n: 'Мастер разрешил' };
const OWN_MOD = /^(?:prof\.(armor|weapon|tool)|(skill|save)\.prof|(skill)\.exp|(lang)|(skill)\.up)\.(.+)$/;
function levelOf(k, by, g) {
    var _a, _b, _c;
    const prof = ((_a = g === null || g === void 0 ? void 0 : g.v) !== null && _a !== void 0 ? _a : 0) > 0 || !!(by === null || by === void 0 ? void 0 : by.prof.some((s) => !gmTook(g, s)));
    if (!prof)
        return 0;
    const more = ((_b = by === null || by === void 0 ? void 0 : by.up) === null || _b === void 0 ? void 0 : _b.some((s) => !gmTook(g, s, true))) && (((_c = g === null || g === void 0 ? void 0 : g.v) !== null && _c !== void 0 ? _c : 0) > 0 || by.prof.filter((s) => !gmTook(g, s)).length > 1);
    return k === 'skill' && ((g === null || g === void 0 ? void 0 : g.v) === 2 || more || (by === null || by === void 0 ? void 0 : by.exp.some((s) => !gmTook(g, s, true)))) ? 2 : 1;
}
export function gmLens(rows, ask = false) {
    if (!ask && !(Array.isArray(rows) && rows.length))
        return null;
    const now = gmNow(rows);
    const by = new Map();
    const took = (key, src, exp = false) => {
        let s = by.get(key);
        if (!s)
            by.set(key, (s = { prof: [], exp: [] }));
        const list = exp ? s.exp : s.prof;
        if (!list.includes(src))
            list.push(src);
        return gmTook(now.get(key), src, exp);
    };
    return {
        now,
        by,
        took,
        tookMod: (mod, src) => {
            const m = OWN_MOD.exec(mod);
            if (!m)
                return false;
            const key = `${m[1] || m[2] || m[3] || m[4] || m[5]}.${m[6]}`, gone = took(key, src, !!m[3]);
            if (m[5]) {
                const s = (by.get(key));
                (s.up || (s.up = [])).push(src);
            }
            return gone;
        },
        given: (k) => [...now.values()].filter((g) => g.k === k && g.v > 0).map((g) => g.id),
        expert: (id) => { var _a; return ((_a = now.get(`skill.${id}`)) === null || _a === void 0 ? void 0 : _a.v) === 2; },
        nums: [...now.values()].filter((g) => g.k === 'num' && g.v && Object.hasOwn(D.GM_NUMS, g.id)).map((g) => ({ k: g.id, v: g.v })),
        told(scores, book) {
            const out = [];
            const was = [...now.values()].some((g) => g.k === 'ab') ? book() : scores;
            for (const g of now.values()) {
                const d = g.k === 'ab' ? { now: scores[g.id], was: was[g.id] } : g.k === 'num' ? { now: g.v, was: 0 }
                    : { now: levelOf(g.k, by.get(gmKey(g)), g), was: levelOf(g.k, by.get(gmKey(g))) };
                if (d.now !== d.was)
                    out.push({ k: g.k, id: g.id, ...d });
            }
            return out;
        },
    };
}
class Count {
    constructor() {
        this.errs = [];
    }
    add(path, msg) {
        this.errs.push(`${path}: ${msg}`);
    }
}
function walkWith(hero, rules, rows) {
    const r = new Count();
    const { gm, ...build } = hero.build;
    const w = walkHero({ ...hero, build: rows.length ? { ...build, gm: rows } : build }, rules, (r));
    return { w, errs: r.errs };
}
export const bookScores = (hero, rules) => walkWith(hero, rules, []).w.scores;
export function gmView(hero, rules) {
    const lens = (gmLens(hero.build.gm, true));
    const { form, act, cond, ...state } = hero.state || {};
    const sheet = derive({ ...hero, state }, rules, { gm: lens });
    const { w } = walkWith(hero, rules, Array.isArray(hero.build.gm) ? hero.build.gm : []);
    const book = bookScores(hero, rules);
    const state1 = (k, id) => {
        var _a;
        if (k === 'ab')
            return { now: w.scores[id], was: book[id] };
        const g = lens.now.get(`${k}.${id}`);
        if (k === 'num')
            return { now: (_a = g === null || g === void 0 ? void 0 : g.v) !== null && _a !== void 0 ? _a : 0, was: 0 };
        return { now: levelOf(k, lens.by.get(`${k}.${id}`), g), was: levelOf(k, lens.by.get(`${k}.${id}`)) };
    };
    return {
        sheet,
        state: state1,
        by: (k, id) => lens.by.get(`${k}.${id}`) || { prof: [], exp: [] },
        list: sheet.gm || [],
        have: (k) => [...new Set([...[...lens.by.keys()].filter((x) => x.startsWith(k + '.')).map((x) => x.slice(k.length + 1)), ...lens.given(k)])].filter((id) => state1(k, id).now > 0),
        lost: w.lost.map((f) => ({ id: f.id, n: f.n })),
        idle: Object.keys(D.SKILLS).filter((id) => { var _a; return state1('skill', id).now === 0 && ((_a = lens.by.get(`skill.${id}`)) === null || _a === void 0 ? void 0 : _a.exp.some((s) => !gmTook(lens.now.get(`skill.${id}`), s, true))); }),
    };
}
const plain = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase().replace(/ё/g, 'е');
function toolId(rules, rows, v) {
    var _a, _b, _c;
    if (((_a = rules.items.get(v)) === null || _a === void 0 ? void 0 : _a.cat) === 'tool')
        return v;
    const n = plain(v);
    for (const it of rules.items.values())
        if (it.cat === 'tool' && plain(it.n) === n)
            return it.id;
    return (_c = (_b = rows.find((g) => g.k === 'tool' && plain(g.id) === n)) === null || _b === void 0 ? void 0 : _b.id) !== null && _c !== void 0 ? _c : v.trim().replace(/\s+/g, ' ');
}
function settle(c, k, id, v) {
    var _a;
    const b = c.h.build, lvl = b.lv.length, key = `${k}.${id}`;
    const rows = Array.isArray(b.gm) ? b.gm : [];
    const mine = rows.filter((g) => gmKey(g) === key), rest = rows.filter((g) => gmKey(g) !== key);
    const last = mine[mine.length - 1];
    const view = gmView(c.h, c.rules);
    const by = view.by(k, id);
    const had = new Set(walkWith(c.h, c.rules, rows).errs);
    const row = (at) => {
        var _a;
        if (gmIsNum(k))
            return { k, id, v: k === 'num' ? v : ((_a = last === null || last === void 0 ? void 0 : last.v) !== null && _a !== void 0 ? _a : 0) + v - view.state(k, id).now, at };
        const from = v === 0 ? [...new Set([...by.prof, ...by.exp])] : v === 1 ? [...by.exp, ...(by.up || [])] : [];
        return { k, id, v, at, ...(from.length ? { from: [...from] } : {}) };
    };
    const tries = [rest];
    if (last)
        tries.push([...rest, ...mine.slice(0, -1), row(last.at)]);
    if (k !== 'num')
        tries.push([...rest, ...mine.filter((g) => g.at < lvl), row(lvl)]);
    else if (!last)
        tries.push([...rest, row(lvl)]);
    for (const list of tries) {
        const { w, errs } = walkWith(c.h, c.rules, list);
        const g = gmNow(list).get(key);
        const got = k === 'ab' ? w.scores[id] : k === 'num' ? (_a = g === null || g === void 0 ? void 0 : g.v) !== null && _a !== void 0 ? _a : 0 : levelOf(k, by, g);
        if (got !== v || errs.some((e) => !had.has(e)))
            continue;
        if (list.length)
            b.gm = list;
        else
            delete b.gm;
        c.dirty();
        return true;
    }
    return false;
}
function around(c, run) {
    const before = c.sheet().hp.max, was = scoresNow(c);
    run();
    const d = c.sheet().hp.max - before, hp = c.st.hp;
    if (hp.cur > 0 && d)
        hp.cur = Math.max(1, hp.cur + d);
    const now = scoresNow(c);
    if (D.ABILITIES.some((a) => now[a] < was[a]))
        fitLevel(c);
}
const scoresNow = (c) => walkWith(c.h, c.rules, Array.isArray(c.h.build.gm) ? c.h.build.gm : []).w.scores;
export function gmSet(c, cmd) {
    const { k, v } = cmd;
    const id = k === 'tool' ? toolId(c.rules, c.h.build.gm || [], cmd.id) : cmd.id;
    if (k === 'tool' && !id)
        c.no('bad', 'Напишите название инструмента');
    if (k === 'tool' && id.length > OWN_N_MAX)
        c.no('long', `Сократите название до ${OWN_N_MAX} знаков: сейчас ${id.length}`);
    if (!gmKnown(k, id, c.rules))
        c.no('bad', 'Выберите из списка');
    if (k === 'ab' && (v < 1 || v > 30))
        c.no('max', 'Характеристика бывает от 1 до 30');
    if (k === 'num' && Math.abs(v) > D.GM_NUMS[id].max)
        c.no('max', `Больше ${D.GM_NUMS[id].max} не прибавить`);
    if (!gmIsNum(k) && (v < 0 || v > (k === 'skill' ? 2 : 1)))
        c.no('bad', 'Выберите из списка');
    around(c, () => {
        if (!settle(c, k, id, v))
            c.no('gm', 'Прежние уровни героя собраны иначе. Отмените последний уровень в «Пути героя» и возьмите его заново', { go: 'grow' });
    });
    const s = gmView(c.h, c.rules).state(k, id);
    c.out.gm = id;
    c.emit('house', { k: `gm.${k}.${id}`, on: s.now !== s.was });
}
export function gmReset(c) {
    var _a;
    const b = c.h.build;
    if (!((_a = b.gm) === null || _a === void 0 ? void 0 : _a.length))
        return;
    around(c, () => {
        const had = new Set(walkWith(c.h, c.rules, b.gm).errs);
        if (!walkWith(c.h, c.rules, []).errs.some((e) => !had.has(e))) {
            delete b.gm;
            c.dirty();
            return;
        }
        for (const { k, id } of [...gmNow(b.gm).values()]) {
            const s = gmView(c.h, c.rules).state(k, id);
            if (s.now !== s.was)
                settle(c, k, id, s.was);
        }
    });
    c.emit('house', { k: 'gm', on: false });
}
export function gmClamp(build, lvl) {
    if (!Array.isArray(build.gm) || !build.gm.some((g) => g.at > lvl))
        return;
    const out = new Map();
    for (const g of build.gm) {
        const at = Math.min(g.at, lvl), key = `${gmKey(g)}@${at}`;
        out.delete(key);
        out.set(key, at === g.at ? g : { ...g, at });
    }
    build.gm = [...out.values()];
}
