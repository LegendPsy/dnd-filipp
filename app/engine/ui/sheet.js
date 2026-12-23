// Оболочка листа героя (этап C1): шапка, вкладки, шторка снизу, режим броска.
// Экран ничего не считает сам: лист даёт ядро (derive), шаги игры идут через ядро (play).
// Вкладки внизу значками на телефоне; на широком экране сверху с подписями.

import { skinClass } from './skin.js';
import { paintUiVer, isV2, onUiVer } from './ver.js';
import { wordHint } from './hint.js';
import { derive } from '../core/derive.js';
import { journal, play } from '../core/journal.js';
import { cryptoSource } from '../core/dice.js';
import { mountRefuse } from './refuse.js';
import { icon } from './icons.js';
import { createDrawer } from './drawer.js';
import { bindDesc, descSheet } from './desc.js';
import { tipSheet } from './tips.js';
import { mountSide } from './side.js';
import { mountParty } from './party.js';
import { mountSwipe } from './swipe.js';
import { mountMagic, gearIcon } from './magic.js';
import { mountMagic2 } from './magic2.js';
import { mountTray } from './tray.js';
import { mountRoll2 } from './roll2.js';
import { boostModel, rollQuery, withOn, afterItems, AFTER_EVENT } from './tray-boost.js';
import { historySheet, historyName } from './history.js';
import { enablePress } from './press.js';
import { mountCharacter } from './tabs/character.js';
import { mountCharacter2 } from './tabs/character2.js';
import { mountTalk } from './tabs/talk.js';
import { mountBag } from './tabs/bag.js';
import { mountGear } from './tabs/gear.js';
import { mountFight, toggleFight, fightTop } from './tabs/fight.js';
import { heroTop, settingsSheet } from './tabs/top.js';
import { helpTop } from './tabs/help.js';
import { mountSummon } from './tabs/summon.js';
import { mountField } from './tabs/field.js';
import { growSheet } from './grow.js';
import { fitLabels } from './tabs/parts.js';
import { mountTabOrder } from './tab-order.js';

/**
 * @typedef {Object} SheetCtx
 * @property {any} sheet      посчитанный лист (derive)
 * @property {any} hero       герой сейчас
 * @property {any} rules      собранные правила
 * @property {number} adv     режим броска: 1 преимущество, −1 помеха, 0 обычный
 * @property {(adv: number) => void} setAdv
 * @property {(cmd: any, onRedo?: (r: any) => void) => {events: any[], out: any, no?: any}} play   шаг игры через ядро;
 *   onRedo — к броску в лотке применили умение до броска, бросок прошёл заново: показать новый итог
 * @property {(list: {n: string, main?: boolean, go: () => void}[] | null) => void} trayAsk  что спросить в лотке после броска
 * @property {(roll: string, t: 'fail-save'|'fail-check'|(() => any[]), stay?: boolean) => boolean} [trayMore]  что ещё можно с броском — в лотке, пока
 *   он открыт (Везунчик, переброс…; список или вид броска); false — лоток закрыт или в нём не этот бросок
 *   (кнопки вместо «Закрыть», Алексей 2026-12-18: «Попал / Мимо» прямо в лотке); зовут сразу после play
 * @property {ReturnType<typeof createDrawer>} drawer
 * @property {() => void} redraw
 * @property {(tab: string) => void} go       открыть другую вкладку (подсказка «что сделать» ведёт туда)
 * @property {() => void} [openMagic]     открыть правую шторку «Умения и магия» (кнопка «Открыть заклинания» у отказа)
 * @property {Record<string, any>} ui         выбор экрана между перерисовками (цель боя), не герой
 * @property {any} lastCmd    последний шаг, который можно отменить (null — неизвестен или отменять нечего)
 * @property {boolean} canUndo
 * @property {() => void} grow            шторка «Уровень» (нажатие на имя)
 * @property {() => void} home           выйти в начальное меню (шторка «Настройки»)
 * @property {import('./tabs/top.js').SaveInfo} [save]  где сохранён герой, ссылка и код переноса (шторка «Настройки»)
 * @property {(pane: HTMLElement) => void} [partyTab]  нарисовать вкладку «Партия»
 * @property {boolean} [coins]  нижние вкладки монетками (Персонаж ↔ Отыгрыш, Предметы ↔ Экипировка); false — все сразу
 * @property {(on: boolean) => void} [setCoins]  выбор в «Настройках», помнит устройство
 */

