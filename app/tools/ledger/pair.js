// Ведомость последней сверки: КАКОЙ записи книги отвечает запись приложения. Сначала по имени и книге,
// потом по имени без приставок («Channel Divinity: …»), потом по единственному оставшемуся умению того же уровня.
import { norm } from './books.js';

/** @typedef {import('./app.js').AppRow} AppRow */
/** @typedef {import('./books.js').BookRow} BookRow */

/** Где у нас другое имя или другой способ записи: ключ приложения и запись книги «вид|имя|источник». */
const ALIASES = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('./aliases.json', import.meta.url), 'utf8'));

/** @type {Record<string, string[]>} */
const KINDS = {
  spell: ['spell'], class: ['class'], subclass: ['subclass'], classFeature: ['classFeature'], subclassFeature: ['subclassFeature'],
  option: ['option'], feat: ['feat'], background: ['background'], race: ['race', 'subrace'], subrace: ['subrace', 'race'],
  item: ['item', 'variant', 'itemGroup'], creature: ['creature'], condition: ['condition'],
};
const slug = (/** @type {string} */ s) => norm(String(s).replace(/['’]/g, '')).replace(/ /g, '-');
const bag = (/** @type {string} */ s) => norm(String(s).replace(/['’]/g, '')).split(' ').map((w) => w.replace(/s$/, ''))
  .filter((w) => !['of', 'or', 'the', 'and', 'a'].includes(w)).sort().join(' ');
const bare = (/** @type {string} */ s) => s.replace(/^.*?:\s+/, '').replace(/\s*\([^)]*\)/g, '');

/** @param {AppRow} r */
const names = (r) => {
  const id = r.key.split(':')[1].split('/').pop() || '';
  const out = [id, slug(r.en), slug(bare(r.en))];
  if (r.kind === 'option') out.push(slug(r.en.replace(/^Replicate Magic Item: /, '')));
  return out.filter(Boolean);
};

/**
 * @param {AppRow[]} app @param {BookRow[]} book
 * @returns {{pairs: Map<string, BookRow[]>, inner: Map<string, BookRow[]>, extra: BookRow[]}} pairs: запись приложения и её места в книгах (первое — главное);
 *   inner: варианты внутри умения, у которых в книге своя запись («Любимая цель» внутри «Избранного врага»); extra: записи книг, которых в приложении не нашлось
 */
export const pair = (app, book) => {
  /** @type {Map<string, BookRow[]>} */ const idx = new Map();
  const put = (/** @type {string} */ k, /** @type {BookRow} */ b) => { const l = idx.get(k); if (l) { if (!l.includes(b)) l.push(b); } else idx.set(k, [b]); };
  for (const b of book) {
    const scope = b.kind === 'classFeature' ? `/${b.cls}` : b.kind === 'subclassFeature' ? `/${b.cls}/${b.sub}` : '';
    for (const n of new Set([slug(b.name), slug(bare(b.name)), ...(b.raw.alias || []).map(slug)])) put(`${b.kind}${scope}|${n}`, b);
    put(`${b.kind}${scope}~${bag(b.name)}`, b);
    put(`id|${b.kind}|${b.name}|${b.src}`, b);
    if (b.kind === 'subrace') put(`subrace/${b.race}|${slug(b.name)}`, b);
  }
  /** @type {Map<string, BookRow[]>} */ const pairs = new Map();
  /** Подкласс приложения и его короткое имя в справочнике. @type {Map<string, BookRow>} */ const subs = new Map();

  /** @param {AppRow} r @param {BookRow[]} got */
  const best = (r, got) => {
    const b = r.book.toUpperCase();
    const score = (/** @type {BookRow} */ x) => (x.src.toUpperCase() === b ? 0 : x.also.some((s) => s.toUpperCase() === b) ? 1 : x.src === 'MPMM' ? 3 : 2) * 10 + (r.lvl && x.lvl !== r.lvl ? 1 : 0) + (x.kind === 'itemGroup' ? 5 : 0);
    return [...got].sort((x, y) => score(x) - score(y));
  };
  /** @param {AppRow} r @param {string} scope */
  const find = (r, scope) => {
    /** @type {BookRow[]} */ const got = [];
    for (const k of KINDS[r.kind] || []) for (const n of names(r)) got.push(...(idx.get(`${k}${scope}|${n}`) || []));
    if (!got.length) for (const k of KINDS[r.kind] || []) for (const n of [r.en, bare(r.en)]) if (bag(n)) got.push(...(idx.get(`${k}${scope}~${bag(n)}`) || []));
    if (!got.length && r.kind === 'option') for (const n of names(r)) got.push(...(idx.get(`item|${n}`) || []));
    return [...new Set(got)];
  };

  for (const r of app) {
    const a = ALIASES[r.key];
    if (a) {
      const got = [].concat(a).flatMap((/** @type {string} */ x) => idx.get(`id|${x}`) || idx.get(x) || []);
      if (got.length) { pairs.set(r.key, got); if (r.kind === 'subclass') subs.set(r.rec.id, got[0]); continue; }
    }
    if (r.kind === 'subclass') {
      const w = bag(r.en);
      const own = book.filter((b) => b.kind === 'subclass' && norm(b.cls || '') === norm(r.rec.cls)
        && (bag(b.name) === w || slug(b.name) === r.rec.id || slug(b.sub || '') === r.rec.id || bag(b.sub || '') === w));
      if (own.length) { const g = best(r, own); pairs.set(r.key, g); subs.set(r.rec.id, g[0]); }
      continue;
    }
    if (r.kind === 'classFeature' || r.kind === 'subclassFeature') continue;
    let got = r.kind === 'subrace' ? idx.get(`subrace/${r.parent.en}|${names(r)[0]}`) || idx.get(`subrace/${r.parent.en}|${names(r)[1]}`) || [] : [];
    if (!got.length) got = find(r, '');
    if (got.length) pairs.set(r.key, best(r, got));
  }
  // умения: внутри своего класса и подкласса
  const taken = new Set([...pairs.values()].flat());
  /** @type {AppRow[]} */ const left = [];
  const scopeOf = (/** @type {AppRow} */ r) => {
    if (r.kind === 'classFeature') return `/${r.parent.en}`;
    const s = subs.get(r.parent.id);
    return s ? `/${s.cls}/${s.sub}` : '/?';
  };
  for (const r of app) {
    if ((r.kind !== 'classFeature' && r.kind !== 'subclassFeature') || pairs.has(r.key)) continue;
    const got = find(r, scopeOf(r));
    if (got.length) { const g = best(r, got); pairs.set(r.key, g); g.forEach((x) => taken.add(x)); } else left.push(r);
  }
  for (const r of left) {
    const scope = scopeOf(r);
    const same = (/** @type {BookRow} */ b) => b.kind === r.kind && b.lvl === r.lvl && scope === (b.kind === 'classFeature' ? `/${b.cls}` : `/${b.cls}/${b.sub}`);
    const free = book.filter((b) => same(b) && !taken.has(b) && !(b.sub && subs.get(r.parent.id)?.name === b.name));
    const mates = left.filter((x) => x.parent === r.parent && x.lvl === r.lvl && !pairs.has(x.key));
    // списки заклинаний и владения живут во вводном умении подкласса
    const intro = book.find((b) => b.kind === 'subclassFeature' && r.kind === 'subclassFeature' && scope === `/${b.cls}/${b.sub}` && subs.get(r.parent.id)?.name === b.name);
    if (free.length === 1 && mates.length === 1) { pairs.set(r.key, free); taken.add(free[0]); }
    else if (intro) pairs.set(r.key, [intro]);
  }
  for (const g of pairs.values()) g.forEach((x) => taken.add(x));
  /** @type {Map<string, BookRow[]>} */ const inner = new Map();
  for (const r of app) {
    const own = pairs.get(r.key) || [];
    const scopes = r.kind === 'classFeature' || r.kind === 'subclassFeature' ? [`${r.kind}${scopeOf(r)}`] : r.kind === 'subrace' || r.kind === 'race' ? [`subrace/${r.parent?.en || r.en}`] : [];
    /** @type {BookRow[]} */ const got = [];
    /** @param {any} o */
    const walk = (o) => {
      for (const c of o?.choose || []) for (const v of c.from?.opts || c.opts || []) {
        for (const s of scopes) if (v.en) got.push(...(idx.get(`${s}|${slug(v.en)}`) || []), ...(idx.get(`${s}|variant-${slug(v.en)}`) || []));
        walk(v);
      }
    };
    if (scopes.length) walk(r.rec);
    const add = [...new Set(got)].filter((x) => !own.includes(x));
    if (add.length) { inner.set(r.key, add); add.forEach((x) => taken.add(x)); }
  }
  // издание расы 2022 года — другие правила: оно не «та же запись», даже если имя совпало
  const main = new Set([...pairs.values()].map((g) => g[0]).concat([...inner.values()].flat()));
  const own = new Set(book.filter((b) => b.kind === 'subclass').map((b) => `${b.cls}|${b.sub}|${b.name}`));
  /** Строки-указатели книги: сами правил не несут. @param {BookRow} b */
  const pointer = (b) => (b.kind === 'classFeature' || b.kind === 'subclassFeature')
    && (/feature$|^Ability Score Improvement$/i.test(b.name) || own.has(`${b.cls}|${b.sub}|${b.name}`));
  return { pairs, inner, extra: book.filter((b) => !b.used && !pointer(b) && (!taken.has(b) || (b.src === 'MPMM' && /race/.test(b.kind) && !main.has(b)))) };
};
