// Вещи, которые раньше работали «только текстом» (этап И13, приёмка И11 нашла 533 такие вещи).
// Надстройка поверх magic.js, как use.js и special.js: сборщик волшебных вещей пересобирает magic.js, а этот файл остаётся.
//
// MORE — что лист теперь считает сам: изменения листа (mods, те же ключи, что у умений и рас), когда вещь работает (when),
// основа для вещей, которые в книге названы «короткий меч +1» (base), оружейные числа (weapon) и кнопки (acts).
// Условия, которых ядро не знает («проверки, основанные на зрении», «против заклинаний»), записаны словами vs/sense/target:
// такое изменение не применяется молча, а показывается подсказкой рядом с броском.
//
// Каждое число сверено с английским текстом книги (DMG, XGE, TCE, EGW, FTD, BGG, BMT, GGR, WDH, SKT, CRCotN и книги приключений;
// английская база 5etools, копия 2026-12-06). Свои слова, не копии dnd.su.

/** @typedef {{mods?: any[], when?: string, base?: any, cat?: string, weapon?: any, acts?: any[]}} More */

/** @type {Record<string, More>} */
export const MORE = {};

/** Счётчик id кнопок. @type {Record<string, number>} */
const N = {};
/** @param {string} id */
const aid = (id) => `${id}-m${(N[id] = (N[id] || 0) + 1)}`;

/** Добавить изменения вещи. @param {string} id @param {any[]} mods @param {Partial<More>} [more] */
const put = (id, mods, more = {}) => {
  const r = (MORE[id] = MORE[id] || {});
  if (mods.length) r.mods = [...(r.mods || []), ...mods];
  if (more.acts) r.acts = [...(r.acts || []), ...more.acts];
  for (const [k, v] of Object.entries(more)) if (k !== 'acts') /** @type {any} */ (r)[k] = v;
};

/**
 * Кнопка вещи: время хода, сколько раз (use), что делает (note и числа: eff, heal, thp, save, dmg).
 * @param {string} id @param {string} n @param {string} cost @param {any} [more]
 */
const act = (id, n, cost, more = {}) => ({ id: aid(id), n, cost, ...more });
/** Раз в день, до рассвета. */
const DAWN = { n: 1, on: 'dawn' };
/** Одна штука: потратил — свойство ушло. */
const ONCE = { n: 1, on: 'never' };

// ——— «Оружие +1» с особым свойством: в книге это обычное оружие +1, а база записала его чудесным предметом ———
/** @param {string} id @param {string} of основа @param {number} plus @param {any[]} [mods] */
const plusWeapon = (id, of, plus, mods = []) => put(id, [{ k: 'atk.weapon', v: plus }, { k: 'dmg.weapon', v: plus }, ...mods], { cat: 'weapon', base: { cat: 'weapon', of: [of] }, when: 'held' });
plusWeapon('pirates-cutlass', 'shortsword', 1, [{ k: 'adv.skill-intimidation' }]);
plusWeapon('prying-blade', 'shortsword', 1, [{ k: 'adv.skill-athletics', if: 'vs:climb|escape' }]);
plusWeapon('dowsing-dagger', 'dagger', 1);

// ——— лишние кости урона у оружия: только атаками этим оружием ———
put('devotees-censer', [{ k: 'dmg.dice.weapon', v: '1d8', t: 'rad' }], {
  acts: [act('devotees-censer', 'Облако благовоний', 'bonus', { use: DAWN, note: 'минуту облако благовоний на 10 футов вокруг кистеня: в начале каждого вашего хода вы и все в облаке восстанавливаете по 1к4 хитов' })],
});
put('dragon-thighbone-club', [{ k: 'dmg.dice.weapon', v: '2d8', t: 'blunt', if: 'target:dragon' }]);
put('bow-of-conflagration', [{ k: 'dmg.dice.weapon', v: '1d6', t: 'fire' }]);
/** Язык пламени: бонусным действием зажечь клинок, пока горит — 2к6 огнём. @param {string} id */
const flame = (id) => put(id, [], {
  acts: [act(id, 'Зажечь клинок', 'bonus', {
    eff: { dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: '2d6', t: 'fire', if: `with:${id}` }] },
    note: 'клинок горит: яркий свет 40 футов и тусклый ещё 40; гаснет, когда скажете слово снова, уроните или вложите меч в ножны',
  })],
});
flame('flame-tongue');
flame('flame-tongue-shortsword-of-greed');

