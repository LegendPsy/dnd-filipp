// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/time.js
import { actRec, durSecs, durText } from './ctx.js';
import { chargesOf } from './mods.js';
import { walkHero, alwaysPrepared } from '../format/hero.js';
import { Report } from '../format/check.js';
import { breakConc, endAct, endOn, formOff, healBy, idleEnd, steady, tempBy } from './life.js';
import { surgeTurn } from './surge.js';
import { GIFTS, giftName } from './gifts.js';
import { openPicks } from './repick.js';
import { rageFightEnd, rageTurnEnd } from './rage.js';
import { foesAfterFight, foesForget } from './foes.js';
import { PACT_RES } from './derive.js';
import { restedGone, restKinds } from './rested.js';
import { summonsOnTurn, summonsRecharge, summonsRested, summonsTick } from './summons.js';
export function tick(c, s) {
    const st = c.st;
    for (const a of [...(st.act || [])]) {
        if ((a.left === 'next-turn-end' || a.left === 'turn-end') && !c.fight && s > 0) {
            endAct(c, a);
            continue;
        }
        const left = durSecs(a.left);
        if (left === null)
            continue;
        if (left - s > 0)
            a.left = durText(left - s);
        else if (a.conc)
            breakConc(c, 'time');
        else
            endAct(c, a);
    }
    for (const x of [...(st.cond || [])]) {
        const left = durSecs(x.left);
        if (left === null)
            continue;
        if (left - s > 0)
            x.left = durText(left - s);
        else {
            st.cond = st.cond.filter((y) => y !== x);
            if (!st.cond.some((y) => y.id === x.id))
                c.emit('cond.off', { id: x.id });
        }
    }
    if (st.form && durSecs(st.form.left) !== null) {
        const left = (durSecs(st.form.left));
        if (left - s > 0)
            st.form.left = durText(left - s);
        else {
            formOff(c);
        }
    }
    summonsTick(c, s);
    c.emit('time', { s });
    c.dirty();
}
export function recharge(c, when) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const sh = c.sheet();
    const st = c.st;
    st.res = st.res || {};
    for (const r of Object.values(sh.res)) {
        const on = Array.isArray(r.on) ? r.on : [r.on];
        const used = st.res[r.id] || 0;
        if (r.gain) {
            const empty = r.left <= 0;
            let n = when.includes('long') && empty ? Math.min(r.max, (_b = (_a = r.back) === null || _a === void 0 ? void 0 : _a['long-empty']) !== null && _b !== void 0 ? _b : 0) : 0;
            if (when.includes('short') && empty)
                n = Math.max(n, Math.min(r.max, (_d = (_c = r.back) === null || _c === void 0 ? void 0 : _c['short-empty']) !== null && _d !== void 0 ? _d : 0));
            const set = when.includes('long') ? (_e = r.back) === null || _e === void 0 ? void 0 : _e['long-set'] : undefined;
            if (set !== undefined) {
                st.res[r.id] = -Math.min(r.max, set);
                if (r.left < set)
                    c.emit('res.gain', { res: r.id, n: set - r.left });
            }
            else if (n > 0) {
                st.res[r.id] = -n;
                c.emit('res.gain', { res: r.id, n });
            }
            continue;
        }
        if (!used)
            continue;
        if (((_f = st.wait) === null || _f === void 0 ? void 0 : _f[r.id]) && when.includes('long')) {
            const n = st.wait[r.id] - 1;
            const { [r.id]: _w, ...rest } = st.wait;
            if (n > 0)
                st.wait = { ...rest, [r.id]: n };
            else if (Object.keys(rest).length)
                st.wait = rest;
            else
                delete st.wait;
            if (n > 0)
                continue;
        }
        let back = 0;
        if (on.some((w) => when.includes(w)))
            back = r.roll ? Math.min(used, c.dice(String(r.roll), { kind: 'charges', of: r.id }).total) : used;
        else
            for (const w of when)
                back = Math.max(back, Math.min(used, (_h = (_g = r.back) === null || _g === void 0 ? void 0 : _g[w]) !== null && _h !== void 0 ? _h : 0));
        if (when.includes('init') && r.left <= 0)
            back = Math.max(back, Math.min(used, (_k = (_j = r.back) === null || _j === void 0 ? void 0 : _j['init-empty']) !== null && _k !== void 0 ? _k : 0));
        if (when.includes('short') && r.left <= 0)
            back = Math.max(back, Math.min(used, (_m = (_l = r.back) === null || _l === void 0 ? void 0 : _l['short-empty']) !== null && _m !== void 0 ? _m : 0));
        if (back <= 0)
            continue;
        const left = used - back;
        if (left)
            st.res[r.id] = left;
        else
            delete st.res[r.id];
        c.emit('res.gain', { res: r.id, n: back });
    }
    if (((_o = st.form) === null || _o === void 0 ? void 0 : _o.rc) && when.includes('short'))
        delete st.form.rc;
    if (((_p = st.form) === null || _p === void 0 ? void 0 : _p.hardy) && when.includes('short'))
        delete st.form.hardy;
    summonsRecharge(c, when);
    c.dirty();
}
export const surpOpen = (t) => !!t && !t.surp && !t.second && (t.round === 0 || (t.round === 1 && !!t.me && !Object.values(t.used || {}).some((x) => (Array.isArray(x) ? x.length : x))));
export function fightStart(c, cmd = {}) {
    const late = !!c.st.turn && !!cmd.surp && surpOpen(c.st.turn);
    if (c.st.turn && !late)
        c.no('already', 'Бой уже идёт');
    if (!late) {
        c.st.turn = { round: 0, me: false, used: {} };
        delete c.st.did;
        restedGone(c);
        delete c.st.shots;
        recharge(c, ['init']);
    }
    if (cmd.surp) {
        if (c.sheet().defense.immune.includes('surprised'))
            c.out.alert = true;
        else {
            c.st.turn.surp = true;
            if (c.st.turn.me)
                c.st.turn.was = 'surp';
        }
    }
    if (late) {
        c.dirty();
        return;
    }
    summonsOnTurn(c, 'fight');
    c.emit('turn', { phase: 'fight', round: 0 });
}
export function fightEnd(c) {
    var _a, _b;
    if (!c.st.turn)
        c.no('none', 'Боя сейчас нет');
    c.st.turn = null;
    rageFightEnd(c);
    delete c.st.rays;
    delete c.st.shot;
    delete c.st.thrown;
    delete c.st.ride;
    delete c.st.emp;
    delete c.st.blow;
    delete c.st.did;
    endOn(c, 'turn-end');
    endOn(c, 'turn-start');
    for (const a of [...(c.st.act || [])])
        if (a.left === 'next-turn-end' || a.left === 'turn-end')
            endAct(c, a);
    for (const a of [...(c.st.act || [])])
        if ((_b = (_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.revive)
            endAct(c, a);
    foesAfterFight(c);
    summonsOnTurn(c, 'over');
    c.emit('turn', { phase: 'over' });
    c.dirty();
}
export function turnStart(c, cmd = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _x;
    const st = c.st;
    if (!st.turn)
        fightStart(c);
    if (st.turn.me)
        c.no('already', 'Ваш ход уже идёт. Закончите его кнопкой хода', { go: 'turn.end' });
    if (cmd.second) {
        const why = secondWhy(c);
        if (why)
            c.no('no-second', why);
        st.turn = { ...st.turn, me: true, used: {}, second: true };
        c.emit('turn', { phase: 'start', round: st.turn.round });
        recharge(c, ['turn', 'each-turn']);
        return;
    }
    const was = st.turn.surp ? { was: 'surp' } : {};
    st.turn = { ...st.turn, round: st.turn.round + 1, me: true, used: {}, ...was };
    if (st.turn.surp && c.rules.play.surprise === 'skip-turn')
        c.out.surp = true;
    c.emit('turn', { phase: 'start', round: st.turn.round });
    c.dawn = true;
    if (st.turn.round > 1)
        tick(c, 6);
    c.dawn = false;
    endOn(c, 'turn-start');
    recharge(c, ['turn', 'each-turn', 'round']);
    for (const id of [...(((_a = st.form) === null || _a === void 0 ? void 0 : _a.rc) || [])]) {
        const e = c.dice('1d6', { kind: 'recharge', of: id });
        if (e.total >= ((_d = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.recharge) !== null && _d !== void 0 ? _d : 6))
            st.form.rc = st.form.rc.filter((k) => k !== id);
    }
    if (((_e = st.form) === null || _e === void 0 ? void 0 : _e.rc) && !st.form.rc.length)
        delete st.form.rc;
    summonsOnTurn(c, 'start');
    for (const a of [...(st.act || [])]) {
        const eff = (_f = actRec(c.rules, a)) === null || _f === void 0 ? void 0 : _f.eff;
        const t = (eff === null || eff === void 0 ? void 0 : eff.turn) || ((_h = (_g = eff === null || eff === void 0 ? void 0 : eff.pick) === null || _g === void 0 ? void 0 : _g.find((w) => { var _a; return w.id === ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.way); })) === null || _h === void 0 ? void 0 : _h.turn);
        if (!t || !(st.act || []).includes(a))
            continue;
        if (t.thp !== undefined && (a.src === 'other' || ((_j = a.opts) === null || _j === void 0 ? void 0 : _j.self) || (a.src === 'act' && ((_k = a.opts) === null || _k === void 0 ? void 0 : _k.self) !== false)) && !((_l = st.death) === null || _l === void 0 ? void 0 : _l.dead)) {
            tempBy(c, c.num(t.thp, { kind: 'spell', id: a.id, cls: (_m = a.opts) === null || _m === void 0 ? void 0 : _m.cls }, { slot: a.slot }), eff.temp ? a.id : undefined);
        }
        if (t.heal !== undefined) {
            const e = c.dice(String(t.heal), { kind: 'heal', of: a.id, ...(c.sheet().healMax ? { max: true } : {}) });
            healBy(c, e.total);
        }
        if (t.hook === 'wild-surge')
            surgeTurn(c);
    }
    for (const v of ((_o = st.hp.cur) !== null && _o !== void 0 ? _o : 1) > 0 && !((_p = st.death) === null || _p === void 0 ? void 0 : _p.dead) ? c.sheet().acts : []) {
        const a = (_q = c.rules.acts.get(v.id)) === null || _q === void 0 ? void 0 : _q.a;
        if ((a === null || a === void 0 ? void 0 : a.cost) !== 'auto' || a.when !== 'turn-start' || ((_r = a.tgt) === null || _r === void 0 ? void 0 : _r.self) !== 'only' || !a.heal || v.ok === false)
            continue;
        const sh = c.sheet();
        healBy(c, c.dice(a.heal, { kind: 'heal', of: a.id, owner: { cls: (_s = v.src) === null || _s === void 0 ? void 0 : _s.cls }, ...(sh.healMax ? { max: true } : {}) }).total);
    }
    if (((_t = st.hp.cur) !== null && _t !== void 0 ? _t : 1) <= 0 && !((_u = st.form) === null || _u === void 0 ? void 0 : _u.hp) && !((_v = st.death) === null || _v === void 0 ? void 0 : _v.dead) && !((_x = st.death) === null || _x === void 0 ? void 0 : _x.stable) && c.sheet().flags.autoStable) {
        steady(c);
    }
}
export function secondWhy(c) {
    const t = c.st.turn;
    if (!c.sheet().feats.some((f) => f.id === 'thiefs-reflexes'))
        return 'Второй ход в первом раунде даёт умение Вора «Воровские рефлексы» (17 уровень)';
    if (!t || t.round !== 1 || t.me)
        return 'Второй ход — только в первом раунде боя, после вашего первого хода';
    if (t.second)
        return 'Второй ход в этом бою уже был';
    if (t.was === 'surp')
        return 'Вас застали врасплох: второго хода в этом бою нет';
    return '';
}
export function turnEnd(c, cmd = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const st = c.st;
    if (!st.turn)
        c.no('none', 'Боя сейчас нет');
    if (!st.turn.me)
        c.no('not-my-turn', 'Сейчас не ваш ход');
    rageTurnEnd(c, cmd);
    const round = st.turn.round;
    idleEnd(c, ((_a = st.turn.used) === null || _a === void 0 ? void 0 : _a.held) || []);
    st.turn = { ...st.turn, me: false, used: ((_b = st.turn.used) === null || _b === void 0 ? void 0 : _b.reaction) ? { reaction: 1 } : {} };
    delete st.turn.surp;
    delete st.rays;
    delete st.shot;
    delete st.blow;
    delete st.ride;
    delete st.emp;
    delete st.slip;
    delete st.did;
    for (const a of st.act || [])
        if ((_d = (_c = actRec(c.rules, a)) === null || _c === void 0 ? void 0 : _c.eff) === null || _d === void 0 ? void 0 : _d.tally)
            a.opts = { ...a.opts, n: ((_f = (_e = a.opts) === null || _e === void 0 ? void 0 : _e.n) !== null && _f !== void 0 ? _f : 0) + 1 };
    endOn(c, 'turn-end');
    recharge(c, ['each-turn']);
    for (const a of [...(st.act || [])])
        if (a.left === 'turn-end' || (a.left === 'next-turn-end' && round > ((_h = (_g = a.opts) === null || _g === void 0 ? void 0 : _g.r) !== null && _h !== void 0 ? _h : -1)))
            endAct(c, a);
    c.emit('turn', { phase: 'end', round: st.turn.round });
    summonsOnTurn(c, 'end');
}
export function timePass(c, cmd) {
    if (c.st.turn)
        c.no('fight', 'В бою время идёт ходами. Закончите бой, потом отмечайте время', { go: 'fight.end' });
    if (!(cmd.min > 0))
        c.no('bad', 'Сколько минут прошло: число больше 0');
    delete c.st.did;
    restedGone(c);
    tick(c, cmd.min * 60);
}
function canRest(c) {
    var _a, _b, _c, _d;
    if (c.st.turn)
        c.no('fight', 'В бою не отдохнуть. Сначала закончите бой', { go: 'fight.end' });
    if ((_a = c.st.death) === null || _a === void 0 ? void 0 : _a.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (((_b = c.st.hp.cur) !== null && _b !== void 0 ? _b : 1) <= 0 && ((_c = c.st.death) === null || _c === void 0 ? void 0 : _c.stable))
        c.no('zero', 'Стабилизированный герой сам очнётся с 1 хитом через 1к4 часа. Когда мастер скажет, что он очнулся, впишите лечение на 1 хит и отдыхайте', { go: 'hp.heal' });
    if (((_d = c.st.hp.cur) !== null && _d !== void 0 ? _d : 1) <= 0)
        c.no('zero', 'Отдых даёт силы, только если хитов хотя бы 1. Сначала вылечите героя', { go: 'hp.heal' });
}
export function restShort(c, cmd) {
    var _a, _b, _c, _d, _e;
    canRest(c);
    const sh = c.sheet();
    const left = Object.entries(sh.hd).map(([d, v]) => ({ d: Number(d), left: (v).max - (v).used, n: 0 })).sort((a, b) => b.d - a.d);
    const have = left.reduce((s, x) => s + x.left, 0);
    for (const [d, n] of Object.entries(cmd.dice || {})) {
        const x = left.find((y) => y.d === Number(d));
        if (!Number.isInteger(n) || n < 0 || (!x && n))
            c.no('bad', `Костей хитов к${d} у героя нет: выберите из тех, что есть`);
        if (x && n > x.left)
            c.no('no-hd', x.left ? `Костей к${d} осталось ${x.left}: потратьте не больше` : `Кости к${d} кончились. Возьмите другие или закончите отдых без них`);
        if (x)
            x.n = n;
    }
    const want = cmd.dice ? left.reduce((s, x) => s + x.n, 0) : (_a = cmd.hd) !== null && _a !== void 0 ? _a : 0;
    if (want < 0 || want > have)
        c.no('no-hd', have ? `Костей хитов осталось ${have}: потратьте не больше` : 'Кости хитов кончились. Они вернутся после продолжительного отдыха', { go: 'rest.long' });
    delete c.st.did;
    tick(c, 3600);
    if (sh.restSave && !cmd.far) {
        const e = c.d20({ kind: 'save', ab: 'con' }, { dc: sh.restSave.dc, of: 'rest-short' });
        c.out.restSave = { ok: !!e.ok, roll: e.id };
        if (!e.ok) {
            endOn(c, 'rest-end');
            endOn(c, 'rest-short');
            c.out.say = [...(c.out.say || []), { n: sh.restSave.n || 'Короткий отдых', v: 'отдых ничего не дал: земля вытянула силы. Кости хитов целы' }];
            c.emit('rest', { kind: 'short', lost: true });
            return;
        }
    }
    let healed = 0;
    let need = want;
    const st = c.st;
    for (const x of left) {
        for (let k = cmd.dice ? x.n : Math.min(need, x.left); k > 0; k--) {
            const e = c.dice(`1d${x.d} + mod.con`, { kind: 'hd', of: 'rest-short', ...(sh.hdMax ? { max: true } : {}), ...(sh.hdReroll ? { reroll: sh.hdReroll } : {}) });
            const gain = Math.max((_b = sh.hdHealMin) !== null && _b !== void 0 ? _b : 0, 0, e.total) * ((_c = sh.hdHealMul) !== null && _c !== void 0 ? _c : 1);
            healed += gain;
            st.hd = { ...(st.hd || {}), [x.d]: (((_d = st.hd) === null || _d === void 0 ? void 0 : _d[x.d]) || 0) + 1 };
            need--;
        }
    }
    if (want) {
        healed += (_e = sh.hdHealAdd) !== null && _e !== void 0 ? _e : 0;
        healBy(c, healed);
        c.out.rested = { hd: want, healed };
    }
    const less = st.exh ? sh.exhShort : 0;
    if (less) {
        st.exh = Math.max(0, st.exh - less);
        c.emit('exh', { n: st.exh });
        c.dirty();
    }
    endOn(c, 'rest-end');
    endOn(c, 'rest-short');
    recharge(c, ['short', 'rest-short']);
    openModes(c, ['short']);
    restGifts(c, 'short', want);
    c.emit('rest', { kind: 'short' });
}
function restGifts(c, k, hd) {
    var _a, _b, _c;
    var _d;
    c.st.rest = { k, ...(hd ? { hd } : {}) };
    const done = [];
    for (const view of c.sheet().acts) {
        const raw = (_a = c.rules.acts.get(view.id)) === null || _a === void 0 ? void 0 : _a.a;
        if (!(raw === null || raw === void 0 ? void 0 : raw.auto) || !restKinds(raw).includes(k) || (raw.restHd && !hd))
            continue;
        const e = c.dice((_b = raw.heal) !== null && _b !== void 0 ? _b : raw.thp, { kind: raw.heal ? 'heal' : 'thp', of: raw.id, owner: view.src });
        if (raw.heal)
            healBy(c, e.total);
        else
            tempBy(c, e.total);
        ((_c = (_d = c.out).gifts) !== null && _c !== void 0 ? _c : (_d.gifts = [])).push({ n: raw.n, v: e.total, temp: !raw.heal });
        done.push(raw.id);
    }
    if (done.length)
        c.st.rest.done = done;
}
function openModes(c, kinds) {
    const w = walkHero(c.h, c.rules, new Report());
    const ids = w.owned.flatMap((o) => (o.f.modes || []).filter((m) => { var _a; return kinds.includes((_a = m.set) !== null && _a !== void 0 ? _a : 'long'); }).map((m) => m.id));
    if (!ids.length)
        return;
    c.st.modesOpen = [...new Set([...(c.st.modesOpen || []), ...ids])];
}
const DAY_BEGINS = ['fight.start', 'turn.start', 'rest.short', 'time.pass'];
function prepFits(c, prep) {
    var _a, _b, _c, _d;
    const sh = c.sheet(), w = walkHero(c.h, c.rules, new Report());
    for (const [cid, list] of Object.entries(prep)) {
        const max = (_b = (_a = sh.spellcasting.find((x) => x.cls === cid)) === null || _a === void 0 ? void 0 : _a.prep) === null || _b === void 0 ? void 0 : _b.max;
        if (max === undefined || !Array.isArray(list))
            continue;
        const was = new Set(((_c = c.st.prep) === null || _c === void 0 ? void 0 : _c[cid]) || []);
        if (list.length === was.size && list.every((id) => was.has(id)))
            continue;
        const always = new Set(alwaysPrepared(w, cid));
        const n = list.filter((id) => !always.has(id)).length;
        if (n > max)
            c.no('prep-max', `${(_d = c.rules.classes.get(cid)) === null || _d === void 0 ? void 0 : _d.n}: подготовить можно ${max}, а выбрано ${n}. Снимите ${n - max}`, { go: 'prep.set' });
    }
}
export function prepSet(c, cmd) {
    if (!c.st.prepOpen)
        c.no('rest', 'Сменить подготовленные заклинания можно после долгого отдыха', { go: 'rest.long' });
    prepFits(c, cmd.prep);
    c.st.prep = { ...(c.st.prep || {}), ...cmd.prep };
    c.dirty();
}
export function prepTidy(c, cmd) {
    if (!c.st.prepOpen && !c.st.pickOpen)
        return;
    const spent = cmd.t !== 'slot.set' && cmd.t !== 'res.set'
        && c.events.some((e) => e.t === 'slot.spend' || (e.t === 'res.spend' && e.res === PACT_RES));
    if (spent || DAY_BEGINS.includes(cmd.t)) {
        delete c.st.prepOpen;
        delete c.st.pickOpen;
    }
}
export function restLong(c, cmd) {
    var _a, _b, _c, _d, _e;
    canRest(c);
    const st = c.st;
    delete st.did;
    tick(c, 8 * 3600);
    const play = c.rules.play;
    if (st.exh) {
        st.exh = Math.max(0, st.exh - play.exhaustion.longRest);
        c.emit('exh', { n: st.exh });
        c.dirty();
    }
    const sh = c.sheet();
    const hpBefore = st.hp.cur;
    st.hp = { cur: sh.hp.max, temp: 0 };
    if (sh.hp.max > hpBefore)
        c.emit('hp.heal', { n: sh.hp.max - hpBefore });
    const total = Object.values(sh.hd).reduce((s, v) => s + v.max, 0);
    let back = Math.max(play.longRest.hdMin, play.longRest.hd === 'all' ? total : Math.floor(total / 2));
    for (const d of Object.keys(st.hd || {}).sort((a, b) => Number(b) - Number(a))) {
        const n = Math.min(back, st.hd[d]);
        st.hd[d] -= n;
        back -= n;
        if (!st.hd[d])
            delete st.hd[d];
    }
    for (const [l, used] of Object.entries(((_a = st.slots) === null || _a === void 0 ? void 0 : _a.used) || {}))
        if (used)
            c.emit('slot.gain', { lvl: Number(l) });
    st.slots = {};
    endOn(c, 'rest-end');
    endOn(c, 'rest-long-end');
    endOn(c, 'rest-long');
    for (const a of (st.act || []).filter((x) => x.left === 'roll'))
        endAct(c, a);
    delete st.flasks;
    if (st.hp)
        st.hp.cur = c.sheet().hp.max;
    for (const a of [...(st.act || [])].filter((x) => { var _a; return x.gift && ((_a = (GIFTS)[x.gift]) === null || _a === void 0 ? void 0 : _a.fade); })) {
        if (a.num > 1) {
            a.num -= 1;
            a.n = giftName((GIFTS)[a.gift], a);
            c.dirty();
        }
        else
            endAct(c, a);
    }
    recharge(c, ['short', 'long', 'dawn', 'dusk', 'turn', 'each-turn', 'round', 'init', 'rest-short', 'rest-long']);
    summonsRested(c);
    for (const it of ((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []) {
        const ch = chargesOf(c.rules.items.get(it.id));
        if (!ch || !it.ch || !ch.on)
            continue;
        const got = ch.back ? c.dice(String(ch.back), { kind: 'charges', of: it.uid }).total : it.ch;
        const n = Math.min(it.ch, got);
        it.ch -= n;
        if (!it.ch)
            delete it.ch;
        c.emit('charge.gain', { uid: it.uid, n });
    }
    st.death = { ok: 0, fail: 0 };
    foesForget(c, 'long');
    if (cmd.prep)
        prepFits(c, cmd.prep);
    if (cmd.prep)
        st.prep = { ...(st.prep || {}), ...cmd.prep };
    if (sh.spellcasting.some((x) => x.prep))
        st.prepOpen = true;
    openModes(c, ['short', 'long']);
    openPicks(c);
    if (cmd.modes) {
        st.modes = { ...(st.modes || {}), ...cmd.modes };
        if (st.modesOpen)
            st.modesOpen = st.modesOpen.filter((id) => !(id in cmd.modes));
        if (!((_c = st.modesOpen) === null || _c === void 0 ? void 0 : _c.length))
            delete st.modesOpen;
    }
    const pr = (_d = sh.res) === null || _d === void 0 ? void 0 : _d.portent;
    if (pr === null || pr === void 0 ? void 0 : pr.max) {
        const vals = [];
        for (let i = 0; i < pr.max; i++)
            vals.push(c.dice('1d20', { kind: 'die', of: 'portent' }).total);
        st.dice = { ...(st.dice || {}), portent: vals };
        st.act = (st.act || []).filter((a) => a.id !== 'portent-self');
        if (!st.act.length)
            delete st.act;
        if ((_e = st.res) === null || _e === void 0 ? void 0 : _e.portent) {
            st.res = { ...st.res };
            delete st.res.portent;
        }
    }
    restGifts(c, 'long', 0);
    c.emit('rest', { kind: 'long' });
    c.dirty();
}
