// @ts-check
// Откуда это у героя (Алексей 2026-12-19, снимок «Медведь — Варвар»: «Да, я понимаю, что делает медведь. Но что это?
// Откуда это? Это способность, черта, класс, подкласс? Где я это выбирал?»).
// Под заголовком любого описания три вещи:
//   1. ВИД: умение класса, умение подкласса, выбор внутри подкласса, черта, черта расы, умение предыстории, предмет…
//   2. ЦЕПОЧКА: «Варвар → Путь тотемного воина → Тотемный дух → Медведь», каждый родитель нажимается и открывает своё описание;
//   3. КОГДА: «Выбрано на 3 уровне варвара», «Есть с создания героя», «Даётся на 6 уровне варвара».
// Знает героя (sheet.feats: уровень k, выбор ch, класс by) — пишет про его выбор; героя нет — пишет по правилам.
// Проверка: tests/rules/origin.test.js (у каждого умения каждого героя и у каждой ссылки справки есть вид, цепочка открывается).

/** @typedef {{n: string, ref?: string}} Step */
/** @typedef {{kind: string, chain: Step[], when?: string}} Origin */

/** @param {any} src @returns {any[]} */
function all(src) {
  if (!src) return [];
  if (Array.isArray(src)) return src;
  if (typeof src.all === 'function') return src.all();
  if (typeof src.values === 'function') return [...src.values()];
  return Object.values(src);
}
/** @param {any} src @param {string} id */
function get(src, id) {
  if (!src || !id) return undefined;
  if (typeof src.get === 'function') return src.get(id);
  return all(src).find((x) => x.id === id);
}

/** «Варвар» → «варвара», «Чародей» → «чародея», «Изобретатель» → «изобретателя». @param {string} n */
export function clsOf(n) {
  const w = String(n || '').toLowerCase();
  if (!w) return '';
  return /[йь]$/.test(w) ? w.slice(0, -1) + 'я' : w + 'а';
}

/**
 * Кто объявил выбор и где лежит вариант: строится один раз на правила.
 * choice id → {f: запись с этим choose (умение, раса, предыстория, черта, вариант), host: где она лежит}
 * option id (вариант прямо в выборе) → [{c: выбор, f, host}]; группа вариантов → [{c, f, host}].
 * host: {kind: 'class'|'subclass'|'race'|'sub'|'bg'|'feat'|'option'|'common', id, cls?}
 * @typedef {{kind: string, id: string, cls?: string, race?: string}} Host
 * @typedef {{c: any, f: any, host: Host}} Decl
 */
/** @type {WeakMap<object, {choice: Map<string, Decl>, opt: Map<string, Decl[]>, grp: Map<string, Decl[]>}>} */
const IDX = new WeakMap();

/** @param {any} R */
function index(R) {
  let x = R && IDX.get(R);
  if (x) return x;
  /** @type {Map<string, Decl>} */ const choice = new Map();
  /** @type {Map<string, Decl[]>} */ const opt = new Map();
  /** @type {Map<string, Decl[]>} */ const grp = new Map();
  /** @param {Map<string, Decl[]>} m @param {string} k @param {Decl} d */
  const push = (m, k, d) => { const l = m.get(k) || []; l.push(d); m.set(k, l); };
  /** @param {any} f @param {Host} host */
  const deep = (f, host) => {
    for (const c of f?.choose || []) {
      if (!c?.id) continue;
      const d = { c, f, host };
      if (!choice.has(c.id)) choice.set(c.id, d);
      if (c.from?.grp) push(grp, c.from.grp, d);
      for (const o of c.from?.opts || []) {
        if (!o?.id) continue;
        push(opt, o.id, d);
        deep(o, { kind: 'inline', id: o.id, cls: host.cls });
      }
    }
  };
  for (const c of all(R?.classes)) for (const f of c.feats || []) deep(f, { kind: 'class', id: c.id, cls: c.id });
  for (const s of all(R?.subclasses)) for (const f of s.feats || []) deep(f, { kind: 'subclass', id: s.id, cls: s.cls });
  for (const r of all(R?.races)) {
    deep(r, { kind: 'race', id: r.id });
    for (const f of r.feats || []) deep(f, { kind: 'race', id: r.id });
    for (const s of r.subs || []) {
      deep(s, { kind: 'sub', id: `${r.id}/${s.id}`, race: r.id });
      for (const f of s.feats || []) deep(f, { kind: 'sub', id: `${r.id}/${s.id}`, race: r.id });
    }
  }
  for (const b of all(R?.backgrounds)) {
    deep(b, { kind: 'bg', id: b.id });
    for (const f of b.feats || []) deep(f, { kind: 'bg', id: b.id });
  }
  for (const f of all(R?.feats)) deep(f, { kind: 'feat', id: f.id });
  for (const o of all(R?.options)) deep(o, { kind: 'option', id: o.id });
  for (const f of all(R?.common)) deep(f, { kind: 'common', id: f.id });
  x = { choice, opt, grp };
  if (R) IDX.set(R, x);
  return x;
}

