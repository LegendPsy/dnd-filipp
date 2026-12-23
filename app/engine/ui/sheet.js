// Оболочка листа героя (этап C1): шапка, вкладки, шторка снизу, режим броска.
// Экран ничего не считает сам: лист даёт ядро (derive), шаги игры идут через ядро (play).
// Вкладки внизу значками на телефоне; на широком экране сверху с подписями.

import { skinClass } from './skin.js';
import { paintUiVer, isV2, onUiVer } from './ver.js';
import { wordHint } from './hint.js';
import { derive } from '../core/derive.js';
import { journal, play } from '../core/journal.js';
import { cryptoSource, uniform } from '../core/dice.js';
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
import { rollWay } from './roll-way.js';
import { enablePress } from './press.js';
import { mountCharacter } from './tabs/character.js';
import { mountCharacter2 } from './tabs/character2.js';
import { mountTalk2 } from './tabs/talk2.js';
import { mountTalk } from './tabs/talk.js';
import { mountBag } from './tabs/bag.js';
import { mountBag2 } from './tabs/bag2.js';
import { mountGear } from './tabs/gear.js';
import { mountGear2 } from './tabs/gear2.js';
import { mountFight, toggleFight, fightTop } from './tabs/fight.js';
import { heroTop, settingsSheet } from './tabs/top.js';
import { helpTop } from './tabs/help.js';
import { mountSummon } from './tabs/summon.js';
import { mountField } from './tabs/field.js';
import { growSheet } from './grow.js';
import { fitLabels, modeRefresh } from './tabs/parts.js';
import { mountTabOrder } from './tab-order.js';
import { mountBar2, flipBody, flipRev } from './tabbar2.js';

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
 * @property {(flow: HTMLElement, info: {name: string, tile?: () => (HTMLElement|null), steps?: string[], after?: (how: 'done'|'undo') => void}) => void} useFlow  узел шагов применения карточки (окно применения версии 2.0)
 * @property {() => (HTMLElement|null)} useDock  место шагов в открытом окне применения
 * @property {() => boolean} useOn  версия 2.0 с окном применения: броски из карточек с шагами идут в окно
 * @property {() => void} useClose  применение кончилось само (ответ «Мимо»): окно и карточка под ним уходят без «Готово»
 * @property {(map: Record<string, string>) => void} [trayNames]  чей бросок среди нескольких: номер → «Луч 2» (окно версии 2.0)
 * @property {(o: {total: number, apart?: string[], plus?: string}) => void} [trayTotal]  итог урона по ядру: что из брошенного в сумму не идёт
 * @property {(v: number, mean: string, e?: any) => boolean} [trayFlat]  урон без кубиков (кулак) встаёт на стекло на место прежних кубиков
 * @property {(text: string) => void} [trayMean]  что значит бросок после ответа мастера («Мимо»): вопрос с экрана уходит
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
  // версия 2.0 (ver.js): у «Персонажа» и «Отыгрыша» своя раскладка; какая из двух — решается в момент показа вкладки
  { id: 'char', n: 'Персонаж', icon: 'tab-char', mount: (pane, ctx) => (isV2() ? mountCharacter2(pane, ctx) : mountCharacter(pane, ctx)), top: helpTop('char') },
  { id: 'talk', n: 'Отыгрыш', icon: 'tab-talk', mount: (pane, ctx) => (isV2() ? mountTalk2(pane, ctx) : mountTalk(pane, ctx)), calm: true, top: helpTop('talk'), back: 'char' },
  { id: 'fight', n: 'Бой', icon: 'tab-fight', mount: mountFight, top: fightTop },
  { id: 'field', n: 'Поле боя', icon: 'tab-field', mount: mountField, fight: true, archived: true },
  { id: 'bag', n: 'Предметы', icon: 'tab-bag', mount: (pane, ctx) => (isV2() ? mountBag2(pane, ctx) : mountBag(pane, ctx)), top: helpTop('bag') },
  { id: 'summon', n: 'Призванные', icon: 'tab-summon', mount: mountSummon, sum: true, top: helpTop('summon') },
  { id: 'gear', n: 'Экипировка', icon: 'tab-gear', mount: (pane, ctx) => (isV2() ? mountGear2(pane, ctx) : mountGear(pane, ctx)), top: helpTop('gear'), back: 'bag' },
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
  /**
   * КУБИК ЕЩЁ НЕ ЛЁГ — ЛИСТ МОЛЧИТ (версия 2.0; Алексей 2026-12-23: «уже отображается результат броска… хотя я ещё даже
   * не бросил»). Ядро бросает первым: хиты, счёт спасбросков от смерти, слова «Волны нет» уже известны, и под тёмным
   * стеклом их можно прочесть. Поэтому до падения кубика слова карточки под окном и плашки итога спрятаны (sheet.css
   * .is-rolling), а в режиме «бросаю сам», где кубик ждёт в руке сколько угодно, вкладка не перерисовывается: draw()
   * только запоминает, что должен (late), и рисует, когда кубик лёг.
   */
  let hush = false;
  let late = false;
  /** @param {boolean} on @param {boolean} use */
  function quiet(on, use) {
    hush = on && rollWay() === 'self';
    app.classList.toggle('is-rolling', on && !use);
    // лист рисуется следом за итогом, а не в одном кадре с ним: кубик лёг без запинки
    if (!on && late) requestAnimationFrame(() => setTimeout(() => { if (late && !hush) draw(); }));
  }
  // Версия 2.0 («Настройки» → «Вид приложения»): вместо лотка бросок идёт прямо на лист (roll2.js). Обе подачи живут
  // рядом; какую открыть, решается в момент броска, а начатый бросок доигрывается там, где начат. Новая подача
  // создаётся при первом своём броске: пока игрок в версии 1, от неё в листе нет ничего.
  /** @type {ReturnType<typeof mountRoll2> | null} */
  let roll2 = null;
  const rollWin = () => {
    if (roll2?.isOpen) return roll2;
    if (tray.isOpen || !isV2()) return tray;
    roll2 ||= mountRoll2(app, {
      ...rollOpts, rules, name: rollTitle, quiet,
      // третье слово — кубики уже лежат на листе: они остаются теми же числами (redoRoll)
      boost: { .../** @type {NonNullable<typeof rollOpts.boost>} */ (rollOpts.boost), apply: (spec, change, kept) => redoRoll(spec, change, kept) },
    });
    return roll2;
  };
  // В версии 2.0 окно бросков и сцена кубиков готовятся заранее, в свободные минуты после показа листа, по шагу
  // за раз. Раньше всё это (программы видеокарты, картинка цифр, память холста во весь экран) делалось в миг первого
  // нажатия на бросок: первый бросок запинался на десятые доли секунды. Игрок нажал раньше — бросок идёт как шёл.
  if (isV2() && !(/** @type {any} */ (globalThis).APP_TRAY_OFF)) {
    /** @param {() => void} f */
    const idle = (f) => ('requestIdleCallback' in globalThis ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 300));
    const step = () => {
      // лист уже собрали заново (герой пришёл новее с сервера): этому готовить нечего
      if (!app.isConnected) return;
      // пока открыт лоток версии 1 или игрок вернулся в неё, готовить тоже нечего
      if (rollWin() === roll2 && roll2?.warm()) idle(step);
    };
    idle(step);
  }

  // ОКНО ПРИМЕНЕНИЯ (версия 2.0, замысел в roll2.js): бросок из карточки с шагами применения переносит эти шаги
  // в окно броска, и оно живёт до конца применения. Карточка регистрирует свой узел шагов (ctx.useFlow).
  // after — применение началось из окна со многими делами (лист существа, шторка вещи): после конца окно под ним не
  // закрывается, а рисуется заново (без after карточка одного умения закрывается вместе с окном применения)
  /** @type {WeakMap<HTMLElement, {name: string, tile?: () => (HTMLElement|null), steps?: string[], after?: (how: 'done'|'undo') => void}>} */
  const useInfo = new WeakMap();
  /** Узел шагов, названный последним: в окне со многими делами (атаки существа, свойства вещи) его называют в миг нажатия. @type {HTMLElement | null} */
  let useLast = null;
  /** Применение, которое идёт сейчас: узел шагов и лист до его первой команды (для «Отменить всё»). @type {{flow: HTMLElement, base: any, steps: any[], adv0?: number} | null} */
  let useRun = null;
  /** Команды, с которых начинается применение. */
  const USE_CMDS = new Set(['cast', 'use', 'attack', 'summon.attack', 'summon.use']);
  /** Узел шагов, из которого сейчас играют: тот, что уже в окне, иначе шаги открытой карточки. */
  const useFlowNow = () => {
    if (!isV2() || /** @type {any} */ (globalThis).APP_TRAY_OFF || tray.isOpen) return null;
    if (roll2?.useFlow) return roll2.useFlow;
    if (useLast?.isConnected && useLast.closest('.drawer-layer .drawer') && useInfo.has(useLast)) return useLast;
    const f = app.querySelector('.drawer-layer .drawer [data-use-flow]');
    return f instanceof HTMLElement && useInfo.has(f) ? f : null;
  };
  /** @param {HTMLElement} flow @returns {import('./roll2.js').UseSpec} */
  const useSpecOf = (flow) => ({ flow, .../** @type {{name: string}} */ (useInfo.get(flow)), undo: useUndo, done: useDone });
  // карточка под окном применения сменилась или закрылась (шаг открыл другую карточку, отказ увёл на другую вкладку,
  // бросок отменён): применение ушло вместе с ней — окно уходит без вопросов
  drawer.watch((what) => {
    roll2?.endUse();
    if (what === 'hide') useRun = null;
  });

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
    if (had) bar2.side(b); // версия 2.0: из-за монетки выглядывает теперь другая сторона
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
   * Версия 2.0: крутится сама монетка под значком, вкладка держится за лист (flipBody, tabbar2.js).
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
    const P = isV2() ? 'perspective(120px)' : 'perspective(260px)';
    const up = flipBody(b).animate([
      { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)' },
      { transform: `${P} translateY(-7px) rotateY(${90 * dir}deg)`, filter: 'brightness(.74)' },
    ], { duration: 120, easing: 'cubic-bezier(.25, .55, .55, 1)' });
    flipRev(b, 0, 90 * dir, 120);
    up.onfinish = () => {
      showFace(b, to);
      flipRev(b, -90 * dir, 0, 150);
      const down = flipBody(b).animate([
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
    const P = isV2() ? 'perspective(120px)' : 'perspective(260px)';
    flipBody(b).animate([
      { transform: `${P} translateY(0) rotateY(0deg)` },
      { transform: `${P} translateY(-4px) rotateY(34deg)`, offset: .4 },
      { transform: `${P} translateY(0) rotateY(-6deg)`, offset: .8 },
      { transform: `${P} translateY(0) rotateY(0deg)` },
    ], { duration: 260, easing: 'ease-out' });
  }

  // порядок вкладок игрок меняет сам: удержал — правка, перетащил, удержал ещё раз — закрепил (tab-order.js)
  const tabOrder = mountTabOrder(app, bar, { ids: TABS.map((t) => t.id), kv: opts.party?.kv, moved: () => bar2.edge() });
  // версия 2.0 панели (tabbar2.js): постоянные места, слово у каждой вкладки, видна вторая сторона монетки;
  // в нынешнем виде не делает ничего
  const bar2 = mountBar2(app, bar, { other: (b) => {
    const id = b.dataset.tab || '';
    if (!coins || !FLIPS[id]) return null;
    const t = TABS.find((x) => x.id === (b.dataset.face === id ? FLIPS[id] : id));
    return t ? { n: t.n, icon: t.icon, off: !shownTab(t, !!j.hero.state?.turn) } : null;
  } });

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
  /**
   * Режим броска сменился сам (бросок с ним прошёл, отменён или возвращён): ряды режима на экране показывают новый,
   * лист целиком не перерисовывается. @param {number} v
   */
  const advAuto = (v) => {
    if (adv === v) return;
    adv = v;
    modeRefresh(document);
    app.dispatchEvent(new CustomEvent('app-adv', { bubbles: true, detail: { adv } }));
  };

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
      const flowEl = useFlowNow();
      // окно бросков открыто: команда продолжает его (атака, «Попал», урон; лучи по одному) — счёт бросков идёт дальше
      const cont = (roll2?.isOpen || tray.isOpen) && sess ? sess : null;
      const adv0 = adv;
      const ord0 = cont ? cont.ord : new Map();
      const now = Date.now();
      const r = noMemo ? play(j, cmd, rules, { now }) : playKnown(j, cmd, factsJoin(memo, cont?.facts), ord0, now);
      if (!r.no) {
        // первая команда из карточки с шагами начинает применение: «Отменить всё» вернёт лист сюда
        if (flowEl && USE_CMDS.has(cmd.t) && useRun?.flow !== flowEl) useRun = { flow: flowEl, base: before, steps: stepsBefore, adv0 };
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
          if (sess) sess.ord = factsPut(sess, r.events, sess.ord, true).ord;
          pending?.onRedo?.({ ...r, events: (r.events || []).filter((/** @type {any} */ e) => e.t !== 'roll' || e.re) });
        } else if (cmd.t !== 'undo') {
          const kinds = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll').map((/** @type {any} */ e) => e.kind);
          const spec = rollQuery(cmd, sheet, kinds, rules) && rolled(cmd, r.events || []) ? { cmd, base: before, steps: stepsBefore, after: j, on: [], onRedo, rolled: kinds, ord0 } : null;
          pending = { base: before, steps: stepsBefore, after: j, onRedo, ord0, made: [], adv0 };
          // окно бросков открывается этим броском — «Назад» вернёт лист сюда (атака, «Попал» и урон — одно окно)
          if (hasDice(r.events) && !win.isOpen) sess = { base: before, steps: stepsBefore, onRedo, facts: new Map(), ord: new Map(), ids: new Map(), adv0 };
          // выбранные рукой преимущество или помеха действуют на один бросок (Алексей 2026-12-23: «оно само потом на
          // обычную не возвращается после броска, так плохо»): к20 брошен с этим режимом — режим вернулся на «Обычный».
          // Режим от состояния или включённого умения считает ядро, его это не касается. Бросок отменили или вернули
          // «Назад» — режим тот же, что был до него (cancelRoll, backRoll, useUndo).
          if (adv && cmd.adv !== undefined && (r.events || []).some((/** @type {any} */ e) => e.t === 'roll' && !e.re && e.dice?.some((/** @type {any} */ d) => d.d === 20))) advAuto(0);
          if (hasDice(r.events) && sess) {
            const put = factsPut(sess, r.events, ord0, true);
            sess.ord = put.ord;
            pending.made = put.made;
          }
          win.show(r.events || [], spec, cancelRoll, same && hasDice(r.events), flowEl && useRun?.flow === flowEl && hasDice(r.events) ? useSpecOf(flowEl) : undefined);
          moreByDefault(r.events || []);
        }
        app.dispatchEvent(new CustomEvent('app-played', { detail: { cmd } }));
      } else {
        // отказ ядра слышит весь лист: кто его не показал сам, за того покажет общая записка (refuse.js)
        app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd, no: r.no } }));
      }
      return r;
    },
    // карточка с шагами применения называет свой узел шагов: бросок из неё откроет окно применения (версия 2.0)
    useFlow(flow, info) { useInfo.set(flow, info); flow.dataset.useFlow = '1'; useLast = flow; },
    // место шагов в окне применения, если оно сейчас открыто (умение дорисовывает свой итог туда)
    useDock: () => roll2?.useDock() || null,
    useOn: () => isV2() && !(/** @type {any} */ (globalThis).APP_TRAY_OFF),
    useClose() {
      if (!roll2?.useFlow) return;
      const after = useInfo.get(roll2.useFlow)?.after;
      memo = null;
      roll2.endUse();
      useRun = null;
      if (after) after('done'); else drawer.hide();
    },
    trayAsk: (list) => rollWin().ask(list),
    trayNames: (map) => { if (roll2?.isOpen) roll2.names(map); },
    trayTotal: (o) => { if (roll2?.isOpen) roll2.total(o); },
    trayFlat: (v, mean, e) => !!roll2?.isOpen && roll2.flat(v, mean, e),
    trayMean: (text) => { if (roll2?.isOpen) roll2.mean(text); },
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
    if (hush) { late = true; return; }
    late = false;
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
    bar2.paint();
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
  /** @type {{base: any, steps: any[], after: any, onRedo?: (r: any) => void, ord0?: Map<string, number>, made?: string[], adv0?: number} | null} последний бросок в лотке — для «Отменить бросок» (ord0, made — его место в памяти кубиков) */
  let pending = null;

  // ——— «Назад» в окне бросков (Алексей 2026-12-20) и память кубиков ———
  // «Если тебе уже выпало 7, ты нажимаешь назад… "Ой, я забыл сделать преимуществом". И ты снова кидаешь кубик, но уже
  // с преимуществом, то один из твоих кубиков будет 7». Назад — не переброс: кубики уже на столе. Лист возвращается к тому,
  // что было до броска, а выпавшие числа помнятся.
  //
  // Кубик, который уже видели на столе, — факт, и принадлежит он СВОЕМУ броску: «второй луч», «урон первого удара».
  // Бросок узнаётся по виду (попадание или урон, чем бросали, вид урона) и по счёту среди таких же с начала окна бросков.
  // Раньше числа помнились просто по виду кости подряд, и преимущество к первому лучу забирало себе кубик второго, а
  // третий луч оставался без кубика и бросался заново: числа на столе менялись у бросков, которых никто не трогал
  // (найдено 2026-12-23 на «Палящем луче» с «Потоком хаоса»). Теперь: недостающий кубик броска честно новый, чужой не берётся;
  // убранный кубик возвращается тем же числом своему же броску.
  // Память живёт, пока окно бросков не закрыли после броска («Готово», ответ «Мимо»). Переброс и Везунчик «после броска» —
  // новый кубик: память им не даётся.
  /** @typedef {Map<string, Record<number, number[]>>} Facts бросок («attack|scorching-ray|#1») → грани → числа по порядку */
  /** @type {Facts | null} числа, что лежали на столе до «Назад» или «Отменить всё» */
  let memo = null;
  let noMemo = false;
  /**
   * Окно бросков с его начала: facts — числа каждого его броска (и те, что потом убрали: убранный кубик не вернётся
   * другим числом); ord — сколько бросков каждого вида уже было; ids — номер броска в журнале → его имя в facts.
   * @typedef {{base: any, steps: any[], onRedo?: (r: any) => void, facts: Facts, ord: Map<string, number>, ids: Map<string, string>, adv0?: number}} Sess
   */
  /** @type {Sess | null} */
  let sess = null;
  /** @param {any[]} [events] */
  const hasDice = (events) => (events || []).some((e) => e.t === 'roll' && e.dice?.length);
  /** Источник кубика для ядра: сначала кости из памяти (грани → числа по порядку), дальше честный crypto. @param {Record<number, number[]>} m */
  const srcFrom = (m) => {
    const q = new Map(Object.entries(m).map(([d, v]) => [Number(d), [...v]]));
    return (/** @type {number|undefined} */ n) => {
      const a = n ? q.get(n) : undefined;
      return a?.length ? /** @type {number} */ (a.shift()) - 1 : cryptoSource();
    };
  };
  /** Вид броска: такие же броски различаются счётом. @param {any} e */
  const rollKey = (e) => `${e.kind || ''}|${e.of || ''}|${(e.tags || []).join(',')}`;
  /**
   * Числа одного броска в том порядке, в каком их брало ядро. Кость, переброшенная правилом самого броска (Сражение
   * большим оружием), легла дважды: сначала прежнее число. @param {any} e @returns {{d: number, v: number}[]}
   */
  const drawsOf = (e) => {
    /** @type {{d: number, v: number}[]} */
    const out = [];
    for (const x of [...(e.dice || []), ...(e.plus || [])]) {
      if (!x?.d || !Number.isFinite(x.v)) continue;
      if (Number.isFinite(x.was)) out.push({ d: x.d, v: Math.abs(x.was) });
      out.push({ d: x.d, v: Math.abs(x.v) });
    }
    return out;
  };
  /**
   * Имена бросков команды по порядку событий; счёт начинается с ord0 (сколько таких уже было в окне до команды).
   * Изменённый бросок (re: Везунчик, переброс) нового имени не получает. @param {any[]|undefined} events @param {Map<string, number>} ord0
   * @returns {{e: any, name: string|null}[]}
   */
  const namesOf = (events, ord0) => {
    const c = new Map();
    return (events || []).filter((e) => e.t === 'roll' && e.dice?.length).map((e) => {
      if (e.re) return { e, name: null };
      const k = rollKey(e);
      const i = (ord0.get(k) || 0) + (c.get(k) || 0);
      c.set(k, (c.get(k) || 0) + 1);
      return { e, name: `${k}|#${i}` };
    });
  };
  /** Две памяти вместе: у каждого броска по каждой кости остаётся более длинный ряд чисел. @param {Facts|null|undefined} a @param {Facts|null|undefined} b @returns {Facts|null} */
  const factsJoin = (a, b) => {
    if (!a?.size) return b?.size ? b : null;
    if (!b?.size) return a;
    /** @type {Facts} */
    const m = new Map(a);
    for (const [k, v] of b) {
      const was = m.get(k);
      if (!was) { m.set(k, v); continue; }
      const u = { ...was };
      for (const d of Object.keys(v).map(Number)) if (!(u[d]?.length > v[d].length)) u[d] = v[d];
      m.set(k, u);
    }
    return m;
  };
  /**
   * Записать числа брошенного в память окна. merge — числа уже видели (кубики лежат): прежние числа броска не пропадают,
   * новые дописываются. @param {Sess} s @param {any[]|undefined} events @param {Map<string, number>} ord0
   * @param {boolean} merge @returns {{ord: Map<string, number>, made: string[]}} счёт бросков после команды и имена её бросков
   */
  const factsPut = (s, events, ord0, merge) => {
    const ord = new Map(ord0);
    /** @type {string[]} */
    const made = [];
    for (const { e, name } of namesOf(events, ord0)) {
      const nm = name || s.ids.get(String(e.id));
      if (!nm) continue;
      if (name) {
        s.ids.set(String(e.id), name);
        made.push(name);
        const k = rollKey(e);
        ord.set(k, (ord.get(k) || 0) + 1);
      }
      /** @type {Record<number, number[]>} */
      const now = {};
      for (const x of drawsOf(e)) (now[x.d] ||= []).push(x.v);
      const was = merge || !name ? s.facts.get(nm) : undefined;
      if (was) for (const d of Object.keys(was).map(Number)) if (!(now[d]?.length >= was[d].length)) now[d] = was[d];
      s.facts.set(nm, now);
    }
    return { ord, made };
  };
  /**
   * Сыграть команду так, чтобы уже виденные кубики легли теми же числами у СВОИХ бросков, а недостающие были честно
   * новыми. Ядро просит числа по одному и не говорит, для какого броска. Поэтому команда играется пробно: по её событиям
   * видно, какому броску какое число досталось, и первое же число, что разошлось с фактом, заменяется фактом, после чего
   * проба повторяется. Новые числа ни по какому признаку не отбираются: заменяется только то, что уже лежало на столе.
   * @param {any} jj @param {any} cmd @param {Facts|null} known @param {Map<string, number>} ord0 @param {number} now
   */
  function playKnown(jj, cmd, known, ord0, now) {
    if (!known?.size) return play(jj, cmd, rules, { now });
    /** @type {{d: number, v: number}[]} числа по порядку, как их просит ядро */
    const feed = [];
    /** @type {any} */
    let r = null;
    for (let n = 0; n < 400; n++) {
      let i = 0;
      r = play(jj, cmd, rules, {
        now,
        src: (/** @type {number|undefined} */ sides) => {
          if (!sides) return cryptoSource();
          let f = feed[i];
          if (!f || f.d !== sides) {
            feed.length = i;
            f = feed[i] = { d: sides, v: 1 + uniform(sides) };
          }
          i++;
          return f.v - 1;
        },
      });
      if (r.no) return r;
      // какое число какому броску досталось
      let pos = 0;
      /** @type {{at: number, d: number, v: number} | null} */
      let fix = null;
      let lost = false;
      scan: for (const { e, name } of namesOf(r.events, ord0)) {
        if (!name) { lost = true; break; }
        const facts = known.get(name);
        /** @type {Record<number, number>} */
        const at = {};
        for (const x of drawsOf(e)) {
          const f = feed[pos];
          if (!f || f.d !== x.d || f.v !== x.v) { lost = true; break scan; }
          const want = facts?.[x.d]?.[at[x.d] || 0];
          at[x.d] = (at[x.d] || 0) + 1;
          if (want !== undefined && want !== x.v) { fix = { at: pos, d: x.d, v: want }; break scan; }
          pos++;
        }
      }
      if (lost) {
        // порядок чисел не тот, что видно по событиям (редкий бросок со своим порядком): по-старому, по виду кости подряд
        /** @type {Record<number, number[]>} */
        const flat = {};
        for (const { name } of namesOf(r.events, ord0)) {
          const f = name ? known.get(name) : undefined;
          if (f) for (const d of Object.keys(f).map(Number)) (flat[d] ||= []).push(...f[d]);
        }
        return play(jj, cmd, rules, { now, src: srcFrom(flat) });
      }
      if (!fix) return r;
      feed.length = fix.at;
      feed[fix.at] = { d: fix.d, v: fix.v };
    }
    return r;
  }

  /** «Назад» в лотке, когда кубики легли: лист как до окна бросков, кубики запомнены. */
  /** Все числа, что легли в окне бросков: память для повторного броска после «Назад» и «Отменить всё». @param {Sess} s */
  const memoOf = (s) => factsJoin(memo, s.facts);

  /**
   * «Отменить всё» в окне применения (версия 2.0): лист как до первой команды применения — ячейка, запас и действие
   * вернулись. Кубики уже были на столе: их числа помнятся, тот же бросок ляжет так же (как после «Назад»).
   */
  function useUndo() {
    const u = useRun;
    const s = sess;
    useRun = null;
    sess = null;
    pending = null;
    if (u) {
      memo = s ? memoOf(s) : null;
      j = u.base;
      steps = u.steps;
      sheet = derive(j.hero, rules);
      advAuto(u.adv0 ?? adv);
      opts.onStep?.(j);
      party?.touch();
      magic?.refresh();
    }
    const after = u ? useInfo.get(u.flow)?.after : undefined;
    if (after) { draw(); after('undo'); return; }
    drawer.hide();
    draw();
  }

  /**
   * Применение закончено («Готово») или оборвано: карточка под окном больше не нужна. Началось из окна со многими
   * делами (лист существа, шторка вещи) — это окно рисуется заново (after).
   */
  function useDone() {
    const after = useRun ? useInfo.get(useRun.flow)?.after : undefined;
    useRun = null;
    if (after) after('done'); else drawer.hide();
  }

  function backRoll() {
    const s = sess;
    sess = null;
    pending = null;
    if (!s) return;
    memo = memoOf(s);
    j = s.base;
    steps = s.steps;
    sheet = derive(j.hero, rules);
    advAuto(s.adv0 ?? adv);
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
    // кубики были в руке, чисел никто не видел: в память окна они не идут, счёт бросков возвращается
    if (sess) {
      for (const n of p.made || []) sess.facts.delete(n);
      if (p.ord0) sess.ord = p.ord0;
    }
    j = p.base;
    steps = p.steps;
    sheet = derive(j.hero, rules);
    advAuto(p.adv0 ?? adv);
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
    // кубики лежат (версия 2.0) — их числа уже факты своих бросков; кубики в руке — чисел никто не видел, в счёт идёт
    // только память до «Назад»
    const ord0 = spec.ord0 || new Map();
    const r = playKnown(jj, cmd2, kept ? factsJoin(memo, sess?.facts) : memo, ord0, now);
    if (r.no) return r;
    if (sess) {
      if (!kept) for (const n of pending?.made || []) sess.facts.delete(n);
      const put = factsPut(sess, r.events, ord0, !!kept);
      sess.ord = put.ord;
      if (pending) pending.made = put.made;
    }
    j = r.journal;
    steps = [...spec.steps, ...pre, cmd2].slice(-j.past.length);
    sheet = derive(j.hero, rules);
    opts.onStep?.(j);
    party?.touch();
    magic?.refresh();
    if (pending) pending.after = j;
    rollWin().show(r.events || [], { ...spec, on, adv, after: j, redo: true }, undefined, !!memo);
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
