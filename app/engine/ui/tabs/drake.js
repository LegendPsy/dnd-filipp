// ДРЕЙК НАЕЗДНИКА НА ДРЕЙКЕ (показ одобрен Алексеем 2026-12-24): у шторок два хозяина — сверху «Вы | Дрейк», на его листе
// они открываются на нём; имя даёт игрок (core/drake.js); вкладка «Призванные» остаётся и без дрейка — там сразу призыв.
import { el, useBtn } from './parts.js';
import { deedBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { textField } from '../fields.js';
import { tileOf, turnState } from '../tile.js';
import { actsOf } from '../drawer.js';
import { dmgPicks } from '../picks.js';
import { DAMAGE, DRAKE_N_MAX } from '../../format/dict.js';
import { basicAct } from '../../format/basic.js';
import { DRAKE, essenceOf, isDrake } from '../../core/drake.js';
import { DRAKE_ACTS } from '../../core/places.js';
import { actSheet, askNeed, noLine } from './fight.js';
import { relabel } from './own-kit.js';
import { sumList, rollPart, SUM_BASIC } from './summon.js';
import { doSheet, oppSheet, basicCard, oppAttacks, doings, costOf, traitGist, sumPick } from './summon2.js';

export { isDrake };
const p = (/** @type {HTMLElement} */ box, /** @type {string} */ t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const actOf = (/** @type {any} */ ctx, /** @type {string} */ id) => ctx.sheet.acts.find((/** @type {any} */ a) => a.id === id);
const dmgN = (/** @type {string|undefined} */ t) => (t ? DAMAGE[/** @type {keyof typeof DAMAGE} */ (t)] || '' : '');
const cap = (/** @type {string} */ t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

/** Герой с дрейком (рядом он или нет). @param {any} ctx */
export const drakeHero = (ctx) => !!actOf(ctx, DRAKE);
/** Сущность дрейка: вид урона. @param {any} ctx @param {any} s */
export const essence = (ctx, s) => essenceOf(ctx.rules, s);
/** Подзаголовок его листа: сущность и скорость. @param {any} ctx @param {any} s @param {string} speed */
export const drakeSub = (ctx, s, speed) => [cap(dmgN(essence(ctx, s))), speed].filter(Boolean).join(' · ');
/** Имя, которое дал игрок. @param {any} ctx */
export const drakeN = (ctx) => ctx.hero.prefs?.drake || '';

/** Окно имени. @param {any} ctx */
export function nameSheet(ctx) {
  ctx.drawer.show({
    title: 'Имя дрейка',
    body: (/** @type {HTMLElement} */ box) => {
      p(box, 'Имя останется за ним и после нового призыва.');
      const inp = textField({ label: 'Имя дрейка', hint: 'Например: Уголёк', max: DRAKE_N_MAX });
      inp.value = drakeN(ctx);
      const out = el('p', 'ft-note'), stick = el('div', 'ft-sticky');
      const go = () => {
        const r = ctx.play({ t: 'drake.name', n: inp.value });
        if (r.no) { noLine(ctx, out, r.no, () => nameSheet(ctx)); return; }
        ctx.redraw();
        ctx.drawer.hide();
      };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      stick.append(deedBtn('Назвать', go), out);
      box.append(inp, stick);
    },
  });
}

/** Призыв вместо обычной карточки умения. @param {any} ctx @param {any} a @returns {boolean} открыто ли */
export function drakeOpen(ctx, a) {
  if (a.id !== DRAKE) return false;
  callDrake(ctx);
  return true;
}

/**
 * Призыв: сущность и цена на одном экране. inline — прямо на вкладке, когда дрейка нет.
 * @param {any} ctx @param {boolean} [inline] @returns {HTMLElement | null}
 */
export function callDrake(ctx, inline) {
  const by = ctx.rules.acts.get(DRAKE).a.summon.by;
  const lvl = ctx.sheet.levels?.ranger || 0;
  // вид решает уровень: 3, 7 или 15
  const at = lvl >= 15 ? 2 : lvl >= 7 ? 1 : 0;
  const choice = ctx.rules.creatures.get(by[at].creature).choose[0];
  const opts = choice.from.opts;
  const here = (ctx.sheet.sum || []).find(isDrake), nm = drakeN(ctx) || 'Дрейк';
  const free = (ctx.sheet.res?.[DRAKE]?.left || 0) > 0;
  /** @type {string|undefined} */
  let ess = here ? essence(ctx, here) : ctx.ui.drakeEss;
  const fill = (/** @type {HTMLElement} */ box, /** @type {HTMLElement} */ acts) => {
    p(box, inline ? `${nm} сейчас не с вами. Выберите сущность и призовите.` : here ? 'Новый дрейк придёт с полными хитами, прежний исчезнет.' : 'Выберите сущность дрейка: её можно менять при каждом призыве.');
    const note = el('p', 'drawer-foot'), out = el('p', 'ft-note');
    const go = useBtn(() => { if (ess) send({ t: 'use', act: DRAKE, opts: { ...(free ? {} : { alt: true }), pick: { [choice.id]: opts.find((/** @type {any} */ o) => o.data.t === ess).id } } }); });
    const say = () => {
      relabel(go, !ess ? 'Выберите сущность' : free ? 'Призвать дрейка' : 'Призвать за ячейку', !ess);
      note.textContent = ess ? `Вид урона «${dmgN(ess).toLowerCase()}»: дрейк к нему неуязвим${at ? ', вы получаете половину, а укус добавляет такой урон' : ''}.` : 'От сущности зависят его защита и добавка к урону.';
    };
    box.append(dmgPicks(opts.map((/** @type {any} */ o) => o.data.t), { label: choice.n, on: ess ? [ess] : [], keep: true, set: (v) => { ess = v; ctx.ui.drakeEss = v; out.textContent = ''; say(); } }), note);
    say();
    const send = (/** @type {any} */ c) => {
      const r = ctx.play(c);
      if (r.no) { if (r.no.need) askNeed(ctx, out, r.no, c, send); else noLine(ctx, out, r.no, () => (inline ? ctx.redraw() : callDrake(ctx))); return; }
      sumPick(ctx, r.out.uids?.[0] || '', `${nm} рядом с вами.`);
      ctx.drawer.hide();
      ctx.go('summon');
    };
    acts.append(go,
    el('p', 'drawer-foot', `${turnState(ctx) ? 'Действие. ' : ''}${free ? 'Раз до долгого отдыха даром, потом за ячейку.' : 'Даром уже призывали. Снова даром после долгого отдыха.'}`), out);
  };
  if (inline) {
    const b = el('section', 'drake-call'), c = el('div', 'drake-call-a');
    fill(b, c);
    b.append(c);
    return b;
  }
  ctx.drawer.push({ title: 'Призвать дрейка', sub: 'действие', body: (/** @type {HTMLElement} */ box) => fill(box, actsOf(box)) });
  return null;
}

// ——— две шторки ———

/** Дрейк рядом: у шторок два хозяина. @param {any} ctx @returns {{s: any, name: string} | null} */
export const petOf = (ctx) => sumList(ctx).find((/** @type {any} */ y) => isDrake(y.s) && !y.s.missing) || null;

/** Шторку открывают: на листе дрейка она его, иначе своя. @param {any} ctx @param {HTMLElement} app */
export function petOnOpen(ctx, app) {
  const x = petOf(ctx);
  ctx.ui.pet = !!x && app.querySelector('.sheet-pane:not([hidden]) .sm2')?.getAttribute('data-uid') === x.s.uid;
}

/** «Вы | Дрейк» сверху шторки. @param {any} ctx @param {any} x @param {() => void} redo */
export function petSwitch(ctx, x, redo) {
  const w = modeSwitch([{ v: 'me', n: 'Вы' }, { v: 'pet', n: x.name }], ctx.ui.pet ? 'pet' : 'me', (v) => { ctx.ui.pet = v === 'pet'; ctx.ui.petNote = ''; redo(); }, { label: 'Чья шторка', hide: true, key: 'whose' });
  w.classList.add('drake-whose');
  return w;
}

/** Левая шторка дрейка: его спасброски и проверки. @param {any} ctx @param {HTMLElement} box @param {any} x @param {() => void} redo */
export function petRolls(ctx, box, x, redo) {
  const b = el('div', 'drake-rolls');
  if (ctx.ui.petNote) b.append(el('p', 'ft-note sm-note', ctx.ui.petNote));
  rollPart(ctx, b, x, { adv: ctx.ui.petAdv || 0, again: (/** @type {string} */ note, /** @type {any} */ more) => { ctx.ui.petNote = note; ctx.ui.petAdv = more?.adv ?? 0; redo(); } });
  box.append(b);
}

/**
 * Правая шторка дрейка: его дела по цене его хода, потом то, что вы делаете вместе.
 * @param {any} ctx @param {any} x @returns {any[]} разделы, как у шторки героя (magic2.js)
 */
export function petSections(ctx, x) {
  const s = x.s;
  /** @type {Record<string, any[]>} */
  const by = { action: [], bonus: [], reaction: [], auto: [] };
  for (const a of doings(s)) {
    const cost = costOf(s, a);
    (by[cost] || by.action).push({ t: tileOf(ctx, { kind: 'sum', s, a: { ...a, cost } }), tap: () => doSheet(ctx, s.uid, a.with ?? a.id) });
  }
  const hits = oppAttacks(s);
  if (hits.length) by.reaction.push({ t: tileOf(ctx, { kind: 'sum', s, a: { ...hits[0], n: 'Провоцированная атака', cost: 'reaction' }, gist: 'враг уходит от него' }), tap: () => oppSheet(ctx, s.uid) });
  const basic = SUM_BASIC.map((id) => basicAct(ctx.rules, id)).filter(Boolean)
    .map((/** @type {any} */ a) => ({ t: { kind: 'basic', id: a.id, n: a.n, lvl: 0, cost: 'action', gist: '', res: null, spent: false }, tap: () => basicCard(ctx, s.uid, a) }));
  const both = DRAKE_ACTS.map((id) => actOf(ctx, id)).filter(Boolean).map((a) => ({ t: tileOf(ctx, { kind: 'act', act: a }), tap: () => actSheet(ctx, a) }));
  const traits = [...by.auto, ...s.traits.map((/** @type {any} */ t) => ({
    t: { kind: 'opt', id: t.id, n: t.n, lvl: 0, cost: '', gist: traitGist(t.note || ''), res: null, spent: false, auto: true },
    tap: () => ctx.drawer.show({ title: t.n, sub: `${x.name} · особенность`, body: (/** @type {HTMLElement} */ box) => { p(box, cap(t.note || '')); p(box, 'Работает само, действие не тратится.', 'drawer-foot'); } }),
  }))];
  const sec = (/** @type {string} */ key, /** @type {string} */ title, /** @type {string} */ tab, /** @type {any[]} */ cells, note = '') => ({ key: `pet-${key}`, title, tab, note, groups: [{ key, cells }] });
  return [
    sec('own', 'Его ход', 'Ход', [...by.action, ...by.bonus, ...basic], 'Без приказа только уклоняется. Приказ стоит вам бонусного действия.'),
    sec('re', 'Его реакция', 'Реакция', by.reaction),
    sec('both', 'Вместе с вами', 'Вместе', both, 'Тратит ваше действие или вашу реакцию.'),
    sec('auto', 'Работает само', 'Само', traits),
  ].filter((z) => z.groups[0].cells.length);
}
