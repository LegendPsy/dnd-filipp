// @ts-check
// Справка по нажатию (Алексей 2026-12-14): любое значимое игровое название, у которого есть описание, нажимается
// и открывает описание целиком отдельной страницей шторки (drawer.push, «Назад» ровно на шаг). Внутри описания
// игровые слова тоже нажимаются: «без сознания» → правило состояния, «Благословение» → заклинание, и так вглубь.
//
// Ссылка — строка «вид:id»: spell:bless, cond:prone, rule:conc, gift:bardic-inspiration, feat:actor (черта),
// opt:careful (вариант выбора), cf:<класс>:<id> (умение класса/подкласса), race:<раса>, rf:<раса>:<id> (черта расы),
// bg:<предыстория>, cls:<класс>, sub:<подкласс>, item:<вещь>, act:<действие листа>, basic:<общее действие>,
// own:<вид>:<id> (умение героя по хозяину изменения из ядра: откуда сопротивление, прибавка, преимущество — srcRef).
//
// descLink — кнопка-название, descSheet — страница описания, descIndex — словарь «название → ссылка» для
// разметки текста (marks.js сам находит «Название в кавычках» и правила вроде концентрации).
// Только чтение: кнопок «Наложить/Использовать» здесь нет, это справка.

import { CONDITIONS, BASIC_ACTS, LANGS, SKILLS, DAMAGE, FEAT_CATS } from '../format/dict.js';
import { GIFTS } from '../format/gifts.js';
import { langTexts, damageTexts } from '../../texts/ru/words.js';
import { textsOf } from './texts.js';
import { spellFacts, roman } from './words.js';
import { setDescIndex } from './marks.js';
import { sayMarked } from './tabs/parts.js';
import { actsOf } from './drawer.js';
import { liftText } from './lifts.js';
import { BASIC_TEXT } from './tabs/fight.js';
import { originOfRef, originOfSrc, originNode, optRec, subRaceName } from './origin.js';
import { tagEl, factBox } from './nums.js';
import { tableFoot } from './table.js';

/** @typedef {{title: string, sub?: string, facts?: Array<[string, string]>, text: string, more?: string[], origin?: import('./origin.js').Origin}} Desc */

/** @param {any} t @returns {string[]} */
const full = (t) => (t ? [t.f || t.s || '', t.up || ''].filter(Boolean) : []);

/** Список правил (ctx.rules.x может быть массивом или Map-подобным реестром). @param {any} src @returns {any[]} */
function all(src) {
  if (!src) return [];
  if (Array.isArray(src)) return src;
  if (typeof src.all === 'function') return src.all();
  if (typeof src.values === 'function') return [...src.values()];
  return Object.values(src);
}
/** @param {any} src @param {string} id */
function get(src, id) {
  if (!src) return undefined;
  if (typeof src.get === 'function') return src.get(id);
  return all(src).find((x) => x.id === id);
}

const BASIC_N = /** @type {Record<string, string>} */ (Object.fromEntries((BASIC_ACTS || []).map((/** @type {any} */ b) => [b.id, b.n])));

/**
 * Что показать по ссылке. Нечего — undefined (тогда и нажимать нечего).
 * @param {any} ctx @param {string} ref
 * @returns {Desc|undefined}
 */
export function descOf(ctx, ref) {
  const d = descRaw(ctx, ref);
  if (!d) return d;
  // откуда это (Алексей 2026-12-19: «что это? откуда? класс или подкласс? где я это выбирал?»): вид в подписи под
  // заголовком, цепочка родителей и когда получено — в начале описания (originNode)
  const o = originOfRef(ctx, ref);
  const [k, a, b] = String(ref).split(':');
  const better = k === 'act' ? liftText(ctx, (ctx?.sheet?.acts || []).find((/** @type {any} */ x) => x.id === a)) : k === 'cf' || k === 'own' ? liftText(ctx, { id: b }) : '';
  if (better) d.text = `${better}\n${d.text}`;
  if (o) { d.origin = o; d.sub = o.kind; }
  return d;
}

