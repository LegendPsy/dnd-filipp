// Умения рас по книгам (сверка 2026-12-24, часть 2 очереди): что умение даёт, когда, сколько раз и до какого отдыха.
// Ожидания выписаны руками из английских изданий (PHB, VGM, MTF, GGR, ERLW, EGW, WBtW, VRGR…), а не из данных приложения.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { classAdds } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const race = (/** @type {string} */ id) => bundle.races.find((/** @type {any} */ x) => x.id === id);

/** Чародей этой расы. @param {string} path «раса/подраса» @param {number} [lvl] @param {any} [picks] @param {any} [score] */
function hero(path, lvl = 5, picks = {}, score = {}) {
  const [r, s] = path.split('/');
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = r;
  if (s) h.build.sub = s; else delete h.build.sub;
  h.build.picks = { ...(h.build.picks || {}), ...picks };
  h.build.base = { ...h.build.base, ...score };
  h.build.lv = Array.from({ length: lvl }, () => ({ cls: 'sorcerer', hp: 'avg', picks: {} }));
  h.build.lv[0].picks = { 'sorcerer-cantrips': ['fire-bolt'], 'sorcerer-spells': ['magic-missile', 'shield'] };
  h.build.lv[0].hp = 'max';
  return h;
}
/** Надеть. @param {any} h @param {string[]} ids */
const wear = (h, ...ids) => {
  h.bag.items = ids.map((id, i) => ({ uid: `w${i}`, id, eq: id === 'shield' ? 'shield' : 'armor' }));
  return h;
};
const acts = (/** @type {any} */ h) => new Map(derive(h, rules).acts.map((/** @type {any} */ a) => [a.id, a]));

/** Все заклинания расы: сама, подраса, их выборы. @param {any} x @returns {any[]} */
const grants = (x) => [...(x.feats || []), ...(x.choose || [])].flatMap((/** @type {any} */ f) => [
  ...(f.spells || []), ...[...(f.choose || []), ...(f.from ? [f] : [])].flatMap((/** @type {any} */ c) => (c.from?.opts || []).flatMap((/** @type {any} */ o) => o.spells || [])),
]).filter((/** @type {any} */ g) => g.how !== 'list');

/** заклинание@уровень^круг/отдых:характеристика; заговор и «сколько угодно» — без отдыха. */
const line = (/** @type {any} */ g) => `${g.id}@${g.at || 1}${g.slot ? '^' + g.slot : ''}${g.use ? '/' + g.use.on : ''}:${g.ab}`;

