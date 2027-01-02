// Стенд листа (тред C1): тестовый чародей на настоящем ядре. Вкладка адресом ?tab=char|talk|…, друидка — ?hero=druid.
// Правила — настоящие rules/2014 плюс то, чего в них ещё нет (fixture.js). Нажатия живут только в памяти страницы.
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { mountSheet } from '../../engine/ui/sheet.js';
import { FIXTURE } from './fixture.js';
import { standRules } from './rules.js';
import { DRUID } from './druid.js';
import { RANGER, PALADIN, FAMILIAR } from './companions.js';
import { WIZARD } from './wizard.js';
import { DRAKE, ECHO } from './kin.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';
import { makeParty } from '../../engine/store/party.js';
import { makeLearn } from '../../engine/ui/learn/host.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';
import { savedLook, wearLook, wholeLook } from '../../engine/ui/skin.js';
import { makeLive } from '../../engine/store/live.js';
import { fakeSockets } from './fake-socket.js';

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const q = new URLSearchParams(location.search);
const tab = q.get('tab') || undefined;
// ?hero=druid — друидка с призванными (вкладка «Призванные»); ranger, paladin, familiar — спутник, скакун, фамильяр;
// drake, echo — Наездник на дрейке и Рыцарь эха; wiz20 — тестовый волшебник 20 уровня (samples/); art20 — тестовый изобретатель 20 уровня; иначе тестовый чародей
const HEROES = /** @type {Record<string, any>} */ ({ druid: DRUID, ranger: RANGER, paladin: PALADIN, familiar: FAMILIAR, wizard: WIZARD, drake: DRAKE, echo: ECHO, wiz20: WIZ20, art20: ART20 });
const MORE = /** @type {Record<string, () => any>} */ ({ bigwiz: bigWizard, monk20, stars: starsDruid, conc: concWizard, storm: stormCleric, life: lifeCleric, swash: swashRogue, berserk: berserker, evoker, hoard, centaur: () => bodyHero('centaur', 'ranger', 'Иррин'), tortle: () => bodyHero('tortle', 'fighter', 'Панцирь'), fairy: () => bodyHero('fairy', 'wizard', 'Пыльца'), gnome: () => bodyHero('gnome', 'rogue', 'Тинк') });
// проверки подставляют любого героя (обход 708 тестовых героев): globalThis.APP_STAND_HERO до загрузки страницы
const hero = /** @type {any} */ (globalThis).APP_STAND_HERO || HEROES[q.get('hero') || ''] || MORE[q.get('hero') || '']?.() || FIXTURE.hero;

/**
 * Герой с особым телом для «Экипировки» с образом (2026-12-19): кентавр, тортл, фея (малая и крылатая), гном (малый рост).
 * @param {string} race @param {string} cls @param {string} name
 */
function bodyHero(race, cls, name) {
  return {
    fmt: 1, id: 'stand-body-' + race, edition: '2014', books: 'all', who: { name },
    build: {
      gen: 'array', base: { str: 14, dex: 15, con: 13, int: 10, wis: 12, cha: 8 }, race, ...(race === 'gnome' ? { sub: 'rock' } : {}), bg: 'acolyte', picks: {},
      lv: Array.from({ length: 5 }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', picks: {} })),
    },
    state: { hp: { cur: 30, temp: 0 } },
    bag: {
      items: [
        { uid: 'b1', id: cls === 'wizard' ? 'quarterstaff' : 'longsword', eq: 'main', rdy: true },
        { uid: 'b2', id: cls === 'fighter' ? 'shield' : 'dagger', eq: cls === 'fighter' ? 'shield' : 'off', rdy: cls !== 'fighter' },
        { uid: 'b3', id: 'cloak-of-protection', eq: 'cloak', att: true },
        { uid: 'b4', id: 'boots-of-elvenkind', eq: 'feet' },
        { uid: 'b5', id: 'travelers-clothes', eq: 'worn' },
        { uid: 'b6', id: 'backpack', eq: 'worn' },
        { uid: 'b7', id: 'ring-of-protection', eq: 'ring1', att: true },
        ...(race === 'tortle' ? [] : [{ uid: 'b8', id: 'leather-armor', eq: 'armor' }]),
      ],
    },
  };
}

/** Плут-дуэлянт 13 уровня (броски в умениях, 2026-12-14): «Щегольство» — Убеждение против Проницательности, «Элегантный манёвр». */
function swashRogue() {
  return {
    fmt: 1, id: 'stand-swash', edition: '2014', books: 'all', who: { name: 'Вэл' },
    build: {
      gen: 'array', base: { str: 10, dex: 15, con: 13, int: 12, wis: 8, cha: 14 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 13 }, (_, i) => ({ cls: 'rogue', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub: 'swashbuckler' } : {}), picks: {} })),
    },
    state: { hp: { cur: 80, temp: 0 } }, bag: { items: [{ uid: 's1', id: 'rapier', eq: 'main' }, { uid: 's2', id: 'wand-of-fear', eq: 'off', att: true }, { uid: 's3', id: 'amulet-of-the-planes', eq: 'neck', att: true }] },
  };
}

