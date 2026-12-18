// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/talk.js
import { LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../../texts/ru/races/index.js';
import { el, btn, say, sayMarked, vals } from './parts.js';
import { onName } from '../desc.js';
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
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const s = ctx.sheet;
    const hero = ctx.hero;
    const box = el('div', 'talk role');
    pane.append(box);
    const race = (_b = (_a = ctx.rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = hero.build) === null || _c === void 0 ? void 0 : _c.race);
    const bg = (_e = (_d = ctx.rules.backgrounds) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, (_f = hero.build) === null || _f === void 0 ? void 0 : _f.bg);
    const origin = el('section', 'ch-card rp-origin');
    origin.append(el('h2', 'ch-h', 'Откуда я'));
    for (const [n, t] of ([[race === null || race === void 0 ? void 0 : race.n, raceTexts[(_g = hero.build) === null || _g === void 0 ? void 0 : _g.race]], [bg === null || bg === void 0 ? void 0 : bg.n, backgroundTexts[(_h = hero.build) === null || _h === void 0 ? void 0 : _h.bg]]])) {
        if (!n || !(t === null || t === void 0 ? void 0 : t.s))
            continue;
        const b = btn('ch-pr rp-or', () => ctx.drawer.show({ title: n, body: (x) => sayMarked(x, t.f || t.s) }));
        b.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v', t.s));
        origin.append(b);
    }
    if (origin.childElementCount > 1)
        box.append(origin);
    const al = (_j = hero.who) === null || _j === void 0 ? void 0 : _j.align;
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
        r.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v' + (((_k = who.about) === null || _k === void 0 ? void 0 : _k[k]) ? '' : ' is-empty'), ((_l = who.about) === null || _l === void 0 ? void 0 : _l[k]) || 'впишите'));
        about.append(r);
    }
    box.append(about);
    const langs = (s.langs || []).map((id) => LANGS[id] || id);
    const lg = btn('ch-card rp-btn tk-langs', (e) => {
        if (onName(e))
            return;
        ctx.drawer.show({
            title: 'Языки', sub: langs.join(', '),
            body: (x) => say(x, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».'),
        });
    });
    lg.append(el('span', 'rp-btn-n', 'Языки'), vals('rp-btn-v', langs, 'нет'));
    box.append(lg);
    box.append(notesCard(ctx));
}
const OLD_CAT = 'Заметки';
const OLD_N = 'Прежние заметки';
export function noteGroups(hero) {
    var _a, _b, _c;
    const by = new Map();
    for (const x of ((_a = hero.who) === null || _a === void 0 ? void 0 : _a.notes) || []) {
        if (!by.has(x.cat))
            by.set(x.cat, []);
        (by.get(x.cat)).push(x);
    }
    const old = (_c = (_b = hero.who) === null || _b === void 0 ? void 0 : _b.about) === null || _c === void 0 ? void 0 : _c.notes;
    if (old) {
        if (!by.has(OLD_CAT))
            by.set(OLD_CAT, []);
        (by.get(OLD_CAT)).unshift({ id: '', cat: OLD_CAT, n: OLD_N, t: old, old: true });
    }
    return [...by].map(([cat, list]) => ({ cat, list }));
}
function notesCard(ctx) {
    const card = el('section', 'ch-card rp-notes');
    const h = el('div', 'rp-hrow');
    const add = btn('rp-add', () => noteEdit(ctx, null, ''));
    add.textContent = '+ Запись';
    h.append(el('h2', 'ch-h', 'Мои записи'), add);
    card.append(h);
    const list = el('div', 'rp-cats');
    const groups = noteGroups(ctx.hero);
    if (!groups.length) {
        const empty = btn('rp-empty', () => noteEdit(ctx, null, ''));
        empty.append(el('b', '', '+ Новая запись'), el('span', '', 'Придумайте категорию (Люди, Места, Обещания…), дайте записи название и впишите текст. Здесь она встанет плиткой, а по нажатию откроется целиком.'));
        list.append(empty);
    }
    for (const g of groups) {
        const sec = el('section', 'rp-cat');
        sec.dataset.cat = g.cat;
        const ch = el('div', 'rp-cat-h');
        const plus = btn('rp-cat-add', () => noteEdit(ctx, null, g.cat));
        plus.setAttribute('aria-label', `Новая запись в категорию «${g.cat}»`);
        plus.textContent = '+';
        ch.append(el('h3', 'rp-cat-n', g.cat), el('span', 'rp-cat-c', `${g.list.length}`), plus);
        const tiles = el('div', 'rp-tiles');
        for (const x of g.list) {
            const t = btn('rp-tile', () => noteView(ctx, x));
            t.dataset.note = x.id || 'old';
            t.append(el('b', 'rp-tile-n', x.n));
            tiles.append(t);
        }
        sec.append(ch, tiles);
        list.append(sec);
    }
    card.append(list);
    return card;
}
function plain(box, text) {
    const p = el('p', 'drawer-text rp-note-t', text);
    box.append(p);
}
function noteView(ctx, x) {
    ctx.drawer.show({
        title: x.n, sub: x.cat,
        body: (box) => {
            if (x.t)
                plain(box, x.t);
            else
                box.append(el('p', 'drawer-text rp-note-t is-empty', 'Текст пока не вписан.'));
            if (x.old)
                box.append(el('p', 'drawer-foot', 'Это ваши заметки из прежнего поля. Нажмите «Изменить», чтобы дать им своё название и категорию.'));
            const row = el('div', 'rp-acts');
            const edit = btn('go', () => noteEdit(ctx, x, x.cat, true));
            edit.textContent = 'Изменить';
            const out = el('p', 'drawer-foot');
            const del = btn('go rp-del', () => {
                if (!del.classList.contains('is-ask')) {
                    del.classList.add('is-ask');
                    del.textContent = 'Точно удалить';
                    out.textContent = 'Нажмите ещё раз, чтобы удалить запись. Передумали — просто закройте.';
                    return;
                }
                const r = x.old ? ctx.play({ t: 'who.about', k: 'notes', v: '' }) : ctx.play({ t: 'note.del', id: x.id });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.drawer.hide();
                ctx.redraw();
            });
            del.textContent = 'Удалить';
            row.append(edit, del);
            box.append(row, out);
        },
    });
}
function noteEdit(ctx, x, cat, over = false) {
    const spec = {
        title: x && !x.old ? 'Изменить запись' : 'Новая запись', sub: 'категория, название, текст',
        body: (box) => {
            var _a;
            const cats = [...new Set([...(((_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.notes) || []).map((y) => y.cat), ...(cat ? [cat] : [])])];
            const form = el('div', 'tk-form rp-form');
            const lc = el('label', 'tk-field');
            lc.append(el('span', 'tk-field-n', 'Категория'));
            const chips = el('div', 'ft-types rp-cat-chips');
            const ci = (el('input', 'tk-ta rp-in'));
            ci.name = 'cat';
            ci.maxLength = 40;
            ci.placeholder = cats.length ? 'или новая: например, Места' : 'например: Люди, Места, Обещания';
            ci.value = cat;
            const mark = () => chips.querySelectorAll('.ft-chip').forEach((c) => {
                const on = (c).dataset.cat === ci.value.trim();
                c.classList.toggle('is-on', on);
                c.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            for (const c of cats) {
                const b = btn('ft-chip', () => { ci.value = c; mark(); });
                b.dataset.cat = c;
                b.textContent = c;
                chips.append(b);
            }
            ci.addEventListener('input', mark);
            mark();
            if (cats.length)
                lc.append(chips);
            lc.append(ci);
            const ln = el('label', 'tk-field');
            ln.append(el('span', 'tk-field-n', 'Название'));
            const ni = (el('input', 'tk-ta rp-in'));
            ni.name = 'n';
            ni.maxLength = 80;
            ni.placeholder = 'Трактирщик Орм';
            ni.value = (x === null || x === void 0 ? void 0 : x.old) ? '' : (x === null || x === void 0 ? void 0 : x.n) || '';
            ln.append(ni);
            const lt = el('label', 'tk-field');
            lt.append(el('span', 'tk-field-n', 'Текст'));
            const ta = (el('textarea', 'tk-ta rp-notes-ta'));
            ta.name = 'text';
            ta.rows = 8;
            ta.maxLength = 3000;
            ta.placeholder = 'Что важно помнить: кто он, что обещали, что сказал мастер';
            ta.value = (x === null || x === void 0 ? void 0 : x.t) || '';
            lt.append(ta);
            form.append(lc, ln, lt);
            const out = el('p', 'drawer-foot');
            const save = btn('go', () => {
                var _a, _b, _c, _d, _e;
                const cmd = { t: 'note.set', cat: ci.value, n: ni.value, text: ta.value, ...((x === null || x === void 0 ? void 0 : x.id) ? { id: x.id } : {}), ...((x === null || x === void 0 ? void 0 : x.old) ? { old: true } : {}) };
                const r = ctx.play(cmd);
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                const id = (_d = (_c = (_b = (_a = r.events) === null || _a === void 0 ? void 0 : _a.find) === null || _b === void 0 ? void 0 : _b.call(_a, (e) => e.t === 'note.set')) === null || _c === void 0 ? void 0 : _c.id) !== null && _d !== void 0 ? _d : x === null || x === void 0 ? void 0 : x.id;
                const now = (((_e = ctx.hero.who) === null || _e === void 0 ? void 0 : _e.notes) || []).find((y) => y.id === id);
                if (over)
                    ctx.drawer.back();
                if (now)
                    noteView(ctx, now);
                else
                    ctx.drawer.hide();
            });
            save.textContent = 'Сохранить';
            box.append(form, save, out);
        },
    };
    if (over)
        ctx.drawer.push(spec);
    else
        ctx.drawer.show(spec);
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