// ——— безоружные удары ———
/** @param {string} id @param {number} n */
const wraps = (id, n) => put(id, [{ k: 'atk.unarmed', v: n }, { k: 'dmg.unarmed', v: n }, { k: 'atk.magic', if: 'atk:unarmed' }]);
wraps('plus-1-wraps-of-unarmed-prowess', 1);
wraps('plus-2-wraps-of-unarmed-prowess', 2);
wraps('plus-3-wraps-of-unarmed-prowess', 3);
wraps('insignia-of-claws', 1);
put('eldritch-claw-tattoo', [{ k: 'atk.unarmed', v: 1 }, { k: 'dmg.unarmed', v: 1 }, { k: 'atk.magic', if: 'atk:unarmed' }], {
  acts: [act('eldritch-claw-tattoo', 'Мистический молот', 'bonus', {
    use: DAWN,
    eff: { dur: '1 min', mods: [{ k: 'dmg.dice.melee-weapon', v: '1d6', t: 'force' }] },
    note: 'минуту рукопашные атаки оружием и безоружные удары достают цель в 15 футах и наносят ещё 1к6 урона силовым полем',
  })],
});
put('wyrmreaver-gauntlets', [{ k: 'dmg.dice.unarmed', v: '1d6', t: 'force' }]);
put('delvers-claws', [{ k: 'speed.burrow', v: 'speed.walk' }, { k: 'sense.blindsight', v: 15 }], {
  weapon: { cat: 'simple', range: 'melee', d: '1d4', t: 'slash', props: ['finesse', 'light'] },
});

// ——— стрельба ———
put('bracers-of-archery', [
  { k: 'prof.weapon.longbow' }, { k: 'prof.weapon.shortbow' },
  { k: 'dmg.ranged-weapon', v: 2, if: 'with:longbow|shortbow' },
]);

// ——— Класс Доспеха ———
put('barrier-tattoo-small', [{ k: 'ac.calc', v: '12 + mod.dex', if: 'armor:none' }]);
put('barrier-tattoo-medium', [{ k: 'ac.calc', v: '15 + min(mod.dex, 2)', if: 'armor:none' }]);
put('barrier-tattoo-large', [{ k: 'ac.calc', v: '18', if: 'armor:none' }]);
put('serpent-scale-armor', [{ k: 'ac.dex.medium', v: 99 }, { k: 'stealth.armor.medium' }]);
put('arrow-catching-shield', [{ k: 'ac', v: 2, if: 'vs:ranged' }], {
  acts: [act('arrow-catching-shield', 'Поймать стрелу', 'reaction', { when: 'attacked', note: 'дальнобойная атака по существу в 5 футах от вас: целью становитесь вы' })],
});
put('spellguard-shield', [{ k: 'adv.save', if: 'vs:spell|magic' }, { k: 'dis.attacked', if: 'vs:spell' }]);
put('sentinel-shield', [{ k: 'adv.init' }, { k: 'adv.skill-perception' }]);
put('armor-of-invulnerability', [{ k: 'res.all', if: 'vs:nonmagical' }], {
  acts: [act('armor-of-invulnerability', 'Неуязвимость', 'action', { use: DAWN, eff: { dur: '10 min', mods: [{ k: 'imm.blunt', if: 'vs:nonmagical' }, { k: 'imm.pierce', if: 'vs:nonmagical' }, { k: 'imm.slash', if: 'vs:nonmagical' }] }, note: '10 минут (или пока доспех на вас) иммунитет к немагическому урону' })],
});

