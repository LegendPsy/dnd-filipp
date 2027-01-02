// Заряды и заклинания вещи (этап И4б): общий кусок для «Экипировки» и «Боя».
// Заряды — точками (сколько осталось из скольких) и когда вернутся; заклинание из вещи — кнопкой «Наложить»,
// у жезла «за каждый следующий заряд круг выше» — кнопками «1 заряд · III круг», «2 заряда · IV круг»…
// Экран ничего не считает сам: тратит и бросает ядро (use, item.charges), здесь только слова и кнопки.

import { evaluate } from '../../format/formula.js';
import { shownBy } from '../../core/says.js';
import { triggerText } from '../../core/offers.js';
import { plural, roman, span, spellFacts } from '../words.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { tellOf } from '../tell.js';
import { el, btn, useBtn } from './parts.js';
import { costPips, resPipsEl, leftOf } from '../res.js';
import { tileRes, tilePay, payMarks, tileOf } from '../tile.js';
import { actRef } from '../desc.js';
import { goLabel, askNeed, noLine, rollsLine, concAsk, saveWords, actRollWords, actSheet, useMark, inWin, useHead, useOne, useOneDone, blowCmd, blowNext, blowSteps } from './fight.js';
import { softBtn } from '../kit.js';
import { throwOrUse } from '../throw-card.js';

/** Когда возвращается, словами. @type {Record<string, string>} */
const BACK = { dawn: 'на рассвете', dusk: 'на закате', short: 'после короткого отдыха', long: 'после продолжительного отдыха', never: 'не возвращается' };

/** Время хода, словами. @type {Record<string, string>} */
const COST_WORDS = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция', free: 'без траты действия' };

/** Когда это делают, словами: «Когда: враг убит». @param {any} raw умение с поводом (when) */
export const whenLine = (raw) => `Когда: ${[...new Set(/** @type {string[]} */ ([]).concat(raw.when).map((w) => triggerText(w).replace(/\s*\(.*\)$/, '')))].join(' или ')}.`;

/** @param {number} n */
export const chargesWord = (n) => `${n} ${plural(n, 'заряд', 'заряда', 'зарядов')}`;

/** Заклинания вещи, которые герой может наложить сейчас. @param {any} ctx @param {string} uid */
export function itemSpells(ctx, uid) {
  return (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.item === uid && a.spell && a.ok !== false);
}

/** Слова о концентрации в «Когда кончается»: у вещи, которая держит заклинание сама, им не место. */
const CONC_END = /(?:; нужна концентрация|(?:,| или)(?: при потере(?: вашей)? концентрации| когда вы (?:теряете|потеряете) концентрацию)| по истечении минуты или при потере вашей концентрации)/g;

/**
 * Условия заклинания ИЗ ВЕЩИ (ОЩ-144): вещь меняет срок, концентрацию, цель и время, и окно говорит её словами, а не
 * общими словами заклинания. Один расчёт на карточку вещи и на окно заклинания в «Бою».
 * @param {any} ctx @param {any} a умение вещи с заклинанием (лист)
 * @returns {{time: string, range: string, dur: string, dc: string, text: string, own: string, notes: string[]}} dc — «Сл 15», пусто, если спасброска нет; own — пояснение самой вещи (оно же первым в notes)
 */
