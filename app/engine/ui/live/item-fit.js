// КАКОЙ ВЕЩИ КАКОЙ РИСУНОК: только те, кому он правда идёт. Алексей 2026-12-27: «на те предметы, на которых эффект не соответствует, просто
// убери. Они просто будут без эффектов… Оставь только те, под которых они, правда, идут».
//
// Поэтому список поимённый, а не догадка по словам в названии: раньше род угадывался, и под рисунок попадали чужие (автоматический пистолет
// раскрывался книгой, парашют проворачивался, как ломик). Нет здесь умения вещи, значит, оно без рисунка, и новая вещь тоже, пока её сюда не
// впишут. Одно и то же дело у разных вещей играет одинаково: «Перезарядить» у всех механизм, «Сменить заклинание» у всех книга.
//
// Слово это id умения вещи; * заменяет любые буквы (все «*-healing-use» сразу). Сами рисунки: parts/items.js. Особенные вещи: OWN_ITEMS в
// item-kin.js, сюда их не вписывать. Проверяет tests/ui/live-part-items.test.js: пустых и двойных слов быть не должно.

/** Род → умения вещей. @type {Record<string, string>} */
export const FIT = {
  // перезарядка, ячейка, рычаги, раскладной ключ
  'механизм щёлкнул и пошёл': `
    *-reload-bonus *-rifle-reload antigravity-belt-v2 apparatus-of-kwalish-b1 automatic-pistol-reload infiltrators-key-awakened-k1
    infiltrators-key-exalted-k1 laser-pistol-reload light-repeating-crossbow-v1 light-repeating-crossbow-v2 needler-pistol-v2
    paralysis-pistol-v2 powered-armor-k8 revolver-reload robot-controller-v3 shotgun-reload`,
  // вещь правда бросают, рассыпают или распыляют
  'бросили или рассыпали': `
    *-grenade-use dust-of-*-use acid-vial-use alchemists-doom-use alchemists-fire-use azuredge-p1 ball-bearings-v1 bead-of-force-use bomb-use
    boomerang-shield-l1 caltrops-v1 card-sharps-deck-k1 catapult-munition-v1 deck-of-wild-cards-b1 dynamite-stick-v1 explosive-seed-v1
    faerie-dust-l1 gnomengarde-grenade-l1 hammer-of-thunderbolts-p1 holy-water-use keg-of-alchemists-fire-v1 oil-flask-use pixie-dust-use
    reincarnation-dust-use sunforger-k1`,
  // клинок зажёгся или рассёк, молот ударил о землю, стрела ушла с тетивы
  'клинок отозвался': `
    *-ammunition-use arrow-of-slaying-use arrow-use bolt-use dawnbringer-v1 dawnbringer-v2 duskcrusher-k1 hammer-of-runic-focus-p1
    lightbringer-glow longbow-of-the-healing-hearth-p1 sword-of-the-planes-k1 sword-of-zariel-v2 unbreakable-arrow-use`,
  // нанесли на оружие, разлили, воскурили, сварили в котле
  'порошок или склянка': `
    silken-spite-*-k1 basic-poison-use blood-of-the-lycanthrope-v1 cauldron-of-plenty-l1 cauldron-of-rebirth-b1 dagger-of-venom-k1
    devotees-censer-m1 drow-poison-use dust-of-deliciousness-l1 eversmoking-bottle-b1 insect-repellent-block-of-incense-v1
    insect-repellent-greasy-salve-v1 oil-flask-v1 purple-worm-poison-use serpent-venom-use willowshade-oil-use wyvern-poison-use`,
  // зелья, снадобья, еда, мази
  'выпили, съели, намазали': `
    *-antidote-use *-healing-use *-resistance-use *-strength-use advg-elixir-* potion-of-mind-control-*-use advg-dream-pastry-use
    advg-gourd-elixir-use amulet-of-the-drunkard-m1 antitoxin-use bead-of-nourishment-use blight-ichor-v1 bottled-breath-v2
    dancing-monkey-fruit-l1 dreamlily-v1 elixir-of-health-use menga-leaves-1-ounce-v1 murgaxors-elixir-of-life-v1 muroosa-balm-v1
    oil-of-sharpness-use oil-of-slipperiness-use olisuba-leaf-v1 philter-of-love-use potion-of-advantage-use potion-of-animal-friendship-use
    potion-of-aqueous-form-use potion-of-climbing-use potion-of-comprehension-use potion-of-diminution-use potion-of-dragons-majesty-use
    potion-of-fire-breath-breathe potion-of-fire-breath-use potion-of-flying-use potion-of-gaseous-form-use potion-of-giant-size-use
    potion-of-growth-use potion-of-heroism-use potion-of-invisibility-use potion-of-invulnerability-use potion-of-longevity-use
    potion-of-maximum-power-use potion-of-poison-use potion-of-polychromy-use potion-of-possibility-use potion-of-psionic-fortitude-use
    potion-of-speed-use potion-of-vitality-use potion-of-watchful-rest-use potion-of-water-breathing-use pressure-capsule-l1 ryath-root-v1
    sinda-berries-10-v1 theki-root-v1 wildroot-v1`,
  // вещь проворачивают руками: ломик, капкан, завод ключом, головоломка
  'предмет сработал в руке': `
    *-purpose-tool-k1 clockwork-dog-b1 crowbar-v1 healers-kit-use horizon-puzzle-cube-k1 hunting-trap-v2 infernal-puzzle-box-v1
    magnifying-glass-v1 vox-seeker-k1`,
  // плащ, шапка, перчатки, мантия
  'ткань и кожа взмахнули': 'cap-of-water-breathing-l1 cloak-of-billowing-b1 gauntlets-of-flaming-fury-b1 hat-of-vermin-p1 natures-mantle-l1 robe-of-useful-items-b1',
  // одна из многих наугад: колода, зубы, улов, безделушка
  'случайность: карта, зуб, находка': `
    trinket-*roll basic-fishing-equipment-v2 deck-of-many-more-things-b1 deck-of-several-things-k1 deck-of-wonder-b1 hook-of-fishers-delight-l1
    lubas-tarokka-of-souls-k1 mystery-key-l1 teeth-of-dahlver-nar-k1 wand-of-wonder-p1`,
  // яды, путы, паралич
  'наложила беду на врага': `
    bizas-breath-v1 bridle-of-capturing-v1 carrion-crawler-mucus-use donjon-card-b1 dust-of-the-mummy-v1 essence-of-ether-use eyescratch-v1
    iron-bands-of-bilarro-b1 ivanas-whisper-v1 malice-use oil-of-taggit-use paralysis-pistol-v1 robot-controller-v1 rope-of-entanglement-m1
    thessaltoxin-v1 torpor-v1 truth-serum-use wand-of-paralysis-p1`,
  // щит, доспех и аура, что держат удар
  'включилась и держит защиту': `
    animated-shield-b1 antimagic-armor-a1 armor-of-invulnerability-m1 candle-of-invocation-a1 defender-ac1 defender-ac2 defender-ac3
    glowrune-pigment-l5 platinum-scarf-k1 rod-of-alertness-aura shield-of-the-blazing-dreadnought-b1`,
  // вещь сама приняла удар или поглотила урон
  'вещь защитила': `
    *-absorbing-tattoo-m1 orb-of-*-l1 ascendant-scaled-ornament-r10 ascendant-scaled-ornament-r11 ascendant-scaled-ornament-r2
    ascendant-scaled-ornament-r3 ascendant-scaled-ornament-r4 ascendant-scaled-ornament-r5 ascendant-scaled-ornament-r6
    ascendant-scaled-ornament-r7 ascendant-scaled-ornament-r8 ascendant-scaled-ornament-r9 blood-fury-tattoo-p2 cloak-of-displacement-l1
    dreamlily-hold gloves-of-missile-snaring-b1 guardian-emblem-p1 lifewell-tattoo-k1 medal-of-the-horizonback-m1 ruidium-shield-r1
    true-ice-shards-rapier-r1 wakened-scaled-ornament-r10 wakened-scaled-ornament-r11 wakened-scaled-ornament-r2 wakened-scaled-ornament-r3
    wakened-scaled-ornament-r4 wakened-scaled-ornament-r5 wakened-scaled-ornament-r6 wakened-scaled-ornament-r7 wakened-scaled-ornament-r8
    wakened-scaled-ornament-r9`,
  // камни, кристаллы и фонари, что светят или просыпаются
  'камень или украшение зажглось': `
    jewel-of-*-v1 amber-runestone-b1 amulet-of-the-planes-b1 blod-stone-b1 cleansing-stone-b1 cursed-luckstone-a1 driftglobe-k1
    gem-of-brightness-k1 ghost-lantern-b1 ioun-stone-absorption-b1 ioun-stone-greater-absorption-b1 jewel-of-three-prayers-awakened-v3
    jewel-of-three-prayers-exalted-v3 opal-of-the-ild-rune-v1 sensory-stone-b1 sensory-stone-b2 spellshard-b1 sunstone-holy-symbol-v2
    sunstone-holy-symbol-v3`,
  // вернулись ячейка, ци, вдохновение
  'вернула запас': `
    *-bloodwell-vial-k1 *-devout-k1 *-dragonhide-belt-m1 *-keeper-k1 *-makers-drum-k1 pearl-of-power-b1 petrified-grung-egg-m1
    rod-of-absorption-k1`,
  // мазь и целебные когти
  'лечит или снимает беду': 'delvers-claws-k1 keoghtoms-ointment-use',
  // книгу читают, листают, запирают
  'книга или карта раскрылась': `
    manual-of-*-l1 tome-of-* alchemical-compendium-p1 alchemical-compendium-p2 astromancy-archive-p1 atlas-of-endless-horizons-p1
    book-of-exalted-deeds-k1 book-of-exalted-deeds-l1 book-of-vile-darkness-a1 book-of-vile-darkness-k1 book-of-vile-darkness-variant-v1
    book-of-vile-darkness-variant-v2 cartographers-map-case-b1 cartographers-map-case-b2 crystalline-chronicle-p1 duplicitous-manuscript-p1
    fulminating-treatise-p1 heart-weavers-primer-p1 libram-of-souls-and-flesh-p1 planecallers-codex-p1 protective-verses-k2 protective-verses-p1`,
  // герой взлетел
  'полёт': `
    amethyst-lodestone-p1 antigravity-belt-v1 bobbing-lily-pad-l1 broom-of-flying-l1 cloak-of-the-bat-k1 crown-of-whirling-comets-k1
    eagle-whistle-l1 faerie-dust-fly nimbus-coronet-k1 ornithopter-of-flying-l1 powered-armor-k2 wings-of-flying-b1 wingwear-p1
    wyrmskull-throne-v2`,
  // герой перенёсся
  'перенос в другое место': `
    shard-solitaire-*-v1 amulet-of-the-black-skull-p1 atlas-of-endless-horizons-p2 deck-of-dimensions-mark deck-of-dimensions-p1
    eldritch-staff-p4 jesters-mask-r1 kagonesti-forest-shroud-m1 nimbus-coronet-m1 rod-of-security-b1 rogues-mantle-a1 rotor-of-return-k3
    silken-spite-exalted-k2 teleportation-tablet-b1 teleporter-ring-v1 telescopic-transporter-k1`,
  'фигурка или кость ожила': 'quaals-feather-token-tree-use skull-of-selfish-knowledge-b1 wyrmreaver-gauntlets-k2',
  // щит и чешуя приняли толчок
  'доспех отозвался': '*-scale-mail-k1 arrow-catching-shield-m1 battering-shield-p1 pariahs-shield-b1',
  // вещь отметили в окне заклинания
  'усилила заклинание': `
    mind-crystal-* orb-of-skoraeus-* ascendant-dragon-touched-focus-k1 heart-weavers-primer-p2 rod-of-hellish-flames-r1 ruby-weave-gem-k1
    ruby-weave-gem-k2 ruby-weave-gem-p1 sun-staff-r1`,
  // из вещи кто-то вышел: ключ, статуэтка, рог, фляга
  'призвали помощника': `
    *-golems-c1 *-keyrune-b1 bag-of-*-b1 figurine-*-b1 figurine-of-wondrous-power-ivory-* mace-of-*-devil mace-of-*-imp prehistoric-*-b1
    efreeti-bottle-c1 ephixis-bow-of-nylea-k1 feather-of-diatryma-summoning-b1 figurine-of-wondrous-power-golden-lions-k1 galders-bubble-pipe-k1
    gold-canary-figurine-of-wondrous-power-b1 gold-canary-figurine-of-wondrous-power-b2 horn-of-the-endless-maze-m1 iggwilvs-cauldron-v3
    infernal-tack-b1 iron-flask-k1 jade-serpent-staff-v1 knight-card-b1 moonblade-k8 orc-stone-l1 pipes-of-the-sewers-p1
    plate-of-knights-fellowship-b1 pot-of-awakening-c1 ring-of-djinni-summoning-l1 ring-of-winter-v2 robe-of-serpents-m1 staff-of-ruling-v2
    teeth-of-dahlver-nar-c1`,
  // колокольчик, рог, лира, свирель, оркестр
  'инструмент зазвучал волной': `
    arcanaloths-music-box-b1 bell-branch-p1 chime-of-opening-l1 concertina-b1 horn-of-beckoning-death-call horn-of-silent-alarm-p1
    lyre-of-building-r1 pipes-of-haunting-p1 wand-of-conducting-p1 war-horn-of-valor-a1 war-horn-of-valor-a2`,
  // видеть в темноте и сквозь стены
  'особое зрение': `
    *-mask-sight black-dragon-mask-v1 danoths-visor-awakened-k1 danoths-visor-exalted-k1 eye-of-vecna-k1 gem-of-seeing-p1 glowrune-pigment-l3
    mask-of-the-dragon-queen-v1 powered-armor-k6 ring-of-x-ray-vision-b1 scourge-of-shadow-v1`,
  'посох или жезл ударил светом': `
    blackstaff-v2 immovable-rod-b1 rod-of-absorption-b1 ruby-rod-of-asmodeus-r1 spindle-of-fate-p1 staff-of-charming-r2 staff-of-flowers-p1
    staff-of-ruling-v1 staff-of-the-magi-r1 sun-staff-k1 wand-of-orcus-k1 wand-of-pyrotechnics-p1 wyllows-staff-of-flowers-v1`,
  'невидимость': 'blade-of-broken-mirrors-exalted-k2 cloak-of-invisibility-l1 faerie-dust-hide starshot-rogue',
  // свойство, что срабатывает от попадания
  'особый удар оружием': `
    lash-of-*-k2 acheron-blade-k2 donjons-sundering-sphere-l1 fate-cutter-shears-k1 heretic-v1 lash-of-shadows-awakened-k3
    lash-of-shadows-exalted-k3 lash-of-shadows-exalted-k4 nightbringer-shroud rakdos-riteknife-r1 rod-of-lordly-might-b3 ruinous-flail-k1
    staff-of-thunder-and-lightning-k1 stonemaker-war-pick-k1`,
  'прочитали свиток, он рассыпался': 'advg-scroll-* scroll-of-* spell-scroll-*',
  // вещь поправила бросок к20
  'вмешалась в бросок': `
    *-mask-resist amulet-of-protection-from-turning-m1 black-dragon-mask-v2 clockwork-armor-k1 jesters-mask-k1 lorehold-primer-p1 luck-blade-k1
    mask-of-the-dragon-queen-l1 prismari-primer-p1 quandrix-primer-p1 ring-of-evasion-p1 scarab-of-protection-p1 silverquill-primer-p1
    staff-of-charming-r1 staff-of-dunamancy-k1 uncommon-glamerweave-b2 witherbloom-primer-p1`,
};

/** @type {Map<string, string>} */ const exact = new Map();
/** @type {[RegExp, string][]} */ const many = [];
for (const [kin, words] of Object.entries(FIT)) for (const w of words.trim().split(/\s+/)) w.includes('*') ? many.push([new RegExp(`^${w.replaceAll('*', '.*')}$`), kin]) : exact.set(w, kin);

/** Какой рисунок идёт этому умению вещи; '' — никакой. @param {string} id @returns {string} */
export const fitOf = (id) => exact.get(id) || many.find(([re]) => re.test(id))?.[1] || '';
