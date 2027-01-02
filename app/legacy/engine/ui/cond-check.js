// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/cond-check.js
import { CONDITIONS } from '../format/dict.js';
import { condsText } from '../core/when.js';
import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';
const VS = { poisoned: ['poisoned', 'poison'], grappled: ['grappled', 'grapple'] };
export const cname = (id) => (CONDITIONS[(id)] || id);
const low = (id) => cname(id).toLowerCase();
export function condCheck(hero, rules, ids, d) {
    var _a, _b, _c, _d, _e, _f, _g;
    const had = new Set((((_a = hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => c.id));
    const nowExh = ((_b = hero.state) === null || _b === void 0 ? void 0 : _b.exh) || 0;
    const notes = {};
    const note = (id) => (notes[id] || (notes[id] = { lines: [] }));
    const s0 = derive(hero, rules);
    const cmds = [
        ...ids.filter((id) => !d.on.has(id) && had.has(id)).map((id) => ({ t: 'cond.off', id })),
        ...(d.exh !== nowExh ? [{ t: 'exh.set', n: d.exh }] : []),
        ...ids.filter((id) => d.on.has(id) && !had.has(id)).map((id) => ({ t: 'cond.on', id })),
    ];
    const skip = new Set();
    let h = hero;
    for (const cmd of cmds) {
        const r = apply(h, cmd, rules);
        if (!r.no) {
            h = r.hero;
            continue;
        }
        if (cmd.t !== 'cond.on')
            continue;
        skip.add(cmd.id);
        const n = note(cmd.id);
        n.no = true;
        const src = r.no.code === 'immune' ? (_c = derive(h, rules).defense.src) === null || _c === void 0 ? void 0 : _c[`cimm.${cmd.id}`] : undefined;
        n.lines.push({ t: r.no.code === 'immune' ? `У героя иммунитет: состояние «${cname(cmd.id)}» на него не действует. «Применить» его пропустит.` : `${r.no.n}.`, src });
    }
    const s1 = derive(h, rules);
    for (const id of ids) {
        if (!d.on.has(id) || skip.has(id))
            continue;
        const fresh = !had.has(id);
        if (fresh) {
            const by = new Map();
            for (const h of s1.hints || []) {
                if (h.k !== `cimm.${id}` || !((_d = h.ask) === null || _d === void 0 ? void 0 : _d.length))
                    continue;
                const w = condsText(h.ask).join(', ');
                by.set(w, { w, src: [...(((_e = by.get(w)) === null || _e === void 0 ? void 0 : _e.src) || []), h.src] });
            }
            for (const x of by.values())
                note(id).lines.push({ t: `Не включайте, если его накладывает ${x.w.replace(/^(цель — |против: )/, '')}: от этого у вас защита.`, src: x.src });
        }
        if (fresh) {
            const words = VS[id] || [id];
            for (const [k, how] of [['adv.save', 'с преимуществом'], ['dis.save', 'с помехой']]) {
                const hs = (s1.hints || []).filter((x) => x.k === k && String(x.if || '').split(/\s+/).some((w) => {
                    const m = /^vs:(.+)$/.exec(w);
                    return m && m[1].split('|').some((v) => words.includes(v));
                }));
                if (hs.length)
                    note(id).lines.push({ t: `Если мастер просит спасбросок против этого состояния, вы бросаете его ${how}. Бросьте до того, как включать.`, src: hs.map((x) => x.src).filter(Boolean) });
            }
            const with_ = [...new Set([...(((_f = rules.conditions.get(id)) === null || _f === void 0 ? void 0 : _f.implies) || []), ...(id === 'unconscious' ? ['prone'] : [])])];
            if (with_.length)
                note(id).lines.push({ t: `Вместе с ним сами включатся: ${with_.map(low).join(', ')}.${id === 'unconscious' ? ' Оружие из рук падает.' : ''}` });
            const paused = (s1.paused || []).filter((p) => {
                var _a;
                return !(s0.paused || []).includes(p)
                    && (((_a = rules.conditions.get(id)) === null || _a === void 0 ? void 0 : _a.mods) || []).some((m) => m.k === `cimm.${p}`);
            });
            if (paused.length)
                note(id).lines.push({ t: `Пока оно на вас, ${paused.map(low).join(', ')} не действует, но и не снимается.` });
        }
    }
    const own = new Set((((_g = h.state) === null || _g === void 0 ? void 0 : _g.cond) || []).map((c) => c.id));
    for (const id of ids) {
        if (had.has(id) || d.on.has(id) || !(s1.cond || []).includes(id))
            continue;
        const by = [...d.on].filter((o) => { var _a; return !skip.has(o) && ((((_a = rules.conditions.get(o)) === null || _a === void 0 ? void 0 : _a.implies) || []).includes(id) || (o === 'unconscious' && id === 'prone')); });
        if (!by.length)
            continue;
        const n = note(id);
        n.held = by;
        n.lines.push({ t: own.has(id)
                ? `Включится само вместе с ${by.map((o) => `«${cname(o)}»`).join(', ')}. Останется и после него: снимите, когда встанете.`
                : `Держится, пока на герое ${by.map(low).join(', ')}. Снимите ${by.length > 1 ? 'их' : 'его'} — уйдёт и это.` });
    }
    return { cmds: cmds.filter((c) => !(c.t === 'cond.on' && skip.has(c.id))), notes, skip };
}