// ——— сопротивления ———
put('the-codicil-of-white', [{ k: 'res.cold' }], { when: 'carried' });
put('white-dragon-cape', [{ k: 'res.cold' }]);
put('petrified-grung-egg', [{ k: 'res.poi' }], {
  when: 'carried',
  acts: [act('petrified-grung-egg', 'Вернуть ячейку', 'action', { use: DAWN, hook: 'item-slot', note: 'вернуть одну потраченную ячейку заклинаний; ячейка 4 круга и выше возвращается ячейкой 3 круга' })],
});
put('claw-of-the-wyrm-rune', [{ k: 'res.all', if: 'vs:breath' }], {
  acts: [act('claw-of-the-wyrm-rune', 'Погибель драконов', 'action', { use: { n: 3, on: 'dawn' }, save: { ab: 'con', dc: 15 }, note: 'дракон в 30 футах: при провале до конца вашего следующего хода уязвим ко всем видам урона' })],
});
/** Татуировки поглощения: сопротивление своему виду урона и раз в день реакцией — иммунитет к этому удару. @param {string} id @param {string} t */
const absorb = (id, t) => put(id, [{ k: `res.${t}` }], {
  acts: [act(id, 'Поглощение', 'reaction', { when: 'damage', use: DAWN, note: 'урон этого вида: иммунитет к этому удару, и вы восстанавливаете хиты, равные половине урона, который получили бы' })],
});
absorb('acid-absorbing-tattoo', 'acid');
absorb('cold-absorbing-tattoo', 'cold');
absorb('fire-absorbing-tattoo', 'fire');
absorb('force-absorbing-tattoo', 'force');
absorb('lightning-absorbing-tattoo', 'elec');
absorb('necrotic-absorbing-tattoo', 'necro');
absorb('poison-absorbing-tattoo', 'poi');
absorb('psychic-absorbing-tattoo', 'psy');
absorb('radiant-absorbing-tattoo', 'rad');
absorb('thunder-absorbing-tattoo', 'snd');
put('shadowfell-brand-tattoo', [{ k: 'sense.darkvision', v: 60 }, { k: 'adv.skill-stealth' }], {
  acts: [act('shadowfell-brand-tattoo', 'Теневая защита', 'reaction', { when: 'damage', use: { n: 1, on: 'dusk' }, note: 'вы на миг бесплотны: урон этого удара вдвое меньше' })],
});

// ——— чувства и внимательность ———
const SIGHT_PERC = { k: 'adv.skill-perception', if: 'sense:sight' };
put('knaves-eye-patch', [SIGHT_PERC]);
put('eyes-of-the-eagle', [SIGHT_PERC]);
put('sorcerous-spyglass', [SIGHT_PERC], { when: 'carried' });
put('eyes-of-minute-seeing', [{ k: 'adv.skill-investigation', if: 'sense:sight & near:1' }]);
/** Забрало стража: каждая следующая ступень сохраняет свойства спящей. @param {string} id */
const visor = (id) => put(id, [{ k: 'sense.darkvision', v: 60 }, SIGHT_PERC, { k: 'adv.skill-investigation', if: 'sense:sight' }]);
visor('danoths-visor-dormant');
visor('danoths-visor-awakened');
visor('danoths-visor-exalted');
put('robe-of-eyes', [SIGHT_PERC, { k: 'sense.darkvision', v: 120 }, { k: 'sense.invisible', v: 120 }]);
put('ioun-stone-awareness', [{ k: 'immune.surprised' }]);
put('ring-of-truth-telling', [{ k: 'adv.skill-insight', if: 'vs:lie' }]);

