// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/party-mates.js
import { el, say } from './tabs/parts.js';
import { riskBtn, deedBtn } from './kit.js';
import { thingSheet } from './hand-over.js';
import { num } from './words.js';
import { descNames } from './desc.js';
import { tagEl, factBox } from './nums.js';
import { partHead } from './heads.js';
import { facePic, pickRow } from './rows.js';
import { optionPicker, doneBtn, setPicked } from './picks.js';
import { sureAsk } from './ask-box.js';
import { actsOf } from './drawer.js';
import { dressFacts } from './cards.js';
import { can } from './live/kit.js';
import { hidden } from './covers.js';
import { SCENES, mateRow } from './live/mates.js';
import { CONDITIONS } from '../format/dict.js';
import { seeOf, isHidden } from '../core/see.js';
import { showCode } from '../store/party.js';
const PARTS = [
    { id: 'fight', n: 'Бой', s: 'Хиты, состояния, эффекты' },
    { id: 'things', n: 'Вещи и деньги', s: 'КД, оружие, надетое, кошелёк' },
    { id: 'me', n: 'О герое', s: 'Языки' },
];
const COINS = ([['pp', 'Платина'], ['gp', 'Золото'], ['ep', 'Электрум'], ['sp', 'Серебро'], ['cp', 'Медь']]);
const IN_ROW = 3;
export function since(at) {
    const d = new Date(at), today = new Date().toDateString() === d.toDateString();
    return today ? d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}
