// @ts-check
// Что лежит в правой шторке «Умения и магия» (magicOf) и окна записи книги и умения. Сама шторка — magic2.js.
// Система универсальная: любой класс раскладывается одними и теми же разделами («Умения» с запасами, «Заклинания» по
// кругам, «Книга», «Предметы», «Особенности»).

import { bookWords, booksOf, spellBook } from './tabs/spell-book.js';
import { el, say, sayMarked } from './tabs/parts.js';
import { liftText } from './lifts.js';
import { formNow } from './form.js';
import { roman, spellFacts } from './words.js';
import { spellSheet, openPinned } from './tabs/fight.js';
import { softBtn } from './kit.js';
import { castWays } from '../core/gather.js';
import { actsOnce } from '../core/places.js';
import { spendsSelf } from './tile.js';
import { psiOf, elementOf } from './power.js';
import { FACE, WAKE, hasAstral } from './astral.js';
import { isFoeFeat, foeFeats } from './foes-lands.js';
import { foeSheet } from './tabs/foes.js';
import { resClass } from './res.js';
import { featureText } from '../../texts/ru/describe.js';
import { nameOf } from './tabs/bag.js';
import { wornAct } from '../core/forms.js';
import { PACT_RES } from '../core/derive.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { originBox } from './desc.js';
import { actsOf } from './drawer.js';
import { originOfFeat } from './origin.js';
import { factBox } from './nums.js';

/** Умения «выбора при росте» — сами ничего не делают, их суть уже разложена по другим умениям. */
const CHOICE_FEAT = /^(asi|spellcasting(-.+)?|.+-extra-spells|sorcerous-origin|arcane-tradition|divine-domain|druid-circle|otherworldly-patron|.+-archetype|primal-path|bard-college|monastic-tradition|sacred-oath|ranger-archetype|roguish-archetype|martial-archetype|artificer-specialist|(.+-)?fighting-style|metamagic|eldritch-invocations|pact-boon)$/;

/**
 * Выбранное, что работает само (боевой стиль, воззвание, местность круга): игрок должен видеть, что взял. Само умение «выбора»
 * по-прежнему не показываем (Алексей 2026-12-13). Метамагия и вливания живут в своих окнах, а то, что даёт только заклинание, стоит его плиткой.
 * @param {any} rules @param {any} f
 */
function selfWork(rules, f) {
  const o = rules.options.get(f.id);
  if (!o) return !!ownPick(rules, f);
  // кнопка названа иначе, а половина обещания работает сама (руна рыцаря рун, «Рукопашный бой»): видно под своим именем
  if ((o.acts?.length && !f.half) || ['metamagic', 'artificer-infusion'].includes(o.grp)) return false;
  return !o.spells?.length || !!o.mods?.length;
}

/** Выбор, который и так виден на листе: владения и компетентность, размер, языки, прибавки к характеристикам, оружие кэнсэя. */
const SEEN = /^(prof|exp|asi|size$|ab\.|lang\.|skill\.(prof|exp)|tool\.(prof|exp)|save\.prof|monk\.weapon|atk\.magic)/;

/**
 * Вариант, записанный прямо в выборе (усиление симика, предок-дракон, тотем): имя с тем, что выбирали («Дракон-предок: Белый»),
 * и слова о нём. Размер, характеристика и навык сюда не идут: их видно в числах. @param {any} rules @param {any} f
 */
function ownPick(rules, f) {
  const c = rules.choices.get(f.ch)?.c;
  const o = c?.from?.opts?.find((/** @type {any} */ x) => x.id === f.id);
  if (!o || (o.acts?.length && !f.half) || o.data?.at) return null;
  if (!(o.mods || []).some((/** @type {any} */ m) => !SEEN.test(m.k)) && !o.note && !(o.data?.dmg && (o.data.area || o.data.save || /дракон/i.test(c.n)))) return null;
  const n = /\s/.test(o.n) || /^Какое умение/.test(c.n) ? o.n : `${c.n.replace(/, \d+ уровень$/, '')}: ${o.n}`;
  return { ...f, n, ...(o.note ? { note: o.note } : {}) };
}

