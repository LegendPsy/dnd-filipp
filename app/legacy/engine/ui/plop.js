// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/plop.js
let cur = null;
export function plopOff() {
    cur === null || cur === void 0 ? void 0 : cur.remove();
    cur = null;
}
export function plop(layer, sec) {
    plopOff();
    const host = layer.parentElement;
    if (!host)
        return;
    const a = host.getBoundingClientRect();
    const b = sec.getBoundingClientRect();
    const n = document.createElement('div');
    n.className = 'card-plop';
    n.setAttribute('aria-hidden', 'true');
    n.style.left = `${b.left + b.width / 2 - a.left}px`;
    n.style.top = `${b.top + b.height / 2 - a.top}px`;
    n.style.setProperty('--w', `${b.width}px`);
    const slit = document.createElement('i');
    slit.className = 'card-plop-slit';
    const ring = document.createElement('i');
    ring.className = 'card-plop-ring';
    n.append(slit, ring);
    host.append(n);
    cur = n;
    const off = () => { if (cur === n)
        cur = null; n.remove(); };
    ring.addEventListener('animationend', off);
    setTimeout(off, 1000);
}
