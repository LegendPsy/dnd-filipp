// Свои тексты рас и предысторий (E5): у каждой расы, подрасы, особенности, предыстории и умения есть текст,
// форма записи верна, разметка целая, нет посторонних ключей. Совпадения с dnd.su проверяет скрипт проектной папки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { raceTexts } from '../../texts/ru/races/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';

const rules = rules2014();

/** Какие id особенностей у разных рас значат разное: для них ключ `раса/особенность`. */
const SPLIT = new Set(['flight', 'poison-immunity']);

function raceKeys() {
  const keys = [];
  for (const r of rules.races) {
    keys.push(r.id);
    for (const f of r.feats || []) keys.push(SPLIT.has(f.id) ? `${r.id}/${f.id}` : f.id);
    for (const s of r.subs || []) {
      keys.push(`${r.id}/${s.id}`);
      for (const f of s.feats || []) keys.push(SPLIT.has(f.id) ? `${r.id}/${f.id}` : f.id);
    }
  }
  return [...new Set(keys)];
}

function bgKeys() {
  const keys = [];
  for (const b of rules.backgrounds) {
    keys.push(b.id);
    for (const f of [...(b.feats || []), ...(b.alt || [])]) keys.push(f.id);
    // варианты выбора самой предыстории («Своя предыстория»)
    for (const c of b.choose || []) for (const o of c.from?.opts || []) if (backgroundTexts[o.id]) keys.push(o.id);
  }
  for (const o of rules.options.filter((/** @type {any} */ o) => o.grp === 'bg-feature')) keys.push(o.id);
  return [...new Set(keys)];
}

/** @param {string} id @param {any} t */
function checkShape(id, t) {
  assert.ok(t.s && t.s.length >= 15 && t.s.length <= 140, `${id}: «коротко» ${t.s?.length} знаков`);
  assert.ok(t.f && t.f.length >= 20, `${id}: «полно» слишком короткое`);
  for (const k of ['s', 'f']) {
    const txt = t[k];
    assert.ok(!/[{}]/.test(plain(txt)), `${id}.${k}: непарная скобка разметки`);
    assert.ok(!/  /.test(txt) && txt === txt.trim(), `${id}.${k}: лишние пробелы`);
    for (const p of parseMarkup(txt)) {
      if (p.kind === 'd') assert.ok(DAMAGE_TYPES.includes(p.type || ''), `${id}.${k}: вид урона «${p.type}»`);
      if (p.kind !== 'text') assert.ok(p.text.length > 0, `${id}.${k}: пустая метка`);
    }
  }
}

test('у каждой расы, подрасы и особенности есть свой текст, лишних нет', () => {
  const need = raceKeys();
  for (const k of need) assert.ok(raceTexts[k], `нет текста расы: ${k}`);
  for (const k of Object.keys(raceTexts)) assert.ok(need.includes(k), `лишний ключ рас: ${k}`);
  for (const [k, t] of Object.entries(raceTexts)) checkShape(k, t);
});

test('у каждой предыстории и каждого её умения есть свой текст, лишних нет', () => {
  const need = bgKeys();
  for (const k of need) assert.ok(backgroundTexts[k], `нет текста предыстории: ${k}`);
  for (const k of Object.keys(backgroundTexts)) assert.ok(need.includes(k), `лишний ключ предысторий: ${k}`);
  for (const [k, t] of Object.entries(backgroundTexts)) checkShape(k, t);
});

test('в текстах нет названий кампании мастера', () => {
  const bad = /Страд(?![а-яё])|Барови|Рейвенлофт|Ravenloft|Barovia|Strahd/;
  for (const [k, t] of [...Object.entries(raceTexts), ...Object.entries(backgroundTexts)]) {
    assert.ok(!bad.test(t.s + t.f), `${k}: название кампании`);
  }
});
