// Воинские архетипы «Руководства Занатара обо всём»: Мистический лучник (стр. 28), Кавалерист (стр. 30), Самурай (стр. 31).
// Внесено заново из правил (этап F, воин). Сверка: английский оригинал (зеркало 5etools, class-fighter.json, источник XGE).

import { SKILLS } from '../../../../engine/format/dict.js';
import { otherSave } from '../parts.js';

const FIGHTER = 'fighter';

/**
 * «Дополнительное владение» Кавалериста и Самурая: один навык из списка или один язык.
 * @param {string} id @param {string[]} skills
 */
const skillOrLang = (id, skills) => ({
  id, n: 'Навык или язык',
  from: {
    opts: [
      ...skills.map((k) => ({ id: `${id}-${k}`, n: /** @type {any} */ (SKILLS)[k].n, mods: [{ k: `skill.prof.${k}` }] })),
      { id: `${id}-lang`, n: 'Язык', choose: [{ id: `${id}-lang-pick`, n: 'Язык', from: { langs: 'any' } }] },
    ],
  },
});

/** @type {any} */
export const arcaneArcher = {
  id: 'arcane-archer', n: 'Мистический лучник', en: 'Arcane Archer', book: 'xge', page: 28, cls: FIGHTER,
  levels: { 3: ['arcane-archer-lore', 'arcane-shot'], 7: ['magic-arrow', 'curving-shot'], 15: ['ever-ready-shot'] },
  feats: [
    {
      // владение Магией или Природой; заговор «Фокусы» или «Искусство друидов»
      id: 'arcane-archer-lore', n: 'Знания мистического лучника', en: 'Arcane Archer Lore',
      choose: [
        { id: 'arcane-archer-skill', n: 'Навык', from: { skills: ['arcana', 'nature'] } },
        { id: 'arcane-archer-cantrip', n: 'Заговор', from: { spells: { ids: ['prestidigitation', 'druidcraft'] } }, ab: 'int' },
      ],
      note: 'характеристику заговора книга не называет; взят Интеллект, как у выстрелов',
    },
    {
      // два варианта на 3 уровне, ещё по одному на 7, 10, 15, 18; два использования до короткого или продолжительного отдыха
      id: 'arcane-shot', n: 'Магический выстрел', en: 'Arcane Shot',
      // запас и «раз в ход» на все выстрелы вместе
      res: [{ id: 'arcane-shot', n: 'Магический выстрел', max: 2, on: 'short' }, { id: 'arcane-shot-turn', n: 'Магический выстрел за ход', max: 1, on: 'turn' }],
      choose: [{ id: 'arcane-shots', n: 'Варианты магического выстрела', from: { grp: 'arcane-shot' }, count: { 3: 2, 7: 1, 10: 1, 15: 1, 18: 1 } }],
      note: 'раз в ход, стрелой из короткого или длинного лука в действии Атака',
    },
    // немагическая стрела из лука считается магической против сопротивления и иммунитета к немагическим атакам
    { id: 'magic-arrow', n: 'Зачарованная стрела', en: 'Magic Arrow', mods: [{ k: 'atk.magic', if: 'with:shortbow|longbow' }], note: 'только стрелы из короткого или длинного лука' },
    {
      // промах волшебной стрелой — бонусным действием перебросить атаку по другой цели в 60 футах от первой
      id: 'curving-shot', n: 'Странствующая стрела', en: 'Curving Shot',
      acts: [{ id: 'curving-shot', n: 'Странствующая стрела', cost: 'bonus', spot: 'bar', when: 'miss', hook: 'new-attack', if: 'with:shortbow|longbow', note: 'новый бросок атаки по другой цели в 60 футах от первой' }],
    },
    // инициатива без выстрелов — один возвращается
    { id: 'ever-ready-shot', n: 'Выстрел всегда наготове', en: 'Ever-Ready Shot', lifts: ['arcane-shot'], mods: [{ k: 'back.arcane-shot.init-empty', v: 1 }] },
  ],
};

