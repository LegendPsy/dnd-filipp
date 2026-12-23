// Общие детали вкладок листа: элементы, шторка с бросками, текст с разметкой важного.

import { resPipsEl } from '../res.js';
import { markInto, markText } from '../marks.js';
import { signed } from '../words.js';
import { offers, AFTER_ROLL } from '../../core/offers.js';
import { tipRow } from '../tips.js';
import { nameNode, descLink, actRef } from '../desc.js';
import { actRec } from '../../core/ctx.js';
import { inspReroll } from '../../core/derive.js';
import { explainTap } from '../roll-explain.js';

/** @param {string} tag @param {string} [cls] @param {string} [text] */
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** @param {string} cls @param {(e: MouseEvent) => void} onTap */
export function btn(cls, onTap) {
  const b = /** @type {HTMLButtonElement} */ (el('button', cls));
  b.type = 'button';
  b.addEventListener('click', onTap);
  return b;
}

/**
 * КНОПКА ИСПОЛЬЗОВАНИЯ — одна на всё приложение (Алексей 2026-12-20: «везде кнопка использования разная —
 * нужен один формат, который везде используется»). Заклинания, умения, вещи, заряды берут только её.
 * Места у неё закреплены: слово «Использовать» (у подготовки по условию — «Подготовить») и справа значок того,
 * что потратится нажатием (ячейка, заряды, свой запас умения). Тратиться нечему — значка нет, кнопка та же.
 * Всё остальное (круг, помеха или преимущество, на кого, смена концентрации) спрашивает окошко по шагам.
 * @param {(e: MouseEvent) => void} onTap
 * @param {{mark?: Element|null, label?: string, spent?: boolean, off?: boolean, say?: string}} [o]
 *   mark — значок траты; spent — запас уже потрачен (кнопка тише, нажатие покажет, что сделать);
 *   say — что потратится словами, для чтения с экрана
 */
export function useBtn(onTap, o = {}) {
  const b = btn('go use-btn', onTap);
  b.append(el('span', 'use-btn-t', o.label || 'Использовать'));
  if (o.mark) {
    const m = el('span', 'use-btn-mark');
    m.setAttribute('aria-hidden', 'true');
    m.append(o.mark);
    b.append(m);
  }
  if (o.say) b.setAttribute('aria-label', `${o.label || 'Использовать'}: ${o.say}`);
  if (o.spent) b.classList.add('is-spent');
  if (o.off) b.disabled = true;
  return b;
}

/**
 * Предупреждение, которое должно броситься в глаза (Алексей 2026-12-19: «красное — стоп, обрати внимание»): рамка
 * с красной чертой слева и красным кружком «!», слова — что сделать. Тот же вид у записки отказа с кнопкой (.fix).
 * Стиль .warn в sheet.css. @param {string} text @returns {HTMLElement}
 */
export function warnNote(text) {
  const p = el('p', 'ft-note warn', text);
  p.setAttribute('role', 'alert');
  return p;
}

/**
 * Перечень значений (языки, владения, состояния…) — каждое значение отдельной меткой, а не сплошной строкой через запятую
 * (Алексей 2026-12-13: белый текст через запятую сливается, глаз не находит). Пусто — тихое «нет».
 * @param {string} cls класс обёртки (рядом ставится общий .vals) @param {string[]} values @param {string} [none] @param {boolean} [links] значение с описанием нажимается (внутри другой кнопки — false)
 */
export function vals(cls, values, none = 'нет', links = true) {
  const box = el('span', ('vals ' + cls).trim());
  if (!values.length) { box.classList.add('is-empty'); box.append(el('span', 'val-none', none)); return box; }
  // запятая между значениями невидима глазу, но остаётся для чтения вслух и копирования
  // значение с описанием (язык, инструмент, оружие, навык) нажимается: справка шторкой (desc.js)
  values.forEach((v, i) => {
    const n = links ? nameNode(v, 'val') : null;
    box.append(n instanceof HTMLElement ? n : el('span', 'val', v));
    if (i < values.length - 1) box.append(el('span', 'val-sep', ', '));
  });
  return box;
}

/** Абзац описания в шторке: важное размечено (marks.js), но без плашек — это слова самого листа. @param {HTMLElement} box @param {string} text */
export function say(box, text) {
  for (const t of text.split('\n')) {
    const p = el('p', 'drawer-text');
    p.dataset.mk = '1';
    p.append(markText(t));
    box.append(p);
  }
}

