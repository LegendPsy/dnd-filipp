// «Обучение»: пробные герои настоящие, а уроки говорят с ядром его словами (engine/ui/learn/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { trialHero, TRIAL } from '../../engine/ui/learn/heroes.js';
import { PLAN, LESSONS, CLASSES, lessonOf, doorsFor, doorOf, classDoor, whereDone, alsoAt, fits } from '../../engine/ui/learn/plan.js';

const rules = makeRules(rules2014());

test('пробный герой есть у каждого класса и собран по правилам', () => {
  assert.equal(CLASSES.length, 13);
  for (const c of CLASSES) assert.ok(TRIAL.includes(c), c);
  for (const c of TRIAL) assert.deepEqual(checkHero(trialHero(c), rules), [], c);
});

test('уроки: имена не повторяются, ссылки ведут на урок', () => {
  const ids = LESSONS.map((l) => l.id);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
  for (const t of PLAN) assert.ok(t.lessons.length, t.n);
});

test('двери: до каждого урока можно дойти, у колдуна и у воина', () => {
  const inside = (/** @type {{topics: {lessons: {id: string}[]}[]}[]} */ doors) => doors.flatMap((d) => d.topics.flatMap((t) => t.lessons.map((l) => l.id)));
  for (const cls of ['sorcerer', 'fighter']) {
    const doors = doorsFor([cls]);
    assert.equal(doors.length, 4, cls);
    const all = new Set([...inside(doors), ...inside(CLASSES.map(classDoor))]);
    assert.deepEqual(LESSONS.filter((l) => fits(l) && !all.has(l.id)).map((l) => l.id), [], cls);
  }
});

test('у каждого класса полный набор: умения и подклассы, у колдующих магия; урок за дверью один раз', () => {
  for (const c of CLASSES) {
    const d = classDoor(c), ids = d.topics.flatMap((t) => t.lessons.map((l) => l.id)), n = (/** @type {string} */ w) => d.topics.find((t) => t.w === w)?.lessons.length || 0;
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], c);
    assert.ok(ids.every(Boolean) && n('Умения') >= 4 && n('Подкласс') >= 3, `${c}: ${n('Умения')} и ${n('Подкласс')}`);
    assert.ok(['barbarian', 'fighter', 'monk', 'rogue'].includes(c) || n('Магия') >= 4, c);
    for (const t of d.topics) assert.equal(doorOf(t.door || '')?.id, d.id);
  }
});

test('облики друида засчитаны и у других классов, и сказано, где урок пройден', () => {
  const has = CLASSES.filter((c) => classDoor(c).topics.some((t) => t.lessons.some((l) => l.id === 'form')));
  assert.deepEqual(has.sort(), ['bard', 'druid', 'sorcerer', 'wizard']);
  assert.equal(whereDone('cls-druid'), 'у друида');
  assert.equal(whereDone('fight'), 'в «Бой и броски»');
  assert.equal(alsoAt('form', 'druid'), 'Засчитается и у чародея, волшебника и барда');
  assert.equal(alsoAt('rage', 'barbarian'), '');
});

test('герой урока стоит в том положении, о котором урок говорит', () => {
  for (const l of LESSONS) {
    let hero = trialHero(l.hero);
    l.set?.(hero);
    assert.deepEqual(checkHero(hero, rules), [], l.id);
    for (const cmd of l.before || []) { const r = apply(hero, cmd, rules); assert.ok(!r.no, `${l.id}: ${cmd.t}: ${JSON.stringify(r.no)}`); hero = r.hero; }
  }
});

