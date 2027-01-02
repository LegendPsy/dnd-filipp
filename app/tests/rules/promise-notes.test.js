// ПОЯСНЕНИЕ ЕСТЬ В ПРАВИЛАХ — ОНО ЕСТЬ И В ОКНЕ; И ОПИСАНИЕ СВОЁ, А НЕ ЧУЖОЕ (обе приёмки «Обещаний» 2027-01-01 назвали эти две
// причины пропусков). Обход всех кнопок и умений у героев всех записей; сами окна берут слова из тех же функций, что здесь.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { derive } from '../../engine/core/derive.js';
import { itemSpellFacts } from '../../engine/ui/tabs/charges.js';
import { appRows } from '../../tools/ledger/app.js';
import { actLine, actText, featureText } from '../../texts/ru/describe.js';
import { optionTexts } from '../../texts/ru/features/index.js';
import { classFeatTexts } from '../../texts/ru/features/classes/index.js';
import { raceTexts } from '../../texts/ru/races/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { charFeatTexts } from '../../texts/ru/feats/index.js';
import { pickTexts } from '../../texts/ru/picks.js';
import { B, R, heroes } from '../helpers/promise-twin.js';

/** @typedef {any} Any */
/** Все кнопки и умения, по одному разу: {sheet, a} и {f}. @type {{sheet: Any, a: Any}[]} */
const acts = [];
/** @type {Any[]} */
const feats = [];

before(() => {
  const done = new Set(), seen = new Set();
  for (const row of appRows(B)) {
    const root = row.sec === 'subclasses' ? row.key.split('/')[0] : row.key;
    if (done.has(root) || !(['subclasses', 'races', 'feats', 'options', 'backgrounds'].includes(row.sec) || row.kind === 'item')) continue;
    done.add(root);
    for (const hero of heroes(row)) {
      const sheet = /** @type {Any} */ (derive(hero, R));
      for (const a of sheet.acts) { const k = `a ${a.src?.kind}/${a.src?.id}/${a.src?.cls}/${a.id}`; if (!seen.has(k)) { seen.add(k); acts.push({ sheet, a }); } }
      for (const f of sheet.feats) { const k = `f ${f.kind}/${f.cls}/${f.from}/${f.id}`; if (!seen.has(k)) { seen.add(k); feats.push(f); } }
    }
  }
});

test('заклинание из вещи: пояснение вещи стоит в его окне', () => {
  const list = acts.filter(({ a }) => a.spell && a.src?.kind === 'item' && R.acts.get(a.id)?.a.note);
  assert.ok(list.length > 200, `заклинаний из вещей с пояснением ${list.length}`);
  const low = (/** @type {string} */ s) => s.toLowerCase().replace(/[.!?]$/, '');
  assert.deepEqual(list.filter(({ sheet, a }) => !itemSpellFacts({ sheet, rules: R }, a).notes.some((n) => low(n) === low(R.acts.get(a.id)?.a.note))).map(({ a }) => a.id), []);
});

test('у каждой кнопки есть описание, а у кнопок одной вещи окно говорит о каждой своё', () => {
  const own = acts.filter(({ a }) => !a.spell);
  assert.ok(own.length > 2000, `кнопок ${own.length}`);
  const text = (/** @type {Any} */ a) => { const t = actText(a); return t?.f || t?.s || ''; };
  assert.deepEqual(own.filter(({ a }) => !text(a)).map(({ a }) => `${a.id} (${a.src?.cls || a.src?.kind})`), []);
  // кнопка с пояснением, чьё описание слово в слово стоит у соседней кнопки: без строки о себе окна неотличимы
  const same = own.filter(({ sheet, a }) => {
    const note = R.acts.get(a.id)?.a.note;
    return note && note !== text(a) && !actLine(a, note, sheet.acts)
      && sheet.acts.some((/** @type {Any} */ x) => x.id !== a.id && !x.spell && x.src?.kind === a.src?.kind && x.src?.id === a.src?.id && text(x) === text(a));
  });
  assert.deepEqual(same.map(({ a }) => a.id), []);
});

test('описание не чужое: текст взят у своего класса, расы, черты или варианта', () => {
  /** @type {Map<Any, string[]>} */
  const of = new Map();
  const put = (/** @type {string} */ who, /** @type {Record<string, Any>} */ t) => { for (const k in t) of.set(t[k], [...(of.get(t[k]) || []), who]); };
  for (const c in classFeatTexts) put(`класс ${c}`, classFeatTexts[c]);
  put('вариант', optionTexts); put('раса', raceTexts); put('предыстория', backgroundTexts); put('черта', charFeatTexts); put('выбор', pickTexts);
  /** @type {Record<string, string[]>} */
  const KIN = { race: ['раса'], feat: ['черта'], bg: ['предыстория'], option: ['вариант', 'предыстория'] };
  const bad = [];
  const look = (/** @type {Any} */ t, /** @type {string} */ kind, /** @type {string} */ cls, /** @type {string} */ id) => {
    const who = of.get(t);
    if (!who || who.includes('выбор') || who.includes(`класс ${cls}`) || who.some((w) => KIN[kind]?.includes(w))) return;
    bad.push(`${id} (${cls || kind}): текст из «${who.join(', ')}»`);
  };
  for (const { a } of acts) if (!a.spell && a.src?.kind !== 'item') look(actText(a), a.src?.kind, a.src?.cls, a.id);
  for (const f of feats) look(featureText(f), f.kind, f.cls, f.id);
  assert.deepEqual([...new Set(bad)], []);
});
