// Общие детали вкладок листа: элементы, шторка с бросками, текст с разметкой важного.
import { el, btn } from '../dom.js';
import { markInto, markText } from '../marks.js';
import { signed } from '../words.js';
import { offers, fixOf, AFTER_ROLL } from '../../core/offers.js';
import { tipRow } from '../tips.js';
import { descLink, descSheet, actRef, nameTag } from '../desc.js';
import { actRec } from '../../core/ctx.js';
import { inspReroll } from '../../core/derive.js';
import { rollInfo } from '../../core/rolls.js';
import { sayLine } from '../remind.js';
import { explainTap } from '../roll-explain.js';
import { advSwitch } from '../kit.js';
import { deedBtn, linkBtn } from '../buttons.js';
import { tagEl, rollRow, numTop } from '../nums.js';
import { tile, wayTile } from '../tile.js';
import { tray, settle } from '../picks.js';

export { el, btn };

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
  const b = deedBtn('', onTap, 'use-btn');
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
    box.append(links ? nameTag(v) : tagEl(v));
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

/** @type {Record<number, string>} */
const MODE_HOW = { [-1]: 'помеха. Летят два кубика, считается меньший', 1: 'преимущество. Летят два кубика, считается больший' };
/** О каком броске спросить ядро. @param {any} cmd */
const askOf = (cmd) => ({ kind: cmd.t === 'roll.init' ? 'init' : cmd.t === 'roll.save' ? 'save' : cmd.skill ? 'skill' : 'check', ab: cmd.ab, skill: cmd.skill, tool: cmd.tool });

/**
 * Почему кубиков будет два: «Отравленный: помеха. Летят два кубика, считается меньший». Имя нажимается. Раньше окно
 * писало только «с помехой» под названием, и было непонятно, что это и откуда (Алексей 2027-01-02).
 * @param {any} ctx @param {HTMLElement} box @param {any[]} rows броски окна
 */
function modeWhy(ctx, box, rows) {
  box.replaceChildren();
  const hand = ctx.adv;
  /** Одна строка на исход: причин бывает несколько, а кубиков всё равно два. @type {Map<string, {src: any[], rows: string[]}>} */
  const by = new Map();
  for (const r of rows) {
    const i = rollInfo(ctx.sheet, /** @type {any} */ (askOf(r.cmd)));
    const mine = [{ src: { n: 'Ваш выбор', kind: 'over' } }];
    const dis = [...i.why.dis, ...(hand < 0 ? mine : [])], adv = [...(i.why.noadv?.length ? [] : i.why.adv), ...(hand > 0 ? mine : [])];
    const both = dis.length && adv.length;
    for (const [list, v] of /** @type {[any[], string][]} */ ([[dis, both ? 'помеха' : MODE_HOW[-1]], [adv, both ? 'преимущество. Вместе с помехой они гасят друг друга: летит один кубик' : MODE_HOW[1]]])) {
      const e = by.get(v) || { src: [], rows: [] };
      for (const x of list) if (x.src && !e.src.some((y) => y.n === x.src.n)) e.src.push(x.src);
      if (list.length) by.set(v, { ...e, rows: [...e.rows, r.n] });
    }
  }
  for (const [v, e] of by) box.append(sayLine(ctx, 'mode', e.src, (e.rows.length < rows.length ? e.rows.join(', ') + ', ' : '') + v));
}

/**
 * Шторка с бросками: нажал строку — ядро бросает к20 в текущем режиме, итог виден в самой строке.
 * @param {import('../sheet.js').SheetCtx} ctx
 * @param {{title: string, sub?: string, tile?: any, from?: string, text?: string, rows: any[], foot?: string, mode?: boolean, more?: (box: HTMLElement) => void}} spec
 *   tile, from — сама плитка числа и откуда оно (nums.js numTop); mode — режим броска строкой в шторке; more — что ещё показать под бросками
 */