/** Волшебник школы Воплощения 14 уровня (2026-12-14): «Перегрузка» отмечается на заклинании, со второго раза ранит; Палочка чудес (таблица к100), Щупальце-жезл (три атаки). */
function evoker() {
  return {
    fmt: 1, id: 'stand-evoker', edition: '2014', books: 'all', who: { name: 'Ирма' },
    build: {
      gen: 'array', base: { str: 8, dex: 14, con: 14, int: 15, wis: 12, cha: 10 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 14 }, (_, i) => ({ cls: 'wizard', hp: i ? 'avg' : 'max', ...(i === 1 ? { sub: 'school-of-evocation' } : {}), picks: {} })),
    },
    state: { hp: { cur: 80, temp: 0 }, book: { wizard: ['magic-missile', 'mage-armor', 'burning-hands', 'shield'] }, prep: { wizard: ['magic-missile', 'mage-armor', 'burning-hands', 'shield'] } },
    bag: { items: [{ uid: 'e1', id: 'quarterstaff' }, { uid: 'e2', id: 'wand-of-wonder', eq: 'off', att: true }, { uid: 'e3', id: 'tentacle-rod', eq: 'main', att: true }] },
  };
}

/** Варвар-берсерк 14 уровня (броски в умениях, 2026-12-14): «Ответный удар» реакцией — кнопки рукопашных атак. */
function berserker() {
  return {
    fmt: 1, id: 'stand-berserk', edition: '2014', books: 'all', who: { name: 'Торг' },
    build: {
      gen: 'array', base: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 14 }, (_, i) => ({ cls: 'barbarian', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub: 'berserker' } : {}), picks: {} })),
    },
    state: { hp: { cur: 120, temp: 0 } }, bag: { items: [{ uid: 'b1', id: 'greataxe', eq: 'both' }] },
  };
}

/** Друидка Круга звёзд 6 уровня (ревизия механик 2026-12-13): режим «Знамение» выбирается в «Отдыхе». */
function starsDruid() {
  return {
    fmt: 1, id: 'stand-stars', edition: '2014', books: 'all', who: { name: 'Лиора' },
    build: {
      gen: 'array', base: { str: 8, dex: 14, con: 13, int: 10, wis: 15, cha: 12 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 6 }, (_, i) => ({ cls: 'druid', hp: i ? 'avg' : 'max', ...(i === 1 ? { sub: 'circle-of-stars' } : {}), picks: {} })),
    },
    state: { hp: { cur: 39, temp: 0 } }, bag: { items: [] },
  };
}

/** Жрица Домена Бури 3 уровня (подсказки после броска, 2026-12-13): «Волна грома» и «Разрушительный гнев» под итогом урона. */
function stormCleric() {
  return {
    fmt: 1, id: 'stand-storm', edition: '2014', books: 'all', who: { name: 'Грета' },
    build: {
      gen: 'array', base: { str: 14, dex: 10, con: 13, int: 8, wis: 15, cha: 12 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 3 }, (_, i) => ({ cls: 'cleric', hp: i ? 'avg' : 'max', ...(i === 0 ? { sub: 'tempest-domain' } : {}), picks: {} })),
    },
    state: { hp: { cur: 24, temp: 0 } }, bag: { items: [] },
  };
}

