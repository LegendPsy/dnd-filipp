// @ts-check
// ТЕКСТЫ ЗАПИСЕЙ ДЛЯ ЭКРАНОВ: один вход. Экран спрашивает textsOf(ctx.rules), а не словари texts/ru: запись набора может
// нести свои слова (поле text, rules/table.js), и тогда показать надо их, а не слова книги 2014 года с тем же id.
// Своих слов нет ни у одной записи — ответ точно тот же, что у texts/ru. Сторож: tests/ui/texts.test.js.

import { eachFeature, rowsOf } from '../format/check.js';
import { featText, surgeTexts, surgeResults } from '../../texts/ru/features/index.js';
import { conditionTexts, condGist } from '../../texts/ru/features/conditions.js';
import { raceTexts, raceFeatText } from '../../texts/ru/races/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { charFeatTexts } from '../../texts/ru/feats/index.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { SPELL_GIST } from '../../texts/ru/spells/gist.js';
import { afterTexts } from '../../texts/ru/spells/after.js';
import { itemText } from '../../texts/ru/items/index.js';
import { classAboutTexts } from '../../texts/ru/words.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { basicTexts } from '../../texts/ru/basic.js';
import { featureText, actText, actLine, pickText, anyText } from '../../texts/ru/describe.js';

/** s — строка на карточке, f — описание целиком, g — два слова на плитку, up — ячейкой выше, l — чем улучшает другое, c — проклятие;
 * hit, fail, ok — что сказать после броска заклинания (texts/ru/spells/after.js).
 * @typedef {{s: string, f?: string, g?: string, up?: string, l?: string, c?: any, hit?: string, fail?: string, ok?: string}} Text */
/** @typedef {ReturnType<typeof wordsWith>} Texts */

/** Первая строка описания варианта, который ждёт согласия стола. */
const OPTIONAL = /^Необязательн[^\n]*включает мастер\.\n/;
/** Слова записи: готовые или правка прежних (правило для многих вещей сразу меняет в описании одну фразу). @param {any} t @param {() => any} was */
const said = (t, was) => (typeof t === 'function' ? t(was()) : t);

/** Свои слова записей набора: «вид:id» → текст. @param {any} b правила (RulesBundle) @returns {Map<string, Text>} */
function ownTexts(b) {
  /** @type {Map<string, Text>} */
  const own = new Map();
  /** @param {string} k @param {any} t */
  const put = (k, t) => { if (t && !own.has(k)) own.set(k, t); };
  for (const [kind, list] of Object.entries({ cls: b.classes, sub: b.subclasses, race: b.races, bg: b.backgrounds, feat: b.feats, opt: b.options, spell: b.spells, item: b.items, cond: b.conditions })) {
    for (const r of list || []) {
      put(`${kind}:${r.id}`, said(r.text, () => (kind === 'race' ? /** @type {any} */ (raceTexts)[r.id] : itemText(r.id))));
      for (const s of r.subs || []) put(`race:${r.id}/${s.id}`, s.text);
      // стол взял вариант без отдельного согласия: «необязательный, его включает мастер» уже неправда
      const t = kind === 'opt' && !r.opt && !r.text ? featureText({ id: r.id, kind: 'option' }) : undefined;
      if (t?.f && OPTIONAL.test(t.f)) put(`opt:${r.id}`, { ...t, f: t.f.replace(OPTIONAL, '') });
    }
  }
  eachFeature(b, (f, owner) => {
    if (owner.kind === 'creature') return;
    const top = String(owner.id).split('/')[0];
    const acts = (/** @type {any[]|undefined} */ list) => { for (const a of list || []) { put(`act:${a.id}`, a.text || f.text); acts(a.eff?.acts); } };
    acts(f.acts);
    for (const x of rowsOf(f.table)) put(`row:${x.id}`, x.text);
    if (['class', 'subclass', 'race', 'bg'].includes(owner.kind)) { put(`cf:${top}:${f.id}`, f.text); put(`f:${f.id}`, f.text); }
    if (owner.kind === 'common') put(`common:${f.id}`, f.text);
    for (const c of f.choose || []) for (const o of c.from?.opts || []) put(`ch:${c.id}/${o.id}`, o.text);
  });
  // ключ с видом («cond:concentration») — слова не о правиле
  for (const [k, t] of Object.entries(b.words || {})) {
    const at = k.startsWith('cond:') ? /** @type {any} */ (conditionTexts)[k.slice(5)] : /** @type {any} */ (ruleTips)[k];
    put(k.includes(':') ? k : `rule:${k}`, said(t, () => at));
  }
  for (const a of b.basic || []) put(`basic:${a.id}`, a.text);
  return own;
}