/** Вариант по id: из группы (rules.options) или прямо внутри выбора. @param {any} R @param {string} id */
export function optRec(R, id) {
  return get(R?.options, id) || index(R).opt.get(id)?.[0]?.c.from.opts.find((/** @type {any} */ o) => o.id === id);
}

/** Имя разновидности расы «elf/high» → «Высший эльф». @param {any} R @param {string} id */
export function subRaceName(R, id) {
  const [r, s] = String(id).split('/');
  return (get(R?.races, r)?.subs || []).find((/** @type {any} */ x) => x.id === s)?.n;
}

/**
 * Раса героя одним именем: разновидность, если она есть («Лесной эльф»), без уточнения в скобках («Тифлинг (Книга игрока)»
 * → «Тифлинг»). Одна на «Отыгрыш» и «Путь героя». @param {any} R @param {any} build @returns {Required<Step> | null}
 */
export function raceOf(R, build) {
  const race = get(R?.races, build?.race);
  if (!race) return null;
  const sub = build.sub ? subRaceName(R, `${race.id}/${build.sub}`) : undefined;
  return { n: (sub || race.n).replace(/\s*\([^)]*\)$/, ''), ref: `race:${race.id}${sub ? '/' + build.sub : ''}` };
}

/** На каком уровне класса или подкласса даётся умение (по таблице). @param {any} src @param {string} id */
function lvlIn(src, id) {
  let best = 0;
  for (const [k, ids] of Object.entries(src?.levels || {})) if ((ids || []).includes(id) && (!best || Number(k) < best)) best = Number(k);
  return best;
}

/** Ссылки на хозяина: класс; класс → подкласс; раса; раса → разновидность; предыстория; черта; вариант (с его родителями). */
/** @param {any} R @param {Host} host @param {number} [depth] @returns {Step[]} */
function hostSteps(R, host, depth = 0) {
  switch (host.kind) {
    case 'class': case 'common': {
      const c = get(R?.classes, host.cls || host.id);
      return c ? [{ n: c.n, ref: 'cls:' + c.id }] : [];
    }
    case 'subclass': {
      const s = get(R?.subclasses, host.id);
      const c = get(R?.classes, s?.cls || host.cls);
      return [...(c ? [{ n: c.n, ref: 'cls:' + c.id }] : []), ...(s ? [{ n: s.n, ref: 'sub:' + s.id }] : [])];
    }
    case 'race': case 'sub': {
      const [r] = String(host.id).split('/');
      const race = get(R?.races, r);
      const out = race ? [{ n: race.n, ref: 'race:' + race.id }] : [];
      const sn = host.id.includes('/') ? subRaceName(R, host.id) : undefined;
      if (sn) out.push({ n: sn, ref: 'race:' + host.id });
      return out;
    }
    case 'bg': {
      const b = get(R?.backgrounds, host.id);
      return b ? [{ n: b.n, ref: 'bg:' + b.id }] : [];
    }
    case 'feat': {
      const f = get(R?.feats, host.id);
      return f ? [{ n: f.n, ref: 'feat:' + f.id }] : [];
    }
    case 'option': case 'inline': {
      const o = optRec(R, host.id);
      if (!o) return [];
      const up = depth < 4 ? optParent(R, host.id) : undefined;
      return [...(up ? declSteps(R, up, depth + 1) : []), { n: o.n, ref: 'opt:' + o.id }];
    }
    default: return [];
  }
}

