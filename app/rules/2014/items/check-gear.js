// Последняя сверка обычного снаряжения (ведомость gear, 2026-12-25) с английскими книгами: оружие с особыми свойствами,
// яды, склянки, травы, порох, устройства на энергоячейках. Слой такой же, как check-dmg.js: только то, чего не хватало
// или что было неверно. Числа — из книг, страницы у самих вещей.

import { layer, ONE } from './check-kit.js';

const { BOOK, put, act, add, fix, spend } = layer();
export const GEAR = BOOK;

// ——— склянки и то, что рассыпают ———

/** Горит после попадания: урон в начале каждого хода цели, пока не потушат. @param {string} id @param {string} d @param {string} note */
const burn = (id, d, note) => ({ dur: 'disp', acts: [{ id: `${id}-burn`, n: 'Цель горит', cost: 'free', dmg: [{ d, t: 'fire' }], note }] });
const PUT_OUT = 'начало хода горящей цели. Потушили (её действие, проверка Ловкости Сл 10) — завершите эффект';
fix('alchemists-fire', 'use', { dmg: undefined, eff: burn('alchemists-fire', '1d4', PUT_OUT), note: 'фляга — импровизированное оружие, бросок до 20 футов. Попали — цель горит: урон в начале каждого её хода; промахнулись — завершите эффект' });
fix('alchemists-doom', 'use', { dmg: undefined, eff: burn('alchemists-doom', '2d6', PUT_OUT), note: 'фляга — импровизированное оружие, бросок до 20 футов. Попали — цель горит: урон в начале каждого её хода; промахнулись — завершите эффект' });
fix('acid-vial', 'use', { note: 'выплеснуть в пределах 5 футов или бросить на 20: в обоих случаях дальнобойная атака импровизированным оружием' });
fix('holy-water', 'use', { note: 'выплеснуть в пределах 5 футов или бросить на 20. Урон получает только исчадие или нежить' });
fix('oil-flask', 'use', { n: 'Облить цель', dmg: undefined, note: 'выплеснуть в пределах 5 футов или бросить на 20. Попали — цель в масле 1 минуту; промахнулись — завершите эффект', eff: { dur: '1 min', acts: [
  { id: 'oil-flask-flare', n: 'Масло вспыхнуло', cost: 'free', dmg: [{ d: '5', t: 'fire' }], note: 'облитая цель получила урон огнём: ещё 5 от горящего масла, один раз' },
] } });
spend('oil-flask', 'Разлить на землю', 'action', 'ровная клетка 5 на 5 футов рядом. Подожгли — горит 2 раунда', { eff: { dur: 'disp', acts: [
  { id: 'oil-flask-pool', n: 'Горящая лужа', cost: 'free', dmg: [{ d: '5', t: 'fire' }], note: 'существо вошло в горящее масло или закончило там ход: 5 огнём, не больше раза за ход' },
] } });
spend('caltrops', 'Рассыпать', 'action', 'мешочек на клетку 5 на 5 футов. Кто вошёл (не с половиной скорости) и провалил, останавливается на этом ходу, ранен, и скорость ходьбы −10 футов, пока не восстановит хотя бы 1 хит', { save: { ab: 'dex', dc: 15 }, dmg: [{ d: '1', t: 'pierce' }], area: { shape: 'cube', size: 5 } });
spend('ball-bearings', 'Рассыпать', 'action', 'ровный участок 10 на 10 футов. Кто идёт по нему (не с половиной скорости) и провалил, падает ничком', { save: { ab: 'dex', dc: 10 }, cond: [{ id: 'prone' }], area: { shape: 'cube', size: 10 } });
put('hunting-trap', { when: 'carried', acts: [
  act('hunting-trap', 'Поставить капкан', 'action', 'цепь крепится к дереву или колу. Наступивший спасается; провал — ранен, остановлен и дальше цепи (3 фута) не уйдёт', { save: { ab: 'dex', dc: 13 }, dmg: [{ d: '1d4', t: 'pierce' }] }),
  act('hunting-trap', 'Освободить из капкана', 'action', 'себя или существо рядом. Провал — пойманный получает 1 колющего урона', { check: { skill: 'str', dc: 13 } }),
] });