/** Вкладки в порядке Алексея (2026-12-05): Персонаж, Общение, Бой, Инвентарь (с 2026-12-11 «Предметы»), Призванные, Экипировка. */
// В бою «Общение» уходит (слова Алексея 2026-12-11): calm — только вне боя, fight — только в бою.
// «Поле боя» в архиве (Алексей 2026-12-12: соратники и общее теперь в правой шторке «Партия»): archived — кнопки нет,
// код вкладки живёт; стенд открывает её с ?archive=1.
// «Призванные» (Алексей 2026-12-12): sum — вкладка видна, только пока у героя есть хоть одно призванное существо;
// последнее умерло, ушло или призыв кончился — вкладка убирается, открытая сменяется «Боем».
// top — что вкладка кладёт в общую шапку героя (tabs/top.js: портрет с кнопками по углам, имя, сердце хитов; Алексей 2026-12-13:
// «наверху всегда одинаково, всё остальное пускай меняется»): шапка одна и та же, вкладка даёт только свою справку «?»
// (Алексей 2026-12-14: «?» объясняет открытый раздел, а не шапку; тексты в tabs/help.js, у «Боя» — helpSheet в fight.js). Нет top — шапки нет (архивное «Поле боя»).
// back — обратная сторона монетки (Алексей 2026-12-20): своей кнопки внизу у вкладки нет, она на обороте вкладки back.
// Открыт «Персонаж» — нажал его ещё раз: вкладка переворачивается, как монетка, и открывается «Отыгрыш»; так же
// «Предметы» ↔ «Экипировка». Монетка лежит той стороной, на которую упала, пока её снова не перевернут (flipTab).
/** @type {{id: string, n: string, icon: string, mount: (pane: HTMLElement, ctx: any) => void, top?: (ctx: any) => {help?: () => void}, calm?: boolean, fight?: boolean, archived?: boolean, sum?: boolean, back?: string}[]} */
export const TABS = [
  // версия 2.0 (ver.js): у «Персонажа» своя раскладка; какая из двух — решается в момент показа вкладки
  { id: 'char', n: 'Персонаж', icon: 'tab-char', mount: (pane, ctx) => (isV2() ? mountCharacter2(pane, ctx) : mountCharacter(pane, ctx)), top: helpTop('char') },
  { id: 'talk', n: 'Отыгрыш', icon: 'tab-talk', mount: mountTalk, calm: true, top: helpTop('talk'), back: 'char' },
  { id: 'fight', n: 'Бой', icon: 'tab-fight', mount: mountFight, top: fightTop },
  { id: 'field', n: 'Поле боя', icon: 'tab-field', mount: mountField, fight: true, archived: true },
  { id: 'bag', n: 'Предметы', icon: 'tab-bag', mount: mountBag, top: helpTop('bag') },
  { id: 'summon', n: 'Призванные', icon: 'tab-summon', mount: mountSummon, sum: true, top: helpTop('summon') },
  { id: 'gear', n: 'Экипировка', icon: 'tab-gear', mount: mountGear, top: helpTop('gear'), back: 'bag' },
  // «Партия» отдельной вкладкой внизу (Алексей 2026-12-13): своя команда с хитами, казна, общие запасы; видна и в бою
  { id: 'party', n: 'Партия', icon: 'tab-party', mount: (/** @type {HTMLElement} */ pane, /** @type {any} */ ctx) => ctx.partyTab(pane), top: helpTop('party') },
];

/** Ключ памяти устройства: '0' — все вкладки сразу, иначе монетки. */
export const COINS_KEY = 'tab-coins';
/** Вкладка-монетка → её обратная сторона: { char: 'talk', bag: 'gear' }. */
export const FLIPS = /** @type {Record<string, string>} */ (Object.fromEntries(TABS.filter((t) => t.back).map((t) => [t.back, t.id])));
/** На какой кнопке внизу живёт вкладка: обратная сторона — на кнопке своей монетки. @param {string} id */
export const slotOf = (id) => TABS.find((t) => t.id === id)?.back || id;

/**
 * @param {HTMLElement} root <main id="app">
 * @param {{ hero: any, rules: any, tab?: string, onStep?: (j: import('../core/journal.js').Journal) => void,
 *           onHome?: () => void, archive?: boolean, save?: import('./tabs/top.js').SaveInfo,
 *           party?: Parameters<typeof mountParty>[2], right?: string }} opts  onHome — «Выйти в начальное меню» в шторке
 *   «Настройки» (шестерёнка на портрете; в самом приложении); save — где сохранён герой и ссылка для переноса
 *   на другой телефон (блок «Перенос на другой телефон» в «Настройках»; на стенде нет);
 *   archive — показать и архивные вкладки (стенд); party — связь с партией на сервере (правая шторка)
 */
