// Бумажные правила: варианты по группам (метамагия, боевые стили, приёмы). Редакция 2014, сверено с dnd.su.

/** @param {string} id @param {string} n @param {number|string} pay @param {any[]} alter @param {any} [more] */
const mm = (id, n, pay, alter, more = {}) => {
  const { book = 'phb', opt, ...act } = more;
  return {
    id, n, book, grp: 'metamagic', ...(opt ? { opt } : {}),
    acts: [{ id: `mm-${id}`, cost: 'free', pay: [{ res: 'sorcery-points', n: pay }], alter, ...act }],
  };
};

export const metamagic = [
  mm('careful', 'Аккуратное заклинание', 1, [{ k: 'protect', v: 'max(1, mod.cha)' }], { if: 'has:save' }),
  mm('distant', 'Далёкое заклинание', 1, [{ k: 'range', v: 2 }], { if: 'has:range' }),
  mm('empowered', 'Усиленное заклинание', 1, [{ k: 'dmg.reroll', v: 'max(1, mod.cha)' }], { if: 'has:dmg', combo: true }),
  mm('extended', 'Продлённое заклинание', 1, [{ k: 'dur', v: 2 }], { if: 'has:dur' }),
  mm('heightened', 'Непреодолимое заклинание', 3, [{ k: 'save.dis', v: 1 }], { if: 'has:save' }),
  mm('quickened', 'Ускоренное заклинание', 2, [{ k: 'time', v: 'bonus' }], { if: 'time:action' }),
  mm('subtle', 'Неуловимое заклинание', 1, [{ k: 'comp', v: 'VS' }]),
  mm('twinned', 'Удвоенное заклинание', 'max(1, slot)', [{ k: 'target', v: 1 }], { if: 'has:one-target' }),
  mm('seeking', 'Ищущее заклинание', 2, [{ k: 'atk.reroll' }], { book: 'tce', opt: 'tce', if: 'has:atk' }),
  mm('transmuted', 'Преобразованное заклинание', 1, [{ k: 'dmg.type', v: ['acid', 'cold', 'fire', 'elec', 'poi', 'snd'] }], {
    book: 'tce', opt: 'tce', if: 'type:acid|cold|fire|elec|poi|snd',
  }),
];

export const styles = [
  { id: 'archery', n: 'Стрельба', book: 'phb', grp: 'fighting-style', mods: [{ k: 'atk.ranged-weapon', v: 2 }] },
  { id: 'defense', n: 'Оборона', book: 'phb', grp: 'fighting-style', mods: [{ k: 'ac', v: 1, if: 'armor:any' }] },
  { id: 'dueling', n: 'Дуэлянт', book: 'phb', grp: 'fighting-style', mods: [{ k: 'dmg.melee-weapon', v: 2, if: 'wield:one' }] },
  { id: 'great-weapon', n: 'Сражение большим оружием', book: 'phb', grp: 'fighting-style', mods: [{ k: 'dmg.reroll', v: 2, if: 'atk:melee & weapon:two-handed|versatile & wield:two' }] },
  {
    id: 'protection', n: 'Защита', book: 'phb', grp: 'fighting-style',
    acts: [{ id: 'protection', cost: 'reaction', when: 'ally-attacked', if: 'shield', note: 'помеха атакующему' }],
  },
  { id: 'two-weapon', n: 'Сражение двумя оружиями', book: 'phb', grp: 'fighting-style', mods: [{ k: 'dmg.offhand.mod' }] },
  {
    id: 'superior-technique', n: 'Превосходящая техника', book: 'tce', opt: 'tce', grp: 'fighting-style',
    res: [{ id: 'superior-technique-die', n: 'Кость превосходства (к6)', max: 1, on: 'short', die: 6 }],
    choose: [{ id: 'superior-technique-maneuver', n: 'Приём', from: { grp: 'maneuver' } }],
  },
];

const DIE = '1d(x.sup_die)';
const DC = 'x.sup_dc';
/** @param {string} id @param {string} n @param {any} act */
const man = (id, n, act) => ({
  id, n, book: 'phb', grp: 'maneuver',
  acts: [{ id: `man-${id}`, pay: [{ res: 'superiority-dice' }], payAlt: [{ res: 'superior-technique-die' }], hook: 'maneuver', ...act }],
});

export const maneuvers = [
  man('precision-attack', 'Точная атака', { cost: 'free', when: 'attack', roll: DIE, note: 'прибавить к броску атаки' }),
  man('trip-attack', 'Атака с подсечкой', {
    cost: 'free', when: 'hit', dmg: [{ d: DIE, t: 'weapon' }], save: { ab: 'str', dc: DC }, cond: [{ id: 'prone' }],
  }),
  man('riposte', 'Ответный удар', { cost: 'reaction', when: 'missed-me', atk: 'melee-weapon', dmg: [{ d: DIE, t: 'weapon' }] }),
  man('menacing-attack', 'Угрожающая атака', {
    cost: 'free', when: 'hit', dmg: [{ d: DIE, t: 'weapon' }], save: { ab: 'wis', dc: DC }, cond: [{ id: 'frightened', end: 'turn-end' }],
  }),
  man('parry', 'Парирование', { cost: 'reaction', when: 'hit-melee', roll: `${DIE} + mod.dex`, eff: { dur: 'inst', mods: [{ k: 'dmg.taken', v: `-(${DIE} + mod.dex)` }] } }),
  man('pushing-attack', 'Толкающая атака', {
    cost: 'free', when: 'hit', dmg: [{ d: DIE, t: 'weapon' }], save: { ab: 'str', dc: DC }, note: 'отталкивает на 15 футов',
  }),
];

export const options = [...metamagic, ...styles, ...maneuvers];