// ——— инструменты с преимуществом: кнопка на одну проверку, чтобы лист не спрашивал про ломик при каждом броске ———
const HELP = { dur: 'disp', once: true };
const lever = (/** @type {string} */ id, /** @type {string} */ n, /** @type {string} */ note, /** @type {any[]} */ mods) => put(id, { when: 'carried', acts: [act(id, n, 'special', note, { eff: { ...HELP, mods } })] });
lever('crowbar', 'Приложить рычаг', 'следующая проверка Силы с преимуществом: только там, где помогает рычаг', [{ k: 'adv.check-str' }]);
lever('portable-ram', 'Бить тараном', 'следующая проверка Силы, чтобы выломать дверь: +4. Помогает ещё один персонаж — включите и преимущество', [{ k: 'check.str', v: 4 }]);
lever('magnifying-glass', 'Рассмотреть в лупу', 'следующая проверка, чтобы оценить или осмотреть мелкий или тонко сделанный предмет, с преимуществом', [{ k: 'adv.check' }]);
lever('military-saddle', 'Удержаться в седле', 'следующая проверка, чтобы остаться верхом, с преимуществом', [{ k: 'adv.check' }]);

// ——— оружие ———
put('net', { when: 'held', acts: [act('net', 'Опутать сетью', 'free', 'попали сетью: существо Большого размера и меньше опутано (кроме бесформенных). Освободиться — действие, проверка Силы Сл 10, или 5 рубящего урона по сети (КД 10)', { when: 'my-hit', if: 'with:net', cond: [{ id: 'restrained' }] })] });
add('hooked-shortspear', 'Сбить с ног', 'free', 'попали копьём: вместо урона цель спасается, провал — падает ничком', { when: 'my-hit', if: 'with:hooked-shortspear', save: { ab: 'str', dc: '8 + mod.str + pb' }, cond: [{ id: 'prone' }] });
put('hooked-shortspear', { when: 'held' });
put('light-repeating-crossbow', { when: 'held', charges: { max: 6 }, acts: [
  act('light-repeating-crossbow', 'Болт из магазина', 'free', 'после каждого выстрела: так лист помнит, сколько болтов осталось в магазине', { pay: [{ charges: 1 }] }),
  act('light-repeating-crossbow', 'Снарядить магазин', 'action', 'до шести болтов. Пока они не кончились, арбалет перезаряжается сам', { pay: [{ charges: 'n', min: 1, max: 6, gain: true }] }),
] });
put('double-bladed-scimitar', { when: 'held' });
add('double-bladed-scimitar', 'Второй клинок', 'bonus', 'сразу после атаки этим скимитаром в действии «Атака»: ещё один удар им же, 1к4 вместо 2к4', { atk: 'melee-weapon', afterAct: 'attack', afterBy: { if: 'with:double-bladed-scimitar', n: 'после атаки этим скимитаром действием «Атака»' }, held: ['double-bladed-scimitar'], if: 'wield:double-bladed-scimitar', dmg: [{ d: '1d4', t: 'slash' }] });
put('hoopak', { when: 'held' });
add('hoopak', 'Выстрелить из пращи', 'action', 'хупак как воинское дальнобойное оружие: снаряд пращи, дистанция 40/160 футов', { atk: 'ranged-weapon', held: ['hoopak'], if: 'wield:hoopak', rng: [40, 160], dmg: [{ d: '1d4', t: 'blunt' }] });
put('torch', { when: 'held' });
add('torch', 'Ударить горящим факелом', 'action', 'импровизированное оружие: без бонуса мастерства', { atk: 'melee-weapon', hit: 'mod.str', reach: 5, dmg: [{ d: '1', t: 'fire' }] });
const BOW = { base: null, weapon: { cat: 'martial', range: 'ranged', d: '2d6', t: 'pierce', props: ['ammunition', 'heavy', 'two-handed'], rng: [150, 600], ammo: 'arrow' } };
put(['oversized-longbow', 'great-longbow'], BOW);
put('iron-ball', { base: null, weapon: { cat: 'simple', range: 'ranged', d: '1d4', t: 'blunt', props: ['finesse', 'thrown'], rng: [120, 120] } });
for (const [size, d] of [['small', '1d8'], ['medium', '1d10'], ['large', '1d12'], ['huge', '2d8']]) {
  const id = `flensing-claws-${size}`;
  put(id, { when: 'worn' });
  add(id, 'Удар когтями', 'action', 'одна атака вместо обычных: когти крепит на тело магия или хирургия, и ими владеют', { atk: 'melee-weapon', reach: 5, dmg: [{ d, t: 'slash' }] });
}

