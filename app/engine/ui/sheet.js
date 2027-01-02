// Оболочка листа героя (этап C1): шапка, вкладки, шторка снизу, режим броска.
// Экран ничего не считает сам: лист даёт ядро (derive), шаги игры идут через ядро (play).
// Вкладки внизу; на планшете и компьютере лист лежит страницами (wide.js).

import { remindRoll } from './remind.js';
import { skinClass } from './skin.js';
import { wordHint } from './hint.js';
import { derive } from '../core/derive.js';
import { tableOf } from '../format/allow.js';
import { journal, play } from '../core/journal.js';
import { cryptoSource, uniform } from '../core/dice.js';
import { mountRefuse } from './refuse.js';
import { icon } from './icons.js';
import { createDrawer } from './drawer.js';
import { bindDesc, descSheet } from './desc.js';
import { tipSheet } from './tips.js';
import { mountSide } from './side.js';
import { mountParty } from './party.js';
import { moveCmd } from './hand-over.js';
import { seeSet } from '../core/see.js';
import { resultMoved } from '../core/after.js';
import { mountSwipe } from './swipe.js';
import { gearIcon } from './gear.js';
import { mountMagic2 } from './magic2.js';
import { mountRoll2, quitCard } from './roll2.js';
import { boostModel, rollQuery, withOn, afterItems, AFTER_EVENT } from './tray-boost.js';
import { historySheet, historyName } from './history.js';
import { enablePress } from './press.js';
import { mountCharacter2 } from './tabs/character2.js';
import { mountTalk2 } from './tabs/talk2.js';
import { mountBag2 } from './tabs/bag2.js';
import { mountGear2 } from './tabs/gear2.js';
import { mountFight, toggleFight, fightTop, surgeOpen, openCmd } from './tabs/fight.js';
import { surgeWay } from './surge-way.js';
import { heroTop } from './tabs/top.js';
import { settingsSheet } from './settings.js';
import { helpTop } from './tabs/help.js';
import { mountSummon2, summonHead } from './tabs/summon2.js';
import { mountField } from './tabs/field.js';
import { mountLevel, levelBegun } from './level.js';
import { pathSheet } from './path.js';
import { fitLabels, modeRefresh } from './tabs/parts.js';
import { mountTabOrder } from './tab-order.js';
import { turnOver } from './turn-over.js';
import { bodyThings } from './form.js';
import { mountBar2, flipBody, flipRev } from './tabbar2.js';
import { leaveAfter, LEAVE } from './leave.js';
import { mountLive, soaked } from './live/live.js';
import { makeUnfinished } from '../store/unfinished.js';
import { warmPics } from '../body/gl/pics.js';
import { bleeds, mountPanelLive } from './live/panel.js';
import { addedTo, rider } from './live/deed.js';
import { PART_WAYS } from './live/parts/index.js';
import { mountGlass } from './live/glass.js';
import { mountPrepare } from './live/prepare.js';
import { pipsLive } from './live/panel-pips.js';
import { EFFECTS } from './live/index.js';
import { learnKin } from './live/item-kin.js';
import { born } from './live/born.js';
import { mountWide } from './wide.js';
import { wide } from './wide-mode.js';
import { covered } from './covers.js';

/**
 * Герой ещё создаётся и начинает не с 1 уровня (ui/create/raise.js): уровни идут подряд до aim, листа на экране нет.
 * @typedef {{aim: number, kv: Storage, onBack: () => void, onMenu?: () => void, onDone: () => void,
 *   side: (box: HTMLElement, x: {sheet: any, hp?: number, lvl: number, sub: string}) => void}} Raise
 */

/**
 * @typedef {Object} SheetCtx
 * @property {any} sheet      посчитанный лист (derive)
 * @property {any} hero       герой сейчас
 * @property {any} rules      собранные правила
 * @property {number} adv     режим броска: 1 преимущество, −1 помеха, 0 обычный
 * @property {(adv: number, from?: 'side') => void} setAdv выбор рукой; side — сделан в левой шторке, иначе в открытой карточке
 * @property {() => void} advSweep окно закрылось: погасить выбор, который в нём сделали и не бросили
 * @property {(cmd: any, onRedo?: (r: any) => void) => {events: any[], out: any, no?: any}} play   шаг игры через ядро;
 *   onRedo — к броску в лотке применили умение до броска, бросок прошёл заново: показать новый итог
 * @property {(cmds: any[], on?: any[]) => {no?: any, events?: any[], spec?: any}} peek  что полетит, если нажать: лист не меняется (throw-card.js)
 * @property {(from: HTMLElement, on: any[], k: number, fire: () => void) => void} throwFrom  бросок с карточки: применить выбранное и бросить
 * @property {() => void} throwAll  оставшиеся лучи одним броском
 * @property {(list: {n: string, main?: boolean, go: () => void}[] | null) => void} trayAsk  что спросить в лотке после броска
 * @property {(flow: HTMLElement, info: {name: string, tile?: (slot?: number) => (HTMLElement|null), steps?: string[], undone?: () => void}) => void} useFlow  узел шагов применения карточки (окно применения)
 * @property {() => (HTMLElement|null)} useDock  место шагов в открытом окне применения
 * @property {() => boolean} useOn  окно применения есть: броски из карточек с шагами идут в окно
 * @property {() => void} useClose  применение кончилось само (ответ «Мимо»): окно и карточка под ним уходят без «Готово»
 * @property {(map: Record<string, string>) => void} [trayNames]  чей бросок среди нескольких: номер → «Луч 2»
 * @property {(o: {total: number, apart?: string[], plus?: string, late?: string}) => void} [trayTotal]  итог урона по ядру: что из брошенного в сумму не идёт
 * @property {(v: number, mean: string, e?: any) => boolean} [trayFlat]  урон без кубиков (кулак) встаёт на стекло на место прежних кубиков
 * @property {(text: string) => void} [trayMean]  что значит бросок после ответа мастера («Мимо»): вопрос с экрана уходит
 * @property {(roll: string, t: 'fail-save'|'fail-check'|(() => any[]), stay?: boolean) => boolean} [trayMore]  что ещё можно с броском — в лотке, пока
 *   он открыт (Везунчик, переброс…; список или вид броска); false — лоток закрыт или в нём не этот бросок
 *   (кнопки вместо «Закрыть», Алексей 2026-12-18: «Попал / Мимо» прямо в лотке); зовут сразу после play
 * @property {ReturnType<typeof createDrawer>} drawer
 * @property {<T>(why: string, fn: () => T) => T} stay  сыграть шаг, после которого окно остаётся: дело ещё не кончено (leave.js)
 * @property {() => void} leave  дело сделано без команды ядра (выбрали цель): окна уходят, как после любого дела
 * @property {() => void} redraw
 * @property {(tab: string) => void} go       открыть другую вкладку (подсказка «что сделать» ведёт туда)
 * @property {() => void} [openMagic]     открыть правую шторку «Умения и магия» (кнопка «Открыть заклинания» у отказа)
 * @property {Record<string, any>} ui         выбор экрана между перерисовками (цель боя), не герой
 * @property {any} lastCmd    последний шаг, который можно отменить (null — неизвестен или отменять нечего)
 * @property {boolean} canUndo
 * @property {(o?: {now?: boolean}) => void} grow  «Путь героя» (нажатие на имя); now — сразу на месте, без выезда
 * @property {(from?: HTMLElement | null, n?: number, cls?: string, redo?: boolean) => void} level  окно нового уровня (плюс в шапке «Персонажа»); from — знак, из которого оно раскроется; n — взятый уровень, на котором меняют выбранное; cls — сразу «Чей уровень?» с этим классом ('' — спросить); redo — отдать другому классу последний взятый уровень
 * @property {Raise} [raise]  герой ещё создаётся: уровни идут подряд до выбранного (create/raise.js)
 * @property {() => boolean} levelBegun  новый уровень начат и не закончен
 * @property {'roll' | 'level' | 'surge' | undefined} unfinished  что начато и ещё не кончено: правила стола при этом не меняют (table.js)
 * @property {() => void} levelUndone  уровень отменили в «Пути героя»: окно уровня начнёт с его выборов (они в записи героя)
 * @property {() => void} home           выйти в начальное меню (шторка «Настройки»)
 * @property {import('./learn/host.js').Learn} [learn]  окно «Обучение» по «?»: начать урок; внутри урока его нет
 * @property {import('./settings.js').SaveInfo} [save]  где сохранён герой, ссылка и код переноса (шторка «Настройки»)
 * @property {() => boolean} [partyHides]  есть ли партия, от которой можно что-то спрятать
 * @property {(ch: {see?: Record<string, boolean>, hide?: Record<string, boolean>}) => void} [partySee]  что из героя видит партия (core/see.js)
 * @property {() => any} [partyHand]  отдать вещь другу или в запасы партии (hand-over.js); null — партии нет
 * @property {() => boolean} [partyWhole]  запасы партии хранят вещь целиком, с описанием и зарядами
 * @property {() => string[]} [partyMates]  имена соратников из «Партии»
 * @property {(pane: HTMLElement, next?: HTMLElement) => void} [partyTab]  нарисовать вкладку «Партия»; next — второе окно компьютера
 * @property {boolean} [coins]  нижние вкладки монетками (Персонаж ↔ Отыгрыш, Предметы ↔ Экипировка); false — все сразу
 * @property {(on: boolean) => void} [setCoins]  выбор в «Настройках», помнит устройство
 */

