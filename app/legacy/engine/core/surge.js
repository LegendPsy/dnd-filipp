// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/surge.js
import { breakConc, healBy } from './life.js';
import { addAct, cast } from './actions.js';
import { recharge } from './time.js';
function tableOf(c) {
    var _a, _b;
    const id = (_a = c.sheet().hooks) === null || _a === void 0 ? void 0 : _a['wild-surge'];
    const t = id ? (_b = c.rules.features.get(id)) === null || _b === void 0 ? void 0 : _b.f.table : null;
    if (!t)
        c.no('none', 'У героя нет волны дикой магии');
    return t;
}
const rowOf = (t, v) => t.rows.find((r) => v >= r.lo && v <= r.hi);
const needsN = (row) => typeof row.heal === 'string' && /\bn\b/.test(row.heal);
export function surge(c, cmd) {
    var _a, _b, _c, _d;
    const how = (_a = cmd.how) !== null && _a !== void 0 ? _a : 'd20';
    if (how !== 'd20' && how !== 'table' && how !== 'due')
        c.no('bad', 'Выберите, что бросать: к20 на волну или таблицу волны');
    if ((_b = c.st.death) === null || _b === void 0 ? void 0 : _b.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    const t = tableOf(c);
    if (how === 'due') {
        if (!((_c = c.st.surge) === null || _c === void 0 ? void 0 : _c.due))
            c.no('none', 'Волна не ждёт броска по таблице. К20 на волну просит мастер', { go: 'surge' });
        delete c.st.surge;
        rollTable(c, t, false);
        return;
    }
    if ((_d = c.st.surge) === null || _d === void 0 ? void 0 : _d.due)
        c.no('wait', 'Волна уже случилась: бросьте к100 по таблице', { go: 'surge' });
    if (c.st.surge)
        c.no('wait', 'Прошлая волна ждёт: выберите, какой бросок взять', { go: 'surge.pick' });
    if (how === 'table') {
        const tides = c.sheet().res['tides-of-chaos'];
        if (tides && tides.used === 0)
            c.no('tides', '«Поток хаоса» не потрачен: так волну не вызывают. Мастер просит к20', { go: 'surge' });
        rollTable(c, t, false);
        return;
    }
    if (c.fight) {
        const u = (c.st.turn.used = c.st.turn.used || {});
        if (u.surge)
            c.no('once', 'В этот ход к20 на волну уже бросали: мастер просит не больше раза за ход');
        u.surge = 1;
    }
    const e = c.dice('1d20', { kind: 'surge', of: 'wild-magic-surge' });
    c.out.surge = { d20: e.total, roll: e.id };
    if (e.total !== 1)
        return;
    if (!cmd.step) {
        rollTable(c, t, false);
        return;
    }
    c.st.surge = { table: t.id, rolls: [], due: true };
    c.out.surge.due = true;
    c.dirty();
}
export function surgeTurn(c) {
    var _a, _b;
    const id = (_a = c.sheet().hooks) === null || _a === void 0 ? void 0 : _a['wild-surge'];
    const t = id ? (_b = c.rules.features.get(id)) === null || _b === void 0 ? void 0 : _b.f.table : null;
    if (!t)
        return;
    if (c.st.surge) {
        c.out.surgeWait = true;
        return;
    }
    rollTable(c, t, true);
}
function rollTable(c, t, again) {
    var _a;
    const was = snap(c);
    const two = !!((_a = c.sheet().hooks) === null || _a === void 0 ? void 0 : _a['controlled-chaos']);
    const rolls = [];
    for (let i = 0; i < (two ? 2 : 1); i++)
        rolls.push(c.dice(`1d${t.die}`, { kind: 'surge-table', of: t.id }).total);
    recharge(c, ['surge']);
    if (!two && !needsN(rowOf(t, rolls[0]))) {
        runRow(c, t, rowOf(t, rolls[0]), rolls[0], {}, again);
        count(c, was);
        return;
    }
    const wait = { table: t.id, rolls };
    if (again)
        wait.again = true;
    c.st.surge = wait;
    for (const v of rolls)
        c.emit('surge', { roll: v, row: rowOf(t, v).id, wait: true });
    c.out.surge = { ...(c.out.surge || {}), rolls, rows: rolls.map((v) => rowOf(t, v).id), wait: true, need: rolls.some((v) => needsN(rowOf(t, v))) ? 'n' : undefined };
    c.dirty();
    count(c, was);
}
export function pick(c, cmd) {
    var _a;
    const w = c.st.surge;
    if (!w || w.due)
        c.no('none', w ? 'Сначала бросьте к100 по таблице волн' : 'Волна не ждёт выбора. Бросок просит мастер', { go: 'surge' });
    if (!w.rolls.includes(cmd.roll))
        c.no('bad', `Выбрать можно из выпавшего: ${w.rolls.join(' или ')}`);
    const t = (_a = c.rules.tables.get(w.table)) === null || _a === void 0 ? void 0 : _a.t;
    const row = rowOf(t, cmd.roll);
    const opts = cmd.opts || {};
    if (needsN(row) && !(Number.isInteger(opts.n) && opts.n >= 0)) {
        c.no('need', 'Сколько существ в 30 футах получили урон?', { need: { field: 'n', n: 'Сколько существ', from: Array.from({ length: 21 }, (_, i) => i) } });
    }
    const was = snap(c);
    delete c.st.surge;
    c.dirty();
    runRow(c, t, row, cmd.roll, opts, !!w.again);
    count(c, was);
}
function snap(c) {
    var _a, _b, _c;
    const sh = c.sheet();
    return {
        conc: (_a = c.st.conc) === null || _a === void 0 ? void 0 : _a.id,
        nums: [
            { k: 'hp', v: c.st.hp.cur },
            { k: 'ac', v: sh.ac },
            { k: 'points', v: (_b = sh.res['sorcery-points']) === null || _b === void 0 ? void 0 : _b.left },
            ...(sh.slots || []).map((s) => ({ k: 'slot', lvl: s.lvl, v: s.left })),
            { k: 'tides', v: (_c = sh.res['tides-of-chaos']) === null || _c === void 0 ? void 0 : _c.left },
        ],
    };
}
function count(c, was) {
    const now = snap(c);
    const diff = [];
    for (const a of was.nums) {
        const b = now.nums.find((x) => x.k === a.k && x.lvl === a.lvl);
        if (a.v === undefined || (b === null || b === void 0 ? void 0 : b.v) === undefined || a.v === b.v)
            continue;
        diff.push({ k: a.k, ...(a.lvl ? { lvl: a.lvl } : {}), was: a.v, now: b.v });
    }
    c.out.surge.diff = diff;
    if (was.conc && !now.conc)
        c.out.surge.lost = true;
}
function runRow(c, t, row, v, opts, again) {
    var _a, _b, _c;
    c.emit('surge', { roll: v, row: row.id });
    const out = { roll: v, row: row.id };
    c.out.surge = { ...(c.out.surge || {}), ...out };
    if (again && row.lo === 1) {
        c.out.surge.skip = true;
        return;
    }
    const own = (_a = c.rules.tables.get(t.id)) === null || _a === void 0 ? void 0 : _a.owner;
    const owner = { cls: own === null || own === void 0 ? void 0 : own.cls };
    if (row.roll !== undefined)
        out.die = c.dice(String(row.roll), { kind: 'die', of: row.id, owner }).total;
    let dealt;
    for (const d of row.dmg || []) {
        const e = c.dice(d.d, { kind: 'dmg', of: row.id, tags: Array.isArray(d.t) ? d.t : [d.t], owner });
        dealt = (dealt !== null && dealt !== void 0 ? dealt : 0) + e.total;
        out.dmg = [...(out.dmg || []), e.id];
    }
    if (row.heal !== undefined) {
        if (/\bdmg\b/.test(String(row.heal))) {
            const n = c.num(row.heal, owner, { dmg: dealt !== null && dealt !== void 0 ? dealt : 0, n: (_b = opts.n) !== null && _b !== void 0 ? _b : 0 });
            out.heal = n;
            healBy(c, n);
        }
        else {
            const e = c.dice(String(row.heal), { kind: 'heal', of: row.id, owner });
            out.heal = e.total;
            healBy(c, e.total);
        }
    }
    let hit = true;
    if (row.save) {
        const sc = c.sheet().spellcasting.find((x) => x.cls === owner.cls);
        const e = c.d20({ kind: 'save', ab: row.save.ab }, { dc: sc === null || sc === void 0 ? void 0 : sc.dc, of: row.id });
        out.saved = !!e.ok;
        hit = !e.ok;
    }
    else if (row.spell)
        out.spell = surgeCast(c, row, opts, owner);
    if (row.eff && hit) {
        const left = row.eff.dur === 'special' && out.die !== undefined ? `${out.die} d` : row.eff.dur === 'inst' ? undefined : row.eff.dur;
        addAct(c, { id: row.id, src: 'act', left, opts: { self: true } });
        if (c.st.conc && c.sheet().cond.includes('incapacitated'))
            breakConc(c, 'incapacitated');
    }
    if (row.hook)
        (_c = SURGE_HOOKS[row.hook]) === null || _c === void 0 ? void 0 : _c.call(SURGE_HOOKS, c, out);
    c.out.surge = { ...(c.out.surge || {}), ...out };
}
function surgeCast(c, row, opts, owner) {
    var _a;
    const rec = c.rules.spells.get(row.spell);
    if (!rec)
        return { id: row.spell, missing: true };
    const slot = row.slot !== undefined ? c.num(row.slot, owner) : rec.lvl;
    c.viaAct = { slot, surge: true, cls: owner.cls };
    try {
        cast(c, { t: 'cast', spell: rec.id, opts: { ...(opts.spell || {}), ...(((_a = row.tgt) === null || _a === void 0 ? void 0 : _a.self) === 'only' ? { self: true } : {}) } });
    }
    finally {
        c.viaAct = null;
    }
    const done = c.out.cast;
    delete c.out.cast;
    return { id: rec.id, slot, rolls: done === null || done === void 0 ? void 0 : done.rolls, dc: done === null || done === void 0 ? void 0 : done.dc };
}
const SURGE_HOOKS = {
    'regain-slot': (c, out) => {
        var _a;
        const st = c.st;
        const used = Object.entries(((_a = st.slots) === null || _a === void 0 ? void 0 : _a.used) || {}).filter(([, n]) => (n) > 0).map(([l]) => Number(l)).sort((a, b) => a - b);
        if (!used.length) {
            out.slot = 0;
            return;
        }
        const l = used[0];
        const left = st.slots.used[l] - 1;
        if (left)
            st.slots.used[l] = left;
        else
            delete st.slots.used[l];
        c.emit('slot.gain', { lvl: l });
        out.slot = l;
        c.dirty();
    },
    'regain-points': (c, out) => {
        var _a, _b;
        const n = (_b = (_a = c.st.res) === null || _a === void 0 ? void 0 : _a['sorcery-points']) !== null && _b !== void 0 ? _b : 0;
        if (n) {
            delete c.st.res['sorcery-points'];
            c.emit('res.gain', { res: 'sorcery-points', n });
            c.dirty();
        }
        out.points = n;
    },
    'extra-action': (c, out) => {
        const t = c.st.turn;
        if (t === null || t === void 0 ? void 0 : t.me) {
            t.used = t.used || {};
            t.used.extra = (t.used.extra || 0) + 1;
            out.action = true;
        }
    },
};
