// Умения подклассов по книгам (сверка 2026-12-24, часть 4 очереди): к чему умение, когда, сколько раз и как сочетается с другими.
// Ожидания выписаны руками из английских изданий (PHB 2014, SCAG, XGE, TCE, DMG и других), а не из данных приложения.
// Что подкласс даёт на каком уровне, проверяют тесты классов: barbarian.test.js, cleric.test.js и так далее.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());

/**
 * Герой одного класса с подклассом. Невзятые выборы умениям ниже не мешают.
 * @param {string} cls @param {number} n @param {string} sub
 * @param {{score?: any, picks?: Record<string, any>, items?: any[]}} [o] items — вещи [id, где]
 */
function hero(cls, n, sub, o = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.base = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  h.build.lv[rules.classes.get(cls).sub.at - 1].sub = sub;
  const ids = Object.keys(o.picks || {});
  heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => { for (const d of q) if (ids.includes(d.id)) h.build.lv[i].picks[d.id] = o.picks?.[d.id]; });
  h.bag.items = (o.items || []).map(([id, eq], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}) }));
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const act = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).acts.find((/** @type {any} */ a) => a.id === id);
const offer = (/** @type {any} */ h, /** @type {any} */ ev, /** @type {string} */ id) => offers(h, ev, rules).list.find((x) => x.id === id);
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const RAGE = [...FIGHT, { t: 'use', act: 'rage' }];

// ——— варвар ———

test('Бешенство (PHB): держится, пока идёт Ярость, после — одна степень истощения', () => {
  const h = run(hero('barbarian', 5, 'berserker'), [...RAGE, { t: 'use', act: 'frenzy' }]).hero;
  assert.ok(on(h, 'frenzy'));
  assert.equal(h.state.exh || 0, 0);
  const off = run(h, [{ t: 'act.end', id: 'rage' }]).hero;
  assert.ok(!on(off, 'frenzy'));
  assert.equal(off.state.exh, 1);
  assert.equal(run(run(hero('barbarian', 5, 'berserker'), RAGE).hero, [{ t: 'act.end', id: 'rage' }]).hero.state.exh || 0, 0, 'без Бешенства истощения нет');
});

test('Форма зверя (TCE): природное оружие уходит вместе с Яростью', () => {
  const h = run(hero('barbarian', 5, 'beast'), [...RAGE, { t: 'use', act: 'beast-claws' }]).hero;
  assert.ok(act(h, 'claws'));
  assert.ok(!act(run(h, [{ t: 'act.end', id: 'rage' }]).hero, 'claws'));
});

test('Древние защитники (XGE): первое попадание в свой ход, не в чужой', () => {
  const h = run(hero('barbarian', 5, 'ancestral-guardian', { items: [['greataxe', 'main']] }), RAGE).hero;
  assert.ok(offer(h, { t: 'my-hit', with: 'greataxe' }, 'ancestral-protectors')?.can);
  assert.ok(!offer(run(h, [{ t: 'turn.end', rage: true }]).hero, { t: 'my-hit', with: 'greataxe' }, 'ancestral-protectors')?.can);
});

test('Совет предков (XGE): Гадание или Ясновидение без ячейки, одно на двоих до отдыха, Мудрость', () => {
  const h = hero('barbarian', 10, 'ancestral-guardian');
  const r = run(h, [{ t: 'use', act: 'consult-the-spirits-augury' }]).hero;
  assert.equal(no(r, { t: 'use', act: 'consult-the-spirits-clairvoyance' })?.code, 'no-res');
  assert.equal(derive(run(r, [{ t: 'rest.short' }]).hero, rules).res['consult-the-spirits'].left, 1);
});

test('Концентрация фанатика (XGE): раз за одну Ярость', () => {
  const h = run(hero('barbarian', 6, 'zealot'), RAGE).hero;
  assert.equal(derive(h, rules).res['fanatical-focus'].left, 1);
  h.state.res = { ...h.state.res, 'fanatical-focus': 1 };
  assert.equal(derive(h, rules).res['fanatical-focus'].left, 0);
  const again = run(h, [{ t: 'act.end', id: 'rage' }, { t: 'turn.end' }, { t: 'turn.start' }, { t: 'use', act: 'rage' }]).hero;
  assert.equal(derive(again, rules).res['fanatical-focus'].left, 1);
});

test('Ярость превыше смерти (XGE): в Ярости 0 хитов не валит; Ярость кончилась — без сознания или смерть', () => {
  const start = run(hero('barbarian', 14, 'zealot'), RAGE).hero;
  const h = run(start, [{ t: 'hp.damage', n: derive(start, rules).hp.max, type: 'force' }]).hero;
  assert.equal(h.state.hp.cur, 0);
  assert.ok(on(h, 'rage'), 'Ярость идёт');
  assert.ok(!derive(h, rules).cond.includes('unconscious'));
  const fell = run(h, [{ t: 'act.end', id: 'rage' }]).hero;
  assert.ok(derive(fell, rules).cond.includes('unconscious'), 'без Ярости падает');
  // три провала в Ярости не убивают, пока она идёт
  const three = run(h, [{ t: 'hp.damage', n: 1, type: 'force', crit: false }, { t: 'hp.damage', n: 1, type: 'force', crit: false }, { t: 'hp.damage', n: 1, type: 'force', crit: false }]).hero;
  assert.equal(three.state.death.fail, 3);
  assert.ok(!three.state.death.dead);
  assert.ok(run(three, [{ t: 'act.end', id: 'rage' }]).hero.state.death.dead);
  const healed = run(three, [{ t: 'hp.heal', n: 5 }, { t: 'act.end', id: 'rage' }]).hero;
  assert.ok(!healed.state.death?.dead, 'вылечили до конца Ярости — жив');
  // до 14 уровня Ярость не держит
  const low = run(hero('barbarian', 13, 'zealot'), RAGE).hero;
  assert.ok(derive(run(low, [{ t: 'hp.damage', n: derive(low, rules).hp.max, type: 'force' }]).hero, rules).cond.includes('unconscious'));
});

// ——— бард ———

test('Росчерк клинка (XGE): только один за ход, и за вдохновение, и мастерский', () => {
  // росчерк идёт к удару действия «Атака»: сначала сам удар
  const h = run(hero('bard', 14, 'swords', { items: [['rapier', 'main']] }), [...FIGHT, { t: 'attack', with: 'rapier' }], [15]).hero;
  const hit = { t: 'my-hit', with: 'rapier' };
  assert.ok(offer(h, hit, 'slashing-flourish')?.can);
  const used = run(h, [{ t: 'attack', with: 'rapier', mode: 'dmg', add: [{ act: 'slashing-flourish' }] }], [4, 4]).hero;
  for (const id of ['defensive-flourish', 'slashing-flourish', 'masters-mobile-flourish']) assert.equal(offer(used, hit, id)?.can ?? false, false, id);
  assert.ok(offer(run(used, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'attack', with: 'rapier' }], [15]).hero, hit, 'masters-mobile-flourish')?.can);
});

