// Дыры, найденные «учебной тревогой» (Алексей 2027-01-02): код нарочно портили по одному месту, и эти поломки прежние
// проверки не замечали. Здесь по проверке на каждую; числа посчитаны руками по Книге игрока 2014.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { rules2014 } from '../../rules/2014/index.js';
import { newHero } from '../helpers/new-hero.js';

const rules = makeRules(rules2014());

/** Готовый герой с такими характеристиками до прибавок расы и такими вещами. @param {string} cls @param {any} base @param {any[]} items @param {any} [o] */
function made(cls, base, items, o = {}) {
  const h = newHero(cls, o);
  h.build.base = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10, ...base };
  h.bag.items = items;
  return h;
}
/** @param {any} s @param {string} uid */
const row = (s, uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);

// PHB 147 «Метательное»: метнуть можно тем же оружием; DMG 213 «Оружие +1»: бонус к броскам атаки и урона этим оружием
test('волшебный кинжал +1 не теряет свою единицу, когда его метают', () => {
  const s = derive(made('fighter', { str: 16 }, [{ uid: 'm', id: 'plus-1-weapon', base: 'dagger', eq: 'main' }, { uid: 'p', id: 'dagger' }]), rules);
  const magic = row(s, 'm'), plain = row(s, 'p');
  assert.equal(magic.throw.hit, plain.throw.hit + 1, 'попадание броском');
  assert.equal(plain.throw.dmg, `1d4 + ${s.mod.str}`);
  assert.equal(magic.throw.dmg, `1d4 + ${s.mod.str + 1}`, 'урон броском');
});

// PHB 195: к урону второй рукой модификатор не прибавляют, «если только он не отрицательный»
test('вторая рука слабого героя: минус от характеристики вычитается и вблизи, и броском', () => {
  const s = derive(made('wizard', { str: 6, dex: 6 }, [{ uid: 'a', id: 'dagger', eq: 'main' }, { uid: 'b', id: 'dagger', eq: 'off' }], { race: 'lizardfolk' }), rules);
  const best = Math.max(s.mod.str, s.mod.dex);
  assert.ok(best < 0, 'герой и правда слабый');
  assert.equal(row(s, 'b').hand, 'off');
  assert.equal(row(s, 'b').dmg, `1d4 - ${-best}`);
  assert.equal(row(s, 'b').throw.dmg, `1d4 - ${-best}`);
});

// VGM 113: природный доспех 13 + Ловкость берут, только если надетый даёт меньше. Полулаты: 15 и Ловкость не больше +2
test('ловкий людоящер в полулатах: 17 от доспеха, а не 16 от чешуи', () => {
  const at = (/** @type {any[]} */ items) => derive(made('fighter', { dex: 16 }, items, { race: 'lizardfolk' }), rules);
  assert.equal(at([]).mod.dex, 3);
  assert.equal(at([]).ac, 16, 'чешуя: 13 + 3');
  assert.equal(at([{ uid: 'a', id: 'half-plate', eq: 'armor' }]).ac, 17, 'полулаты: 15 + 2');
  assert.equal(at([{ uid: 'a', id: 'hide-armor', eq: 'armor' }]).ac, 16, 'шкура 12 + 2 хуже чешуи');
});

// PHB 78 «Боевые искусства»: кость растёт (к6 на 5 уровне) и заменяет урон оружия монаха, метнули его или нет
test('монах 5 уровня метает кинжал костью Боевых искусств', () => {
  const h = made('monk', { dex: 16 }, [{ uid: 'a', id: 'dagger', eq: 'main' }]);
  while (h.build.lv.length < 5) h.build.lv.push({ cls: 'monk', hp: 'avg' });
  const s = derive(h, rules);
  assert.equal(row(s, 'a').dmg, `1d6 + ${s.mod.dex}`);
  assert.equal(row(s, 'a').throw.dmg, `1d6 + ${s.mod.dex}`);
});

/** Команды подряд, отказ — ошибка; vals — что выпадет на костях. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */ let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 10) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
/** Герой с такими классами по уровням: хиты средние, первый уровень от создания героя. @param {any} h @param {string[]} lv */
function grow(h, lv) {
  h.build.lv = lv.map((cls, i) => (i ? { cls, hp: 'avg' } : h.build.lv[0]));
  h.state.hp = { cur: derive(h, rules).hp.max, temp: 0 };
  return h;
}

// PHB 197: урон лежащему на 0 хитов, не меньший его максимума, — мгновенная смерть, а не один провал
test('огромный урон по лежащему убивает сразу, урон поменьше — только провал', () => {
  const h = grow(made('fighter', { con: 14 }, []), ['fighter', 'fighter']);
  const max = derive(h, rules).hp.max;
  const down = run(h, [{ t: 'hp.damage', n: max }]).hero;
  assert.equal(down.state.hp.cur, 0);
  const less = run(down, [{ t: 'hp.damage', n: max - 1, crit: false }]).hero.state.death;
  assert.ok(!less.dead);
  assert.equal(less.fail, 1);
  const r = run(down, [{ t: 'hp.damage', n: max, crit: false }]);
  assert.ok(r.hero.state.death.dead);
  assert.equal(r.out.dead, 'massive');
});

