// Преимущество от волшебных вещей (тред «Включать преимущество от вещей само», 2026-12-18).
// Надстройка поверх magic.js, как more.js и last.js: у этих вещей преимущество (или помеха) было только в тексте.
//
// Как работает при броске:
// - преимущество без условия (Жезл бдительности: инициатива и Восприятие) включается само, пока вещь работает
//   (надета, в руке, при себе; с настройкой — только настроенная);
// - с условием, которого лист не знает («против дыхания драконов», «с дварфами»), записано словом vs:/target:/sense:/near:/terrain:,
//   и лоток до броска спрашивает «Да / Нет» (tray-boost.js asks);
// - разовое («преимущество на один бросок по выбору», зелье преимущества) — эффект кнопки с once: гаснет после первого подходящего броска.
//
// Каждое условие сверено с английским текстом книги (английская база 5etools, копия 2026-12-06). Свои слова, не копии dnd.su.
//
// ADV[id] = {mods?, acts?, patch?, drop?, dropActs?, when?}:
//   mods — изменения листа, пока вещь работает; acts — новые кнопки;
//   patch — дописать к уже готовой кнопке вещи (eff, note; mods эффекта складываются);
//   drop — ключи изменений, которые у вещи были неверно постоянными (они переехали в эффект кнопки);
//   dropActs — кнопки, которых у вещи быть не должно.
// ADV_TEXT[id] — вещи, у которых «преимущество» в описании есть, но не для своего броска героя (или решает мастер), с причиной.

/** @typedef {{mods?: any[], acts?: any[], patch?: Record<string, any>, drop?: string[], dropActs?: string[], when?: string}} Adv */

/** @type {Record<string, Adv>} */
export const ADV = {};

/** Счётчик id кнопок. @type {Record<string, number>} */
const N = {};
/** @param {string} id */
const aid = (id) => `${id}-a${(N[id] = (N[id] || 0) + 1)}`;

/** @param {string} id @param {any[]} mods @param {Partial<Adv>} [more] */
const put = (id, mods, more = {}) => {
  const r = (ADV[id] = ADV[id] || {});
  if (mods.length) r.mods = [...(r.mods || []), ...mods];
  if (more.acts) r.acts = [...(r.acts || []), ...more.acts];
  if (more.patch) r.patch = { ...(r.patch || {}), ...more.patch };
  for (const k of /** @type {const} */ (['drop', 'dropActs', 'when'])) if (more[k] !== undefined) /** @type {any} */ (r)[k] = more[k];
};
/** Кнопка. @param {string} id @param {string} n @param {string} cost @param {any} [more] */
const act = (id, n, cost, more = {}) => ({ id: aid(id), n, cost, ...more });
const DAWN = { n: 1, on: 'dawn' };

/** Преимущество на один бросок по выбору: атака, проверка (с навыками и инициативой) или спасбросок. */
const ANY = [{ k: 'adv.attack' }, { k: 'adv.check' }, { k: 'adv.save' }];
/** @param {string} roll @param {string} [cond] */
const A = (roll, cond) => (cond ? { k: `adv.${roll}`, if: cond } : { k: `adv.${roll}` });

// ——— доспехи из драконьей чешуи: спасброски против Жуткого присутствия и оружия дыхания драконов ———
for (const c of ['black', 'blue', 'brass', 'bronze', 'copper', 'gold', 'green', 'red', 'silver', 'white']) put(`${c}-dragon-scale-mail`, [A('save', 'vs:breath|dragon-fear')]);
put('dragonguard', [A('save', 'vs:breath')]);
put('dragonstaff-of-ahghairon', [A('save', 'vs:breath|dragon-spell')]);

