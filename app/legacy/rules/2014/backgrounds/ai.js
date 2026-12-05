// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/ai.js
import { feat, langAny, toolPick, named, TALK } from './common.js';
const b = { book: 'ai' };
export const ai = [
    {
        ...b, id: 'gambler', n: 'Азартный игрок', en: 'Gambler', skills: ['deception', 'insight'],
        choose: [toolPick('gambler-gaming', 'gaming', 'Игровой набор'), langAny('gambler-lang')],
        equip: [{ any: 'gaming' }, named('Талисман'), { id: 'fine-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('never-tell-me-the-odds', 'Не говори мне о шансах', TALK)],
    },
    {
        ...b, id: 'plaintiff', n: 'Истец', en: 'Plaintiff', skills: ['medicine', 'persuasion'],
        choose: [toolPick('plaintiff-tool', 'artisan', 'Ремесленные инструменты'), langAny('plaintiff-lang')],
        equip: [{ any: 'artisan' }, { id: 'fine-clothes' }], gold: '20 gp', feats: [feat('legal-expertise', 'Юридическая подкованность', TALK)],
    },
    {
        ...b, id: 'failed-merchant', n: 'Неудавшийся торговец', en: 'Failed Merchant', skills: ['investigation', 'persuasion'],
        choose: [toolPick('failed-merchant-tool', 'artisan', 'Ремесленные инструменты'), langAny('failed-merchant-lang')],
        equip: [{ any: 'artisan' }, { id: 'merchants-scale' }, { id: 'fine-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('supply-chain', 'Цепочка поставок', TALK)],
    },
    {
        ...b, id: 'celebrity-adventurers-scion', n: 'Потомок знаменитого авантюриста', en: "Celebrity Adventurer's Scion", skills: ['perception', 'performance'], tools: ['disguise-kit'],
        choose: [langAny('scion-langs', 2)],
        equip: [{ id: 'disguise-kit' }, { id: 'fine-clothes' }, { id: 'pouch' }], gold: '30 gp', feats: [feat('celebrity-name', 'Известное имя', TALK)],
    },
    {
        ...b, id: 'rival-intern', n: 'Стажёр конкурента', en: 'Rival Intern', skills: ['history', 'investigation'],
        choose: [toolPick('rival-intern-tool', 'artisan', 'Ремесленные инструменты'), langAny('rival-intern-lang')],
        equip: [{ any: 'artisan' }, named('Бухгалтерская книга от предыдущего работодателя'), { id: 'fine-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('informant', 'Информатор', TALK)],
    },
];