/** Врождённые заклинания рас по книгам. @type {Record<string, string>} */
const SPELLS = {
  'dwarf/duergar': 'enlarge-reduce@3/long:int invisibility@5/long:int',
  'dwarf/mark-of-warding': 'alarm@1/long:int mage-armor@1/long:int arcane-lock@3/long:int',
  'elf/drow': 'dancing-lights@1:cha faerie-fire@3/long:cha darkness@5/long:cha',
  'elf/mark-of-shadow': 'minor-illusion@1:cha invisibility@3/long:cha',
  'elf/pallid': 'light@1:wis sleep@3/long:wis invisibility@5/long:wis',
  'halfling/lotusden': 'druidcraft@1:wis entangle@3/long:wis spike-growth@5/long:wis',
  'halfling/mark-of-healing': 'cure-wounds@1/long:wis lesser-restoration@3/long:wis',
  'halfling/mark-of-hospitality': 'prestidigitation@1:cha purify-food-and-drink@1/long:cha unseen-servant@1/long:cha',
  'human-mark-finding': 'hunters-mark@1/long:wis locate-object@3/long:wis',
  'half-orc-mark-finding': 'hunters-mark@1/long:wis locate-object@3/long:wis',
  'human-mark-handling': 'animal-friendship@1/short:wis speak-with-animals@1/short:wis',
  'human-mark-making': 'mending@1:int magic-weapon@1/long:int',
  'human-mark-passage': 'misty-step@1/long:dex',
  'human-mark-sentinel': 'shield@1/long:wis',
  'gnome/forest': 'minor-illusion@1:int',
  'gnome/mark-of-scribing': 'message@1:int comprehend-languages@1/short:int magic-mouth@3/long:int',
  'half-elf-mark-detection': 'detect-magic@1/long:wis detect-poison-and-disease@1/long:wis see-invisibility@3/long:wis',
  'half-elf-mark-storm': 'gust@1:cha gust-of-wind@3/long:cha',
  'tiefling/standard': 'thaumaturgy@1:cha hellish-rebuke@3^2/long:cha darkness@5/long:cha',
  'tiefling/mammon': 'mage-hand@1:cha tensers-floating-disk@3/short:cha arcane-lock@5/long:cha',
  'tiefling/zariel': 'thaumaturgy@1:cha searing-smite@3^2/long:cha branding-smite@5/long:cha',
  'tiefling/levistus': 'ray-of-frost@1:cha armor-of-agathys@3^2/long:cha darkness@5/long:cha',
  aasimar: 'light@1:cha',
  firbolg: 'detect-magic@1/short:wis disguise-self@1/short:wis',
  triton: 'fog-cloud@1/long:cha gust-of-wind@3/long:cha wall-of-water@5/long:cha',
  'yuan-ti-pureblood': 'poison-spray@1:cha animal-friendship@1:cha suggestion@3/long:cha',
  'genasi/air': 'levitate@1/long:con',
  'genasi/earth': 'pass-without-trace@1/long:con',
  'genasi/fire': 'produce-flame@1:con burning-hands@3/long:con',
  'genasi/water': 'shape-water@1:con create-or-destroy-water@3^2/long:con',
  'gith/githyanki': 'mage-hand@1:int jump@3/long:int misty-step@5/long:int',
  'gith/githzerai': 'mage-hand@1:wis shield@3/long:wis detect-thoughts@5/long:wis',
};

test('врождённые заклинания рас: с какого уровня, каким кругом, до какого отдыха и какой характеристикой', () => {
  for (const [path, want] of Object.entries(SPELLS)) {
    const [r, s] = path.split('/');
    const x = s ? race(r).subs.find((/** @type {any} */ y) => y.id === s) : race(r);
    assert.equal(grants(x).map(line).join(' '), want, path);
  }
});

test('Фэйри и ведьмовская кровь: свои заклинания можно накладывать и ячейками', () => {
  for (const id of ['fairy', 'hexblood']) {
    const own = grants(race(id)).filter((/** @type {any} */ g) => g.use);
    assert.ok(own.length === 6 && own.every((/** @type {any} */ g) => g.slots === true && g.use.on === 'long'), id);
  }
});

test('заклинания меток Эберрона входят в список любого класса заклинателя: по два с 1 по 4 круг и одно 5 круга', () => {
  let n = 0;
  for (const r of bundle.races) for (const x of [r, ...(r.subs || [])]) for (const f of x.feats || []) {
    if (f.en !== 'Spells of the Mark') continue;
    n++;
    const lv = f.spells.map((/** @type {any} */ g) => rules.spells.get(g.id)?.lvl);
    assert.deepEqual(lv, [1, 1, 2, 2, 3, 3, 4, 4, 5], f.id);
    const add = classAdds([{ f, kind: 'race', id: x.id, k0: 1 }], 'wizard');
    assert.equal(add.size, 9, f.id);
  }
  assert.equal(n, 13);
  // сами собой известными не становятся
  assert.ok(!derive(hero('halfling/mark-of-healing'), rules).spells.some((/** @type {any} */ s) => s.id === 'goodberry' || s.id === 'healing-word'));
});

