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
import { ICON, GLYPH, COLORS } from '../../engine/ui/res-icons.js';
import { iconKey, skinName } from '../../engine/ui/res.js';
import { RELIEF, glyphSvg, reliefAt } from '../../engine/ui/res-relief.js';
import { resArt } from '../../engine/ui/sign-art.js';
import { seal } from '../../tools/relief.js';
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

// ——— ЗНАК ОДИН, И КРАСИТ ЕГО ОБЛИК (Алексей 2026-12-26: «всё наружу подтягивается из одного места») ———
const APP = fileURLToPath(new URL('../../', import.meta.url));

/** Рисунок без места и способа записи: сдвиги от точки к точке. @param {string} d */
function moves(d) {
  /** @type {Record<string, number>} */ const N = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
  let x = 0, y = 0, sx = 0, sy = 0;
  /** @type {string[]} */ const out = [];
  for (const [, c, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const k = c.toLowerCase(), n = N[k], abs = c !== k, v = (rest.match(/-?(?:\d*\.\d+|\d+)/g) || []).map(Number);
    if (n === undefined) return '';
    if (!n) { x = sx; y = sy; continue; }
    for (let i = 0; i + n <= v.length; i += n) {
      let a = v.slice(i, i + n);
      if (k === 'h') a = [abs ? a[0] - x : a[0], 0];
      else if (k === 'v') a = [0, abs ? a[0] - y : a[0]];
      else if (abs) a = a.map((q, j) => (k === 'a' && j < 5 ? q : q - ((n - j) % 2 ? y : x)));
      x += a[a.length - 2];
      y += a[a.length - 1];
      if (k === 'm' && !i) { sx = x; sy = y; } else out.push(a.map((q) => Math.round(q * 10) / 10 + 0).join());
    }
  }
  return out.length > 3 ? out.join(' ') : '';
}

test('знак запаса нигде не перерисован руками: экран ставит сам знак (resLook, costPips)', () => {
  /** @type {Map<string, string>} */ const own = new Map();
  for (const [g, body] of Object.entries(GLYPH)) for (const [, d] of body.matchAll(/\bd=["']([^"']+)/g)) { const s = moves(d); if (s) own.set(s, g); }
  assert.equal(own.get(moves('M20 37l2.900 8.100L31 48l-8.100 2.900L20 59l-2.900-8.100L9 48l8.100-2.900z')), 'star4', 'копию звезды в другом месте картинки узнаём');
  /** @type {string[]} */ const bad = [];
  for (const f of readdirSync(join(APP, 'engine'), { recursive: true }).map(String)) {
    // гербы рас, классов и существ и общие значки: это не запасы, рисунок у них просто из той же библиотеки
    if (!/\.(js|css)$/.test(f) || /(res-icons|(race|class|being)-signs|ui.icons)\.js$/.test(f)) continue;
    for (const [d] of readFileSync(join(APP, 'engine', f), 'utf8').matchAll(/[Mm]-?\d[-\d\s.,a-zA-Z]{14,}/g)) { const g = own.get(moves(d)); if (g) bad.push(`${f}: копия ${g}`); }
  }
  assert.deepEqual(bad, []);
});

test('облик красит знак запаса по имени: имя настоящее и у каждого запаса своё', () => {
  const names = new Set(Object.keys(ICON).map(skinName));
  assert.equal(names.size, Object.keys(ICON).length, 'имена в облике не совпадают');
  for (const n of names) assert.match(n, /^[\w-]+$/);
  const skin = readFileSync(join(APP, 'skins/cut/skin.css'), 'utf8'), named = [...skin.matchAll(/--[mi]-res-([\w-]+)\s*:/g)].map((m) => m[1]);
  assert.deepEqual(named.filter((n) => n !== 'relief' && !names.has(n)), [], 'такого запаса нет');
  // объём высечен по прежнему рисунку: перерисовал знак — дай и свою заливку, иначе грани лягут мимо
  for (const [, n] of skin.matchAll(/--i-res-([\w-]+)\s*:/g)) assert.ok(skin.includes(`--m-res-${n}:`), `${n}: свой рисунок без своей заливки`);
});

test('у каждого запаса есть клетка на картинке знаков (Алексей 2027-01-02, «Каменный край»)', () => {
  // упало: новый запас. Взять готовый рисунок с теми же цветами из sign-cells.js или дорисовать знак в конец CELLS.res и в обе
  // картинки: skins/cut/img/res.webp и skins/carnival/img/res.webp (как рисовать: skins/README.md, «Картинка всех запасов»)
  assert.deepEqual(Object.entries(ICON).filter(([, look]) => !resArt(look)).map(([k, look]) => `${k}: ${look.join('_')}`), []);
});

test('знаки на месте запаса нарисованы вместе с запасами (Алексей 2027-01-02, «рога и волна в ресурсы не входят?»)', () => {
  const ids = new Set(CELLS.marks.ids), src = (/** @type {string} */ f) => readFileSync(join(APP, 'engine/ui', f), 'utf8');
  const races = [...src('race-signs.js').slice(src('race-signs.js').indexOf('BY =')).matchAll(/\['[\w-]+', '([\w-]+)'\]/g)].map((m) => `race-${m[1]}`);
  const lands = [...src('foes-lands.js').matchAll(/^  (\w+): \['[^']+', '</gm)].map((m) => `land-${m[1]}`);
  const foes = ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'].map((t) => `enemy-${beingSign('', t)}`);
  assert.ok(races.length > 20 && lands.length === 8);
  // упало: новая раса, земля или плитка. Дорисовать знак в конец CELLS.marks и skins/cut/img/marks.webp (skins/README.md)
  assert.deepEqual([...races, ...lands, ...foes, 'wave', 'forge', 'eye', 'beasts', 'book', 'foe'].filter((i) => !ids.has(i)), []);
  assert.ok(CELLS.marks.ids.length <= CELLS.marks.cols * CELLS.marks.rows && CELLS.res.ids.length <= CELLS.res.cols * CELLS.res.rows, 'сетка полна');
});

test('объём есть у каждого запасного знака: новый рисунок без граней не пройдёт (node tools/relief.js)', () => {
  const skin = readFileSync(join(APP, 'skins/cut/skin.css'), 'utf8'), css = readFileSync(join(APP, 'engine/ui/res.css'), 'utf8');
  const file = skin.match(/--m-res-relief: url\('\.\.\/\.\.\/skins\/cut\/img\/(res-relief-(\w+)\.webp)'\)/);
  assert.equal(file?.[2], seal(), 'рисунки знаков изменились, а объём прежний: запустите node tools/relief.js');
  assert.deepEqual(readdirSync(join(APP, 'skins/cut/img')).filter((f) => /^res-relief/.test(f)), [file?.[1]], 'картинка объёма одна');
  assert.ok(RELIEF.names.length <= RELIEF.cols * RELIEF.rows, 'сетка полна: добавьте ряд в res-relief.js и поправьте размер в res.css');
  // огонёк назван в res.css числами: место и рисунок те же
  for (const [n, mask] of /** @type {const} */ ([['rs-insp', '--rs-m-flame']])) {
    const [at, size] = reliefAt(n).split(' / '), [x, y] = at.split(' ').map(parseFloat);
    assert.match(css, new RegExp(`\\.pip\\.${n} \\{[^}]*--m-res-relief, none\\) ${x || 0}%? ${y || 0}%? / ${size} no-repeat`), `${n}: место объёма`);
    assert.ok(css.match(new RegExp(`${mask}: url\\("([^"]+)`))?.[1].includes(glyphSvg(n).match(/ d="([^"]+)/)?.[1] || '?'), `${n}: рисунок объёма не тот`);
  }
});
