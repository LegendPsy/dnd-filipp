// @ts-check
// БРОСОК НАЧИНАЕТСЯ С КАРТОЧКИ (полёт и итог — roll2.js): внизу описания стоит то, что решают до броска (слово мастера, умения,
// круг ячейки), и одна кнопка, которая говорит, что полетит: «Бросить 1к20 + 6». Отдельного окна «до броска» нет.
import { el } from './tabs/parts.js';
import { deedBtn, softBtn } from './buttons.js';
import { boostModel, drawBoost } from './tray-boost.js';
import { setMode, useBtn } from './tabs/parts.js';
import { advSwitch } from './kit.js';
import { wholeWords } from './place.js';

const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);

/**
 * Что полетит, словами: «2к20 + 6», под ним «в счёт больший». Числа ядра, но ни слова о том, что выпало.
 * do — что сделать: число знамения не бросают, его ставят.
 * @param {any[]} rolls @returns {{t: string, sub: string, dmg: boolean, do: string}}
 */
export function formula(rolls) {
  // бросок по таблице волны: кости самого исхода (урон, лечение) выдали бы его раньше к100
  const tab = rolls.filter((e) => e.kind === 'surge-table').length;
  if (tab) return { t: `${tab}к100`, sub: '', dmg: false, do: 'Бросить' };
  const mod = (/** @type {number} */ m) => (m ? ` ${m < 0 ? '−' : '+'} ${Math.abs(m)}` : '');
  const plus = (/** @type {any} */ e) => (e.plus || []).filter((/** @type {any} */ p) => p.d).map((/** @type {any} */ p) => ` ${p.neg ? '−' : '+'} 1к${p.d}`).join('');
  // кость прибавки (Благословение) уже сложена ядром в бонус: в словах она стоит кубиком, а не числом
  const own = (/** @type {any} */ e) => (e.plus || []).reduce((/** @type {number} */ s, /** @type {any} */ p) => s - (p.d ? (p.neg ? -p.v : p.v) : 0), e.mod || 0);
  /** @type {string[]} */
  const lines = [];
  let sub = '';
  const twenty = rolls.filter((e) => D20.has(e.kind));
  // число знамения или «считать 20» игрок уже знает: оно встаёт вместо к20
  const known = twenty.length === rolls.length && twenty.every((e) => e.fate);
  for (const e of twenty) {
    const n = e.dice.length;
    if (e.fate) sub = e.fate === true ? 'число знамения вместо к20' : 'вместо к20';
    const l = `${e.fate ? e.dice[0].v : `${n}к20`}${mod(own(e))}${plus(e)}`;
    if (!lines.includes(l)) lines.push(l);
    if (n > 1 && !e.fate) sub = e.luck ? 'выберете любой' : e.adv < 0 ? 'в счёт меньший' : 'в счёт больший';
  }
  // три щупальца сразу: «3 × 1к20 + 9», как на плитках
  if (twenty.length > 1 && lines.length === 1) lines[0] = `${twenty.length} × ${lines[0]}`;
  /** @type {Map<number, number>} */
  const by = new Map();
  let m = 0;
  // урон и прочее после к20 зависят от него: о них кнопка молчит, иначе она выдала бы исход
  const rest = twenty.length ? [] : rolls.filter((x) => !D20.has(x.kind));
  for (const e of rest) {
    for (const d of [...e.dice, ...(e.plus || []).filter((/** @type {any} */ p) => p.d)]) by.set(d.d, (by.get(d.d) || 0) + 1);
    m += e.mod || 0;
  }
  if (by.size) lines.push([...by].map(([d, n]) => `${n}к${d}`).join(' + ') + mod(m));
  return { t: lines.join(', ').replace(/ ([+−]) /g, '\u00a0$1\u00a0'), sub, dmg: rest.length > 0 && rest.every((e) => e.kind === 'dmg'), do: known && twenty.length ? 'Поставить' : 'Бросить' };
}

/** Слова кнопки броска: что полетит, под ними мелко, какой кубик в счёт. @param {HTMLButtonElement} b @param {string} t @param {string} [sub] */
export function dressThrow(b, t, sub) {
  b.classList.add('r3-go');
  const w = el('span', 'use-btn-t', t);
  if (sub) w.append(el('small', '', sub));
  const old = b.querySelector('.use-btn-t');
  if (old) old.replaceWith(w); else b.prepend(w);
}

/**
 * Кнопку броска можно не только нажать, но и толкнуть вверх: кубик подлетит выше и покатится дольше. Просто нажатие
 * остаётся нажатием. @param {HTMLElement} b @param {(k: number) => void} go k — сила 0–1
 */
export function flick(b, go) {
  /** @type {{y: number, t: number, id: number} | null} */
  let at = null;
  b.style.touchAction = 'none';
  b.addEventListener('pointerdown', (e) => { at = { y: e.clientY, t: performance.now(), id: e.pointerId }; try { b.setPointerCapture(e.pointerId); } catch { /* палец уже ушёл: толчка не будет, нажатие останется */ } });
  b.addEventListener('pointercancel', () => { at = null; });
  b.addEventListener('pointerup', (e) => {
    const a = at;
    at = null;
    if (!a || a.id !== e.pointerId) return;
    const up = a.y - e.clientY;
    if (up < 26) return;
    const v = up / Math.max(16, performance.now() - a.t);
    // нажатия после такого толчка браузер может прислать ещё раз: оно уже сделано
    b.addEventListener('click', (ev) => { ev.stopImmediatePropagation(); ev.preventDefault(); }, { capture: true, once: true });
    go(Math.min(1, 0.35 + v * 0.45));
  });
}

