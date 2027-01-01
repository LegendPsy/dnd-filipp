// Второй заход команды «Обещания»: где приложение считало, тратило или давало неверно. Каждая строка — своя находка (ОЩ, ПМ, ПВ).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, act, FIGHT } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { fightPlaces } from '../../engine/core/places.js';
import { actText } from '../../texts/ru/describe.js';
import { featTexts } from '../../texts/ru/features/index.js';

/** Одна команда: ответ целиком, отказ — ошибка. @param {any} h @param {any} cmd @param {number[]} [vals] @returns {any} */
function go(h, cmd, vals = []) {
  let i = 0;
  const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }));
  assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || cmd.with || ''}: ${r.no?.n}`);
  return r;
}
/** Отказ. @param {any} h @param {any} cmd @returns {any} */
const no = (h, cmd) => /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 })).no;
/** Друид в теле существа. @param {string} id @returns {any} */
function beast(id) {
  const h = hero('druid', 18, 'circle-of-the-moon');
  h.state.form = { id, via: 'wild-shape', hp: { cur: D({ ...h, state: { ...h.state, form: { id, via: 'wild-shape', hp: { cur: 1, temp: 0 } } } }).form.hp.max, temp: 0 } };
  return h;
}
const withSum = (/** @type {string} */ id, /** @type {any} */ more = {}) => {
  const h = hero('wizard', 20, 'school-of-evocation');
  h.state.sum = [{ uid: 's1', id, via: 'conjure-animals', slot: 5, cls: 'wizard', hp: { cur: 26 }, turn: 'own-init', order: 'none', ...more }];
  return h;
};

// ——— облик и призванный: одно существо, один удар (ОЩ-93, 94, 95, 96, 99, 109) ———

test('паук в облике: яд отдельно от укуса, спасбросок назван, на крите яд не удваивается (ОЩ-93)', () => {
  const r = go(beast('giant-spider'), { t: 'attack', with: 'giant-spider-bite', mode: 'dmg' }, [6, 3, 4]);
  assert.deepEqual([r.out.sum.total, r.out.sum.by], [9, { pierce: 9 }]);
  assert.deepEqual([r.out.apart.total, r.out.apart.by, Object.values(r.out.apart.late)], [7, { poi: 7 }, ['half']]);
  assert.deepEqual([r.out.strike.save, r.out.strike.dc, r.out.strike.half], ['con', 11, true]);
  const cr = go(beast('giant-spider'), { t: 'attack', with: 'giant-spider-bite', mode: 'crit' }, [6, 6, 3, 4]);
  assert.deepEqual([cr.out.sum.total, cr.out.apart.total], [15, 7]);
});

test('паутина в облике: урона нет, ошибки нет, цель опутана (ОЩ-94)', () => {
  for (const mode of ['dmg', 'crit']) {
    const r = go(beast('giant-spider'), { t: 'attack', with: 'giant-spider-web', mode });
    assert.equal(r.out.sum.total, 0);
    assert.deepEqual(r.out.strike.cond, ['restrained']);
    assert.match(r.out.strike.note, /Сл 12/);
  }
});

test('каждый удар каждого существа в облике бросается, и числа те же, что у призванного (ОЩ-93…95, 109)', () => {
  for (const x of rules.creatures.values()) {
    const atks = [...(/** @type {any} */ (x).actions || []), ...(/** @type {any} */ (x).bonus || [])].filter((/** @type {any} */ a) => a.atk && typeof a.hit === 'number');
    if (!atks.length || typeof /** @type {any} */ (x).ac !== 'number') continue;
    const h = beast(x.id);
    const rows = D(h).form.attacks;
    for (const a of atks) {
      const row = rows.find((/** @type {any} */ y) => y.with === a.id);
      if (!row) continue;
      const charge = row.charge ? { charge: true } : {};
      const mine = go(h, { t: 'attack', with: a.id, mode: 'dmg', ...charge });
      const types = a.dmg?.find((/** @type {any} */ d) => Array.isArray(d.t));
      const its = go(withSum(x.id), { t: 'summon.attack', uid: 's1', with: a.id, mode: 'dmg', ...charge, ...(types ? { type: types.t[0] } : {}) });
      assert.deepEqual(mine.out.strike, its.out.strike, a.id);
      assert.deepEqual(mine.out.charge, its.out.charge, a.id);
      assert.equal(mine.out.apart?.total, its.out.apart?.total, `${a.id}: отдельный урон`);
      const all = its.out.rolls.reduce((/** @type {number} */ n, /** @type {string} */ id) => n + its.hero.log.find((/** @type {any} */ e) => e.id === id).total, 0);
      assert.equal(mine.out.sum.total + (mine.out.apart?.total || 0), all, `${a.id}: урон`);
      if (a.save) assert.ok(mine.out.strike?.save, `${a.id}: спасбросок назван`);
    }
  }
});

test('кабан в облике: с разбега больше урона и спасбросок; у удара без натиска разбега нет (ОЩ-95)', () => {
  const h = beast('giant-boar');
  const a = go(h, { t: 'attack', with: 'giant-boar-tusk' }, [15]);
  assert.equal(a.out.attack.charge, 20);
  const r = go(a.hero, { t: 'attack', with: 'giant-boar-tusk', mode: 'dmg', charge: true }, [3, 3, 5, 5]);
  assert.equal(r.out.sum.total, 19);
  assert.deepEqual(r.out.charge, { feet: 20, save: 'str', dc: 13, cond: ['prone'] });
  assert.ok(no(beast('giant-spider'), { t: 'attack', with: 'giant-spider-bite', mode: 'dmg', charge: true }));
});

test('квазит в облике: слова действия на карточке, невидимость встаёт и кончается на атаке и с обликом (ОЩ-96)', () => {
  const h = beast('quasit');
  assert.match(act(h, 'quasit-invisible').note, /невидим/);
  const on = go(h, { t: 'use', act: 'quasit-invisible' }).hero;
  assert.ok(D(on).cond.includes('invisible'));
  assert.ok(!D(go(on, { t: 'attack', with: 'quasit-claw' }, [10]).hero).cond.includes('invisible'));
  assert.ok(!D(go(on, { t: 'form.leave' }).hero).cond.includes('invisible'));
  for (const x of rules.creatures.values()) for (const a of D(beast(x.id)).acts.filter((/** @type {any} */ y) => y.src?.kind === 'creature')) assert.ok(a.note || a.dmg || a.save || a.heal || a.summon, `${a.id}: карточке нечего сказать`);
});

test('шкура чудовища в облике: свои виды урона и чем пробивается (ОЩ-99)', () => {
  const x = beast('xorn');
  const left = (/** @type {any} */ h, /** @type {any} */ cmd) => h.state.form.hp.cur - go(h, { t: 'hp.damage', ...cmd }).hero.state.form.hp.cur;
  assert.equal(left(x, { n: 20, type: 'blunt' }), 20);
  assert.equal(no(x, { t: 'hp.damage', n: 20, type: 'slash' }).need.field, 'adamantine');
  assert.equal(left(x, { n: 20, type: 'slash', adamantine: false }), 10);
  const imp = beast('imp');
  assert.match(no(imp, { t: 'hp.damage', n: 4, type: 'pierce' }).n, /посеребр/);
  assert.deepEqual([left(imp, { n: 4, type: 'pierce', silver: true }), left(imp, { n: 4, type: 'pierce', silver: false })], [4, 2]);
});

// ——— «Устойчивость исчадия» (ОЩ-86) ———

test('«Устойчивость исчадия»: магическое и серебряное оружие её пробивает, прочий урон нет', () => {
  const h = hero('warlock', 10, 'fiend');
  h.state.modes = { 'fiendish-resilience': 'slash' };
  const max = h.state.hp.cur;
  assert.equal(no(h, { t: 'hp.damage', n: 40, type: 'slash' }).need.field, 'bane');
  assert.equal(go(h, { t: 'hp.damage', n: 40, type: 'slash', bane: true }).hero.state.hp.cur, max - 40);
  assert.equal(go(h, { t: 'hp.damage', n: 40, type: 'slash', bane: false }).hero.state.hp.cur, max - 20);
  h.state.modes = { 'fiendish-resilience': 'fire' };
  assert.equal(go(h, { t: 'hp.damage', n: 40, type: 'fire' }).hero.state.hp.cur, max - 20);
});

// ——— отдых как повод (ОЩ-83, ПМ-4) ———

test('умения «в конце отдыха»: вне отдыха и в бою отказ, после отдыха можно, бой повод забирает (ПМ-4)', () => {
  const h = hero('wizard', 7, 'school-of-evocation');
  h.state.slots = { used: { 1: 2, 2: 1 } };
  const cmd = { t: 'use', act: 'arcane-recovery', opts: { slots: [1] } };
  assert.equal(no(h, cmd).code, 'rest');
  const rested = run(h, [{ t: 'rest.short' }]);
  assert.equal(go(rested, cmd).hero.state.slots.used[1], 1);
  assert.equal(no(run(rested, FIGHT), cmd).go, 'fight.end');
  assert.equal(no(run(rested, [...FIGHT, { t: 'fight.end' }]), cmd).code, 'rest');
  assert.equal(no(run(rested, [{ t: 'time.pass', min: 60 }]), cmd).code, 'rest');
});

test('каждое дело с поводом «отдых» в бою недоступно, а подготовить вещь новому герою можно сразу (ПМ-4)', () => {
  const forge = hero('cleric', 5, 'forge-domain', { items: [['longsword', 'main']] });
  assert.notEqual(no(forge, { t: 'use', act: 'blessing-of-the-forge' })?.code, 'rest', 'новый герой');
  assert.equal(no(run(forge, FIGHT), { t: 'use', act: 'blessing-of-the-forge', opts: { weapon: 'w0' } }).code, 'rest');
  const hex = run(hero('warlock', 5, 'hexblade', { items: [['longsword', 'main']] }), FIGHT);
  assert.equal(no(hex, { t: 'use', act: 'hex-warrior', opts: { weapon: 'w0' } }).code, 'rest');
  // слова «в конце отдыха» в подсказке есть только у того, что правда его ждёт
  const wrong = [];
  for (const [id, x] of rules.acts) {
    const a = x.a;
    if (/^(когда заканчиваете|в конце|после|конец|закончили) (короткий|продолжительн|коротк)/.test(a?.note || '') && a.cost === 'free' && !a.when && id !== 'primal-companion-call') wrong.push(`${id}: «${a.note}», а повода when нет`);
  }
  assert.deepEqual(wrong, []);
});

test('Небесная стойкость приходит сама после любого отдыха, Песнь отдыха — если тратили кость хитов; второй раз за отдых нельзя (ОЩ-83)', () => {
  const w = hero('warlock', 20, 'celestial');
  assert.equal(no(w, { t: 'use', act: 'celestial-resilience' }).code, 'rest');
  for (const t of ['rest.short', 'rest.long']) {
    const r = go(w, { t });
    assert.equal(r.hero.state.hp.temp, 22, t);
    assert.equal(no(r.hero, { t: 'use', act: 'celestial-resilience' }).code, 'rest-done');
  }
  const b = hero('bard', 5, 'college-of-lore');
  b.state.hp.cur = 5;
  assert.equal(go(b, { t: 'rest.short' }).hero.state.hp.cur, 5, 'кость не тратили');
  const r = go(b, { t: 'rest.short', hd: 1 }, [4, 6]);
  assert.equal(r.hero.state.hp.cur, 5 + 4 + D(b).mod.con + 6);
  assert.equal(no(r.hero, { t: 'use', act: 'song-of-rest', opts: { self: true } }).code, 'rest-done');
  assert.ok(go(r.hero, { t: 'use', act: 'song-of-rest', opts: { self: false } }, [3]), 'спутнику — можно');
});

// ——— копия волшебной вещи (ОЩ-142) ———

test('копия вещи поверх обычной спрашивает, из чего она; с основой есть и урон, и КД (ОЩ-142)', () => {
  let n = 0;
  for (const [id, x] of rules.acts) {
    const gives = x.a?.eff?.gives, rec = gives && rules.items.get(gives);
    if (!rec?.base || !['weapon', 'armor', 'ammo'].includes(rec.base.cat)) continue;
    const way = id.startsWith('infuse-replicate-common-2-') ? 'replicate-common-2' : 'replicate-common';
    const h = hero('artificer', 20, null, { picks: { 'artificer-infusions': [way] } });
    const at = h.build.lv.find((/** @type {any} */ l) => l.picks['artificer-infusions']);
    at.picks[`${way}-item`] = id.slice('infuse-'.length);
    if (!act(h, id)) continue;
    n++;
    const cmd = { t: 'use', act: id, opts: {} };
    const q = no(h, cmd);
    if (q) { assert.equal(q.need?.field, 'base', `${id}: ${q.n}`); cmd.opts = { base: q.need.from[0] }; }
    const r = go(h, cmd).hero, it = r.bag.items.find((/** @type {any} */ y) => y.id === gives);
    assert.ok(it.base, id);
  }
  assert.ok(n > 3, `проверено ${n}`);
});

// ——— чужой урон на себя (ОЩ-81) ———

test('принять урон за другого: окно спрашивает сколько, хиты снимаются, уменьшить нельзя (ОЩ-81)', () => {
  for (const [sub, id] of [['oath-of-redemption', 'aura-of-the-guardian'], ['oath-of-the-crown', 'divine-allegiance']]) {
    const h = run(hero('paladin', 20, sub), FIGHT), hp = h.state.hp.cur;
    assert.equal(no(h, { t: 'use', act: id }).need?.field, 'n', id);
    assert.equal(go(h, { t: 'use', act: id, opts: { n: 31 } }).hero.state.hp.cur, hp - 31, id);
  }
  const raw = /** @type {any} */ (rules.acts.get('protective-bond')).a;
  assert.deepEqual(raw.takes, { ask: true, half: 'step(clvl, 1:0, 17:1)' });
  for (const [lvl, left] of [[6, 20], [17, 10]]) {
    const h = run(hero('cleric', /** @type {number} */ (lvl), 'peace-domain'), FIGHT), hp = h.state.hp.cur;
    const cmd = { t: 'use', act: 'protective-bond', opts: { n: 20, type: 'fire' } };
    assert.equal(hp - go(h, cmd).hero.state.hp.cur, left, `${lvl} уровень`);
  }
});

// ——— призванный: состояния и пассивное о хитах (ОЩ-100, 101, 102) ———

test('состояния призванного меняют числа: скорость 0, урон окаменевшему вдвое, испуг и слепота в проверках (ОЩ-100)', () => {
  const hurt = (/** @type {any} */ h, /** @type {any} */ cmd) => go(h, { t: 'summon.hurt', uid: 's1', ...cmd });
  const lion = withSum('lion', { cond: ['petrified'] });
  assert.equal(hurt(lion, { n: 10 }).out.taken, 5);
  assert.equal(hurt(lion, { n: 10, type: 'fire' }).out.taken, 5);
  assert.equal(no(lion, { t: 'summon.attack', uid: 's1', with: 'lion-bite' }).code, 'incapacitated');
  for (const k of ['grappled', 'restrained', 'petrified', 'stunned']) assert.deepEqual(D(withSum('lion', { cond: [k] })).sum[0].speed, { walk: 0 }, k);
  const check = (/** @type {string} */ cond, /** @type {any} */ more) => go(withSum('lion', { cond: [cond] }), { t: 'summon.check', uid: 's1', ...more }, [9, 3]);
  assert.equal(check('frightened', { ab: 'str' }).hero.log[0].adv, -1);
  assert.equal(no(withSum('lion', { cond: ['blinded'] }), { t: 'summon.check', uid: 's1', skill: 'perception' }).need.field, 'sense');
  assert.equal(check('blinded', { skill: 'perception', sense: 'sight' }).out.check.auto, 'blinded');
  assert.equal(check('blinded', { skill: 'perception', sense: 'other' }).out.check.auto, undefined);
});

test('призрачный скакун тает от любого урона, голем лечится своей стихией, рой не лечится, у зомби спрашивают о крите (ОЩ-101, 102)', () => {
  const steed = go(hero('wizard', 9, 'school-of-evocation'), { t: 'time.pass', min: 1 }).hero;
  steed.state.sum = [{ uid: 's1', id: 'phantom-steed', via: 'phantom-steed', slot: 3, cls: 'wizard', kind: 'steed', hp: { cur: 13 } }];
  const gone = go(steed, { t: 'summon.hurt', uid: 's1', n: 1 });
  assert.equal(gone.hero.state.sum, undefined);
  assert.equal(gone.out.frail, true);
  for (const [id, type, k] of [['iron-golem', 'fire', 1], ['clay-golem', 'acid', 1], ['flesh-golem', 'elec', 1], ['giant-strider', 'fire', 0.5]]) {
    const r = go(withSum(/** @type {string} */ (id), { hp: { cur: 3 } }), { t: 'summon.hurt', uid: 's1', n: 10, type });
    assert.equal(r.hero.state.sum[0].hp.cur, 3 + 10 * /** @type {number} */ (k), String(id));
  }
  // каждый рой и каждый, кто поглощает стихию, по словам способности — по данным
  for (const x of /** @type {any[]} */ ([...rules.creatures.values()])) for (const t of x.traits || []) {
    if (/а лечит на/.test(t.note || '')) assert.ok(t.prop?.absorb, t.id);
    if (/^не лечится|; не лечится|не восстанавливает хит/.test(t.note || '')) assert.ok(t.prop?.noHeal, t.id);
  }
  assert.equal(no(withSum('swarm-of-bats', { hp: { cur: 3 } }), { t: 'summon.heal', uid: 's1', n: 5 }).code, 'no-heal');
  const z = withSum('zombie', { hp: { cur: 5 } });
  assert.equal(no(z, { t: 'summon.hurt', uid: 's1', n: 9 }).need.field, 'crit');
  assert.equal(go(z, { t: 'summon.hurt', uid: 's1', n: 9, crit: true }).hero.state.sum, undefined);
  assert.equal(go(z, { t: 'summon.hurt', uid: 's1', n: 9, crit: false }, [20]).hero.state.sum[0].hp.cur, 1);
});

// ——— броски и дары рас (ОЩ-57, 58, 61, 63) ———

test('«Пламя Флегетоса»: единицы урона огнём перебрасываются один раз, другой урон — нет (ОЩ-57)', () => {
  const h = hero('wizard', 9, 'school-of-evocation');
  h.build.race = 'tiefling'; delete h.build.sub;
  h.build.lv[3].picks = { ...h.build.lv[3].picks, asi: { feat: 'flames-of-phlegethos', ab: { int: 1 } } };
  const dmg = (/** @type {string} */ spell, /** @type {number[]} */ vals) => go(h, { t: 'cast', spell, via: 'slot', slot: 3, opts: { mode: 'dmg' } }, vals).hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').at(-1);
  h.build.lv[4].picks = { ...h.build.lv[4].picks, 'wizard-spells': ['fireball', 'lightning-bolt'] };
  h.state.prep = { wizard: ['fireball', 'lightning-bolt'] };
  const fire = dmg('fireball', [1, 1, 3, 3, 3, 3, 3, 3, 5, 1]);
  assert.equal(fire.total, 6 * 3 + 5 + 1);
  assert.equal(dmg('lightning-bolt', [1, 1, 3, 3, 3, 3, 3, 3, 5, 1]).total, 20);
});

test('дуэргар: «Увеличение» без вопросов ложится на себя (ОЩ-58)', () => {
  const h = hero('wizard', 9, 'school-of-evocation');
  h.build.sub = 'duergar';
  const cmd = { t: 'cast', spell: 'enlarge-reduce', via: 'res' };
  const r = go(h, cmd);
  assert.deepEqual(r.hero.state.act[0].opts, { way: 'enlarge', self: true });
  assert.deepEqual(cmd, { t: 'cast', spell: 'enlarge-reduce', via: 'res' }, 'команда не тронута');
});

test('«Знание камня»: История о кладке с двойным бонусом мастерства, владеете навыком или нет (ОЩ-61)', () => {
  const roll = (/** @type {any} */ h, /** @type {any} */ yes) => go(h, { t: 'roll.check', ab: 'int', skill: 'history', ...(yes ? { yes: ['target:stonework'] } : {}) }, [10]).hero.log[0].mod;
  const h = hero('fighter', 5);
  assert.deepEqual([roll(h, false), roll(h, true)], [2, 2 + 6]);
  const w = hero('wizard', 5, null, { picks: { 'wizard-skills': ['history'] } });
  assert.deepEqual([roll(w, false), roll(w, true)], [5, 8]);
});

test('проверка инструментом: мастерство, компетентность и «Надёжный талант» прибавляет ядро (ОЩ-63)', () => {
  const h = hero('rogue', 11, 'thief', { picks: { 'rogue-expertise': ['tool.thieves-tools'] } });
  const roll = (/** @type {any} */ cmd, v = 10) => go(h, { t: 'roll.check', ab: 'dex', ...cmd }, [v]).hero.log[0];
  assert.equal(roll({}).mod, 2);
  const t = roll({ tool: 'thieves-tools' }, 3), pb = D(h).pb;
  assert.equal(t.mod, 2 + pb * (D(h).prof.toolsExp.includes('thieves-tools') ? 2 : 1));
  assert.equal(t.total, 10 + t.mod, 'Надёжный талант: не меньше 10');
  assert.equal(no(h, { t: 'roll.check', ab: 'dex', tool: 'navigators-tools' }).code, 'bad');
  const b = hero('bard', 5, 'college-of-lore', { picks: { 'bard-instruments-pick': ['lute', 'flute', 'drum'] } });
  assert.equal(go(b, { t: 'roll.check', ab: 'cha', tool: 'lute' }, [10]).hero.log[0].mod, 2 + 3, 'половина мастерства не складывается с целым');
});

// ——— стрелы (ОЩ-69) ———

/** Следопыт с луком в руках. @param {any[]} [more] @returns {any} */
function archer(more = [{ uid: 'a1', id: 'arrow', n: 20 }]) {
  const h = hero('ranger', 5, 'hunter');
  h.bag = { items: [{ uid: 'b1', id: 'longbow', eq: 'both' }, ...more], money: {} };
  return h;
}
const ammo = (/** @type {any} */ h, id = 'arrow') => (h.bag.items.find((/** @type {any} */ x) => x.id === id)?.n ?? (h.bag.items.some((/** @type {any} */ x) => x.id === id) ? 1 : 0));
const shoot = (/** @type {any} */ h) => go(h, { t: 'attack', with: 'b1' }, [10]).hero;

test('выстрел тратит стрелу, без стрел стрелять нечем (ОЩ-69)', () => {
  let h = shoot(archer());
  assert.equal(ammo(h), 19);
  assert.equal(D(h).attacks.find((/** @type {any} */ a) => a.uid === 'b1').ammo.left, 19);
  h = go(h, { t: 'attack', with: 'b1', mode: 'dmg' }, [4]).hero;
  assert.equal(ammo(h), 19, 'урон второй раз не тратит');
  h = shoot(archer([{ uid: 'a1', id: 'arrow' }]));
  assert.equal(ammo(h), 0);
  assert.equal(no(h, { t: 'attack', with: 'b1' }).code, 'no-ammo');
});

test('после боя половина выпущенного снова в сумке, в бою не собрать, новый бой счёт забывает (ОЩ-69)', () => {
  let h = archer();
  h.state.turn = { round: 1, me: true, used: {} };
  h = shoot(shoot(h));
  assert.equal(no(h, { t: 'ammo.pick' }).code, 'fight');
  h = go(h, { t: 'fight.end' }).hero;
  h = shoot(h);
  assert.equal(ammo(h), 17);
  const r = go(h, { t: 'ammo.pick' });
  assert.deepEqual(r.out.ammo, [{ id: 'arrow', shot: 3, n: 1 }]);
  assert.equal(ammo(r.hero), 18);
  assert.equal(no(r.hero, { t: 'ammo.pick' }).code, 'none');
  assert.equal(go(h, { t: 'fight.start' }).hero.state.shots, undefined);
});

test('особая стрела на тетиве: обычная не уходит; посеребрённую найдут, волшебную нет (ОЩ-69)', () => {
  let h = archer([{ uid: 'a1', id: 'arrow', n: 20 }, { uid: 's1', id: 'silvered-ammunition', base: 'arrow', n: 5 }, { uid: 'p1', id: 'plus-1-ammunition', base: 'arrow', n: 5 }]);
  h = shoot(go(h, { t: 'use', act: 'silvered-ammunition-use' }).hero);
  h = shoot(go(h, { t: 'use', act: 'plus-1-ammunition-use' }).hero);
  assert.deepEqual([ammo(h), ammo(h, 'silvered-ammunition'), ammo(h, 'plus-1-ammunition')], [20, 4, 4]);
  assert.deepEqual(h.state.shots, { 'silvered-ammunition': 1 });
});

test('«Быстрый колчан» и луки, что делают стрелы сами, стрел не тратят (ОЩ-69)', () => {
  const h = archer([]);
  h.bag.items[0] = { uid: 'b1', id: 'dragon-wing-bow', base: 'longbow', eq: 'both', att: true };
  assert.equal(D(h).attacks.find((/** @type {any} */ a) => a.uid === 'b1').ammo, undefined);
  let q = hero('ranger', 20, 'hunter');
  q.build.lv[16].picks = { ...q.build.lv[16].picks, 'ranger-spells': ['swift-quiver'] };
  q.bag = { items: [{ uid: 'b1', id: 'longbow', eq: 'both' }], money: {} };
  q = go(q, { t: 'cast', spell: 'swift-quiver', via: 'slot', slot: 5 }).hero;
  assert.equal(D(q).attacks.find((/** @type {any} */ a) => a.uid === 'b1').ammo, undefined);
});

// ——— начало боя, оружие договора ———

test('«Начать бой» даёт то же, что бросок инициативы: пустой запас возвращает одну (ОЩ-79)', () => {
  const h = hero('fighter', 15, 'arcane-archer');
  h.state.res = { 'arcane-shot': 2 };
  const r = go(h, { t: 'fight.start' }).hero;
  assert.equal(D(r).res['arcane-shot'].left, 1);
  r.state.res['arcane-shot'] = 2;
  assert.equal(D(go(r, { t: 'roll.init' }, [10]).hero).res['arcane-shot'].left, 0, 'за один бой один раз');
});

const pact = (/** @type {string[]} */ inv, /** @type {any[]} */ items = []) => hero('warlock', 5, 'fiend', { picks: { 'pact-boon': ['pact-of-the-blade'], invocations: inv }, items });

test('«Оружие договора»: пустая рука, любое рукопашное на выбор, исчезает вместе с умением (ОЩ-113)', () => {
  const h = pact(['devils-sight', 'mask-of-many-faces', 'eldritch-smite']);
  const need = no(h, { t: 'use', act: 'pact-weapon' }).need;
  assert.ok(need.from.includes('greatsword') && need.from.includes('whip') && !need.from.includes('longbow'));
  const r = go(h, { t: 'use', act: 'pact-weapon', opts: { uid: 'greatsword' } }).hero;
  const it = r.bag.items[0], a = D(r).attacks.find((/** @type {any} */ x) => x.uid === it.uid);
  assert.deepEqual([it.id, it.eq, a.prof, a.magic, a.item], ['greatsword', 'both', true, true, { pact: true }]);
  const r2 = go(r, { t: 'use', act: 'pact-weapon', opts: { uid: 'rapier' } }).hero;
  assert.deepEqual(r2.bag.items.map((/** @type {any} */ x) => x.id), ['rapier']);
  assert.equal(go(r2, { t: 'act.end', id: 'pact-weapon' }).hero.bag.items.length, 0);
  assert.ok(no(pact(['devils-sight', 'mask-of-many-faces', 'improved-pact-weapon']), { t: 'use', act: 'pact-weapon' }).need.from.includes('longbow'));
});

test('«Таинственная кара» предлагается только к удару оружием договора (ОЩ-114)', () => {
  const smite = (/** @type {any} */ h, /** @type {string} */ uid) => offers(h, { t: 'my-hit', with: uid }, rules).list.some((/** @type {any} */ o) => o.id === 'eldritch-smite');
  const h = pact(['devils-sight', 'mask-of-many-faces', 'eldritch-smite'], [['dagger', 'main']]);
  assert.equal(smite(h, 'w0'), false);
  const r = go(h, { t: 'use', act: 'pact-weapon', opts: { uid: 'rapier' } }).hero;
  assert.equal(smite(r, r.bag.items.find((/** @type {any} */ x) => x.id === 'rapier').uid), true);
  assert.equal(smite(r, 'w0'), false);
});

// ——— атаки, оплаченные умением, метание, чужие заклинания ———

test('Ответный удар уже приём: второй к той же атаке не добавить (ОЩ-115)', () => {
  const h = hero('fighter', 5, 'battle-master', { picks: { maneuvers: ['riposte', 'trip-attack', 'precision-attack'] }, items: [['longsword', 'main']] });
  h.state.turn = { round: 1, me: false, used: {} };
  let r = go(h, { t: 'use', act: 'man-riposte' });
  r = go(r.hero, { t: 'attack', with: 'w0' }, [10]);
  const roll = r.out.attack.roll;
  assert.deepEqual(r.hero.log.find((/** @type {any} */ e) => e.id === roll).one, ['man-riposte']);
  const two = offers(r.hero, { t: 'my-hit', with: 'w0', roll }, rules).list.find((/** @type {any} */ o) => o.id === 'man-trip-attack');
  assert.ok(!two || two.can === false);
});

test('«Дуэлянт»: метнули единственное оружие, +2 остаётся (ОЩ-116)', () => {
  const h = hero('fighter', 1, null, { picks: { 'fighter-style': ['dueling'] }, items: [['handaxe', 'main']] });
  const r = go(h, { t: 'attack', with: 'w0', throw: true }, [10]).hero;
  assert.equal(go(r, { t: 'attack', with: 'w0', throw: true, mode: 'dmg' }, [3]).out.sum.total, 3 + 2 + 2);
  assert.equal(go(h, { t: 'attack', with: 'w0', mode: 'dmg' }, [3]).out.sum.total, 3 + 2 + 2);
  assert.equal(D(go(r, { t: 'item.pick', uid: 'w0' }).hero).attacks.find((/** @type {any} */ a) => a.uid === 'w0').dmg, '1d6 + 2');
});

test('чужое заклинание: кнопки заклинателя у цели нет, кнопка цели есть (ОЩ-153)', () => {
  const on = (/** @type {string} */ id) => {
    const h = hero('fighter', 5);
    h.state.act = [{ id, src: 'other', spell: id, left: '1 min' }];
    return D(h).acts.map((/** @type {any} */ a) => a.id);
  };
  for (const [id, a] of [['heat-metal', 'heat-metal-again'], ['enervation', 'enervation'], ['telekinesis', 'telekinesis'], ['witch-bolt', 'witch-bolt']]) assert.ok(!on(id).some((x) => x.startsWith(a)), id);
  assert.ok(on('dragons-breath').includes('dragons-breath-blow'));
  assert.ok(on('haste').some((x) => x.startsWith('haste')));
});

test('«Громовой клинок» бьёт оружием в руке, а не кулаком (ОЩ-159)', () => {
  const h = hero('wizard', 5, 'school-of-evocation', { items: [['dagger', 'main']] });
  h.build.lv[0].picks['wizard-cantrips'] = ['booming-blade'];
  h.state.turn = { round: 1, me: true, used: {} };
  const r = go(h, { t: 'cast', spell: 'booming-blade' }).hero;
  assert.equal(r.state.turn.used.grant.only, 'melee-held');
  assert.ok(no(r, { t: 'attack', with: 'unarmed' }), 'кулак не оплачен');
  const hit = go(r, { t: 'attack', with: 'w0' }, [10]).hero;
  assert.equal(go(hit, { t: 'attack', with: 'w0', mode: 'dmg' }, [3, 5]).out.sum.total, 3 + 2 + 5);
});

test('урон на плитке — того круга, которым накладывают: дар расы и ячейка договора (ОЩ-67)', () => {
  const w = hero('warlock', 9, 'fiend', { picks: { 'warlock-spells': ['hellish-rebuke'] } });
  assert.equal(D(w).attacks.find((/** @type {any} */ a) => a.with === 'hellish-rebuke').dmg, '6d10');
  const t = hero('fighter', 9);
  t.build.race = 'tiefling';
  t.build.sub = 'standard';
  const a = D(t).attacks.find((/** @type {any} */ x) => x.with === 'hellish-rebuke');
  assert.equal(a.dmg, '3d10');
});

test('«Посланник искупления»: вдвое только от существа, которому вы не вредили (ОЩ-75)', () => {
  const h = hero('paladin', 20, 'oath-of-redemption');
  const hurt = (/** @type {any} */ more) => h.state.hp.cur - go(h, { t: 'hp.damage', n: 30, type: 'force', ...more }).hero.state.hp.cur;
  assert.equal(no(h, { t: 'hp.damage', n: 30, type: 'force' }).need.field, 'unharmed');
  assert.deepEqual([hurt({ unharmed: true }), hurt({ unharmed: false })], [15, 30]);
});

test('«Угроза из засады»: лишняя атака только в действии «Атака» первого хода, скорость сама (ПВ-17)', () => {
  const h = hero('ranger', 3, 'gloom-stalker', { items: [['shortsword', 'main']] });
  const base = D(h).speed.walk;
  const t1 = run(h, FIGHT);
  assert.equal(D(t1).speed.walk, base + 10);
  assert.equal(no(t1, { t: 'use', act: 'dread-ambusher' }).code, 'act-first');
  const a = go(go(t1, { t: 'attack', with: 'w0' }, [10]).hero, { t: 'use', act: 'dread-ambusher' }).hero;
  const b = go(a, { t: 'attack', with: 'w0' }, [10]).hero;
  assert.equal(go(b, { t: 'attack', with: 'w0', mode: 'dmg' }, [3, 5]).out.sum.total, 3 + 2 + 5);
  const t2 = run(t1, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.equal(D(t2).speed.walk, base);
});

test('«Стая фамильяров»: свой уже есть, новых на одного меньше, каждый на выбор (ОЩ-160)', () => {
  const h = hero('wizard', 5, 'school-of-evocation');
  h.build.lv[2].picks = { ...h.build.lv[2].picks, 'wizard-spellbook': ['flock-of-familiars', 'find-familiar'] };
  h.state.prep = { wizard: ['flock-of-familiars'] };
  const cast = (/** @type {any} */ x, /** @type {any} */ opts) => go(x, { t: 'cast', spell: 'flock-of-familiars', via: 'slot', slot: 2, opts: { as: 'fey', ...opts } }).hero.state.sum.filter((/** @type {any} */ s) => s.via === 'flock-of-familiars').map((/** @type {any} */ s) => s.id).sort();
  assert.deepEqual(cast(h, { creature: 'cat', creature2: 'same', creature3: 'owl' }), ['cat', 'cat', 'owl']);
  h.state.sum = [{ uid: 's1', id: 'owl', via: 'find-familiar', as: 'fey', hp: { cur: 1 }, turn: 'own-init', order: 'action' }];
  assert.deepEqual(cast(h, { creature: 'cat', creature2: 'owl' }), ['cat', 'owl']);
});

test('«Смена обличья», естественное оружие стоит на «Бое» рядом с кинжалом (ОЩ-164)', () => {
  const h = hero('wizard', 5, 'school-of-evocation', { items: [['dagger', 'main']] });
  const hit = (/** @type {any} */ x) => fightPlaces(x, D(x), rules).action.items.some((/** @type {any} */ p) => p.key === 'atk:unarmed');
  h.state.act = [{ id: 'alter-self', src: 'spell', left: '1 h', opts: { way: 'weapons', self: true } }];
  assert.equal(D(h).attacks.find((/** @type {any} */ a) => a.with === 'unarmed').nat, 'Естественное оружие');
  assert.ok(hit(h));
});

/** Волшебник 20 уровня, заклинание подготовлено. @param {...string} ids */
function mage(...ids) {
  const h = hero('wizard', 20, 'school-of-evocation');
  h.build.lv[19].picks = { ...h.build.lv[19].picks, 'wizard-spellbook': ids };
  h.state.prep = { wizard: ids };
  return h;
}

test('«Первородный страж»: этого урона нет, реакция потрачена, неуязвимость осталась (ОЩ-187)', () => {
  const h = run(hero('druid', 20, 'circle-of-the-moon'), FIGHT);
  h.state.act = [{ id: 'primordial-ward', src: 'spell', slot: 6, left: '1 min', conc: true }];
  h.state.conc = { id: 'primordial-ward', slot: 6 };
  const r = go(h, { t: 'hp.damage', n: 20, type: 'fire', dodge: true, by: 'primordial-ward-fire' });
  assert.equal(r.hero.state.hp.cur, h.state.hp.cur);
  assert.equal(r.out.concDue, undefined, 'урона не было: концентрацию не проверяют');
  assert.equal(r.hero.state.turn.used.reaction, 1);
  assert.equal(go(r.hero, { t: 'hp.damage', n: 20, type: 'fire' }).hero.state.hp.cur, h.state.hp.cur);
  assert.ok(D(r.hero).changes.get('res.cold').length === 0, 'остальные сопротивления кончились');
  assert.equal(no(h, { t: 'hp.damage', n: 20, type: 'snd', dodge: true, by: 'primordial-ward-fire' }).code, 'type');
});

test('«Замедленный огненный шар» копит по 1к6 за конец каждого вашего хода (ОЩ-180)', () => {
  const h = run(mage('delayed-blast-fireball'), [...FIGHT, { t: 'cast', spell: 'delayed-blast-fireball', slot: 7 }]);
  const dice = (/** @type {any} */ x) => D(x).acts.find((/** @type {any} */ a) => a.id === 'delayed-blast-fireball-blast').dmg[0].d;
  assert.equal(dice(h), '12d6');
  const two = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'turn.end' }, { t: 'turn.start' }]);
  assert.equal(dice(two), '14d6');
  assert.equal(dice(run(two, [{ t: 'conc.drop' }])), '14d6', 'сорвалась концентрация: накопленное взрывается');
  assert.equal(go(two, { t: 'use', act: 'delayed-blast-fireball-blast' }, Array(14).fill(2)).hero.log.at(-1).total, 28);
});

test('«Множественное превращение»: лечат своё тело, чужие временные хиты не ложатся (ОЩ-179)', () => {
  const h = mage('mass-polymorph');
  h.state.hp.cur -= 30;
  const form = (/** @type {string} */ via) => ({ ...structuredClone(h), state: { ...structuredClone(h.state), form: { id: 'brown-bear', via, hp: { cur: 10, temp: 0 } } } });
  const a = run(form('mass-polymorph'), [{ t: 'hp.heal', n: 8 }, { t: 'hp.temp', n: 50 }]).state;
  assert.deepEqual([a.hp.cur, a.form.hp.cur, a.form.hp.temp], [h.state.hp.cur + 8, 10, 0]);
  const b = run(form('polymorph'), [{ t: 'hp.heal', n: 8 }, { t: 'hp.temp', n: 50 }]).state;
  assert.deepEqual([b.hp.cur, b.form.hp.cur, b.form.hp.temp], [h.state.hp.cur, 18, 50]);
});

test('«Свобода перемещения»: чужая магия не парализует, не опутывает и не замедляет (ОЩ-124)', () => {
  const h = hero('fighter', 9);
  const free = go(h, { t: 'eff.add', spell: 'freedom-of-movement' }).hero;
  const walk = D(h).speed.walk;
  assert.ok(D(go(h, { t: 'eff.add', spell: 'hold-person' }).hero).cond.includes('paralyzed'));
  assert.equal(no(free, { t: 'eff.add', spell: 'hold-person' }).code, 'immune');
  const slow = D(go(free, { t: 'eff.add', spell: 'slow' }).hero);
  assert.equal(slow.speed.walk, walk);
  assert.equal(slow.ac, D(h).ac - 2, 'остальное от Замедления действует');
  assert.ok(D(go(h, { t: 'eff.add', spell: 'slow' }).hero).speed.walk < walk);
  assert.equal(no(free, { t: 'cond.on', id: 'paralyzed' }), undefined, 'паралич не от магии действует');
});

test('«Ангел мщения»: окно удара спрашивает, испугана ли цель аурой, и даёт преимущество (ОЩ-204)', () => {
  const h = run(hero('paladin', 20, 'oath-of-vengeance', { items: [['longsword', 'main']] }), FIGHT);
  const ask = (/** @type {any} */ x) => D(x).hints.find((/** @type {any} */ y) => y.k === 'adv.attack' && y.ask.some((/** @type {any} */ a) => /angel-fear/.test(JSON.stringify(a))));
  assert.equal(ask(h), undefined);
  assert.ok(ask(go(h, { t: 'use', act: 'avenging-angel' }).hero));
});

test('ОЩ-205: «Драконье присутствие» монаха — только к Запугиванию и Убеждению', () => {
  const h = hero('monk', 11, 'way-of-the-ascendant-dragon');
  const after = (/** @type {string} */ skill, /** @type {string} */ ab) => {
    const a = run(h, [{ t: 'roll.check', ab, skill }], [2]);
    const roll = a.log.at(-1).id;
    return { offer: offers(a, { t: 'fail-check', roll }, rules).list.some((x) => x.id === 'draconic-presence' && x.can), re: apply(a, /** @type {any} */ ({ t: 'reroll', roll, via: 'draconic-presence' }), rules) };
  };
  for (const [s, ab] of [['stealth', 'dex'], ['deception', 'cha']]) {
    const r = after(s, ab);
    assert.equal(r.offer, false, s);
    assert.match(String(/** @type {any} */ (r.re).no?.n), /только к проверке: Запугивание, Убеждение/);
  }
  for (const s of ['intimidation', 'persuasion']) assert.equal(after(s, 'cha').offer, true, s);
});

test('ОЩ-205: у одинаковых id текст свой: умение не показывает слова чужого класса', () => {
  const text = (/** @type {string} */ id) => actText({ id, src: rules.acts.get(id)?.owner })?.f || '';
  assert.match(text('draconic-presence'), /Запугивание/);
  assert.match(text('shapechanger'), /внешность и голос/, 'раса, а не волшебник');
  assert.match(text('radiant-soul'), /глаза мерцают/, 'аасимар, а не колдун');
  assert.doesNotMatch(text('bulwark'), /Упорного/, 'черта, а не воин');
  // умение класса или подкласса: текст под голым id обязан принадлежать его же классу
  /** @type {Map<string, Set<string>>} */
  const whose = new Map();
  for (const r of [...rules.classes.values(), ...rules.subclasses.values()]) for (const f of r.feats || []) whose.set(f.id, (whose.get(f.id) || new Set()).add(r.cls || r.id));
  for (const [id, { owner }] of rules.acts) {
    if (!owner?.cls || !featTexts[id] || featTexts[`${owner.cls}:${id}`] || featTexts[`${owner.id}:${id}`]) continue;
    const of = whose.get(id);
    assert.ok(!of || of.has(owner.cls), `${id}: текст у ${[...(of || [])]}, а умение у ${owner.cls}: нужен ключ «${owner.cls}:${id}»`);
  }
});
