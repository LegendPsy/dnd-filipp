// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/options/fighting-styles.js
const style = (id, n, en, body, more = {}) => {
    const { book = 'phb', page = 72 } = more;
    return { id, n, en, book, page, grp: 'fighting-style', ...(book === 'phb' ? { srd: true } : { opt: 'tce' }), ...body };
};
export const fightingStyles = [
    style('archery', 'Стрельба', 'Archery', { mods: [{ k: 'atk.ranged-weapon', v: 2, if: '!atk:throw & !with:deflect-missiles-throw' }] }),
    style('defense', 'Оборона', 'Defense', { mods: [{ k: 'ac', v: 1, if: 'armor:any' }] }),
    style('dueling', 'Дуэлянт', 'Dueling', { mods: [{ k: 'dmg.melee-weapon', v: 2, if: 'wield:one & !atk:unarmed' }, { k: 'dmg.ranged-weapon', v: 2, if: 'wield:one & atk:throw' }] }),
    style('great-weapon-fighting', 'Сражение большим оружием', 'Great Weapon Fighting', {
        mods: [{ k: 'dmg.reroll', v: 2, if: 'atk:melee & weapon:two-handed|versatile & wield:two' }],
    }),
    style('protection', 'Защита', 'Protection', {
        acts: [{ id: 'protection', n: 'Защита', cost: 'reaction', when: 'ally-attacked', if: 'shield', note: 'атакующий бросает с помехой; цель — не вы, в 5 футах от вас, вы её видите' }],
    }),
    style('two-weapon-fighting', 'Сражение двумя оружиями', 'Two-Weapon Fighting', { mods: [{ k: 'dmg.offhand.mod' }] }),
    style('blind-fighting', 'Слепой бой', 'Blind Fighting', { mods: [{ k: 'sense.blindsight', v: 10 }] }, { book: 'tce', page: 41 }),
    style('interception', 'Перехват', 'Interception', {
        acts: [{ id: 'interception', n: 'Перехват', cost: 'reaction', when: 'ally-hit', if: 'wield:guard', roll: '1d10 + pb', note: 'урон цели меньше на выпавшее (не ниже 0); в руках щит или оружие' }],
    }, { book: 'tce', page: 41 }),
    style('superior-technique', 'Превосходящая техника', 'Superior Technique', {
        res: [{ id: 'superior-technique-die', n: 'Кость превосходства (Превосходящая техника)', max: 1, on: 'short', die: 6 }],
        choose: [{ id: 'superior-technique-maneuver', n: 'Приём', from: { grp: 'maneuver' } }],
    }, { book: 'tce', page: 41 }),
    style('thrown-weapon-fighting', 'Бой метательным оружием', 'Thrown Weapon Fighting', {
        mods: [{ k: 'dmg.ranged-weapon', v: 2, if: 'weapon:thrown' }],
    }, { book: 'tce', page: 42 }),
    style('unarmed-fighting', 'Рукопашный бой', 'Unarmed Fighting', {
        mods: [{ k: 'unarmed.die', v: 6 }, { k: 'unarmed.die', v: 8, if: 'wield:none & !shield' }],
        acts: [{ id: 'unarmed-fighting-grapple', n: 'Сдавить схваченного', cost: 'free', when: 'turn-start', if: 'turn:own', turnOnce: 'unarmed-fighting-grapple', dmg: [{ d: '1d4', t: 'blunt' }], note: 'одно существо, которое вы держите в захвате' }],
    }, { book: 'tce', page: 42 }),
    style('blessed-warrior', 'Благословенный воин', 'Blessed Warrior', {
        choose: [{ id: 'blessed-warrior-cantrips', n: 'Два заговора жреца', from: { spells: { lists: ['cleric'], lvl: [0] } }, count: 2, ab: 'cha', swap: 'level' }],
    }, { book: 'tce', page: 53 }),
    style('druidic-warrior', 'Друидический воин', 'Druidic Warrior', {
        choose: [{ id: 'druidic-warrior-cantrips', n: 'Два заговора друида', from: { spells: { lists: ['druid'], lvl: [0] } }, count: 2, ab: 'wis', swap: 'level' }],
    }, { book: 'tce', page: 57 }),
];
export const FIGHTER_STYLES = ['archery', 'defense', 'dueling', 'great-weapon-fighting', 'protection', 'two-weapon-fighting',
    'blind-fighting', 'interception', 'superior-technique', 'thrown-weapon-fighting', 'unarmed-fighting'];
export const PALADIN_STYLES = ['defense', 'dueling', 'great-weapon-fighting', 'protection', 'blessed-warrior', 'blind-fighting', 'interception'];
export const RANGER_STYLES = ['archery', 'defense', 'dueling', 'two-weapon-fighting', 'blind-fighting', 'druidic-warrior', 'thrown-weapon-fighting'];