/**
 * Свой текст с разметкой важного (engine/ui/marks.js): урон по видам, лечение, броски, время, длительность,
 * дальность, область, преимущество и помеха, состояния по нажатию, цена; «Когда кончается» — плашкой под абзацем.
 * @param {HTMLElement} box @param {string} text @param {import('../marks.js').Opts} [o] self — ссылка открытой страницы (её название не нажимается)
 */
export function sayMarked(box, text, o) {
  markInto(box, text, o);
}

/**
 * Шторка с бросками: нажал строку — ядро бросает к20 в текущем режиме, итог виден в самой строке.
 * @param {import('../sheet.js').SheetCtx} ctx
 * @param {{title: string, sub?: string, text?: string, rows: any[], foot?: string, mode?: boolean, more?: (box: HTMLElement) => void}} spec
 *   mode — режим броска строкой в шторке; more — что ещё показать под бросками
 */
export function rollSheet(ctx, spec) {
  const subOf = () => {
    const mode = [ctx.adv === 1 ? 'с преимуществом' : ctx.adv === -1 ? 'с помехой' : '', ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) ? 'с вдохновением' : ''].filter(Boolean).join(', ');
    return [spec.sub, mode].filter(Boolean).join(' · ');
  };
  ctx.drawer.show({
    title: spec.title, sub: subOf(),
    body: (box) => {
      // режим, выбранный рукой, действует на один бросок: бросок прошёл (или отменён) — слова в шапке окна те, что сейчас
      const subFix = () => {
        const head = /** @type {HTMLElement|null} */ (box.closest('.drawer')?.querySelector('.drawer-sub'));
        if (!head) return;
        head.textContent = subOf();
        head.hidden = !head.textContent;
      };
      if (spec.mode) box.append(modeRow(ctx, () => rollSheet(ctx, spec)));
      if (spec.text) say(box, spec.text);
      const list = el('div', 'rolls');
      for (const r of spec.rows) {
        const b = btn('roll', () => {
          // вдохновение по книге (включено в шторке «Вдохновение»): преимущество на проверку или спасбросок, вдохновение уходит
          const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (r.cmd.t === 'roll.check' || r.cmd.t === 'roll.save') ? { insp: true } : {};
          // в лотке к броску применили умение до броска — бросок прошёл заново: итог в строке тот же
          const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => { subFix(); shown(r2); });
          if (!res.no && insp.insp) { ctx.ui.insp = false; ctx.redraw(); }
          subFix();
          shown(res);
        });
        /** @param {any} res */
        const shown = (res) => {
          const ev = res.events.find((/** @type {any} */ e) => e.t === 'roll');
          out.replaceChildren();
          if (res.no) { out.append(el('span', 'roll-no', res.no.n)); return; }
          if (!ev) return;
          out.append(el('b', 'roll-total', String(ev.total)), explainTap(ctx, el('small', 'roll-dice', diceText(ev)), ev));
          b.classList.add('is-rolled');
          if (r.cmd.t === 'roll.save' || r.cmd.t === 'roll.check') rerollOffer(ctx, foot, ev.id, r.cmd.t === 'roll.save' ? 'fail-save' : 'fail-check');
        };
        const n = el('span', 'roll-n');
        if (r.prof !== undefined) n.append(el('i', 'prof prof-' + String(r.prof).replace('.', '_')));
        n.append(r.n);
        const out = el('span', 'roll-out');
        b.append(n, el('b', 'roll-v', signed(r.v)), out);
        list.append(b);
      }
      const foot = el('div', 'rr-box');
      box.append(list, foot);
      if (spec.foot) box.append(el('p', 'drawer-foot', spec.foot));
      spec.more?.(box);
      // подсказка правила (идея 2): что такое преимущество и помеха, проверка и спасбросок
      if (spec.mode) tipRow(ctx, box, ['adv', 'd20']);
    },
  });
}

/**
 * После проверки или спасброска — умения, которые меняют этот бросок (под бросками, пока есть чем платить):
 * переброс (Упорный, Алмазная душа, Волшебное указание, Драконье присутствие), кость к броску (Удача Тёмного,
 * Талисман, Непревзойдённый навык, Проблеск гениальности), ещё к20 (Везунчик), провал стал успехом (Кольцо уклонения),
 * 20 на к20 (Удача плута). Какой вид — по особой механике умения (hook). Новый бросок переброса берётся всегда.
 * @param {any} ctx @param {HTMLElement} box @param {string} roll @param {'fail-save'|'fail-check'} [t]
 */