test('Несокрушимое величие (XGE): кончается, если бард недееспособен', () => {
  const h = run(hero('bard', 14, 'glamour'), [...FIGHT, { t: 'use', act: 'unbreakable-majesty' }]).hero;
  assert.ok(on(h, 'unbreakable-majesty'));
  assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, 'unbreakable-majesty'));
});

test('Направляющий шёпот (VRGR): «Указание» на 60 футов', () => {
  assert.equal(derive(hero('bard', 3, 'spirits'), rules).spells.find((/** @type {any} */ s) => s.id === 'guidance')?.range, 60);
});

// ——— жрец ———

test('Круг смертности (XGE): «Уход за умирающим» бонусным действием на 30 футов', () => {
  const h = run(hero('cleric', 1, 'grave-domain'), FIGHT).hero;
  const s = derive(h, rules).spells.find((/** @type {any} */ x) => x.id === 'spare-the-dying');
  assert.deepEqual([s.time, s.range], ['bonus', 30]);
  const r = run(h, [{ t: 'cast', spell: 'spare-the-dying' }]).hero;
  assert.ok(r.state.turn.used.bonus && !r.state.turn.used.action);
});

test('Гнев порядка (XGE): проклятие, урон наносит союзник, а не свой удар', () => {
  const h = run(hero('cleric', 17, 'order-domain', { items: [['mace', 'main']] }), FIGHT).hero;
  assert.equal(offer(h, { t: 'my-hit', with: 'mace' }, 'orders-wrath')?.dmg, undefined);
});

test('Воплощение закона (XGE): очарование действием — бонусным действием', () => {
  const h = run(hero('cleric', 6, 'order-domain', { picks: {} }), FIGHT).hero;
  h.state.prep = { cleric: ['command'] };
  const r = run(h, [{ t: 'cast', spell: 'command', slot: 1, opts: { with: ['embodiment-of-the-law'] } }]).hero;
  assert.ok(r.state.turn.used.bonus && !r.state.turn.used.action);
});

test('Ночное зрение (TCE): второй раз — за ячейку', () => {
  const h = run(hero('cleric', 3, 'twilight-domain'), [{ t: 'use', act: 'eyes-of-night' }]).hero;
  const r = run(h, [{ t: 'use', act: 'eyes-of-night', opts: { alt: true, slot: 1 } }]).hero;
  const left = (/** @type {any} */ x) => JSON.stringify(derive(x, rules).slots);
  assert.notEqual(left(r), left(h), 'ячейка потрачена');
});

test('Сумеречное святилище (TCE): хиты в конце каждого хода, Канал один раз; с 17 уровня половинное укрытие', () => {
  const h = run(hero('cleric', 17, 'twilight-domain'), FIGHT).hero;
  const was = derive(h, rules);
  const r = run(h, [{ t: 'use', act: 'twilight-sanctuary' }]).hero;
  const now = derive(r, rules);
  assert.equal(now.ac, was.ac + 2);
  assert.equal(now.saves.dex.v ?? now.saves.dex, (was.saves.dex.v ?? was.saves.dex) + 2);
  const left = now.res['channel-divinity'].left;
  const t1 = run(r, [{ t: 'use', act: 'twilight-sanctuary-hp', opts: { self: true } }], [4]).hero;
  assert.equal(t1.state.hp.temp, 4 + 17);
  assert.equal(derive(t1, rules).res['channel-divinity'].left, left);
  assert.ok(!on(run(r, [{ t: 'cond.on', id: 'incapacitated' }]).hero, 'twilight-sanctuary'));
});

test('Плащ теней (PHB): невидимость до атаки или заклинания', () => {
  const h = run(hero('cleric', 6, 'trickery-domain', { items: [['mace', 'main']] }), [...FIGHT, { t: 'use', act: 'cloak-of-shadows' }]).hero;
  assert.ok(derive(h, rules).cond.includes('invisible'));
  const next = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
  assert.ok(derive(next, rules).cond.includes('invisible'), 'до конца следующего хода');
  assert.ok(!derive(run(next, [{ t: 'attack', with: 'mace' }]).hero, rules).cond.includes('invisible'));
  assert.ok(!derive(run(next, [{ t: 'turn.end' }]).hero, rules).cond.includes('invisible'));
});

test('Ослабление стихий (PHB): только пять стихий', () => {
  const h = hero('cleric', 6, 'nature-domain');
  assert.ok(offer(h, { t: 'ally-damage', type: 'fire' }, 'dampen-elements')?.can);
  assert.ok(!offer(h, { t: 'ally-damage', type: 'necro' }, 'dampen-elements')?.can);
});

test('Жнец (DMG): заговор некромантии на двоих, с 17 уровня и заклинания 1–5 круга', () => {
  const two = (/** @type {number} */ n, /** @type {any} */ ctx) => derive(hero('cleric', n, 'death-domain'), rules).changes.get('spell.two', { spell: true, cls: 'cleric', ...ctx }, false).length > 0;
  assert.ok(two(1, { school: 'necromancy', lvl: 0 }));
  assert.ok(!two(1, { school: 'evocation', lvl: 0 }));
  assert.ok(!two(1, { school: 'necromancy', lvl: 1 }));
  assert.ok(two(17, { school: 'necromancy', lvl: 5 }));
  assert.ok(!two(17, { school: 'necromancy', lvl: 6 }));
});

// ——— друид ———

test('Круг Луны (PHB): облик элементаля тоже бонусным действием', () => {
  assert.equal(act(hero('druid', 10, 'circle-of-the-moon'), 'elemental-wild-shape').cost, 'bonus');
});

test('Круг Снов (XGE): Бальзам и себе; Очаг кончается вместе с отдыхом', () => {
  const h = hero('druid', 6, 'circle-of-dreams');
  h.state.hp.cur = 10;
  assert.equal(run(h, [{ t: 'use', act: 'balm-of-the-summer-court', opts: { n: 2, self: true } }], [3, 4]).hero.state.hp.cur, 17);
  const was = derive(h, rules).skills.stealth.v;
  const lit = run(h, [{ t: 'use', act: 'hearth-of-moonlight-and-shadow' }]).hero;
  assert.equal(derive(lit, rules).skills.stealth.v, was + 5);
  assert.ok(!on(run(lit, [{ t: 'rest.short' }]).hero, 'hearth-of-moonlight-and-shadow'));
});

test('Круг Пастыря (XGE): духа двигают бонусным действием, ястреб помогает реакцией, единорог лечит на уровень друида; беспомощный друид теряет духа', () => {
  const h = hero('druid', 6, 'circle-of-the-shepherd');
  const hawk = run(h, [...FIGHT, { t: 'use', act: 'spirit-totem-hawk' }]).hero;
  assert.equal(act(hawk, 'spirit-totem-hawk-move').cost, 'bonus');
  assert.equal(act(hawk, 'spirit-totem-hawk-aid').cost, 'reaction');
  assert.ok(!act(h, 'spirit-totem-hawk-aid'));
  assert.ok(!on(run(hawk, [{ t: 'cond.on', id: 'stunned' }]).hero, 'spirit-totem-hawk'));
  const uni = run(h, [{ t: 'use', act: 'spirit-totem-unicorn' }]).hero;
  uni.state.hp.cur = 5;
  assert.equal(run(uni, [{ t: 'use', act: 'spirit-totem-unicorn-heal', opts: { self: true } }]).hero.state.hp.cur, 11);
});