/** Вкладки в порядке Алексея (2026-12-05): Персонаж, Общение, Бой, Инвентарь (с 2026-12-11 «Предметы»), Призванные, Экипировка. */
// Бой вкладок не прячет: «Отыгрыш» открыт и в бою (Алексей 2026-12-24). fight — вкладка только для боя.
// «Поле боя» в архиве (Алексей 2026-12-12: соратники и общее теперь в правой шторке «Партия»): archived — кнопки нет,
// код вкладки живёт; стенд открывает её с ?archive=1.
// «Призванные» (Алексей 2026-12-12): sum — вкладка видна, только пока у героя есть хоть одно призванное существо;
// последнее умерло, ушло или призыв кончился — вкладка убирается, открытая сменяется «Боем».
// top — что вкладка кладёт в общую шапку героя (tabs/top.js: портрет с кнопками по углам, имя, сердце хитов; Алексей 2026-12-13:
// «наверху всегда одинаково, всё остальное пускай меняется»): шапка одна и та же, вкладка даёт только свою справку «?»
// (Алексей 2026-12-14: «?» объясняет открытый раздел, а не шапку; тексты в tabs/help.js, у «Боя» — helpSheet в fight.js). Нет top — шапки нет (архивное «Поле боя»).
// head — своя шапка вместо шапки героя: только «Призванные», там в шапке само существо (Алексей 2026-12-23).
// back — обратная сторона монетки (Алексей 2026-12-20): своей кнопки внизу у вкладки нет, она на обороте вкладки back.
// Открыт «Персонаж» — нажал его ещё раз: вкладка переворачивается, как монетка, и открывается «Отыгрыш»; так же
// «Предметы» ↔ «Экипировка». Монетка лежит той стороной, на которую упала, пока её снова не перевернут (flipTab).
/** «Отменить» дошло до перекладывания с партией (store/post.js). */
const PARTY_LAST = 'Последним вы меняли общее партии, и «Отменить» этого не возвращает: забрать назад можно в «Партии». Нажмите «Отменить» ещё раз, и вернётся ход до этого';

/**
 * Вкладка вещей: в облике, где вещами не пользуются, вместо полок и мест — где вещи сейчас (form.js bodyThings).
 * @param {'bag'|'gear'} id @param {(pane: HTMLElement, ctx: any) => void} mount
 */
const things = (id, mount) => (/** @type {HTMLElement} */ pane, /** @type {any} */ ctx) => {
  const say = bodyThings(ctx, id);
  if (say) pane.append(say); else mount(pane, ctx);
};
/** @type {{id: string, n: string, icon: string, mount: (pane: HTMLElement, ctx: any) => void, top?: (ctx: any) => {help?: () => void}, head?: (ctx: any, o: {help?: () => void}) => HTMLElement, fight?: boolean, archived?: boolean, sum?: boolean, back?: string, wide?: boolean}[]} */
export const TABS = [
  { id: 'char', n: 'Персонаж', icon: 'tab-char', mount: mountCharacter2, top: (ctx) => ({ ...helpTop('char')(ctx), plus: true }) },
  { id: 'talk', n: 'Отыгрыш', icon: 'tab-talk', mount: mountTalk2, top: helpTop('talk'), back: 'char' },
  { id: 'fight', n: 'Бой', icon: 'tab-fight', mount: mountFight, top: fightTop },
  // «Умения» — правая шторка телефона, лежащая вкладкой: только на планшете (Алексей 2026-12-25); на компьютере шторка всегда справа
  { id: 'magic', n: 'Умения', icon: 'tab-magic', mount: (/** @type {HTMLElement} */ pane, /** @type {any} */ ctx) => ctx.magicTab(pane), top: helpTop('magic'), wide: true },
  { id: 'field', n: 'Поле боя', icon: 'tab-field', mount: mountField, fight: true, archived: true },
  { id: 'bag', n: 'Предметы', icon: 'tab-bag', mount: things('bag', mountBag2), top: helpTop('bag') },
  { id: 'summon', n: 'Призванные', icon: 'tab-summon', mount: mountSummon2, sum: true, top: helpTop('summon'), head: summonHead },
  { id: 'gear', n: 'Экипировка', icon: 'tab-gear', mount: things('gear', mountGear2), top: helpTop('gear'), back: 'bag' },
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
 *           onHome?: () => void, archive?: boolean, save?: import('./settings.js').SaveInfo,
 *           born?: boolean, learn?: import('./learn/host.js').Learn, journal?: import('../core/journal.js').Journal, dice?: Record<number, number[]>,
 *           party?: Parameters<typeof mountParty>[2], right?: string, was?: import('../core/journal.js').Journal, raise?: Raise }} opts  onHome — «Выйти в начальное меню» в шторке
 *   «Настройки» (шестерёнка на портрете; в самом приложении); save — где сохранён герой и ссылка для переноса
 *   на другой телефон (блок «Перенос на другой телефон» в «Настройках»; на стенде нет);
 *   archive — показать и архивные вкладки (стенд); party — связь с партией на сервере (правая шторка);
 *   raise — герой ещё создаётся и берёт уровни подряд (create/raise.js): лист спрятан, на экране только окно уровня;
 *   was — запись героя с прошлого открытия, вместе с прошлыми шагами: спросить о незаконченном применении
 */