export function mountSheet(root, opts) {
  enablePress(document);
  paintUiVer(); // версия вида («Настройки» → «Вид приложения»): признак на корне страницы для CSS
  const rules = opts.rules;
  let j = journal(opts.hero);
  let adv = 0;
  let tab = TABS.some((t) => t.id === opts.tab) ? /** @type {string} */ (opts.tab) : 'char';

  root.replaceChildren();
  root.classList.add('is-sheet');
  const app = document.createElement('div');
  app.className = 'sheet ' + skinClass();

  const head = document.createElement('header');
  head.className = 'sheet-head';
  const pane = document.createElement('div');
  pane.className = 'sheet-pane';
  const bar = document.createElement('nav');
  bar.className = 'tabbar';
  bar.setAttribute('aria-label', 'Вкладки листа');
  app.append(head, pane, bar);
  root.append(app);

  const drawer = createDrawer(app);
  // окно бросков: всякий бросок через ядро (шторка бросков, атака, урон, спасбросок…) идёт в 3D-лоток
  // «История бросков» в табличке итога лотка открывает шторку истории (ctx появится ниже)
  // Снизу лотка — что можно применить к этому броску, пока кубик в руке (tray-boost.js); применить = бросок заново
  // от героя до броска, с умением (redoRoll)
  /** Как назвать бросок в заголовке «Броска на листе»: «Проверка: Атлетика», «Секира: попадание», «Секира: урон». @param {any} e */
  const rollTitle = (e) => {
    const base = historyName(ctx, e);
    if (base.includes(':') || !e.of) return base;
    const n = (sheet.attacks || []).find((/** @type {any} */ a) => a.uid === e.of || a.with === e.of)?.n;
    if (!n) return base;
    return e.kind === 'attack' ? `${n}: попадание` : e.kind === 'dmg' ? `${n}: урон` : `${base}: ${n}`;
  };
  /** @type {NonNullable<Parameters<typeof mountTray>[1]>} */
  const rollOpts = {
    history: () => historySheet(ctx),
    back: () => backRoll(),
    // окно закрыто после броска: бросок окончательный, кубики до «Назад» больше не нужны
    done: () => { memo = null; },
    boost: {
      model: (spec) => boostModel(rules, spec), apply: (spec, change) => redoRoll(spec, change),
      // «Можно ещё к этому броску» (кубики легли, лоток открыт): шаг ядра; итог лоток пересчитает сам (again)
      // это новый кубик (переброс, Везунчик): он летит заново, кубики до «Назад» здесь не при чём
      play: (cmd) => {
        noMemo = true;
        let r;
        try {
          r = ctx.play(cmd);
        } finally {
          noMemo = false;
        }
        if (!r.no) draw();
        return r;
      },
    },
  };
  const tray = mountTray(app, rollOpts);
  // Версия 2.0 («Настройки» → «Вид приложения»): вместо лотка бросок идёт прямо на лист (roll2.js). Обе подачи живут
  // рядом; какую открыть, решается в момент броска, а начатый бросок доигрывается там, где начат. Новая подача
  // создаётся при первом своём броске: пока игрок в версии 1, от неё в листе нет ничего.
  /** @type {ReturnType<typeof mountRoll2> | null} */
  let roll2 = null;
  const rollWin = () => {
    if (roll2?.isOpen) return roll2;
    if (tray.isOpen || !isV2()) return tray;
    roll2 ||= mountRoll2(app, {
      ...rollOpts, rules, name: rollTitle,
      // третье слово — кубики уже лежат на листе: они остаются теми же числами (redoRoll)
      boost: { .../** @type {NonNullable<typeof rollOpts.boost>} */ (rollOpts.boost), apply: (spec, change, kept) => redoRoll(spec, change, kept) },
    });
    return roll2;
  };

  /** @type {Record<string, HTMLButtonElement>} */
  const tabBtns = {};
  /** Какой стороной лежит монетка: кнопка → вкладка на её лицевой стороне (char → 'char' или 'talk'). */
  /** @type {Record<string, string>} */
  const face = {};
  // вид нижних вкладок выбирает игрок в «Настройках» (Алексей 2026-12-20): монетки (по умолчанию) или все сразу;
  // помнит устройство, как порядок вкладок
  /** @type {any} */
  let modeKv = opts.party?.kv || null;
  if (!modeKv) { try { modeKv = globalThis.localStorage; } catch { modeKv = null; } }
  let coins = (() => { try { return modeKv?.getItem(COINS_KEY) !== '0'; } catch { return true; } })();
  /** На какой кнопке сейчас живёт вкладка. @param {string} id */
  const slot = (id) => (coins ? slotOf(id) : id);
  for (const t of TABS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab';
    b.dataset.tab = t.id;
    const lbl = document.createElement('span');
    lbl.className = 'tab-n';
    b.append(icon(t.icon, 'tab-ic'), lbl);
    if (FLIPS[t.id]) face[t.id] = slotOf(tab) === t.id ? tab : t.id;
    showFace(b, t.id);
    // уже на «Бое»: повторное нажатие включает бой, ещё одно выключает (вне боя «Начать бой» есть и в шторке монеты хода)
    // уже на монетке («Персонаж», «Предметы»): повторное нажатие переворачивает её на другую сторону
    b.addEventListener('click', () => {
      if (slot(tab) !== t.id) { tab = coins && FLIPS[t.id] ? face[t.id] : t.id; draw(); return; }
      if (t.id === 'fight') toggleFight(ctx);
      else if (coins && FLIPS[t.id]) flipTab(b, t.id);
    });
    tabBtns[t.id] = b;
    bar.append(b);
  }

  /** Нарисовать на кнопке сторону вкладки id: значок, подпись, имя для читалки. @param {HTMLButtonElement} b @param {string} id */
  function showFace(b, id) {
    const t = /** @type {typeof TABS[number]} */ (TABS.find((x) => x.id === id));
    if (b.dataset.face === id) return;
    const had = !!b.dataset.face;
    b.dataset.face = id;
    /** @type {Element} */ (b.querySelector('.tab-ic')).replaceWith(icon(t.icon, 'tab-ic'));
    /** @type {HTMLElement} */ (b.querySelector('.tab-n')).textContent = t.n;
    const other = !b.classList.contains('is-coin') ? '' : FLIPS[b.dataset.tab || ''] === id ? b.dataset.tab : FLIPS[b.dataset.tab || ''];
    const on = TABS.find((x) => x.id === other);
    if (on) /** @type {HTMLElement} */ (b.querySelector('.tab-n')).dataset.alt = on.n;
    b.setAttribute('aria-label', on ? `${t.n}. Нажмите ещё раз, чтобы перевернуть на «${on.n}»` : t.n);
    // подпись сменила длину («Предметы» → «Экипировка»): размер подписей подбирается заново
    if (had) requestAnimationFrame(() => refit());
  }

  /**
   * Перевернуть монетку (вкладку внизу) на другую сторону и открыть ту вкладку.
   * Сценарий (скилл physical-truth-effects): палец толкнул открытую вкладку — тонкая плитка на вертикальной оси.
   * Толчок подбрасывает её чуть вверх и закручивает: она поворачивается ровно, без разгона (сила дана в миг касания),
   * свет ложится на неё всё более косо — лицо темнеет, пока она не встанет ребром. Ребром она тоньше нитки: в этот
   * миг под пальцем уже другая сторона. Плитка падает обратно (вниз быстрее, чем шла вверх: тяжесть), докручивается
   * на несколько градусов по инерции, ложится и возвращается ровно — та же плитка, та же точка, другой лицевой стороной.
   * Ничего не вспыхивает и не остаётся: монетка просто лежит другой стороной. Раздел открывается в миг касания.
   * @param {HTMLButtonElement} b @param {string} slot
   */
  function flipTab(b, slot) {
    const to = face[slot] === slot ? FLIPS[slot] : slot;
    const target = TABS.find((x) => x.id === to);
    if (!target || !shownTab(target, !!j.hero.state?.turn)) {
      // «Отыгрыш» в бою спрятан (Алексей 2026-12-11): монетка приподнимается и ложится назад, слова — что сделать
      wobble(b);
      app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd: { t: 'tab' },
        no: { n: `«${target?.n}» уходит, пока идёт бой, и вернётся, когда бой закончится.`, go: 'fight.end' } } }));
      return;
    }
    face[slot] = to;
    tab = to;
    const dir = to === slot ? -1 : 1; // туда и обратно монетка крутится в разные стороны
    b.dataset.flip = '1';
    draw();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || typeof b.animate !== 'function';
    if (still) { delete b.dataset.flip; showFace(b, to); return; }
    const P = 'perspective(260px)';
    const up = b.animate([
      { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)' },
      { transform: `${P} translateY(-7px) rotateY(${90 * dir}deg)`, filter: 'brightness(.74)' },
    ], { duration: 120, easing: 'cubic-bezier(.25, .55, .55, 1)' });
    up.onfinish = () => {
      showFace(b, to);
      const down = b.animate([
        { transform: `${P} translateY(-7px) rotateY(${-90 * dir}deg)`, filter: 'brightness(.74)', offset: 0 },
        { transform: `${P} translateY(0) rotateY(${9 * dir}deg)`, filter: 'brightness(1.04)', offset: .62, easing: 'cubic-bezier(.3, 1.4, .6, 1)' },
        { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)', offset: 1 },
      ], { duration: 230, easing: 'cubic-bezier(.5, 0, .9, .6)' });
      down.onfinish = down.oncancel = () => { delete b.dataset.flip; };
    };
    up.oncancel = () => { delete b.dataset.flip; showFace(b, to); };
  }

  /** Монетку толкнули, но переворачиваться ей некуда: приподнялась на ребро чуть-чуть и легла назад. @param {HTMLButtonElement} b */
  function wobble(b) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof b.animate !== 'function') return;
    const P = 'perspective(260px)';
    b.animate([
      { transform: `${P} translateY(0) rotateY(0deg)` },
      { transform: `${P} translateY(-4px) rotateY(34deg)`, offset: .4 },
      { transform: `${P} translateY(0) rotateY(-6deg)`, offset: .8 },
      { transform: `${P} translateY(0) rotateY(0deg)` },
    ], { duration: 260, easing: 'ease-out' });
  }

  // порядок вкладок игрок меняет сам: удержал — правка, перетащил, удержал ещё раз — закрепил (tab-order.js)
  const tabOrder = mountTabOrder(app, bar, { ids: TABS.map((t) => t.id), kv: opts.party?.kv });

  // подписи вкладок одним размером: самая длинная («Призванные», «Экипировка») целиком внутри своей плитки
  const refit = fitLabels(bar, '.tab-n', '--tab-fit', (n) => {
    const t = /** @type {HTMLElement} */ (n.parentElement);
    return t.hidden ? Infinity : t.clientWidth - 4;
  });

  let sheet = derive(j.hero, rules);
  /** Команды шагов журнала (для подписи «отменить что»): идут вровень с j.past; шаги до открытия листа неизвестны. */
  /** @type {any[]} */
  let steps = [];
  /** @type {Record<string, any>} */
  const ui = {};
  /** @type {SheetCtx} */
  const ctx = {
    get sheet() { return sheet; },
    get hero() { return j.hero; },
    rules,
    get adv() { return adv; },
    drawer,
    setAdv(v) { adv = v; draw(); },
    play(cmd, onRedo) {
      const before = j;
      const stepsBefore = steps;
      const same = !!memo && !noMemo;
      const r = play(j, cmd, rules, { now: Date.now(), src: srcOf() });
      if (!r.no) {
        j = r.journal;
        if (cmd.t === 'undo') steps = steps.slice(0, -1);
        else steps = [...steps, cmd].slice(-j.past.length);
        sheet = derive(j.hero, rules);
        opts.onStep?.(j);
        party?.touch();
        magic?.refresh();
        const win = rollWin();
        if (cmd.t !== 'undo' && win.again(r.events || [])) {
          // поменялся бросок, что лежит в лотке (Везунчик, переброс, кость к итогу): лоток пересчитал итог у себя,
          // шторка под ним — тем же путём, что после применённого до броска (onRedo), чтобы под лотком ждало верное число
          if (pending) pending.after = j;
          sessAdd(r.events);
          pending?.onRedo?.({ ...r, events: (r.events || []).filter((/** @type {any} */ e) => e.t !== 'roll' || e.re) });
        } else if (cmd.t !== 'undo') {
          const kinds = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll').map((/** @type {any} */ e) => e.kind);
          const spec = rollQuery(cmd, sheet, kinds) && rolled(cmd, r.events || []) ? { cmd, base: before, steps: stepsBefore, after: j, on: [], onRedo, rolled: kinds } : null;
          pending = { base: before, steps: stepsBefore, after: j, onRedo };
          // окно бросков открывается этим броском — «Назад» вернёт лист сюда (атака, «Попал» и урон — одно окно)
          if (hasDice(r.events) && !win.isOpen) sess = { base: before, steps: stepsBefore, onRedo, rolls: new Map(), kept: [] };
          if (hasDice(r.events)) sessAdd(r.events);
          win.show(r.events || [], spec, cancelRoll, same && hasDice(r.events));
          moreByDefault(r.events || []);
        }
        app.dispatchEvent(new CustomEvent('app-played', { detail: { cmd } }));
      } else {
        // отказ ядра слышит весь лист: кто его не показал сам, за того покажет общая записка (refuse.js)
        app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd, no: r.no } }));
      }
      return r;
    },
    trayAsk: (list) => rollWin().ask(list),
    trayMore: (roll, t, stay) => rollWin().more(roll, typeof t === 'function' ? t : () => afterItems(ctx, roll, t), stay),
    redraw: () => draw(),
    go(id) { if (TABS.some((t) => t.id === id)) { tab = id; drawer.hide(); draw(); } },
    ui,
    get lastCmd() { return j.past.length && steps.length ? steps[steps.length - 1] : null; },
    get canUndo() { return j.past.length > 0; },
    grow: () => growSheet(ctx),
    // кнопка «Открыть заклинания» у отказа: правая шторка с магией (на стенде с «Партией» справа — вкладка «Бой»)
    openMagic: () => { if (opts.right === 'party') ctx.go('fight'); else magic.open(); },
    // «Выйти в начальное меню» из шторки «Настройки» (шестерёнка на портрете): в приложении копия уходит на сервер,
    // на стенде просто главная приложения
    save: opts.save,
    // вид нижних вкладок («Настройки»): монетки или все сразу
    get coins() { return coins; },
    setCoins(/** @type {boolean} */ on) {
      if (coins === on) return;
      coins = on;
      try { modeKv?.setItem(COINS_KEY, on ? '1' : '0'); } catch { /* без памяти устройства — до перезагрузки */ }
      for (const id of Object.keys(FLIPS)) face[id] = slotOf(tab) === id ? tab : id;
      draw();
      requestAnimationFrame(() => refit());
    },
    home: () => (opts.onHome ? opts.onHome() : location.assign(new URL('../../', import.meta.url).href)),
  };
  // справка по нажатию (desc.js): названия в тексте узнаются, шторка знает лист
  drawer.bind(ctx);
  bindDesc(ctx);
  // отказ ядра всегда виден: записка и рамка на том, что мешает (refuse.js)
  mountRefuse(app, ctx);
  // название или состояние вне шторки (на вкладке, в боковых шторках): описание открывается шторкой листа
  app.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc]')) : null;
    if (!t || t.closest('.drawer-layer')) return;
    // версия 2.0: слово-правило отвечает подсказкой у самого слова, название вещи — карточкой от него (hint.js)
    if (isV2() && !t.closest('.tray-layer, .card-hint') && wordHint(ctx, app, t)) return;
    if (t.dataset.tip) tipSheet(ctx, t.dataset.tip);
    else if (t.dataset.desc) descSheet(ctx, t.dataset.desc);
  });
  // левая шторка «Все броски»: свайп вправо на любом окне
  const side = mountSide(app, ctx);
  app.dataset.side = '1';
  // правая шторка «Партия»: свайп влево на любом окне
  const party = mountParty(app, ctx, opts.party);
  // вкладка «Партия» внизу рисует то же, что шторка
  ctx.partyTab = (/** @type {HTMLElement} */ pane) => party.mountTab(pane);
  // правая шторка «Умения и магия» (Алексей 2026-12-12): свайп влево; раскладку игрок выбирает шестерёнкой
  const magic1 = mountMagic(app, ctx, { kv: opts.party?.kv });
  // версия 2.0 шторки (magic2.js, выбор игрока в «Настройках»): строится при первой надобности; какая из двух
  // отвечает, решается в миг показа. Нынешняя шторка остаётся как была.
  /** @type {ReturnType<typeof mountMagic2> | null} */
  let magic2 = null;
  const magicNow = () => (isV2() ? (magic2 ||= mountMagic2(app, ctx)) : magic1);
  const magic = {
    open: () => magicNow().open(),
    close: () => { magic1.close(); magic2?.close(); },
    get isOpen() { return magic1.isOpen || !!magic2?.isOpen; },
    get panel() { return magicNow().panel; },
    get dim() { return magicNow().dim; },
    prep: () => magicNow().prep(),
    unprep: () => magicNow().unprep(),
    refresh: () => { magic1.refresh(); magic2?.refresh(); },
  };
  // переключили вид при открытой шторке: она уходит, следующая откроется уже в выбранном виде (вкладку перерисует
  // само окно «Настроек», и на «Бое» встанет или уйдёт вход «Все умения»)
  onUiVer(() => magic.close());
  mountSwipe(app, { left: side, right: opts.right === 'party' ? party : magic, drawer });

  /** Видна ли вкладка: по бою, архиву и призванным. @param {any} t @param {boolean} inFight */
  const shownTab = (t, inFight) => (!t.archived || !!opts.archive) && (inFight ? !t.calm : !t.fight)
    && (!t.sum || (j.hero.state?.sum?.length ?? 0) > 0);

  /** Какая вкладка будет открыта (до перерисовки): ушедшая из-за боя сменяется «Боем». */
  function tabNow() {
    const inFight = !!j.hero.state?.turn;
    const t = TABS.find((x) => x.id === tab);
    return t && shownTab(t, inFight) ? tab : 'fight';
  }

  let shownSet = '';
  function draw() {
    sheet = derive(j.hero, rules);
    // «Персонаж» и «Общение» рисуют свою шапку страницы (портрет, имя), общая там не нужна
    const own = ['char', 'talk', 'fight', 'field', 'summon', 'bag', 'gear', 'party'].includes(tabNow());
    if (own) head.replaceChildren();
    else {
      drawHead(head, j.hero, sheet, rules, () => growSheet(ctx));
      head.append(gearBtn());
    }
    // бой идёт — без «Общения»; призванных нет — без «Призванных»; открытая вкладка, которая ушла, сменяется «Боем»
    const inFight = !!j.hero.state?.turn;
    const shown = (/** @type {any} */ t) => shownTab(t, inFight);
    if (!shown(TABS.find((x) => x.id === tab))) tab = 'fight';
    const seen = TABS.filter(shown).map((t) => t.id).join();
    // в бою вкладка «Бой» ровно горит красным и подписана «В бою», без мигания
    tabBtns.fight.classList.toggle('is-war', inFight);
    /** @type {HTMLElement} */ (tabBtns.fight.querySelector('.tab-n')).textContent = inFight ? 'В бою' : 'Бой';
    tabBtns.fight.setAttribute('aria-label', inFight ? 'Бой идёт: нажмите, чтобы закончить' : (tab === 'fight' ? 'Бой: нажмите, чтобы начать' : 'Бой'));
    for (const t of TABS) {
      const b = tabBtns[t.id];
      if (!b) continue;
      b.hidden = !shown(t) || (coins && !!t.back);
      b.classList.toggle('is-coin', coins && !!FLIPS[t.id]);
      const on = slot(tab) === t.id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
      if (!coins) { if (!b.dataset.flip) showFace(b, t.id); }
      else if (FLIPS[t.id]) {
        // монетка лежит той стороной, что открыта; обратная спрятана (бой) — лицевой
        if (on) face[t.id] = tab;
        const back = TABS.find((x) => x.id === FLIPS[t.id]);
        if (face[t.id] !== t.id && back && !shown(back)) face[t.id] = t.id;
        if (!b.dataset.flip) showFace(b, face[t.id]);
        // невидимая вторая подпись держит ширину по длинной стороне (windows.css .is-coin)
        const lbl = /** @type {HTMLElement} */ (b.querySelector('.tab-n'));
        const alt = (TABS.find((x) => x.id === (b.dataset.face === t.id ? FLIPS[t.id] : t.id)) || t).n;
        lbl.dataset.alt = alt;
        b.setAttribute('aria-label', `${lbl.textContent}. Нажмите ещё раз, чтобы перевернуть на «${alt}»`);
      }
    }
    // вкладка появилась или ушла — плитки сменили ширину, подписи подбираются заново
    if (seen !== shownSet) { if (shownSet) requestAnimationFrame(refit); shownSet = seen; }
    const t = TABS.find((x) => x.id === tab) || TABS[0];
    pane.dataset.tab = t.id;
    app.dataset.tab = t.id;
    head.hidden = own;
    pane.replaceChildren();
    if (t.top) pane.append(heroTop(ctx, t.top(ctx)));
    if (t.mount) t.mount(pane, ctx);
    else drawSoon(pane, t.n);
  }

  /** «Герои»: на главную и удаление героя (удаляет только второе нажатие). */
  /**
   * К броску в лотке применили умение (или сняли его, или мастер сказал «с преимуществом»), пока кубик в руке:
   * лист возвращается к герою до броска, применённое тратится, бросок идёт заново (число никто не видел).
   * @param {any} spec бросок лотка @param {{add?: any, drop?: string, adv?: number}} change
   */
  /** @type {{base: any, steps: any[], after: any, onRedo?: (r: any) => void} | null} последний бросок в лотке — для «Отменить бросок» */
  let pending = null;

  // ——— «Назад» в окне бросков (Алексей 2026-12-20) ———
  // «Если тебе уже выпало 7, ты нажимаешь назад… "Ой, я забыл сделать преимуществом". И ты снова кидаешь кубик, но уже
  // с преимуществом, то один из твоих кубиков будет 7». Назад — не переброс: кубики уже на столе. Лист возвращается к тому,
  // что было до броска, а выпавшие числа помнятся по виду кости и по порядку. Следующие броски (тот же или другой,
  // атака и её урон) берут кость того же вида сначала из памяти, и только недостающие (второй к20 преимущества) честно
  // бросаются заново. Память живёт, пока окно бросков не закрыли после броска («Закрыть», ответ «Мимо»).
  // Переброс и Везунчик «после броска» — новый кубик: память им не даётся.
  /** @type {Record<number, number[]> | null} выпавшие до «Назад»: грани → числа по порядку */
  let memo = null;
  let noMemo = false;
  /**
   * Окно бросков с его начала. kept — броски, к которым что-то применяли, когда их кубики уже лежали (версия 2.0):
   * все числа, что у такого броска выпадали (и те, что потом убрали), чтобы убранный кубик не вернулся другим числом.
   * @type {{base: any, steps: any[], onRedo?: (r: any) => void, rolls: Map<string, any>, kept: {ids: Set<string>, seen: Record<number, number[]>}[]} | null}
   */
  let sess = null;
  /** @param {any[]} [events] */
  const hasDice = (events) => (events || []).some((e) => e.t === 'roll' && e.dice?.length);
  /** Броски, что легли в этом окне (повтор того же броска заменяет прежний). @param {any[]} [events] */
  const sessAdd = (events) => {
    for (const e of events || []) if (sess && e.t === 'roll' && e.dice?.length) sess.rolls.set(String(e.id), e);
  };
  /** Источник кубика для ядра: сначала кости из памяти (грани → числа по порядку), дальше честный crypto. @param {Record<number, number[]>} m */
  const srcFrom = (m) => {
    const q = new Map(Object.entries(m).map(([d, v]) => [Number(d), [...v]]));
    return (/** @type {number|undefined} */ n) => {
      const a = n ? q.get(n) : undefined;
      return a?.length ? /** @type {number} */ (a.shift()) - 1 : cryptoSource();
    };
  };
  /** Источник кубика для ядра: сначала кости из памяти «Назад», дальше честный crypto. */
  const srcOf = () => (!memo || noMemo ? undefined : srcFrom(memo));
  /**
   * Числа, что выпали в бросках: грани → числа в том порядке, в каком их брало ядро.
   * @param {Iterable<any>} rolls @param {Record<number, number[]>} [m]
   */
  const diceMemo = (rolls, m = {}) => {
    for (const e of rolls) {
      for (const d of [...(e.dice || []), ...(e.plus || [])]) {
        if (!d?.d || !Number.isFinite(d.v)) continue;
        // кость, переброшенная правилом самого броска (Сражение большим оружием), легла дважды: сначала прежнее число
        if (Number.isFinite(d.was)) (m[d.d] ||= []).push(Math.abs(d.was));
        (m[d.d] ||= []).push(Math.abs(d.v));
      }
    }
    return m;
  };
  /** Бросок с лежащими кубиками помнит все свои числа: новые дописываются, прежние не пропадают. @param {Record<number, number[]>} seen @param {Record<number, number[]>} now */
  const seenAdd = (seen, now) => {
    for (const d of Object.keys(now).map(Number)) if (now[d].length > (seen[d]?.length || 0)) seen[d] = now[d];
  };

  /** «Назад» в лотке, когда кубики легли: лист как до окна бросков, кубики запомнены. */
  function backRoll() {
    const s = sess;
    sess = null;
    pending = null;
    if (!s) return;
    /** @type {Record<number, number[]>} */
    const m = {};
    const done = new Set();
    for (const e of s.rolls.values()) {
      // бросок, к которому применяли что-то при лежащих кубиках: в память идут все его числа разом (и убранные)
      const g = s.kept.find((k) => k.ids.has(String(e.id)));
      if (!g) { diceMemo([e], m); continue; }
      if (done.has(g)) continue;
      done.add(g);
      for (const d of Object.keys(g.seen).map(Number)) (m[d] ||= []).push(...g.seen[d]);
    }
    memo = Object.keys(m).length ? m : null;
    j = s.base;
    steps = s.steps;
    sheet = derive(j.hero, rules);
    opts.onStep?.(j);
    party?.touch();
    magic?.refresh();
    if (s.onRedo) s.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true, back: true });
    else { drawer.hide(); draw(); }
  }

  /**
   * «Отменить бросок» в лотке, пока кубик в руке: лист возвращается к герою до нажатия (применённые умения
   * тоже не потрачены). Вызывающий получает итог-отказ «Бросок отменён» и перерисовывается; без него — шторка закрывается.
   */
  function cancelRoll() {
    const p = pending;
    pending = null;
    if (!p || j !== p.after) return;
    j = p.base;
    steps = p.steps;
    sheet = derive(j.hero, rules);
    opts.onStep?.(j);
    party?.touch();
    magic?.refresh();
    if (p.onRedo) p.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true });
    else { drawer.hide(); draw(); }
  }

  /**
   * Был ли бросок, к которому лоток собирает усиления: урон («Меня ранили») даёт спасбросок концентрации, только если
   * герой её держал и остался в сознании — иначе лотку нечего предлагать.
   * @param {any} cmd @param {any[]} events
   */
  function rolled(cmd, events) {
    if (rollQuery(cmd, sheet)?.kind !== 'conc') return true;
    return events.some((x) => x.t === 'roll' && x.kind === 'conc' && x.dice?.length);
  }

  /**
   * Любой свой к20 в лотке (проверка, спасбросок, инициатива, спасбросок от смерти, концентрация), когда кубики легли,
   * получает «Можно ещё к этому броску» сам — что бы его ни бросило. Раньше об этом просил каждый экран отдельно
   * (ctx.trayMore), и те, кто не просил (инициатива, спасбросок от смерти, концентрация после урона), оставались без
   * Везунчика и перебросов. Экран со своим списком (атака) зовёт trayMore после и заменяет этот.
   * @param {any[]} events
   */
  function moreByDefault(events) {
    // бросок призванного (спасбросок, проверка, атака): ядро само отберёт то, что меняет бросок другого существа
    const t = (/** @type {any} */ x) => AFTER_EVENT[x.kind] || (x.sum && x.kind === 'attack' ? 'other-roll' : undefined);
    const e = events.find((x) => x.t === 'roll' && !x.re && x.dice?.length && t(x));
    if (e) rollWin().more(e.id, () => afterItems(ctx, e.id, t(e)));
  }

  /**
   * @param {any} spec @param {any} change
   * @param {any[]} [kept] версия 2.0: кубики этих бросков уже лежат на листе. Это не переброс: они остаются теми же
   *   числами (ядро берёт кости сначала из выпавших, по виду кости и по порядку), бросаются только недостающие
   */
  function redoRoll(spec, change, kept) {
    if (j !== spec.after) return { no: { n: 'Бросок уже ушёл' } };
    let on = spec.on;
    if (change.add) on = [...on, change.add];
    const drops = [change.drop ?? []].flat();
    if (drops.length) on = on.filter((/** @type {any} */ x) => !drops.includes(x.key));
    // снять включённое заранее «на следующий бросок» (Поток хаоса из шторки): служебный пункт до броска, использование вернётся
    for (const id of change.end || []) if (!on.some((/** @type {any} */ x) => x.key === 'end:' + id)) on = [...on, { key: 'end:' + id, n: '', what: '', text: '', hide: true, pre: [{ t: 'act.end', id }] }];
    const adv = change.adv !== undefined ? change.adv : spec.adv;
    const now = Date.now();
    let jj = spec.base;
    const pre = on.flatMap((/** @type {any} */ x) => x.pre || []);
    for (const p of pre) {
      const rr = play(jj, p, rules, { now });
      if (rr.no) return rr;
      jj = rr.journal;
    }
    // добавки к урону, ответы «Да», метамагия складываются, а не перекрывают друг друга
    const cmd2 = withOn(spec.cmd, on);
    if (adv !== undefined) {
      if (adv) cmd2.adv = adv;
      else delete cmd2.adv;
    }
    /** @type {{ids: Set<string>, seen: Record<number, number[]>} | undefined} */
    let lot;
    if (kept) {
      /** @type {{ids: Set<string>, seen: Record<number, number[]>}} */
      const l = spec.kept || { ids: new Set(), seen: {} };
      for (const e of kept) l.ids.add(String(e.id));
      seenAdd(l.seen, diceMemo(kept));
      lot = l;
    }
    const r = play(jj, cmd2, rules, { now, src: lot ? srcFrom(lot.seen) : srcOf() });
    if (r.no) return r;
    if (lot) {
      const got = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && e.dice?.length);
      for (const e of got) lot.ids.add(String(e.id));
      seenAdd(lot.seen, diceMemo(got));
      if (sess && !sess.kept.includes(lot)) sess.kept.push(lot);
    }
    sessAdd(r.events);
    j = r.journal;
    steps = [...spec.steps, ...pre, cmd2].slice(-j.past.length);
    sheet = derive(j.hero, rules);
    opts.onStep?.(j);
    party?.touch();
    magic?.refresh();
    if (pending) pending.after = j;
    rollWin().show(r.events || [], { ...spec, on, adv, after: j, redo: true, kept: lot }, undefined, !!memo);
    moreByDefault(r.events || []);
    if (spec.onRedo) spec.onRedo(r);
    else draw();
    return r;
  }

  /** Шестерёнка «Настройки» в старой шапке страницы (вкладкам без общей шапки героя). */
  function gearBtn() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'head-menu head-gear';
    b.setAttribute('aria-label', 'Настройки');
    b.append(gearIcon());
    b.addEventListener('click', () => settingsSheet(ctx));
    return b;
  }

  draw();
  return { redraw: draw, side, party, magic, tabOrder, get journal() { return j; } };
}