test('Могучий призыватель (XGE): зверю из заклинания +2 хита за кость хитов', () => {
  const plain = hero('druid', 6, 'circle-of-dreams');
  const h = hero('druid', 6, 'circle-of-the-shepherd');
  const call = (/** @type {any} */ x) => {
    const r = apply(x, { t: 'summon.add', creature: 'brown-bear', via: 'conjure-animals', slot: 3 }, rules, { src: () => 0 });
    assert.equal(r.no, undefined, r.no?.n);
    return derive(r.hero, rules).sum[0].hp;
  };
  const bear = call(h);
  assert.equal(bear.max - call(plain).max, 8, 'бурый медведь 4к10+12: четыре кости');
  assert.equal(bear.cur, bear.max);
});

test('Круг Спор (TCE): сущность держится, пока есть временные хиты и не применён Дикий облик; споры жгут отдельно и гаснут вместе с ней', () => {
  const h = run(hero('druid', 10, 'circle-of-spores'), [...FIGHT, { t: 'use', act: 'symbiotic-entity' }, { t: 'turn.end' }, { t: 'turn.start' }, { t: 'use', act: 'spreading-spores' }]).hero;
  assert.ok(act(h, 'spreading-spores-burn'));
  assert.ok(on(run(h, [{ t: 'hp.damage', n: 39 }]).hero, 'symbiotic-entity'));
  const hit = run(h, [{ t: 'hp.damage', n: 40 }]).hero;
  assert.ok(!on(hit, 'symbiotic-entity') && !on(hit, 'spreading-spores'));
});

test('Круг Звёзд (TCE): созвездие одно; с 10 уровня в начале хода меняется, а время идёт дальше', () => {
  const h = run(hero('druid', 10, 'circle-of-stars'), [...FIGHT, { t: 'use', act: 'starry-form-chalice' }, { t: 'turn.end' }, { t: 'turn.start' }]).hero;
  const left = h.state.act.find((/** @type {any} */ a) => a.id === 'starry-form-chalice').left;
  const d = run(h, [{ t: 'use', act: 'twinkling-dragon' }]).hero;
  assert.ok(on(d, 'starry-form-dragon') && !on(d, 'starry-form-chalice'));
  assert.equal(d.state.act.find((/** @type {any} */ a) => a.id === 'starry-form-dragon').left, left);
  assert.equal(d.state.res['wild-shape'], 1, 'второй раз Дикий облик не тратится');
  const again = run(h, [{ t: 'use', act: 'starry-form-dragon' }]).hero;
  assert.ok(!on(again, 'starry-form-chalice'));
  assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, 'starry-form-chalice'));
});

// ——— воин ———

test('Мистический лучник (XGE): один выстрел в ход, из двух запасённых', () => {
  const h = run(hero('fighter', 3, 'arcane-archer', { picks: { 'arcane-shots': ['bursting-arrow', 'shadow-arrow'] }, items: [['longbow', 'both'], ['arrow'], ['arrow']] }), [...FIGHT, { t: 'attack', with: 'w0' }], [15]).hero;
  const one = run(h, [{ t: 'use', act: 'shot-bursting-arrow' }]).hero;
  assert.ok(no(one, { t: 'use', act: 'shot-shadow-arrow' }));
  assert.equal(no(run(one, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'attack', with: 'w0' }], [15]).hero, { t: 'use', act: 'shot-shadow-arrow' }), undefined);
});

test('Псионический воин (TCE): Псионический удар раз в ход; Оплот силы — +2 к КД и спасброскам Ловкости; Защищённый разум снимает испуг', () => {
  const h = run(hero('fighter', 15, 'psi-warrior', { items: [['longsword', 'main']] }), FIGHT).hero;
  const hit = run(h, [{ t: 'attack', with: 'w0' }, { t: 'use', act: 'psionic-strike' }], [15]).hero;
  assert.ok(no(hit, { t: 'use', act: 'psionic-strike' }));
  const b = run(h, [{ t: 'use', act: 'bulwark-of-force', opts: { self: true } }]).hero;
  assert.equal(derive(b, rules).ac, derive(h, rules).ac + 2);
  assert.equal(derive(b, rules).saves.dex.v, derive(h, rules).saves.dex.v + 2);
  const scared = run(h, [{ t: 'cond.on', id: 'frightened' }]).hero;
  assert.ok(!derive(run(scared, [{ t: 'use', act: 'guarded-mind' }]).hero, rules).cond.includes('frightened'));
});

test('Стойкость перед смертью (XGE): при 0 хитов ещё один ход в сознании, но три провала убивают', () => {
  const h = run(hero('fighter', 18, 'samurai'), [...FIGHT, { t: 'turn.end' }]).hero;
  const n = h.state.hp.cur;
  const down = run(h, [{ t: 'hp.damage', n }]).hero;
  assert.ok(derive(down, rules).cond.includes('unconscious'));
  const up = run(down, [{ t: 'use', act: 'strength-before-death' }]).hero;
  assert.ok(!derive(up, rules).cond.includes('unconscious'));
  assert.ok(run(up, [1, 1, 1].map((n) => ({ t: 'hp.damage', n, crit: false }))).hero.state.death.dead);
  const end = run(up, [{ t: 'turn.start' }, { t: 'turn.end' }]).hero;
  assert.ok(derive(end, rules).cond.includes('unconscious'));
});

test('Рыцарь рун (TCE): руна огня удваивает мастерство с инструментами, руна бури даёт реакцию', () => {
  const h = hero('fighter', 7, 'rune-knight', { picks: { runes: ['fire-rune', 'storm-rune'] } });
  assert.ok(derive(h, rules).changes.byKey.has('tool.exp.smiths-tools'));
  assert.equal(act(run(h, [{ t: 'use', act: 'storm-rune' }]).hero, 'storm-rune-fate').cost, 'reaction');
});

// ——— монах ———

test('Кэнсэй (XGE): выбранное оружие магическое с 6 уровня; Заострённый клинок даёт столько, сколько ци, одному оружию', () => {
  const kit = { picks: { 'kensei-melee': ['kensei-m-longsword'] }, items: [['longsword', 'main']] };
  const row = (/** @type {any} */ h) => derive(h, rules).attacks.find((/** @type {any} */ a) => a.uid === 'w0');
  assert.ok(!row(hero('monk', 5, 'way-of-the-kensei', kit)).magic);
  const h = hero('monk', 11, 'way-of-the-kensei', kit);
  assert.ok(row(h).magic);
  const s = run(h, [{ t: 'use', act: 'sharpen-the-blade', opts: { n: 3 } }]).hero;
  assert.equal(row(s).hit, row(h).hit + 3);
  assert.ok(no(hero('monk', 11, 'way-of-the-kensei', { ...kit, items: [['plus-1-longsword', 'main']] }), { t: 'use', act: 'sharpen-the-blade', opts: { n: 1 } }));
});

