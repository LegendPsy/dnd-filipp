// Ведомость последней сверки: ЧТО есть в приложении. Каждая запись правил получает имя (ключ), раздел и отпечаток.
// Отпечаток берётся с данных записи и её русского описания: поправили число или слово, отпечаток другой,
// и проверенная раньше запись снова просит сверки (tests/rules/ledger.test.js).
import { createHash } from 'node:crypto';
import { featureText, anyText, pickText } from '../../texts/ru/describe.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { itemText } from '../../texts/ru/items/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';

/**
 * @typedef {{key: string, sec: string, kind: string, rec: any, text: any, en: string, book: string, page?: number,
 *   lvl?: number, parent?: any}} AppRow
 */

/** Книги правил и миров: вещи из них идут отдельным разделом. Остальное (кроме РМ) — приключения. */
const BOOKS = new Set(['xge', 'tce', 'phb', 'vgm', 'mtf', 'mm', 'mpmm', 'erlw', 'egw', 'ggr', 'mot', 'ftd', 'bmt', 'vrgr', 'scag',
  'scc', 'llk', 'ai', 'bgg', 'sais', 'aag', 'bam', 'eepc', 'sato', 'oga', 'paitm']);

/** Разделы ведомости: по файлу на раздел. */
export const SECTIONS = ['spells', 'classes', 'subclasses', 'options', 'races', 'feats', 'backgrounds', 'gear',
  'items-dmg', 'items-books', 'items-adventures', 'creatures', 'rules'];

/** Пять отметок записи: Есть, Числа, Условия, Текст, Работает. */
export const MARKS = 'ЕЧУТР';

/** @param {any} v @returns {any} */
const sorted = (v) => {
  if (Array.isArray(v)) return v.map(sorted);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])]));
};

/** Отпечаток записи: порядок полей не важен. @param {AppRow} row */
export const print = (row) => createHash('sha1')
  // spot — где плитка стоит на экране (dict.SPOTS), в книге этого нет: сверку он не портит
  .update(JSON.stringify([sorted(row.rec), sorted(row.text ?? null)], (k, v) => (k === 'spot' ? undefined : v))).digest('hex').slice(0, 10);

/** @param {any} it */
const itemSection = (it) => {
  if (!it.magic) return 'gear';
  if (it.book === 'dmg') return 'items-dmg';
  return BOOKS.has(it.book) ? 'items-books' : 'items-adventures';
};

/** Тексты вложенных вариантов выбора: они часть записи. @param {any} rec @returns {any[]} */
const innerTexts = (rec) => {
  /** @type {any[]} */ const out = [];
  /** @param {any} o */
  const walk = (o) => {
    for (const c of o?.choose || []) {
      for (const v of c.from?.opts || c.opts || []) { out.push([c.id, v.id, pickText(c.id, v)]); walk(v); }
    }
  };
  walk(rec);
  return out;
};

/**
 * Все записи правил по одной строке: умения классов, подклассов и подрас отдельными строками.
 * @param {any} R набор правил (rules2014())
 * @returns {AppRow[]}
 */
export const appRows = (R) => {
  /** @type {AppRow[]} */ const out = [];
  /** @param {string} key @param {string} sec @param {string} kind @param {any} rec @param {any} text @param {Partial<AppRow>} [more] */
  const add = (key, sec, kind, rec, text, more = {}) => {
    const inner = innerTexts(rec);
    out.push({ key, sec, kind, rec, text: inner.length ? [text, inner] : text, en: rec.en || '', book: rec.book || more.parent?.book || '', page: rec.page, ...more });
  };
  /** @param {any} levels @param {string} id */
  const lvlOf = (levels, id) => Number(Object.keys(levels || {}).find((l) => levels[l].includes(id)) || 0) || undefined;

  for (const s of R.spells) add(`spell:${s.id}`, 'spells', 'spell', s, spellTexts[s.id] || anyText(s.id));
  for (const c of R.classes) {
    const { feats, ...own } = c;
    add(`class:${c.id}`, 'classes', 'class', own, featureText({ id: c.id, kind: 'class' }));
    for (const f of feats) add(`class:${c.id}/${f.id}`, 'classes', 'classFeature', f, featureText({ id: f.id, kind: 'class', cls: c.id, from: c.id }), { parent: c, lvl: lvlOf(c.levels, f.id) });
  }
  for (const s of R.subclasses) {
    const { feats, ...own } = s;
    add(`sub:${s.id}`, 'subclasses', 'subclass', own, featureText({ id: s.id, kind: 'subclass', cls: s.cls, from: s.id }));
    for (const f of feats) add(`sub:${s.id}/${f.id}`, 'subclasses', 'subclassFeature', f, featureText({ id: f.id, kind: 'subclass', cls: s.cls, from: s.id }), { parent: s, lvl: lvlOf(s.levels, f.id) });
  }
  for (const o of R.options) add(`option:${o.grp}/${o.id}`, 'options', 'option', o, featureText({ id: o.id, kind: 'option', ch: o.grp }));
  for (const r of R.races) {
    const { subs, ...own } = r;
    /** @param {any} x */
    const texts = (x) => [anyText(x.id), (x.feats || []).map((/** @type {any} */ f) => featureText({ id: f.id, kind: 'race', from: r.id }))];
    add(`race:${r.id}`, 'races', 'race', own, texts(r));
    for (const s of subs || []) add(`race:${r.id}/${s.id}`, 'races', 'subrace', s, texts(s), { parent: r });
  }
  for (const f of R.feats) add(`feat:${f.id}`, 'feats', 'feat', f, featureText({ id: f.id, kind: 'feat' }));
  for (const b of R.backgrounds) add(`bg:${b.id}`, 'backgrounds', 'background', b, [backgroundTexts[b.id] || anyText(b.id), (b.feats || []).map((/** @type {any} */ f) => featureText({ id: f.id, kind: 'bg' }))]);
  for (const i of R.items) add(`item:${i.id}`, itemSection(i), 'item', i, itemText(i.id) || anyText(i.id)); // «Щит» и «Пронзатель» есть и среди заклинаний, и среди черт
  for (const c of R.creatures) add(`creature:${c.id}`, 'creatures', 'creature', c, null);
  for (const c of R.conditions) add(`cond:${c.id}`, 'rules', 'condition', c, anyText(c.id));
  for (const c of R.common) add(`common:${c.id}`, 'rules', 'common', c, anyText(c.id));
  for (const k of Object.keys(R.play)) add(`play:${k}`, 'rules', 'play', { v: R.play[k] }, null, { book: 'phb' });
  for (const k of Object.keys(R.forms.kinds || {})) add(`form:${k}`, 'rules', 'form', { v: R.forms.kinds[k] }, null, { book: 'phb' });
  return out;
};

/** Русское описание одной строкой, без разметки. @param {any} t @returns {string} */
export const flat = (t) => {
  if (!t) return '';
  if (typeof t === 'string') return t;
  if (Array.isArray(t)) return t.map(flat).join('\n');
  if (typeof t === 'object') return Object.values(t).map(flat).join('\n');
  return '';
};
