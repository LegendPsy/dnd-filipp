// Ответы вещей: реакции и свойства «когда вы накладываете заклинание» (сверка с книгами, часть 7, 2026-12-24).
//
// До сверки часть таких свойств была только в описании, а у части кнопка стояла не на том событии: реакцией платили,
// а удар, который за неё положен, лист потом не давал («реакция уже потрачена»).
//
// ANSWERS[id вещи]:
//   act     — поправки готовых кнопок по id (undefined убирает поле);
//   acts    — новые кнопки;
//   charges — заряды, которых у вещи не было; when — когда вещь работает.
// Слой ложится после fix.js и до бросков (index.js, withAnswers): кнопки других слоёв остаются.
//
// Слова событий — dict.TRIGGERS. «До рассвета» — один раз до продолжительного отдыха. Числа сверены с английскими книгами
// (DMG, TCE, FTD, BMT, BGG, EGW, AI, GGR, WDMM, WDH, MOT, CRCotN, DSotDQ, CoA). Свои слова.

/** @typedef {{act?: Record<string, any>, acts?: any[], charges?: any, when?: string}} Answer */

/** @type {Record<string, Answer>} */
export const ANSWERS = {};

/** Счётчик id кнопок. @type {Record<string, number>} */
const N = {};

/** Раз в день, до рассвета (продолжительный отдых). */
const DAWN = { n: 1, on: 'dawn' };

/**
 * Новая кнопка вещи.
 * @param {string} id @param {string} n @param {string} cost @param {string} note @param {any} [more]
 */
const add = (id, n, cost, note, more = {}) => {
  const r = (ANSWERS[id] = ANSWERS[id] || {});
  N[id] = (N[id] || 0) + 1;
  r.acts = [...(r.acts || []), { id: `${id}-r${N[id]}`, n, cost, ...more, note }];
};

/** Поправка готовой кнопки. @param {string} id @param {string} act @param {any} p */
const patch = (id, act, p) => {
  const r = (ANSWERS[id] = ANSWERS[id] || {});
  r.act = { ...(r.act || {}), [act]: { ...(r.act?.[act] || {}), ...p } };
};

/** Реакция оплачивает один удар этой вещью. @param {string} id @param {boolean} [adv] с преимуществом */
const strike = (id, adv) => ({ grant: { n: 1, only: `with:${id}`, ...(adv ? { adv: true } : {}) } });

/** Бросок другого существа или удар по вам и по союзнику: реакция к чужому к20. */
const ANY_D20 = ['other-roll', 'hit', 'ally-hit'];

// ——— урона нет совсем, отмечается вместе с уроном ———
for (const t of ['acid', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'poison', 'psychic', 'radiant', 'thunder']) {
  patch(`${t}-absorbing-tattoo`, `${t}-absorbing-tattoo-m1`, { hook: 'void-dmg', back: 'half' });
}
/** Чем дышит дракон, в чьём кладе пробудилось украшение: цветные и металлические, потом самоцветные. */
const BREATH = { acid: 'Кислота', cold: 'Холод', fire: 'Огонь', elec: 'Электричество', poi: 'Яд', force: 'Силовое поле', rad: 'Излучение', psy: 'Психический', snd: 'Звук', necro: 'Некротический' };
for (const id of ['wakened-scaled-ornament', 'ascendant-scaled-ornament']) {
  add(id, 'Чьё это украшение', 'free', 'назовите один раз, каким уроном дышал дракон, в чьём кладе оно пробудилось: это говорит мастер. Дальше украшение поглощает только этот урон', { hook: 'kin', kins: { n: 'Дыхание дракона', ask: 'Чем дышал дракон, в чьём кладе пробудилось украшение?', from: BREATH } });
  for (const [t, n] of Object.entries(BREATH)) add(id, 'Поглотить дыхание', 'reaction', `${n.toLowerCase()}: урона нет, и вы восстанавливаете столько же хитов`, { kin: t, when: 'damage', if: `type:${t}`, use: DAWN, hook: 'void-dmg', back: 'all' });
}
add('jesters-mask', 'Чудесный побег', 'reaction', 'по вам попали броском атаки: урона нет, вы телепортируетесь со снаряжением на 30 футов в свободное видимое место', { when: 'hit', use: DAWN, hook: 'void-dmg', tags: ['teleport'] });
add('ruidium-shield', 'Психическое отражение', 'reaction', 'психический урон вместо вас получает другое видимое существо в 30 футах. После этого ваш спасбросок Харизмы Сл 20: провалили — «Порча руидия»', { when: 'damage', if: 'type:psy', hook: 'void-dmg' });
// любой урон, а не только от попавшей атаки
patch('shadowfell-brand-tattoo', 'shadowfell-brand-tattoo-m1', { hook: 'half-dmg' });

