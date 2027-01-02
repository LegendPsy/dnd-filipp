// СКИН ОТВЕЧАЕТ ТОЛЬКО ЗА ОБЛОЖКУ (Алексей 2026-12-26: «просто обложку поменять», «чтобы интерфейс не поломался»).
//  — в общих стилях engine/ нет ни одного вписанного цвета: краски, заливки и знаки лежат в облике под именами;
//  — в облике нет ни одного правила и ни одного размера: сдвинуть или сломать окно он не может;
//  — у каждого имени есть значение, лишних имён нет.
// Упало после новой детали: добавь её краску в skins/cut/skin.css (блок «КРАСКИ» или «ЗАЛИВКИ ДЕТАЛЕЙ») и возьми по
// имени: rgba(var(--l-gold), .4). Свежая краска не нужна, если подходит та, что уже есть.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLASS_SKINS, cleanLook, coverClass, saveLook, savedLook, skinClass, SKINS } from '../../engine/ui/skin.js';

const APP = fileURLToPath(new URL('../../', import.meta.url));
/** @param {string} dir @param {RegExp} re */
const files = (dir, re) => readdirSync(join(APP, dir), { recursive: true }).map((f) => join(dir, String(f)).replace(/\\/g, '/')).filter((f) => re.test(f)).sort();
/** @param {string} f */
const read = (f) => readFileSync(join(APP, f), 'utf8');
/** Без замечаний и картинок, строки на месте. @param {string} t */
const bare = (t) => t.replace(/\/\*[\s\S]*?\*\/|url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, (m) => m.replace(/[^\n]/g, ' '));
const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]|:\s*(?:white|black|red|green|blue|yellow|orange|purple|pink|brown|gr[ae]y|silver|gold)\b/;

const BASE = `skins/${SKINS[0]}/skin.css`;
/** Рисунки и эффекты: их краски часть картинки, а не обложки кнопок. Новый файл сюда — только если он рисует картинку. */
const DRAWN = /^engine\/(body\/|shell\/loader\.js|ui\/(live|roll-fx)\/|ui\/home\/logo-|ui\/(insp-fx|level-fx)\.js)/;

