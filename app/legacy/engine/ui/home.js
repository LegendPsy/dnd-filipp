// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home.js
import './skin.js';
import { listLocal, readLocal } from '../store/local.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId, sampleGone, hideSample } from './samples.js';
import { classGlyph } from './class-signs.js';
import { askFresh } from '../shell/fresh.js';
import { goldLink, goldBtn, softBtn, closeBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow, facePic } from './rows.js';
import { textField } from './fields.js';
import { sureAsk } from './ask-box.js';
import { wideOf } from './wide-mode.js';
import { showCode } from '../store/party-code.js';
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
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');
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
    panel.className = 'panel';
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
    if (ctx.route.party)
        col.append(inviteCard(ctx.route.party));
    if (ctx.note) {
        const n = document.createElement('p');
        n.className = 'home-note';
        n.textContent = ctx.note;
        col.append(n);
    }
    const make = goldLink(draft ? 'Продолжить создание героя' : 'Создать героя', '?make=1' + partyOf(ctx), 'home-go' + (draft ? '' : ' is-new'));
    make.dataset.press = '';
    col.append(make);
    const shelf = readyShelf(root, ctx, kv);
    const ready = softBtn('', () => shelf.open(true), 'home-ready');
    ready.dataset.press = '';
    ready.setAttribute('aria-haspopup', 'dialog');
    const rt = document.createElement('span');
    rt.textContent = 'Готовые герои';
    const cnt = document.createElement('span');
    cnt.className = 'home-ready-n';
    cnt.textContent = String(shelf.count);
    ready.append(rt, cnt);
    ready.setAttribute('aria-label', `Готовые герои: ${shelf.count}`);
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
const partyOf = (ctx) => (ctx.route.party ? '&party=' + ctx.route.party : '');
const inBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !((navigator).standalone);
function inviteCard(code) {
    const box = document.createElement('div');
    box.className = 'home-invite';
    const line = (t) => { const p = document.createElement('p'); p.className = 'home-note'; p.textContent = t; box.append(p); };
    line(`Вас зовут в партию ${showCode(code)}. Откройте своего героя или создайте нового.`);
    if (inBrowser())
        line('Пользуетесь приложением с экрана «Домой»? Откройте его там и впишите этот код на вкладке «Партия».');
    return box;
}
function freshRow() {
    const row = document.createElement('div');
    row.className = 'home-fresh';
    const text = document.createElement('p');
    text.className = 'home-fresh-t';
    text.setAttribute('aria-live', 'polite');
    const btn = softBtn('Обновить', () => run(), 'home-fresh-b');
    btn.dataset.press = '';
    row.append(text, btn);
    const show = (s) => {
        row.dataset.state = s.state;
        text.textContent = s.text;
        btn.disabled = s.state === 'checking' || s.state === 'old';
        btn.textContent = s.state === 'fresh' ? 'Проверить ещё раз' : 'Обновить';
    };
    const run = () => { askFresh(show).catch(() => show({ state: 'offline', text: 'Не вышло проверить. Нажмите «Обновить» ещё раз.' })); };
    run();
    return row;
}
function heroRow(o) {
    const row = document.createElement('div');
    row.className = 'home-row' + (o.test ? ' is-test' : '');
    const a = pickRow(o.name, o.line, null, { href: o.href, pic: facePic(o.face, o.name, classGlyph(o.cls)), cls: 'home-hero' });
    a.setAttribute('aria-label', [o.name, o.line].filter(Boolean).join(', '));
    row.append(a);
    if (o.del) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'home-del';
        del.setAttribute('aria-label', `Удалить героя ${o.name}`.trim());
        del.dataset.press = '';
        const go = o.del;
        del.addEventListener('click', () => sureAsk(del, {
            title: 'Удалить героя?', sub: o.name, text: o.text, yes: 'Удалить',
            run: () => { del.disabled = true; go(); },
        }));
        row.append(del);
    }
    return row;
}
function goneWords(id, rec) {
    if (!(rec === null || rec === void 0 ? void 0 : rec.rev))
        return 'Он есть только на этом устройстве, вернуть его будет нельзя.';
    return `Он пропадёт только с этого устройства. ${rec.dirty ? 'На сервере останется всё, кроме последних шагов' : 'На сервере он останется'}, вернуть его можно по коду:\n${codeGroups(id)}`;
}
const part = (text) => partHead(text);
function readyShelf(root, ctx, kv) {
    const page = !!wideOf(innerWidth, innerHeight);
    const wrap = document.createElement('div');
    wrap.className = 'home-shelf';
    wrap.hidden = true;
    const dim = document.createElement('div');
    dim.className = 'home-shelf-dim';
    const box = document.createElement('div');
    box.className = 'home-shelf-box';
    box.setAttribute('role', page ? 'region' : 'dialog');
    if (!page)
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
    const x = closeBtn(() => { }, 'home-shelf-x');
    x.dataset.press = '';
    head.append(grab, t, x);
    const body = document.createElement('div');
    body.className = 'home-shelf-body';
    const again = () => mountHome(root, { ...ctx, code: undefined, note: undefined, shelf: true });
    const erase = async (id) => {
        const { deleteHero } = await import('../store/session.js');
        deleteHero(id, { kv: (kv), tab: sessionStorage });
    };
    const del = (id) => async () => { await erase(id); again(); };
    const drop = (k, id = undefined) => async () => {
        hideSample(k, (kv));
        if (id)
            await erase(id);
        again();
    };
    const saved = (h, test) => {
        var _a, _b;
        const rec = readLocal((kv), h.id), hero = rec === null || rec === void 0 ? void 0 : rec.hero;
        return heroRow({
            href: '?h=' + encodeURIComponent(h.id) + partyOf(ctx), name: h.name || ((_a = hero === null || hero === void 0 ? void 0 : hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой без имени', line: heroLine(hero),
            face: (_b = hero === null || hero === void 0 ? void 0 : hero.who) === null || _b === void 0 ? void 0 : _b.portrait, cls: mainClass(hero), test: !!test, del: test ? drop(test, h.id) : del(h.id), text: goneWords(h.id, rec),
        });
    };
    const heroes = kv ? listLocal((kv)) : [];
    const copies = new Set(kv ? Object.keys(SAMPLES).map((k) => sampleId(k, kv)).filter(Boolean) : []);
    const mine = heroes.filter((h) => !copies.has(h.id));
    const tests = Object.entries(SAMPLES).filter(([k]) => !kv || !sampleGone(k, kv) || sampleId(k, kv));
    if (mine.length) {
        body.append(part('Мои герои'));
        for (const h of mine)
            body.append(saved(h));
    }
    else {
        const p = document.createElement('p');
        p.className = 'home-shelf-empty';
        p.textContent = 'Своих героев на этом устройстве пока нет: создайте героя или откройте его по коду.';
        body.append(part('Мои герои'), p);
    }
    if (tests.length && kv) {
        body.append(part('Тестовые'));
        for (const [k, s] of tests) {
            const id = sampleId(k, kv);
            const h = id && heroes.find((x) => x.id === id);
            body.append(h ? saved(h, k) : heroRow({ href: '?sample=' + k + partyOf(ctx), name: s.name, line: s.line, cls: s.cls, test: true, del: drop(k), text: 'Он пропадёт из списка на этом устройстве.' }));
        }
    }
    body.append(openBox(ctx.code, partyOf(ctx)));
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
function openBox(code, party = '') {
    const box = document.createElement('div');
    box.className = 'home-open';
    const go = softBtn('Открыть героя по ссылке или коду', () => {
        unfold();
        input.focus();
    }, 'home-open-go');
    go.dataset.press = '';
    const form = document.createElement('form');
    form.className = 'home-open-form';
    const label = document.createElement('label');
    label.className = 'home-open-l';
    label.textContent = 'Ссылка или код героя из «Настроек» на другом телефоне';
    const input = textField({ hint: 'Вставьте сюда', cls: 'home-open-in' });
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    label.append(input);
    const hint = document.createElement('p');
    hint.className = 'home-open-hint';
    const ok = goldBtn('Открыть героя', () => { }, 'home-open-ok');
    ok.type = 'submit';
    ok.dataset.press = '';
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
        location.assign('?h=' + id + party);
    });
    const unfold = () => {
        go.hidden = true;
        form.hidden = false;
    };
    if (code) {
        input.value = code;
        unfold();
    }
    else
        form.hidden = true;
    box.append(go, form);
    return box;
}