// ——— доспех и одежда ———
put('survival-mantle', { base: null, when: 'worn', armor: { cat: 'medium', ac: 15, dex: 2, stealth: 'dis' }, mods: [{ k: 'breathe.water' }, { k: 'adv.save', if: 'vs:gas' }] });
put('pride-silk-outfit', { when: 'worn', mods: [{ k: 'ac.calc', v: '11 + mod.dex', if: 'armor:none' }] });
put('basic-fishing-equipment', { when: 'carried', acts: [
  act('basic-fishing-equipment', 'Час рыбалки', '1 h', 'успех — бросьте улов; провал — за этот час ничего', { check: { skill: 'survival', dc: 15 } }),
  act('basic-fishing-equipment', 'Что поймали?', 'special', 'после удачной проверки', { roll: '1d10', table: [
    [1, 2, 'мелкая несъедобная рыбка: съевший отравлен на час'], [3, 5, 'мелкая съедобная рыбка: накормит одного'], [6, 8, 'небольшая съедобная рыба: накормит до четырёх'],
    [9, 9, 'враждебный космический угорь: накормит до двенадцати'], [10, 10, 'враждебный серый падальщик (накормит до двадцати), другое существо или крошечный предмет: решает мастер'],
  ] }),
] });

// ——— яды ———

/** Яд через рану (DMG 257): держится на оружии или боеприпасе, пока не нанесён раной или не смыт. @param {string} id @param {any} hit */
const wound = (id, hit) => put(id, { when: 'carried', act: { [`${id}-use`]: {
  save: undefined, dmg: undefined, note: 'рубящее или колющее оружие либо боеприпас. Яд ждёт раны, пока его не смоют',
  eff: { dur: 'disp', acts: [{ id: `${id}-hit`, n: 'Яд на оружии', cost: 'auto', when: 'my-hit', next: true, if: 'atk:weapon & !atk:unarmed', ...hit }] },
} } });
/** @param {number} dc @param {string} d */
const venom = (dc, d) => ({ save: { ab: 'con', dc, half: true }, dmg: [{ d, t: 'poi' }] });
wound('serpent-venom', venom(11, '3d6'));
wound('wyvern-poison', venom(15, '7d6'));
wound('purple-worm-poison', venom(19, '12d6'));
wound('drow-poison', { save: { ab: 'con', dc: 13 }, cond: [{ id: 'poisoned', dur: '1 h' }], note: 'провалил на 5 и больше — ещё и без сознания, пока отравлен: проснётся от урона или если его растрясти действием' });
fix('basic-poison', 'use', { note: 'одно рубящее или колющее оружие либо до трёх боеприпасов. Яд сохнет через минуту и действует на каждую рану', eff: { dur: '1 min', acts: [
  { id: 'basic-poison-hit', n: 'Яд на оружии', cost: 'auto', when: 'my-hit', if: 'atk:weapon & !atk:unarmed', save: { ab: 'con', dc: 10 }, dmg: [{ d: '1d4', t: 'poi' }] },
] } });

