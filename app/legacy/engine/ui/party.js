// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/party.js
import { el, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn, riskBtn, addBtn, pursePlate } from './kit.js';
import { modeSwitch } from './modes.js';
import { tileOf, tileEl } from './tile.js';
import { wholeWords, markPlace } from './place.js';
import { coins, num } from './words.js';
import { coinBoard, minus } from './coin-board.js';
import { findExact, NOTE_STAYS } from './tabs/bag.js';
import { pickList, chooseOne } from './picks.js';
import { normCode, showCode, cardOf, stockOf, stockIn, PARTY_MAX } from '../store/party.js';
import { inviteText } from '../store/party-code.js';
import { makePost, moveOn } from '../store/post.js';
import { stockOf as wholeOf, lossOf } from '../store/whole.js';
import { makePartySync } from '../store/party-sync.js';
import { makePartyPics } from '../store/party-pics.js';
import { addFact, factBox, numTile } from './nums.js';
import { LANGS } from '../format/dict.js';
import { partHead, stepHead } from './heads.js';
import { stepNode, stepMark } from './steps.js';
import { stepRow, textField } from './fields.js';
import { shrinkUrl } from './portrait.js';
import { mountMates } from './party-mates.js';
import { itemName, manyOf, loneTile } from './hand-over.js';
import { sentSec, gotNotice } from './hand-mail.js';
import { handTaken } from './live/hand.js';
import { covered } from './covers.js';
import { sureAsk } from './ask-box.js';
import { edgeMelt } from './melt.js';
import { actsOf } from './drawer.js';
const QUICK = ['potion-of-healing', 'potion-of-greater-healing', 'antitoxin', 'holy-water', 'rations', 'torch'];
const NO = ({
    code: 'Партии с таким кодом нет: он набран с ошибкой или его сменили. Спросите код у того, кто в партии.',
    full: `В этой партии уже ${PARTY_MAX} героев, больше не помещается.`,
    hero: 'Герой ещё не сохранён на сервере. Подключитесь к интернету и откройте «Партию» ещё раз.',
    wait: 'Слишком много попыток подряд. Подождите час и попробуйте ещё раз: игра идёт как обычно, герой сохраняется.',
    room: 'На сервере сейчас мало места, и новые партии он не берёт. Скажите об этом тому, кто дал вам ссылку на приложение.',
    party: 'Вы уже не в этой партии.',
    money: 'В казне столько нет: кто-то уже взял. Числа обновлены.',
    stock: 'В запасах столько нет: кто-то уже взял. Числа обновлены.',
    mail: 'Вещь уже у друга. Попросите отдать её обратно.',
    mate: 'Этого героя в партии уже нет.',
    way: 'У друзей слишком много неполученных вещей. Подождите, пока они откроют приложение.',
    big: 'В вещи записано слишком много, целиком она не дойдёт.',
    many: 'В общем больше не помещается. Разберите запасы и попробуйте ещё раз.',
    bad: 'Сервер такое действие не принял. Обновите приложение и попробуйте ещё раз.',
    old: 'Связи не было больше месяца. Сверьте общее с друзьями и сделайте заново.',
});
const SOON_MS = 1500;
const HOLD_MS = 300;
const TOLD_MS = 5000;
const sayNo = (x) => `Не вышло: ${x.n}. ${x.kind === 'give' ? 'Всё снова у вас. ' : ''}${NO[x.no] || NO.bad}`;
function ago(at) {
    const m = Math.floor((Date.now() - Date.parse(at)) / 60000);
    if (!(m >= 0))
        return '';
    if (m < 2)
        return 'только что';
    if (m < 60)
        return `${m} мин назад`;
    const h = Math.floor(m / 60);
    return h < 24 ? `${h} ч назад` : `${Math.floor(h / 24)} дн назад`;
}
const hhmm = (at) => new Date(at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
export function mountParty(app, ctx, link, lay) {
    var _a, _b, _c;
    const layer = el('div', 'party-layer');
    layer.hidden = true;
    const dim = el('div', 'party-dim');
    const panel = el('aside', 'party');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Партия');
    const ovBody = el('div', 'party-body');
    panel.append(el('i', 'party-spine'), ovBody);
    let body = ovBody;
    let side = null;
    let sideTop = 0;
    let melt = null;
    let inTab = false;
    const tabOn = () => inTab && body.isConnected;
    const seen = () => open || tabOn();
    layer.append(dim, panel);
    app.append(layer);
    const kv = link === null || link === void 0 ? void 0 : link.kv;
    let party;
    let at = 0;
    let net = 'wait';
    let note = '';
    let busy = false;
    let open = false;
    let mem;
    const post = (_a = link === null || link === void 0 ? void 0 : link.post) !== null && _a !== void 0 ? _a : makePost({ api: (_b = (link)) === null || _b === void 0 ? void 0 : _b.api, hero: (link === null || link === void 0 ? void 0 : link.hero) || '', store: { journal: lay.journal, box: () => mem, write: (_, b) => { mem = b; return true; } } });
    let told = 0;
    const card = () => cardOf(ctx.hero, ctx.sheet, ctx.rules);
    const netWords = (r, own = false) => {
        const was = net;
        net = r.ok ? 'ok' : 'off';
        if (!r.ok)
            note = /404/.test(r.why) ? 'Сервер партии ещё не включён. Попробуйте позже.' : '';
        else if (!own || was === 'off')
            note = r.no ? NO[r.no] || '' : '';
        return r.ok && !r.no;
    };
    const take = (r) => {
        sync === null || sync === void 0 ? void 0 : sync.take(r, true);
        return netWords(r);
    };
    const close = () => {
        if (!open)
            return;
        open = false;
        eyes();
        layer.classList.remove('is-open');
        setTimeout(() => { if (!open && !peeked) {
            layer.hidden = true;
            ovBody.replaceChildren();
        } }, 260);
    };
    let peeked = false;
    const prep = () => {
        if (open || peeked)
            return;
        toPanel();
        peeked = true;
        note = '';
        net = link ? 'wait' : 'ok';
        draw();
        layer.hidden = false;
    };
    const unprep = () => {
        if (!peeked || open)
            return;
        peeked = false;
        layer.hidden = true;
        ovBody.replaceChildren();
    };
    const toPanel = () => { body = ovBody; side = null; inTab = false; };
    const show = () => {
        toPanel();
        if (peeked) {
            peeked = false;
            open = true;
            layer.classList.add('is-open');
            eyes();
            return;
        }
        note = '';
        net = link ? 'wait' : 'ok';
        mates.reset();
        draw();
        layer.hidden = false;
        open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
        eyes();
    };
    dim.addEventListener('click', close);
    let met = !(link === null || link === void 0 ? void 0 : link.ready);
    let came = false;
    const sync = !link ? null : makePartySync({
        api: link.api, hero: link.hero, live: link.live, kv,
        own: () => { var _a; return (link.readonly || !met || lay.waits() ? null : { card: card(), ver: (_a = link.ver) === null || _a === void 0 ? void 0 : _a.call(link) }); },
        seen: () => seen(),
        kept(p, t) { party = p; at = t; if (met)
            pics === null || pics === void 0 ? void 0 : pics.meet(p); queueMicrotask(receive); },
        show(r) {
            netWords(r, true);
            if (came && r.ok) {
                came = false;
                mates.reset();
            }
            fresh();
            if (r.ok && !link.readonly && post.waiting().length)
                post.flush();
        },
    });
    if (sync) {
        party = sync.party;
        at = sync.at;
    }
    const pics = !link ? null : makePartyPics({
        api: link.api, hero: link.hero, kv,
        face: () => { var _a; return (link.readonly ? null : (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.portrait); },
        small: (src) => shrinkUrl(src, 160),
        changed: () => { drawn = ''; fresh(); },
    });
    const mates = mountMates({
        app, ctx, readonly: !!(link === null || link === void 0 ? void 0 : link.readonly), party: () => party, card,
        face: (m) => pics === null || pics === void 0 ? void 0 : pics.of(m),
        drop: async (seat) => {
            const r = await (link).api.drop((link).hero, seat);
            if (!r.ok)
                return r.status === 404 ? 'Сервер ещё не обновлён. Попробуйте позже.' : 'Нет связи с сервером. Попробуйте, когда появится интернет.';
            take(r);
            if (seen())
                draw();
            return '';
        },
        redraw: () => { if (seen())
            draw(); fresh(); },
    });
    (_c = link === null || link === void 0 ? void 0 : link.ready) === null || _c === void 0 ? void 0 : _c.finally(() => {
        met = true;
        sync === null || sync === void 0 ? void 0 : sync.touch();
    });
    let eyed = false;
    function eyes() {
        var _a;
        if (seen() === eyed)
            return;
        eyed = !eyed;
        (_a = link === null || link === void 0 ? void 0 : link.live) === null || _a === void 0 ? void 0 : _a.look();
        came = eyed;
        if (eyed)
            sync === null || sync === void 0 ? void 0 : sync.ask();
    }
    const looks = () => JSON.stringify([line(), gone(), !!party, party && [party.name, party.code, party.money, party.stock, party.mail, party.log.slice(0, 6).map((l) => [l.who, l.what, ago(l.at)]),
            party.members.map((m) => (m.me ? 1 : [m.seat, m.card, m.off, m.pic]))]]);
    let drawn = '', common = '';
    let onScreen = '';
    let late = null;
    const shared = () => JSON.stringify(party && [party.money, party.stock]);
    const follow = () => queueMicrotask(() => {
        if (!mates.behind)
            return;
        drawn = '';
        late !== null && late !== void 0 ? late : (late = setTimeout(fresh, HOLD_MS));
    });
    function fresh() {
        var _a, _b, _c;
        if (late != null)
            clearTimeout(late);
        late = null;
        if (busy)
            return;
        const body = seen() && looks() !== drawn;
        const card = !!(redrawDrawer === null || redrawDrawer === void 0 ? void 0 : redrawDrawer.live) && ctx.drawer.open && !!((_a = ctx.drawer.spec) === null || _a === void 0 ? void 0 : _a.party) && redrawDrawer.live() !== common;
        const mate = ctx.drawer.open && ((_b = ctx.drawer.spec) === null || _b === void 0 ? void 0 : _b.mate) !== undefined;
        if (!body && !card && !mate)
            return;
        if (lay.busy() || lay.touched() || ((_c = app.dataset.live) === null || _c === void 0 ? void 0 : _c.startsWith('hand.'))) {
            late = setTimeout(fresh, HOLD_MS);
            return;
        }
        if (card)
            redrawDrawer === null || redrawDrawer === void 0 ? void 0 : redrawDrawer();
        if (mate)
            mates.fresh();
        if (!body)
            return;
        const x = took();
        if (x && handTaken(app, ctx.rules, { op: x.id, seat: x.to, it: x.it, n: x.n, tile: () => loneTile(ctx, x.it, x.n) }, { turn: draw, done: () => { delete app.dataset.live; fresh(); } }))
            return;
        const now = mates.step();
        if (now === 'play')
            return;
        if (now === 'wait') {
            late = setTimeout(fresh, HOLD_MS);
            if (looks() === onScreen)
                return;
        }
        draw();
        ctx.drawer.relight();
    }
    let tabTop = 0;
    function mountTab(pane, next) {
        const box = el('div', 'party-body party-tab'), y = eyed ? tabTop : 0;
        pane.append(box);
        box.addEventListener('scroll', () => { if (box.isConnected)
            tabTop = box.scrollTop; }, { passive: true });
        body = box;
        inTab = true;
        melt = edgeMelt(box);
        side = null;
        if (next) {
            const two = side = el('div', 'party-body party-tab party-side'), at = eyed ? sideTop : 0;
            next.append(two);
            two.addEventListener('scroll', () => { if (two.isConnected)
                sideTop = two.scrollTop; }, { passive: true });
            const a = melt, b = edgeMelt(two);
            melt = () => { a(); b(); };
            queueMicrotask(() => { two.scrollTop = sideTop = at; });
        }
        note = '';
        if (!eyed) {
            mates.reset();
            mailTop = false;
        }
        if (told && Date.now() - told > TOLD_MS) {
            told = 0;
            post.seen();
        }
        if (party === undefined && !eyed)
            net = link ? 'wait' : 'ok';
        draw();
        box.scrollTop = tabTop = y;
    }
    async function step(ask, then) {
        if (busy || !link)
            return false;
        busy = true;
        panel.classList.add('is-busy');
        body.classList.add('is-busy');
        let ok = false;
        try {
            ok = take(await ask());
            if (ok)
                then === null || then === void 0 ? void 0 : then();
        }
        finally {
            busy = false;
            panel.classList.remove('is-busy');
            body.classList.remove('is-busy');
        }
        if (seen())
            draw();
        return ok;
    }
    async function act(kind, x, then) {
        if (busy || !link || !party)
            return 'Подождите: прошлое действие ещё идёт';
        busy = true;
        panel.classList.add('is-busy');
        body.classList.add('is-busy');
        let why = '';
        try {
            note = '';
            const r = post[kind]({ ...x, ch: { ...x.ch, party: party.code } });
            if (r.no)
                why = note = `${r.no.n}.`;
            else {
                const end = await Promise.race([r.done, new Promise((ok) => setTimeout(() => ok('wait'), SOON_MS))]);
                const no = post.said();
                if (end === 'no')
                    why = no ? sayNo(no) : NO.bad;
                else if (end === 'yes' || kind === 'give')
                    then === null || then === void 0 ? void 0 : then();
            }
        }
        finally {
            busy = false;
            panel.classList.remove('is-busy');
            body.classList.remove('is-busy');
        }
        paint();
        return why;
    }
    function paint() {
        var _a;
        if (seen())
            draw();
        if (ctx.drawer.open && ((_a = ctx.drawer.spec) === null || _a === void 0 ? void 0 : _a.party))
            redrawDrawer === null || redrawDrawer === void 0 ? void 0 : redrawDrawer();
    }
    const send = (it, n, m, then) => {
        var _a;
        return act('give', {
            key: `hand:${it.uid}:${m.seat}`, n: `${manyOf(itemName(ctx, it), n)}, герою ${((_a = m.card) === null || _a === void 0 ? void 0 : _a.n) || ''}`.trim(),
            ch: { hand: { to: m.seat, it: structuredClone(it), n } },
            lose: { out: { uid: it.uid, ...(it.id !== undefined ? { id: it.id } : { name: it.name }), n } }, back: { back: { it: structuredClone(it), n } },
        }, then);
    };
    const unsend = (x) => act('take', { key: `mail:${x.id}`, n: `вернуть себе «${itemName(ctx, x.it)}»`, ch: { fetch: x.id }, own: { got: { it: x.it, n: x.n } } });
    function receive() {
        var _a;
        if (!link || link.readonly || !met || !(party === null || party === void 0 ? void 0 : party.mail))
            return;
        const me = (_a = party.members.find((m) => m.me)) === null || _a === void 0 ? void 0 : _a.seat;
        for (const x of party.mail) {
            if (x.to !== me || x.got || post.has(`mail:${x.id}`))
                continue;
            const r = post.take({ key: `mail:${x.id}`, n: itemName(ctx, x.it), from: x.byN, ch: { fetch: x.id, party: party.code }, own: { got: { it: x.it, n: x.n } } });
            if (!r.no)
                r.done.then((end) => { if (end === 'no')
                    post.seen(); });
        }
    }
    let bell = null;
    function ringBell() {
        if (bell != null)
            clearTimeout(bell);
        bell = null;
        const list = post.got();
        if (!list.length || !app.isConnected)
            return;
        if (lay.busy() || app.querySelector('.app-notice, .drawer-layer:not([hidden])')) {
            bell = setTimeout(ringBell, HOLD_MS);
            return;
        }
        gotNotice(app, ctx, list, () => post.gotSeen(), { play: lay.play, seat: (by) => { var _a; return ((_a = party === null || party === void 0 ? void 0 : party.members.find((m) => { var _a; return !m.me && ((_a = m.card) === null || _a === void 0 ? void 0 : _a.n) === by; })) === null || _a === void 0 ? void 0 : _a.seat) || ''; } });
    }
    const give = (it, n, then) => {
        var _a;
        const what = it.id !== undefined ? { id: it.id } : { name: it.name };
        const { k: coded, name } = stockOf(it, ctx.rules);
        const made = (as) => { const r = moveOn({ bag: { items: [], money: {} } }, { in: as }, ctx.rules); return r.no ? as : r.hero.bag.items[0]; };
        const plain = (_a = it.id) !== null && _a !== void 0 ? _a : 'n:' + String(it.name).toLowerCase(), { k, it: whole } = (party === null || party === void 0 ? void 0 : party.whole) ? wholeOf(it, made(what), plain) : { k: coded, it: undefined };
        if (!(party === null || party === void 0 ? void 0 : party.whole) && lossOf(it, made(it.id !== undefined ? stockIn({ id: it.id, k }, ctx.rules) : what)) === 'all') {
            note = `«${name}» пока не отдать в запасы: по дороге пропало бы то, что на ней записано или потрачено. Вещь осталась у вас.`;
            paint();
            return Promise.resolve(note);
        }
        return act('give', {
            key: `stock:${k}`, n: `${name}${n > 1 ? ` × ${n}` : ''} — из своей сумки в запасы`,
            ch: { stock: { k, ...(it.id !== undefined ? { id: it.id } : {}), name, d: n, ...(whole ? { it: whole } : {}) }, note: `${name}${n > 1 ? ` × ${n}` : ''} — из своей сумки в запасы` },
            lose: { out: { uid: it.uid, ...what, n } }, back: { back: { it: structuredClone(it), n } },
        }, then);
    };
    let redrawDrawer = null;
    const change = (key, n, ch, then) => act('only', { key, n, ch: { ...ch, note: n } }, then);
    function mail(box) {
        if (!link || link.readonly)
            return;
        const no = post.said();
        if (no) {
            box.append(el('p', 'party-net', sayNo(no)));
            told || (told = Date.now());
        }
        else
            told = 0;
        if (busy)
            return;
        for (const x of post.waiting())
            box.append(el('p', 'party-net party-wait', `Ждёт связи: ${x.n}. Дойдёт само, нажимать ещё раз не нужно.`));
    }
    function line() {
        if (net === 'wait' && party === undefined)
            return 'Спрашиваем сервер…';
        if (net === 'off')
            return note || (party ? `Нет связи с сервером. Показано, что было в ${hhmm(at)}.` : 'Нет связи с сервером. Подключитесь к интернету и откройте «Партию» ещё раз.');
        return note;
    }
    function gone() {
        const x = party === null && (sync === null || sync === void 0 ? void 0 : sync.lost);
        return x ? `Вас больше нет в партии${x.name ? ` «${x.name}»` : ''}. Вернуться можно по коду ${showCode(x.code)}.` : '';
    }
    let onWay = new Set();
    let mailTop = false;
    const took = () => (tabOn() && !covered(app) ? ((party === null || party === void 0 ? void 0 : party.mail) || []).find((x) => x.got && onWay.has(x.id)) : undefined);
    function draw() {
        drawAll();
        if (inTab)
            melt === null || melt === void 0 ? void 0 : melt();
    }
    function drawAll() {
        onWay = new Set(((party === null || party === void 0 ? void 0 : party.mail) || []).filter((x) => !x.got).map((x) => x.id));
        drawn = onScreen = looks();
        follow();
        body.replaceChildren();
        side === null || side === void 0 ? void 0 : side.replaceChildren();
        const head = el('header', 'party-head');
        const t = el('div', 'party-t');
        t.append(el('h2', 'party-title', 'Партия'));
        if (party)
            t.append(el('div', 'party-sub', party.name || 'Без названия'));
        head.append(t);
        if (party && !alone()) {
            head.append(codeTile(true));
        }
        body.append(head);
        if (!link) {
            say(body, 'Партия есть у героя, который сохранён в приложении. Откройте своего героя с главной, и здесь появятся соратники, общая казна и запасы.');
            return;
        }
        if (line())
            body.append(el('p', 'party-net', line()));
        if (gone())
            body.append(el('p', 'party-net party-gone', gone()));
        mail(body);
        if (link.readonly)
            body.append(el('p', 'party-net', party ? 'Вы просто смотрите лист. Менять казну и запасы можно, когда открыт режим «Играю на сессии».' : 'Вы просто смотрите лист. Чтобы собрать партию или войти к друзьям, нажмите «Играю на сессии».'));
        if (link.readonly && link.play)
            body.append(deedBtn('Играю на сессии', link.play, 'party-play'));
        if (party === undefined)
            return;
        if (alone() && !link.readonly)
            drawWay();
        if (!party) {
            if (side) {
                side.append(partHead('Общее партии'));
                say(side, 'Соберёте партию, и здесь будут общая казна, общие запасы и кто на каком языке говорит.');
            }
            return;
        }
        const mailed = sent();
        mailTop = !!mailed && (mailed.way || mailTop);
        if (mailed && mailTop)
            body.append(mailed.sec);
        mates.draw(body);
        if (mailed && !mailTop)
            body.append(mailed.sec);
        drawMoney();
        drawStock();
        if (side)
            drawLangs(side);
        drawLog();
    }
    function sent() {
        var _a;
        const me = (_a = party === null || party === void 0 ? void 0 : party.members.find((m) => m.me)) === null || _a === void 0 ? void 0 : _a.seat;
        const mine = ((party === null || party === void 0 ? void 0 : party.mail) || []).filter((x) => x.by === me).reverse();
        const list = [...mine.filter((x) => !x.got), ...mine.filter((x) => x.got && Date.now() - Date.parse(x.at) < 864e5).slice(0, 3)];
        return list.length ? { way: list.some((x) => !x.got), sec: sentSec(ctx, list, (x) => post.has(`mail:${x.id}`), (link === null || link === void 0 ? void 0 : link.readonly) ? null : unsend) } : null;
    }
    const alone = () => !((party === null || party === void 0 ? void 0 : party.members) || []).some((m) => !m.me);
    function codeTile(sm) {
        const code = showCode((party).code);
        const t = numTile({ n: sm ? 'Код' : 'Код партии', v: code, sm }, () => invite(), 'party-code');
        t.setAttribute('aria-label', `Код партии ${code}: пригласить друзей`);
        return t;
    }
    const way = { guest: false, name: '', code: '' };
    function drawWay() {
        if (!party)
            say(body, 'Здесь вы и друзья видите друг друга. Выберите, кто вы, и пройдите по шагам.');
        const list = el('div', 'party-way');
        const paint = () => list.replaceChildren(...(way.guest ? guestWay() : hostWay()));
        body.append(modeSwitch([{ v: false, n: 'Собираю партию' }, { v: true, n: 'Меня позвали' }], way.guest, (v) => { way.guest = v; paint(); }, { label: 'Кто вы', hide: true, key: 'party-way' }), list);
        paint();
    }
    function wayStep(n, at, title, text, ...acts) {
        const sec = el('section', 'party-box'), top = el('div', 'party-step');
        const node = stepNode({ icon: at === 'done' ? el('b', 'ray-num', '✓') : el('b', 'ray-num', String(n)) });
        stepMark(node, { now: at === 'now', done: at === 'done' });
        top.append(node, stepHead(title, text));
        sec.append(top);
        for (const a of acts)
            if (a)
                sec.append(a);
        return sec;
    }
    function hostWay() {
        const steps = [];
        if (!party) {
            const name = textField({ hint: 'Название (можно не писать)', value: way.name, max: 40, label: 'Название партии' });
            name.addEventListener('input', () => { way.name = name.value; });
            const go = deedBtn('Собрать партию', () => step(async () => {
                await saved();
                return (link).api.make((link).hero, card(), name.value.trim());
            }), 'party-go');
            steps.push(wayStep(1, 'now', 'Соберите партию', 'Это делает кто-то один, остальные войдут к нему.', name, go));
            steps.push(wayStep(2, '', 'Позовите друзей', 'Здесь появится код и кнопка, которая отправит приглашение.'));
        }
        else {
            steps.push(wayStep(1, 'done', 'Партия собрана', 'Можно звать друзей.'));
            steps.push(wayStep(2, 'now', 'Позовите друзей', 'Отправьте приглашение или назовите код вслух.', codeTile(), shareBtn()));
        }
        steps.push(wayStep(3, '', 'Друг появится здесь сам', 'Он откроет ссылку, выберет героя и нажмёт «Войти». Или впишет код у себя: «Партия», «Меня позвали». Ждать на этом экране не обязательно.'));
        return steps;
    }
    function guestWay() {
        const code = textField({ hint: 'Например, K7M-4PX', value: way.code, max: 9, label: 'Код партии', cls: 'party-in-code' });
        code.autocapitalize = 'characters';
        code.spellcheck = false;
        code.addEventListener('input', () => { way.code = code.value; });
        const enter = async () => {
            const c = normCode(code.value);
            note = !c ? 'В коде шесть знаков: латинские буквы и цифры. Спросите код у того, кто собрал партию.'
                : c === (party === null || party === void 0 ? void 0 : party.code) ? 'Это код вашей партии. Впишите код друга или отправьте свой ему.' : '';
            if (note) {
                draw();
                return;
            }
            const ok = await step(async () => {
                await saved();
                return (link).api.join((link).hero, c, card());
            });
            if (ok)
                Object.assign(way, { guest: false, code: '' });
        };
        code.addEventListener('keydown', (e) => { if (e.key === 'Enter')
            enter(); });
        return [
            wayStep(1, 'now', 'Впишите код друга', `Шесть знаков, их скажет тот, кто собрал партию. Прислали ссылку? Просто откройте её.${party ? ' Свою партию вы при этом оставите: быть можно только в одной.' : ''}`, code, deedBtn('Войти', enter, 'party-go')),
            wayStep(2, '', 'Вы увидите друг друга', 'Друзья появятся здесь, а вы у них. Дальше всё обновляется само.'),
        ];
    }
    const saved = () => { var _a; return Promise.resolve((_a = link === null || link === void 0 ? void 0 : link.flush) === null || _a === void 0 ? void 0 : _a.call(link)).catch(() => { }); };
    function shareBtn() {
        const code = (party).code;
        const b = deedBtn('Отправить приглашение', async () => {
            var _a;
            const text = inviteText(code, location.origin + location.pathname);
            try {
                if (navigator.share)
                    await navigator.share({ text });
                else {
                    await navigator.clipboard.writeText(text);
                    b.textContent = 'Скопировано, вставьте в чат';
                }
            }
            catch (e) {
                if (((_a = (e)) === null || _a === void 0 ? void 0 : _a.name) !== 'AbortError')
                    b.textContent = 'Не вышло. Назовите код вслух';
            }
        }, 'party-go');
        return b;
    }
    function drawMoney() {
        const p = (party);
        const sec = el('section', 'party-sec');
        sec.append(partHead('Общая казна'), pursePlate(p.money, 'Общая казна', () => moneySheet(), 'party-money'));
        (side || body).append(sec);
    }
    function drawStock() {
        const p = (party);
        const sec = el('section', 'party-sec party-stock');
        sec.append(partHead('Общие запасы'));
        if (!p.stock.length)
            sec.append(el('p', 'party-empty', 'Пока пусто. Положите сюда зелья, факелы, верёвку — то, чем пользуется вся партия.'));
        if (p.stock.length)
            sec.append(things(p.stock.map((x) => ({ it: x, k: x.k, tap: () => stockSheet(x.k) }))));
        if (!(link === null || link === void 0 ? void 0 : link.readonly))
            sec.append(addBtn('В запасы партии', () => addSheet(), 'party-add'));
        (side || body).append(sec);
    }
    function things(list) {
        var _a, _b, _c;
        const box = el('div', 'ft-new party-things');
        const grid = markPlace(el('div', 'm2-grid'), 'party.things');
        for (const { it, k, tap } of list) {
            const known = it.id !== undefined && ((_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.has) === null || _b === void 0 ? void 0 : _b.call(_a, it.id));
            const b = tileEl(tileOf(ctx, { kind: 'item', it: { ...(it.it || (known ? stockIn({ id: it.id, k }, ctx.rules) : { name: it.name })), n: (_c = it.n) !== null && _c !== void 0 ? _c : 1 } }), tap, { cls: 'b2-it' });
            b.dataset.k = k;
            grid.append(b);
        }
        box.append(grid);
        requestAnimationFrame(() => wholeWords(box));
        return box;
    }
    function drawLangs(to) {
        var _a;
        const all = (party).members, mates = all.filter((m) => !m.me);
        const who = new Map();
        const add = (lang, n) => who.set(lang, [...(who.get(lang) || []), n]);
        for (const l of ctx.sheet.langs || [])
            add((LANGS)[l] || l, 'вы');
        for (const m of mates)
            for (const l of ((_a = m.card) === null || _a === void 0 ? void 0 : _a.langs) || [])
                add(l, m.card.n);
        if (!who.size)
            return;
        const sec = el('section', 'party-sec party-langs'), box = factBox();
        for (const [lang, l] of [...who].sort((a, b) => b[1].length - a[1].length))
            addFact(box, lang, l.join(', '));
        sec.append(partHead('Языки партии'), box);
        const hid = mates.filter((m) => { var _a, _b; return !((_b = (_a = m.card) === null || _a === void 0 ? void 0 : _a.langs) === null || _b === void 0 ? void 0 : _b.length); }).map((m) => { var _a; return (_a = m.card) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean);
        if (hid.length)
            sec.append(el('p', 'party-empty', `Языки не открыты: ${hid.join(', ')}.`));
        to.append(sec);
    }
    function drawLog() {
        var _a;
        const p = (party);
        if (!((_a = p.log) === null || _a === void 0 ? void 0 : _a.length))
            return;
        const sec = el('section', 'party-sec party-log');
        sec.append(partHead('Что менялось'));
        for (const l of p.log.slice(0, side ? 14 : 6)) {
            const r = el('p', 'party-log-r');
            r.append(el('b', '', l.who + ':'), ` ${l.what} `, el('small', '', ago(l.at)));
            sec.append(r);
        }
        (side || body).append(sec);
    }
    function takeItem(x) {
        var _a, _b;
        const known = x.id && ((_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.has) === null || _b === void 0 ? void 0 : _b.call(_a, x.id));
        const n = `${x.name} — себе в сумку`;
        act('take', { key: `stock:${x.k}`, n, ch: { stock: { k: x.k, d: -1 }, note: n }, own: x.it ? { got: { it: x.it, n: 1 } } : { in: known ? stockIn(x, ctx.rules) : { name: x.name } } }, () => ctx.drawer.hide());
    }
    function moneySheet() {
        let fromBag = true;
        const swapKey = 'money:swap', off = () => !!(link === null || link === void 0 ? void 0 : link.readonly) || post.has(swapKey);
        const kinds = (m) => { const [a, b] = Object.keys(m).sort((x, y) => m[x] - m[y]); return `${coins(-m[a], a)} на ${coins(m[b], b)}`; };
        const board = coinBoard({
            row: 'party-coin-row', off, after: () => paint(),
            money: () => (party === null || party === void 0 ? void 0 : party.money) || {},
            word: (k) => { var _a, _b; return (fromBag ? `у вас ${num(((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) || 0)}` : ''); },
            hint: 'Обмен идёт внутри казны, ваш кошелёк не меняется.',
            steps: (k) => {
                var _a, _b;
                const have = (party === null || party === void 0 ? void 0 : party.money[k]) || 0, mine = ((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) || 0;
                return [-10, -1, 1, 10].map((d) => stepBtn(d, () => { board.forget(); moveCoins(k, d, fromBag); }, { num: true, off: off() || post.has(`money:${k}`) || (d < 0 ? have < -d : fromBag && mine < d) }));
            },
            swap: async (now, was) => {
                const why = await change(swapKey, now ? `${was ? 'обмен исправлен' : 'обмен в казне'}: ${kinds(now)}` : `обмен отменён: ${kinds(was || {})}`, { money: minus(now, was) });
                note = '';
                return why || (post.has(swapKey) ? 'Нет связи. Обмен дойдёт сам, нажимать ещё раз не нужно.' : undefined);
            },
        });
        const paint = () => {
            if (board.holds())
                return;
            ctx.drawer.show({
                party: true,
                title: 'Общая казна',
                sub: party ? `всего на ${num(Object.entries(party.money).reduce((s, [k, v]) => s + v * ({ pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 }[k] || 0), 0) / 100)} в золоте` : '',
                body: (box) => {
                    common = shared();
                    if (!party)
                        return;
                    if (link === null || link === void 0 ? void 0 : link.readonly) {
                        say(box, 'Вы просто смотрите лист: казну меняют в режиме «Играю на сессии».');
                    }
                    box.append(modeSwitch([{ v: true, n: 'Из своего кошелька' }, { v: false, n: 'Нашли, потратили' }], fromBag, (v) => { fromBag = v; paint(); }, { label: 'Откуда монеты', hide: true, key: 'money' }));
                    say(box, fromBag
                        ? '«+» берёт монеты из вашего кошелька и кладёт в казну, «−» забирает из казны в ваш кошелёк.'
                        : '«+» — партия нашла деньги, «−» — партия потратила. Ваш кошелёк не меняется.');
                    if (note)
                        box.append(el('p', 'party-net', note));
                    mail(box);
                    board.draw();
                    box.append(board.el);
                },
            });
        };
        redrawDrawer = Object.assign(paint, { live: shared });
        note = '';
        paint();
    }
    function moveCoins(k, d, fromBag) {
        const what = coins(Math.abs(d), k);
        const words = fromBag ? (d > 0 ? `${what} — из своего кошелька в казну` : `${what} — из казны в свой кошелёк`) : (d > 0 ? `партия нашла ${what}` : `партия потратила ${what}`);
        const key = `money:${k}`, ch = { money: { [k]: d }, note: words };
        if (!fromBag)
            change(key, words, ch);
        else if (d > 0)
            act('give', { key, n: words, ch, lose: { m: { [k]: -d } }, back: { m: { [k]: d } } });
        else
            act('take', { key, n: words, ch, own: { m: { [k]: -d } } });
    }
    function stockSheet(key) {
        const paint = () => {
            const x = party === null || party === void 0 ? void 0 : party.stock.find((s) => s.k === key);
            if (!x) {
                ctx.drawer.hide();
                return;
            }
            ctx.drawer.show({
                party: true,
                title: x.name,
                sub: `в общих запасах ${x.n}`,
                body: (box) => {
                    var _a;
                    common = shared();
                    if (note)
                        box.append(el('p', 'party-net', note));
                    mail(box);
                    if (link === null || link === void 0 ? void 0 : link.readonly) {
                        say(box, 'Вы просто смотрите лист: запасы меняют в режиме «Играю на сессии».');
                        return;
                    }
                    if ((_a = x.it) === null || _a === void 0 ? void 0 : _a.note)
                        say(box, x.it.note);
                    say(box, x.it ? '«−» — партия потратила. «Взять себе» кладёт вещь в вашу сумку такой, какой её отдали.' : '«+» и «−» — партия нашла или потратила. «Взять себе» кладёт одну в вашу сумку.');
                    const off = post.has(`stock:${x.k}`);
                    const by = (d, say) => stepBtn(d, () => change(`stock:${x.k}`, `партия ${d > 0 ? 'нашла' : 'потратила'}: ${x.name}`, { stock: { k: x.k, id: x.id, name: x.name, d } }), { say, off });
                    const mine = deedBtn('Взять себе', () => takeItem(x), 'party-take');
                    mine.disabled = off;
                    box.append(stepRow([by(-1, 'Партия потратила одну'), ...(x.it ? [] : [by(1, 'Партия нашла ещё одну')])], num(x.n), { w: 'в общих запасах' }), mine);
                },
            });
        };
        redrawDrawer = Object.assign(paint, { live: shared });
        note = '';
        paint();
    }
    function addSheet() {
        const paint = () => ctx.drawer.show({
            party: true,
            title: 'Положить в запасы',
            body: (box) => {
                var _a;
                if (note)
                    box.append(el('p', 'party-net', note));
                mail(box);
                const mine = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((it) => !it.eq && !it.hid && !it.cu);
                const mark = chooseOne(actsOf(box), {
                    wait: 'Выберите вещь', word: (x) => ['Положить в запасы', x.n], run: (x) => x.run(),
                });
                if (mine.length) {
                    box.append(partHead('Из своей сумки'));
                    if (!(party === null || party === void 0 ? void 0 : party.whole) && mine.some((it) => it.note))
                        say(box, NOTE_STAYS);
                    box.append(pickList('party.bag', mine.map((it) => {
                        var _a, _b, _c;
                        const name = it.id !== undefined ? ((_c = (_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) === null || _c === void 0 ? void 0 : _c.n) || it.id : it.name;
                        const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => mark(t, { n: name, run: () => { give(it, 1, paint); } }), { cls: 'party-pick-b' });
                        return { el: t, n: name };
                    })));
                }
                box.append(partHead('Партия нашла'));
                box.append(pickList('party.quick', QUICK.map((id) => { var _a, _b; return (_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id); }).filter(Boolean).map((rec) => {
                    const t = tileEl(tileOf(ctx, { kind: 'ware', rec }), () => mark(t, { n: rec.n, run: () => change(`stock:${rec.id}`, `партия нашла: ${rec.n}`, { stock: { k: rec.id, id: rec.id, name: rec.n, d: 1 } }) }), { cls: 'party-pick-b' });
                    return { el: t, n: rec.n };
                })));
                const own = el('div', 'party-own ctl-row');
                const inp = textField({ hint: 'Своё название', max: 60, label: 'Своё название вещи' });
                const go = softBtn('Положить', () => {
                    var _a;
                    const name = inp.value.trim();
                    if (!name) {
                        inp.focus();
                        return;
                    }
                    const id = (_a = findExact(ctx.rules.items, name)) === null || _a === void 0 ? void 0 : _a.id;
                    const k = id !== null && id !== void 0 ? id : 'n:' + name.toLowerCase();
                    change(`stock:${k}`, `партия нашла: ${name}`, { stock: { k, ...(id ? { id } : {}), name, d: 1 } });
                }, 'party-go');
                own.append(inp, go);
                box.append(own);
            },
        });
        redrawDrawer = paint;
        note = '';
        paint();
    }
    function invite() {
        if (!party)
            return;
        let swapped = false;
        const codeNow = () => (party === null || party === void 0 ? void 0 : party.code) || '';
        const paint = () => ctx.drawer.show({
            party: true,
            title: 'Пригласить в партию',
            sub: (party === null || party === void 0 ? void 0 : party.name) || 'Без названия',
            body: (box) => {
                common = codeNow();
                const p = party;
                if (!p)
                    return;
                const big = el('div', 'party-big', showCode(p.code));
                box.append(big);
                say(box, swapped ? 'Код новый, прежний больше не пускает. Тем, кого вы звали, но кто ещё не вошёл, отправьте приглашение заново.'
                    : 'Отправьте друзьям ссылку: она откроет приложение и сама предложит войти в партию. Или назовите код вслух: друг вписывает его на вкладке «Партия», «Меня позвали».');
                box.append(shareBtn());
                if (link === null || link === void 0 ? void 0 : link.readonly)
                    return;
                say(box, 'Убрали кого-то из партии? Смените код, и по прежнему уже не войти.');
                const swap = softBtn('Новый код партии', () => sureAsk(swap, {
                    title: 'Сменить код партии?', sub: showCode(p.code), yes: 'Сменить',
                    text: 'Прежний код и отправленные приглашения перестанут пускать. Те, кто уже в партии, в ней и останутся.',
                    run: async () => {
                        var _a;
                        const r = await (link).api.recode((link).hero, p.code);
                        if (!r.ok) {
                            swap.textContent = r.status === 404 ? 'Сервер ещё не обновлён. Попробуйте позже.' : 'Нет связи с сервером. Попробуйте, когда появится интернет.';
                            return;
                        }
                        if (r.no && r.party) {
                            swap.textContent = NO[r.no] || NO.bad;
                            return;
                        }
                        take(r.party ? r : { ...r, no: 'party' });
                        if (seen())
                            draw();
                        swapped = true;
                        if (!r.party)
                            ctx.drawer.hide();
                        else if (ctx.drawer.open && ((_a = ctx.drawer.spec) === null || _a === void 0 ? void 0 : _a.party))
                            paint();
                    },
                }), 'party-swap');
                box.append(swap);
                box.append(partHead('Название партии'));
                const own = el('div', 'party-own ctl-row');
                const inp = textField({ value: p.name, max: 40, label: 'Название партии' });
                const save = softBtn('Переименовать', () => change('name', `новое название партии: ${inp.value.trim() || 'без названия'}`, { name: inp.value.trim() }, () => ctx.drawer.hide()), 'party-save');
                own.append(inp, save);
                box.append(own);
                const out = riskBtn('Выйти из партии', () => sureAsk(out, {
                    title: 'Выйти из партии?', sub: p.name || undefined, text: `Герой уйдёт из партии. Вернуться можно по коду ${showCode(p.code)}, пока его не сменили.`, yes: 'Выйти',
                    run: async () => {
                        const r = await (link).api.leave((link).hero);
                        if (!r.ok) {
                            out.textContent = 'Нет связи с сервером. Попробуйте, когда появится интернет.';
                            return;
                        }
                        sync === null || sync === void 0 ? void 0 : sync.forget();
                        ctx.drawer.hide();
                        draw();
                    },
                }), 'party-leave');
                box.append(out);
            },
        });
        redrawDrawer = Object.assign(paint, { live: codeNow });
        paint();
    }
    const touch = () => sync === null || sync === void 0 ? void 0 : sync.touch();
    async function invited(code) {
        var _a;
        if (!link)
            return;
        if (party === undefined) {
            await link.ready;
            await (sync === null || sync === void 0 ? void 0 : sync.ask());
        }
        if (!app.isConnected || (party === null || party === void 0 ? void 0 : party.code) === code)
            return;
        const card0 = sureAsk(app, {
            title: `Войти в партию ${showCode(code)}?`, sub: (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.name, yes: 'Войти', no: 'Не сейчас',
            text: party ? 'Герой выйдет из нынешней партии: быть можно только в одной.' : 'Друзья увидят имя героя, расу, класс, уровень и хиты. Остальное решаете вы.',
            run: () => step(async () => {
                await saved();
                return link.api.join(link.hero, code, card());
            }),
        });
        card0 === null || card0 === void 0 ? void 0 : card0.classList.add('party-ask');
    }
    const ready = () => {
        if (!link || link.readonly)
            return;
        if (link.invite)
            invited(link.invite);
        post.attach({ get rules() { return ctx.rules; }, busy: lay.busy, adopt: lay.adopt, changed: () => { if (!busy)
                paint(); ringBell(); },
            answer: (r) => { take(r); if (r.ok)
                note = ''; } });
        receive();
        ringBell();
    };
    return { ready, post,
        get shows() { return !!party && !!link && !link.readonly; },
        hand: () => (party && link && !link.readonly ? { mates: party.mail ? party.members.filter((m) => !m.me && m.seat) : [], face: (m) => pics === null || pics === void 0 ? void 0 : pics.of(m), send, stock: give } : null), eyes, open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep, touch, get party() { return party; }, mountTab,
        mates: () => ((party === null || party === void 0 ? void 0 : party.members) || []).filter((m) => { var _a; return !m.me && ((_a = m.card) === null || _a === void 0 ? void 0 : _a.n); }).map((m) => String(m.card.n)) };
}
