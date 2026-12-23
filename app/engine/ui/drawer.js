// Шторка снизу: подробности поверх экрана, текущее занятие не сбрасывается.
// Закрывается нажатием на затемнение (видный раздел), кнопкой «Закрыть» и жестом вниз по самой шторке.
// Шапка и строки фактов (.tk-facts) получают разметку важного (marks.js); состояние в тексте нажимается
// и открывает своё правило.
//
// СТОПКА (Алексей 2026-12-14: «шторка персонажа тоже оставалась сзади, затемнённая… нажмёшь назад — вернёт
// к той, что перед ней была; нажмёшь на ту, которую видно, — переключит на неё; видишь сам раздел — все уйдут»).
// Каждая страница — своя карточка (section.drawer). push кладёт новую сверху, прошлая остаётся живой как есть
// (раскрытые строки, выпавшие кубики, набранное, прокрутка): она отъезжает назад и выглядывает над новой
// затемнённым краем с названием. «Назад» снимает верхнюю карточку — она падает вниз, та, что под ней, выходит
// вперёд (одним движением). Нажатие на выглядывающую карточку снимает всё, что над ней. Нажатие на видимый
// раздел (затемнение) закрывает всю стопку. Жест вниз по верхней карточке = «Назад».
// show заменяет верхнюю страницу и шаг не добавляет; push той же страницы (обновилась после дела) тоже
// заменяет; если show или push открывают шторку, которая уже лежит в стопке (то же название), стопка
// срезается до неё, чтобы «Назад» не вёл на устаревшее. Закрытие очищает стопку.
// В DOM верхняя карточка стоит первой: document.querySelector('.drawer-title') и подобные находят её.
//
// Сценарий движения (физическая правда): карточки — листы одного веса, лежат друг на друге.
// Новая поднимается снизу и ложится сверху; та, что была, в тот же миг (один толчок) отодвигается назад:
// чуть уже, выше на полоску с названием, темнее, потому что на неё падает тень верхней. Снятая карточка
// падает вниз с ускорением и уходит за край. Ничего не мигает и не исчезает на месте.

//
// ВЕРСИЯ 2.0 (Алексей 2026-12-23, включается в «Настройках»; замысел и движение — в engine/ui/cards.js): та же стопка
// страниц и те же show/push/back, но видна только верхняя страница, и она не шторка снизу, а КАРТОЧКА, выдвинутая
// из-под нажатой плитки. «Назад» — строкой над названием, закрытие — крестиком или нажатием мимо. Жеста «вниз» нет.
// Все ветки версии 2.0 в этом файле помечены isV2(); нынешний вид они не меняют.

import { plop, plopOff } from './plop.js';
import { markHead, markLive } from './marks.js';
import { resPipsEl } from './res.js';
import { tipSheet } from './tips.js';
import { descSheet } from './desc.js';
import { isV2, onUiVer } from './ver.js';
import { watchTaps, tapAnchor, cardState, placeCard, clearCard, dressFacts, dressMarks, spotAnchor, clearSpot, growFrom, edgeFade } from './cards.js';
import { wordHint, closeHint } from './hint.js';

/**
 * @typedef {{ title: string, sub?: string, pips?: {id: string, r: any}|null, cls?: string, marks?: import('./tile.js').TileMark[], body: (box: HTMLElement) => void }} DrawerSpec  cls — свой класс карточки (например, высокая шторка описаний над левой шторкой);
 *   marks — знаки плитки этой вещи словами (tile.js tileMarks): версия 2.0 ставит их строкой под шапкой
 */

/**
 * Вид стопки (выбор Алексея 2026-12-14: А «Стопка карт» из трёх проб — карты / корешки / глубина):
 * каждая карточка сзади выглядывает краем с названием (PEEK точек), каждая следующая чуть уже и темнее.
 */
const PEEK = 46;
const NARROW = 0.045;
const SHADE = 0.42;
const SHADE_STEP = 0.12;
/** Сколько карточек сзади видно; глубже лежат, но прячутся за последней видной. */
const SHOW_BEHIND = 3;
/** Сколько точек раздела остаётся видно над стопкой: туда можно нажать и закрыть всё. */
const KEEP_SECTION = 64;
/**
 * Версия 2.0: за сколько карточка смыкается к своей середине, мс (то же число в cards.css, --leave). Появляется она
 * за 240: уход чуть короче, с разгоном к концу.
 */
const LEAVE_MS = 220;

