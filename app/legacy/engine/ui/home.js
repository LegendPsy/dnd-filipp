// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home.js
import './skin.js';
import { listLocal, mineList, readLocal } from '../store/local.js';
import { listGone, daysLeft, goesFromServer, dropHero, backHero, sendGone, isGone, GONE_DAYS } from '../store/gone.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId, heroCloud } from './samples.js';
import { notHere } from '../store/mine.js';
import { me } from '../store/account.js';
import { mayPlay } from '../store/gate.js';
import { classGlyph } from './class-signs.js';
import { freshBtn } from './fresh-btn.js';
import { softBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow, workRow, facePic } from './rows.js';
import { plural } from './words.js';
import { homeSheet } from './home-sheet.js';
import { homeMenu } from './home/menu.js';
import { accountPart } from './account.js';
import { heroLine, mainClass } from './hero-words.js';
import { sureAsk } from './ask-box.js';
import { showCode } from '../store/party-code.js';
export const DRAFT_KEY = 'app-create-draft';
export function mountHome(root, ctx) {
    var _a;
    root.replaceChildren();
    root.classList.remove('is-sheet');
    enablePress(document);
    const kv = ctx.kv || globalThis.localStorage;
    let draft = false;
    try {
        draft = !!(kv === null || kv === void 0 ? void 0 : kv.getItem(DRAFT_KEY));
    }
    catch (_b) { }
    const gone = !!ctx.code && !!kv && isGone(kv, ctx.code);
    if (gone)
        ctx = { ...ctx, note: 'Этого героя вы удалили. Вернуть его можно в «Настройках» (шестерёнка сверху), внизу, в «Удалённых».' };
    let may = mayPlay(kv), list = may ? menuHeroes(kv, ctx) : [], here = ((_a = list[0]) === null || _a === void 0 ? void 0 : _a.id) || '';
    const fresh = freshBtn();
    let shelf;
    return new Promise((onReady) => {
        const menu = homeMenu(root, {
            heroes: list, locked: !may, draft, onReady,
            onMake: () => location.assign('?make=1' + partyOf(ctx)),
            onSettings: () => { var _a; (_a = menu.stone) === null || _a === void 0 ? void 0 : _a.pause(true); shelf.open(true); },
            onTurn: (i) => { var _a; here = ((_a = list[i]) === null || _a === void 0 ? void 0 : _a.id) || ''; },
        });
        const says = document.createElement('div');
        says.className = 'hm-says';
        menu.low.prepend(says);
        const dress = (o) => {
            var _a;
            says.replaceChildren(...(ctx.route.party ? inviteWords(ctx.route.party, may) : []), ...(o.note ? [sayLine(o.note)] : []));
            shelf === null || shelf === void 0 ? void 0 : shelf.el.remove();
            shelf = setShelf(ctx, kv, { again: () => redo(true), onClosed: () => { var _a; return (_a = menu.stone) === null || _a === void 0 ? void 0 : _a.pause(false); } });
            if (may) {
                shelf.body.append(versionLine(ctx.version));
                root.append(shelf.el);
                if (o.open) {
                    (_a = menu.stone) === null || _a === void 0 ? void 0 : _a.pause(true);
                    shelf.open(false);
                }
            }
            menu.acc.replaceChildren(...(kv ? [accountPart({ kv, again: () => (ctx.held && mayPlay(kv) ? location.reload() : redo(shelf.el.classList.contains('is-open'))) })] : []), fresh.btn, fresh.say);
        };
        const redo = (open) => {
            var _a;
            const was = may, had = list.length;
            may = mayPlay(kv);
            list = may ? menuHeroes(kv, ctx) : [];
            menu.set(list, Math.max(0, list.findIndex((h) => h.id === here)), was && !had);
            menu.lock(!may, true);
            if (!open)
                (_a = menu.stone) === null || _a === void 0 ? void 0 : _a.pause(false);
            dress({ open: open && may });
        };
        dress({ note: ctx.note, open: gone && may });
        window.addEventListener('pageshow', (e) => { var _a; if (e.persisted)
            (_a = menu.stone) === null || _a === void 0 ? void 0 : _a.back(); });
    });
}
function menuHeroes(kv, ctx) {
    if (!kv)
        return [];
    const { mine, far } = whose(kv), href = (id) => '?h=' + encodeURIComponent(id) + partyOf(ctx);
    return [
        ...mine.map((h) => { var _a, _b, _c; const hero = (_a = readLocal(kv, h.id)) === null || _a === void 0 ? void 0 : _a.hero; return { id: h.id, name: h.name || ((_b = hero === null || hero === void 0 ? void 0 : hero.who) === null || _b === void 0 ? void 0 : _b.name) || NO_NAME, line: heroLine(hero), cls: mainClass(hero), face: (_c = hero === null || hero === void 0 ? void 0 : hero.who) === null || _c === void 0 ? void 0 : _c.portrait, href: href(h.id), at: h.at, far: false }; }),
        ...far.map((h) => { const words = { build: { lv: h.cls.map((c) => ({ cls: c })) } }; return { id: h.id, name: h.n || NO_NAME, line: heroLine(words), cls: mainClass(words), href: href(h.id), at: h.at, far: true }; }),
    ].sort((a, b) => b.at - a.at);
}
const NO_NAME = 'Герой без имени';
function whose(kv) {
    const heroes = listLocal(kv), copies = new Set(Object.keys(SAMPLES).map((k) => sampleId(k, kv)).filter(Boolean)), other = new Set(mineList(kv).other);
    return { heroes, mine: heroes.filter((h) => !copies.has(h.id) && !other.has(h.id)), strange: heroes.filter((h) => other.has(h.id)), far: me(kv) ? notHere(kv) : [] };
}
const sayLine = (t) => { const p = document.createElement('p'); p.className = 'hm-say'; p.textContent = t; return p; };
const partyOf = (ctx) => (ctx.route.party ? '&party=' + ctx.route.party : '');
const inBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !((navigator).standalone);
const inviteWords = (code, may) => [
    sayLine(`Вас зовут в партию ${showCode(code)}. ${may ? 'Откройте своего героя или создайте нового.' : 'Войдите, а потом выберите героя или создайте нового.'}`),
    ...(inBrowser() ? [sayLine('Пользуетесь приложением с экрана «Домой»? Откройте его там и впишите этот код на вкладке «Партия».')] : []),
];
function versionLine(v) {
    const build = document.createElement('div');
    build.className = 'version';
    build.textContent = 'сборка ' + v;
    return build;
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
function goneWords(id, kv) {
    var _a;
    if (goesFromServer(kv, id))
        return `${((_a = readLocal(kv, id)) === null || _a === void 0 ? void 0 : _a.rev) ? 'Он удалится и с сервера. ' : ''}${GONE_DAYS} дней его можно вернуть здесь же, внизу списка, потом он сотрётся насовсем.`;
    return `Он пропадёт только с этого устройства, на сервере останется. ${GONE_DAYS} дней его можно вернуть внизу списка.`;
}
const NOT_BACK = {
    net: 'Нет связи с сервером. Попробуйте, когда появится интернет.',
    gone: 'На сервере его уже нет.',
    room: 'На устройстве кончилось место. Уберите ненужных героев и попробуйте ещё раз.',
    old: 'Сервер ещё не обновлён. Попробуйте позже.',
};
const part = (text) => partHead(text);
function setShelf(ctx, kv, { again, onClosed }) {
    const sheet = homeSheet('Настройки', { onClosed }), body = sheet.body;
    const goneEnv = () => ({ kv: (kv), cloud: heroCloud((kv)) });
    const erase = (id, test = undefined) => {
        var _a;
        const hero = (_a = readLocal((kv), id)) === null || _a === void 0 ? void 0 : _a.hero;
        dropHero(id, { kv: (kv), tab: sessionStorage }, { line: heroLine(hero), cls: mainClass(hero), ...(test ? { test } : {}) });
    };
    const del = (id, test = undefined) => async () => { erase(id, test); again(); };
    const saved = (h, test) => {
        var _a, _b;
        const rec = readLocal((kv), h.id), hero = rec === null || rec === void 0 ? void 0 : rec.hero;
        return heroRow({
            href: '?h=' + encodeURIComponent(h.id) + partyOf(ctx), name: h.name || ((_a = hero === null || hero === void 0 ? void 0 : hero.who) === null || _a === void 0 ? void 0 : _a.name) || NO_NAME, line: heroLine(hero),
            face: (_b = hero === null || hero === void 0 ? void 0 : hero.who) === null || _b === void 0 ? void 0 : _b.portrait, cls: mainClass(hero), test: !!test, del: del(h.id, test), text: goneWords(h.id, (kv)),
        });
    };
    const { heroes, strange } = kv ? whose(kv) : { heroes: [], strange: [] };
    const tests = kv ? Object.keys(SAMPLES).flatMap((k) => heroes.filter((h) => h.id === sampleId(k, kv)).map((h) => saved(h, k))) : [];
    const mine = menuHeroes(kv, ctx);
    if (mine.length) {
        body.append(part('Мои герои'), ...mine.map((h) => heroRow({ ...h, ...(h.far ? {} : { del: del(h.id), text: goneWords(h.id, (kv)) }) })));
    }
    else {
        const p = document.createElement('p');
        p.className = 'home-shelf-empty';
        p.textContent = kv && me(kv) ? 'Героев в вашем аккаунте пока нет: создайте первого.' : 'Своих героев на этом устройстве пока нет: создайте героя или войдите через Google, если уже играли на другом.';
        body.append(part('Мои герои'), p);
    }
    if (strange.length) {
        const p = document.createElement('p');
        p.className = 'home-shelf-empty';
        p.textContent = 'Эти герои открывались здесь, но они в другом аккаунте Google. Чтобы играть ими, войдите в него.';
        body.append(part('Из другого аккаунта'), p, ...strange.map((h) => saved(h)));
    }
    if (tests.length)
        body.append(part('Тестовые'), ...tests);
    const gone = document.createElement('div');
    gone.className = 'home-gone';
    const drawGone = (tried = false) => {
        const env = { kv: (kv) }, list = kv ? listGone(env) : [];
        gone.hidden = !list.length;
        gone.replaceChildren(...(list.length ? [part('Удалённые')] : []), ...list.map((x) => {
            const n = daysLeft(x, Date.now());
            const b = softBtn('Вернуть', async () => {
                b.disabled = true;
                const r = await backHero(x.id, goneEnv());
                if (r.ok) {
                    again();
                    return;
                }
                b.disabled = false;
                when.textContent = NOT_BACK[r.why];
            }, 'home-back');
            b.dataset.press = '';
            b.setAttribute('aria-label', `Вернуть героя ${x.name}`.trim());
            const when = document.createElement('span');
            when.textContent = `Можно вернуть ещё ${n} ${plural(n, 'день', 'дня', 'дней')}.${tried && x.own && !x.sent ? ' С сервера удалится, когда появится интернет.' : ''}`;
            return workRow(x.name || NO_NAME, [...(x.line ? [x.line] : []), when], [b]);
        }));
    };
    const tellGone = async () => {
        if (!kv || !listGone({ kv }).some((x) => x.own && !x.sent))
            return;
        await sendGone(goneEnv());
        if (gone.isConnected && !gone.querySelector('.home-back:disabled'))
            drawGone(true);
    };
    drawGone();
    void tellGone();
    window.addEventListener('online', () => { if (gone.isConnected)
        void tellGone(); });
    body.append(gone);
    return sheet;
}