test('Аспект вирма (FTD): обе ауры тратят одно использование, сопротивление — выбранному виду', () => {
  const h = hero('monk', 11, 'way-of-the-ascendant-dragon');
  const r = run(h, [{ t: 'use', act: 'aspect-of-the-wyrm-resist', opts: { way: 'cold' } }]).hero;
  assert.ok(derive(r, rules).res['aspect-of-the-wyrm'].left === 0);
  assert.ok(derive(r, rules).changes.byKey.has('res.cold'));
  assert.ok(no(r, { t: 'use', act: 'aspect-of-the-wyrm-fear' }));
  assert.equal(no(r, { t: 'use', act: 'aspect-of-the-wyrm-fear', opts: { alt: true } }), undefined, 'или 3 ци');
});

test('Аспект вирма (FTD): ужасающее присутствие пугает сразу; Взрывная ярость только с аурой, крылья только с Поступью ветра', () => {
  const h = run(hero('monk', 17, 'way-of-the-ascendant-dragon'), FIGHT).hero;
  assert.ok(no(h, { t: 'use', act: 'explosive-fury' }));
  assert.ok(no(h, { t: 'use', act: 'wings-unfurled' }));
  const r = run(h, [{ t: 'use', act: 'aspect-of-the-wyrm-fear' }]);
  assert.equal(r.out.use.save.ab, 'wis');
  assert.ok(on(r.hero, 'aspect-of-the-wyrm-fear'));
  assert.equal(no(r.hero, { t: 'use', act: 'explosive-fury' }), undefined);
  const w = run(h, [{ t: 'use', act: 'step-of-the-wind-dash' }, { t: 'use', act: 'wings-unfurled' }]).hero;
  assert.equal(derive(w, rules).speed.fly, derive(w, rules).speed.walk);
});

test('Астральное тело (TCE): руки пропадают у недееспособного', () => {
  const h = run(hero('monk', 6, 'way-of-the-astral-self'), [{ t: 'use', act: 'arms-of-the-astral-self' }]).hero;
  assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, 'arms-of-the-astral-self'));
});

// ——— паладин ———

test('Священное оружие (PHB): + Харизма только этому оружию; без сознания кончается', () => {
  const h = hero('paladin', 3, 'oath-of-devotion', { score: { cha: 16 }, items: [['shortsword', 'main'], ['dagger', 'off']] });
  const hit = (/** @type {any} */ x, /** @type {string} */ uid) => derive(x, rules).attacks.find((/** @type {any} */ a) => a.uid === uid).hit;
  assert.equal(no(h, { t: 'use', act: 'sacred-weapon' })?.need?.field, 'uid');
  const s = run(h, [{ t: 'use', act: 'sacred-weapon', opts: { uid: 'w0' } }]).hero;
  assert.equal(hit(s, 'w0'), hit(h, 'w0') + 3);
  assert.equal(hit(s, 'w1'), hit(h, 'w1'));
  assert.ok(!on(run(s, [{ t: 'cond.on', id: 'unconscious' }]).hero, 'sacred-weapon'));
});

test('Древний защитник (PHB): заклинание паладина можно бонусным действием; Ангел мщения и нимб при включении никого не жгут', () => {
  const h = run(hero('paladin', 20, 'oath-of-the-ancients', { picks: {} }), [...FIGHT, { t: 'use', act: 'elder-champion' }, { t: 'turn.end' }, { t: 'turn.start' }]).hero;
  const cast = { t: 'cast', spell: 'speak-with-animals', opts: { with: ['elder-champion-swift'] } };
  const r = run(h, [cast]).hero;
  assert.ok(r.state.turn.used.bonus && !r.state.turn.used.action);
  const nim = apply(run(hero('paladin', 20, 'oath-of-devotion'), FIGHT).hero, { t: 'use', act: 'holy-nimbus' }, rules, { src: () => 0 });
  assert.equal(nim.out.use.rolls.length, 0);
  assert.ok(act(nim.hero, 'holy-nimbus-burn'));
});

test('Чистота духа (PHB): исчадия атакуют с помехой, очаровать не могут', () => {
  const has = (/** @type {number} */ n) => derive(hero('paladin', n, 'oath-of-devotion'), rules).hints.some((/** @type {any} */ x) => x.k === 'dis.attacked' && x.src.id === 'purity-of-spirit');
  assert.ok(has(15) && !has(14));
});

test('Живая легенда (TCE): раз в ход промах оружием становится попаданием, проваленный спасбросок — реакцией', () => {
  const h = run(hero('paladin', 20, 'oath-of-glory', { items: [['longsword', 'main']] }), [...FIGHT, { t: 'use', act: 'living-legend' }]).hero;
  assert.ok(offer(h, { t: 'miss', with: 'longsword' }, 'living-legend-hit')?.can);
  assert.equal(act(h, 'living-legend-save').cost, 'reaction');
});

// ——— волшебник: призванные ———

test('Неживые рабы (PHB): ещё один поднятый, хиты + уровень волшебника, урон + бонус мастерства', () => {
  const h = hero('wizard', 6, 'school-of-necromancy');
  h.state.prep = { wizard: ['animate-dead'] };
  const r = run(h, [{ t: 'cast', spell: 'animate-dead', slot: 3, opts: { creature: 'skeleton' } }]).hero;
  const s = derive(r, rules).sum;
  assert.equal(s.length, 2);
  assert.equal(s[0].hp.max, 13 + 6);
  assert.equal(s[0].attacks[0].dmg[0].d, '1d6 + 5', '1к6 + 2 и мастерство 3');
});

// ——— следопыт ———

test('Угроза из засады (XGE): одна атака с +1к8 и +10 футов только до конца хода', () => {
  const h = hero('ranger', 3, 'gloom-stalker', { items: [['longsword', 'main']] });
  const r = run(h, [...FIGHT, { t: 'attack', with: 'w0' }, { t: 'use', act: 'dread-ambusher' }]);
  assert.equal(r.out.use.rolls.length, 0, 'урон бросается только после попадания');
  assert.equal(r.hero.state.turn.used.grant.n, 1);
  assert.equal(derive(r.hero, rules).speed.walk, derive(h, rules).speed.walk + 10);
  assert.equal(derive(run(r.hero, [{ t: 'turn.end' }]).hero, rules).speed.walk, derive(h, rules).speed.walk);
});

