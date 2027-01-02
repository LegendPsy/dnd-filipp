// Что сказать о варианте при создании героя: два слова на плитку (gistOf), короткое и полное описание (aboutOf).
// Сам список, выбор и карточку рисует make.js.
import * as D from '../../format/dict.js';
import { equipName } from '../../create/equip.js';
import { costWords } from '../words.js';
import { recGist } from '../item-gist.js';
import { PROPS } from '../tabs/bag.js';
import { textsOf } from '../texts.js';
import { raceLooks, campHints, classHints, subHints, optHints } from '../../../texts/ru/create.js';

const cap = (/** @type {string} */ t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Чьё снаряжение взять в «Свою предысторию»: вещи и деньги набора словами. @param {any} g @param {any} rules */
function kitWords(g, rules) {
  const one = (/** @type {any} */ e) => (e.or ? e.or.map((/** @type {any[]} */ alt) => alt.map((x) => equipName(x, rules)).join(' и ')).join(' или ') : equipName(e, rules));
  const list = (g?.equip || []).flatMap((/** @type {any} */ e) => (Array.isArray(e) ? e.map(one) : [one(e)]));
  return `${[...list, costWords(g?.gold)].filter(Boolean).join('; ')}.`;
}

/**
 * Вариант набора: что даёт каждая вещь в нём. Одна вещь — её описание; несколько — урон или защита каждой строкой (ВП-25).
 * @param {any} rules @param {any} W тексты набора @param {{items?: any[]}} o
 */
function altAbout(rules, W, o) {
  const list = (o.items || []).map((/** @type {any} */ e) => {
    const rec = e.id ? rules.items.get(e.id) : null;
    const t = rec ? W.item(e.id) : null;
    return { n: equipName(e, rules), s: rec ? factWords(rec) : e.any ? 'какое именно, спросим следующим шагом' : '', t };
  });
  if (list.length === 1) { const [x] = list; return { s: [x.s && `${cap(x.s)}.`, x.t?.s].filter(Boolean).join(' '), f: x.t?.f && [x.s && `${cap(x.s)}.`, x.t.f].filter(Boolean).join('\n') }; }
  const parts = list.map((x) => ({ n: x.n, s: [x.s && `${cap(x.s)}.`, x.t?.s].filter(Boolean).join(' ') })).filter((x) => x.s);
  return { s: list.filter((x) => x.s).map((x) => `${cap(x.n)}: ${x.s}.`).join(' '), ...(parts.length ? { parts } : {}) };
}

/** Чем вещь полезна, в строку: «1к6 дробящий, двумя руками 1к8, универсальное». @param {any} rec */
function factWords(rec) {
  const w = rec.weapon;
  if (!w) return recGist(rec);
  return [recGist(rec), w.vers ? `двумя руками ${String(w.vers).replace(/d/g, 'к')}` : '', w.rng ? `дальность ${w.rng[0]} / ${w.rng[1]} футов` : '',
    ...(w.props || []).filter((/** @type {string} */ p) => p !== 'versatile').map((/** @type {string} */ p) => PROPS[p] || '')].filter(Boolean).join(', ');
}

/** Умение и с какого уровня оно приходит. @param {string} n @param {number} [lvl] */
const atLvl = (n, lvl) => (lvl && lvl > 1 ? `${n} (${lvl} уровень)` : n);

/** Особенности расы или разновидности. @param {any} W тексты набора @param {any} r @param {string} top */
function raceParts(W, r, top) {
  return (r?.feats || []).map((/** @type {any} */ f) => ({ n: f.n, ...(W.raceFeat(top, f.id) || {}) }));
}

/**
 * Описание варианта: короткое под списком и полное в карточке.
 * @param {any} rules @param {any} d запись выбора @param {any} q вопрос @param {any} o вариант
 * @returns {{s?: string, f?: string, book?: string, page?: number, parts?: Array<{n: string, s?: string, f?: string}>}}
 */
export function aboutOf(rules, d, q, o) {
  const W = textsOf(rules);
  if (q.kind === 'class') {
    const cls = rules.classes.get(o.id);
    // герой сразу нужного уровня: умения всех уровней до него
    const feats = Array.from({ length: q.lvl ?? d.lvl ?? 1 }, (_, i) => (cls.levels?.[i + 1] || []).map((/** @type {string} */ id) => ({ f: cls.feats.find((/** @type {any} */ f) => f.id === id), lvl: i + 1 }))).flat().filter((x) => x.f);
    const saves = cls.saves.map((/** @type {string} */ a) => D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)]).join(' и ');
    const t = W.cls(o.id);
    return {
      s: t?.s || `Кость хитов к${cls.hd}, спасброски ${saves}.`, f: t?.f, book: cls.book, page: cls.page,
      parts: feats.map(({ f, lvl }) => ({ n: atLvl(f.n, lvl), ...(W.feature({ id: f.id, kind: 'class', cls: o.id }) || {}) })),
    };
  }
  if (q.kind === 'sub') {
    const s = rules.subclasses.get(o.id);
    const t = W.sub(o.id, s?.cls) || {};
    const feats = (s?.feats || []).filter((/** @type {any} */ f) => (f.lvl || 1) <= (q.lvl ?? d.lvl ?? 1));
    return { ...t, book: s?.book, page: s?.page, parts: feats.map((/** @type {any} */ f) => ({ n: atLvl(f.n, f.lvl), ...(W.subFeat(o.id, f.id) || {}) })) };
  }
  if (q.kind === 'race') {
    const r = rules.races.get(o.id);
    const t = W.race(o.id) || {};
    return { ...t, book: r?.book, page: r?.page, parts: raceParts(W, r, o.id) };
  }
  if (q.kind === 'race-sub') {
    const r = rules.races.get(d.race);
    const s = r?.subs?.find((/** @type {any} */ x) => x.id === o.id);
    const t = W.race(`${d.race}/${o.id}`) || {};
    return { ...t, book: s?.book || r?.book, page: s?.page, parts: raceParts(W, s, d.race) };
  }
  if (q.kind === 'bg') {
    const g = rules.backgrounds.get(o.id);
    // «Своя предыстория» спрашивает, чьи вещи взять: в карточке сами вещи и деньги, а не навыки
    if (q.id === 'gear:kit') return { book: g?.book, page: g?.page, s: kitWords(g, rules) };
    const t = W.bg(o.id) || {};
    /** @type {Array<{n: string, s?: string, f?: string}>} */
    const parts = [];
    if (g?.skills?.length) parts.push({ n: 'Навыки', s: g.skills.map((/** @type {string} */ k) => D.SKILLS[/** @type {keyof typeof D.SKILLS} */ (k)]?.n || k).join(', ') });
    for (const f of g?.feats || []) parts.push({ n: f.n, ...(W.bgFeat(o.id, f.id) || {}) });
    const feat = bgFeatWords(rules, g), one = bgFeat(g)?.from.feats;
    if (feat) parts.push({ n: 'Черта', s: [`${feat.replace(/^черта /, '').replace(/^на/, 'На')}.`, Array.isArray(one) && one.length === 1 ? W.feat(one[0])?.s : 'Её вы выберете следующим шагом.'].filter(Boolean).join(' ') });
    return { ...t, book: g?.book, page: g?.page, parts };
  }
  if (q.inc && o.id === 'inc') return { s: q.inc === 'in' ? 'Прибавка этого уровня уже есть в числах, которые вы вписали.' : 'Плюс 2 к одной характеристике или плюс 1 к двум. К каким, спросим дальше.' };
  if (q.kind === 'pick') {
    const sp = rules.spells.get(o.id);
    if (sp && /** @type {any} */ (q).options.some((/** @type {any} */ x) => x.lvl !== undefined)) {
      const t = W.spell(o.id);
      return { s: t?.s, f: t?.f, book: sp.book, page: sp.page };
    }
    const ft = rules.feats.get(o.id);
    if (ft) {
      const t = W.feat(o.id);
      return { book: ft.book, page: ft.page, s: t?.s, f: [t?.f, ft.pre ? 'Есть требование: проверяется вместе с классом.' : ''].filter(Boolean).join('\n') || undefined };
    }
    const own = W.pick(q.id, o, q.from);
    return own ? { s: own.s, f: own.f } : {};
  }
  if (q.kind === 'gear-any') { const t = W.item(o.id); return t ? { s: t.s, f: t.f } : {}; }
  if (q.kind === 'gear-or') return altAbout(rules, W, o);
  if (q.kind === 'gen') return { s: o.why };
  if (q.kind === 'gear-mode') return { s: o.id === 'gold' ? 'Кубики скажут, сколько у вас монет, и всё нужное вы купите сами.' : 'Оружие, доспех и вещи из прошлого героя, как в книге. Дальше останется выбрать между похожими.' };
  if (q.kind === 'camp') return { s: rules.campaigns?.get(o.id)?.about };
  return {};
}