/** Камешки запаса: до 10 — камешками, больше — числом. @param {number} left @param {number} max @param {string} [kind] */
export function pips(left, max, kind = 'pip-stone ' + resClass('pool')) {
  const box = el('span', 'mg-pips');
  if (max > 10) {
    box.append(el('b', 'mg-num', `${left}`), el('span', 'mg-of', ` из ${max}`));
    return box;
  }
  for (let i = 0; i < max; i++) {
    const p = el('i', `pip ${kind}`);
    if (i >= left) p.classList.add('is-spent');
    box.append(p);
  }
  return box;
}

/**
 * Всё применимое у героя, без разметки: запасы, умения, заклинания, вещи, особенности.
 * @param {any} ctx
 */
export function magicOf(ctx) {
  const s = ctx.sheet;
  const rules = ctx.rules;
  // тело облика прячет своё умение, а одно дело двумя ценами хода стоит одной плиткой (places.js actsOnce)
  const acts = actsOnce(ctx.hero, { ...s, acts: (s.acts || []).filter((/** @type {any} */ a) => !wornAct(s, a.id)) }, rules);
  // лист шторок (forms.js heroSheet) держит и то, чего в облике нельзя: с пометкой no, на своём месте
  const whole = !!s.whole;
  // запас — счётчик, который тратят несколько умений (единицы чародейства, ци); у самого умения его нет
  const own = new Set(acts.map((a) => a.one?.id || a.res || a.id));
  const spellRes = new Set((s.spells || []).map((/** @type {any} */ x) => x.res).filter(Boolean));
  /** @type {Map<string, {id: string, n: string, left: number, max: number, acts: any[], src?: string, cls?: string}>} */
  const pools = new Map();
  for (const [id, r] of Object.entries(s.res || {})) {
    if (own.has(id) || spellRes.has(id)) continue;
    // Карточка запаса без единой кнопки (Алексей 2026-12-19: «Внушение», «Послание» — «это не поле, не кнопка, что это?»).
    // Три счётчика живут не здесь, а на своей кнопке или плитке:
    //  — «раз в день» вещи — на кнопке вещи в «Предметах»; вещь не надета/не настроена — кнопки нет, и счётчику негде быть;
    //  — ячейки договора колдуна — в шапке заклинаний;
    //  — «раз бесплатно» заклинания — на плитке заклинания; нет плитки (Лунное чародейство: фаза другая) — нечего и считать.
    if (r.src?.kind === 'item' || id === PACT_RES || rules.spells.has(id.split('@')[0])) continue;
    pools.set(id, { id, n: r.n || r.src?.n || id, left: r.left, max: r.max, acts: [], src: r.src?.id, cls: r.src?.cls });
  }
  /** @type {any[]} */
  const solo = [];
  /** приёмы стихий монаха — своей группой @type {any[]} */
  const elements = [];
  /** @type {Map<string, {uid: string, n: string, acts: any[], ch?: any, q?: number}>} */
  const items = new Map();
  // лик и пробуждение призывают в том же окне, что и руки: плитка одна, «Астральное тело»
  const astral = hasAstral(ctx);
  for (const a of acts) {
    // живёт только в своём окне (слово правил spot)
    if (rules.acts.get(a.id)?.a?.spot === 'window') continue;
    if (astral && (a.id === FACE || a.id === WAKE)) continue;
    if (a.src?.kind === 'item') {
      // кнопка, которую открывает другая кнопка вещи (заклинание, выпавшее Палочке чудес), — только пока открыта
      if (a.ok === false) continue;
      const uid = a.item || a.src.uid;
      const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
      if (!items.has(uid)) items.set(uid, { uid, n: it ? nameOf(ctx, it) : a.src.n, acts: [], ch: s.charges?.[uid] });
      const x = items.get(uid);
      x?.acts.push(a);
      // расходник (кнопка тратит штуку самой вещи): сколько штук, рядом с названием, а не на кнопке (Алексей 2026-12-14)
      if (x && it && spendsSelf(a)) x.q = it.n ?? 1;
      continue;
    }
    // умение тратит запас или идёт из того же умения, что и запас (Источник магии: ячейка ↔ единицы)
    // res списком — любой из запасов (кости превосходства мастера боевых искусств, Воинского адепта, Превосходящей техники)
    const payRes = (/** @type {any} */ p) => /** @type {string[]} */ ([]).concat(p.res || []).find((id) => pools.has(id)) || '';
    const pay = (a.pay || []).find((/** @type {any} */ p) => payRes(p));
    const kin = [...pools.values()].find((p) => p.src && p.src === a.src?.id);
    // сила псионики лежит под своими костями, даже пока её первый раз даром
    const psi = psiOf(ctx, a);
    if (psi && pools.has(psi.pool)) pools.get(psi.pool)?.acts.push({ a, price: psi.price || null });
    else if (elementOf(ctx, a)) elements.push(a);
    else if (pay) pools.get(payRes(pay))?.acts.push({ a, price: typeof pay.n === 'number' ? pay.n : null, per: typeof pay.n === 'string' && /^max\(1,\s*slot\)$/.test(pay.n) ? 'за круг' : '' });
    else if (kin) kin.acts.push({ a, price: null });
    // остальные умения — отдельно, под именем своего класса (Алексей 2026-12-19): в карточке запаса только то,
    // что этот запас тратит, иначе «Заряды сияющего оружия» собирали все умения изобретателя
    else solo.push(a);
  }
  // заклинания: одно заклинание — одна плитка (у расы и класса может совпасть)
  /** @type {Map<string, {rec: any, sp: any, srcs: any[]}>} */
  const spells = new Map();
  for (const sp of s.spells || []) {
    const rec = rules.spells.get(sp.id);
    if (!rec) continue;
    if (!spells.has(sp.id)) spells.set(sp.id, { rec, sp, srcs: [] });
    spells.get(sp.id)?.srcs.push(sp);
  }
  // особенности: умения без кнопки (Алексей 2026-12-13: последним листом — кому не надо, туда не листает)
  const srcIds = new Set(acts.map((a) => a.src?.id));
  const feats = foeFeats(s, (s.feats || []).filter((/** @type {any} */ f) => (whole || !f.no) && (f.half || !srcIds.has(f.id)) && !CHOICE_FEAT.test(f.id) && (f.kind !== 'option' || selfWork(rules, f)))
    .map((/** @type {any} */ f) => (f.kind === 'option' && !rules.options.has(f.id) && ownPick(rules, f)) || f));
  const out = {
    pools: [...pools.values()], solo, elements, items: [...items.values()], feats,
    spells: [...spells.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru')),
    slots: (s.slots || []).filter((/** @type {any} */ x) => x.max > 0), pact: s.pact,
    /** @type {{n: string} | null} */
    form: null,
  };
  // вкладка в облике — только то, что это тело умеет (Алексей 2026-12-23: «если персонаж в облике чего-то не может, ему
  // это не отображается»): умения, заклинания и вещи ядро убрало из листа само (core/forms.js), здесь уходят запас, который
  // в этом теле тратить не на что, а особенности существа встают первыми. Шторка приходит сюда со своим листом
  // (form.js heroCtx): он без облика, и состав у неё весь
  if (s.body) out.pools = out.pools.filter((p) => p.acts.length);
  const f = formNow(ctx);
  if (!f) return out;
  out.form = { n: f.n };
  const beast = (rules.creatures.get(f.id)?.traits || []).map((/** @type {any} */ t) => ({ id: t.id, n: t.n, note: t.note, beast: true }));
  out.feats = [...beast, ...out.feats];
  return out;
}

/**
 * Раздел шторки: заголовок, подпись закладки, группы (шапка + плитки в сетке).
 * @typedef {{head?: () => HTMLElement, grid: string, tiles: HTMLElement[], tab?: string}} Group
 * @typedef {{key: string, title: string, tab: string, kind: string, groups: Group[], note?: string}} Section
 */

/** Описание заклинания из книги (не подготовлено). @param {any} ctx @param {any} rec */
export function bookSheet(ctx, rec) {
  // ритуал проводится прямо из книги: то же окно заклинания, с кнопкой «Использовать»
  if (castWays(ctx.sheet, ctx.rules, rec.id).length) { spellSheet(ctx, { rec, sp: null }, { book: true }); return; }
  const f = spellFacts(rec);
  const t = spellTexts[rec.id];
  ctx.drawer.show({
    // запись книги — плитка со знаком концентрации (magic2.js), и шапка описания называет его тоже
    title: rec.n, sub: [`${roman(rec.lvl)} круг`, 'в книге, не подготовлено', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
    body: (box) => {
      box.append(factBox([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]]));
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s);
      if (t?.up) sayMarked(box, t.up);
      say(box, ctx.hero.state?.prepOpen ? 'Его ещё можно подготовить: «Персонаж», «Отдых», «Сменить».' : 'Подготовить его можно после долгого отдыха.');
    },
  });
}