test('в общих стилях нет вписанных цветов', () => {
  /** @type {string[]} */ const bad = [];
  for (const f of files('engine', /\.css$/)) {
    // цветной рисунок прямо в стилях (кости псионики до 12-26) облик тоже не поменяет; чёрный — это маска
    read(f).split('\n').forEach((l, i) => { if (/%23(?!0{3,6}\b)[0-9a-f]{3,8}\b/i.test(l)) bad.push(`${f}:${i + 1} краска в рисунке`); });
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

test('стили, которые надевают картинку облика, лежат ровно в engine/ui/', () => {
  // адрес картинки считается от файла, где имя надето: из подпапки он ведёт мимо, и материал пропадает молча
  const pics = new Set(['cut', ...CLASS_SKINS].flatMap((n) => [...read(`skins/${n}/skin.css`).matchAll(/(--[\w-]+):\s*([^;]*)/g)].filter((m) => /url\(\s*['"]?\.\.\//.test(m[2])).map((m) => m[1])));
  /** @type {string[]} */ const bad = [];
  for (const f of files('engine', /\.css$/)) {
    if (/^engine\/ui\/[^/]+$/.test(f)) continue;
    for (const m of read(f).matchAll(/var\((--[\w-]+)/g)) if (pics.has(m[1])) bad.push(`${f} ${m[1]}`);
  }
  assert.deepEqual([...new Set(bad)], [], 'перенеси файл стилей в engine/ui/');
});

test('облик: только имена, без правил и размеров', () => {
  const t = bare(read(BASE)), rules = [...t.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  assert.deepEqual(rules.map((m) => m[1].trim()), [':root, .skin-cut', '.skin-cut']);
  const names = rules.flatMap((m) => m[2].split(';').map((d) => d.trim()).filter(Boolean).map((d) => d.split(':')[0].trim()));
  assert.deepEqual(names.filter((n) => !n.startsWith('--')), [], 'в облике только имена');
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'имя задано дважды');
  const cover = bare(read('engine/ui/cover.css')).match(/\.skin-on \{([^}]*)\}/)?.[1] || '';
  const size = [...cover.matchAll(/(--[\w-]+):/g)].map((m) => m[1]);
  assert.ok(size.includes('--tab-h') && size.length > 10);
  assert.deepEqual(names.filter((n) => size.includes(n)), [], 'размеры живут в engine/ui/cover.css');
});

test('облик подключён везде, и его картинки на месте', () => {
  assert.ok(skinClass().split(' ').includes(`skin-${SKINS[0]}`));
  // адрес картинки считается от файла engine/ui/*.css, где имя надето
  for (const [, u] of read(BASE).matchAll(/url\('([^'#]+)'\)/g)) assert.ok(u.startsWith(`../../skins/${SKINS[0]}/`) && existsSync(join(APP, 'engine/ui', u)), u);
  for (const page of ['index.html', 'tools/stand-pages.js']) assert.ok(read(page).includes(BASE), `${page}: нет ${BASE}`);
  // поэтому стили из подпапок engine/ui/*/ имён с картинками не надевают: адрес оттуда не сойдётся
  const pics = [...new Set([...read(BASE).matchAll(/(--[\w-]+)\s*:[^;]*url\('\.\./g)].map((m) => m[1]))];
  assert.ok(pics.length > 5);
  for (const f of files('engine', /\.css$/)) if (!/^engine\/ui\/[^/]+$/.test(f)) assert.deepEqual(pics.filter((n) => read(f).includes(`var(${n}`)), [], `${f}: картинка облика`);
});

test('скин класса: только имена «Огранки» и свой шрифт, картинки на месте', () => {
  const base = bare(read(BASE)), known = new Set([...base.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const s of CLASS_SKINS) {
    const f = `skins/${s}/skin.css`, t = bare(read(f)), rules = [...t.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    // скин цельный: один класс на файл
    assert.deepEqual([...new Set(rules.map((m) => m[1].trim()))], ['@font-face', `.lk-${s}`], f);
    const names = rules.filter((m) => m[1].trim() !== '@font-face').flatMap((m) => m[2].split(';').map((d) => d.split(':')[0].trim()).filter(Boolean));
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], `${f}: имя задано дважды`);
    assert.deepEqual(names.filter((n) => !known.has(n)), [], `${f}: такого имени в «Огранке» нет`);
    // шрифт считается от самого файла, картинка от engine/ui/*.css, где имя надето
    for (const [, u] of read(f).matchAll(/url\('([^'#]+)'\)/g)) assert.ok(existsSync(join(APP, /\.woff2$/.test(u) ? `skins/${s}` : 'engine/ui', u)), `${f}: ${u}`);
  }
});

/** Чего цельный скин может не рисовать. У всех: кольцо щита и приглушение знаков нужны только видам без рисунков. */
const MAY_SKIP = new Set(['--shield-ring', '--icon-filter', '--live-cut', '--live-mask', '--live-mask-b', '--tab-war-rest', '--m-ab-ring']); // --live-cut, --live-mask: плитка прямая; --m-ab-ring: у характеристик не общий круг, а шесть рамок. Запасы общие, скин их не рисует: проверка ниже

test('цельный скин рисует всё, что умеет система: ни одного пустого имени', () => {
  // Алексей 2027-01-02 про «Правила стола»: новый знак появился, а в «Карнавале» его не отрисовали. Теперь новое имя с none в
  // «Огранке» сразу требует рисунка в каждом цельном скине. Цельный тот, кто прячет знаки кода (--vec-ic: 0).
  /** @param {string} t @returns {Map<string, string>} */
  const vals = (t) => new Map([...t.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]*);/g)].map((m) => [m[1], m[2].trim()]));
  const need = [...vals(read(BASE))].filter(([n, v]) => v === 'none' && !MAY_SKIP.has(n)).map(([n]) => n);
  const whole = CLASS_SKINS.map((s) => ({ s, v: vals(read(`skins/${s}/skin.css`)) })).filter(({ v }) => v.get('--vec-ic') === '0');
  assert.ok(whole.length >= 2 && need.includes('--art-ic-rules'));
  /** @type {string[]} */ const bad = [];
  for (const { s, v } of whole) for (const n of need) if (!v.has(n) || (/^--art-/.test(n) && v.get(n) === 'none')) bad.push(`${s}: ${n}`);
  assert.deepEqual(bad, [], 'дорисуй: рецепт в skins/README.md, «Новая деталь»');
});

test('бой идёт: вкладка «В бою» красная и в нарисованном скине', () => {
  // Алексей 2027-01-02 про друида: «она никак не меняется, непонятно, в бою ты или нет». Красная краска лежала под сплошным рисунком
  // вкладки. Рисунок сплошной (fill), значит, у скина есть и красный рисунок, и его форма совпадает с обычной.
  let seen = 0;
  for (const s of CLASS_SKINS) {
    const t = read(`skins/${s}/skin.css`).replace(/\/\*[\s\S]*?\*\//g, ''), say = (/** @type {string} */ n) => t.match(new RegExp(`${n}:\\s*(url\\([^)]*\\))([^;]*);`));
    const tab = say('--p-tab'), war = say('--p-tab-war');
    if (!tab || !/\bfill\b/.test(tab[2])) continue;
    seen++;
    assert.ok(war, `${s}: нет --p-tab-war, красного «В бою» не видно`);
    assert.notEqual(war[1], tab[1], `${s}: красная вкладка нарисована как обычная`);
    assert.equal(war[2].trim(), tab[2].trim(), `${s}: у красной вкладки другая форма`);
  }
  assert.ok(seen >= 3);
});

test('запасы у всех скинов одни (Алексей 2027-01-02: «одинаково в любых скинах, это не будет меняться»)', () => {
  // ячейки заклинаний (--m-slot, --slot-form) у скина свои, остальные запасы и знаки на их месте он не называет
  const OURS = /--(?:art-res|art-marks|m-rs-[\w-]+|[mi]-res-[\w-]+|i-psi-[\w-]+)\s*:/g;
  for (const s of CLASS_SKINS) assert.deepEqual(bare(read(`skins/${s}/skin.css`)).match(OURS) || [], [], s);
  const own = bare(read(BASE)).match(OURS) || [];
  assert.equal(own.length, 2 + 3 + 12, 'в «Огранке» стоят все');
});

test('вид надевается целиком, чужие имена становятся «Огранкой», прежняя запись по частям читается', () => {
  assert.equal(coverClass('cut'), 'skin-cut');
  assert.equal(coverClass('wizard'), 'skin-cut lk-wizard');
  for (const v of ['../x', '', null, undefined, { shield: 'bard' }]) assert.equal(cleanLook(v), 'cut');
  const kv = new Map(), had = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (/** @type {string} */ k) => kv.get(k) ?? null, setItem: (/** @type {string} */ k, /** @type {string} */ v) => kv.set(k, v), removeItem: (/** @type {string} */ k) => kv.delete(k) } });
  try {
    const was = (/** @type {any} */ v) => { kv.set('app-dress:a', JSON.stringify(v)); return savedLook('a'); };
    assert.equal(was({ shield: 'monk', heart: 'monk', num: 'monk' }), 'monk', 'был целый');
    assert.equal(was({ shield: 'monk', heart: 'bard', num: 'monk' }), 'cut', 'был собран из разных');
    assert.equal(was('нет такого'), 'cut');
    saveLook('a', 'wizard');
    assert.equal(savedLook('a'), 'wizard');
    assert.equal(savedLook('b'), 'cut', 'у другого героя своё');
    saveLook('a', 'cut');
    assert.equal(kv.size, 0);
  } finally { if (had) Object.defineProperty(globalThis, 'localStorage', had); else delete (/** @type {any} */ (globalThis)).localStorage; }
});

test('у каждого имени есть значение, и каждое имя нужно', () => {
  const skin = read(BASE), has = new Set([...bare(skin).matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const code = files('engine', /\.(css|js)$/).map(read).join('\n') + read('skins/base/skin.css');
  const used = new Set([...(code + skin).matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
  const base = read('skins/base/skin.css');
  assert.deepEqual([...used].filter((n) => /^--[tlsgmi]-[a-z]/.test(n) && !has.has(n) && !base.includes(n + ':')), [], 'имя без значения');
  assert.deepEqual([...has].filter((n) => !used.has(n) && !code.includes(n)), [], 'имя, которое никто не берёт');
});
