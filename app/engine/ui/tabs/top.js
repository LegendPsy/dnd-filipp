// Шапка героя (Алексей 2026-12-13): одинаковая наверху каждой вкладки — «Персонаж», «Отыгрыш», «Бой», «Предметы»,
// «Призванные», «Экипировка», «Партия». Портрет с кнопками по углам (шестерёнка «Настройки» слева сверху, «?» справа
// сверху, отмена слева снизу, щит класса доспеха справа снизу — Алексей 2026-12-14), имя со строкой «уровень · раса · класс» и хиты одной большой кнопкой: крупное сердце и полоса,
// нажатие на сердце или полосу открывает «Ранили · Вылечили · Временные». Шапка одна и та же на всех вкладках
// (вкладка даёт только свою справку «?»); своё вкладка рисует ниже. В облике зверя на месте портрета зверь, хиты и класс доспеха его,
// свой портрет маленьким медальоном рядом со своими хитами под полосой (угол портрета занят «?»).

import { signed } from '../words.js';
import { el, btn, say, heroPic, fitLabels } from './parts.js';
import { undoBtn, hpSheet } from './fight.js';
import { formNow } from '../form.js';
import { acSheet } from './ac.js';
import { gearIcon } from '../magic.js';
import { whoEditSheet } from '../who-edit.js';
import { uiVer, setUiVer, isV2, onUiVer } from '../ver.js';
import { rollWay, setRollWay } from '../roll-way.js';
import { sideWay, setSideWay } from '../side-way.js';

