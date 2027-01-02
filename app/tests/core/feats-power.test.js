// Черты, которые раньше были только словами (волна 1 списка механик): −5/+10 Мастера большого оружия и Меткого стрелка,
// Дикий атакующий, Мастер средних доспехов, Использование двух оружий, Адепт таинств, Верховой боец (подсказка).
// Числа посчитаны руками по «Книге игрока» 2014 (стр. 165–170) и «Котлу Таши» (стр. 79).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from '../rules/helpers.js';

const rules = makeRules(rules2014());

/**
 * Вариант человека, воин 1 уровня: Сила 16, Ловкость 16, бонус мастерства +2, стиль «Оборона» (+1 КД в доспехе).
 * @param {any} feat @param {any[]} [items] @param {Record<string, any>} [more]
 */
function fighter(feat, items = [], more = {}) {
  const h = blankSorcerer('x');
  h.build.race = 'human-variant';
  h.build.base = { str: 15, dex: 15, con: 14, int: 8, wis: 10, cha: 8 };
  h.build.picks = { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': feat, 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish', ...more };
  h.build.lv = [{ cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': 'defense' } }];
  h.bag.items = items;
  assert.deepEqual(checkHero(h, rules), [], 'герой записан правильно');
  return h;
}

/** Команда с подставленными кубиками. @param {any} h @param {any} cmd @param {number[]} vals */
function go(h, cmd, vals) {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => vals[i++] - 1 });
  if (!r.no) assert.equal(i, vals.length, 'все кубики брошены');
  return r;
}

/** @param {any} r @param {string} id */
const roll = (r, id) => r.hero.log.find((/** @type {any} */ e) => e.id === id);

test('Мастер большого оружия: −5 к атаке и +10 к урону только тяжёлым рукопашным', () => {
  const h = fighter('great-weapon-master', [{ uid: 'axe', id: 'greataxe', eq: 'both' }, { uid: 'ls', id: 'longsword' }]);
  const s = derive(h, rules);
  const axe = s.attacks.find((/** @type {any} */ a) => a.uid === 'axe');
  assert.equal(axe.power, true, 'у секиры есть кнопка −5/+10');
  assert.equal(axe.hit, 5, 'Сила +3, мастерство +2');
  // бросок: 12 + 5 − 5 = 12
  const hit = go(h, { t: 'attack', with: 'axe', power: true }, [12]);
  assert.equal(hit.no, undefined);
  assert.equal(hit.out.attack.total, 12);
  assert.equal(hit.out.attack.power, true);
  // урон: к12 = 7, + Сила 3, + 10 = 20
  const dmg = go(hit.hero, { t: 'attack', with: 'axe', mode: 'dmg', power: true }, [7]);
  assert.equal(dmg.out.sum.total, 20);
  assert.equal(dmg.out.power, 10);
  // длинный меч не тяжёлый: отказ со словами, что сделать
  const h2 = structuredClone(h);
  h2.bag.items = [{ uid: 'ls', id: 'longsword', eq: 'main' }];
  const no = go(h2, { t: 'attack', with: 'ls', power: true }, [10]);
  assert.equal(no.no?.code, 'no-power');
  assert.match(no.no.n, /тяжёлым/);
  assert.equal(derive(h2, rules).attacks.find((/** @type {any} */ a) => a.uid === 'ls').power, undefined);
});

test('Меткий стрелок: −5/+10 дальнобойным оружием, рукопашным нельзя', () => {
  const h = fighter('sharpshooter', [{ uid: 'bow', id: 'longbow', eq: 'both' }, { uid: 'ar', id: 'arrow', n: 20 }]);
  const bow = derive(h, rules).attacks.find((/** @type {any} */ a) => a.uid === 'bow');
  assert.equal(bow.power, true);
  // Ловкость +3, мастерство +2: 15 + 5 − 5 = 15
  const hit = go(h, { t: 'attack', with: 'bow', power: true }, [15]);
  assert.equal(hit.out.attack.total, 15);
  // крит: 2к8 (3 и 5) + 3 + 10 = 21 — плюс 10 не удваивается
  const crit = go(hit.hero, { t: 'attack', with: 'bow', mode: 'crit', power: true }, [3, 5]);
  assert.equal(crit.out.sum.total, 21);
  // безоружный удар — рукопашный: нельзя
  assert.equal(go(h, { t: 'attack', with: 'unarmed', power: true }, [10]).no?.code, 'no-power');
});

test('без черты −5/+10 нет', () => {
  const h = fighter('alert', [{ uid: 'axe', id: 'greataxe', eq: 'both' }]);
  const no = go(h, { t: 'attack', with: 'axe', power: true }, [10]);
  assert.equal(no.no?.code, 'no-power');
  assert.match(no.no.n, /Мастер большого оружия/);
});