const abN = (/** @type {string} */ a) => D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)];
const skillN = (/** @type {string} */ k) => D.SKILLS[/** @type {keyof typeof D.SKILLS} */ (k)];

/** Прибавки народа словами: «Сила +2 · Харизма +1». @param {any} r раса или её разновидность */
function asiWords(r) {
  const own = Object.entries(r?.asi || {}).filter(([, n]) => n);
  if (own.length === 6) return 'все характеристики +1';
  const free = (r?.feats || []).find((/** @type {any} */ f) => f.asi)?.asi;
  const pick = !free ? '' : free.flex ? '+2 и +1 на выбор' : free.n > 1 ? '+1 к двум' : '+1 на выбор';
  return [(r?.choose || []).some((/** @type {any} */ x) => x.from?.feats) ? 'черта' : '', ...own.sort((a, b) => Number(b[1]) - Number(a[1])).map(([a, n]) => `${abN(a)} +${n}`), pick].filter(Boolean).join(' · ');
}

/** Описание, из которого убрано само имя («Горы: перевалы и утёсы.» под именем «Горы»): на плитку, если коротко. @param {string} n @param {string} [s] */
function tailWords(n, s = '') {
  const m = /^([^:]{2,40}): (.+)$/.exec(s);
  const low = (/** @type {string} */ w) => w.toLowerCase().replace(/ё/g, 'е');
  const t = (m && low(m[1]).startsWith(low(n).slice(0, 5)) ? m[2] : s).replace(/\.$/, '');
  return t.length <= 42 && !t.includes('. ') && !low(t).includes(low(n)) ? t.charAt(0).toLowerCase() + t.slice(1) : '';
}