/**
 * Низ карточки с броском.
 * @param {any} ctx
 * @param {{cmds: () => any[], fire: () => void, all?: {n: string, fire: () => void}, word?: (rolls: any[]) => string, adv?: {get: () => number, set: (v: number) => void}, mark?: () => Element | null, say?: string, by?: () => string[]}} o
 *   cmds — команды до броска включительно (последняя бросает); fire — сделать это по-настоящему;
 *   say — что уйдёт, словами (голосовому помощнику); all — второй способ того же броска (все лучи вместе); by — что дало режим, когда умений у броска не ищут (существо)
 * @returns {{zone: HTMLElement, row: HTMLElement, draw: () => boolean}} draw — пересчитать; false: здесь бросать нечего
 */
export function throwCard(ctx, o) {
  const zone = el('section', 'tray-zone r2-zone r3-pre ft-new');
  zone.setAttribute('aria-label', 'Что решают до броска');
  const row = el('div', 'r3-row');
  /** @type {any[]} выбранные усиления */
  let on = [];
  const mode = (/** @type {number} */ v, /** @type {any} */ x) => {
    if (x?.drop?.length) on = on.filter((it) => !x.drop.includes(it.key));
    for (const id of x?.end || []) ctx.stay('сменили режим, бросок впереди', () => ctx.play({ t: 'act.end', id }));
    if (o.adv) o.adv.set(v); else setMode(ctx, v);
    draw();
  };
  const go = (/** @type {number} */ k, fire = o.fire) => ctx.throwFrom(zone, on, k, fire);
  const draw = () => {
    const p = ctx.peek(o.cmds(), on);
    if (p.no) return false;
    const rolls = (p.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && e.dice?.length);
    if (!rolls.length) return false;
    /** @type {any} */
    let m = null;
    try { m = p.spec ? boostModel(ctx.rules, p.spec) : null; } catch { m = null; }
    if (m) {
      // кубики, которые выбирают по выпавшему, до броска не предлагаем
      if (m.items) m.items = m.items.filter((/** @type {any} */ x) => !x.pick);
      m.after = [];
      m.afterInfo = [];
      drawBoost(zone, m, {
        apply: (it) => { on = [...on, it]; const old = on; if (!draw()) { on = old.slice(0, -1); draw(); return 'Сейчас так бросить нельзя'; } return undefined; },
        drop: (key) => { on = on.filter((it) => it.key !== key); draw(); },
        mode,
        again: draw,
      });
      // подписи, которым не хватило места, плитка убирает целиком; место известно, когда карточка уже на экране
      if (!zone.isConnected) requestAnimationFrame(() => wholeWords(zone));
    }
    // бросок призванного: умения героя к нему не идут, но слово мастера про помеху и преимущество действует так же
    const bare = !m && rolls.some((/** @type {any} */ e) => D20.has(e.kind) && !e.fate);
    if (bare) zone.replaceChildren(el('p', 'tb-mode-l', 'Мастер сказал'), advSwitch({ on: rolls[0].adv || 0, by: rolls[0].adv ? o.by?.() || [] : [] }, (v) => mode(v, null)));
    zone.hidden = !m && !bare;
    const f = formula(rolls);
    const b = deedBtn('', () => go(0), 'use-btn');
    // у луча первой строкой дело, второй что полетит; у прочих бросков всё одной строкой
    if (o.word) dressThrow(b, `Бросить ${o.word(rolls)}`, f.t);
    else dressThrow(b, `${f.do} ${f.dmg ? 'урон ' : ''}${f.t}`, f.sub);
    flick(b, go);
    const mk = o.mark?.();
    if (mk) { const s = el('span', 'use-btn-mark'); s.setAttribute('aria-hidden', 'true'); s.append(mk); b.append(s); }
    if (o.say) b.setAttribute('aria-label', `${b.querySelector('.use-btn-t')?.textContent || ''}: ${o.say}`);
    row.replaceChildren(b);
    if (o.all) { const all = o.all; row.append(softBtn(all.n, () => go(0, all.fire), 'r3-all')); }
    return true;
  };
  return { zone, row, draw };
}

/**
 * Кнопка дела: летит кубик — бросок с карточки («Бросить 1к10 + 5»), не летит — обычная «Использовать».
 * @param {any} ctx @param {() => any} cmd команда дела @param {() => void} go сделать его
 * @param {{label?: string, mark?: () => Element | null, spent?: boolean, say?: string}} [o] знаки цены и подпись обычной кнопки
 * @returns {HTMLElement[]}
 */
export function throwOrUse(ctx, cmd, go, o = {}) {
  const T = throwCard(ctx, { cmds: () => [cmd()], fire: go, mark: o.mark, say: o.say });
  return T.draw() ? [T.zone, T.row] : [useBtn(go, { ...o, mark: o.mark?.() || null })];
}
