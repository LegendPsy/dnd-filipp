// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/stay.js
const nameOf = (n) => { const d = n.dataset; return d.act || d.spell || d.atk || d.uid || ''; };
const seenIn = (host) => ([...host.querySelectorAll('.ft-card')]).filter((n) => n.getClientRects().length);
export function stay(host, n) {
    var _a;
    if (!n)
        return null;
    const v = host.getBoundingClientRect(), r = n.getBoundingClientRect(), row = ([...(((_a = n.parentElement) === null || _a === void 0 ? void 0 : _a.children) || [])]), i = row.indexOf(n);
    return { n, l: r.left - v.left, t: r.top - v.top, w: r.width, h: r.height, after: row.slice(i + 1).map(nameOf).filter(Boolean), before: row.slice(0, i).reverse().map(nameOf).filter(Boolean) };
}
export function put(host, s) {
    const n = (s.n.cloneNode(true));
    n.dataset.stay = '1';
    const seat = () => {
        if (n.isConnected)
            return true;
        const all = seenIn(host), next = s.after.map((k) => all.find((x) => nameOf(x) === k)).find(Boolean), prev = next ? null : s.before.map((k) => all.find((x) => nameOf(x) === k)).find(Boolean);
        if (next)
            next.before(n);
        else if (prev)
            prev.after(n);
        else
            return false;
        return true;
    };
    let undo = () => { };
    if (!seat()) {
        const flat = getComputedStyle(host).position === 'static';
        if (flat) {
            host.style.position = 'relative';
            undo = () => { host.style.position = ''; };
        }
        n.style.cssText += `;position:absolute;margin:0;z-index:3;left:${s.l - host.clientLeft + host.scrollLeft}px;top:${s.t - host.clientTop + host.scrollTop}px;width:${s.w}px;height:${s.h}px`;
        host.append(n);
    }
    const eye = new MutationObserver(() => { seat(); });
    eye.observe(host, { childList: true, subtree: true });
    let on = true;
    return { n, drop() {
            if (!on)
                return;
            on = false;
            eye.disconnect();
            const all = [];
            const walk = (box, up) => { for (const x of ([...box.children])) {
                if (x === n || !(x instanceof HTMLElement) || !x.getClientRects().length)
                    continue;
                const r = x.getBoundingClientRect();
                all.push({ x, up, l: r.left, t: r.top });
                if (!x.matches('.ft-card, button'))
                    walk(x, x);
            } };
            walk(host, null);
            n.remove();
            undo();
            const gone = new Map(all.map((o) => { const r = o.x.getBoundingClientRect(); return [o.x, [o.l - r.left, o.t - r.top]]; }));
            for (const { x, up } of all) {
                const d = gone.get(x) || [0, 0], u = (up && gone.get(up)) || [0, 0], dx = d[0] - u[0], dy = d[1] - u[1];
                if (Math.abs(dx) + Math.abs(dy) > 2)
                    x.animate([{ translate: `${dx}px ${dy}px` }, { translate: `${-dx * .03}px ${-dy * .03}px`, offset: .75 }, { translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.4, 0, .2, 1)' });
            }
        } };
}
