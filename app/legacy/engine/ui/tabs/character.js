// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/character.js
import { ABILITIES, ABILITY_NAMES, SKILLS, CONDITIONS } from '../../format/dict.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { icon } from '../icons.js';
import { signed, plural, ABILITY_OF } from '../words.js';
import { el, btn, say, rollSheet, fitLabels } from './parts.js';
import { restLongFlow } from '../prep.js';
import { inspSheet } from '../insp.js';
import { surgeSheet, hasSurge } from '../surge.js';
import { resFix, timeBlock } from '../fix.js';
export function mountCharacter(pane, ctx) {
    var _a, _b, _c, _d, _e, _f;
    const s = ctx.sheet;
    const grid = el('div', 'char');
    pane.append(grid);
    const top = el('div', 'row ch-top');
    const pic = el('div', 'ch-pic');
    const face = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
    if (face) {
        const img = (el('img', 'ch-face'));
        img.src = face;
        img.alt = '';
        pic.append(img);
    }
    else
        pic.append(el('span', 'ch-mono', (((_b = ctx.hero.who) === null || _b === void 0 ? void 0 : _b.name) || '?').trim().charAt(0).toUpperCase()));
    const ac = btn('tile vit-ac', () => ctx.drawer.show({
        title: 'Класс доспеха', sub: `${s.ac}`,
        body: (b) => {
            say(b, 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
            say(b, 'Откуда: ' + acWhy(s));
        },
    }));
    ac.setAttribute('aria-label', `Класс доспеха ${s.ac}`);
    const acv = el('span', 'tile-v');
    acv.append(el('b', '', `${s.ac}`));
    ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
    pic.append(ac);
    const right = el('div', 'ch-right');
    const who = btn('ch-who who', () => ctx.grow());
    who.setAttribute('aria-label', `${((_c = ctx.hero.who) === null || _c === void 0 ? void 0 : _c.name) || 'Герой'}, ${s.lvl} уровень: открыть «Уровень»`);
    who.append(el('div', 'ch-name who-name', ((_d = ctx.hero.who) === null || _d === void 0 ? void 0 : _d.name) || 'Герой'), whoLine(ctx));
    const hp = s.hp;
    const hpTile = btn('tile vit-hp', () => ctx.drawer.show({
        title: 'Хиты', sub: `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
        body: (b) => say(b, 'Сколько урона вы выдержите. На нуле вы падаете без сознания и бросаете спасброски от смерти.\nВременные хиты тратятся первыми и не складываются: из двух источников остаётся больший.'),
    }));
    const bar = el('div', 'hp-bar');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
    const hv = el('span', 'tile-v');
    hv.append(el('span', 'tile-l', 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
    bar.append(fill, hv);
    hpTile.append(el('i', 'hp-seal'), bar);
    const vit = el('div', 'vit');
    vit.append(tile('vit-init', 'Инициатива', signed(s.init), '', () => rollSheet(ctx, {
        title: 'Инициатива', sub: signed(s.init),
        text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
        rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
    })), tile('vit-speed', 'Скорость', `${s.speed.walk}`, plural(s.speed.walk, 'фут', 'фута', 'футов'), () => ctx.drawer.show({
        title: 'Скорость', sub: `${s.speed.walk} ${plural(s.speed.walk, 'фут', 'фута', 'футов')}`,
        body: (b) => say(b, 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.'),
    })), tile('vit-pb', 'Бонус мастерства', signed(s.pb), '', () => ctx.drawer.show({
        title: 'Бонус мастерства', sub: signed(s.pb),
        body: (b) => say(b, 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.'),
    })));
    right.append(who, hpTile, vit);
    const extra = (_e = ctx.headExtra) === null || _e === void 0 ? void 0 : _e.call(ctx);
    if (extra)
        right.append(extra);
    top.append(pic, right);
    grid.append(top);
    fitLabels(right, '.ch-name, .ch-sub', '--who-fit', () => right.clientWidth - 22);
    fitLabels(vit, '.tile-l', '--tl-fit', (n) => (n.parentElement).clientWidth - 4);
    const abs = el('div', 'abs');
    for (const ab of ABILITIES)
        abs.append(abilityCard(ctx, ab));
    grid.append(abs);
    fitNames(abs);
    const res = el('div', 'row res');
    const sc = (_f = s.spellcasting) === null || _f === void 0 ? void 0 : _f[0];
    if (sc) {
        const m = btn('chip mag', () => ctx.drawer.show({
            title: 'Заклинания', sub: `сложность ${sc.dc} · атака ${signed(sc.atk)}`,
            body: (b) => {
                b.append(el('h3', 'rest-h', 'Сложность заклинаний'));
                say(b, `Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.\nОткуда: 8 + бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`);
                b.append(el('h3', 'rest-h', 'Атака заклинанием'));
                say(b, `Прибавка к к20, когда заклинание бьёт атакой.\nОткуда: бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`);
            },
        }));
        for (const [n, v] of [['Сложность заклинаний', `${sc.dc}`], ['Атака заклинанием', signed(sc.atk)]]) {
            const line = el('span', 'mag-l');
            line.append(el('span', 'chip-l', n), el('b', 'chip-v', v));
            m.append(line);
        }
        res.append(m);
    }
    for (const r of resList(s, ctx.hero).filter((x) => !x.id.startsWith('hd'))) {
        const b = btn('res-b', () => (r.id === 'insp' ? inspSheet(ctx) : r.id === 'tides-of-chaos' && hasSurge(ctx) ? surgeSheet(ctx) : resSheet(ctx, r.id)));
        b.dataset.res = r.id;
        b.append(icon(r.icon, 'res-ic'));
        const t = el('div', 'res-t');
        t.append(el('div', 'res-n', r.n), pipsOf(r));
        b.append(t);
        res.append(b);
    }
    grid.append(res);
    fitLabels(res, '.res-n', '--res-fit', (n) => n.clientWidth);
    const rest = el('div', 'row rest');
    rest.append(restBtn(ctx), condBtn(ctx));
    grid.append(rest);
}
function pipsOf(r) {
    const pips = el('div', 'pips');
    for (let i = 0; i < r.max; i++) {
        const p = el('i', 'pip pip-' + r.pip);
        if (i >= r.left)
            p.classList.add('is-spent');
        pips.append(p);
    }
    return pips;
}
function whoLine(ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const { hero, sheet, rules } = ctx;
    const parts = [];
    const race = (_b = (_a = rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = hero.build) === null || _c === void 0 ? void 0 : _c.race);
    if (race === null || race === void 0 ? void 0 : race.n)
        parts.push(race.n);
    for (const [cls] of Object.entries(sheet.levels || {})) {
        const c = (_e = (_d = rules.classes) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, cls);
        const sub = (_g = (_f = rules.subclasses) === null || _f === void 0 ? void 0 : _f.get) === null || _g === void 0 ? void 0 : _g.call(_f, (_h = sheet.subs) === null || _h === void 0 ? void 0 : _h[cls]);
        parts.push([c === null || c === void 0 ? void 0 : c.n, sub === null || sub === void 0 ? void 0 : sub.n].filter(Boolean).join(', '));
    }
    const line = el('div', 'ch-sub who-sub');
    const form = ((_j = hero.state) === null || _j === void 0 ? void 0 : _j.form) ? (_l = (_k = rules.creatures) === null || _k === void 0 ? void 0 : _k.get) === null || _l === void 0 ? void 0 : _l.call(_k, hero.state.form.id) : null;
    line.append(el('span', 'who-lvl', `${sheet.lvl} уровень`), ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
    return line;
}
function fitNames(abs) {
    fitLabels(abs, '.ab-n', '--ab-fit', (n) => (n.parentElement).clientWidth);
    fitLabels(abs, '.ab-skn', '--sk-fit', (n) => {
        const line = (n.parentElement);
        const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
        let other = 0;
        for (const c of line.children)
            if (c !== n)
                other += (c.classList.contains('ab-dot') ? 6 : (c).offsetWidth) + gap;
        return line.clientWidth - other;
    });
}
function tile(cls, label, value, unit, onTap) {
    const b = btn('tile ' + cls, onTap);
    b.append(el('span', 'tile-l', label));
    const v = el('span', 'tile-v');
    v.append(el('b', '', value));
    if (unit)
        v.append(el('small', '', unit));
    b.append(v);
    return b;
}
function chip(label, value, onTap) {
    const b = btn('chip', onTap);
    b.append(el('b', 'chip-v', value), el('span', 'chip-l', label));
    return b;
}
function acWhy(s) {
    const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
    return (s.acParts || []).map((p) => `${(what)[p.what] || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}
function abilityCard(ctx, ab) {
    var _a;
    const s = ctx.sheet;
    const card = btn('ab', () => abilitySheet(ctx, ab));
    card.dataset.ab = ab;
    const head = el('div', 'ab-head');
    const seal = el('b', 'ab-score', String(s.scores[ab]));
    const nm = el('div', 'ab-nm');
    nm.append(el('div', 'ab-n', ABILITY_NAMES[ab]), el('b', 'ab-mod', signed(s.mod[ab])));
    head.append(seal, nm, el('i', 'ab-pic ab-pic-' + ab));
    card.append(head);
    const sk = el('div', 'ab-sk');
    if ((_a = s.saves[ab]) === null || _a === void 0 ? void 0 : _a.prof) {
        const sv = el('span', 'ab-save');
        sv.append(el('i', 'prof prof-1'), el('span', 'ab-svn', 'Спасбросок'), el('i', 'ab-dot'), el('b', '', signed(s.saves[ab].v)));
        sk.append(sv);
    }
    for (const [id, x] of Object.entries(SKILLS)) {
        if (x.ab !== ab)
            continue;
        const k = s.skills[id];
        const line = el('span', 'ab-skl');
        line.dataset.skill = id;
        if (k.prof)
            line.classList.add('is-prof');
        line.append(el('i', 'prof prof-' + String(k.prof).replace('.', '_')), el('i', 'sk-ic sk-' + id), el('span', 'ab-skn', x.n), el('i', 'ab-dot'), el('b', '', signed(k.v)));
        sk.append(line);
    }
    if (!sk.querySelector('.ab-skl'))
        sk.append(el('span', 'ab-none', 'навыков нет'));
    if (ab === 'con') {
        for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
            const line = el('span', 'ab-hd');
            line.dataset.res = r.id;
            line.append(el('span', 'ab-hdn', `${r.n} к${r.id.slice(2)}`), pipsOf(r));
            sk.append(line);
        }
    }
    card.append(sk);
    return card;
}
function abilitySheet(ctx, ab) {
    var _a, _b, _c;
    const s = ctx.sheet;
    const rows = [
        { n: `Проверка ${ABILITY_OF[ab]}`, v: (_c = (_b = (_a = s.checks) === null || _a === void 0 ? void 0 : _a[ab]) === null || _b === void 0 ? void 0 : _b.v) !== null && _c !== void 0 ? _c : s.mod[ab], cmd: { t: 'roll.check', ab } },
        { n: `Спасбросок ${ABILITY_OF[ab]}`, v: s.saves[ab].v, prof: s.saves[ab].prof ? 1 : 0, cmd: { t: 'roll.save', ab } },
    ];
    for (const [id, x] of Object.entries(SKILLS)) {
        if (x.ab !== ab)
            continue;
        rows.push({ n: x.n, v: s.skills[id].v, prof: s.skills[id].prof, cmd: { t: 'roll.check', ab, skill: id } });
    }
    const pas = { wis: [['perception', 'Пассивное восприятие'], ['insight', 'Пассивная проницательность']], int: [['investigation', 'Пассивный анализ']] }[ab] || [];
    rollSheet(ctx, {
        mode: true,
        title: ABILITY_NAMES[ab], sub: `${s.scores[ab]} · модификатор ${signed(s.mod[ab])}`,
        rows,
        foot: pas.map(([k, n]) => `${n} ${s.passive[k]}`).join(' · '),
        more: ab === 'con' ? (box) => {
            for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
                const b = btn('cond-b', () => resSheet(ctx, r.id));
                b.dataset.res = r.id;
                b.append(el('b', '', r.n), el('span', '', r.sub));
                box.append(b);
            }
        } : undefined,
    });
}
function resSheet(ctx, id) {
    const r = resList(ctx.sheet, ctx.hero).find((x) => x.id === id);
    if (!r)
        return;
    ctx.drawer.show({ title: r.n, sub: r.sub, body: (box) => { say(box, r.text); resFix(ctx, box, id, () => resSheet(ctx, id)); } });
}
function resList(s, hero) {
    var _a, _b, _c, _d, _e;
    const out = [];
    const sp = (_a = s.res) === null || _a === void 0 ? void 0 : _a['sorcery-points'];
    if (sp)
        out.push({ id: 'sorcery-points', n: 'Единицы чародейства', sub: `${sp.left} из ${sp.max}`, icon: 'points', pip: 'star', max: sp.max, left: sp.left,
            text: 'Тратятся на метамагию и на новые ячейки заклинаний; ячейку можно и разменять на единицы. Все возвращаются после долгого отдыха.' });
    const tc = (_b = s.res) === null || _b === void 0 ? void 0 : _b['tides-of-chaos'];
    if (tc)
        out.push({ id: 'tides-of-chaos', n: 'Поток хаоса', sub: tc.left ? 'готов' : 'потрачен', icon: 'chaos', pip: 'star', max: tc.max, left: tc.left,
            text: 'Один раз дать себе преимущество на бросок атаки, проверку или спасбросок. Вернётся после долгого отдыха или раньше, если мастер бросит за вас волну дикой магии.' });
    for (const [die, h] of Object.entries(s.hd || {})) {
        const left = h.max - h.used;
        out.push({ id: 'hd' + die, n: 'Кости хитов', sub: `к${die}: ${left} из ${h.max}`, icon: 'hd', pip: 'gem', max: h.max, left,
            text: `Во время короткого отдыха бросьте кость к${die} и прибавьте Телосложение: столько хитов вернётся. После долгого отдыха возвращается половина костей, не меньше одной.` });
    }
    const insp = ((_c = hero.state) === null || _c === void 0 ? void 0 : _c.insp) ? 1 : 0;
    out.push({ id: 'insp', n: 'Вдохновение', sub: insp ? 'есть' : 'нет', icon: 'insp', pip: 'gem', max: 1, left: insp,
        text: ((_e = (_d = hero.house) === null || _d === void 0 ? void 0 : _d.rules) === null || _e === void 0 ? void 0 : _e.insp_any)
            ? 'Даёт мастер. По правилу вашего мастера можно перебросить один любой уже брошенный кубик.'
            : 'Даёт мастер. Можно бросить с преимуществом один бросок атаки, проверку или спасбросок.' });
    return out;
}
const RESTS = [
    { kind: 'short', n: 'Короткий отдых', go: 'Отдохнуть час', text: 'Не меньше часа покоя. Можно бросить кости хитов и вылечиться: кость + Телосложение за каждую.' },
    { kind: 'long', n: 'Долгий отдых', go: 'Отдохнуть ночь', text: 'Не меньше 8 часов. Хиты полностью, вернётся половина костей хитов (не меньше одной), ячейки заклинаний и умения «до долгого отдыха».' },
];
function restBtn(ctx) {
    const b = btn('rest-b', () => ctx.drawer.show({
        title: 'Отдых', body: (box) => {
            for (const r of RESTS) {
                const part = el('div', 'rest-kind');
                part.dataset.rest = r.kind;
                part.append(el('h3', 'rest-h', r.n));
                say(part, r.text);
                const after = (res) => {
                    ctx.drawer.hide();
                    if (!res.no)
                        ctx.redraw();
                };
                const go = btn('go', () => (r.kind === 'short' ? after(ctx.play({ t: 'rest.short' })) : restLongFlow(ctx, after)));
                go.textContent = r.go;
                part.append(go);
                box.append(part);
            }
            timeBlock(ctx, box);
        },
    }));
    b.append(icon('rest-long', 'rest-ic'), el('span', '', 'Отдых'));
    return b;
}
function condBtn(ctx) {
    var _a;
    const s = ctx.sheet;
    const on = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => c.id);
    const all = btn('cond-all', () => condSheet(ctx));
    all.append(icon('cond', 'cond-ic'), el('span', 'cond-l', 'Состояния'));
    const list = el('span', 'cond-on');
    if (on.length || s.exh)
        all.classList.add('has-on');
    list.textContent = on.length || s.exh ? [...on.map((id) => CONDITIONS[id]), s.exh ? `Истощение ${s.exh}` : ''].filter(Boolean).join(', ') : 'нет';
    all.append(list, el('span', 'cond-more', 'все ›'));
    return all;
}
function condSheet(ctx) {
    ctx.drawer.show({
        title: 'Состояния', sub: 'нажмите, чтобы включить или снять',
        body: (box) => {
            const list = el('div', 'cond-list');
            const draw = () => {
                var _a, _b;
                list.replaceChildren();
                const on = new Set((((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => c.id));
                for (const id of Object.keys(CONDITIONS)) {
                    if (id === 'exhaustion')
                        continue;
                    const b = btn('cond-b', () => {
                        const r = ctx.play({ t: on.has(id) ? 'cond.off' : 'cond.on', id });
                        if (!r.no) {
                            ctx.redraw();
                            draw();
                        }
                    });
                    if (on.has(id))
                        b.classList.add('is-on');
                    b.append(el('b', '', CONDITIONS[id]), el('span', '', ((_b = conditionTexts[id]) === null || _b === void 0 ? void 0 : _b.s) || ''));
                    list.append(b);
                }
            };
            draw();
            box.append(list);
        },
    });
}
