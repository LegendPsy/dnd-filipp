// СКИН ОТВЕЧАЕТ ТОЛЬКО ЗА ОБЛОЖКУ (Алексей 2026-12-26: «просто обложку поменять», «чтобы интерфейс не поломался»).
//  — в общих стилях engine/ нет ни одного вписанного цвета: краски, заливки и знаки лежат в облике под именами;
//  — в облике нет ни одного правила и ни одного размера: сдвинуть или сломать окно он не может;
//  — у каждого имени есть значение, лишних имён нет.
// Упало после новой детали: добавь её краску в skins/glass/skin.css (блок «КРАСКИ» или «ЗАЛИВКИ ДЕТАЛЕЙ») и возьми по
// имени: rgba(var(--l-gold), .4). Свежая краска не нужна, если подходит та, что уже есть.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SKINS } from '../../engine/ui/skin.js';

const APP = fileURLToPath(new URL('../../', import.meta.url));
/** @param {string} dir @param {RegExp} re */
const files = (dir, re) => readdirSync(join(APP, dir), { recursive: true }).map((f) => join(dir, String(f)).replace(/\\/g, '/')).filter((f) => re.test(f)).sort();
/** @param {string} f */
const read = (f) => readFileSync(join(APP, f), 'utf8');
/** Без замечаний и картинок, строки на месте. @param {string} t */
const bare = (t) => t.replace(/\/\*[\s\S]*?\*\/|url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, (m) => m.replace(/[^\n]/g, ' '));
const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]|:\s*(?:white|black|red|green|blue|yellow|orange|purple|pink|brown|gr[ae]y|silver|gold)\b/;

const GLASS = 'skins/glass/skin.css';
/** Рисунки и эффекты: их краски часть картинки, а не обложки кнопок. Новый файл сюда — только если он рисует картинку. */
const DRAWN = /^engine\/(body\/|shell\/loader\.js|ui\/(live|roll-fx)\/|ui\/(insp-fx|insp-star|moon-sign|level-sign|level-fx|res-icons|side-tabs)\.js|ui\/tabs\/(fight|elixir)\.js)/;

test('в общих стилях нет вписанных цветов', () => {
  /** @type {string[]} */ const bad = [];
  for (const f of files('engine', /\.css$/)) {
    bare(read(f)).split('\n').forEach((l, i) => {
      for (const d of l.split(/[;{}]/)) if (COLOR.test(d) && !/mask/.test(d)) bad.push(`${f}:${i + 1} ${d.trim().slice(0, 90)}`); // маска: чёрный там значит «видно»
    });
  }
  assert.deepEqual(bad, [], 'цвет мимо облика');
});

test('в коде экранов нет вписанных цветов, кроме рисунков', () => {
  /** @type {string[]} */ const bad = [];
  for (const f of files('engine', /\.js$/)) {
    if (DRAWN.test(f)) continue;
    read(f).split('\n').forEach((l, i) => { if (/['"`:]\s*#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?=['"`;])|\brgba?\(\s*\d/.test(l.replace(/^\s*(\/\/|\*).*/, ''))) bad.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(bad, []);
});

test('общие стили не знают имён обликов', () => {
  assert.deepEqual(files('engine', /\.css$/).filter((f) => /\.skin-(?!on\b)[a-z]/.test(bare(read(f)))), []);
});

test('облик «Стекло»: только имена, без правил и размеров', () => {
  const t = bare(read(GLASS)), rules = [...t.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  assert.deepEqual(rules.map((m) => m[1].trim()), [':root, .skin-glass', '.skin-glass']);
  const names = rules.flatMap((m) => m[2].split(';').map((d) => d.trim()).filter(Boolean).map((d) => d.split(':')[0].trim()));
  assert.deepEqual(names.filter((n) => !n.startsWith('--')), [], 'в облике только имена');
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'имя задано дважды');
  const cover = bare(read('engine/ui/cover.css')).match(/\.skin-on \{([^}]*)\}/)?.[1] || '';
  const size = [...cover.matchAll(/(--[\w-]+):/g)].map((m) => m[1]);
  assert.ok(size.includes('--tab-h') && size.length > 10);
  assert.deepEqual(names.filter((n) => size.includes(n)), [], 'размеры живут в engine/ui/cover.css');
});

test('сменные облики стоят на «Стекле»: только его имена, без правил и размеров', () => {
  const nameOf = (/** @type {string} */ s) => [...s.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
  const known = new Set([...nameOf(bare(read(GLASS))), ...nameOf(bare(read('skins/base/skin.css')))]);
  for (const id of SKINS.filter((s) => s !== 'glass')) {
    const f = `skins/${id}/skin.css`, rules = [...bare(read(f)).matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    assert.deepEqual(rules.map((m) => m[1].trim()), [`:root[data-skin="${id}"], .skin-${id}`], f);
    const names = rules[0][2].split(';').map((d) => d.trim()).filter(Boolean).map((d) => d.split(':')[0].trim());
    assert.deepEqual(names.filter((n) => !known.has(n)), [], `${f}: имя, которого приложение не знает`);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], `${f}: имя задано дважды`);
    // адрес картинки считается от файла engine/ui/*.css, где имя надето
    for (const [, u] of read(f).matchAll(/url\('([^'#]+)'\)/g)) assert.ok(u.startsWith(`../../skins/${id}/`) && existsSync(join(APP, 'engine/ui', u)), `${f}: ${u}`);
    // облик подключён сразу везде: в приложении и на стенде, после «Стекла»
    for (const page of ['index.html', 'tools/stand-pages.js']) { const t = read(page); assert.ok(t.includes(f) && t.indexOf(f) > t.indexOf(GLASS), `${page}: нет ${f}`); }
  }
  // поэтому стили из подпапок engine/ui/*/ имён с картинками не надевают: адрес оттуда не сойдётся
  const pics = [...new Set(SKINS.flatMap((s) => [...read(`skins/${s}/skin.css`).matchAll(/(--[\w-]+)\s*:[^;]*url\('\.\./g)].map((m) => m[1])))];
  for (const f of files('engine', /\.css$/)) if (!/^engine\/ui\/[^/]+$/.test(f)) assert.deepEqual(pics.filter((n) => read(f).includes(`var(${n}`)), [], `${f}: картинка облика`);
});

test('у каждого имени есть значение, и каждое имя нужно', () => {
  const glass = read(GLASS), has = new Set([...bare(glass).matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const code = files('engine', /\.(css|js)$/).map(read).join('\n') + read('skins/base/skin.css');
  const used = new Set([...(code + glass).matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
  const base = read('skins/base/skin.css');
  assert.deepEqual([...used].filter((n) => /^--[tlsgmi]-[a-z]/.test(n) && !has.has(n) && !base.includes(n + ':')), [], 'имя без значения');
  assert.deepEqual([...has].filter((n) => !used.has(n) && !code.includes(n)), [], 'имя, которое никто не берёт');
});