// ——— постоянно, пока вещь работает ———
put('amethyst-lodestone', [A('save-str')]);
for (const f of ['wakened', 'ascendant']) put(`${f}-dragon-touched-focus`, [A('init')], { when: 'carried' });
put('belt-of-dwarvenkind', [A('skill-persuasion', 'vs:dwarf'), A('save', 'vs:poison')]); // у дварфа своё преимущество против яда, так что без условия расы
put('bob', [A('skill-athletics', 'vs:swim')]);
put('cloak-of-the-bat', [A('skill-stealth')], { when: 'worn' });
put('goggles-of-object-reading', [A('skill-arcana', 'vs:object-info')], { when: 'worn' });
put('greater-silver-sword', [A('save-int'), A('save-wis'), A('save-cha')]);
put('mindguard-crown', [A('save-int'), A('save-wis'), A('save-cha')]);
put('mind-carapace-armor', [A('save-int'), A('save-wis'), A('save-cha')]);
put('helm-of-perfect-potential', [A('skill-deception'), A('skill-insight')], { when: 'worn' });
put('lost-crown-of-besilmer', [A('save', 'vs:charmed')]);
put('feywrought-armor', [A('save', 'vs:charmed')], { when: 'worn' });
put('gloomwrought-armor', [A('save', 'vs:frightened')], { when: 'worn' });
put('obsidian-flint-dragon-plate', [A('save', 'vs:grapple'), A('check', 'vs:grapple')]);
put('orb-of-the-veil', [{ k: 'ab.wis', v: 2 }, { k: 'ab.wis.cap', v: 22 }, { k: 'sense.darkvision', v: 60 }, A('check-wis', 'vs:hidden-door')], { when: 'worn' });
put('piwafwi-of-fire-resistance', [A('skill-stealth', 'vs:hide')]);
put('powered-armor', [A('death')]);
for (const el of ['air', 'earth', 'fire', 'water']) {
  put(`ring-of-${el}-elemental-command`, [A('attack', `target:${el}-elemental`), { k: 'dis.attacked', if: `vs:${el}-elemental` }], { when: 'worn' });
}
put('rod-of-alertness', [A('skill-perception'), A('init')]);
put('scarab-of-protection', [A('save', 'vs:spell')]);
put('staff-of-the-magi', [A('save', 'vs:spell')]);
put('holy-avenger', [A('save', 'vs:spell|magic')]);
put('nepenthe', [A('save', 'vs:spell|magic')]);
put('scourge-of-shadow', [A('init')]);
put('stonespeaker-crystal', [A('skill-investigation')], { when: 'carried' });
put('the-bloody-end-dormant', [A('skill-intimidation')]);
put('tidecaller-trident', [A('attack', 'with:tidecaller-trident & vs:underwater')]);
put('ventilating-lungs', [{ k: 'breathe.water' }, A('save', 'vs:gas')], { when: 'worn' });
put('watchful-helm', [A('skill-perception', 'sense:sight')]);
put('wayfarers-boots', [{ k: 'speed.walk.add', v: 10 }, A('skill-survival')], { when: 'worn' });
put('zephyr-armor', [A('skill-acrobatics'), A('save-dex')], { when: 'worn' });
put('black-dragon-mask', [A('check-cha', 'vs:black-dragon')]);
put('far-gear', [A('skill-intimidation')]);
put('grovelthrash-dormant', [A('skill-insight', 'vs:lie')]);
put('sword-of-zariel', [A('skill-insight')]);
put('verminshroud-dormant', [{ k: 'sense.darkvision', v: 60 }, A('skill-perception', 'sense:smell')]);
put('rope-of-climbing', [A('skill-athletics', 'vs:climb')]);
put('shard-of-the-ise-rune', [A('skill-stealth', 'terrain:snow')]);
for (const f of ['awakened', 'exalted']) put(`infiltrators-key-${f}`, [{ k: 'prof.tool.thieves-tools' }, A('check-dex', 'vs:lockpick'), A('skill-stealth', 'vs:move-silent')], { when: 'carried' });
put('blackrazor', [A('attack', 'vs:soul-thp'), A('save', 'vs:soul-thp'), A('check', 'vs:soul-thp')]);
put('bloodseeker-ammunition', [A('attack', 'atk:ranged & vs:bloodseeker')]);
put('shrieking-greaves', [{ k: 'dis.save', if: 'vs:frightened' }], {
  patch: { 'shrieking-greaves-p1': { eff: { dur: '1 min', mods: [{ k: 'speed.walk.add', v: 30 }, A('save-dex')] }, note: 'минуту скорость ходьбы на 30 футов больше и преимущество на спасброски Ловкости' } },
});

