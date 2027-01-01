// Умения классов по книгам (сверка 2026-12-24, часть 3 очереди): к чему умение, когда, сколько раз и как сочетается с другими.
// Ожидания выписаны руками из английских изданий (PHB 2014, TCE, Sage Advice Compendium), а не из данных приложения.
// Таблицы классов (уровни, колонки) проверяют свои тесты: barbarian.test.js, bard.test.js и так далее.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { explainRoll } from '../../engine/ui/roll-explain.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/**
 * Герой из классов по порядку: hero(['ranger', 5], ['rogue', 1]). Невзятые выборы умениям ниже не мешают.
 * @param {Array<[string, number]>} classes @param {{score?: any, picks?: Record<string, any>, items?: any[], sub?: Record<string, string>}} [o]
 *   picks — ответы по id выбора; items — вещи [id, где]
 */
function hero(classes, o = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.base = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.house.opt.multi = true;
  h.build.lv = classes.flatMap(([cls, n]) => Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} })));
  h.build.lv[0].hp = 'max';
  const ids = Object.keys(o.picks || {});
  const due = heroPlan(h, rules);
  due.slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => { for (const d of q) if (ids.includes(d.id)) h.build.lv[i].picks[d.id] = o.picks?.[d.id]; });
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
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const due = (/** @type {any} */ h, /** @type {string} */ id) => heroPlan(h, rules).flat().filter((/** @type {any} */ d) => d.id === id).reduce((/** @type {number} */ s, /** @type {any} */ d) => s + d.n, 0);

// ——— варвар ———

test('Неукротимая мощь (PHB, варвар 18): итог проверки Силы не меньше значения Силы', () => {
  const h = hero([['barbarian', 18]], { score: { str: 20 } });
  const low = run(h, [{ t: 'roll.check', ab: 'str' }], [2]).hero.log.at(-1);
  assert.equal(low.total, 20);
  assert.ok(explainRoll(low).some((l) => /берётся 20/.test(l)), 'объяснено под броском');
  assert.equal(run(h, [{ t: 'roll.check', ab: 'str', skill: 'athletics' }], [3]).hero.log.at(-1).total, 20, 'Атлетика — проверка Силы');
  assert.equal(run(h, [{ t: 'roll.check', ab: 'str' }], [18]).hero.log.at(-1).total, 23, 'больше — берётся бросок');
  assert.equal(run(h, [{ t: 'roll.save', ab: 'str' }], [2]).hero.log.at(-1).total, 2 + 5 + 6, 'спасброскам не помогает');
  assert.equal(run(hero([['barbarian', 17]], { score: { str: 20 } }), [{ t: 'roll.check', ab: 'str' }], [2]).hero.log.at(-1).total, 7, 'до 18 уровня нет');
});

test('Ярость кончается без сознания, хоть бы и от сна; в сознании — нет', () => {
  const on = run(hero([['barbarian', 15]]), [...FIGHT, { t: 'use', act: 'rage' }]).hero;
  const has = (/** @type {any} */ h) => (h.state.act || []).some((/** @type {any} */ a) => a.id === 'rage');
  assert.ok(has(on));
  assert.ok(has(run(on, [{ t: 'cond.on', id: 'poisoned' }]).hero));
  assert.ok(!has(run(on, [{ t: 'cond.on', id: 'unconscious' }]).hero));
});

test('Защита без доспехов второй раз не даётся (PHB гл. 6): остаётся от первого класса', () => {
  const score = { dex: 14, con: 12, wis: 18 };
  const bm = derive(hero([['barbarian', 1], ['monk', 1]], { score }), rules);
  assert.equal(bm.ac, 10 + 2 + bm.mod.con, 'варвар, потом монах: Телосложение');
  const mb = derive(hero([['monk', 1], ['barbarian', 1]], { score: { dex: 14, con: 18, wis: 12 } }), rules);
  assert.equal(mb.ac, 10 + 2 + mb.mod.wis, 'монах, потом варвар: Мудрость');
});

// ——— бард ———