export function rollSheet(ctx, spec) {
  const subOf = () => {
    const mode = [ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) ? 'с вдохновением' : ''].filter(Boolean).join(', ');
    return [spec.sub, mode].filter(Boolean).join(' · ');
  };
  ctx.drawer.show({
    title: spec.title, sub: subOf(),
    body: (box) => {
      // режим, выбранный рукой, действует на один бросок: бросок прошёл (или отменён) — слова в шапке окна те, что сейчас
      const why = el('div', '');
      const subFix = () => {
        modeWhy(ctx, why, spec.rows);
        const head = /** @type {HTMLElement|null} */ (box.closest('.drawer')?.querySelector('.drawer-sub'));
        if (!head) return;
        head.textContent = subOf();
        head.hidden = !head.textContent;
      };
      if (spec.mode) box.append(modeRow(ctx, () => rollSheet(ctx, spec)));
      if (spec.tile) box.append(numTop(spec.tile, spec.from || ''));
      if (spec.text) say(box, spec.text);
      modeWhy(ctx, why, spec.rows);
      box.append(why);
      const list = el('div', 'rolls');
      for (const r of spec.rows) {
        const { b, out } = rollRow(r.n, signed(r.v), () => {
          // вдохновение по книге (включено в шторке «Вдохновение»): преимущество на проверку или спасбросок, вдохновение уходит
          const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (r.cmd.t === 'roll.check' || r.cmd.t === 'roll.save') ? { insp: true } : {};
          // в лотке к броску применили умение до броска — бросок прошёл заново: итог в строке тот же
          const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => { subFix(); shown(r2); });
          if (!res.no && insp.insp) { ctx.ui.insp = false; ctx.redraw(); }
          subFix();
          shown(res);
        }, { prof: r.prof });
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
  const row = tray('roll.after');
  for (const o of offers(ctx.hero, { t, roll }, ctx.rules).list) {
    // кость, которую тратите сами (Вдохновение барда, Указание): прибавить к этому броску, пока мастер не объявил итог
    if (o.kind === 'spend' && o.can) {
      const neg = String(o.roll).startsWith('-');
      const b = wayTile(o.n, neg ? `вычесть ${rollWord(String(o.roll).slice(1))}` : `прибавить ${rollWord(o.roll)}`, () => {
        const r = ctx.play(o.cmd);
        if (r.no) { b.replaceWith(el('p', 'roll-no', r.no.n)); return; }
        const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
        ctx.redraw();
        b.replaceWith(el('p', 'gr-note', `${o.n}: теперь ${e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : ''}.`));
      }, 'rr-go rr-spend');
      row.append(b);
      continue;
    }
    // кость не помогла (Пси-усиленная сноровка): по правилам она не тратится
    if (o.kind === 'back') {
      const b = wayTile(o.n, 'проверка всё равно не удалась', () => {
        const r = ctx.play(o.cmd);
        ctx.redraw();
        b.replaceWith(el('p', 'gr-note', r.no ? r.no.n : 'Кость вернулась.'));
      }, 'rr-go');
      row.append(b);
      continue;
    }
    const fix = fixOf(ctx.rules, o);
    if (!fix || !o.can) continue;
    const { hook, to } = fix;
    const re = hook === 'reroll-fail';
    if (!re && !(AFTER_ROLL.has(hook) && o.cmd?.opts?.roll === roll)) continue;
    const act = (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === o.id);
    // сколько прибавить, называет игрок («Сохранить лицо»: по 1 за союзника): каждое число — своя кнопка
    for (const v of hook === 'add-to-roll' && o.need?.field === 'n' ? /** @type {number[]} */ (o.need.from) : [undefined]) {
      const what = re ? 'провалили? перебросить'
        : hook === 'lucky' ? 'ещё к20, берётся больший'
          : hook === 'roll-pass' ? 'провалили? считать успехом'
            : hook === 'roll-twenty' ? (to ? `на к20 считать ${to}` : 'провалили? на к20 считать 20')
              : `прибавить ${v ?? rollWord(o.roll)}`;
      const go = () => {
        const r = ctx.play(re ? (o.kind === 'spell' ? o.cmd : { t: 'reroll', roll, via: o.id }) : v === undefined ? o.cmd : { ...o.cmd, opts: { ...o.cmd?.opts, n: v } });
        if (r.no) { b.replaceWith(el('p', 'roll-no', r.no.n)); return; }
        const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
        ctx.redraw();
        const now = e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : '';
        b.replaceWith(el('p', 'gr-note', re ? `${o.n}: новый бросок ${now}. Берётся он, даже если хуже.` : `${o.n}: теперь ${now}.`));
      };
      // та же плитка умения, что на «Бое» и в окне броска: на ней видно и цену
      /** @type {HTMLElement} */
      const b = act ? tile(ctx, { kind: 'act', act }, go, { cls: 'rr-go', state: what })
        : o.kind === 'spell' ? tile(ctx, { kind: 'spell', rec: fix, sp: (ctx.sheet.spells || []).find((/** @type {any} */ x) => x.id === o.id) }, go, { cls: 'rr-go', state: what })
          : wayTile(o.n, what, go, 'rr-go');
      row.append(b);
    }
  }
  if (row.children.length) box.append(settle(row));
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
 * scrollIntoView, пока шторка ещё за нижним краем, прокручивал весь лист, и он так и оставался сдвинутым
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
  return keepFit(box, sel, () => {
    box.style.removeProperty(name);
    let k = 1;
    for (const n of /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll(sel))) {
      // с запасом в 2 точки на округление
      const r = room(n) - 2;
      if (n.scrollWidth > r) k = Math.min(k, r / n.scrollWidth);
    }
    if (k < 1) box.style.setProperty(name, String(Math.floor(k * 100) / 100));
  });
}

/**
 * Подгонка размера под место: сразу, с настоящим шрифтом, при повороте экрана — и пока набор стоит на экране.
 * @param {HTMLElement} box набор @param {string} sel подписи внутри (по первой грузится шрифт) @param {() => void} make сама подгонка
 * @returns {() => void} пересчитать заново
 */
export function keepFit(box, sel, make) {
  const fit = () => {
    if (!box.isConnected) { removeEventListener('resize', fit); document.fonts?.removeEventListener?.('loadingdone', fit); return; }
    make();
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
    // Знамение: число выбрано заранее и встанет вместо к20 само
    const what = a.id === 'portent-self' && a.opts?.v !== undefined ? `${a.opts.v} вместо кубика на попадание, проверку или спасбросок` : dice ? `${sign} к следующему: ${roll(k)}` : `${adv > 0 ? 'преимущество' : 'помеха'} на ${roll(k) === 'бросок к20' ? 'следующий бросок' : `следующ${roll(k) === 'атаку' ? 'ую атаку' : roll(k) === 'спасбросок' ? 'ий спасбросок' : 'ую проверку'}`}`;
    // имя умения: у действия его может не быть — тогда имя умения-хозяина из листа (Поток хаоса)
    const view = (ctx.sheet?.acts || []).find((/** @type {any} */ x) => x.id === a.id);
    out.push({ id: a.id, n: rec.n || view?.n || view?.src?.n || a.id, adv, what, own: a.src !== 'other', ref: actRef(ctx, a) });
  }
  return out;
}

/**
 * Выбрать режим броска. Своё «преимущество на следующий бросок» включено, а выбран другой режим — передумал:
 * снять его (использование возвращается).
 * @param {any} ctx @param {number} v @param {'side'} [from] выбрано в левой шторке, а не в карточке
 */
export function setMode(ctx, v, from) {
  const armed = armedRolls(ctx);
  const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
  if (auto > 0 && v < 1) {
    let did = false;
    for (const a of armed.filter((x) => x.own && x.adv > 0)) did = !ctx.stay('сменили режим, бросок впереди', () => ctx.play({ t: 'act.end', id: a.id })).no || did;
    if (did) ctx.redraw();
  }
  ctx.setAdv(v, from);
}

/** @type {WeakMap<Element, () => HTMLElement>} как нарисовать этот ряд режима заново */
const MODE_MAKE = new WeakMap();

/**
 * Режим броска сменился сам: выбранные рукой преимущество или помеха действуют на один бросок и после него гаснут
 * (Алексей 2026-12-23); бросок отменили — режим вернулся. Ряды режима, что сейчас на экране, показывают новый.
 * Зовёт лист (sheet.js), окнам ничего делать не надо.
 * @param {ParentNode} root
 */
export function modeRefresh(root) {
  for (const w of root.querySelectorAll('.mode-wrap')) {
    const make = MODE_MAKE.get(w);
    if (make) w.replaceWith(make());
  }
}

/**
 * Режим броска героя (один на весь лист: левая шторка и окна): «Помеха | Преимущество» (kit.js advSwitch), не горит ни
 * одна — бросок обычный. Выбор рукой — на один бросок
 * этого окна: после броска режим сам гаснет, закрыли окно, не бросив, — тоже (sheet.js, advNow).
 * Преимущество или помеху от состояния, заклинания или включённого умения считает ядро: они держатся, пока действует
 * причина. Включено умение «на следующий бросок» (Поток хаоса) — «Преимущество» горит само, под словом — чьё оно;
 * второе нажатие или другая половина снимает умение, использование возвращается.
 * @param {any} ctx @param {() => void} redo перерисовать шторку после выбора
 * @param {{compact?: boolean}} [o] compact — левая шторка: без строк о костях к следующему броску (они на плитках усилений)
 */
export function modeRow(ctx, redo, o = {}) {
  const wrap = el('div', 'mode-wrap');
  const armed = armedRolls(ctx);
  const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
  // выбранный рукой режим главнее; не выбран — горит включённое умением
  const on = ctx.adv || auto;
  const by = armed.filter((a) => a.adv === on);
  wrap.append(advSwitch({ on, by: ctx.adv ? [] : by.map((a) => a.n) }, (v) => {
    // горит от чужого действия, снять его нажатием нельзя: показать, что это и откуда
    if (!v && on && !ctx.adv && !by.some((a) => a.own)) {
      const a = by.find((x) => x.ref);
      wrap.replaceWith(modeRow(ctx, redo, o));
      if (a?.ref) descSheet(ctx, a.ref);
      return;
    }
    setMode(ctx, v, o.compact ? 'side' : undefined);
    redo();
  }));
  MODE_MAKE.set(wrap, () => modeRow(ctx, redo, o));
  // кость к следующему броску (Указание) режимом не показать: своя строка, где есть место
  if (!o.compact) for (const a of armed.filter((x) => !x.adv)) {
    const line = el('div', 'mode-armed');
    line.dataset.act = a.id;
    line.append(descLink(ctx, a.n, a.ref), el('span', '', a.what));
    if (a.own) {
      line.append(linkBtn('Отменить', () => { if (!ctx.stay('сняли кость с броска, а бросок впереди', () => ctx.play({ t: 'act.end', id: a.id })).no) ctx.redraw(); redo(); }, 'mode-x'));
    }
    wrap.append(line);
  }
  return wrap;
}

/**
 * Место портрета в шапке: лицо, на нём рамка скина (.ch-frame, у «Огранки» пустая). Щит и круглые кнопки кладут следом,
 * поэтому они сверху сами, без слоёв: отдельный слой отрезал бы кнопкам невидимый запас под палец.
 * @param {Element} face @param {string} [cls]
 */
export function picBox(face, cls = '') {
  const pic = el('div', 'ch-pic' + cls);
  pic.append(face, el('i', 'ch-frame'));
  return pic;
}

/**
 * Портрет героя для шапки страницы: картинка игрока (who.portrait) или первая буква имени тушью.
 * Отдельный слой: на «Персонаже» на его угол ложится щит класса доспеха.
 * @param {any} ctx
 */
export function heroPic(ctx) {
  const face = ctx.hero.who?.portrait;
  if (face) {
    const img = /** @type {HTMLImageElement} */ (el('img', 'ch-face'));
    img.src = face;
    img.alt = '';
    return picBox(img);
  }
  return picBox(el('span', 'ch-mono', (ctx.hero.who?.name || '?').trim().charAt(0).toUpperCase()));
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

/**
 * То же там, где перед длинным словом стоит короткое («Держу: Благословение»): слово, которому хватает своей строки, уходит на
 * неё целиком, а по слогу рвётся, только если и на целой строке не помещается (ВП-57).
 * @param {string} text @returns {(Node | string)[]}
 */
export function softWords(text) {
  return soft(text).split(/(?<= )/).map((w) => (w.includes('\u00ad') ? el('span', 'soft-w', w) : w));
}