export function itemSpellFacts(ctx, a) {
  const rec = ctx.rules.spells.get(a.spell), raw = ctx.rules.acts.get(a.id)?.a || a, t = spellTexts[rec.id];
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ x) => x.with === rec.id)?.far, ctx.sheet);
  const me = raw.tgt?.self === 'only';
  let text = String(t?.f || t?.s || '');
  if (raw.spellDur) text = text.replace(/\{e\|Когда кончается:([^};]*)(;[^}]*)?\}/, (_, __, tail) => `{e|Когда кончается: ${raw.noConc || !rec.conc ? '' : 'при потере концентрации или '}когда выйдет срок, ${span(raw.spellDur)}${tail && !/концентрац/.test(tail) ? tail : '.'}}`);
  else if (raw.noConc) text = text.replace(/\{e\|[^}]*\}/g, (x) => x.replace(CONC_END, ''));
  if (raw.noConc) {
    const till = (/** @type {string} */ was) => (raw.spellDur ? ` (${span(`upto ${raw.spellDur}`)})` : was || '');
    text = text.replace(/(П|п)ока(?: вы)? держите концентрацию( \([^)]*\))?/g, (_, c, was) => `${c}ока заклинание действует${till(was)}`).replace(/, концентрация\)/g, ')');
  }
  const note = raw.note ? raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.') : '';
  return {
    // «особый» повод: когда накладывать, говорит пояснение вещи, а не время самого заклинания
    time: raw.cost === 'special' ? '' : COST_WORDS[raw.cost] || (/^\d+ /.test(raw.cost || '') ? span(raw.cost) : f.time),
    range: me ? 'на себя' : f.range, dur: raw.spellDur ? span(raw.spellDur) : f.dur,
    dc: a.dc !== undefined && (rec.save || /спасброс/i.test(text)) ? `Сл ${a.dc}` : '',
    text, own: note, notes: [note, rec.conc && raw.noConc ? 'Вещь держит заклинание сама: концентрация не нужна.' : ''].filter(Boolean),
  };
}

/** Цена заклинания из вещи: заряды «n» — от и до. @param {any} a */
const nPay = (a) => (a.pay || []).find((/** @type {any} */ p) => p.charges === 'n');

/**
 * Чем платит и сколько осталось: «3 заряда», «1–7 зарядов, круг растёт», «раз до рассвета · осталось 1», «сколько угодно».
 * @param {any} ctx @param {any} a
 */
export function spellCost(ctx, a) {
  const p = (a.pay || [])[0];
  if (p?.charges === 'n') return `${p.min}–${p.max} ${plural(p.max, 'заряд', 'заряда', 'зарядов')}, круг растёт`;
  if (p?.charges !== undefined) return chargesWord(Number(p.charges));
  if (p?.item !== undefined && a.res === undefined) return 'одна штука, вещь уходит';
  const r = ctx.sheet.res?.[a.res ?? p?.res];
  if (r) {
    const on = [].concat(r.on || []);
    const when = on.includes('never') ? 'всего' : on.includes('days') ? 'за срок из описания' : on.includes('dawn') ? 'до рассвета' : on.includes('short') ? 'до отдыха' : '';
    return `${r.max === 1 ? 'раз' : `${r.max} ${plural(r.max, 'раз', 'раза', 'раз')}`} ${when}${p?.res ? ' на всё вместе' : ''} · ${leftOf(r.left)}`;
  }
  return 'сколько угодно';
}

/**
 * «Снова через 7 дней» (ОЩ-172): дни за столом считает мастер, а не лист, поэтому потраченное возвращает сам игрок.
 * @param {any} ctx @param {any} a @param {() => void} again @returns {HTMLElement|null}
 */
export function daysBack(ctx, a, again) {
  const r = ctx.sheet.res?.[a.res];
  if (!r || r.left >= r.max || ![].concat(r.on || []).includes(/** @type {never} */ ('days'))) return null;
  const b = softBtn('Срок прошёл: снова готово', () => {
    if (ctx.play({ t: 'res.set', res: a.res, used: 0 }).no) return;
    ctx.redraw();
    again();
  });
  b.dataset.days = a.id;
  return b;
}

/**
 * Значок траты для кнопки использования — из общего расчёта плитки (tile.js, ядро spendsOf), своего расчёта нет:
 * свой запас — сколько осталось, плата из общего запаса — цена, ячейка, заряды, кости хитов — знаками.
 * Тратиться нечему — null (кнопка без значка). @param {any} ctx @param {any} a @returns {HTMLElement|null}
 */
export function spendMarkOf(ctx, a) {
  /** @type {HTMLElement[]} */
  const parts = [];
  const res = tileRes(ctx, a);
  if (res) {
    const m = res.price ? costPips('', res.price, undefined, res.id, res.r?.src) : resPipsEl(res.id, res.r);
    if (m) parts.push(m);
  }
  parts.push(...payMarks(tilePay(ctx, a)));
  if (parts.length < 2) return parts[0] || null;
  const box = el('span', 'use-btn-marks');
  box.append(...parts);
  return box;
}

