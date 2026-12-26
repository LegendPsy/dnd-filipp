// Шапка листа (Алексей 2026-12-13): одинаковая наверху каждой вкладки — «Персонаж», «Отыгрыш», «Бой», «Предметы»,
// «Экипировка», «Партия»; на «Призванных» та же деталь показывает само существо (Алексей 2026-12-23). Портрет с кнопками по углам (шестерёнка «Настройки» слева сверху, «?» справа
// сверху, отмена слева снизу, щит класса доспеха справа снизу — Алексей 2026-12-14), имя, под хитами «14 уровень» (на «Персонаже» перед ним знак нового уровня, место выбрал Алексей 2026-12-24) и хиты одной большой кнопкой: крупное сердце и полоса,
// нажатие на сердце или полосу открывает «Ранили · Вылечили · Временные». Шапка одна и та же на всех вкладках
// (вкладка даёт только свою справку «?»); своё вкладка рисует ниже. В облике зверя на месте портрета зверь, хиты и класс доспеха его,
// свой портрет маленьким медальоном рядом со своими хитами под полосой (угол портрета занят «?»).

import { signed } from '../words.js';
import { el, btn, say, heroPic, fitLabels } from './parts.js';
import { undoBtn, hpSheet } from './fight.js';
import { formNow, formMark, formInfo, leftText } from '../form.js';
import { acSheet } from './ac.js';
import { gearIcon } from '../magic.js';
import { whoEditSheet } from '../who-edit.js';
import { rollWay, setRollWay } from '../roll-way.js';
import { diceWay, setDiceWay } from '../dice-way.js';
import { sideWay, setSideWay } from '../side-way.js';
import { currentSkin, setSkin } from '../skin.js';
import { warmPics } from '../../body/gl/pics.js';
import { beingGlyph } from '../being-signs.js';
import { levelPlus } from '../level-sign.js';
import { softBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { partHead } from '../heads.js';
import { facePic, pickRow } from '../rows.js';
import { wide, byScreen } from '../wide-mode.js';
import { wardHeart } from './ward.js';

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
  const gear = btn('ft-ic ft-gear', () => settingsSheet(ctx));
  gear.setAttribute('aria-label', 'Настройки');
  gear.append(gearIcon());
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
  // имя целиком между портретом и сердцем, строка под полосой целиком: не влезают — чуть уменьшаются
  const heart = () => (/** @type {HTMLElement | null} */ (right.querySelector('.hp-seal'))?.offsetWidth || 0) + (top.classList.contains('has-ward') ? 50 : 0);
  fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - heart() - 6);
  fitLabels(right, '.ch-sub', '--sub-fit', () => right.clientWidth - heart() * .55);
  return top;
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
    const pic = el('div', 'ch-pic sm2-pic');
    const face = el('i', 'sm2-face');
    face.innerHTML = beingGlyph(form.id, type);
    pic.append(face);
    // свои хиты: они ждут под обликом, и лишний урон перейдёт на них
    const hint = el('span', 'hp-hint is-me');
    const me = heroPic(ctx);
    me.classList.add('ft-me');
    me.setAttribute('aria-hidden', 'true');
    hint.append(me, `свои ${s.hp.cur} / ${s.hp.max}`);
    return sheetTop(ctx, {
      cls: 'is-form', pic, n: form.n, say: `${form.n}: ваш облик, открыть «Кто я сейчас»`, onName: () => formInfo(ctx),
      sub: [name, leftText(ctx)].filter(Boolean).join(' · '),
      ac: form.ac, onAc, mark, help,
      hp: { cur: form.hp.cur, max: form.hp.max, temp: form.hp.temp, seal: type || 'beast', hint, zero: form.hp.cur <= 0,
        say: `Хиты облика ${form.hp.cur} из ${form.hp.max}, свои ${s.hp.cur} из ${s.hp.max}: ранили или вылечили`, onTap: () => hpSheet(ctx, 'hurt') },
    });
  }
  // подпись под полосой только когда есть что сказать: спасброски от смерти на нуле
  let hint = null;
  if (s.hp.cur <= 0) {
    hint = el('span', 'hp-hint');
    hint.append(deathPips(s.death), ' спасбросок от смерти');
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
 * Нажатие на сердце или полосу — окно хитов. На нуле у героя — ромбы спасбросков от смерти (hint).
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
  bar.append(fill, hv);
  if (hp.zero) b.classList.add('is-zero');
  // сердце справа, полоса уходит под его середину (Алексей 2026-12-13: сердце справа и выше, рядом с именем)
  const line = el('div', 'hp-line');
  line.append(bar, hpSeal(hp, hp.seal));
  b.append(line);
  if (hp.hint) b.append(hp.hint);
  return b;
}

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

/**
 * Где сохранён герой и как перенести его на другой телефон (шаг 4 доделки, 2026-12-18).
 * @typedef {Object} SaveInfo
 * @property {string} id                 код героя (он же ключ на сервере)
 * @property {() => string} link         ссылка, которая открывает героя на другом телефоне
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'refused' | 'none'}} status
 * @property {() => Promise<void>} flush отправить на сервер сейчас
 */