/** Родитель варианта, если он один (вариант прямо в выборе). @param {any} R @param {string} id @returns {Decl|undefined} */
function optParent(R, id) {
  const l = index(R).opt.get(id) || [];
  return l.length === 1 ? l[0] : undefined;
}

/** Цепочка до выбора: хозяин → умение, которое просит выбрать. @param {any} R @param {Decl} d @param {number} [depth] @returns {Step[]} */
function declSteps(R, d, depth = 0) {
  const out = hostSteps(R, d.host, depth);
  const f = d.f;
  // умение класса или подкласса, в котором выбирают (Тотемный дух, Боевой стиль, Увеличение характеристик)
  if (d.host.kind === 'class' || d.host.kind === 'subclass') out.push({ n: f.n || d.c.n, ref: `cf:${d.host.id}:${f.id}` });
  else if (d.host.kind === 'common') out.push({ n: f.n || d.c.n, ref: d.host.cls ? `cf:${d.host.cls}:${f.id}` : undefined });
  else if (d.host.kind === 'race' || d.host.kind === 'sub' || d.host.kind === 'bg') {
    // выбор внутри черты расы или умения предыстории (сама раса, разновидность и предыстория уже в цепочке)
    const [r, sb] = String(d.host.id).split('/');
    const self = d.host.kind === 'bg' ? get(R?.backgrounds, r) : get(R?.races, r);
    const subRec = sb ? (self?.subs || []).find((/** @type {any} */ x) => x.id === sb) : undefined;
    if (f && f !== self && f !== subRec && f.id && f.n) out.push({ n: f.n, ref: d.host.kind === 'bg' ? `own:bg:${f.id}` : `rf:${r}:${f.id}` });
  }
  return out;
}

/**
 * Один и тот же выбор задают разные общие умения («Увеличение характеристик» и «Эпический дар»): то, что стоит на этом уровне класса.
 * @param {any} R @param {Decl|undefined} d @param {any} cls @param {any} f запись sheet.feats @returns {Decl|undefined}
 */
function ownerAt(R, d, cls, f) {
  const at = /** @type {string[]} */ (cls?.levels?.[f.k] || []);
  if (d?.host.kind !== 'common' || at.includes(d.f?.id)) return d;
  const own = at.map((id) => get(R.common, id)).find((x) => x?.choose?.some((/** @type {any} */ c) => c.id === f.ch));
  return own ? { ...d, f: own } : d;
}

/** Вид выбора по тому, где он объявлен. @param {Host} h */
const CHOICE_KIND = (/** @type {Host} */ h) => ({
  class: 'Выбор внутри умения класса', common: 'Выбор внутри умения класса', subclass: 'Выбор внутри подкласса',
  race: 'Выбор расы', sub: 'Выбор разновидности расы', bg: 'Выбор предыстории', feat: 'Выбор внутри черты',
  option: 'Выбор внутри другого выбора', inline: 'Выбор внутри другого выбора',
}[h.kind] || 'Вариант на выбор');

/**
 * Откуда умение у героя: запись sheet.feats ({id, n, kind, from, cls, ch, by, k}).
 * @param {any} ctx @param {any} f
 * @returns {Origin}
 */
