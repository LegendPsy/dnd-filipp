// УЛУЧШЕНИЕ ВИДНО НА КАРТОЧКЕ ТОГО, ЧТО УЛУЧШЕНО (ОЩ-6, ОЩ-7). «Созидательное выступление» и на 14 уровне говорило про один предмет,
// хотя «Созидательное крещендо» даёт сразу несколько: улучшение стояло отдельной строкой среди умений. Старшее умение называет младшее
// полем lifts, карточка говорит об этом сама (engine/ui/lifts.js). Здесь: названо каждое, и строка правда появляется.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { liftsOf, liftText } from '../../engine/ui/lifts.js';
import { featureText } from '../../texts/ru/describe.js';
import { rules2014 } from '../../rules/2014/index.js';
import { domainHero } from '../helpers/cleric2.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const LIST = [...bundle.classes, ...bundle.subclasses].flatMap((/** @type {any} */ o) => o.feats.map((/** @type {any} */ f) => ({ f, o })));

/** Текст называет другое умение с кнопкой, но его карточка от этого не меняется. Новое добавлять с причиной. @type {Record<string, string>} */
const NOT_A_LIFT = {
  'primal-path': 'выбор пути, сама Ярость не меняется',
  'storm-aura': 'своя аура, у неё своя кнопка',
};

/** @param {string} n */
const norm = (n) => n.toLowerCase().replace(/ё/g, 'е');

test('умение, текст которого улучшает другое умение с кнопкой, называет его в lifts или стоит в списке с причиной', () => {
  /** @type {string[]} */
  const bad = [];
  for (const { f, o } of LIST) {
    if (f.acts?.length || f.lifts || NOT_A_LIFT[f.id]) continue;
    const cls = o.cls || o.id;
    const text = norm(String(/** @type {any} */ (featureText({ id: f.id, cls, from: o.id }))?.s || ''));
    for (const x of LIST) {
      if (x.f.id === f.id || (x.o.cls || x.o.id) !== cls || (x.o.cls && x.o.id !== o.id) || !x.f.acts?.length || !x.f.n || x.f.n.length < 5) continue;
      if (text.includes(norm(x.f.n).slice(0, -2))) bad.push(`${o.id}/${f.id} → ${x.f.id}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('у каждого улучшения есть слова для карточки', () => {
  for (const { f, o } of LIST) if (f.lifts) assert.ok(/** @type {any} */ (featureText({ id: f.id, cls: o.cls || o.id, from: o.id }))?.s, f.id);
});

test('Изгнание нежити называет порог своего уровня', () => {
  /** @param {number} n */
  const at = (n) => { const sheet = derive(domainHero('grave', { n }), rules); return liftText({ sheet, rules }, sheet.acts.find((/** @type {any} */ a) => a.id === 'turn-undead')); };
  assert.equal(at(4), '');
  assert.match(at(5), /«Уничтожение нежити».*опасностью 1\/2 и ниже/);
  assert.match(at(8), /опасностью 1 и ниже/);
  assert.match(at(17), /опасностью 4 и ниже/);
});

test('бард школы созидания с 14 уровня: выступление говорит про несколько предметов, вдохновение — про улучшения', () => {
  /** @type {any} */
  let h;
  walk('creation', bundle, (l, x) => { if (l === 14) h = structuredClone(x); }, 'bard');
  const ctx = { sheet: derive(h, rules), rules };
  assert.deepEqual(liftsOf(ctx, ['performance-of-creation']).map((x) => x.id), ['creative-crescendo']);
  assert.deepEqual(liftsOf(ctx, ['bardic-inspiration']).map((x) => x.id).sort(), ['font-of-inspiration', 'mote-of-potential']);
});
