// Вопрос в лотке «Против яда? — Да» (Алексей 2026-12-15): прибавка с условием, которое знает только игрок
// (sheet.hints), подтверждена — ядро бросает с ней, как с обычной. Не подтверждена — бросок без неё.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';

const bundle = rules2014();
const rules = makeRules(bundle);

test('Мантия архимага: спасбросок против заклинания — преимущество только после «Да»', () => {
  const sh = derive(WIZ20, rules);
  /** @type {any} */
  const q = { kind: 'save', ab: 'wis' };
  const i0 = rollInfo(sh, q);
  assert.equal(i0.adv, 0);
  assert.ok(i0.hints.some((/** @type {any} */ h) => h.ask.includes('vs:spell')));
  const i1 = rollInfo(sh, { ...q, yes: ['vs:spell'] });
  assert.equal(i1.adv, 1);
  assert.ok(i1.why.adv.some((/** @type {any} */ x) => x.src?.id === 'robe-of-the-archmagi' || /Мантия/.test(x.src?.n || '')));
  assert.equal(rollInfo(sh, { ...q, yes: ['vs:poison'] }).adv, 0);
});

test('roll.save с yes: ядро бросает два к20', () => {
  const r0 = apply(structuredClone(WIZ20), { t: 'roll.save', ab: 'wis' }, rules, { src: () => 0.5 });
  const r1 = apply(structuredClone(WIZ20), { t: 'roll.save', ab: 'wis', yes: ['vs:spell'] }, rules, { src: () => 0.5 });
  assert.ok(!r0.no && !r1.no);
  const a = r0.events.find((/** @type {any} */ e) => Array.isArray(e.dice));
  const b = r1.events.find((/** @type {any} */ e) => Array.isArray(e.dice));
  assert.ok(a && b, 'событие броска');
  assert.equal(a.dice.length, 1);
  assert.equal(b.dice.length, 2);
  assert.equal(b.adv, 1);
});

test('у всех тестовых героев 20 уровня каждая подсказка-преимущество включается своим «Да»', () => {
  let n = 0;
  for (const cls of bundle.classes) for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
    walk(sub.id, bundle, (lvl, h) => {
      if (lvl !== 20) return;
      const sh = derive(h, rules);
      for (const h1 of sh.hints) {
        const m = /^(adv|dis)\.(save|skill|check)(?:-(\w+))?$/.exec(h1.k);
        if (!m) continue;
        const kind = m[2] === 'skill' && !m[3] ? null : m[2];
        if (!kind) continue;
        /** @type {any} */
        const q = kind === 'save' ? { kind: 'save', ab: m[3] || 'dex' } : kind === 'skill' ? { kind: 'skill', skill: m[3] } : { kind: 'check', ab: m[3] || 'str' };
        const i0 = rollInfo(sh, q);
        if (!i0.hints.includes(h1)) continue;
        const i1 = rollInfo(sh, { ...q, yes: h1.ask });
        const want = m[1] === 'adv' ? 1 : -1;
        assert.ok(i1.why[m[1]].some((/** @type {any} */ x) => x.src === h1.src), `${sub.id}: ${h1.k} ${h1.ask}`);
        if (i0.adv === 0 && !i0.why.noadv.length) assert.equal(i1.adv, want, `${sub.id}: ${h1.k} ${h1.ask}`);
        n++;
      }
    }, cls.id);
  }
  assert.ok(n > 20, `проверено ${n}`);
});

test('Слух на обман: «на к20 не меньше 8» к Проницательности против лжи — после «Да»', () => {
  let seen = false;
  walk('inquisitive', bundle, (lvl, h) => {
    if (seen || lvl < 3) return;
    const sh = derive(h, rules);
    /** @type {any} */
    const q = { kind: 'skill', skill: 'insight' };
    const i0 = rollInfo(sh, q);
    const hint = i0.hints.find((/** @type {any} */ x) => x.k === 'roll.min.skill-insight');
    if (!hint) return;
    seen = true;
    assert.equal(i0.min, 0);
    assert.equal(rollInfo(sh, { ...q, yes: hint.ask }).min, 8);
  }, 'rogue');
  assert.ok(seen, 'у плута-сыщика есть Слух на обман');
});