test('инструменты вторым классом (PHB гл. 6, TCE): бард 1 вместо 3, монах и изобретатель 0', () => {
  for (const [cls, id, first, later] of /** @type {Array<[string, string, number, number]>} */ ([['bard', 'bard-instruments-pick', 3, 1], ['monk', 'monk-tool-pick', 1, 0], ['artificer', 'artificer-artisan-tool', 1, 0]])) {
    assert.equal(due(hero([[cls, 2]]), id), first, `${cls} первым`);
    assert.equal(due(hero([['fighter', 1], [cls, 2]]), id), later, `${cls} вторым`);
  }
});

test('Контрочарование (PHB): кончается, если бард недееспособен', () => {
  const h = run(hero([['bard', 6]]), [...FIGHT, { t: 'use', act: 'countercharm' }]).hero;
  assert.ok(h.state.act.some((/** @type {any} */ a) => a.id === 'countercharm'));
  assert.ok(!(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero.state.act || []).some((/** @type {any} */ a) => a.id === 'countercharm'));
});

test('Песнь отдыха (PHB): лечит и самого барда, кость по таблице', () => {
  for (const [lvl, d] of [[2, 6], [9, 8], [13, 10], [17, 12]]) {
    const h = hero([['bard', lvl]]);
    h.state.hp.cur = 1;
    h.state.rest = { k: 'short', hd: 1 };
    assert.equal(run(h, [{ t: 'use', act: 'song-of-rest', opts: { self: true } }], [d]).hero.state.hp.cur, 1 + d, `${lvl} уровень`);
  }
});

// ——— жрец ———

test('Божественное вмешательство (PHB): к100 с 10 уровня, с 20 уровня без броска', () => {
  const ten = hero([['cleric', 10]]);
  assert.equal(act(ten, 'divine-intervention').roll, '1d100');
  assert.ok(!act(ten, 'divine-intervention-sure'));
  const top = hero([['cleric', 20]]);
  assert.ok(!act(top, 'divine-intervention'));
  assert.equal(run(top, [{ t: 'use', act: 'divine-intervention-sure' }]).hero.log?.length ?? 0, 0, 'броска нет');
});

test('Благословенные удары (TCE): урон заговором или оружием, раз до начала следующего своего хода', () => {
  const life = (/** @type {number} */ n) => {
    const h = hero([['cleric', n]], { items: [['mace', 'main']] });
    h.build.lv[0].sub = 'life-domain';
    h.build.lv[7].picks['life-strike-pick'] = 'life-blessed-strikes';
    h.build.lv[0].picks['cleric-cantrips'] = ['sacred-flame'];
    return h;
  };
  const h = run(life(8), FIGHT).hero;
  assert.ok(offer(h, { t: 'my-hit', with: 'mace' }, 'life-blessed-strikes')?.can, 'булава');
  const flame = run(h, [{ t: 'cast', spell: 'sacred-flame' }], [4, 4]);
  const ev = { t: 'my-dmg', spell: 'sacred-flame', rolls: flame.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').map((/** @type {any} */ e) => e.id) };
  const o = offer(flame.hero, ev, 'life-blessed-strikes-cantrip') || offer(flame.hero, { t: 'cast', spell: 'sacred-flame' }, 'life-blessed-strikes-cantrip');
  assert.ok(o?.can, 'Священное пламя: спасбросок, но урон заговором');
  assert.ok(!offer(flame.hero, { t: 'cast', spell: 'guiding-bolt', slot: 1 }, 'life-blessed-strikes-cantrip'), 'не заклинание с кругом');
  const used = run(h, [{ t: 'attack', with: 'mace', mode: 'dmg', add: [{ act: 'life-blessed-strikes' }] }], [3, 5]).hero;
  assert.equal(offer(used, { t: 'my-hit', with: 'mace' }, 'life-blessed-strikes')?.can, false, 'второй раз нельзя');
  const next = run(used, [{ t: 'turn.end' }]).hero;
  assert.equal(offer(next, { t: 'my-hit', with: 'mace' }, 'life-blessed-strikes')?.can, false, 'в чужой ход ещё нет');
  assert.ok(offer(run(next, [{ t: 'turn.start' }]).hero, { t: 'my-hit', with: 'mace' }, 'life-blessed-strikes')?.can);
});

// ——— воин ———

test('Дуэлянт (PHB): +2 только этому оружию, не кулаку', () => {
  const dmg = (/** @type {any} */ h, /** @type {string} */ w) => derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === w).dmg;
  const items = /** @type {any[]} */ ([['longsword', 'main'], ['shield', 'shield']]);
  const plain = hero([['fighter', 1]], { items });
  const duel = hero([['fighter', 1]], { items });
  /** @type {any} */
  const style = heroPlan(duel, rules).flat().find((/** @type {any} */ d) => d.from.grp === 'fighting-style');
  duel.build.lv[0].picks[style.id] = 'dueling';
  assert.equal(dmg(duel, 'longsword'), dmg(plain, 'longsword').replace(/\d+$/, (/** @type {string} */ x) => String(Number(x) + 2)));
  assert.equal(dmg(duel, 'unarmed'), dmg(plain, 'unarmed'));
});

