// @ts-check
// Откуда итог броска, по строкам (Алексей 2026-12-19: «выпало 9, а 3 не в счёт — почему? Плюс 17 — а откуда эти 17?
// …можно было бы всё расписать, откуда что берётся»). Ядро записывает в бросок, из чего сложен бонус (parts),
// кто дал преимущество или помеху (why), прибавки костями (plus); здесь только слова, без расчёта правил.
// Одна и та же разметка для лотка и истории бросков.

import { rollInfo, modParts } from '../core/rolls.js';

/** Кубики к20 — броски с выбором кубика (преимущество, помеха, Везунчик). */
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);

/** «+5» / «−2». @param {number} v */
const signed = (v) => (v < 0 ? `−${-v}` : `+${v}`);

/** «Зелье героизма, сказал мастер». @param {string[] | undefined} l */
const list = (l) => (l?.length ? l.join(', ') : '');

/**
 * Строки объяснения итога: сначала кубики (что выпало, что взято и почему), затем каждая прибавка с её источником,
 * в конце сложение целиком. Пусто — объяснять нечего.
 * @param {any} e бросок (событие roll или запись журнала)
 * @returns {string[]}
 */
export function explainRoll(e) {
  if (!e || (e.fail && !e.dice?.length)) return e?.fail ? ['Провал сам, без броска: так велят правила (состояние или условие)'] : [];
  return D20.has(e.kind) && e.dice.every((/** @type {any} */ d) => d.d === 20) ? d20Lines(e) : diceLines(e);
}

/**
 * Коротко, когда в лотке много строк: кубики и сложение, где у каждого слагаемого в скобках, откуда оно
 * («10 + 4 (Сила) + 3 (мастерство) = 17»).
 * @param {any} e
 * @returns {string[]}
 */
export function explainShort(e) {
  const full = explainRoll(e);
  const t = full.findIndex((l) => l.startsWith('Итого'));
  if (t < 0) return full.slice(0, 1);
  return [full[0], LABELED.get(e) || full[t]];
}

/** Сложение с подписями слагаемых для explainShort (считается вместе с полным). @type {WeakMap<any, string>} */
const LABELED = new WeakMap();

/** Короткое имя части: «Сила», «мастерство», имя вещи. @param {any} p */
function shortOf(p) {
  if (p.k === 'ab') return AB_SHORT[/^модификатор (\S+)/.exec(p.n)?.[1] || ''] || p.n;
  if (p.k === 'pb') return /×2|компетентность/.test(p.n) ? 'мастерство ×2' : /половина/.test(p.n) ? 'половина мастерства' : 'мастерство';
  return p.n.replace(/^бонус самого оружия /, '');
}
/** Родительный падеж → имя характеристики. */
const AB_SHORT = /** @type {Record<string, string>} */ ({ Силы: 'Сила', Ловкости: 'Ловкость', Телосложения: 'Телосложение', Интеллекта: 'Интеллект', Мудрости: 'Мудрость', Харизмы: 'Харизма' });

/** Единицу перебросило само умение («Везучий» полурослика): одной строкой, иначе кажется, что так и выпало. @param {any} e @returns {string} */
export function luckyLine(e) {
  const d = (e?.dice || []).find((/** @type {any} */ x) => x.by);
  return d ? `${d.by}: ${d.was} переброшена, выпало ${d.v}` : '';
}