// ——— проверки и навыки ———
put('ioun-stone-supreme-intellect', [{ k: 'check.int', v: 1 }]);
put('ioun-stone-historical-knowledge', [{ k: 'skill.or.history' }]);
put('ioun-stone-natural-knowledge', [{ k: 'skill.or.nature' }]);
put('ioun-stone-religious-knowledge', [{ k: 'skill.or.religion' }]);
put('ioun-stone-mastery', [{ k: 'pb.add', v: 1 }]);
put('gloves-of-thievery', [{ k: 'skill.sleight', v: 5 }, { k: 'check.dex', v: 5, if: 'vs:lockpick' }]);
put('gloves-of-swimming-and-climbing', [{ k: 'skill.athletics', v: 5, if: 'vs:climb|swim' }]);
put('boots-of-elvenkind', [{ k: 'adv.skill-stealth', if: 'vs:move-silent' }]);
put('cloak-of-elvenkind', [{ k: 'adv.skill-stealth', if: 'vs:hide' }]);
put('piwafwi-cloak-of-elvenkind', [{ k: 'adv.skill-stealth', if: 'vs:hide' }]);
put('kagonesti-forest-shroud', [{ k: 'adv.skill-stealth' }], {
  acts: [act('kagonesti-forest-shroud', 'Шаг сквозь листву', 'bonus', { use: DAWN, eff: { dur: '1 round', end: 'turn-end', mods: [{ k: 'adv.attack' }] }, note: 'телепорт со снаряжением в свободное видимое место в 30 футах; следующая атака до конца хода с преимуществом' })],
});
put('infiltrators-key-dormant', [{ k: 'prof.tool.thieves-tools' }, { k: 'adv.check-dex', if: 'vs:lockpick' }, { k: 'adv.skill-stealth', if: 'vs:move-silent' }], { when: 'carried' });
put('elder-cartographers-glossography', [{ k: 'adv.check-int', if: 'vs:geo' }, { k: 'adv.check-wis', if: 'vs:geo' }], { when: 'carried' });
put('accounting-and-valuation-of-all-things', [{ k: 'spell.atk', v: 3 }, { k: 'spell.dc', v: 3 }]);

// ——— спасброски ———
put('mantle-of-spell-resistance', [{ k: 'adv.save', if: 'vs:spell' }]);
put('ring-of-spell-turning', [{ k: 'adv.save', if: 'vs:spell-me' }]);
put('amulet-of-protection-from-turning', [{ k: 'adv.save', if: 'vs:turn-undead' }], {
  acts: [act('amulet-of-protection-from-turning', 'Выстоять', 'free', { when: 'fail-save', hook: 'roll-pass', use: { n: 3, on: 'dawn' }, note: 'проваленный спасбросок против изгнания нежити становится успешным' })],
});
put('necklace-of-adaptation', [{ k: 'breathe.water' }, { k: 'adv.save', if: 'vs:gas' }]);
put('bracers-of-celerity', [
  { k: 'speed.walk.add', v: 10 }, { k: 'speed.fly.add', v: 10 }, { k: 'speed.swim.add', v: 10 }, { k: 'speed.climb.add', v: 10 }, { k: 'speed.burrow.add', v: 10 },
  { k: 'adv.save', if: 'vs:paralyzed|restrained' },
]);
put('slumbering-scaled-ornament', [{ k: 'adv.save', if: 'vs:charmed|frightened' }]);
put('cuddly-strixhaven-mascot', [{ k: 'adv.save', if: 'vs:frightened' }], { when: 'carried' });

// ——— инициатива и скорость ———
put('weapon-of-warning', [{ k: 'adv.init' }, { k: 'immune.surprised' }], { when: 'carried' });
put('slumbering-dragon-touched-focus', [{ k: 'adv.init' }], { when: 'carried' });
put('stirring-dragon-touched-focus', [{ k: 'adv.init' }], { when: 'carried' });
put('peregrine-mask', [{ k: 'speed.fly', v: 60 }, { k: 'adv.init' }]);
put('winged-boots', [{ k: 'speed.fly', v: 'speed.walk' }]);
put('nimbus-coronet', [{ k: 'immune.falling' }], {
  acts: [act('nimbus-coronet', 'Облачный шаг', 'bonus', { note: 'телепорт со снаряжением в свободное видимое место в 15 футах' })],
});

// ——— атаки союзников и знамёна ———
put('battle-standard-of-infernal-power', [{ k: 'atk.magic', if: 'atk:weapon' }], { when: 'held' });