/** Хватает ли сейчас, чтобы наложить. @param {any} ctx @param {any} a */
export function spellReady(ctx, a) {
  const p = (a.pay || [])[0];
  if (p?.charges !== undefined) {
    const left = ctx.sheet.charges?.[a.item]?.left ?? 0;
    return left >= (p.charges === 'n' ? p.min : Number(p.charges));
  }
  const r = ctx.sheet.res?.[a.res ?? p?.res];
  return !r || r.left > 0;
}

/** Круг при n зарядах (формула вещи: '3 + n - 1'). @param {any} a @param {number} n @param {number} lvl */
function slotAt(a, n, lvl) {
  if (a.slot === undefined) return lvl;
  try { return evaluate(String(a.slot), { n }); } catch { return lvl; }
}

/** Последний заряд, словами (ядро: out.last). @param {any} last */
export function lastWords(last) {
  if (!last) return '';
  const head = last.roll !== undefined ? `Последний заряд: на к20 выпало ${last.roll}.` : 'Последний заряд потрачен.';
  if (last.did === 'gone') return `${head} ${last.n} рассыпается и пропадает: вещи больше нет.`;
  if (last.did === 'into') return `${head} ${last.n} теряет силу и становится вещью «${last.into}».`;
  if (last.did === 'gain') return `${head} ${last.n} вспыхивает: вернулось ${chargesWord(last.got)}.`;
  return `${head} ${last.n} цела, заряды вернутся ${BACK.dawn}.`;
}

/** Что вышло: «Огненный шар: наложено, III круг, Сл 15. Урон 28.» и последний заряд. @param {any} ctx @param {any} a @param {any} r */
export function castWords(ctx, a, r) {
  const c = r.out?.cast;
  const bits = [c?.slot ? `${roman(c.slot)} круг` : '', c?.dc ? `Сл ${c.dc}` : ''].filter(Boolean).join(', ');
  return [`${a.n}: наложено${bits ? `, ${bits}` : ''}.${rollsLine(ctx, r)}`, lastWords(r.out?.last)].filter(Boolean).join(' ');
}

/**
 * Кнопки наложения: одна «Наложить» или по кнопке на каждое число зарядов с кругом. Вопросы самого заклинания
 * (на кого, какой вид урона) — кнопками следом; нельзя — «что сделать».
 * @param {any} ctx @param {any} a действие вещи из листа @param {HTMLElement} out @param {(r: any) => void} done
 * @param {() => void} [use] зовётся прямо перед командой: окно со многими заклинаниями называет здесь свой узел шагов
 *   для окна применения (ctx.useFlow)
 * @param {boolean} [me] открыто из окна «Хиты»: лечит самого героя
 */
export function castFlow(ctx, a, out, done, use, me) {
  const rec = ctx.rules.spells.get(a.spell);
  const lvl = rec?.lvl ?? 0;
  /** ответ на вопрос заклинания уходит в opts.spell, число зарядов — в opts.n @param {any} cmd */
  const fix = (cmd) => {
    const { n, spell, ...rest } = cmd.opts || {};
    return { ...cmd, opts: { ...(n !== undefined ? { n } : {}), ...(spell || Object.keys(rest).length ? { spell: { ...(spell || {}), ...rest } } : {}) } };
  };
  let swapOk = false; // смену концентрации уже подтвердили — второй раз не спрашивать
  /** @param {any} cmd */
  const send = (cmd) => {
    if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; send(cmd); }, () => castFlow(ctx, a, out, done, use, me))) return;
    use?.();
    /** @type {any} */
    let last;
    // в окне к броску применили что-то (преимущество словом мастера, Усиленное заклинание): итог новый
    const r = ctx.play(blowCmd(ctx, a, cmd), (/** @type {any} */ r2) => {
      if (r2.cancelled) { ctx.drawer.hide(); ctx.redraw(); return; }
      if (r2.out?.cast) last = r2;
      if (last) done(last);
    });
    last = r;
    if (r.no) {
      if (r.no.need && r.no.need.field !== 'n') { askNeed(ctx, out, r.no, cmd, (c2) => send(fix(c2))); return; }
      noLine(ctx, out, r.no, () => castFlow(ctx, a, out, done, use, me));
      return;
    }
    done(r);
  };
  out.replaceChildren();
  const p = nPay(a);
  if (p) {
    const left = ctx.sheet.charges?.[a.item]?.left ?? 0;
    const wrap = el('div', 'ft-types');
    for (let n = p.min; n <= p.max; n++) {
      const b = softBtn('', () => send({ t: 'use', act: a.id, opts: { n, ...(me ? { spell: { self: true } } : {}) } }));
      b.append(chargesWord(n));
      const cp = costPips('charge', n);
      if (cp) b.append(cp);
      b.append(` · ${roman(slotAt(a, n, lvl))} круг`);
      if (n > left) { b.disabled = true; b.classList.add('is-spent'); }
      wrap.append(b);
    }
    out.append(wrap);
    return;
  }
  const cmd = { t: 'use', act: a.id, ...(me ? { opts: { spell: { self: true } } } : {}) };
  // в окне со многими заклинаниями слово мастера стояло бы у каждого: там бросок начинается в окне броска
  const o = { label: goLabel(ctx, a), spent: !spellReady(ctx, a), say: spellCost(ctx, a) };
  out.append(...(use ? [useBtn(() => send(cmd), { ...o, mark: spendMarkOf(ctx, a) })] : throwOrUse(ctx, () => blowCmd(ctx, a, cmd), () => send(cmd), { ...o, mark: () => spendMarkOf(ctx, a) })));
}