// ——— ответный удар: реакция уже платит за атаку ———
for (const s of ['answerer', 'back-talker', 'concluder', 'last-quip', 'rebutter', 'replier', 'retorter', 'scather', 'squelcher']) {
  const id = `sword-of-answering-${s}`;
  patch(id, `${id}-a1`, { eff: undefined, ...strike(id, true) });
}
patch('ruins-wake-dormant', 'ruins-wake-dormant-a1', { eff: undefined, use: { n: 1, on: ['short', 'long'] }, ...strike('ruins-wake-dormant', true) });
for (const id of ['ruins-wake-awakened', 'ruins-wake-exalted']) {
  add(id, 'Ответный удар', 'reaction', 'по вам попали в ближнем бою: атака копьём по нападавшему с преимуществом', { when: 'hit-melee', use: { n: 1, on: ['short', 'long'] }, ...strike(id, true) });
}
patch('blood-fury-tattoo', 'blood-fury-tattoo-p2', { eff: undefined, grant: { n: 1, only: 'melee', adv: true } });
add('demonbone-polearm', 'Ответить ударом', 'reaction', 'существо в вашей досягаемости ранило вас: одна рукопашная атака этим оружием по нему', { when: 'damage', ...strike('demonbone-polearm') });
add('khrusor-spear-of-heliod', 'Возмездие солнца', 'reaction', 'существо в 5 футах ранило вас: рукопашная атака копьём по нему; попали — оно ещё и ослеплено до начала своего следующего хода', { when: 'damage', use: DAWN, ...strike('khrusor-spear-of-heliod') });

// ——— урон в ответ и добавка к попаданию ———
add('sapphire-buckler', 'Звон сапфира', 'reaction', 'существо в 5 футах ранило вас: оно получает урон звуком', { when: 'damage', range: 5, dmg: [{ d: '2d6', t: 'snd' }] });
add('shield-of-the-uven-rune', 'Смертельный отпор', 'reaction', 'сразу после рукопашного попадания по вам: нападавший получает некротический урон', { when: 'hit-melee', dmg: [{ d: '3d6', t: 'necro' }] });
patch('shield-of-the-uven-rune', 'shield-of-the-uven-rune-cast-bane', { noConc: true, spellDur: '1 min' });
add('lash-of-immolation', 'Разжечь руну', 'reaction', 'попали этой плетью: огненного урона 2к6 вместо 1к6', { when: 'my-hit', if: 'with:lash-of-immolation', use: DAWN, dmg: [{ d: '1d6', t: 'fire' }] });
add('rakdos-riteknife', 'Уничтожение', 'reaction', 'попали и ранили этим кинжалом, а в нём пять душ: выпустите все пять. Если у цели меньше 75 хитов, при провале она умирает, и до продолжительного отдыха повторить нельзя', { when: 'my-hit', if: 'with:rakdos-riteknife', save: { ab: 'con', dc: 15 } });

// ——— вас атакуют или по вам попали ———
add('skyblinder-staff', 'Слепящая вспышка', 'reaction', 'летящее видимое существо в 30 футах атакует вас: у броска помеха, а при провале спасброска оно ослеплено до начала своего следующего хода', { when: 'attacked', range: 30, save: { ab: 'con', dc: 15 } });
add('true-ice-shards-rapier', 'Лучшая защита', 'reaction', 'вас атакуют: +3 к КД до конца вашего следующего хода. Если ударите этой рапирой раньше, её +3 к атаке и урону не действует', { when: 'attacked', eff: { id: 'true-ice-shards-rapier-r1', dur: 'next-turn-end', mods: [{ k: 'ac', v: 3 }] } });
// чужая дальняя атака, а не атака по вам
patch('arrow-catching-shield', 'arrow-catching-shield-m1', { when: 'ally-attacked', if: 'atk:ranged', range: 5 });
patch('gloves-of-missile-snaring', 'gloves-of-missile-snaring-b1', { if: 'atk:ranged & atk:weapon' });
patch('guardian-emblem', 'guardian-emblem-p1', { when: ['hit', 'ally-hit'] });
patch('eldritch-staff', 'eldritch-staff-p4', { eff: { id: 'eldritch-staff-p4', dur: 'special', end: ['turn-start', 'attack', 'cast', 'cast-dmg'], cond: ['invisible'] }, tags: ['teleport'], note: 'вы получили урон: становитесь невидимы и телепортируетесь со снаряжением на 60 футов в свободное видимое место. Невидимость держится до начала вашего следующего хода, вашей атаки, заклинания или нанесённого урона' });
patch('atlas-of-endless-horizons', 'atlas-of-endless-horizons-p2', { tags: ['teleport'], note: 'по вам попала атака: вы телепортируетесь на 10 футов в свободное видимое место; оказались вне досягаемости этой атаки — она промахивается' });