export function rerollOffer(ctx, box, roll, t = 'fail-save') {
  box.replaceChildren();
  // лоток открыт с этим броском — всё это предлагается в нём, до закрытия; закрыли — бросок окончательный
  // (Алексей 2026-12-19: «когда уже закрылся лоток с кубом, уже не надо больше ничего»)
  if (ctx.trayMore?.(roll, t)) return;
  for (const o of offers(ctx.hero, { t, roll }, ctx.rules).list) {
    // кость, которую тратите сами (Вдохновение барда, Указание): прибавить к этому броску, пока мастер не объявил итог
    if (o.kind === 'spend' && o.can) {
      const b = btn('cond-b rr-go rr-spend', () => {
        const r = ctx.play(o.cmd);
        if (r.no) { b.replaceWith(el('p', 'roll-no', r.no.n)); return; }
        const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
        ctx.redraw();
        b.replaceWith(el('p', 'gr-note', `${o.n}: теперь ${e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : ''}.`));
      });
      b.textContent = String(o.roll).startsWith('-') ? `Вычесть: ${o.n} ${rollWord(String(o.roll).slice(1))}` : `Добавить: ${o.n} ${rollWord(o.roll)}`;
      box.append(b);
      continue;
    }
    if (o.kind !== 'act' || !o.can) continue;
    const hook = ctx.rules.acts.get(o.id)?.a?.hook;
    const re = hook === 'reroll-fail';
    if (!re && !(AFTER_ROLL.has(hook) && o.cmd?.opts?.roll === roll)) continue;
    const rid = (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === o.id)?.res || o.id;
    const rr = ctx.sheet.res?.[rid];
    const more = '';
    const b = btn('cond-b rr-go', () => {
      const r = ctx.play(re ? { t: 'reroll', roll, via: o.id } : o.cmd);
      if (r.no) { b.replaceWith(el('p', 'roll-no', r.no.n)); return; }
      const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
      ctx.redraw();
      const now = e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : '';
      b.replaceWith(el('p', 'gr-note', re ? `${o.n}: новый бросок ${now}. Берётся он, даже если хуже.` : `${o.n}: теперь ${now}.`));
    });
    b.textContent = re ? `Провалили? ${o.n}: перебросить${more}`
      : hook === 'lucky' ? `${o.n}: ещё к20, возьмётся больший${more}`
        : hook === 'roll-pass' ? `Провалили? ${o.n}: считать успехом${more}`
          : hook === 'roll-twenty' ? `Провалили? ${o.n}: на к20 считать 20${more}`
            : `${o.n}: прибавить ${rollWord(o.roll)}${more}`;
    if (rr) b.append(resPipsEl(rid, rr));
    box.append(b);
  }
  portentOffer(ctx, box, roll);
}

/**
 * Знамение школы Прорицания под броском: каждое число, что осталось после долгого отдыха, — своя кнопка «Заменить Знамением».
 * Число встаёт вместо к20 этого броска (было — запоминается) и уходит из запаса.
 * @param {any} ctx @param {HTMLElement} box @param {string} roll
 */
function portentOffer(ctx, box, roll) {
  const nums = ctx.hero.state?.dice?.portent || [];
  const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
  if (!nums.length || !e || e.nat === undefined || !(ctx.sheet.acts || []).some((/** @type {any} */ a) => a.id === 'portent')) return;
  const row = el('div', 'rr-portent');
  row.append(el('span', 'rr-portent-h', 'Заменить Знамением'));
  for (const v of [...new Set(nums)]) {
    const b = btn('cond-b rr-go rr-num', () => {
      const r = ctx.play({ t: 'use', act: 'portent', opts: { v, roll } });
      if (r.no) { row.replaceWith(el('p', 'roll-no', r.no.n)); return; }
      const now = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
      ctx.redraw();
      row.replaceWith(el('p', 'gr-note', `Знамение: к20 стал ${v}. Итог ${now?.total ?? ''}.`));
    });
    b.textContent = String(v);
    b.setAttribute('aria-label', `Заменить Знамением: к20 станет ${v}`);
    row.append(b);
  }
  box.append(row);
}