/**
 * Правило последнего заряда словами: «Когда тратится последний заряд, бросается к20: на 1 вещь рассыпается и пропадает».
 * @param {any} ctx @param {any[]|undefined} last
 */
function lastRule0(ctx, last) {
  if (!last?.length) return '';
  const what = (/** @type {any} */ o) => (o.gone ? 'вещь рассыпается и пропадает' : o.into ? `вещь теряет силу и становится вещью «${ctx.rules.items.get(o.into)?.n ?? o.into}»` : `возвращается ${String(o.gain).replace(/d/g, 'к')} зарядов`);
  if (last.length === 1 && last[0].on[0] === 1 && last[0].on[1] === 20) return ` Когда тратится последний заряд, ${what(last[0])}.`;
  const on = (/** @type {number[]} */ r) => (r[0] === r[1] ? `на ${r[0]}` : r[0] === 1 ? `на ${r[1]} и меньше` : `на ${r[0]} и больше`);
  return ` Когда тратится последний заряд, бросается к20: ${last.map((o) => `${on(o.on)} ${what(o)}`).join('; ')}.`;
}

/** Записка о том, что случилось, на один показ шторки (после перерисовки). @type {{uid: string, text: string}|null} */
let NOTE = null;
/**
 * Забрать записку про эту вещь (uid) или про вещь, которой здесь уже нет (except — что на месте осталось).
 * @param {string} [uid] @param {string[]} [except]
 */
export function takeNote(uid, except = []) {
  if (!NOTE || (uid !== undefined && NOTE.uid !== uid) || except.includes(NOTE.uid)) return '';
  const t = NOTE.text;
  NOTE = null;
  return t;
}

/**
 * Заряды и заклинания вещи для шторки «Экипировки»: точки зарядов, «Потратить заряд», «Вернуть заряд»,
 * заклинания с ценой и кнопкой. Нет ни зарядов, ни заклинаний — null.
 * @param {any} ctx @param {any} it вещь из сумки @param {() => void} again перерисовать шторку
 */