/**
 * Особенность, которая даёт книгу ритуалов (Книга древних секретов, Ритуальный заклинатель): из её карточки видно,
 * что в книге, и книга открывается отсюда же (ОЩ-141). @param {any} ctx @param {any} f @param {HTMLElement} box
 */
function bookDoor(ctx, f, box) {
  const cls = booksOf(ctx).find((x) => ctx.sheet.tomes?.[x] && (f.id === x || f.n === bookWords(ctx, x).n));
  if (!cls) return;
  const has = ctx.sheet.book[cls].map((/** @type {string} */ id) => ctx.rules.spells.get(id)?.n).filter(Boolean);
  if (has.length) box.append(el('p', 'drawer-foot', `В книге: ${has.join(', ')}.`));
  actsOf(box).append(softBtn(`Открыть «${bookWords(ctx, cls).n}»`, () => spellBook(ctx, cls)));
}

/**
 * Описание особенности без кнопки: что даёт и откуда она у героя.
 * @param {any} ctx @param {any} f @param {(box: HTMLElement) => void} [act] что стоит под названием (offSheet, form.js)
 */
export function featSheet(ctx, f, act) {
  // избранные враги и земли следопыта — своё окно
  if (!act && isFoeFeat(ctx.sheet, f)) { foeSheet(ctx); return; }
  const t = f.beast && f.note ? /** @type {{s: string, f?: string, up?: string}} */ ({ s: f.note }) : featureText(f);
  // откуда это у героя: вид, цепочка «Фирболг → …», когда получено (облик зверя — своё, у зверя)
  const og = f.beast ? null : originOfFeat(ctx, f);
  // у особенности есть кнопка (канал божества, «Боевой заклинатель»): сказать правду и отвести к ней
  const press = f.press && ctx.sheet.acts.find((/** @type {any} */ a) => a.id === f.press);
  const how = press ? (f.half ? 'часть работает сама, часть нажимаете вы' : 'нажимаете вы') : 'работает само';
  ctx.drawer.show({ title: f.n, sub: f.beast ? 'особенность облика, работает сама' : `${og?.kind || 'умение'} · ${how}`, body: (box) => { act?.(actsOf(box)); bookDoor(ctx, f, box); if (press && !act) actsOf(box).append(softBtn(`Открыть «${press.n || f.n}»`, () => openPinned(ctx, { k: 'act', id: press.id }))); const o = originBox(ctx, og || undefined, f.n); if (o) box.append(o); const better = f.beast ? '' : liftText(ctx, f); if (better) sayMarked(box, better); if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s); else if (f.note) say(box, f.note); if (t?.up) sayMarked(box, t.up); } });
}

