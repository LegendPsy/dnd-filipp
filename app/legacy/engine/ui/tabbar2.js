// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabbar2.js
import { icon } from './icons.js';
import { isV2 } from './ver.js';
const PAD = 6;
const MIN = 44;
export function namesFor(words, room) {
    if (!words.length || Math.max(...words) + PAD <= room / words.length)
        return 'even';
    return words.reduce((s, w) => s + Math.max(MIN, w + PAD), 0) <= room ? 'own' : 'on';
}
export function mountBar2(app, bar, o) {
    const shown = () => ([...bar.querySelectorAll('.tab')]).filter((b) => !b.hidden);
    const label = (b) => (b.querySelector('.tab-n'));
    let measured = '';
    function side(b) {
        const old = (b.querySelector('.tab-rev'));
        const t = isV2() ? o.other(b) : null;
        if (!t || t.off) {
            old === null || old === void 0 ? void 0 : old.remove();
            return;
        }
        if ((old === null || old === void 0 ? void 0 : old.dataset.icon) === t.icon)
            return;
        const rev = document.createElement('span');
        rev.className = 'tab-rev';
        rev.dataset.icon = t.icon;
        rev.append(icon(t.icon, 'tab-rev-ic'));
        old === null || old === void 0 ? void 0 : old.remove();
        b.prepend(rev);
    }
    function edge() {
        const vis = shown();
        const i = vis.findIndex((b) => b.classList.contains('is-on'));
        const at = !isV2() || i < 0 ? '' : (i === 0 ? 'l' : '') + (i === vis.length - 1 ? 'r' : '');
        if (at)
            app.dataset.tabEdge = at;
        else
            delete app.dataset.tabEdge;
    }
    function names() {
        if (!isV2() || !bar.isConnected)
            return;
        const vis = shown();
        const words = vis.map((b) => {
            const l = label(b);
            const list = [l.textContent || ''];
            if (b.dataset.tab === 'fight')
                list.push('В бою');
            if (b.classList.contains('is-coin') && l.dataset.alt)
                list.push(l.dataset.alt);
            return list;
        });
        const cs = getComputedStyle(bar);
        const room = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        if (!(room > 0))
            return;
        const key = room + '|' + words.map((w) => [...w].sort().join('/')).join('|');
        if (key === measured)
            return;
        measured = key;
        const rule = document.createElement('span');
        rule.className = 'tab-rule';
        rule.setAttribute('aria-hidden', 'true');
        for (const w of words.flat()) {
            const s = document.createElement('span');
            s.textContent = w;
            rule.append(s);
        }
        bar.append(rule);
        const wide = [...rule.children].map((s) => s.getBoundingClientRect().width);
        rule.remove();
        let k = 0;
        bar.dataset.names = namesFor(words.map((w) => Math.max(...w.map(() => wide[k++]))), room);
    }
    function paint() {
        const fight = (bar.querySelector('.tab[data-tab="fight"] .tab-n'));
        if (!isV2()) {
            if (!('names' in bar.dataset))
                return;
            delete bar.dataset.names;
            measured = '';
            fight === null || fight === void 0 ? void 0 : fight.removeAttribute('data-alt');
            for (const b of bar.querySelectorAll('.tab'))
                side((b));
            edge();
            return;
        }
        if (fight)
            fight.dataset.alt = 'В бою';
        for (const b of (bar.querySelectorAll('.tab')))
            if (!b.dataset.flip)
                side(b);
        names();
        edge();
    }
    const again = () => {
        if (!bar.isConnected) {
            removeEventListener('resize', again);
            return;
        }
        measured = '';
        names();
    };
    addEventListener('resize', again);
    return { paint, side, edge };
}
export const flipBody = (b) => (isV2() ? b.querySelector('.tab-ic') : null) || b;
export function flipRev(b, from, to, ms) {
    const rev = isV2() ? b.querySelector('.tab-rev') : null;
    rev === null || rev === void 0 ? void 0 : rev.animate([{ transform: `perspective(120px) rotateY(${from}deg)` }, { transform: `perspective(120px) rotateY(${to}deg)` }], { duration: ms, easing: from ? 'cubic-bezier(.5, 0, .9, .6)' : 'cubic-bezier(.25, .55, .55, 1)' });
}
