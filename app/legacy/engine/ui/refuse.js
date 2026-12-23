// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/refuse.js
import { el, scrollNear } from './tabs/parts.js';
import { noLine } from './tabs/fight.js';
const BLOCKER = ({
    'fight.end': 'fight', fight: 'fight',
    'turn.end': 'turn', 'turn.start': 'turn',
    'hp.heal': 'hp', 'roll.death': 'hp', zero: 'hp', dead: 'hp',
    cond: 'cond', 'form.leave': 'form',
});
export function refusalAt(app, text) {
    const key = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!key)
        return null;
    const w = document.createTreeWalker(app, NodeFilter.SHOW_ELEMENT);
    let found = null;
    let n;
    while ((n = w.nextNode())) {
        const e = (n);
        if (e.children.length > 6 || !(e.textContent || '').replace(/\s+/g, ' ').includes(key))
            continue;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height)
            continue;
        const y = r.top + Math.min(r.height / 2, 12);
        if (y < 0 || y > innerHeight)
            continue;
        const h = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 40))), y);
        if (h && (e.contains(h) || h.contains(e)))
            found = e;
    }
    return found;
}
function showWords(app, text) {
    const say = String(text).trim();
    const top = [...app.querySelectorAll('.drawer-layer.is-open')].at(-1);
    for (const e of (top === null || top === void 0 ? void 0 : top.querySelectorAll('.drawer-body p, .drawer-body div, .drawer-body span')) || []) {
        if (!e.firstElementChild && (e.textContent || '').trim() === say) {
            scrollNear(e);
            return;
        }
    }
}
export function mountRefuse(app, ctx) {
    app.addEventListener('app-refused', (ev) => {
        const { no } = (ev).detail || {};
        if (!(no === null || no === void 0 ? void 0 : no.n) || no.need)
            return;
        const key = BLOCKER[no.go] || BLOCKER[no.code];
        if (key)
            app.dataset.blocker = key;
        else
            delete app.dataset.blocker;
        requestAnimationFrame(() => requestAnimationFrame(() => {
            const done = (out) => () => { out.replaceChildren(el('span', '', 'Готово. Теперь нажмите ещё раз то, что хотели.')); };
            showWords(app, no.n);
            const at = refusalAt(app, no.n);
            if (at) {
                const plain = !at.closest('.fix') && !at.querySelector('.fix') && (at.textContent || '').trim() === String(no.n).trim() && !at.closest('button');
                if (plain) {
                    noLine(ctx, at, no, done(at));
                    scrollNear(at);
                }
                return;
            }
            ctx.drawer.push({
                title: 'Сначала вот что',
                body: (box) => {
                    const out = el('div', 'ft-note refuse-note');
                    box.append(out);
                    noLine(ctx, out, no, done(out));
                },
            });
        }));
    });
    app.addEventListener('app-played', () => { delete app.dataset.blocker; });
}