/** «к4», «+3» — что прибавит умение. @param {any} f */
function rollWord(f) {
  const s = String(f ?? '').replace(/(\d*)d(?=\d|\()/g, (_m, n) => `${n === '1' ? '' : n}к`).replace(/\s+/g, ' ').trim();
  return /^\d+$/.test(s) ? `+${s}` : s || 'кость';
}

/** «к20: 8 (4 не в счёт)» — что выпало на кубиках. @param {any} ev */
export function diceText(ev) {
  const used = ev.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = ev.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  // прибавки костями, брошенные вместе с к20 (Благословение +3, Порча −2)
  const plus = (ev.plus || []).map((/** @type {any} */ p) => `${p.n || 'кость'} ${p.neg ? '−' : '+'}${p.v}`);
  return `к20: ${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${plus.length ? `; ${plus.join(', ')}` : ''}`;
}


/**
 * Докрутить до детали то окно, в котором она лежит (шторку, карточку, вкладку). Сам лист не двигается: обычный
 * scrollIntoView, пока шторка ещё за нижним краем, прокручивал весь лист, и в версии 2.0 он так и оставался сдвинутым
 * вверх, а вкладки уходили со своего места (найдено 2026-12-23 на отказе монетки в бою).
 * @param {Element} e
 */
export function scrollNear(e) {
  for (let p = e.parentElement; p && !p.classList.contains('sheet'); p = p.parentElement) {
    if (p.scrollHeight <= p.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(p).overflowY)) continue;
    const a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
    if (a.bottom > b.bottom) p.scrollTop += Math.min(a.bottom - b.bottom, a.top - b.top);
    else if (a.top < b.top) p.scrollTop -= b.top - a.top;
    return;
  }
}

/**
 * Подписи одним размером во всём наборе: если самая длинная не влезает в своё место, все чуть уменьшаются
 * (слова не режем и не переносим). Множитель пишется в переменную `name` на `box` (0–1), `box.dataset.fit = '1'`,
 * когда подобрано с настоящим шрифтом. Пересчёт при повороте экрана и после загрузки шрифта.
 * @param {HTMLElement} box набор
 * @param {string} sel подписи внутри набора
 * @param {string} name CSS-переменная множителя, например '--ab-fit'
 * @param {(label: HTMLElement) => number} room сколько места у подписи, в точках
 * @returns {() => void} пересчитать заново (набор подписей сменился)
 */
export function fitLabels(box, sel, name, room) {
  const fit = () => {
    if (!box.isConnected) { removeEventListener('resize', fit); document.fonts?.removeEventListener?.('loadingdone', fit); return; }
    box.style.removeProperty(name);
    let k = 1;
    for (const n of /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll(sel))) {
      // с запасом в 2 точки на округление
      const r = room(n) - 2;
      if (n.scrollWidth > r) k = Math.min(k, r / n.scrollWidth);
    }
    if (k < 1) box.style.setProperty(name, String(Math.floor(k * 100) / 100));
  };
  requestAnimationFrame(fit);
  const done = () => { fit(); box.dataset.fit = '1'; };
  const first = /** @type {HTMLElement | null} */ (box.querySelector(sel));
  if (document.fonts && first) {
    document.fonts.addEventListener?.('loadingdone', fit);
    document.fonts.load(getComputedStyle(first).font, first.textContent || 'Т')
      .catch(() => {})
      .then(() => requestAnimationFrame(done));
  } else requestAnimationFrame(done);
  addEventListener('resize', fit);
  return fit;
}

/**
 * Включённое «на следующий бросок»: Поток хаоса (преимущество), Указание (+к4 к проверке), Сопротивление (+к4 к спасброску),
 * Злая насмешка на герое (помеха на атаку). Эффекты героя с длительностью «до броска» (inst) или «один раз» (eff.once).
 * @param {any} ctx
 * @returns {Array<{id: string, n: string, adv: number, what: string, own: boolean, ref?: string}>}
 */
