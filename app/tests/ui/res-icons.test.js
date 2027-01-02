// Значки запасов (Алексей 2026-12-15): ЗНАЧОК = КАКОЙ ЗАПАС, ЦВЕТ = ОТКУДА.
// «Если у разных запасов одинаковый значок, игрок решит, что потратится оба, — и при мультиклассе вся идея ломается».
// Проверки без браузера: у каждого запаса из правил есть свой значок, два разных запаса не делят рисунок.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rules2014 } from '../../rules/2014/index.js';
import { CELLS } from '../../engine/ui/sign-cells.js';
import { beingSign } from '../../engine/ui/being-signs.js';
import { ICON } from '../../engine/ui/res-icons.js';
import { iconKey } from '../../engine/ui/res.js';
import { resArt } from '../../engine/ui/sign-art.js';
import { tableArg } from '../../tools/table-arg.js';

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

/** Все запасы из правил, 2014 года и со всем, что внесено из 2024: [id запаса, id умения-источника, где взято]. */
const allRes = () => [rules2014(), tableArg(['--table', '2024']).bundle].flatMap(resOf);
/** @param {any} r набор правил */
function resOf(r) {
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

test('два разных запаса никогда не делят рисунок', () => {
  /** @type {Map<string, Set<string>>} */
  const byGlyph = new Map();
  for (const [k, cell] of Object.entries(ICON)) {
    // один запас — id до «|» (Божественный канал жреца и паладина — один id, один общий счёт)
    const id = k.startsWith('*|') ? k : k.split('|')[0];
    // рисунок без цветов: «breath_7_8» и «breath_3_4» — один рисунок
    const body = cell.replace(/_\d+_\d+$/, '');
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
  assert.notEqual(ICON[gith], ICON[fey]);
});

// ——— ЗНАК ОДИН, И КРАСИТ ЕГО ОБЛИК (Алексей 2026-12-26: «всё наружу подтягивается из одного места») ———
const APP = fileURLToPath(new URL('../../', import.meta.url));

test('у каждого запаса есть клетка на картинке знаков (Алексей 2027-01-02, «Каменный край»)', () => {
  // упало: новый запас. Взять готовый рисунок с теми же цветами из sign-cells.js или дорисовать знак в конец CELLS.res
  // и в skins/cut/img/res.webp (как рисовать: skins/README.md, «Запасы одни на все скины»)
  assert.deepEqual(Object.entries(ICON).filter(([, look]) => !resArt(look)).map(([k, look]) => `${k}: ${look}`), []);
});

test('знаки на месте запаса нарисованы вместе с запасами (Алексей 2027-01-02, «рога и волна в ресурсы не входят?»)', () => {
  const ids = new Set(CELLS.marks.ids), src = (/** @type {string} */ f) => readFileSync(join(APP, 'engine/ui', f), 'utf8');
  const races = [...src('race-signs.js').slice(src('race-signs.js').indexOf('BY =')).matchAll(/\['[\w-]+', '([\w-]+)'\]/g)].map((m) => `race-${m[1]}`);
  const lands = [...src('foes-lands.js').matchAll(/^  (\w+): '[^']+',$/gm)].map((m) => `land-${m[1]}`);
  const foes = ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'].map((t) => `enemy-${beingSign('', t)}`);
  assert.ok(races.length > 20 && lands.length === 8);
  // упало: новая раса, земля или плитка. Дорисовать знак в конец CELLS.marks и skins/cut/img/marks.webp (skins/README.md)
  assert.deepEqual([...races, ...lands, ...foes, 'wave', 'forge', 'eye', 'beasts', 'book', 'foe'].filter((i) => !ids.has(i)), []);
  assert.ok(CELLS.marks.ids.length <= CELLS.marks.cols * CELLS.marks.rows && CELLS.res.ids.length <= CELLS.res.cols * CELLS.res.rows, 'сетка полна');
});