/** @type {any} */
export const cavalier = {
  id: 'cavalier', n: 'Кавалерист', en: 'Cavalier', book: 'xge', page: 30, cls: FIGHTER,
  levels: { 3: ['cavalier-bonus-proficiency', 'born-to-the-saddle', 'unwavering-mark'], 7: ['warding-maneuver'], 10: ['hold-the-line'], 15: ['ferocious-charger'], 18: ['vigilant-defender'] },
  feats: [
    { id: 'cavalier-bonus-proficiency', n: 'Дополнительные владения', en: 'Bonus Proficiency', choose: [skillOrLang('cavalier-prof', ['animals', 'history', 'insight', 'performance', 'persuasion'])] },
    // преимущество на спасбросок, чтобы не упасть с ездового животного; падение до 10 футов — на ноги; сесть и слезть — 5 футов
    { id: 'born-to-the-saddle', n: 'Рождённый в седле', en: 'Born to the Saddle', mods: [{ k: 'adv.save', if: 'vs:unhorse' }], note: 'преимущество на спасброски против падения с ездового животного; падение до 10 футов — на ноги, если не недееспособен; сесть или слезть стоит 5 футов' },
    {
      // попал рукопашной атакой оружием — метка до конца твоего следующего хода; в 5 футах от тебя помеченный атакует других с помехой;
      // ранил другого — бонусным действием в твой следующий ход атака с преимуществом и + половина уровня воина к урону
      id: 'unwavering-mark', n: 'Непоколебимая метка', en: 'Unwavering Mark',
      acts: [
        { id: 'unwavering-mark', n: 'Метка', cost: 'auto', if: 'atk:melee & atk:weapon', when: 'my-hit', note: 'рукопашная атака оружием; помеченный в 5 футах от вас атакует всех, кроме вас, с помехой' },
        {
          id: 'unwavering-strike', n: 'Удар по метке', cost: 'bonus', if: 'turn:own', use: { n: 'max(1, mod.str)', on: 'long' }, grant: { n: 1, only: 'melee-weapon', adv: true, dmg: [{ d: 'clvl / 2', t: 'weapon' }] },
          note: 'помеченный ранил не вас; атака с преимуществом; к урону прибавляется половина уровня воина',
        },
      ],
    },
    {
      // реакцией, с рукопашным оружием или щитом: по тебе или существу в 5 футах попали — 1к8 к КД против этой атаки; всё равно попала — сопротивление урону
      id: 'warding-maneuver', n: 'Защитный манёвр', en: 'Warding Maneuver',
      acts: [{ id: 'warding-maneuver', n: 'Защитный манёвр', cost: 'reaction', when: ['hit', 'ally-hit'], range: 5, use: { n: 'max(1, mod.con)', on: 'long' }, roll: '1d8', note: 'с рукопашным оружием или щитом в руке; выпавшее — к КД цели против этой атаки; если всё равно попала — сопротивление её урону' }],
    },
    // провоцированная атака, когда существо проходит 5 футов и больше в твоей досягаемости; попал ею — скорость цели 0 до конца хода
    { id: 'hold-the-line', n: 'Держать строй', en: 'Hold the Line', mods: [{ k: 'say.opp', v: 'бить можно и того, кто прошёл 5 футов внутри вашей досягаемости; попали — его скорость 0 до конца хода' }], note: 'провоцированная атака уже при перемещении на 5 футов в досягаемости; попадание — скорость цели 0 до конца хода' },
    {
      // прошёл 10 футов по прямой и попал — спасбросок Силы (8 + бм + Сила), провал — сбита с ног; раз в ход
      id: 'ferocious-charger', n: 'Свирепый натиск', en: 'Ferocious Charger',
      acts: [{ id: 'ferocious-charger', n: 'Свирепый натиск', cost: 'free', when: 'my-hit', if: 'turn:own', use: { n: 1, on: 'turn' }, save: { ab: 'str', dc: '8 + pb + mod.str' }, cond: [{ id: 'prone' }], note: 'перед атакой вы прошли 10 футов по прямой; раз в ход' }],
    },
    // особая реакция в ход каждого другого существа — только для провоцированной атаки; не в тот же ход, что обычная реакция
    { id: 'vigilant-defender', n: 'Бдительный защитник', en: 'Vigilant Defender',
      acts: [{ id: 'vigilant-defender', n: 'Провоцированная атака защитника', cost: 'free', if: 'turn:other', grant: { n: 1, only: 'melee' }, note: 'особая реакция: провоцированная атака раз в ход каждого другого существа; обычную реакцию не тратит, но в тот же ход с ней не сочетается' }],
      note: 'особая реакция в ход каждого другого существа, только для провоцированной атаки' },
  ],
};