/**
 * Полоса действий шторки, в которой лежит текст box: кнопки «Использовать», «Наложить», «Бросить атаку», «Выпить»…
 * стоят сверху под названием и не уезжают с прокруткой. Вне шторки (вкладка, проверка) — сам box.
 * @param {HTMLElement} box
 */
export function actsOf(box) {
  const sec = box.closest('.drawer, .dghost');
  const bar = sec && /** @type {HTMLElement|null} */ (sec.querySelector(':scope > .drawer-acts, :scope > .dghost-acts'));
  return bar || box;
}

/**
 * Кнопки, которые не поднимаются наверх: «Назад», «Выбросить» и то, что ухаживает за вещью или героем, а не использует
 * его (закрепить, цена, проклятие, снять, настройка, ступени истощения, «показать ещё» в списке, отмена уровня) — и всё,
 * что шторка пометила data-stay. Тот же список в проверке tests/ui/sweep-acts.test.js.
 */
export const STAY = '.drawer-back, .dghost-back, .bg-drop, .bg-pin, .bg-more, .bg-curse-tell, .bg-curse, .bg-price, .bg-sell, .bg-off, .bg-own-add, .gr-acts, .cond-exh-pm, .ft-pick-wrap, .ft-grid, .ft-bact, .fx-row, [data-stay]';
/** Что считается кнопкой использования. */
const ACT_BTN = 'button, [role="button"]:not([data-desc]):not([data-tip])';
/** Текст вне кнопок, длиннее которого блок уже описание, а не кнопки. */
const ACT_TEXT = 48;
/** Сколько текста должно стоять выше, чтобы это было описание, а не список или короткое окно. */
const DESC_TEXT = 80;

/** Текст узла без текста кнопок внутри. @param {Element} n */
const plainText = (n) => {
  let t = 0;
  const walk = (/** @type {Node} */ x) => {
    for (const c of x.childNodes) {
      if (c.nodeType === 3) t += (c.textContent || '').trim().length;
      else if (c instanceof Element && !c.matches(ACT_BTN)) walk(c);
    }
  };
  walk(n);
  return t;
};

/**
 * ОБЩЕЕ ПРАВИЛО ШТОРОК (Алексей 2026-12-20: «нужно саму логику появления описаний… я хочу, чтобы использование было
 * сверху», «Назад» можно оставить внизу): после того как шторка сложила своё содержимое, кнопки использования,
 * стоящие под описанием, поднимаются в полосу действий над текстом. Поднимается хвост содержимого, пока это кнопки
 * (или ряд кнопок, или пустая строка ответа к ним), до первого настоящего текста. Не трогаются: «Назад», «Выбросить»,
 * пометка data-stay, формы с полями ввода и окна без описания над кнопками (списки, короткие вопросы).
 * @param {HTMLElement} body @param {HTMLElement} bar
 */
export function hoistActs(body, bar) {
  if (body.querySelector('textarea, input:not([type="search"]):not([type="hidden"]), select')) return;
  /** @type {Element[]} */
  const take = [];
  let buttons = 0;
  for (let n = body.lastElementChild; n; n = n.previousElementSibling) {
    if (n.matches(STAY)) continue;
    if (n.matches(ACT_BTN)) { take.unshift(n); buttons += 1; continue; }
    const inside = n.querySelectorAll(ACT_BTN).length;
    const words = plainText(n);
    if (!inside && !words && !n.querySelector('img, svg, canvas')) { take.unshift(n); continue; } // пустая строка ответа
    if (inside && inside <= 6 && words <= ACT_TEXT && !n.querySelector(STAY)) { take.unshift(n); buttons += inside; continue; }
    break;
  }
  if (!buttons) return;
  const rest = [...body.children].filter((x) => !take.includes(x));
  if (rest.reduce((t, x) => t + plainText(x), 0) < DESC_TEXT) return;
  bar.append(...take);
}

/** Прокручиваемые по вертикали блоки от места касания до карточки (сама шторка, вкладка внутри неё). @param {Node} t @param {HTMLElement} sec */
const scrollersOf = (t, sec) => {
  /** @type {HTMLElement[]} */
  const out = [];
  for (let n = /** @type {Node|null} */ (t); n && n !== sec; n = n.parentNode) {
    if (n instanceof HTMLElement && n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) out.push(n);
  }
  return out;
};
/** Всё долистано до самого верха. @param {HTMLElement[]} list */
const atTop = (list) => list.every((n) => n.scrollTop <= 0.5);