/** Яд, который вдыхают, глотают или трогают: спасбросок жертвы и состояния. @param {string} id @param {number} dc @param {any[]} cond @param {string} note @param {any} [more] */
const dose = (id, dc, cond, note, more = {}) => fix(id, 'use', { save: { ab: 'con', dc }, cond, note, ...more });
dose('oil-of-taggit', 13, [{ id: 'poisoned', dur: '24 h' }, { id: 'unconscious', dur: '24 h' }], 'яд попал на кожу. Без сознания, пока отравлен; проснётся от урона');
dose('essence-of-ether', 15, [{ id: 'poisoned', dur: '8 h' }, { id: 'unconscious', dur: '8 h' }], 'яд вдохнули. Без сознания, пока отравлен; проснётся от урона или если его растрясти действием');
dose('malice', 15, [{ id: 'poisoned', dur: '1 h' }, { id: 'blinded', dur: '1 h' }], 'яд вдохнули. Ослеплён, пока отравлен');
dose('carrion-crawler-mucus', 13, [{ id: 'poisoned', dur: '1 min' }, { id: 'paralyzed', dur: '1 min' }], 'яд попал на кожу. Парализован, пока отравлен; в конце каждого своего хода повторяет спасбросок');
dose('truth-serum', 11, [{ id: 'poisoned', dur: '1 h' }], 'яд выпили. Пока отравлен, не может сознательно лгать, как в «Области истины»');
dose('assassins-blood', 10, [{ id: 'poisoned', dur: '24 h' }], 'яд выпили. Успех — половина урона и без отравления', { save: { ab: 'con', dc: 10, half: true }, dmg: [{ d: '1d12', t: 'poi' }] });
dose('burnt-othur-fumes', 13, [], 'яд вдохнули. Потом жертва повторяет спасбросок в начале каждого своего хода; после трёх успешных яд кончается', { cond: undefined, dmg: [{ d: '3d6', t: 'poi' }], eff: { dur: 'disp', acts: [
  { id: 'burnt-othur-fumes-more', n: 'Гарь отура снова', cost: 'free', save: { ab: 'con', dc: 13 }, dmg: [{ d: '1d6', t: 'poi' }], note: 'начало хода отравленного. После трёх успешных спасбросков яд кончается: завершите эффект' },
] } });
dose('midnight-tears', 17, [], 'яд выпили: до полуночи ничего. В полночь, если его не обезвредили, жертва спасается', { cond: undefined, save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '9d6', t: 'poi' }] });
dose('pale-tincture', 16, [{ id: 'poisoned' }], 'яд выпили. Раз в сутки повторяет спасбросок (провал — ещё 1к6), пока не наберёт семь успехов; урон от этого яда ничем не лечится, пока он держится', { dmg: [{ d: '1d6', t: 'poi' }] });
/** Яд без кнопки. @param {string} id @param {number} dc @param {any[]|undefined} cond @param {string} note @param {any} [more] */
const poison = (id, dc, cond, note, more = {}) => spend(id, 'Отравить', 'action', note, { save: { ab: 'con', dc }, ...(cond ? { cond } : {}), ...more });
poison('bizas-breath', 16, [{ id: 'poisoned', dur: '1 min' }], 'яд вдохнули. Отравленный своим действием бьёт вблизи случайное существо, а если рядом никого, не делает ничего; в конце каждого своего хода повторяет спасбросок');
poison('ivanas-whisper', 18, undefined, 'яд вдохнули. Провал — в следующем сне жертва увидит послание создателя яда, как от «Сновидения»');
poison('eyescratch', 14, [{ id: 'poisoned', dur: '1 h' }, { id: 'blinded', dur: '1 h' }], 'коснулись яда. Ослеплён, пока отравлен; снимает «Малое восстановление»');
poison('torpor', 15, [{ id: 'poisoned' }, { id: 'incapacitated' }], 'яд съели. Отравлен на 4к6 часов и всё это время недееспособен');
poison('dust-of-the-mummy', 12, undefined, 'яд вдохнули. Провал — гниль мумии: хиты не восстанавливаются, максимум хитов падает на 3к6 каждые сутки, при 0 жертва рассыпается в прах. Снимает «Снятие проклятья»');
poison('thessaltoxin', 15, undefined, 'яд съели или он попал в рану. Провал — до конца следующего продолжительного отдыха жертва в чужом теле, как от «Превращения»: случайный зверь или существо, которое она видела за сутки (решает мастер). Снимает «Высшее восстановление»');
spend('blood-of-the-lycanthrope', 'Нанести на оружие', 'action', 'рубящее или колющее оружие либо боеприпас. Яд ждёт раны, пока его не смоют', { eff: { dur: 'disp', acts: [
  { id: 'blood-of-the-lycanthrope-hit', n: 'Кровь ликантропа', cost: 'auto', when: 'my-hit', next: true, if: 'atk:weapon & !atk:unarmed', save: { ab: 'con', dc: 12 }, note: 'провал — проклятие ликантропии, пока не снимет «Снятие проклятья»' },
] } });
add('blood-of-the-lycanthrope', 'Чья это кровь?', 'special', 'если не известно, с какого оборотня её взяли', { roll: '1d6', table: [[1, 3, 'крыса-оборотень'], [4, 5, 'волк-оборотень'], [6, 6, 'кабан-оборотень']] });