test('полёт авариэля, ааракокры, фэйри и совлина: не в среднем и не в тяжёлом доспехе', () => {
  for (const [path, v] of /** @type {Array<[string, number]>} */ ([['elf/avariel', 30], ['aarakocra', 50], ['fairy', 30], ['owlin', 30]])) {
    assert.equal(derive(hero(path), rules).speed.fly, v, path);
    assert.equal(derive(wear(hero(path), 'leather-armor'), rules).speed.fly, v, `${path}, кожаный`);
    for (const a of ['chain-shirt', 'plate-armor']) assert.ok(!derive(wear(hero(path), a), rules).speed.fly, `${path}, ${a}`);
  }
  // крылатому тифлингу мешает только тяжёлый
  const w = { 'feral-legacy': 'winged' };
  assert.equal(derive(wear(hero('tiefling/feral', 5, w), 'chain-shirt'), rules).speed.fly, 30);
  assert.ok(!derive(wear(hero('tiefling/feral', 5, w), 'plate-armor'), rules).speed.fly);
});

test('природный доспех: берётся и в доспехе, который даёт меньше; панцирь тортла всегда 17', () => {
  const s = { str: 15, dex: 14, con: 14 };
  const ac = (/** @type {string} */ p, /** @type {string[]} */ ...w) => derive(wear(hero(p, 1, {}, s), ...w), rules).ac;
  const mod = (/** @type {string} */ p, /** @type {'dex'|'con'} */ a) => derive(hero(p, 1, {}, s), rules).mod[a];
  assert.equal(ac('lizardfolk'), 13 + mod('lizardfolk', 'dex'));
  assert.equal(ac('lizardfolk', 'leather-armor'), 13 + mod('lizardfolk', 'dex'), 'кожаный даёт меньше');
  assert.equal(ac('lizardfolk', 'leather-armor', 'shield'), 15 + mod('lizardfolk', 'dex'), 'щит прибавляется');
  assert.equal(ac('lizardfolk', 'plate-armor'), 18, 'латы дают больше');
  assert.equal(ac('loxodon', 'leather-armor'), 12 + mod('loxodon', 'con'));
  assert.equal(ac('locathah', 'leather-armor'), 12 + mod('locathah', 'dex'));
  for (const w of [[], ['leather-armor'], ['plate-armor']]) assert.equal(ac('tortle', ...w), 17, `тортл: ${w}`);
  assert.equal(ac('tortle', 'plate-armor', 'shield'), 19);
});

test('выборы при создании: два навыка у дампира, ведьмовской крови и возрождённого, оружие хобгоблина, навык или инструмент гитъянки', () => {
  for (const id of ['dhampir', 'hexblood', 'reborn']) {
    const c = rules.choices.get(`${id}-skills`)?.c;
    assert.equal(c?.count, 2, id);
    assert.equal(c.from.skills, 'any', id);
  }
  const w = /** @type {any} */ (rules.choices.get('hobgoblin-weapons')).c;
  assert.equal(w.count, 2);
  const ids = w.from.opts.map((/** @type {any} */ o) => o.id);
  assert.ok(ids.includes('hobgoblin-weapons-longsword') && !ids.includes('hobgoblin-weapons-club'), 'только воинское');
  const g = /** @type {any} */ (rules.choices.get('decadent-skill')).c.from.opts.map((/** @type {any} */ o) => o.id);
  assert.ok(g.includes('athletics') && g.includes('thieves-tools'));
  // выбранный раньше навык читается и теперь
  assert.ok(derive(hero('gith/githyanki', 1, { 'decadent-skill': 'athletics' }), rules).skills.athletics.prof);
});

test('языки: гругач не знает Общего, человек с меткой поиска знает Общий и Гоблинский без выбора', () => {
  const l = derive(hero('elf/grugach'), rules).langs;
  assert.ok(!l.includes('common') && l.includes('sylvan') && l.includes('elvish'));
  assert.deepEqual(race('human-mark-finding').langs, ['common', 'goblin']);
  assert.ok(!race('human-mark-finding').choose);
});

test('кобольд без уменьшения Силы (исправления к VGM), тритон и голиаф: только сопротивление холоду', () => {
  assert.deepEqual(race('kobold').asi, { dex: 2 });
  for (const [r, f] of [['triton', 'guardians-of-the-depths'], ['goliath', 'mountain-born']]) {
    assert.deepEqual(race(r).feats.find((/** @type {any} */ x) => x.id === f).mods, [{ k: 'res.cold' }]);
  }
});