// ——— паладин ———

test('Божественная кара и Улучшенная (PHB, Sage Advice): рукопашное оружие, безоружный удар — нет', () => {
  const h = hero([['paladin', 11]], { items: [['longsword', 'main'], ['longbow']] });
  for (const id of ['divine-smite', 'divine-smite-undead', 'improved-divine-smite']) {
    assert.ok(offer(h, { t: 'my-hit', with: 'longsword' }, id), `${id}: мечом`);
    assert.ok(!offer(h, { t: 'my-hit', with: 'unarmed' }, id), `${id}: кулаком`);
    assert.ok(!offer(h, { t: 'my-hit', with: 'longbow' }, id), `${id}: луком`);
  }
  assert.equal(run(h, [{ t: 'attack', with: 'unarmed', mode: 'dmg' }]).out.adds, undefined, 'сама к кулаку не прибавляется');
});

test('Наложение рук (PHB): болезнь или яд — по 5 из запаса', () => {
  const h = hero([['paladin', 4]]);
  assert.deepEqual(no(h, { t: 'use', act: 'lay-on-hands-cure', opts: { self: true } })?.need?.from, [5, 10, 15, 20]);
  assert.ok(no(h, { t: 'use', act: 'lay-on-hands-cure', opts: { self: true, n: 7 } }));
  assert.equal(run(h, [{ t: 'use', act: 'lay-on-hands-cure', opts: { self: true, n: 10 } }]).hero.state.res['lay-on-hands'], 10);
});

// ——— следопыт ———

