// Свои тексты заклинаний (тред D3): есть у каждой записи, разметка целая, цифры в тексте равны данным.
// Совпадений с dnd.su проверяет скрипт в проектной папке «тексты-чародея» (сам dnd.su в репозиторий не кладём).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toDice, showDice } from '../../engine/format/formula.js';
import { spells } from '../../rules/2014/spells/index.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';
import { WIZARD_IDS, CLERIC_IDS, WARLOCK_IDS, PALADIN_IDS, RANGER_IDS, BARD_IDS, ARTIFICER_IDS, ITEM_SPELL_IDS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

/** Заклинания, текстов которых ещё нет (тред D3 идёт по кругам); вносишь текст — вычёркиваешь. */
const PENDING_LEVELS = [];
/** Тексты есть у всех заклинаний (тред «Описания всему», 2026-12-13). */
const PENDING_IDS = [];

const DICE = /\d+к\d+/g;
/** Кости формулы при заданных переменных, например «2к8 + 1к6» → ['2к8', '1к6'].
 * @param {string} f @param {Record<string, number>} v */
const diceOf = (f, v) => { try { return showDice(toDice(f, v)).match(DICE) || []; } catch { return []; } };

/** Формулы с костями у заклинания. @param {any} raw */
function formulas(raw) {
  const s = wholeSpell(raw);
  const out = [];
  for (const d of s.dmg || []) out.push(d.d);
  for (const k of ['heal', 'thp', 'roll']) if (s[k]) out.push(s[k]);
  // урон себе от кнопки заклинания (Телепортация не удалась, безумие Связи с иным планом)
  for (const a of raw.eff?.acts || []) if (a.hurts?.d) out.push(a.hurts.d);
  return out;
}

/** Кости при начальном круге (у заговора ступень 1). @param {any} s */
function baseDice(s) {
  const v = s.lvl === 0 ? { tier: 1, slot: 1, 'spell.mod': 0 } : { slot: s.lvl, tier: 1, 'spell.mod': 0 };
  // эффект, который копит (tally, n — ваши закончившиеся ходы): кость за один ход текст тоже называет
  return [...formulas(s).flatMap((f) => diceOf(f, { ...v, n: 0 })), ...(s.eff?.tally ? ['1к6'] : [])];
}

/** Все кости, которые текст «как растёт» вправе называть: ступени, круги выше и приросты. @param {any} s */
function growthDice(s) {
  const set = new Set();
  const vars = [];
  if (s.lvl === 0) for (let t = 1; t <= 4; t++) vars.push({ tier: t, slot: t, 'spell.mod': 0 });
  else for (let k = 0; k <= 8; k++) vars.push({ slot: Math.min(9, s.lvl + k), tier: 1, 'spell.mod': 0 });
  for (const f of formulas(s)) {
    const per = vars.map((v) => diceOf(f, v));
    for (const p of per) for (const d of p) set.add(d);
    // прирост за круг: разница числа костей между соседними значениями
    for (let i = 1; i < per.length; i++) {
      per[i].forEach((d, j) => {
        const a = per[i - 1][j]; if (!a) return;
        const [n1, m1] = a.split('к').map(Number); const [n2, m2] = d.split('к').map(Number);
        if (m1 === m2 && n2 > n1) set.add(`${n2 - n1}к${m2}`);
      });
    }
  }
  return set;
}

const withText = spells.filter((s) => spellTexts[s.id]);

test('тексты: у каждого заклинания пройденных кругов есть текст, лишних записей нет', () => {
  const must = spells.filter((s) => !PENDING_LEVELS.includes(s.lvl) && !PENDING_IDS.includes(s.id));
  assert.deepEqual(must.filter((s) => !spellTexts[s.id]).map((s) => s.id), []);
  const ids = new Set(spells.map((s) => s.id));
  assert.deepEqual(Object.keys(spellTexts).filter((id) => !ids.has(id)), []);
});

test('тексты: поля на месте, коротко действительно коротко, разметка целая, виды урона известны', () => {
  for (const s of withText) {
    const t = spellTexts[s.id];
    assert.ok(t.s && t.s.length >= 15 && t.s.length <= 140, `${s.id}: «коротко» ${t.s?.length} знаков`);
    assert.ok(t.f && t.f.length >= 60, `${s.id}: «полно» слишком короткое`);
    for (const [k, txt] of /** @type {[string,string][]} */ ([['s', t.s], ['f', t.f], ['up', t.up || '']])) {
      assert.ok(!/[{}]/.test(plain(txt)), `${s.id}.${k}: непарная скобка разметки`);
      assert.ok(!/  /.test(txt) && txt === txt.trim(), `${s.id}.${k}: лишние пробелы`);
      for (const p of parseMarkup(txt)) {
        if (p.kind === 'd') assert.ok(DAMAGE_TYPES.includes(p.type || ''), `${s.id}.${k}: вид урона «${p.type}»`);
        if (p.kind === 'text') continue;
        assert.ok(p.text.length > 0, `${s.id}.${k}: пустая метка`);
      }
    }
  }
});

test('тексты: кости урона и лечения в тексте равны данным', () => {
  for (const s of withText) {
    const t = spellTexts[s.id];
    const base = baseDice(s);
    const marked = parseMarkup(t.f).filter((p) => ['d', 'h', 'r'].includes(p.kind)).flatMap((p) => p.text.match(DICE) || []);
    const markedDmg = parseMarkup(t.f).filter((p) => ['d', 'h'].includes(p.kind)).flatMap((p) => p.text.match(DICE) || []);
    // каждая кость данных названа в тексте
    for (const d of base) assert.ok(marked.includes(d), `${s.id}: в тексте нет ${d} (данные: ${base.join(', ')})`);
    // каждая кость урона и лечения в тексте есть в данных (кроме заклинаний без костей в данных)
    if (base.length) for (const d of markedDmg) assert.ok(base.includes(d), `${s.id}: в тексте ${d}, в данных ${base.join(', ')}`);
    // «как растёт»: только кости из ступеней, кругов выше и приростов
    if (t.up && base.length) {
      const allow = growthDice(s);
      for (const p of parseMarkup(t.up).filter((x) => ['d', 'h', 'r'].includes(x.kind))) for (const d of p.text.match(DICE) || []) assert.ok(allow.has(d), `${s.id}.up: ${d} не следует из данных (${[...allow].join(', ')})`);
    }
  }
});