test('Теневой взор (XGE): тёмное зрение 60 футов, а у кого есть, на 30 дальше', () => {
  const h = hero('ranger', 3, 'gloom-stalker');
  assert.equal(derive(h, rules).senses.darkvision, 90, 'дварф: 60 + 30');
  const man = structuredClone(h);
  man.build.race = 'human';
  delete man.build.sub;
  assert.equal(derive(man, rules).senses.darkvision, 60);
});

test('Планарный воин (XGE): кость только при попадании по выбранной цели, один раз и до конца хода', () => {
  const h = run(hero('ranger', 3, 'horizon-walker', { items: [['longsword', 'main']] }), [...FIGHT, { t: 'use', act: 'planar-warrior', opts: { foe: 'new' } }]);
  assert.equal(h.out.use.rolls.length, 0);
  const foe = h.hero.state.act.find((/** @type {any} */ a) => a.id === 'planar-warrior').opts.foe;
  assert.ok(offer(h.hero, { t: 'my-hit', with: 'longsword', foe }, 'planar-warrior-hit')?.can);
  assert.ok(!on(run(h.hero, [{ t: 'use', act: 'planar-warrior-hit' }]).hero, 'planar-warrior'));
  assert.ok(!on(run(h.hero, [{ t: 'turn.end' }]).hero, 'planar-warrior'));
});

test('Спектральная защита и Растворение в рое: сопротивление только этому урону, реакцией', () => {
  const taken = (/** @type {any} */ h, /** @type {any} */ more) => run(h, [{ t: 'hp.damage', n: 20, type: 'fire', ...more }]);
  const h = run(hero('ranger', 15, 'horizon-walker'), [{ t: 'fight.start' }]).hero;
  const a = taken(h, { dodge: true, by: 'spectral-defense' });
  assert.equal(a.out.taken, 10);
  assert.ok(a.hero.state.turn.used.reaction);
  assert.equal(taken(a.hero, {}).out.taken, 20, 'следующий урон уже целиком');
  const s = hero('ranger', 15, 'swarmkeeper');
  const b = taken(s, { dodge: true, by: 'swarming-dispersal' });
  assert.equal(b.out.taken, 10);
  assert.equal(derive(b.hero, rules).res['swarming-dispersal'].left, derive(s, rules).res['swarming-dispersal'].max - 1);
});

test('Собранный рой (TCE): один способ за ход; с 11 уровня перенос даёт укрытие до следующего хода', () => {
  const h = run(hero('ranger', 11, 'swarmkeeper', { items: [['longsword', 'main']] }), FIGHT).hero;
  const ac = derive(h, rules).ac;
  const r = run(h, [{ t: 'use', act: 'gathered-swarm-cover' }]).hero;
  assert.equal(derive(r, rules).ac, ac + 2);
  assert.ok(no(r, { t: 'use', act: 'gathered-swarm-bite' }));
  const next = run(r, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
  assert.equal(derive(next, rules).ac, ac);
  assert.equal(no(next, { t: 'use', act: 'gathered-swarm-bite' }), undefined);
});

test('Подкрепление фей (TCE): «Призыв духа феи» можно без концентрации, тогда на минуту', () => {
  const h = hero('ranger', 11, 'fey-wanderer');
  const creature = 'fey-spirit-fuming';
  const cast = (/** @type {any} */ opts) => run(h, [{ t: 'cast', spell: 'summon-fey', via: 'res', opts: { creature, ...opts } }]).hero;
  assert.equal(cast({}).state.conc?.id, 'summon-fey');
  const r = cast({ with: ['fey-reinforcements'] });
  assert.equal(r.state.conc ?? null, null);
  assert.equal(derive(r, rules).sum.length, 1);
  assert.equal(derive(run(r, [{ t: 'time.pass', min: 1 }]).hero, rules).sum.length, 0);
});

test('Дрейк (FTD): с 7 уровня герой устойчив к урону сущности, пока дрейк рядом', () => {
  const h = hero('ranger', 7, 'drakewarden', { picks: { 'draconic-gift-lang': ['draconic'] } });
  const r = run(h, [{ t: 'use', act: 'drake-companion', opts: { pick: { 'drake-essence-7': 'drake7-fire' } } }]).hero;
  assert.ok(derive(r, rules).defense.res.includes('fire'));
});

// ——— плут ———

test('Скрытая атака и «раз в ход»: в чужой ход снова можно (провоцированная атака)', () => {
  const h = run(hero('rogue', 5, 'thief', { items: [['shortsword', 'main']] }), [...FIGHT, { t: 'use', act: 'sneak-attack' }]).hero;
  assert.ok(no(h, { t: 'use', act: 'sneak-attack' }));
  assert.equal(no(run(h, [{ t: 'turn.end' }]).hero, { t: 'use', act: 'sneak-attack' }), undefined);
});

test('Внезапный удар (XGE): ещё одна атака бонусным действием и вторая Скрытая атака', () => {
  const h = run(hero('rogue', 17, 'scout', { items: [['shortsword', 'main']] }), [...FIGHT, { t: 'attack', with: 'shortsword' }, { t: 'use', act: 'sneak-attack' }, { t: 'use', act: 'sudden-strike' }]).hero;
  assert.ok(h.state.turn.used.bonus && h.state.turn.used.grant.n === 1);
  const r = run(h, [{ t: 'use', act: 'sudden-strike-sneak' }]);
  assert.equal(r.hero.log.find((/** @type {any} */ x) => x.id === r.out.use.rolls[0]).dice.length, 9);
  assert.ok(!act(r.hero, 'sudden-strike-sneak'));
});

test('Мастер засад (XGE): преимущество на атаки по первой цели до начала следующего хода', () => {
  const h = run(hero('rogue', 13, 'scout'), [...FIGHT, { t: 'attack', with: 'unarmed' }, { t: 'use', act: 'ambush-master', opts: { foe: 'new' } }], [15]).hero;
  assert.ok(on(h, 'ambush-master') && no(h, { t: 'use', act: 'ambush-master', opts: { foe: 'new' } }));
  assert.ok(on(run(h, [{ t: 'turn.end' }]).hero, 'ambush-master'));
  assert.ok(!on(run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero, 'ambush-master'));
});

test('Взгляд на слабость (XGE): +3к6 только цели Проницательного боя, раз в ход', () => {
  const h = run(hero('rogue', 17, 'inquisitive', { items: [['shortsword', 'main']] }), [...FIGHT, { t: 'use', act: 'insightful-fighting', opts: { foe: 'new' } }]).hero;
  const foe = h.state.act.find((/** @type {any} */ a) => a.id === 'insightful-fighting').opts.foe;
  assert.ok(offer(h, { t: 'my-hit', with: 'shortsword', foe }, 'eye-for-weakness')?.can);
  assert.ok(no(run(h, [{ t: 'use', act: 'eye-for-weakness' }]).hero, { t: 'use', act: 'eye-for-weakness' }));
});

test('Безделушки души (TCE): сначала ни одной, даёт реакция; пока есть, преимущество; Друг смерти даёт одну после отдыха', () => {
  const h = hero('rogue', 9, 'phantom');
  const left = (/** @type {any} */ x) => derive(x, rules).res['soul-trinkets'].left;
  const adv = (/** @type {any} */ x) => derive(x, rules).changes.byKey.has('adv.save-con');
  assert.equal(left(h), 0);
  assert.ok(!adv(h));
  const one = run(h, [{ t: 'use', act: 'soul-trinket' }]).hero;
  assert.equal(left(one), 1);
  assert.ok(adv(one));
  assert.equal(left(run(one, [{ t: 'rest.long' }]).hero), 1, 'отдых их не прибавляет и не убирает');
  const zero = run(one, [{ t: 'use', act: 'soul-trinket-question' }]).hero;
  assert.equal(left(zero), 0);
  assert.ok(!adv(zero));
  const four = run(h, Array.from({ length: 4 }, () => ({ t: 'use', act: 'soul-trinket' }))).hero;
  assert.equal(left(four), 4);
  assert.ok(no(four, { t: 'use', act: 'soul-trinket' }), 'не больше бонуса мастерства');
  assert.equal(left(run(hero('rogue', 17, 'phantom'), [{ t: 'rest.long' }]).hero), 1);
});

test('Психическая завеса (TCE): спадает, когда нанёс урон; призванные и лечение её не трогают', () => {
  const h = run(hero('rogue', 13, 'soulknife', { items: [['shortsword', 'main']] }), [...FIGHT, { t: 'use', act: 'psychic-veil' }]).hero;
  assert.ok(on(h, 'psychic-veil'));
  assert.ok(on(run(h, [{ t: 'hp.damage', n: 3 }]).hero, 'psychic-veil'), 'полученный урон не в счёт');
  assert.ok(!on(run(h, [{ t: 'use', act: 'sneak-attack' }]).hero, 'psychic-veil'));
});

test('Раздирание разума и Самонаводящиеся удары (TCE): только Психическими клинками, обоими', () => {
  const h = run(hero('rogue', 17, 'soulknife', { items: [['shortsword', 'main']] }), FIGHT).hero;
  for (const w of ['psychic-blade', 'psychic-blade-bonus']) {
    assert.ok(offer(h, { t: 'my-hit', with: w }, 'rend-mind')?.can, w);
    assert.ok(offer(h, { t: 'miss', with: w }, 'homing-strikes'), w);
  }
  assert.ok(!offer(h, { t: 'my-hit', with: 'shortsword' }, 'rend-mind'));
});

test('Магическая засада (PHB): заклинание со спасброском, цель с помехой', () => {
  const h = hero('rogue', 9, 'arcane-trickster');
  h.build.lv.push({ cls: 'wizard', hp: 'avg', picks: { 'wizard-cantrips': ['acid-splash'] } });
  const cast = (/** @type {string} */ spell) => apply(h, { t: 'cast', spell, opts: { with: ['magical-ambush'] } }, rules, { src: () => 0 });
  assert.deepEqual(cast('acid-splash').out.cast?.alter, [{ k: 'save.dis', v: 1 }], JSON.stringify(cast('acid-splash').no));
  assert.equal(cast('mage-hand').no?.code, 'with-if', 'без спасброска не подходит');
});

// ——— чародей ———

test('Псионическое чародейство (TCE): за единицы чародейства материальный компонент не нужен', () => {
  const h = hero('sorcerer', 7, 'aberrant-mind');
  const cast = (/** @type {any} */ more) => no(h, { t: 'cast', spell: 'summon-aberration', slot: 4, opts: { creature: 'aberrant-spirit-eyes' }, ...more });
  assert.equal(cast({})?.need?.field, 'comp');
  assert.equal(cast({ via: 'alt' }), undefined);
});

test('Крылья Божественной души и Мрачная форма (XGE) кончаются у недееспособного', () => {
  for (const [n, sub, id] of /** @type {[number, string, string][]} */ ([[14, 'divine-soul', 'otherworldly-wings'], [18, 'shadow-magic', 'umbral-form']])) {
    const h = run(hero('sorcerer', n, sub), [{ t: 'use', act: id }]).hero;
    assert.ok(on(h, id));
    assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, id));
  }
});