/** Из чего сложен класс доспеха. @param {any} s */
export function acWhy(s) {
  const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
  return (s.acParts || []).map((/** @type {any} */ p) => `${/** @type {any} */ (what)[p.what] || p.n || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}

/**
 * Шапка героя.
 * @param {any} ctx
 * @param {{ help?: () => void }} [o] help — справка вкладки по «?» (нет — общая справка шапки)
 */
export function heroTop(ctx, o = {}) {
  const s = ctx.sheet;
  const form = formNow(ctx);
  const top = el('div', 'hero-top ch-top');
  if (form) top.classList.add('is-form');

  // портрет (в облике — зверь; свой портрет медальоном у своих хитов под полосой)
  let pic;
  if (form) {
    pic = el('div', `ch-pic ft-beast bst-${ctx.hero.state?.form?.id || ''}`);
    pic.append(el('span', 'ch-mono ft-beast-l', (form.n || '?').charAt(0).toUpperCase()));
  } else pic = heroPic(ctx);
  const help = btn('ft-ic ft-help', () => (o.help ? o.help() : topHelp(ctx)));
  help.setAttribute('aria-label', 'Справка');
  help.append(el('b', '', '?'));
  // шестерёнка «Настройки» слева сверху (Алексей 2026-12-14): шторка настроек
  const gear = btn('ft-ic ft-gear', () => settingsSheet(ctx));
  gear.setAttribute('aria-label', 'Настройки');
  gear.append(gearIcon());
  pic.append(acTile(ctx, form), undoBtn(ctx), help, gear);

  const right = el('div', 'ch-right');
  const who = btn('ch-who who', () => ctx.grow());
  who.setAttribute('aria-label', `${ctx.hero.who?.name || 'Герой'}, ${s.lvl} уровень: открыть «Уровень»`);
  who.append(el('div', 'ch-name who-name', ctx.hero.who?.name || 'Герой'));
  // строка «уровень · раса · класс» мелко под полосой хитов (Алексей 2026-12-13), нажатие — тоже «Уровень»
  const sub = btn('ch-subb', () => ctx.grow());
  sub.append(whoLine(ctx));
  right.append(who, hpPlate(ctx, form), sub);
  top.append(pic, right);
  // имя целиком между портретом и сердцем, строка героя целиком под полосой: не влезают — чуть уменьшаются
  const heart = () => /** @type {HTMLElement | null} */ (right.querySelector('.hp-seal'))?.offsetWidth || 0;
  fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - heart() - 6);
  fitLabels(right, '.ch-sub', '--sub-fit', () => right.clientWidth - heart() * .55);
  return top;
}

/** Щит класса доспеха на правом нижнем углу портрета (в облике — зверя). @param {any} ctx @param {any} form */
function acTile(ctx, form) {
  const s = ctx.sheet;
  const v = form ? form.ac : s.ac;
  // нажатие — окно «Класс доспеха»: откуда число и всё, что может его поднять (Алексей 2026-12-13)
  const ac = btn('tile vit-ac', () => acSheet(ctx));
  ac.setAttribute('aria-label', `Класс доспеха ${v}`);
  const acv = el('span', 'tile-v');
  acv.append(el('b', '', `${v}`));
  ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
  return ac;
}

/**
 * Хиты одной кнопкой (выбор Алексея 2026-12-13, вариант А, затем правка): тонкая полоса с числом, крупное сердце справа
 * выше полосы, рядом с именем; правый край полосы спрятан под серединой сердца.
 * Нажатие на сердце или полосу — окно хитов. На нуле — ромбы спасбросков от смерти.
 * @param {any} ctx @param {any} form
 */
function hpPlate(ctx, form) {
  const s = ctx.sheet;
  const hp = form ? form.hp : s.hp;
  const b = btn('tile vit-hp', () => hpSheet(ctx, hp.cur > 0 ? 'hurt' : 'death'));
  b.setAttribute('aria-label', `${form ? 'Хиты зверя' : 'Хиты'} ${hp.cur} из ${hp.max}: ранили или вылечили`);
  const bar = el('div', 'hp-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
  const hv = el('span', 'tile-v');
  hv.append(el('span', 'tile-l', form ? 'Хиты зверя' : 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
  bar.append(fill, hv);
  // подпись под полосой только когда есть что сказать: свои хиты в облике зверя, спасброски от смерти на нуле
  let hint = null;
  if (hp.cur > 0) {
    if (form) {
      // свои хиты в облике: маленький медальон своего портрета и число (раньше медальон стоял на углу портрета)
      hint = el('span', 'hp-hint is-me');
      const me = heroPic(ctx);
      me.classList.add('ft-me');
      me.setAttribute('aria-hidden', 'true');
      hint.append(me, `свои ${s.hp.cur} / ${s.hp.max}`);
    }
  }
  else {
    b.classList.add('is-zero');
    hint = el('span', 'hp-hint');
    hint.append(deathPips(s.death), ' спасбросок от смерти');
  }
  // сердце справа, полоса уходит под его середину (Алексей 2026-12-13: сердце справа и выше, рядом с именем)
  const line = el('div', 'hp-line');
  line.append(bar, hpSeal(hp));
  b.append(line);
  if (hint) b.append(hint);
  return b;
}

/** Ромбы спасбросков от смерти: три успеха, три провала. @param {{ok:number, fail:number}} d */
function deathPips(d) {
  const p = el('span', 'ft-death');
  for (let i = 0; i < 3; i++) { const x = el('i', 'ft-dp ft-dp-ok'); if (i < (d?.ok || 0)) x.classList.add('is-on'); p.append(x); }
  p.append(el('span', 'ft-death-gap'));
  for (let i = 0; i < 3; i++) { const x = el('i', 'ft-dp ft-dp-fail'); if (i < (d?.fail || 0)) x.classList.add('is-on'); p.append(x); }
  return p;
}

/** «5 уровень · Тифлинг · Чародей, Дикая магия»: уровень отдельным словом (его меняет «Уровень»). @param {any} ctx */
function whoLine(ctx) {
  const { hero, sheet, rules } = ctx;
  const parts = [];
  const race = rules.races?.get?.(hero.build?.race);
  if (race?.n) parts.push(race.n);
  for (const [cls] of Object.entries(sheet.levels || {})) {
    const c = rules.classes?.get?.(cls);
    const sub = rules.subclasses?.get?.(sheet.subs?.[cls]);
    parts.push([c?.n, sub?.n].filter(Boolean).join(', '));
  }
  const line = el('div', 'ch-sub who-sub');
  const form = hero.state?.form ? rules.creatures?.get?.(hero.state.form.id) : null;
  line.append(el('span', 'who-lvl', `${sheet.lvl} уровень`), ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
  return line;
}

/**
 * Где сохранён герой и как перенести его на другой телефон (шаг 4 доделки, 2026-12-18).
 * @typedef {Object} SaveInfo
 * @property {string} id                 код героя (он же ключ на сервере)
 * @property {() => string} link         ссылка, которая открывает героя на другом телефоне
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'none'}} status
 * @property {() => Promise<void>} flush отправить на сервер сейчас
 */

/** Код героя группами по четыре знака: так его легче прочитать и набрать. @param {string} id */
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');

/** Что сказать о сохранении. @param {'same' | 'waiting' | 'none'} st */
export function saveWords(st) {
  if (st === 'same') return 'Сохранено на сервере. Герой не потеряется, даже если с телефоном что-то случится.';
  if (st === 'waiting') return 'Сохранено на этом телефоне. На сервер уйдёт само, как только появится интернет.';
  return 'Этот герой хранится только на этом телефоне, на сервер он не уходит.';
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
      /** @type {SaveInfo | undefined} */
      const save = ctx.save;
      if (save) box.append(saveBlock(save));
      box.append(verBlock(ctx));
      box.append(rollBlock(), sideBlock());
      if (ctx.setCoins) box.append(tabsBlock(ctx));
      const who = btn('menu-go set-who', () => whoEditSheet(ctx));
      who.textContent = 'Имя и портрет';
      const out = btn('menu-go set-home', () => ctx.home());
      out.textContent = 'Выйти в начальное меню';
      box.append(who, out);
    },
  });
}

/**
 * Вид приложения (Алексей 2026-12-23): нынешний или «Версия 2.0». Обе версии живут рядом, нынешняя не удаляется;
 * выбор помнит устройство (engine/ui/ver.js). После выбора открытая вкладка перерисовывается сразу.
 * @param {any} ctx
 */
function verBlock(ctx) {
  const wrap = el('div', 'set-ver');
  wrap.append(el('h3', 'set-h', 'Вид приложения'));
  const row = el('div', 'set-pick');
  /** @type {[import('../ver.js').UiVer, string, string][]} */
  const opts = [
    ['1', 'Нынешний', 'Приложение выглядит и работает, как раньше.'],
    ['2', 'Версия 2.0', 'Новый вид приложения. Его части появляются по мере готовности. Вернуться к нынешнему можно здесь же в любой момент.'],
  ];
  const hint = el('p', 'set-say');
  const paint = () => {
    const v = uiVer();
    for (const b of /** @type {HTMLElement[]} */ ([...row.children])) {
      const on = b.dataset.v === v;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    hint.textContent = (opts.find((o) => o[0] === v) || opts[0])[2];
  };
  for (const [v, n] of opts) {
    const b = btn('set-btn set-pick-b set-ver-b', () => {
      if (uiVer() === v) return;
      setUiVer(v);
      ctx.redraw?.();
      // открытое окно закрылось при переключении (drawer.js): «Настройки» открываются снова, уже в выбранном виде
      settingsSheet(ctx);
    });
    b.dataset.v = v;
    b.textContent = n;
    row.append(b);
  }
  paint();
  wrap.append(row, hint);
  return wrap;
}

/**
 * Как бросается кубик в версии 2.0 (Алексей 2026-12-23: «в двух вариантах, чтобы в настройках был выбор для игроков:
 * с возможностью бросить кубик самому и без возможности»). Блок виден, пока включена «Версия 2.0»: в нынешнем виде
 * бросок идёт в лоток, как раньше. Выбор помнит устройство (engine/ui/roll-way.js).
 */
function rollBlock() {
  const wrap = el('div', 'set-roll');
  wrap.append(el('h3', 'set-h', 'Бросок кубика'));
  const row = el('div', 'set-pick');
  /** @type {[import('../roll-way.js').RollWay, string, string][]} */
  const opts = [
    ['auto', 'Сразу результат', 'Нажали бросок: кубик сам вылетает из-под пальца и падает, итог сразу на экране. Преимущество и умения применяются уже к лежащему кубику.'],
    ['self', 'Бросаю сам', 'Кубик ждёт в руке: смахните его пальцем или просто нажмите. До броска можно выбрать преимущество и умения.'],
  ];
  const hint = el('p', 'set-say');
  const paint = () => {
    const v = rollWay();
    for (const b of /** @type {HTMLElement[]} */ ([...row.children])) {
      const on = b.dataset.v === v;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    hint.textContent = (opts.find((o) => o[0] === v) || opts[0])[2];
  };
  for (const [v, n] of opts) {
    const b = btn('set-btn set-pick-b set-roll-b', () => { setRollWay(v); paint(); });
    b.dataset.v = v;
    b.textContent = n;
    row.append(b);
  }
  paint();
  wrap.append(row, hint);
  // версию переключили здесь же, в «Настройках»: блок появляется и уходит сразу
  wrap.hidden = !isV2();
  const off = onUiVer(() => {
    if (!wrap.isConnected) { off(); return; }
    wrap.hidden = !isV2();
  });
  return wrap;
}

/**
 * Порядок бросков в левой шторке 2.0 (Алексей 2026-12-23: «люди разделятся, кому удобнее искать… выбор, как расположить,
 * должен быть в настройках»). Виден, пока включена «Версия 2.0». Выбор помнит устройство (engine/ui/side-way.js).
 */
function sideBlock() {
  const wrap = el('div', 'set-side');
  wrap.append(el('h3', 'set-h', 'Порядок бросков'));
  const row = el('div', 'set-pick');
  /** @type {[import('../side-way.js').SideWay, string, string][]} */
  const opts = [
    ['kinds', 'По видам', 'Левая шторка: сначала все характеристики, потом все спасброски, потом все навыки.'],
    ['blocks', 'Блоками', 'Левая шторка: у каждой характеристики свой блок, в нём проверка, спасбросок и её навыки.'],
  ];
  const hint = el('p', 'set-say');
  const paint = () => {
    const v = sideWay();
    for (const b of /** @type {HTMLElement[]} */ ([...row.children])) {
      const on = b.dataset.v === v;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    hint.textContent = (opts.find((o) => o[0] === v) || opts[0])[2];
  };
  for (const [v, n] of opts) {
    const b = btn('set-btn set-pick-b set-side-b', () => { setSideWay(v); paint(); });
    b.dataset.v = v;
    b.textContent = n;
    row.append(b);
  }
  paint();
  wrap.append(row, hint);
  // версию переключили здесь же, в «Настройках»: блок появляется и уходит сразу
  wrap.hidden = !isV2();
  const off = onUiVer(() => {
    if (!wrap.isConnected) { off(); return; }
    wrap.hidden = !isV2();
  });
  return wrap;
}

/**
 * Вид нижних вкладок (Алексей 2026-12-20: «кто как хочет»): монетки — «Персонаж» и «Предметы» двусторонние, второе
 * нажатие переворачивает на «Отыгрыш» и «Экипировку»; или все вкладки сразу видны внизу. Помнит устройство.
 * @param {any} ctx
 */
function tabsBlock(ctx) {
  const wrap = el('div', 'set-tabs');
  wrap.append(el('h3', 'set-h', 'Вкладки внизу'));
  const row = el('div', 'set-pick');
  /** @type {[boolean, string, string][]} */
  const opts = [
    [true, 'Монетками', isV2()
      ? '«Персонаж» и «Предметы» двусторонние: за монеткой виден значок второй стороны. Нажмите ещё раз, и она перевернётся на «Отыгрыш» или «Экипировку».'
      : '«Персонаж» и «Предметы» двусторонние: нажмите ещё раз, и вкладка перевернётся на «Отыгрыш» или «Экипировку».'],
    [false, 'Все сразу', 'Каждый раздел своей вкладкой, все видны внизу.'],
  ];
  const hint = el('p', 'set-say');
  const paint = () => {
    for (const b of /** @type {HTMLElement[]} */ ([...row.children])) {
      const on = (b.dataset.v === '1') === !!ctx.coins;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    hint.textContent = (opts.find((o) => o[0] === !!ctx.coins) || opts[0])[2];
  };
  for (const [v, n] of opts) {
    const b = btn('set-btn set-pick-b', () => { ctx.setCoins(v); paint(); });
    b.dataset.v = v ? '1' : '0';
    b.textContent = n;
    row.append(b);
  }
  paint();
  wrap.append(row, hint);
  return wrap;
}

/** Блок «Сохранение» и «Перенос на другой телефон». @param {SaveInfo} save */
function saveBlock(save) {
  const wrap = el('div', 'set-save');
  const line = el('p', 'set-status');
  const paint = () => {
    const st = save.status().server;
    line.dataset.st = st;
    line.replaceChildren(el('i', 'set-dot'), el('span', '', saveWords(st)));
  };
  paint();
  wrap.append(el('h3', 'set-h', 'Сохранение'), line);
  const st = save.status().server;
  // ждёт сети: пробуем отправить сейчас и сразу пишем, что вышло
  if (st === 'waiting') save.flush().catch(() => {}).finally(() => { if (line.isConnected) paint(); });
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
  const share = btn('set-btn set-share', async () => {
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
  });
  share.textContent = 'Отправить ссылку на героя';
  const url = el('div', 'set-link', link);
  body.append(share, url);

  say(body, 'Или наберите код героя на главной другого телефона: «Открыть героя по ссылке или коду».');
  const code = el('div', 'set-code', codeGroups(save.id));
  code.setAttribute('aria-label', 'Код героя');
  const cp = btn('set-btn set-copy', async () => done(cp, await copy(save.id), 'Код скопирован', 'Перепишите код выше'));
  cp.textContent = 'Скопировать код';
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
      say(box, `Имя открывает «Уровень»: там растёт герой (сейчас ${ctx.sheet.lvl}, бонус мастерства ${signed(ctx.sheet.pb)}).`);
    },
  });
}

/**
 * Та же шапка для призванного существа (в его шторке, Алексей 2026-12-13: «у призванных тоже портрет или символ
 * существа»): знак существа со щитом класса доспеха на углу и его хиты сердцем с полосой. Имя — заголовок шторки.
 * @param {{ id: string, n: string, hp: {cur: number, max: number, temp?: number}, ac: number }} c
 * @param {() => void} onHp нажатие на сердце или полосу
 */
export function beingTop(c, onHp) {
  const top = el('div', 'hero-top ch-top is-being');
  const pic = el('div', `ch-pic ft-beast bst-${c.id}`);
  pic.append(el('span', 'ch-mono ft-beast-l', (c.n || '?').trim().charAt(0).toUpperCase()));
  const ac = el('div', 'tile vit-ac');
  ac.setAttribute('aria-label', `Класс доспеха ${c.ac}`);
  const acv = el('span', 'tile-v');
  acv.append(el('b', '', `${c.ac}`));
  ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
  pic.append(ac);
  const hp = c.hp;
  const b = btn('tile vit-hp', onHp);
  b.setAttribute('aria-label', `Хиты ${hp.cur} из ${hp.max}: ранили или вылечили`);
  const bar = el('div', 'hp-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
  const hv = el('span', 'tile-v');
  hv.append(el('span', 'tile-l', 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
  bar.append(fill, hv);
  const line = el('div', 'hp-line');
  line.append(bar, hpSeal(hp));
  b.append(line);
  const right = el('div', 'ch-right');
  right.append(b);
  top.append(pic, right);
  return top;
}

/**
 * Сердце хитов наполняется по хитам (Алексей 2026-12-18, шаг 2 доделки: было одинаковым при 10, 1 и 0): уровень
 * снизу вверх — доля хитов (--hp-fill), выше уровня сердце бледное. Ноль — пустое. @param {{cur: number, max: number}} hp
 */
function hpSeal(hp) {
  const i = el('i', 'hp-seal');
  const f = hp.max > 0 ? Math.max(0, Math.min(1, hp.cur / hp.max)) : 1;
  i.style.setProperty('--hp-fill', `${Math.round(f * 100)}%`);
  if (hp.cur <= 0) i.classList.add('is-empty');
  return i;
}