/** @param {any} e */
function d20Lines(e) {
  /** @type {string[]} */
  const out = [];
  const vals = e.dice.map((/** @type {any} */ d) => `${d.v}${d.by ? ` (${d.by}: сначала была ${d.was}, перебросили)` : ''}`);
  const kept = e.dice.find((/** @type {any} */ d) => !d.off) ?? e.dice[0];
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  const nat = kept?.v ?? 0;
  const why = e.why || {};
  const re = (/** @type {any} */ d) => (d.by ? `. ${d.by}: сначала была ${d.was}, единицу перебросили` : d.was !== undefined ? ` (сначала было ${d.was}, перебросили)` : '');
  if (e.fate) out.push(`к20: ${nat}. ${e.fate === 'set' ? 'Это' : 'Знамение: это'} число выбрано заранее и встаёт вместо броска`);
  else if (e.dice.length === 1) out.push(`к20: выпало ${nat}${re(kept)}`);
  else if (e.luck) out.push(`к20: выпало ${vals.join(' и ')}. Везунчик дал ещё один к20, ${nat < Math.max(...e.dice.map((/** @type {any} */ d) => d.v)) ? 'вы сами выбрали' : 'берётся больший'}: ${nat}. ${list(off.map(String))} не в счёт`);
  else if (e.adv > 0) out.push(`к20: выпало ${vals.join(' и ')}. Преимущество${why.adv?.length ? ` (${list(why.adv)})` : ''}: бросают ${e.dice.length > 2 ? 'два к20, «Эльфийская точность» даёт третий,' : 'два к20'} и берут больший, это ${nat}. ${list(off.map(String))} не в счёт`);
  else if (e.adv < 0) out.push(`к20: выпало ${vals.join(' и ')}. Помеха${why.dis?.length ? ` (${list(why.dis)})` : ''}: бросают два к20 и берут меньший, это ${nat}. ${list(off.map(String))} не в счёт`);
  else out.push(`к20: выпало ${vals.join(' и ')}, взято ${nat}`);
  // преимущество и помеха вместе: один кубик, как без них (PHB)
  if (e.dice.length === 1 && !e.fate && why.adv?.length && why.dis?.length) {
    out.push(`Преимущество (${list(why.adv)}) и помеха (${list(why.dis)}) гасят друг друга: один к20, как обычно`);
  }
  if (why.no?.length && !(e.adv > 0)) out.push(`Преимущества нет: его гасит ${list(why.no)}`);
  // «Надёжный талант» и подобное: меньше числа на кубике не бывает
  let base = nat;
  if (e.min && nat < e.min) {
    out.push(`Меньше ${e.min} на кубике не считается: вместо ${nat} берётся ${e.min}`);
    base = e.min;
  }
  return [...out, ...addLines(e, base)];
}

/** Урон, лечение и прочие кости. @param {any} e */
function diceLines(e) {
  /** @type {string[]} */
  const out = [];
  // кубики по видам: «2к6: 3 + 5»
  /** @type {Map<number, any[]>} */
  const by = new Map();
  for (const d of e.dice) {
    if (d.off) continue;
    if (!by.has(d.d)) by.set(d.d, []);
    /** @type {any[]} */ (by.get(d.d)).push(d);
  }
  let sum = 0;
  for (const [sides, ds] of by) {
    const vals = ds.map((/** @type {any} */ d) => {
      const v = e.min && d.v < e.min ? e.min : d.v;
      sum += v;
      const notes = [d.was !== undefined ? `сначала ${d.was}, перебросили` : '', e.min && d.v < e.min ? `выпало ${d.v}, меньше ${e.min} не считается` : ''].filter(Boolean);
      return notes.length ? `${v} (${notes.join('; ')})` : String(v);
    });
    out.push(`${ds.length}к${sides}: ${vals.join(' + ')}${ds.length > 1 ? ` = ${ds.reduce((/** @type {number} */ s, /** @type {any} */ d) => s + (e.min && d.v < e.min ? e.min : d.v), 0)}` : ''}`);
  }
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  if (off.length) out.push(`${list(off.map(String))} не в счёт`);
  if (e.crit && e.kind === 'dmg') out.push('Критическое попадание: кости урона бросают вдвое больше');
  if (e.max) out.push('Урон по максимуму: каждая кость считается наибольшей');
  return [...out, ...addLines(e, sum, by.size > 1)];
}

/**
 * Прибавки к кубикам и сложение целиком.
 * @param {any} e @param {number} base что дали кубики @param {boolean} [many] кубиков несколько: в сложение идёт их сумма
 */