test('Душа ветра (XGE): пока другие летят, своя скорость полёта 30', () => {
  const h = hero('sorcerer', 18, 'storm-sorcery');
  assert.equal(derive(h, rules).speed.fly, 60);
  assert.equal(derive(run(h, [{ t: 'use', act: 'wind-soul' }]).hero, rules).speed.fly, 30);
});

test('Лунное усиление (DSotDQ): преимущество полнолуния только в своём свете', () => {
  const h = hero('sorcerer', 14, 'lunar-sorcery');
  h.state.modes = { 'lunar-phase': 'full' };
  const adv = (/** @type {any} */ x) => derive(x, rules).changes.byKey.has('adv.skill-perception');
  assert.ok(!adv(h));
  assert.ok(adv(run(h, [{ t: 'use', act: 'lunar-empowerment-light' }]).hero));
});

// ——— колдун ———

test('Туманный побег (PHB): невидимость до начала хода, своей атаки или заклинания', () => {
  const h = run(hero('warlock', 6, 'archfey', { items: [['dagger', 'main']] }), [{ t: 'fight.start' }, { t: 'use', act: 'misty-escape' }]).hero;
  assert.ok(derive(h, rules).cond.includes('invisible'));
  const own = run(hero('warlock', 6, 'archfey', { items: [['dagger', 'main']] }), [...FIGHT, { t: 'use', act: 'misty-escape' }, { t: 'attack', with: 'dagger' }], [10]).hero;
  assert.ok(!on(own, 'misty-escape'));
});

test('Палящее возмездие (XGE) и Вызов смерти (SCAG): работают при 0 хитов', () => {
  for (const [n, sub, id, hp] of /** @type {[number, string, string, (sh: any) => number][]} */ ([
    [14, 'celestial', 'searing-vengeance', (sh) => Math.floor(sh.hp.max / 2)], [6, 'undying', 'defy-death', (sh) => 1 + sh.mod.con]])) {
    const h = hero('warlock', n, sub);
    h.state.hp.cur = 5;
    const down = run(h, [{ t: 'hp.damage', n: 5 }]).hero;
    const up = run(down, [{ t: 'use', act: id }]).hero;
    assert.equal(up.state.hp.cur, hp(derive(h, rules)), id);
    assert.ok(!derive(up, rules).cond.includes('unconscious'), id);
  }
});

test('Некротическая оболочка (VRGR): вместо 0 хитов один, и степень истощения', () => {
  const h = hero('warlock', 10, 'undead');
  h.state.hp.cur = 5;
  const up = run(h, [{ t: 'hp.damage', n: 5 }, { t: 'use', act: 'necrotic-husk' }]).hero;
  assert.equal(up.state.hp.cur, 1);
  assert.equal(up.state.exh, 1);
});