/** @param {any} ctx @param {string} ref @returns {Desc|undefined} */
function descRaw(ctx, ref) {
  const [k, a = '', b = ''] = String(ref).split(':');
  const R = ctx?.rules || {}, W = textsOf(R);
  switch (k) {
    case 'rule': {
      const t = W.rule(a);
      return t ? { title: t.n, sub: 'правило', text: t.f } : undefined;
    }
    case 'cond': {
      const t = W.cond(a);
      const n = /** @type {Record<string,string>} */ (CONDITIONS)[a];
      return t && n ? { title: n, sub: 'состояние', text: t.f || t.s || '' } : undefined;
    }
    case 'spell': {
      const rec = get(R.spells, a);
      const t = W.spell(a);
      if (!t) return undefined;
      const f = rec ? spellFacts(rec) : null;
      return {
        title: rec?.n || a,
        sub: rec ? [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · ') : 'заклинание',
        facts: f ? /** @type {Array<[string,string]>} */ ([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]].filter((x) => x[1])) : undefined,
        text: full(t).join('\n'),
      };
    }
    case 'gift': {
      const g = /** @type {any} */ (GIFTS)[a];
      if (!g) return undefined;
      const own = W.any(a);
      return { title: g.n, sub: g.who, text: [g.note ? `Что это делает с вами: ${g.note}.` : '', ...full(own)].filter(Boolean).join('\n') };
    }
    case 'feat': {
      const rec = get(R.feats, a);
      const t = W.feat(a) || W.any(a);
      return t ? { title: rec?.n || a, sub: rec?.cat ? FEAT_CATS[/** @type {keyof typeof FEAT_CATS} */ (rec.cat)] : 'черта', text: full(t).join('\n') } : undefined;
    }
    case 'opt': {
      const rec = optRec(R, a);
      const t = W.feature({ id: a, kind: 'option' });
      return t ? { title: rec?.n || a, sub: 'умение', text: full(t).join('\n') } : undefined;
    }
    case 'cf': {
      // умение класса или подкласса: a — класс или подкласс, b — id умения
      const owner = get(R.classes, a) || get(R.subclasses, a);
      const f = (owner?.feats || []).find((/** @type {any} */ x) => x.id === b) || get(R.common, b);
      // у подкласса сначала его собственный текст: одинаковый id у разных подклассов значит разное (Психические клинки)
      const t = (get(R.subclasses, a) ? W.feature({ id: b, from: a }) : undefined) || W.feature({ id: b, cls: owner?.cls || a, from: a });
      return t ? { title: f?.n || b, sub: owner?.n || 'умение', text: full(t).join('\n') } : undefined;
    }
    case 'rf': {
      const race = get(R.races, a);
      const f = (race?.feats || []).find((/** @type {any} */ x) => x.id === b);
      const t = W.raceFeat(a, b) || W.any(b);
      return t ? { title: f?.n || b, sub: race?.n || 'раса', text: full(t).join('\n') } : undefined;
    }
    case 'race': {
      const rec = get(R.races, a);
      const t = W.race(a);
      return t ? { title: rec?.n || subRaceName(R, a) || a, sub: 'раса', text: full(t).join('\n') } : undefined;
    }
    case 'bg': {
      const rec = get(R.backgrounds, a);
      const t = W.bg(a);
      return t ? { title: rec?.n || a, sub: 'предыстория', text: full(t).join('\n') } : undefined;
    }
    case 'cls': {
      const rec = get(R.classes, a);
      const t = W.cls(a);
      return t ? { title: rec?.n || a, sub: 'класс', text: full(t).join('\n') } : undefined;
    }
    case 'sub': {
      const rec = get(R.subclasses, a);
      // свой текст подкласса по классу: «Военная магия» волшебника и умение «Военная магия» воина — разное (CLASH_IDS)
      const t = (rec && W.feature({ id: a, cls: rec.cls })) || W.any(a);
      return t ? { title: rec?.n || a, sub: get(R.classes, rec?.cls)?.n || 'подкласс', text: full(t).join('\n') } : undefined;
    }
    case 'item': {
      const rec = get(R.items, a);
      const t = W.item(a);
      return t ? { title: rec?.n || a, sub: 'предмет', text: full(t).join('\n') } : undefined;
    }
    case 'act': {
      const v = (ctx?.sheet?.acts || []).find((/** @type {any} */ x) => x.id === a);
      const t = v ? W.act(v) : W.any(a);
      return t ? { title: v?.n || a, sub: 'умение', text: full(t).join('\n') } : undefined;
    }
    case 'lang': {
      const t = langTexts[a];
      const n = /** @type {Record<string,string>} */ (LANGS)[a];
      return t && n ? { title: n, sub: 'язык', text: full(t).join('\n') } : undefined;
    }
    case 'skill': {
      const t = W.any(a);
      const n = /** @type {any} */ (SKILLS)[a]?.n;
      return t && n ? { title: n, sub: 'навык', text: full(t).join('\n') } : undefined;
    }
    case 'dmg': {
      const t = damageTexts[a];
      const n = /** @type {Record<string,string>} */ (DAMAGE)[a];
      return t && n ? { title: n, sub: 'вид урона', text: full(t).join('\n') } : undefined;
    }
    case 'own': {
      // умение героя по хозяину изменения из ядра (Owner: kind и id): «Откуда: Медведь» — тотем, а не зверь
      const f = (ctx?.sheet?.feats || []).find((/** @type {any} */ x) => x.id === b && x.kind === a) || (ctx?.sheet?.feats || []).find((/** @type {any} */ x) => x.id === b);
      const t = W.feature(f || { id: b, kind: a });
      if (!t) return undefined;
      const owner = f && (get(R.subclasses, f.from) || get(R.classes, f.cls || f.from) || get(R.races, String(f.from || '').split('/')[0]));
      return { title: f?.n || b, sub: owner?.n || OWN_SUB[a] || 'умение', text: full(t).join('\n') };
    }
    case 'basic': {
      const t = /** @type {Record<string,string>} */ (BASIC_TEXT)[a];
      return t && BASIC_N[a] ? { title: BASIC_N[a], sub: 'общее действие', text: t } : undefined;
    }
    default: return undefined;
  }
}

