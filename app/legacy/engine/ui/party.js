// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/party.js
import { el, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn, riskBtn, addBtn, pursePlate } from './kit.js';
import { modeSwitch } from './modes.js';
import { tileOf, tileEl } from './tile.js';
import { wholeWords, markPlace } from './place.js';
import { coins, num } from './words.js';
import { findExact } from './tabs/bag.js';
import { pickList, chooseOne } from './picks.js';
import { descNames } from './desc.js';
import { normCode, showCode, cardOf, PARTY_MAX } from '../store/party.js';
import { makePost } from '../store/post.js';
import { makePartySync } from '../store/party-sync.js';
import { tagEl, numTile } from './nums.js';
import { partHead } from './heads.js';
import { stepRow, textField } from './fields.js';
import { facePic } from './rows.js';
import { sureAsk } from './ask-box.js';
import { actsOf } from './drawer.js';
const COIN_ORDER = ['pp', 'gp', 'ep', 'sp', 'cp'];
const COIN_NAME = ({ pp: 'Платина', gp: 'Золото', ep: 'Электрум', sp: 'Серебро', cp: 'Медь' });
const QUICK = ['potion-of-healing', 'potion-of-greater-healing', 'antitoxin', 'holy-water', 'rations', 'torch'];
const NO = ({
    code: 'Партии с таким кодом нет. Проверьте шесть знаков у того, кто собрал партию.',
    full: `В этой партии уже ${PARTY_MAX} героев, больше не помещается.`,
    hero: 'Герой ещё не сохранён на сервере. Подключитесь к интернету и откройте «Партию» ещё раз.',
    party: 'Вы уже не в этой партии. Войдите снова по коду.',
    money: 'В казне столько нет: кто-то уже взял. Числа обновлены.',
    stock: 'В запасах столько нет: кто-то уже взял. Числа обновлены.',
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
    const toPanel = () => { body = ovBody; inTab = false; };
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
        draw();
        layer.hidden = false;
        open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
        eyes();
    };
    dim.addEventListener('click', close);
    let met = !(link === null || link === void 0 ? void 0 : link.ready);
    const sync = !link ? null : makePartySync({
        api: link.api, hero: link.hero, live: link.live, kv,
        own: () => { var _a; return (link.readonly || !met ? null : { card: card(), ver: (_a = link.ver) === null || _a === void 0 ? void 0 : _a.call(link) }); },
        seen: () => seen(),
        kept(p, t) { party = p; at = t; },
        show(r) {
            netWords(r, true);
            fresh();
            if (r.ok && !link.readonly && post.waiting().length)
                post.flush();
        },
    });
    if (sync) {
        party = sync.party;
        at = sync.at;
    }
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
        if (eyed)
            sync === null || sync === void 0 ? void 0 : sync.ask();
    }
    const looks = () => JSON.stringify([line(), !!party, party && [party.name, party.code, party.money, party.stock, party.log.slice(0, 6).map((l) => [l.who, l.what, ago(l.at)]),
            party.members.map((m) => (m.me && !(link === null || link === void 0 ? void 0 : link.readonly) ? 1 : [m.card, away(m)]))]]);
    let drawn = '', common = '';
    let late = null;
    const shared = () => JSON.stringify(party && [party.money, party.stock]);
    function fresh() {
        var _a;
        if (late != null)
            clearTimeout(late);
        late = null;
        if (busy)
            return;
        const body = seen() && looks() !== drawn;
        const card = !!(redrawDrawer === null || redrawDrawer === void 0 ? void 0 : redrawDrawer.live) && ctx.drawer.open && !!((_a = ctx.drawer.spec) === null || _a === void 0 ? void 0 : _a.party) && shared() !== common;
        if (!body && !card)
            return;
        if (lay.busy() || lay.touched()) {
            late = setTimeout(fresh, HOLD_MS);
            return;
        }
        if (body) {
            draw();
            ctx.drawer.relight();
        }
        if (card)
            redrawDrawer === null || redrawDrawer === void 0 ? void 0 : redrawDrawer();
    }
    function mountTab(pane) {
        const box = el('div', 'party-body party-tab');
        pane.append(box);
        body = box;
        inTab = true;
        note = '';
        if (told && Date.now() - told > TOLD_MS) {
            told = 0;
            post.seen();
        }
        if (party === undefined && !eyed)
            net = link ? 'wait' : 'ok';
        draw();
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
    const give = (it, n, then) => {
        var _a, _b, _c, _d;
        const name = it.id !== undefined ? ((_c = (_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) === null || _c === void 0 ? void 0 : _c.n) || it.id : it.name;
        const what = it.id !== undefined ? { id: it.id } : { name: it.name };
        const k = (_d = it.id) !== null && _d !== void 0 ? _d : 'n:' + String(name).toLowerCase();
        return act('give', {
            key: `stock:${k}`, n: `${name}${n > 1 ? ` × ${n}` : ''} — из своей сумки в запасы`,
            ch: { stock: { k, ...(it.id !== undefined ? { id: it.id } : {}), name, d: n }, note: `${name}${n > 1 ? ` × ${n}` : ''} — из своей сумки в запасы` },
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
    function draw() {
        drawn = looks();
        body.replaceChildren();
        const head = el('header', 'party-head');
        const t = el('div', 'party-t');
        t.append(el('h2', 'party-title', 'Партия'));
        if (party)
            t.append(el('div', 'party-sub', party.name || 'Без названия'));
        head.append(t);
        if (party) {
            const code = numTile({ n: 'Код', v: showCode(party.code), sm: true }, () => invite(), 'party-code');
            code.setAttribute('aria-label', `Код партии ${showCode(party.code)}: пригласить друзей`);
            head.append(code);
        }
        body.append(head);
        if (!link) {
            say(body, 'Партия есть у героя, который сохранён в приложении. Откройте своего героя с главной, и здесь появятся соратники, общая казна и запасы.');
            return;
        }
        if (line())
            body.append(el('p', 'party-net', line()));
        mail(body);
        if (link.readonly && party)
            body.append(el('p', 'party-net', 'Вы просто смотрите лист. Менять казну и запасы можно, когда открыт режим «Играю на сессии».'));
        if (party === undefined)
            return;
        if (!party) {
            drawNone();
            return;
        }
        drawMembers();
        drawMoney();
        drawStock();
        drawLog();
    }
    const away = (m) => (!m.me && m.at && Date.now() - Date.parse(m.at) > 10 * 60000 ? `обновлялся ${ago(m.at)}` : '');
    function drawNone() {
        say(body, 'Соберите партию с друзьями: здесь будут их хиты и состояния, общая казна и общие зелья. Каждый играет на своём телефоне.');
        if (link === null || link === void 0 ? void 0 : link.readonly)
            return;
        const make = el('section', 'party-box');
        make.append(partHead('Собрать партию'));
        const name = textField({ hint: 'Название (можно не писать)', max: 40, label: 'Название партии' });
        const go = deedBtn('Собрать и получить код', () => step(() => (link).api.make((link).hero, card(), name.value.trim())), 'party-go');
        make.append(name, go);
        const join = el('section', 'party-box');
        join.append(partHead('Войти по коду'));
        const code = textField({ hint: 'Шесть знаков, например K7M-4PX', max: 9, label: 'Код партии', cls: 'party-in-code' });
        code.autocapitalize = 'characters';
        code.spellcheck = false;
        const enter = deedBtn('Войти', () => {
            if (!normCode(code.value)) {
                note = 'В коде шесть знаков: латинские буквы и цифры. Спросите код у того, кто собрал партию.';
                draw();
                return;
            }
            step(() => (link).api.join((link).hero, code.value, card()));
        }, 'party-go');
        join.append(code, enter);
        body.append(make, join);
    }
    function drawMembers() {
        var _a, _b;
        const p = (party);
        const sec = el('section', 'party-sec party-team');
        sec.append(partHead(`Соратники · ${p.members.length}`));
        for (const m of p.members) {
            const c = m.me && !(link === null || link === void 0 ? void 0 : link.readonly) ? card() : m.card || {};
            const row = el('div', 'party-m' + (m.me ? ' is-me' : ''));
            const hp = Array.isArray(c.hp) ? c.hp : [0, 0, 0];
            const down = hp[1] > 0 && hp[0] <= 0;
            if (down)
                row.classList.add('is-down');
            const pic = facePic(undefined, c.n || '?');
            pic.classList.add('party-pic');
            const ac = el('span', 'party-ac');
            ac.setAttribute('aria-label', `Класс доспеха ${(_a = c.ac) !== null && _a !== void 0 ? _a : '?'}`);
            ac.append(el('b', '', String((_b = c.ac) !== null && _b !== void 0 ? _b : '?')));
            pic.append(ac);
            const txt = el('div', 'party-m-t');
            const nm = el('div', 'party-m-n', c.n || 'Герой');
            if (m.me)
                nm.append(el('small', 'party-me', 'это вы'));
            txt.append(nm, el('div', 'party-m-s', [c.cls, c.race].filter(Boolean).join(' · ')));
            const bar = el('div', 'party-hp');
            const fill = el('i', 'party-hp-f');
            fill.style.width = `${hp[1] ? Math.max(0, Math.min(1, hp[0] / hp[1])) * 100 : 0}%`;
            bar.append(fill);
            const hv = el('div', 'party-hp-v');
            hv.append(el('b', '', String(hp[0])), el('small', '', ` из ${hp[1]}${hp[2] ? `, временные ${hp[2]}` : ''}`));
            txt.append(bar, hv);
            const tags = [...(down && !(c.cond || []).includes('Бессознательный') ? ['Без сознания'] : []), ...(c.form ? [`В облике: ${c.form}`] : []), ...(c.conc ? ['Концентрация'] : []), ...(c.cond || [])];
            if (tags.length) {
                const tg = el('div', 'party-tags');
                for (const x of tags) {
                    const ref = x === 'Без сознания' ? 'cond:unconscious' : descNames().get(x.toLowerCase());
                    tg.append(tagEl(x, ref, 'party-tag'));
                }
                txt.append(tg);
            }
            if (away(m))
                txt.append(el('div', 'party-m-at', away(m)));
            row.append(pic, txt);
            sec.append(row);
        }
        body.append(sec);
    }
    function drawMoney() {
        const p = (party);
        const sec = el('section', 'party-sec');
        sec.append(partHead('Общая казна'), pursePlate(p.money, 'Общая казна', () => moneySheet(), 'party-money'));
        body.append(sec);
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
        body.append(sec);
    }
    function things(list) {
        var _a, _b, _c;
        const box = el('div', 'ft-new party-things');
        const grid = markPlace(el('div', 'm2-grid'), 'party.things');
        for (const { it, k, tap } of list) {
            const known = it.id !== undefined && ((_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.has) === null || _b === void 0 ? void 0 : _b.call(_a, it.id));
            const b = tileEl(tileOf(ctx, { kind: 'item', it: { ...(known ? { id: it.id } : { name: it.name }), n: (_c = it.n) !== null && _c !== void 0 ? _c : 1 } }), tap, { cls: 'b2-it' });
            b.dataset.k = k;
            grid.append(b);
        }
        box.append(grid);
        requestAnimationFrame(() => wholeWords(box));
        return box;
    }
    function drawLog() {
        var _a;
        const p = (party);
        if (!((_a = p.log) === null || _a === void 0 ? void 0 : _a.length))
            return;
        const sec = el('section', 'party-sec party-log');
        sec.append(partHead('Что менялось'));
        for (const l of p.log.slice(0, 6)) {
            const r = el('p', 'party-log-r');
            r.append(el('b', '', l.who + ':'), ` ${l.what} `, el('small', '', ago(l.at)));
            sec.append(r);
        }
        body.append(sec);
    }
    function takeItem(x) {
        var _a, _b;
        const known = x.id && ((_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.has) === null || _b === void 0 ? void 0 : _b.call(_a, x.id));
        const n = `${x.name} — себе в сумку`;
        act('take', { key: `stock:${x.k}`, n, ch: { stock: { k: x.k, d: -1 }, note: n }, own: { in: known ? { id: x.id } : { name: x.name } } }, () => ctx.drawer.hide());
    }
    function moneySheet() {
        let fromBag = true;
        const paint = () => ctx.drawer.show({
            party: true,
            title: 'Общая казна',
            sub: party ? `всего на ${num(Object.entries(party.money).reduce((s, [k, v]) => s + v * ({ pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 }[k] || 0), 0) / 100)} в золоте` : '',
            body: (box) => {
                var _a, _b;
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
                const rows = el('div', 'party-coin-rows');
                for (const k of COIN_ORDER) {
                    const have = party.money[k] || 0;
                    const mine = ((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) || 0;
                    const row = stepRow([-10, -1, 1, 10].map((d) => stepBtn(d, () => moveCoins(k, d, fromBag), { num: true, off: !!(link === null || link === void 0 ? void 0 : link.readonly) || post.has(`money:${k}`) || (d < 0 ? have < -d : fromBag && mine < d) })), num(have), { w: COIN_NAME[k] + (fromBag ? ` · у вас ${num(mine)}` : ''), cls: 'party-coin-row' });
                    row.dataset.coin = k;
                    rows.append(row);
                }
                box.append(rows);
            },
        });
        redrawDrawer = Object.assign(paint, { live: true });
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
                    common = shared();
                    if (note)
                        box.append(el('p', 'party-net', note));
                    mail(box);
                    if (link === null || link === void 0 ? void 0 : link.readonly) {
                        say(box, 'Вы просто смотрите лист: запасы меняют в режиме «Играю на сессии».');
                        return;
                    }
                    say(box, '«+» и «−» — партия нашла или потратила. «Взять себе» кладёт одну в вашу сумку.');
                    const off = post.has(`stock:${x.k}`);
                    const by = (d, say) => stepBtn(d, () => change(`stock:${x.k}`, `партия ${d > 0 ? 'нашла' : 'потратила'}: ${x.name}`, { stock: { k: x.k, id: x.id, name: x.name, d } }), { say, off });
                    const mine = deedBtn('Взять себе', () => takeItem(x), 'party-take');
                    mine.disabled = off;
                    box.append(stepRow([by(-1, 'Партия потратила одну'), by(1, 'Партия нашла ещё одну')], num(x.n), { w: 'в общих запасах' }), mine);
                },
            });
        };
        redrawDrawer = Object.assign(paint, { live: true });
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
                const mine = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((it) => !it.eq && !it.hid && !it.curse);
                const mark = chooseOne(actsOf(box), {
                    wait: 'Выберите вещь', word: (x) => ['Положить в запасы', x.n], run: (x) => x.run(),
                });
                if (mine.length) {
                    box.append(partHead('Из своей сумки'));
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
        const p = party;
        ctx.drawer.show({
            title: 'Пригласить в партию',
            sub: p.name || 'Без названия',
            body: (box) => {
                const big = el('div', 'party-big', showCode(p.code));
                box.append(big);
                say(box, 'Скажите этот код друзьям. Они открывают своего героя, внизу вкладку «Партия» и нажимают «Войти по коду».');
                const share = deedBtn('Поделиться кодом', async () => {
                    const text = `Код нашей партии: ${showCode(p.code)}`;
                    try {
                        if (navigator.share)
                            await navigator.share({ text });
                        else {
                            await navigator.clipboard.writeText(text);
                            share.textContent = 'Код скопирован';
                        }
                    }
                    catch (_a) { }
                }, 'party-go');
                box.append(share);
                if (link === null || link === void 0 ? void 0 : link.readonly)
                    return;
                box.append(partHead('Название партии'));
                const own = el('div', 'party-own ctl-row');
                const inp = textField({ value: p.name, max: 40, label: 'Название партии' });
                const save = softBtn('Переименовать', () => change('name', `новое название партии: ${inp.value.trim() || 'без названия'}`, { name: inp.value.trim() }, () => ctx.drawer.hide()), 'party-save');
                own.append(inp, save);
                box.append(own);
                const out = riskBtn('Выйти из партии', () => sureAsk(out, {
                    title: 'Выйти из партии?', sub: p.name || undefined, text: 'Герой уйдёт из партии. Вернуться можно тем же кодом.', yes: 'Выйти',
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
    }
    const touch = () => sync === null || sync === void 0 ? void 0 : sync.touch();
    const ready = () => {
        if (!link || link.readonly)
            return;
        post.attach({ rules: ctx.rules, busy: lay.busy, adopt: lay.adopt, changed: () => { if (!busy)
                paint(); },
            answer: (r) => { take(r); if (r.ok)
                note = ''; } });
    };
    return { ready, post, give: () => (party && link && !link.readonly ? give : null), eyes, open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep, touch, get party() { return party; }, mountTab,
        mates: () => ((party === null || party === void 0 ? void 0 : party.members) || []).filter((m) => { var _a; return !m.me && ((_a = m.card) === null || _a === void 0 ? void 0 : _a.n); }).map((m) => String(m.card.n)) };
}
