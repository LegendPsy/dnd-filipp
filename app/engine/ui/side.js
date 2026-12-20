// Левая шторка листа (Алексей 2026-12-12): свайп вправо на любом окне — все броски сразу, одним нажатием
// (инициатива, проверки, спасброски, навыки) и умения, которые меняют броски. Свайп влево (или нажатие мимо) закрывает.
// Сам жест общий для обеих шторок: engine/ui/swipe.js.
// Языков-ручек нет: шторка выезжает из корешка дневника, её правый край — тот же кожаный корешок.
// В облике зверя это шторка облика: числа зверя из ядра (sheet.form), бросок идёт как у зверя; за себя — выйти из облика.

import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, ABILITY_OF, roman } from './words.js';
import { el, btn, modeRow, rerollOffer, diceText, armedRolls } from './tabs/parts.js';
import { rollInfo } from '../core/rolls.js';
import { inspReroll } from '../core/derive.js';
import { onMeEff } from '../core/onme.js';
import { explainTap } from './roll-explain.js';
import { AFTER_ROLL } from '../core/offers.js';
import { castWays } from '../core/gather.js';
import { formNow } from './form.js';
import { abilityTexts, skillTexts, ROLLS_FOOT } from '../../texts/ru/rolls.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { hasDesc } from './desc.js';
import { askNeed, concAsk, rollAt } from './tabs/fight.js';
import { tileOf, tileEl } from './tile.js';
import { markPlace } from './place.js';

/** Мягкие переносы в длинных словах: в узкой кнопке «Проница-тельность» встаёт в две строки, а не вылезает. */
const SOFT = {
  Проницательность: 'Проница\u00ADтельность', Внимательность: 'Внима\u00ADтельность', Телосложение: 'Тело\u00ADсложение',
  Запугивание: 'Запуги\u00ADвание', Выступление: 'Высту\u00ADпление', Акробатика: 'Акроба\u00ADтика', Спасбросок: 'Спас\u00ADбросок',
  Скрытность: 'Скрыт\u00ADность', Интеллект: 'Интел\u00ADлект', Харизма: 'Хариз\u00ADма', животными: 'живот\u00ADными',
};
/** @param {string} s */
const soft = (s) => s.split(' ').map((w) => /** @type {Record<string,string>} */ (SOFT)[w] || w).join(' ');

/** Свои броски, к которым умение можно применить после броска (чужие броски — «Подчинение удачи» — в шторке не к месту). */
const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'check', 'save'];
const WHEN_TEXT = /** @type {Record<string, string>} */ ({
  'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
  check: 'к проверке', save: 'к спасброску',
});
/** Изменения, которые меняют к20 своих проверок и спасбросков: преимущество, «не ниже», прибавка, ещё к20, знамение (атаки — на «Бою»). */
const NOW_MOD = /^(adv\.(d20|check|save|skill|init|death)|roll\.min\.|luck\.|fate\.|(save|check|skill)\.(all|str|dex|con|int|wis|cha|[a-z-]+)$|(save|check|skill)\.(prof|exp|or)\.[a-z-]+$|ab\.(str|dex|con|int|wis|cha)(\.min)?$|init$)/;
const NOT_NOW = /^(save|check|skill)\.(half|fail)/;

/** Все изменения эффекта, вместе с вариантами на выбор (Усиление характеристики: у каждого варианта свои). @param {any} eff */
export const effMods = (eff) => /** @type {any[]} */ ([...(eff?.mods || []), ...(eff?.pick || []).flatMap((/** @type {any} */ p) => p.mods || [])]);

/**
 * Помогает ли эффект своему броску к20 проверки или спасброска (минусы — Порча, Проклятие — не помогают;
 * эффект на чужих — eff.them, на цель атаки — eff.hit/eff.foe — не свой).
 * Один признак на шторку, лоток и проверку полноты (tests/core/boost-audit.test.js).
 * @param {any} eff
 */
export function helpsOwnRoll(eff) {
  if (!eff || eff.them || eff.hit || eff.foe) return false;
  return effMods(eff).some((m) => typeof m.k === 'string' && NOW_MOD.test(m.k) && !NOT_NOW.test(m.k) && !String(m.v ?? '').trim().startsWith('-'));
}

/**
 * Что заклинание делает с самим заклинателем: его eff, а если он записан «для того, на кого наложили»
 * (Бесследное передвижение: +10 к Скрытности в поле on) — тот эффект; ядро (derive) берёт его так же.
 * @param {any} rec
 */
export function ownEff(rec) {
  return rec?.eff || (rec?.on?.eff ? onMeEff(rec) : undefined);
}

/** Способ, которым заклинание накладывается на себя по нажатию: сначала бесплатное, потом ячейка (самая дешёвая), договор, за единицы. @param {import('../core/gather.js').CastWay[]} ways */
const selfWay = (ways) => {
  const rank = /** @type {Record<string, number>} */ ({ free: 0, res: 1, slot: 2, pact: 3, alt: 4 });
  return ways.filter((w) => w.ok && w.via in rank).sort((a, b) => rank[a.via] - rank[b.via])[0];
};