/** Есть ли что открыть по ссылке. @param {any} ctx @param {string|undefined} ref */
export const hasDesc = (ctx, ref) => !!ref && !!descOf(ctx, ref);

/**
 * Страница описания поверх открытой (drawer.push): «Назад» вернёт ровно туда, где нажали.
 * @param {any} ctx @param {string} ref
 * @param {(box: HTMLElement) => void} [act] что стоит под названием, если отсюда что-то делают (offSheet, form.js)
 */
export function descSheet(ctx, ref, act) {
  const d = descOf(ctx, ref);
  if (!d) return;
  ctx.drawer.push({
    title: d.title, sub: d.sub, read: true,
    body: (/** @type {HTMLElement} */ box) => {
      box.dataset.desc0 = ref;
      act?.(actsOf(box));
      const o = originBox(ctx, d.origin, d.title);
      if (o) box.append(o);
      if (d.facts?.length) box.append(factBox(d.facts));
      // у вещи две версии или стол о ней решил: выбор стоит тут же, а слова меняются вместе с ним
      const text = document.createElement('div');
      const say = () => { const t = descOf(ctx, ref); text.replaceChildren(); if (t) sayMarked(text, t.text, { self: ref }); };
      const foot = tableFoot(ctx, ref, false, say);
      if (!foot) { sayMarked(box, d.text, { self: ref }); return; }
      say();
      box.append(text, foot);
    },
  });
}

/**
 * Название, которое открывает своё описание. Нечего показать — обычный текст (не обещаем того, чего нет).
 * @param {any} ctx @param {string} label @param {string|undefined} ref @param {string} [cls] свой класс (b, span…)
 * @returns {HTMLElement}
 */
export function descLink(ctx, label, ref, cls = '') {
  if (!ref || !hasDesc(ctx, ref)) {
    const s = document.createElement('b');
    if (cls) s.className = cls;
    s.textContent = label;
    return s;
  }
  return wordLink(label, ref, cls);
}

/**
 * Само нажимаемое слово: открывает описание по ссылке, у состояния (cond:…) подсказку. inline — слово внутри другой кнопки.
 * @param {string} label @param {string} ref @param {string} [cls] @param {boolean} [inline] @returns {HTMLElement}
 */
export function wordLink(label, ref, cls = '', inline = false) {
  const b = document.createElement(inline ? 'span' : 'button');
  if (b instanceof HTMLButtonElement) b.type = 'button';
  else { b.setAttribute('role', 'button'); b.tabIndex = 0; }
  b.className = ('desc-link ' + cls).trim();
  if (ref.startsWith('cond:')) b.dataset.tip = ref.slice(5); else b.dataset.desc = ref;
  b.textContent = label;
  return b;
}

/**
 * Название по словарю: есть описание — кнопка справки, нет — просто текст. Для мест, где известна только надпись.
 * inline — внутри другой кнопки (карточка-переключатель): не кнопка, а нажимаемое слово; кнопка-хозяин
 * пропускает нажатия по нему (onName).
 * @param {string} label @param {string} [cls] @param {boolean} [inline]
 * @returns {Node}
 */
export function nameNode(label, cls = '', inline = false) {
  const ref = current.get(String(label).trim().toLowerCase());
  if (!ref) return document.createTextNode(label);
  return wordLink(label, ref, cls, inline);
}

/**
 * Метка-пилюля по имени: известно справке («Огонь», «Общий», «Кинжал») — нажимается и открывает своё объяснение.
 * @param {string} label @param {string} [cls]
 */