/**
 * Подпись плитки: чем вариант отличается от соседних. Нечего сказать коротко — пусто, слова есть под списком.
 * @param {any} rules @param {any} d @param {any} q @param {any} o @returns {string}
 */
export function gistOf(rules, d, q, o) {
  if (!o.ok && o.why) return o.why;
  switch (q.kind) {
    case 'camp': {
      const own = rules.campaigns?.get(o.id);
      return campHints[o.id] || (own?.world ? rules.campaigns.get(own.world)?.n : '') || 'для любого мира';
    }
    case 'class': return classHints[o.id] || '';
    case 'sub': return subHints[o.id] || '';
    case 'race': return lookOf(o.id)[1] || asiWords(rules.races.get(o.id)) || (rules.play?.origin === 'bg' ? '' : 'прибавка от разновидности');
    case 'race-sub': return asiWords(rules.races.get(d.race)?.subs?.find((/** @type {any} */ x) => x.id === o.id));
    case 'bg': {
      const g = rules.backgrounds.get(o.id);
      if (q.id === 'gear:kit') return costWords(g?.gold) || 'без денег';
      return (g?.skills || []).map((/** @type {string} */ k) => skillN(k)?.n || k).join(' · ') || 'навыки на выбор';
    }
    case 'gen': return optHints[`gen:${o.id}`] || '';
    case 'gear-mode': return o.id === 'gold' ? (o.n.match(/\((.+)\)/)?.[1] || '').replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ') + ' золотых' : 'вещи уже собраны';
    default: break;
  }
  const ft = q.kind === 'pick' ? rules.feats.get(o.id) : null;
  if (ft?.text) return ft.text.g || '';
  const own = q.kind === 'pick' && rules.options.get(o.id)?.text?.g;
  if (own) return own;
  if (optHints[o.id]) return optHints[o.id];
  if (q.kind === 'pick' && q.options.every((/** @type {any} */ x) => skillN(x.id))) return abN(skillN(o.id).ab).toLowerCase();
  if (q.kind === 'pick' && !rules.feats.get(o.id)) return tailWords(o.n, aboutOf(rules, d, q, o).s);
  return '';
}

/**
 * Облик расы: группа, слова на плитке, другие слова для поиска. У расы без облика (метки дракона) плитка говорит числа.
 * @param {string} id @returns {[string, string, string]}
 */
export const lookOf = (id) => raceLooks[id] || raceLooks[id.replace(/-2022$/, '')] || [id.includes('-mark-') ? 'mark' : 'rare', '', ''];
/** Выбор черты у предыстории. @param {any} g */
const bgFeat = (g) => [g, ...(g?.feats || [])].flatMap((/** @type {any} */ x) => x?.choose || []).find((/** @type {any} */ x) => x.from?.feats);
/** Черта, которую даёт предыстория: имя названной или «на выбор». @param {any} rules @param {any} g */
function bgFeatWords(rules, g) {
  const c = bgFeat(g);
  if (!c) return '';
  const own = Array.isArray(c.from.feats) ? c.from.feats : [];
  if (own.length !== 1) return 'черта на выбор';
  // «Посвящённый в магию» бывает чей-то: жреца, волшебника
  const set = Object.entries(c.from.set || {}).map(([id, v]) => rules.choices.get(id)?.c.from?.opts?.find((/** @type {any} */ o) => o.id === v)?.n).filter(Boolean);
  return `черта «${rules.feats.get(own[0])?.n || own[0]}»${set.length ? ` (${set.join(', ').toLowerCase()})` : ''}`;
}

/**
 * Что вариант даёт числами: слова под списком рас и предысторий. Прибавки даёт кто-то один: раса или предыстория (play.origin), и
 * карточка другого говорит, где их искать.
 * @param {any} rules @param {any} q @param {any} o @returns {string}
 */
export function factsOf(rules, q, o) {
  const bg = rules.play?.origin === 'bg';
  if (q.kind === 'race') return bg ? 'Прибавки к характеристикам даёт предыстория' : asiWords(rules.races.get(o.id)) || 'Прибавка зависит от разновидности';
  if (q.kind !== 'bg' || q.id !== 'bg') return '';
  const g = rules.backgrounds.get(o.id);
  if (!bg) return g?.asi ? 'Прибавки к характеристикам даёт раса' : '';
  const from = (g?.feats || []).find((/** @type {any} */ f) => f.asi)?.asi.from || [];
  return [`+2 и +1: ${from.length === 6 ? 'любые характеристики' : from.map(abN).join(', ')}`, bgFeatWords(rules, g)].filter(Boolean).join(' · ');
}