export function mountSheet(root, opts) {
  enablePress(document);
  /** Правила стола этого героя: меняются вместе с ним (table.set, «Отменить», герой с другого устройства). @type {any} */
  let rules = opts.rules;
  let j = opts.journal || journal(opts.hero);
  let adv = 0;
  /**
   * Где выбрали режим: 'side' — левая шторка, число — карточка (drawer.page). Выбор живёт, пока открыто это окно, и на
   * броски из других окон не переходит: закрыли, не бросив, — его больше нет (Алексей 2027-01-02: нажал «Помеху» в
   * «Огненном снаряде», закрыл, а «с помехой» стояло потом у Харизмы). @type {'side' | 'back' | number} back — бросок
   * отменяют, карточка сейчас откроется заново (advBack, advSeat)
   */
  let advAt = 0;
  const advNow = () => (adv && (advAt === 'back' || (advAt === 'side' ? side.isOpen : drawer.holds(advAt))) ? adv : 0);
  let tab = TABS.some((t) => t.id === opts.tab) ? /** @type {string} */ (opts.tab) : 'char';

  root.replaceChildren();
  root.classList.add('is-sheet');
  const app = document.createElement('div');
  app.className = 'sheet ' + skinClass() + (opts.raise ? ' is-raise' : '');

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
  /** Чем герой бьёт без оружия, если не кулаком: черта или раса, что дала кость. */
  const fists = () => /** @type {any[]} */ (sheet.changes.get('unarmed.die', undefined, sheet.hpOk)).filter((x) => x.src?.id).sort((a, b) => b.v - a.v).slice(0, 1).map((x) => `body:${x.src.id}`);
  /** Область дела, что зависит от выбора героя (дыхание: линия или конус по наследию): рисунку у кубиков. */
  const shapes = () => (sheet.acts || []).filter((/** @type {any} */ a) => a.area?.shape && typeof ctx.rules.acts.get(a.id)?.a?.area === 'string').map((/** @type {any} */ a) => `area:${a.id}:${a.area.shape}`);
  /** @type {NonNullable<Parameters<typeof mountRoll2>[1]>} */
  const rollOpts = {
    history: () => historySheet(ctx),
    active: () => [...(ctx.hero?.state?.act || []).map((/** @type {any} */ a) => String(a.id || a.of || '')), ...(ctx.hero?.state?.sum || []).flatMap((/** @type {any} */ s) => Object.values(s.pick || {}).map(String)), ...fists(), ...shapes()],
    back: () => backRoll(),
    // окно закрыто после броска: бросок окончательный, кубики до «Назад» больше не нужны
    done: () => {
      memo = null;
      if (usedCard && !cardWaits()) leaveAll();
      usedCard = false;
    },
    boost: {
      // что уже стоит переключателем на карточке заклинания (card), окно броска второй раз не показывает
      model: (spec) => { const m = boostModel(rules, spec); return m?.items ? { ...m, items: m.items.filter((/** @type {any} */ x) => !x.card) } : m; }, apply: (spec, change, kept) => redoRoll(spec, change, kept),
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
  /**
   * КУБИК ЕЩЁ НЕ ЛЁГ — ЛИСТ МОЛЧИТ (Алексей 2026-12-23: «уже отображается результат броска… хотя я ещё даже
   * не бросил»). Ядро бросает первым: хиты, счёт спасбросков от смерти, слова «Волны нет» уже известны, и под тёмным
   * стеклом их можно прочесть. Поэтому до падения кубика слова карточки под окном и плашки итога спрятаны (sheet.css
   * .is-rolling), а вкладка не перерисовывается: бросок ждёт кнопки «Бросить» сколько угодно (roll2.js). draw() только
   * запоминает, что должен (late), и рисует, когда кубик лёг.
   */
  let hush = false;
  let late = false;
  /**
   * НЕ БРОШЕНО — НЕ ЗАПИСАНО. Ядро бросает первым, а кубик на экране ждёт кнопки «Бросить» сколько угодно. Герой уходит
   * в память телефона, на сервер и друзьям только с лёгшим кубиком: закрыли приложение раньше — броска не было.
   */
  let owed = false;
  const keep = () => {
    owed = hush;
    if (hush) return;
    opts.onStep?.(j);
    party?.touch();
    queueMicrotask(noteUse); // шаги карточки к этому времени нарисованы: видно, ждёт ли она ещё чего-то
  };
  /** @param {boolean} on @param {boolean} use */
  function quiet(on, use) {
    hush = on;
    app.classList.toggle('is-rolling', on && !use);
    // лист рисуется следом за итогом, а не в одном кадре с ним: кубик лёг без запинки
    // кубик лёг (или окно ушло): записать то, что вышло. Отмена броска в этом же шаге успевает вернуть героя
    if (!on && owed) queueMicrotask(() => { if (owed) keep(); });
    if (!on && late) requestAnimationFrame(() => setTimeout(() => { if (late && !hush) draw(); }));
  }
  // Бросок идёт прямо на лист (roll2.js); окно создаётся при первом своём броске или заранее, строкой ниже.
  /** @type {ReturnType<typeof mountRoll2> | null} */
  let roll2 = null;
  addEventListener('pointerdown', () => { finger = true; }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { finger = false; lifted = performance.now(); }, true);
  /** Лист нового героя оживает («Герой готов»): перерисовать его посреди сцены значит показать всё разом. */
  const borning = () => app.dataset.live === born.id;
  const rollWin = () => (roll2 ||= mountRoll2(app, { ...rollOpts, get rules() { return rules; }, name: rollTitle, quiet, after: (/** @type {HTMLElement} */ box, /** @type {any} */ e) => remindRoll(ctx, box, e) }));
  // Окно бросков и сцена кубиков готовятся заранее, в свободные минуты после показа листа, по шагу
  // за раз. Раньше всё это (программы видеокарты, картинка цифр, память холста во весь экран) делалось в миг первого
  // нажатия на бросок: первый бросок запинался на десятые доли секунды. Игрок нажал раньше — бросок идёт как шёл.
  if (!(/** @type {any} */ (globalThis).APP_TRAY_OFF)) {
    /** @param {() => void} f */
    const idle = (f) => ('requestIdleCallback' in globalThis ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 300));
    const step = () => {
      // лист уже собрали заново (герой пришёл новее с сервера): этому готовить нечего
      if (!app.isConnected) return;
      // на листе ждёт или идёт эффект: подготовка кубиков съела бы его кадры («Герой готов» рвался именно так)
      if (app.dataset.live) { setTimeout(step, 400); return; }
      if (rollWin().warm()) idle(step);
    };
    idle(step);
  }

  // ОКНО ПРИМЕНЕНИЯ (замысел в roll2.js): бросок из карточки с шагами применения переносит эти шаги
  // в окно броска, и оно живёт до конца применения. Карточка регистрирует свой узел шагов (ctx.useFlow).
  // undone — применение отменили целиком («Отменить всё»), а началось оно в окне со многими делами (шторка вещи):
  // это окно рисуется заново
  /** @type {WeakMap<HTMLElement, {name: string, tile?: (slot?: number) => (HTMLElement|null), steps?: string[], undone?: () => void}>} */
  const useInfo = new WeakMap();
  /** Узел шагов, названный последним: в окне со многими делами (атаки существа, свойства вещи) его называют в миг нажатия. @type {HTMLElement | null} */
  let useLast = null;
  /** Применение, которое идёт сейчас: узел шагов и лист до его первой команды (для «Отменить всё»). @type {{flow: HTMLElement, base: any, steps: any[], adv0?: number, cmd: any, slot?: number} | null} */
  let useRun = null;
  /**
   * Начатое применение помнит телефон (store/unfinished.js): закроется приложение посреди него — лист спросит, что делать.
   * Запись идёт вровень с сохранённым героем, поэтому пока кубик не лёг, она прежняя.
   */
  function noteUse() {
    if (!left || hush) return;
    const u = useRun;
    if (!u || u.base === j || !u.flow.hasAttribute('data-pend')) { left.clear(); return; }
    left.note(j, u.base.hero, { n: useInfo.get(u.flow)?.name || '', cmd: u.cmd, adv: u.adv0 || 0, facts: [...(sess ? memoOf(sess) : memo) || []], rolls: [...sess?.ids.keys() || []] });
  }
  /** Шаги карточки дошли до конца или пошли дальше (data-pend). */
  const useSee = new MutationObserver(noteUse);
  // ВОЛНА ПОСЛЕ ЗАКЛИНАНИЯ («Спросить», «Летит сам»): заклинание сначала доигрывают до конца, со всеми его бросками и
  // вопросами. Окон на экране не осталось — тогда вопрос или к20. Заклинание отменили — и волны нет.
  /** @type {{k: string, n: number} | null} */
  let surgeOf = null;
  const castKey = (/** @type {any} */ c) => `${c.t}:${c.spell || c.id || ''}`;
  let finger = false;
  let lifted = -1000;
  /** Палец на экране или только что поднят: само нажатие (click) приходит чуть позже. */
  const touched = () => finger || performance.now() - lifted < 80;
  const typing = () => /^(INPUT|TEXTAREA)$/.test(app.isConnected ? document.activeElement?.tagName || '' : '');
  const surgeWatch = () => {
    if (!surgeOf) return;
    const w = surgeOf;
    if (steps.filter((c) => castKey(c) === w.k).length < w.n) { surgeOf = null; return; }
    if (finger || roll2?.isOpen || drawer.open || app.querySelector('.app-notice:not(.is-off), .drawer-layer .drawer.is-in')) { setTimeout(surgeWatch, 160); return; }
    surgeOf = null;
    // прошлая волна не доиграна: новая не бросается поверх, карточка напоминает про неё
    if (surgeWay() === 'ask' || j.hero.state?.surge) { surgeOpen(ctx, !j.hero.state?.surge); return; }
    rollWin().alone(() => ctx.play({ t: 'surge', how: 'd20', step: true }), () => { draw(); if (j.hero.state?.surge?.due) surgeOpen(ctx, false); });
  };
  /** Команды, после которых идёт уже другой ход: кубики, увиденные до отмены, к нему не относятся. */
  const MOVES_ON = /^(turn|rest|time)\.|^fight\.(start|end)$/;
  /** Команды, с которых начинается применение. */
  const USE_CMDS = new Set(['cast', 'use', 'attack', 'summon.attack', 'summon.use', 'surge', 'surge.pick']);
  // СДЕЛАЛ ДЕЛО, И ОКНО УШЛО САМО (Алексей 2026-12-23: «я хочу, чтобы все после использования закрывались»; 2026-12-25:
  // «нужно было нажимать на крестик… это очень замедляет процесс»). Уходить ли окну, решает одно правило (leave.js);
  // здесь оно исполняется. Остаётся окно и пока дело не кончено: летят кубики (тогда закроет окно броска), идут шаги
  // (data-pend), задан вопрос (.app-notice), есть что ответить (data-more), дело само открыло следующее окно, ядро отказало.
  // Проверки: tests/ui/leave.test.js, tests/ui/use-close.test.js.
  /** В открытом окне сделано дело с кубиками: закроется вместе с окном броска. */
  let usedCard = false;
  /** Счёт команд с кубиками: применение и бросок следом могут прийти одним нажатием. */
  let diceN = 0;
  /** Счёт отказов: из нескольких команд подряд последняя не прошла — окно остаётся со словами отказа. */
  let noN = 0;
  /** Почему шаг, который играют сейчас, не последний (ctx.stay). */
  let holdWhy = '';
  /** Карточка ждёт игрока: вопрос, продолжение или незаконченные шаги. @param {Element|null} [flow] узел шагов, из которого применили */
  const cardWaits = (flow) => {
    const card = app.querySelector('.drawer-layer .drawer.is-in');
    return !!app.querySelector('.app-notice:not(.is-off)') || !!drawer.sec?.querySelector('[data-more]') || (!!flow && !!card?.contains(flow) && flow.hasAttribute('data-pend'));
  };
  /**
   * Уходят окна, через которые пришли к делу. Шторки остаются обе (Алексей 2026-12-29: «шторку самим не надо закрывать»):
   * сделанное видно на нажатой плитке, закрывает шторку игрок. Сама она уходит, только когда герой сменил облик и
   * переворачивается весь лист (draw).
   */
  const leaveAll = () => drawer.hide();
  /** Дело без кубиков: когда окно дорисовало свой итог, закрыть его, если ждать нечего. */
  const closeUsed = () => {
    const flow = app.querySelector('.drawer-layer .drawer.is-in [data-use-flow]');
    const n = diceN, no = noN, was = new Set(drawer.pages);
    queueMicrotask(() => {
      if (n !== diceN || no !== noN || roll2?.isOpen || cardWaits(flow)) return;
      const [now] = drawer.pages.slice(-1);
      if (now && !was.has(now) && !now.spec?.end) return; // дело само открыло следующее окно
      leaveAll();
    });
  };
  /** Узел шагов, из которого сейчас играют: тот, что уже в окне, иначе шаги открытой карточки. */
  const useFlowNow = () => {
    if (/** @type {any} */ (globalThis).APP_TRAY_OFF) return null;
    if (roll2?.useFlow) return roll2.useFlow;
    if (useLast?.isConnected && useLast.closest('.drawer-layer .drawer') && useInfo.has(useLast)) return useLast;
    const f = app.querySelector('.drawer-layer .drawer [data-use-flow]');
    return f instanceof HTMLElement && useInfo.has(f) ? f : null;
  };
  /** @param {HTMLElement} flow @returns {import('./roll2.js').UseSpec} */
  const useSpecOf = (flow) => ({ flow, .../** @type {{name: string}} */ (useInfo.get(flow)), slot: useRun?.slot, undo: useUndo, done: useDone });
  // карточка под окном применения сменилась или закрылась (шаг открыл другую карточку, отказ увёл на другую вкладку,
  // бросок отменён): применение ушло вместе с ней — окно уходит без вопросов
  drawer.watch((what) => {
    roll2?.endUse();
    // зовётся до перемены: карточка, в которой выбрали режим, уйдёт следом
    if (adv) queueMicrotask(advSweep);
    if (what !== 'hide') return;
    useRun = null;
    noteUse();
    payTurn();
    usedCard = false;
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
  // «Просто посмотреть»: нажатия не сохраняются, начатый уровень тоже
  const growKv = opts.party?.readonly ? null : modeKv;
  /** Память о незаконченном применении; в просмотре и на стенде её нет. */
  const left = growKv && opts.save?.id ? makeUnfinished(growKv, opts.save.id) : null;
  let coins = (() => { try { return modeKv?.getItem(COINS_KEY) !== '0'; } catch { return true; } })();
  /** На какой кнопке сейчас живёт вкладка. @param {string} id */
  // на планшете и компьютере обе стороны монетки лежат рядом: одна кнопка, переворачивать нечего
  const slot = (id) => (coins || wide() ? slotOf(id) : id);
  /** Значок стороны. Скин рисует его по имени раздела (cover.css, data-icon), а не по кнопке: у монетки кнопка одна, а разделов два. @param {string} id */
  const tabIcon = (id) => { const x = icon(id, 'tab-ic'); x.dataset.icon = id; return x; };
  for (const t of TABS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab';
    b.dataset.tab = t.id;
    const lbl = document.createElement('span');
    lbl.className = 'tab-n';
    b.append(tabIcon(t.icon), lbl);
    if (FLIPS[t.id]) face[t.id] = slotOf(tab) === t.id ? tab : t.id;
    showFace(b, t.id);
    // уже на «Бое»: повторное нажатие включает бой, ещё одно выключает (вне боя «Начать бой» есть и в шторке монеты хода)
    // уже на монетке («Персонаж», «Предметы»): повторное нажатие переворачивает её на другую сторону
    b.addEventListener('click', () => {
      if (wide()) {
        if (slot(tab) !== t.id) { tab = t.id; drawer.hide(); draw(); } else if (t.id === 'fight') toggleFight(ctx);
        return;
      }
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
    /** @type {Element} */ (b.querySelector('.tab-ic')).replaceWith(tabIcon(t.icon));
    /** @type {HTMLElement} */ (b.querySelector('.tab-n')).textContent = t.n;
    const other = !b.classList.contains('is-coin') ? '' : FLIPS[b.dataset.tab || ''] === id ? b.dataset.tab : FLIPS[b.dataset.tab || ''];
    const on = TABS.find((x) => x.id === other);
    if (on) /** @type {HTMLElement} */ (b.querySelector('.tab-n')).dataset.alt = on.n;
    b.setAttribute('aria-label', on ? `${t.n}. Нажмите ещё раз, чтобы перевернуть на «${on.n}»` : t.n);
    if (had) bar2.side(b); // из-за монетки выглядывает теперь другая сторона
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
   * Крутится сама монетка под значком, вкладка держится за лист (flipBody, tabbar2.js).
   * @param {HTMLButtonElement} b @param {string} slot
   */
  function flipTab(b, slot) {
    const to = face[slot] === slot ? FLIPS[slot] : slot;
    const target = TABS.find((x) => x.id === to);
    if (!target) return;
    face[slot] = to;
    tab = to;
    const dir = to === slot ? -1 : 1; // туда и обратно монетка крутится в разные стороны
    b.dataset.flip = '1';
    draw();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || typeof b.animate !== 'function';
    if (still) { delete b.dataset.flip; showFace(b, to); return; }
    const P = 'perspective(120px)';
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

  // порядок вкладок игрок меняет сам: удержал — правка, перетащил, удержал ещё раз — закрепил (tab-order.js)
  const tabOrder = mountTabOrder(app, bar, { ids: TABS.map((t) => t.id), kv: opts.party?.kv, moved: () => bar2.edge(), still: () => wide() === 'land' || wide() === 'desk' });
  // панель вкладок (tabbar2.js): постоянные места, слово у каждой вкладки, видна вторая сторона монетки
  const bar2 = mountBar2(app, bar, { other: (b) => {
    const id = b.dataset.tab || '';
    if (!coins || wide() || !FLIPS[id]) return null;
    const t = TABS.find((x) => x.id === (b.dataset.face === id ? FLIPS[id] : id));
    return t ? { n: t.n, icon: t.icon } : null;
  } });

  // подписи вкладок одним размером: самая длинная («Призванные», «Экипировка») целиком внутри своей плитки
  const refit = fitLabels(bar, '.tab-n', '--tab-fit', (n) => {
    const t = /** @type {HTMLElement} */ (n.parentElement);
    return t.hidden ? Infinity : t.clientWidth - 4;
  });

  /** Справка по нажатию знает правила стола: сменились — словарь собирается заново. @type {() => void} */
  let learnNames = () => {};
  /** Лист героя по правилам его стола. */
  const know = () => {
    const was = rules;
    rules = tableOf(opts.rules, j.hero);
    if (was !== rules) learnNames();
    return derive(j.hero, rules);
  };
  let sheet = know();
  /** Команды шагов журнала (для подписи «отменить что»): идут вровень с j.past; шаги до открытия листа неизвестны. */
  /** @type {any[]} */
  let steps = [];
  /** «Отменить» упёрлось в перекладывание с партией, и игроку об этом сказано: номер перекладывания (post.js). Второе нажатие идёт дальше. */
  let told = 0;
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
  };
  const advSweep = () => { if (adv && !advNow()) advAuto(0); };
  /** Бросок отменён: режим снова тот, что был до него. @param {number} v */
  const advBack = (v) => { if (advAt !== 'side') advAt = 'back'; advAuto(v); };
  /** Лист после отмены встал: режим держится за карточку, которая теперь открыта (нет никакой — гаснет). */
  const advSeat = () => {
    if (adv && advAt !== 'side') advAt = drawer.page;
    advSweep();
  };

  /** Команды до броска на копии героя: что полетит. @param {any} from журнал, от которого считать @param {any[]} cmds @param {any[]} on */
  function peekFrom(from, cmds, on) {
    let jj = from;
    const now = Date.now();
    for (const c of cmds.slice(0, -1)) {
      const r = play(jj, c, rules, { now });
      if (r.no) return { no: r.no };
      jj = r.journal;
    }
    const base = jj;
    for (const p of on.flatMap((x) => x.pre || [])) {
      const r = play(jj, p, rules, { now });
      if (r.no) return { no: r.no };
      jj = r.journal;
    }
    const last = cmds[cmds.length - 1];
    const r = play(jj, withOn(last, on), rules, { now });
    if (r.no) return { no: r.no };
    const kinds = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll').map((/** @type {any} */ e) => e.kind);
    const spec = rollQuery(last, derive(r.journal.hero, rules), kinds, rules) ? { cmd: last, base, on, rolled: kinds } : null;
    return { events: r.events || [], spec };
  }

  /** @type {SheetCtx} */
  const ctx = {
    get sheet() { return sheet; },
    get hero() { return j.hero; },
    get rules() { return rules; },
    get unfinished() { return roll2?.isOpen ? 'roll' : ctx.levelBegun() ? 'level' : j.hero.state?.surge ? 'surge' : undefined; },
    get adv() { return advNow(); },
    advSweep,
    drawer,
    setAdv(v, from) { adv = v; advAt = from || drawer.page; draw(); },
    play(cmd, onRedo) {
      const before = j;
      const stepsBefore = steps;
      const same = !!memo && !noMemo;
      const flowEl = useFlowNow();
      const card = drawer.open && !roll2?.isOpen ? drawer.spec : null;
      // окно бросков открыто: команда продолжает его (атака, «Попал», урон; лучи по одному) — счёт бросков идёт дальше
      const cont = roll2?.isOpen && sess ? sess : null;
      const adv0 = advNow();
      const ord0 = cont ? cont.ord : new Map();
      const now = Date.now();
      let r = noMemo ? (opts.dice ? playFeed(j, cmd, [], now, undefined, 1) : play(j, cmd, rules, { now })) : playKnown(j, cmd, factsJoin(memo, cont?.facts), ord0, now);
      // шаг назад: монеты и вещи, перешедшие с тех пор в партию или из неё, остаются там, где они теперь (store/post.js)
      if (cmd.t === 'undo' && !r.no) {
        const up = party.post.catchUp(r.journal), num = before.num || 0;
        // последним было перекладывание, а не ход: молча отменить ход до него нельзя (ПТ-4)
        const last = !up.no && num > (r.journal.num || 0) && told !== num;
        if (last) told = num;
        r = last ? { ...r, journal: before, events: [], no: { code: 'party-last', go: 'party', n: PARTY_LAST } } : up.no ? { ...r, journal: before, events: [], no: up.no } : { ...r, journal: up.journal };
      }
      if (!r.no) {
        // первая команда из карточки с шагами начинает применение: «Отменить всё» вернёт лист сюда
        if (flowEl && USE_CMDS.has(cmd.t) && useRun?.flow !== flowEl) {
          useRun = { flow: flowEl, base: before, steps: stepsBefore, adv0, cmd };
          useSee.disconnect();
          useSee.observe(flowEl, { attributes: true, attributeFilter: ['data-pend'] });
        }
        // какой ячейкой наложили: шапка окна броска называет этот круг и его кости, а не свои у заклинания (ПМ-8)
        if (useRun && r.out?.cast?.slot !== undefined) useRun.slot = r.out.cast.slot;
        if (hasDice(r.events)) diceN++;
        if (MOVES_ON.test(cmd.t)) memo = null;
        const leave = card ? leaveAfter(cmd, r, hasDice(r.events), card, holdWhy) : 'окна нет';
        if (leave === LEAVE) {
          if (hasDice(r.events)) usedCard = true; else closeUsed();
        }
        j = r.journal;
        if (cmd.t === 'undo') steps = steps.slice(0, Math.max(0, steps.length - (before.past.length - j.past.length)));
        else if (r.step) steps = [...steps, cmd].slice(-j.past.length);
        const sheetWas = sheet;
        sheet = know();
        live.did(cmd, hasDice(r.events));
        const rode = rider(cmd, hasDice(r.events), rules);
        if (rode) live.did(rode);
        glass.take(j.hero, cmd.t === 'undo');
        panelLive.take({ hero: before.hero, sheet: sheetWas }, { hero: j.hero, sheet }, rode || cmd, !rode && hasDice(r.events));
        pipsLive(app, cmd);
        if (r.out?.cast?.surgeAsk && (surgeWay() !== 'self' || j.hero.state?.surge?.auto)) { const k = castKey(cmd); surgeOf = { k, n: steps.filter((c) => castKey(c) === k).length }; setTimeout(surgeWatch, 420); }
        magic?.refresh();
        const win = rollWin();
        if (cmd.t !== 'undo' && win.again(r.events || [], cmd)) {
          // поменялся бросок, что лежит в лотке (Везунчик, переброс, кость к итогу): лоток пересчитал итог у себя,
          // шторка под ним — тем же путём, что после применённого до броска (onRedo), чтобы под лотком ждало верное число
          if (pending) pending.after = j;
          if (sess) sess.ord = factsPut(sess, r.events, sess.ord, true).ord;
          // умение поменяло кубики (Пронзатель): экрану нужен итог прежней команды с новыми числами, а не ответ самого умения
          const moved = resultMoved(pending?.r, r);
          if (moved && pending) pending.r = moved;
          pending?.onRedo?.(moved || { ...r, events: (r.events || []).filter((/** @type {any} */ e) => e.t !== 'roll' || e.re) });
        } else if (cmd.t !== 'undo') {
          const kinds = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll').map((/** @type {any} */ e) => e.kind);
          const spec = rollQuery(cmd, sheet, kinds, rules) && rolled(cmd, r.events || []) ? { cmd, base: before, steps: stepsBefore, after: j, on: [], onRedo, rolled: kinds, ord0 } : null;
          pending = { base: before, steps: stepsBefore, after: j, onRedo, ord0, made: [], adv0, r };
          // окно бросков открывается этим броском — «Назад» вернёт лист сюда (атака, «Попал» и урон — одно окно)
          if (hasDice(r.events) && !win.isOpen) sess = { base: before, steps: stepsBefore, onRedo, facts: new Map(), ord: new Map(), ids: new Map(), adv0 };
          // выбранные рукой преимущество или помеха действуют на один бросок (Алексей 2026-12-23: «оно само потом на
          // обычную не возвращается после броска, так плохо»): к20 брошен с этим режимом — режим вернулся на «Обычный».
          // Режим от состояния или включённого умения считает ядро, его это не касается. Бросок отменили или вернули
          // «Назад» — режим тот же, что был до него (cancelRoll, backRoll, useUndo).
          if (adv && (cmd.adv !== undefined || cmd.near) && (r.events || []).some((/** @type {any} */ e) => e.t === 'roll' && !e.re && e.dice?.some((/** @type {any} */ d) => d.d === 20))) advAuto(0);
          if (hasDice(r.events) && sess) {
            const put = factsPut(sess, r.events, ord0, true);
            sess.ord = put.ord;
            pending.made = put.made;
          }
          win.show(r.events || [], spec, cancelRoll, same && hasDice(r.events), flowEl && useRun?.flow === flowEl && hasDice(r.events) ? useSpecOf(flowEl) : undefined);
          moreByDefault(r.events || []);
        }
        keep();
        app.dispatchEvent(new CustomEvent('app-played', { detail: { cmd, leave } }));
      } else {
        noN++;
        // вопрос ядра (need): прочёл ли его экран. Не прочёл — он его пропустил, и спросит общая записка (ОБ-2)
        const no = r.no, { need } = no;
        let heard = !need;
        if (need) r = { ...r, no: Object.defineProperty({ ...no }, 'need', { enumerable: true, get: () => { heard = true; return need; } }) };
        // отказ ядра слышит весь лист: кто его не показал сам, за того покажет общая записка (refuse.js)
        app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd, no, heard: () => heard } }));
      }
      return r;
    },
    stay(why, fn) {
      const was = holdWhy;
      holdWhy = why;
      try { return fn(); } finally { holdWhy = was; }
    },
    leave: () => leaveAll(),
    /**
     * Что полетит, если нажать: команды проигрываются на копии героя, лист не меняется (низ карточки, throw-card.js).
     * Числа отсюда не показываются никому, нужны только кости и прибавки. @param {any[]} cmds @param {any[]} on выбранные усиления
     */
    peek(cmds, on = []) {
      const r = peekFrom(j, cmds, on);
      if (!r.no) return r;
      // действие этого хода уже потрачено: что полетит, карточка говорит всё равно, а что сделать, скажет нажатие
      const st = j.hero.state;
      if (!st?.turn && !st?.sum?.length) return r;
      const calm = { ...j, hero: { ...j.hero, state: { ...st, turn: undefined, ...(st.sum ? { sum: st.sum.map((/** @type {any} */ x) => ({ ...x, used: undefined })) } : {}) } } };
      const free = peekFrom(calm, cmds, on);
      return free.no && !free.no.need ? r : free;
    },
    /** Бросок прямо с карточки: она остаётся в руке, рука её опускает. @param {HTMLElement} from @param {any[]} on @param {number} k @param {() => void} fire */
    throwFrom(from, on, k, fire) {
      const w = rollWin();
      const sec = from.closest('.drawer, .r3-card');
      w.arm(sec ? { node: /** @type {HTMLElement} */ (sec.cloneNode(true)), rect: sec.getBoundingClientRect() } : null);
      fire();
      w.fire(on, k);
    },
    /** Оставшиеся лучи одним броском. */
    throwAll: () => rollWin().together(),
    // карточка с шагами применения называет свой узел шагов: бросок из неё откроет окно применения
    useFlow(flow, info) { useInfo.set(flow, info); flow.dataset.useFlow = '1'; useLast = flow; },
    // место шагов в окне применения, если оно сейчас открыто (умение дорисовывает свой итог туда)
    useDock: () => roll2?.useDock() || null,
    useOn: () => !(/** @type {any} */ (globalThis).APP_TRAY_OFF),
    useClose() {
      if (!roll2?.useFlow) return;
      memo = null;
      roll2.endUse();
      useDone();
    },
    trayAsk: (list) => rollWin().ask(list),
    trayNames: (map) => { if (roll2?.isOpen) roll2.names(map); },
    trayTotal: (o) => { if (roll2?.isOpen) roll2.total(o); },
    trayFlat: (v, mean, e) => !!roll2?.isOpen && roll2.flat(v, mean, e),
    trayMean: (text) => { if (roll2?.isOpen) roll2.mean(text); },
    trayMore: (roll, t, stay) => rollWin().more(roll, typeof t === 'function' ? t : () => afterItems(ctx, roll, t), stay),
    redraw: () => draw(),
    go(id) { if (wide()) id = slotOf(id); if (TABS.some((t) => t.id === id)) { tab = id; drawer.hide(); draw(); } },
    ui,
    get lastCmd() { return j.past.length && steps.length ? steps[steps.length - 1] : null; },
    get canUndo() { return j.past.length > 0; },
    grow: (o) => pathSheet(ctx, '', o),
    level: (from = null, n = 0, cls, redo) => levelNow().open(from, n, cls, redo),
    raise: opts.raise,
    levelUndone: () => levelNow().undone(),
    levelBegun: () => !!level?.begun() || levelBegun(growKv, opts.save?.id, j.hero, rules),
    // кнопка «Открыть заклинания» у отказа: правая шторка с магией (на стенде с «Партией» справа — вкладка «Бой»)
    openMagic: () => { if (wide() === 'desk') magicNow().find('spells'); else if (wide()) ctx.go('magic'); else if (opts.right === 'party') ctx.go('fight'); else magic.open(); },
    // «Выйти в начальное меню» из шторки «Настройки» (шестерёнка на портрете): в приложении копия уходит на сервер,
    // на стенде просто главная приложения
    save: opts.save,
    learn: opts.learn,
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
  learnNames = () => { bindDesc(ctx); };
  learnNames();
  // отказ ядра всегда виден: записка и рамка на том, что мешает (refuse.js)
  mountRefuse(app, ctx);
  // название или состояние вне шторки (на вкладке, в боковых шторках): описание открывается шторкой листа
  app.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc]')) : null;
    if (!t || t.closest('.drawer-layer')) return;
    // слово-правило отвечает подсказкой у самого слова, название вещи — карточкой от него (hint.js)
    if (!t.closest('.card-hint') && wordHint(ctx, app, t)) return;
    if (t.dataset.tip) tipSheet(ctx, t.dataset.tip);
    else if (t.dataset.desc) descSheet(ctx, t.dataset.desc);
  });
  // левая шторка «Все броски»: свайп вправо на любом окне
  const side = mountSide(app, ctx);
  app.dataset.side = '1';
  /** @type {any} */ (ctx).openSide = () => side.open();
  // правая шторка «Партия»: свайп влево на любом окне
  const party = mountParty(app, ctx, opts.party, {
    journal: () => j,
    // бросок идёт (кубик в руке, окно применения), палец на экране или игрок печатает: герой и лист сейчас не меняются
    busy: () => !!roll2?.isOpen || finger || typing() || borning(),
    touched,
    play: (e) => live.play(e),
    waits: () => owed,
    adopt(j2, cmds, deal) {
      const before = { hero: j.hero, sheet };
      j = j2;
      sheet = know();
      if (!app.isConnected) return; // поверх идёт урок: лист покажет нового героя, когда вернётся
      for (const cmd of cmds) {
        live.did(cmd);
        panelLive.take(before, { hero: j.hero, sheet }, cmd, false);
      }
      const way = deal && moveCmd(ctx, deal);
      if (way) live.did(way);
      party.touch();
      magic?.refresh();
      draw();
    },
  });
  /**
   * Лист вернулся к прежнему герою (отменили бросок или применение): он догоняет партию. Догнать нельзя — остаёмся здесь.
   * @param {import('../core/journal.js').Journal} base
   */
  const caught = (base) => {
    const up = party.post.catchUp(base);
    return up.no ? j : up.journal;
  };
  // вкладка «Партия» внизу рисует то же, что шторка
  // что из героя видит партия (core/see.js): не ход игры, «↶» это не возвращает, поэтому и начатый бросок помнит новый выбор
  ctx.partyHides = () => party.shows;
  ctx.partySee = (/** @type {any} */ ch) => {
    j = seeSet(j, ch);
    for (const x of /** @type {any[]} */ ([useRun, pending, sess])) if (x) for (const k of ['base', 'after']) if (x[k]) x[k] = seeSet(x[k], ch);
    keep();
  };
  ctx.partyHand = () => party.hand();
  ctx.partyWhole = () => !!party.party?.whole;
  ctx.partyMates = () => party.mates();
  ctx.partyTab = (/** @type {HTMLElement} */ pane, /** @type {HTMLElement | undefined} */ next) => party.mountTab(pane, next);
  // правая шторка «Умения и магия» (magic2.js): свайп влево; строится при первой надобности
  /** @type {ReturnType<typeof mountMagic2> | null} */
  let magic2 = null;
  const magicNow = () => (magic2 ||= mountMagic2(app, ctx));
  const magic = {
    open: () => magicNow().open(),
    close: () => magic2?.close(),
    get isOpen() { return !!magic2?.isOpen; },
    get panel() { return magicNow().panel; },
    get dim() { return magicNow().dim; },
    prep: () => magicNow().prep(),
    unprep: () => magicNow().unprep(),
    refresh: () => magic2?.refresh(),
  };
  /** @type {any} */ (ctx).magicTab = (/** @type {HTMLElement} */ pane) => {
    let host = pane;
    if (!pane.matches('.w-magic')) {
      host = document.createElement('div');
      host.className = 'w-magic';
      pane.append(host);
    }
    magicNow().dock(host);
  };
  // окно нового уровня (level.js): строится при первой надобности; начатый уровень помнит устройство
  /** @type {ReturnType<typeof mountLevel> | null} */
  let level = null;
  const levelNow = () => (level ||= mountLevel(app, ctx, opts.raise ? { kv: opts.raise.kv, id: 'new' } : { kv: growKv, id: opts.save?.id }));
  // поверх карточки и окна уровня боковые шторки не открываются
  // на планшете и компьютере шторок нет: броски и умения лежат страницами
  mountSwipe(app, { get left() { return wide() ? undefined : side; }, get right() { return wide() ? undefined : opts.right === 'party' ? party : magic; }, drawer: { get open() { return drawer.open || !!level?.isOpen; } } });

  /** Видна ли вкладка: по бою, архиву и призванным. @param {any} t @param {boolean} inFight */
  const shownTab = (t, inFight) => (!t.archived || !!opts.archive) && (inFight || !t.fight) && (!t.wide || (!!wide() && wide() !== 'desk'))
    && (!t.sum || (j.hero.state?.sum?.length ?? 0) > 0 || (ctx.sheet?.acts || []).some((/** @type {any} */ a) => a.id === 'drake-companion'));

  /** Какая вкладка будет открыта (до перерисовки): ушедшая из-за боя сменяется «Боем». */
  function tabNow() {
    const inFight = !!j.hero.state?.turn;
    const t = TABS.find((x) => x.id === tab);
    return t && shownTab(t, inFight) ? tab : 'fight';
  }

  // облик принят или снят — лист переворачивается другой стороной (turn-over.js). Место одно на все выходы из облика: сам
  // снял, хиты существа кончились, вышло время, «отменить» — все они меняют sheet.look, а он сравнивается здесь
  const free = () => !roll2?.isOpen && !covered(app);
  const over = turnOver(pane, free);
  // живые эффекты: лист сменился — событие видно на нём самом (live/live.js)
  warmPics();
  learnKin(rules); // у вещей рисунок один на род дела: какой вещи какой, видно из правил
  const live = mountLive(app, { free, rules: () => rules, effects: EFFECTS });
  // действует и кончилось: материал внутри плитки (live/glass.js)
  const glass = mountGlass(app);
  // рисунки эффектов этого героя собираются заранее, пока лист просто открыт (live/prepare.js)
  const prepare = mountPrepare(app, free);
  // лист закрыт шторкой — событие играет в её плитке (live/panel.js)
  const panelLive = mountPanelLive(app, {
    rules: () => rules, wide: () => !!wide(),
    panels: () => [side, magic].filter((x) => x.isOpen).map((x) => x.panel),
    busy: () => !!roll2?.isOpen || !!app.querySelector('.drawer-layer:not([hidden]), .party-layer:not([hidden]), .app-notice'),
    // у события большой эффект на самом листе (призвали, вылечились). Шторка стоит: своя плитка отвечает сразу ('both'), а
    // лист сыграет, когда шторку закроют. Лист переворачивается или шторка стоит рядом с ним — играет только он ('sheet')
    big: (a, b, cmd, host) => {
      const e = host !== side.panel && EFFECTS.find((x) => !x.undo && !!x.when({ a: { ...a, tab: tabNow() }, b: { ...b, tab: tabNow() }, cmds: [cmd, ...soaked(cmd, rules)], app, rules }));
      // дело сменило и сам лист (проекция духа, облик ужаса): перевернётся он, а не шторка, — играть на нём, если там «Бой»
      // хиты дало дело со своим рисунком: играет он в своей плитке, а не общее «прибавилось» у сердца
      const gave = !!e && ((!!PART_WAYS[cmd.spell || cmd.act] && ['body.temp', 'body.heal'].includes(e.id)) || (e.id === 'body.hurt' && bleeds(cmd, rules)));
      // на широком экране шторка стоит рядом с листом: то, что держат вниманием (смена обличья), играет в ней, под пальцем
      const aside = !!wide() && !!cmd.spell && b.hero.state?.conc?.id === cmd.spell;
      const turns = a.sheet.look?.key !== b.sheet.look?.key;
      if (!e || ((['ties.focus', 'tile.deed', 'events.soul', 'fate.light'].includes(e.id) || gave) && !(tabNow() === 'fight' && turns && !aside))) return '';
      return wide() || turns || e.look ? 'sheet' : 'both';
    },
  });
  /** Чей лист показан: ключ облика, '' — свой; undefined — ещё ничей. @type {string | undefined} */
  let lookShown;
  /** Облик сменился посреди броска (Драконоподобное превращение: само наложение ещё и дышит): лист перевернётся, когда окно броска уйдёт. */
  let turnOwed = false;
  const payTurn = () => { if (turnOwed) requestAnimationFrame(() => { if (turnOwed && !useRun) draw(); }); };

  const pages = mountWide(app, ctx, { pane, bar, side, magic, tabs: TABS, tabBtns, tabOf: () => tab, setTab: (id) => { tab = id; draw(); }, redraw: () => { draw(); refit(); } });
  let shownSet = '';
  function draw() {
    sheet = know();
    glass.take(j.hero);
    prepare(j.hero, sheet);
    if (hush) { late = true; return; }
    late = false;
    const look = sheet.look?.key || '';
    const fx = live.take({ hero: j.hero, sheet, tab: tabNow() }, panelLive.owns && !panelLive.shares);
    turnOwed = !!useRun && !!roll2?.isOpen && lookShown !== undefined && lookShown !== look;
    const turn = lookShown !== undefined && lookShown !== look && !turnOwed && !fx?.look && !(wide() && panelLive.holds) ? over.take(look ? 1 : -1) : null;
    if (!turn) over.settle();
    if (!turnOwed) lookShown = look;
    // «Персонаж» и «Общение» рисуют свою шапку страницы (портрет, имя), общая там не нужна
    const own = ['char', 'talk', 'fight', 'field', 'summon', 'bag', 'gear', 'party', 'magic'].includes(tabNow());
    if (own) head.replaceChildren();
    else {
      drawHead(head, j.hero, sheet, rules, () => ctx.grow());
      head.append(gearBtn());
    }
    // призванных нет — без «Призванных»; открытая вкладка, которая ушла, сменяется «Боем»
    const inFight = !!j.hero.state?.turn;
    const shown = (/** @type {any} */ t) => shownTab(t, inFight);
    if (!shown(TABS.find((x) => x.id === tab))) tab = 'fight';
    if (wide()) tab = slotOf(tab); else pages.off();
    // лист «Умений» со вкладки снимается до перерисовки: вкладка положит его заново
    if (wide() !== 'desk') magic2?.dock(null);
    const seen = TABS.filter(shown).map((t) => t.id).join();
    // в бою вкладка «Бой» ровно горит красным и подписана «В бою», без мигания
    tabBtns.fight.classList.toggle('is-war', inFight);
    /** @type {HTMLElement} */ (tabBtns.fight.querySelector('.tab-n')).textContent = inFight ? 'В бою' : 'Бой';
    tabBtns.fight.setAttribute('aria-label', inFight ? 'Бой идёт: нажмите, чтобы закончить' : (tab === 'fight' ? 'Бой: нажмите, чтобы начать' : 'Бой'));
    for (const t of TABS) {
      const b = tabBtns[t.id];
      if (!b) continue;
      b.hidden = !shown(t) || ((coins || !!wide()) && !!t.back);
      b.classList.toggle('is-coin', coins && !wide() && !!FLIPS[t.id]);
      const on = slot(tab) === t.id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
      if (!coins || wide()) { if (!b.dataset.flip) showFace(b, t.id); }
      else if (FLIPS[t.id]) {
        // монетка лежит той стороной, что открыта
        if (on) face[t.id] = tab;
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
    if (wide()) pages.draw(t);
    else {
      if (t.top) pane.append((t.head || heroTop)(ctx, t.top(ctx)));
      if (t.mount) t.mount(pane, ctx);
      else drawSoon(pane, t.n);
    }
    if (turn || (fx?.look && !turnOwed)) {
      // сначала закрываются все окна: переворачивается чистый лист
      drawer.hide();
      side.close();
      magic.close();
      party.close();
      turn?.();
    }
    level?.refresh();
    fx?.after();
    drawer.relight();
    party.eyes();
  }

  /** «Герои»: на главную и удаление героя (удаляет только второе нажатие). */
  /**
   * К броску в лотке применили умение (или сняли его, или мастер сказал «с преимуществом»), пока кубик в руке:
   * лист возвращается к герою до броска, применённое тратится, бросок идёт заново (число никто не видел).
   * @param {any} spec бросок лотка @param {{add?: any, drop?: string, adv?: number}} change
   */
  /** @type {{base: any, steps: any[], after: any, onRedo?: (r: any) => void, ord0?: Map<string, number>, made?: string[], r?: any, adv0?: number} | null} последний бросок в лотке — для «Отменить бросок» (ord0, made — его место в памяти кубиков) */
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
  // И живёт только в том же ходу: пошёл другой ход, начался или кончился бой, прошёл отдых или время — та же атака теперь
  // другая, и кубик у неё новый (MOVES_ON). Раньше отменённая единица возвращалась и в следующем раунде (СМ-8).
  /** @typedef {Map<string, Record<number, number[]>>} Facts бросок («attack|scorching-ray|#1») → грани → числа по порядку */
  /** @type {Facts | null} числа, что лежали на столе до «Назад» или «Отменить всё» */
  let memo = null;
  let noMemo = false;
  /**
   * Окно бросков с его начала: facts — числа каждого его броска (и те, что потом убрали: убранный кубик не вернётся
   * другим числом); ord — сколько бросков каждого вида уже было; ids — номер броска в журнале → его имя в facts.
   * @typedef {{base: any, steps: any[], onRedo?: (r: any) => void, facts: Facts, ord: Map<string, number>, ids: Map<string, string>, adv0?: number, old?: Facts}} Sess
   */
  /** @type {Sess | null} */
  let sess = null;
  /** @param {any[]} [events] */
  const hasDice = (events) => (events || []).some((e) => e.t === 'roll' && e.dice?.length);
  /** @typedef {{d: number, v: number}} Draw число, которое взяло ядро: грани и что выпало */
  /**
   * Кубик этого просчёта: честный. Только в уроке «Обучения» (opts.dice) у каждого кубика по порядку заданное число,
   * чтобы слова урока совпали с тем, что выпало. from — с какого числа ряда начать (переброс берёт следующее).
   */
  const tosser = (from = 0) => {
    /** @type {Record<number, number>} */
    const n = {};
    return (/** @type {number} */ sides) => {
      n[sides] = (n[sides] ?? from - 1) + 1;
      const row = opts.dice?.[sides];
      return row ? row[Math.min(n[sides], row.length - 1)] : 1 + uniform(sides);
    };
  };
  /**
   * Сыграть команду на известных числах, дальше честный crypto. feed — числа по порядку, как их брало ядро, или память
   * по виду кости (грани → числа по порядку). @param {any} jj @param {any} cmd @param {Draw[] | Record<number, number[]>} feed
   * @param {number} now @param {Draw[]} [took] сюда — какие числа ядро взяло
   */
  const playFeed = (jj, cmd, feed, now, took, from = 0) => {
    const line = Array.isArray(feed) ? [...feed] : null;
    const q = new Map(Array.isArray(feed) ? [] : Object.entries(feed).map(([d, v]) => [Number(d), [...v]]));
    if (took) took.length = 0;
    const toss = tosser(from);
    return play(jj, cmd, rules, {
      now,
      src: (/** @type {number|undefined} */ n) => {
        if (!n) return cryptoSource();
        const f = line ? (line[0]?.d === n ? line.shift()?.v : undefined) : q.get(n)?.shift();
        const own = toss(n), v = f ?? own;
        took?.push({ d: n, v });
        return v - 1;
      },
    });
  };
  /**
   * Вид броска: такие же броски различаются счётом. У Снаряда хаоса вид урона решают сами кости, поэтому в имя он не входит:
   * иначе другое число на к8 было бы уже «другим броском», и его кости терялись. @param {any} e
   */
  const rollKey = (e) => `${e.kind || ''}|${e.of || ''}|${rules.spells.get(e.of)?.hook === 'chaos-bolt' ? '' : (e.tags || []).join(',')}`;
  /**
   * Числа одного броска в том порядке, в каком их брало ядро. Кость, переброшенная правилом самого броска (Сражение
   * большим оружием), легла дважды: сначала прежнее число. @param {any} e @returns {{d: number, v: number}[]}
   */
  const drawsOf = (e) => {
    /** @type {{d: number, v: number}[]} */
    const out = [];
    // «Везучий»: единицу перебрасывают, когда легли все к20 преимущества, поэтому новое число взято после них
    const lucky = (e.dice || []).find((/** @type {any} */ x) => x.by);
    const first = lucky ? Math.min(2, e.dice.length - (e.luck ? 1 : 0)) : 0;
    for (const [i, x] of [...(e.dice || []), ...(e.plus || [])].entries()) {
      if (lucky && i === first) out.push({ d: 20, v: lucky.v });
      if (x === lucky) { out.push({ d: 20, v: x.was }); continue; }
      if (!x?.d || !Number.isFinite(x.v)) continue;
      if (Number.isFinite(x.was)) out.push({ d: x.d, v: Math.abs(x.was) });
      out.push({ d: x.d, v: Math.abs(x.v) });
    }
    if (lucky && first === (e.dice || []).length + (e.plus || []).length) out.push({ d: 20, v: lucky.v });
    return out;
  };
  /**
   * Имена бросков команды по порядку событий; счёт начинается с ord0 (сколько таких уже было в окне до команды).
   * Изменённый бросок (re: Везунчик, переброс) нового имени не получает. Кости, переброшенные той же командой, что бросила
   * их впервые (Усиленное заклинание), ядро берёт после всех: они идут отдельной горстью «re». Раньше их числа
   * приписывались самому броску, и после «Отменить» кости лучей менялись местами.
   * @param {any[]|undefined} events @param {Map<string, number>} ord0
   * @returns {{e: any, name: string|null}[]}
   */
  const namesOf = (events, ord0) => {
    const c = new Map();
    /** @type {Map<string, any>} */
    const seen = new Map();
    /** @type {any[]} */
    const list = [];
    for (const e of (events || []).filter((x) => x.t === 'roll' && x.dice?.length)) {
      const first = seen.get(String(e.id));
      seen.set(String(e.id), e);
      if (!e.re || !first) { list.push(e); continue; }
      const dice = e.dice.filter((/** @type {any} */ x, /** @type {number} */ i) => x.was !== undefined && x.was !== first.dice[i]?.was).map((/** @type {any} */ x) => ({ d: x.d, v: x.v }));
      const last = list[list.length - 1];
      if (last?.kind === 're') last.dice.push(...dice);
      else if (dice.length) list.push({ t: 'roll', kind: 're', id: `re:${e.id}`, dice });
    }
    return list.map((e) => {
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
   * @param {Draw[]} [took] сюда — какие числа ядро взяло, по порядку
   */
  function playKnown(jj, cmd, known, ord0, now, took) {
    if (!known?.size) return playFeed(jj, cmd, [], now, took);
    /** @type {{d: number, v: number}[]} числа по порядку, как их просит ядро */
    const feed = [];
    /** @type {any} */
    let r = null;
    for (let n = 0; n < 400; n++) {
      let i = 0;
      const toss = tosser();
      r = play(jj, cmd, rules, {
        now,
        src: (/** @type {number|undefined} */ sides) => {
          if (!sides) return cryptoSource();
          let f = feed[i];
          const own = toss(sides);
          if (!f || f.d !== sides) {
            feed.length = i;
            f = feed[i] = { d: sides, v: own };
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
        return playFeed(jj, cmd, flat, now, took);
      }
      if (!fix) { took?.splice(0, took.length, ...feed.slice(0, i)); return r; }
      feed.length = fix.at;
      feed[fix.at] = { d: fix.d, v: fix.v };
    }
    return r;
  }

  /** «Назад» в лотке, когда кубики легли: лист как до окна бросков, кубики запомнены. */
  /** Все числа, что легли в окне бросков: память для повторного броска после «Назад» и «Отменить всё». @param {Sess} s */
  const memoOf = (s) => factsJoin(memo, s.old ? new Map([...s.facts, ...s.old]) : s.facts);

  /**
   * Вдохновение-переброс кости урона: тот же урон ещё раз, все кости прежние, а выбранная выпала иначе. Так виды урона,
   * суммы лучей, добавки и хиты врага на «Поле боя» считает само ядро, и к урону после этого можно всё, что и до.
   * Какое по счёту число ядра лежит на выбранной кости, узнаётся пробой: меняется это число — меняется только она.
   * @param {any} jj @param {any} cmd @param {Map<string, number>} ord0 @param {number} now @param {{ri: number, di: number, v: number, sides: number}} die
   */
  function playDie(jj, cmd, ord0, now, die) {
    /** @type {Draw[]} */
    const took = [];
    const r0 = playKnown(jj, cmd, factsJoin(memo, sess?.facts), ord0, now, took);
    if (r0.no) return r0;
    /** Кости бросков на столе, как они лежат после команды. @param {any} r @returns {number[][]} */
    const lie = (r) => {
      const m = new Map();
      for (const e of (r.events || []).filter((/** @type {any} */ x) => x.t === 'roll')) m.set(e.id, e.dice.map((/** @type {any} */ d) => d.v));
      return [...m.values()];
    };
    const was = lie(r0);
    const with1 = (/** @type {number} */ at, /** @type {number} */ v) => took.map((x, n) => (n === at ? { d: x.d, v } : x));
    const only = (/** @type {any} */ r) => !r.no && lie(r).every((row, ri) => row.every((v, di) => (ri === die.ri && di === die.di) || v === was[ri]?.[di]));
    for (let at = took.length - 1; at >= 0; at--) {
      if (took[at].d !== die.sides || took[at].v !== die.v) continue;
      const other = die.v === die.sides ? die.sides - 1 : die.sides;
      const t = playFeed(jj, cmd, with1(at, other), now);
      if (!only(t) || lie(t)[die.ri]?.[die.di] !== other) continue;
      const line = with1(at, 1 + uniform(die.sides));
      let r = playFeed(jj, cmd, line, now);
      // выпавшее само перебрасывается по правилу броска (1 и 2 у Сражения большим оружием): ядру нужно ещё одно число
      for (let p = at + 1; !only(r) && p <= line.length; p++) r = playFeed(jj, cmd, [...line.slice(0, p), { d: die.sides, v: 1 + uniform(die.sides) }, ...line.slice(p)], now);
      if (only(r)) return r;
      break;
    }
    return { no: { code: 'none', n: 'Этот кубик перебросить нельзя' } };
  }

  /**
   * «Отменить всё» в окне применения: лист как до первой команды применения — ячейка, запас и действие
   * вернулись. Кубики уже были на столе: их числа помнятся, тот же бросок ляжет так же (как после «Назад»).
   */
  function useUndo() {
    const u = useRun;
    const s = sess;
    useRun = null;
    sess = null;
    usedCard = false; // отменили: шторка, из которой пришли, стоит
    pending = null;
    if (u) {
      memo = s ? memoOf(s) : null;
      j = caught(u.base);
      steps = u.steps;
      sheet = know();
      advBack(u.adv0 ?? adv);
      keep();
      magic?.refresh();
    }
    const undone = u ? useInfo.get(u.flow)?.undone : undefined;
    if (undone) { draw(); undone(); advSeat(); return; }
    drawer.hide();
    advSeat();
    draw();
  }

  /**
   * Применение закончено («Готово») или оборвано: карточка под окном больше не нужна.
   */
  function useDone() {
    useRun = null;
    noteUse();
    leaveAll();
    payTurn();
  }

  function backRoll() {
    const s = sess;
    sess = null;
    pending = null;
    if (!s) return;
    usedCard = false; // броска нет, дело не сделано: окно под ним стоит
    memo = memoOf(s);
    j = caught(s.base);
    steps = s.steps;
    sheet = know();
    advBack(s.adv0 ?? adv);
    keep();
    magic?.refresh();
    if (s.onRedo) s.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true, back: true });
    else { drawer.hide(); draw(); }
    advSeat();
  }

  /**
   * «Отменить бросок» в лотке, пока кубик в руке: лист возвращается к герою до нажатия (применённые умения
   * тоже не потрачены). Вызывающий получает итог-отказ «Бросок отменён» и перерисовывается; без него — шторка закрывается.
   */
  function cancelRoll() {
    const p = pending;
    pending = null;
    if (!p || j !== p.after) return;
    usedCard = false;
    // кубики были в руке, чисел никто не видел: в память окна они не идут, счёт бросков возвращается
    if (sess) {
      for (const n of p.made || []) sess.facts.delete(n);
      if (p.ord0) sess.ord = p.ord0;
    }
    j = caught(p.base);
    steps = p.steps;
    sheet = know();
    advBack(p.adv0 ?? adv);
    keep();
    magic?.refresh();
    if (p.onRedo) p.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true });
    else { drawer.hide(); draw(); }
    advSeat();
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
   * @param {any[]} [kept] кубики этих бросков уже лежат на листе. Это не переброс: они остаются теми же
   *   числами (ядро берёт кости сначала из выпавших, по виду кости и по порядку), бросаются только недостающие
   */
  function redoRoll(spec, change, kept) {
    if (j !== spec.after) return { no: { n: 'Бросок уже ушёл' } };
    const was = { hero: j.hero, sheet };
    let on = spec.on;
    if (change.add) on = [...on, change.add];
    // вдохновение на кость урона: тратится, и обратно его не взять — новое число уже видели
    if (change.die) on = [...on, { key: 'insp-die', n: 'Вдохновение', what: '', text: '', hide: true, pre: [{ t: 'insp.set', n: 0 }] }];
    const drops = [change.drop ?? []].flat();
    if (drops.length) on = on.filter((/** @type {any} */ x) => !drops.includes(x.key));
    // снять включённое заранее «на следующий бросок» (Поток хаоса из шторки): служебный пункт до броска, использование вернётся
    for (const id of change.end || []) if (!on.some((/** @type {any} */ x) => x.key === 'end:' + id)) on = [...on, { key: 'end:' + id, n: '', what: '', text: '', hide: true, pre: [{ t: 'act.end', id }] }];
    const adv = change.adv !== undefined ? change.adv : spec.adv;
    const now = Date.now();
    let jj = spec.base;
    const pre = on.flatMap((/** @type {any} */ x) => x.pre || []);
    /** Команды, что изменили героя: только они шаги журнала. @type {any[]} */
    const did = [];
    for (const p of pre) {
      const rr = play(jj, p, rules, { now });
      if (rr.no) return rr;
      jj = rr.journal;
      if (rr.step) did.push(p);
    }
    // добавки к урону, ответы «Да», метамагия складываются, а не перекрывают друг друга
    if (change.cmd) spec = { ...spec, cmd: { ...spec.cmd, ...change.cmd } };
    const cmd2 = withOn(spec.cmd, on);
    if (adv !== undefined) {
      if (adv) cmd2.adv = adv;
      else delete cmd2.adv;
    }
    // кубики лежат — их числа уже факты своих бросков; кубики в руке — чисел никто не видел, в счёт идёт
    // только память до «Назад»
    const ord0 = spec.ord0 || new Map();
    const r = change.die ? playDie(jj, cmd2, ord0, now, change.die) : playKnown(jj, cmd2, kept ? factsJoin(memo, sess?.facts) : memo, ord0, now);
    if (r.no) return r;
    if (sess) {
      // «Отменить всё» вернёт и вдохновение, и прежнее число кости: до переброса на столе лежало оно
      if (change.die) sess.old = new Map(sess.facts);
      if (!kept) for (const n of pending?.made || []) sess.facts.delete(n);
      const put = factsPut(sess, r.events, ord0, !!kept && !change.die);
      sess.ord = put.ord;
      if (pending) pending.made = put.made;
    }
    j = r.journal;
    steps = [...spec.steps, ...did, ...(r.step ? [cmd2] : [])].slice(-j.past.length);
    sheet = know();
    const own = addedTo(change.add, spec);
    if (own) { live.did(own); panelLive.take(was, { hero: j.hero, sheet }, own, false); }
    magic?.refresh();
    if (pending) { pending.after = j; pending.r = r; }
    rollWin().show(r.events || [], { ...spec, on, adv, after: j, redo: true }, undefined, !!memo);
    keep();
    moreByDefault(r.events || []);
    if (spec.onRedo) spec.onRedo(r);
    else draw();
    return r;
  }

  /**
   * Можно ли сейчас сменить героя целиком (играли на втором устройстве): нет броска, вопроса, начатого применения или уровня,
   * пальца на экране и набранных букв. Открытая для чтения карточка или шторка не мешает: она останется.
   */
  const calm = () => !borning() && !roll2?.isOpen && !hush && !touched() && !typing() && !useRun && !surgeOf && !level?.isOpen && !cardWaits();

  /**
   * Приложение закрылось посреди применения: тот же вопрос, что при закрытии крестиком. «Продолжить» открывает карточку
   * с начала: лист как до применения, а кубики, что уже лежали, лягут теми же числами.
   * @param {import('../store/unfinished.js').Left & {base: import('../core/journal.js').Journal}} x
   */
  function askLeft(x) {
    const ask = document.createElement('div');
    ask.className = 'app-notice is-mid is-on';
    const back = () => {
      ask.remove();
      memo = new Map(x.facts);
      j = caught(x.base);
      steps = [];
      sheet = know();
      advBack(x.adv);
      keep();
      magic.refresh();
      draw();
    };
    ask.append(quitCard(`Приложение закрылось, пока шло «${x.n}». Что сделать?`, ['Продолжить', 'Откроется с начала, но кубики, что уже выпали, лягут теми же числами'], {
      stay: () => { back(); openCmd(ctx, x.cmd); advSeat(); },
      undo: () => { back(); advSeat(); },
      drop: () => { ask.remove(); left?.clear(); },
    }));
    app.append(ask);
  }

  /** Героя сменили с другого устройства: та же вкладка, тот же лист, новые числа. beside — героем сыграли в соседней закладке:
   * начатое там применение её же, не трогаем. @param {import('../core/journal.js').Journal} j2 @param {boolean} [beside] */
  function swap(j2, beside) {
    if (j2.hero === j.hero) return;
    j = j2;
    // прошлые шаги и кубики на столе были у прежнего героя
    steps = [];
    pending = null;
    memo = null;
    sess = null;
    useRun = null;
    if (!beside) left?.clear();
    usedCard = false;
    sheet = know();
    if (!app.isConnected) return; // поверх идёт урок: лист покажет нового героя, когда вернётся
    party.touch();
    magic.refresh();
    draw();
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
  if (opts.born) live.play(born);
  party.ready(); // всё, что ждало связи с прошлого раза, доходит теперь
  const was = opts.was && left?.read(opts.was);
  if (was) askLeft(was);
  return { redraw: draw, born: () => live.play(born), side, party, magic, tabOrder, ctx, get journal() { return j; }, get tab() { return tab; }, calm, swap };
}

/**
 * Шапка: монограмма (портрет пойдёт фоном), имя, уровень, раса и класс. Нажатие на имя и уровень — карточка «Путь героя».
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
  txt.setAttribute('aria-label', `${hero.who?.name || 'Герой'}, ${sheet.lvl} уровень: открыть «Путь героя»`);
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
  line2.append(lvl, ' · ' + parts.join(' · '));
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
