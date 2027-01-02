// @ts-check
// Свои слова заклинания против его же чисел: одна проверка на все годы правил (texts.test.js — 2014, spells-2024.test.js — 2024).
import assert from 'node:assert/strict';
import { toDice, showDice } from '../../engine/format/formula.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';
import { wholeSpell } from './spell-book.js';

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

/** Поля на месте, «коротко» коротко, разметка целая. @param {any} s запись @param {any} t её слова */
export function textShape(s, t) {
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

/** Кости урона и лечения в словах равны данным. @param {any} s запись @param {any} t её слова */
export function textDice(s, t) {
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
