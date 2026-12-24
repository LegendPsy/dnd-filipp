// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/summon.js
import { explainTap } from '../roll-explain.js';
import { CONDITIONS, SIZES, CREATURE_TYPES, LANGS, DAMAGE, ABILITY_NAMES, SKILLS } from '../../format/dict.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { actText } from '../../../texts/ru/describe.js';
import { descLink, srcRef, originBox, actOrigin, onName } from '../desc.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { signed, roman, spellFacts } from '../words.js';
import { el, btn, useBtn, say, sayMarked, vals } from './parts.js';
import { spendMarkOf, spellReady } from './charges.js';
import { dice } from './bag.js';
import { dmgMark } from '../marks.js';
import { askNeed, askThen, askOf, pickLabel, noLine, fixLine, castButtons, numField, logOf, d20Text, useHead, dmgWord, COST_WORDS, rollAt, useMark, inWin, useTail, saveLine, } from './fight.js';
import { actsOf } from '../drawer.js';
import { tileOf, marksOf } from '../tile.js';
import { rollTile, fitRolls, condTile, deedBtn, advSwitch } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { sumPick } from './summon2.js';
import { SENSES, SENSE_TEXT } from './character.js';
const TURN_WORDS = {
    'after-me': 'ходит сразу после вас',
    'own-init': 'ходит в свою очередь инициативы',
    'my-turn': 'действует в ваш ход',
};
export const ORDER_WORDS = { none: 'слушается сам', bonus: 'приказ бонусным действием', action: 'приказ действием' };
export const SUM_BASIC = ['dodge', 'dash', 'disengage', 'help', 'hide'];
const SPEED_WORDS = { walk: '', fly: 'полёт', swim: 'плавание', climb: 'лазание', burrow: 'копание' };
export const speedList = (s) => Object.entries(s.speed || {}).filter(([k]) => k !== 'hover').map(([k, v]) => `${SPEED_WORDS[k] ? SPEED_WORDS[k] + ' ' : ''}${v}`);
const SENSE_WORDS = { darkvision: 'тёмное зрение', blindsight: 'слепое зрение', tremorsense: 'чувство вибрации', truesight: 'истинное зрение' };
export function sumList(ctx) {
    const all = ctx.sheet.sum || [];
    const seen = {};
    const many = (id) => all.filter((x) => x.id === id).length > 1;
    return all.map((s) => {
        seen[s.id] = (seen[s.id] || 0) + 1;
        return { s, name: many(s.id) ? `${s.n} ${seen[s.id]}` : s.n || s.id };
    });
}
export function leftWord(left) {
    const m = /^(\d+) (round|min|h|d)$/.exec(String(left || ''));
    if (!m)
        return '';
    let n = Number(m[1]);
    let u = m[2];
    if (u === 'h' && n > 48 && n % 24 === 0) {
        n /= 24;
        u = 'd';
    }
    const w = { round: ['раунд', 'раунда', 'раундов'], min: ['минута', 'минуты', 'минут'], h: ['час', 'часа', 'часов'], d: ['день', 'дня', 'дней'] }[(u)];
    const k = n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2;
    return `${n} ${w[k]}`;
}
export function sumSheet(ctx, uid, st = {}) {
    const x = sumList(ctx).find((y) => y.s.uid === uid);
    if (!x) {
        ctx.drawer.show({ title: 'Призванный ушёл', body: (box) => { if (st.note)
                box.append(el('p', 'ft-note', st.note)); say(box, 'Его больше нет рядом. Вернуть последний шаг можно кнопкой «Отменить» вверху экрана.'); } });
        return;
    }
    const s = x.s;
    const mode = st.mode || 'act';
    if (mode === 'act' || s.missing) {
        sumPick(ctx, uid, st.note);
        return;
    }
    ctx.drawer.show({
        title: { roll: 'Броски', hp: 'Хиты', cond: 'Состояния', info: 'О существе' }[(mode)], sub: x.name + (mode === 'hp' && s.hp && !s.noHarm ? `, ${s.hp.cur} из ${s.hp.max}` : ''),
        body: (box) => {
            if (st.note)
                box.append(el('p', 'ft-note sm-note', st.note));
            if (mode === 'roll')
                rollPart(ctx, box, x, st);
            else if (mode === 'hp')
                hpPart(ctx, box, x, st);
            else if (mode === 'cond')
                condPart(ctx, box, x);
            else {
                infoPart(ctx, box, x);
                loosePart(ctx, box, x);
            }
        },
    });
}
export function sumPlay(ctx, out, cmd, done, again) {
    const fresh = (r0) => {
        var _a;
        const o = structuredClone(r0.out || {});
        const logE = (id) => (ctx.hero.log || []).find((x) => x.id === id);
        for (const k of ['save', 'check']) {
            const e = ((_a = o[k]) === null || _a === void 0 ? void 0 : _a.roll) ? logE(o[k].roll) : null;
            if (e) {
                o[k].total = e.total;
                if (e.ok !== undefined)
                    o[k].ok = !!e.ok;
            }
        }
        const e = o.roll && o.total !== undefined ? logE(o.roll) : null;
        if (e) {
            o.total = e.total;
            o.crit = !!e.crit;
            o.fumble = !!e.fumble;
        }
        return { ...r0, out: o };
    };
    const send = (c) => {
        let first;
        const r = ctx.play(c, (r2) => {
            if (r2.cancelled) {
                ctx.redraw();
                again();
                return;
            }
            if (r2.no || !first)
                return;
            ctx.redraw();
            done(fresh(first));
        });
        if (!r.no)
            first = r;
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, c, send);
                return;
            }
            const HERE = {
                'summon.order': ['Отдать приказ', () => sumPlay(ctx, out, { t: 'summon.order', uid: cmd.uid }, () => again(), again)],
                'summon.turn': ['Его ход', () => sumPlay(ctx, out, { t: 'summon.turn', uid: cmd.uid }, () => again(), again)],
                'summon.cond': ['Открыть «Состояния»', () => sumSheet(ctx, cmd.uid, { mode: 'cond' })],
                'summon.attack': ['Открыть атаки', () => sumSheet(ctx, cmd.uid, { mode: 'act' })],
            };
            const h = HERE[r.no.go];
            if (!h) {
                noLine(ctx, out, r.no, again);
                return;
            }
            fixLine(out, r.no.n, h[0], () => { h[1](); ctx.redraw(); });
            return;
        }
        ctx.redraw();
        done(r);
    };
    send(cmd);
}
export function sumRolls(ctx, ids) {
    var _a;
    const by = {};
    let total = 0;
    for (const id of ids || []) {
        const r = logOf(ctx, id);
        if (!r)
            continue;
        total += r.total;
        const t = ((_a = r.tags) === null || _a === void 0 ? void 0 : _a[0]) || '';
        by[t] = (by[t] || 0) + r.total;
    }
    return { total, by };
}
export const byWords = (by) => Object.entries(by).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');
export const dmgLine = (dmg) => (dmg || []).map((d) => `${dice(d.d)}${d.t && d.t !== 'roll' ? ' ' + dmgWord(d.t) : ''}`).join(' + ');
export function atkStart(ctx, flow, x, a, more) {
    const start = () => {
        var _a;
        flow.replaceChildren();
        useMark(flow, true, 0);
        const out = el('div', 'ft-note');
        const go = btn('go', () => {
            useNow(ctx, flow, x, a.n, ['Попадание', 'Урон'], a);
            sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(a.cost === 'reaction' ? { react: true } : {}), ...((more === null || more === void 0 ? void 0 : more()) || {}) }, (r) => { var _a; return hitResult(ctx, flow, x, a, logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll), r.out.attack); }, start);
        });
        go.textContent = `Бросить атаку ${signed((_a = a.hit) !== null && _a !== void 0 ? _a : 0)}`;
        flow.append(go, out);
    };
    start();
}
export function useNow(ctx, flow, x, n, steps, a) {
    var _a, _b;
    if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
        return;
    (_b = ctx.useFlow) === null || _b === void 0 ? void 0 : _b.call(ctx, flow, { name: `${x.name}: ${n}`, steps, ...(a ? { tile: useHead(tileOf(ctx, { kind: 'sum', s: x.s, a })) } : {}) });
}
function hitResult(ctx, flow, x, a, roll, at) {
    var _a, _b, _c, _d;
    flow.replaceChildren();
    useMark(flow, true, 0);
    const win = inWin(flow);
    if (!win) {
        const res = el('div', 'ft-roll');
        res.append(rollAt(el('b', 'ft-roll-v', `${(_b = (_a = at === null || at === void 0 ? void 0 : at.total) !== null && _a !== void 0 ? _a : roll === null || roll === void 0 ? void 0 : roll.total) !== null && _b !== void 0 ? _b : '?'}`), roll === null || roll === void 0 ? void 0 : roll.id), roll ? explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : el('span', '', ''));
        flow.append(res);
    }
    const dmgGo = (crit, charge = false) => {
        const out = el('div', 'ft-note');
        useMark(flow, true, 1);
        sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, mode: crit ? 'crit' : 'dmg', ...(charge ? { charge: true } : {}) }, (r) => {
            const sum = sumRolls(ctx, r.out.rolls);
            flow.replaceChildren();
            useMark(flow, false, 1);
            const ran = charge ? chargeNote(r.out.charge) : '';
            if (inWin(flow)) {
                if (ran)
                    flow.append(el('p', 'ft-note', ran));
                return;
            }
            const d = el('div', 'ft-roll');
            d.append(rollAt(el('b', 'ft-roll-v', `${sum.total}`), r.out.rolls), el('span', '', byWords(sum.by)));
            flow.append(d, el('p', 'drawer-foot', 'Назовите урон мастеру.'));
            if (ran)
                flow.append(el('p', 'ft-note', ran));
        }, () => { });
        flow.append(out);
    };
    const run = (at === null || at === void 0 ? void 0 : at.charge) ? (crit) => {
        const b = btn('go go-2', () => dmgGo(crit, true));
        b.textContent = `${crit ? 'Урон крита' : 'Попал'} с разбега ${at.charge} футов`;
        return b;
    } : null;
    if (at === null || at === void 0 ? void 0 : at.crit) {
        if (!win)
            flow.append(el('p', 'ft-note', '20 на кубике: критическое попадание. Кости урона бросаются дважды.'));
        const c = btn('go', () => dmgGo(true));
        c.textContent = 'Бросить урон крита';
        flow.append(c);
        if (run)
            flow.append(run(true));
        (_c = ctx.trayAsk) === null || _c === void 0 ? void 0 : _c.call(ctx, [{ n: 'Бросить урон крита', main: true, go: () => c.click() }]);
        return;
    }
    if (!win)
        flow.append(el('p', 'ft-note', (at === null || at === void 0 ? void 0 : at.fumble) ? '1 на кубике: промах, что бы ни было.' : 'Назовите число мастеру. Что он скажет?'));
    const two = el('div', 'ft-two');
    if (!(at === null || at === void 0 ? void 0 : at.fumble)) {
        const hit = btn('go', () => dmgGo(false));
        hit.textContent = 'Попал';
        two.append(hit);
    }
    if (run && !(at === null || at === void 0 ? void 0 : at.fumble))
        flow.append(run(false));
    const miss = btn('go go-2', () => {
        flow.replaceChildren(el('p', 'ft-note', 'Мимо.'));
        useMark(flow, false);
        useTail(ctx, flow, true);
    });
    miss.textContent = 'Мимо';
    two.append(miss);
    flow.append(two);
    const hitB = (two.querySelector('.go:not(.go-2)'));
    if (hitB)
        (_d = ctx.trayAsk) === null || _d === void 0 ? void 0 : _d.call(ctx, [{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}
function chargeNote(o) {
    if (!o)
        return '';
    const cond = o.cond ? (CONDITIONS[(([]).concat(o.cond)[0])] || '').toLowerCase() : '';
    const bonus = o.bonus ? 'Цель сбита с ног — он может сразу ударить её ещё раз бонусным действием.' : '';
    return [o.save ? `С разбега: цель делает спасбросок ${abWord(o.save)}, Сл ${o.dc}${cond ? `. Провал — она ${cond}` : ''}.` : '', bonus].filter(Boolean).join(' ');
}
export function useNote(ctx, a, u) {
    var _a, _b, _c, _d, _e;
    if (!u)
        return `${a.n}: готово.`;
    const p = [`${a.n}: готово.`];
    if (u.save)
        p.push(`Цели делают спасбросок ${abWord(u.save)}, Сл ${u.dc}${u.half ? ', при успехе половина урона' : ''}.`);
    if ((_a = u.rolls) === null || _a === void 0 ? void 0 : _a.length) {
        const sum = sumRolls(ctx, u.rolls);
        p.push(`Урон ${sum.total} (${byWords(sum.by)}).`);
    }
    if (u.heal)
        p.push(`Лечение ${(_c = (_b = logOf(ctx, u.heal)) === null || _b === void 0 ? void 0 : _b.total) !== null && _c !== void 0 ? _c : '?'}: запишите тому, кого лечили.`);
    if (u.thp)
        p.push(`Временные хиты ${(_e = (_d = logOf(ctx, u.thp)) === null || _d === void 0 ? void 0 : _d.total) !== null && _e !== void 0 ? _e : '?'}.`);
    return p.join(' ');
}
export function abWord(ab) {
    return { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' }[ab] || ab;
}
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
function hpPart(ctx, box, x, st) {
    var _a;
    const s = x.s;
    if (s.noHarm) {
        say(box, 'Это создание заклинания: ранить его нельзя. Оно исчезает, когда кончается заклинание.');
        return;
    }
    const heal = !!st.heal;
    const again = (note) => sumSheet(ctx, s.uid, { mode: 'hp', note, heal });
    box.append(modeSwitch([{ v: 'hurt', n: 'Ранили' }, { v: 'heal', n: 'Вылечили' }], heal ? 'heal' : 'hurt', (v) => sumSheet(ctx, s.uid, { mode: 'hp', heal: v === 'heal' }), { label: 'Что случилось', hide: true, key: 'hp' }));
    const out = el('div', 'ft-note');
    if (heal) {
        const f = numField('Сколько вылечили');
        const go = deedBtn('Вылечить', () => {
            const n = Math.floor(Number(f.inp.value));
            if (!(n > 0)) {
                out.textContent = 'Впишите, сколько лечения.';
                return;
            }
            sumPlay(ctx, out, { t: 'summon.heal', uid: s.uid, n }, () => { var _a, _b; return sumSheet(ctx, s.uid, { note: `Вылечили. Хиты: ${(_b = (_a = (ctx.sheet.sum || []).find((y) => y.uid === s.uid)) === null || _a === void 0 ? void 0 : _a.hp.cur) !== null && _b !== void 0 ? _b : '?'} из ${s.hp.max}.` }); }, () => again(''));
        });
        box.append(f.lab, go, out);
        return;
    }
    const nm = ((_a = s.props) === null || _a === void 0 ? void 0 : _a.nm) ? (s.props.nm.t || ['blunt', 'pierce', 'slash']) : [];
    const kinds = [...new Set([...s.res, ...s.imm, ...s.vuln, ...nm])].filter((t) => DAMAGE[(t)]);
    const hurt = numField('Сколько урона');
    const pack = !nm.length ? packPart(ctx, box, x) : null;
    box.append(hurt.lab);
    let type;
    if (kinds.length) {
        const nmWord = nm.length ? `${s.props.nm.imm ? 'иммунитет' : 'сопротивление'} к немагическому оружию${s.props.nm.but === 'silver' ? ' (кроме посеребрённого)' : s.props.nm.but === 'adamantine' ? ' (кроме адамантинового)' : ''}` : '';
        box.append(el('p', 'drawer-foot', `Вид урона важен: ${[resWords(s), nmWord].filter(Boolean).join('; ')}. Если урон другой, не выбирайте.`));
        const wrap = el('div', 'ft-types');
        for (const t of kinds) {
            const b = btn('ft-chip', () => {
                type = type === t ? undefined : t;
                for (const c of wrap.children)
                    c.classList.toggle('is-on', (c).dataset.type === type);
            });
            b.dataset.type = t;
            b.textContent = DAMAGE[(t)];
            dmgMark(b, t);
            wrap.append(b);
        }
        box.append(wrap);
    }
    const go = deedBtn('Записать урон', () => {
        const n = Math.floor(Number(hurt.inp.value));
        if (!(n > 0)) {
            out.textContent = 'Впишите, сколько урона.';
            return;
        }
        if (pack && pack.others().length) {
            const note = pack.hurt(n, type);
            sumSheet(ctx, s.uid, { note });
            return;
        }
        sumPlay(ctx, out, { t: 'summon.hurt', uid: s.uid, n, ...(type ? { type } : {}) }, (r) => {
            var _a;
            const hp = r.events.find((e) => e.t === 'summon.hp');
            const gone = r.events.some((e) => e.t === 'summon.out');
            const how = { res: 'сопротивление, вдвое меньше', imm: 'иммунитет, урона нет', vuln: 'уязвимость, вдвое больше' }[(hp === null || hp === void 0 ? void 0 : hp.res)] || '';
            const got = hp ? -hp.n : n;
            const note = `Урон ${got}${how ? ` (${how})` : ''}.${gone ? ` Хиты на нуле: ${x.name} исчезает.` : ` Осталось ${(_a = hp === null || hp === void 0 ? void 0 : hp.cur) !== null && _a !== void 0 ? _a : '?'} хитов.`}`;
            sumSheet(ctx, s.uid, { note });
        }, () => again(''));
    });
    box.append(go, out);
}
function packPart(ctx, box, x) {
    const all = sumList(ctx).filter((y) => y.s.id === x.s.id && (y.s.uid === x.s.uid || !y.s.away));
    if (all.length < 2)
        return null;
    const mates = all.filter((y) => y.s.uid !== x.s.uid);
    const on = new Set();
    const wrap = el('div', 'ft-types sm2-hit');
    for (const y of all) {
        if (y.s.uid === x.s.uid) {
            wrap.append(el('span', 'ft-chip is-on', x.name));
            continue;
        }
        const b = btn('ft-chip', () => {
            if (on.has(y.s.uid))
                on.delete(y.s.uid);
            else
                on.add(y.s.uid);
            b.classList.toggle('is-on', on.has(y.s.uid));
            b.setAttribute('aria-pressed', String(on.has(y.s.uid)));
        });
        b.dataset.uid = y.s.uid;
        b.setAttribute('aria-pressed', 'false');
        b.textContent = y.name;
        wrap.append(b);
    }
    box.append(el('p', 'tk-field-n', 'Кого задело тем же уроном'), wrap);
    return {
        others: () => [...on],
        hurt: (n, type) => {
            const hit = [x, ...mates.filter((y) => on.has(y.s.uid))];
            const gone = [];
            let got = n;
            for (const y of hit) {
                const r = ctx.play({ t: 'summon.hurt', uid: y.s.uid, n, ...(type ? { type } : {}) });
                if (r.no)
                    continue;
                const hp = r.events.find((e) => e.t === 'summon.hp');
                if (hp === null || hp === void 0 ? void 0 : hp.res)
                    got = -hp.n;
                if (r.events.some((e) => e.t === 'summon.out'))
                    gone.push(y.name);
            }
            return `Урон ${got}: ${hit.map((y) => y.name).join(', ')}.${gone.length ? ` ${gone.length > 1 ? 'Исчезли' : 'Исчез'}: ${gone.join(', ')}.` : ''}`;
        },
    };
}
const SENSE_BY = { smell: 'на нюх', hear: 'на слух', sight: 'на зрение' };
function rollPart(ctx, box, x, st) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const s = x.s;
    const adv = (_a = st.adv) !== null && _a !== void 0 ? _a : 0;
    const magic = !!st.magic;
    const again = (note, more = {}) => sumSheet(ctx, s.uid, { mode: 'roll', note, adv, magic, ...more });
    box.append(advSwitch({ on: adv }, (v) => sumSheet(ctx, s.uid, { mode: 'roll', adv: v, magic })));
    const out = el('div', 'ft-note');
    const advOpt = adv ? { adv } : {};
    box.append(el('h3', 'ft-h3', 'Спасбросок'));
    if ((_b = s.props) === null || _b === void 0 ? void 0 : _b.magicRes) {
        const m = btn('ft-chip sm-magic' + (magic ? ' is-on' : ''), () => sumSheet(ctx, s.uid, { mode: 'roll', adv, magic: !magic }));
        m.textContent = 'Против заклинания или магии';
        m.setAttribute('aria-pressed', String(magic));
        box.append(m, el('p', 'drawer-foot', 'Сопротивление магии: против заклинаний и магии спасается с преимуществом.'));
    }
    const own = (v, ab) => { var _a, _b; return ((v !== null && v !== void 0 ? v : 0) > ((_b = (_a = s.mod) === null || _a === void 0 ? void 0 : _a[ab]) !== null && _b !== void 0 ? _b : 0) ? 1 : 0); };
    const saves = el('div', 'k-rolls');
    for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
        const b = rollTile('save', n, (_d = (_c = s.saves) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : 0, () => sumPlay(ctx, out, { t: 'summon.save', uid: s.uid, ab, ...advOpt, ...(magic ? { magic: true } : {}) }, (r) => {
            const v = r.out.save;
            again(v.auto ? `Спасбросок ${abWord(ab)}: провал сам (${(s.cond || []).map((k) => (CONDITIONS[(k)] || k).toLowerCase()).join(', ')}).`
                : `Спасбросок ${abWord(ab)}: ${v.total}${v.adv > 0 ? ', с преимуществом' : v.adv < 0 ? ', с помехой' : ''}. Сравните со Сл, которую назовёт мастер.`);
        }, () => again('')), { prof: own((_e = s.saves) === null || _e === void 0 ? void 0 : _e[ab], ab) });
        b.dataset.save = ab;
        saves.append(b);
    }
    box.append(saves);
    if (s.noCheck) {
        box.append(el('p', 'drawer-foot', `${x.name} проверок не делает: только спасброски.`));
        box.append(out);
        return;
    }
    box.append(el('h3', 'ft-h3', 'Проверка'));
    const chips = el('div', 'k-rolls');
    const chip = (label, v, cmd, what, sub) => {
        var _a, _b;
        const b = rollTile('skill', label, v, () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ...cmd, ...advOpt }, (r) => {
            const c = r.out.check;
            again(`${what}: ${c.total}${c.why ? ` (преимущество: ${c.why.join(', ')})` : ''}. Сравните со Сл, которую назовёт мастер.`);
        }, () => again('')), { sub, prof: own(v, (_a = SKILLS[(cmd.skill)]) === null || _a === void 0 ? void 0 : _a.ab) });
        b.dataset.check = (_b = cmd.skill) !== null && _b !== void 0 ? _b : cmd.ab;
        if (cmd.sense)
            b.dataset.sense = cmd.sense;
        chips.append(b);
    };
    const keen = (s.keen || []);
    const skills = Object.keys(s.skills || {});
    if (keen.length && !skills.includes('perception'))
        skills.unshift('perception');
    for (const k of skills) {
        const sk = SKILLS[(k)];
        if (!sk)
            continue;
        const v = (_j = (_g = (_f = s.skills) === null || _f === void 0 ? void 0 : _f[k]) !== null && _g !== void 0 ? _g : (_h = s.mod) === null || _h === void 0 ? void 0 : _h[sk.ab]) !== null && _j !== void 0 ? _j : 0;
        chip(sk.n, v, { skill: k }, sk.n, ABILITY_NAMES[(sk.ab)]);
        if (k === 'perception')
            for (const sense of keen)
                chip(sk.n, v, { skill: k, sense }, `${sk.n} ${SENSE_BY[sense] || sense}`, SENSE_BY[sense] || sense);
    }
    if (keen.length)
        box.append(el('p', 'drawer-foot', `Острые чувства: Восприятие ${keen.map((k) => SENSE_BY[k] || k).join(' или ')} — с преимуществом.`));
    if (chips.children.length)
        box.append(chips);
    for (const t of s.traits || [])
        if (!t.prop && /преимуществ|помех/i.test(t.note || '') && !/острые/i.test(t.n))
            box.append(el('p', 'drawer-foot sm-why', `${t.n}: ${t.note}.`));
    const checks = el('div', 'k-rolls');
    for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
        const b = rollTile('check', n, (_l = (_k = s.mod) === null || _k === void 0 ? void 0 : _k[ab]) !== null && _l !== void 0 ? _l : 0, () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ab, ...advOpt }, (r) => {
            again(`Проверка ${abWord(ab)}: ${r.out.check.total}. Сравните со Сл, которую назовёт мастер.`);
        }, () => again('')));
        b.dataset.check = ab;
        checks.append(b);
    }
    box.append(checks, out);
    requestAnimationFrame(() => fitRolls(box));
}
function resWords(s) {
    const w = (l) => l.map((t) => dmgWord(t) || t).join(', ');
    return [s.res.length && `сопротивление: ${w(s.res)}`, s.imm.length && `иммунитет: ${w(s.imm)}`, s.vuln.length && `уязвимость: ${w(s.vuln)}`].filter(Boolean).join('; ');
}
function condPart(ctx, box, x) {
    const s = x.s;
    const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
    const word = (id) => CONDITIONS[(id)] || id;
    const had = new Set((s.cond || []));
    const on = new Set(had);
    let last = '';
    const grid = el('div', 'cond-tiles');
    const hint = el('p', 'cond-hint');
    const stick = el('div', 'ft-sticky cond-foot');
    const sum = el('p', 'cond-sum');
    const out = el('p', 'ft-note');
    const never = (id) => s.cimm.includes(id) && !had.has(id);
    const draw = () => {
        var _a;
        grid.replaceChildren(...ids.map((id) => condTile(id, (e) => {
            if (onName(e))
                return;
            last = id;
            if (!never(id)) {
                if (on.has(id))
                    on.delete(id);
                else
                    on.add(id);
            }
            draw();
        }, { on: on.has(id), changed: on.has(id) !== had.has(id), no: never(id), warn: never(id) })));
        hint.classList.toggle('is-no', !!last && never(last));
        hint.textContent = !last ? 'Нажмите плитку, чтобы отметить. «i» — правило целиком, «!» — чего у него не бывает.'
            : never(last) ? `${word(last)}: у него иммунитет, это состояние на него не действует.` : `${word(last)}: ${((_a = conditionTexts[last]) === null || _a === void 0 ? void 0 : _a.s) || ''}`;
        const add = ids.filter((id) => on.has(id) && !had.has(id)).map(word);
        const off = ids.filter((id) => !on.has(id) && had.has(id)).map(word);
        sum.textContent = [add.length ? `Включится: ${add.join(', ')}.` : '', off.length ? `Снимется: ${off.join(', ')}.` : ''].filter(Boolean).join(' ') || 'Отметьте состояния, затем «Применить».';
        stick.classList.toggle('has-change', add.length + off.length > 0);
    };
    const go = deedBtn('Применить', () => {
        const cmds = [...ids.filter((id) => !on.has(id) && had.has(id)).map((id) => ({ t: 'summon.cond', uid: s.uid, id, off: true })), ...ids.filter((id) => on.has(id) && !had.has(id)).map((id) => ({ t: 'summon.cond', uid: s.uid, id }))];
        const next = (k) => {
            if (k >= cmds.length) {
                ctx.redraw();
                ctx.drawer.hide();
                return;
            }
            sumPlay(ctx, out, cmds[k], () => next(k + 1), () => { });
        };
        next(0);
    }, 'cond-apply');
    stick.append(sum, go, out);
    draw();
    box.append(grid, hint, stick);
}
function infoPart(ctx, box, x) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const s = x.s;
    const facts = el('dl', 'tk-facts');
    const fact = (k, v) => { if (v)
        facts.append(el('dt', '', k), el('dd', '', v)); };
    const factList = (k, v) => { if (v.length) {
        const dd = el('dd', '');
        dd.append(vals('', v));
        facts.append(el('dt', '', k), dd);
    } };
    fact('Существо', s.made ? `${SIZES[(s.size)] || ''} ${ctx.rules.spells.has(s.via) ? 'создание заклинания' : 'создание умения'}`.trim()
        : [SIZES[(s.size)], (CREATURE_TYPES[(s.type)] || '').toLowerCase()].filter(Boolean).join(' '));
    const viaN = ((_a = ctx.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.n) || ((_b = ctx.sheet.acts.find((a) => a.id === s.via)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.rules.acts.get(s.via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n);
    if (viaN) {
        const dd = el('dd', '');
        dd.append(descLink(ctx, viaN, srcRef(ctx, { kind: ctx.rules.spells.has(s.via) ? 'spell' : 'act', id: s.via }), 'src-link'));
        facts.append(el('dt', '', 'Призван'), dd);
    }
    if (s.ctrl)
        fact('Власть', `ещё ${leftWord(s.ctrl)}; чтобы продлить, наложите заклинание снова до конца срока`);
    if (s.wild)
        fact('Власть', 'кончилась: он больше не слушается, но остаётся');
    fact('Класс доспеха', `${s.ac}${s.acNote ? ` (${s.acNote})` : ''}`);
    fact('Скорость', speedList(s).map((v) => `${v} футов`).join(', ') + (((_e = s.speed) === null || _e === void 0 ? void 0 : _e.hover) ? ', парит' : ''));
    fact('Кто это', { familiar: 'фамильяр', steed: 'скакун', companion: 'спутник' }[(s.kind)] || '');
    fact('Ход', cap(TURN_WORDS[s.turn] || ''));
    fact('Чем приказать', cap(ORDER_WORDS[s.order] || ''));
    fact('Защита', cap(resWords(s)));
    factList('Не бывает', s.cimm.map((k) => (CONDITIONS[(k)] || k).toLowerCase()));
    const senses = Object.entries(s.senses || {});
    if (senses.length) {
        const dd = el('dd', '');
        senses.forEach(([k, v], i) => {
            if (i)
                dd.append(', ');
            if (k === 'pp') {
                dd.append(`пассивное Восприятие ${v}`);
                return;
            }
            if (!SENSE_TEXT[k]) {
                dd.append(`${SENSE_WORDS[k] || k} ${v} футов`);
                return;
            }
            const w = btn('desc-link', () => ctx.drawer.push({ title: SENSES[k], sub: 'чувство', read: true, body: (b) => say(b, SENSE_TEXT[k]) }));
            w.textContent = SENSE_WORDS[k];
            dd.append(w, ` ${v} футов`);
        });
        facts.append(el('dt', '', 'Чувства'), dd);
    }
    factList('Языки', (s.langs || []).map((l) => LANGS[(l)] || l));
    box.append(facts);
    const ab = el('div', 'sm-abs');
    for (const [k, n] of [['str', 'Сил'], ['dex', 'Лов'], ['con', 'Тел'], ['int', 'Инт'], ['wis', 'Мдр'], ['cha', 'Хар']]) {
        const c = el('div', 'sm-ab');
        c.append(el('span', 'sm-ab-n', n), el('b', '', `${(_g = (_f = s.scores) === null || _f === void 0 ? void 0 : _f[k]) !== null && _g !== void 0 ? _g : '—'}`), el('small', '', `спас ${signed((_j = (_h = s.saves) === null || _h === void 0 ? void 0 : _h[k]) !== null && _j !== void 0 ? _j : 0)}`));
        ab.append(c);
    }
    box.append(ab);
    for (const t of s.traits || []) {
        const p = el('p', 'drawer-text');
        p.append(el('b', '', `${t.n}. `), t.note || '');
        box.append(p);
    }
}
function loosePart(ctx, box, x) {
    var _a, _b, _c, _d, _e, _f;
    const s = x.s;
    const loose = (_c = (_b = (_a = ctx.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.summon) === null || _b === void 0 ? void 0 : _b.loose) !== null && _c !== void 0 ? _c : (_f = (_e = (_d = ctx.rules.acts.get(s.via)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.summon) === null || _f === void 0 ? void 0 : _f.loose;
    if (s.loose || !(loose === null || loose === void 0 ? void 0 : loose.cmd))
        return;
    const out = el('div', 'ft-note');
    const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.loose', uid: s.uid }, () => sumSheet(ctx, s.uid, { note: 'Отмечено: он больше не обязан слушаться.' }), () => sumSheet(ctx, s.uid, { mode: 'info' })));
    b.textContent = 'Проверка Харизмы провалена';
    box.append(el('p', 'drawer-foot', 'Приказ против его желаний: ваша Харизма (Обман, Запугивание или Убеждение) против его Мудрости (Проницательность). Проиграли — нажмите.'), b, out);
}
export function callSheet(ctx, x) {
    if (x.kind === 'spell')
        callSpellSheet(ctx, x);
    else
        callActSheet(ctx, x.act);
}
function afterCall(ctx, r, name) {
    var _a, _b, _c, _d, _e, _f;
    if ((_a = r.out) === null || _a === void 0 ? void 0 : _a.renewed) {
        const left = ((_b = r.out.renewLeft) === null || _b === void 0 ? void 0 : _b.length) || 0;
        const uid0 = r.out.renewed[0];
        const note = `${name}: власть продлена над ${r.out.renewed.length} на сутки.${left ? ` Ещё ${left} — без продления: когда срок выйдет, перестанут слушаться.` : ''}`;
        if (uid0) {
            sumSheet(ctx, uid0, { note });
            return;
        }
    }
    const uid = (_d = (_c = r.out) === null || _c === void 0 ? void 0 : _c.uids) === null || _d === void 0 ? void 0 : _d[0];
    const n = ((_f = (_e = r.out) === null || _e === void 0 ? void 0 : _e.uids) === null || _f === void 0 ? void 0 : _f.length) || 0;
    if (uid)
        sumSheet(ctx, uid, { note: `${name}: ${n > 1 ? `пришли ${n}, у каждого свои хиты` : 'пришёл'}.` });
    else
        ctx.drawer.hide();
}
function callSpellSheet(ctx, x) {
    var _a, _b;
    const { rec, sp } = x;
    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far, ctx.sheet);
    ctx.drawer.push({
        title: rec.n, sub: [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', COST_WORDS[rec.time] || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
        marks: marksOf(ctx, { kind: 'spell', rec, sp }),
        body: (box) => {
            var _a, _b, _c, _d;
            const facts = el('dl', 'tk-facts');
            for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]])
                if (v)
                    facts.append(el('dt', '', k), el('dd', '', v));
            if (saveLine(rec, sp))
                facts.append(el('dt', '', 'Спасбросок'), el('dd', '', saveLine(rec, sp)));
            box.append(facts);
            const t = spellTexts[rec.id];
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            if (rec.conc)
                box.append(el('p', 'drawer-foot', ((_b = (_a = rec.summon) === null || _a === void 0 ? void 0 : _a.loose) === null || _b === void 0 ? void 0 : _b.stay) ? 'Пока держится концентрация, призванные рядом. Прервётся раньше срока — вышедший из-под контроля останется ещё на время.' : 'Пока держится концентрация, призванные рядом. Прервётся концентрация — они уйдут.'));
            const flow = el('div', 'ft-flow');
            actsOf(box).append(flow);
            const got = (_d = (_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.sumRoll) === null || _d === void 0 ? void 0 : _d[rec.id];
            if (got) {
                const out = el('div', 'ft-note');
                flow.append(out);
                const sum = rec.summon;
                const from = [...ctx.rules.creatures.values()].filter((c) => c.type === sum.from.type && (!sum.from.sub || c.sub === sum.from.sub) && c.cr !== null && c.cr <= got.cr).map((c) => c.id);
                askThen(ctx, out, { n: `Выпало ${got.d}: придут ${got.n}. Кого призвать?`, need: { field: 'creature', n: 'Существо', from }, cmd: { t: 'summon.add', via: rec.id } }, (r) => afterCall(ctx, r, rec.n));
                return;
            }
            castButtons(ctx, flow, rec, sp, (r) => afterCall(ctx, r, rec.n));
        },
    });
}
function callActSheet(ctx, a) {
    const t = actText(a);
    ctx.drawer.push({
        title: a.n, sub: COST_WORDS[a.cost] || '',
        marks: marksOf(ctx, { kind: 'act', act: a }),
        body: (box) => {
            const og = originBox(ctx, actOrigin(ctx, a), a.n, true);
            if (og)
                box.append(og);
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            else if (a.note)
                say(box, a.note);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            let out = el('div', 'ft-note');
            const send = (c) => {
                const r = ctx.play(c);
                if (r.no) {
                    if (r.no.need) {
                        askNeed(ctx, out, r.no, c, send);
                        return;
                    }
                    noLine(ctx, out, r.no, () => callActSheet(ctx, a));
                    return;
                }
                ctx.redraw();
                afterCall(ctx, r, a.n);
            };
            const cmd = { t: 'use', act: a.id };
            const { need } = askOf(ctx, cmd);
            actsOf(box).append(useBtn(() => send(cmd), { label: pickLabel(need, a.n), mark: spendMarkOf(ctx, a), spent: !spellReady(ctx, a) }), out);
        },
    });
}
