// Полнота «Усилений бросков» (Алексей 2026-12-15: «договаривались, что отображается всё, что можно; проверь сам механизм»).
// Раньше блок собирал только умения и вещи с готовым эффектом; заклинания и умения со своей механикой не попадали никуда,
// а проверки, которая бы это заметила, не было. Эта проверка смотрит не на слова, а на дело: каждое заклинание и каждое
// умение правил по очереди «включается» на тестовом волшебнике, и если от этого любой свой бросок (проверка, навык,
// спасбросок, инициатива, спасбросок от смерти) стал лучше — сборщик шторки обязан его узнавать (helpsOwnRoll).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { ABILITIES, SKILLS } from '../../engine/format/dict.js';
import { helpsOwnRoll, rollActs } from '../../engine/ui/side.js';
import { WIZ20 } from '../../samples/wiz20.js';

const rules = makeRules(rules2014());
const base = structuredClone(WIZ20);
base.state.act = [];
/** @type {any[]} */
const ROLLS = [
  ...ABILITIES.map((ab) => ({ kind: 'save', ab })),
  ...ABILITIES.map((ab) => ({ kind: 'check', ab })),
  ...Object.keys(SKILLS).map((skill) => ({ kind: 'skill', skill })),
  { kind: 'init' }, { kind: 'death' },
];
/** Насколько броски лучше: преимущество, «не ниже», ещё к20, знамение, прибавка числом или костью. @param {any} sh */
const score = (sh) => ROLLS.map((q) => {
  const i = rollInfo(sh, q);
  return [i.adv, i.min, i.luck ? 1 : 0, i.fate ? 1 : 0, i.mod, i.dice.filter((/** @type {any} */ d) => !String(d.f).startsWith('-')).length];
});
const s0 = score(derive(base, rules));
/** Стал ли хоть один бросок лучше, если эффект действует на героя. @param {any} a запись state.act */
const better = (a) => {
  const h = structuredClone(base);
  // go: кость «потрачу сам» (Указание) тоже считается включённой — как после «Добавить» в лотке
  h.state.act = [{ ...a, go: true }];
  let sh;
  try { sh = derive(h, rules); } catch { return false; }
  return score(sh).some((row, i) => row.some((v, k) => v > s0[i][k]));
};

test('каждое заклинание, которое улучшает свой бросок, сборщик шторки узнаёт', () => {
  const miss = [];
  for (const sp of rules.spells.values()) {
    if (!sp.eff || sp.eff.them) continue;
    const ways = sp.eff.pick ? sp.eff.pick.map((/** @type {any} */ p) => p.id) : [undefined];
    if (ways.some((way) => better({ id: sp.id, src: 'spell', opts: { self: true, ...(way ? { way } : {}) } })) && !helpsOwnRoll(sp.eff)) miss.push(`${sp.id} ${sp.n}`);
  }
  assert.deepEqual(miss, [], 'заклинания помогают броску, но в «Усилениях бросков» их бы не было');
});

test('каждое умение и вещь, которые улучшают свой бросок, сборщик шторки узнаёт', () => {
  const miss = [];
  for (const [id, x] of rules.acts.entries()) {
    const def = x.a;
    // auto — работает само; special — многодневное (изучить книгу): усилением броска не считается
    if (!def?.eff || def.cost === 'auto' || def.cost === 'special' || def.eff.them) continue;
    // src 'item': ядро ищет такое действие во всех правилах, даже если у волшебника его нет
    if (better({ id, src: 'item', opts: { self: true } }) && !helpsOwnRoll(def.eff)) miss.push(`${id} ${def.n}`);
  }
  assert.deepEqual(miss, [], 'умения помогают броску, но в «Усилениях бросков» их бы не было');
});

test('тестовый волшебник 20 уровня: в шторке Знамение, Везунчик до броска, Ускорение, Зелье героизма', () => {
  const ids = rollActs(rules, derive(WIZ20, rules), WIZ20).filter((a) => a.now).map((a) => a.id);
  for (const id of ['portent-self', 'lucky-pre', 'spell:haste', 'potion-of-heroism-use']) assert.ok(ids.includes(id), id);
});

test('проверка полноты не пустая: она видит, что Указание, Благословение, Поток хаоса и Зелье героизма помогают', () => {
  for (const id of ['guidance', 'bless', 'haste']) assert.ok(better({ id, src: 'spell', opts: { self: true } }), id);
  for (const id of ['tides-of-chaos', 'potion-of-heroism-use', 'lucky-pre']) assert.ok(better({ id, src: 'item', opts: { self: true } }), id);
});
