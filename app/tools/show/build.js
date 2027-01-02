// ВИТРИНА: собрать страницу со всеми элементами приложения. `npm run show` обходит настоящее приложение и складывает
// готовую папку tests/out/show (в git не попадает): так витрина всегда показывает то, что в коде сейчас, а не старую копию.
// Стили берутся те же, что у приложения, поэтому смена облика видна сразу на всех деталях.
import { CLASS_SKINS } from '../../engine/ui/skin.js';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gather } from './routes.js';
import { BLANKS, GROUPS, KINDS, NOT_SHOWN, WINDOWS } from './kinds.js';
import { loud } from './loud.js';

/** @typedef {import('./routes.js').Piece} Piece */
const APP = fileURLToPath(new URL('../../', import.meta.url));
/** Куда складывается витрина. */
export const SHOW_DIR = join(APP, 'tests/out/show');
/** Состояния словами: что значит класс детали. Порядок = порядок показа. @type {Record<string, string>} */
const SAY = {
  on: 'выбрано', 'is-on': 'выбрано', 'is-picked': 'выбрано', off: 'нельзя нажать', 'is-off': 'сейчас нельзя', 'is-spent': 'потрачено', 'is-gone': 'потрачено', 'is-empty': 'пусто', 'is-free': 'место свободно', 'is-none': 'пусто',
  'is-wait': 'ждёт выбора', 'is-now': 'сейчас', 'is-worn': 'надето', 'is-att': 'настроено', 'has-conc': 'с концентрацией', 'is-conc': 'концентрация', 'is-auto': 'действует само', 'is-info': 'только прочитать', 'is-must': 'важно прочитать',
  'is-go': 'ведёт дальше', 'is-deed': 'дело', 'is-pick': 'выбор', 'is-down': 'без сознания', 'is-me': 'это вы', 'is-over': 'перегруз', 'is-changed': 'изменено', 'is-action': 'действие', 'is-bonus': 'бонусное', 'is-reaction': 'реакция',
  'is-cls': 'умения класса', 'is-hp': 'хиты', 'is-ward': 'защита', 'is-sm': 'малая', 'is-half': 'в пол-ряда', 'is-third': 'в треть ряда', 'is-wide': 'во весь ряд', 'is-form': 'в облике', 'is-full': 'полно', 'is-left': 'осталось', 'is-war': 'идёт бой',
};

/** Один вид → образцы: сначала разные состояния, потом разные на вид. @param {Piece[]} list @param {number} cap */
function choose(list, cap) {
  /** @type {Piece[]} */ const out = [];
  // слово, порванное на две строки, берём последним
  const plain = [...list].sort((a, b) => Number(a.torn) - Number(b.torn) || a.state.length - b.state.length || a.ord - b.ord);
  /** @type {((x: Piece) => string)[]} */
  const by = [(x) => x.cls[0], (x) => x.cls[0] + x.state.join(), (x) => x.look + x.inner];
  for (const key of by) {
    const seen = new Set(out.map(key));
    for (const x of plain) {
      if (out.length >= cap) return out;
      if (seen.has(key(x)) || out.includes(x)) continue;
      seen.add(key(x));
      out.push(x);
    }
  }
  return out;
}

/** Собранное → то, что показывает страница. @param {Piece[]} pieces */
export function sort(pieces) {
  /** @type {Map<string, Piece[]>} */ const by = new Map();
  /** @param {string} k @param {Piece} x */
  const put = (k, x) => { const l = by.get(k) || []; l.push(x); by.set(k, l); };
  for (const x of pieces) {
    if (x.code !== 'окно') { put(x.code, x); continue; }
    const o = WINDOWS.find((r) => (r.t && r.t.test(x.title || '')) || (r.s && r.s.test(x.sub || '')) || (r.c && r.c.some((c) => x.has?.includes(c))) || r.any);
    if (o) put(o.code, x);
  }
  return KINDS.map((k) => ({ ...k, all: by.get(k.code) || [], show: choose(by.get(k.code) || [], k.cap || 12) }));
}