// ——— книги-артефакты: дары после 80 часов чтения уже стоят эффектом кнопки «Изучить книгу» ———
put('book-of-exalted-deeds', [], { patch: { 'book-of-exalted-deeds-l1': { eff: { mods: [A('skill-persuasion', 'vs:good'), A('skill-intimidation', 'vs:evil')] } } } });
put('book-of-vile-darkness', [], {
  acts: [act('book-of-vile-darkness', 'Изучить книгу', 'special', { eff: { dur: 'disp', mods: [A('skill-persuasion', 'vs:evil'), A('skill-intimidation', 'vs:not-evil')] }, note: 'после 80 часов чтения: знак тьмы на теле; смену характеристик (одна +2 до 24, другая −2) внесите правкой вручную' })],
});
put('nether-scroll-of-azumar', [], {
  when: 'carried',
  dropActs: ['nether-scroll-of-azumar-use'],
  acts: [act('nether-scroll-of-azumar', 'Постичь свиток', 'special', { use: { n: 1, on: 'never' }, eff: { dur: 'disp', mods: [{ k: 'ab.int', v: 2 }, { k: 'ab.int.cap', v: 22 }, A('save', 'vs:spell|magic')] }, note: 'после 30 дней изучения и успешной проверки Интеллекта (Магия) Сл 25; провал — 16к10 урона психической энергией. Свиток не тратится; рядом появляется каменный голем-союзник' })],
});

