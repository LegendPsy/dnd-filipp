// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home.js
import { currentSkin } from './skin.js';
import { listLocal, readLocal } from '../store/local.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId } from './samples.js';
import { classGlyph } from './class-signs.js';
import { askFresh } from '../shell/fresh.js';
export const DRAFT_KEY = 'app-create-draft';
export const CLASS_N = {
    artificer: 'Изобретатель', barbarian: 'Варвар', bard: 'Бард', cleric: 'Жрец', druid: 'Друид', fighter: 'Воин',
    monk: 'Монах', paladin: 'Паладин', ranger: 'Следопыт', rogue: 'Плут', sorcerer: 'Чародей', warlock: 'Колдун',
    wizard: 'Волшебник',
};
export function codeFrom(text) {
    const t = String(text || '').trim();
    const m = t.match(/[?&#]h=([0-9a-f]{32})(?![0-9a-f])/i);
    if (m)
        return m[1].toLowerCase();
    const bare = t.replace(/[\s\-–—_.]/g, '');
    return /^[0-9a-f]{32}$/i.test(bare) ? bare.toLowerCase() : null;
}
export function heroLine(hero) {
    var _a;
    const lv = Array.isArray((_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.lv) ? hero.build.lv : [];
    if (!lv.length)
        return '';
    const by = new Map();
    for (const l of lv)
        by.set(l === null || l === void 0 ? void 0 : l.cls, (by.get(l === null || l === void 0 ? void 0 : l.cls) || 0) + 1);
    const name = (c) => (CLASS_N)[c] || c;
    const cls = by.size === 1 ? name([...by.keys()][0]) : [...by].map(([c, n]) => `${name(c)} ${n}`).join(', ');
    return `${lv.length} уровень · ${cls}`;
}
export function mainClass(hero) {
    var _a, _b;
    const lv = Array.isArray((_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.lv) ? hero.build.lv : [];
    const by = new Map();
    for (const l of lv)
        by.set(l === null || l === void 0 ? void 0 : l.cls, (by.get(l === null || l === void 0 ? void 0 : l.cls) || 0) + 1);
    return ((_b = [...by].sort((x, y) => y[1] - x[1])[0]) === null || _b === void 0 ? void 0 : _b[0]) || '';
}
export function mountHome(root, ctx) {
    root.replaceChildren();
    root.classList.remove('is-sheet');
    enablePress(document);
    const kv = ctx.kv || globalThis.localStorage;
    const panel = document.createElement('section');
    panel.className = 'panel ' + (currentSkin() === 'diary' ? 'home-diary' : 'home-glass');
    panel.dataset.body = 'panel';
    const col = document.createElement('div');
    col.className = 'home';
    const emblem = document.createElement('button');
    emblem.type = 'button';
    emblem.className = 'emblem';
    emblem.setAttribute('aria-label', 'Лист героя');
    let draft = false;
    try {
        draft = !!(kv === null || kv === void 0 ? void 0 : kv.getItem(DRAFT_KEY));
    }
    catch (_a) { }
    const title = document.createElement('h1');
    title.className = 'home-title';
    title.textContent = 'Дневник героев';
    col.append(title, emblem);
    if (ctx.note) {
        const n = document.createElement('p');
        n.className = 'home-note';
        n.textContent = ctx.note;
        col.append(n);
    }
    const make = link('home-go' + (draft ? '' : ' is-new'), draft ? 'Продолжить создание героя' : 'Создать героя', '?make=1');
    col.append(make);
    const shelf = readyShelf(root, ctx, kv);
    const ready = document.createElement('button');
    ready.type = 'button';
    ready.className = 'home-ready';
    ready.dataset.press = '';
    ready.setAttribute('aria-haspopup', 'dialog');
    const rt = document.createElement('span');
    rt.textContent = 'Готовые герои';
    const cnt = document.createElement('span');
    cnt.className = 'home-ready-n';
    cnt.textContent = String(shelf.count);
    ready.append(rt, cnt);
    ready.setAttribute('aria-label', `Готовые герои: ${shelf.count}`);
    ready.addEventListener('click', () => shelf.open(true));
    col.append(ready);
    col.append(freshRow());
    const version = document.createElement('div');
    version.className = 'version';
    version.textContent = 'сборка ' + ctx.version;
    panel.append(col, version, shelf.el);
    root.append(panel);
    if (ctx.code || ctx.shelf)
        shelf.open(false);
}
function freshRow() {
    const row = document.createElement('div');
    row.className = 'home-fresh';
    const text = document.createElement('p');
    text.className = 'home-fresh-t';
    text.setAttribute('aria-live', 'polite');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'home-fresh-b';
    btn.dataset.press = '';
    btn.textContent = 'Обновить';
    row.append(text, btn);
    const show = (s) => {
        row.dataset.state = s.state;
        text.textContent = s.text;
        btn.disabled = s.state === 'checking' || s.state === 'old';
        btn.textContent = s.state === 'fresh' ? 'Проверить ещё раз' : 'Обновить';
    };
    const run = () => { askFresh(show).catch(() => show({ state: 'offline', text: 'Не вышло проверить. Нажмите «Обновить» ещё раз.' })); };
    btn.addEventListener('click', run);
    run();
    return row;
}
function link(cls, text, href) {
    const a = document.createElement('a');
    a.className = cls;
    a.textContent = text;
    a.href = href;
    a.dataset.press = '';
    return a;
}
function medal(face, cls, name) {
    const pic = document.createElement('span');
    pic.className = 'home-pic';
    if (typeof face === 'string' && face) {
        const img = document.createElement('img');
        img.src = face;
        img.alt = '';
        pic.append(img);
    }
    else if (classGlyph(cls)) {
        pic.classList.add('is-sign');
        pic.innerHTML = classGlyph(cls);
    }
    else
        pic.textContent = name.trim().charAt(0).toUpperCase();
    return pic;
}
function heroRow(o) {
    const row = document.createElement('div');
    row.className = 'home-row' + (o.test ? ' is-test' : '');
    const a = link('home-hero', '', o.href);
    a.setAttribute('aria-label', [o.name, o.line].filter(Boolean).join(', '));
    const txt = document.createElement('span');
    txt.className = 'home-txt';
    const n = document.createElement('span');
    n.className = 'home-name';
    n.textContent = o.name;
    txt.append(n);
    if (o.line) {
        const sub = document.createElement('span');
        sub.className = 'home-sub';
        sub.textContent = o.line;
        txt.append(sub);
    }
    a.append(medal(o.face, o.cls, o.name), txt);
    row.append(a);
    if (o.del) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'home-del';
        del.setAttribute('aria-label', `Удалить героя ${o.name}`.trim());
        del.dataset.press = '';
        let armed = false;
        const go = o.del;
        del.addEventListener('click', async () => {
            if (!armed) {
                armed = true;
                row.classList.add('is-armed');
                del.textContent = 'Удалить?';
                return;
            }
            del.disabled = true;
            await go();
        });
        row.append(del);
    }
    return row;
}
function part(text) {
    const h = document.createElement('h3');
    h.className = 'home-part';
    h.textContent = text;
    return h;
}
function readyShelf(root, ctx, kv) {
    const wrap = document.createElement('div');
    wrap.className = 'home-shelf';
    wrap.hidden = true;
    const dim = document.createElement('div');
    dim.className = 'home-shelf-dim';
    const box = document.createElement('div');
    box.className = 'home-shelf-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Готовые герои');
    const head = document.createElement('div');
    head.className = 'home-shelf-head';
    const grab = document.createElement('span');
    grab.className = 'home-shelf-grab';
    grab.setAttribute('aria-hidden', 'true');
    const t = document.createElement('h2');
    t.className = 'home-shelf-t';
    t.textContent = 'Готовые герои';
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'home-shelf-x';
    x.dataset.press = '';
    x.setAttribute('aria-label', 'Закрыть');
    x.textContent = '✕';
    head.append(grab, t, x);
    const body = document.createElement('div');
    body.className = 'home-shelf-body';
    const del = (id) => async () => {
        const [{ deleteHero }, { makeCloud }] = await Promise.all([import('../store/session.js'), import('../store/cloud.js')]);
        await deleteHero(id, { kv: (kv), tab: sessionStorage, cloud: makeCloud() });
        mountHome(root, { ...ctx, code: undefined, note: undefined, shelf: true });
    };
    const saved = (h, test) => {
        var _a, _b, _c;
        const hero = (_a = readLocal((kv), h.id)) === null || _a === void 0 ? void 0 : _a.hero;
        return heroRow({
            href: '?h=' + encodeURIComponent(h.id), name: h.name || ((_b = hero === null || hero === void 0 ? void 0 : hero.who) === null || _b === void 0 ? void 0 : _b.name) || 'Герой без имени', line: heroLine(hero),
            face: (_c = hero === null || hero === void 0 ? void 0 : hero.who) === null || _c === void 0 ? void 0 : _c.portrait, cls: mainClass(hero), test, del: del(h.id),
        });
    };
    const heroes = kv ? listLocal((kv)) : [];
    const copies = new Set(kv ? Object.keys(SAMPLES).map((k) => sampleId(k, kv)).filter(Boolean) : []);
    const mine = heroes.filter((h) => !copies.has(h.id));
    const tests = Object.entries(SAMPLES);
    if (mine.length) {
        body.append(part('Мои герои'));
        for (const h of mine)
            body.append(saved(h));
    }
    else {
        const p = document.createElement('p');
        p.className = 'home-shelf-empty';
        p.textContent = 'Своих героев на этом телефоне пока нет: создайте героя или откройте его по коду.';
        body.append(part('Мои герои'), p);
    }
    if (tests.length && kv) {
        body.append(part('Тестовые'));
        for (const [k, s] of tests) {
            const id = sampleId(k, kv);
            const h = id && heroes.find((x) => x.id === id);
            body.append(h ? saved(h, true) : heroRow({ href: '?sample=' + k, name: s.name, line: s.line, cls: s.cls, test: true }));
        }
    }
    body.append(openBox(ctx.code));
    box.append(head, body);
    wrap.append(dim, box);
    const close = () => {
        wrap.classList.remove('is-open');
        const done = () => {
            if (!wrap.classList.contains('is-open'))
                wrap.hidden = true;
        };
        box.addEventListener('transitionend', done, { once: true });
        setTimeout(done, 400);
    };
    x.addEventListener('click', close);
    dim.addEventListener('click', close);
    wrap.addEventListener('keydown', (e) => {
        if (e.key === 'Escape')
            close();
    });
    let y0 = -1;
    head.addEventListener('touchstart', (e) => {
        y0 = e.touches[0].clientY;
    }, { passive: true });
    head.addEventListener('touchmove', (e) => {
        if (y0 < 0)
            return;
        const dy = Math.max(0, e.touches[0].clientY - y0);
        box.style.transition = 'none';
        box.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    head.addEventListener('touchend', (e) => {
        if (y0 < 0)
            return;
        const dy = e.changedTouches[0].clientY - y0;
        y0 = -1;
        box.style.transition = '';
        box.style.transform = '';
        if (dy > 70)
            close();
    });
    return {
        el: wrap,
        count: mine.length + (kv ? tests.length : 0),
        open: (slide) => {
            wrap.hidden = false;
            if (!slide) {
                wrap.classList.add('is-open', 'no-slide');
                requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove('no-slide')));
                return;
            }
            void box.offsetHeight;
            wrap.classList.add('is-open');
        },
    };
}
function openBox(code) {
    const box = document.createElement('div');
    box.className = 'home-open';
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'home-open-go';
    go.dataset.press = '';
    go.textContent = 'Открыть героя по ссылке или коду';
    const form = document.createElement('form');
    form.className = 'home-open-form';
    const label = document.createElement('label');
    label.className = 'home-open-l';
    label.textContent = 'Ссылка или код героя из «Настроек» на другом телефоне';
    const input = document.createElement('input');
    input.className = 'home-open-in';
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.placeholder = 'Вставьте сюда';
    label.append(input);
    const hint = document.createElement('p');
    hint.className = 'home-open-hint';
    const ok = document.createElement('button');
    ok.type = 'submit';
    ok.className = 'home-open-ok';
    ok.dataset.press = '';
    ok.textContent = 'Открыть героя';
    form.append(label, hint, ok);
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = codeFrom(input.value);
        if (!id) {
            hint.textContent = input.value.trim()
                ? 'Код героя — 32 знака: цифры и буквы от a до f. Сверьте с кодом на другом телефоне или вставьте ссылку целиком.'
                : 'Вставьте ссылку на героя или наберите его код.';
            input.focus();
            return;
        }
        location.assign('?h=' + id);
    });
    const unfold = () => {
        go.hidden = true;
        form.hidden = false;
    };
    go.addEventListener('click', () => {
        unfold();
        input.focus();
    });
    if (code) {
        input.value = code;
        unfold();
    }
    else
        form.hidden = true;
    box.append(go, form);
    return box;
}
