// Ведомость последней сверки: ЧТО есть в книгах 2014 года. Читает английские оригиналы из местной копии
// справочника 5etools (папка передаётся ключом --src, в репозитории её нет и быть не должно: книги платные).
// Отсюда в ведомость попадают только название, книга, страница и метки расхождений, не текст.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * @typedef {{kind: string, name: string, src: string, page?: number, raw: any, text: string, cls?: string, sub?: string,
 *   subSrc?: string, lvl?: number, race?: string, also: string[], conds: string[], used?: boolean}} BookRow
 */

/** @param {string} dir @returns {(p: string) => any} */
const reader = (dir) => (p) => JSON.parse(readFileSync(join(dir, 'data', p), 'utf8'));

/** Имя для сравнения: без регистра, знаков и пояснений в скобках. @param {string} s */
export const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'")
  .replace(/&/g, 'and').replace(/[^a-z0-9+]+/g, ' ').trim();

/** Разметка справочника в обычные слова: «{@damage 8d6}» в «8d6». @param {string} s @param {any} [vars] */
export const words = (s, vars) => {
  let t = String(s);
  if (vars) t = t.replace(/\{=([\w.]+)(?:\/\w+)?\}/g, (_, k) => String(vars[k] ?? ''));
  for (let i = 0; i < 6 && /\{@/.test(t); i++) {
    t = t.replace(/\{@(\w+)\s?([^{}]*)\}/g, (_, tag, body) => {
      const p = body.split('|');
      switch (tag) {
        case 'h': return 'Hit: ';
        case 'hit': return `+${p[0]}`.replace('++', '+').replace('+-', '-');
        case 'dc': return `DC ${p[0]}`;
        case 'atk': case 'atkr': return `[${p[0]}]`;
        case 'chance': return `${p[0]} percent`;
        case 'recharge': return `(Recharge ${p[0] || 6})`;
        case 'scaledamage': case 'scaledice': return p[2] || p[0];
        case 'damage': case 'dice': case 'autodice': case 'd20': return p[0].split(';')[0];
        case 'note': case 'i': case 'b': case 'bold': case 'italic': case 'u': return p[0];
        case 'classFeature': case 'subclassFeature': case 'optfeature': return p[0];
        // у ссылки на главу третье поле — её номер, а слова стоят пятым: «{@quickref Cover||3||total cover}»
        case 'quickref': return p[4] || p[0];
        case 'filter': return p[0];
        default: return (p.length > 2 && p[2]) || p[0];
      }
    });
  }
  return t;
};

/** Весь текст записи строками. @param {any} e @param {any} [vars] @returns {string} */
export const say = (e, vars) => {
  if (e == null || typeof e === 'boolean') return '';
  if (typeof e === 'string') return words(e, vars);
  if (typeof e === 'number') return String(e);
  if (Array.isArray(e)) return e.map((x) => say(x, vars)).filter(Boolean).join('\n');
  /** @type {string[]} */ const out = [];
  if (e.name && e.type !== 'table') out.push(`${words(e.name, vars)}.`);
  if (e.caption) out.push(words(e.caption));
  for (const k of ['entries', 'entry', 'items', 'headerEntries', 'footerEntries']) if (e[k]) out.push(say(e[k], vars));
  if (e.colLabels) out.push(say(e.colLabels).replace(/\n/g, ' | '));
  for (const r of e.rows || []) out.push((Array.isArray(r) ? r : r.row || []).map((/** @type {any} */ c) => cell(c)).join(' | '));
  if (e.type === 'abilityDc' || e.type === 'abilityAttackMod') out.push(`${e.name || ''} save DC / attack modifier (${(e.attributes || []).join(', ')})`);
  return out.filter(Boolean).join('\n');
};
/** Клетка таблицы. @param {any} c @returns {string} */
const cell = (c) => {
  if (c && c.roll) return String(c.roll.exact ?? `${c.roll.min}-${c.roll.max}`);
  return say(c).replace(/\n/g, ' ');
};

/** Записи «как та, но с правками» превращает в полные. @param {any[]} list @param {(x: any) => string} key @param {(c: any) => string} from */
const unfold = (list, key, from) => {
  const by = new Map(list.map((x) => [key(x), x]));
  /** @param {any} x @param {number} [deep] @returns {any} */
  const full = (x, deep = 0) => {
    if (!x._copy || deep > 5) return x;
    const base = by.get(from(x._copy));
    if (!base) return x;
    const b = structuredClone(full(base, deep + 1));
    const out = { ...b, ...structuredClone(x) };
    delete out._copy;
    for (const k of ['reprintedAs', 'otherSources', 'srd', 'basicRules', 'referenceSources']) if (!(k in x)) delete out[k];
    for (const [prop, mods] of Object.entries(x._copy._mod || {})) {
      for (const m of /** @type {any[]} */ (Array.isArray(mods) ? mods : [mods])) edit(out, prop, m);
    }
    return out;
  };
  return list.map((x) => full(x));
};
/** @param {any} out @param {string} prop @param {any} m */
const edit = (out, prop, m) => {
  if (m === 'remove') { delete out[prop]; return; }
  const items = [].concat(m.items ?? []);
  const arr = Array.isArray(out[prop]) ? out[prop] : (out[prop] = out[prop] == null ? [] : [out[prop]]);
  /** @param {any} want */
  const at = (want) => (want && typeof want === 'object' && want.index !== undefined ? want.index
    : arr.findIndex((/** @type {any} */ q) => (typeof q === 'string' ? q === want : q?.name === want)));
  switch (m.mode) {
    case 'appendArr': case 'appendIfNotExistsArr': arr.push(...items); break;
    case 'prependArr': arr.unshift(...items); break;
    case 'insertArr': arr.splice(m.index, 0, ...items); break;
    case 'replaceArr': { const i = at(m.replace); if (i >= 0) arr.splice(i, 1, ...items); break; }
    case 'removeArr': for (const n of [].concat(m.names ?? m.items ?? [])) { const i = at(n); if (i >= 0) arr.splice(i, 1); } break;
    case 'replaceTxt': {
      const re = new RegExp(m.replace, `g${(m.flags || '').replace('g', '')}`);
      out[prop] = JSON.parse(JSON.stringify(arr), (k, v) => (typeof v === 'string' && k !== 'type' ? v.replace(re, m.with) : v));
      break;
    }
    default: break;
  }
};

/** Возраст, рост и мировоззрение расы: в приложении их нет намеренно. */
const SELF = /^(Age|Size|Alignment)$/;
/** Записи без таблиц характера и без разделов с такими именами. @param {any[]} e @param {RegExp} drop @returns {any[]} */
const only = (e, drop) => (e || []).filter((x) => x?.type !== 'table' && !drop.test(x?.name || ''))
  .map((x) => (x && typeof x === 'object' && x.entries ? { ...x, entries: x.entries.filter((/** @type {any} */ y) => y?.type !== 'table' || drop === SELF) } : x));

/** Книги 2024 года и самодельное: для ведомости 2014 не берём. @param {(p: string) => any} read */
const later = (read) => {
  const out = new Set(['XPHB', 'XDMG', 'XMM', 'XSAC']);
  for (const b of [...read('books.json').book, ...read('adventures.json').adventure]) {
    if (String(b.published) >= '2024-08-28') { out.add(b.source); out.add(b.id); }
  }
  return out;
};

/**
 * Все игровые записи книг 2014 года.
 * @param {string} dir папка справочника (в ней data/)
 * @returns {BookRow[]}
 */
export const bookRows = (dir) => {
  if (!existsSync(join(dir, 'data', 'books.json'))) throw new Error(`Нет справочника в ${dir}: git clone --depth 1 https://github.com/5etools-mirror-3/5etools-src`);
  const read = reader(dir);
  const skip = later(read);
  const old = (/** @type {any} */ x) => x.source && !skip.has(x.source) && !/^UA|^Stream$|^TSR$/.test(x.source) && x.edition !== 'one';
  /** @type {BookRow[]} */ const out = [];
  /** @param {string} kind @param {any} raw @param {Partial<BookRow>} [more] @param {any} [vars] */
  const add = (kind, raw, more = {}, vars = undefined) => {
    const conds = [...new Set([...JSON.stringify(raw.entries || raw).matchAll(/\{@condition ([^|}]+)/g)].map((m) => m[1].toLowerCase()))];
    out.push({
      kind, name: raw.name || '', src: raw.source, page: raw.page, raw, conds,
      text: [say(raw.entries, vars), say(raw.entriesHigherLevel, vars)].filter(Boolean).join('\n'),
      also: [...(raw.otherSources || []).map((/** @type {any} */ o) => o.source)], ...more,
    });
  };
  const dirs = (/** @type {string} */ d, /** @type {RegExp} */ re) => readdirSync(join(dir, 'data', d)).filter((f) => re.test(f)).map((f) => `${d}/${f}`);

  const lists = read('spells/sources.json');
  for (const f of dirs('spells', /^spells-.*\.json$/)) for (const s of read(f).spell) if (old(s)) add('spell', { ...s, _lists: lists[s.source]?.[s.name] });

  for (const f of dirs('class', /^class-.*\.json$/)) {
    const d = read(f);
    for (const c of d.class || []) if (old(c)) add('class', { ...c, entries: [] });
    const subs = unfold(d.subclass || [], (x) => `${x.shortName}|${x.source}|${x.classSource}`, (c) => `${c.shortName}|${c.source}|${c.classSource}`);
    for (const s of subs) if (old(s) && s.classSource !== 'XPHB') add('subclass', { ...s, entries: [] }, { cls: s.className, sub: s.shortName });
    for (const x of d.classFeature || []) if (old(x) && x.classSource !== 'XPHB') add('classFeature', x, { cls: x.className, lvl: x.level });
    const fs = unfold(d.subclassFeature || [], (x) => `${x.name}|${x.source}|${x.classSource}|${x.subclassShortName}|${x.level}`, (c) => `${c.name}|${c.source}|${c.classSource}|${c.subclassShortName}|${c.level}`);
    for (const x of fs) if (old(x) && x.classSource !== 'XPHB' && !skip.has(x.subclassSource)) add('subclassFeature', x, { cls: x.className, sub: x.subclassShortName, subSrc: x.subclassSource, lvl: x.level });
  }
  for (const o of read('optionalfeatures.json').optionalfeature) if (old(o)) add('option', o);
  for (const f of read('feats.json').feat) if (old(f)) add('feat', f);
  const simple = (/** @type {any} */ x) => `${x.name}|${x.source}`;
  for (const b of unfold(read('backgrounds.json').background, simple, simple)) if (old(b)) add('background', { ...b, entries: only(b.entries, /Characteristics|^Personality|^Ideal|^Bond|^Flaw/) });
  const rs = read('races.json');
  for (const r of unfold(rs.race, simple, simple)) if (old(r)) add('race', { ...r, entries: only(r.entries, SELF) });
  for (const r of unfold(rs.subrace, (x) => `${x.name}|${x.source}|${x.raceName}`, (c) => `${c.name}|${c.source}|${c.raceName}`)) {
    if (old(r) && r.name) add('subrace', { ...r, entries: only(r.entries, SELF) }, { race: r.raceName });
  }
  const it = read('items.json');
  for (const i of unfold([...it.item, ...read('items-base.json').baseitem], simple, simple)) if (old(i)) add('item', i, {}, i);
  for (const g of unfold(it.itemGroup, simple, simple)) if (old(g)) add('itemGroup', g);
  for (const v of read('magicvariants.json').magicvariant) {
    const h = v.inherits || v;
    const raw = { ...h, ...v, source: h.source, page: h.page, entries: v.entries || h.entries };
    if (old(raw) && v.edition !== 'one') add('variant', raw, {}, { ...h, dmgType: "the weapon's type" });
  }
  /** @type {any[]} */ const beasts = [];
  for (const f of dirs('bestiary', /^bestiary-.*\.json$/)) beasts.push(...read(f).monster);
  for (const m of unfold(beasts, simple, simple)) {
    if (old(m)) add('creature', m, { text: ['trait', 'action', 'bonus', 'reaction', 'legendary', 'spellcasting'].map((k) => say(m[k])).join('\n') });
  }
  nest(out);
  for (const c of read('conditionsdiseases.json').condition) if (old(c)) add('condition', c);
  for (const v of read('variantrules.json').variantrule) if (old(v)) add('variantrule', v);
  return out;
};

/** Умение, которое ссылается на другие («варианты: Медведь, Орёл…»), получает и их текст. Кроме вводного: в нём весь подкласс.
 * @param {BookRow[]} out */
const nest = (out) => {
  const feats = out.filter((b) => b.kind === 'classFeature' || b.kind === 'subclassFeature');
  const key = (/** @type {BookRow} */ b) => `${b.name}|${b.cls}|${b.sub || ''}|${b.lvl}`;
  const by = new Map(feats.map((b) => [key(b), b]));
  const opts = new Map(out.filter((b) => b.kind === 'option').map((b) => [`${b.name}|${b.src}`, b]));
  const subNames = new Set(out.filter((b) => b.kind === 'subclass').map((b) => `${b.cls}|${b.sub}|${b.name}`));
  /** @param {BookRow} b @param {number} deep */
  const kids = (b, deep) => {
    if (deep > 3 || subNames.has(`${b.cls}|${b.sub}|${b.name}`)) return;
    for (const m of JSON.stringify(b.raw.entries || []).matchAll(/"(subclassFeature|classFeature|optionalfeature)":"([^"]+)"/g)) {
      const p = m[2].split('|');
      const kid = m[1] === 'optionalfeature' ? opts.get(`${p[0]}|${p[1] || 'PHB'}`)
        : by.get(m[1] === 'classFeature' ? `${p[0]}|${p[1]}||${p[3]}` : `${p[0]}|${p[1]}|${p[3]}|${p[5]}`);
      if (!kid || kid === b) continue;
      kids(kid, deep + 1);
      if (kid.kind !== 'option') kid.used = true;
      if (kid.kind !== 'option' && !b.text.includes(kid.text)) { b.text += `\n${kid.name}.\n${kid.text}`; b.conds = [...new Set([...b.conds, ...kid.conds])]; }
    }
  };
  for (const b of feats) kids(b, 0);
};
