// Значки запасов (Алексей 2026-12-15): ЗНАЧОК = КАКОЙ ЗАПАС, ЦВЕТ = ОТКУДА.
// «Если у разных запасов одинаковый значок, игрок решит, что потратится оба, — и при мультиклассе вся идея ломается».
// Проверки без браузера: у каждого запаса из правил есть свой значок, два разных запаса не делят рисунок.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { ICON, GLYPH, COLORS } from '../../engine/ui/res-icons.js';
import { iconKey } from '../../engine/ui/res.js';

// Один рисунок на несколько id можно только там, где по правилам это одна кучка или одно и то же умение
// в разных доменах (герою не взять два домена жреца).
const SHARED = [
  ['superiority-dice', 'superior-technique-die', 'martial-adept-die'], // кости превосходства: «добавляются к уже имеющимся»
  ['divine-intervention', 'divine-intervention-sure'], // одно умение жреца: до 19 уровня с броском, с 20 без него
  ['master-scrivener', '*|master-scrivener'], // Мастер скриптория: заклинание свитка меняется каждый день, запас один
  /-blessed-strikes$/, // Благословенные удары разных доменов
  /-divine-strike$/, // Божественный удар разных доменов
];
/**
 * Одно и то же умение расы в разных изданиях книги и у родственных рас (Оружие дыхания всех драконорождённых, эльфийский транс).
 * Раса у героя одна, поэтому двух таких запасов рядом не бывает, а узнавать умение должно быть легко.
 * @param {string} id
 */
const sameTrait = (id) => id.replace(/-2022$/, '').replace(/-use$/, '').replace(/^breath-weapon-(chromatic|gem|metallic)$/, 'breath-weapon')
  .replace(/^(eladrin|sea-elf|shadar-kai)-22-trance$/, 'trance').replace(/^astral-knowledge-/, 'astral-trance-');
/** @param {string} a @param {string} b */
const mayShare = (a, b) => sameTrait(a) === sameTrait(b) || SHARED.some((g) => (Array.isArray(g) ? g.includes(a) && g.includes(b) : g.test(a) && g.test(b)));

/** Все запасы из правил: [id запаса, id умения-источника, где взято]. */
function allRes() {
  const r = rules2014();
  /** @type {[string, string, string][]} */
  const out = [];
  /** @param {any} f @param {string} where */
  const feature = (f, where) => {
    for (const x of f.res || []) out.push([x.id, f.id, where]);
    for (const g of f.spells || []) if (g.use) out.push([g.id, f.id, where]);
    for (const ch of f.choose || []) {
      if (ch.use && ch.from?.spells) out.push(['*', f.id, where]);
      for (const o of ch.from?.opts || []) if (o?.id) feature(o, where);
    }
    /** @param {any[]} [list] */
    const acts = (list) => { for (const a of list || []) { if (a.use) out.push([a.id, f.id, where]); acts(a.eff?.acts); } };
    acts(f.acts);
  };
  for (const c of r.classes) for (const f of c.feats) feature(f, c.n);
  for (const s of r.subclasses) for (const f of s.feats) feature(f, s.n);
  for (const x of r.races) {
    for (const z of [x, ...(x.subs || [])]) {
      for (const f of z.feats || []) feature(f, z.n);
      for (const ch of z.choose || []) for (const o of ch.from?.opts || []) if (o?.id) feature(o, z.n);
    }
  }
  for (const x of r.backgrounds) for (const f of x.feats || []) feature(f, x.n);
  for (const x of r.feats) feature(x, x.n);
  for (const x of r.options) feature(x, x.n);
  return out;
}

test('у каждого запаса из правил есть свой значок (кроме зарядов вещей — у них общий шестиугольник)', () => {
  const miss = allRes().filter(([id, fid]) => !/-charges$/.test(id) && !(id === '*' ? ICON[`*|${fid}`] : ICON[`${id}|${fid}`] || ICON[id]));
  assert.deepEqual(miss.map((m) => m.join(' · ')), [], 'запасы без значка');
});

test('рисунки и цвета значков на месте', () => {
  for (const [k, [g, a, b]] of Object.entries(ICON)) {
    assert.ok(GLYPH[g], `${k}: нет рисунка ${g}`);
    assert.match(COLORS[a], /^#[0-9a-f]{6}$/i, `${k}: цвет середины`);
    assert.match(COLORS[b], /^#[0-9a-f]{6}$/i, `${k}: цвет края`);
  }
});

test('два разных запаса никогда не делят рисунок', () => {
  /** @type {Map<string, Set<string>>} */
  const byGlyph = new Map();
  for (const [k, [g]] of Object.entries(ICON)) {
    // один запас — id до «|» (Божественный канал жреца и паладина — один id, один общий счёт)
    const id = k.startsWith('*|') ? k : k.split('|')[0];
    // сравниваем сам рисунок, а не имя: два имени с одинаковым рисунком — тот же значок
    const body = GLYPH[g];
    if (!byGlyph.has(body)) byGlyph.set(body, new Set());
    /** @type {Set<string>} */ (byGlyph.get(body)).add(id);
  }
  const bad = [];
  for (const ids of byGlyph.values()) {
    const list = [...ids];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (!mayShare(list[i], list[j])) bad.push(`${list[i]} и ${list[j]}`);
  }
  assert.deepEqual(bad, []);
});

test('одно заклинание от двух источников — разные значки: значок у каждого источника свой', () => {
  // Туманный шаг: от гитов и от черты «Затронутый феями» — разные запасы, разные рисунки
  const gith = iconKey('misty-step', { id: 'gith-psionics' }) ?? iconKey('misty-step', { id: 'githyanki-psionics' });
  const fey = iconKey('misty-step@fey-touched', { id: 'fey-touched' });
  assert.ok(gith && fey, `значки найдены: ${gith}, ${fey}`);
  assert.notEqual(ICON[gith][0], ICON[fey][0]);
});

test('рисунок в своём поле: «@» — 512, «#» — 256, без знака — 24 (иначе значок выйдет точкой)', () => {
  for (const [g, body] of Object.entries(GLYPH)) {
    const v = body[0] === '@' ? 512 : body[0] === '#' ? 256 : 24;
    const nums = body.match(/-?\d*\.?\d+/g)?.map(Number) || [];
    const big = Math.max(0, ...nums.map(Math.abs));
    assert.ok(big > v / 8, `${g}: рисунок слишком мелкий для поля ${v} — не тот знак в начале?`);
  }
});