/** Жрица Домена Жизни 3 уровня, ранена (окно хитов, 2026-12-13): лечение заклинаниями, «Сохранение жизни», зелья, свиток. */
function lifeCleric() {
  return {
    fmt: 1, id: 'stand-life', edition: '2014', books: 'all', who: { name: 'Мирра' },
    build: {
      gen: 'array', base: { str: 14, dex: 10, con: 13, int: 8, wis: 15, cha: 12 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 3 }, (_, i) => ({ cls: 'cleric', hp: i ? 'avg' : 'max', ...(i === 0 ? { sub: 'life-domain' } : {}), picks: {} })),
    },
    state: { hp: { cur: 9, temp: 0 }, prep: { cleric: ['cure-wounds', 'healing-word', 'bless', 'guiding-bolt'] } },
    bag: { items: [{ uid: 'l1', id: 'potion-of-healing', n: 2 }, { uid: 'l2', id: 'spell-scroll-1st-level', sp: 'cure-wounds' }, { uid: 'l3', id: 'potion-of-heroism' }] },
  };
}

/** Волшебник с огромной книгой держит «Обнаружение магии», в сумке аметистовый магнетит, на пальце печатка Бороса (их «Изменение тяготения» и «Героизм» тоже с концентрацией). */
function concWizard() {
  const h = bigWizard();
  h.state = { ...h.state, conc: { id: 'detect-magic', slot: 1 }, act: [{ id: 'detect-magic', src: 'spell', slot: 1, left: '10 min', conc: true }] };
  h.bag.items.push({ uid: 'w4', id: 'amethyst-lodestone', att: true }, { uid: 'w5', id: 'boros-guild-signet', eq: 'ring1', att: true });
  return h;
}

/** Монах 20 уровня, Путь открытой ладони, тифлинг: самый длинный список умений «Свободно» и особенностей (проба 2026-12-13). */
function monk20() {
  return {
    fmt: 1, id: 'stand-monk20', edition: '2014', books: 'all', who: { name: 'Сайра' },
    build: {
      gen: 'array', base: { str: 10, dex: 15, con: 13, int: 8, wis: 14, cha: 12 }, race: 'tiefling', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 20 }, (_, i) => ({ cls: 'monk', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub: 'way-of-the-open-hand' } : {}), picks: {} })),
    },
    state: {}, bag: { items: [] },
  };
}

/** Волшебник с огромной книгой (правая шторка, проба 2026-12-12): все заклинания волшебника 1–2 круга переписаны
 * из свитков, палочка с зарядами, сапоги, зелья. */
