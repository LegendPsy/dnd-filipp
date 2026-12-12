// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/talk.js
import { LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../../texts/ru/races/index.js';
import { el, btn, say, sayMarked, fitLabels, heroPic } from './parts.js';
const ALIGN_WHY = ({
    lg: 'Держит слово, чтит закон и помогает тем, кто в беде.',
    ng: 'Делает добро, как умеет, без оглядки на правила.',
    cg: 'Делает добро по совести, а приказы и законы ему не указ.',
    ln: 'Порядок, традиция и данное слово важнее чувств.',
    n: 'Сторонится крайностей и поступает по обстоятельствам.',
    cn: 'Своя свобода дороже всего; поступает, как подскажет настроение.',
    le: 'Берёт своё, но по правилам и через иерархию.',
    ne: 'Делает что угодно ради выгоды, без жалости и без правил.',
    ce: 'Действует по прихоти, жестоко и не думая о других.',
});
export function mountTalk(pane, ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    const s = ctx.sheet;
    const hero = ctx.hero;
    const box = el('div', 'talk role');
    pane.append(box);
    const race = (_b = (_a = ctx.rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = hero.build) === null || _c === void 0 ? void 0 : _c.race);
    const bg = (_e = (_d = ctx.rules.backgrounds) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, (_f = hero.build) === null || _f === void 0 ? void 0 : _f.bg);
    const top = el('div', 'tk-top');
    const right = el('div', 'tk-top-r');
    right.append(el('div', 'ch-name', ((_g = hero.who) === null || _g === void 0 ? void 0 : _g.name) || 'Герой'), el('div', 'who-sub', [race === null || race === void 0 ? void 0 : race.n, bg === null || bg === void 0 ? void 0 : bg.n].filter(Boolean).join(' · ')));
    top.append(heroPic(ctx), right);
    box.append(top);
    fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - 22);
    const origin = el('section', 'ch-card rp-origin');
    origin.append(el('h2', 'ch-h', 'Откуда я'));
    for (const [n, t] of ([[race === null || race === void 0 ? void 0 : race.n, raceTexts[(_h = hero.build) === null || _h === void 0 ? void 0 : _h.race]], [bg === null || bg === void 0 ? void 0 : bg.n, backgroundTexts[(_j = hero.build) === null || _j === void 0 ? void 0 : _j.bg]]])) {
        if (!n || !(t === null || t === void 0 ? void 0 : t.s))
            continue;
        const b = btn('ch-pr rp-or', () => ctx.drawer.show({ title: n, body: (x) => sayMarked(x, t.f || t.s) }));
        b.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v', t.s));
        origin.append(b);
    }
    if (origin.childElementCount > 1)
        box.append(origin);
    const al = (_k = hero.who) === null || _k === void 0 ? void 0 : _k.align;
    if (al && ALIGN_WHY[al]) {
        const b = btn('ch-card rp-btn rp-align', () => ctx.drawer.show({
            title: ALIGNMENTS[al],
            body: (x) => say(x, `${ALIGN_WHY[al]}\nМировоззрение подсказывает, как герой обычно поступает. Это не запрет: можно сыграть иначе, если есть причина.`),
        }));
        b.append(el('span', 'rp-btn-n', ALIGNMENTS[al]), el('span', 'rp-btn-v', ALIGN_WHY[al]));
        box.append(b);
    }
    const who = hero.who || {};
    const about = btn('ch-card rp-about', () => aboutSheet(ctx));
    const ah = el('div', 'rp-hrow');
    ah.append(el('h2', 'ch-h', 'Характер'), el('span', 'rp-hn', 'нажмите, чтобы вписать'));
    about.append(ah);
    for (const [k, n] of Object.entries(ABOUT)) {
        const r = el('div', 'ch-pr');
        r.dataset.about = k;
        r.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v' + (((_l = who.about) === null || _l === void 0 ? void 0 : _l[k]) ? '' : ' is-empty'), ((_m = who.about) === null || _m === void 0 ? void 0 : _m[k]) || 'впишите'));
        about.append(r);
    }
    box.append(about);
    const two = el('div', 'rp-two');
    const lie = btn('ch-card rp-btn rp-lie', () => ctx.drawer.show({
        title: 'Чутьё на ложь', sub: `${s.passive.insight}`,
        body: (x) => say(x, 'Пассивная проницательность. Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.'),
    }));
    lie.append(el('span', 'rp-btn-n', `Чутьё на ложь ${s.passive.insight}`), el('span', 'rp-btn-v', 'замечаете без броска'));
    const langs = (s.langs || []).map((id) => LANGS[id] || id);
    const lg = btn('ch-card rp-btn tk-langs', () => ctx.drawer.show({
        title: 'Языки', sub: langs.join(', '),
        body: (x) => say(x, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».'),
    }));
    lg.append(el('span', 'rp-btn-n', 'Языки'), el('span', 'rp-btn-v', langs.join(', ')));
    two.append(lie, lg);
    box.append(two);
    box.append(notesCard(ctx));
}
function notesCard(ctx) {
    var _a, _b;
    const text = ((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b.notes) || '';
    const b = btn('ch-card rp-notes', () => notesSheet(ctx));
    const h = el('div', 'rp-hrow');
    h.append(el('h2', 'ch-h', 'Заметки'), el('span', 'rp-hn', text ? 'дописать' : '+ записать'));
    const body = el('div', 'rp-notes-t' + (text ? '' : ' is-empty'), text || 'Имена, места, обещания, долги');
    b.append(h, body);
    return b;
}
function notesSheet(ctx) {
    ctx.drawer.show({
        title: 'Заметки', sub: 'для себя, по ходу игры',
        body: (box) => {
            var _a, _b;
            const ta = (el('textarea', 'tk-ta rp-notes-ta'));
            ta.name = 'notes';
            ta.rows = 10;
            ta.maxLength = 3000;
            ta.placeholder = 'Кого встретили, что обещали, кому должны, что сказал мастер';
            ta.value = ((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b.notes) || '';
            const out = el('p', 'drawer-foot');
            const save = btn('go', () => {
                var _a, _b;
                if ((((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b.notes) || '') === ta.value.trim()) {
                    out.textContent = 'Нечего записывать: всё как было.';
                    return;
                }
                const r = ctx.play({ t: 'who.about', k: 'notes', v: ta.value });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                out.textContent = 'Записано.';
                ctx.redraw();
            });
            save.textContent = 'Сохранить';
            box.append(ta, save, out);
        },
    });
}
export function aboutSheet(ctx) {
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