/** Все стили приложения одним файлом: пути к картинкам пересчитаны от страницы, сами картинки сложены рядом. @param {string} file @param {string} dir */
function css(file, dir) {
  const from = dirname(join(APP, file));
  /** @type {string} */
  let t = readFileSync(join(APP, file), 'utf8');
  /** @type {string[]} */ const inner = []; // подключённые стили пересчитаны своим вызовом, второй раз их трогать нельзя
  t = t.replace(/@import url\('([^']+)'\);/g, (_, f) => { inner.push(css(relative(APP, resolve(from, f)), dir)); return ''; });
  t = t.replace(/url\((['"]?)(?!data:|#)([^'")]+)\1\)/g, (_, _q, u) => {
    const path = relative(APP, resolve(from, u));
    if (!existsSync(join(APP, path))) return 'none';
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    cpSync(join(APP, path), join(dir, path));
    return `url('${path}')`;
  });
  return inner.join('\n') + t;
}

/**
 * Стили так, как их видит телефон 390 × 844, на котором сняты образцы: иначе на компьютере или на другом телефоне элемент
 * оделся бы по чужой ширине и перестал совпадать с приложением. @param {string} t
 */
export function asPhone(t) {
  const W = 390, H = 844, yes = '(min-width: 0px)', no = '(min-width: 99999px)';
  return t.split(/(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/).map((part, i) => (i % 2 ? part : part
    .replace(/@media[^{]+/g, (m) => m
      .replace(/\((max|min)-(width|height):\s*([\d.]+)px\)/g, (_, k, d, n) => ((k === 'max' ? (d === 'width' ? W : H) <= +n : (d === 'width' ? W : H) >= +n) ? yes : no))
      .replace(/\(orientation:\s*(\w+)\)/g, (_, o) => (o === 'portrait' ? yes : no)))
    .replace(/(?<![\w-])([\d.]+)(?:d|s|l)?v(w|h)\b/g, (_, n, d) => `${Math.round(+n * (d === 'w' ? W : H)) / 100}px`))).join('');
}

/** Стили приложения в папку витрины: как есть и зелёные. @param {string} dir @param {string[]} rules дописанные приложением на ходу */
export function dress(dir, rules) {
  // порядок стилей берётся из самого приложения: переставили там — переставится и здесь
  const files = [...readFileSync(join(APP, 'index.html'), 'utf8').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  // скины классов приложение подключает на ходу, когда из них что-то берут (skin.js loadSkins): образцы «Оформления» нарисованы ими
  files.push(...CLASS_SKINS.map((s) => `skins/${s}/skin.css`));
  let all = '', green = '';
  for (const f of files) { const t = css(f, dir); all += `/* ${f} */\n${t}\n`; green += /^skins\//.test(f) ? loud(t) : t; }
  all += rules.join('\n'); green += rules.join('\n');
  writeFileSync(join(dir, 'app.css'), asPhone(all));
  writeFileSync(join(dir, 'loud.css'), asPhone(green));
}

/** Собрать папку. @param {{ dir?: string, say?: (s: string) => void }} [o] */
export async function build(o = {}) {
  const dir = o.dir || SHOW_DIR, say = o.say || (() => {});
  const { pieces, bad, rules, odd } = await gather({ say });
  const kinds = sort(pieces);

  // повторы значков в одну таблицу: один и тот же рисунок стоит на сотне плиток
  /** @type {Map<string, number>} */ const many = new Map();
  const SVG = /<svg[\s\S]*?<\/svg>/g;
  for (const k of kinds) for (const x of k.show) for (const m of x.html.match(SVG) || []) many.set(m, (many.get(m) || 0) + 1);
  /** @type {string[]} */ const art = [];
  /** @type {Map<string, number>} */ const at = new Map();
  for (const [s, n] of many) if (n > 1 && s.length > 120) { at.set(s, art.length); art.push(s); }
  const short = (/** @type {string} */ h) => h.replace(SVG, (m) => (at.has(m) ? `<s-v n="${at.get(m)}"></s-v>` : m));
  const chains = /** @type {string[]} */ ([]);
  const chain = (/** @type {any} */ up) => { const s = JSON.stringify(up); let i = chains.indexOf(s); if (i < 0) i = chains.push(s) - 1; return i; };
  const say2 = (/** @type {Piece} */ x) => [...new Set(x.state.filter((s) => SAY[s]).map((s) => SAY[s]))].join(', ');

  const data = {
    groups: GROUPS, blanks: BLANKS, gone: NOT_SHOWN, art,
    kinds: kinds.map((k) => ({
      code: k.code, g: k.g, n: k.n, w: k.w, b: k.b, keep: k.keep || '', seen: k.all.length,
      show: k.show.map((x) => ({ s: say2(x), at: x.at, w: x.w, h: x.h, d: x.d, up: chain(x.up), ...(x.paper ? { paper: 1 } : {}), html: short(x.html) })),
    })),
    chains: chains.map((c) => JSON.parse(c)),
  };

  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  dress(dir, rules);
  writeFileSync(join(dir, 'data.js'), `// @ts-nocheck\nwindow.SHOW=${JSON.stringify(data).replace(/<\//g, '<\\/')};`);
  writeFileSync(join(dir, 'check.json'), JSON.stringify(kinds.map((k) => [k.code, k.show.map((x) => ({ ...x.true, torn: x.torn }))]))); // для проверки, странице не нужен
  writeFileSync(join(dir, 'odd.json'), JSON.stringify(odd)); // знаки, о которых скин не знает (signs.js)
  for (const f of ['show.css', 'show.js']) cpSync(new URL('./page/' + f, import.meta.url), join(dir, f));
  cpSync(new URL('./page/index.html', import.meta.url), join(dir, 'index.html'));
  return { data, kinds, bad, dir };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = Date.now(), r = await build({ say: (s) => console.log('  ' + s) });
  const none = r.kinds.filter((k) => !k.show.length);
  console.log(`Витрина: ${r.kinds.length - none.length} элементов, ${r.kinds.reduce((n, k) => n + k.show.length, 0)} образцов, ${Math.round((Date.now() - t) / 1000)} с`);
  console.log(`Папка: ${r.dir}\nОткрыть: npm run serve, затем адрес …/tests/out/show/`);
  if (none.length) console.log('НЕ НАЙДЕНЫ: ' + none.map((k) => `${k.code} ${k.n}`).join('; '));
  if (r.bad.length) { console.log('Сбои:\n  ' + r.bad.join('\n  ')); process.exitCode = 1; }
}
