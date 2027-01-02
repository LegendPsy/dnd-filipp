// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/ac.js
import { basicAct } from '../../format/basic.js';
import { acUps } from '../../core/acups.js';
import { signed } from '../words.js';
import { el, useBtn, say } from './parts.js';
import { costSign, costOpen, spellSheet, actSheet, basicSheet, noLine } from './fight.js';
import { acParts } from './gear.js';
import { itemSheet } from './bag.js';
import { formNow } from '../form.js';
import { tipRow } from '../tips.js';
import { descLink, srcRef, srcLinks } from '../desc.js';
import { remind, sayLine } from '../remind.js';
import { condsText } from '../../core/when.js';
import { tile, actTile, basicLive } from '../tile.js';
import { wholeWords, markPlace } from '../place.js';
import { softBtn } from '../kit.js';
import { footRow, onMeBtn } from '../foot.js';
import { partHead } from '../heads.js';
import { textsOf } from '../texts.js';
const GROUPS = [
    { k: 'reaction', n: 'Реакцией' },
    { k: 'free', n: 'Без траты действия' },
    { k: 'bonus', n: 'Бонусным действием' },
    { k: 'action', n: 'Действием' },
    { k: 'out', n: 'Вне боя' },
];
const WHEN = { hit: 'когда по вам попали', 'hit-melee': 'когда по вам попали в ближнем бою', 'magic-missile': 'в вас Волшебная стрела', attacked: 'когда вас атакуют', damage: 'когда вас ранили' };
export function acSheet(ctx, note) {
    const s = ctx.sheet;
    const form = formNow(ctx);
    const v = form ? form.ac : s.ac;
    ctx.drawer.show({
        title: 'Класс доспеха', sub: `${v}`,
        body: (box) => {
            box.classList.add('ac-box');
            if (note)
                box.append(el('p', 'ft-note', note));
            if (form) {
                say(box, `Это класс доспеха зверя «${form.n}» с вашими эффектами заклинаний.`);
                about(ctx, box);
                return;
            }
            const parts = acParts(ctx);
            if (parts.length) {
                const dl = el('dl', 'tk-facts ac-now');
                for (const [k, x, ref] of parts) {
                    const dt = el('dt', '');
                    dt.append(descLink(ctx, k, ref, 'src-link'));
                    dl.append(dt, el('dd', '', x));
                }
                box.append(dl);
            }
            const { ups } = acUps(ctx.hero, ctx.rules, s);
            const raise = ups.filter((u) => u.kind !== 'when' && u.kind !== 'hard');
            const on = raise.filter((u) => u.on);
            const can = raise.filter((u) => !u.on);
            if (on.length) {
                const sec = group(box, 'Уже действует');
                for (const u of on)
                    sec.append(onRow(ctx, u));
            }
            if (can.length) {
                for (const g of GROUPS) {
                    const list = can.filter((u) => (u.cost || 'free') === g.k).sort((a, b) => { var _a, _b; return ((_a = b.ac) !== null && _a !== void 0 ? _a : s.ac + (b.plus || 0)) - ((_b = a.ac) !== null && _b !== void 0 ? _b : s.ac + (a.plus || 0)); });
                    if (!list.length)
                        continue;
                    const sec = group(box, g.n, g.k === 'out' ? '' : g.k);
                    sec.append(...upTiles(ctx, list));
                }
            }
            else if (!on.length)
                say(box, 'Сейчас у героя нет ничего, что поднимет класс доспеха. Укрытие, щит и заклинания защиты появятся здесь сами.');
            const when = ups.filter((u) => u.kind === 'when');
            if (when.length) {
                const sec = group(box, 'Прибавится само, если');
                for (const u of when) {
                    const r = el('div', 'ac-when');
                    const t = el('span', 'ac-up-t');
                    t.append(descLink(ctx, u.n, srcRef(ctx, u.src), 'src-link'), el('span', '', u.note || ''));
                    r.append(t, el('span', 'ac-up-v ac-up-plus', u.plus ? signed(u.plus) : ''));
                    sec.append(r);
                }
            }
            const hard = ups.filter((u) => u.kind === 'hard');
            const self = el('div', 'ac-hard');
            for (const x of attackedWords(ctx.sheet))
                self.append(sayLine(ctx, 'attacked', x.src, x.t));
            remind(ctx, self, 'attacked');
            if (hard.length || self.childElementCount) {
                const sec = group(box, 'КД тот же, но попасть труднее');
                if (self.childElementCount)
                    sec.append(self);
                if (hard.length)
                    sec.append(...upTiles(ctx, hard));
            }
            box.append(footRow(onMeBtn(ctx, () => acSheet(ctx))));
            about(ctx, box);
        },
    });
}
export function attackedWords(sheet) {
    var _a;
    const out = new Map();
    for (const e of [...(((_a = sheet.changes) === null || _a === void 0 ? void 0 : _a.all) || []), ...(sheet.hints || [])]) {
        const r = /^(dis|noadv)\.attacked(?:-(ranged|melee))?$/.exec(e.k);
        if (!r || !e.src)
            continue;
        const ask = (e.ask || []).filter((a) => a !== 'vs:opportunity');
        const who = ask.length !== (e.ask || []).length ? 'провоцированные атаки по вам' : r[2] === 'ranged' ? 'дальнобойные атаки по вам' : r[2] === 'melee' ? 'рукопашные атаки по вам' : 'атаки по вам';
        const t = `${who} ${r[1] === 'dis' ? 'с помехой' : 'не бывают с преимуществом'}${ask.length ? `, если ${condsText(ask).map((w) => w.replace(/^цель — /, 'бьёт ')).join(' и ')}` : ''}`;
        out.set(`${e.src.id}:${t}`, { src: e.src, t });
    }
    return [...out.values()];
}
function about(ctx, box) {
    const p = el('p', 'drawer-foot ac-about', 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
    box.append(p);
    tipRow(ctx, box, ['cover', 'crit']);
}
function group(box, n, cost) {
    const sec = el('div', 'ft-bgroup ac-group');
    sec.append(partHead(n, { s: true, sign: cost ? costSign(cost) : null }));
    box.append(sec);
    return sec;
}
function upWords(ctx, u) {
    var _a;
    const w = [].concat((u.when) || []).map((x) => WHEN[x]).filter(Boolean)[0];
    const box = el('span', 'ac-up-v');
    const n = (_a = u.ac) !== null && _a !== void 0 ? _a : (u.plus ? ctx.sheet.ac + u.plus : null);
    if (n !== null && n !== undefined)
        box.append(el('b', '', `${n}`), el('small', '', u.ac !== null && u.ac !== undefined ? signed(n - ctx.sheet.ac) : 'на атаку'));
    const t = [w || '', u.kind === 'basic' || u.kind === 'item' ? '' : u.note || ''].filter(Boolean).join(' · ');
    if (t)
        box.append(el('span', '', t));
    return box;
}
function upTiles(ctx, list) {
    const out = [];
    const basic = list.filter(isBasic), rest = list.filter((u) => !isBasic(u));
    const cell = (u, t) => {
        const c = el('div', 'ac-up');
        c.dataset.up = `${u.kind}:${u.id}`;
        c.append(t, upWords(ctx, u));
        return c;
    };
    if (rest.length) {
        const box = el('div', 'ft-new');
        const grid = markPlace(el('div', 'm2-grid ac-ups'), 'ac.ups');
        for (const u of rest)
            grid.append(cell(u, tile(ctx, tileX(ctx, u), () => open(ctx, u))));
        box.append(grid);
        requestAnimationFrame(() => wholeWords(box));
        out.push(box);
    }
    if (basic.length) {
        const grid = el('div', 'k-acts ac-ups');
        for (const u of basic)
            grid.append(cell(u, actTile({ id: u.id, n: u.n }, () => open(ctx, u), { cost: u.id === 'dodge' ? 'action' : 'free', spent: u.id === 'dodge' && !costOpen(ctx, 'action'), live: basicLive(ctx, u.id) })));
        out.push(grid);
    }
    return out;
}
const isBasic = (u) => u.kind === 'basic' || (u.kind === 'hard' && u.id === 'dodge');
function tileX(ctx, u) {
    if (u.kind === 'spell' || (u.kind === 'hard' && u.sp))
        return { kind: 'spell', rec: ctx.rules.spells.get(u.id), sp: u.sp };
    if (u.act)
        return { kind: 'act', act: u.act };
    return { kind: 'item', it: ctx.hero.bag.items.find((i) => i.uid === u.id) };
}
function onRow(ctx, u) {
    const r = el('div', 'ft-act ac-on');
    const t = el('div', 'ft-act-t');
    t.append(descLink(ctx, u.n, upRef(u), 'src-link'), el('span', '', u.conc ? 'концентрация' : 'действует'));
    const st = ctx.hero.state || {};
    const a = (st.act || []).find((x) => { var _a; return x.id === u.id || x.spell === u.id || x.id === ((_a = u.act) === null || _a === void 0 ? void 0 : _a.spell); });
    r.append(t);
    if (a) {
        const end = softBtn(a.conc ? 'Прекратить' : 'Закончить', () => {
            const res = ctx.play(a.conc ? { t: 'conc.drop' } : { t: 'act.end', id: a.id });
            ctx.redraw();
            acSheet(ctx, res.no ? res.no.n : `«${u.n}» закончилось. Класс доспеха ${ctx.sheet.ac}.`);
        });
        r.append(end);
    }
    return r;
}
function upRef(u) {
    if (u.kind === 'spell' || (u.kind === 'hard' && u.sp))
        return 'spell:' + u.id;
    if (u.kind === 'basic' || u.id === 'dodge')
        return 'basic:' + u.id;
    if (u.act)
        return u.act.spell ? 'spell:' + u.act.spell : 'act:' + u.act.id;
    return undefined;
}
function open(ctx, u) {
    if (u.kind === 'spell' || (u.kind === 'hard' && u.sp)) {
        spellSheet(ctx, { rec: ctx.rules.spells.get(u.id), sp: u.sp });
        return;
    }
    if (u.act) {
        actSheet(ctx, u.act);
        return;
    }
    if (u.kind === 'basic') {
        coverSheet(ctx, u);
        return;
    }
    if (u.kind === 'hard' && u.id === 'dodge') {
        basicSheet(ctx, undefined, 'dodge');
        return;
    }
    if (u.kind === 'item')
        itemSheet(ctx, u.id, { ac: { ac: u.ac, slot: u.slot, attune: u.attune }, done: (t) => acSheet(ctx, t) });
}
function coverSheet(ctx, u) {
    const a = basicAct(ctx.rules, u.id);
    ctx.drawer.push({
        title: u.n, sub: `класс доспеха станет ${u.ac}`,
        body: (box) => {
            say(box, textsOf(ctx.rules).basic(u.id) || (a === null || a === void 0 ? void 0 : a.note) || '');
            say(box, 'Укрытие держится, пока вы стоите за преградой. Вышли — нажмите «Закончить» в окне класса доспеха.');
            const out = el('div', 'ft-note');
            const go = useBtn(() => {
                const r = ctx.play({ t: 'use', act: u.id });
                if (r.no) {
                    noLine(ctx, out, r.no, () => coverSheet(ctx, u));
                    return;
                }
                ctx.redraw();
                acSheet(ctx, `${u.n}: класс доспеха ${ctx.sheet.ac}.`);
            }, { say: 'встать за укрытие' });
            box.append(go, out);
        },
    });
}