function addLines(e, base, many) {
  /** @type {string[]} */
  const out = [];
  /** @type {number[]} */
  const terms = [base];
  /** @type {string[]} подписи слагаемых (для короткого вида) */
  const labels = [''];
  const plus = (e.plus || []).map((/** @type {any} */ x) => ({ v: x.neg ? -x.v : x.v, n: x.n, d: x.d }));
  const plusSum = plus.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.v, 0);
  // e.mod уже вместе с прибавками костями; parts — только числа листа
  const flat = e.mod - plusSum;
  const parts = (e.parts || []).filter((/** @type {any} */ x) => x.v);
  for (const p of parts) {
    out.push(`${signed(p.v)} ${p.n}`);
    terms.push(p.v);
    labels.push(shortOf(p));
  }
  const named = parts.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.v, 0);
  if (flat !== named) {
    const rest = flat - named;
    out.push(`${signed(rest)} ${parts.length ? 'другие прибавки' : D20.has(e.kind) ? 'бонус броска' : 'прибавка из описания'}`);
    terms.push(rest);
    labels.push(parts.length ? 'другое' : '');
  }
  for (const x of plus) {
    out.push(`${signed(x.v)} ${x.n || 'кость'} (бросок к${x.d})`);
    terms.push(x.v);
    labels.push(`${x.n || 'кость'}, к${x.d}`);
  }
  // число в итоге могли поменять после броска (переброс, прибавка «после броска»): разница одной строкой
  const counted = base + e.mod;
  let low = '';
  const total = e.total;
  if (typeof total === 'number' && counted !== total) {
    if (counted < 0 && total === 0) out.push('Меньше нуля не бывает: итог 0');
    else if (e.low === total && counted < total) low = `Вышло ${counted}, но итог этой проверки не бывает меньше ${total}: берётся ${total}`;
    else {
      out.push(`${signed(total - counted)} добавлено после броска`);
      terms.push(total - counted);
      labels.push('после броска');
    }
  }
  const sum = low ? counted : total;
  // неразрывный пробел после знака: строка переносится только перед «+ число»
  if (terms.length > 1) {
    const term = (/** @type {number} */ v, /** @type {number} */ i, /** @type {boolean} */ lab) => `${v < 0 ? ` −\u00a0${-v}` : ` +\u00a0${v}`}${lab && labels[i + 1] ? `\u00a0(${labels[i + 1]})` : ''}`;
    out.push(`Итого: ${terms[0]}${terms.slice(1).map((v, i) => term(v, i, false)).join('')} = ${sum}`);
    LABELED.set(e, `Итого: ${terms[0]}${terms.slice(1).map((v, i) => term(v, i, true)).join('')} = ${sum}${low ? `, берётся ${total}` : ''}`);
  }
  else if (many && typeof total === 'number') out.push(`Итого: ${sum}`);
  if (low) out.push(low);
  return out;
}

/**
 * Откуда постоянная прибавка броска, для верха окна числа: «Откуда +5: модификатор Харизмы +2, бонус мастерства +3».
 * @param {any} sheet @param {any} q какой бросок (core/rolls.js): {kind: 'init'}, {kind: 'check', ab}, {kind: 'skill', skill} @param {number} [v] само число, если на листе оно иное
 */
export function fromRoll(sheet, q, v) {
  const info = rollInfo(sheet, q);
  const parts = modParts(sheet, q, info);
  const words = parts.map((/** @type {any} */ x) => x.n.replace(/^модификатор /, 'прибавка ') + (parts.length > 1 ? ` ${signed(x.v)}` : '')).join(', ');
  return `Откуда ${signed(v ?? info.mod)}: ${words || 'ничего не прибавляет'}`;
}

/** Откуда прибавка характеристики. @param {number} v значение @param {number} m прибавка */
export const abilityFrom = (v, m) => `Откуда ${signed(m)}: (${v} − 10) ÷ 2, с округлением вниз`;

/**
 * Короткая строка кубиков на экране (шторка, «Бой») нажимается и раскрывает под собой «откуда число» целиком, ещё раз:
 * сворачивает. Отдельного окна нет (ОК-16, Алексей 2026-12-24); «везде понятным, развёрнутым» (2026-12-19) остаётся.
 * @param {any} _ctx @param {HTMLElement} node строка с кубиками @param {any} e бросок
 * @returns {HTMLElement} та же строка
 */
export function explainTap(_ctx, node, e) {
  const lines = explainRoll(e);
  if (!lines.length) return node;
  node.classList.add('desc-link', 'roll-why');
  node.setAttribute('role', 'button');
  node.setAttribute('aria-expanded', 'false');
  node.tabIndex = 0;
  node.title = 'Откуда число';
  /** @type {HTMLElement | null} */
  let box = null;
  const open = (/** @type {Event} */ ev) => {
    ev.stopPropagation();
    ev.preventDefault();
    if (box?.isConnected) { box.remove(); node.setAttribute('aria-expanded', 'false'); return; }
    box = document.createElement('div');
    box.className = 'roll-why-box';
    for (const t of lines) {
      const p = document.createElement('p');
      p.className = t.startsWith('Итого') ? 'roll-why-l is-total' : 'roll-why-l';
      p.textContent = t;
      box.append(p);
    }
    // строка живёт внутри кнопки броска или итога: слова встают под ними, а не внутрь
    (node.closest('.roll, .tot') || node).after(box);
    node.setAttribute('aria-expanded', 'true');
  };
  node.addEventListener('click', open);
  node.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') open(ev); });
  return node;
}