const isDown = (c) => !!c.hp && c.hp[1] > 0 && c.hp[0] <= 0;
const bodyHp = (c) => c.fhp || c.hp;
function kindOf(a, b) {
    const x = bodyHp(a), y = bodyHp(b);
    if (x && y && a.form === b.form && !a.fhp === !b.fhp && x[1] === y[1]) {
        if (y[0] < x[0])
            return 'hurt';
        if (y[0] > x[0])
            return 'heal';
    }
    const [on] = condsOf(a, b);
    if (on)
        return on === CONDITIONS.poisoned ? 'sick' : 'cond';
    return condsOf(a, b)[1] ? 'uncond' : '';
}
function condsOf(a, b) {
    if (!a.hp || !b.hp)
        return ['', ''];
    const was = a.cond || [], now = b.cond || [], base = (x) => x.replace(/ \d+$/, '');
    const power = (l, x) => { var _a, _b; return Number(((_b = (_a = l.find((y) => base(y) === base(x))) === null || _a === void 0 ? void 0 : _a.match(/\d+$/)) === null || _b === void 0 ? void 0 : _b[0]) || 0); };
    const on = now.filter((x) => !was.includes(x) && (!was.some((y) => base(y) === base(x)) || power(now, x) > power(was, x)));
    const off = was.filter((x) => !now.includes(x) && (!now.some((y) => base(y) === base(x)) || power(now, x) < power(was, x)));
    return [on.includes(CONDITIONS.poisoned) ? CONDITIONS.poisoned : on[0] || '', off[0] || ''];
}
export function mountMates(o) {
    const { app, ctx } = o;
    const shown = new Map();
    let playing = false, row = 0;
    const keyOf = (m) => { var _a, _b; return (_a = m.seat) !== null && _a !== void 0 ? _a : `i${(_b = o.party()) === null || _b === void 0 ? void 0 : _b.members.indexOf(m)}`; };
    const others = () => { var _a; return (((_a = o.party()) === null || _a === void 0 ? void 0 : _a.members) || []).filter((m) => !m.me); };
    const mate = (key) => others().find((m) => keyOf(m) === key);
    function hpLine(c) {
        const [cur, max, temp] = (bodyHp(c));
        const box = el('div', 'party-hp'), fill = el('i', 'party-hp-f'), v = el('div', 'party-hp-v');
        fill.style.width = `${max ? Math.max(0, Math.min(1, cur / max)) * 100 : 0}%`;
        box.append(fill);
        v.append(el('b', '', String(cur)), el('small', '', ` из ${max}${temp ? `, временные ${temp}` : ''}`));
        if (c.fhp)
            return [box, v, el('div', 'party-hp-v party-hp-own', `свои ${c.hp[0]} из ${c.hp[1]}`)];
        return [box, v];
    }
    function tagsOf(c, tap = true) {
        const tags = el('div', 'party-tags');
        const add = (x, ref = undefined) => tags.append(tagEl(x, tap ? ref : undefined, 'party-tag'));
        const rule = (x) => descNames().get(x.toLowerCase());
        if (c.down === 'dead')
            add('Герой мёртв');
        else if (isDown(c)) {
            if (!(c.cond || []).includes(CONDITIONS.unconscious))
                add('Без сознания', 'cond:unconscious');
            if (c.down === 'stable')
                add('Состояние стабильно');
        }
        if (c.form)
            add(`В облике: ${c.form}`);
        if (c.conc)
            add(typeof c.conc === 'string' ? `Концентрация: ${c.conc}` : 'Концентрация', rule(typeof c.conc === 'string' ? c.conc : 'концентрация'));
        for (const x of c.cond || [])
            add(x, rule(x));
        for (const e of c.eff || [])
            add(e.by ? `${e.n} · ${e.by}` : e.n, rule(e.n));
        return tags.childElementCount ? tags : null;
    }
    const who = (c) => [c.cls, c.race].filter(Boolean).join(' · ');
    const offWords = (m) => (m.off ? `нет связи с ${since(m.off)}` : '');
    function rowOf(c, x = {}) {
        const r = el('div', 'party-m' + (isDown(c) ? ' is-down' : ''));
        if (x.key !== undefined)
            r.dataset.seat = x.key;
        const pic = facePic(x.face, c.n || '?');
        pic.classList.add('party-pic');
        if (c.ac !== undefined) {
            const ac = el('span', 'party-ac');
            ac.setAttribute('aria-label', `Класс доспеха ${c.ac}`);
            ac.append(el('b', '', String(c.ac)));
            pic.append(ac);
        }
        const t = el('div', 'party-m-t');
        t.append(el('div', 'party-m-n', c.n || 'Герой'), el('div', 'party-m-s', who(c)));
        if (c.hp)
            t.append(...hpLine(c));
        const tags = tagsOf(c, !!x.tap);
        if (tags)
            t.append(tags);
        if (x.off)
            t.append(el('div', 'party-m-at', x.off));
        r.append(pic, t);
        const { tap } = x;
        if (tap) {
            r.classList.add('is-go');
            r.setAttribute('role', 'button');
            r.tabIndex = 0;
            r.addEventListener('click', (e) => { if (!(e.target instanceof Element && e.target.closest('.tag.is-tap')))
                tap(); });
            r.addEventListener('keydown', (e) => { if (e.target === r && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                tap();
            } });
        }
        return r;
    }
    const mateEl = (m) => rowOf(shown.get(keyOf(m)), { key: keyOf(m), face: o.face(m), off: offWords(m), tap: () => mateSheet(keyOf(m)) });
    function draw(body) {
        const sec = el('section', 'party-sec party-team'), list = others(), keep = new Map(shown);
        shown.clear();
        for (const m of list) {
            const a = keep.get(keyOf(m)), b = m.card || {};
            shown.set(keyOf(m), a && waits(a, b) ? a : b);
        }
        if (list.length || o.readonly)
            sec.append(partHead('Соратники'));
        for (const m of list)
            sec.append(mateEl(m));
        if (!list.length && o.readonly)
            sec.append(el('p', 'party-empty', 'Пока здесь только вы.'));
        if (!o.readonly) {
            const see = seeOf(ctx.hero), on = PARTS.filter((p) => see[(p.id)]).map((p) => (p.id === 'fight' ? 'бой' : p.n.toLowerCase()));
            sec.append(pickRow('Что обо мне видит партия', on.length ? `видно: ${on.join(', ')}` : 'только имя, раса, класс и уровень', () => seeSheet(), { go: true, cls: 'party-see' }));
        }
        body.append(sec);
    }
    const waits = (a, b) => can() && !!SCENES[kindOf(a, b)];
    function next() {
        const all = others().filter((m) => { const a = shown.get(keyOf(m)); return a && waits(a, m.card || {}); });
        const m = all.find((x) => open(keyOf(x))) || all[0];
        if (!m)
            return null;
        const key = keyOf(m), a = shown.get(key), b = m.card || {}, kind = kindOf(a, b);
        if (kind === 'hurt' || kind === 'heal') {
            return { kind, seat: key, a: bodyHp(a), b: bodyHp(b), turn: () => put(key, { hp: b.hp, down: b.down, ...(b.fhp ? { fhp: b.fhp } : {}) }) };
        }
        const [on, off] = condsOf(a, b), base = (x) => x.replace(/ \d+$/, '');
        const gone = (a.cond || []).filter((x) => !(b.cond || []).includes(x) && base(x) !== base(on));
        return { kind, seat: key, n: on || off, turn: () => put(key, { cond: on ? [...(b.cond || []), ...gone] : b.cond }) };
    }
    function put(key, part) {
        var _a;
        const m = mate(key);
        shown.set(key, { ...shown.get(key), ...part });
        if (m)
            (_a = mateRow(app, key)) === null || _a === void 0 ? void 0 : _a.replaceWith(mateEl(m));
    }
    const open = (key) => { const r = mateRow(app, key); return !!(r === null || r === void 0 ? void 0 : r.getClientRects().length) && !hidden(app, r); };
    const inView = (key) => {
        var _a;
        const r = (_a = mateRow(app, key)) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect(), box = app.getBoundingClientRect();
        return !!r && r.bottom > box.top + 40 && r.top < box.bottom - 40;
    };
    function step() {
        if (playing)
            return 'play';
        const e = next();
        if (!e) {
            row = 0;
            return 'none';
        }
        if (!open(e.seat) || app.querySelector('.live-fx'))
            return 'wait';
        if (row >= IN_ROW || !inView(e.seat)) {
            row = 0;
            shown.clear();
            return 'none';
        }
        row++;
        playing = true;
        let turned = false, over = false;
        const turn = () => { if (!turned) {
            turned = true;
            e.turn();
        } };
        const done = () => {
            if (over)
                return;
            over = true;
            clearTimeout(late);
            turn();
            playing = false;
            if (!next())
                row = 0;
            o.redraw();
        };
        const late = setTimeout(done, 5000);
        try {
            SCENES[e.kind](app, e, { turn, done });
        }
        catch (err) {
            console.error(err);
            done();
        }
        return 'play';
    }
    let page = null;
    function mateSheet(key) {
        const paint = () => {
            const m = mate(key), c = m === null || m === void 0 ? void 0 : m.card;
            if (!m || !c) {
                ctx.drawer.hide();
                return;
            }
            page = { key, title: c.n || 'Герой', seen: JSON.stringify(m), paint };
            ctx.drawer.show({
                title: c.n || 'Герой', sub: who(c), mate: key,
                body: (box) => {
                    var _a;
                    if (m.off)
                        say(box, `Нет связи с ${since(m.off)}. Показано, что было тогда.`);
                    const top = el('div', 'party-m-t party-top');
                    if (c.hp)
                        top.append(...hpLine(c));
                    const tags = tagsOf(c);
                    if (tags)
                        top.append(tags);
                    if (top.childElementCount)
                        box.append(top);
                    thingsIn(box, c);
                    meIn(box, c);
                    if (!c.hp && !c.money && !c.langs)
                        say(box, 'Это всё, что герой показывает партии.');
                    if (o.readonly || !m.seat)
                        return;
                    const { seat } = m, hand = (_a = ctx.partyHand) === null || _a === void 0 ? void 0 : _a.call(ctx);
                    if (hand === null || hand === void 0 ? void 0 : hand.mates.length)
                        actsOf(box).append(deedBtn('Передать вещь', () => thingSheet(ctx, m, hand), 'hand-pick'));
                    const out = riskBtn('Убрать из партии', () => {
                        var _a;
                        return sureAsk(out, {
                            title: 'Убрать из партии?', sub: c.n, yes: 'Убрать',
                            text: `Для тех, кто больше не играет. Герой пропадёт из списка у всех, но сам останется цел. Вернуться он сможет по коду ${showCode(((_a = o.party()) === null || _a === void 0 ? void 0 : _a.code) || '')}. Чтобы не смог, нажмите потом «Код» и «Новый код партии».`,
                            run: async () => {
                                const why = await o.drop(seat);
                                if (why)
                                    out.textContent = why;
                                else
                                    ctx.drawer.hide();
                            },
                        });
                    }, 'party-leave');
                    box.append(out);
                },
            });
        };
        paint();
    }
    function thingsIn(box, c) {
        var _a, _b;
        if (!c.money && !c.hands && !c.worn)
            return;
        const coins = COINS.filter(([k]) => { var _a; return (_a = c.money) === null || _a === void 0 ? void 0 : _a[k]; });
        const facts = coins.map(([k, n]) => [n, num(c.money[k])]);
        if (c.ac !== undefined)
            facts.unshift(['КД', String(c.ac)]);
        if (!coins.length)
            facts.push(['Кошелёк', 'пусто']);
        box.append(partHead('Вещи и деньги'), factBox(facts));
        if ((_a = c.hands) === null || _a === void 0 ? void 0 : _a.length)
            say(box, `В руках и к бою: ${c.hands.join(', ')}.`);
        if ((_b = c.worn) === null || _b === void 0 ? void 0 : _b.length)
            say(box, `Надето: ${c.worn.join(', ')}.`);
    }
    function meIn(box, c) {
        if (!c.langs && !c.look)
            return;
        box.append(partHead('О герое'));
        if (c.langs)
            say(box, `Языки: ${c.langs.join(', ')}.`);
        if (c.look)
            say(box, c.look);
    }
    function seeSheet() {
        ctx.drawer.show({
            title: 'Что обо мне видит партия', stay: 'отметки ставят подряд',
            body: (box) => {
                const as = el('div', 'party-as');
                const paint = () => {
                    var _a;
                    const c = o.card();
                    as.replaceChildren(partHead('Так вас видят другие'), rowOf(c, { face: (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.portrait }));
                    thingsIn(as, c);
                    meIn(as, c);
                    dressFacts(as);
                };
                const on = () => { const see = seeOf(ctx.hero); return PARTS.map((p) => p.id).filter((k) => see[(k)]); };
                box.append(optionPicker(ctx, 'party.see', PARTS, on(), (k) => {
                    ctx.partySee({ see: { [k]: !on().includes(k) } });
                    paint();
                    o.redraw();
                    return on();
                }));
                paint();
                box.append(as);
                say(box, 'Закрытое партии не отправляется вообще: в вашей карточке друзья этих строк не увидят.');
                actsOf(box).append(doneBtn(ctx));
            },
        });
    }
    return {
        draw, step, mateSheet, seeSheet,
        reset() { if (!playing) {
            shown.clear();
            row = 0;
        } },
        get behind() { return !playing && !!next(); },
        fresh() {
            var _a;
            if (!page || !ctx.drawer.open || ((_a = ctx.drawer.spec) === null || _a === void 0 ? void 0 : _a.mate) !== page.key) {
                page = null;
                return;
            }
            if (app.querySelector('.app-notice:not(.is-off)'))
                return;
            if (JSON.stringify(mate(page.key)) !== page.seen)
                page.paint();
        },
    };
}
export function hideRow(ctx, key) {
    var _a;
    if (!((_a = ctx.partyHides) === null || _a === void 0 ? void 0 : _a.call(ctx)))
        return null;
    const thing = key.startsWith('item:');
    const words = () => (thing && !seeOf(ctx.hero).things ? 'вещи и деньги сейчас и так закрыты' : thing ? 'ни саму вещь, ни то, что она даёт' : 'друзья не узнают, что это на вас');
    const b = pickRow('Партии не показывать', words(), () => {
        const on = !isHidden(ctx.hero, key);
        ctx.partySee({ hide: { [key]: on } });
        setPicked(b, on);
    }, { cls: 'party-hide' });
    setPicked(b, isHidden(ctx.hero, key));
    return b;
}