// ——— травы, соли, семена ———
spend('black-ghost-orchid-seed', 'Съесть семя', 'action', 'на съевшего действует «Притвориться мёртвым». Не знал о семени или не хочет — спасается', { spell: 'feign-death', save: { ab: 'con', dc: 16 } });
spend('white-ghost-orchid-seed', 'Посыпать тело', 'action', 'растёртое семя на мёртвом теле: на него действует «Воскрешение»', { spell: 'resurrection' });
spend('black-sap', 'Принять дозу', 'action', 'курить или ввести в кровь: 1к6 часов вас нельзя очаровать и испугать. За каждую дозу — спасбросок Телосложения Сл 15: провал — отравлены на 2к4 часа, дозы складываются', { eff: { rolled: '1d6 h', mods: [{ k: 'cimm.charmed' }, { k: 'cimm.frightened' }] } });
spend('blight-ichor', 'Выпить дозу', 'action', 'на живых: час преимущество на проверки Интеллекта и Мудрости, но и уязвимость к психическому урону. За каждую дозу — спасбросок Телосложения Сл 15: провал — отравлены на 1к6 часов и минуту под «Смятением». Нежить вместо этого час не боится, и у неё преимущество на проверки Ловкости', { eff: { dur: '1 h', mods: [{ k: 'adv.check-int' }, { k: 'adv.check-wis' }, { k: 'vuln.psy' }] } });
spend('dreamlily', 'Выпить дозу', 'action', 'час вы отравлены, но вас нельзя испугать, и первое падение до 0 хитов оставляет 1', { eff: { dur: '1 h', cond: ['poisoned'], mods: [{ k: 'cimm.frightened' }], acts: [
  { id: 'dreamlily-hold', n: 'Стойкость к боли', cost: 'auto', when: 'zero', hook: 'relentless', use: { n: 1, on: 'never' }, note: 'хиты упали до 0, и вас не убило сразу: остаётся 1 хит' },
] } });
spend('soothsalts', 'Рассосать дозу', 'action', '1к4 часа преимущество на проверки Интеллекта. За каждую дозу — спасбросок Телосложения Сл 15; провалили — «Соли: истощение»', { eff: { rolled: '1d4 h', mods: [{ k: 'adv.check-int' }], acts: [{ id: 'soothsalts-tired', n: 'Соли: истощение', cost: 'free', exh: 1, note: 'спасбросок Телосложения Сл 15 после дозы провален: ступень истощения' }] } });
spend('theki-root', 'Съесть корень', 'action', '8 часов преимущество на спасброски от ядов и токсинов', { eff: { dur: '8 h', mods: [{ k: 'adv.save', if: 'vs:poison' }] } });
spend('sinda-berries-10', 'Съесть ягоды', 'action', 'все десять свежих: сутки преимущество на спасброски от болезней и яда', { eff: { dur: '24 h', mods: [{ k: 'adv.save', if: 'vs:poison|disease' }] } });
spend('ryath-root', 'Съесть корень', 'action', 'второй корень за сутки: спасбросок Телосложения Сл 13, провал — отравлены на час', { thp: '2d4', tgt: { self: 'only' } });
spend('menga-leaves-1-ounce', 'Выпить отвар', 'action', 'восстанавливает 1 хит. Больше 5 унций за сутки не лечат: спасбросок Телосложения Сл 11, провал — без сознания на час, проснётесь от 5 урона за ход', { heal: '1', tgt: { self: 'only' } });
spend('wildroot', 'Втереть сок в рану', 'action', 'себе или другому: состояние «отравлен» проходит', { tgt: { n: 1, self: true }, cure: ['poisoned'] });
spend('muroosa-balm', 'Втереть бальзам', '1 min', 'минута втирать в кожу: час сопротивление урону огнём', { eff: { dur: '1 h', mods: [{ k: 'res.fire' }] } });
spend('murgaxors-elixir-of-life', 'Выпить', 'action', 'сутки преимущество на спасброски от смерти', { eff: { dur: '24 h', mods: [{ k: 'adv.death' }] } });
spend('olisuba-leaf', 'Выпить чай', 'special', 'во время продолжительного отдыха: к его концу истощение уменьшится на 2 уровня, а не на 1. Кнопка снимает лишний уровень', { cure: ['exhaustion'] });
put('insect-repellent-greasy-salve', { when: 'carried' });
add('insect-repellent-greasy-salve', 'Намазаться', 'action', 'сутки обычные насекомые вас не трогают; гигантских и рои это не остановит. Во флаконе 20 порций', { use: { n: 20, on: 'never' }, eff: { dur: '24 h' } });
spend('insect-repellent-block-of-incense', 'Зажечь', 'action', '8 часов обычные насекомые держатся в 20 футах от бруска; гигантских и рои это не остановит', { eff: { dur: '8 h' } });