/** @param {Map<string, Text>} own */
function wordsWith(own) {
  const of = (/** @type {string} */ k) => own.get(k);
  /** Любая запись с таким id, когда вид неизвестен. @param {string|undefined} id */
  const some = (id) => (id && own.size ? ['opt', 'feat', 'bg', 'f', 'cls', 'sub', 'race', 'spell', 'item', 'cond'].map((k) => of(`${k}:${id}`)).find(Boolean) : undefined);
  const top = (/** @type {any} */ x) => String(x || '').split('/')[0];
  /** @param {any} f */
  const ownFeature = (f) => {
    if (!own.size) return undefined;
    if (f.ch && of(`ch:${f.ch}/${f.id}`)) return of(`ch:${f.ch}/${f.id}`);
    switch (f.kind) {
      case 'feat': return of(`feat:${f.id}`);
      case 'bg': return of(`cf:${f.from}:${f.id}`) || of(`bg:${f.id}`);
      case 'option': return of(`opt:${f.id}`);
      case 'race': return of(`cf:${top(f.from)}:${f.id}`);
      case 'common': return of(`common:${f.id}`);
      default: return of(`cf:${f.from}:${f.id}`) || of(`cf:${f.cls}:${f.id}`) || of(`sub:${f.id}`) || of(`common:${f.id}`) || (f.from || f.cls ? undefined : some(f.id));
    }
  };
  return {
    spell: (/** @type {string} */ id) => of(`spell:${id}`) || /** @type {Record<string, Text|undefined>} */ (spellTexts)[id],
    /** Что сказать после броска: у записи со своими словами — только её слова, прежние про неё уже неправда. @param {string} id @returns {{hit?: string, fail?: string, ok?: string} | undefined} */
    after: (id) => of(`spell:${id}`) || afterTexts[id],
    /** Два слова заклинания на плитку: пусто — их соберёт из чисел сама плитка. @param {any} rec */
    spellGist: (rec) => (rec.text ? rec.text.g : /** @type {Record<string, string|undefined>} */ (SPELL_GIST)[rec.id]),
    cond: (/** @type {string} */ id) => of(`cond:${id}`) || /** @type {Record<string, Text|undefined>} */ (conditionTexts)[id],
    condGist: (/** @type {string} */ id) => of(`cond:${id}`)?.g || condGist[id] || '',
    feat: (/** @type {string} */ id) => of(`feat:${id}`) || /** @type {Record<string, Text|undefined>} */ (charFeatTexts)[id],
    item: (/** @type {string} */ id) => /** @type {Text|undefined} */ (of(`item:${id}`) || itemText(id)),
    race: (/** @type {string} */ id) => of(`race:${id}`) || /** @type {Record<string, Text|undefined>} */ (raceTexts)[id],
    raceFeat: (/** @type {string} */ race, /** @type {string} */ id) => of(`cf:${race}:${id}`) || /** @type {Text|undefined} */ (raceFeatText(race, id)),
    bg: (/** @type {string} */ id) => of(`bg:${id}`) || /** @type {Record<string, Text|undefined>} */ (backgroundTexts)[id],
    bgFeat: (/** @type {string} */ bg, /** @type {string} */ id) => of(`cf:${bg}:${id}`) || /** @type {Record<string, Text|undefined>} */ (backgroundTexts)[id],
    cls: (/** @type {string} */ id) => of(`cls:${id}`) || /** @type {Record<string, Text|undefined>} */ (classAboutTexts)[id],
    /** Подкласс: о чём он. @param {string} id @param {string} [cls] */
    sub: (id, cls) => of(`sub:${id}`) || /** @type {Text|undefined} */ (featText(id, cls)),
    /** Умение подкласса. @param {string} sub @param {string} id */
    subFeat: (sub, id) => of(`cf:${sub}:${id}`) || /** @type {Text|undefined} */ (featText(id, sub)),
    opt: (/** @type {string} */ id) => of(`opt:${id}`) || featureText({ id, kind: 'option' }),
    /** Правило игры: имя, одна строка, целиком. @param {string} id */
    rule: (id) => { const t = /** @type {Record<string, {n: string, s: string, f: string}|undefined>} */ (ruleTips)[id], x = of(`rule:${id}`); return x && (t || /** @type {any} */ (x).n) ? { .../** @type {any} */ (t), ...x, f: x.f || x.s } : t; },
    /** Умение героя (список feats листа). @param {any} f @returns {Text|undefined} */
    feature: (f) => ownFeature(f) || featureText(f),
    /** Действие: свои слова, слова умения, которое его даёт, или слова хозяина (черта, заклинание, вещь). @param {any} a @returns {Text|undefined} */
    act: (a) => (own.size ? of(`act:${a.id}`) || (a.spell && of(`spell:${a.spell}`)) || (a.src?.kind && ({ spell: of(`spell:${a.src.id}`), item: of(`item:${a.src.id}`), feat: of(`feat:${a.src.id}`) })[/** @type {'spell'} */ (a.src.kind)]) : undefined) || actText(a),
    /** Строка таблицы на кости (волна дикой магии): f — фраза таблицы, r — итог по выпавшим числам. @param {string} id */
    row: (id) => {
      const x = /** @type {any} */ (of(`row:${id}`)), t = /** @type {Record<string, {f: string}|undefined>} */ (surgeTexts)[id];
      return { f: x?.f || t?.f || '', r: /** @type {(x: import('../../texts/ru/features/surge-results.js').SurgeFacts) => import('../../texts/ru/features/surge-results.js').SurgeResult} */ (x?.r || surgeResults[id]) };
    },
    /** Что делает именно эта кнопка, когда описание о ней молчит. @param {any} a @param {string|undefined} note @param {any[]} acts @returns {string} */
    actLine(a, note, acts) { return actLine(a, note, acts, this.act); },
    /** Вариант выбора. @param {string} ch @param {{id: string, lvl?: number}} o @param {any} [from] @returns {Text|undefined} */
    pick: (ch, o, from) => (from?.langs || from?.skills ? undefined : of(`ch:${ch}/${o.id}`) || (o.lvl !== undefined ? of(`spell:${o.id}`) : some(o.id))) || pickText(ch, o, from),
    any: (/** @type {string|undefined} */ id) => some(id) || anyText(id),
    /** Общее действие боя целиком. @param {string} id @returns {string} */
    basic: (id) => of(`basic:${id}`)?.f || basicTexts[id] || '',
    /** Имена правил для справки. */
    rules: () => [...Object.entries(ruleTips), ...[...own].filter(([k, t]) => k.startsWith('rule:') && /** @type {any} */ (t).n && !(k.slice(5) in ruleTips)).map(([k, t]) => /** @type {[string, any]} */ ([k.slice(5), t]))].map(([id, t]) => ({ id, n: t.n })),
  };
}

/** Слова вещи по её записи: справочник не нужен, запись на руках. @param {any} rec @returns {Text | undefined} */
export const itemWords = (rec) => said(rec.text, () => itemText(rec.id)) || itemText(rec.id);

/** Слова без своих записей: словари как есть. */
const PLAIN = wordsWith(new Map());
/** @type {WeakMap<object, Texts>} */
const CACHE = new WeakMap();

/** Тексты набора правил. @param {any} rules собранные правила (ctx.rules); без них — словари как есть @returns {Texts} */
export function textsOf(rules) {
  const b = rules?.bundle;
  if (!b) return PLAIN;
  let t = CACHE.get(b);
  if (!t) { const own = ownTexts(b); CACHE.set(b, (t = own.size ? wordsWith(own) : PLAIN)); }
  return t;
}
