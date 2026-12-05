// Умения «для разговора» (пометка where: 'talk', вкладка «Общение»): у каждого полный текст этапа E5
// (или метамагии) и короткая подпись для карточки, которая влезает в две строки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { races } from '../../rules/2014/races/index.js';
import { backgrounds } from '../../rules/2014/backgrounds/index.js';
import { metamagic } from '../../rules/2014/options/metamagic.js';
import { metamagicTexts, talkHints } from '../../texts/ru/features/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { raceFeatText } from '../../texts/ru/races/index.js';

/** Умения рас и предысторий с текстом: [умение, полный текст]. */
function allFeats() {
  /** @type {Array<[any, any]>} */
  const out = [];
  const walk = (/** @type {any} */ f, /** @type {(f:any)=>any} */ text) => {
    out.push([f, text(f)]);
    for (const c of f.choose || []) for (const o of c.from?.opts || []) walk(o, text);
  };
  for (const r of races) {
    const t = (/** @type {any} */ f) => raceFeatText(r.id, f.id);
    for (const f of r.feats || []) walk(f, t);
    for (const s of r.subs || []) for (const f of s.feats || []) walk(f, t);
  }
  for (const b of backgrounds) for (const f of [...(b.feats || []), ...(b.alt || [])]) walk(f, (x) => backgroundTexts[x.id]);
  for (const m of metamagic) out.push([m, metamagicTexts[m.id]]);
  return out;
}

test('умения для разговора: полный текст и подпись до 50 знаков', () => {
  const talk = allFeats().filter(([f]) => f.where?.includes('talk'));
  assert.ok(talk.length >= 55, `умений для разговора ${talk.length}`);
  for (const [f, t] of talk) {
    assert.ok(t?.f || t?.s, `${f.id}: нет полного текста`);
    const h = talkHints[f.id];
    assert.ok(h && h.length >= 15 && h.length <= 50, `${f.id}: подпись «${h}»`);
    assert.ok(h === h.trim() && !/  /.test(h), `${f.id}: лишние пробелы в подписи`);
  }
});

test('подписи только у умений с пометкой «для разговора»', () => {
  const ids = new Set(allFeats().filter(([f]) => f.where?.includes('talk')).map(([f]) => f.id));
  assert.deepEqual(Object.keys(talkHints).filter((k) => !ids.has(k)), []);
});

test('метамагия для разговора: Неуловимое заклинание', () => {
  assert.deepEqual(metamagic.filter((m) => m.where?.includes('talk')).map((m) => m.id), ['subtle']);
});
