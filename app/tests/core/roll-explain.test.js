// Откуда итог броска (Алексей 2026-12-19: «выпало 9, а 3 не в счёт — почему? +17 — а откуда эти 17?»):
// ядро пишет в бросок части бонуса с именами (parts) и кто дал преимущество или помеху (why);
// roll-explain.js раскладывает это по строкам. Части всегда складываются ровно в бонус броска.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo, modParts } from '../../engine/core/rolls.js';
import { SKILLS, ABILITIES } from '../../engine/format/dict.js';
import { explainRoll } from '../../engine/ui/roll-explain.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { TEMBEL } from '../../samples/tembel.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({
  ...real,
  races: join(FIXTURE.races, real.races || []),
  backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
  items: join(real.items || [], FIXTURE.items),
});
/** Кубик по списку. @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  return () => vals[i++ % vals.length] - 1;
};
/** @param {any} h @param {any} cmd @param {number[]} vals */
const roll = (h, cmd, vals) => {
  const r = apply(structuredClone(h), cmd, rules, { src: seq(vals) });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  const e = r.events.find((/** @type {any} */ x) => x.t === 'roll');
  assert.deepEqual(checkEvent(e), []);
  return e;
};
/** «Итого: 9 + 5 + 3 = 17» сходится с итогом броска. @param {any} e */
const totalOk = (e) => {
  const lines = explainRoll(e);
  const t = lines.find((l) => l.startsWith('Итого'));
  assert.ok(t, 'есть строка «Итого»: ' + lines.join(' | '));
  const m = /^Итого: (.+) = (-?\d+)$/.exec(t.replace(/\u00a0/g, ' '));
  assert.ok(m, t);
  const sum = m[1].replace(/−/g, '-').replace(/\s+/g, '').split(/(?=[+-])/).reduce((s, x) => s + Number(x), 0);
  assert.equal(sum, e.total, t);
  assert.equal(Number(m[2]), e.total);
  return lines;
};

test('спасбросок: модификатор, мастерство и вещи по именам, сложение сходится', () => {
  const e = roll(WIZ20.hero || WIZ20, { t: 'roll.save', ab: 'con' }, [15]);
  const lines = totalOk(e);
  assert.equal(lines[0], 'к20: выпало 15');
  assert.ok(lines.includes('+2 модификатор Телосложения'), lines.join(' | '));
  assert.ok(lines.some((l) => /Посох силы/.test(l)) && lines.some((l) => /Кольцо защиты/.test(l)), lines.join(' | '));
  const f = roll(FIXTURE.hero, { t: 'roll.save', ab: 'con' }, [18]);
  assert.ok(totalOk(f).some((l) => /бонус мастерства \(владение спасброском\)/.test(l)));
});

test('преимущество и помеха: сказано, чьё, какой кубик взят и почему второй не в счёт', () => {
  const e = roll(FIXTURE.hero, { t: 'roll.check', ab: 'dex', skill: 'stealth', adv: 1 }, [9, 3]);
  const lines = totalOk(e);
  assert.match(lines[0], /^к20: выпало 9 и 3\. Преимущество \(слово мастера\): бросают два к20 и берут больший, это 9\. 3 не в счёт$/);
  const d = roll(FIXTURE.hero, { t: 'roll.check', ab: 'cha', skill: 'persuasion', adv: -1 }, [14, 6]);
  assert.match(explainRoll(d)[0], /Помеха \(слово мастера\): бросают два к20 и берут меньший, это 6\. 14 не в счёт/);
});

test('прибавка костью (Благословение и подобное) — своей строкой с именем и кубиком', () => {
  const e = { kind: 'save', dice: [{ d: 20, v: 9 }], mod: 8, total: 17, parts: [{ n: 'модификатор Мудрости', v: 3 }, { n: 'бонус мастерства (владение спасброском)', v: 3 }], plus: [{ d: 4, v: 2, n: 'Благословение' }] };
  const lines = totalOk(e);
  assert.ok(lines.includes('+2 Благословение (бросок к4)'), lines.join(' | '));
});

test('урон оружием: кости, модификатор характеристики, крит', () => {
  const lines = totalOk({ kind: 'dmg', dice: [{ d: 6, v: 3 }, { d: 6, v: 5 }], mod: 4, total: 12, crit: true, parts: [{ n: 'модификатор Силы', v: 4 }] });
  assert.equal(lines[0], '2к6: 3 + 5 = 8');
  assert.ok(lines.includes('Критическое попадание: кости урона бросают вдвое больше'));
  assert.ok(lines.includes('+4 модификатор Силы'));
});

test('части бонуса складываются ровно в бонус каждого броска у тестовых героев (без «других прибавок»)', () => {
  let odd = 0;
  for (const h0 of [FIXTURE.hero, WIZ20.hero || WIZ20, TEMBEL.hero || TEMBEL]) {
    const sh = derive(h0, rules);
    /** @type {any[]} */
    const qs = [
      ...Object.keys(SKILLS).map((s) => ({ kind: 'skill', skill: s })),
      ...ABILITIES.map((a) => ({ kind: 'save', ab: a })),
      ...ABILITIES.map((a) => ({ kind: 'check', ab: a })),
      { kind: 'init' },
      ...sh.attacks.filter((/** @type {any} */ a) => a.hit !== undefined).map((/** @type {any} */ a) => ({ kind: 'attack', attack: a })),
    ];
    for (const q of qs) {
      const info = rollInfo(sh, q);
      const p = modParts(sh, q, info);
      assert.equal(p.reduce((s, x) => s + x.v, 0), info.mod, JSON.stringify(q.skill || q.ab || q.attack?.with));
      if (p.some((x) => /другие прибавки/.test(x.n))) odd++;
    }
  }
  assert.equal(odd, 0, 'всё названо по имени');
});
