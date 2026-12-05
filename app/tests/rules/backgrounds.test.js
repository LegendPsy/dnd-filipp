// Предыстории 2014 как данные (тред E3). Цифры ниже переписаны руками со страниц dnd.su (кошелёк и навыки), а не вычислены из самих данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { backgrounds, bgFeatureOptions } from '../../rules/2014/backgrounds/index.js';
import { checkHero } from '../../engine/format/hero.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());
const by = (/** @type {string} */ id) => /** @type {any} */ (rules.backgrounds.get(id));

/** Кошелёк по книге (id → строка денег; null — денег в снаряжении нет). */
const PURSE = {
  entertainer: '15 gp', urchin: '10 gp', noble: '25 gp', 'guild-artisan': '15 gp', sailor: '10 gp', sage: '10 gp', 'folk-hero': '10 gp', hermit: '5 gp',
  pirate: '10 gp', criminal: '15 gp', acolyte: '15 gp', soldier: '10 gp', outlander: '10 gp', charlatan: '15 gp',
  gambler: '15 gp', plaintiff: '20 gp', 'failed-merchant': '10 gp', 'celebrity-adventurers-scion': '30 gp', 'rival-intern': '10 gp',
  'giant-foundling': '10 gp', 'rune-carver': '10 gp', rewarded: '18 gp', ruined: '13 gp', 'house-agent': '20 gp',
  'volstrucker-agent': '10 gp', grinner: '15 gp',
  'golgari-agent': '10 gp', 'gruul-anarch': '10 gp', 'izzet-engineer': '5 gp', 'rakdos-cultist': '10 gp', 'boros-legionnaire': '2 gp',
  'dimir-operative': null, 'selesnya-initiate': '5 gp', 'orzhov-representative': '1 pp', 'simic-scientist': '10 gp', 'azorius-functionary': '10 gp',
  athlete: '10 gp', 'planar-philosopher': '10 gp', 'gate-warden': '10 gp', 'astral-drifter': '10 gp', wildspacer: '10 gp',
  'mercenary-veteran': '10 gp', 'urban-bounty-hunter': '20 gp', 'city-watch': '10 gp', 'far-traveler': '5 gp', 'waterdhavian-noble': '20 gp',
  'clan-crafter': '5 gp', inheritor: '15 gp', 'faction-agent': '15 gp', courtier: '5 gp', 'knight-of-the-order': '10 gp',
  'uthgardt-tribe-member': '10 gp', 'cloistered-scholar': '10 gp', investigator: '10 gp', 'haunted-one': '1 sp',
  'baldurs-gate-entertainer': '15 gp', faceless: '10 gp', 'baldurs-gate-urchin': '10 gp', 'baldurs-gate-noble': '25 gp', 'baldurs-gate-guild-artisan': '15 gp',
  'baldurs-gate-sailor': '10 gp', 'baldurs-gate-sage': '10 gp', 'baldurs-gate-folk-hero': '10 gp', 'baldurs-gate-hermit': '5 gp', 'baldurs-gate-criminal': '15 gp',
  'baldurs-gate-acolyte': '15 gp', 'baldurs-gate-soldier': '10 gp', 'baldurs-gate-outlander': '10 gp', 'baldurs-gate-charlatan': '15 gp',
  'mage-of-high-sorcery': '10 gp', 'knight-of-solamnia': '10 gp', smuggler: '15 gp', shipwright: '10 gp', marine: '10 gp', fisher: '10 gp',
  'witherbloom-student': '15 gp', 'quandrix-student': '15 gp', 'lorehold-student': '15 gp', 'prismari-student': '10 gp', 'silverquill-student': '15 gp',
  anthropologist: '10 gp', archaeologist: '25 gp', 'witchlight-hand': '8 gp', feylost: '8 gp',
};

/** Сколько предысторий в каждой книге (страницы dnd.su «Предыстории», без пяти страниц-«адаптаций»). */
const PER_BOOK = {
  phb: 14, ai: 5, bgg: 2, bmt: 2, erlw: 1, egw: 2, ggr: 10, mot: 1, paitm: 2, sais: 2, scag: 12, vrgr: 2, bgdia: 14, dsotdq: 2, gos: 4, scc: 5, toa: 2, wbw: 2,
};

/** Разновидности «Книги игрока» — отдельные записи (их нет среди 84 страниц). */
const VARIANTS = ['gladiator', 'knight', 'guild-merchant', 'spy', 'city-watch-investigator'];

