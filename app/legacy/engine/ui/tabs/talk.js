// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/talk.js
import { SKILLS, LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { surgeAsk } from '../surge.js';
import { slotsSheet } from '../fix.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { featText as ownFeatText, optionTexts, talkHints } from '../../../texts/ru/features/index.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceFeatText } from '../../../texts/ru/races/index.js';
import { icon } from '../icons.js';
import { signed, plural, roman, spellFacts } from '../words.js';
import { el, btn, say, sayMarked, rollSheet, fitLabels } from './parts.js';
const TALK_SKILLS = [
    { id: 'insight', hint: 'понять, лжёт ли собеседник',
        text: 'Понять, что у собеседника на уме: говорит ли он правду, что чувствует, что задумал. Мастер называет сложность или сравнивает ваш бросок с Обманом собеседника.' },
    { id: 'persuasion', hint: 'уговорить по-хорошему',
        text: 'Уговорить честно: доводами, тактом, добрым словом. Годится для торга, просьбы, примирения, речи перед толпой.' },
    { id: 'deception', hint: 'соврать убедительно',
        text: 'Сказать неправду так, чтобы поверили: соврать, недоговорить, выдать себя за другого. Собеседник может ответить своей Проницательностью.' },
    { id: 'intimidation', hint: 'надавить угрозой',
        text: 'Добиться своего угрозой: словом, видом, показом силы. Помогает, когда уговоры не действуют, но собеседник это запомнит.' },
    { id: 'performance', hint: 'песня, рассказ, игра',
        text: 'Развлечь людей: спеть, сыграть, рассказать историю, станцевать. Чем выше бросок, тем сильнее отклик слушателей.' },
];
const SPELLS_ON_SCREEN = 4;
export function mountTalk(pane, ctx) {
    const s = ctx.sheet;
    const box = el('div', 'talk');
    pane.append(box);
    const mode = el('div', 'row mode');
    mode.setAttribute('role', 'radiogroup');
    for (const [v, n] of ([[0, 'Обычный'], [1, 'Преимущество'], [-1, 'Помеха']])) {
        const b = btn('mode-b', () => ctx.setAdv(v));
        b.textContent = n;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(ctx.adv === v));
        if (ctx.adv === v)
            b.classList.add('is-on');
        mode.append(b);
    }
    box.append(mode);
    const sk = el('div', 'tk-skills');
    for (const x of TALK_SKILLS)
        sk.append(skillRow(ctx, x));
    const pas = btn('tk-row tk-pas', () => ctx.drawer.show({
        title: 'Пассивная проницательность', sub: `${s.passive.insight}`,
        body: (b) => say(b, `Работает без броска. Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.\nОткуда: 10 + Проницательность ${signed(s.skills.insight.v)}${s.passive.insight - 10 - s.skills.insight.v ? `, прочее ${signed(s.passive.insight - 10 - s.skills.insight.v)}` : ''}.`),
    }));
    pas.dataset.skill = 'passive-insight';
    pas.append(el('i', 'tk-eye'), rowText('Чутьё на ложь', 'без броска, всегда'), el('b', 'tk-row-v', `${s.passive.insight}`));
    sk.append(pas);
    box.append(sk);
    fitLabels(sk, '.tk-row-n', '--tk-fit', (n) => (n.parentElement).clientWidth);
    const side = el('div', 'tk-side');
    const feats = talkFeats(ctx);
    if (feats.length)
        side.append(featsBlock(ctx, feats));
    const spells = talkSpells(ctx);
    if (spells.length)
        side.append(magicBlock(ctx, spells));
    const foot = el('div', 'row tk-foot');
    foot.append(langsBtn(ctx), aboutBtn(ctx));
    side.append(foot);
    box.append(side);
}
function skillRow(ctx, x) {
    const s = ctx.sheet;
    const sk = s.skills[x.id];
    const def = SKILLS[x.id];
    const b = btn('tk-row', () => rollSheet(ctx, {
        title: def.n, sub: `${signed(sk.v)} · ${{ cha: 'Харизма', wis: 'Мудрость' }[(def.ab)] || def.ab}`,
        text: x.text,
        rows: [{ n: `Бросить: ${def.n}`, v: sk.v, prof: sk.prof, cmd: { t: 'roll.check', ab: def.ab, skill: x.id } }],
    }));
    b.dataset.skill = x.id;
    b.append(el('i', 'prof prof-' + String(sk.prof).replace('.', '_')), rowText(def.n, x.hint), el('b', 'tk-row-v', signed(sk.v)));
    return b;
}
function rowText(n, h) {
    const t = el('span', 'tk-row-t');
    t.append(el('span', 'tk-row-n', n), el('span', 'tk-row-h', h));
    return t;
}
const FEAT_FROM = { bg: 'умение предыстории', race: 'особенность расы', class: 'умение класса', subclass: 'умение подкласса', common: 'умение класса', feat: 'черта', option: 'приём' };
const featText = (f) => {
    if (f.kind === 'bg')
        return backgroundTexts[f.id];
    if (f.kind === 'race')
        return raceFeatText(String(f.from).split('/')[0], f.id);
    if (f.kind === 'option')
        return optionTexts[f.id];
    return ownFeatText(f.id, f.from);
};
function talkFeats(ctx) {
    var _a;
    const order = ['bg', 'race', 'class', 'subclass', 'common', 'feat', 'option'];
    const seen = new Map();
    for (const f of ctx.sheet.feats || []) {
        if (!((_a = f.where) === null || _a === void 0 ? void 0 : _a.includes('talk')) || seen.has(f.id) || !featText(f))
            continue;
        seen.set(f.id, f);
    }
    return [...seen.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}
const featsOnScreen = () => (matchMedia('(max-height: 700px)').matches ? 2 : 4);
function featsBlock(ctx, feats) {
    const block = el('section', 'tk-feats');
    block.append(el('h2', 'tk-title', 'Умения для разговора'));
    const grid = el('div', 'tk-spells');
    const max = featsOnScreen();
    const shown = feats.length > max ? feats.slice(0, max - 1) : feats;
    for (const f of shown)
        grid.append(featCard(ctx, f));
    if (shown.length < feats.length) {
        const more = btn('tk-sp tk-more', () => ctx.drawer.show({
            title: 'Умения для разговора', sub: `${feats.length} ${plural(feats.length, 'умение', 'умения', 'умений')}`,
            body: (b) => {
                const list = el('div', 'tk-list');
                for (const f of feats)
                    list.append(featCard(ctx, f));
                b.append(list);
            },
        }));
        more.append(el('span', 'tk-sp-n', `ещё ${feats.length - shown.length}`), el('span', 'tk-sp-h', 'все ›'));
        grid.append(more);
    }
    block.append(grid);
    return block;
}
function featCard(ctx, f) {
    const t = featText(f);
    const b = btn('tk-sp tk-ft', () => ctx.drawer.show({
        title: f.n, sub: FEAT_FROM[(f.kind)] || '',
        body: (box) => { sayMarked(box, (t === null || t === void 0 ? void 0 : t.f) || (t === null || t === void 0 ? void 0 : t.s) || ''); if (t === null || t === void 0 ? void 0 : t.up)
            sayMarked(box, t.up); },
    }));
    b.dataset.feat = f.id;
    b.append(el('span', 'tk-sp-n', f.n), el('span', 'tk-sp-h', talkHints[f.id] || (t === null || t === void 0 ? void 0 : t.s) || ''));
    return b;
}
function talkSpells(ctx) {
    var _a;
    const seen = new Map();
    for (const sp of ctx.sheet.spells) {
        const rec = ctx.rules.spells.get(sp.id);
        if (!((_a = rec === null || rec === void 0 ? void 0 : rec.where) === null || _a === void 0 ? void 0 : _a.includes('talk')) || seen.has(sp.id))
            continue;
        seen.set(sp.id, { sp, rec });
    }
    return [...seen.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}
function magicBlock(ctx, spells) {
    var _a, _b, _c, _d;
    const s = ctx.sheet;
    const block = el('section', 'tk-magic');
    const head = el('div', 'tk-mhead');
    head.append(el('h2', 'tk-title', 'Магия в разговоре'));
    const dc = (_b = (_a = spells.find((x) => x.sp.dc)) === null || _a === void 0 ? void 0 : _a.sp.dc) !== null && _b !== void 0 ? _b : (_d = (_c = s.spellcasting) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.dc;
    if (dc) {
        const d = btn('tk-dc', () => ctx.drawer.show({
            title: 'Сложность заклинаний', sub: `${dc}`,
            body: (b) => say(b, 'Столько собеседник должен выбросить на спасброске, чтобы устоять перед вашим заклинанием.'),
        }));
        d.append(el('span', '', 'сложность'), el('b', '', `${dc}`));
        head.append(d);
    }
    block.append(head);
    const slots = (s.slots || []).filter((x) => x.max > 0);
    if (slots.length && spells.some((x) => x.rec.lvl > 0))
        block.append(slotsRow(ctx, slots));
    const grid = el('div', 'tk-spells');
    const shown = spells.length > SPELLS_ON_SCREEN ? spells.slice(0, SPELLS_ON_SCREEN - 1) : spells;
    for (const x of shown)
        grid.append(spellCard(ctx, x));
    if (shown.length < spells.length) {
        const more = btn('tk-sp tk-more', () => ctx.drawer.show({
            title: 'Магия в разговоре', sub: `${spells.length} ${plural(spells.length, 'заклинание', 'заклинания', 'заклинаний')}`,
            body: (b) => {
                const list = el('div', 'tk-list');
                for (const x of spells)
                    list.append(spellCard(ctx, x));
                b.append(list);
            },
        }));
        more.append(el('span', 'tk-sp-n', `ещё ${spells.length - shown.length}`), el('span', 'tk-sp-h', 'все ›'));
        grid.append(more);
    }
    block.append(grid);
    return block;
}
function slotsRow(ctx, slots) {
    const row = btn('tk-slots', () => slotsSheet(ctx));
    row.setAttribute('aria-label', 'Ячейки заклинаний');
    for (const x of slots) {
        const g = el('span', 'tk-slot');
        g.append(el('b', '', roman(x.lvl)));
        const pips = el('span', 'pips');
        for (let i = 0; i < x.max; i++) {
            const p = el('i', 'pip pip-gem');
            if (i >= x.left)
                p.classList.add('is-spent');
            pips.append(p);
        }
        g.append(pips);
        row.append(g);
    }
    return row;
}
function spellCard(ctx, x) {
    const { rec } = x;
    const b = btn('tk-sp', () => spellSheet(ctx, x));
    b.dataset.spell = rec.id;
    const n = el('span', 'tk-sp-n');
    if (rec.lvl)
        n.append(el('i', 'tk-lvl', roman(rec.lvl)));
    n.append(rec.n);
    const tags = [rec.lvl ? `ячейка ${roman(rec.lvl)} круга` : 'заговор'];
    if (x.sp.how === 'innate' && x.sp.res)
        tags[0] = 'раз до отдыха';
    if (rec.conc)
        tags.push('концентрация');
    if (rec.ritual)
        tags.push('ритуал');
    b.append(n, el('span', 'tk-sp-h', tags.join(' · ')));
    return b;
}
function spellSheet(ctx, x) {
    var _a, _b;
    const { rec } = x;
    const t = spellTexts[rec.id];
    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far);
    ctx.drawer.show({
        title: rec.n, sub: [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', rec.conc ? 'концентрация' : '', rec.ritual ? 'ритуал' : ''].filter(Boolean).join(' · '),
        body: (box) => {
            const facts = el('dl', 'tk-facts');
            for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]]) {
                if (!v)
                    continue;
                facts.append(el('dt', '', k), el('dd', '', v));
            }
            box.append(facts);
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            castButtons(ctx, x, box);
        },
    });
}
function castButtons(ctx, x, box) {
    const { rec, sp } = x;
    const wrap = el('div', 'tk-cast');
    const out = el('p', 'drawer-foot tk-cast-out');
    box.append(wrap, out);
    const fill = () => {
        var _a;
        wrap.replaceChildren();
        const add = (label, cmd) => {
            const go = btn('go', () => {
                var _a;
                const r = ctx.play(cmd);
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                const spent = cmd.slot ? ` Потрачена ячейка ${roman(cmd.slot)} круга.` : '';
                out.textContent = `${rec.n}: наложено.${spent}`;
                ctx.redraw();
                fill();
                if ((_a = r.out.cast) === null || _a === void 0 ? void 0 : _a.surgeAsk)
                    out.append(surgeAsk(ctx));
            });
            go.textContent = label;
            wrap.append(go);
        };
        if (!rec.lvl || (sp.how === 'innate' && !sp.res))
            add('Наложить', { t: 'cast', spell: rec.id });
        else if (sp.how === 'innate' && sp.res) {
            if ((_a = ctx.sheet.res[sp.res]) === null || _a === void 0 ? void 0 : _a.left)
                add('Наложить (раз до отдыха)', { t: 'cast', spell: rec.id, via: 'res' });
        }
        if (rec.lvl && sp.how !== 'innate') {
            for (const sl of ctx.sheet.slots || []) {
                if (sl.lvl < rec.lvl || !sl.left)
                    continue;
                add(`Ячейкой ${roman(sl.lvl)} круга · осталось ${sl.left}`, { t: 'cast', spell: rec.id, via: 'slot', slot: sl.lvl });
            }
        }
        if (!wrap.childElementCount) {
            const why = el('p', 'drawer-foot', 'Ячеек нужного круга не осталось. Они вернутся после долгого отдыха на «Персонаже».');
            wrap.append(why);
        }
    };
    fill();
}
function langsBtn(ctx) {
    const names = (ctx.sheet.langs || []).map((id) => LANGS[id] || id);
    const b = btn('tk-f tk-langs', () => ctx.drawer.show({
        title: 'Языки', sub: names.join(', '),
        body: (box) => {
            say(box, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».');
            const list = el('div', 'tk-chips');
            for (const n of names)
                list.append(el('span', 'tk-chip', n));
            box.append(list);
        },
    }));
    b.append(icon('tab-talk', 'tk-f-ic'));
    const t = el('span', 'tk-f-t');
    t.append(el('span', 'tk-f-n', 'Языки'), el('span', 'tk-f-v', names.join(', ')));
    b.append(t);
    return b;
}
function aboutBtn(ctx) {
    const who = ctx.hero.who || {};
    const filled = Object.keys(ABOUT).filter((k) => { var _a; return (_a = who.about) === null || _a === void 0 ? void 0 : _a[k]; }).length;
    const b = btn('tk-f tk-about', () => aboutSheet(ctx));
    b.append(icon('tab-char', 'tk-f-ic'));
    const t = el('span', 'tk-f-t');
    t.append(el('span', 'tk-f-n', 'Характер'), el('span', 'tk-f-v', [ALIGNMENTS[who.align] || '', filled ? `записано ${filled} из 4` : 'впишите черты'].filter(Boolean).join(' · ')));
    b.append(t);
    return b;
}
function aboutSheet(ctx) {
    var _a, _b, _c, _d;
    const hero = ctx.hero;
    const bg = (_b = (_a = ctx.rules.backgrounds) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = hero.build) === null || _c === void 0 ? void 0 : _c.bg);
    ctx.drawer.show({
        title: 'Характер',
        sub: [(bg === null || bg === void 0 ? void 0 : bg.n) ? `предыстория: ${bg.n}` : '', ALIGNMENTS[(_d = hero.who) === null || _d === void 0 ? void 0 : _d.align] || ''].filter(Boolean).join(' · '),
        body: (box) => {
            var _a, _b;
            say(box, 'Каким вы видите героя. Пишите своими словами: это подсказка вам и мастеру в разговоре.');
            const form = el('div', 'tk-form');
            const fields = {};
            for (const [k, n] of Object.entries(ABOUT)) {
                const lab = el('label', 'tk-field');
                lab.append(el('span', 'tk-field-n', n));
                const ta = (el('textarea', 'tk-ta'));
                ta.name = k;
                ta.rows = 2;
                ta.maxLength = 600;
                ta.value = ((_b = (_a = hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b[k]) || '';
                fields[k] = ta;
                lab.append(ta);
                form.append(lab);
            }
            const out = el('p', 'drawer-foot');
            const save = btn('go', () => {
                var _a, _b;
                let changed = 0;
                for (const [k, ta] of Object.entries(fields)) {
                    if ((((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b[k]) || '') === ta.value.trim())
                        continue;
                    const r = ctx.play({ t: 'who.about', k, v: ta.value });
                    if (r.no) {
                        out.textContent = r.no.n;
                        return;
                    }
                    changed++;
                }
                out.textContent = changed ? 'Записано.' : 'Нечего записывать: всё как было.';
                if (changed)
                    ctx.redraw();
            });
            save.textContent = 'Сохранить';
            box.append(form, save, out);
        },
    });
}