export function chargeBlock(ctx, it, again) {
  const ch = ctx.sheet.charges?.[it.uid];
  const spells = itemSpells(ctx, it.uid);
  const rec = ctx.rules.items.get(it.id);
  if (!ch && !spells.length && !rec?.acts?.length) return null;
  const box = el('div', 'ch-box');
  box.dataset.uid = it.uid;
  const note = takeNote(it.uid);
  if (note) box.append(el('p', 'ft-note', note));
  const out = el('p', 'drawer-foot ch-out');
  /** @param {any} r @param {string} text */
  const after = (r, text) => {
    NOTE = { uid: it.uid, text };
    ctx.redraw();
    again();
  };
  if (ch) {
    const head = el('div', 'ch-head');
    head.append(el('b', 'ch-n', `Заряды: ${ch.left} из ${ch.max}`));
    const pips = el('span', 'pips ch-pips');
    pips.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < ch.max; i++) { const p = el('i', 'pip pip-gem rs rs-charge'); if (i >= ch.left) p.classList.add('is-spent'); pips.append(p); }
    if (ch.max <= 20) head.append(pips);
    box.append(head);
    const on = ch.on ? `Возвращаются ${BACK[ch.on] || ''}${ch.back ? `: ${String(ch.back).replace(/d/g, 'к')}` : ', все'}.` : 'Сами не возвращаются.';
    const lastRule = lastRule0(ctx, rec?.magic?.charges?.last);
    box.append(el('p', 'drawer-text', on + lastRule));
    // предел за всё время (Жезл поглощения: 50 кругов): заряды ещё есть, а новых жезл уже не примет (ОЩ-167)
    if (ch.ever) box.append(el('p', 'drawer-text', ch.sum >= ch.ever ? `За всё время накоплено ${ch.sum} из ${ch.ever}: новых зарядов больше не будет, остались только эти.` : `За всё время накоплено ${ch.sum || 0} из ${ch.ever}.`));
    const row = el('div', 'gr-acts');
    const spend = softBtn('Потратить заряд', () => {
      const r = ctx.play({ t: 'item.charges', uid: it.uid, n: 1 });
      if (r.no) { noLine(ctx, out, r.no, again); return; }
      after(r, ['Потрачен 1 заряд.', lastWords(r.out?.last)].filter(Boolean).join(' '));
    });
    if (!ch.left) spend.classList.add('is-spent');
    const back = softBtn('Вернуть заряд', () => {
      const r = ctx.play({ t: 'item.charges', uid: it.uid, n: -1 });
      if (r.no) { noLine(ctx, out, r.no, again); return; }
      after(r, 'Заряд вернулся.');
    });
    if (ch.left >= ch.max) back.classList.add('is-spent');
    row.append(spend, back);
    box.append(row);
  }
  if (spells.length) {
    box.append(el('h3', 'gr-ptitle', 'Заклинания из вещи'));
    for (const a of spells) {
      const sp = ctx.rules.spells.get(a.spell);
      const card = el('div', 'ch-spell');
      // список заклинаний и свойств вещи — у каждого своя кнопка на месте, наверх шторки не поднимается
      card.dataset.stay = '';
      card.dataset.act = a.id;
      const h = el('div', 'ch-spell-h');
      const nm = el('span', 'ch-spell-n');
      if (sp?.lvl) nm.append(el('i', 'tk-lvl', roman(typeof a.slot === 'number' ? a.slot : sp.lvl)));
      nm.append(` ${a.n}`);
      h.append(nm);
      const known = itemSpellFacts(ctx, a);
      const facts = [spellCost(ctx, a), known.time, known.dc || (sp?.save ? 'Сл ваша' : ''), a.hit !== undefined ? `атака +${a.hit}` : ''].filter(Boolean).join(' · ');
      card.append(h, el('p', 'drawer-text ch-spell-f', facts));
      for (const n of known.notes) card.append(el('p', 'drawer-text', n));
      const flow = el('div', 'ch-flow');
      const blow = /** @type {any} */ ({ end: () => {} });
      castFlow(ctx, a, flow, (r) => {
        const text = castWords(ctx, a, r);
        if (blowNext(ctx, flow, a, r, blow)) { ctx.redraw(); return; }
        if (inWin(flow)) {
          flow.replaceChildren(el('p', 'ft-note', text));
          useMark(flow, false);
          ctx.redraw();
          return;
        }
        after(r, text);
      }, () => {
        if (!ctx.useOn?.()) return;
        useMark(flow, true);
        ctx.useFlow?.(flow, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), 'spell:' + a.spell), steps: blowSteps(ctx, a), undone: again });
      });
      card.append(flow);
      const due = daysBack(ctx, a, again);
      if (due) card.append(due);
      box.append(card);
    }
  }
  // все свойства вещи без заклинания, и на зарядах, и бесплатные (ОЩ-143): второй раз карточка их не показывает
  const props = (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.item === it.uid && !a.spell && !shownBy(ctx.rules.acts.get(a.id)?.a || a));
  if (props.length) {
    box.append(el('h3', 'gr-ptitle', 'Свойства вещи'));
    for (const a of props) {
      const raw = ctx.rules.acts.get(a.id)?.a || a;
      const card = el('div', 'ch-spell');
      // список заклинаний и свойств вещи — у каждого своя кнопка на месте, наверх шторки не поднимается
      card.dataset.stay = '';
      card.dataset.act = a.id;
      card.append(el('div', 'ch-spell-h', a.n));
      card.append(el('p', 'drawer-text ch-spell-f', [spellCost(ctx, a), COST_WORDS[raw.cost] || ''].filter(Boolean).join(' · ')));
      if (raw.when) card.append(el('p', 'drawer-text', whenLine(raw)));
      if (raw.note) card.append(el('p', 'drawer-text', raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.')));
      const sv = saveWords(ctx, a);
      if (sv) card.append(el('p', 'drawer-foot act-save', sv));
      let swapOk = false;
      const act = (/** @type {any} */ cmd = { t: 'use', act: a.id }) => {
        // проверка героя или атаки за цену вещи — в шторке умения, там кнопки бросков
        if (raw.check || raw.grant) { actSheet(ctx, a); return; }
        if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; act(cmd); })) return;
        const last = { w: '' };
        /** @param {any} r */
        const words = (r) => [`${a.n}: сделано.${actRollWords(ctx, r)}`, a.save ? saveWords(ctx, a, r) : '', ...tellOf(ctx, r, cmd).lines, last.w].filter(Boolean).join(' ');
        const blow = /** @type {any} */ ({ end: (/** @type {any} */ r) => { useOneDone(flow, words(r)); } });
        /** итог встал в окне применения; удар вещью сперва спросит «попал или мимо» @param {any} r */
        const shown = (r) => {
          last.w = lastWords(r.out?.last) || last.w;
          return blowNext(ctx, flow, a, r, blow) || useOneDone(flow, words(r));
        };
        /** в окне к броску что-то применили или отменили его @param {any} r2 */
        const redone = (r2) => {
          if (r2.cancelled) { ctx.drawer.hide(); ctx.redraw(); return; }
          if (r2.out?.use || blow.ids) shown(r2);
          ctx.redraw();
        };
        /** @type {HTMLElement|null} */
        const flow = useOne(ctx, card, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a) || ''), steps: blowSteps(ctx, a), undone: again });
        const r = ctx.play(blowCmd(ctx, a, cmd), redone);
        if (r.no) {
          useOneDone(flow);
          // «кого лечите», «какой вид урона»: вопрос ядра кнопками, а не отказом
          if (r.no.need) askNeed(ctx, out, r.no, cmd, act); else noLine(ctx, out, r.no, again);
          return;
        }
        if (shown(r)) { ctx.redraw(); return; }
        after(r, words(r));
      };
      const o = { label: goLabel(ctx, a, raw), spent: !spellReady(ctx, a), say: spellCost(ctx, a) };
      // свойство одно — бросок начинается прямо с карточки; в списке из нескольких слово мастера стояло бы у каждого
      card.append(...(props.length > 1 || raw.check || raw.grant ? [useBtn(() => act(), { ...o, mark: spendMarkOf(ctx, a) })] : throwOrUse(ctx, () => blowCmd(ctx, a, { t: 'use', act: a.id }), () => act(), { ...o, mark: () => spendMarkOf(ctx, a) })));
      const due = daysBack(ctx, a, again);
      if (due) card.append(due);
      box.append(card);
    }
  }
  if (!spells.length && !props.length && rec?.acts?.length) {
    // заклинания есть, но вещь сейчас не работает: что сделать
    box.append(el('p', 'drawer-text', rec.magic?.attune && !it.att ? 'Заклинания и свойства вещи работают, когда вы настроены на неё: нажмите «Настроиться».' : rec.when === 'held' ? 'Заклинания и свойства вещи работают, когда она в руке: возьмите её в руку.' : 'Заклинания и свойства вещи работают, когда она надета: наденьте её.'));
  }
  else if (rec?.magic?.attune && !it.att && rec.magic.free) box.append(el('p', 'drawer-text', 'Это работает и без настройки. Остальное откроется, когда вы настроитесь.'));
  box.append(out);
  return box;
}
