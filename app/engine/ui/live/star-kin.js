// КТО КАКИМ ЗНАКОМ РИСУЕТСЯ И КАК ХОДИТ. Знаки: star-sign.js, походки: gaits.js.
// Алексей 2026-12-27: «для каждого зверя, для каждого животного, для каждого смены облика или призыва сделаем свою».
//
// Строка таблицы: кто (id из rules/2014/creatures) — знак, походка, цвет линии, рост. Рост 1 — волк; от него зависят и размер
// знака на листе, и сила удара. Близкие родственники отличаются знаком, а где силуэт один — цветом, ростом и силой.
// Новое существо: дописать строку. Нет строки — нет знака, играет прежний общий рисунок (сторож: tests/ui/star-kin.test.js).

/** @typedef {{sign: string, gait: string, rgb: string, big: number, n: number}} Kin n — сколько знаков у роя */
/** Цвета линий: свет, а не краска, поэтому все светлые. */
const C = { bone: '240, 222, 190', honey: '255, 206, 130', amber: '255, 180, 96', rust: '255, 158, 118', red: '255, 132, 120', rose: '255, 186, 196', lilac: '222, 200, 255', violet: '196, 170, 255', sky: '190, 222, 255', ice: '206, 240, 255', steel: '196, 212, 232', silver: '232, 238, 248', sea: '128, 214, 236', teal: '150, 234, 214', mint: '160, 240, 190', leaf: '172, 236, 150', moss: '196, 220, 130', sand: '236, 214, 160', gold: '255, 226, 140', ash: '206, 204, 214', ghost: '178, 240, 226' };

