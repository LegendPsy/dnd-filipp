// Окно бросков листа (Алексей 2026-12-12): каждый бросок листа идёт в настоящий 3D-лоток.
// Ядро уже бросило (честность, завет 14): лоток получает готовые числа. Рука кладёт кубики
// у ближнего борта, игрок смахивает их пальцем (или просто нажимает — рука бросает сама),
// кубики летят, бьются о борта и ложатся гранью с числом ядра. Итог на табличке над лотком.
// Лёгшие кубики пальцем не берутся: переброс без ядра был бы нечестным.
// Когда всё легло, рука раскладывает кубики по строкам итога: каждый кубик ложится слева от своей
// строки (Алексей 2026-12-13: «чтобы было понятно, что именно этот кубик вот сюда»), кубики одной строки
// группой. Сценарий движения — в шапке box3d.js (place).
// Звука и вибрации нет. Лоток и его WebGL создаются при первом броске и живут дальше;
// между бросками он ничего не рисует. Нет WebGL2 (старый телефон) — окна нет, итог как раньше в строке.

import { createTray3d } from '../body/dice/box3d.js';
import { drawBoost, drawBoostDone, drawAfter } from './tray-boost.js';
import { rollMeaning } from './roll-meaning.js';
import { explainRoll, explainShort } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';