/** Умения рас, которые отвечают на событие: когда, условие, цена. @type {Record<string, [string|string[], string|undefined, string]>} */
const WHEN = {
  'fury-of-the-small': ['my-hit', 'target:bigger', 'free'],
  'fury-of-the-small-spell': ['cast-dmg', 'target:bigger', 'free'],
  'surprise-attack': ['my-hit', 'turn:first & target:surprised', 'free'],
  'saving-face': [['miss', 'fail-check', 'fail-save'], undefined, 'free'],
  'hammering-horns': ['my-hit', 'turn:own & atk:melee & paid:attack', 'bonus'],
  'lucky-footwork': ['fail-save', 'ab:dex & !cond:prone', 'reaction'],
  fearless: ['fail-save', 'vs:frightened', 'free'],
  'swiftstride-step': ['end-turn-near', undefined, 'reaction'],
  'stones-endurance': ['damage', undefined, 'reaction'],
  'vigilant-guardian': ['ally-hit', undefined, 'reaction'],
  'relentless-endurance': ['zero', undefined, 'auto'],
};

test('умения рас привязаны к своему событию', () => {
  for (const [id, [when, cond, cost]] of Object.entries(WHEN)) {
    const a = rules.acts.get(id)?.a;
    assert.ok(a, id);
    assert.deepEqual([a.when, a.if, a.cost], [when, cond, cost], id);
  }
});

test('Разъярённая мелкота: урон равен уровню, раз до отдыха и для атаки, и для заклинания', () => {
  const h = hero('goblin', 5);
  const o = offers(h, { t: 'my-hit', with: 'fire-bolt' }, rules).list.find((/** @type {any} */ x) => x.id === 'fury-of-the-small');
  assert.equal(o?.dmg?.[0].d, '5');
  assert.match(String(o?.ask), /крупнее/);
  assert.equal(acts(h).get('fury-of-the-small').dmg[0].d, '5');
  h.state = { ...(h.state || {}), res: { 'fury-of-the-small': 1 } };
  assert.equal(derive(h, rules).res['fury-of-the-small'].left, 0);
  assert.equal(rules.acts.get('fury-of-the-small-spell')?.a.pay[0].res, 'fury-of-the-small', 'запас общий');
});

test('Сохранить лицо: сколько союзников, говорит игрок, от 1 до 5, и столько прибавляется к броску', () => {
  const h = hero('hobgoblin', 5);
  const r = apply(h, { t: 'roll.save', ab: 'wis' }, rules, { src: () => 4 });
  const e = r.hero.log.at(-1);
  const o = offers(r.hero, { t: 'fail-save', roll: e.id }, rules).list.find((/** @type {any} */ x) => x.id === 'saving-face');
  assert.deepEqual(o?.need?.from, [1, 2, 3, 4, 5]);
  const u = apply(r.hero, { t: 'use', act: 'saving-face', opts: { roll: e.id, n: 3 } }, rules, { src: () => 4 });
  assert.equal(u.no, undefined);
  assert.equal(u.hero.log.find((/** @type {any} */ x) => x.id === e.id).total, e.total + 3);
  assert.equal(apply(r.hero, { t: 'use', act: 'saving-face', opts: { roll: e.id, n: 6 } }, rules).no?.code, 'need');
});

test('Сильные ноги зайцегона: только к проваленному спасброску Ловкости', () => {
  for (const [ab, want] of /** @type {Array<[string, boolean]>} */ ([['dex', true], ['wis', false]])) {
    const r = apply(hero('harengon', 5), { t: 'roll.save', ab }, rules, { src: () => 4 });
    const list = offers(r.hero, { t: 'fail-save', roll: r.hero.log.at(-1).id }, rules).list;
    assert.equal(list.some((/** @type {any} */ x) => x.id === 'lucky-footwork'), want, ab);
  }
});