/** @type {[string, string, keyof typeof C, number, string][]} знак, походка, цвет, рост, кто */
const TABLE = [
  // волки, собаки, лисы
  ['wolf-head', 'howl', 'sky', 1, 'wolf'], ['wolf-head', 'howl', 'red', 1.3, 'dire-wolf'], ['wolf-head', 'howl', 'ice', 1.12, 'young-winter-wolf'],
  ['sitting-dog', 'bark', 'honey', .95, 'mastiff'], ['dog', 'bark', 'ice', .9, 'sled-dog'], ['dog', 'bark', 'rust', .8, 'wild-dog'], ['fox-head', 'laugh', 'sand', .82, 'jackal'],
  ['hyena-head', 'laugh', 'honey', .9, 'hyena'], ['hyena-head', 'laugh', 'rust', 1.25, 'giant-hyena'], ['fox', 'scurry', 'amber', .72, 'fox'], ['fox', 'scurry', 'violet', .72, 'chimeric-fox'],
  // медведи
  ['bear-face', 'roar', 'bone', 1.2, 'brown-bear'], ['bear-head', 'roar', 'steel', 1.08, 'black-bear'], ['polar-bear', 'roar', 'ice', 1.3, 'polar-bear'], ['bear-face', 'roar', 'amber', 1.35, 'cave-bear'], ['polar-bear', 'roar', 'silver', 1.45, 'huge-polar-bear'],
  // кошки
  ['tiger-head', 'pounce', 'amber', 1.2, 'tiger'], ['lion', 'pounce', 'gold', 1.2, 'lion'], ['leopard', 'pounce', 'honey', 1.25, 'spotted-lion'], ['feline', 'pounce', 'violet', 1.05, 'panther'], ['leopard', 'pounce', 'ice', 1.08, 'snow-leopard'], ['saber-toothed-cat-head', 'pounce', 'bone', 1.35, 'saber-toothed-tiger'],
  ['cat', 'stretch', 'teal', .7, 'cat'], ['hollow-cat', 'stretch', 'violet', .72, 'chimeric-cat'], ['hollow-cat', 'glide', 'sky', .74, 'tressym'], ['feline', 'pounce', 'moss', 1.15, 'moorbounder'], ['saber-toothed-cat-head', 'pounce', 'red', 1.35, 'bristled-moorbounder'],
  // копыта и рога
  ['horse', 'rear', 'sand', 1.12, 'riding-horse'], ['horse', 'rear', 'rust', 1.28, 'draft-horse'], ['horse-head', 'rear', 'silver', 1.2, 'warhorse'], ['horse', 'rear', 'honey', .88, 'pony'], ['donkey', 'rear', 'ash', .95, 'mule'], ['horse', 'rear', 'ghost', 1.2, 'phantom-steed'], ['zebra', 'rear', 'silver', 1.05, 'zebra'], ['camel', 'tread', 'sand', 1.15, 'camel'],
  ['deer', 'toss', 'leaf', 1.05, 'deer'], ['deer-head', 'toss', 'honey', 1.2, 'elk'], ['stag-head', 'toss', 'gold', 1.4, 'giant-elk'], ['stag-head', 'toss', 'ice', 1.1, 'reindeer'],
  ['goat', 'charge', 'bone', .9, 'goat'], ['ram-profile', 'charge', 'steel', .95, 'mountain-goat'], ['goat', 'charge', 'amber', 1.22, 'giant-goat'], ['sheep', 'hop', 'silver', .85, 'sheep'],
  ['cow', 'tread', 'bone', 1.05, 'cow'], ['buffalo-head', 'tread', 'moss', 1.08, 'stench-kow'], ['ox', 'charge', 'rust', 1.18, 'ox'], ['buffalo-head', 'charge', 'red', 1.32, 'aurochs'], ['water-buffalo', 'charge', 'sand', 1.15, 'yak'], ['bison', 'charge', 'ash', 1.05, 'rothe'], ['bison', 'charge', 'violet', 1.05, 'deep-rothe'],
  ['boar', 'charge', 'rust', 1, 'boar'], ['boar', 'charge', 'red', 1.35, 'giant-boar'], ['pig', 'scurry', 'rose', .85, 'pig'], ['pig', 'scurry', 'violet', .95, 'space-swine'],
  ['elephant', 'tread', 'steel', 1.45, 'elephant'], ['mammoth', 'tread', 'bone', 1.55, 'mammoth'], ['rhinoceros-horn', 'charge', 'steel', 1.35, 'rhinoceros'], ['rhinoceros-horn', 'charge', 'moss', 1.5, 'titanothere'],
  // мелкие
  ['rat', 'scurry', 'ash', .62, 'rat'], ['rat', 'scurry', 'rust', .85, 'giant-rat'], ['mouse', 'scurry', 'violet', .6, 'chimeric-rat'], ['rat', 'scurry', 'sky', .62, 'cranium-rat'], ['hamster', 'scurry', 'honey', 1.05, 'giant-space-hamster'],
  ['skunk', 'scurry', 'sand', .7, 'weasel'], ['skunk', 'scurry', 'honey', .92, 'giant-weasel'], ['skunk', 'scurry', 'violet', .7, 'chimeric-weasel'], ['badger', 'scurry', 'silver', .8, 'badger'], ['badger', 'scurry', 'steel', 1.02, 'giant-badger'], ['badger', 'scurry', 'moss', .9, 'cave-badger'],
  ['rabbit', 'hop', 'bone', .72, 'hare'], ['rabbit', 'hop', 'violet', .72, 'chimeric-hare'], ['rabbit', 'hop', 'gold', .78, 'almiraj'], ['sloth', 'creep', 'moss', 1.3, 'relic-sloth'],
  // обезьяны
  ['gorilla', 'drum', 'steel', 1.12, 'ape'], ['gorilla', 'drum', 'amber', 1.55, 'giant-ape'], ['monkey', 'drum', 'honey', .82, 'baboon'], ['monkey', 'drum', 'violet', .82, 'chimeric-baboon'], ['monkey', 'drum', 'mint', .72, 'boontu-monkey'], ['monkey', 'flutter', 'sky', .76, 'flying-monkey'],
  // птицы
  ['eagle-head', 'soar', 'bone', .95, 'eagle'], ['eagle-emblem', 'soar', 'gold', 1.32, 'giant-eagle'], ['hawk-emblem', 'soar', 'sky', .9, 'hawk'], ['hawk-emblem', 'soar', 'red', .95, 'blood-hawk'], ['egyptian-bird', 'glide', 'honey', .82, 'falcon'],
  ['barn-owl', 'glide', 'bone', .8, 'owl'], ['owl', 'glide', 'lilac', 1.25, 'giant-owl'], ['raven', 'caw', 'steel', .74, 'raven'], ['raven', 'caw', 'violet', 1.2, 'giant-raven'], ['crow', 'caw', 'ash', .7, 'crow'], ['vulture', 'soar', 'sand', .95, 'vulture'], ['vulture', 'soar', 'rust', 1.28, 'giant-vulture'],
  ['kiwi-bird', 'bark', 'amber', 1.05, 'axe-beak'], ['kiwi-bird', 'bark', 'teal', 1.12, 'diatryma'], ['rooster', 'caw', 'red', .78, 'rooster'], ['rooster', 'flutter', 'violet', .8, 'abyssal-chicken'], ['peacock', 'caw', 'teal', .95, 'peacock'], ['dove', 'caw', 'gold', 1.05, 'giant-canary'], ['swan', 'glide', 'silver', 1.25, 'giant-swan'], ['goose', 'glide', 'ice', .9, 'space-mollymawk'],
  ['pterodactylus', 'soar', 'moss', 1.05, 'pteranodon'], ['pterodactylus', 'soar', 'amber', 1.4, 'quetzalcoatlus'],
  ['bat', 'flutter', 'lilac', .8, 'bat'], ['evil-bat', 'flutter', 'violet', 1.12, 'giant-bat'], ['mosquito', 'buzz', 'red', .72, 'stirge'],
  // змеи
  ['snake', 'sway', 'leaf', .85, 'poisonous-snake'], ['rattlesnake', 'sway', 'mint', 1.1, 'giant-poisonous-snake'], ['snake-spiral', 'sway', 'moss', 1.08, 'constrictor-snake'], ['snake-spiral', 'sway', 'amber', 1.4, 'giant-constrictor-snake'], ['snake', 'flutter', 'sky', .8, 'flying-snake'], ['sand-snake', 'sway', 'honey', .9, 'jaculi'], ['sand-snake', 'sway', 'rose', 1.3, 'giant-coral-snake'], ['snake', 'sway', 'rust', 1.2, 'amphisbaena'], ['sea-serpent', 'sway', 'teal', 1.5, 'whirlwyrm'],
  // ящерицы, черепахи, лягушки
  ['gecko', 'crawl', 'mint', .7, 'lizard'], ['gecko', 'crawl', 'moss', 1.1, 'giant-lizard'], ['gecko', 'crawl', 'sand', 1.15, 'giant-riding-lizard'], ['gecko', 'crawl', 'amber', 1.45, 'elder-giant-lizard'], ['gecko', 'crawl', 'violet', 1.35, 'giant-subterranean-lizard'],
  ['croc-jaws', 'snap', 'moss', 1.12, 'crocodile'], ['croc-jaws', 'snap', 'leaf', 1.5, 'giant-crocodile'], ['croc-jaws', 'snap', 'teal', 1.2, 'two-headed-crocodile'], ['tortoise', 'creep', 'moss', 1.3, 'young-horizonback-tortoise'], ['turtle', 'snap', 'teal', 1.35, 'giant-snapping-turtle'],
  ['frog', 'hop', 'leaf', .72, 'frog'], ['frog', 'hop', 'mint', 1.05, 'giant-frog'], ['toad', 'hop', 'moss', 1.15, 'giant-toad'], ['toad', 'hop', 'violet', .82, 'spiderfrog'],
  // пауки, жуки, крабы
  ['spider-alt', 'thread', 'ash', .66, 'spider'], ['spider-alt', 'thread', 'red', 1.2, 'giant-spider'], ['hanging-spider', 'thread', 'steel', 1, 'giant-wolf-spider'], ['angular-spider', 'thread', 'ice', 1.12, 'ice-spider'], ['angular-spider', 'thread', 'violet', 1.4, 'deep-spider'], ['angular-spider', 'clack', 'silver', 1.25, 'sword-spider'], ['hanging-spider', 'thread', 'amber', 1.2, 'female-steeder'], ['hanging-spider', 'thread', 'sand', 1.05, 'male-steeder'], ['spider-alt', 'thread', 'rust', .95, 'fiendish-giant-spider'], ['spider-alt', 'flutter', 'sky', 1.15, 'giant-flying-spider'],
  ['centipede', 'crawl', 'rust', .95, 'giant-centipede'], ['scarab-beetle', 'buzz', 'gold', .85, 'giant-fire-beetle'], ['bee', 'buzz', 'honey', 1, 'giant-wasp'], ['caterpillar', 'creep', 'red', .95, 'hellwasp-grub'], ['fly', 'buzz', 'steel', 1.1, 'giant-fly'], ['dragonfly', 'buzz', 'teal', 1, 'giant-dragonfly'], ['snail', 'creep', 'rose', .95, 'giant-snail'],
  ['scorpion', 'clack', 'amber', .7, 'scorpion'], ['scorpion', 'clack', 'red', 1.35, 'giant-scorpion'], ['crab', 'clack', 'rust', .68, 'crab'], ['crab', 'clack', 'rose', 1, 'giant-crab'], ['crab', 'clack', 'steel', 1.5, 'hulking-crab'], ['lobster', 'clack', 'red', 1.25, 'giant-crayfish'], ['shrimp', 'swim', 'rose', .9, 'koi-prawn'],
  // вода
  ['octopus', 'jet', 'rose', .75, 'octopus'], ['octopus', 'jet', 'red', 1.3, 'giant-octopus'], ['octopus', 'jet', 'ash', 1.2, 'giant-rocktopus'], ['piranha', 'swim', 'red', .68, 'quipper'], ['flatfish', 'swim', 'sea', .66, 'fish'], ['reef-shark', 'swim', 'mint', .72, 'knucklehead-trout'], ['tropical-fish', 'swim', 'violet', .7, 'space-guppy'],
  ['reef-shark', 'swim', 'sea', 1.05, 'reef-shark'], ['reef-shark', 'swim', 'steel', 1.32, 'hunter-shark'], ['shark-jaws', 'snap', 'ice', 1.5, 'giant-shark'], ['dolphin', 'breach', 'sea', 1.05, 'dolphin'], ['orca', 'breach', 'silver', 1.42, 'killer-whale'], ['sperm-whale', 'breach', 'steel', 1.6, 'sperm-whale'],
  ['seahorse', 'swim', 'gold', .66, 'sea-horse'], ['seahorse', 'swim', 'teal', 1.1, 'giant-sea-horse'], ['eel', 'swim', 'moss', 1, 'giant-sea-eel'], ['eel', 'swim', 'silver', 1.25, 'giant-white-moray-eel'], ['eel', 'swim', 'gold', 1.3, 'giant-lightning-eel'], ['eel', 'swim', 'violet', .95, 'space-eel'], ['seal', 'breach', 'ice', .92, 'seal'], ['walrus-head', 'roar', 'bone', 1.05, 'walrus'], ['walrus-head', 'roar', 'steel', 1.42, 'giant-walrus'], ['seal', 'breach', 'steel', 1.5, 'dire-elephant-seal'],
  // ящеры
  ['dinosaur-rex', 'snap', 'amber', 1.6, 'tyrannosaurus-rex'], ['t-rex', 'snap', 'rust', 1.35, 'allosaurus'], ['velociraptor', 'snap', 'moss', 1, 'deinonychus'], ['velociraptor', 'snap', 'leaf', .82, 'velociraptor'], ['velociraptor', 'snap', 'honey', 1.05, 'clawfoot'], ['velociraptor', 'bark', 'sky', .92, 'fastieth'],
  ['triceratops-head', 'charge', 'moss', 1.45, 'triceratops'], ['ankylosaurus', 'tread', 'steel', 1.35, 'ankylosaurus'], ['stegosaurus', 'tread', 'leaf', 1.5, 'stegosaurus'], ['diplodocus', 'tread', 'teal', 1.6, 'brontosaurus'], ['parasaurolophus', 'bark', 'sand', 1, 'hadrosaurus'], ['chameleon-glyph', 'crawl', 'rust', .95, 'dimetrodon'], ['sea-dragon', 'swim', 'sea', 1.35, 'plesiosaurus'], ['sea-serpent', 'swim', 'sky', 1.45, 'two-headed-plesiosaurus'],
  // звериные духи и спутники следопыта: духи природы, поэтому светятся зеленью, небом и водой
  ['deer-head', 'toss', 'mint', 1.12, 'bestial-spirit-land'], ['eagle-emblem', 'soar', 'mint', 1.12, 'bestial-spirit-air'], ['dolphin', 'breach', 'mint', 1.12, 'bestial-spirit-water'], ['tiger-head', 'pounce', 'leaf', 1.15, 'beast-of-the-land'], ['hawk-emblem', 'soar', 'ice', 1.12, 'beast-of-the-sky'], ['turtle', 'swim', 'sea', 1.12, 'beast-of-the-sea'],
  // феи: родня зверей идёт её знаком, остальные своим
  ['hound', 'bark', 'violet', .95, 'blink-dog'], ['wolf-head', 'howl', 'violet', 1.28, 'yeth-hound'], ['lynx-head', 'pounce', 'sand', 1.05, 'giant-lynx'], ['hollow-cat', 'stretch', 'rose', .9, 'grinning-cat'], ['goose', 'caw', 'silver', 1.3, 'giant-goose'], ['ox', 'charge', 'amber', 1.42, 'giant-ox'], ['ram-profile', 'charge', 'honey', 1.35, 'giant-ram'], ['dolphin', 'breach', 'rose', 1.2, 'dolphin-delighter'], ['penguin', 'bark', 'ice', .8, 'dohwar'],
  ['hawk-emblem', 'soar', 'gold', .82, 'valenar-hawk'], ['dog', 'bark', 'gold', .95, 'valenar-hound'], ['horse-head', 'rear', 'gold', 1.22, 'valenar-steed'], ['dandelion-flower', 'pounce', 'gold', 1.3, 'dandylion'],
  ['fairy', 'flutter', 'rose', .66, 'pixie'], ['fairy', 'flutter', 'mint', .62, 'sprite'], ['fairy', 'glide', 'gold', 1.08, 'fey-spirit-mirthful'], ['jester-hat', 'flutter', 'violet', 1, 'fey-spirit-tricksy'], ['spark-spirit', 'roar', 'rust', 1.08, 'fey-spirit-fuming'],
  ['fairy-wings', 'flutter', 'honey', .62, 'faerie-borrower'], ['fairy-wings', 'flutter', 'red', .68, 'faerie-pest'], ['lantern-flame', 'glide', 'gold', .85, 'faerie-pathlighter'], ['old-lantern', 'scurry', 'amber', .6, 'brigganock'], ['imp', 'flutter', 'mint', .72, 'wynling'], ['imp', 'flutter', 'red', .9, 'screaming-devilkin'], ['wingfoot', 'scurry', 'sky', .66, 'quickling'],
  ['woman-elf-face', 'sway', 'leaf', 1.05, 'dryad'], ['woman-elf-face', 'sway', 'gold', 1.35, 'conclave-dryad'], ['beech', 'sway', 'leaf', 1.2, 'hamadryad'], ['vine-leaf', 'sway', 'mint', 1, 'alseid'], ['lotus', 'sway', 'sea', 1.05, 'naiad'], ['mermaid', 'swim', 'sea', 1.08, 'nereid'], ['mermaid', 'sway', 'lilac', 1.12, 'sirene'], ['torch', 'glide', 'violet', 1.08, 'lampad'], ['flamed-leaf', 'sway', 'rust', 1.2, 'oread'],
  ['pan-flute', 'hop', 'honey', 1, 'satyr'], ['beer-horn', 'laugh', 'amber', 1, 'satyr-reveler'], ['pan-flute', 'charge', 'moss', 1.12, 'satyr-thornbearer'], ['devil-mask', 'charge', 'rust', 1.12, 'forlarren'], ['rock-golem', 'tread', 'sand', 1.15, 'korred'], ['pilgrim-hat', 'hop', 'leaf', .72, 'leprechaun'], ['dwarf-face', 'scurry', 'honey', .6, 'killmoulis'], ['bad-gnome', 'charge', 'red', .85, 'redcap'],
  ['goblin', 'hop', 'violet', .72, 'boggle'], ['goblin-head', 'scurry', 'ash', .64, 'mite'], ['goblin-head', 'laugh', 'leaf', .88, 'nilbog'], ['wing-cloak', 'scurry', 'ash', .78, 'darkling'], ['wing-cloak', 'glide', 'violet', 1.08, 'darkling-elder'], ['imp-laugh', 'snap', 'ash', .82, 'meenlock'], ['open-book', 'flutter', 'lilac', 1.15, 'riffler'],
  ['witch-face', 'creep', 'leaf', 1.08, 'green-hag'], ['witch-face', 'sway', 'sea', 1.08, 'sea-hag'], ['witch-face', 'laugh', 'steel', 1.35, 'annis-hag'], ['witch-face', 'glide', 'ice', 1.2, 'bheur-hag'], ['witch-face', 'laugh', 'gold', 1.08, 'fate-hag'], ['witch-face', 'glide', 'violet', 1.15, 'dusk-hag'], ['gooey-daemon', 'creep', 'moss', 1.12, 'sludge-hag'],
  // рои
  ['mouse', 'scurry', 'ash', .62, 'swarm-of-rats'], ['bat', 'flutter', 'lilac', .62, 'swarm-of-bats'],
  // кого ещё зовут как зверя: скакуны паладина, единорог
  ['pegasus', 'rear', 'gold', 1.25, 'pegasus'], ['unicorn', 'rear', 'silver', 1.2, 'unicorn'], ['griffin-symbol', 'soar', 'honey', 1.3, 'griffon'], ['stag-head', 'soar', 'violet', 1.25, 'peryton'], ['wyvern', 'soar', 'teal', 1.3, 'dragonnel'],
];
/** @type {Map<string, Kin>} */
const BOOK = new Map(TABLE.flatMap(([sign, gait, c, big, who]) => who.split(' ').map((id) => /** @type {[string, Kin]} */ ([id, { sign, gait, rgb: C[c], big, n: /^swarm/.test(id) ? 5 : 1 }]))));

/** Знак и походка существа; нет строки — null. @param {string} [id] @returns {Kin | null} */
export const kinOf = (id) => BOOK.get(String(id || '')) || null;
/** Все, у кого есть знак. */
export const KIN_IDS = [...BOOK.keys()];
