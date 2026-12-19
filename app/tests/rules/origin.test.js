// Откуда это у героя (Алексей 2026-12-19, снимок «Медведь — Варвар»: «Что это? Откуда? Способность, черта, класс,
// подкласс? Где я это выбирал? Исправь, найди, где не так, и сделай в остальных так же»).
// У каждого описания под заголовком: ВИД (умение класса, умение подкласса, выбор внутри подкласса, черта, черта расы,
// умение предыстории…), ЦЕПОЧКА родителей, каждый нажимается и открывается, и КОГДА получено.
// Проверка падает, если у какого-нибудь умения героя или у ссылки справки нет вида, родитель не открывается,
// цепочка пустая там, где родитель есть, или вместо названия на экране служебный id.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { descOf, srcRef, hasDesc } from '../../engine/ui/desc.js';
import { originOfFeat, originOfSrc, tidyChain } from '../../engine/ui/origin.js';
import { TEMBEL } from '../../samples/tembel.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/** Вид, у которого родитель обязательно есть. */
const NEEDS_PARENT = new Set(['class', 'common', 'subclass', 'race', 'bg']);

/**
 * Что не так с «откуда». @param {any} ctx @param {any} o @param {string} what @param {boolean} parent
 * @returns {string[]}
 */
const badOrigin = (ctx, o, what, parent) => {
  if (!o) return [`${what}: нет «откуда»`];
  /** @type {string[]} */
  const out = [];
  if (!o.kind) out.push(`${what}: нет вида`);
  if (parent && !o.chain.length) out.push(`${what}: пустая цепочка`);
  for (const st of o.chain) {
    if (!st.n) out.push(`${what}: звено без имени`);
    else if (!st.ref || !hasDesc(ctx, st.ref)) out.push(`${what}: «${st.n}» не открывается (${st.ref})`);
    else if (/^[a-z0-9/-]+$/.test(st.n)) out.push(`${what}: вместо имени id «${st.n}»`);
  }
  return out;
};

test('у каждого умения героев всех подклассов (3 и 20 уровень) есть вид, цепочка и когда получено', () => {
  /** @type {Set<string>} */
  const miss = new Set();
  let n = 0;
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      /** @type {any[]} */
      const snaps = [];
      walk(sub.id, bundle, (lvl, hero) => { if (lvl === 3 || lvl === 20) snaps.push(structuredClone(hero)); }, cls.id);
      for (const h of snaps) {
        const sheet = derive(h, rules);
        const ctx = { rules, hero: h, sheet };
        for (const f of sheet.feats) {
          n++;
          const what = `${cls.id}/${sub.id}: ${f.kind}:${f.id}`;
          const o = originOfFeat(ctx, f);
          const parent = NEEDS_PARENT.has(f.kind) || (f.kind === 'option' && !!f.ch);
          for (const m of badOrigin(ctx, o, what, parent)) miss.add(m);
          if (parent && !tidyChain(o.chain, f.n).length) miss.add(`${what}: на экране цепочка пустая (одни повторы имени)`);
          if ((f.kind === 'class' || f.kind === 'subclass' || f.kind === 'option') && f.k && !/уровне/.test(o.when || '')) miss.add(`${what}: не сказано, на каком уровне (${o.when})`);
          // то же видно в окне описания по нажатию (источник «Откуда: …»)
          const ref = srcRef(ctx, { kind: f.kind, id: f.id, cls: f.cls });
          const d = ref ? descOf(ctx, ref) : undefined;
          if (d && (!d.origin || d.sub !== d.origin.kind)) miss.add(`${what}: в описании ${ref} нет вида под заголовком`);
          if (d && /^[a-z0-9/-]+$/.test(d.title)) miss.add(`${what}: заголовок описания — id «${d.title}»`);
        }
        // действия с хозяином-умением: «Ярость» — откуда
        for (const a of sheet.acts || []) {
          if (!a.src || !['class', 'subclass', 'option', 'feat', 'race', 'bg', 'common'].includes(a.src.kind)) continue;
          const o = originOfSrc(ctx, a.src, a.n);
          for (const m of badOrigin(ctx, o, `${cls.id}/${sub.id}: действие ${a.id}`, true)) miss.add(m);
          const d = descOf(ctx, 'act:' + a.id);
          if (d && !d.origin) miss.add(`${cls.id}/${sub.id}: в описании действия ${a.id} нет «откуда»`);
        }
      }
    }
  }
  assert.ok(n > 1000, 'умений проверено: ' + n);
  assert.deepEqual([...miss], [], 'умения без понятного «откуда»');
});