/**
 * @typedef {{id: string, n: string, when: string, left?: number, max?: number, now: boolean, item: boolean, res?: string,
 *   kind: 'act'|'spell'|'portent', spell?: string, lvl?: number, cmd?: any, nums?: number[], conc?: boolean, on?: boolean, lack?: string,
 *   cost?: string, free?: string}} RollAct  cost — цена хода (рамка плитки), free — запас бесплатного раза заклинания
 */

/**
 * Всё, что герой может применить к своим броскам (тред «Включать усиления бросков одним нажатием», 2026-12-15).
 * Раньше сюда попадали только умения и вещи с готовым эффектом; заклинания и умения со своей механикой (Знамение)
 * не собирались вовсе — их не было в шторке. Теперь три источника:
 * • умения и вещи: эффект помогает броску (helpsOwnRoll) — now, нажатие включает; Знамение — числом;
 * • заклинания, которые герой может наложить сейчас (sheet.spells), с таким эффектом — now, нажатие накладывает на себя;
 * • «после броска» (переброс, кость, ещё к20, провал стал успехом) — само предложит себя под броском.
 * Умение вещи подписано именем вещи («Зелье героизма»), а не действием («Выпить»).
 * @param {any} rules @param {any} sheet @param {any} [hero] герой (числа знамений, что уже действует)
 * @returns {RollAct[]}
 */
export function rollActs(rules, sheet, hero) {
  /** @type {RollAct[]} */
  const out = [];
  const st = hero?.state || {};
  const on = new Set((st.act || []).map((/** @type {any} */ a) => a.id));
  for (const a of sheet.acts || []) {
    const def = rules.acts?.get?.(a.id)?.a;
    // auto — само, без нажатия; special — многодневное (изучить книгу): это не усиление броска
    if (!def || def.cost === 'auto' || def.cost === 'special') continue;
    // запас — свой (a.res) или тот, которым платит умение (Везунчик: pay очко удачи); раньше брался только свой, и у Везунчика запаса не было видно
    const resId = a.res || /** @type {any[]} */ (def.pay || a.pay || []).find((p) => p?.res)?.res || a.id;
    const res = sheet.res?.[resId];
    const item = a.src?.kind === 'item';
    const n = (item ? a.src.n : def.n) || def.n || a.src?.n || a.id;
    const base = { id: a.id, n, left: res?.left, max: res?.max, item, res: res ? resId : undefined, cost: def.cost };
    // Знамение школы Прорицания: своё число вместо к20 следующего броска
    if (def.hook === 'portent' && a.id === 'portent-self') {
      out.push({ ...base, kind: 'portent', when: 'к броску', now: true, nums: [...(st.dice?.portent || [])] });
      continue;
    }
    // умение, которое накладывает заклинание (Теневые искусства монаха: Бесследное передвижение), помогает броску его эффектом
    const nowMod = helpsOwnRoll(def.eff) || (!!def.spell && helpsOwnRoll(ownEff(rules.spells?.get?.(def.spell))));
    const when = /** @type {string[]} */ ([]).concat(def.when ?? []).find((w) => ROLL_WHEN.includes(w));
    const after = !!when && (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook));
    if (!(nowMod && !when) && !after) continue;
    out.push({ ...base, kind: 'act', when: when ? WHEN_TEXT[when] : 'к броску', now: nowMod && !when, cmd: { t: 'use', act: a.id } });
  }
  // заклинания, которые можно наложить сейчас и которые помогают своему броску (Указание, Благословение, Ускорение…)
  const seen = new Set();
  for (const sp of sheet.spells || []) {
    if (seen.has(sp.id)) continue;
    const rec = rules.spells?.get?.(sp.id);
    if (!rec || !helpsOwnRoll(ownEff(rec))) continue;
    // «только на других» (Охраняющая связь: +1 к спасброскам получает тот, кого связали, а не заклинатель) — своему броску не помогает
    if (rec.tgt?.self === false) continue;
    seen.add(sp.id);
    // чем накладывается — из общего списка способов ядра (castWays), как на «Бое» и в правой шторке
    const way = selfWay(castWays(sheet, rules, rec.id));
    /** @type {any} */
    const cmd = way ? { ...way.cmd, opts: { self: true } } : { t: 'cast', spell: rec.id, opts: { self: true } };
    const free = way?.via === 'res' ? way : undefined;
    const lack = rec.lvl && !way ? 'нет ячеек' : undefined;
    out.push({ id: 'spell:' + rec.id, n: rec.n, kind: 'spell', spell: rec.id, lvl: rec.lvl, when: 'к броску', now: true, item: false, cmd, conc: !!(rec.eff?.conc || rec.conc), on: on.has(rec.id), lack, cost: rec.time, free: free?.res });
  }
  // уже действует и помогает броскам, а кнопки нет: зелье выпито (вещи в сумке больше нет), заклинание наложил союзник
  for (const a of st.act || []) {
    if (a.left === 'roll' || out.some((x) => x.id === a.id || x.spell === a.id)) continue;
    const spell = a.src === 'spell' || (a.src === 'other' && a.spell) ? rules.spells?.get?.(a.spell || a.id) : undefined;
    const r = spell ? undefined : rules.acts?.get?.(a.id);
    const eff = spell ? spell.eff : r?.a?.eff;
    if (!helpsOwnRoll(eff)) continue;
    const n = spell?.n || (r?.owner?.kind === 'item' ? rules.items?.get?.(r.owner.id)?.n : r?.a?.n) || a.id;
    out.push({ id: a.id, n, kind: spell ? 'spell' : 'act', spell: spell?.id, when: 'к броску', now: true, item: r?.owner?.kind === 'item', on: true });
  }
  return out;
}