export function originOfFeat(ctx, f) {
  const R = ctx?.rules || {};
  const cls = get(R.classes, f.cls || f.by);
  const lv = f.k && cls ? `${f.k} уровне ${clsOf(cls.n)}` : '';
  switch (f.kind) {
    case 'class': case 'common':
      return { kind: 'Умение класса', chain: hostSteps(R, { kind: 'class', id: f.cls, cls: f.cls }), when: lv ? `Получено на ${lv}.` : undefined };
    case 'subclass': {
      const sub = ctx?.sheet?.subs?.[f.cls];
      const s = sub ? get(R.subclasses, sub) : all(R.subclasses).find((x) => x.cls === f.cls && (x.feats || []).some((/** @type {any} */ y) => y.id === f.id));
      const at = cls?.sub?.at;
      return {
        kind: 'Умение подкласса',
        chain: hostSteps(R, { kind: 'subclass', id: s?.id || '', cls: f.cls }),
        when: lv ? (at && f.k === at ? `Получено на ${lv} вместе с выбором подкласса.` : `Получено на ${lv}${at ? ` (подкласс выбран на ${at} уровне)` : ''}.`) : undefined,
      };
    }
    case 'option': {
      const d = f.ch ? index(R).choice.get(f.ch) : undefined;
      const host = d?.host;
      // подкласс в цепочке — тот, что у героя (у разных подклассов одинаковые id умений)
      const chain = d ? declSteps(R, d) : [];
      return {
        kind: host ? CHOICE_KIND(host) : 'Вариант на выбор',
        chain,
        when: lv ? `Выбрано на ${lv}.` : host && (host.kind === 'race' || host.kind === 'sub' || host.kind === 'bg') ? 'Выбрано при создании героя.' : undefined,
      };
    }
    case 'feat': {
      const by = get(R.classes, f.by), d = ownerAt(R, f.ch ? index(R).choice.get(f.ch) : undefined, by, f);
      if (d && by) {
        const asi = d.host.kind === 'common' && d.f?.id === 'asi';
        return {
          kind: 'Черта',
          chain: declSteps(R, { ...d, host: { ...d.host, cls: by.id } }),
          when: `Выбрана на ${f.k} уровне ${clsOf(by.n)}${asi ? ' вместо увеличения характеристик' : ''}.`,
        };
      }
      if (d) return { kind: 'Черта', chain: declSteps(R, d), when: 'Выбрана при создании героя.' };
      return { kind: 'Черта', chain: [], when: 'Подарок мастера: дана сверх обычных правил.' };
    }
    case 'race': {
      const sub = String(f.from || '').includes('/');
      return { kind: sub ? 'Черта разновидности расы' : 'Черта расы', chain: hostSteps(R, { kind: sub ? 'sub' : 'race', id: String(f.from || '') }), when: 'Есть с создания героя.' };
    }
    case 'bg':
      return { kind: 'Умение предыстории', chain: hostSteps(R, { kind: 'bg', id: f.from }), when: 'Есть с создания героя.' };
    default:
      return { kind: 'Умение', chain: [] };
  }
}

/** Умение героя по виду и id. @param {any} ctx @param {string} kind @param {string} id @param {string} [cls] */
export function heroFeat(ctx, kind, id, cls) {
  const l = ctx?.sheet?.feats || [];
  return l.find((/** @type {any} */ x) => x.id === id && (!kind || x.kind === kind) && (!cls || x.cls === cls || x.from === cls))
    || l.find((/** @type {any} */ x) => x.id === id && (!kind || x.kind === kind));
}

/**
 * Откуда то, на что ведёт ссылка справки («вид:id»). Умение есть у героя — про его выбор; нет — по правилам.
 * @param {any} ctx @param {string} ref
 * @returns {Origin|undefined}
 */
