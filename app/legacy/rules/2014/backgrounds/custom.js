// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/custom.js
import { langAny, skillPick, toolPick } from './common.js';
const SAME = new Set(['criminal-contact-spy', 'bad-reputation-sailor']);
const lend = (f, book) => {
    const { spells: _own, grp: _grp, note: _note, ...rest } = f;
    return { ...rest, book: f.book || book };
};
export function customBackground(all, extra) {
    const feats = new Map();
    for (const g of all)
        for (const f of [...(g.feats || []), ...(g.alt || [])])
            if (!SAME.has(f.id) && !feats.has(f.id))
                feats.set(f.id, lend(f, g.book));
    for (const f of extra)
        feats.set(f.id, lend(f, f.book));
    return {
        id: 'custom-background', n: 'Своя предыстория', en: 'Custom Background', book: 'phb', page: 125, skills: [], feats: [],
        choose: [
            skillPick('custom-background-skills', 'any', 2),
            {
                id: 'custom-background-prof', n: 'Инструменты и языки',
                from: { opts: [
                        { id: 'custom-background-two-langs', n: 'Два языка', choose: [langAny('custom-background-langs', 2)] },
                        { id: 'custom-background-mixed', n: 'Инструмент и язык', choose: [toolPick('custom-background-tool', 'any'), langAny('custom-background-lang')] },
                        { id: 'custom-background-two-tools', n: 'Два инструмента', choose: [toolPick('custom-background-tools', 'any', 'Инструменты', 2)] },
                    ] },
            },
            { id: 'custom-background-feature', n: 'Умение предыстории', from: { opts: [...feats.values()] } },
        ],
        kit: 'any',
    };
}