// ——— порох, взрывчатка, бочонки ———
/** @param {string} id @param {string} n @param {number|undefined} range @param {number} size @param {number} dc @param {string} d @param {string} t @param {string} note */
const boom = (id, n, range, size, dc, d, t, note) => spend(id, n, 'action', note, { ...(range ? { range } : {}), area: { shape: 'sphere', size }, save: { ab: 'dex', dc, half: true }, dmg: [{ d, t }] });
boom('catapult-munition', 'Бросить снаряд', 30, 15, 14, '10d6', 'fire', 'взрывается при ударе; ненадетые предметы в области тоже получают этот урон');
put('dynamite-stick', { when: 'carried', acts: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => act('dynamite-stick', k === 1 ? 'Бросить шашку' : `Связка из ${k}`, 'action', k === 1 ? 'поджечь и бросить. Длинный фитиль горит 1–6 раундов: взрыв тогда на инициативе динамита' : `связанные шашки взрываются вместе: ${k + 2}к6 дробящего урона, радиус ${Math.min(20, k * 5)} футов`, {
  pay: [{ item: k }], range: 60, area: { shape: 'sphere', size: Math.min(20, k * 5) }, save: { ab: 'dex', dc: 12, half: true }, dmg: [{ d: `${k + 2}d6`, t: 'blunt' }],
})) });
boom('explosive-seed', 'Бросить семя', 30, 5, 10, '1d8', 'blunt', 'взрывается при ударе');
boom('gunpowder-horn', 'Поджечь рог', undefined, 10, 12, '3d6', 'fire', 'полный рог взрывается: все в 10 футах от него');
boom('gunpowder-keg', 'Поджечь бочонок', undefined, 10, 12, '7d6', 'fire', 'полный бочонок взрывается: все в 10 футах от него');
spend('keg-of-alchemists-fire', 'Метнуть бочонок', 'action', 'в существо или предмет. Попали — цель горит, и урон повторяется в начале каждого её хода; промахнулись — завершите эффект', { atk: 'ranged-weapon', hit: 'mod.str', range: 20, dmg: [{ d: '6d6', t: 'fire' }], eff: { dur: 'disp', acts: [
  { id: 'keg-of-alchemists-fire-burn', n: 'Цель горит', cost: 'free', dmg: [{ d: '6d6', t: 'fire' }], note: 'начало её хода. Каждое тушение действием, одеялом или ковром, снимает 2к6; три тушения гасят огонь' },
] } });
spend('zabou', 'Бросить гриб', 'action', 'споры в 10 футах от места удара. Отравленный чешется и в конце каждого своего хода повторяет спасбросок', { range: 30, area: { shape: 'sphere', size: 10 }, save: { ab: 'con', dc: 10 }, cond: [{ id: 'poisoned', dur: '1 min' }] });
spend('shatterstick', 'Вбить колышек', 'action', 'минуту земля в 20 футах дрожит, потом колышек рассыпается, а все постройки в 20 футах получают урон', { dmg: [{ d: '10d6', t: 'blunt' }] });