export function armedRolls(ctx) {
  /** @type {any[]} */
  const out = [];
  for (const a of ctx.hero.state?.act || []) {
    const rec = actRec(ctx.rules, a);
    if (!rec?.eff || (a.left !== 'roll' && !rec.eff.once)) continue;
    // «потрачу сам» (Вдохновение барда) само на бросок не встаёт: его предлагают лоток и строка под броском
    if (rec.eff.spend && !a.go) continue;
    const mods = rec.eff.mods || [];
    const adv = mods.some((/** @type {any} */ m) => /^adv\./.test(m.k)) ? 1 : mods.some((/** @type {any} */ m) => /^dis\./.test(m.k)) ? -1 : 0;
    const dice = mods.find((/** @type {any} */ m) => typeof m.v === 'string' && /d\d/.test(m.v));
    const roll = (/** @type {string} */ k) => /^adv\.d20|^dis\.d20/.test(k) ? 'бросок к20' : /attack|^atk/.test(k) ? 'атаку' : /save/.test(k) ? 'спасбросок' : 'проверку';
    const k = (dice || mods[0])?.k || 'adv.d20';
    const sign = dice ? `${String(dice.v).startsWith('-') ? '−' : '+'}${String(dice.v).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к')}` : '';
    const what = dice ? `${sign} к следующему: ${roll(k)}` : `${adv > 0 ? 'преимущество' : 'помеха'} на ${roll(k) === 'бросок к20' ? 'следующий бросок' : `следующ${roll(k) === 'атаку' ? 'ую атаку' : roll(k) === 'спасбросок' ? 'ий спасбросок' : 'ую проверку'}`}`;
    // имя умения: у действия его может не быть — тогда имя умения-хозяина из листа (Поток хаоса)
    const view = (ctx.sheet?.acts || []).find((/** @type {any} */ x) => x.id === a.id);
    out.push({ id: a.id, n: rec.n || view?.n || view?.src?.n || a.id, adv, what, own: a.src !== 'other', ref: actRef(ctx, a) });
  }
  return out;
}

/**
 * Выбрать режим броска. Своё «преимущество на следующий бросок» включено, а выбран другой режим — передумал:
 * снять его (использование возвращается).
 * @param {any} ctx @param {number} v
 */
export function setMode(ctx, v) {
  const armed = armedRolls(ctx);
  const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
  if (auto > 0 && v < 1) {
    let did = false;
    for (const a of armed.filter((x) => x.own && x.adv > 0)) did = !ctx.play({ t: 'act.end', id: a.id }).no || did;
    if (did) ctx.redraw();
  }
  ctx.setAdv(v);
}

/** @type {WeakMap<Element, () => HTMLElement>} как нарисовать этот ряд режима заново */
const MODE_MAKE = new WeakMap();

/**
 * Режим броска сменился сам: выбранные рукой преимущество или помеха действуют на один бросок и после него возвращаются
 * на «Обычный» (Алексей 2026-12-23); бросок отменили — режим вернулся. Ряды режима, что сейчас на экране, показывают
 * новый. Зовёт лист (sheet.js), окнам ничего делать не надо.
 * @param {ParentNode} root
 */
export function modeRefresh(root) {
  for (const w of root.querySelectorAll('.mode-wrap')) {
    const make = MODE_MAKE.get(w);
    if (make) w.replaceWith(make());
  }
}

/**
 * Режим броска (общий для всего листа): обычный, преимущество, помеха. Ставится в шторке броска.
 * Выбор рукой — на один бросок: после броска режим сам возвращается на «Обычный» (sheet.js, ctx.play). Преимущество
 * или помеху от состояния, заклинания или включённого умения считает ядро: они держатся, пока действует причина.
 * Включено умение «на следующий бросок» (Поток хаоса): «Преимущество» горит само, под переключателем — что включено
 * и «Отменить»; выбор другого режима тоже отменяет его (использование возвращается).
 * compact (левая шторка, где каждая точка высоты на счету): без строки под переключателем — имя умения мелко
 * в самой горящей кнопке, отмена — выбрать другой режим или нажать умение ещё раз.
 * @param {any} ctx @param {() => void} redo перерисовать шторку после выбора @param {{compact?: boolean}} [o]
 */
