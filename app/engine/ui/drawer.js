// Карточка: подробности поверх экрана, текущее занятие не сбрасывается (замысел и движение — engine/ui/cards.js).
// Выдвигается из-под нажатой плитки; закрывается крестиком и нажатием мимо (на затемнение).
// Шапка и строки фактов (.tk-facts) получают разметку важного (marks.js); состояние в тексте нажимается
// и открывает своё правило.
//
// СТОПКА СТРАНИЦ. Видна только верхняя. push кладёт новую сверху, прошлая остаётся живой как есть (раскрытые строки,
// выпавшие кубики, набранное, прокрутка). «Назад» (строка «‹ откуда пришли» над названием) — ровно на шаг.
// ОКНО ИЗ ОКНА — ВСЕГДА ШАГ (Алексей 2026-12-23: «приложение должно запоминать, что было перед этим… и так на каждом
// окошке»). Нажали что-то в карточке, и открылась другая страница, а с героем ничего не случилось — прошлая
// запоминается, чем бы её ни открыли, show или push. Помнить об этом в каждом окне не нужно.
// Если нажатие что-то сделало (потратило, наложило, сняло), show заменяет страницу: возвращаться к вопросу, на
// который уже ответили, незачем. Та же страница (то же название) обновляется на месте. Страница, которая уже лежит
// в стопке, — стопка срезается до неё; только справка (spec.read) и по кругу идёт шагами.
// Вернулись, а герой за это время изменился — страница рисуется заново (числа свежие), прокрутка на месте.
// Закрытие очищает стопку.
// В DOM верхняя карточка стоит первой: document.querySelector('.drawer-title') и подобные находят её.

import { upLine } from './up-line.js';
import { plop, plopOff } from './plop.js';
import { markHead, markLive } from './marks.js';
import { resPipsEl } from './res.js';
import { tipSheet } from './tips.js';
import { descSheet } from './desc.js';
import { watchTaps, tapAnchor, cardState, placeCard, moveAnchor, dressFacts, dressMarks, spotAnchor, clearSpot, growFrom, edgeFade } from './cards.js';
import { wordHint, closeHint } from './hint.js';
import { closeBtn, moreBtn } from './buttons.js';
import { wide, litTile } from './wide-mode.js';

/**
 * @typedef {{ title: string, sub?: string, pips?: {id: string, r: any}|null, cls?: string, marks?: import('./tile.js').TileMark[], read?: boolean, now?: boolean, stay?: string | Record<string, true | string>, end?: boolean, sign?: Element | null, self?: boolean, gone?: () => void, body: (box: HTMLElement) => void }} DrawerSpec  cls — свой класс карточки (например, описания над левой шторкой);
 *   marks — знаки плитки этой вещи словами (tile.js tileMarks): стоят строкой под шапкой;
 *   read — справка (правило, описание): прочитали по кругу А → Б → А — «Назад» ведёт к Б;
 *   stay — почему окно не уходит само после дела, для всех команд или по одной (правило — leave.js);
 *   end — это итог сделанного, а не следующий шаг: ждать в нём нечего, и оно уходит вместе со всеми;
 *   gone — шторку закрыли совсем, чем угодно (не «Назад» и не следующая страница);
 *   sign — знак сразу за названием: чего стоит всё, что делают в этом окне (tile.js costSign);
 *   self — страница сама обновляет то, что на ней меняется («Правила стола»): вернулись — раскрытое и место в списке прежние;
 *   now — без выезда, сразу на своём месте: карточку кладут под окно, которое сейчас сойдёт (окно уровня, level.js)
 * Чем управляют всем списком (чьи заклинания, вкладки списка), body помечает data-pin: оно встаёт под шапку и с прокруткой не уезжает.
 */

/**
 * За сколько карточка смыкается к своей середине, мс (то же число в cards.css, --leave). Появляется она
 * за 240: уход чуть короче, с разгоном к концу.
 */
const LEAVE_MS = 220;