// ——— монах ———
/** Пояс из драконьей кожи: +N к Сл умений ци и раз в день вернуть ци. @param {string} id @param {number} n */
const belt = (id, n) => put(id, [{ k: 'x.ki_dc.add', v: n }], {
  acts: [act(id, 'Вернуть ци', 'action', { use: DAWN, note: 'бросьте кость Боевых искусств: вы восстанавливаете столько очков ци, сколько выпало на кости Боевых искусств; отметьте их вручную' })],
});
belt('plus-1-dragonhide-belt', 1);
belt('plus-2-dragonhide-belt', 2);
belt('plus-3-dragonhide-belt', 3);

// ——— кнопки с эффектом на герое ———
put('star-card', [], { when: 'carried', acts: [act('star-card', 'Звезда', 'bonus', { use: DAWN, eff: { dur: '10 min', mods: [{ k: 'adv.save' }] }, note: '10 минут преимущество на все спасброски' })] });
put('moon-card', [], {
  when: 'carried',
  acts: [act('moon-card', 'Луна', 'action', {
    use: DAWN,
    eff: { dur: '1 min', mods: [{ k: 'res.blunt' }, { k: 'res.pierce' }, { k: 'res.slash' }, { k: 'dmg.dice.weapon', v: '1d6', t: 'force' }] },
    note: 'минуту вы волкоподобный двуногий: сопротивление дробящему, колющему и рубящему урону, попадание оружием или безоружным ударом — ещё 1к6 силовым полем',
  })],
});
put('fates-card', [], { when: 'carried', acts: [act('fates-card', 'Судьба', 'bonus', { use: DAWN, note: 'согласное видимое существо в 30 футах до начала вашего следующего хода с преимуществом на атаки, проверки и спасброски, а атаки по нему с помехой' })] });
put('fool-card', [], { when: 'carried', acts: [act('fool-card', 'Дурак', 'action', { use: DAWN, save: { ab: 'wis', dc: 17 }, note: 'видимое существо в 30 футах: при провале минуту не накладывает заклинания и не включает волшебные вещи, спасброски с помехой, а его урон по всем вдвое меньше (сопротивление)' })] });
put('medal-of-muscle', [], { when: 'carried', acts: [act('medal-of-muscle', 'Сжать медаль', 'action', { use: ONCE, eff: { dur: '1 h', mods: [{ k: 'adv.check-str' }, { k: 'adv.save-str' }] }, note: 'час преимущество на проверки и спасброски Силы; медаль становится обычной' })] });
put('medal-of-wit', [], { when: 'carried', acts: [act('medal-of-wit', 'Приложить к виску', 'action', { use: ONCE, eff: { dur: '1 h', mods: [{ k: 'adv.check-int' }, { k: 'adv.save-int' }] }, note: 'час преимущество на проверки и спасброски Интеллекта; медаль становится обычной' })] });
put('medal-of-the-maze', [], { when: 'carried', acts: [act('medal-of-the-maze', 'Провести по лабиринту', 'action', { use: ONCE, eff: { dur: '1 h', mods: [{ k: 'adv.check-wis' }] }, note: 'час преимущество на проверки Мудрости, и вы знаете кратчайший путь через любой немагический лабиринт; медаль становится обычной' })] });
put('medal-of-the-meat-pie', [], { when: 'carried', acts: [act('medal-of-the-meat-pie', 'Прижать к губам', 'action', { use: ONCE, tgt: { self: 'only' }, thp: '2d4 + 2', note: 'временные хиты; медаль становится обычной' })] });
put('medal-of-the-horizonback', [], { acts: [act('medal-of-the-horizonback', 'Панцирь', 'reaction', { when: 'hit', use: ONCE, eff: { dur: '1 round', end: 'turn-start', mods: [{ k: 'ac', v: 5 }] }, note: '+5 к КД до начала вашего следующего хода, и против этой атаки тоже; нужно видеть атакующего; медаль становится обычной' })] });
put('amulet-of-the-drunkard', [], { acts: [act('amulet-of-the-drunkard', 'Выпить пинту', 'action', { use: DAWN, tgt: { self: 'only' }, heal: '4d4 + 4', note: 'выпив пинту пива, эля, медовухи или вина' })] });
put('vanquishers-banner', [], { when: 'held', acts: [act('vanquishers-banner', 'Поднять знамя', 'bonus', { note: 'союзник получает преимущество на свою следующую атаку, спасбросок или проверку' })] });
put('rope-of-entanglement', [], { when: 'held', acts: [act('rope-of-entanglement', 'Опутать', 'action', { save: { ab: 'dex', dc: 15 }, note: 'видимое существо в 20 футах: при провале опутано; вырваться — действием проверка Силы или Ловкости Сл 15; отпустить — бонусным действием' })] });
put('iron-flask', [], { when: 'held', acts: [act('iron-flask', 'Запечатать', 'action', { save: { ab: 'wis', dc: 17 }, note: 'видимое существо в 60 футах с другого плана: при провале заперто во фляге (кто уже сидел в ней — с преимуществом); выпущенное, час дружелюбно и слушается вас' })] });
put('mudslick-tower', [], { acts: [act('mudslick-tower', 'Вырастить башню', 'action', { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '10d10', t: 'blunt' }], note: 'башня на месте сферы; все в её области делают спасбросок и выталкиваются наружу; убрать башню — действием, если она пуста' })] });
put('daerns-instant-fortress', [], { acts: [act('daerns-instant-fortress', 'Вырастить крепость', 'action', { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '10d10', t: 'blunt' }], note: 'башня 20 на 20 футов и высотой 30; все в её области делают спасбросок и выталкиваются наружу; убрать — командным словом, если пуста' })] });
put('bag-of-beans', [], { acts: [act('bag-of-beans', 'Высыпать бобы', 'action', { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d4', t: 'fire' }], note: 'бобы взрываются в радиусе 10 футов, вы тоже в области; посаженный и политый боб через минуту даёт случайный эффект по таблице мастера' })] });
put('horn-of-valhalla-silver', [], { acts: [act('horn-of-valhalla-silver', 'Протрубить', 'action', { note: '2к4 + 2 духов-берсерков на час, дружелюбны и слушаются; снова — через 7 дней' })] });
put('horn-of-valhalla-brass', [], { acts: [act('horn-of-valhalla-brass', 'Протрубить', 'action', { note: '3к4 + 3 духов-берсерков на час; нужно владение всем простым оружием, иначе они нападают на вас; снова — через 7 дней' })] });
put('horn-of-valhalla-bronze', [], { acts: [act('horn-of-valhalla-bronze', 'Протрубить', 'action', { note: '4к4 + 4 духов-берсерков на час; нужно владение средними доспехами, иначе они нападают на вас; снова — через 7 дней' })] });
put('horn-of-valhalla-iron', [], { acts: [act('horn-of-valhalla-iron', 'Протрубить', 'action', { note: '5к4 + 5 духов-берсерков на час; нужно владение всем воинским оружием, иначе они нападают на вас; снова — через 7 дней' })] });
put('horn-of-the-endless-maze', [], { acts: [act('horn-of-the-endless-maze', 'Протрубить', 'action', { note: '3к4 + 3 духов-минотавров (берсерки) на час; нужно владение всем простым оружием, иначе они нападают на вас; снова — через 7 дней' })] });
put('robe-of-serpents', [], { acts: [act('robe-of-serpents', 'Змея с мантии', 'bonus', { note: 'одна вышитая змея становится гигантской ядовитой змеёй рядом с вами, ходит в вашу инициативу и нападает на врагов; час или до 0 хитов; назад не возвращается' })] });

// ——— посчитано наполовину (тред «Проверить, что приложение учитывает всё о герое», 2026-12-15) ———
// Мантия архимага (DMG 194): без доспеха базовый КД 15 + Ловкость; преимущество на спасброски от заклинаний и магических эффектов
put('robe-of-the-archmagi', [{ k: 'ac.calc', v: '15 + mod.dex', if: 'armor:none' }, { k: 'adv.save', if: 'vs:spell' }, { k: 'adv.save', if: 'vs:magic' }]);
