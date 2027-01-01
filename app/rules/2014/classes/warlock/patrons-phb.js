// Покровители колдуна из «Книги игрока» 2014: Исчадие (SRD), Архифея, Великий Древний (стр. 108–110).
// Внесено заново из правил (этап F, тред «Сделать класс колдуна»). Сверка: английский оригинал PHB 2014 (Исчадие — SRD 5.1;
// зеркало 5etools, class-warlock.json). Русские названия — по памяти dnd.su, ждут сверки.

import { WARLOCK, expandedList, DAMAGE_TYPES } from './parts.js';
import { DAMAGE } from '../../../../engine/format/dict.js';

/** Раз до короткого или продолжительного отдыха. */
const SHORT = { n: 1, on: 'short' };

/** @type {any} */
export const archfey = {
  id: 'archfey', n: 'Архифея', en: 'The Archfey', book: 'phb', page: 108, cls: WARLOCK,
  levels: { 1: ['archfey-spells', 'fey-presence'], 6: ['misty-escape'], 10: ['beguiling-defenses'], 14: ['dark-delirium'] },
  feats: [
    { id: 'archfey-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['faerie-fire', 'sleep'], ['calm-emotions', 'phantasmal-force'], ['blink', 'plant-growth'], ['dominate-beast', 'greater-invisibility'], ['dominate-person', 'seeming']]) },
    {
      // действием: куб 10 футов от вас, спасбросок Мудрости; провалившие очарованы или испуганы (на выбор) до конца вашего следующего хода
      id: 'fey-presence', n: 'Фейское присутствие', en: 'Fey Presence',
      acts: [{ id: 'fey-presence', n: 'Фейское присутствие', cost: 'action', use: SHORT, area: { shape: 'cube', size: 10 }, save: { ab: 'wis' }, eff: { dur: 'next-turn-end', them: true, ask: 'Что с провалившими?', pick: [{ id: 'charmed', n: 'Очарованы' }, { id: 'frightened', n: 'Испуганы' }] }, note: 'провалившие очарованы или испуганы вами (одно для всех, на ваш выбор) до конца вашего следующего хода' }],
    },
    {
      // реакцией на урон: невидимы и телепорт до 60 футов; невидимость до начала следующего хода или до атаки или заклинания
      id: 'misty-escape', n: 'Туманный побег', en: 'Misty Escape',
      acts: [{ id: 'misty-escape', n: 'Туманный побег', cost: 'reaction', when: 'damage', use: SHORT, eff: { id: 'misty-escape', dur: 'special', end: ['turn-start', 'attack', 'cast'], cond: ['invisible'] }, tags: ['teleport'], note: 'телепорт до 60 футов в свободное видимое место; невидимость кончается и от вашей атаки или заклинания' }],
    },
    {
      // иммунитет к очарованию; реакцией на попытку очаровать — спасбросок Мудрости, провал: очарован вами минуту или пока не получит урон
      id: 'beguiling-defenses', n: 'Чарующая защита', en: 'Beguiling Defenses',
      mods: [{ k: 'cimm.charmed' }],
      acts: [{ id: 'beguiling-defenses', n: 'Вернуть очарование', cost: 'reaction', when: 'charm-try', save: { ab: 'wis' }, cond: [{ id: 'charmed', dur: '1 min' }], note: 'существо пытается вас очаровать: при провале оно очаровано вами на минуту или пока не получит урон' }],
    },
    {
      // действием: существо в 60 футах, спасбросок Мудрости; провал — очаровано или испугано минуту (концентрация), заблудилось в туманном мире
      id: 'dark-delirium', n: 'Тёмное исступление', en: 'Dark Delirium',
      acts: [{ id: 'dark-delirium', n: 'Тёмное исступление', cost: 'action', use: SHORT, range: 60, tgt: { n: 1 }, save: { ab: 'wis' }, eff: { id: 'dark-delirium', dur: '1 min', conc: true, them: true, ask: 'Что с провалившим?', pick: [{ id: 'charmed', n: 'Очаровано' }, { id: 'frightened', n: 'Испугано' }] }, note: 'провал: очаровано или испугано вами, видит и слышит только себя, вас и иллюзию туманного мира; кончается от урона' }],
    },
  ],
};

/** @type {any} */
export const fiend = {
  id: 'fiend', n: 'Исчадие', en: 'The Fiend', book: 'phb', page: 109, srd: true, cls: WARLOCK,
  levels: { 1: ['fiend-spells', 'dark-ones-blessing'], 6: ['dark-ones-own-luck'], 10: ['fiendish-resilience'], 14: ['hurl-through-hell'] },
  feats: [
    { id: 'fiend-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['burning-hands', 'command'], ['blindness-deafness', 'scorching-ray'], ['fireball', 'stinking-cloud'], ['fire-shield', 'wall-of-fire'], ['flame-strike', 'hallow']]) },
    {
      // опустили хиты враждебного существа до 0 — временные хиты: модификатор Харизмы + уровень колдуна (не меньше 1)
      id: 'dark-ones-blessing', n: 'Благословение Тёмного', en: "Dark One's Blessing",
      acts: [{ id: 'dark-ones-blessing', n: 'Благословение Тёмного', cost: 'free', when: 'kill', tgt: { self: 'only' }, thp: 'max(1, mod.cha + clvl)' }],
    },
    {
      // к проверке характеристики или спасброску +к10, после броска, пока не ясен итог
      id: 'dark-ones-own-luck', n: 'Удача Тёмного', en: "Dark One's Own Luck",
      acts: [{ id: 'dark-ones-own-luck', n: 'Удача Тёмного', cost: 'free', when: ['fail-check', 'fail-save'], use: SHORT, roll: '1d10', hook: 'add-to-roll', note: 'к своей проверке или спасброску, после броска, пока не ясен итог' }],
    },
    {
      // после короткого или продолжительного отдыха выбрать вид урона: сопротивление ему, пока не выберете другой; магическое и серебряное оружие его пробивает
      id: 'fiendish-resilience', n: 'Устойчивость исчадия', en: 'Fiendish Resilience',
      modes: [{ id: 'fiendish-resilience', n: 'Сопротивление урону', set: 'short', opts: DAMAGE_TYPES.map((t) => ({ id: t, n: /** @type {any} */ (DAMAGE)[t] })) }],
      mods: DAMAGE_TYPES.map((t) => ({ k: `res.${t}`, if: `mode:fiendish-resilience=${t}${['blunt', 'pierce', 'slash'].includes(t) ? ' & vs:no-bane-weapon' : ''}` })),
      note: 'урон магическим или серебряным оружием это сопротивление не смягчает',
    },
    {
      // попали атакой — цель уносится через нижние планы до конца вашего следующего хода; не исчадие — 10к10 психической энергией
      id: 'hurl-through-hell', n: 'Бросок сквозь ад', en: 'Hurl Through Hell',
      acts: [{ id: 'hurl-through-hell', n: 'Бросок сквозь ад', cost: 'free', when: 'my-hit', use: { n: 1, on: 'long' }, dmg: [{ d: '10d10', t: 'psy', apart: true }], note: 'цель исчезает до конца вашего следующего хода и возвращается на своё место; урон — только если она не исчадие' }],
    },
  ],
};

/** @type {any} */
export const greatOldOne = {
  id: 'great-old-one', n: 'Великий Древний', en: 'The Great Old One', book: 'phb', page: 109, cls: WARLOCK,
  levels: { 1: ['great-old-one-spells', 'awakened-mind'], 6: ['entropic-ward'], 10: ['thought-shield'], 14: ['create-thrall'] },
  feats: [
    { id: 'great-old-one-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['dissonant-whispers', 'tashas-hideous-laughter'], ['detect-thoughts', 'phantasmal-force'], ['clairvoyance', 'sending'], ['dominate-beast', 'evards-black-tentacles'], ['dominate-person', 'telekinesis']]) },
    { id: 'awakened-mind', n: 'Пробуждённый разум', en: 'Awakened Mind', where: ['talk'], note: 'телепатически говорите с видимым существом в 30 футах; оно должно знать хоть один язык' },
    {
      // реакцией: помеха на атаку по вам; промахнулась — ваша следующая атака по ней до конца следующего хода с преимуществом
      id: 'entropic-ward', n: 'Энтропийная защита', en: 'Entropic Ward',
      acts: [{ id: 'entropic-ward', n: 'Энтропийная защита', cost: 'reaction', when: 'attacked', use: SHORT, eff: { dur: 'next-turn-end', acts: [{ id: 'entropic-ward-strike', n: 'Он промахнулся: преимущество', cost: 'free', first: 'only', eff: { id: 'entropic-ward-strike', dur: 'next-turn-end', foe: {}, foeAdv: true, once: true }, note: 'ваша следующая атака по этому существу до конца вашего следующего хода — с преимуществом' }] }, note: 'помеха на эту атаку; промах — ваша следующая атака по атакующему до конца вашего следующего хода с преимуществом' }],
    },
    {
      // мысли не прочесть без разрешения; сопротивление психической энергии; наносящий вам психический урон получает столько же
      id: 'thought-shield', n: 'Щит мыслей', en: 'Thought Shield',
      mods: [{ k: 'res.psy' }],
      acts: [{ id: 'thought-shield', n: 'Щит мыслей: ответный урон', cost: 'free', when: 'damage', if: 'type:psy', upTo: { n: 100, ask: 'Сколько урона психической энергией вы получили?' }, dmg: [{ d: 'n', t: 'psy' }], note: 'нанёсший вам урон психической энергией получает столько же, сколько вы' }],
      note: 'мысли не читаются телепатией и иначе без вашего разрешения; кто наносит вам урон психической энергией, получает столько же, сколько вы',
    },
    {
      // действием касание недееспособного гуманоида: очарован вами, пока на него не наложат Снятие проклятья, не снимут очарование или пока вы не сделаете это снова
      id: 'create-thrall', n: 'Создание раба', en: 'Create Thrall',
      acts: [{ id: 'create-thrall', n: 'Создание раба', cost: 'action', range: 'touch', tgt: { n: 1 }, cond: [{ id: 'charmed' }], eff: { dur: 'special', foe: {} }, note: 'недееспособный гуманоид очарован вами до Снятия проклятья, снятия очарования или нового раба; телепатия с ним на том же плане' }],
    },
  ],
};

/** Покровители «Книги игрока» по порядку книги. */
export const patronsPhb = [archfey, fiend, greatOldOne];
