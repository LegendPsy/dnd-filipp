// Стенд листа (тред C1): тестовый чародей на настоящем ядре. Вкладка адресом ?tab=char|talk|…, друидка — ?hero=druid.
// Правила — настоящие rules/2014 плюс то, чего в них ещё нет (fixture.js). Нажатия живут только в памяти страницы.
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { mountSheet } from '../../engine/ui/sheet.js';
import { FIXTURE } from './fixture.js';
import { DRUID } from './druid.js';
import { RANGER, PALADIN, FAMILIAR } from './companions.js';
import { WIZARD } from './wizard.js';
import { makeParty } from '../../engine/store/party.js';
import { fakePartyServer } from './party-fake.js';

/** Настоящие правила; недостающее берём из стенда, своё у правил главнее. */
function standRules() {
  const real = rules2014();
  /** @param {any[]} have @param {any[]} add */
  const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
  return makeRules({
    ...real,
    // расы героя-образца считаются по бумаге (его лист проверен руками), настоящие расы 2014 идут следом
    races: join(FIXTURE.races, real.races || []),
    backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
    items: join(real.items || [], FIXTURE.items),
  });
}

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const q = new URLSearchParams(location.search);
const tab = q.get('tab') || undefined;
// ?hero=druid — друидка с призванными (вкладка «Призванные»); ranger, paladin, familiar — спутник, скакун, фамильяр;
// иначе тестовый чародей
const HEROES = /** @type {Record<string, any>} */ ({ druid: DRUID, ranger: RANGER, paladin: PALADIN, familiar: FAMILIAR, wizard: WIZARD });
const hero = HEROES[q.get('hero') || ''] || FIXTURE.hero;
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
    { hero: 'a'.repeat(32), card: { n: 'Ивеля', cls: 'Друид 5', race: 'Эльф', lvl: 5, hp: [21, 38, 0], ac: 15, cond: ['Отравленный'], conc: 1 }, at: ago(1) },
    { hero: ME, card: { n: 'Герой' } },
    { hero: 'b'.repeat(32), card: { n: 'Брун', cls: 'Воин 5', race: 'Дварф', lvl: 5, hp: [44, 44, 5], ac: 18 }, at: ago(3) },
    { hero: 'c'.repeat(32), card: { n: 'Тиса', cls: 'Плут 4', race: 'Полурослик', lvl: 4, hp: [0, 27, 0], ac: 14, cond: ['Бессознательный'] }, at: ago(25) },
  ],
  log: [
    { who: 'Брун', what: 'Зелье лечения — себе в сумку', at: ago(4) },
    { who: 'Ивеля', what: '20 золотых — из своего кошелька в казну', at: ago(12) },
    { who: 'Тиса', what: 'партия нашла: Карта старых шахт', at: ago(40) },
  ],
};
const pq = q.get('party');
const fake = fakePartyServer({ heroes: [ME], seed: pq === 'none' ? undefined : SEED, off: pq === 'off' });
/** @type {any} */ (window).partyServer = fake;
const party = { api: makeParty({ rpc: fake.rpc }), hero: ME, readonly: pq === 'view', kv: sessionStorage };
const pv = q.get('v');
if (pv) await (await import('./probe.js')).applyProbe(pv);
mountSheet(root, { hero: structuredClone(hero), rules: standRules(), tab, party, archive: q.has('archive') });
document.documentElement.dataset.ready = '1';