test('предыстории: ни одной ошибки формата, id не повторяются', () => {
  const errs = checkRules(rules2014()).filter((e) => e.startsWith('background ') || (e.startsWith('option ') && !e.startsWith('option land-')));
  assert.deepEqual(errs, []);
  const ids = backgrounds.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('предыстории: 84 страницы из 18 книг и пять разновидностей', () => {
  const real = backgrounds.filter((x) => !VARIANTS.includes(x.id));
  assert.equal(real.length, 84);
  const counts = /** @type {Record<string, number>} */ ({});
  for (const x of real) counts[x.book] = (counts[x.book] || 0) + 1;
  assert.deepEqual(counts, PER_BOOK);
  assert.equal(backgrounds.length, 89);
  for (const v of VARIANTS) assert.ok(by(v), `нет разновидности ${v}`);
});

test('предыстории: кошелёк по книге', () => {
  for (const [id, purse] of Object.entries(PURSE)) {
    const g = by(id);
    assert.ok(g, `нет предыстории ${id}`);
    assert.equal(g.gold, purse ?? undefined, id);
  }
  assert.equal(Object.keys(PURSE).length, 84);
});

test('предыстории: каждая даёт ровно два навыка (с учётом выбора)', () => {
  for (const g of backgrounds) {
    const picks = (g.choose || []).filter((/** @type {any} */ c) => c.from.skills).reduce((/** @type {number} */ n, /** @type {any} */ c) => n + c.count, 0);
    assert.equal(g.skills.length + picks, 2, g.id);
  }
});

test('предыстории: навыки «Книги игрока» по книге', () => {
  const rows = {
    entertainer: ['acrobatics', 'performance'], urchin: ['sleight', 'stealth'], noble: ['history', 'persuasion'], 'guild-artisan': ['insight', 'persuasion'],
    sailor: ['athletics', 'perception'], sage: ['arcana', 'history'], 'folk-hero': ['survival', 'animals'], hermit: ['medicine', 'religion'],
    pirate: ['athletics', 'perception'], criminal: ['deception', 'stealth'], acolyte: ['insight', 'religion'], soldier: ['athletics', 'intimidation'],
    outlander: ['athletics', 'survival'], charlatan: ['sleight', 'deception'],
  };
  for (const [id, sk] of Object.entries(rows)) assert.deepEqual(by(id).skills, sk, id);
});

test('предыстории: владения «Книги игрока» (инструменты, языки)', () => {
  assert.deepEqual(by('urchin').tools, ['thieves-tools', 'disguise-kit']);
  assert.deepEqual(by('charlatan').tools, ['disguise-kit', 'forgery-kit']);
  assert.deepEqual(by('sailor').tools, ['navigators-tools', 'vehicles-water']);
  assert.deepEqual(by('soldier').tools, ['vehicles-land']);
  assert.deepEqual(by('hermit').tools, ['herbalism-kit']);
  assert.equal(by('sage').choose[0].count, 2);
  assert.equal(by('acolyte').choose[0].count, 2);
  assert.equal(by('noble').choose.find((/** @type {any} */ c) => c.from.langs).count, 1);
  assert.deepEqual(by('golgari-agent').choose[0].from.langs, ['giant', 'elvish', 'kraul']);
  assert.deepEqual(by('giant-foundling').langs, ['giant']);
});

test('предыстории: выборы и вещи на месте, у умений с альтернативой она записана', () => {
  assert.equal(by('noble').alt[0].id, 'retainers');
  assert.equal(by('sailor').alt[0].id, 'bad-reputation-sailor');
  assert.equal(by('baldurs-gate-soldier').alt[0].id, 'honesty-sense');
  assert.equal(bgFeatureOptions.length, 9);
  assert.ok(bgFeatureOptions.every((o) => o.grp === 'bg-feature'));
  // ключ ответа каждого выбора уникален во всех предысториях (иначе у героя ответы перепутаются)
  const ids = backgrounds.flatMap((g) => (g.choose || []).map((/** @type {any} */ c) => c.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('Агент Дома: инструменты по таблице своего Дома (13 Домов Эберрона)', () => {
  const ha = by('house-agent');
  const houses = ha.choose.find((/** @type {any} */ c) => c.id === 'house-agent-house').from.opts;
  assert.equal(houses.length, 13);
  /** @param {string} id */
  const toolsOf = (id) => houses.find((/** @type {any} */ h) => h.id === `house-${id}`).mods.map((/** @type {any} */ m) => m.k.replace('prof.tool.', '')).sort();
  assert.deepEqual(toolsOf('cannith'), ['alchemists-supplies', 'tinkers-tools']);
  assert.deepEqual(toolsOf('lyrandar'), ['navigators-tools', 'vehicles-air', 'vehicles-water']);
  assert.deepEqual(toolsOf('sivis'), ['calligraphers-supplies', 'forgery-kit']);
  assert.deepEqual(toolsOf('thuranni'), ['poisoners-kit']);
  // «один игровой набор» или «один музыкальный инструмент» — свой выбор у Дома
  for (const id of ['deneith', 'orien', 'tharashk', 'phiarlan', 'thuranni']) assert.equal(houses.find((/** @type {any} */ h) => h.id === `house-${id}`).choose?.length, 1, id);
  const h = blankSorcerer('wild-magic');
  h.build.bg = 'house-agent';
  h.build.picks = { 'house-agent-house': 'house-deneith' };
  assert.ok(checkHero(h, rules).some((/** @type {string} */ e) => e.includes('house-deneith-gaming')));
  h.build.picks['house-deneith-gaming'] = 'dice-set';
  assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ e) => e.startsWith('build.picks')), []);
});
