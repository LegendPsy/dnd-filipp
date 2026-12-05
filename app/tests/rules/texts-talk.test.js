// Умения «для разговора» (пометка where: 'talk', вкладка «Общение»): у каждого свой текст,
// короткая подпись влезает на карточку в две строки, разметка целая.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { races } from '../../rules/2014/races/index.js';
import { backgrounds } from '../../rules/2014/backgrounds/index.js';
import { metamagic } from '../../rules/2014/options/metamagic.js';
import { featTexts, metamagicTexts } from '../../texts/ru/features/index.js';
import { parseMarkup, plain } from '../../texts/markup.js';

/** Все умения рас (с разновидностями и вариантами выбора) и предысторий. */
function allFeats() {
  const out = [];
  const walk = (/** @type {any} */ f) => {
    out.push(f);
    for (const c of f.choose || []) for (const o of c.from?.opts || []) walk(o);
  };
  for (const r of races) {
    for (const f of r.feats || []) walk(f);
    for (const s of r.subs || []) for (const f of s.feats || []) walk(f);
  }
  for (const b of backgrounds) for (const f of [...(b.feats || []), ...(b.alt || [])]) walk(f);
  return out;
}

test('умения для разговора: у каждого текст, подпись до 50 знаков', () => {
  const talk = allFeats().filter((f) => f.where?.includes('talk'));
  assert.ok(talk.length >= 15, `умений для разговора ${talk.length}`);
  for (const f of talk) {
    const t = featTexts[f.id];
    assert.ok(t, `${f.id}: нет текста`);
    assert.ok(t.s && t.s.length >= 15 && t.s.length <= 50, `${f.id}: подпись ${t.s?.length} знаков`);
    assert.ok(t.f && t.f.length >= 40, `${f.id}: полный текст слишком короткий`);
    assert.ok(!/[{}]/.test(plain(t.f)), `${f.id}: непарная скобка разметки`);
    for (const p of parseMarkup(t.f)) if (p.kind !== 'text') assert.ok(p.text.length > 0, `${f.id}: пустая метка`);
  }
});

test('метамагия для разговора: Неуловимое заклинание', () => {
  const talk = metamagic.filter((m) => m.where?.includes('talk')).map((m) => m.id);
  assert.deepEqual(talk, ['subtle']);
  for (const id of talk) assert.ok(metamagicTexts[id]?.s, `${id}: нет текста`);
});

test('Гильдия: взнос в тексте равен правилам (5 золотых в месяц)', () => {
  assert.match(featTexts['guild-membership'].f ?? '', /5 золотых в месяц/);
});
