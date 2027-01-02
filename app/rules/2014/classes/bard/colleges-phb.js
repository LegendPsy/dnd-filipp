// Коллегии барда из «Книги игрока» 2014: Знаний (стр. 54) и Доблести (стр. 55).
// Сверка: английский оригинал (зеркало 5etools, class-bard.json). Русские названия сверены со страницами dnd.su.

import { BARD, BI, ALL_LISTS } from './parts.js';

/** @type {any} */
export const lore = {
  id: 'lore', n: 'Коллегия знаний', en: 'College of Lore', book: 'phb', page: 54, srd: true, cls: BARD,
  levels: { 3: ['lore-proficiencies', 'cutting-words'], 6: ['additional-magical-secrets'], 14: ['peerless-skill'] },
  feats: [
    // Владение тремя любыми навыками.
    { id: 'lore-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', choose: [{ id: 'lore-skills', n: 'Три навыка', from: { skills: 'any' }, count: 3 }] },
    {
      // Реакцией: видимое существо в 60 футах бросает атаку, проверку или урон — потратить вдохновение и вычесть кость.
      // Можно после броска, до объявления итога. Не действует на того, кто вас не слышит или невосприимчив к очарованию.
      id: 'cutting-words', n: 'Острое словцо', en: 'Cutting Words',
      acts: [{ id: 'cutting-words', n: 'Острое словцо', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit'], pay: BI, range: 60, roll: '1d(die)', less: 'roll', note: 'выпавшее вычитается из атаки, проверки или урона существа; на тех, кто не слышит или невосприимчив к очарованию, не действует' }],
    },
    {
      // Два заклинания любых классов (круг, который вы можете накладывать, или заговор); заклинания барда, но не в счёт известных.
      id: 'additional-magical-secrets', n: 'Дополнительные тайны магии', en: 'Additional Magical Secrets',
      choose: [{ id: 'additional-magical-secrets', n: 'Дополнительные тайны магии', from: { spells: { lists: ALL_LISTS, lvl: 'slot+0' } }, count: { 6: 2 }, swap: 'level', swapWith: 'bard-spells', swapFrom: { spells: { lists: [BARD], lvl: 'slot' } } }],
    },
    {
      // Своя проверка характеристики: потратить вдохновение и прибавить кость (после броска, до объявления итога).
      id: 'peerless-skill', n: 'Непревзойдённый навык', en: 'Peerless Skill',
      acts: [{ id: 'peerless-skill', n: 'Непревзойдённый навык', hook: 'add-to-roll', cost: 'free', when: 'check', pay: BI, roll: '1d(die)', note: 'к любой своей проверке характеристики, не только проваленной; можно решить после броска к20, но до объявления итога' }],
    },
  ],
};

/** @type {any} */
export const valor = {
  id: 'valor', n: 'Коллегия доблести', en: 'College of Valor', book: 'phb', page: 55, cls: BARD,
  levels: { 3: ['valor-proficiencies', 'combat-inspiration'], 6: ['valor-extra-attack'], 14: ['battle-magic'] },
  feats: [
    // Средние доспехи, щиты, воинское оружие.
    { id: 'valor-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.armor.medium' }, { k: 'prof.armor.shield' }, { k: 'prof.weapon.martial' }] },
    {
      // Существо с вашей костью вдохновения может прибавить её к урону оружием, или реакцией — к КД против атаки (увидев бросок).
      id: 'combat-inspiration', n: 'Боевое вдохновение', en: 'Combat Inspiration',
      note: 'кость вдохновения у союзника: к урону оружием только что сделанному, или реакцией к КД против атаки по нему',
    },
    { id: 'valor-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
    {
      // Действием наложили заклинание барда — одна атака оружием бонусным действием.
      id: 'battle-magic', n: 'Боевая магия', en: 'Battle Magic',
      acts: [{ id: 'battle-magic', n: 'Боевая магия', cost: 'bonus', if: 'turn:own', afterAct: 'spell', grant: { n: 1, only: 'weapon' }, note: 'одна атака оружием, если в этот ход вы действием наложили заклинание барда' }],
    },
  ],
};

/** Коллегии «Книги игрока». @type {any[]} */
export const collegesPhb = [lore, valor];
