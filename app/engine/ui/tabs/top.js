// Шапка листа (Алексей 2026-12-13): одинаковая наверху каждой вкладки — «Персонаж», «Отыгрыш», «Бой», «Предметы»,
// «Экипировка», «Партия»; на «Призванных» та же деталь показывает само существо (Алексей 2026-12-23). Портрет с кнопками по углам (шестерёнка «Настройки» слева сверху, «?» справа
// сверху, отмена слева снизу, щит класса доспеха справа снизу — Алексей 2026-12-14), имя, под хитами «14 уровень» (на «Персонаже» перед ним знак нового уровня, место выбрал Алексей 2026-12-24) и хиты одной большой кнопкой: крупное сердце и полоса,
// нажатие на сердце или полосу открывает «Ранили · Вылечили · Временные». Шапка одна и та же на всех вкладках
// (вкладка даёт только свою справку «?»); своё вкладка рисует ниже. В облике зверя на месте портрета зверь, хиты и класс доспеха его,
// свой портрет маленьким медальоном рядом со своими хитами под полосой (угол портрета занят «?»).

import { signed } from '../words.js';
import { el, btn, say, heroPic, picBox, fitLabels, keepFit } from './parts.js';
import { undoBtn, hpSheet } from './fight.js';
import { formNow, formMark, formInfo, leftText } from '../form.js';
import { acSheet } from './ac.js';
import { gearBtn } from '../gear.js';
import { settingsSheet } from '../settings.js';
import { warmPics } from '../../body/gl/pics.js';
import { beingGlyph } from '../being-signs.js';
import { levelPlus } from '../level-sign.js';
import { wardHeart } from './ward.js';
import { byScreen } from '../wide-mode.js';