test('Дикий атакующий: кости оружия дважды, берётся больший итог, раз в ход', () => {
  const h = fighter('savage-attacker', [{ uid: 'axe', id: 'greataxe', eq: 'both' }]);
  assert.equal(derive(h, rules).attacks.find((/** @type {any} */ a) => a.uid === 'axe').savage, true);
  // 3 + 3 = 6, второй раз 10 + 3 = 13 → 13
  const r = go(h, { t: 'attack', with: 'axe', mode: 'dmg', savage: true }, [3, 10]);
  assert.equal(r.out.sum.total, 13);
  assert.equal(r.out.savage.rolls.length, 2);
  assert.equal(roll(r, r.out.savage.kept).total, 13);
  // в бою: второй раз за ход — отказ
  const f = go(h, { t: 'fight.start' }, []);
  assert.equal(f.no, undefined);
  {
    const t = go(f.hero, { t: 'turn.start' }, []);
    assert.equal(t.no, undefined);
    const one = go(t.hero, { t: 'attack', with: 'axe', mode: 'dmg', savage: true }, [5, 2]);
    assert.equal(one.out.sum.total, 8, 'выпало 5 и 2: берётся 5 + 3');
    const two = go(one.hero, { t: 'attack', with: 'axe', mode: 'dmg', savage: true }, [5, 2]);
    assert.equal(two.no?.code, 'once');
  }
  // дальнобойным нельзя
  const h2 = fighter('savage-attacker', [{ uid: 'bow', id: 'longbow', eq: 'both' }, { uid: 'ar', id: 'arrow', n: 20 }]);
  assert.equal(go(h2, { t: 'attack', with: 'bow', mode: 'dmg', savage: true }, [3, 3]).no?.code, 'no-savage');
});

test('Мастер средних доспехов: Ловкость 16 даёт +3 в среднем доспехе, Скрытность без помехи', () => {
  const mail = [{ uid: 'sm', id: 'scale-mail', eq: 'armor' }];
  const base = derive(fighter('alert', mail), rules);
  const mam = derive(fighter('medium-armor-master', mail), rules);
  // чешуйчатый 14 + Ловкость 2 + Оборона 1 = 17; с чертой 14 + 3 + 1 = 18
  assert.equal(base.ac, 17);
  assert.equal(mam.ac, 18);
  assert.ok(base.changes.get('dis.skill-stealth').length > 0, 'без черты — помеха на Скрытность');
  assert.equal(mam.changes.get('dis.skill-stealth').length, 0, 'с чертой помехи нет');
});

test('Использование двух оружий: +1 КД, только когда рукопашное в каждой руке', () => {
  const one = derive(fighter('dual-wielder', [{ uid: 'a', id: 'longsword', eq: 'main' }]), rules);
  const two = derive(fighter('dual-wielder', [{ uid: 'a', id: 'longsword', eq: 'main' }, { uid: 'b', id: 'shortsword', eq: 'off' }]), rules);
  assert.equal(two.ac - one.ac, 1);
  // без доспеха: 10 + Ловкость 3 = 13, с двумя мечами 14
  assert.equal(one.ac, 13);
});

test('Адепт таинств: одно воззвание без требований работает', () => {
  const h = blankSorcerer('wild-magic');
  h.build.race = 'human-variant';
  h.build.picks = { 'variant-human-asi': { cha: 1, con: 1 }, 'variant-human-feat': 'eldritch-adept', 'eldritch-adept-invocation': 'devils-sight', 'eldritch-adept-ab': 'eldritch-adept-ab-cha', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
  h.build.lv = [{ cls: 'sorcerer', hp: 'max', picks: { 'sorcerer-cantrips': ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp'], 'sorcerer-spells': ['magic-missile', 'shield'] } }];
  const errs = (/** @type {any} */ x) => checkHero(x, rules).filter((/** @type {string} */ e) => /^build\.(race|picks)/.test(e));
  assert.deepEqual(errs(h), []);
  assert.equal(derive(h, rules).senses.devil, 120);
  // воззвание с требованием (Мучительный взрыв ждёт Мистический заряд) — не из этого выбора
  const bad = structuredClone(h);
  bad.build.picks['eldritch-adept-invocation'] = 'agonizing-blast';
  assert.ok(errs(bad).length > 0);
});

test('Верховой боец: преимущество — подсказка, само не применяется', () => {
  const s = derive(fighter('mounted-combatant', [{ uid: 'a', id: 'longsword', eq: 'main' }]), rules);
  assert.ok(s.hints.some((/** @type {any} */ h) => h.k === 'adv.attack-melee'));
});