// ——— спасброски ———
patch('ring-of-evasion', 'ring-of-evasion-p1', { if: 'ab:dex' });
patch('antimagic-armor', 'antimagic-armor-a1', { use: DAWN });
ANSWERS['staff-of-charming'] = { charges: { max: 10, on: 'dawn', back: '1d8 + 2', last: [{ on: [1, 1], into: 'quarterstaff' }] }, when: 'held' };
ANSWERS['staff-of-charming'].acts = ['charm-person', 'command', 'comprehend-languages'].map((s) => ({ id: `staff-of-charming-cast-${s}`, cost: 'action', spell: s, pay: [{ charges: 1 }] }));
add('staff-of-charming', 'Не поддаться чарам', 'free', 'провалили спасбросок от заклинания Очарования, которое нацелено только на вас: провал становится успехом', { when: 'fail-save', use: DAWN, hook: 'roll-pass' });
add('staff-of-charming', 'Вернуть чары', 'reaction', 'спаслись от заклинания Очарования, которое нацелено только на вас: оно обращается на заклинателя, будто его наложили вы', { when: 'ally-save', pay: [{ charges: 1 }] });

// ——— чужое заклинание ———
add('staff-of-the-magi', 'Поглотить заклинание', 'reaction', 'другое существо накладывает заклинание только на вас: оно не действует, а посох получает столько зарядов, какой у него круг (впишите их у вещи). Стало бы больше 50 — посох взрывается, как при ответном ударе', { when: 'see-cast' });
add('ruby-rod-of-asmodeus', 'Поглотить заклинание', 'reaction', 'вы единственная цель заклинания: выпало больше, чем 10 + его круг, — оно поглощено, и жезл получает заряды по его кругу (впишите их у вещи). Стало бы больше 66 — 1к6 некротического урона вам за каждый заряд, а заряды обнуляются', { when: 'see-cast', roll: '1d20 + 2' });

// ——— чужой бросок ———
patch('astromancy-archive', 'astromancy-archive-p2', { when: ANY_D20, range: 30, roll: '1d4', hook: 'add-to-roll' });
patch('spindle-of-fate', 'spindle-of-fate-p2', { when: ANY_D20, range: 60 });
add('wheel-of-stars', 'Знамение звёзд', 'reaction', 'видимое существо в 60 футах бросает атаку, спасбросок или проверку: к10 прибавляется или вычитается, как решите', { when: ANY_D20, range: 60, use: DAWN, roll: '1d10', hook: 'add-to-roll' });
add('deck-of-oracles', 'Подменить бросок', 'reaction', 'сразу после атаки, проверки или спасброска существа в 60 футах: вместо выпавшего берётся к20, который вы записали, гадая на картах 10 минут после продолжительного отдыха (действует 8 часов)', { when: ANY_D20, range: 60, use: { n: 1, on: 'long' } });
add('occultant-abacus', 'Бусина мгновенной кармы', 'reaction', 'с 3 ранга, до броска: видимое существо делает проверку, атаку или спасбросок с преимуществом или с помехой, как решите', { when: 'other-roll', use: DAWN });
add('occultant-abacus', 'Бусина отведённой кармы', 'reaction', 'с 4 ранга: видимое существо бросает с помехой, а другому видимому существу вы даёте к10; минуту его можно прибавить к одной проверке, атаке или спасброску', { when: 'adv-roll', use: DAWN, roll: '1d10' });
for (const id of ['stirring-dragon-touched-focus', 'wakened-dragon-touched-focus', 'ascendant-dragon-touched-focus']) {
  add(id, 'Чья это фокусировка', 'free', 'назовите один раз, в чьём кладе она пробудилась: это говорит мастер. От семейства дракона зависят её свойства', { hook: 'kin', kins: { n: 'Семейство дракона', ask: 'В чьём кладе пробудилась фокусировка?', from: { chroma: 'Цветного дракона', gem: 'Самоцветного дракона', metal: 'Металлического дракона' } } });
  add(id, 'Помощь дракона', 'reaction', 'видимое существо в 30 футах делает спасбросок с преимуществом', { kin: 'metal', when: 'other-roll', range: 30 });
  add(id, 'Сила дракона', 'free', 'заклинание ячейкой, урон кислотой, холодом, огнём, электричеством или ядом; к6 прибавляется к одному броску его урона', { kin: 'chroma', when: 'dmg-roll', if: 'type:acid|cold|fire|elec|poi & lvl:1', roll: '1d6', hook: 'add-die' });
  add(id, 'Шаг дракона', 'free', 'сразу после заклинания ячейкой телепорт на 15 футов в свободное видимое место', { kin: 'gem', when: 'cast', if: 'lvl:1', tags: ['teleport'] });
}