export const nameTag = (label, cls) => tagEl(label, current.get(String(label).trim().toLowerCase()), cls);

/**
 * Словарь «название → ссылка» для текста: что в описаниях написано «в кавычках» и найдено здесь, нажимается.
 * Первым — то, что важнее за столом (правило, состояние, заклинание), дальше умения, вещи, расы.
 * @param {any} rules
 * @returns {Map<string, string>}
 */
export function buildIndex(rules) {
  /** @type {Map<string, string>} */
  const m = new Map();
  /** @param {string|undefined} n @param {string} ref */
  const W = textsOf(rules);
  // чего стол не берёт (Base.off), на то слова в текстах не ссылаются: за этим столом такой вещи нет
  const live = (/** @type {any} */ map) => all(map).filter((/** @type {any} */ x) => !x.off);
  const put = (n, ref) => { const k = String(n || '').trim().toLowerCase(); if (k && !m.has(k)) m.set(k, ref); };
  for (const t of W.rules()) put(t.n, 'rule:' + t.id);
  for (const [id, n] of Object.entries(CONDITIONS)) if (W.cond(id)) put(/** @type {string} */ (n), 'cond:' + id);
  for (const s of live(rules?.spells)) if (W.spell(s.id)) put(s.n, 'spell:' + s.id);
  for (const b of BASIC_ACTS || []) if (/** @type {Record<string,string>} */ (BASIC_TEXT)[b.id]) put(b.n, 'basic:' + b.id);
  for (const f of live(rules?.feats)) if (W.feat(f.id) || W.any(f.id)) put(f.n, 'feat:' + f.id);
  for (const c of live(rules?.classes)) {
    if (W.cls(c.id)) put(c.n, 'cls:' + c.id);
    for (const f of c.feats || []) if (W.feature({ id: f.id, cls: c.id })) put(f.n, `cf:${c.id}:${f.id}`);
  }
  for (const s of live(rules?.subclasses)) {
    if (W.feature({ id: s.id, cls: s.cls }) || W.any(s.id)) put(s.n, 'sub:' + s.id);
    for (const f of s.feats || []) if (W.feature({ id: f.id, cls: s.cls, from: s.id })) put(f.n, `cf:${s.id}:${f.id}`);
  }
  for (const o of live(rules?.options)) if (W.feature({ id: o.id, kind: 'option' })) put(o.n, 'opt:' + o.id);
  for (const [id, g] of Object.entries(GIFTS)) put(/** @type {any} */ (g).n, 'gift:' + id);
  for (const r of live(rules?.races)) {
    if (W.race(r.id)) put(r.n, 'race:' + r.id);
    for (const f of r.feats || []) if (W.raceFeat(r.id, f.id)) put(f.n, `rf:${r.id}:${f.id}`);
  }
  for (const [id, n] of Object.entries(LANGS)) if (langTexts[id]) put(/** @type {string} */ (n), 'lang:' + id);
  for (const [id, x] of Object.entries(SKILLS)) if (W.any(id)) put(/** @type {any} */ (x).n, 'skill:' + id);
  for (const [id, n] of Object.entries(DAMAGE)) if (damageTexts[id]) put(/** @type {string} */ (n), 'dmg:' + id);
  for (const b of live(rules?.backgrounds)) if (W.bg(b.id)) put(b.n, 'bg:' + b.id);
  for (const it of live(rules?.items)) if (W.item(it.id)) put(it.n, 'item:' + it.id);
  return m;
}

/** @type {WeakMap<object, Map<string, string>>} */
const CACHE = new WeakMap();
/** Словарь открытого листа (для проверки tests/ui/desc-audit.test.js). @type {Map<string, string>} */
let current = new Map();
/** Словарь «название → ссылка» открытого листа. */
export const descNames = () => current;

/**
 * Подключить справку к листу: разметка текста узнаёт названия, нажатие открывает описание.
 * @param {any} ctx
 */
export function bindDesc(ctx) {
  let idx = ctx.rules && CACHE.get(ctx.rules);
  if (!idx) { idx = buildIndex(ctx.rules); if (ctx.rules) CACHE.set(ctx.rules, idx); }
  const map = idx;
  current = map;
  setDescIndex((/** @type {string} */ name) => map.get(name.trim().toLowerCase()));
  return map;
}

/**
 * Ссылка на то, что действует на герое (запись state.act): заклинание, дар, умение.
 * @param {any} ctx @param {any} a
 * @returns {string|undefined}
 */
