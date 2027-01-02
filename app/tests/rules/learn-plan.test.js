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
    assert.equal(doors.length, 5, cls);
    assert.equal(doors.some((d) => d.id === 'two'), false, `${cls}: уроки двух классов ему ни к чему`);
    const all = new Set([...inside(doors), ...inside(CLASSES.map(classDoor)), ...inside(doorsFor([cls, 'wizard']))]);
    assert.deepEqual(LESSONS.filter((l) => fits(l) && !all.has(l.id)).map((l) => l.id), [], cls);
  }
});

test('у героя двух классов дверь каждого класса и общая; как взять второй класс, видно и тому, у кого он один', () => {
  const two = doorsFor(['paladin', 'cleric']), ids = two.map((d) => d.id);
  assert.deepEqual(ids.slice(0, 3), ['cls-paladin', 'cls-cleric', 'two']);
  assert.equal(two.length, 7);
  assert.equal(doorOf('two')?.n, two[2].n, 'после урока возвращаемся за ту же дверь');
  assert.equal(whereDone('two'), 'в разделе «Играть двумя классами»');
  const lessons = (/** @type {import('../../engine/ui/learn/plan.js').Door} */ d) => d.topics.flatMap((t) => t.lessons.map((l) => l.id));
  assert.ok(lessons(two[2]).includes('second') && lessons(two[2]).length >= 4);
  assert.ok(doorsFor(['fighter']).some((d) => lessons(d).includes('second')), 'в теме «Уровень»');
});

test('за дверью класса его особенности и подклассы, общей магии там нет; урок один раз', () => {
  const common = PLAN.filter((t) => t.id === 'magic' || t.id === 'beings').flatMap((t) => t.lessons.map((l) => l.id));
  for (const c of CLASSES) {
    const d = classDoor(c), ids = d.topics.flatMap((t) => t.lessons.map((l) => l.id)), n = (/** @type {string} */ w) => d.topics.find((t) => t.w === w)?.lessons.length || 0;
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], c);
    assert.ok(ids.every(Boolean) && d.s && n('Класс') >= 3 && n('Подкласс') >= 3, `${c}: ${n('Класс')} и ${n('Подкласс')}`);
    assert.deepEqual(ids.filter((x) => common.includes(x) && !['prep', 'ritual', 'form'].includes(x)), [], c);
    for (const t of d.topics) assert.equal(doorOf(t.door || '')?.id, d.id);
  }
  assert.deepEqual(CLASSES.filter((c) => classDoor(c).topics[0].lessons.some((l) => l.id === 'form')), ['druid'], 'облики только у друида');
});

test('общая особенность засчитана всем, у кого она есть, и сказано, где урок пройден', () => {
  assert.equal(whereDone('cls-druid'), 'у друида');
  assert.equal(whereDone('fight'), 'в разделе «Бой и броски»');
  assert.equal(alsoAt('extra', 'monk'), 'Засчитается и у других классов');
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