test('Предпочтительный противник (TCE): кость урона раз в свой ход, вместе с ходом отметки', () => {
  let h = hero([['ranger', 5]], { items: [['longsword', 'main']], picks: { 'ranger-favored-enemy-pick': 'favored-foe' } });
  h = run(h, [...FIGHT, { t: 'foe.add', n: 'Огр' }]).hero;
  const foe = h.state.foes[0].id;
  const hit = (/** @type {string} */ id) => ({ t: 'attack', with: 'longsword', mode: 'dmg', foe, add: [{ act: id }] });
  const marked = run(h, [hit('favored-foe')], [5, 3]).hero;
  assert.notEqual(offer(marked, { t: 'my-hit', with: 'longsword', foe }, 'favored-foe-hit')?.can, true, 'второй атакой того же хода — уже нет');
  const next = run(marked, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
  assert.ok(offer(next, { t: 'my-hit', with: 'longsword', foe }, 'favored-foe-hit')?.can);
  assert.equal(run(next, [hit('favored-foe-hit')], [5, 3]).hero.state.res['favored-foe'], 1, 'использование тратит только отметка');
});

test('Неутомимый (TCE, 10 уровень): короткий отдых снимает ступень истощения', () => {
  const rest = (/** @type {number} */ n, /** @type {any} */ picks) => {
    const h = hero([['ranger', n]], { picks });
    h.state.exh = 2;
    return run(h, [{ t: 'rest.short' }]).hero.state.exh;
  };
  assert.equal(rest(10, { 'ranger-explorer-pick': 'deft-explorer' }), 1);
  assert.equal(rest(9, { 'ranger-explorer-pick': 'deft-explorer' }), 2);
  assert.equal(rest(10, {}), 2);
});

test('Убийца врагов (PHB, 20): раз в свой ход Мудрость к броску атаки или к урону', () => {
  const h = run(hero([['ranger', 20]], { items: [['longsword', 'main']] }), [...FIGHT, { t: 'attack', with: 'longsword' }], [10]).hero;
  const e = h.log.at(-1);
  const wis = derive(h, rules).mod.wis;
  const r = run(h, [{ t: 'use', act: 'foe-slayer', opts: { roll: e.id } }]).hero;
  assert.equal(r.log.find((/** @type {any} */ x) => x.id === e.id).total, e.total + wis);
  assert.ok(no(r, { t: 'attack', with: 'longsword', mode: 'dmg', add: [{ act: 'foe-slayer-dmg' }] }), 'и к урону в тот же ход — нет');
  const d = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [4]).out.sum.total;
  assert.equal(run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', add: [{ act: 'foe-slayer-dmg' }] }], [4]).out.sum.total, d + wis);
  assert.ok(!offer(run(h, [{ t: 'turn.end' }]).hero, { t: 'my-hit', with: 'longsword' }, 'foe-slayer-dmg'), 'не в чужой ход');
});

// ——— плут ———

test('Точное прицеливание (TCE): преимущество на одну следующую атаку, скорость 0 до конца хода', () => {
  const h = run(hero([['rogue', 3]], { items: [['shortsword', 'main']] }), [...FIGHT, { t: 'use', act: 'steady-aim' }]).hero;
  const one = run(h, [{ t: 'attack', with: 'shortsword' }], [4, 15]).hero;
  assert.equal(one.log.at(-1).adv, 1);
  assert.equal(derive(one, rules).speed.walk, 0, 'скорость ещё 0');
  one.state.turn.used = {};
  assert.equal(run(one, [{ t: 'attack', with: 'shortsword' }], [4]).hero.log.at(-1).adv, 0, 'второй атаке не помогает');
  assert.ok(derive(run(one, [{ t: 'turn.end' }]).hero, rules).speed.walk > 0);
});

// ——— колдун ———

test('воззвания: Гробница Левистуса — скорость 0; Возмездие талисмана — и когда талисман на колдуне', () => {
  const h = hero([['warlock', 5]]);
  /** @type {any} */
  const d = heroPlan(h, rules)[5].find((/** @type {any} */ x) => /invocation/.test(x.id));
  h.build.lv[4].picks[d.id] = ['tomb-of-levistus'];
  // отвечают на сам урон: временные хиты принимают его (XGE), а в конце следующего хода тают вместе со льдом (ОЩ-26)
  assert.equal(no(run(h, FIGHT).hero, { t: 'use', act: 'tomb-of-levistus' })?.code, 'in-damage');
  const t = run(h, [...FIGHT, { t: 'hp.damage', n: 30, type: 'fire', dodge: true, by: 'tomb-of-levistus' }]);
  assert.equal(derive(t.hero, rules).speed.walk, 0);
  assert.equal(t.hero.state.hp.cur, h.state.hp.cur, 'рана вся досталась льду');
  assert.equal(t.hero.state.hp.temp, 20, 'уязвимость к огню приходит со льдом, на этот урон не действует');
  const melt = run(t.hero, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'turn.end' }]).hero;
  assert.equal(melt.state.hp.temp, 0);
  assert.ok(!(melt.state.act || []).some((/** @type {any} */ a) => a.id === 'tomb-of-levistus'));
  const k = rules.acts.get('rebuke-of-the-talisman')?.a;
  assert.deepEqual([].concat(k?.when), ['hit', 'ally-hit']);
});

// ——— волшебник ———

