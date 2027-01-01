// Происхождение чародея из «Драконьего копья: Тени Королевы драконов»: Лунное чародейство.
// Внесено заново из правил (тред D1), сверено с dnd.su (класс 101-sorcerer).

const SORC = 'sorcerer';

/** Таблица «Лунные заклинания»: фаза → заклинания на уровнях чародея 1, 3, 5, 7, 9. */
const LUNAR = {
  full: ['shield', 'lesser-restoration', 'dispel-magic', 'death-ward', 'rarys-telepathic-bond'],
  new: ['ray-of-sickness', 'blindness-deafness', 'vampiric-touch', 'confusion', 'hold-monster'],
  crescent: ['color-spray', 'alter-self', 'phantom-steed', 'hallucinatory-terrain', 'mislead'],
};
/** @param {string} ph */
const PHASE = (ph) => `mode:lunar-phase=${ph}`;
/** «Лунные дары»: школы фазы. */
const PHASE_SCHOOLS = { full: 'abjuration|divination', new: 'enchantment|necromancy', crescent: 'illusion|transmutation' };

/**
 * «Лунный феномен» одной фазы: бонусным действием, пока фаза ваша; раз до продолжительного отдыха или за 5 единиц.
 * @param {'full'|'new'|'crescent'} ph @param {object} more
 */
const phenomenon = (ph, more) => ({
  id: `lunar-phenomenon-${ph}`, cost: 'bonus', spot: 'bar', if: PHASE(ph), use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }], ...more,
});

/** @type {any} */
export const lunarSorcery = {
  id: 'lunar-sorcery', n: 'Лунное чародейство', en: 'Lunar Sorcery', book: 'dsotdq', cls: SORC,
  levels: { 1: ['lunar-embodiment', 'moon-fire'], 6: ['lunar-boons', 'waxing-and-waning'], 14: ['lunar-empowerment'], 18: ['lunar-phenomenon'] },
  feats: [
    {
      // Заклинания всех трёх фаз известны вне лимита. Фазу выбирают после каждого продолжительного отдыха.
      // 1 круг своей фазы — раз до продолжительного отдыха без ячейки (с 6 уровня так у каждой фазы, пока она текущая).
      id: 'lunar-embodiment', n: 'Лунное воплощение', en: 'Lunar Embodiment',
      spells: [
        ...Object.values(LUNAR).flatMap((list) => list.map((id, i) => ({ id, how: 'known', cls: SORC, at: 1 + 2 * i }))),
        ...Object.entries(LUNAR).map(([ph, list]) => ({ id: list[0], how: 'innate', cls: SORC, slot: 1, if: PHASE(ph), use: { n: 1, on: 'long' } })),
      ],
      modes: [{
        id: 'lunar-phase', n: 'Фаза луны', set: 'long',
        opts: [{ id: 'full', n: 'Полнолуние' }, { id: 'new', n: 'Новолуние' }, { id: 'crescent', n: 'Полумесяц' }],
        // «Убывание и рост» (6 уровень): бонусным действием за 1 единицу сменить фазу
        change: { id: 'waxing-and-waning', n: 'Сменить фазу луны', cost: 'bonus', at: 6, pay: [{ res: 'sorcery-points', n: 1 }] },
      }],
    },
    {
      // «Священное пламя» вне лимита заговоров; целью может быть одно существо или два в 5 футах друг от друга.
      id: 'moon-fire', n: 'Лунный огонь', en: 'Moon Fire',
      spells: [{ id: 'sacred-flame', how: 'known', cls: SORC }],
      mods: [{ k: 'spell.two', if: 'spell:sacred-flame' }],
    },
    {
      // Метамагия на заклинание школы своей фазы — на 1 единицу дешевле (не меньше 0); раз — бонус мастерства,
      // возвращаются после продолжительного отдыха.
      id: 'lunar-boons', n: 'Лунные дары', en: 'Lunar Boons',
      res: [{ id: 'lunar-boons', n: 'Лунные дары', max: 'pb', on: 'long' }],
      acts: Object.entries(PHASE_SCHOOLS).map(([ph, schools]) => ({
        id: `lunar-boons-${ph}`, cost: 'free', when: 'cast', if: `${PHASE(ph)} & school:${schools}`,
        pay: [{ res: 'lunar-boons' }], alter: [{ k: 'cost.down', v: 1 }],
      })),
    },
    { id: 'waxing-and-waning', n: 'Убывание и рост', en: 'Waxing and Waning', note: 'с 6 уровня фазу можно сменить бонусным действием; заклинание 1 круга каждой фазы раз до отдыха без ячейки' },
    {
      // Пока выбрана фаза: полнолуние — бонусным действием свет (яркий 10 футов + тусклый 10), в нём вы и выбранные
      // с преимуществом на Анализ и Восприятие; новолуние — преимущество на Скрытность, в темноте атаки по вам с помехой;
      // полумесяц — сопротивление некротической энергии и излучению.
      id: 'lunar-empowerment', n: 'Лунное усиление', en: 'Lunar Empowerment',
      mods: [
        { k: 'adv.skill-stealth', if: PHASE('new') }, { k: 'dis.attacked', if: `${PHASE('new')} & light:dark` },
        { k: 'res.necro', if: PHASE('crescent') }, { k: 'res.rad', if: PHASE('crescent') },
      ],
      acts: [{
        id: 'lunar-empowerment-light', n: 'Лунный свет', cost: 'bonus', spot: 'bar', if: PHASE('full'),
        eff: { id: 'lunar-light', dur: 'disp', quit: 'bonus', end: 'mode:lunar-phase', tags: ['light'], mods: [{ k: 'adv.skill-investigation', if: PHASE('full') }, { k: 'adv.skill-perception', if: PHASE('full') }] }, note: 'яркий свет 10 футов и тусклый ещё 10; преимущество Анализа и Восприятия — пока в этом свете (союзники по выбору тоже); погасить — бонусным действием',
      }],
    },
    {
      // Можно и в том же бонусном действии, которым меняют фазу («Убывание и рост»): сила той фазы, в которую входите.
      id: 'lunar-phenomenon', n: 'Лунный феномен', en: 'Lunar Phenomenon',
      acts: [
        phenomenon('full', {
          n: 'Полнолуние', range: 'self', area: { shape: 'emanation', size: 30 }, save: { ab: 'con' }, cond: [{ id: 'blinded', dur: 'next-turn-end' }], tgt: { self: true }, heal: '3d8',
          note: 'существа по выбору; ослеплены до конца своего следующего хода; 3к8 хитов — одно существо по выбору в этой области',
        }),
        phenomenon('new', {
          n: 'Новолуние', range: 'self', area: { shape: 'emanation', size: 30 }, save: { ab: 'dex' }, dmg: [{ d: '3d10', t: 'necro' }],
          eff: { id: 'lunar-new-veil', dur: 'next-turn-end', end: ['attack', 'cast'], cond: ['invisible'] },
          note: 'существа по выбору; при провале ещё и скорость 0 до конца их следующего хода; невидимость — на вас до конца следующего хода',
        }),
        phenomenon('crescent', {
          n: 'Полумесяц', range: 60, tags: ['teleport'], eff: { id: 'lunar-crescent-step', dur: '1 round', end: 'turn-start', mods: [{ k: 'res.all' }] },
          note: 'можно взять одно согласное существо в 5 футах; вы оба с сопротивлением всему урону до начала вашего следующего хода',
        }),
      ],
    },
  ],
};