test('Воин проклятий (XGE): Харизма к оружию без «двуручного»; двуручным только с Договором клинка', () => {
  const o = { score: { str: 8, dex: 10, cha: 18 }, items: [['longsword', 'main'], ['greatsword'], ['hand-crossbow']] };
  const ab = (/** @type {any} */ h) => Object.fromEntries(derive(h, rules).attacks.filter((/** @type {any} */ a) => a.kind === 'weapon').map((/** @type {any} */ a) => [a.with, a.ab]));
  assert.deepEqual(ab(hero('warlock', 3, 'hexblade', o)), { longsword: 'spell', greatsword: 'str', 'hand-crossbow': 'spell' });
  assert.equal(ab(hero('warlock', 3, 'hexblade', { ...o, picks: { 'pact-boon': 'pact-of-the-blade' } })).greatsword, 'spell');
});

test('Проклятие Ведьмовского клинка (XGE): кончается у недееспособного; с 14 уровня переходит с умершей цели', () => {
  const curse = [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }, { t: 'use', act: 'hexblades-curse', opts: { foe: 'f1' } }];
  const h = run(hero('warlock', 14, 'hexblade'), curse).hero;
  assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, 'hexblades-curse'));
  assert.ok(no(h, { t: 'mark.move', id: 'hexblades-curse', foe: 'f2' }), 'пока цель жива, не переносится');
  const moved = run(h, [{ t: 'foe.down', foe: 'f1' }, { t: 'mark.move', id: 'hexblades-curse', foe: 'f2' }]).hero;
  assert.equal(moved.state.act.find((/** @type {any} */ a) => a.id === 'hexblades-curse').opts.foe, 'f2');
  const low = run(hero('warlock', 13, 'hexblade'), [...curse, { t: 'foe.down', foe: 'f1' }]).hero;
  assert.equal(no(low, { t: 'mark.move', id: 'hexblades-curse', foe: 'f2' })?.code, 'no-move');
});

test('Хватающие щупальца (TCE) и Фокусированный вызов (PHB): урон не прерывает концентрацию на своём заклинании', () => {
  const keep = (/** @type {any} */ h, /** @type {string} */ spell) => {
    h.state.conc = { id: spell };
    return !!run(h, [{ t: 'hp.damage', n: 4 }], [1]).hero.state.conc;
  };
  assert.ok(keep(hero('warlock', 10, 'fathomless'), 'evards-black-tentacles'));
  assert.ok(!keep(hero('warlock', 10, 'fathomless'), 'hex'));
  assert.ok(keep(hero('wizard', 10, 'school-of-conjuration'), 'web'));
  assert.ok(!keep(hero('wizard', 10, 'school-of-conjuration'), 'haste'));
  const thp = run(hero('warlock', 10, 'fathomless'), [{ t: 'use', act: 'grasping-tentacles' }]).hero;
  assert.equal(thp.state.hp.temp, 10);
});

// ——— волшебник ———

test('Безопасное перемещение (PHB): возвращается после заклинания вызова 1 круга и выше', () => {
  const h = hero('wizard', 6, 'school-of-conjuration');
  h.state.book = { wizard: ['fog-cloud', 'shield'] };
  h.state.prep = { wizard: ['fog-cloud', 'shield'] };
  const used = run(h, [{ t: 'use', act: 'benign-transposition' }]).hero;
  assert.ok(no(used, { t: 'use', act: 'benign-transposition' }));
  assert.ok(no(run(used, [{ t: 'cast', spell: 'shield', slot: 1 }]).hero, { t: 'use', act: 'benign-transposition' }), 'ограждение не возвращает');
  assert.equal(no(run(used, [{ t: 'cast', spell: 'fog-cloud', slot: 1 }]).hero, { t: 'use', act: 'benign-transposition' }), undefined);
});

test('Эксперт прорицания (PHB): ячейка ниже круга прорицания и не выше 5', () => {
  const h = hero('wizard', 13, 'school-of-divination');
  h.state.slots = { ...(h.state.slots || {}), used: { 1: 1, 2: 1, 6: 1 } };
  const o = offer(h, { t: 'cast', spell: 'detect-thoughts', slot: 2 }, 'expert-divination');
  assert.deepEqual(o?.need?.from, [1]);
  assert.ok(!offer(h, { t: 'cast', spell: 'detect-magic', slot: 1 }, 'expert-divination'), 'с 2 круга');
  assert.equal(no(h, { t: 'use', act: 'expert-divination', opts: { lvl: 7, slot: 6 } })?.code, 'bad');
  assert.equal(run(h, [{ t: 'use', act: 'expert-divination', opts: { lvl: 2, slot: 1 } }]).hero.state.slots.used[1], undefined);
});

test('Знамение (PHB): в бою раз в ход', () => {
  const h = run(hero('wizard', 14, 'school-of-divination'), [{ t: 'use', act: 'portent-roll' }, ...FIGHT], [7, 7, 7]).hero;
  const one = run(h, [{ t: 'use', act: 'portent-self', opts: { v: 7 } }, { t: 'roll.check', ab: 'str' }]).hero;
  assert.equal(no(one, { t: 'use', act: 'portent', opts: { v: 7 } })?.code, 'once');
  assert.equal(no(run(one, [{ t: 'turn.end' }]).hero, { t: 'use', act: 'portent', opts: { v: 7 } }), undefined);
});

test('Третий глаз (PHB): одно на выбор', () => {
  const h = hero('wizard', 10, 'school-of-divination');
  h.build.race = 'human';
  delete h.build.sub;
  assert.equal(no(h, { t: 'use', act: 'the-third-eye' })?.need?.field, 'way');
  const see = (/** @type {string} */ way) => derive(run(h, [{ t: 'use', act: 'the-third-eye', opts: { way } }]).hero, rules).senses?.darkvision ?? 0;
  assert.equal(see('dark'), 60);
  assert.equal(see('read'), 0);
});

test('Всплеск мощи (XGE): сначала пусто, после долгого отдыха ровно один, Контрзаклинание прибавляет', () => {
  const left = (/** @type {any} */ h) => derive(h, rules).res['power-surge'].left;
  const h = hero('wizard', 6, 'war-magic', { score: { int: 16 } });
  assert.equal(left(h), 0);
  const store = { t: 'use', act: 'power-surge-store' };
  const three = run(h, [store, store, store]).hero;
  assert.equal(left(three), 3);
  assert.ok(no(three, store), 'не больше Интеллекта');
  assert.equal(left(run(three, [{ t: 'rest.long' }]).hero), 1);
});

test('Магическое отражение (XGE): +4 к проваленному спасброску', () => {
  const h = hero('wizard', 2, 'war-magic');
  const r = run(h, [{ t: 'roll.save', ab: 'str', dc: 15 }], [5]);
  const e = r.hero.log.at(-1);
  const after = run(r.hero, [{ t: 'use', act: 'arcane-deflection-save', opts: { roll: e.id } }]).hero.log.find((/** @type {any} */ x) => x.id === e.id);
  assert.equal(after.total, e.total + 4);
});

