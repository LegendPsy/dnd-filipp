// «Своя предыстория» (PHB, стр. 125–126, «Настройка предыстории»): любые два навыка, всего два инструмента или языка,
// снаряжение одной из предысторий целиком и умение любой предыстории. Список умений собирается сам из остальных записей.
import { langAny, skillPick, toolPick } from './common.js';

/** Одинаковые умения разновидностей: оставляем одно имя в списке. */
const SAME = new Set(['criminal-contact-spy', 'bad-reputation-sailor']);

/**
 * Умение другой предыстории без списка заклинаний гильдии или колледжа: он идёт с самой предысторией, а не с умением.
 * @param {any} f @param {string} book
 */
const lend = (f, book) => {
  const { spells: _own, grp: _grp, note: _note, ...rest } = f;
  return { ...rest, book: f.book || book };
};

/** @param {any[]} all остальные предыстории @param {any[]} extra необязательные умения (группа bg-feature) */
export function customBackground(all, extra) {
  /** @type {Map<string, any>} */
  const feats = new Map();
  for (const g of all) for (const f of [...(g.feats || []), ...(g.alt || [])]) if (!SAME.has(f.id) && !feats.has(f.id)) feats.set(f.id, lend(f, g.book));
  for (const f of extra) feats.set(f.id, lend(f, f.book));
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
