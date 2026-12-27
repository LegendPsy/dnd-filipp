// Жрецы всех доменов для эффектов (порция 5.6): один и тот же герой, меняются домен, уровень и умение 8 уровня.
const KIT = [{ uid: 'c1', id: 'mace', eq: 'main', rdy: true }, { uid: 'c2', id: 'shield', eq: 'shield' }, { uid: 'c3', id: 'chain-mail', eq: 'armor' }, { uid: 'c4', id: 'light-crossbow', rdy: true }, { uid: 'c5', id: 'crossbow-bolts', n: 20 }];
/** Домены, у которых на 8 уровне Мощное колдовство, а не Божественный удар. */
const POTENT = ['knowledge', 'light', 'arcana', 'grave', 'peace'];

/** @param {string} dom домен без приставки @param {{n?: number, blessed?: boolean, state?: any}} [o] n — уровень, blessed — «Благословенные удары» из «Котла Таши» @returns {any} */
export const clericHero = (dom, { n = 10, blessed = false, state = {} } = {}) => {
  const potent = POTENT.includes(dom);
  return {
    fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-cl-${dom}`, who: { name: 'Жрец' },
    build: {
      gen: 'array', base: { str: 14, dex: 12, con: 13, int: 8, wis: 15, cha: 10 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: n }, (_, i) => ({ cls: 'cleric', hp: i ? 'avg' : 'max', ...(i ? {} : { sub: `${dom}-domain` }), picks: {
        ...(i === 0 ? { 'cleric-skills': ['insight', 'medicine'], 'cleric-cantrips': ['sacred-flame', 'guidance', 'thaumaturgy'] } : {}),
        ...(i === 7 ? { [potent ? `${dom}-potent-pick` : `${dom}-strike-pick`]: [blessed ? `${dom}-blessed-strikes` : potent ? `${dom}-potent-spellcasting` : `${dom}-divine-strike`] } : {}),
      } })),
    },
    state: { hp: { cur: 44, temp: 0 }, slots: { used: { 1: 2, 2: 1 } }, prep: { cleric: ['cure-wounds', 'healing-word', 'bless', 'guiding-bolt', 'shield-of-faith', 'aid', 'spiritual-weapon'] }, ...state },
    bag: { items: structuredClone(KIT) },
  };
};
