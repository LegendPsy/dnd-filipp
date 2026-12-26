// «Обучение»: пробные герои настоящие, а уроки говорят с ядром его словами (engine/ui/learn/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { trialHero, TRIAL } from '../../engine/ui/learn/heroes.js';
import { PLAN, LESSONS, CLASSES, EASY_TO_MISS, lessonOf, classTopic } from '../../engine/ui/learn/plan.js';

const rules = makeRules(rules2014());

test('пробный герой есть у каждого класса и собран по правилам', () => {
  assert.equal(CLASSES.length, 13);
  for (const c of CLASSES) assert.ok(TRIAL.includes(c), c);
  for (const c of TRIAL) assert.deepEqual(checkHero(trialHero(c), rules), [], c);
});

test('уроки: имена не повторяются, ссылки ведут на урок', () => {
  const ids = LESSONS.map((l) => l.id);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
  assert.deepEqual(EASY_TO_MISS.filter((id) => !lessonOf(id)), []);
  for (const c of CLASSES) assert.ok(classTopic(c).lessons.every(Boolean), c);
  for (const t of PLAN) assert.ok(t.lessons.length, t.n);
});

test('герой урока стоит в том положении, о котором урок говорит', () => {
  for (const l of LESSONS) {
    let hero = trialHero(l.hero);
    l.set?.(hero);
    assert.deepEqual(checkHero(hero, rules), [], l.id);
    for (const cmd of l.before || []) { const r = apply(hero, cmd, rules); assert.ok(!r.no, `${l.id}: ${cmd.t}: ${JSON.stringify(r.no)}`); hero = r.hero; }
  }
});

test('«вы ещё не пробовали» узнаёт настоящие команды ядра', () => {
  const core = readFileSync(new URL('../../engine/core/apply.js', import.meta.url), 'utf8');
  const used = [...new Set(LESSONS.flatMap((l) => l.use || []))].filter((t) => t !== 'shade' && t !== 'undo');
  assert.deepEqual(used.filter((t) => !core.includes(`'${t}':`) && !new RegExp(`^\\s+${t}[:(,]`, 'm').test(core)), []);
});