export function modeRow(ctx, redo, o = {}) {
  const wrap = el('div', 'mode-wrap');
  const mode = el('div', 'row mode ft-mode');
  mode.setAttribute('role', 'radiogroup');
  const armed = armedRolls(ctx);
  const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
  /** Снять включённое «на следующий бросок». @param {(a: any) => boolean} which */
  const drop = (which) => {
    let did = false;
    for (const a of armed.filter(which)) did = !ctx.play({ t: 'act.end', id: a.id }).no || did;
    if (did) ctx.redraw();
  };
  // по шкале: хуже — обычно — лучше (образец «Дневника странника»)
  for (const [v, n] of /** @type {[number, string][]} */ ([[-1, 'Помеха'], [0, 'Обычный'], [1, 'Преимущество']])) {
    const b = btn('mode-b' + (v > 0 ? ' mode-adv' : v < 0 ? ' mode-dis' : ''), () => {
      setMode(ctx, v);
      redo();
    });
    b.textContent = n;
    b.setAttribute('role', 'radio');
    const by = armed.filter((a) => a.adv === v && v !== 0);
    // выбранный рукой режим главнее; не выбран — горит включённое умением, иначе «Обычный»
    const on = ctx.adv ? ctx.adv === v : auto ? auto === v : v === 0;
    b.setAttribute('aria-checked', String(on));
    if (on) b.classList.add('is-on');
    if (on && auto === v && v !== 0 && !ctx.adv) {
      b.classList.add('is-auto');
      if (o.compact) {
        // длинные или несколько названий: первое целиком (до двух строк), остальные числом
        const names = by.map((a) => a.n);
        const tag = el('small', 'mode-by', names[0] + (names.length > 1 ? ` +${names.length - 1}` : ''));
        tag.title = names.join(', ');
        b.textContent = '';
        const word = el('span', 'mode-n', n);
        b.append(word, tag);
        // шрифты на телефонах разной ширины: если слово режима не влезло, мельчим до влезания (не меньше 8 px)
        requestAnimationFrame(() => {
          let px = parseFloat(getComputedStyle(word).fontSize) || 12;
          while (word.scrollWidth > word.clientWidth + 0.5 && px > 8) { px -= 0.5; word.style.fontSize = px + 'px'; }
        });
      }
    }
    mode.append(b);
  }
  wrap.append(mode);
  MODE_MAKE.set(wrap, () => modeRow(ctx, redo, o));
  if (o.compact) return wrap;
  for (const a of armed) {
    const line = el('div', 'mode-armed');
    line.dataset.act = a.id;
    line.append(descLink(ctx, a.n, a.ref), el('span', '', a.what));
    if (a.own) {
      const x = btn('mode-x', () => { drop((y) => y.id === a.id); redo(); });
      x.textContent = 'Отменить';
      line.append(x);
    }
    wrap.append(line);
  }
  return wrap;
}

/**
 * Портрет героя для шапки страницы: картинка игрока (who.portrait) или первая буква имени тушью.
 * Отдельный слой: на «Персонаже» на его угол ложится щит класса доспеха.
 * @param {any} ctx
 */
export function heroPic(ctx) {
  const pic = el('div', 'ch-pic');
  const face = ctx.hero.who?.portrait;
  if (face) {
    const img = /** @type {HTMLImageElement} */ (el('img', 'ch-face'));
    img.src = face;
    img.alt = '';
    pic.append(img);
  } else pic.append(el('span', 'ch-mono', (ctx.hero.who?.name || '?').trim().charAt(0).toUpperCase()));
  return pic;
}

/**
 * Мягкие переносы в длинных словах (от 11 букв): в узкой плитке слово переносится по слогу с чёрточкой
 * («Бессозна-тельный»), а не рвётся где попало. Там, где слово влезает, ничего не видно.
 * Правило простое и осторожное: после гласной перед «согласная + гласная» и между удвоенными согласными,
 * не ближе трёх букв к краям слова.
 * @param {string} text
 */
export function soft(text) {
  const V = 'аеёиоуыэюя';
  const isV = (/** @type {string} */ c) => V.includes(c.toLowerCase());
  const isL = (/** @type {string} */ c) => /[а-яё]/i.test(c);
  return String(text).replace(/[А-Яа-яЁё]{11,}/g, (w) => {
    let out = '';
    for (let i = 0; i < w.length; i++) {
      if (i >= 3 && i <= w.length - 3) {
        const a = w[i - 1], b = w[i], c = w[i + 1];
        const cons = isL(b) && !isV(b) && !/[ьъй]/i.test(b);
        if ((isV(a) && cons && isV(c)) || (cons && a.toLowerCase() === b.toLowerCase())) out += '\u00ad';
      }
      out += w[i];
    }
    return out;
  });
}