// PHB 186: после долгого отдыха возвращается половина костей хитов. Лист возвращает сначала большие: так выгоднее герою
test('воин-волшебник: долгий отдых возвращает сначала большие кости хитов', () => {
  const h = grow(made('fighter', {}, []), ['fighter', 'fighter', 'wizard', 'wizard']);
  h.state.hd = { 10: 2, 6: 2 };
  assert.deepEqual(run(h, [{ t: 'rest.long' }]).hero.state.hd, { 6: 2 });
});

// PHB 67: лечение в Дикой форме лечит зверя, но не выше его максимума
test('лечение в облике зверя не поднимает хиты выше максимума зверя', () => {
  const h = grow(made('druid', {}, []), ['druid', 'druid']);
  let r = run(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }]);
  const max = derive(r.hero, rules).form.hp.max;
  r = run(r.hero, [{ t: 'hp.damage', n: 3 }, { t: 'hp.heal', n: 50 }]);
  assert.equal(r.hero.state.form.hp.cur, max);
  assert.equal(r.out.healed, 3, 'вылечено столько, сколько не хватало');
});

// PHB 197: сначала прибавки и вычеты, потом «вдвое». Игрок отмечает реакции в любом порядке, счёт один
test('Невероятное уклонение вместе с «Бастионом закона»: сначала вычет, потом пополам', () => {
  const h = grow(made('sorcerer', {}, [], { sub: 'clockwork-soul' }), [...Array(6).fill('sorcerer'), ...Array(5).fill('rogue')]);
  const on = run(h, [{ t: 'use', act: 'bastion-of-law', opts: { n: 1, self: true } }]).hero;
  const hit = (/** @type {string} */ by, /** @type {string} */ also) => run(on, [{ t: 'hp.damage', n: 20, dodge: true, by, also: [also], opts: { dice: 1 } }], [4]).out.taken;
  assert.equal(hit('uncanny-dodge', 'bastion-of-law-ward'), 8, '(20 − 4) / 2, а не 20 / 2 − 4');
  assert.equal(hit('bastion-of-law-ward', 'uncanny-dodge'), 8);
});

// PHB 196: на крите вдвое бросают все кости урона, и те, что прибавило заклинание. «Увеличение»: +1к4 к урону (PHB 237)
test('крит в облике волка удваивает и кость «Увеличения»', () => {
  const h = grow(made('druid', {}, []), ['druid', 'druid']);
  const wolf = run(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }]).hero;
  wolf.state.act = [...(wolf.state.act || []), { id: 'o-enlarge-reduce', src: 'other', spell: 'enlarge-reduce', left: '1 min', opts: { way: 'enlarge' } }];
  // на всех костях 3: укус волка 2к4 + 2 и добавка 1к4, на крите 4к4 + 2 и 2к4
  const dmg = (/** @type {string} */ mode) => run(wolf, [{ t: 'attack', with: 'wolf-bite', mode }], Array(9).fill(3)).out.sum.total;
  assert.equal(dmg('dmg'), 6 + 2 + 3);
  assert.equal(dmg('crit'), 12 + 2 + 6);
});

// PHB 196, TCE 73 «Гнев джинна»: раз в ход, к одному попаданию. Урон двух лучей бросают вместе, добавка одна
test('добавка к урону, взятая на залп лучей, идёт к одному лучу, а не к каждому', () => {
  const h = grow(newHero('warlock', { sub: 'genie' }), Array(5).fill('warlock'));
  const { out } = run(h, [{ t: 'attack', with: 'eldritch-blast', mode: 'dmg', rays: [false, false], add: [{ act: 'genies-wrath' }] }], [4, 5]);
  assert.equal(out.sum.total, 4 + 5 + derive(h, rules).pb);
});

// PHB 168 «Мастер средних доспехов»: помехи Скрытности нет в среднем доспехе; про тяжёлый в черте ничего не сказано
test('«Мастер средних доспехов» не делает латы тихими', () => {
  const dis = (/** @type {string} */ id, /** @type {boolean} */ feat) => {
    const h = made('fighter', { str: 15 }, [{ uid: 'a', id, eq: 'armor' }], { race: 'human-variant' });
    h.build.picks['variant-human-feat'] = feat ? 'medium-armor-master' : 'alert';
    return rollInfo(derive(h, rules), { kind: 'skill', ab: 'dex', skill: 'stealth' }).adv;
  };
  assert.equal(dis('half-plate', false), -1);
  assert.equal(dis('half-plate', true), 0);
  assert.equal(dis('plate-armor', true), -1);
});