/**
 * Шапка: монограмма (портрет пойдёт фоном), имя, уровень, раса и класс. Нажатие на имя и уровень — шторка «Уровень».
 * @param {HTMLElement} head @param {any} hero @param {any} sheet @param {any} rules @param {() => void} onLevel
 */
function drawHead(head, hero, sheet, rules, onLevel) {
  head.replaceChildren();
  const mono = document.createElement('div');
  mono.className = 'mono';
  mono.textContent = (hero.who?.name || '?').trim().charAt(0).toUpperCase();

  const txt = document.createElement('button');
  txt.type = 'button';
  txt.className = 'who';
  txt.setAttribute('aria-label', `${hero.who?.name || 'Герой'}, ${sheet.lvl} уровень: открыть «Уровень»`);
  txt.addEventListener('click', onLevel);
  const name = document.createElement('div');
  name.className = 'who-name';
  name.textContent = hero.who?.name || 'Герой';
  const lvl = document.createElement('span');
  lvl.className = 'who-lvl';
  lvl.textContent = `${sheet.lvl} уровень`;

  const parts = [];
  const race = rules.races?.get?.(hero.build?.race);
  if (race?.n) parts.push(race.n);
  for (const [cls] of Object.entries(sheet.levels || {})) {
    const c = rules.classes?.get?.(cls);
    const sub = rules.subclasses?.get?.(sheet.subs?.[cls]);
    parts.push([c?.n, sub?.n].filter(Boolean).join(', '));
  }
  const line2 = document.createElement('div');
  line2.className = 'who-sub';
  const form = hero.state?.form ? rules.creatures?.get?.(hero.state.form.id) : null;
  line2.append(lvl, ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
  txt.append(name, line2);
  head.append(mono, txt);
}

/** Вкладка, которую ещё не сделали: тихая подпись. */
function drawSoon(pane, n) {
  const box = document.createElement('div');
  box.className = 'soon';
  box.textContent = `${n}: эту вкладку делаем следующей.`;
  pane.append(box);
}