test('Вероятное будущее (EGW): степень истощения сразу', () => {
  assert.equal(run(hero('wizard', 14, 'chronurgy-magic'), [{ t: 'use', act: 'convergent-future' }]).hero.state.exh, 1);
});

test('Горизонт событий (EGW): при включении никого не жжёт, враг в начале хода; Управление тяжестью: легче или тяжелее', () => {
  const h = hero('wizard', 14, 'graviturgy-magic');
  const r = run(h, [{ t: 'use', act: 'event-horizon' }]);
  assert.ok(!r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg'));
  assert.equal(act(r.hero, 'event-horizon-pull')?.save.half, true);
  const fast = run(h, [{ t: 'use', act: 'adjust-density', opts: { self: true, way: 'light' } }]).hero;
  assert.equal(derive(fast, rules).speed.walk, derive(h, rules).speed.walk + 10);
});

test('Песнь клинка (TCE) кончается у недееспособного', () => {
  const h = run(hero('wizard', 2, 'bladesinging'), [{ t: 'use', act: 'bladesong' }]).hero;
  assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, 'bladesong'));
});

// ——— изобретатель ———

test('Боевая готовность и Магическая встряска (TCE): волшебным оружием; встряска раз в ход на урон и лечение', () => {
  const o = { score: { str: 8, int: 18 }, items: [['longsword', 'main']] };
  const h = hero('artificer', 9, 'battle-smith', o);
  const row = (/** @type {any} */ x) => derive(x, rules).attacks.find((/** @type {any} */ a) => a.uid === 'w0');
  assert.equal(row(h).ab, 'str');
  assert.ok(!offer(h, { t: 'my-hit', with: 'longsword' }, 'arcane-jolt-harm'));
  const m = structuredClone(h);
  m.state.act = [{ id: 'magic-weapon', src: 'spell', left: '1 h', opts: { uid: 'w0' } }];
  assert.equal(row(m).ab, 'spell');
  const f = run(m, FIGHT).hero;
  assert.ok(offer(f, { t: 'my-hit', with: 'longsword' }, 'arcane-jolt-harm')?.can);
  const one = run(f, [{ t: 'attack', with: 'w0' }, { t: 'use', act: 'arcane-jolt-harm' }], [15]).hero;
  assert.equal(no(one, { t: 'use', act: 'arcane-jolt-heal', opts: { self: true } })?.code, 'once');
});

test('Химическое мастерство (TCE): Высшее восстановление и Исцеление без материальных компонентов', () => {
  const h = hero('artificer', 15, 'alchemist');
  assert.equal(no(h, { t: 'cast', spell: 'greater-restoration', via: 'res', opts: { self: true } }), undefined);
});

test('Метатель молний (TCE): лишний разряд только им и раз в ход', () => {
  const h = hero('artificer', 3, 'armorer', { items: [['dagger', 'main'], ['chain-mail', 'armor']] });
  h.state.modes = { 'armor-model': 'infiltrator' };
  const f = run(h, [{ t: 'use', act: 'arcane-armor' }, ...FIGHT]).hero;
  assert.ok(offer(f, { t: 'my-hit', with: 'lightning-launcher' }, 'lightning-launcher-extra')?.can);
  assert.ok(!offer(f, { t: 'my-hit', with: 'dagger' }, 'lightning-launcher-extra'));
  assert.equal(no(run(f, [{ t: 'use', act: 'lightning-launcher-extra' }]).hero, { t: 'use', act: 'lightning-launcher-extra' })?.code, 'once');
});

test('Надёжный призыв (PHB): призванное заклинанием вызова с 30 временными хитами', () => {
  const h = hero('wizard', 14, 'school-of-conjuration');
  h.state.book = { wizard: ['find-familiar'] };
  h.state.prep = { wizard: ['find-familiar'] };
  const r = run(h, [{ t: 'cast', spell: 'find-familiar', slot: 1, opts: { creature: 'owl', comp: 'gm', as: 'fey' } }]);
  assert.equal(r.hero.state.sum[0].hp.temp, 30);
});

test('Взрывоопасная пушка (TCE): +1к8 только к урону; временные хиты защитника не растут', () => {
  const h = run(hero('artificer', 9, 'artillerist'), [{ t: 'use', act: 'eldritch-cannon', opts: { pick: { 'cannon-kind': 'cannon-force-ballista' } } }]).hero;
  assert.match(String(act(h, 'cannon-protector').thp), /^1d8/);
  assert.match(String(act(h, 'cannon-force-ballista').dmg[0].d), /^\(?3\)?d8/);
});

// ——— заклинания «Сокровищницы драконов Физбана» (сверка 2026-12-24) ———

/** Чародей 13 уровня с заклинаниями FTD. */
const ftdMage = () => {
  const h = hero('sorcerer', 13, 'wild-magic', { picks: { 'sorcerer-spells': ['fizbans-platinum-shield', 'summon-draconic-spirit', 'nathairs-mischief'] } });
  return run(h, FIGHT).hero;
};

test('Платиновый щит (FTD): на себе и от другого — укрытие, пять сопротивлений, увёртливость', () => {
  const h = ftdMage();
  const was = derive(h, rules);
  const self = run(h, [{ t: 'cast', spell: 'fizbans-platinum-shield', slot: 6, opts: { self: true, comp: 'gm' } }]).hero;
  const other = run(h, [{ t: 'eff.add', spell: 'fizbans-platinum-shield' }]).hero;
  for (const x of [self, other]) {
    const s = derive(x, rules);
    assert.equal(s.ac, was.ac + 2);
    assert.equal(s.saves.dex.v, was.saves.dex.v + 2);
    for (const t of ['acid', 'cold', 'fire', 'elec', 'poi']) assert.ok(s.defense.res.includes(t), t);
    assert.equal(run(x, [{ t: 'hp.damage', n: 20, dex: 'ok' }]).out.taken || 0, 0);
    assert.equal(run(x, [{ t: 'hp.damage', n: 20, dex: 'fail' }]).out.taken, 10);
  }
});

test('Призыв духа дракона (FTD): выбранное сопротивление духа — и у хозяина, пока дух рядом', () => {
  const r = run(ftdMage(), [{ t: 'cast', spell: 'summon-draconic-spirit', slot: 5, opts: { comp: 'gm', pick: { 'spirit-family': 'gem', 'spirit-share': 'force' } } }]).hero;
  assert.ok(derive(r, rules).defense.res.includes('force'));
  assert.ok(!derive(run(r, [{ t: 'conc.drop' }]).hero, rules).defense.res.includes('force'));
});

test('Колдовское озорство (FTD): к4 бросается в листе, раз в ход', () => {
  const r = run(ftdMage(), [{ t: 'cast', spell: 'nathairs-mischief', slot: 2 }, { t: 'use', act: 'nathairs-mischief-surge' }]);
  assert.equal(r.out.use.rolls.length, 1);
  assert.ok(no(r.hero, { t: 'use', act: 'nathairs-mischief-surge' }));
});