// ——— союзник ранен, вас двигают, вы падаете ———
add('sanctum-amulet', 'Призвать руну', 'reaction', 'видимое существо в 60 футах от урона опускается до 0 хитов: вместо этого у него остаётся 1 хит', { when: 'ally-damage', range: 60, use: DAWN });
add('chronolometer', 'Обмен судьбы', 'reaction', 'видимое существо в 30 футах получило урон: в свой ход у него дополнительное действие, в чужой оно действует сразу же', { when: 'ally-damage', range: 30, use: DAWN });
add('lyre-of-building', 'Уберечь постройку', 'reaction', 'видимый предмет или постройка в 300 футах получает урон: до начала вашего следующего хода урон этого вида им не страшен, этот тоже', { when: 'thing-damage', range: 300 });
patch('lyre-of-building', 'lyre-of-building-cast-mending', { cost: 'action' });
add('dwarven-plate', 'Устоять', 'reaction', 'эффект двигает вас по земле против воли: расстояние меньше на 10 футов', { when: 'pushed' });
add('backpack-parachute', 'Раскрыть парашют', 'reaction', 'вы падаете с высоты от 60 футов, и вокруг свободно 10 футов: урона от падения нет. Сложить заново — 10 минут', { when: 'fall' });
ANSWERS['backpack-parachute'].when = 'carried';
add('narycrash', 'Раскрыть парашют', 'reaction', 'вы падаете с ним на спине: спускаетесь на 60 футов за раунд без урона. За 10 футов до земли к20: 5 и меньше — парашют отказал, дальше обычное падение', { when: 'fall', roll: '1d20' });
ANSWERS.narycrash.when = 'carried';
patch('sensory-stone', 'sensory-stone-b2', { cost: 'reaction', when: 'near-feel', note: 'короткое ощущение (до 6 секунд) существа в 30 футах от вас впитывается в камень и заменяет прежнее' });

// ——— когда вы накладываете заклинание ———
patch('protective-verses', 'protective-verses-p2', { when: 'cast', if: 'school:abjuration' });
patch('planecallers-codex', 'planecallers-codex-p2', { when: 'cast', if: 'school:conjuration' });
// выбирают до заклинания: оно меняет само заклинание
patch('heart-weavers-primer', 'heart-weavers-primer-p2', { when: 'cast', if: 'school:enchantment & has:save', alter: [{ k: 'save.dis', v: 1 }] });
add('rod-of-hellish-flames', 'Всплеск серы', 'free', 'заклинание с уроном огнём или некротическим: урон наибольший, без броска', { when: 'cast', if: 'has:dmg & type:fire|necro', use: DAWN, alter: [{ k: 'dmg.max' }] });
add('sun-staff', 'Солнечный фокус', 'free', 'заклинание ячейкой с уроном огнём или излучением: перебросьте костей урона не больше бонуса мастерства', { when: 'cast', if: 'has:dmg & type:fire|rad & lvl:1', use: DAWN, alter: [{ k: 'dmg.reroll', v: 'pb' }] });
add('demonomicon-of-iggwilv', 'Бич исчадий', 'free', 'урон вашего заклинания по исчадию наибольший, без броска', { when: 'dmg-roll', if: 'target:fiend', hook: 'max-roll' });
ANSWERS['demonomicon-of-iggwilv'].when = 'carried';
add('blackstaff', 'Мастер чар', 'free', 'накладываете заклинание Очарования 1 круга и выше: проверка Интеллекта (Магия), Сл 10 + круг заклинания. Успех — ячейка не тратится', { when: 'cast', if: 'school:enchantment & lvl:1' });
patch('astral-shard', 'astral-shard-b1', { note: 'прикрепить осколок к Крошечному предмету (оружию, украшению) или снять; при конце настройки он отпадает. Осколок — фокусировка заклинаний' });
add('astral-shard', 'Звёздный шаг', 'free', 'сразу после заклинания, к которому вы применили метамагию: телепорт на 30 футов в свободное видимое место', { afterAct: 'meta', tags: ['teleport'] });
