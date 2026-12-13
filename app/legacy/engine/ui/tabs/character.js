// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/character.js
import { ABILITY_NAMES, CONDITIONS, LANGS, DAMAGE } from '../../format/dict.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { icon } from '../icons.js';
import { signed, plural } from '../words.js';
import { el, btn, say, sayMarked, vals, rollSheet, fitLabels, heroPic } from './parts.js';
import { restLongFlow } from '../prep.js';
import { inspSheet } from '../insp.js';
import { surgeSheet, hasSurge } from '../surge.js';
import { resFix, timeBlock } from '../fix.js';
import { pinsRow } from '../pins.js';
import { tipRow } from '../tips.js';
import { dmgMark, condMark } from '../marks.js';
import { walkHero } from '../../format/hero.js';
import { Report } from '../../format/check.js';
export function mountCharacter(pane, ctx) {
    var _a, _b, _c, _d;
    const s = ctx.sheet;
    const grid = el('div', 'char');
    pane.append(grid);
    const top = el('div', 'row ch-top');
    const pic = heroPic(ctx);
    const ac = btn('tile vit-ac', () => ctx.drawer.show({
        title: 'Класс доспеха', sub: `${s.ac}`,
        body: (b) => {
            say(b, 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
            say(b, 'Откуда: ' + acWhy(s));
            tipRow(ctx, b, ['cover', 'crit']);
        },
    }));
    ac.setAttribute('aria-label', `Класс доспеха ${s.ac}`);
    const acv = el('span', 'tile-v');
    acv.append(el('b', '', `${s.ac}`));
    ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
    pic.append(ac);
    const right = el('div', 'ch-right');
    const who = btn('ch-who who', () => ctx.grow());
    who.setAttribute('aria-label', `${((_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой'}, ${s.lvl} уровень: открыть «Уровень»`);
    who.append(el('div', 'ch-name who-name', ((_b = ctx.hero.who) === null || _b === void 0 ? void 0 : _b.name) || 'Герой'), whoLine(ctx));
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
    const extra = (_c = ctx.headExtra) === null || _c === void 0 ? void 0 : _c.call(ctx);
    if (extra)
        right.append(extra);
    top.append(pic, right);
    grid.append(top);
    grid.append(pinsRow(ctx, 'ch-pins'));
    fitLabels(right, '.ch-name, .ch-sub', '--who-fit', () => right.clientWidth - 22);
    fitLabels(vit, '.tile-l', '--tl-fit', (n) => (n.parentElement).clientWidth - 4);
    grid.append(quietCard(ctx));
    const res = el('div', 'row res');
    const sc = (_d = s.spellcasting) === null || _d === void 0 ? void 0 : _d[0];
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
    const res2 = el('div', 'row res res-2');
    if (res.lastChild)
        res2.append((res.lastChild));
    for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
        const b = btn('res-b', () => resSheet(ctx, r.id));
        b.dataset.res = r.id;
        const t = el('div', 'res-t');
        t.append(el('div', 'res-n', `Кости хитов к${r.id.slice(2)}`), pipsOf(r));
        b.append(t);
        res2.append(b);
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
    if (res.childElementCount + res2.childElementCount <= 4) {
        const mag = res2.querySelector('.mag');
        if (mag)
            res.prepend(mag);
        res.append(...res2.childNodes);
        grid.append(res);
    }
    else
        grid.append(res, res2);
    fitLabels(res, '.res-n', '--res-fit', (n) => n.clientWidth);
    grid.append(profsCard(ctx));
    const rest = el('div', 'row rest');
    rest.append(restBtn(ctx), condBtn(ctx));
    grid.append(rest);
}
export function pipsOf(r) {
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
function quietCard(ctx) {
    var _a, _b, _c;
    const s = ctx.sheet;
    const box = el('section', 'ch-card ch-quiet');
    box.append(el('h2', 'ch-h', 'Без броска'));
    const list = el('div', 'ch-qgrid');
    const add = (n, v, title, text, dmg) => {
        const b = btn('ch-q', () => ctx.drawer.show({ title, sub: v, body: (x) => say(x, text) }));
        const val = el('b', 'ch-q-v', v);
        b.append(el('span', 'ch-q-n', n), el('i', 'ab-dot'), val);
        if (dmg)
            dmgMark(val, dmg);
        list.append(b);
    };
    add('Восприятие', `${s.passive.perception}`, 'Пассивное восприятие', `Замечаете без броска: спрятавшегося врага, ловушку, тихие шаги. Мастер сравнивает с этим числом Скрытность противника.\nОткуда: 10 + Восприятие ${signed(s.skills.perception.v)}${tail(s.passive.perception, s.skills.perception.v)}.`);
    add('Чутьё на ложь', `${s.passive.insight}`, 'Пассивная проницательность', `Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.\nОткуда: 10 + Проницательность ${signed(s.skills.insight.v)}${tail(s.passive.insight, s.skills.insight.v)}.`);
    add('Анализ', `${s.passive.investigation}`, 'Пассивный анализ', `Замечаете без броска: тайник, подделку, след механизма.\nОткуда: 10 + Анализ ${signed(s.skills.investigation.v)}${tail(s.passive.investigation, s.skills.investigation.v)}.`);
    for (const [k, v] of Object.entries(s.senses || {})) {
        const n = SENSES[k];
        if (!n || !v)
            continue;
        add(n, `${v} фт`, n, `${SENSE_TEXT[k]} Дальность ${v} ${plural(v, 'фут', 'фута', 'футов')}.`);
    }
    for (const d of ((_a = s.defense) === null || _a === void 0 ? void 0 : _a.res) || []) {
        const n = DAMAGE[d] || d;
        const from = (((_b = s.defense.from) === null || _b === void 0 ? void 0 : _b['res.' + d]) || []).join(', ');
        add('Сопротивление', n, `Сопротивление: ${n.toLowerCase()}`, `Урон этого вида по вам уменьшается вдвое.${from ? `\nОткуда: ${from}.` : ''}`, d);
    }
    for (const d of ((_c = s.defense) === null || _c === void 0 ? void 0 : _c.imm) || []) {
        const n = DAMAGE[d] || d;
        add('Иммунитет', n, `Иммунитет: ${n.toLowerCase()}`, 'Урон этого вида вас не ранит.', d);
    }
    box.append(list);
    return box;
}
const tail = (pas, v) => (pas - 10 - v ? `, прочее ${signed(pas - 10 - v)}` : '');
const SENSES = ({ darkvision: 'Тёмное зрение', blindsight: 'Слепое зрение', tremorsense: 'Чувство вибрации', truesight: 'Истинное зрение' });
const SENSE_TEXT = ({
    darkvision: 'Тусклый свет для вас как яркий, а тьма как тусклый свет. Цвета в темноте не различаете, только оттенки серого.',
    blindsight: 'Чувствуете всё вокруг, не глядя: невидимость и темнота не мешают.',
    tremorsense: 'Чувствуете дрожь земли: замечаете всех, кто касается той же поверхности.',
    truesight: 'Видите в любой темноте, видите невидимое, замечаете иллюзии и истинный облик.',
});
const PROF_CAT = ({ light: 'Лёгкие доспехи', medium: 'Средние доспехи', heavy: 'Тяжёлые доспехи', shield: 'Щиты', simple: 'Простое оружие', martial: 'Воинское оружие' });
function profsCard(ctx) {
    var _a, _b, _c;
    const s = ctx.sheet;
    const name = (id) => { var _a, _b, _c; return PROF_CAT[id] || ((_c = (_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) === null || _c === void 0 ? void 0 : _c.n) || id; };
    const groups = ([
        ['Языки', (s.langs || []).map((id) => LANGS[id] || id), 'Говорите, читаете и пишете. Без общего языка поймёт только магия.'],
        ['Инструменты', (((_a = s.prof) === null || _a === void 0 ? void 0 : _a.tools) || []).map(name), 'К проверке с этим инструментом прибавляется бонус мастерства.'],
        ['Оружие', (((_b = s.prof) === null || _b === void 0 ? void 0 : _b.weapons) || []).map(name), 'К атаке этим оружием прибавляется бонус мастерства.'],
        ['Доспехи', (((_c = s.prof) === null || _c === void 0 ? void 0 : _c.armor) || []).map(name), 'В этих доспехах нет помехи на броски и можно колдовать.'],
    ]);
    const b = btn('ch-card ch-profs', () => ctx.drawer.show({
        title: 'Языки и владения',
        body: (x) => {
            for (const [n, v, t] of groups) {
                x.append(el('h3', 'rest-h', n));
                x.append(vals('drawer-vals', v));
                x.append(el('p', 'drawer-foot', t));
            }
        },
    }));
    b.append(el('h2', 'ch-h', 'Языки и владения'));
    for (const [n, v] of groups) {
        const r = el('div', 'ch-pr');
        r.dataset.prof = n;
        r.append(el('span', 'ch-pr-n', n), vals('ch-pr-v', v));
        b.append(r);
    }
    return b;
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
export function resSheet(ctx, id) {
    const r = resList(ctx.sheet, ctx.hero).find((x) => x.id === id);
    if (!r)
        return;
    ctx.drawer.show({ title: r.n, sub: r.sub, body: (box) => { sayMarked(box, r.text); resFix(ctx, box, id, () => resSheet(ctx, id)); } });
}
export function resList(s, hero) {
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
export function modesBlock(ctx, box) {
    const w = walkHero(ctx.hero, ctx.rules, new Report());
    const list = w.owned.flatMap((o) => o.f.modes || []);
    if (!list.length)
        return;
    const wrap = el('div', 'rest-kind rest-modes');
    wrap.append(el('h3', 'rest-h', 'Выбор после отдыха'));
    const out = el('p', 'drawer-foot');
    const draw = () => {
        var _a;
        wrap.querySelectorAll('.rest-mode').forEach((x) => x.remove());
        const st = ctx.hero.state || {};
        for (const m of list) {
            const now = (_a = st.modes) === null || _a === void 0 ? void 0 : _a[m.id];
            const open = now === undefined || (st.modesOpen || []).includes(m.id);
            const part = el('div', 'rest-mode');
            part.dataset.mode = m.id;
            const when = m.set === 'short' ? 'после короткого или продолжительного отдыха' : 'после продолжительного отдыха';
            part.append(el('b', '', m.n));
            say(part, now === undefined ? 'Ещё не выбрано: выберите, иначе умения, которые от этого зависят, не работают.'
                : open ? `Можно выбрать заново (меняется ${when}).` : `Меняется ${when}${m.change ? ` или умением «${m.change.n}»` : ''}.`);
            const chips = el('div', 'ft-types');
            for (const o of m.opts) {
                const b = btn('ft-chip', () => {
                    const r = ctx.play({ t: 'mode.set', mode: m.id, opt: o.id });
                    out.textContent = r.no ? r.no.n : `${m.n}: ${o.n}.`;
                    if (!r.no) {
                        ctx.redraw();
                        draw();
                    }
                });
                b.textContent = o.n;
                if (now === o.id) {
                    b.classList.add('is-on');
                    b.setAttribute('aria-pressed', 'true');
                }
                chips.append(b);
            }
            part.append(chips);
            wrap.insertBefore(part, out);
        }
    };
    wrap.append(out);
    draw();
    box.append(wrap);
}
function restBtn(ctx) {
    const b = btn('rest-b', () => ctx.drawer.show({
        title: 'Отдых', body: (box) => {
            for (const r of RESTS) {
                const part = el('div', 'rest-kind');
                part.dataset.rest = r.kind;
                part.append(el('h3', 'rest-h', r.n));
                sayMarked(part, r.text);
                const after = (res) => {
                    var _a, _b;
                    ctx.drawer.hide();
                    if (!res.no)
                        ctx.redraw();
                    if (!res.no && ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modesOpen) === null || _b === void 0 ? void 0 : _b.length))
                        ctx.drawer.show({ title: 'После отдыха', body: (box2) => modesBlock(ctx, box2) });
                };
                const go = btn('go', () => (r.kind === 'short' ? after(ctx.play({ t: 'rest.short' })) : restLongFlow(ctx, after)));
                go.textContent = r.go;
                part.append(go);
                box.append(part);
            }
            modesBlock(ctx, box);
            timeBlock(ctx, box);
            tipRow(ctx, box, ['short', 'long']);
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
const EXH_STEPS = ['помеха на проверки характеристик', 'скорость вдвое меньше', 'помеха на атаки и спасброски', 'максимум хитов вдвое меньше', 'скорость 0', 'смерть'];
function exhRow(ctx, draw) {
    var _a;
    const n = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.exh) || 0;
    const row = el('div', `cond-b cond-exh${n ? ' is-on' : ''}`);
    const now = n ? EXH_STEPS.slice(0, n).join(', ') : 'нет. Мастер скажет, когда получить ступень';
    row.append(condMark(el('b', '', n ? `${CONDITIONS.exhaustion}: ${n} из 6` : CONDITIONS.exhaustion)), el('span', '', n ? `Сейчас: ${now}.` : `Ступеней ${now}.`));
    const set = (v) => { const r = ctx.play({ t: 'exh.set', n: v }); if (!r.no) {
        ctx.redraw();
        draw();
    } };
    const pm = el('div', 'cond-exh-pm');
    const minus = btn('ft-chip', () => set(n - 1));
    minus.textContent = 'Снять ступень';
    minus.disabled = n <= 0;
    const plus = btn('ft-chip ft-chip-go', () => set(n + 1));
    plus.textContent = n === 5 ? 'Шестая ступень: смерть' : 'Ещё ступень';
    plus.disabled = n >= 6;
    pm.append(minus, plus);
    row.append(pm);
    return row;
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
                    b.append(condMark(el('b', '', CONDITIONS[id])), el('span', '', ((_b = conditionTexts[id]) === null || _b === void 0 ? void 0 : _b.s) || ''));
                    list.append(b);
                }
                list.append(exhRow(ctx, draw));
            };
            draw();
            box.append(list);
        },
    });
}
