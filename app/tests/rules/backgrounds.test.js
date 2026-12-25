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
/** «Уайлдмаунт», стр. 203: предыстории «Книги игрока» в другом мире. id → на чём построена. */
const EGW = { 'augen-trust': 'spy', 'cobalt-scholar': 'sage', luxonborn: 'acolyte', 'myriad-operative': 'criminal', 'revelry-pirate': 'sailor' };

test('предыстории: ни одной ошибки формата, id не повторяются', () => {
  const errs = checkRules(rules2014()).filter((e) => e.startsWith('background ') || (e.startsWith('option ') && !e.startsWith('option land-')));
  assert.deepEqual(errs, []);
  const ids = backgrounds.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('предыстории: 84 страницы из 18 книг и пять разновидностей', () => {
  const real = backgrounds.filter((x) => !VARIANTS.includes(x.id) && !(x.id in EGW) && x.id !== 'custom-background');
  assert.equal(real.length, 84);
  const counts = /** @type {Record<string, number>} */ ({});
  for (const x of real) counts[x.book] = (counts[x.book] || 0) + 1;
  assert.deepEqual(counts, PER_BOOK);
  assert.equal(backgrounds.length, 84 + 5 + 5 + 1);
  for (const v of VARIANTS) assert.ok(by(v), `нет разновидности ${v}`);
});

test('предыстории «Уайлдмаунта» на основе «Книги игрока»: навыки, инструменты, вещи и деньги те же', () => {
  for (const [id, base] of Object.entries(EGW)) {
    const [g, b] = [by(id), by(base)];
    assert.deepEqual([g.book, g.page], ['egw', 203], id);
    assert.deepEqual([g.skills, g.tools, g.equip, g.gold], [b.skills, b.tools, b.equip, b.gold], id);
    assert.deepEqual((g.choose || []).map((/** @type {any} */ c) => [c.from, c.count]), (b.choose || []).map((/** @type {any} */ c) => [c.from, c.count]), id);
    if (id !== 'luxonborn') assert.deepEqual(g.feats, b.feats, id);
  }
  assert.deepEqual(by('luxonborn').feats.map((/** @type {any} */ f) => f.id), ['shelter-of-the-luxon']);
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

// ——— сверка с английскими изданиями 2026-12-24 (часть 5 очереди): PHB, SCAG, GGR, AI, BGDIA, BGG, BMT, ERLW, EGW, MOT, SatO, AAG, VRGR, DSotDQ, GoS, SCC, ToA, WBtW ———

/** Что предыстория даёт по книге: навыки (список или «n из списка»), языки (сколько на выбор) и инструменты. */
const BOOK = {
  'mercenary-veteran': 'athletics persuasion | gaming vehicles-land | 0', 'city-watch': 'athletics insight | | 2', 'city-watch-investigator': 'insight investigation | | 2',
  'far-traveler': 'insight perception | one | 1', 'waterdhavian-noble': 'history persuasion | one | 1', 'clan-crafter': 'history insight | artisan | 0', courtier: 'insight persuasion | | 2',
  'uthgardt-tribe-member': 'athletics survival | one | 1', 'azorius-functionary': 'insight intimidation | | 2', 'boros-legionnaire': 'athletics intimidation | gaming | 1',
  'dimir-operative': 'deception stealth | disguise-kit | 1', 'golgari-agent': 'nature survival | poisoners-kit | 1', 'gruul-anarch': 'animals athletics | herbalism-kit | 1',
  'izzet-engineer': 'arcana investigation | artisan | 1', 'orzhov-representative': 'intimidation religion | | 2', 'rakdos-cultist': 'acrobatics performance | music | 1',
  'selesnya-initiate': 'nature persuasion | one | 1', 'simic-scientist': 'arcana medicine | | 2',
  gambler: 'deception insight | gaming | 1', plaintiff: 'medicine persuasion | artisan | 1', 'failed-merchant': 'investigation persuasion | artisan | 1',
  'celebrity-adventurers-scion': 'perception performance | disguise-kit | 2', 'rival-intern': 'history investigation | artisan | 1', faceless: 'deception intimidation | disguise-kit | 1',
  'giant-foundling': 'intimidation survival | | 1', 'rune-carver': 'history perception | artisan | 0', rewarded: 'insight persuasion | gaming | 1', ruined: 'stealth survival | gaming | 1',
  'volstrucker-agent': 'deception stealth | poisoners-kit | 1', grinner: 'deception performance | music thieves-tools | 0', athlete: 'acrobatics athletics | vehicles-land | 1',
  'gate-warden': 'persuasion survival | | 2', 'astral-drifter': 'insight religion | | 2', wildspacer: 'athletics survival | navigators-tools vehicles-space | 0',
  'mage-of-high-sorcery': 'arcana history | | 2', 'knight-of-solamnia': 'athletics survival | | 2', smuggler: 'athletics deception | vehicles-water | 0',
  shipwright: 'history perception | carpenters-tools vehicles-water | 0', marine: 'athletics survival | vehicles-land vehicles-water | 0', fisher: 'history survival | | 1',
  'witherbloom-student': 'nature survival | herbalism-kit | 1', 'quandrix-student': 'arcana nature | artisan | 1', 'lorehold-student': 'history religion | | 2',
  'prismari-student': 'acrobatics performance | one | 1', 'silverquill-student': 'intimidation persuasion | | 2', anthropologist: 'insight religion | | 2',
  archaeologist: 'history survival | one | 1', 'witchlight-hand': 'performance sleight | one | 1', feylost: 'deception survival | music | 1',
};

test('предыстории других книг: навыки, инструменты и языки по книге', () => {
  for (const [id, want] of Object.entries(BOOK)) {
    const g = by(id);
    const tools = [...(g.tools || []), ...(g.choose || []).filter((/** @type {any} */ c) => c.from.tools).map((/** @type {any} */ c) => (typeof c.from.tools === 'string' ? c.from.tools : 'one'))].sort();
    const langs = (g.choose || []).filter((/** @type {any} */ c) => c.from.langs).reduce((/** @type {number} */ n, /** @type {any} */ c) => n + (c.count || 1), 0);
    assert.equal([[...g.skills].sort().join(' '), tools.join(' '), langs].join(' | ').replace('|  |', '| |'), want, id);
  }
});

test('«Врата Балдура»: своё умение вдобавок к обычному, у благородного — вместо него', () => {
  for (const g of backgrounds.filter((x) => x.book === 'bgdia' && !['faceless', 'baldurs-gate-noble'].includes(x.id))) {
    assert.equal(g.feats.length, 2, g.id);
    assert.equal(g.feats[0].id, by(g.id.replace('baldurs-gate-', '')).feats[0].id, g.id);
  }
  assert.deepEqual([by('baldurs-gate-noble').feats.length, by('baldurs-gate-noble').alt[0].id], [1, 'position-of-privilege']);
});

test('гильдии Равники: заклинания гильдии входят в список класса заклинателя', () => {
  // сколько в таблице книги: заговоры и круги 1–5
  const N = { azorius: 12, boros: 11, dimir: 12, golgari: 13, gruul: 12, izzet: 15, orzhov: 14, rakdos: 13, selesnya: 14, simic: 14 };
  const guilds = backgrounds.filter((x) => x.book === 'ggr');
  assert.equal(guilds.length, 10);
  for (const g of guilds) assert.equal(g.feats[0].spells.length, /** @type {any} */ (N)[g.id.split('-')[0]], g.id);
  /** @param {string} bg @param {string} spell */
  const errs = (bg, spell) => {
    const h = blankSorcerer('wild-magic');
    h.build.bg = bg;
    h.build.lv = [{ cls: 'sorcerer', hp: 'max', picks: { 'sorcerer-spells': [spell, 'shield'] } }];
    return checkHero(h, rules).filter((/** @type {string} */ e) => e.includes(`«${spell}»`));
  };
  assert.deepEqual(errs('azorius-functionary', 'command'), []);
  assert.equal(errs('sage', 'command').length, 1, 'у чародея без гильдии «Приказа» нет');
});

test('вещи предысторий, которыми пользуются, — настоящие, а не слова', () => {
  const has = (/** @type {string} */ bg, /** @type {string} */ id) => JSON.stringify(by(bg).equip).includes(`"${id}"`);
  for (const [bg, id] of [['sailor', 'club'], ['pirate', 'club'], ['wildspacer', 'club'], ['gladiator', 'trident'], ['gladiator', 'net'], ['fisher', 'net'], ['ruined', 'manacles'], ['archaeologist', 'bullseye-lantern'],
    ['acolyte', 'vestments'], ['orzhov-representative', 'vestments'], ['selesnya-initiate', 'robes'], ['haunted-one', 'holy-water'], ['haunted-one', 'manacles'], ['haunted-one', 'steel-mirror']]) assert.ok(has(bg, id), `${bg}: ${id}`);
});

test('Клановый ремесленник: дварфийский, а если он уже известен — любой другой', () => {
  const opts = by('clan-crafter').choose.find((/** @type {any} */ c) => c.id === 'clan-crafter-lang').from.opts;
  assert.equal(opts[0].mods[0].k, 'lang.dwarvish');
  assert.equal(opts[1].choose[0].from.langs, 'any');
});
