// Слова нового уровня (engine/ui/level-words.js): у каждого изменения и у каждого шага есть имя, у нового умения — описание.
// Проходит все подклассы 13 классов со 2 по 20 уровень и все черты: новое правило без слов роняет проверку здесь, а не
// всплывает пустой строкой у игрока.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { leveler } from '../../engine/create/levelup.js';
import { gainCells, gainPower, gainTags, gainFeats, nameless, stepWords, newCircle, effectChips } from '../../engine/ui/level-words.js';
import { walk } from '../rules/helpers.js';

const bundle = rules2014();
const R = makeRules(bundle);
const L = leveler(R);

/** Слово, которое не должно попасть на экран: служебное, латиница, пусто. @param {string} s */
const odd = (s) => !s || /undefined|NaN|\[object|null/.test(s) || /[A-Za-z]{3,}/.test(s.replace(/\b[IVX]+\b/g, ''));
/** Общий ответ «Сделайте выбор» значит, что шагу не дали слов; «+1 к чему» — часть шага черты, своих слов не просит. @param {any} q @param {string} where @param {Set<string>} bad */
function checkStep(q, where, bad) {
  if (q.kind === 'plus') return;
  const w = stepWords(q);
  if (odd(w.title)) bad.add(`заголовок «${w.title}» — ${where}, ${q.id}`);
  if (odd(w.short) || w.short.length > 24) bad.add(`слово кнопки «${w.short}» — ${where}, ${q.id}`);
  if (/Сделайте выбор/.test(w.todo) && ![...bad].some((x) => x.includes(`: «${q.title}» —`))) bad.add(`нет слова «Выберите …»: «${q.title}» — ${where}, ${q.id}`);
  if (q.kind === 'swap' && !/^(Заменить|Сменить)/.test(w.swap)) bad.add(`замена «${w.swap}» — ${where}, ${q.id}`);
}

for (let part = 0; part < 2; part++) {
  test(`у каждого уровня каждого подкласса есть слова (часть ${part + 1} из 2)`, () => {
    /** @type {Set<string>} */
    const bad = new Set();
    let levels = 0;
    const subs = bundle.subclasses.filter((/** @type {any} */ _s, /** @type {number} */ i) => i % 2 === part);
    for (const sub of subs) {
      /** @type {any} */
      let was = null;
      walk(sub.id, bundle, (lvl, hero) => {
        const now = structuredClone(hero);
        if (was) {
          levels += 1;
          const e = now.build.lv[now.build.lv.length - 1];
          const where = `${sub.n}, ${lvl} уровень`;
          const dr = L.start(was, e.cls, e);
          for (const q of L.questions(was, dr)) if (q.kind !== 'hp') checkStep(q, where, bad);
          const g = L.diff(was, dr);
          if (!g) { bad.add(`разницы нет — ${where}`); was = now; return; }
          for (const id of nameless(g)) bad.add(`у числа «${id}» нет имени — ${where}`);
          for (const c of [...gainCells(R, g, { scores: true }), ...gainPower(R, g)]) {
            if (odd(c.n)) bad.add(`имя числа «${c.n}» (${c.k}) — ${where}`);
            if (odd(c.to) || c.from === c.to) bad.add(`число «${c.n}»: «${c.from}» → «${c.to}» — ${where}`);
          }
          for (const t of gainTags(R, g)) for (const x of t.xs) if (odd(x.n)) bad.add(`метка «${t.n}: ${x.n}» — ${where}`);
          for (const f of gainFeats(R, g)) if (odd(f.n) || !f.s) bad.add(`умение «${f.n}» без предложения — ${where}`);
          const c = newCircle(g);
          // класс один: ячейки нового круга и сами заклинания приходят вместе
          assert.ok(c.learn <= 9 && c.slots === 0, where);
        }
        was = now;
      }, sub.cls);
    }
    assert.ok(levels >= subs.length * 19, `прошли ${levels} уровней`);
    assert.deepEqual([...bad].slice(0, 20), []);
  });
}

test('у каждого выбора внутри каждой черты есть слова, и черта берётся до конца', () => {
  /** @type {Set<string>} */
  const bad = new Set();
  let feats = 0;
  for (const [sub, cls] of [['champion', 'fighter'], ['evocation', 'wizard']]) {
    /** @type {any} */
    let h = null;
    const id = bundle.subclasses.find((/** @type {any} */ s) => s.cls === cls && s.id.includes(sub))?.id;
    walk(id, bundle, (l, x) => { if (l === 3) h = structuredClone(x); }, cls);
    h.house = { ...h.house, opt: { ...h.house?.opt, feats: true } };
    const d0 = L.start(h, cls);
    const asi = L.questions(h, d0).find((q) => q.kind === 'asi');
    for (const f of asi?.feats || []) {
      feats += 1;
      let dr = L.answer(h, d0, 'asi', { feat: f.id });
      const mine = () => L.questions(h, dr).filter((q) => q.src?.owner?.kind === 'feat' || q.kind === 'plus');
      for (let i = 0; i < 14; i++) {
        for (const q of mine()) checkStep(q, `черта «${f.n}»`, bad);
        const q = mine().find((x) => !x.done);
        if (!q) break;
        const ok = q.options.filter((o) => o.ok).slice(0, q.n).map((o) => o.id);
        if (ok.length < q.n) { bad.add(`черта «${f.n}»: «${q.title}» — выбрать нечего`); break; }
        dr = L.answer(h, dr, q.id, q.kind === 'plus' ? Object.fromEntries(ok.map((a) => [a, 1])) : q.n === 1 ? ok[0] : ok);
      }
      const left = mine().filter((q) => !q.done);
      if (left.length) bad.add(`черта «${f.n}» не закрылась: ${left.map((q) => q.title).join(', ')}`);
    }
  }
  assert.ok(feats > 80, `черт проверено ${feats}`);
  assert.deepEqual([...bad].slice(0, 20), []);
});

test('что изменит «Харизма +2» у чародея: сложность и атака заклинаний, спасбросок, навыки одной плашкой', () => {
  /** @type {any} */
  let h = null;
  walk('wild-magic', bundle, (l, x) => { if (l === 3) h = structuredClone(x); }, 'sorcerer');
  const dr = L.start(h, 'sorcerer');
  const chips = effectChips(R, L.effect(h, dr, 'asi', { ab: { cha: 2 } }));
  const names = chips.map((c) => c.n).join(' | ');
  assert.match(names, /Сложность заклинаний/);
  assert.match(names, /Атака заклинанием/);
  assert.match(names, /Спасбросок Харизмы/);
  assert.match(names, /Навыки Харизмы/);
  assert.ok(chips.every((c) => c.up), names);
});