// ——— кнопки: преимущество на время или на один бросок ———
put('potion-of-advantage', [], { patch: { 'potion-of-advantage-use': { eff: { dur: '1 h', once: true, spend: true, mods: ANY }, note: 'в течение часа одна атака, проверка или спасбросок по вашему выбору — с преимуществом' } } });
put('potion-of-polychromy', [], { patch: { 'potion-of-polychromy-use': { eff: { mods: [A('skill-stealth', 'vs:camouflage')] } } } });
put('perfume-of-bewitching', [], { patch: { 'perfume-of-bewitching-use': { eff: { mods: [A('skill-deception', 'near:5'), A('skill-persuasion', 'near:5')] } } } });
put('cursed-luckstone', [], {
  when: 'carried',
  acts: [act('cursed-luckstone', 'Удача камня', 'free', { use: DAWN, eff: { dur: 'inst', once: true, mods: [A('check')] }, note: 'следующая проверка характеристики — с преимуществом; потом две проверки подряд с помехой (проклятие)' })],
});
put('gloves-of-soul-catching', [], {
  acts: [act('gloves-of-soul-catching', 'Поймать душу', 'free', { when: 'my-hit', if: 'atk:unarmed', eff: { dur: 'next-turn-end', once: true, spend: true, mods: ANY }, note: 'после попадания безоружным ударом: +2к10 урона силовым полем; вместо лечения на столько же — преимущество на один бросок до конца вашего следующего хода' })],
});
put('obviators-lenses', [], { patch: { 'obviators-lenses-b2': { eff: { dur: 'inst', once: true, mods: [A('attack', 'atk:weapon')] } } } });
put('ring-of-puzzlers-wit', [], { patch: { 'ring-of-puzzlers-wit-p1': { eff: { dur: 'inst', once: true, mods: [A('check-int')] } } } });
put('charm-of-plant-command', [], { patch: { 'charm-of-plant-command-p1': { eff: { dur: '10 min', mods: [A('check-cha', 'vs:plants')] } } } });
put('blood-fury-tattoo', [], { patch: { 'blood-fury-tattoo-p2': { eff: { dur: 'inst', once: true, mods: [A('attack', 'atk:melee')] } } } });
put('wand-of-binding', [], { patch: { 'wand-of-binding-p1': { eff: { dur: 'inst', once: true, mods: [A('save', 'vs:paralyzed|restrained'), A('check', 'vs:grapple')] } } } });
put('cape-of-enlargement', [], { patch: { 'cape-of-enlargement-p1': { eff: { dur: '10 min', mods: [{ k: 'size', v: 1 }, A('check-str'), A('save-str'), { k: 'dmg.weapon', v: 'pb' }, { k: 'dmg.unarmed', v: 'pb' }] } } } });
put('throne-card', [], {
  when: 'held',
  acts: [act('throne-card', 'Трон', 'action', { use: DAWN, eff: { dur: '1 min', mods: [A('skill-intimidation'), A('skill-persuasion')] }, note: 'минуту преимущество на Запугивание и Убеждение; в эту минуту картой можно накладывать Приказ (Сл 17)' })],
});
put('ring-of-red-fury', [{ k: 'breathe.water' }], {
  drop: ['cimm.paralyzed', 'cimm.restrained'],
  acts: [act('ring-of-red-fury', 'Ярость руидия', 'bonus', {
    use: { n: 1, on: 'long' },
    eff: { dur: '1 min', mods: [A('check-str'), A('save-str'), { k: 'dmg.all', v: 'pb' }, { k: 'cimm.paralyzed' }, { k: 'cimm.restrained' }] },
    note: 'минуту (или пока не станете недееспособны): преимущество на проверки и спасброски Силы, бонус мастерства к урону при попадании, труднопроходимая местность не мешает. Сразу спасбросок Харизмы Сл 20: провалили — «Порча руидия»',
  })],
});
put('dimensional-loop', [], {
  acts: [act('dimensional-loop', 'Пространственный плащ', 'bonus', { use: DAWN, eff: { dur: '1 min', mods: [A('skill-stealth', 'vs:hide'), { k: 'dis.attacked' }] }, note: 'минуту вы не в фазе с миром: прячетесь с преимуществом, атаки по вам с помехой' })],
});
put('orb-of-the-stein-rune', [], {
  acts: [act('orb-of-the-stein-rune', 'Несокрушимая стойка', 'action', { eff: { dur: '1 min', mods: [A('check', 'vs:forced-move'), A('save', 'vs:forced-move')] }, note: 'минуту или пока не сдвинетесь: преимущество против всего, что заставляет вас двигаться; враг, подошедший на 10 футов, делает спасбросок Силы Сл 12 или в этот ход дальше не двигается' })],
});
put('war-horn-of-valor', [], {
  drop: ['ac'],
  acts: [
    act('war-horn-of-valor', 'Протрубить', 'bonus', { eff: { dur: '1 round', end: 'turn-start', mods: [A('save', 'vs:frightened')] }, note: 'испуг с вас снимается; до начала следующего хода спасброски от испуга с преимуществом' }),
    act('war-horn-of-valor', 'Протрубить с руной', 'bonus', { use: DAWN, eff: { dur: '1 round', end: 'turn-start', mods: [A('save', 'vs:frightened'), { k: 'ac', v: 1 }] }, note: 'как «Протрубить», и вы с выбранными существами в 30 футах получаете +1 к КД до начала вашего следующего хода' }),
  ],
});
put('rogues-mantle', [], {
  acts: [act('rogues-mantle', 'Шаг в тенях', 'bonus', { eff: { dur: '1 round', end: 'turn-end', once: true, mods: [A('attack', 'atk:melee')] }, note: 'в тусклом свете или темноте: телепорт со снаряжением на 30 футов в видимое место, тоже в тени; первая рукопашная атака до конца хода — с преимуществом' })],
});
put('candle-of-invocation', [], {
  acts: [act('candle-of-invocation', 'Зажечь свечу', 'action', { eff: { dur: '4 h', mods: [A('attack', 'vs:candle-align'), A('save', 'vs:candle-align'), A('check', 'vs:candle-align')] }, note: 'тусклый свет на 30 футов; кто в нём и того же мировоззрения, что и свеча, бросает атаки, проверки и спасброски с преимуществом; свеча горит 4 часа, её можно погасить раньше' })],
});
put('jester-card', [A('conc', 'vs:item-spell')]);
put('stonebreakers-breastplate', [A('conc', 'vs:item-spell')]);