test('у каждой ссылки справки на умение, вариант, черту, расу, подкласс есть вид и открывающиеся родители', () => {
  const ctx = { rules, sheet: { feats: [], acts: [] } };
  /** @type {string[]} */
  const miss = [];
  /** @param {string} ref @param {boolean} parent */
  const check = (ref, parent) => {
    const d = descOf(ctx, ref);
    if (!d) return; // нечего показать — не нажимается вовсе (это ловит describe-all)
    if (/^[a-z0-9/-]+$/.test(d.title)) miss.push(`${ref}: заголовок — id`);
    miss.push(...badOrigin(ctx, d.origin, ref, parent));
  };
  for (const c of bundle.classes) { check('cls:' + c.id, false); for (const f of c.feats || []) check(`cf:${c.id}:${f.id}`, true); }
  for (const s of bundle.subclasses) { check('sub:' + s.id, true); for (const f of s.feats || []) check(`cf:${s.id}:${f.id}`, true); }
  for (const o of bundle.options) check('opt:' + o.id, false);
  for (const f of bundle.feats) check('feat:' + f.id, false);
  for (const r of bundle.races) {
    check('race:' + r.id, false);
    for (const f of r.feats || []) check(`rf:${r.id}:${f.id}`, true);
    for (const s of r.subs || []) check(`race:${r.id}/${s.id}`, true);
  }
  for (const b of bundle.backgrounds) check('bg:' + b.id, false);
  assert.deepEqual(miss, [], 'описания без понятного «откуда»');
});

test('Тембель: «Медведь» — выбор внутри подкласса, Варвар → Путь тотемного воина → Тотемный дух, на 3 уровне', () => {
  const sheet = derive(TEMBEL, rules);
  const ctx = { rules, hero: TEMBEL, sheet };
  const bear = /** @type {any} */ (sheet.feats).find((/** @type {any} */ f) => f.id === 'totem-spirit-bear');
  const d = descOf(ctx, /** @type {string} */ (srcRef(ctx, { kind: 'option', id: bear.id })));
  assert.equal(d?.title, 'Медведь');
  assert.equal(d?.sub, 'Выбор внутри подкласса');
  assert.deepEqual(d?.origin?.chain.map((s) => s.n), ['Варвар', 'Путь тотемного воина', 'Тотемный дух']);
  assert.deepEqual(d?.origin?.chain.map((s) => s.ref), ['cls:barbarian', 'sub:totem-warrior', 'cf:totem-warrior:totem-spirit']);
  assert.equal(d?.origin?.when, 'Выбрано на 3 уровне варвара.');
  // без героя (слово «Медведь» в тексте) — тоже понятно, откуда
  const d0 = descOf({ rules, sheet: { feats: [], acts: [] } }, 'opt:totem-spirit-bear');
  assert.equal(d0?.title, 'Медведь', 'заголовок — имя, а не id');
  assert.deepEqual(d0?.origin?.chain.map((s) => s.n), ['Варвар', 'Путь тотемного воина', 'Тотемный дух']);
  // расовое и предыстория
  const race = descOf(ctx, 'own:race:hidden-step');
  assert.equal(race?.sub, 'Черта расы');
  assert.deepEqual(race?.origin?.chain.map((s) => s.n), ['Фирболг']);
  const rage = descOf(ctx, 'own:class:rage');
  assert.equal(rage?.origin?.when, 'Получено на 1 уровне варвара.');
});

test('черта, взятая вместо увеличения характеристик, говорит, на каком уровне какого класса', () => {
  const ctx = { rules, sheet: { feats: [{ id: 'alert', n: 'Бдительный', kind: 'feat', from: 'alert', ch: 'asi', by: 'fighter', k: 4 }], acts: [] } };
  const d = descOf(ctx, 'feat:alert');
  assert.equal(d?.sub, 'Черта');
  assert.equal(d?.origin?.when, 'Выбрана на 4 уровне воина вместо увеличения характеристик.');
  assert.deepEqual(d?.origin?.chain.map((s) => s.n), ['Воин', 'Увеличение характеристик']);
});