// ——— устройства на энергоячейках ———
/** Обычная вещь с зарядами: сама не заряжается, новая ячейка вставляется, когда пусто. @param {string} id @param {number} max @param {any[]} acts */
const cell = (id, max, acts) => put(id, { when: 'held', charges: { max }, acts: [...acts, act(id, 'Сменить ячейку', 'bonus', 'зарядов не осталось: полная энергоячейка возвращает все. Действием или бонусным действием', { pay: [{ charges: max, gain: true }] })] });
const CH = [{ charges: 1 }];
cell('needler-pistol', 10, [act('needler-pistol', 'Очередь игл', 'action', 'каждое существо в конусе 15 футов', { pay: CH, range: 'self', area: { shape: 'cone', size: 15 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '8d4', t: 'pierce' }] })]);
cell('paralysis-pistol', 6, [act('paralysis-pistol', 'Парализующий луч', 'action', 'видимая цель; в конце каждого своего хода повторяет спасбросок', { pay: CH, range: 60, save: { ab: 'con', dc: 15 }, cond: [{ id: 'paralyzed', dur: '1 min' }] })]);
cell('robot-controller', 3, [
  act('robot-controller', 'Контроль', 'action', 'один конструкт: слушается ваших слов и говорит с вами через пульт; при каждом уроне повторяет спасбросок', { pay: CH, range: 60, save: { ab: 'wis', dc: 15 }, cond: [{ id: 'charmed', dur: '1 min' }] }),
  act('robot-controller', 'Помеха', 'action', 'конструкты на ваш выбор в 30 футах; в конце каждого своего хода повторяют спасбросок', { pay: CH, range: 30, save: { ab: 'wis', dc: 15 }, cond: [{ id: 'incapacitated', dur: '1 min' }] }),
]);
cell('antigravity-belt', 10, [act('antigravity-belt', 'Включить пояс', 'bonus', 'минута полёта за каждый заряд: сразу и потом бонусным действием поднимаетесь или опускаетесь на 20 футов и висите; вбок — только отталкиваясь от стен, с половиной скорости. Выключить — бонусное действие, заряды не вернутся; в воздухе упадёте', { pay: [{ charges: 'n', min: 1, max: 10 }], eff: { dur: '10 min' } })]);
put('antigravity-belt', { when: 'worn' });

// ——— вместилища и книги ———
put('monster-hunters-pack', { cat: 'pack', contains: [{ id: 'chest' }, { id: 'crowbar' }, { id: 'hammer' }, { id: 'amulet' }, { id: 'holy-water' }, { id: 'manacles' }, { id: 'steel-mirror' }, { id: 'oil-flask' }, { id: 'tinderbox' }, { id: 'torch', n: 3 }] });
put('the-incantations-of-iriolarthas', { holds: [
  'alarm', 'detect-magic', 'identify', 'magic-missile', 'shield', 'tashas-hideous-laughter', 'thunderwave',
  'arcane-lock', 'continual-flame', 'invisibility', 'knock', 'levitate', 'melfs-acid-arrow', 'mirror-image',
  'animate-dead', 'bestow-curse', 'clairvoyance', 'counterspell', 'dispel-magic', 'fireball', 'glyph-of-warding',
  'arcane-eye', 'banishment', 'blight', 'dimension-door', 'evards-black-tentacles', 'phantasmal-killer',
  'bigbys-hand', 'cloudkill', 'dominate-person', 'planar-binding', 'scrying', 'telekinesis',
  'create-undead', 'disintegrate', 'globe-of-invulnerability', 'move-earth', 'ottos-irresistible-dance',
  'create-magen', 'finger-of-death', 'prismatic-spray', 'teleport',
  'demiplane', 'dominate-monster', 'mind-blank', 'power-word-stun', 'blade-of-disaster', 'power-word-kill',
] });
fix('vial-of-stardust', 'use', { spell: 'dream', dc: 15, note: 'посыпали себя пылью: один раз, действием и без компонентов' });