const KIND = /** @type {Record<string, string>} */ ({
  attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
  init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
/** полёт числа в шторку; спуск лотка (мс) */
const FLY_MS = 420;
const SINK_MS = 460;
const IMG = new URL('../../skins/diary/img/', import.meta.url).href;

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * Снизу лотка (Алексей 2026-12-13: «нижнюю границу лотка сократили примерно на четверть или треть») — зона
 * «что можно применить к этому броску» (tray-boost.js): пока кубик в руке, умение применяется и бросок идёт
 * с ним.
 * Когда кубики легли, в той же зоне — «Можно ещё к этому броску» (Алексей 2026-12-19: «должно предлагаться… когда ты
 * бросил, появился результат, и перед тем, как закрыть окно… А потом, когда уже закрылся лоток с кубом, уже не надо
 * больше ничего»): Везунчик, переброс, кость к итогу, Знамение. Итог пересчитывается на поле лотка (again), новый
 * кубик (переброс, Везунчик, кость умения) бросает палец; после закрытия лотка ничего не предлагается.
 * «Назад» (back) — вернуться до броска с теми же кубиками; done — окно бросков закончено (закрыто после броска).
 * @param {{history?: () => void, back?: () => void, done?: () => void, boost?: {model: (spec: any) => any, apply: (spec: any, change: any) => any, play?: (cmd: any) => any}}} [opts]
 *   history — открыть историю бросков (кнопка под итогом); boost — что применимо к броску и как применить (sheet.js),
 *   play — сделать шаг «после броска» (ядро; его ответ придёт сюда же через again)
 * @returns {{show: (events: any[], spec?: any, cancel?: () => void, same?: boolean) => void, close: () => void, ask: (list: {n: string, main?: boolean, go: () => void}[] | null) => void,
 *   more: (roll: string, list: () => any[], stay?: boolean) => boolean, again: (events: any[]) => boolean, readonly isOpen: boolean}}
 */
export function mountTray(app, opts = {}) {
  const layer = document.createElement('div');
  layer.className = 'tray-layer';
  layer.hidden = true;
  const dim = document.createElement('div');
  dim.className = 'tray-dim';
  const box = document.createElement('div');
  box.className = 'tray-box';
  const sum = document.createElement('div');
  sum.className = 'tray-sum';
  const cv = document.createElement('canvas');
  cv.className = 'tray-cv';
  const hint = document.createElement('p');
  hint.className = 'tray-hint';
  // лоток сверху, зона усилений броска снизу (её нет — лоток во весь экран, как раньше)
  const stage = document.createElement('div');
  stage.className = 'tray-stage';
  stage.append(sum, cv, hint);
  const zone = document.createElement('section');
  zone.className = 'tray-zone';
  zone.setAttribute('aria-label', 'Что можно применить к броску');
  // внизу всегда одна кнопка (Алексей 2026-12-13): до броска «Отменить бросок» (лист вернётся, как было до нажатия),
  // когда кубики легли — «Закрыть»; пока горсть летит, кнопка ждёт
  const foot = document.createElement('div');
  foot.className = 'tray-foot';
  const footB = document.createElement('button');
  footB.type = 'button';
  footB.className = 'tray-foot-b';
  // ответ прямо в лотке (Алексей 2026-12-18, вариант В: «лоток не уходит… а спрашивает… если там ещё будут броски
  // костей, смысла закрывать нету»): вместо «Закрыть» — кнопки следующего шага от вызывающего («Попал / Мимо»)
  const askRow = document.createElement('div');
  askRow.className = 'tray-foot-ask';
  askRow.hidden = true;
  // «Назад», когда кубики легли (Алексей 2026-12-20: «ой, я забыл сделать с преимуществом»): лист возвращается к тому,
  // что было до броска, но кубики уже брошены — следующий бросок ляжет теми же числами (sheet.js backRoll), это не переброс
  const backB = document.createElement('button');
  backB.type = 'button';
  backB.className = 'tray-foot-back';
  backB.textContent = 'Назад';
  backB.setAttribute('aria-label', 'Назад: вернуться до броска, выпавшие кубики останутся теми же');
  backB.hidden = true;
  foot.append(backB, footB, askRow);
  box.append(stage, zone, foot);
  if (opts.boost) box.classList.add('has-zone');
  layer.append(dim, box);
  // пока кубики в лотке, их число в шторке под ним спрятано: шторка рисует итог сразу, а под затемнением
  // он читался раньше броска. Уходя, лоток переносит число туда (flyRows) или просто открывает его
  const hideSt = document.createElement('style');
  /** @param {any[]} rolls */
  const hideNums = (rolls) => {
    const ids = rolls.map((e) => e.id).filter((id) => /^[\w-]+$/.test(String(id)));
    hideSt.textContent = ids.length ? `${ids.map((id) => `[data-roll-at~="${id}"]`).join(', ')} { visibility: hidden; }` : '';
  };
  app.append(layer, hideSt);
  // жесты окна не уходят в лист (шторки, прокрутка)
  for (const t of ['touchstart', 'touchmove', 'touchend']) layer.addEventListener(t, (e) => e.stopPropagation());

  /** @type {ReturnType<typeof createTray3d>|null} */
  let tray = null;
  let broken = false;
  let open = false;
  let landed = false;
  let turn = 0;
  /** бросок в лотке: команда и что к нему применено (sheet.js) */
  let cur = /** @type {any} */ (null);
  /** @type {any} */
  let model = null;
  /** отменить бросок до броска (sheet.js возвращает журнал к «до нажатия») */
  let undo = /** @type {null | (() => void)} */ (null);
  /** все события команды: по ним итог получает смысл под числом (roll-meaning.js) */
  let evs = /** @type {any[]} */ ([]);
  /** броски, чей итог сейчас на поле лотка, и их кубики (после «Можно ещё» итог пересчитывается здесь же) */
  let curRolls = /** @type {any[]} */ ([]);
  let curGroups = /** @type {any[][]} */ ([]);
  /** что ещё можно сделать с этим броском, когда кубики легли (Везунчик, переброс…): список считается заново */
  let moreFn = /** @type {null | (() => any[])} */ (null);
  /** нажатый пункт «Можно ещё» бросает новый кубик (переброс, Везунчик, кость умения) */
  let moreThrow = false;
  /** что из «Можно ещё» уже применено к этому броску: второй раз к тому же броску не предлагается */
  let moreUsed = /** @type {Set<string>} */ (new Set());
  /** кнопки ответа в лотке для этого броска (ask); нет — светлое «Закрыть» */
  let answers = /** @type {null | {n: string, main?: boolean, go: () => void}[]} */ (null);
  /** ответ только что попросил лоток остаться открытым (more … stay) */
  let keep = false;
  /** @param {'cancel'|'wait'|'close'} st */
  const footSet = (st) => {
    footB.dataset.st = st;
    footB.textContent = st === 'close' ? 'Закрыть' : 'Отменить бросок';
    footB.disabled = st === 'wait' || (st === 'cancel' && !undo);
    const asking = st === 'close' && !!answers?.length;
    footB.hidden = asking;
    askRow.hidden = !asking;
    backB.hidden = st !== 'close' || !opts.back;
    foot.classList.toggle('has-back', !backB.hidden);
    askRow.replaceChildren();
    if (!asking) return;
    for (const a of /** @type {any[]} */ (answers)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tray-foot-b' + (a.main ? ' is-main' : '');
      b.textContent = a.n;
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const t0 = turn;
        answers = null;
        keep = false;
        a.go();
        // ответ начал новый бросок — рука вносит кубики в этот же лоток; нет — лоток уходит, число в шторку.
        // «Мимо» с умениями «после промаха» (more … stay) оставляет лоток: их кнопки в зоне, внизу светлое «Закрыть»
        if (turn === t0 && open && keep) { keep = false; footSet('close'); } else if (turn === t0 && open) { flyRows(); close(true); opts.done?.(); }
      });
      askRow.append(b);
    }
  };
  backB.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (!open || !landed) return;
    close();
    opts.back?.();
  });
  footB.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (footB.dataset.st === 'close') { leave(); return; }
    if (footB.dataset.st !== 'cancel' || !tray?.holding || landed) return;
    const u = undo;
    undo = null;
    close();
    u?.();
  });
  const close = (sink = false) => {
    if (!open) return;
    open = false;
    turn++;
    hideSt.textContent = '';
    answers = null;
    // уход сам (Алексей 2026-12-18, вариант Б): лоток опускается вниз с весом, а не тает на месте
    if (sink) layer.classList.add('is-sinking');
    layer.classList.remove('is-open');
    // окно закрылось — лоток сброшен сразу: следующее открытие начнётся с готового лотка, без уборки прежних кубиков
    setTimeout(() => {
      if (open) return;
      layer.hidden = true;
      layer.classList.remove('is-sinking');
      tray?.clear();
    }, sink ? SINK_MS + 20 : 240);
  };
  // нажатие мимо лотка закрывает; по лотку — только когда кубики легли
  dim.addEventListener('click', () => { if (landed) leave(); else close(); });
  // палец взял кубик или нажал — бросок пошёл, отменить уже нельзя
  cv.addEventListener('pointerdown', () => { if (open && !landed && tray?.holding) footSet('wait'); });
  cv.addEventListener('click', () => { if (landed) leave(); });
  sum.addEventListener('click', () => { if (landed) leave(); });

  /**
   * Лоток уходит по нажатию (Алексей 2026-12-19: броски без вопроса «ждут нажатия»; сам через секунду не уходит).
   * Вопрос («Попал / Мимо») — уход по ответу. Сценарий:
   *  • Причина: кубики легли, итог прочитан, игрок нажал «Закрыть», по лотку или мимо него.
   *  • Носитель: табличка с числом. Если в шторке под лотком для этого броска есть место (data-roll-at),
   *    число отрывается от дна лотка и переезжает туда, крупное уменьшается до размера строки шторки.
   *  • Контакт: число садится на своё место в шторке; в этот миг место в шторке и есть это число.
   *  • Последствие: лоток с кубиками опускается вниз, разгоняясь, как поставленный на руку и унесённый;
   *    затемнение уходит, под ним шторка с тем же числом и следующим шагом («Попал / Мимо»).
   *  • Возврат: лоток пуст и спрятан, лист как был, плюс число на своём месте.
   * Места нет — лоток просто опускается.
   */
  function leave() {
    if (!open || !landed) return;
    flyRows();
    close(true);
    opts.done?.();
  }

  /** Числа строк итога переезжают на свои места в шторке (если они там есть и видны). */
  function flyRows() {
    if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ar = app.getBoundingClientRect();
    for (const row of /** @type {HTMLElement[]} */ ([...sum.querySelectorAll('.tray-sum-r')])) {
      const ids = (row.dataset.ids || '').split(' ').filter(Boolean);
      const v = /** @type {HTMLElement|null} */ (row.querySelector('.tray-sum-v'));
      if (!v || !ids.length) continue;
      const to = /** @type {HTMLElement|null} */ (ids.map((id) => app.querySelector(`[data-roll-at~="${id}"]`)).find(Boolean) || null);
      if (!to || to.closest('[hidden], [inert]')) continue;
      const a = v.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      // место за краем экрана или нулевое — не летим
      if (!b.height || b.bottom < ar.top || b.top > ar.bottom) continue;
      const fly = /** @type {HTMLElement} */ (v.cloneNode(true));
      fly.className = 'tray-fly';
      // число в полёте — то же, что в шторке (итог урона по нескольким строкам садится суммой)
      fly.textContent = to.textContent;
      const cs = getComputedStyle(to);
      Object.assign(fly.style, {
        left: `${b.left - ar.left}px`, top: `${b.top - ar.top}px`, width: `${b.width}px`, height: `${b.height}px`,
        font: cs.font, color: cs.color, lineHeight: cs.lineHeight, textAlign: cs.textAlign,
      });
      app.append(fly);
      // для проверок: сколько раз число переехало в шторку (летит 0,4 с — проверка не обязана поймать его в полёте)
      /** @type {any} */ (globalThis).APP_TRAY_FLOWN = (/** @type {any} */ (globalThis).APP_TRAY_FLOWN || 0) + 1;
      // старт: там, где число лежало на дне лотка, и того же размера
      const k = a.height / b.height || 1;
      const dx = a.left + a.width / 2 - (b.left + b.width / 2);
      const dy = a.top + a.height / 2 - (b.top + b.height / 2);
      to.style.visibility = 'hidden';
      // число поднято со дна лотка — на дне его больше нет (иначе два числа сразу)
      v.style.visibility = 'hidden';
      // поднять со дна (чуть крупнее), перенести, опустить на место без отскока: скорость у места — ноль
      const an = fly.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 1 },
        { transform: `translate(${dx * 0.85}px, ${dy * 0.85 - 6}px) scale(${k * 1.06})`, opacity: 1, offset: 0.18 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      ], { duration: FLY_MS, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
      const land = () => {
        to.style.visibility = '';
        fly.remove();
      };
      an.finished.then(land, land);
    }
  }

  /**
   * Что можно применить к броску, пока кубик в руке. change: {add: пункт} | {drop: ключ} | {adv: −1/0/1}.
   * Возвращает текст отказа или ничего (бросок ушёл заново — show придёт с новой горстью).
   * @param {any} change
   */
  const applyNow = (change) => {
    if (!tray?.holding || landed) return 'Кубик уже брошен';
    const r = opts.boost?.apply(cur, change);
    return r?.no ? r.no.n : undefined;
  };
  const drawZone = () => {
    if (!opts.boost) return;
    try {
      model = cur ? opts.boost.model(cur) : null;
    } catch {
      model = null;
    }
    drawBoost(zone, model, {
      apply: (it) => applyNow({ add: it }),
      drop: (key) => applyNow({ drop: key }),
      mode: (v, o) => applyNow({ adv: v, drop: o?.drop, end: o?.end }),
    });
  };

  /**
   * @param {any[]} events @param {any} [spec] бросок для зоны усилений (sheet.js), повтор — spec.redo
   * @param {() => void} [cancel] отменить бросок (до броска); при повторе остаётся прежняя
   * @param {boolean} [same] бросок после «Назад»: кубики лягут теми же числами, что легли до него
   */
  function show(events, spec, cancel, same = false) {
    const rolls = events.filter((e) => e.t === 'roll' && e.dice?.length);
    // проверки экранов жмут броски подряд: там окно бросков выключено (tests/helpers/browser.js)
    if (!rolls.length || broken || /** @type {any} */ (globalThis).APP_TRAY_OFF) return;
    layer.hidden = false;
    if (!tray) {
      try {
        tray = createTray3d(cv, {
          tilt: 0, lock: true,
          // облик «Дневник» — кожаный лоток картинками; основной облик «Стекло» — тёмное сукно и латунь простыми цветами
          ...(app.classList.contains('skin-diary')
            ? { tex: { floor: IMG + 'tray-floor.webp', rim: IMG + 'tray-rim.webp', corner: IMG + 'tray-corner.webp' } }
            : { colors: { floor: [46, 40, 60, 255], rim: [62, 54, 80, 255], corner: [0, 0, 0, 0] } }),
        });
      } catch {
        broken = true;
        layer.hidden = true;
        return;
      }
      // для проверок и записи видео: где кубики и что на них
      /** @type {any} */ (globalThis).APP_TRAY = tray;
    }
    const t3 = tray;
    const dice = rolls.flatMap((e) => e.dice.map((/** @type {any} */ d) => ({ sides: d.d, value: d.v })));
    evs = events;
    hideNums(rolls);
    // к ещё не брошенному кубику применили умение: та же горсть, новые числа, лишние/новые кубики рукой
    if (spec?.redo && open && t3.holding && !landed) {
      const my = ++turn;
      cur = spec;
      curRolls = rolls;
      drawZone();
      t3.hold({ dice, keep: true }).done.then((got) => afterLand(my, rolls, got, t3));
      return;
    }
    const my = ++turn;
    landed = false;
    layer.classList.remove('is-sinking');
    answers = null;
    moreFn = null;
    moreUsed = new Set();
    curRolls = rolls;
    curGroups = [];
    undo = cancel || null;
    footSet('cancel');
    cur = spec || null;
    drawZone();
    sum.replaceChildren();
    sum.classList.remove('is-shown');
    box.querySelector('.tray-hist')?.remove();
    hint.textContent = same ? 'Кубики те же, что до «Назад»: лягут так же. Смахните или нажмите' : 'Смахните кубики пальцем или просто нажмите';
    layer.hidden = false;
    if (!open) {
      open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    }
    // лоток открывается уже готовым: размер холста берётся сразу (слой только что показан),
    // горсть лежит в руке на своём месте с первого кадра
    t3.fit();
    t3.hold({ dice, ready: true }).done.then((got) => afterLand(my, rolls, got, t3));
  }

  /**
   * Горсть брошена и легла: итог, кубики к строкам, зона — что было в броске.
   * @param {number} my @param {any[]} rolls @param {any[]} got @param {any} t3 @param {any[][]} [groups] кубики по строкам, если не по порядку
   */
  function afterLand(my, rolls, got, t3, groups) {
    if (my !== turn || !got.length) return;
    landed = true;
    undo = null;
    footSet('close');
    curRolls = rolls;
    drawDone();
    const spots = drawSum(rolls, got, t3, groups);
    hint.textContent = '';
    // кубики разложены — лоток стоит и ждёт нажатия («Закрыть» или ответ на вопрос)
    t3.place(spots);
  }

  /** Зона, когда кубики легли: что ещё можно с этим броском (сверху), что было в броске, откуда число. */
  function drawDone() {
    if (!opts.boost) return;
    drawBoostDone(zone, model);
    drawWhy(zone, curRolls);
    if (!moreFn) return;
    let list = /** @type {any[]} */ ([]);
    try {
      list = moreFn().filter((it) => !moreUsed.has(it.key));
    } catch {
      list = [];
    }
    drawAfter(zone, list, (it) => {
      if (!open || !landed) return 'Лоток уже закрыт';
      moreThrow = !!it.throw;
      // к этому броску — один раз (до шага: лоток перерисует зону ещё внутри него)
      moreUsed.add(it.key);
      const r = opts.boost?.play?.(it.cmd);
      moreThrow = false;
      if (!r || r.no) moreUsed.delete(it.key);
      if (!r) return 'Сейчас нельзя';
      if (r.no) return r.no.n;
      // ещё одна атака (Странствующая стрела): лоток закрывается, шторка открывает новый бросок
      if (it.then) { close(); it.then(); return undefined; }
      // шаг прошёл, но итог броска не поменялся (ядро не прислало бросок) — список заново (запас, «уже использовано»)
      if (landed) drawDone();
      return undefined;
    });
  }

  /**
   * Что можно сделать с броском, когда кубики легли (зовут сразу после ctx.play, как ask). Лоток не открыт
   * или в нём другой бросок — false: вызывающий покажет это по-старому, у себя.
   * @param {string} roll номер броска в журнале @param {() => any[]} list
   * @param {boolean} [stay] ответ «Мимо» не закрывает лоток: после промаха в нём ждут умения «после промаха»
   */
  function more(roll, list, stay = false) {
    if (!open || !opts.boost || !curRolls.some((e) => e.id === roll)) return false;
    moreFn = list;
    if (stay) keep = true;
    if (landed) drawDone();
    return true;
  }

  /**
   * Ядро поменяло бросок, который лежит на поле лотка (Везунчик, переброс, кость к итогу, Знамение): итог
   * пересчитывается здесь же. Новые кубики (переброс, ещё к20, кость умения) рука кладёт в лоток, палец бросает,
   * прежние рука убирает — их числа остаются в строке под итогом («к20: 7, 15 (7 не в счёт)»). Число просто
   * встало (Знамение, «считать 20», +5) — кубики лежат, меняется только итог. Не этот бросок — false.
   * @param {any[]} events
   */
  function again(events) {
    if (!open || !landed || !tray) return false;
    const ids = new Set(curRolls.map((e) => e.id));
    const re = events.filter((e) => e.t === 'roll' && e.re && ids.has(e.id));
    if (!re.length) return false;
    const t3 = tray;
    const was = new Map(curRolls.map((e) => [e.id, e]));
    const rolls = curRolls.map((e) => re.find((x) => x.id === e.id) || e);
    /** @type {{sides: number, value: number}[]} */
    const fresh = [];
    if (moreThrow) {
      for (const e of re) {
        const old = was.get(e.id);
        const n0 = fresh.length;
        e.dice.forEach((/** @type {any} */ d, /** @type {number} */ i) => {
          const o = old?.dice?.[i];
          if (!o || o.v !== d.v || o.d !== d.d || o.was !== d.was) fresh.push({ sides: d.d, value: Math.abs(d.v) });
        });
        // переброс выпал тем же числом (8 → 8): кубик всё равно бросили заново — он падает в лоток, а не молча
        // остаётся прежним (иначе «Бросьте новый к20» не появляется и итог не обновляется)
        if (fresh.length === n0 && (e.re || 0) > (old?.re || 0)) {
          const d = e.dice.find((/** @type {any} */ x) => x.was !== undefined) || e.dice[0];
          if (d) fresh.push({ sides: d.d, value: Math.abs(d.v) });
        }
        // кость прибавки к к20 (Вдохновение барда, Острые слова) — в plus
        for (const p of (e.plus || []).slice(old?.plus?.length || 0)) if (p.d) fresh.push({ sides: p.d, value: p.v });
      }
      // кость умения к итогу (Любимчик богов) — свой бросок рядом
      for (const e of events) if (e.t === 'roll' && !e.re && e.dice?.length) fresh.push(...e.dice.map((/** @type {any} */ d) => ({ sides: d.d, value: d.v })));
    }
    evs = events;
    hideNums(rolls);
    if (!fresh.length) {
      curRolls = rolls;
      drawDone();
      drawSum(rolls, [], t3, curGroups);
      return true;
    }
    const my = ++turn;
    landed = false;
    footSet('wait');
    sum.replaceChildren();
    sum.classList.remove('is-shown');
    box.querySelector('.tray-hist')?.remove();
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why');
    zone.append(Object.assign(document.createElement('p'), { className: 'tb-calm', textContent: fresh.length > 1 ? 'Бросьте новые кубики' : `Бросьте новый к${fresh[0].sides}` }));
    hint.textContent = 'Смахните кубик пальцем или просто нажмите';
    t3.hold({ dice: fresh, ready: true }).done.then((got) => {
      if (my !== turn || !got.length) return;
      // новые кубики — у строки изменённого броска
      const changed = new Set(re.map((e) => e.id));
      afterLand(my, rolls, got, t3, rolls.map((e) => (changed.has(e.id) && e === rolls.find((x) => changed.has(x.id)) ? got : [])));
    });
    return true;
  }

  /**
   * Строки итога на дне лотка и место каждого кубика слева от своей строки (css px холста).
   * Строка: слева её кубики (много — в несколько рядов), справа название и число крупно, под ними
   * что легло. Всё одной колонкой у верха лотка, по середине.
   * @param {any[]} rolls @param {any[]} got кубики лотка в порядке бросков @param {any} t3
   * @param {any[][]} [given] кубики по строкам (после «Можно ещё»: новые кубики у изменённой строки)
   * @returns {{die: any, sx: number, sy: number}[]}
   */
  function drawSum(rolls, got, t3, given) {
    sum.replaceChildren();
    // какие кубики лотка у какой строки (к100 — два кубика: десятки и единицы)
    let k = 0;
    const groups = given || rolls.map((e) => {
      const n = e.dice.reduce((/** @type {number} */ a, /** @type {any} */ d) => a + (d.d === 100 ? 2 : 1), 0);
      const g = got.slice(k, k + n);
      k += n;
      return g;
    });
    curGroups = groups;
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    // несколько бросков урона (оружие и кара, Скрытая атака): под ними общий итог — его и называть мастеру
    const many = rolls.length > 1 && rolls.every((e) => e.kind === 'dmg');
    const rows = rolls.map((e, i) => {
      const row = document.createElement('div');
      row.className = 'tray-sum-r';
      const top = document.createElement('div');
      top.className = 'tray-sum-t';
      // несколько строк урона — подписаны видом урона («Рубящий 8», «Излучение 15»)
      const kindW = many && e.tags?.[0] ? String(/** @type {any} */ (DAMAGE)[e.tags[0]] || '') : '';
      const name = kindW || KIND[e.kind] || '';
      if (name && rolls.length > 1) top.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: name }));
      top.append(Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(e.total) }));
      if (e.id) row.dataset.ids = e.id;
      row.append(top);
      // что значит число — сразу под ним (одинаковое у нескольких строк урона — только у последней)
      const m = rollMeaning(e, evs);
      if (m && !many && !(rolls.slice(i + 1).some((x) => rollMeaning(x, evs) === m))) row.append(Object.assign(document.createElement('span'), { className: 'tray-sum-m', textContent: m }));
      row.append(Object.assign(document.createElement('small'), { className: 'tray-sum-d', textContent: diceLine(e) }));
      sum.append(row);
      // место под кубики: шаг чуть больше кубика, чтобы лёгшие не касались
      // (по силуэту сверху: кубик к6 у́же своего радиуса, к20 почти круглый)
      const rs = Math.max(8, ...groups[i].map((/** @type {any} */ d) => t3.restR(d) * (d.shape.rCol || 1)));
      return { row, g: groups[i], step: rs * 2.05 + 6, per: 1, lines: 1 };
    });
    if (many) {
      const all = document.createElement('div');
      all.className = 'tray-sum-all';
      const t = document.createElement('div');
      t.className = 'tray-sum-t';
      t.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: 'Всего' }),
        Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(rolls.reduce((a, e) => a + e.total, 0)) }));
      all.append(t);
      const m = rollMeaning(rolls[rolls.length - 1], evs);
      if (m) all.append(Object.assign(document.createElement('span'), { className: 'tray-sum-m', textContent: m }));
      sum.append(all);
    }
    sum.classList.add('is-shown');
    // ширина колонки кубиков — по самой широкой строке, но не больше половины лотка
    const pad = 22;
    const maxDice = W * 0.5;
    for (const r of rows) {
      // ряды поровну: 4 кубика — 2 и 2, а не 3 и 1
      const most = Math.max(1, Math.floor(maxDice / r.step));
      r.lines = Math.ceil(r.g.length / most) || 1;
      r.per = Math.max(1, Math.ceil(r.g.length / r.lines));
    }
    const diceW = Math.max(...rows.map((r) => r.per * r.step));
    const textW = Math.max(...rows.map((r) => r.row.offsetWidth));
    const gap = 12;
    const inn = t3.inner();
    const left = Math.max(pad, inn.x0 + 6, (W - diceW - gap - textW) / 2);
    /** @type {{die: any, sx: number, sy: number}[]} */
    const spots = [];
    // столбец итогов серединой на 36% высоты лотка: ниже верха, но не в центре (Алексей 2026-12-13:
    // «слишком высоко… пониже, но не прям в центре»); верхний кубик не залезает на борт, нижний не уходит к подсказке
    const allEl = /** @type {HTMLElement|null} */ (sum.querySelector('.tray-sum-all'));
    const tall = rows.reduce((a, r) => a + Math.max(r.lines * r.step, r.row.offsetHeight) + 6, -6) + (allEl ? allEl.offsetHeight + 10 : 0);
    const top = Math.max(34, inn.y0 + 10);
    let y = Math.max(top, Math.min(H * 0.36 - tall / 2, H - 110 - tall));
    for (const r of rows) {
      const h = Math.max(r.lines * r.step, r.row.offsetHeight);
      r.row.style.left = `${left + diceW + gap}px`;
      // длинная строка («к6: 6 + 2 + 5 + …») переносится только целыми слагаемыми и не уходит за борт
      r.row.style.maxWidth = `${Math.max(120, inn.x1 - 8 - (left + diceW + gap))}px`;
      r.row.style.top = `${y + (h - r.row.offsetHeight) / 2}px`;
      // кубики строки: прижаты к тексту справа, ряды сверху вниз
      const x0 = left + diceW - r.per * r.step;
      const y0 = y + (h - r.lines * r.step) / 2;
      r.g.forEach((/** @type {any} */ d, /** @type {number} */ n) => {
        const sy = y0 + Math.floor(n / r.per) * r.step + r.step / 2;
        // место не уместилось в лоток (бросков очень много): кубик остаётся, где лёг
        if (sy + r.step / 2 < H - 90) spots.push({ die: d, sx: x0 + (n % r.per) * r.step + r.step / 2, sy });
      });
      y += h + 6;
    }
    if (allEl) {
      allEl.style.left = `${left + diceW + gap}px`;
      allEl.style.maxWidth = `${Math.max(120, inn.x1 - 8 - (left + diceW + gap))}px`;
      allEl.style.top = `${y + 4}px`;
    }
    // история бросков: маленькая кнопка под окном (идея 3), поверх раскладки, чтобы лоток не сдвигался;
    // окно закрывается, открывается шторка
    box.querySelector('.tray-hist')?.remove();
    if (opts.history) {
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'tray-hist';
      h.textContent = 'История бросков';
      h.addEventListener('click', (ev) => { ev.stopPropagation(); close(); opts.history?.(); });
      stage.append(h);
    }
    return spots;
  }

  /**
   * Что спросить в лотке после этого броска (зовут сразу после ctx.play): кнопки вместо «Закрыть»; пустой — уйдёт сам.
   * @param {{n: string, main?: boolean, go: () => void}[] | null} list
   */
  function ask(list) {
    if (!open) return;
    answers = list?.length ? list : null;
    if (landed) footSet('close');
  }

  const api = { show, close, ask, more, again, get isOpen() { return open; } };
  // для проверок и записи видео: показать бросок без листа
  /** @type {any} */ (globalThis).APP_TRAY_WIN = api;
  return api;
}