/** Из чего сложен класс доспеха. @param {any} s */
export function acWhy(s) {
  const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
  return (s.acParts || []).map((/** @type {any} */ p) => `${/** @type {any} */ (what)[p.what] || p.n || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}

/**
 * Описание шапки: что в ней стоит. Шапка на всё приложение ОДНА (sheetTop): герой, облик и призванное существо — это три
 * описания для неё, а не три похожие шапки (Алексей 2026-12-23: у «Призванных» в шапке само существо).
 * @typedef {Object} TopView
 * @property {string} [cls] свой класс шапки
 * @property {HTMLElement} pic портрет (рисунок или знак); углы портрета шапка ставит сама
 * @property {string} n имя крупно
 * @property {() => void} [onName] нажатие на имя и строку под хитами (нет — строки просто читаются)
 * @property {string} [say] что откроет имя (для чтеца экрана)
 * @property {HTMLElement | string} [sub] мелкая строка под хитами
 * @property {number | null} [ac] класс доспеха на щите; null — щита нет
 * @property {() => void} [onAc]
 * @property {TopHp | null} [hp] хиты; null — ранить нельзя, вместо полосы строка noHp
 * @property {string} [noHp]
 * @property {() => void} help справка этой вкладки, её открывает «?»
 * @property {HTMLElement | null} [plus] знак нового уровня: в начале строки под хитами (место обвёл Алексей 2026-12-24)
 * @property {HTMLElement | null} [mark] малый знак рядом с именем (снять облик): место от 44 точек, рисует хозяин описания
 */
/**
 * Хиты в шапке. seal — вид существа, чьё это сердце: на нём стоит его знак ('beast' — след лапы); пусто — сердце героя.
 * @typedef {{cur: number, max: number, temp?: number, word?: string, seal?: string, say?: string, hint?: HTMLElement | null, zero?: boolean, onTap: () => void}} TopHp
 */

/**
 * Шапка листа по описанию. Одна деталь для героя, облика и призванного.
 * @param {any} ctx @param {TopView} v
 */
export function sheetTop(ctx, v) {
  const top = el('div', 'hero-top ch-top' + (v.cls ? ` ${v.cls}` : '') + (v.hp ? '' : ' no-hp') + (v.mark ? ' has-mark' : ''));
  const pic = v.pic;
  // «?»: «Обучение», первой строкой в нём справка этой вкладки; внутри урока и в пробном листе сразу справка (Алексей 2026-12-26)
  const help = btn('ft-ic ft-help', () => (ctx.learn ? ctx.learn.open(ctx, v.help) : v.help()));
  help.setAttribute('aria-label', ctx.learn ? 'Обучение и справка' : 'Справка');
  help.append(el('b', '', '?'));
  // шестерёнка «Настройки» слева сверху (Алексей 2026-12-14): шторка настроек
  const gear = gearBtn(() => settingsSheet(ctx));
  if (v.ac !== null && v.ac !== undefined) pic.append(acTile(v.ac, v.onAc || (() => {})));
  pic.append(undoBtn(ctx), help, gear);

  const right = el('div', 'ch-right');
  // имя нажимается, только когда ему есть что открыть
  const who = v.onName ? btn('ch-who who', v.onName) : el('div', 'ch-who who');
  if (v.onName) who.setAttribute('aria-label', v.say || v.n);
  who.append(el('div', 'ch-name who-name', v.n));
  right.append(who);
  if (v.hp) right.append(hpPlate(v.hp));
  else if (v.noHp) right.append(el('p', 'hp-none', v.noHp));
  if (v.sub) {
    // строка под полосой хитов (Алексей 2026-12-13): слова, нажатие на них — то же, что у имени; на «Персонаже» перед ними
    // знак нового уровня, у него своё нажатие
    const low = el('div', 'ch-low');
    const sub = v.onName ? btn('ch-subb', v.onName) : el('div', 'ch-subb');
    if (typeof v.sub === 'string') sub.append(el('div', 'ch-sub who-sub', v.sub)); else sub.append(v.sub);
    if (v.plus) low.append(v.plus);
    low.append(sub);
    right.append(low);
  }
  if (v.mark) { v.mark.classList.add('top-mark'); right.append(v.mark); }
  top.append(pic, right);
  // имя между портретом и сердцем, строка под полосой целиком: не влезают — чуть уменьшаются, а длинное имя встаёт в две строки
  const heart = () => (/** @type {HTMLElement | null} */ (right.querySelector('.hp-seal'))?.offsetWidth || 0) + (top.classList.contains('has-ward') ? 50 : 0);
  keepFit(right, '.ch-name', () => fitName(right, right.clientWidth - heart() - 8));
  fitLabels(right, '.ch-sub', '--sub-fit', () => right.clientWidth - heart() * .55);
  return top;
}

/** Имя в одну строку не мельче этого, иначе в две; в двух строках — от TWO до LEAST точек, дальше многоточие. */
const ONE = 16, TWO = 16, LEAST = 11;
/** Имя героя под своё место. @param {HTMLElement} right @param {number} room сколько места, в точках */
function fitName(right, room) {
  const n = /** @type {HTMLElement} */ (right.querySelector('.ch-name'));
  n.classList.remove('is-two', 'is-cut');
  n.style.width = '';
  right.style.removeProperty('--who-fit');
  const full = parseFloat(getComputedStyle(n).fontSize);
  const put = (/** @type {number} */ px) => right.style.setProperty('--who-fit', String(Math.floor(px / full * 1000) / 1000));
  if (n.scrollWidth <= room) return;
  const px = full * room / n.scrollWidth;
  if (px >= ONE) { put(px); return; }
  n.classList.add('is-two');
  n.style.width = `${room}px`;
  for (let p = TWO; p >= LEAST; p -= .5) {
    put(p);
    if (n.scrollWidth <= room + 1 && n.scrollHeight <= p * 2.2 + 2) return;
  }
  right.style.setProperty('--who-fit', String(LEAST / full));
  n.classList.add('is-cut');
}

/**
 * Шапка героя. В чужом теле (зверь, элементаль, дракон) наверху само это тело: его знак, имя, хиты, сердце и класс
 * доспеха; герой — мелкой строкой, свои хиты маленьким медальоном (Алексей 2026-12-23: «другой портрет, другое ХП,
 * вместо сердечка звериное сердечко»). Под сердцем — знак «снять облик», он же у обликов своего тела.
 * @param {any} ctx
 * @param {{ help?: () => void, plus?: boolean }} [o] help — справка вкладки по «?» (нет — общая справка шапки);
 *   plus — со знаком нового уровня перед «14 уровень» («Персонаж»); в облике и на 20 уровне его нет
 */
export function heroTop(ctx, o = {}) {
  const s = ctx.sheet;
  const form = formNow(ctx);
  const help = () => (o.help ? o.help() : topHelp(ctx));
  const mark = formMark(ctx);
  // окно «Класс доспеха»: откуда число и всё, что может его поднять (Алексей 2026-12-13)
  const onAc = () => acSheet(ctx);
  const name = ctx.hero.who?.name || 'Герой';
  if (form) {
    const type = ctx.rules.creatures.get(form.id)?.type || '';
    const face = el('i', 'sm2-face');
    face.innerHTML = beingGlyph(form.id, type);
    const pic = picBox(face, ' sm2-pic');
    // свои хиты: они ждут под обликом, и лишний урон перейдёт на них. Хиты и так свои (превращение 2024) — второй раз их не показываем
    const own = form.hp.own, down = own && form.hp.cur <= 0;
    const hint = own && !down ? null : el('span', own ? 'hp-hint' : 'hp-hint is-me');
    if (down) hint?.append(deathPips(s.death), ` ${ZERO_HINT[zeroState(s)]}`);
    else if (!own) {
      const me = heroPic(ctx);
      me.classList.add('ft-me');
      me.setAttribute('aria-hidden', 'true');
      hint?.append(me, `свои ${s.hp.cur} / ${s.hp.max}`);
    }
    return sheetTop(ctx, {
      cls: 'is-form', pic, n: form.n, say: `${form.n}: ваш облик, открыть «Кто я сейчас»`, onName: () => formInfo(ctx),
      sub: [name, leftText(ctx)].filter(Boolean).join(' · '),
      ac: form.ac, onAc, mark, help,
      hp: { cur: form.hp.cur, max: form.hp.max, temp: form.hp.temp, seal: type || 'beast', hint, zero: form.hp.cur <= 0,
        ...(own ? {} : { say: `Хиты облика ${form.hp.cur} из ${form.hp.max}, свои ${s.hp.cur} из ${s.hp.max}: ранили или вылечили` }), onTap: () => hpSheet(ctx, down ? 'death' : 'hurt') },
    });
  }
  // подпись под полосой только когда есть что сказать: спасброски от смерти на нуле
  let hint = null;
  if (s.hp.cur <= 0) {
    hint = el('span', 'hp-hint');
    const words = ZERO_HINT[zeroState(s)];
    // шапка на компьютере уже телефонной: длинные слова заезжали в соседнее окно
    hint.append(deathPips(s.death), ` ${byScreen(words, words, words.replace('спасбросок ', ''))}`);
  }
  return wardHeart(ctx, sheetTop(ctx, {
    pic: heroPic(ctx), n: name, say: `${name}, ${s.lvl} уровень: открыть «Путь героя»`, onName: () => ctx.grow(), sub: lvlLine(ctx),
    plus: o.plus && s.lvl < 20 ? levelPlus(ctx) : null,
    ac: s.ac, onAc, mark, help,
    hp: { cur: s.hp.cur, max: s.hp.max, temp: s.hp.temp, hint, zero: s.hp.cur <= 0, onTap: () => hpSheet(ctx, s.hp.cur > 0 ? 'hurt' : 'death') },
  }));
}

/** Щит класса доспеха на правом нижнем углу портрета. @param {number} v @param {() => void} onTap */
function acTile(v, onTap) {
  const ac = btn('tile vit-ac', onTap);
  ac.setAttribute('aria-label', `Класс доспеха ${v}`);
  const acv = el('span', 'tile-v');
  acv.append(el('b', '', `${v}`));
  ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
  return ac;
}

/**
 * Хиты одной кнопкой (выбор Алексея 2026-12-13, вариант А, затем правка): тонкая полоса с числом, крупное сердце справа
 * выше полосы, рядом с именем; правый край полосы спрятан под серединой сердца.
 * Кнопка — само сердце с запасом вокруг (Алексей 2026-12-28), полоса нажимается заодно: открывается окно хитов. На нуле у героя — ромбы спасбросков от смерти (hint).
 * @param {TopHp} hp
 */
function hpPlate(hp) {
  const word = hp.word || 'Хиты';
  const b = btn('tile vit-hp', hp.onTap);
  b.setAttribute('aria-label', hp.say || `${word} ${hp.cur} из ${hp.max}: ранили или вылечили`);
  const bar = el('div', 'hp-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
  const hv = el('span', 'tile-v');
  hv.append(el('span', 'tile-l', word), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
  bar.append(fill, el('i', 'hp-rim'), hv); // hp-rim: окантовка поверх красного (cover.css); деталью, а не ::before, чтобы её видел снимок листа для эффектов
  if (hp.zero) b.classList.add('is-zero');
  // сердце справа, полоса уходит под его середину (Алексей 2026-12-13: сердце справа и выше, рядом с именем)
  const line = el('div', 'hp-line');
  line.append(bar, hpSeal(hp, hp.seal), el('i', 'hp-tap')); // hp-tap: место для пальца вокруг сердца
  b.append(line);
  if (hp.hint) b.append(hp.hint);
  return b;
}

/**
 * Что с героем на нуле хитов. Спрашивают здесь все: шапка, окно «Хиты» и «Бой» (раньше шапка и окно смотрели только на
 * число хитов и звали погибшего бросать спасбросок).
 * @param {any} s лист @returns {'dead' | 'stable' | 'awake' | 'dying' | ''} '' — хиты есть
 */
export const zeroState = (s) => (s.death?.dead ? 'dead' : (s.hp?.cur ?? 1) > 0 ? '' : s.death?.stable ? 'stable' : s.flags?.zeroAwake ? 'awake' : 'dying');
/** Слова под полосой хитов. @type {Record<string, string>} */
const ZERO_HINT = { dead: 'герой погиб', stable: 'вы стабильны', awake: 'спасбросок от смерти', dying: 'спасбросок от смерти' };

/** Ромбы спасбросков от смерти: три успеха, три провала. @param {{ok:number, fail:number}} d */
export function deathPips(d) {
  const p = el('span', 'ft-death');
  for (let i = 0; i < 3; i++) { const x = el('i', 'ft-dp ft-dp-ok'); if (i < (d?.ok || 0)) x.classList.add('is-on'); p.append(x); }
  p.append(el('span', 'ft-death-gap'));
  for (let i = 0; i < 3; i++) { const x = el('i', 'ft-dp ft-dp-fail'); if (i < (d?.fail || 0)) x.classList.add('is-on'); p.append(x); }
  return p;
}

/** «14 уровень»: число крупно, как хиты на полосе. Раса, класс и подкласс — в «Пути героя» (Алексей 2026-12-24 вычеркнул их из шапки). @param {any} ctx */
function lvlLine(ctx) {
  const line = el('div', 'ch-sub who-sub');
  const t = el('span', 'who-lvl');
  t.append(el('b', '', `${ctx.sheet.lvl}`), ' уровень');
  line.append(t);
  return line;
}

/** Общая справка шапки: что где на портрете. @param {any} ctx */
function topHelp(ctx) {
  ctx.drawer.show({
    title: 'Шапка героя', sub: 'справка',
    body: (box) => {
      say(box, 'Шапка одинаковая на каждой вкладке.');
      say(box, 'Сердце с полосой — ваши хиты. Нажмите на сердце или на полосу, чтобы записать урон, лечение или временные хиты. Лист сам проверит концентрацию и спасброски от смерти.');
      say(box, `Щит на углу портрета — класс доспеха ${ctx.sheet.ac}. Нажмите, чтобы узнать, из чего он сложен и что у вас может его поднять: заклинания, укрытие, щит, умения.`);
      say(box, 'Шестерёнка на левом верхнем углу открывает настройки. Там ваш герой (имя, портрет, сохранение, другой телефон), оформление (как выглядит весь лист), кубики и вид листа. Внизу выход в начальное меню.');
      say(box, 'Стрелка «↶» на левом нижнем углу одним нажатием возвращает последний шаг. Выпавшее на кубиках не отменяется: кубик честный.');
      say(box, `Имя и уровень открывают «Путь героя»: раса, класс и что дал каждый уровень (сейчас ${ctx.sheet.lvl}, бонус мастерства ${signed(ctx.sheet.pb)}). Золотой плюс рядом с уровнем на «Персонаже» берёт следующий.`);
    },
  });
}

/**
 * Сердце хитов наполняется по хитам (Алексей 2026-12-18, шаг 2 доделки: было одинаковым при 10, 1 и 0): уровень
 * снизу вверх — доля хитов (--hp-fill), выше уровня сердце бледное. Ноль — пустое.
 * У облика и призванного — то же сердце со знаком их вида (у зверя след лапы): по нему видно, что ранят не героя.
 * @param {{cur: number, max: number}} hp @param {string} [kind] вид существа
 */
export function hpSeal(hp, kind) {
  const i = el('i', 'hp-seal');
  const f = hp.max > 0 ? Math.max(0, Math.min(1, hp.cur / hp.max)) : 1;
  i.style.setProperty('--hp-fill', `${Math.round(f * 100)}%`);
  if (hp.cur <= 0) i.classList.add('is-empty');
  // сердце облика или призванного: у зверя след лапы, у прочих знак их вида
  if (kind) { i.classList.add('is-beast'); i.innerHTML = beingGlyph('', kind); }
  return i;
}
