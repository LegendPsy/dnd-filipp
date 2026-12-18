// Источник всегда можно почитать (Алексей 2026-12-18: «нажимаешь на сопротивление, там написано, за счёт чего это даётся,
// а возможности нажать и почитать нет… хочу нажать на этого медведя и почитать, что это, откуда, как работает»).
// Ядро называет источник хозяином изменения (Owner: вид и id). Экран делает из него ссылку srcRef (engine/ui/desc.js)
// и кнопку с описанием. Проверка падает, если у какого-нибудь источника ссылки нет или по ней нечего открыть.
//   1. Каждый хозяин из правил: умения классов и подклассов, варианты, черты, черты рас, предыстории, вещи, заклинания, состояния.
//   2. Настоящие герои всех подклассов (3 и 20 уровень): откуда сопротивления и иммунитеты, из чего КД, откуда
//      преимущество и прибавки к броскам — всё, что лист пишет словами «Откуда».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { descOf, srcRef, srcPlain } from '../../engine/ui/desc.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/**
 * Можно ли открыть описание источника. @param {any} ctx @param {any} src
 * @returns {string} пусто — можно; иначе — что не так
 */
const bad = (ctx, src) => {
  if (srcPlain(src)) return '';
  const ref = srcRef(ctx, src);
  if (!ref) return `${src.kind}:${src.id} — нет ссылки`;
  return descOf(ctx, ref) ? '' : `${src.kind}:${src.id} (${src.n || ''}) → ${ref}: нечего показать`;
};

test('у каждого хозяина из правил есть описание по нажатию', () => {
  /** @type {string[]} */
  const miss = [];
  /** @param {any} entry запись sheet.feats @param {string} kind @param {Record<string, string>} [subs] подкласс героя */
  const own = (entry, kind, subs = {}) => {
    const ctx = { rules, sheet: { feats: [entry], acts: [], subs } };
    const m = bad(ctx, { kind, id: entry.id, n: entry.n, cls: entry.cls });
    if (m) miss.push(m);
  };
  for (const c of bundle.classes) for (const f of c.feats || []) own({ id: f.id, n: f.n, kind: 'class', from: c.id, cls: c.id }, 'class');
  for (const s of bundle.subclasses) for (const f of s.feats || []) own({ id: f.id, n: f.n, kind: 'subclass', from: f.id, cls: s.cls }, 'subclass', { [s.cls]: s.id });
  for (const o of bundle.options) own({ id: o.id, n: o.n, kind: 'option', from: o.id }, 'option');
  for (const f of bundle.feats) own({ id: f.id, n: f.n, kind: 'feat', from: f.id }, 'feat');
  for (const r of bundle.races) {
    for (const f of r.feats || []) own({ id: f.id, n: f.n, kind: 'race', from: r.id }, 'race');
    for (const sub of r.subs || []) for (const f of sub.feats || []) own({ id: f.id, n: f.n, kind: 'race', from: `${r.id}/${sub.id}` }, 'race');
  }
  for (const b of bundle.backgrounds) for (const f of b.feats || []) own({ id: f.id, n: f.n, kind: 'bg', from: b.id }, 'bg');
  const ctx = { rules, sheet: { feats: [], acts: [] } };
  for (const it of bundle.items) if (it.mods?.length || it.acts?.length) { const m = bad(ctx, { kind: 'item', id: it.id, n: it.n }); if (m) miss.push(m); }
  for (const sp of bundle.spells) if (sp.eff) { const m = bad(ctx, { kind: 'spell', id: sp.id, n: sp.n }); if (m) miss.push(m); }
  for (const c of bundle.conditions) { const m = bad(ctx, { kind: 'cond', id: c.id }); if (m) miss.push(m); }
  assert.deepEqual(miss, [], 'источники без описания по нажатию');
});

test('всё, что лист называет источником у настоящих героев, нажимается', () => {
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
        /** @type {any[]} */
        const srcs = [
          ...Object.values(sheet.defense?.src || {}).flat(),
          ...(sheet.acParts || []).filter((/** @type {any} */ p) => p.what === 'calc' || p.what === 'mod').map((/** @type {any} */ p) => p.src),
        ];
        for (const q of [{ kind: 'init' }, { kind: 'save', ab: 'con' }, { kind: 'save', ab: 'wis' }, { kind: 'skill', skill: 'perception' }, { kind: 'check', ab: 'str' }]) {
          const info = rollInfo(sheet, /** @type {any} */ (q));
          srcs.push(...[...info.why.adv, ...info.why.dis, ...info.dice].map((/** @type {any} */ x) => x.src));
        }
        for (const s of srcs.filter(Boolean)) {
          n++;
          const m = bad(ctx, s);
          if (m) miss.add(`${cls.id}/${sub.id}: ${m}`);
        }
      }
    }
  }
  assert.ok(n > 100, 'источники нашлись: ' + n);
  assert.deepEqual([...miss], [], 'источники без описания по нажатию');
});

test('сопротивление варвара тотема медведя: «Откуда» ведёт к описанию медведя-тотема, а не зверя', () => {
  /** @type {any} */
  let hero;
  walk('totem-warrior', bundle, (lvl, h) => { if (lvl === 3) hero = structuredClone(h); }, 'barbarian');
  hero.state.act = [{ id: 'rage', src: 'act' }];
  const sheet = derive(hero, rules);
  const ctx = { rules, hero, sheet };
  const srcs = sheet.defense.src['res.acid'] || [];
  assert.ok(srcs.length, 'в ярости у медведя-тотема есть сопротивление кислоте');
  const d = srcs.map((/** @type {any} */ s) => descOf(ctx, srcRef(ctx, s) || ''));
  assert.ok(d.every(Boolean), 'каждый источник открывается');
  assert.ok(d.some((x) => /медвед/i.test(x?.title || '') && /сопротивлен/i.test(x?.text || '')), 'описание медведя-тотема говорит про сопротивление: ' + JSON.stringify(d.map((x) => x?.title)));
});
