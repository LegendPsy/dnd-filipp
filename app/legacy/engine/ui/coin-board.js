// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/coin-board.js
import { COINS } from '../format/dict.js';
import { el, btn } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { stepRow } from './fields.js';
import { coins, num, plural, pounds, COIN_WORDS } from './words.js';
import { stage, can, clamp, mix, inn, both, rnd, press, shove } from './live/kit.js';
export const COIN_KINDS = ['pp', 'gp', 'ep', 'sp', 'cp'];
const V = (COINS);
const SHORT = { pp: 'платин.', ep: 'электрум.', sp: 'серебр.' };
const SLOP = 6, BIG = 30;
export const rate = (a, b) => (V[a] >= V[b] ? { give: 1, get: V[a] / V[b] } : { give: V[b] / V[a], get: 1 });
export const minus = (now, was) => Object.fromEntries(COIN_KINDS.map((k) => [k, ((now === null || now === void 0 ? void 0 : now[k]) || 0) - ((was === null || was === void 0 ? void 0 : was[k]) || 0)]).filter(([, v]) => v));
const whom = (n, k) => coins(n, k).replace(/ая$/, 'ую');
const seen = (n) => (n <= 3 ? n : Math.min(9, Math.round(3 + (n - 3) ** .35)));
export function coinBoard(o) {
    var _a;
    const board = el('div', 'cb'), say = el('p', 'cb-say'), rows = el('div', 'bg-coins'), low = el('div', 'cb-low');
    board.dataset.stay = '';
    say.setAttribute('aria-live', 'polite');
    board.append(say, rows, low);
    const at = new Map();
    let picked = null;
    let last = null;
    let busy = false, eaten = false;
    const have = (k) => o.money()[k] || 0;
    const deal = (a, b) => { const r = rate(a, b), t = Math.floor(have(a) / r.give); return { give: t * r.give, get: t * r.get, need: r.give }; };
    const more = (k) => { var _a; return (((_a = o.word) === null || _a === void 0 ? void 0 : _a.call(o, k)) ? `\n${o.word(k)}` : ''); };
    const word = (k, n = have(k)) => (tight.has(k) ? SHORT[k] : plural(n, ...COIN_WORDS[k])) + more(k);
    let px = '', fitted = '';
    const tight = new Set();
    function fit() {
        if (held || busy || !board.clientWidth)
            return;
        const key = `${board.clientWidth}|${COIN_KINDS.map((k) => plural(have(k), ...COIN_WORDS[k]) + more(k)).join()}`;
        if (key === fitted)
            return;
        fitted = key;
        tight.clear();
        px = '';
        const all = [...at], cut = (w) => w.scrollWidth > w.clientWidth + .5;
        const put = () => { for (const [k, x] of all) {
            x.w.style.fontSize = px;
            x.w.textContent = word(k);
        } };
        put();
        let n = parseFloat(getComputedStyle(all[0][1].w).fontSize) || 12;
        while (all.some(([, x]) => cut(x.w)) && n - .5 >= 11) {
            n -= .5;
            px = `${n}px`;
            put();
        }
        for (const [k, x] of all)
            if (SHORT[k] && cut(x.w))
                tight.add(k);
        put();
    }
    const tell = (t, no = false) => { say.textContent = t; say.classList.toggle('is-no', no); };
    const calm = () => { var _a; return tell(((_a = o.off) === null || _a === void 0 ? void 0 : _a.call(o)) ? '' : 'Потяните монеты на другой вид, и они обменяются по курсу.'); };
    function draw() {
        rows.replaceChildren(...COIN_KINDS.map((k) => {
            var _a;
            const b = btn('cb-coin bg-cn-' + k, () => tap(k)), ic = el('i', 'bg-cn-ic'), t = el('span', 'cb-t'), v = el('b', 'step-v'), w = el('small', 'step-w');
            t.append(v, w);
            b.append(ic, t);
            b.dataset.k = k;
            b.disabled = !!((_a = o.off) === null || _a === void 0 ? void 0 : _a.call(o));
            const row = stepRow(o.steps(k), b, { cls: 'bg-coin' + (o.row ? ' ' + o.row : '') });
            row.dataset.coin = k;
            at.set(k, { row, b, ic, v, w });
            return row;
        }));
        show(null, null);
        calm();
        foot();
        fitted = '';
        fit();
    }
    function show(a, b) {
        for (const [k, x] of at) {
            const d = a && a !== k ? deal(a, k) : null, n = have(k), left = a === k ? n - (b ? deal(a, b).give : held ? n : 0) : n;
            x.v.textContent = num(left);
            x.v.classList.toggle('is-long', num(left).length > 5);
            x.w.style.fontSize = (d === null || d === void 0 ? void 0 : d.get) ? '' : px;
            x.w.textContent = (d === null || d === void 0 ? void 0 : d.get) ? `+${num(d.get)}${more(k)}` : word(k, n);
            x.b.classList.toggle('is-empty', !left);
            x.b.classList.toggle('is-goal', !!(d === null || d === void 0 ? void 0 : d.get));
            x.b.classList.toggle('is-aim', !!(d === null || d === void 0 ? void 0 : d.get) && b === k);
            x.b.classList.toggle('is-shut', !!d && !d.get);
            x.b.classList.toggle('is-pick', picked === k);
            x.b.setAttribute('aria-label', `${coins(n, k)}. Обменять`);
        }
    }
    function words(a, b) {
        const d = deal(a, b), rest = have(a) - d.give;
        if (!d.get)
            return [`Нужно ${coins(d.need, a)} на ${{ pp: 'одну платиновую', gp: 'одну золотую', ep: 'одну электрумовую', sp: 'одну серебряную', cp: 'одну медную' }[b]}, а у вас ${num(have(a))}.`, true];
        const heavy = (d.get - d.give) / 50;
        return [`${coins(d.give, a)} = ${coins(d.get, b)}.${rest ? ` Останется ${coins(rest, a)}.` : ''}${heavy >= 5 ? ` Груза станет больше на ${pounds(Math.round(heavy))}.` : ''}`, false];
    }
    const pack = (l, n) => { const r = rate(l.a, l.b); return n ? { [l.a]: -n * r.give, [l.b]: n * r.get } : null; };
    function foot() {
        if (!last) {
            low.replaceChildren(el('p', 'cb-hint', o.hint));
            return;
        }
        const l = last, r = rate(l.a, l.b), head = el('div', 'cb-done'), t = el('p', 'cb-done-t');
        const put = (n) => { t.textContent = n ? `Обменяли ${whom(n * r.give, l.a)} на ${whom(n * r.get, l.b)}` : 'Всё вернулось, обмена нет'; };
        put(l.n);
        head.append(t, softBtn('Отменить', () => { void again(0); }, 'cb-undo'));
        low.replaceChildren(head);
        if (l.max < 2)
            return;
        const s = (el('input', `cb-range is-${l.b}`)), box = el('label', 'cb-part');
        s.type = 'range';
        s.min = '0';
        s.max = String(l.max);
        s.step = '1';
        s.value = String(l.n);
        s.setAttribute('aria-label', 'Сколько обменять');
        const fill = () => s.style.setProperty('--q', String(Number(s.value) / l.max));
        fill();
        s.addEventListener('input', () => {
            const n = Number(s.value), d = n - l.n, x = at.get(l.a), y = at.get(l.b);
            fill();
            put(n);
            if (x) {
                const v = have(l.a) - d * r.give;
                x.v.textContent = num(v);
                x.b.classList.toggle('is-empty', !v);
            }
            if (y) {
                const v = have(l.b) + d * r.get;
                y.v.textContent = num(v);
                y.b.classList.toggle('is-empty', !v);
            }
        });
        s.addEventListener('change', () => { void again(Number(s.value), true); });
        box.append(el('span', '', 'Сколько'), s);
        low.append(box);
    }
    async function again(n, stay) {
        var _a, _b;
        if (!last || busy || n === last.n)
            return;
        busy = true;
        const l = last, no = await o.swap(pack(l, n), pack(l, l.n));
        busy = false;
        if (!board.isConnected)
            return;
        if (no) {
            draw();
            (_a = o.after) === null || _a === void 0 ? void 0 : _a.call(o);
            tell(no, true);
            return;
        }
        l.n = n;
        if (!stay)
            last = null;
        draw();
        (_b = o.after) === null || _b === void 0 ? void 0 : _b.call(o);
    }
    let air = null;
    let tag = null;
    let o0;
    let parts = [];
    let jobs = [];
    let raf = 0, prev = 0;
    const loop = (t) => {
        raf = 0;
        if (!board.isConnected) {
            land();
            return;
        }
        const dt = clamp((t - prev) / 1000, .001, .034);
        prev = t;
        jobs = jobs.filter((j) => j(t, dt));
        for (const p of parts)
            p.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%) rotate(${clamp(p.vx * .0006, -.5, .5).toFixed(3)}rad) scale(${p.s.toFixed(3)}, ${(p.s * Math.max(.12, Math.abs(Math.cos(p.a)))).toFixed(3)})`;
        if (jobs.length)
            raf = requestAnimationFrame(loop);
    };
    const job = (f) => { jobs.push(f); if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(loop);
    } };
    const run = (ms, f, wait = 0) => new Promise((ok) => { let a = 0; job((t) => { if (!a)
        a = t + wait; if (t < a)
        return true; const q = clamp((t - a) / ms); f(q); if (q >= 1)
        ok(); return q < 1; }); });
    const layer = () => (board.closest('.drawer-layer') || document.body);
    const lift = () => { if (air)
        return; air = el('div', 'sb-air'); air.setAttribute('aria-hidden', 'true'); layer().append(air); o0 = air.getBoundingClientRect(); };
    const land = () => { jobs = []; parts = []; air === null || air === void 0 ? void 0 : air.remove(); air = null; tag = null; };
    const spot = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2 - o0.left, y: r.top + r.height / 2 - o0.top, s: r.width / BIG }; };
    const make = (k, z) => { const f = el('span', `cb-fly bg-cn-${k}`); f.append(el('i', 'bg-cn-ic')); (air).append(f); const p = { el: f, ...z, vx: 0, vy: 0, a: 0 }; parts.push(p); return p; };
    const metal = (p, k) => { p.el.className = `cb-fly bg-cn-${k}`; };
    const drop = (p) => { p.el.remove(); parts = parts.filter((x) => x !== p); };
    function scoop(k) {
        lift();
        const z = spot((at.get(k)).ic);
        for (let i = seen(have(k)); i > 0; i--)
            make(k, z);
        tag = el('b', 'cb-tag', num(have(k)));
        air === null || air === void 0 ? void 0 : air.append(tag);
    }
    async function home(k) {
        tag === null || tag === void 0 ? void 0 : tag.remove();
        const z = spot((at.get(k)).ic);
        await Promise.all(parts.map((p, i) => { const a = { ...p }; return run(150 + Math.hypot(z.x - a.x, z.y - a.y) * .5, (q) => { const e = both(q); p.x = mix(a.x, z.x, e); p.y = mix(a.y, z.y, e) - Math.sin(q * Math.PI) * 10; p.s = mix(a.s, z.s, e); }, i * 16); }));
        land();
        busy = false;
    }
    let held = null;
    const follow = (t, dt) => {
        if (!held)
            return false;
        const n = parts.length, y0 = held.y - held.up;
        parts.forEach((p, i) => {
            const a = i * 2.4, R = n > 1 ? 4.6 * Math.sqrt(i) : 0, K = 560 - i * 34, c = 2 * Math.sqrt(K) * .76;
            const tx = (held).x + Math.cos(a) * R * 1.25, ty = y0 + Math.sin(a) * R * .8;
            p.vx += ((tx - p.x) * K - p.vx * c) * dt;
            p.vy += ((ty - p.y) * K - p.vy * c) * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.s += (.86 - p.s) * Math.min(1, dt * 14);
        });
        const p = parts[0];
        if (tag && p)
            tag.style.transform = `translate(${(p.x + 26).toFixed(1)}px, ${(p.y - 12).toFixed(1)}px)`;
        return true;
    };
    function aimAt() {
        if (!held)
            return;
        const x = held.x + o0.left, y = held.y - held.up * .45 + o0.top, box = rows.getBoundingClientRect();
        let aim = null;
        let best = 44;
        if (x > box.left - 20 && x < box.right + 20)
            for (const [k, r] of at) {
                const q = r.row.getBoundingClientRect(), d = Math.abs(y - q.top - q.height / 2);
                if (d < best) {
                    best = d;
                    aim = k;
                }
            }
        if (aim === held.k)
            aim = null;
        if (aim === held.aim)
            return;
        held.aim = aim;
        const ok = aim && deal(held.k, aim).get;
        show(held.k, ok ? aim : null);
        if (tag)
            tag.textContent = num(ok ? deal(held.k, (aim)).give : have(held.k));
        if (aim)
            tell(...words(held.k, aim));
        else
            tell('Донесите до монеты, которая нужна.');
    }
    async function trade(a, b) {
        var _a, _b;
        const d = deal(a, b), was = have(b), r = rate(a, b);
        busy = true;
        const [no] = await Promise.all([o.swap({ [a]: -d.give, [b]: d.get }, null), can() ? fall(b) : null]);
        if (!board.isConnected) {
            land();
            return;
        }
        if (no) {
            picked = null;
            await home(a);
            draw();
            (_a = o.after) === null || _a === void 0 ? void 0 : _a.call(o);
            tell(no, true);
            return;
        }
        last = { a, b, n: d.give / r.give, max: d.give / r.give };
        picked = null;
        show(null, null);
        if (can()) {
            const y = (at.get(b));
            y.v.textContent = num(was);
            y.b.classList.toggle('is-empty', !was);
            tell('');
            await toss(a, b, d, was);
        }
        land();
        busy = false;
        if (!board.isConnected)
            return;
        draw();
        (_b = o.after) === null || _b === void 0 ? void 0 : _b.call(o);
        low.scrollIntoView({ block: 'nearest', behavior: can() ? 'smooth' : 'auto' });
    }
    async function fall(b) {
        tag === null || tag === void 0 ? void 0 : tag.remove();
        const z = spot((at.get(b)).ic);
        await Promise.all(parts.map((p, i) => { const f = { ...p }; return run(120 + Math.hypot(z.x - f.x, z.y - f.y) * .5, (q) => { const e = inn(q, 2.2); p.x = mix(f.x, z.x, e); p.y = mix(f.y, z.y - i * 2.2, e); p.s = mix(f.s, z.s, e); p.vx = 0; }, i * 24); }));
    }
    async function toss(a, b, d, was) {
        const x = (at.get(b)), z = spot(x.ic), n = seen(d.get), all = [...parts];
        const S = stage(layer(), {}), k = .5 + n * .06;
        S.run((t) => t < 700);
        press(S, x.b, k);
        shove(S, z, { push: 3 + n * .5, far: 150, ms: 240, list: [...at.values()].filter((r) => r !== x).map((r) => r.b) });
        for (let i = 0; i < 5 + n; i++)
            S.crumb(z.x, z.y + 6, rnd(-150, 150), rnd(-170, -40), { r: rnd(.3, .9), life: rnd(.18, .38) });
        while (all.length < n)
            all.push(make(a, { x: z.x, y: z.y, s: z.s }));
        let down = 0;
        await Promise.all(all.map((p, i) => {
            const f = { ...p }, extra = i >= n, m = extra ? i % n : i, side = n > 1 ? (m / (n - 1) - .5) * 2 : 0, wide = side * Math.min(54, 9 * n), up = 30 + (m % 3) * 9, turn = Math.PI * (1 + 2 * (m % 2));
            let flip = false;
            return run(380 + m * 22, (q) => {
                p.x = z.x + wide * Math.sin(q * Math.PI);
                p.y = mix(f.y, z.y, q) - up * 4 * q * (1 - q);
                p.a = turn * q;
                if (!flip && p.a >= Math.PI / 2) {
                    flip = true;
                    if (extra)
                        drop(p);
                    else
                        metal(p, b);
                }
                if (q >= 1 && !extra) {
                    drop(p);
                    down++;
                    x.v.textContent = num(was + Math.round(d.get * down / n));
                    x.b.classList.remove('is-empty');
                    if (S.live)
                        S.move(x.ic, [{ transform: 'translateY(2px) scale(1.12, .92)' }, { transform: 'none' }], { duration: 110, easing: 'ease-out' });
                }
            });
        }));
        await run(120, () => { });
    }
    const hold = (e) => ({ x: e.clientX - o0.left, y: e.clientY - o0.top });
    let down = null;
    board.addEventListener('pointerdown', (e) => {
        var _a, _b;
        eaten = false;
        if (busy || held || ((_a = o.off) === null || _a === void 0 ? void 0 : _a.call(o)) || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0))
            return;
        const k = (_b = ((e.target).closest('.cb-coin'))) === null || _b === void 0 ? void 0 : _b.dataset.k;
        if (k && have(k))
            down = { k, id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
    });
    const move = (e) => {
        if (held && e.pointerId === held.id) {
            Object.assign(held, hold(e));
            aimAt();
            return;
        }
        if (!down || e.pointerId !== down.id || Math.hypot(e.clientX - down.x, e.clientY - down.y) < SLOP)
            return;
        picked = null;
        scoop(down.k);
        held = { k: down.k, id: down.id, ...hold(e), up: down.touch ? 34 : 0, aim: (undefined) };
        down = null;
        eaten = true;
        aimAt();
        job(follow);
    };
    const up = (e) => {
        down = null;
        if (!held || e.pointerId !== held.id)
            return;
        const { k, aim } = held;
        held = null;
        if (e.type === 'pointerup' && aim && deal(k, aim).get) {
            void trade(k, aim);
            return;
        }
        const why = aim ? words(k, aim)[0] : '';
        busy = true;
        void home(k).then(() => { var _a; show(null, null); (_a = o.after) === null || _a === void 0 ? void 0 : _a.call(o); if (why)
            tell(why, true);
        else
            calm(); });
    };
    let shown = false;
    requestAnimationFrame(() => { shown = true; });
    for (const [n, f] of ([['pointermove', move], ['pointerup', up], ['pointercancel', up]]))
        document.addEventListener(n, function g(e) { if (!board.isConnected && shown) {
            document.removeEventListener(n, g);
            return;
        } f((e)); });
    board.addEventListener('touchmove', (e) => { if (held || down) {
        if (e.cancelable)
            e.preventDefault();
        e.stopPropagation();
    } }, { passive: false });
    board.addEventListener('contextmenu', (e) => e.preventDefault());
    function tap(k) {
        if (eaten) {
            eaten = false;
            return;
        }
        if (busy)
            return;
        if (picked === k) {
            picked = null;
            show(null, null);
            calm();
            return;
        }
        if (!picked) {
            if (!have(k)) {
                tell('Здесь пусто. Потяните сюда другие монеты.', true);
                return;
            }
            picked = k;
            show(k, null);
            tell('Теперь нажмите монету, на которую обменять.');
            return;
        }
        if (!deal(picked, k).get) {
            tell(...words(picked, k));
            return;
        }
        const a = picked;
        scoop(a);
        void trade(a, k);
    }
    draw();
    if (typeof ResizeObserver === 'function')
        new ResizeObserver(fit).observe(board);
    void ((_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { fitted = ''; fit(); }));
    return { el: board, draw, forget() { last = null; }, holds: () => busy || !!held };
}