export function originOfRef(ctx, ref) {
  const [k, a = '', b = ''] = String(ref).split(':');
  const R = ctx?.rules || {};
  switch (k) {
    case 'cf': {
      const sub = get(R.subclasses, a);
      const cls = sub ? get(R.classes, sub.cls) : get(R.classes, a);
      const mine = heroFeat(ctx, sub ? 'subclass' : '', b, cls?.id);
      if (mine && (mine.kind === 'class' || mine.kind === 'common' || (mine.kind === 'subclass' && (!sub || ctx?.sheet?.subs?.[cls?.id] === sub.id)))) return originOfFeat(ctx, mine);
      const k0 = lvlIn(sub || cls, b);
      return {
        kind: sub ? 'Умение подкласса' : 'Умение класса',
        chain: sub ? hostSteps(R, { kind: 'subclass', id: sub.id, cls: sub.cls }) : hostSteps(R, { kind: 'class', id: a, cls: a }),
        when: k0 && cls ? `Даётся на ${k0} уровне ${clsOf(cls.n)}.` : undefined,
      };
    }
    case 'opt': {
      const mine = heroFeat(ctx, 'option', a);
      if (mine) return originOfFeat(ctx, mine);
      const I = index(R);
      const g = get(R.options, a);
      /** @type {Decl[]} */
      const ds = g ? (I.grp.get(g.grp) || []) : (I.opt.get(a) || []);
      if (ds.length === 1) {
        const d = ds[0];
        const src = d.host.kind === 'subclass' ? get(R.subclasses, d.host.id) : d.host.kind === 'class' ? get(R.classes, d.host.id) : null;
        const k0 = src ? lvlIn(src, d.f.id) : 0;
        const c = get(R.classes, d.host.cls || '');
        return { kind: CHOICE_KIND(d.host), chain: declSteps(R, d), when: k0 && c ? `Выбирают на ${k0} уровне ${clsOf(c.n)}.` : undefined };
      }
      if (ds.length > 1) {
        const names = [...new Set(ds.map((d) => hostSteps(R, d.host).map((s) => s.n)[0]).filter(Boolean))];
        return { kind: 'Вариант на выбор', chain: [], when: names.length ? `Выбирают: ${names.join(', ')}.` : undefined };
      }
      return { kind: 'Вариант на выбор', chain: [] };
    }
    case 'feat': {
      const mine = heroFeat(ctx, 'feat', a);
      if (mine) return originOfFeat(ctx, mine);
      return { kind: 'Черта', chain: [], when: 'Берут вместо увеличения характеристик на уровнях, где класс его даёт, или по особенности расы.' };
    }
    case 'rf': {
      const mine = heroFeat(ctx, 'race', b);
      if (mine) return originOfFeat(ctx, mine);
      return { kind: 'Черта расы', chain: hostSteps(R, { kind: 'race', id: a }), when: 'Есть у героя этой расы с создания.' };
    }
    case 'own': {
      const mine = heroFeat(ctx, a, b) || heroFeat(ctx, '', b);
      if (mine) return originOfFeat(ctx, mine);
      if (a === 'option') return originOfRef(ctx, 'opt:' + b);
      if (a === 'feat') return originOfRef(ctx, 'feat:' + b);
      return undefined;
    }
    case 'sub': {
      const s = get(R.subclasses, a);
      const c = get(R.classes, s?.cls);
      const mine = c && ctx?.sheet?.subs?.[c.id] === a;
      return { kind: 'Подкласс', chain: c ? [{ n: c.n, ref: 'cls:' + c.id }] : [], when: c?.sub ? `${mine ? 'Выбран' : 'Выбирают'} на ${c.sub.at} уровне ${clsOf(c.n)} (${c.sub.n.toLowerCase()}).` : undefined };
    }
    case 'race':
      if (a.includes('/')) return { kind: 'Разновидность расы', chain: hostSteps(R, { kind: 'race', id: a.split('/')[0] }), when: 'Выбирают при создании героя.' };
      return { kind: 'Раса', chain: [], when: 'Выбирают при создании героя.' };
    case 'act': {
      // действие героя: откуда его хозяин («Ярость» — умение класса, «Выпить» — предмет)
      const v = (ctx?.sheet?.acts || []).find((/** @type {any} */ x) => x.id === a);
      return v ? originOfSrc(ctx, v.src, v.n) : undefined;
    }
    case 'cls': return { kind: 'Класс', chain: [] };
    case 'bg': return { kind: 'Предыстория', chain: [], when: 'Выбирают при создании героя.' };
    default: return undefined;
  }
}