/**
 * Откуда число — в зоне под лотком, когда кубики легли (Алексей 2026-12-19: «выпало 9, а 3 не в счёт — почему?
 * +17 — а откуда эти 17? …у нас очень много свободного места здесь, можно всё расписать»): кубики и почему какой-то
 * не в счёт, каждая прибавка с источником, сложение целиком. Бросков много и всё не влезает — у каждого сложение
 * с подписями слагаемых («10 + 4 (Сила) + 3 (мастерство) = 17»).
 * @param {HTMLElement} zone @param {any[]} rolls
 */
function drawWhy(zone, rolls) {
  const box = document.createElement('div');
  box.className = 'tray-why';
  /** @param {boolean} short */
  const fill = (short) => {
    box.replaceChildren();
    for (const e of rolls) {
      const lines = short ? explainShort(e) : explainRoll(e);
      if (!lines.length) continue;
      const r = document.createElement('div');
      r.className = 'tray-why-r';
      if (e.id) r.dataset.ids = e.id;
      const h = document.createElement('b');
      h.className = 'tray-why-h';
      h.textContent = `${rolls.length > 1 && KIND[e.kind] ? `${KIND[e.kind]} ${e.total}` : `Откуда ${e.total}`}`;
      r.append(h);
      lines.forEach((t, n) => {
        const l = document.createElement('span');
        l.className = t.startsWith('Итого') ? 'tray-why-l is-total' : n === 0 ? 'tray-why-l is-dice' : 'tray-why-l';
        l.textContent = t;
        r.append(l);
      });
      box.append(r);
    }
  };
  fill(false);
  if (!box.childElementCount) return;
  zone.classList.add('has-why');
  zone.prepend(box);
  if (zone.scrollHeight > zone.clientHeight + 1 && rolls.length > 1) {
    fill(true);
    box.classList.add('is-short');
  }
}

/** «12 и 7 (7 не в счёт) + 3» @param {any} e */
function diceLine(e) {
  const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  const sides = [...new Set(e.dice.map((/** @type {any} */ d) => d.d))].map((d) => 'к' + d).join(', ');
  const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
  // неразрывные пробелы: строка может перенестись только перед « + число», не между знаком и числом
  const nb = (/** @type {string} */ t) => t.replace(/ ([+−]) /g, ' $1\u00a0').replace(/: /, ':\u00a0');
  return nb(`${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`);
}