export function actRef(ctx, a) {
  if (a.src === 'other') return a.spell ? 'spell:' + a.spell : a.gift ? 'gift:' + a.gift : undefined;
  if (a.src === 'spell') return 'spell:' + a.id;
  if (a.src === 'basic') return 'basic:' + a.id;
  const v = (ctx.sheet?.acts || []).find((/** @type {any} */ x) => x.id === a.id);
  if (v?.spell) return 'spell:' + v.spell;
  return 'act:' + a.id;
}

/** Подпись вида умения, когда хозяина не нашлось. */
const OWN_SUB = /** @type {Record<string, string>} */ ({ race: 'раса', bg: 'предыстория', feat: 'черта', option: 'умение', common: 'умение', class: 'умение класса', subclass: 'умение подкласса' });

/**
 * Ссылка на источник: хозяин изменения из ядра (Owner {kind, id, n}) — откуда сопротивление, прибавка к КД, преимущество.
 * Правило (Алексей 2026-12-18: «хочу нажать на этого медведя и почитать, что это»): любой источник нажимается.
 * Правка листа и призванный своего описания не имеют — undefined.
 * @param {any} ctx @param {any} src
 * @returns {string|undefined}
 */
export function srcRef(ctx, src) {
  if (!src?.id) return undefined;
  const id = String(src.id);
  const R = ctx?.rules || {};
  switch (src.kind) {
    case 'item': case 'armor': return 'item:' + id;
    case 'spell': return 'spell:' + id;
    case 'cond': return 'cond:' + id;
    case 'act': {
      if (BASIC_N[id]) return 'basic:' + id;
      if ((ctx?.sheet?.acts || []).some((/** @type {any} */ x) => x.id === id)) return 'act:' + id;
      if (get(R.spells, id)) return 'spell:' + id;
      if (/** @type {any} */ (GIFTS)[id]) return 'gift:' + id;
      return 'act:' + id;
    }
    case 'over': case 'creature': return undefined;
    case 'subclass': {
      const sub = src.cls && ctx?.sheet?.subs?.[src.cls];
      return sub ? `cf:${sub}:${id}` : `own:subclass:${id}`;
    }
    default: return `own:${src.kind}:${id}`;
  }
}

/** Источник без описания по своей природе (правка листа вручную, призванный): простым текстом. @param {any} src */
export const srcPlain = (src) => src?.kind === 'over' || src?.kind === 'creature';

/**
 * Источники через запятую, каждый нажимается и открывает своё описание.
 * @param {any} ctx @param {any[]} srcs хозяева из ядра (Owner)
 * @returns {DocumentFragment}
 */
export function srcLinks(ctx, srcs) {
  const out = document.createDocumentFragment();
  const seen = new Set();
  for (const s of srcs || []) {
    const n = s?.n || s?.id;
    if (!n || seen.has(n)) continue;
    if (seen.size) out.append(', ');
    seen.add(n);
    const link = descLink(ctx, n, srcRef(ctx, s), 'src-link');
    if (!link.dataset.desc) { link.classList.add('src-plain'); link.dataset.kind = s.kind || ''; }
    out.append(link);
  }
  return out;
}

/**
 * Строка «Откуда: Медведь, Кольцо защиты.» — каждое имя нажимается. Нет источников — null.
 * @param {any} ctx @param {any[]} srcs @param {string} [lead]
 * @returns {HTMLElement|null}
 */
export function fromLine(ctx, srcs, lead = 'Откуда: ') {
  if (!srcs?.length) return null;
  const p = document.createElement('p');
  p.className = 'drawer-text src-of';
  p.append(lead, srcLinks(ctx, srcs), '.');
  return p;
}

/** Нажали на название внутри кнопки-хозяина: хозяин своё не делает, откроется справка. @param {Event} [e] */
export const onName = (e) => !!(e && e.target instanceof Element && e.target.closest('[data-desc], [data-tip]'));

/**
 * Блок «откуда» для любого окна описания: родители нажимаются (descLink). kind — писать и вид, когда подпись под
 * заголовком занята другим (ценой хода у умения на «Бое», «что даст броску» в лотке).
 * @param {any} ctx @param {import('./origin.js').Origin|undefined} o @param {string} self @param {boolean} [kind]
 * @returns {HTMLElement|null}
 */
export function originBox(ctx, o, self, kind = false) {
  return originNode(o, self, (n, r) => descLink(ctx, n, r, 'origin-link'), { kind });
}

/**
 * Откуда действие героя (запись sheet.acts с хозяином src): «Ярость» — умение класса, «Варвар», получено на 1 уровне.
 * @param {any} ctx @param {any} a @param {string} [self]
 */
export function actOrigin(ctx, a, self) {
  return originOfSrc(ctx, a?.src, self ?? a?.n);
}
