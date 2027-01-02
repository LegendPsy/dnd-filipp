// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/gm.js
import * as D from '../format/dict.js';
import { gmNow, OWN_N_MAX } from '../format/gm.js';
import { gmView } from '../core/gm.js';
import { el } from './tabs/parts.js';
import { stepBtn, addBtn, riskBtn } from './kit.js';
import { doorBtn } from './door.js';
import { lineIcon } from './icons.js';
import { pickRow, rowList, workRow } from './rows.js';
import { pickList, setHint, setPicked } from './picks.js';
import { tileEl, tileOf } from './tile.js';
import { partHead } from './heads.js';
import { textField } from './fields.js';
import { sureAsk } from './ask-box.js';
import { signed, plural } from './words.js';
import { PROF_CAT } from './tabs/character.js';
import { levelerOf } from './level.js';
const TAP = 'Нажмите, чтобы разрешить или забрать.';
const PARTS = [
    ['ab', 'Характеристики', 'Сколько мастер прибавил или убавил.'],
    ['save', 'Спасброски', TAP],
    ['skill', 'Навыки', 'По кругу: владеет, компетентность, нет.'],
    ['weapon', 'Оружие', TAP],
    ['armor', 'Доспехи', TAP],
    ['tool', 'Инструменты', TAP],
    ['lang', 'Языки', TAP],
    ['cls', 'Второй класс', 'Разрешить, хотя характеристик не хватает.'],
];
const TOOLS = { music: 'Музыкальные', artisan: 'Ремесленные', kit: 'Наборы', thieves: 'Наборы', gaming: 'Игры', vehicle: 'Транспорт' };
const LANG_COMMON = 8, LANG_RARE = 16;
const byName = (a, b) => a.n.localeCompare(b.n, 'ru');
export function gmName(ctx, k, id) {
    var _a, _b;
    if (k === 'ab' || k === 'save')
        return (D.ABILITY_NAMES)[id];
    if (k === 'skill')
        return D.SKILLS[id].n;
    if (k === 'lang')
        return D.LANGS[id];
    if (k === 'num')
        return D.GM_NUMS[id].n;
    if (k === 'cls')
        return ((_a = ctx.rules.classes.get(id)) === null || _a === void 0 ? void 0 : _a.n) || id;
    return PROF_CAT[id] || ((_b = ctx.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.n) || id;
}
const diffs = (ctx) => { var _a; return (((_a = ctx.hero.build.gm) === null || _a === void 0 ? void 0 : _a.length) ? gmView(ctx.hero, ctx.rules).list : []); };
const inPart = (p) => (d) => d.k === p || (p === 'ab' && d.k === 'num');
function seconds(ctx) {
    const given = new Set([...gmNow(ctx.hero.build.gm).values()].filter((g) => g.k === 'cls' && g.v > 0).map((g) => g.id));
    const all = levelerOf(ctx.rules).classes(ctx.hero);
    const list = all.filter((o) => o.gm || given.has(o.id)).map((o) => ({ id: o.id, lack: o.lack || '' }));
    for (const { id } of list)
        given.delete(id);
    return { list: [...list, ...[...given].map((id) => ({ id, lack: '' }))], own: list.length && all.off === 'own' ? all.ownWhy || '' : '' };
}
function partSay(ctx, p, all) {
    const yes = [], no = [];
    for (const d of all.filter(inPart(p))) {
        const n = gmName(ctx, d.k, d.id), up = d.now > d.was;
        const say = p === 'ab' ? `${n} ${signed(d.now - d.was)}` : d.now === 2 ? (d.was ? `компетентность (${n})` : `${n} с компетентностью`) : d.was === 2 && d.now ? `компетентность (${n})` : n;
        (up ? yes : no).push(say);
    }
    return [
        ...(yes.length ? [`${p === 'ab' ? 'Прибавил' : 'Разрешил'}: ${yes.join(', ')}`] : []),
        ...(no.length ? [`${p === 'ab' ? 'Убавил' : 'Забрал'}: ${no.join(', ')}`] : []),
    ];
}
export function gmFoot(ctx, k) {
    const say = partSay(ctx, k, ctx.sheet.gm || []);
    return say.length ? el('p', 'drawer-foot gm-diff', `Мастер решил иначе, чем в книге. ${say.join('. ')}.`) : null;
}
const doorSay = (ctx) => { const n = diffs(ctx).length; return n ? `${n} ${plural(n, 'отличие', 'отличия', 'отличий')} от правил` : 'Сейчас всё по правилам'; };
export function gmDoor(ctx) {
    const ic = el('span'), s = el('span', '', doorSay(ctx));
    ic.append(lineIcon('by-dm'));
    return doorBtn({ id: 'gm', ic, n: 'Мастер разрешил', s }, () => gmSheet(ctx, () => { s.textContent = doorSay(ctx); }));
}
function gmSheet(ctx, after) {
    ctx.drawer.push({
        title: 'Мастер разрешил', sub: 'только для этого героя',
        body: (box) => {
            const rows = rowList(), foot = el('div', 'gm-foot');
            const draw = () => {
                const all = diffs(ctx);
                rows.replaceChildren(...PARTS.filter(([p]) => p !== 'cls' || seconds(ctx).list.length).map(([p, n, hint]) => {
                    const say = partSay(ctx, p, all);
                    const r = pickRow(n, say.length ? say : 'По правилам', () => partSheet(ctx, p, n, hint, draw), { go: true });
                    r.dataset.gm = p;
                    r.classList.toggle('is-on', say.length > 0);
                    return r;
                }));
                foot.replaceChildren();
                if (all.length) {
                    const b = riskBtn('Вернуть всё по правилам', () => sureAsk(b, {
                        title: 'Вернуть всё по правилам?', text: 'Всё, что отмечено здесь, уйдёт. Остальной герой не изменится.', yes: 'Вернуть',
                        run: () => { if (!ctx.play({ t: 'gm.reset' }).no) {
                            ctx.redraw();
                            draw();
                        } },
                    }));
                    foot.append(b);
                }
                after();
            };
            box.append(el('p', 'drawer-text', 'Откройте раздел и отметьте, что мастер решил иначе, чем в книге.'), rows, foot);
            draw();
        },
    });
}
function tileSay(k, { now, was }) {
    if (k === 'skill') {
        const w = ['', 'владеет', 'компетентность'][now];
        return now === was ? w : now > was ? `${w} · мастер разрешил` : now ? `${w} · решил мастер` : 'мастер забрал';
    }
    return now === was ? (now ? 'по правилам' : '') : now ? 'мастер разрешил' : 'мастер забрал';
}
function flagTile(pg, k, id, none = '') {
    const n = gmName(pg.ctx, k, id), top = k === 'skill' ? 3 : 2;
    const say = () => tileSay(k, pg.view.state(k, id)) || none;
    const t = tileEl(tileOf(pg.ctx, { kind: 'opt', id, n, gist: say() }), () => pg.send({ k, id, v: (pg.view.state(k, id).now + 1) % top }));
    const paint = () => {
        const s = pg.view.state(k, id);
        setHint(t, say());
        setPicked(t, s.now > 0);
        t.classList.toggle('gm-diff', s.now !== s.was);
    };
    t.dataset.id = id;
    paint();
    pg.paints.add(paint);
    return { el: t, n };
}
function leanSay(pg) {
    const { lost, idle } = pg.view;
    return [
        ...lost.map((f) => `Черта «${f.n}» требует того, чего у героя теперь нет. По книге она не действует, пока требование снова не выполнено: спросите мастера.`),
        ...(idle.length ? [`Компетентность удваивает владение, а его нет: ${idle.map((id) => D.SKILLS[id].n).join(', ')}.`] : []),
    ];
}
function partSheet(ctx, p, title, hint, after) {
    ctx.drawer.push({
        title, sub: hint,
        body: (box) => {
            const note = el('p', 'pt-note'), room = el('div'), lean = el('div', 'gm-lean');
            note.setAttribute('role', 'status');
            const pg = { ctx, room, view: gmView(ctx.hero, ctx.rules), paints: new Set(), send: (cmd) => {
                    const r = ctx.play({ t: 'gm.set', ...cmd });
                    note.textContent = r.no ? r.no.n : '';
                    note.hidden = !r.no;
                    if (r.no)
                        return null;
                    ctx.redraw();
                    pg.view = gmView(ctx.hero, ctx.rules);
                    for (const f of pg.paints)
                        f();
                    after();
                    return r.out.gm;
                } };
            const say = () => lean.replaceChildren(...leanSay(pg).map((t) => el('p', 'drawer-text', t)));
            note.hidden = true;
            box.append(note, room, lean);
            PAGE[p](pg);
            say();
            pg.paints.add(say);
        },
    });
}
const PAGE = {
    ab: abPage,
    save: (pg) => void pg.room.append(pickList('gm.save', D.ABILITIES.map((a) => flagTile(pg, 'save', a)), { find: false })),
    armor: (pg) => void pg.room.append(pickList('gm.armor', D.GM_ARMOR.map((a) => flagTile(pg, 'armor', a)), { find: false })),
    skill: (pg) => void pg.room.append(pickList('gm.skill', D.ABILITIES.flatMap((a) => Object.keys(D.SKILLS).filter((s) => D.SKILLS[s].ab === a)).map((s) => flagTile(pg, 'skill', s)), { find: false })),
    weapon: weaponPage,
    tool: (pg) => toolPage(pg),
    cls: (pg) => {
        const { list, own } = seconds(pg.ctx);
        if (own)
            pg.room.append(el('p', 'drawer-text', own));
        pg.room.append(pickList('gm.cls', list.map((o) => flagTile(pg, 'cls', o.id, o.lack)), { find: false }));
    },
    lang: (pg) => {
        const has = new Set([...pg.view.have('lang'), ...pg.view.list.filter((d) => d.k === 'lang').map((d) => d.id)]);
        pg.room.append(pickList('gm.lang', Object.keys(D.LANGS).map((id, i) => ({ ...flagTile(pg, 'lang', id), g: has.has(id) ? 'on' : i < LANG_COMMON ? 'a' : i < LANG_RARE ? 'b' : 'c' })), {
            find: 'Найти язык', groups: [{ key: 'on', title: 'Владеет', bare: true }, { key: 'a', title: 'Обычные', bare: true }, { key: 'b', title: 'Редкие', fold: true }, { key: 'c', title: 'Остальные', fold: true }],
        }));
    },
};
const about = (pg, k, id) => { const s = pg.view.state(k, id); return s.now > 0 || s.was > 0; };
function weaponPage(pg) {
    const draw = () => {
        pg.paints.clear();
        const cats = ['simple', 'martial'], whole = (c) => pg.view.state('weapon', c).now > 0;
        const items = [...pg.ctx.rules.items.values()];
        const one = items.filter((i) => { var _a; return i.cat === 'weapon' && i.book === 'phb' && cats.includes((_a = i.weapon) === null || _a === void 0 ? void 0 : _a.cat) && !whole(i.weapon.cat); }).sort(byName);
        pg.room.replaceChildren(pickList('gm.weapon', [
            ...cats.map((c) => ({ ...flagTile(pg, 'weapon', c), g: 'cat' })),
            ...one.map((i) => ({ ...flagTile(pg, 'weapon', i.id), g: about(pg, 'weapon', i.id) ? 'on' : i.weapon.cat })),
        ], { find: false, groups: [{ key: 'cat', title: 'Сразу целиком', bare: true }, { key: 'on', title: 'Отдельное оружие', bare: true }, { key: 'simple', title: 'Простое по одному', fold: true }, { key: 'martial', title: 'Воинское по одному', fold: true }] }));
        const now = cats.map(whole).join();
        pg.paints.add(() => { if (cats.map(whole).join() !== now)
            draw(); });
    };
    draw();
}
function toolPage(pg, show) {
    var _a;
    pg.paints.clear();
    const items = [...pg.ctx.rules.items.values()];
    const all = items.filter((i) => i.cat === 'tool' && TOOLS[i.kind] && (i.book === 'phb' || about(pg, 'tool', i.id))).sort(byName);
    const own = [...new Set([...pg.view.have('tool'), ...pg.view.list.filter((d) => d.k === 'tool').map((d) => d.id)])].filter((id) => !pg.ctx.rules.items.has(id));
    const f = textField({ label: 'Название инструмента', hint: 'Например, Колёсная лира', max: OWN_N_MAX });
    const put = () => {
        const id = pg.send({ k: 'tool', id: f.value, v: 1 });
        if (id)
            toolPage(pg, id);
        else
            f.focus();
    };
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter')
        put(); });
    const mine = el('div', 'gm-own');
    mine.append(partHead('Нет в списке'), f, addBtn('Вписать своё', put));
    pg.room.replaceChildren(pickList('gm.tool', [
        ...own.map((id) => ({ ...flagTile(pg, 'tool', id), g: 'on' })),
        ...all.map((i) => ({ ...flagTile(pg, 'tool', i.id), g: about(pg, 'tool', i.id) ? 'on' : TOOLS[i.kind] })),
    ], { find: 'Найти инструмент', groups: [{ key: 'on', title: 'Владеет', bare: true }, ...new Set(Object.values(TOOLS))].map((g) => (typeof g === 'string' ? { key: g, title: g, fold: true } : g)) }), mine);
    if (show)
        (_a = [...pg.room.querySelectorAll('.ft-card')].find((t) => (t).dataset.id === show)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'center' });
}
function abPage(pg) {
    const line = (k, id, get, { step = 1, min, max, say = String }) => {
        const n = gmName(pg.ctx, k, id), v = el('b', 'step-v'), by = el('span', 'gm-by');
        const st = () => {
            if (k === 'ab')
                return pg.view.state(k, id);
            const now = get(pg.view.sheet), more = pg.view.state(k, id).now;
            return { now, was: now - more };
        };
        const go = (d) => () => { const s = st(); pg.send({ k, id, v: (k === 'ab' ? s.now : s.now - s.was) + d }); };
        const less = stepBtn(-step, go(-step), { say: `${n}: меньше` }), more = stepBtn(step, go(step), { say: `${n}: больше` });
        const row = workRow(n, by, [less, v, more], 'is-step');
        const paint = () => {
            const { now, was } = st();
            v.textContent = say(now);
            by.textContent = now === was ? 'по правилам' : `по правилам ${say(was)}, мастер ${signed(now - was)}`;
            row.classList.toggle('gm-diff', now !== was);
            (less).disabled = now - step < min;
            (more).disabled = now + step > max;
        };
        row.dataset.id = id;
        paint();
        pg.paints.add(paint);
        return row;
    };
    pg.room.append(rowList(D.ABILITIES.map((a) => line('ab', a, (s) => s.scores[a], { min: 1, max: 30 }))), partHead('Другие числа'), rowList([
        line('num', 'hp.max', (s) => s.hp.max, { min: 1, max: 999 }),
        line('num', 'ac', (s) => s.ac, { min: 1, max: 40 }),
        line('num', 'init', (s) => s.init, { min: -20, max: 40, say: signed }),
        line('num', 'speed.walk.add', (s) => { var _a; return (_a = s.speed.walk) !== null && _a !== void 0 ? _a : 0; }, { step: D.GM_NUMS['speed.walk.add'].step, min: 0, max: 200 }),
    ]));
}