// ——— ответный удар с преимуществом (реакция) ———
const ANSWER = ['answerer', 'back-talker', 'concluder', 'last-quip', 'rebutter', 'replier', 'retorter', 'scather', 'squelcher'];
for (const s of ANSWER) {
  const id = `sword-of-answering-${s}`;
  put(id, [], { acts: [act(id, 'Ответить ударом', 'reaction', { when: 'damage', eff: { dur: 'inst', once: true, mods: [A('attack', `with:${id}`)] }, note: 'существо в досягаемости ранило вас: атака мечом по нему с преимуществом, урон не уменьшают сопротивление и иммунитет' })] });
}
put('ruins-wake-dormant', [], { acts: [act('ruins-wake-dormant', 'Ответный удар', 'reaction', { when: 'hit-melee', eff: { dur: 'inst', once: true, mods: [A('attack', 'with:ruins-wake-dormant')] }, note: 'по вам попали в ближнем бою: атака копьём по нападавшему с преимуществом' })] });
put('antimagic-armor', [], { acts: [act('antimagic-armor', 'Отразить чары', 'reaction', { when: 'save', eff: { dur: 'inst', once: true, mods: [A('save')] }, note: 'спасбросок против заклинания — с преимуществом' })] });
put('fools-blade', [], {
  acts: [
    act('fools-blade', 'Финт дурака', 'bonus', { use: DAWN, eff: { dur: '1 round', end: 'turn-start', mods: [A('attack', 'target:feint')] }, note: 'выберите существо в 5 футах: до начала вашего следующего хода атаки по нему с преимуществом' }),
    act('fools-blade', 'Обман', 'reaction', { when: 'attacked', use: DAWN, save: { ab: 'int', dc: 15 }, note: 'существо в 60 футах атакует вас: при провале атака уходит в другое существо в его досягаемости по вашему выбору' }),
  ],
});

/**
 * Вещи, где «преимущество» в описании не для своего броска героя, или итог решает мастер. Проверка items-adv.test.js:
 * каждая волшебная вещь со словом «преимуществ» в тексте либо даёт adv/dis данными, либо стоит здесь с причиной.
 * @type {Record<string, string>}
 */
export const ADV_TEXT = {
  'shard-of-the-ise-rune': 'преимущество получает плащ, на который перенесли руну (runed.js, ise-rune-cloak)',
  'potion-of-gaseous-form': 'преимущество только в газообразной форме, её лист не ведёт',
  'breastplate-of-balance': 'не даёт преимущество, а убирает его и помеху с броска (кнопка «Уравнять»)',
  'fates-card': 'преимущество получает другое существо',
  'vanquishers-banner': 'преимущество получает союзник',
  'prismatic-well': 'колодец в городе, не вещь героя',
  'ascendant-scaled-ornament': 'преимущество получают выбранные существа рядом',
  'stirring-scaled-ornament': 'преимущество получают выбранные существа рядом',
  'wakened-scaled-ornament': 'преимущество получают выбранные существа рядом',
  'accounting-and-valuation-of-all-things': 'за вас говорит книга со своим бонусом +12, бросок делает мастер',
  'akmon-hammer-of-purphoros': 'проверки инструментами кузнеца приложение не бросает',
  'baba-yagas-mortar-and-pestle': 'проверки инструментами приложение не бросает',
  'cartographers-map-case': 'преимущество даёт нарисованная карта, если проверка превысила Сл на 5: решает мастер',
  'dancing-monkey-fruit': 'действует на того, кто съел фрукт',
  'deck-of-several-things': 'карта случая, итог решает мастер',
  'deck-of-wonder': 'карта убирает преимущество и помеху, а не даёт их',
  'iron-flask': 'преимущество у существа, которое запирают',
  'lubas-tarokka-of-souls': 'удача или беда для другого существа',
  'luxon-beacon': 'про порядок кубиков, а не преимущество героя',
  'potion-of-possibility': 'про порядок кубиков, а не преимущество героя',
  'mirror-of-life-trapping': 'преимущество у существа, увидевшего отражение',
  'moodmark-paint': 'преимущество у тёмных эльфов, которые читают краску',
  'occultant-abacus': 'преимущество или помеха другому существу',
  'planecallers-codex': 'преимущество получает призванное существо',
  'pyxis-of-pandemonium': 'благословение тому, кто касается пиксиды',
  'ruby-rod-of-asmodeus': 'преимущество у существ под действием жезла',
  'the-infernal-machine-of-lum-the-mad': 'случайный исход по таблице, решает мастер',
  'advg-scroll-protection-from-poison': 'действие заклинания со свитка: эффект ложится через заклинание',
  'advg-scroll-heroes-feast': 'действие заклинания со свитка: эффект ложится через заклинание',
};