/** Числа жеста (как у боковых шторок, swipe.js): порог, смах, доля хода. */
const PULL = { SLOP: 8, FLICK: 0.5, FLICK_MIN: 28, SHARE: 1 / 3, WINDOW: 90 };

/**
 * Жест «потянуть шторку вниз» пальцем, с передачей от прокрутки: пока текст не у верха, палец листает его;
 * долистал и тянет дальше вниз — едет вся карточка, ровно на столько, на сколько ушёл палец после упора.
 * @param {HTMLElement} sec @param {() => boolean} isTop @param {() => void} close
 */
const mkPull = (sec, isTop, close) => {
  let on = false, dir = '', x0 = 0, y0 = 0, last = 0, gy = 0;
  /** @type {HTMLElement[]} */
  let list = [];
  /** @type {{ t: number, y: number }[]} */
  let trail = [];
  const set = (v) => { gy = v; sec.style.transition = 'none'; sec.style.setProperty('--gy', `${v}px`); };
  return {
    /** @param {TouchEvent} e */
    start(e) {
      on = false;
      if (e.touches.length !== 1 || !isTop() || !(e.target instanceof Element)) return;
      // свои жесты внутри (лоток, ползунки, холсты) шторку не тянут
      if (e.target.closest('canvas, input[type="range"], [data-nopull]')) return;
      const p = e.touches[0];
      on = true; dir = ''; x0 = p.clientX; y0 = last = p.clientY; gy = 0; trail = [];
      list = scrollersOf(e.target, sec);
    },
    /** @param {TouchEvent} e */
    move(e) {
      if (!on || e.touches.length !== 1) return;
      const p = e.touches[0];
      if (!dir) {
        const dx = p.clientX - x0, dy = p.clientY - y0;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < PULL.SLOP) return;
        dir = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (dir === 'x') { on = false; return; }
      }
      const step = p.clientY - last;
      last = p.clientY;
      if (e.defaultPrevented) return; // палец уже занят чем-то внутри
      if (gy > 0 || (step > 0 && atTop(list))) {
        if (e.cancelable) e.preventDefault(); // текст стоит, едет карточка
        set(Math.max(0, gy + step));
        const now = e.timeStamp;
        trail.push({ t: now, y: p.clientY });
        while (trail.length > 2 && now - trail[0].t > PULL.WINDOW) trail.shift();
      }
    },
    end() {
      if (!on) return;
      on = false;
      if (gy <= 0) return;
      const a = trail[0], b = trail[trail.length - 1];
      const v = a && b && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0;
      sec.style.transition = '';
      if (gy > sec.offsetHeight * PULL.SHARE || (v >= PULL.FLICK && gy >= PULL.FLICK_MIN)) close();
      else sec.style.setProperty('--gy', '0px');
      gy = 0;
    },
  };
};

