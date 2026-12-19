// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/party.js
import { el, btn, say } from './tabs/parts.js';
import { coins, num } from './words.js';
import { descNames } from './desc.js';
import { normCode, showCode, cardOf, PARTY_KEY, PARTY_MAX } from '../store/party.js';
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
});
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
export function mountParty(app, ctx, link) {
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
    try {
        const saved = link && kv ? JSON.parse(kv.getItem(PARTY_KEY(link.hero)) || 'null') : null;
        if (saved === null || saved === void 0 ? void 0 : saved.party) {
            party = saved.party;
            at = saved.at || 0;
        }
    }
    catch (_a) { }
    const keep = (p) => {
        party = p;
        at = Date.now();
        if (!link || !kv)
            return;
        try {
            if (p)
                kv.setItem(PARTY_KEY(link.hero), JSON.stringify({ party: p, at }));
            else
                kv.removeItem(PARTY_KEY(link.hero));
        }
        catch (_a) { }
    };
    const card = () => cardOf(ctx.hero, ctx.sheet, ctx.rules);
    const take = (r, keepOld = false) => {
        if (!r.ok) {
            net = 'off';
            note = /404/.test(r.why) ? 'Сервер партии ещё не включён. Попробуйте позже.' : '';
            return false;
        }
        net = 'ok';
        if (r.party || !keepOld || r.no === 'party')
            keep(r.party);
        note = r.no ? NO[r.no] || '' : '';
        return !r.no;
    };
    const close = () => {
        if (!open)
            return;
        open = false;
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
            refresh();
            return;
        }
        note = '';
        net = link ? 'wait' : 'ok';
        draw();
        layer.hidden = false;
        open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
        refresh();
    };
    dim.addEventListener('click', close);
    async function refresh() {
        if (!link)
            return;
        const r = await link.api.mine(link.hero, link.readonly ? undefined : card());
        take(r);
        if (seen())
            draw();
    }
    function mountTab(pane) {
        const box = el('div', 'party-body party-tab');
        pane.append(box);
        body = box;
        inTab = true;
        note = '';
        if (party === undefined || net === 'off')
            net = link ? 'wait' : 'ok';
        draw();
        refresh();
    }
    async function step(ask, then) {
        if (busy || !link)
            return false;
        busy = true;
        panel.classList.add('is-busy');
        body.classList.add('is-busy');
        let ok = false;
        try {
            ok = take(await ask(), true);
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
        if (ctx.drawer.open && ok)
            redrawDrawer === null || redrawDrawer === void 0 ? void 0 : redrawDrawer();
        return ok;
    }
    let redrawDrawer = null;
    const change = (ch, then) => step(() => (link).api.change((link).hero, ch), then);
    function draw() {
        body.replaceChildren();
        const head = el('header', 'party-head');
        const t = el('div', 'party-t');
        t.append(el('h2', 'party-title', 'Партия'));
        if (party)
            t.append(el('div', 'party-sub', party.name || 'Без названия'));
        head.append(t);
        if (party) {
            const code = btn('party-code', () => invite());
            code.setAttribute('aria-label', `Код партии ${showCode(party.code)}: пригласить друзей`);
            code.append(el('small', '', 'Код'), el('b', '', showCode(party.code)));
            head.append(code);
        }
        body.append(head);
        if (!link) {
            say(body, 'Партия есть у героя, который сохранён в приложении. Откройте своего героя с главной, и здесь появятся соратники, общая казна и запасы.');
            return;
        }
        const line = el('p', 'party-net');
        if (net === 'wait' && party === undefined)
            line.textContent = 'Спрашиваем сервер…';
        else if (net === 'off')
            line.textContent = note || (party ? `Нет связи с сервером. Показано, что было в ${hhmm(at)}.` : 'Нет связи с сервером. Подключитесь к интернету и откройте «Партию» ещё раз.');
        else if (note)
            line.textContent = note;
        if (line.textContent)
            body.append(line);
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
    function drawNone() {
        say(body, 'Соберите партию с друзьями: здесь будут их хиты и состояния, общая казна и общие зелья. Каждый играет на своём телефоне.');
        if (link === null || link === void 0 ? void 0 : link.readonly)
            return;
        const make = el('section', 'party-box');
        make.append(el('h3', 'party-h', 'Собрать партию'));
        const name = (el('input', 'party-in'));
        name.placeholder = 'Название (можно не писать)';
        name.maxLength = 40;
        name.setAttribute('aria-label', 'Название партии');
        const go = btn('party-go', () => step(() => (link).api.make((link).hero, card(), name.value.trim())));
        go.textContent = 'Собрать и получить код';
        make.append(name, go);
        const join = el('section', 'party-box');
        join.append(el('h3', 'party-h', 'Войти по коду'));
        const code = (el('input', 'party-in party-in-code'));
        code.placeholder = 'Шесть знаков, например K7M-4PX';
        code.maxLength = 9;
        code.autocapitalize = 'characters';
        code.spellcheck = false;
        code.setAttribute('aria-label', 'Код партии');
        const enter = btn('party-go', () => {
            if (!normCode(code.value)) {
                note = 'В коде шесть знаков: латинские буквы и цифры. Спросите код у того, кто собрал партию.';
                draw();
                return;
            }
            step(() => (link).api.join((link).hero, code.value, card()));
        });
        enter.textContent = 'Войти';
        join.append(code, enter);
        body.append(make, join);
    }
    function drawMembers() {
        var _a, _b;
        const p = (party);
        const sec = el('section', 'party-sec party-team');
        sec.append(el('h3', 'party-h', `Соратники · ${p.members.length}`));
        for (const m of p.members) {
            const c = m.me && !(link === null || link === void 0 ? void 0 : link.readonly) ? card() : m.card || {};
            const row = el('div', 'party-m' + (m.me ? ' is-me' : ''));
            const hp = Array.isArray(c.hp) ? c.hp : [0, 0, 0];
            const down = hp[1] > 0 && hp[0] <= 0;
            if (down)
                row.classList.add('is-down');
            const pic = el('span', 'party-pic', String(c.n || '?').trim().charAt(0).toUpperCase());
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
                    const t = el('span', 'party-tag', x);
                    if (ref) {
                        t.setAttribute('role', 'button');
                        t.tabIndex = 0;
                        if (ref.startsWith('cond:'))
                            t.dataset.tip = ref.slice(5);
                        else
                            t.dataset.desc = ref;
                        t.classList.add('mk-desc');
                    }
                    tg.append(t);
                }
                txt.append(tg);
            }
            if (!m.me && m.at && Date.now() - Date.parse(m.at) > 10 * 60000)
                txt.append(el('div', 'party-m-at', `обновлялся ${ago(m.at)}`));
            row.append(pic, txt);
            sec.append(row);
        }
        body.append(sec);
    }
    function drawMoney() {
        const p = (party);
        const b = btn('party-sec party-money', () => moneySheet());
        b.setAttribute('aria-label', 'Общая казна');
        b.append(el('h3', 'party-h', 'Общая казна'));
        const row = el('div', 'party-coins');
        for (const k of COIN_ORDER) {
            if (!p.money[k] && (k === 'pp' || k === 'ep'))
                continue;
            const c = el('span', 'party-coin party-coin-' + k);
            c.append(el('i', 'party-coin-ic'), el('b', '', num(p.money[k] || 0)), el('small', '', COIN_NAME[k]));
            row.append(c);
        }
        b.append(row);
        body.append(b);
    }
    function drawStock() {
        const p = (party);
        const sec = el('section', 'party-sec party-stock');
        sec.append(el('h3', 'party-h', 'Общие запасы'));
        if (!p.stock.length)
            sec.append(el('p', 'party-empty', 'Пока пусто. Положите сюда зелья, факелы, верёвку — то, чем пользуется вся партия.'));
        for (const x of p.stock) {
            const row = el('div', 'party-it ctl-row');
            row.dataset.k = x.k;
            const nm = btn('party-it-n ctl-grow', () => stockSheet(x.k));
            nm.append(el('span', '', x.name), el('b', '', `× ${x.n}`));
            row.append(nm);
            if (!(link === null || link === void 0 ? void 0 : link.readonly)) {
                const takeB = btn('party-take', () => takeItem(x));
                takeB.textContent = 'Взять себе';
                row.append(takeB);
            }
            sec.append(row);
        }
        if (!(link === null || link === void 0 ? void 0 : link.readonly)) {
            const add = btn('party-add', () => addSheet());
            add.textContent = 'Положить в запасы';
            sec.append(add);
        }
        body.append(sec);
    }
    function drawLog() {
        var _a;
        const p = (party);
        if (!((_a = p.log) === null || _a === void 0 ? void 0 : _a.length))
            return;
        const sec = el('section', 'party-sec party-log');
        sec.append(el('h3', 'party-h', 'Что менялось'));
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
        change({ stock: { k: x.k, d: -1 }, note: `${x.name} — себе в сумку` }, () => {
            ctx.play(known ? { t: 'item.add', id: x.id } : { t: 'item.add', name: x.name });
            ctx.redraw();
        });
    }
    function moneySheet() {
        let fromBag = true;
        const paint = () => ctx.drawer.show({
            title: 'Общая казна',
            sub: party ? `всего на ${num(Object.entries(party.money).reduce((s, [k, v]) => s + v * ({ pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 }[k] || 0), 0) / 100)} в золоте` : '',
            body: (box) => {
                var _a, _b;
                if (!party)
                    return;
                if (link === null || link === void 0 ? void 0 : link.readonly) {
                    say(box, 'Вы просто смотрите лист: казну меняют в режиме «Играю на сессии».');
                }
                const mode = el('div', 'party-mode');
                for (const [v, n] of ([[true, 'Перекладываю из своего кошелька'], [false, 'Нашли или потратили']])) {
                    const b = btn('party-mode-b' + (fromBag === v ? ' is-on' : ''), () => { fromBag = v; paint(); });
                    b.setAttribute('aria-pressed', String(fromBag === v));
                    b.textContent = n;
                    mode.append(b);
                }
                box.append(mode);
                say(box, fromBag
                    ? '«+» берёт монеты из вашего кошелька и кладёт в казну, «−» забирает из казны в ваш кошелёк.'
                    : '«+» — партия нашла деньги, «−» — партия потратила. Ваш кошелёк не меняется.');
                if (note)
                    box.append(el('p', 'party-net', note));
                const rows = el('div', 'party-coin-rows');
                for (const k of COIN_ORDER) {
                    const have = party.money[k] || 0;
                    const mine = ((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) || 0;
                    const row = el('div', 'party-coin-row');
                    row.dataset.coin = k;
                    const n = el('span', 'party-coin-n');
                    n.append(el('b', '', num(have)), el('small', '', COIN_NAME[k] + (fromBag ? ` · у вас ${num(mine)}` : '')));
                    row.append(n);
                    for (const d of [-10, -1, 1, 10]) {
                        const b = btn('party-step', () => moveCoins(k, d, fromBag));
                        b.textContent = d > 0 ? `+${d}` : `−${-d}`;
                        b.disabled = !!(link === null || link === void 0 ? void 0 : link.readonly) || (d < 0 ? have < -d : fromBag && mine < d);
                        row.append(b);
                    }
                    rows.append(row);
                }
                box.append(rows);
            },
        });
        redrawDrawer = paint;
        note = '';
        paint();
    }
    function moveCoins(k, d, fromBag) {
        const what = coins(Math.abs(d), k);
        const words = fromBag ? (d > 0 ? `${what} — из своего кошелька в казну` : `${what} — из казны в свой кошелёк`) : (d > 0 ? `партия нашла ${what}` : `партия потратила ${what}`);
        change({ money: { [k]: d }, note: words }, () => {
            if (!fromBag)
                return;
            ctx.play({ t: 'money.add', [k]: -d });
            ctx.redraw();
        });
    }
    function stockSheet(key) {
        const paint = () => {
            const x = party === null || party === void 0 ? void 0 : party.stock.find((s) => s.k === key);
            if (!x) {
                ctx.drawer.hide();
                return;
            }
            ctx.drawer.show({
                title: x.name,
                sub: `в общих запасах ${x.n}`,
                body: (box) => {
                    if (note)
                        box.append(el('p', 'party-net', note));
                    if (link === null || link === void 0 ? void 0 : link.readonly) {
                        say(box, 'Вы просто смотрите лист: запасы меняют в режиме «Играю на сессии».');
                        return;
                    }
                    say(box, '«+» и «−» — партия нашла или потратила. «Взять себе» кладёт одну в вашу сумку.');
                    const row = el('div', 'party-coin-row');
                    row.append(el('span', 'party-coin-n', `× ${x.n}`));
                    for (const d of [-1, 1]) {
                        const b = btn('party-step', () => change({ stock: { k: x.k, id: x.id, name: x.name, d }, note: d > 0 ? `партия нашла: ${x.name}` : `партия потратила: ${x.name}` }));
                        b.textContent = d > 0 ? '+1' : '−1';
                        row.append(b);
                    }
                    const tk = btn('party-take', () => takeItem(x));
                    tk.textContent = 'Взять себе';
                    box.append(row, tk);
                },
            });
        };
        redrawDrawer = paint;
        note = '';
        paint();
    }
    function addSheet() {
        const paint = () => ctx.drawer.show({
            title: 'Положить в запасы',
            body: (box) => {
                var _a, _b, _c, _d, _e, _f, _g, _h;
                if (note)
                    box.append(el('p', 'party-net', note));
                const mine = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((it) => !it.eq && !it.hid && !it.curse);
                if (mine.length) {
                    box.append(el('h3', 'party-h', 'Из своей сумки'));
                    const list = el('div', 'party-pick');
                    for (const it of mine) {
                        const name = it.id !== undefined ? ((_d = (_c = (_b = ctx.rules.items) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, it.id)) === null || _d === void 0 ? void 0 : _d.n) || it.id : it.name;
                        const b = btn('party-pick-b', () => {
                            var _a;
                            return change({ stock: { k: (_a = it.id) !== null && _a !== void 0 ? _a : 'n:' + String(name).toLowerCase(), ...(it.id !== undefined ? { id: it.id } : {}), name, d: 1 }, note: `${name} — из своей сумки в запасы` }, () => {
                                ctx.play({ t: 'item.drop', uid: it.uid, n: 1 });
                                ctx.redraw();
                            });
                        });
                        b.append(el('span', '', name), el('small', '', `у вас ${(_e = it.n) !== null && _e !== void 0 ? _e : 1}`));
                        list.append(b);
                    }
                    box.append(list);
                }
                box.append(el('h3', 'party-h', 'Партия нашла'));
                const list = el('div', 'party-pick');
                for (const id of QUICK) {
                    const n = (_h = (_g = (_f = ctx.rules.items) === null || _f === void 0 ? void 0 : _f.get) === null || _g === void 0 ? void 0 : _g.call(_f, id)) === null || _h === void 0 ? void 0 : _h.n;
                    if (!n)
                        continue;
                    const b = btn('party-pick-b', () => change({ stock: { k: id, id, name: n, d: 1 }, note: `партия нашла: ${n}` }));
                    b.append(el('span', '', n), el('small', '', '+1'));
                    list.append(b);
                }
                box.append(list);
                const own = el('div', 'party-own ctl-row');
                const inp = (el('input', 'party-in'));
                inp.placeholder = 'Своё название';
                inp.maxLength = 60;
                inp.setAttribute('aria-label', 'Своё название вещи');
                const go = btn('party-go', () => {
                    var _a, _b, _c;
                    const name = inp.value.trim();
                    if (!name) {
                        inp.focus();
                        return;
                    }
                    const id = (_c = [...(((_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.values) === null || _b === void 0 ? void 0 : _b.call(_a)) || [])].find((x) => { var _a; return ((_a = x.n) === null || _a === void 0 ? void 0 : _a.toLowerCase()) === name.toLowerCase(); })) === null || _c === void 0 ? void 0 : _c.id;
                    change({ stock: { k: id !== null && id !== void 0 ? id : 'n:' + name.toLowerCase(), ...(id ? { id } : {}), name, d: 1 }, note: `партия нашла: ${name}` });
                });
                go.textContent = 'Положить';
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
        let armed = false;
        ctx.drawer.show({
            title: 'Пригласить в партию',
            sub: p.name || 'Без названия',
            body: (box) => {
                const big = el('div', 'party-big', showCode(p.code));
                box.append(big);
                say(box, 'Скажите этот код друзьям. Они открывают своего героя, внизу вкладку «Партия» и нажимают «Войти по коду».');
                const share = btn('party-go', async () => {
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
                });
                share.textContent = 'Поделиться кодом';
                box.append(share);
                if (link === null || link === void 0 ? void 0 : link.readonly)
                    return;
                box.append(el('h3', 'party-h', 'Название партии'));
                const own = el('div', 'party-own ctl-row');
                const inp = (el('input', 'party-in'));
                inp.value = p.name;
                inp.maxLength = 40;
                inp.setAttribute('aria-label', 'Название партии');
                const save = btn('party-go', () => change({ name: inp.value.trim(), note: `новое название партии: ${inp.value.trim() || 'без названия'}` }, () => ctx.drawer.hide()));
                save.textContent = 'Сохранить';
                own.append(inp, save);
                box.append(own);
                const out = btn('menu-del party-leave', async () => {
                    if (!armed) {
                        armed = true;
                        out.classList.add('is-armed');
                        out.textContent = 'Нажмите ещё раз: герой выйдет из партии (вернуться можно тем же кодом)';
                        return;
                    }
                    const r = await (link).api.leave((link).hero);
                    if (!r.ok) {
                        out.textContent = 'Нет связи с сервером. Попробуйте, когда появится интернет.';
                        return;
                    }
                    keep(null);
                    ctx.drawer.hide();
                    draw();
                });
                out.textContent = 'Выйти из партии';
                box.append(out);
            },
        });
    }
    let timer = null;
    const touch = () => {
        if (!link || link.readonly || !party || timer)
            return;
        timer = setTimeout(() => {
            timer = null;
            link.api.mine(link.hero, card()).then((r) => { take(r); if (seen())
                draw(); });
        }, 4000);
    };
    return { open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep, touch, get party() { return party; }, mountTab };
}
