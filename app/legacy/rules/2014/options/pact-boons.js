// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/options/pact-boons.js
import { CLASS_IDS } from '../../../engine/format/dict.js';
const boon = (id, n, en, body) => ({ id, n, en, book: 'phb', page: 107, grp: 'pact-boon', ...body });
export const pactBoons = [
    boon('pact-of-the-chain', 'Договор цепи', 'Pact of the Chain', {
        spells: [{ id: 'find-familiar', how: 'known', cls: 'warlock', ritual: true }],
        note: 'особые облики фамильяра: бес, псевдодракон, квазит, спрайт; действием Атака можно отказаться от одной своей атаки — фамильяр атакует реакцией',
    }),
    boon('pact-of-the-blade', 'Договор клинка', 'Pact of the Blade', {
        acts: [{
                id: 'pact-weapon', n: 'Оружие договора', cost: 'action',
                eff: { id: 'pact-weapon', dur: 'disp', weapon: { as: 'pact', make: { range: 'melee', also: { own: 'improved-pact-weapon', ids: ['shortbow', 'longbow', 'light-crossbow', 'heavy-crossbow'] } } }, mods: [{ k: 'atk.magic' }, { k: 'weapon.prof' }, { k: 'atk.weapon', v: 1, if: 'own:improved-pact-weapon & !bonus' }, { k: 'dmg.weapon', v: 1, if: 'own:improved-pact-weapon & !bonus' }] },
                note: 'рукопашное оружие на выбор в пустой руке; вы им владеете; считается магическим; пропадает дальше 5 футов дольше минуты, при новом создании, по вашему слову или при смерти',
            }],
        note: 'часовой ритуал (можно во время короткого отдыха) делает оружием договора магическое оружие, которое вы держите; не артефакт и не разумное',
    }),
    boon('pact-of-the-tome', 'Договор гримуара', 'Pact of the Tome', {
        choose: [{ id: 'tome-cantrips', n: 'Заговоры Книги теней', from: { spells: { lists: Object.keys(CLASS_IDS), lvl: [0] } }, count: 3 }],
        note: 'заговоры книги — только пока Книга теней при вас; потеряли книгу — часовой обряд (можно на отдыхе) даёт новую',
    }),
    boon('pact-of-the-talisman', 'Договор талисмана', 'Pact of the Talisman', {
        book: 'tce', page: 70, opt: 'tce',
        acts: [{ id: 'talisman-d4', n: 'Талисман: +к4 к проверке', hook: 'add-to-roll', cost: 'free', when: 'fail-check', use: { n: 'pb', on: 'long' }, roll: '1d4', note: 'носящий талисман провалил проверку характеристики: прибавить к4, проверка может стать успешной' }],
        note: 'потеряли талисман — часовой обряд (можно на отдыхе) даёт новый, старый рассыпается; после смерти колдуна талисман становится пеплом',
    }),
];