/** Сколько после нажатия в карточке открывшаяся страница считается открытой им (дальше её открыло не нажатие), мс. */
const STEP_MS = 1200;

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
export const STAY = '.pk, .more-b, .bg-drop, .bg-pin, .bg-curse-tell, .bg-curse, .bg-price, .bg-sell, .bg-off, .bg-own-add, .gr-acts, .step-r, .ft-pick-wrap, .ft-grid, .ft-bact, [data-stay]';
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
 * пометка data-stay, формы с полями ввода и окна без описания над кнопками (списки, короткие вопросы). Ряд с пометкой
 * data-acts встаёт в полосу всегда: над ним длинный список нажимаемого («Путь героя»), и без полосы до дела листать.
 * @param {HTMLElement} body @param {HTMLElement} bar
 */
export function hoistActs(body, bar) {
  const own = body.querySelector(':scope > [data-acts]');
  if (own) { bar.append(own); return; }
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

export function createDrawer(host) {

  const layer = document.createElement('div');
  layer.className = 'drawer-layer';
  layer.hidden = true;

  const dim = document.createElement('div');
  dim.className = 'drawer-dim';
  layer.append(dim);
  host.append(layer);

  /**
   * @typedef {{ id: number, sec: HTMLElement, title: HTMLElement, sub: HTMLElement, body: HTMLElement, pin: HTMLElement, acts: HTMLElement, close: HTMLElement, parts: HTMLElement[], spec: DrawerSpec|null, extra?: {title: string, add: (acts: HTMLElement) => void},
   *   markBody: () => void, saved: Node[]|null, top: number, lock: string, up: HTMLButtonElement, upSay: (from: string) => void, more: HTMLButtonElement, marks: HTMLElement, hero: any, place: Partial<import('./cards.js').CardState>|null }} Page
   */
  /** Стопка: последняя — верхняя (открытая). @type {Page[]} */
  const pages = [];
  let open = false;
  let openedAt = 0;
  let hideTimer = 0;
  /** Лист, к которому привязана шторка (bind): справке нужны его правила. @type {any} */
  let owner = null;
  // ── откуда открыли карточку, раскрыта ли она, и пометка на нажатой плитке ──
  watchTaps(document);
  /** @type {import('./cards.js').CardState} */
  let card = cardState(null);
  /** Карточка только что сменила страницу («дальше» или «назад»): новая входит сдвигом, а не из-под плитки. */
  let swap = '';

  const top = () => pages[pages.length - 1];

  /** Последнее нажатие в открытой карточке: на какой странице и каким был герой. @type {{ page: Page|undefined, hero: any, at: number }} */
  let tapped = { page: undefined, hero: null, at: 0 };
  layer.addEventListener('click', () => { tapped = { page: top(), hero: owner?.hero, at: Date.now() }; }, true);
  /** Страницу открыло нажатие в этой карточке, и с героем оно ничего не сделало: это шаг вглубь, а не итог дела. */
  const isStep = () => !!tapped.page && tapped.page === top() && tapped.hero === owner?.hero && Date.now() - tapped.at < STEP_MS;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;
  // повернули телефон или сузили окно: карточка встаёт у своей плитки на новом месте (ЛМ-1). Лист под ней раскладывается
  // заново не сразу, поэтому место проверяется ещё раз, когда он улёгся. Клавиатура меняет только высоту: карточку, в которой
  // пишут, она не переставляет. «Оформление» шлёт resize и само (dress.js: сменились буквы) — экран прежний, карточка стоит
  let wideWas = innerWidth, highWas = innerHeight;
  const again = () => {
    if (!open) return;
    moveAnchor(layer, card);
    for (const p of pages) if (p.place) p.place = { full: p.place.full, side: '', top: NaN };
    layout();
  };
  addEventListener('resize', () => {
    const same = wideWas === innerWidth;
    if (same && highWas === innerHeight) return;
    wideWas = innerWidth;
    highWas = innerHeight;
    if (!open || !layer.isConnected) return;
    if (same && layer.contains(document.activeElement) && document.activeElement?.matches('input, textarea')) { layout(); return; }
    again();
    for (const ms of [60, 320]) setTimeout(again, ms);
  });
  // край экрана занял урок (learn/run.js): карточка встаёт рядом с его полосой
  layer.addEventListener('place', () => layout());

  /** Новая карточка: своя шапка, текст, полоса действий. */
  /** Номер карточки: у каждой открытой свой, у перерисованной прежний. */
  let pageId = 0;
  const mkPage = () => {
    const sec = document.createElement('section');
    sec.className = 'drawer';
    sec.setAttribute('role', 'dialog');
    sec.setAttribute('aria-modal', 'true');
    const head = document.createElement('header');
    head.className = 'drawer-head';
    const title = document.createElement('h2');
    title.className = 'drawer-title';
    const sub = document.createElement('div');
    sub.className = 'drawer-sub';
    const close = closeBtn(() => {}, 'drawer-close');
    const titles = document.createElement('div');
    titles.append(title, sub);
    head.append(titles, close);
    // знаки плитки словами: строка под шапкой (тот же знак, что на плитке, и что он значит)
    const marks = document.createElement('div');
    marks.className = 'drawer-marks';
    marks.hidden = true;
    titles.append(marks);
    // «‹ откуда пришли» над названием: ровно шаг назад
    const { b: up, say: upSay } = upLine('drawer-up', () => api.back());
    up.hidden = true;
    titles.prepend(up);
    // «Читать целиком»: карточка у плитки показывает начало длинного текста, кнопка раскрывает её во весь рост
    const more = moreBtn(() => { const from = sec.getBoundingClientRect(); card.full = true; layout(); growFrom(sec, from); }, { cls: 'drawer-more' });
    more.hidden = true;
    // ПОЛОСА ДЕЙСТВИЙ (Алексей 2026-12-19: «кнопка использовать в самом низу скролла… лучше, чтобы она всегда была
    // сверху вне зависимости от скролла, и тогда её можно делать не такой большой»): под шапкой, не прокручивается
    // с текстом; описание листается под ней. Шторка кладёт сюда кнопки через actsOf(box). Пустая — не видна.
    const acts = document.createElement('div');
    acts.className = 'drawer-acts';
    const body = document.createElement('div');
    body.className = 'drawer-body';
    // то, что управляет всем списком, стоит над ним и не листается (data-pin)
    const pin = document.createElement('div');
    pin.className = 'drawer-pin';
    pin.hidden = true;
    sec.append(head, pin, acts, body, more);
    // край прокрутки тает (текст уходит под название и под кнопки мягко)
    body.addEventListener('scroll', () => edgeFade(body), { passive: true });
    /** @type {Page} */
    const page = { id: ++pageId, sec, title, sub, body, pin, acts, close, parts: [sec, head, title, sub, close, pin, acts, body, up, more, marks], spec: null, markBody: markLive(body), saved: null, top: 0, lock: '', up, upSay, more, marks, hero: null, place: null };

    close.addEventListener('click', hide);
    // Только «Де/бафф» (Алексей 2026-12-14; другие шторки с поиском не трогать). Поиск не меняет высоту карточки ни вниз, ни вверх (Алексей 2026-12-14: «не только не уменьшаться, но и не увеличиваться»): с первой буквы
    // высота закреплена такой, какой была без поиска: мало найдено — пустое место, много — листается внутри. Ловим ввод в фазе
    // перехвата, до того как страница перерисует список, поэтому мерим ещё прежнюю высоту.
    body.addEventListener('input', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement) || !t.matches('.ft-onme-t .ft-find')) return;
      if (!sec.style.height) sec.style.height = `${Math.round(sec.getBoundingClientRect().height)}px`;
    }, true);
    // состояние или другое название в тексте: нажатие открывает его описание поверх, «Назад» — ровно эта страница
    // слушает вся карточка, а не только текст: подзаголовок шторки («заговор · действие») тоже размечен (обход 2026-12-19)
    sec.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc], [data-hint-t]')) : null;
      if (!t) return;
      // слово-правило отвечает подсказкой у самого слова; название вещи — следующей страницей карточки
      if (wordHint(owner || { drawer: api }, host, t)) return;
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
    for (const n of p.parts) {
      const [a, b] = on ? ['drawer', 'dghost'] : ['dghost', 'drawer'];
      for (const c of [...n.classList]) if (c === a || c.startsWith(`${a}-`)) n.classList.replace(c, b + c.slice(a.length));
    }
  };
  /** Карточка ложится под верхнюю: её не видно, содержимое откладывается целиком как есть. @param {Page} p */
  const sink = (p) => {
    if (p.saved || p.sec.classList.contains('dghost')) return;
    p.top = p.body.scrollTop; // сейчас, пока её видно: у спрятанной прокрутка уже ноль
    rename(p, true);
    setTimeout(() => {
      if (p.saved || !p.sec.classList.contains('dghost') || !pages.includes(p)) return;
      p.saved = [...p.body.childNodes];
      p.lock = p.sec.style.height;
      p.sec.style.height = '';
      p.body.replaceChildren();
    }, 340);
  };
  /** Карточка снова верхняя: всё как оставили. @param {Page} p */
  const lift = (p) => {
    if (!p.saved && !p.sec.classList.contains('dghost')) return;
    const saved = p.saved;
    p.saved = null;
    if (saved) { p.sec.style.height = p.lock; p.lock = ''; p.body.replaceChildren(...saved); }
    rename(p, false);
    p.body.scrollTop = p.top;
  };

  /** Карточка уходит: смыкается к своей середине и пропадает из DOM. @param {Page} p */
  const drop = (p) => {
    ro?.unobserve(p.sec);
    const sec = p.sec;
    // видимая карточка смыкается к своей середине; страницы под ней не видны — просто уходят
    // карточку уже закрыло окно броска (roll2.css, has-roll3 прячет весь слой): она ушла раньше, смыкаться нечему. Иначе
    // после «Готово» на пустом листе загоралась и стягивалась щель от карточки, которой нет (Алексей 2026-12-27: «грязь»)
    const seen = !sec.classList.contains('is-behind') && sec.classList.contains('is-in') && !open && getComputedStyle(sec).visibility !== 'hidden';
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
    plop(layer, sec); // сомкнулась: щель стягивается в точку
    sec.addEventListener('animationend', (e) => { if (e.target === sec) done(); });
    setTimeout(done, LEAVE_MS + 60);
  };

  /** Что добавить в полосу кнопок следующей карточки (api.extra). @type {((acts: HTMLElement) => void) | null} */
  let extra = null;

  /** @param {Page} p @param {DrawerSpec} spec */
  const render = (p, spec) => {
    if (p.spec?.cls) p.sec.classList.remove(p.spec.cls);
    if (spec.cls) p.sec.classList.add(spec.cls);
    p.spec = spec;
    p.hero = owner?.hero;
    p.title.textContent = spec.title;
    if (spec.sign) p.title.append(spec.sign);
    p.sub.textContent = spec.sub || '';
    p.sub.hidden = !spec.sub && !spec.pips;
    p.marks.hidden = true;
    delete p.sub.dataset.mk;
    p.sec.style.height = ''; // новое содержимое — своя высота
    p.lock = '';
    p.body.replaceChildren();
    p.body.className = 'drawer-body'; // классы прошлой страницы (окно выбора, КД…) не переходят на новую
    p.acts.replaceChildren();
    p.pin.replaceChildren();
    p.body.scrollTop = 0;
    spec.body(p.body);
    p.pin.append(...p.body.querySelectorAll(':scope > [data-pin]'));
    p.pin.hidden = !p.pin.firstChild;
    hoistActs(p.body, p.acts);
    if (extra) { p.extra = { title: spec.title, add: extra }; extra = null; }
    if (p.extra?.title === spec.title) p.extra.add(p.acts);
    dressFacts(p.sec); // факты плашками
    markHead(p.sub);
    // знаки плитки стоят своей строкой и со словами; остаток запаса у шапки тогда не повторяется
    const said = !!spec.marks?.some((m) => m.k === 'left');
    dressMarks(p.marks, spec.marks);
    if (spec.pips && !said) p.sub.append(resPipsEl(spec.pips.id, spec.pips.r)); // остаток запаса значками, не словами
    p.markBody();
    p.body.scrollTop = 0;
  };

  /**
   * Видна одна верхняя страница — карточка у нажатой плитки (engine/ui/cards.js). Страницы под ней
   * лежат как есть и не видны; над названием верхней строка «‹ название прошлой» (шаг назад).
   */
  const layout = () => {
    const t = top();
    if (!t) return;
    lift(t);
    t.sec.removeAttribute('aria-hidden');
    t.sec.classList.remove('is-behind');
    t.sec.style.zIndex = String(10 + pages.length);
    for (let i = pages.length - 2; i >= 0; i--) {
      const p = pages[i];
      sink(p);
      p.sec.classList.add('is-behind');
      p.sec.setAttribute('aria-hidden', 'true');
    }
    const prev = pages[pages.length - 2];
    t.up.hidden = !prev;
    if (prev) t.upSay(prev.spec?.title || 'Назад');
    placeCard(layer, t.sec, t.body, t.more, card);
    edgeFade(t.body);
    spotAnchor(layer, card);
    litTile(card.el);
  };

  /** Выдвинуться: сначала место (от него зависит, откуда), потом кадр, чтобы карточка выехала, а не появилась сразу. @param {Page} p */
  const rise = (p) => {
    if (swap) p.sec.dataset.swap = swap; else delete p.sec.dataset.swap;
    swap = '';
    layout();
    if (p.spec?.now) {
      p.sec.style.transition = 'none';
      p.sec.classList.add('is-in');
      layout();
      requestAnimationFrame(() => { p.sec.style.transition = ''; });
      return;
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
    openedAt = Date.now();
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };

  function hide() {
    closeHint();
    if (!open) { pages.length = 0; return; }
    watcher?.('hide');
    litTile(null);
    open = false;
    layer.classList.remove('is-open');
    const gone = pages.map((p) => p.spec?.gone).filter(Boolean);
    for (const p of pages) drop(p);
    pages.length = 0;
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => { if (!open) { layer.hidden = true; clearSpot(layer); } }, LEAVE_MS + 80);
    for (const f of gone) f?.();
  }
  // двойной щелчок по плитке: второе нажатие приходит уже в затемнение, но это всё ещё «открыть» (ШЭ-12)
  dim.addEventListener('click', (e) => { if (e.detail < 2 || Date.now() - openedAt > 600) hide(); });

  /**
   * Вернулись на страницу, а герой с тех пор другой: нарисовать её заново, прокрутку оставить. Набранное в полях
   * дороже свежих чисел: такую страницу не трогаем. @param {Page} p
   */
  const freshen = (p) => {
    if (!p.spec || p.spec.self || p.hero === owner?.hero) return;
    if ([...p.body.querySelectorAll('input, textarea')].some((n) => /** @type {HTMLInputElement} */ (n).value !== /** @type {HTMLInputElement} */ (n).defaultValue)) return;
    const y = p.top;
    render(p, p.spec);
    p.body.scrollTop = y;
  };

  /** Снять всё, что лежит над карточкой i: они падают вместе, i выходит вперёд. @param {number} i @param {boolean} [again] её сейчас же перерисуют */
  function goTo(i, again) {
    closeHint();
    while (pages.length > i + 1) drop(/** @type {Page} */ (pages.pop()));
    // прошлая страница возвращается в ту же карточку коротким сдвигом справа налево наоборот
    const t = top();
    if (t.place) Object.assign(card, t.place); // карточка встаёт туда же и той же высоты, какой её оставили
    t.place = null;
    if (!again) { lift(t); freshen(t); }
    t.sec.dataset.swap = 'back';
    t.sec.classList.remove('is-in');
    layout();
    void t.sec.offsetWidth;
    t.sec.classList.add('is-in');
  }

  /** @type {((what: 'show'|'push'|'back'|'hide') => void) | null} */
  let watcher = null;
  /**
   * Та же ли это страница: одно название и одно дело. Окно дела «Ячейки заклинаний» и правило «Ячейки заклинаний»
   * зовутся одинаково, но это разные страницы: из правила возвращаются к делу. @param {Page} p @param {DrawerSpec} spec
   */
  const samePage = (p, spec) => p.spec?.title === spec.title && !!p.spec?.read === !!spec.read;
  const api = {
    /** Открыть шторку; открыта — следующая страница, если её открыло нажатие, иначе замена. @param {DrawerSpec} spec */
    show(spec) {
      // широкий экран: лист рядом живой, и вторая плитка сменяет карточку первой, а не ложится на неё
      const next = wide() && open ? tapAnchor(layer) : null;
      if (!next && open && isStep() && !samePage(top(), spec) && !pages.some((p) => samePage(p, spec))) { api.push(spec); return; }
      closeHint();
      watcher?.('show');
      if (next) {
        while (pages.length > 1) drop(/** @type {Page} */ (pages.pop()));
        const t = top();
        if (t) { lift(t); t.id = ++pageId; }
        card = cardState(next);
      }
      if (!open) {
        plopOff();
        for (const p of pages) p.sec.remove();
        pages.length = 0;
        for (const s of layer.querySelectorAll(':scope > .drawer, :scope > .dghost')) s.remove();
        // карточка открывается от того, что только что нажали
        card = cardState(tapAnchor(layer));
      }
      // вернулись к шторке из стопки другой дорогой (после дела, «Назад к списку») — всё до неё уже не нужно
      // (карточки над ней падают, она выходит вперёд обновлённой)
      const at = pages.slice(0, -1).findIndex((p) => samePage(p, spec));
      if (at >= 0) goTo(at, true);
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
      if (wide() && open && tapAnchor(layer)) { api.show(spec); return; }
      const t = top();
      if (!open || !t || samePage(t, spec) || (!spec.read && pages.some((p) => samePage(p, spec)))) { api.show(spec); return; }
      closeHint();
      watcher?.('push');
      sink(t); // прошлая сразу перестаёт быть «шторкой»: поиск и нажатия видят только новую
      t.place = { side: card.side, full: card.full, top: card.top };
      const p = mkPage();
      pages.push(p);
      render(p, spec);
      swap = 'next';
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
     * применения живёт над своей карточкой и уходит вместе с ней (sheet.js).
     * @param {((what: 'show'|'push'|'back'|'hide') => void) | null} fn
     */
    watch(fn) { watcher = fn; },
    /** Лист под карточкой нарисован заново: свет остаётся только на том, что стоит на прежнем месте (cards.js). */
    relight() { if (open && card.el && !card.el.isConnected) spotAnchor(layer, card); },
    /** Перейти к карточке стопки (0 — самая нижняя), всё над ней снять. @param {number} i */
    goTo(i) { if (i >= 0 && i < pages.length - 1) goTo(i); },
    /** Привязать к листу: справка по названиям берёт из него правила. @param {any} ctx */
    bind(ctx) { owner = ctx; },
    /**
     * Следующая карточка откроется с лишней кнопкой: «Убрать с «Боя»» у плитки из окна мест. Кнопка держится, пока
     * держится карточка, и после её перерисовки тоже. @param {(acts: HTMLElement) => void} add
     */
    extra(add) { extra = add; },
    /**
     * Знаки под названием сменились, а карточка та же (выбрали, чьим классом накладывать: платит другая ячейка).
     * @param {import('./tile.js').TileMark[]} list
     */
    marks(list) {
      const p = open ? top() : null;
      if (!p?.spec) return;
      p.spec.marks = list;
      dressMarks(p.marks, list);
    },
    /** Лист, к которому привязана шторка. */
    get owner() { return owner; },
    /** Для правила «сделал дело, и окно ушло само» (leave.js): стопка как есть, открытая карточка и то, чем её открыли. */
    get pages() { return open ? [...pages] : []; },
    get sec() { return open ? top()?.sec : undefined; },
    get spec() { return open ? top()?.spec : null; },
    /** Название открытой страницы. */
    get title() { return open && top()?.spec ? /** @type {DrawerSpec} */ (top().spec).title : ''; },
    /** Сколько шагов назад можно сделать. */
    get depth() { return Math.max(0, pages.length - 1); },
    /** Номер верхней карточки (0 — ничего не открыто): перерисовка его не меняет, у другой карточки он другой. */
    get page() { return open ? top()?.id || 0 : 0; },
    /** Лежит ли ещё в стопке карточка с этим номером. @param {number} id */
    holds(id) { return open && pages.some((p) => p.id === id); },
    hide,
    get open() { return open; },
  };
  return api;
}