export function createDrawer(host) {

  const layer = document.createElement('div');
  layer.className = 'drawer-layer';
  layer.hidden = true;

  const dim = document.createElement('div');
  dim.className = 'drawer-dim';
  layer.append(dim);
  host.append(layer);

  /**
   * @typedef {{ sec: HTMLElement, title: HTMLElement, sub: HTMLElement, body: HTMLElement, acts: HTMLElement, close: HTMLElement, parts: HTMLElement[], spec: DrawerSpec|null,
   *   markBody: () => void, saved: Node[]|null, top: number, lock: string, up?: HTMLButtonElement, more?: HTMLButtonElement, marks?: HTMLElement }} Page
   */
  /** Стопка: последняя — верхняя (открытая). @type {Page[]} */
  const pages = [];
  let open = false;
  let hideTimer = 0;
  /** Лист, к которому привязана шторка (bind): справке нужны его правила. @type {any} */
  let owner = null;
  // ── версия 2.0: откуда открыли карточку, раскрыта ли она, и пометка на нажатой плитке ──
  watchTaps(document);
  /** @type {import('./cards.js').CardState} */
  let card = cardState(null);
  /** Карточка только что сменила страницу («дальше» или «назад»): новая входит сдвигом, а не из-под плитки. */
  let swap = '';

  const top = () => pages[pages.length - 1];
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;

  /** Новая карточка: своя шапка, текст, жест вниз, тень для поры, когда она сзади. */
  const mkPage = () => {
    const sec = document.createElement('section');
    sec.className = 'drawer';
    sec.setAttribute('role', 'dialog');
    sec.setAttribute('aria-modal', 'true');
    const grip = document.createElement('div');
    grip.className = 'drawer-grip';
    const head = document.createElement('header');
    head.className = 'drawer-head';
    const title = document.createElement('h2');
    title.className = 'drawer-title';
    const sub = document.createElement('div');
    sub.className = 'drawer-sub';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'drawer-close';
    close.textContent = 'Закрыть';
    const titles = document.createElement('div');
    titles.append(title, sub);
    head.append(titles, close);
    /** @type {HTMLButtonElement|undefined} */ let up;
    /** @type {HTMLButtonElement|undefined} */ let more;
    /** @type {HTMLElement|undefined} */ let marks;
    if (isV2()) {
      // знаки плитки словами: строка под шапкой (тот же знак, что на плитке, и что он значит)
      marks = document.createElement('div');
      marks.className = 'drawer-marks';
      marks.hidden = true;
      titles.append(marks);
      // «‹ откуда пришли» над названием: ровно шаг назад
      up = document.createElement('button');
      up.type = 'button';
      up.className = 'drawer-up';
      up.hidden = true;
      up.addEventListener('click', () => api.back());
      titles.prepend(up);
      // «Читать целиком»: карточка у плитки показывает начало длинного текста, кнопка раскрывает её во весь рост
      more = document.createElement('button');
      more.type = 'button';
      more.className = 'drawer-more';
      more.textContent = 'Читать целиком';
      more.hidden = true;
      more.addEventListener('click', () => { const from = sec.getBoundingClientRect(); card.full = true; layout(); growFrom(sec, from); });
      close.setAttribute('aria-label', 'Закрыть');
    }
    // ПОЛОСА ДЕЙСТВИЙ (Алексей 2026-12-19: «кнопка использовать в самом низу скролла… лучше, чтобы она всегда была
    // сверху вне зависимости от скролла, и тогда её можно делать не такой большой»): под шапкой, не прокручивается
    // с текстом; описание листается под ней. Шторка кладёт сюда кнопки через actsOf(box). Пустая — не видна.
    const acts = document.createElement('div');
    acts.className = 'drawer-acts';
    const body = document.createElement('div');
    body.className = 'drawer-body';
    // тень верхней карточки: пока эта сзади, она темнее и вся ловит нажатие «перейти сюда»
    const shade = document.createElement('div');
    shade.className = 'drawer-shade';
    sec.append(grip, head, acts, body, shade);
    if (more) body.after(more);
    // версия 2.0: край прокрутки тает (текст уходит под название и под кнопки мягко)
    body.addEventListener('scroll', () => { if (isV2()) edgeFade(body); }, { passive: true });
    /** @type {Page} */
    const page = { sec, title, sub, body, acts, close, parts: [sec, grip, head, title, sub, close, acts, body, ...(up && more && marks ? [up, more, marks] : [])], spec: null, markBody: markLive(body), saved: null, top: 0, lock: '', up, more, marks };

    close.addEventListener('click', hide);
    // Только «На меня наложили» (Алексей 2026-12-14; другие шторки с поиском не трогать). Поиск не меняет высоту карточки ни вниз, ни вверх (Алексей 2026-12-14: «не только не уменьшаться, но и не увеличиваться»): с первой буквы
    // высота закреплена такой, какой была без поиска: мало найдено — пустое место, много — листается внутри. Ловим ввод в фазе
    // перехвата, до того как страница перерисует список, поэтому мерим ещё прежнюю высоту.
    body.addEventListener('input', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement) || !t.matches('.ft-onme-t .ft-find')) return;
      if (!sec.style.height) sec.style.height = `${Math.round(sec.getBoundingClientRect().height)}px`;
    }, true);
    shade.addEventListener('click', () => { const i = pages.indexOf(page); if (i >= 0 && i < pages.length - 1) goTo(i); });

    // Жест вниз по верхней карточке: тянется за пальцем, отпустил ниже трети или смахнул — снята (шаг назад).
    // Алексей 2026-12-14: как в шторках iOS — если текст долистан до верха, тот же жест вниз дальше
    // подхватывает саму шторку (а не оттягивает текст резинкой); повёл обратно вверх — шторка встаёт
    // на место и текст снова листается. Пальцем — касания (iOS отменяет pointer-события, когда листает сам),
    // мышью — pointer.
    const pull = mkPull(sec, () => page === top() && !isV2(), () => api.back());
    sec.addEventListener('touchstart', pull.start, { passive: true });
    sec.addEventListener('touchmove', pull.move, { passive: false });
    sec.addEventListener('touchend', pull.end);
    sec.addEventListener('touchcancel', pull.end);
    let y0 = 0, dy = 0, drag = false;
    sec.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || page !== top() || isV2()) return;
      if (e.target instanceof Node && !atTop(scrollersOf(e.target, sec))) return;
      drag = true; y0 = e.clientY; dy = 0;
    });
    sec.addEventListener('pointermove', (e) => {
      if (!drag) return;
      dy = Math.max(0, e.clientY - y0);
      if (dy > 6) { sec.style.transition = 'none'; sec.style.setProperty('--gy', `${dy}px`); }
    });
    const end = () => {
      if (!drag) return;
      drag = false;
      sec.style.transition = '';
      if (dy > sec.offsetHeight / 3) api.back();
      else sec.style.setProperty('--gy', '0px');
    };
    sec.addEventListener('pointerup', end);
    sec.addEventListener('pointercancel', end);

    // состояние или другое название в тексте: нажатие открывает его описание поверх, «Назад» — ровно эта страница
    // слушает вся карточка, а не только текст: подзаголовок шторки («заговор · действие») тоже размечен (обход 2026-12-19)
    sec.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc], [data-hint-t]')) : null;
      if (!t) return;
      // версия 2.0: слово-правило отвечает подсказкой у самого слова; название вещи — следующей страницей карточки
      if (isV2() && wordHint(owner || { drawer: api }, host, t)) return;
      if (t.dataset.tip) tipSheet({ drawer: api }, t.dataset.tip);
      else if (t.dataset.desc) descSheet(owner || { drawer: api }, t.dataset.desc);
    });

    // верхняя карточка стоит в DOM первой (сразу за затемнением)
    dim.after(sec);
    ro?.observe(sec);
    return page;
  };

  /**
   * Карточка уходит из «открытых»: её части меняют имена drawer… на dghost… (вид тот же), чтобы поиск
   * .drawer-title, .drawer-close, .drawer-body и проверки находили только верхнюю. @param {Page} p @param {boolean} on
   */
  const rename = (p, on) => {
    for (const n of [...p.parts, ...p.body.querySelectorAll(':scope > .drawer-back, :scope > .dghost-back')]) {
      const [a, b] = on ? ['drawer', 'dghost'] : ['dghost', 'drawer'];
      for (const c of [...n.classList]) if (c === a || c.startsWith(`${a}-`)) n.classList.replace(c, b + c.slice(a.length));
    }
  };
  /**
   * Сменить содержимое карточки так, чтобы её верхний край не прыгнул (карточка стоит от низа экрана,
   * высота меняется): сдвиг гасится тут же, без движения; дальше раскладка ведёт её плавно. @param {Page} p @param {() => void} fn
   */
  const keepTop = (p, fn) => {
    const was = p.sec.getBoundingClientRect().top;
    fn();
    if (!p.sec.classList.contains('is-in')) return;
    p.sec.style.transition = 'none';
    const gy = parseFloat(p.sec.style.getPropertyValue('--gy')) || 0;
    p.sec.style.setProperty('--gy', `${gy + was - p.sec.getBoundingClientRect().top}px`);
    void p.sec.offsetHeight;
    p.sec.style.transition = '';
  };
  /** Карточка ложится под верхнюю: содержимое откладывается целиком (его закрывает верхняя), видна шапка. @param {Page} p */
  const sink = (p) => {
    if (p.saved || p.sec.classList.contains('dghost')) return;
    keepTop(p, () => rename(p, true));
    // содержимое уходит, когда верхняя уже легла сверху и закрыла его (иначе оно пропало бы на глазах)
    setTimeout(() => {
      if (p.saved || !p.sec.classList.contains('dghost') || !pages.includes(p)) return;
      keepTop(p, () => {
        p.top = p.body.scrollTop;
        p.saved = [...p.body.childNodes];
        p.lock = p.sec.style.height; // сзади — только полоска; высоту поиска вернёт lift
        p.sec.style.height = '';
        p.body.replaceChildren();
      });
    }, 340);
  };
  /** Карточка снова верхняя: всё как оставили. @param {Page} p */
  const lift = (p) => {
    if (!p.saved && !p.sec.classList.contains('dghost')) return;
    const saved = p.saved;
    p.saved = null;
    keepTop(p, () => {
      if (saved) { p.sec.style.height = p.lock; p.lock = ''; p.body.replaceChildren(...saved); }
      rename(p, false);
      if (saved) p.body.scrollTop = p.top;
    });
  };

  /** Карточка уходит: падает вниз за край и пропадает из DOM. @param {Page} p */
  const drop = (p) => {
    ro?.unobserve(p.sec);
    const sec = p.sec;
    if (isV2()) {
      // версия 2.0: видимая карточка смыкается к своей середине; страницы под ней не видны — просто уходят
      const seen = !sec.classList.contains('is-behind') && sec.classList.contains('is-in') && !open;
      if (!seen) { sec.remove(); return; }
      // УХОДИТ САМА КАРТОЧКА, целая, какой была: её части не трогаем, она остаётся .drawer без .is-in (нажатия и поиск
      // её не видят: inert, aria-hidden) и стоит на месте. Движение — в cards.css (card-shut): верхний и нижний край
      // идут навстречу и встречаются на её средней линии (Алексей 2026-12-23: «сверху начинает закрываться и снизу
      // начинает закрываться. И в центре себя просто раз и закончилось схлопывание»). Раньше уходящую переименовывали в
      // «тень» (dghost), и на первом же кадре она теряла свой вид; потом она целой задвигалась под плитку — ему не
      // понравилось ни то, ни другое. Новая карточка, открытая в этот миг, снимает уходящую сразу (show чистит слой):
      // живая .drawer в слое всегда одна. Узел остаётся на своём месте в слое: перенос оборвал бы движение.
      sec.setAttribute('aria-hidden', 'true');
      sec.inert = true;
      delete sec.dataset.swap; // правила смены страницы держат свою обрезку: уходящей они не нужны
      sec.classList.remove('is-in');
      sec.classList.add('is-out');
      let gone = false;
      const done = () => { if (!gone) { gone = true; sec.remove(); } };
      // движения нет (телефон просит без движения): снять сразу
      if (getComputedStyle(sec).animationName === 'none') { done(); return; }
      plop(layer, sec); // сомкнулась: щель стягивается в точку, и от неё расходится круг
      sec.addEventListener('animationend', (e) => { if (e.target === sec) done(); });
      setTimeout(done, LEAVE_MS + 60);
      return;
    }
    // откуда падает: где карточка сейчас (в том числе посреди движения)
    const from = getComputedStyle(sec).transform;
    if (!p.sec.classList.contains('dghost')) rename(p, true); // падает вместе со своим содержимым, но уже не «шторка»
    // падающая уходит в конец слоя: в DOM первой остаётся новая верхняя (querySelector находит её)
    layer.append(sec);
    sec.classList.remove('is-in', 'is-behind');
    sec.classList.add('is-out');
    sec.setAttribute('aria-hidden', 'true');
    const to = getComputedStyle(sec).transform;
    if (typeof sec.animate === 'function' && from && from !== 'none') {
      sec.animate([{ transform: from }, { transform: to }], { duration: 260, easing: 'cubic-bezier(.45, 0, .85, .45)' });
    }
    setTimeout(() => sec.remove(), 280);
  };

  /** Кнопка «Назад» внизу страницы, когда есть куда вернуться. @param {Page} p */
  const backBtn = (p) => {
    if (pages.length < 2 || isV2()) return; // версия 2.0: «‹ назад» стоит над названием (layoutCard)
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'go go-2 drawer-back';
    b.textContent = 'Назад';
    b.addEventListener('click', () => api.back());
    p.body.append(b);
  };

  /** @param {Page} p @param {DrawerSpec} spec */
  const render = (p, spec) => {
    if (p.spec?.cls) p.sec.classList.remove(p.spec.cls);
    if (spec.cls) p.sec.classList.add(spec.cls);
    p.spec = spec;
    p.title.textContent = spec.title;
    p.sub.textContent = spec.sub || '';
    p.sub.hidden = !spec.sub && !spec.pips;
    if (p.marks) p.marks.hidden = true;
    delete p.sub.dataset.mk;
    p.sec.style.height = ''; // новое содержимое — своя высота
    p.lock = '';
    p.body.replaceChildren();
    p.body.className = 'drawer-body'; // классы прошлой страницы (окно выбора, КД…) не переходят на новую
    p.acts.replaceChildren();
    p.body.scrollTop = 0;
    spec.body(p.body);
    hoistActs(p.body, p.acts);
    if (isV2()) dressFacts(p.sec); // версия 2.0: факты плашками
    backBtn(p);
    markHead(p.sub);
    // версия 2.0: знаки плитки стоят своей строкой и со словами; остаток запаса у шапки тогда не повторяется
    const said = !!p.marks && !!spec.marks?.some((m) => m.k === 'left');
    if (p.marks) dressMarks(p.marks, spec.marks);
    if (spec.pips && !said) p.sub.append(resPipsEl(spec.pips.id, spec.pips.r)); // остаток запаса значками, не словами
    p.markBody();
    p.body.scrollTop = 0;
  };

  /**
   * Разложить стопку: верхняя карточка на своём месте, каждая под ней выглядывает полоской над ней.
   * Верхней ставится предел высоты, чтобы над стопкой оставался кусок раздела (нажал — всё закрылось).
   */
  const layout = () => {
    if (!pages.length) return;
    if (isV2()) { layoutCard(); return; }
    const t = top();
    if (t.sec.dataset.side) { for (const p of pages) clearCard(p.sec, p.body); clearSpot(layer); } // игрок вернулся к нынешнему виду
    const behind = Math.min(SHOW_BEHIND, pages.length - 1);
    layer.classList.toggle('has-stack', behind > 0);
    t.sec.style.maxHeight = behind
      ? `calc(min(78%, 100% - var(--safe-t, 0px) - ${KEEP_SECTION + behind * PEEK}px))`
      : '';
    lift(t);
    // Алексей 2026-12-14: в стопке кнопка закрывает все шторки разом — так и подписана
    t.close.textContent = pages.length > 1 ? 'Закрыть все' : 'Закрыть';
    t.sec.removeAttribute('aria-hidden');
    t.sec.classList.remove('is-behind');
    t.sec.style.setProperty('--shade', '0');
    t.sec.style.zIndex = String(10 + pages.length);
    if (!t.sec.classList.contains('is-out') && t.sec.classList.contains('is-in')) {
      t.sec.style.setProperty('--gy', '0px');
      t.sec.style.setProperty('--gs', '1');
    }
    const hTop = t.sec.offsetHeight;
    for (let i = pages.length - 2; i >= 0; i--) {
      const p = pages[i];
      const k = Math.min(pages.length - 1 - i, SHOW_BEHIND); // 1 — сразу под верхней
      sink(p);
      p.sec.classList.add('is-behind');
      p.sec.setAttribute('aria-hidden', 'true');
      p.sec.style.zIndex = String(10 + i + 1);
      const h = p.sec.offsetHeight;
      // верх этой карточки = верх верхней − k полосок
      p.sec.style.setProperty('--gy', `${h - hTop - PEEK * k}px`);
      p.sec.style.setProperty('--gs', String(1 - NARROW * k));
      p.sec.style.setProperty('--shade', String(Math.min(0.8, SHADE + SHADE_STEP * (k - 1))));
    }
  };

  /**
   * ВЕРСИЯ 2.0: видна одна верхняя страница — карточка у нажатой плитки (engine/ui/cards.js). Страницы под ней
   * лежат как есть и не видны; над названием верхней строка «‹ название прошлой» (шаг назад).
   */
  const layoutCard = () => {
    const t = top();
    layer.classList.remove('has-stack');
    lift(t);
    t.close.textContent = '';
    t.sec.removeAttribute('aria-hidden');
    t.sec.classList.remove('is-behind');
    t.sec.style.zIndex = String(10 + pages.length);
    for (let i = pages.length - 2; i >= 0; i--) {
      const p = pages[i];
      sink(p);
      p.sec.classList.add('is-behind');
      p.sec.setAttribute('aria-hidden', 'true');
    }
    if (t.up) {
      const prev = pages[pages.length - 2];
      t.up.hidden = !prev;
      t.up.textContent = prev?.spec?.title || 'Назад';
      t.up.setAttribute('aria-label', `Назад: ${prev?.spec?.title || ''}`);
    }
    if (t.more) placeCard(layer, t.sec, t.body, t.more, card);
    edgeFade(t.body);
    spotAnchor(layer, card);
  };

  /** Выехать: кадр, чтобы карточка поднялась снизу, а не появилась сразу. @param {Page} p */
  const rise = (p) => {
    if (isV2()) {
      // версия 2.0: сначала место (от него зависит, откуда выдвигаться), потом движение
      if (swap) p.sec.dataset.swap = swap; else delete p.sec.dataset.swap;
      swap = '';
      layout();
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!open || !pages.includes(p)) return;
      p.sec.classList.add('is-in');
      layout();
    }));
  };

  const openLayer = () => {
    clearTimeout(hideTimer);
    layer.hidden = false;
    open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };

  function hide() {
    closeHint();
    if (!open) { pages.length = 0; return; }
    watcher?.('hide');
    open = false;
    layer.classList.remove('is-open', 'has-stack');
    for (const p of pages) drop(p);
    pages.length = 0;
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => { if (!open) { layer.hidden = true; clearSpot(layer); } }, isV2() ? LEAVE_MS + 80 : 300);
  }
  dim.addEventListener('click', hide);

  /** Снять всё, что лежит над карточкой i: они падают вместе, i выходит вперёд. @param {number} i */
  function goTo(i) {
    closeHint();
    while (pages.length > i + 1) drop(/** @type {Page} */ (pages.pop()));
    if (isV2()) {
      // версия 2.0: прошлая страница возвращается в ту же карточку коротким сдвигом справа налево наоборот
      const t = top();
      t.sec.dataset.swap = 'back';
      t.sec.classList.remove('is-in');
      layout();
      void t.sec.offsetWidth;
      t.sec.classList.add('is-in');
      return;
    }
    layout();
  }

  // игрок переключил версию вида в «Настройках»: открытое окно закрывается сразу, следующее откроется уже по-новому
  onUiVer(() => {
    closeHint();
    clearSpot(layer);
    open = false;
    layer.classList.remove('is-open', 'has-stack');
    plopOff();
    for (const p of pages) { ro?.unobserve(p.sec); p.sec.remove(); }
    pages.length = 0;
    for (const s of layer.querySelectorAll(':scope > .drawer, :scope > .dghost')) s.remove();
    clearTimeout(hideTimer);
    layer.hidden = true;
  });

  /** @type {((what: 'show'|'push'|'back'|'hide') => void) | null} */
  let watcher = null;
  const api = {
    /** Заменить открытую страницу (или открыть шторку). @param {DrawerSpec} spec */
    show(spec) {
      closeHint();
      watcher?.('show');
      if (!open) {
        plopOff();
        for (const p of pages) p.sec.remove();
        pages.length = 0;
        for (const s of layer.querySelectorAll(':scope > .drawer, :scope > .dghost')) s.remove();
        if (isV2()) {
          // версия 2.0: карточка открывается от того, что только что нажали
          card = cardState(tapAnchor(layer));
        }
      }
      // вернулись к шторке из стопки другой дорогой (после дела, «Назад к списку») — всё до неё уже не нужно
      // (карточки над ней падают, она выходит вперёд обновлённой)
      const at = pages.slice(0, -1).findIndex((p) => p.spec?.title === spec.title);
      if (at >= 0) goTo(at);
      let p = top();
      const fresh = !p;
      if (!p) { p = mkPage(); pages.push(p); }
      render(p, spec);
      if (fresh) { openLayer(); rise(p); } else layout();
    },
    /**
     * Открыть страницу поверх: прошлая остаётся сзади как есть, «Назад» вернёт её. Та же страница
     * (обновилась после дела) или уже лежащая в стопке — как show, без лишнего шага.
     * @param {DrawerSpec} spec
     */
    push(spec) {
      const t = top();
      if (!open || !t || t.spec?.title === spec.title || pages.some((p) => p.spec?.title === spec.title)) { api.show(spec); return; }
      closeHint();
      watcher?.('push');
      sink(t); // прошлая сразу перестаёт быть «шторкой»: поиск и нажатия видят только новую
      const p = mkPage();
      pages.push(p);
      render(p, spec);
      if (isV2()) swap = 'next';
      rise(p);
    },
    /** Ровно на шаг назад: прошлая страница такой, какой её оставили. Некуда — шторка закрывается. */
    back() {
      if (pages.length < 2) { hide(); return; }
      watcher?.('back');
      goTo(pages.length - 2);
    },
    /**
     * Сообщать листу, что открытая страница сейчас сменится или шторка закроется (зовётся ДО перемены): окно
     * применения версии 2.0 живёт над своей карточкой и уходит вместе с ней (sheet.js).
     * @param {((what: 'show'|'push'|'back'|'hide') => void) | null} fn
     */
    watch(fn) { watcher = fn; },
    /** Перейти к карточке стопки (0 — самая нижняя), всё над ней снять. @param {number} i */
    goTo(i) { if (i >= 0 && i < pages.length - 1) goTo(i); },
    /** Привязать к листу: справка по названиям берёт из него правила. @param {any} ctx */
    bind(ctx) { owner = ctx; },
    /** Лист, к которому привязана шторка. */
    get owner() { return owner; },
    /** Название открытой страницы. */
    get title() { return open && top()?.spec ? /** @type {DrawerSpec} */ (top().spec).title : ''; },
    /** Сколько шагов назад можно сделать. */
    get depth() { return Math.max(0, pages.length - 1); },
    hide,
    get open() { return open; },
  };
  return api;
}
