// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/picks.js
import { el, btn } from './tabs/parts.js';
import { deedBtn, setWords } from './buttons.js';
import { markHead } from './marks.js';
import { markPlace, wholeWords, hintAlts, itemAlts } from './place.js';
import { tileEl, tileOf, allDmg, dmgTile } from './tile.js';
import { numTile } from './nums.js';
import { num, roman } from './words.js';
import { partHead } from './heads.js';
import { findBox } from './fields.js';
import { rowList, pickRow } from './rows.js';
export const FIND_FROM = 14;
const TILE_WORDS = 34;
const plain = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').trim();
const wordsOf = (s) => s.split(/[^а-яa-z0-9]+/).filter(Boolean);
function slips(a, b, near) {
    const max = a.length < 3 || (a.length === 3 && !near) ? 0 : a.length < 6 ? 1 : 2;
    if (!max || a[0].replace('э', 'е') !== b[0].replace('э', 'е'))
        return Infinity;
    let row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++)
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
    }
    const d = Math.min(...row.slice(Math.max(1, a.length - max)));
    return d <= max ? d : Infinity;
}
export function findPicks(picks, v) {
    const words = plain(v).split(/\s+/).filter(Boolean);
    const out = new Map();
    picks.forEach((x, i) => {
        const n = plain(x.n);
        let say = '';
        const ok = words.every((w) => {
            if (n.includes(w))
                return true;
            const m = (x.more || []).find((y) => wordsOf(plain(y.w)).some((z) => z.startsWith(w)));
            if (m === null || m === void 0 ? void 0 : m.say)
                say = m.say;
            return !!m;
        });
        if (ok)
            out.set(i, say);
    });
    if (out.size || !words.length)
        return out;
    const bits = wordsOf(plain(v)), near = bits.length > 1;
    if (!bits.length)
        return out;
    let best = Infinity;
    picks.forEach((x, i) => {
        let sum = 0, say = '';
        for (const w of bits) {
            let d = n0(plain(x.n), w, near);
            for (const y of x.more || []) {
                const e = n0(plain(y.w), w, near);
                if (e < d) {
                    d = e;
                    say = y.say || '';
                }
            }
            sum += d;
        }
        if (sum === Infinity || sum > best)
            return;
        if (sum < best) {
            out.clear();
            best = sum;
        }
        out.set(i, say);
    });
    return out;
}
const n0 = (s, w, near) => (s.includes(w) ? 0 : Math.min(Infinity, ...wordsOf(s).map((z) => slips(w, z, near))));
export const OUT_GROUP = { key: 'out', title: 'Не из этого мира', fold: true };
export const OUT_SAY = 'В вашем мире этого обычно нет: берите, если мастер разрешил.';
export function tray(id, tiles = []) {
    const t = markPlace(el('div', 'pk-tray ft-new'), id);
    t.append(...tiles);
    return t;
}
export function dmgPicks(kinds, o) {
    const have = new Set(o.on || []);
    const all = new Map(kinds.map((t) => {
        var _a;
        return [t, dmgTile(t, () => {
                const was = have.has(t);
                if (was && o.keep)
                    return;
                if (!o.many)
                    have.clear();
                if (was)
                    have.delete(t);
                else
                    have.add(t);
                show();
                o.set(t, !was);
            }, ((_a = o.gist) === null || _a === void 0 ? void 0 : _a.call(o, t)) || '')];
    }));
    const show = () => { for (const [t, b] of all)
        setPicked(b, have.has(t)); };
    for (const [t, b] of all)
        b.dataset.dmg = t;
    show();
    const box = tray('dmg.pick', [...all.values()]);
    box.classList.add('is-dmg-picks');
    box.dataset.stay = '';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', o.label);
    return settle(box);
}
export function fitTiles(root) {
    var _a;
    const hints = ([...root.querySelectorAll(':is(.pk-tray, .is-roomy) .ft-card-h')]);
    for (const h of hints) {
        if (h.dataset.all === undefined)
            h.dataset.all = (_a = h.dataset.short) !== null && _a !== void 0 ? _a : (h.textContent || '');
        else if (h.textContent !== h.dataset.all) {
            h.textContent = h.dataset.all;
            delete h.dataset.mk;
            markHead(h);
        }
        h.classList.remove('is-2', 'is-gone');
        h.classList.toggle('is-gone', !h.dataset.all);
    }
    wholeWords(root);
    const short = hints.filter((h) => h.dataset.all && plain(h.textContent || '') !== plain(h.dataset.all));
    const room = short.filter((h) => { var _a; return ((_a = h.closest('.ft-card')) === null || _a === void 0 ? void 0 : _a.querySelector('.ft-card-nm')).offsetHeight < 20; });
    for (const h of room) {
        const all = (h.dataset.all);
        h.classList.add('is-2');
        h.classList.remove('is-gone');
        let ok = false;
        for (const t of [all, ...hintAlts(all)]) {
            h.textContent = t;
            delete h.dataset.mk;
            markHead(h);
            ok = h.scrollHeight <= h.clientHeight + 1 && h.scrollWidth <= h.clientWidth + 0.5;
            if (ok)
                break;
        }
        if (!ok) {
            h.textContent = '';
            h.classList.add('is-gone');
        }
    }
    for (const h of hints.filter((x) => x.dataset.all && !x.textContent && x.closest('[data-tile="item"]'))) {
        h.classList.remove('is-gone');
        for (const t of itemAlts((h.dataset.all))) {
            h.textContent = t;
            if (h.scrollWidth <= h.clientWidth + 0.5)
                break;
            h.textContent = '';
        }
        h.classList.toggle('is-gone', !h.textContent);
    }
}
export function settle(root) {
    const go = () => { if (root.isConnected)
        fitTiles(root); };
    requestAnimationFrame(go);
    if (document.fonts && document.fonts.status !== 'loaded')
        document.fonts.ready.then(() => requestAnimationFrame(go));
    return root;
}
export function setPicked(b, on) {
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
}
export function setHint(b, text) {
    var _a;
    const h = (b.querySelector('.ft-card-h'));
    if (((_a = h.dataset.all) !== null && _a !== void 0 ? _a : h.textContent) === text)
        return;
    h.dataset.all = h.textContent = text;
    delete h.dataset.mk;
    h.classList.toggle('is-gone', !text);
    settle(b.parentElement || b);
}
export function chooseOne(acts, o) {
    let now = null;
    const go = (deedBtn(o.wait, () => { if (now)
        o.run(now.x); }, 'pk-go is-wait'));
    go.disabled = true;
    acts.append(go);
    return (tile, x) => {
        const on = (now === null || now === void 0 ? void 0 : now.tile) !== tile;
        if (now)
            setPicked(now.tile, false);
        if (on)
            setPicked(tile, true);
        now = on ? { tile, x } : null;
        setWords(go, now ? o.word(x) : o.wait);
        go.classList.toggle('is-wait', !now);
        go.disabled = !now;
    };
}
export const pickActs = () => el('div', 'pk-acts');
export const doneBtn = (ctx) => deedBtn('Готово', () => ctx.drawer.hide(), 'pk-done');
export function sayCard({ n, s, facts, more = 'Читать целиком', hint, stop, onTap }) {
    if (stop || (!s && !n)) {
        const p = el('p', 'pk-say' + (stop ? ' is-stop' : ''), stop || hint || '\u00a0');
        if (stop)
            p.setAttribute('role', 'status');
        return p;
    }
    const b = onTap ? btn('pk-say', onTap) : el('div', 'pk-say');
    if (facts)
        b.append(el('span', 'pk-say-f', facts));
    const t = el('span', 'pk-say-t');
    const own = n && (s === null || s === void 0 ? void 0 : s.toLowerCase().startsWith(n.toLowerCase() + ':')) ? n.length : 0;
    if (n)
        t.append(el('b', '', own ? n : `${n}. `));
    t.append((s || '').slice(own));
    b.append(t);
    if (onTap)
        b.append(el('span', 'pk-say-m', more));
    return b;
}
export function pickList(id, picks, o = {}) {
    const wrap = el('div', 'pk');
    const groups = o.groups || [{ key: '' }];
    const none = el('p', 'pk-none', o.none || 'С таким названием ничего нет.');
    none.hidden = true;
    const secs = [];
    const hints = new Map();
    let seek = null;
    if (o.find !== false && picks.length >= (o.findFrom || FIND_FROM)) {
        const look = findBox(o.find || 'Найти по названию', (v) => {
            const on = !!plain(v);
            const hit = findPicks(picks, v);
            picks.forEach((x, k) => {
                var _a, _b, _c, _d;
                x.el.hidden = on && !hit.has(k);
                if (((_a = x.more) === null || _a === void 0 ? void 0 : _a.some((m) => m.say)) && x.el.querySelector('.ft-card-h')) {
                    if (!hints.has(x))
                        hints.set(x, (_d = (_b = (x.el.querySelector('.ft-card-h')).dataset.all) !== null && _b !== void 0 ? _b : (_c = x.el.querySelector('.ft-card-h')) === null || _c === void 0 ? void 0 : _c.textContent) !== null && _d !== void 0 ? _d : '');
                    setHint(x.el, (on && hit.get(k)) || hints.get(x) || '');
                }
            });
            let any = false;
            for (const s of secs) {
                const here = s.mine.some((x) => !x.el.hidden);
                s.sec.hidden = !here;
                if (here)
                    any = true;
                if (s.fold)
                    s.open(on || s.on || s.mine.some((x) => x.el.classList.contains('is-on')));
            }
            none.hidden = any;
            if (!o.rows)
                settle(wrap);
        }, { cls: o.findCls });
        wrap.append(look.el);
        if (!o.seek && groups.every((g) => g.fold)) {
            look.el.hidden = true;
            seek = look.el;
        }
    }
    for (const g of groups) {
        const mine = picks.filter((x) => (x.g || '') === g.key);
        if (!mine.length)
            continue;
        const sec = el('section', 'pk-sec');
        sec.dataset.sec = g.key;
        const list = o.rows ? rowList() : tray(`${id}${g.key ? '.' + g.key : ''}`);
        list.append(...mine.map((x) => x.el));
        const s = { sec, mine, fold: !!g.fold, on: !g.fold, open: (_on) => { } };
        if (g.fold && g.title) {
            const b = btn('pk-fold', () => { s.on = !s.on; s.open(s.on); if (seek)
                seek.hidden = !s.on; });
            b.append(el('span', '', g.title), el('span', 'part-h-c', num(mine.length)), el('i', 'pk-fold-v'));
            s.open = (on) => {
                const was = list.hidden;
                list.hidden = !on;
                b.setAttribute('aria-expanded', String(on));
                if (was && on)
                    settle(sec);
            };
            s.open(false);
            sec.append(b, list);
        }
        else {
            if (g.title)
                sec.append(partHead(g.title, g.bare ? {} : { count: mine.length }));
            if (g.say)
                sec.append(el('p', 'pk-lead', g.say));
            sec.append(list);
        }
        secs.push(s);
        wrap.append(sec);
    }
    wrap.append(none);
    return o.rows ? wrap : settle(wrap);
}
export const lvlTitle = (lvl) => (lvl ? `${roman(lvl)} круг` : 'Заговоры');
export function optionPicker(ctx, id, options, chosen, onTap, { top, high } = {}) {
    const dmg = allDmg(options.map((o) => o.id));
    const words = (o) => (o.ok === false ? o.why : o.s || o.why) || '';
    const spell = (o) => (o.lvl !== undefined ? ctx.rules.spells.get(o.id) : undefined);
    const spells = options.length > 0 && options.every((o) => spell(o));
    const rows = !spells && options.some((o) => words(o).length > TILE_WORDS);
    const split = !spells && options.length >= FIND_FROM && options.some((o) => o.ok !== false);
    const only = options.every((o) => o.out) || (!top && options.some((o) => o.out && chosen.includes(o.id)));
    const all = new Map();
    const picks = options.map((o) => {
        const tap = () => {
            const r = onTap(o.id);
            if (Array.isArray(r))
                for (const [k, b] of all)
                    setPicked(b, r.includes(k));
        };
        const rec = spell(o);
        const no = o.ok === false;
        const b = rows ? pickRow(o.n, words(o), tap, { cls: 'gr-opt' })
            : rec ? tileEl(tileOf(ctx, { kind: 'book', rec }), tap, { cls: 'gr-opt', lit: true, ...(no && o.why ? { state: o.why } : o.say ? { state: o.say } : {}) })
                : tileEl({ ...tileOf(ctx, { kind: 'opt', id: o.id, n: o.n, gist: words(o) }), ...(dmg ? { dmg: o.id } : {}) }, tap, { cls: 'gr-opt' });
        (b).disabled = no;
        b.dataset.id = o.id;
        setPicked(b, chosen.includes(o.id));
        all.set(o.id, b);
        return { el: b, n: o.n, g: top && chosen.includes(o.id) ? 'top' : o.out ? 'out' : spells ? String(o.lvl) : no && split ? 'no' : '' };
    });
    const lvls = [...new Set(options.map((o) => { var _a; return (_a = o.lvl) !== null && _a !== void 0 ? _a : 0; }))].sort((a, b) => (high ? b - a : a - b));
    return pickList(id, picks, { rows, findCls: 'gr-find', groups: [...(top ? [{ key: 'top', title: top }] : []),
            ...(spells ? lvls.map((l) => ({ key: String(l), title: lvlTitle(l) })) : [{ key: '' }, { key: 'no', title: 'Пока нельзя', fold: true }]), { ...OUT_GROUP, fold: !only }] });
}
export function plusRow(p, have, onPick) {
    const row = el('div', 'lv-plus1');
    if (p.options.length <= p.n) {
        for (const o of p.options)
            row.append(el('span', 'lv-plus1-n', o.why ? `${o.n} ${o.why}, остальное от черты вы получите` : `${o.n} ${o.v} → ${Number(o.v) + 1}`));
        return row;
    }
    row.classList.toggle('is-many', p.options.length > 3);
    row.append(el('span', 'lv-plus1-n', p.n > 1 ? `+1 к ${p.n} характеристикам на выбор` : '+1 к характеристике на выбор'));
    for (const o of p.options) {
        const b = numTile({ n: o.n, v: have.includes(o.id) && !o.why ? `${o.v} → ${Number(o.v) + 1}` : `${o.v}`, note: o.why ? 'не вырастет' : undefined, sm: true }, () => onPick(have.includes(o.id) ? have.filter((x) => x !== o.id) : p.n > 1 ? [...have, o.id].slice(-p.n) : [o.id]), 'lv-p1');
        b.dataset.ab = o.id;
        (b).disabled = o.ok === false;
        setPicked(b, have.includes(o.id));
        row.append(b);
    }
    return row;
}