function bigWizard() {
  const h = /** @type {any} */ (structuredClone(WIZARD));
  const all = [...rules2014().spells].filter((x) => x.lists?.includes('wizard') && x.lvl >= 1 && x.lvl <= 2).map((x) => x.id);
  h.state = { ...h.state, book: { wizard: all }, prep: { wizard: ['shield', 'magic-missile', 'mage-armor', 'misty-step', 'detect-magic', 'find-familiar'] } };
  h.bag.items.push({ uid: 'w1', id: 'wand-of-magic-missiles', eq: 'main' }, { uid: 'w2', id: 'boots-of-speed', eq: 'feet', att: true }, { uid: 'w3', id: 'potion-of-healing', n: 2 });
  return h;
}
// правая шторка «Партия» на сервере понарошку: ?party=none — героя ещё нет в партии, off — нет сети, view — «Просто посмотреть»
const ME = 'f'.repeat(32);
const ago = (/** @type {number} */ m) => new Date(Date.now() - m * 60000).toISOString();
const SEED = {
  code: 'K7M4PX', name: 'Ночные странники',
  money: { gp: 137, sp: 42, cp: 18 },
  stock: [
    { k: 'potion-of-healing', id: 'potion-of-healing', name: 'Зелье лечения', n: 3 },
    { k: 'rations', id: 'rations', name: 'Рационы (1 день)', n: 8 },
    { k: 'torch', id: 'torch', name: 'Факел', n: 5 },
    { k: 'n:карта старых шахт', name: 'Карта старых шахт', n: 1 },
  ],
  members: [
    { hero: 'a'.repeat(32), card: { n: 'Ивеля', cls: 'Друид 5', race: 'Эльф', lvl: 5, hp: [21, 38, 0], ac: 15, hands: ['Боевой посох', 'Щит'], worn: ['Кожаный доспех'], money: { gp: 64, sp: 8 }, langs: ['Общий', 'Эльфийский', 'Друидический'], cond: ['Отравленный'], conc: 'Лунный луч' }, at: ago(1) },
    { hero: ME, card: { n: 'Герой' } },
    { hero: 'b'.repeat(32), card: { n: 'Брун', cls: 'Воин 5', race: 'Дварф', lvl: 5, hp: [44, 44, 5], eff: [{ id: 'shield-of-faith', n: 'Щит веры', by: 'Ивеля' }] }, at: ago(3) },
    { hero: 'c'.repeat(32), card: { n: 'Тиса', cls: 'Плут 4', race: 'Полурослик', lvl: 4, hp: [0, 27, 0], ac: 14, cond: ['Бессознательный'] }, at: ago(25) },
  ],
  log: [
    { who: 'Брун', what: 'Зелье лечения — себе в сумку', at: ago(4) },
    { who: 'Ивеля', what: '20 золотых — из своего кошелька в казну', at: ago(12) },
    { who: 'Тиса', what: 'партия нашла: Карта старых шахт', at: ago(40) },
  ],
};
const pq = q.get('party');
const fake = fakePartyServer({ heroes: [ME], seed: pq === 'none' ? undefined : SEED, off: pq === 'off', old: pq === 'old' });
/** @type {any} */ (window).partyServer = fake;
// звонки «есть новое», как в приложении: друг изменился на сервере понарошку — «Партия» обновилась сама
const live = makeLive({ Socket: fakeSockets({ rings: fake.rings }).Socket });
const party = { api: makeParty({ rpc: fake.rpc }), hero: ME, readonly: pq === 'view', kv: sessionStorage, live };
// правая шторка: ?right=party — старая «Партия» (стенд); раскладка «Умений и магии» — шестерёнкой в шторке
// лист стенда виден проверкам: герой как он сейчас — APP_SHEET.journal.hero
const show = (/** @type {any} */ more = {}) => (/** @type {any} */ (window).APP_SHEET = mountSheet(root, { hero: structuredClone(hero), rules: standRules(hero), tab, party, learn, ...more, archive: q.has('archive'), right: q.get('right') || 'magic' }));
// «Обучение» по «?», как в приложении; после урока лист возвращается с тем же героем
const learn = makeLearn(root, { get rules() { return standRules(/** @type {any} */ (window).APP_SHEET.journal.hero); }, show: (t) => show({ journal: /** @type {any} */ (window).APP_SHEET.journal, tab: t }) });
// ?skin=wizard — скин класса поверх «Огранки»; без него — вид, собранный на стенде в «Оформлении». Лист открывается уже в нём
wearLook(q.has('skin') ? wholeLook(q.get('skin') || '') : savedLook()).then(() => {
  show();
  document.documentElement.dataset.ready = '1';
});

/** Большая сумка (тред «Предметы», 2026-12-18): волшебник 20 уровня с 37 вещами, под рукой два зелья, свиток и болты. */
function hoard() {
  const h = /** @type {any} */ (structuredClone(WIZ20));
  h.id = 'stand-hoard';
  h.prefs = { ...(h.prefs || {}), pins: [{ k: 'item', id: 'z19' }, { k: 'item', id: 'z20' }, { k: 'item', id: 'z29' }, { k: 'item', id: 'z31' }] };
  return h;
}
