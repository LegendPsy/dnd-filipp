// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/talk2.js
import { LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../../texts/ru/races/index.js';
import { el, btn, say } from './parts.js';
import { modeSwitch, modeShow } from '../modes.js';
import { softBtn } from '../kit.js';
import { ALIGN_WHY, noteGroups, noteView } from './talk.js';
import { strip, edgeMelt } from './character2.js';
import { openPinned } from './fight.js';
import { magicOf, featSheet } from '../magic.js';
import { featSrc, fitCells } from '../magic2.js';
import { tileOf, tileEl } from '../tile.js';
import { markPlace } from '../place.js';
import { raceOf } from '../origin.js';
const WAY_ASK = {
    traits: ['По чему вас узнают за пять минут разговора: привычка, словечко, манера?', 'Что вы делаете, когда страшно или неловко?'],
    ideals: ['Во что вы верите так, что не отступите?', 'Ради чего рискнёте собой, а ради чего ни за что?'],
    bonds: ['Кто или что вам дороже всего?', 'Кому вы должны, и кто должен вам?'],
    flaws: ['На чём вас легко поймать: страх, жадность, гордость?', 'О чём вы не расскажете даже друзьям?'],
};
const CATS = ['Люди', 'Места', 'Обещания', 'Слухи'];
const FIND_FROM = 8;
const NAME_FROM_TEXT = 40;
export function mountTalk2(pane, ctx) {
    var _a;
    const root = el('div', 'p2 rl');
    const top = el('div', 'p2-top rl-top');
    root.append(top);
    pane.append(root);
    const who = whoStrip(ctx);
    if (who)
        top.append(who);
    const ways = el('div', 'rl-ways');
    for (const k of Object.keys(ABOUT))
        ways.append(wayCell(ctx, k));
    top.append(ways, langStrip(ctx));
    const help = helpTiles(ctx);
    if (help)
        top.append(help);
    const melt = edgeMelt(top);
    const notes = notesPart(ctx, () => { melt(); });
    top.append(notes);
    root.append(navRow(ctx, top, notes));
    if (help)
        fitCells(help);
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (help === null || help === void 0 ? void 0 : help.isConnected)
        fitCells(help); });
    top.scrollTop = ctx.ui.roleAt || 0;
    top.addEventListener('scroll', () => { ctx.ui.roleAt = top.scrollTop; }, { passive: true });
    showFresh(ctx, top);
}
function tale(box, text) {
    for (const t of text.split('\n')) {
        const p = el('p', 'drawer-text rp-note-t', t);
        p.dataset.mk = '1';
        box.append(p);
    }
}
function whoStrip(ctx) {
    var _a, _b, _c, _d, _e, _f, _g;
    const b = ctx.hero.build || {};
    const race = (_b = (_a = ctx.rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, b.race);
    const sub = (_c = race === null || race === void 0 ? void 0 : race.subs) === null || _c === void 0 ? void 0 : _c.find((x) => x.id === b.sub);
    const bg = (_e = (_d = ctx.rules.backgrounds) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, b.bg);
    const al = (_f = ctx.hero.who) === null || _f === void 0 ? void 0 : _f.align;
    const parts = [];
    const textOf = (t) => (t === null || t === void 0 ? void 0 : t.f) || (t === null || t === void 0 ? void 0 : t.s) || '';
    if (race)
        parts.push({ k: 'race', n: ((_g = raceOf(ctx.rules, b)) === null || _g === void 0 ? void 0 : _g.n) || race.n, texts: [textOf(raceTexts[b.race]), sub ? textOf(raceTexts[`${b.race}/${b.sub}`]) : ''] });
    if (bg)
        parts.push({ k: 'bg', n: bg.n, texts: [textOf(backgroundTexts[b.bg])] });
    if (al && ALIGN_WHY[al])
        parts.push({ k: 'align', n: ALIGNMENTS[al], texts: [`${ALIGN_WHY[al]}\nМировоззрение подсказывает, как герой обычно поступает. Это не запрет: можно сыграть иначе, если есть причина.`] });
    if (!parts.length)
        return null;
    const { b: node, tags } = strip('rl-who', 'Кто я', () => ctx.drawer.show({
        title: 'Кто я', sub: 'происхождение, прошлое, взгляды',
        body: (box) => {
            for (const p of parts) {
                box.append(el('h3', 'rest-h', p.n));
                for (const t of p.texts.filter(Boolean))
                    tale(box, t);
            }
        },
    }));
    for (const p of parts) {
        const t = el('span', 'val p2-tag', p.n);
        t.dataset.who = p.k;
        tags.append(t);
    }
    return node;
}
function langStrip(ctx) {
    const langs = (ctx.sheet.langs || []).map((id) => LANGS[id] || id);
    const { b, tags } = strip('rl-langs', ctx.sheet.shows.voice ? 'Языки' : 'Языки: понимаете, но в облике не говорите', () => ctx.drawer.show({
        title: 'Языки', sub: langs.join(', '),
        body: (x) => say(x, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».'),
    }));
    for (const n of langs)
        tags.append(el('span', 'val p2-tag', n));
    if (!langs.length)
        tags.append(el('span', 'val-none', 'нет'));
    return b;
}
function wayCell(ctx, k) {
    var _a, _b;
    const v = ((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b[k]) || '';
    const b = btn('p2-strip rl-way' + (v ? '' : ' is-empty'), () => (v ? wayRead(ctx, k) : ctx.drawer.show(wayForm(ctx, k))));
    b.dataset.about = k;
    const t = el('span', 'rl-way-t', v || '+ вписать');
    b.append(el('span', 'p2-sl', ABOUT[k]), t);
    return b;
}
function wayRead(ctx, k) {
    ctx.drawer.show({
        title: ABOUT[k], sub: 'характер',
        body: (box) => {
            var _a, _b;
            tale(box, ((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b[k]) || '');
            const row = el('div', 'rp-acts rl-acts');
            const edit = btn('go', () => ctx.drawer.push(wayForm(ctx, k)));
            edit.textContent = 'Изменить';
            row.append(edit);
            box.append(row);
        },
    });
}
function wayForm(ctx, k) {
    var _a, _b;
    const was = ((_b = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.about) === null || _b === void 0 ? void 0 : _b[k]) || '';
    return {
        title: ABOUT[k], sub: 'своими словами',
        body: (box) => {
            const ask = el('ul', 'rl-ask');
            for (const q of WAY_ASK[k] || [])
                ask.append(el('li', '', q));
            const ta = (el('textarea', 'tk-ta rl-ta'));
            ta.name = k;
            ta.rows = 5;
            ta.maxLength = 600;
            ta.setAttribute('aria-label', ABOUT[k]);
            const form = el('div', 'tk-form');
            form.append(ta);
            const out = el('p', 'drawer-foot');
            const draft = keepDraft(ctx, 'about.' + k, form, { text: was }, () => ({ text: ta.value }), (d) => { ta.value = d.text; });
            const save = btn('go', () => {
                if (ta.value.trim() !== was) {
                    const r = ctx.play({ t: 'who.about', k, v: ta.value });
                    if (r.no) {
                        out.textContent = r.no.n;
                        return;
                    }
                }
                draft.drop();
                ctx.drawer.hide();
                ctx.redraw();
            });
            save.textContent = 'Сохранить';
            box.append(ask, form, save, out);
        },
    };
}
function keepDraft(ctx, key, form, was, read, write) {
    var _a;
    const all = ((_a = ctx.ui).drafts || (_a.drafts = {}));
    const same = (a, b) => Object.keys(b).every((k) => (a[k] || '').trim() === (b[k] || '').trim());
    const drop = () => { delete all[key]; };
    const keep = () => { const d = read(); if (same(d, was))
        drop();
    else
        all[key] = d; };
    write(all[key] || was);
    if (all[key]) {
        const line = el('p', 'rl-draft');
        const anew = btn('rl-anew', () => { drop(); write(was); line.remove(); });
        anew.textContent = 'Начать заново';
        line.append(el('span', '', 'Здесь то, что вы не сохранили в прошлый раз.'), anew);
        form.prepend(line);
    }
    form.addEventListener('input', keep);
    return { drop, keep };
}
function helpTiles(ctx) {
    var _a, _b;
    const m = magicOf(ctx);
    const talk = new Set((ctx.sheet.feats || []).filter((f) => { var _a; return f.kind === 'bg' || ((_a = f.where) === null || _a === void 0 ? void 0 : _a.includes('talk')); }).map((f) => f.id));
    const tiles = [];
    for (const a of [...m.pools.flatMap((p) => p.acts.map((x) => x.a)), ...m.solo]) {
        if (talk.has((_a = a.src) === null || _a === void 0 ? void 0 : _a.id))
            tiles.push(tileEl(tileOf(ctx, { kind: 'act', act: a }), () => { openPinned(ctx, { k: 'act', id: a.id }); }, { cls: 'm2-act' }));
    }
    for (const f of m.feats) {
        if (!talk.has(f.id))
            continue;
        const src = featSrc(ctx, f, ((_b = m.form) === null || _b === void 0 ? void 0 : _b.n) || '');
        const t = tileEl(tileOf(ctx, { kind: 'feat', f }), () => featSheet(ctx, f), { cls: 'm2-ft is-auto', note: src.n, lit: true });
        t.dataset.alt = src.alt;
        tiles.push(t);
    }
    if (!tiles.length)
        return null;
    const box = el('section', 'rl-help ft-new');
    const grid = markPlace(el('div', 'm2-grid'), 'talk.help');
    grid.append(...tiles);
    box.append(el('h2', 'p2-cap', 'Пригодится вне боя'), grid);
    return box;
}
const flat = (t) => t.toLowerCase().replace(/ё/g, 'е');
export function noteGist(t, q, name = '') {
    const line = t.replace(/\s+/g, ' ').trim();
    const at = q ? flat(line).indexOf(q) : -1;
    if (at < 24) {
        if (!name || !line.startsWith(name))
            return line;
        const rest = line.slice(name.length);
        if (/^[а-яёa-z\d]/i.test(rest))
            return line;
        return rest.replace(/^[\s.,;:!?—-]+/, '');
    }
    const from = line.lastIndexOf(' ', at - 12) + 1;
    return `…${line.slice(from)}`;
}
function notesPart(ctx, changed) {
    const sec = el('section', 'rl-notes');
    sec.append(el('h2', 'm2-h rl-h', 'Записи'));
    const list = el('div', 'rl-cats');
    const groups = noteGroups(ctx.hero);
    const count = groups.reduce((n, g) => n + g.list.length, 0);
    const fill = () => {
        const q = count >= FIND_FROM ? flat((ctx.ui.noteFind || '').trim()) : '';
        list.replaceChildren();
        for (const g of groups) {
            const hit = g.list.filter((x) => !q || flat(`${g.cat}\n${x.n}\n${x.t}`).includes(q));
            if (!hit.length)
                continue;
            const box = el('section', 'rl-cat');
            box.dataset.cat = g.cat;
            const h = el('h3', 'p2-cap rl-cat-h', g.cat);
            h.append(el('i', 'rl-cat-c', String(hit.length)));
            const rows = el('div', 'rl-rows');
            for (const x of hit)
                rows.append(noteRow(ctx, x, q));
            box.append(h, rows);
            list.append(box);
        }
        if (!count)
            list.append(el('p', 'rl-none', 'Пока пусто. Записывайте сюда людей, места и обещания: лист запомнит их вместе с героем.'));
        else if (!list.childElementCount)
            list.append(el('p', 'rl-none', 'Такого в записях нет. Попробуйте другое слово или его начало.'));
    };
    if (count >= FIND_FROM) {
        const find = (el('input', 'bg-find rl-find'));
        find.type = 'search';
        find.placeholder = 'Найти в записях';
        find.setAttribute('aria-label', 'Найти в записях');
        find.value = ctx.ui.noteFind || '';
        find.addEventListener('input', () => {
            if (!sec.style.minHeight)
                sec.style.minHeight = `${sec.offsetHeight}px`;
            ctx.ui.noteFind = find.value;
            if (!find.value.trim())
                sec.style.minHeight = '';
            fill();
            changed();
        });
        sec.append(find);
    }
    fill();
    sec.append(list);
    return sec;
}
function noteRow(ctx, x, q) {
    const b = btn('rl-row' + (ctx.ui.noteFresh && ctx.ui.noteFresh === x.id ? ' is-fresh' : ''), () => noteView(ctx, x, () => ctx.drawer.push(noteForm(ctx, x))));
    b.dataset.note = x.id || 'old';
    b.append(el('b', 'rl-row-n', x.n));
    const g = noteGist(x.t || '', q, x.n);
    if (g)
        b.append(el('span', 'rl-row-t', g));
    return b;
}
function showFresh(ctx, top) {
    if (!ctx.ui.noteFresh)
        return;
    delete ctx.ui.noteFresh;
    const row = (top.querySelector('.rl-row.is-fresh'));
    if (!row)
        return;
    const a = row.getBoundingClientRect(), b = top.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom - 30)
        top.scrollTop += a.top - b.top - (b.height - a.height) / 2;
}
export function nameFromText(text) {
    const line = text.trim().split('\n')[0].replace(/\s+/g, ' ').trim().split(/(?<=[^\s.]{3}[.!?])\s/)[0];
    if (line.length <= NAME_FROM_TEXT)
        return line.replace(/[.,;:]$/, '');
    const cut = line.slice(0, NAME_FROM_TEXT + 1);
    const at = cut.lastIndexOf(' ');
    return (at > 12 ? cut.slice(0, at).replace(/(\s(?:[а-яё]{1,2}|для|без|под|над|при|про|или|что|как|его|нас|нам|вам|вас))+$/i, '') : cut.slice(0, NAME_FROM_TEXT)).replace(/[\s.,;:—-]+$/, '').trim();
}
function noteForm(ctx, x) {
    return {
        title: x && !x.old ? 'Изменить запись' : 'Новая запись',
        body: (box) => {
            var _a, _b;
            const mine = (((_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.notes) || []);
            const own = [...new Set([...mine.map((y) => y.cat), ...((x === null || x === void 0 ? void 0 : x.old) ? [] : x ? [x.cat] : [])])];
            const cats = [...own, ...CATS.filter((c) => !own.includes(c))];
            const first = (!(x === null || x === void 0 ? void 0 : x.old) && (x === null || x === void 0 ? void 0 : x.cat)) || ctx.ui.noteCat || ((_b = mine[mine.length - 1]) === null || _b === void 0 ? void 0 : _b.cat) || CATS[0];
            const form = el('div', 'tk-form rp-form rl-form');
            const ni = (el('input', 'tk-ta rp-in'));
            ni.name = 'n';
            ni.maxLength = 80;
            ni.placeholder = 'Трактирщик Орм';
            const ta = (el('textarea', 'tk-ta rl-ta'));
            ta.name = 'text';
            ta.rows = 5;
            ta.maxLength = 3000;
            ta.placeholder = 'Кто это, что обещали, что сказал мастер';
            let cat = first;
            const chips = el('div', 'rp-cat-chips');
            const ci = (el('input', 'tk-ta rp-in'));
            ci.name = 'cat';
            ci.maxLength = 40;
            ci.placeholder = 'Например: Задания';
            ci.setAttribute('aria-label', 'Своя категория');
            const paint = () => {
                ci.hidden = cat !== '';
                for (const c of (chips.querySelectorAll('.ft-chip'))) {
                    const on = c.dataset.cat === cat;
                    c.classList.toggle('is-on', on);
                    c.setAttribute('aria-pressed', String(on));
                }
            };
            for (const c of [...cats, '']) {
                const b = btn('ft-chip', () => { cat = c; paint(); draft.keep(); });
                b.dataset.cat = c;
                b.textContent = c || 'Своя…';
                chips.append(b);
            }
            const field = (n, nodes, tag = 'label') => { const f = el(tag, 'tk-field'); f.append(el('span', 'tk-field-n', n), ...nodes); return f; };
            form.append(field('Название (можно не писать)', [ni]), field('Текст', [ta]), field('Куда положить', [chips, ci], 'div'));
            const draft = keepDraft(ctx, 'note.' + (x ? x.id || 'old' : 'new'), form, { n: (x === null || x === void 0 ? void 0 : x.old) ? '' : (x === null || x === void 0 ? void 0 : x.n) || '', text: (x === null || x === void 0 ? void 0 : x.t) || '', cat: first, own: '' }, () => ({ n: ni.value, text: ta.value, cat, own: ci.value }), (d) => { ni.value = d.n; ta.value = d.text; cat = d.cat; ci.value = d.own; paint(); });
            const out = el('p', 'drawer-foot');
            const save = btn('go', () => {
                var _a, _b, _c, _d;
                const n = ni.value.trim() || nameFromText(ta.value);
                const c = (cat || ci.value).trim();
                if (!n) {
                    out.textContent = 'Напишите название или текст.';
                    return;
                }
                if (!c) {
                    out.textContent = 'Напишите свою категорию или нажмите готовую.';
                    return;
                }
                const r = ctx.play({ t: 'note.set', cat: c, n, text: ta.value, ...((x === null || x === void 0 ? void 0 : x.id) ? { id: x.id } : {}), ...((x === null || x === void 0 ? void 0 : x.old) ? { old: true } : {}) });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                draft.drop();
                ctx.ui.noteCat = c;
                ctx.ui.noteFind = '';
                ctx.ui.noteFresh = (_d = (_c = (_b = (_a = r.events) === null || _a === void 0 ? void 0 : _a.find) === null || _b === void 0 ? void 0 : _b.call(_a, (e) => e.t === 'note.set')) === null || _c === void 0 ? void 0 : _c.id) !== null && _d !== void 0 ? _d : x === null || x === void 0 ? void 0 : x.id;
                ctx.drawer.hide();
                ctx.redraw();
            });
            save.textContent = 'Сохранить';
            box.append(form, save, out);
        },
    };
}
function navRow(ctx, top, notes) {
    var _a;
    const row = el('div', 'rl-nav');
    const count = notes.querySelectorAll('.rl-row').length;
    const total = noteGroups(ctx.hero).reduce((n, g) => n + g.list.length, 0) || count;
    const calm = () => { var _a; return !!((_a = globalThis.matchMedia) === null || _a === void 0 ? void 0 : _a.call(globalThis, '(prefers-reduced-motion: reduce)').matches); };
    const at = () => notes.getBoundingClientRect().top - top.getBoundingClientRect().top + top.scrollTop;
    const roll = (y) => top.scrollTo({ top: y, behavior: calm() ? 'auto' : 'smooth' });
    let aim = '';
    const seg = modeSwitch([{ v: 'role', n: 'Роль' }, { v: 'notes', n: total ? `Записи ${total}` : 'Записи' }], 'role', (v) => { aim = v; roll(v === 'notes' ? at() : 0); }, { label: 'Что видно на листе', hide: true, key: 'talk' });
    row.append(seg, softBtn('+ Запись', () => ctx.drawer.show(noteForm(ctx, null)), 'rl-add'));
    const seeking = () => !!notes.querySelector('.rl-find') && !!ctx.ui.noteFind;
    const spy = () => {
        const room = top.scrollHeight - top.clientHeight;
        if (!seeking())
            seg.hidden = room <= 2;
        const on = top.scrollTop > 2 && (at() - top.scrollTop < top.clientHeight * 0.4 || top.scrollTop >= room - 2);
        const now = on ? 'notes' : 'role';
        if (aim && aim !== now)
            return;
        aim = '';
        modeShow(seg, now);
    };
    top.addEventListener('scroll', spy, { passive: true });
    for (const e of ['touchstart', 'wheel'])
        top.addEventListener(e, () => { aim = ''; }, { passive: true });
    if (typeof ResizeObserver === 'function')
        new ResizeObserver(() => { if (top.isConnected)
            spy(); }).observe(top);
    requestAnimationFrame(spy);
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => requestAnimationFrame(spy));
    return row;
}