/** @type {any} */
export const samurai = {
  id: 'samurai', n: 'Самурай', en: 'Samurai', book: 'xge', page: 31, cls: FIGHTER,
  levels: { 3: ['samurai-bonus-proficiency', 'fighting-spirit'], 7: ['elegant-courtier'], 10: ['tireless-spirit'], 15: ['rapid-strike'], 18: ['strength-before-death'] },
  feats: [
    { id: 'samurai-bonus-proficiency', n: 'Дополнительные владения', en: 'Bonus Proficiency', choose: [skillOrLang('samurai-prof', ['history', 'insight', 'performance', 'persuasion'])] },
    {
      // бонусным действием: преимущество на атаки оружием до конца хода и 5 временных хитов (10 с 10 уровня, 15 с 15-го); три раза
      id: 'fighting-spirit', n: 'Боевой дух', en: 'Fighting Spirit',
      acts: [{
        id: 'fighting-spirit', n: 'Боевой дух', cost: 'bonus', use: { n: 3, on: 'long' }, tgt: { self: 'only' }, thp: 'step(clvl, 3:5, 10:10, 15:15)',
        eff: { id: 'fighting-spirit', dur: 'special', end: 'turn-end', mods: [{ k: 'adv.attack', if: 'atk:weapon' }] },
      }],
    },
    {
      // + модификатор Мудрости к Харизме (Убеждение); владение спасбросками Мудрости (уже есть — Интеллекта или Харизмы)
      id: 'elegant-courtier', n: 'Элегантный придворный', en: 'Elegant Courtier',
      mods: [{ k: 'skill.persuasion', v: 'mod.wis' }, { k: 'save.prof.wis' }],
      choose: [otherSave('elegant-courtier-save')],
      note: 'если спасбросками Мудрости уже владели — Интеллекта или Харизмы',
    },
    // инициатива без «Боевого духа» — одно использование возвращается
    { id: 'tireless-spirit', n: 'Неутомимая душа', en: 'Tireless Spirit', lifts: ['fighting-spirit'], mods: [{ k: 'back.fighting-spirit.init-empty', v: 1 }] },
    // атака с преимуществом в действии Атака: отказаться от преимущества ради ещё одной атаки по той же цели; раз в ход
    { id: 'rapid-strike', n: 'Быстрый удар', en: 'Rapid Strike',
      acts: [{ id: 'rapid-strike', n: 'Быстрый удар', cost: 'free', if: 'turn:own', afterAct: 'attack', use: { n: 1, on: 'turn' }, grant: { n: 1, only: 'weapon' }, note: 'одну атаку действия «Атака», которая была бы с преимуществом, бросьте без него: ещё одна атака оружием по той же цели' }],
      note: 'вместо преимущества одной атаки — ещё одна атака оружием по той же цели, раз в ход' },
    {
      // хиты упали до 0, но не убит: реакцией отложить потерю сознания и сразу сделать лишний ход; раз до продолжительного отдыха
      id: 'strength-before-death', n: 'Стойкость перед смертью', en: 'Strength before Death',
      acts: [{ id: 'strength-before-death', n: 'Стойкость перед смертью', cost: 'reaction', when: 'zero', use: { n: 1, on: 'long' }, hook: 'zero-awake', cure: ['unconscious', 'prone'],
        eff: { id: 'strength-before-death', dur: '1 round', end: 'turn-end', mods: [{ k: 'zero.awake' }] }, note: 'лишний ход прерывает текущий; урон в нём даёт провалы спасбросков от смерти; после хода с 0 хитов — без сознания' }],
    },
  ],
};