/** Код героя группами по четыре знака: так его легче прочитать и набрать. @param {string} id */
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');

/** Что сказать о сохранении. @param {'same' | 'waiting' | 'refused' | 'none'} st @param {boolean} [phone] false — на устройстве кончилось место */
export function saveWords(st, phone = true) {
  if (!phone) return 'На этом устройстве кончилось место, последние шаги держатся, только пока открыт лист. Не закрывайте его и удалите ненужных героев на главной с другой вкладки.';
  if (st === 'same') return 'Сохранено на сервере. Герой не потеряется, даже если с телефоном или компьютером что-то случится.';
  if (st === 'waiting') return 'Сохранено на этом устройстве. На сервер уйдёт само, как только появится интернет.';
  if (st === 'refused') return 'Сохранено на этом устройстве, но сервер последнюю запись не принял. Герой цел: не удаляйте приложение, закройте его и откройте снова, чтобы взять свежую версию.';
  return 'Этот герой хранится только на этом устройстве, на сервер он не уходит.';
}

/**
 * Шторка «Настройки» (шестерёнка на портрете, Алексей 2026-12-14): где сохранён герой и перенос на другой телефон
 * (ссылка и код), «Имя и портрет» (поменять после создания), «Выйти в начальное меню» — на главную, где «Создать героя» и список героев.
 * @param {any} ctx
 */
export function settingsSheet(ctx) {
  ctx.drawer.show({
    title: 'Настройки',
    body: (/** @type {HTMLElement} */ box) => {
      const who = ctx.hero.who || {};
      const hero = pickRow(who.name || 'Герой', 'имя и портрет', () => whoEditSheet(ctx), { go: true, pic: facePic(who.portrait, who.name || ''), cls: 'set-who' });
      box.append(hero);
      box.append(skinBlock(), rollBlock(), diceBlock(), sideBlock());
      if (ctx.setCoins && !wide()) box.append(tabsBlock(ctx));
      /** @type {SaveInfo | undefined} */
      const save = ctx.save;
      if (save) box.append(saveBlock(save));
      box.append(softBtn('Выйти в начальное меню', () => ctx.home(), 'set-home'));
    },
  });
}

/**
 * Выбор в «Настройках»: заголовок, половинки и строка о том, что значит выбранное. Помнит устройство.
 * @template T
 * @param {string} cls @param {string} title @param {[T, string, string][]} opts значение, слово, что значит
 * @param {() => T} now @param {(v: T) => void} set
 */
function setBlock(cls, title, opts, now, set) {
  const wrap = el('div', cls);
  const hint = el('p', 'set-say');
  const paint = () => { hint.textContent = (opts.find((o) => o[0] === now()) || opts[0])[2]; };
  const sw = modeSwitch(opts.map(([v, n]) => ({ v, n })), now(), (v) => { set(v); paint(); }, { label: title, hide: true, key: cls });
  paint();
  wrap.append(partHead(title, { s: true }), sw, hint);
  return wrap;
}

/**
 * Как бросается кубик (Алексей 2026-12-23: «в двух вариантах, чтобы в настройках был выбор для игроков:
 * с возможностью бросить кубик самому и без возможности»). Выбор помнит устройство (engine/ui/roll-way.js).
 */
const rollBlock = () => setBlock('set-roll', 'Бросок кубика', /** @type {[import('../roll-way.js').RollWay, string, string][]} */ ([
  ['auto', 'Сразу результат', 'Нажали «Бросить»: кубик вылетает и падает сам.'],
  ['self', 'Бросаю сам', 'Нажали «Бросить»: кубик ложится в руку, смахните его сами.'],
]), rollWay, setRollWay);

/** Как кубики уходят после броска (Алексей 2026-12-25: «пускай оба будут, оба классные»; engine/ui/dice-way.js). */
const diceBlock = () => setBlock('set-dice', 'Кубики после броска', /** @type {[import('../dice-way.js').DiceWay, string, string][]} */ ([
  ['fade', 'Растворяются', 'Закрыли окно броска: оно быстро тает вместе с кубиками.'],
  ['run', 'Разбегаются', 'Закрыли окно броска: кубики раскатываются в разные стороны.'],
]), diceWay, setDiceWay);

/** Вид приложения (Алексей 2026-12-26: «вариант, который можно выбрать в настройках»): обложка, окна те же (engine/ui/skin.js). */
const skinBlock = () => setBlock('set-skin', 'Вид приложения', /** @type {[import('../skin.js').Skin, string, string][]} */ ([
  ['cut', 'Огранка', 'Тёмное стекло, а щит, сердце, монеты и кнопки как камни в золотой оправе.'],
  ['glass', 'Стекло', 'Прежний вид: тёмное стекло и тонкие линии.'],
]), currentSkin, (v) => { setSkin(v); warmPics(); });

/**
 * Порядок бросков в левой шторке (Алексей 2026-12-23: «люди разделятся, кому удобнее искать… выбор, как расположить,
 * должен быть в настройках»).  Выбор помнит устройство (engine/ui/side-way.js).
 */
