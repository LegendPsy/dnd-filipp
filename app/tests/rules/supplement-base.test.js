// База «как работает» для подклассов и черт не из SRD (tests/sources/supplements):
// каждая запись есть в приложении, у каждой ссылка на книгу и короткая цитата, длинных цитат нет.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rules2014 } from '../../rules/2014/index.js';

/** @param {string} f */
const load = (f) => JSON.parse(readFileSync(new URL(`../sources/supplements/${f}.json`, import.meta.url), 'utf8'));
/** @type {any[]} */
const SUBS = load('subclasses');
/** @type {any[]} */
const FEATS = load('feats');
/** @type {any[]} */
const SPELLS = load('spells');
const R = rules2014();
/** @type {Map<string, any>} */
const OUR_SUBS = new Map(Object.values(R.subclasses).map((/** @type {any} */ s) => [s.id, s]));
/** @type {Set<string>} */
const OUR_FEATS = new Set(R.feats.map((/** @type {any} */ f) => f.id));

test('подклассы базы есть в приложении, умения тоже', () => {
  assert.equal(SUBS.length, 108);
  /** @type {string[]} */
  const bad = [];
  for (const s of SUBS) {
    const o = OUR_SUBS.get(s.id);
    if (!o) { bad.push(`${s.id}: нет подкласса`); continue; }
    if (!s.url) bad.push(`${s.id}: нет ссылки на dnd.su`);
    const ids = new Set((o.feats || []).map((/** @type {any} */ f) => f.id));
    for (const f of s.features) {
      if (!ids.has(f.id)) bad.push(`${s.id}/${f.id}: нет умения`);
      if (!f.noOriginal && !f.quote) bad.push(`${s.id}/${f.id}: нет цитаты`);
    }
  }
  assert.deepEqual(bad, []);
});

test('черты базы есть в приложении', () => {
  assert.equal(FEATS.length, 104);
  for (const f of FEATS) {
    assert.ok(OUR_FEATS.has(f.id), `${f.id}: нет черты`);
    assert.ok(f.url && f.quote, `${f.id}: нет ссылки или цитаты`);
  }
});

test('цитаты короткие (платные книги дословно не кладём)', () => {
  /** @type {string[]} */
  const long = [];
  /** @param {any} o @param {string} where */
  const walk = (o, where) => {
    if (Array.isArray(o)) { o.forEach((x) => walk(x, where)); return; }
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (k === 'quote') for (const q of Object.values(v)) { if (String(q).split(/\s+/).length > 14) long.push(`${where}: ${q}`); }
      else if (k === 'limits') for (const q of v) { if (String(q).split(/\s+/).length > 14) long.push(`${where}: ${q}`); }
      else walk(v, o.id || where);
    }
  };
  walk(SUBS, 'subclasses'); walk(FEATS, 'feats'); walk(SPELLS, 'spells');
  assert.deepEqual(long, []);
});