test('шифтер: клыки бонусным действием и рывок реакцией только в изменённой форме, у Зверошкура временные хиты с 1к6', () => {
  const on = (/** @type {string} */ p) => apply(hero(`shifter/${p}`, 5), { t: 'use', act: `${p}-shifting` }, rules, { src: () => 2 });
  assert.ok(!acts(hero('shifter/longtooth')).has('longtooth-fangs'));
  const l = on('longtooth');
  assert.equal(l.no, undefined);
  assert.equal(acts(l.hero).get('longtooth-fangs')?.cost, 'bonus');
  assert.ok(derive(l.hero, rules).attacks.some((/** @type {any} */ a) => a.act === 'longtooth-fangs'), 'клыки — строка атаки');
  assert.equal(acts(on('swiftstride').hero).get('swiftstride-step')?.cost, 'reaction');
  assert.match(acts(hero('shifter/beasthide')).get('beasthide-shifting').thp, /1d6/);
  assert.ok(on('beasthide').hero.state.hp.temp > on('longtooth').hero.state.hp.temp - 5);
  assert.ok(!rules.acts.has('mark-the-scent'), 'Помеченной цели в книге нет (была только в черновике Эберрона)');
});

test('аасимары: раз в ход урон, равный уровню, только пока идёт преображение; Шадар-кай сопротивляется всему с 3 уровня', () => {
  for (const [s, id, t] of [['protector', 'radiant-soul', 'rad'], ['scourge', 'radiant-consumption', 'rad'], ['fallen', 'necrotic-shroud', 'necro']]) {
    const h = hero(`aasimar/${s}`, 5);
    assert.ok(!acts(h).has(`${id}-hit`), id);
    const r = apply(h, { t: 'use', act: id }, rules);
    assert.equal(r.no, undefined, id);
    for (const k of ['hit', 'spell']) assert.deepEqual(acts(r.hero).get(`${id}-${k}`)?.dmg, [{ d: '5', t }], `${id}-${k}`);
  }
  for (const [lvl, want] of /** @type {Array<[number, boolean]>} */ ([[1, false], [3, true]])) {
    const r = apply(hero('elf/shadar-kai', lvl), { t: 'use', act: 'blessing-of-the-raven-queen' }, rules);
    assert.equal(r.no, undefined);
    assert.equal(!!derive(r.hero, rules).changes.byKey.get('res.all')?.length, want, `${lvl} уровень`);
  }
});

test('эладрин: действие времени года с 3 уровня, время года меняется после продолжительного отдыха', () => {
  assert.equal(rules.choices.get('eladrin-season')?.c.swap, 'long');
  for (const [s, id] of [['autumn', 'fey-step-autumn'], ['winter', 'fey-step-winter'], ['summer', 'fey-step-summer']]) {
    assert.ok(!acts(hero('elf/eladrin', 2, { 'eladrin-season': s })).has(id), s);
    assert.ok(acts(hero('elf/eladrin', 3, { 'eladrin-season': s })).has(id), s);
  }
});

test('Насмешка кендера: Сл по лучшей из Интеллекта, Мудрости и Харизмы; Неустанная скрупулёзность: к4 к выбранному навыку', () => {
  const k = derive(hero('kender', 1, {}, { int: 8, wis: 10, cha: 16 }), rules);
  assert.equal(k.acts.find((/** @type {any} */ a) => a.id === 'taunt').save.dc, 8 + k.pb + k.mod.cha);
  const v = derive(hero('vedalken', 1, { 'tireless-skill': 'arcana' }), rules);
  assert.ok(v.skills.arcana.prof);
  assert.ok(v.changes.byKey.get('skill.arcana')?.some((/** @type {any} */ e) => e.v === '1d4'));
});

test('Воля Левиафана локаты: преимущество против самих состояний, а не когда они уже есть', () => {
  const m = race('locathah').feats.find((/** @type {any} */ f) => f.id === 'leviathan-will').mods;
  assert.deepEqual(m.map((/** @type {any} */ x) => x.if), ['vs:frightened', 'vs:poison', 'vs:charmed', 'vs:stunned', 'vs:paralyzed', 'vs:sleep-magic']);
});