test('Мастерство заклинателя (PHB, 18): без ячейки, только пока заклинание подготовлено', () => {
  const h = hero([['wizard', 18]]);
  h.build.lv[0].picks['wizard-spellbook'] = ['shield', 'magic-missile'];
  h.build.lv[17].picks['spell-mastery-1'] = ['magic-missile'];
  const has = (/** @type {any} */ x) => derive(x, rules).spells.some((/** @type {any} */ s) => s.id === 'magic-missile' && s.how === 'innate');
  assert.ok(!has(h));
  assert.equal(no(h, { t: 'cast', spell: 'magic-missile', via: 'free' })?.code, 'not-prepared');
  h.state.prep = { wizard: ['magic-missile'] };
  assert.ok(has(h));
  assert.equal(run(h, [{ t: 'cast', spell: 'magic-missile', via: 'free' }]).hero.state.slots?.used, undefined, 'ячейка не тратится');
});

// ——— изобретатель ———

test('Хранящий заклинания предмет (TCE, 11): без ячейки, дважды Интеллект раз до продолжительного отдыха', () => {
  const h = hero([['artificer', 11]], { score: { int: 16 }, picks: { 'spell-storing-spell': ['cure-wounds'] } });
  const s = derive(h, rules).spells.filter((/** @type {any} */ x) => x.id === 'cure-wounds');
  assert.deepEqual(s.map((/** @type {any} */ x) => x.how), ['innate'], 'ячейкой — только подготовленное');
  assert.equal(derive(h, rules).res[s[0].res].max, 6);
  const r = run(h, [{ t: 'cast', spell: 'cure-wounds', opts: { self: true } }], [4]).hero;
  assert.equal(r.state.slots?.used, undefined);
  assert.equal(derive(r, rules).res[s[0].res].left, 5);
  const c = heroPlan(h, rules)[11].find((/** @type {any} */ d) => d.id === 'spell-storing-spell');
  assert.equal(c?.from.spells.time, 'action', 'только заклинания действием');
});

test('Душа изобретения (TCE, 20): реакцией 1 хит вместо 0; второй раз в тот же круг нельзя', () => {
  const bare = hero([['artificer', 20]]);
  assert.ok(no(run(bare, [...FIGHT, { t: 'hp.damage', n: bare.state.hp.cur }]).hero, { t: 'use', act: 'soul-of-artifice' }), 'без вливаний заканчивать нечего');
  bare.build.lv[1].picks['artificer-infusions'] = ['enhanced-defense', 'homunculus-servant', 'replicate-bag-of-holding', 'replicate-alchemy-jug'];
  const h = run(bare, [{ t: 'use', act: 'infuse-replicate-bag-of-holding' }]).hero;
  const down = run(h, [...FIGHT, { t: 'hp.damage', n: h.state.hp.cur }]).hero;
  assert.ok(offer(down, { t: 'zero' }, 'soul-of-artifice')?.can);
  const up = run(down, [{ t: 'use', act: 'soul-of-artifice' }]).hero;
  assert.equal(up.state.hp.cur, 1);
  assert.deepEqual(derive(up, rules).cond, [], 'в сознании и на ногах');
  const again = run(up, [{ t: 'hp.damage', n: 1 }]).hero;
  assert.ok(no(again, { t: 'use', act: 'soul-of-artifice' }), 'реакция уже потрачена');
  // ошеломлён ещё до удара — реакций нет
  const stun = run(h, [...FIGHT, { t: 'cond.on', id: 'stunned' }, { t: 'hp.damage', n: h.state.hp.cur }]).hero;
  assert.equal(no(stun, { t: 'use', act: 'soul-of-artifice' })?.code, 'incapacitated');
});

test('Проблеск гениальности (TCE): к броску ровно модификатор Интеллекта', () => {
  const h = run(hero([['artificer', 7]], { score: { int: 18 } }), [{ t: 'roll.save', ab: 'dex' }], [8]).hero;
  const e = h.log.at(-1);
  const r = run(h, [{ t: 'use', act: 'flash-of-genius', opts: { roll: e.id } }]).hero;
  assert.equal(r.log.find((/** @type {any} */ x) => x.id === e.id).total, e.total + 4);
});