/**
 * Откуда действие или изменение, если известен его хозяин из ядра (Owner {kind, id, cls}): «Ярость» — умение класса.
 * Имя хозяина другое, чем у самого действия, — он встаёт последним звеном цепочки.
 * @param {any} ctx @param {any} src @param {string} [self] имя того, что открыто
 * @returns {Origin|undefined}
 */
export function originOfSrc(ctx, src, self) {
  if (!src?.id) return undefined;
  const R = ctx?.rules || {};
  /** @param {Origin|undefined} o @param {Step} st */
  const tail = (o, st) => (o && st.n && st.n !== self ? { ...o, chain: [...o.chain, st] } : o);
  switch (src.kind) {
    case 'item': case 'armor': {
      const it = get(R.items, src.id);
      return { kind: 'Действие предмета', chain: it ? [{ n: it.n, ref: 'item:' + it.id }] : [] };
    }
    case 'spell': {
      const sp = get(R.spells, src.id);
      return { kind: 'Действие заклинания', chain: sp ? [{ n: sp.n, ref: 'spell:' + sp.id }] : [] };
    }
    case 'class': case 'common': case 'subclass': case 'option': case 'feat': case 'race': case 'bg': {
      const f = heroFeat(ctx, src.kind, src.id, src.cls);
      const o = f ? originOfFeat(ctx, f) : undefined;
      if (!o) return undefined;
      const ref = f.kind === 'class' || f.kind === 'common' ? `cf:${f.cls}:${f.id}`
        : f.kind === 'subclass' ? `cf:${ctx?.sheet?.subs?.[f.cls] || ''}:${f.id}`
          : f.kind === 'option' ? 'opt:' + f.id : f.kind === 'feat' ? 'feat:' + f.id
            : f.kind === 'race' ? `rf:${String(f.from).split('/')[0]}:${f.id}` : `own:${f.kind}:${f.id}`;
      return tail(o, { n: f.n, ref });
    }
    default: return undefined;
  }
}

/**
 * Цепочка без повторов: одно имя подряд — одно звено, последним то, что точнее (у следопыта «Избранный враг» —
 * и умение класса, и вариант с тем же именем); звено с именем самого открытого не повторяется.
 * @param {Step[]} chain @param {string} self @returns {Step[]}
 */
export function tidyChain(chain, self) {
  /** @type {Step[]} */
  const out = [];
  for (const st of chain) {
    if (out.length && out[out.length - 1].n === st.n) out[out.length - 1] = st;
    else out.push(st);
  }
  while (out.length && out[out.length - 1].n === self) out.pop();
  return out;
}

/**
 * Блок «откуда» под заголовком: вид (если просили), цепочка с нажимаемыми родителями, когда получено.
 * @param {Origin|undefined} o @param {string} self имя того, что открыто (последнее звено, не нажимается)
 * @param {(label: string, ref: string|undefined) => HTMLElement} link как сделать нажимаемое имя
 * @param {{kind?: boolean}} [opt] kind — писать и вид (когда в шапке окна место занято ценой хода)
 * @returns {HTMLElement|null}
 */
export function originNode(o, self, link, opt = {}) {
  if (!o) return null;
  const box = document.createElement('div');
  box.className = 'desc-origin';
  if (opt.kind) {
    const k = document.createElement('p');
    k.className = 'desc-origin-kind';
    k.textContent = o.kind;
    box.append(k);
  }
  const chain = tidyChain(o.chain, self);
  if (chain.length) {
    const p = document.createElement('p');
    p.className = 'desc-origin-chain';
    for (const st of chain) {
      p.append(link(st.n, st.ref), ' → ');
    }
    const me = document.createElement('span');
    me.className = 'desc-origin-self';
    me.textContent = self;
    p.append(me);
    box.append(p);
  }
  if (o.when) {
    const w = document.createElement('p');
    w.className = 'desc-origin-when';
    w.textContent = o.when;
    box.append(w);
  }
  return box.childNodes.length ? box : null;
}