const sideBlock = () => setBlock('set-side', byScreen('Порядок бросков в левой шторке', 'Порядок бросков'), /** @type {[import('../side-way.js').SideWay, string, string][]} */ ([
  ['kinds', 'По видам', 'Сначала характеристики, потом спасброски, потом навыки.'],
  ['blocks', 'Блоками', 'У каждой характеристики свой блок с её навыками.'],
]), sideWay, setSideWay);

/**
 * Вид нижних вкладок (Алексей 2026-12-20: «кто как хочет»): монетки — «Персонаж» и «Предметы» двусторонние, второе
 * нажатие переворачивает на «Отыгрыш» и «Экипировку»; или все вкладки сразу видны внизу. Помнит устройство.
 * @param {any} ctx
 */
const tabsBlock = (ctx) => setBlock('set-tabs', 'Вкладки внизу', /** @type {[boolean, string, string][]} */ ([
  [true, 'Монетками', 'Второе нажатие переворачивает «Персонаж» на «Отыгрыш», «Предметы» на «Экипировку».'],
  [false, 'Все сразу', 'Каждый раздел своей вкладкой.'],
]), () => !!ctx.coins, (v) => ctx.setCoins(v));

/** Блок «Сохранение» и «Перенос на другой телефон». @param {SaveInfo} save */
function saveBlock(save) {
  const wrap = el('div', 'set-save');
  const line = el('p', 'set-status');
  const paint = () => {
    const { server: st, phone } = save.status();
    line.dataset.st = phone ? st : 'waiting';
    line.replaceChildren(el('i', 'set-dot'), el('span', '', saveWords(st, phone)));
  };
  paint();
  wrap.append(partHead('Сохранение', { s: true }), line);
  const st = save.status().server;
  // ждёт сети: пробуем отправить сейчас и сразу пишем, что вышло
  if (st === 'waiting' || st === 'refused') save.flush().catch(() => {}).finally(() => { if (line.isConnected) paint(); });
  if (st === 'none') return wrap;

  // перенос свёрнут: нужен редко, а места в «Настройках» занимает много (решение Алексея 2026-12-19)
  const fold = document.createElement('details');
  fold.className = 'set-fold';
  fold.append(el('summary', 'set-fold-t', 'Перенос на другой телефон'));
  const body = el('div', 'set-fold-body');
  fold.append(body);
  wrap.append(fold);
  say(body, 'Откройте эту ссылку на другом телефоне, и герой появится там со всем, что с ним было. Нужен интернет.');
  const link = save.link();
  const share = softBtn('Отправить ссылку на героя', async () => {
    const nav = /** @type {any} */ (globalThis.navigator);
    if (nav?.share) {
      try {
        await nav.share({ title: 'Герой', url: link });
        return;
      } catch (e) {
        if (/** @type {any} */ (e)?.name === 'AbortError') return; // передумали отправлять
      }
    }
    done(share, await copy(link), 'Ссылка скопирована', 'Скопируйте ссылку ниже');
  }, 'set-share');
  const url = el('div', 'set-link', link);
  body.append(share, url);

  say(body, 'Или наберите код героя на главной другого телефона: «Открыть героя по ссылке или коду».');
  const code = el('div', 'set-code', codeGroups(save.id));
  code.setAttribute('aria-label', 'Код героя');
  const cp = softBtn('Скопировать код', async () => done(cp, await copy(save.id), 'Код скопирован', 'Перепишите код выше'), 'set-copy');
  body.append(code, cp);
  say(body, 'Играйте за раз с одного телефона. Если меняли героя на двух сразу, останется тот, где играли, а другой вариант сохранится на сервере, и его можно вернуть.');
  return wrap;
}

/** Скопировать текст. @param {string} t @returns {Promise<boolean>} */
async function copy(t) {
  try {
    await globalThis.navigator.clipboard.writeText(t);
    return true;
  } catch {
    return false;
  }
}

/** Ответ на нажатие прямо на кнопке (без всплывающих уведомлений), до закрытия шторки. @param {HTMLElement} b @param {boolean} ok @param {string} yes @param {string} no */
function done(b, ok, yes, no) {
  b.textContent = ok ? yes : no;
}

/** Общая справка шапки: что где на портрете. @param {any} ctx */
function topHelp(ctx) {
  ctx.drawer.show({
    title: 'Шапка героя', sub: 'справка',
    body: (box) => {
      say(box, 'Шапка одинаковая на каждой вкладке.');
      say(box, 'Сердце с полосой — ваши хиты. Нажмите на сердце или на полосу, чтобы записать урон, лечение или временные хиты. Лист сам проверит концентрацию и спасброски от смерти.');
      say(box, `Щит на углу портрета — класс доспеха ${ctx.sheet.ac}. Нажмите, чтобы узнать, из чего он сложен и что у вас может его поднять: заклинания, укрытие, щит, умения.`);
      say(box, 'Шестерёнка на левом верхнем углу открывает настройки: там видно, сохранён ли герой на сервере, ссылка и код, чтобы открыть его на другом телефоне, смена имени и портрета и выход в начальное меню.');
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
