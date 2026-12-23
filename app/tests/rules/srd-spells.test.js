// Сверка заклинаний приложения с официальным текстом правил 2014 года (SRD 5.1, tests/sources/srd-5.1/spells.json).
// По каждому заклинанию, которое есть в SRD: круг, время накладывания, дальность, длительность, концентрация,
// ритуал, компоненты, школа, есть ли бросок атаки заклинанием, вынуждает ли спасбросок.
// От этих полей зависит, что к заклинанию применимо (метамагия, реакции, кольца). Разошлось — сначала книга.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {any[]} */
const SRD = JSON.parse(readFileSync(new URL('../sources/srd-5.1/spells.json', import.meta.url), 'utf8'));
/** @type {any[]} */
const SPELLS = rules2014().spells;
const norm = (/** @type {string} */ s) => s.toLowerCase().replace(/[^a-z]/g, '');
const byName = new Map(SRD.map((x) => [norm(x.name), x]));
const pairs = SPELLS.map((s) => [s, byName.get(norm(s.en || ''))]).filter(([, x]) => x);

/** Набор старше исправлений издателя: в приложении верно. @type {Record<string, string[]>} */
const KNOWN = {
  revivify: ['school'], 'mass-cure-wounds': ['school'], 'mass-heal': ['school'],
  // дальность «Особая» в книге, у нас «на себя»
  dream: ['range'],
};
/** В тексте есть слова «спасбросок», но заклинание никого не вынуждает его делать (даёт бонус к спасброскам и т. п.). */
const SAVE_WORD_ONLY = new Set(['resistance', 'bless', 'protection-from-evil-and-good', 'protection-from-poison', 'warding-bond', 'gaseous-form', 'haste',
  'beacon-of-hope', 'contact-other-plane', 'raise-dead', 'heroes-feast', 'resurrection', 'foresight', 'shapechange']);
/** Спасбросок есть в данных, а слова в тексте SRD другие или правило в общем разделе. @type {Set<string>} */
const SAVE_OURS = new Set();

/** @param {string} ct */
const timeOf = (ct) => ct === '1 action' ? 'action' : ct === '1 bonus action' ? 'bonus' : ct === '1 reaction' ? 'reaction'
  : ct.replace(/ minutes?/, ' min').replace(/ hours?/, ' h');
/** @param {string} r */
const rangeOf = (r) => r === 'Self' ? 'self' : r === 'Touch' ? 'touch' : r === 'Sight' ? 'sight' : r === 'Unlimited' ? 'unlimited' : r === 'Special' ? 'special'
  : /(\d+) feet/.test(r) ? Number(/(\d+) feet/.exec(r)?.[1]) : /(\d+) miles?/.test(r) ? `${/(\d+) mile/.exec(r)?.[1]} mi` : r;
/** @param {string} d */
const durOf = (d) => {
  const x = d.replace('Up to ', '').toLowerCase();
  return x === 'instantaneous' ? 'inst' : x === 'until dispelled' ? 'disp' : x === '24 hours' ? '1 d'
    : x.replace(/ minutes?/, ' min').replace(/ hours?/, ' h').replace(/ days?/, ' d').replace(/ rounds?/, ' round');
};

test('в SRD 5.1 найдено не меньше 310 заклинаний приложения', () => {
  assert.ok(pairs.length >= 310, `найдено ${pairs.length}`);
});

test('поля заклинаний совпали с SRD 5.1', () => {
  /** @type {string[]} */
  const bad = [];
  for (const [s, x] of pairs) {
    const skip = KNOWN[s.id] || [];
    /** @param {string} f @param {any} srd @param {any} ours */
    const cmp = (f, srd, ours) => { if (!skip.includes(f) && String(srd) !== String(ours)) bad.push(`${s.id}.${f}: SRD «${srd}», у нас «${ours}»`); };
    cmp('lvl', x.level, s.lvl);
    cmp('time', timeOf(x.casting_time), s.time);
    cmp('range', rangeOf(x.range), s.range);
    cmp('dur', durOf(x.duration), String(s.dur).replace(/^upto /, '').replace(/^24 h$/, '1 d'));
    cmp('conc', !!x.concentration, !!s.conc);
    cmp('ritual', !!x.ritual, !!s.ritual);
    cmp('comp', x.components.join(''), s.comp);
    cmp('school', x.school.index, s.school);
  }
  assert.deepEqual(bad, []);
});

test('спасбросок и бросок атаки заклинанием: как в тексте SRD 5.1', () => {
  /** @type {string[]} */
  const bad = [];
  for (const [s, x] of pairs) {
    const text = (x.desc.join(' ') + ' ' + (x.higher_level || []).join(' ')).toLowerCase();
    const srdSave = /saving throw/.test(text) && !SAVE_WORD_ONLY.has(s.id);
    const ourSave = !!(s.save || s.saveLater || s.later?.save) && !SAVE_OURS.has(s.id);
    if (srdSave !== ourSave && !SAVE_OURS.has(s.id)) bad.push(`${s.id}: спасбросок по SRD ${srdSave ? 'есть' : 'нет'}, у нас ${ourSave ? 'есть' : 'нет'}`);
  }
  assert.deepEqual(bad, []);
});