/** Цена заклинания по нажатию: заговор, бесплатный раз или ячейка (самая дешёвая), концентрация. @param {RollAct} a */
function spellPrice(a) {
  const c = a.cmd || {};
  const what = !a.lvl ? 'заговор' : c.via === 'res' ? 'бесплатно' : c.slot ? `ячейка ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][c.slot]}` : '';
  return [what, a.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
}

/**
 * Цена заклинания для плитки: круг уже виден римской цифрой у имени, поэтому ячейка пишется, только если по нажатию
 * уйдёт ячейка выше круга; бесплатный раз — запас знаками у имени. Остаётся то, чего у имени нет: концентрация.
 * @param {RollAct} a
 */
function spellCost(a) {
  const c = a.cmd || {};
  const up = a.lvl && c.slot && c.slot > a.lvl ? `ячейкой ${roman(c.slot)}` : '';
  return [up, a.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
}

const AB_GEN = /** @type {Record<string, string>} */ ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
/** Что изменение делает с броском — словами. @param {any} m */
function modWords(m) {
  const k = String(m.k);
  const ab = (/** @type {string} */ x) => AB_GEN[x] ? ` ${AB_GEN[x]}` : '';
  const v = String(m.v ?? '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к');
  let r;
  if ((r = /^adv\.(d20|check|save|skill|init|death)[.-]?(.*)$/.exec(k))) {
    const what = { d20: 'следующий бросок к20', check: 'проверки', save: 'спасброски', skill: 'проверки навыка', init: 'инициативу', death: 'спасброски от смерти' }[r[1]];
    return `преимущество на ${what}${ab(r[2])}`;
  }
  if (/^luck\./.test(k)) return 'ещё один к20, берётся наибольший';
  if (/^fate\./.test(k)) return 'к20 заменяется числом знамения';
  if (/^roll\.min\./.test(k)) return `на к20 не меньше ${m.v}`;
  if ((r = /^(save|check)\.(all|[a-z]+)$/.exec(k))) return `+${v} к ${r[1] === 'save' ? 'спасброскам' : 'проверкам'}${r[2] === 'all' ? '' : ab(r[2])}`;
  if (/^skill\./.test(k)) return `+${v} к навыку`;
  if (k === 'init') return `+${v} к инициативе`;
  if ((r = /^ab\.([a-z]+)\.min$/.exec(k))) return `${({ str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' })[r[1]] || r[1]} не меньше ${m.v}`;
  if ((r = /^ab\.([a-z]+)$/.exec(k))) return `+${m.v} к${ab(r[1])}`;
  return '';
}

/** Описание усиления одной строкой: заметка правил или слова по эффекту. @param {any} ctx @param {RollAct} a */
function boostText(ctx, a) {
  if (a.kind === 'portent') return 'Числа знамений брошены после долгого отдыха. Нажмите число: оно встанет вместо к20 вашей следующей атаки, проверки или спасброска.';
  if (!a.now) return `Применяется к уже выпавшему: ${a.when}. Появится под броском само.`;
  const rec = a.spell ? ctx.rules.spells.get(a.spell) : ctx.rules.acts?.get?.(a.id)?.a;
  const words = [...new Set(effMods(rec?.eff).filter((m) => NOW_MOD.test(String(m.k))).map(modWords).filter(Boolean))].join('; ');
  const note = a.spell ? '' : rec?.note || '';
  const price = a.kind === 'spell' ? spellPrice(a) : '';
  const main = (note || words).replace(/^./, (c) => c.toUpperCase()).replace(/([^.])$/, '$1.');
  return [main, price ? `Цена: ${price}.` : ''].filter(Boolean).join(' ');
}

/** Изменения броска словами, без повторов: общие слова для плитки (tile.js) и описания. @param {any} eff */
export const effWords = (eff) => [...new Set(effMods(eff).filter((m) => NOW_MOD.test(String(m.k))).map(modWords).filter(Boolean))];

/**
 * Подключить шторку к листу (слой; жест — swipe.js). Возвращает {open, close, get isOpen}.
 * Раскладка (Алексей 2026-12-12): всё помещается на экран без прокрутки. Наверху Инициатива и режим броска,
 * ниже шесть блоков характеристик (кнопка с названием — проверка, рядом спасбросок, под ними навыки; нечётный
 * последний навык во всю ширину блока). Усиления бросков — отдельный светящийся блок: влезает — под бросками,
 * не влезает — на второй странице той же шторки, а его шапка выглядывает снизу первой; страницы листаются
 * одним движением (прилипание прокрутки).
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {any} ctx
 */
export function mountSide(app, ctx) {
  const layer = el('div', 'side-layer');
  layer.hidden = true;
  const dim = el('div', 'side-dim');
  const panel = el('aside', 'side');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Все броски');
  const body = el('div', 'side-body');
  // итог броска и предложения умений (переброс, кость): плашка поверх верха шторки, только после броска
  const float = el('div', 'side-float');
  const result = el('div', 'side-out');
  result.setAttribute('aria-live', 'polite');
  const offer = el('div', 'rr-box side-offer');
  float.append(result, offer);
  float.addEventListener('click', (e) => {
    if (/** @type {HTMLElement} */ (e.target).closest('button')) return;
    float.classList.remove('is-on');
  });
  panel.append(body, float, el('i', 'side-spine'));
  layer.append(dim, panel);
  app.append(layer);
  // «i» блока (Алексей 2026-12-13): шторка описаний листа поверх левой шторки, оттуда же можно бросить.
  // Шторка та же, что у листа (ctx.drawer): пока левая шторка открыта, она поднимается над ней (.is-side-open)
  const info = {
    /** @param {import('./drawer.js').DrawerSpec} spec */
    show(spec) {
      ctx.drawer.show({ ...spec, cls: 'side-info-sheet' });
    },
    hide() { ctx.drawer.hide(); },
  };

  let open = false;
  const clearOut = () => { result.replaceChildren(); offer.replaceChildren(); float.classList.remove('is-on'); };
  /** В шторке что-то бросили: лист под ней (вдохновение, ресурсы) перерисуется после закрытия. */
  let played = false;
  const close = () => {
    if (!open) return;
    open = false;
    if (played) { played = false; ctx.redraw(); }
    const tall = app.querySelector(':scope > .drawer-layer .side-info-sheet');
    if (tall) info.hide();
    app.classList.remove('is-side-open');
    layer.classList.remove('is-open');
    setTimeout(() => { if (!open && !peeked) { layer.hidden = true; body.replaceChildren(); clearOut(); } }, 260);
  };
  /** Палец ведёт закрытую шторку (swipe.js): содержимое готово, слой виден, шторка ещё за краем. */
  let peeked = false;
  const prep = () => {
    if (open || peeked) return;
    peeked = true;
    clearOut();
    draw();
    layer.hidden = false;
    layout();
    document.fonts?.ready.then(() => { if (peeked) layout(); });
  };
  const unprep = () => {
    if (!peeked || open) return;
    peeked = false;
    layer.hidden = true; body.replaceChildren(); clearOut();
  };
  const show = () => {
    if (peeked) {
      // уже выглядывает за пальцем: только сменить состояние в этом же кадре, переход идёт от места пальца
      peeked = false;
      open = true;
      app.classList.add('is-side-open');
      layer.classList.add('is-open');
      return;
    }
    clearOut();
    draw();
    layer.hidden = false;
    open = true;
    app.classList.add('is-side-open');
    layout();
    document.fonts?.ready.then(() => { if (open) layout(); });
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };
  dim.addEventListener('click', close);
  addEventListener('resize', () => { if (open) layout(); });
  body.addEventListener('scroll', () => body.classList.toggle('is-p2', body.scrollTop > 40), { passive: true });

  /**
   * Три кнопки в ряд (Алексей 2026-12-19: все броски на первом листе, кнопки под палец): название сверху, число справа внизу.
   * Длинное название переносится по слогам (мягкий перенос) и уменьшается само, но не мельче 11 точек; слова не режем.
   */
  const fit = () => {
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.side-r:not(.is-init)'))) {
      const t = /** @type {HTMLElement} */ (b.querySelector('.side-r-t'));
      t.style.fontSize = '';
      b.classList.remove('is-wide');
      const over = () => {
        const r = b.getBoundingClientRect(), n = t.getBoundingClientRect();
        return n.right > r.right - 2 || n.bottom > r.bottom - 1;
      };
      let px = parseFloat(getComputedStyle(t).fontSize);
      while (over() && px > 11) { px -= 0.5; t.style.fontSize = px + 'px'; }
      // не встало и мелким шрифтом — кнопка на две доли ряда, шрифт обычный
      if (over()) { t.style.fontSize = ''; b.classList.add('is-wide'); }
    }
  };

  /** Одна страница, если всё влезает; иначе две: усиления уезжают на вторую. */
  const layout = () => {
    const p1 = body.querySelector('.side-p1'), p2 = body.querySelector('.side-p2'), boost = body.querySelector('.side-boost');
    panel.classList.remove('is-two');
    body.classList.remove('is-p2');
    body.scrollTop = 0;
    // блоки, ушедшие на вторую страницу при прошлом замере (другой шрифт, поворот экрана), — обратно на первую
    if (p1 && p2) for (const ab of [...p2.querySelectorAll(':scope > .side-ab')]) p1.append(ab);
    if (boost && p1) p1.append(boost);
    fit();
    if (boost && p2 && body.scrollHeight > body.clientHeight + 1) {
      panel.classList.add('is-two');
      p2.append(boost);
      fit();
      // строки по 44 точки (шаг 5 доделки): блоки характеристик могут не встать на первую страницу, последние идут на вторую
      const blocks = p1 ? [...p1.querySelectorAll('.side-ab')] : [];
      while (p1 && blocks.length > 1 && p1.scrollHeight > p1.clientHeight + 1) {
        p2.insertBefore(/** @type {Element} */ (blocks.pop()), p2.firstChild);
        fit();
      }
    }
    panel.dataset.pages = panel.classList.contains('is-two') ? '2' : '1';
    panel.dataset.fit = '1';
  };

  /** Какой это бросок — чтобы найти его кнопку после перерисовки. @param {any} cmd */
  const keyOf = (cmd) => `${cmd.t}-${cmd.ab || ''}-${cmd.skill || ''}`;

  function draw() {
    const s = ctx.sheet;
    const f = formNow(ctx);
    const n = f ? f : s;
    panel.classList.toggle('is-form', !!f);
    body.replaceChildren();
    const p1 = el('div', 'side-page side-p1');
    const p2 = el('div', 'side-page side-p2');
    body.append(p1, p2);

    // в облике зверя — имя облика в верхней строке: числа и броски зверя
    /** @type {HTMLElement|null} */
    let formHead = null;
    if (f) {
      const fh = formHead = el('div', 'side-form');
      fh.append(el('i', `side-pic bst-${ctx.hero.state?.form?.id}`));
      const t = el('div', 'side-t');
      t.append(el('b', 'side-title', f.n), el('span', 'side-sub', 'броски зверя'));
      fh.append(t);
    }

    /** @param {string} name @param {any} cmd @param {HTMLElement} b */
    const roll = (name, cmd, b) => {
      const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (cmd.t === 'roll.check' || cmd.t === 'roll.save') ? { insp: true } : {};
      const armedBefore = armedRolls(ctx).map((x) => x.id).join();
      // в лотке к броску применили умение до броска — бросок прошёл заново, итог показывается той же функцией
      const shown = shownOf(name, cmd, b, armedBefore, insp);
      const res = ctx.play({ ...cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => shown(r2, false));
      shown(res, true);
    };
    /**
     * Итог броска в шторке (и после повтора из лотка).
     * @param {string} name @param {any} cmd @param {HTMLElement} b0 @param {string} armedBefore @param {any} insp
     * @returns {(res: any, first: boolean) => void}
     */
    const shownOf = (name, cmd, b0, armedBefore, insp) => (res, first) => {
      let b = b0;
      // «на следующий бросок» (Поток хаоса, Указание) ушло с этим броском: переключатель и знаки у бросков — заново
      // «Отменить бросок» в лотке: всё вернулось как до нажатия — шторка заново
      if (res.cancelled || (!res.no && armedRolls(ctx).map((x) => x.id).join() !== armedBefore)) {
        ctx.redraw();
        draw();
        layout();
        b = /** @type {HTMLElement} */ (body.querySelector(`.side-r[data-k="${keyOf(cmd)}"]`) || b);
      }
      if (!res.no) played = true;
      if (!res.no && insp.insp && first) ctx.ui.insp = false;
      if (res.cancelled && insp.insp) ctx.ui.insp = true;
      clearOut();
      for (const x of body.querySelectorAll('.is-rolled')) x.classList.remove('is-rolled');
      // «Назад» в лотке: броска не было, шторка как до нажатия — без записки, можно сразу выбрать режим и бросить снова
      if (res.back) return;
      if (res.no) { result.append(el('span', 'roll-no', res.no.n)); float.classList.add('is-on'); return; }
      const ev = res.events.find((/** @type {any} */ e) => e.t === 'roll');
      if (!ev) return;
      b.classList.add('is-rolled');
      result.append(el('span', 'side-out-n', name), rollAt(el('b', 'side-out-v', String(ev.total)), ev.id), explainTap(ctx, el('small', 'side-out-d', diceText(ev)), ev));
      if (cmd.t === 'roll.save' || cmd.t === 'roll.check') {
        const t = cmd.t === 'roll.save' ? 'fail-save' : 'fail-check';
        rerollOffer(ctx, offer, ev.id, t);
      }
      float.classList.add('is-on');
    };
    /**
     * @param {string} cls @param {string} label @param {number} v @param {any} cmd
     * @param {number} [prof] @param {string} [out] подпись итога, если не совпадает с надписью
     */
    const rb = (cls, label, v, cmd, prof, out) => {
      const b = btn('side-r ' + cls, () => roll(out || label, cmd, b));
      b.dataset.k = keyOf(cmd);
      const nm = el('span', 'side-r-n');
      if (prof !== undefined) nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
      nm.append(el('span', 'side-r-t', soft(label)));
      const val = el('b', 'side-r-v', signed(v));
      // бросок пойдёт с преимуществом, помехой или костью сам: на кнопке знак не рисуем (Алексей: «грязно»),
      // ярко горит сам переключатель режима; здесь только пометка для подсказки и проверок
      const m = autoMark(cmd);
      if (m) { b.dataset.adv = String(m.adv); if (m.why) b.title = m.why; }
      // число идёт первым: оно прижато вправо-вниз, название обтекает его (вторая строка короче на ширину числа)
      b.append(val, nm);
      return b;
    };
    /** Что ядро само добавит к броску: преимущество или помеха и прибавки костями. @param {any} cmd */
    const autoMark = (cmd) => {
      const q = cmd.t === 'roll.init' ? { kind: 'init' } : cmd.t === 'roll.save' ? { kind: 'save', ab: cmd.ab }
        : cmd.skill ? { kind: 'skill', skill: cmd.skill } : { kind: 'check', ab: cmd.ab };
      const info = rollInfo(ctx.sheet, /** @type {any} */ (q));
      const plus = info.dice.map((/** @type {any} */ d) => (String(d.f).startsWith('-') ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
      if (!info.adv && !plus.length) return null;
      const names = [...info.why.adv, ...info.why.dis, ...info.dice].map((/** @type {any} */ x) => x.src?.n || x.src?.id).filter(Boolean);
      return { adv: info.adv, text: [info.adv > 0 ? '▲' : info.adv < 0 ? '▼' : '', ...plus].filter(Boolean).join(' '), why: [...new Set(names)].join(', ') };
    };

    /** Маленькое «i»: не бросает, а открывает описание. @param {string} label @param {() => void} fn */
    const infoBtn = (label, fn) => {
      const b = btn('side-i', fn);
      b.textContent = 'i';
      b.setAttribute('aria-label', label);
      return b;
    };
    /**
     * Строка шторки описаний: название, когда нужен бросок, и число — та же кнопка, что в шторке (бросает она).
     * @param {string} n @param {string} text @param {HTMLElement} src кнопка броска в шторке
     * @param {number} [prof] @param {boolean} [main]
     */
    const infoRow = (n, text, src, prof, main) => {
      const r = el('div', 'si-row' + (main ? ' is-main' : ''));
      const nm = el('div', 'si-n');
      if (prof !== undefined) nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
      nm.append(el('span', '', n));
      const go = btn('si-go', () => { info.hide(); src.click(); });
      go.textContent = /** @type {HTMLElement} */ (src.querySelector('.side-r-v')).firstChild?.textContent || '';
      go.setAttribute('aria-label', `Бросить: ${n} ${go.textContent}`);
      r.append(nm, go);
      if (text) r.append(el('div', 'si-t', text));
      return r;
    };

    // строка наверху: Инициатива одной кнопкой и режим броска
    const init = f ? f.mod.dex + (s.init - s.mod.dex) : s.init;
    const top = el('div', 'side-top');
    const initB = rb('is-init', 'Инициатива', init, { t: 'roll.init' });
    const initW = el('span', 'side-init');
    initW.append(initB, infoBtn('Что такое инициатива', () => info.show({
      title: 'Инициатива', sub: ruleTips.init.s,
      body: (box) => {
        for (const t of ruleTips.init.f.split('\n')) box.append(el('p', 'drawer-text', t));
        box.append(infoRow('Бросить инициативу', '', initB, undefined, true));
      },
    })));
    // в облике зверя наверху имя зверя, а Инициатива встаёт в блок Ловкости на пустое место: все броски остаются на первой странице
    top.append(formHead || initW, modeRow(ctx, () => { draw(); layout(); }, { compact: true }));
    p1.append(top);

    for (const ab of ABILITIES) {
      const box = el('section', 'side-ab');
      box.dataset.ab = ab;
      const grid = el('div', 'side-grid');
      const check = f ? f.mod[ab] + ((s.checks?.[ab] ?? s.mod[ab]) - s.mod[ab]) : s.checks?.[ab] ?? s.mod[ab];
      const name = ABILITY_NAMES[ab];
      const chk = rb('is-check', name, check, { t: 'roll.check', ab }, undefined, `Проверка: ${name}`);
      chk.setAttribute('aria-label', `Проверка: ${name} ${signed(check)}`);
      chk.dataset.score = String(n.scores[ab]);
      grid.append(chk);
      const sv = rb('is-save', 'Спасбросок', n.saves[ab].v, { t: 'roll.save', ab }, n.saves[ab].prof ? 1 : 0, `Спасбросок: ${name}`);
      sv.setAttribute('aria-label', `Спасбросок: ${name} ${signed(n.saves[ab].v)}`);
      grid.append(sv);
      for (const [id, x] of Object.entries(SKILLS)) {
        if (x.ab !== ab) continue;
        const k = n.skills[id];
        const b = rb('is-skill', x.n, k.v, { t: 'roll.check', ab, skill: id }, k.prof);
        b.dataset.skill = id;
        b.setAttribute('aria-label', `${x.n} (${ABILITY_OF[ab]}) ${signed(k.v)}`);
        grid.append(b);
      }
      if (f && ab === 'dex') grid.append(initB);
      // свободное место делится между блоками по числу строк: кнопки ровно выше на любом телефоне
      const rows = Math.ceil(grid.children.length / 3);
      box.style.flexGrow = String(rows);
      box.style.maxHeight = rows * 56 + 'px';
      box.append(grid);
      const tx = abilityTexts[ab];
      box.append(infoBtn(`Что значит ${name}`, () => info.show({
        title: `${name} ${n.scores[ab]}`, sub: tx.lead,
        body: (sb) => {
          sb.append(infoRow('Проверка', tx.chk, chk, undefined, true));
          sb.append(infoRow('Спасбросок', tx.sv, sv, n.saves[ab].prof ? 1 : 0));
          for (const b of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.is-skill'))) {
            const id = /** @type {string} */ (b.dataset.skill);
            sb.append(infoRow(SKILLS[id].n, skillTexts[id], b, n.skills[id].prof));
          }
          if (f && ab === 'dex') sb.append(infoRow('Инициатива', ruleTips.init.s, initB));
          sb.append(el('p', 'si-foot', ROLLS_FOOT));
        },
      })));
      p1.append(box);
    }

    // усиления бросков: свой вид; «сейчас» — кнопкой, «после провала» — пунктиром, предложат себя сами под броском
    // Превращение и Истинный полиморф: свои умения уходят до возвращения облика
    const poly = !!f && ctx.rules.spells.get(f.via)?.form?.kind === 'poly';
    const all = poly ? [] : rollActs(ctx.rules, s, ctx.hero);
    // «после броска» с тем же запасом, что у кнопки «сейчас» (Везунчик: очко удачи и до, и после броска) — одной кнопкой
    const nowN = new Set(all.filter((a) => a.now && a.kind === 'act').map((a) => a.n));
    const acts = all.filter((a) => a.now || !nowN.has(a.n));
    if (acts.length) {
      const boost = el('section', 'side-boost');
      const hd = el('div', 'side-bh');
      const nNow = acts.filter((a) => a.now).length;
      const go = btn('side-go', () => {
        const at2 = body.classList.contains('is-p2');
        /** @type {HTMLElement} */ (body.querySelector(at2 ? '.side-p1' : '.side-p2')).scrollIntoView({ behavior: 'smooth' });
      });
      go.append(el('i', ''), el('span', 'side-go-1', 'Открыть'), el('span', 'side-go-2', 'Назад'));
      hd.append(el('b', 'side-bt', 'Усиления бросков'), el('span', 'side-bn', String(acts.length)), go);
      hd.addEventListener('click', (e) => {
        if (/** @type {HTMLElement} */ (e.target).closest('button') || !panel.classList.contains('is-two') || body.classList.contains('is-p2')) return;
        /** @type {HTMLElement} */ (body.querySelector('.side-p2')).scrollIntoView({ behavior: 'smooth' });
      });
      boost.append(hd);
      // описания отдельно (Алексей 2026-12-15: усиление включается нажатием, как бросок навыка; почитать — через «i»)
      boost.append(infoBtn('Что делают усиления бросков', () => info.show({
        title: 'Усиления бросков', sub: 'Нажатие на усиление сразу его включает. Ниже — что делает каждое; название открывает полное описание.',
        body: (sb) => {
          for (const a of acts) {
            const r = el('div', 'si-row');
            const nm = el('div', 'si-n');
            const ref = a.spell ? 'spell:' + a.spell : 'act:' + a.id;
            const t = el('span', hasDesc(ctx, ref) ? 'mk-desc' : '', a.n);
            if (hasDesc(ctx, ref)) { t.dataset.desc = ref; t.setAttribute('role', 'button'); t.tabIndex = 0; }
            nm.append(t);
            r.append(nm, el('div', 'si-t', boostText(ctx, a)));
            sb.append(r);
          }
        },
      })));
      /** Нажали: сыграть команду; нужен выбор (вариант заклинания) — кнопки выбора над шторкой. @param {any} cmd */
      const fire = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
          clearOut();
          if (r.no.need) askNeed(ctx, result, r.no, cmd, (c2) => { clearOut(); fire(c2); });
          else result.append(el('span', 'roll-no', r.no.n));
          // вопрос ушёл во всплывающее окошко — пустую плашку итога не показываем
          if (result.childElementCount) float.classList.add('is-on');
          return;
        }
        played = true;
        ctx.redraw();
        draw();
        layout();
      };
      /** Заклинание с концентрацией, а герой уже держит другое: сначала спросить. @param {any} cmd */
      const cast = (cmd) => {
        clearOut();
        // смена концентрации спрашивается всплывающим окошком
        if (concAsk(ctx, result, cmd, () => { clearOut(); fire(cmd); })) return;
        fire(cmd);
      };
      /**
       * Усиление по нажатию сначала читается (Алексей 2026-12-18): окно с описанием и кнопкой «Включить»; закрывает «Закрыть» в шапке,
       * бросок и включение — только по кнопке. Сами броски характеристик, спасбросков и навыков по-прежнему одним нажатием.
       * @param {typeof acts[number]} a
       * @param {{ title?: string, go?: string, run?: () => void, why?: string, nums?: number[] }} [o]
       */
      const readBoost = (a, o = {}) => info.show({
        title: a.n, sub: a.when,
        body: (sb) => {
          sb.append(el('p', 'drawer-text', boostText(ctx, a)));
          const ref = a.spell ? 'spell:' + a.spell : 'act:' + a.id;
          if (hasDesc(ctx, ref)) {
            const t = el('span', 'mk-desc', 'Описание полностью');
            t.dataset.desc = ref; t.setAttribute('role', 'button'); t.tabIndex = 0;
            const p = el('p', 'drawer-text'); p.append(t);
            sb.append(p);
          }
          if (o.why) sb.append(el('p', 'si-foot', o.why));
          const row = el('div', 'si-acts');
          for (const v of o.nums || []) {
            const b = btn('si-do', () => { info.hide(); fire({ t: 'use', act: a.id, opts: { v } }); });
            b.textContent = `Поставить ${v}`;
            row.append(b);
          }
          if (o.go && o.run && !o.nums) {
            const run = o.run;
            const b = btn('si-do', () => { info.hide(); run(); });
            b.textContent = o.go;
            row.append(b);
          }
          // «Закрыть» одно, в шапке окна (Алексей 2026-12-19: второе внизу лишнее)
          if (row.childElementCount) sb.append(row);
        },
      });
      const armedIds = new Map(armedRolls(ctx).map((x) => [x.id, x]));
      /**
       * Плитка усиления — общая плитка приложения (tile.js): содержание (имя, круг, запас, подпись, рамка цены хода)
       * то же, что на «Бое» и в правой шторке. Своё у шторки только состояние («включено · отменить») и добавка после подписи.
       * @param {typeof acts[number]} a @param {string} cls класс состояния @param {() => void} tap
       * @param {{state?: string, note?: string}} [w]
       */
      const card = (a, cls, tap, w = {}) => {
        const rec = a.kind === 'spell' && a.spell ? ctx.rules.spells.get(a.spell) : null;
        const act = rec ? null : (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === a.id);
        const o = { cls: 'side-act' + (cls ? ' ' + cls : ''), lit: true, ...w };
        /** @type {import('./tile.js').Tile} */
        const t = rec ? tileOf(ctx, { kind: 'spell', rec, cost: a.cost || '' })
          : act ? tileOf(ctx, { kind: 'act', act, cost: a.cost || '' })
            // уже действует, а кнопки у героя нет (зелье выпито, наложил союзник): имя и состояние
            : { kind: 'act', id: a.id, n: a.n, lvl: 0, cost: a.cost || '', gist: '', res: null, spent: false };
        // бесплатный раз заклинания — запасом у имени
        if (rec && a.free && ctx.sheet.res?.[a.free]) t.res = { id: a.free, r: ctx.sheet.res[a.free] };
        const b = tileEl(t, tap, o);
        b.dataset.act = a.id;
        return b;
      };
      /** @param {string} title @param {typeof acts} list */
      const group = (title, list, place) => {
        if (!list.length) return;
        const g = markPlace(el('div', 'side-pills side-cards'), place);
        for (const a of list) {
          const rr = a.res ? ctx.sheet.res?.[a.res] : null;
          const spent = !!rr && !rr.left;
          const armedAct = a.now && a.kind !== 'spell' ? (ctx.hero.state?.act || []).find((/** @type {any} */ x) => x.id === a.id && x.left === 'roll') : null;
          if (armedAct || (a.now && armedIds.has(a.id))) {
            // включено на следующий бросок: нажатие отменяет, использование (очко, число знамения) возвращается
            const v = armedAct?.opts?.v;
            const b = card(a, 'is-armed', () => readBoost(a, { go: 'Отключить', run: () => fire({ t: 'act.end', id: a.id }) }),
              { state: v !== undefined ? `к20 = ${v} · отменить` : 'включено · отменить' });
            b.setAttribute('aria-pressed', 'true');
            g.append(b);
          } else if (a.kind === 'portent') {
            // Знамение: числа видны на плитке; нажатие — окно, там каждое число своей кнопкой
            g.append(card(a, 'is-nums', () => readBoost(a, { nums: a.nums || [] }), { state: a.nums?.length ? `числа: ${a.nums.join(' · ')}` : 'числа будут после долгого отдыха' }));
          } else if (a.now && (a.on || (a.kind === 'act' && (ctx.hero.state?.act || []).some((/** @type {any} */ x) => x.id === a.id)))) {
            // уже действует (выпито зелье, наложено заклинание): видно, что работает; нажатие — описание
            g.append(card(a, 'is-on', () => readBoost(a), { state: 'действует' }));
          } else if (a.now) {
            const note = a.kind === 'spell' ? a.lack || spellCost(a) : '';
            const b = card(a, '', () => readBoost(a, { go: 'Включить', run: () => (a.kind === 'spell' ? cast(a.cmd) : fire(a.cmd)), why: a.lack || (a.left === 0 ? 'Запас кончился.' : '') }), { note });
            if (a.left === 0 || a.lack) b.classList.add('is-empty', 'is-spent');
            g.append(b);
          } else {
            // применяется только к уже выпавшему: нажатие говорит, что сделать (бросить), оно само появится под броском
            const b = card(a, 'is-info', () => readBoost(a), spent ? {} : { state: a.when });
            if (spent) b.classList.add('is-spent');
            g.append(b);
          }
        }
        boost.append(el('div', 'side-lab', title), g);
      };
      group('Умения', acts.filter((a) => a.now && !a.item && a.kind !== 'spell'), 'side.acts');
      group('Заклинания на себя', acts.filter((a) => a.kind === 'spell'), 'side.spells');
      group('Предметы', acts.filter((a) => a.now && a.item), 'side.items');
      group('Сами предложат себя после броска', acts.filter((a) => !a.now), 'side.later');
      boost.dataset.now = String(nNow);
      p1.append(boost);
    }
  }

  return { open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep };
}
