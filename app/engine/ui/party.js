// «Партия»: вкладка внизу листа (Алексей 2026-12-13); прежняя правая шторка осталась для стенда (?right=party).
// Соратники (party-mates.js: их карточки, окно друга, что они видят о вас), общая казна, общие запасы (зелья и прочее) и короткий журнал «что менялось».
// Всё, что меняет общее, идёт через очередь (engine/store/post.js): связь оборвалась — действие ждёт и доходит само, один раз.
// Партия живёт на сервере (engine/store/party.js), её находят по коду из 6 знаков или по ссылке-приглашению. Обновляется сама: сервер звонит
// «есть новое» (engine/store/live.js), телефон забирает и отдаёт свою карточку (engine/store/party-sync.js).
// Края шторки — часть самой страницы (корешок слева), никаких торчащих язычков. Без звука, вибрации и всплывашек.

import { el, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn, riskBtn, addBtn, pursePlate } from './kit.js';
import { modeSwitch } from './modes.js';
import { tileOf, tileEl } from './tile.js';
import { wholeWords, markPlace } from './place.js';
import { coins, coinsFor, num } from './words.js';
import { coinBoard, minus } from './coin-board.js';
import { findExact, NOTE_STAYS } from './tabs/bag.js';
import { pickList, chooseOne } from './picks.js';
import { normCode, showCode, cardOf, stockOf, stockIn, PARTY_MAX } from '../store/party.js';
import { inviteText } from '../store/party-code.js';
import { makePost, moveOn } from '../store/post.js';
import { stockOf as wholeOf, lossOf } from '../store/whole.js';
import { makePartySync } from '../store/party-sync.js';
import { makePartyPics } from '../store/party-pics.js';
import { addFact, factBox, numTile } from './nums.js';
import { LANGS } from '../format/dict.js';
import { partHead, stepHead } from './heads.js';
import { stepNode, stepMark } from './steps.js';
import { stepRow, countRow, textField } from './fields.js';
import { shrinkUrl } from './portrait.js';
import { mountMates } from './party-mates.js';
import { itemName, manyOf, loneTile } from './hand-over.js';
import { sentSec, gotNotice } from './hand-mail.js';
import { handTaken } from './live/hand.js';
import { covered } from './covers.js';
import { sureAsk } from './ask-box.js';
import { edgeMelt } from './melt.js';
import { actsOf } from './drawer.js';

/** Что чаще всего кладут в общие запасы: вещи из правил. */
const QUICK = ['potion-of-healing', 'potion-of-greater-healing', 'antitoxin', 'holy-water', 'rations', 'torch'];

/** Почему не вышло — и что сделать. */
const NO = /** @type {Record<string, string>} */ ({
  code: 'Партии с таким кодом нет: он набран с ошибкой или его сменили. Спросите код у того, кто в партии.',
  full: `В этой партии уже ${PARTY_MAX} героев, больше не помещается.`,
  hero: 'Герой ещё не сохранён на сервере. Подключитесь к интернету и откройте «Партию» ещё раз.',
  wait: 'Слишком много попыток подряд. Подождите час и попробуйте ещё раз: игра идёт как обычно, герой сохраняется.',
  room: 'На сервере сейчас мало места, и новые партии он не берёт. Скажите об этом тому, кто дал вам ссылку на приложение.',
  party: 'Вы уже не в этой партии.',
  money: 'В казне столько нет: кто-то уже взял. Числа обновлены.',
  stock: 'В запасах столько нет: кто-то уже взял. Числа обновлены.',
  mail: 'Вещь уже у друга. Попросите отдать её обратно.',
  mate: 'Этого героя в партии уже нет.',
  way: 'У друзей слишком много неполученных вещей. Подождите, пока они откроют приложение.',
  big: 'В вещи записано слишком много, целиком она не дойдёт.',
  many: 'В общем больше не помещается. Разберите запасы и попробуйте ещё раз.',
  bad: 'Сервер такое действие не принял. Обновите приложение и попробуйте ещё раз.',
  old: 'Связи не было больше месяца. Сверьте общее с друзьями и сделайте заново.',
});

/** Сколько ждать ответа с кнопками наготове; дольше — действие уходит в «Ждёт связи», а игрок делает что хочет. */
const SOON_MS = 1500;
/** Новое с сервера пришло, а палец на экране: через сколько снова посмотреть, можно ли перерисовать. */
const HOLD_MS = 300;
/** Лист перерисовывает вкладку сам: слова об отказе за это время не пропадают. */
const TOLD_MS = 5000;
/** Отказ на виду у игрока столько и уходит сам: потом он только сбивает с толку. */
const GONE_MS = 20_000;

/** Отказ словами: что не вышло, где теперь вещь, что сделать. @param {{n: string, no: string, kind: string}} x */
const sayNo = (x) => `Не вышло: ${x.n}. ${x.kind === 'give' ? 'Всё снова у вас. ' : ''}${NO[x.no] || NO.bad}`;

/** То же о монетах, коротко: над монетами две строки. @param {{no: string, kind: string}} x */
const coinNo = (x) => (x.no === 'money' ? 'Не вышло: в казне столько уже нет.' : x.no === 'old' ? 'Не вышло: связи не было больше месяца. Сделайте заново.'
  : x.no === 'party' ? NO.party : `Не вышло${x.kind === 'give' ? ', монеты снова у вас' : ''}. Обновите приложение и попробуйте ещё раз.`);

/** Сколько минут назад. @param {string} at */
function ago(at) {
  const m = Math.floor((Date.now() - Date.parse(at)) / 60000);
  if (!(m >= 0)) return '';
  if (m < 2) return 'только что';
  if (m < 60) return `${m} мин назад`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} ч назад` : `${Math.floor(h / 24)} дн назад`;
}
/** Время «12:40». @param {string|number} at */
const hhmm = (at) => new Date(at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

/**
 * Подключить шторку «Партия» к листу. Возвращает {open, close, isOpen, touch}.
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {any} ctx контекст листа
 * @param {{api: ReturnType<typeof import('../store/party.js').makeParty>, hero: string, readonly?: boolean, post?: ReturnType<typeof makePost>,
 *          live?: import('../store/live.js').Live, ver?: () => number, ready?: Promise<any>, invite?: string, flush?: () => Promise<any>, play?: () => void,
 *          kv?: {getItem: (k: string) => string|null, setItem: (k: string, v: string) => void, removeItem: (k: string) => void}} | undefined} link
 *   связь с сервером; без неё шторка объясняет, что партия есть только у героя из приложения;
 *   post — очередь действий, которая лежит с героем на телефоне; без неё (стенд, урок) очередь живёт в памяти;
 *   live — звонки сервера «есть новое»; ver — версия героя (у игрока может быть два устройства); ready — герой сверен с сервером;
 *   invite — код из ссылки-приглашения: спросить, войти ли; flush — сохранить героя на сервере сейчас
 * @param {{journal: () => import('../store/post.js').Journal, busy: () => boolean, touched: () => boolean, waits: () => boolean, adopt: (j: import('../store/post.js').Journal, cmds: any[], deal?: import('../store/post.js').Deal) => void, play: (e: import('./live/live.js').Effect) => void}} lay  сам лист; waits — кубик ещё не лёг: что вышло, друзьям рано
 */
export function mountParty(app, ctx, link, lay) {
  const layer = el('div', 'party-layer');
  layer.hidden = true;
  const dim = el('div', 'party-dim');
  const panel = el('aside', 'party');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Партия');
  const ovBody = el('div', 'party-body');
  panel.append(el('i', 'party-spine'), ovBody);
  /** Куда рисуем: шторка (стенд, ?right=party) или вкладка «Партия» внизу листа (Алексей 2026-12-13). */
  let body = ovBody;
  /** Второе окно «Партии» (компьютер) и где оно пролистано. @type {HTMLElement | null} */
  let side = null;
  let sideTop = 0;
  /** Тающий край вкладки, как у остальных листов: проверить заново. @type {(() => void) | null} */
  let melt = null;
  let inTab = false;
  /** Вкладка «Партия» сейчас на экране. */
  const tabOn = () => inTab && body.isConnected;
  /** Перерисовать, если партию видно (шторка открыта или вкладка на экране). */
  const seen = () => open || tabOn();
  layer.append(dim, panel);
  app.append(layer);

  const kv = link?.kv;
  /** @type {import('../store/party.js').Party | null | undefined} undefined — ещё не знаем */
  let party;
  /** @type {number} когда партия пришла с сервера */
  let at = 0;
  /** 'wait' — спрашиваем сервер, 'ok', 'off' — нет связи (показана последняя увиденная) */
  let net = 'wait';
  /** Что сказать над содержимым (после неудачного шага): «что сделать». */
  let note = '';
  let busy = false;
  let open = false;
  /** @type {import('../store/post.js').Box | undefined} */
  let mem;
  const post = link?.post ?? makePost({ api: /** @type {any} */ (link)?.api, hero: link?.hero || '', store: { journal: lay.journal, box: () => mem, write: (_, b) => { mem = b; return true; } } });
  /** Когда отказ впервые показали: через TOLD_MS он уходит с новым открытием «Партии». */
  let told = 0;

  const card = () => cardOf(ctx.hero, ctx.sheet, ctx.rules);

  /**
   * Ответ сервера словами: связь и «что сделать». @param {import('../store/party.js').PartyAnswer} r
   * @param {boolean} [own] телефон спросил сам, без нажатия: слова о последнем шаге игрока остаются
   */
  const netWords = (r, own = false) => {
    const was = net;
    net = r.ok ? 'ok' : 'off';
    if (!r.ok) note = /404/.test(r.why) ? 'Сервер партии ещё не включён. Попробуйте позже.' : '';
    else if (!own || was === 'off') note = r.no ? NO[r.no] || '' : '';
    return r.ok && !r.no;
  };
  /** Ответ на шаг игрока. @param {import('../store/party.js').PartyAnswer} r */
  const take = (r) => {
    sync?.take(r, true);
    return netWords(r);
  };

  const close = () => {
    if (!open) return;
    open = false;
    eyes();
    layer.classList.remove('is-open');
    setTimeout(() => { if (!open && !peeked) { layer.hidden = true; ovBody.replaceChildren(); } }, 260);
  };
  /** Палец ведёт закрытую шторку (swipe.js): содержимое готово, слой виден, шторка ещё за краем. */
  let peeked = false;
  const prep = () => {
    if (open || peeked) return;
    toPanel();
    peeked = true;
    note = '';
    net = link ? 'wait' : 'ok';
    draw();
    layer.hidden = false;
  };
  const unprep = () => {
    if (!peeked || open) return;
    peeked = false;
    layer.hidden = true; ovBody.replaceChildren();
  };
  /** Рисовать в шторку (а не во вкладку). */
  const toPanel = () => { body = ovBody; side = null; inTab = false; };
  const show = () => {
    toPanel();
    if (peeked) {
      peeked = false;
      open = true;
      layer.classList.add('is-open');
      eyes();
      return;
    }
    note = '';
    net = link ? 'wait' : 'ok';
    mates.reset();
    draw();
    layer.hidden = false;
    open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    eyes();
  };
  dim.addEventListener('click', close);

  /** Герой сверен с сервером: до этого своя карточка может быть вчерашней. */
  let met = !link?.ready;
  /** «Партию» только открыли: первый ответ — это то, что случилось без нас, играть его поздно. */
  let came = false;
  /** Когда спросить новое и когда отдать свою карточку. */
  const sync = !link ? null : makePartySync({
    api: link.api, hero: link.hero, live: link.live, kv,
    own: () => (link.readonly || !met || lay.waits() ? null : { card: card(), ver: link.ver?.() }),
    seen: () => seen(),
    kept(p, t) { party = p; at = t; if (met) pics?.meet(p); queueMicrotask(receive); },
    show(r) {
      netWords(r, true);
      if (came && r.ok) { came = false; mates.reset(); }
      fresh();
      // сервер жив: что ждало связи, уходит сейчас
      if (r.ok && !link.readonly && post.waiting().length) post.flush();
    },
  });
  if (sync) { party = sync.party; at = sync.at; }
  const pics = !link ? null : makePartyPics({
    api: link.api, hero: link.hero, kv,
    face: () => (link.readonly ? null : ctx.hero.who?.portrait),
    small: (src) => shrinkUrl(src, 160),
    changed: () => { drawn = ''; fresh(); },
  });
  const mates = mountMates({
    app, ctx, readonly: !!link?.readonly, party: () => party, card,
    face: (m) => pics?.of(m),
    drop: async (seat) => {
      const r = await /** @type {any} */ (link).api.drop(/** @type {any} */ (link).hero, seat);
      if (!r.ok) return r.status === 404 ? 'Сервер ещё не обновлён. Попробуйте позже.' : 'Нет связи с сервером. Попробуйте, когда появится интернет.';
      take(r);
      if (seen()) draw();
      return '';
    },
    redraw: () => { if (seen()) draw(); fresh(); },
  });
  link?.ready?.finally(() => {
    met = true;
    sync?.touch();
  });

  /** «Партию» открыли — спрашиваем сразу; ушли с неё — больше не спрашиваем. */
  let eyed = false;
  function eyes() {
    if (seen() === eyed) return;
    eyed = !eyed;
    link?.live?.look();
    came = eyed;
    if (eyed) sync?.ask();
  }

  /** Что из партии сейчас видно словами и числами. Не изменилось — экран не трогаем. */
  const looks = () => JSON.stringify([line(), gone(), !!party, party && [party.name, party.code, party.money, party.stock, party.mail, party.log.slice(0, 6).map((l) => [l.who, l.what, ago(l.at)]),
    party.members.map((m) => (m.me ? 1 : [m.seat, m.card, m.off, m.pic]))]]);
  let drawn = '', common = '';
  /** То же, что drawn, но помнит нарисованное, и когда чьё-то событие ещё ждёт. */
  let onScreen = '';
  /** @type {any} */
  let late = null;
  /** Общее, которое показывают открытые карточки «Казна» и «Запасы»; у «Пригласить» это код. */
  const shared = () => JSON.stringify(party && [party.money, party.stock]);

  /** Нарисовано, но на карточке друга ещё прежнее: его событие сыграет следом. */
  const follow = () => queueMicrotask(() => {
    if (!mates.behind) return;
    drawn = '';
    late ??= setTimeout(fresh, HOLD_MS);
  });

  /** Пришло новое, а игрок ничего не нажимал: показать, когда на экране нет пальца, броска и набранных букв. */
  function fresh() {
    if (late != null) clearTimeout(late);
    late = null;
    if (busy) return; // шаг игрока идёт и сам всё перерисует
    const body = seen() && looks() !== drawn;
    const card = !!redrawDrawer?.live && ctx.drawer.open && !!ctx.drawer.spec?.party && redrawDrawer.live() !== common;
    const mate = ctx.drawer.open && ctx.drawer.spec?.mate !== undefined;
    if (!body && !card && !mate) return;
    // вещь едет по столу или ждёт, пока уйдёт окно: «Партия» перерисуется, когда она ляжет
    if (lay.busy() || lay.touched() || app.dataset.live?.startsWith('hand.')) {
      late = setTimeout(fresh, HOLD_MS);
      return;
    }
    if (card) redrawDrawer?.();
    if (mate) mates.fresh();
    if (!body) return;
    const x = took();
    if (x && handTaken(app, ctx.rules, { op: x.id, seat: x.to, it: x.it, n: x.n, tile: () => loneTile(ctx, x.it, x.n) }, { turn: draw, done: () => { delete app.dataset.live; fresh(); } })) return;
    // с другом что-то случилось: сначала это видно на его карточке, потом «Партия» рисуется заново целиком
    const now = mates.step();
    if (now === 'play') return;
    // его карточка закрыта: событие ждёт на ней одной, а всё остальное новое видно сразу
    if (now === 'wait') {
      late = setTimeout(fresh, HOLD_MS);
      if (looks() === onScreen) return;
    }
    draw();
    ctx.drawer.relight();
  }

  /** Докуда прокручена вкладка «Партия». */
  let tabTop = 0;
  /**
   * Вкладка «Партия» внизу листа: то же содержимое, что в шторке, на весь экран вкладки.
   * Открыли вкладку — партия подтягивается с сервера (eyes, его зовёт лист, когда нарисовал всё).
   * @param {HTMLElement} pane @param {HTMLElement} [next] компьютер: второе окно, в нём общее (казна, запасы, языки, что менялось)
   */
  function mountTab(pane, next) {
    const box = el('div', 'party-body party-tab'), y = eyed ? tabTop : 0; // лист перерисован после дела на самой «Партии»: остаёмся там, где были
    pane.append(box);
    box.addEventListener('scroll', () => { if (box.isConnected) tabTop = box.scrollTop; }, { passive: true });
    body = box;
    inTab = true;
    melt = edgeMelt(box);
    side = null;
    if (next) {
      const two = side = el('div', 'party-body party-tab party-side'), at = eyed ? sideTop : 0;
      next.append(two);
      two.addEventListener('scroll', () => { if (two.isConnected) sideTop = two.scrollTop; }, { passive: true });
      const a = melt, b = edgeMelt(two);
      melt = () => { a(); b(); };
      queueMicrotask(() => { two.scrollTop = sideTop = at; });
    }
    note = '';
    if (!eyed) { mates.reset(); mailTop = false; }
    if (told && Date.now() - told > TOLD_MS) { told = 0; post.seen(); }
    if (party === undefined && !eyed) net = link ? 'wait' : 'ok';
    draw();
    box.scrollTop = tabTop = y;
  }

  /**
   * Шаг с сервером: пока идёт, кнопки не жмутся; ответ перерисовывает шторку.
   * @param {() => Promise<import('../store/party.js').PartyAnswer>} ask @param {() => void} [then] после удачи (шаг на телефоне)
   */
  async function step(ask, then) {
    if (busy || !link) return false;
    busy = true;
    panel.classList.add('is-busy');
    body.classList.add('is-busy');
    let ok = false;
    try {
      ok = take(await ask());
      if (ok) then?.();
    } finally {
      busy = false;
      panel.classList.remove('is-busy');
      body.classList.remove('is-busy');
    }
    if (seen()) draw();
    return ok;
  }

  /**
   * Действие с общим через очередь: дойдёт один раз, даже если связь оборвётся.
   * Быстрый ответ — как обычное нажатие. Ответа нет — действие ждёт связи (строка на экране), повторить его нельзя.
   * @param {'take' | 'give' | 'only'} kind @param {any} x  @param {() => void} [then] сделано (положить — вещь уже ушла от героя)
   * @returns {Promise<string>} '' или почему не вышло
   */
  async function act(kind, x, then) {
    if (busy || !link || !party) return 'Подождите: прошлое действие ещё идёт';
    busy = true;
    panel.classList.add('is-busy');
    body.classList.add('is-busy');
    let why = '';
    try {
      note = '';
      const r = post[kind]({ ...x, ch: { ...x.ch, party: party.code } });
      if (r.no) why = note = `${r.no.n}.`;
      else {
        const end = await Promise.race([r.done, new Promise((ok) => setTimeout(() => ok('wait'), SOON_MS))]);
        const no = post.said();
        if (end === 'no') {
          why = no ? sayNo(no) : NO.bad;
          // «Отдать» с карточки вещи: отказ скажет само окно, второй раз на «Партии» он не нужен
          if (ctx.drawer.open && !ctx.drawer.spec?.party) post.seen();
        }
        else if (end === 'yes' || kind === 'give') then?.();
      }
    } finally {
      busy = false;
      panel.classList.remove('is-busy');
      body.classList.remove('is-busy');
    }
    paint();
    return why;
  }

  /** Перерисовать «Партию» и её открытую карточку. */
  function paint() {
    // сперва карточка: отказ о своём деле она забирает себе, и на «Партии» под ней он не повторяется
    if (ctx.drawer.open && ctx.drawer.spec?.party) redrawDrawer?.();
    if (seen()) draw();
  }

  /**
   * Передать вещь другу: она уходит из сумки и ждёт его на сервере (hand-over.js). В «Что менялось» не пишется: это дело двоих.
   * @param {any} it @param {number} n @param {import('../store/party.js').Member} m @param {() => void} then
   */
  const send = (it, n, m, then) => act('give', {
    key: `hand:${it.uid}:${m.seat}`, n: `${manyOf(itemName(ctx, it), n)}, герою ${m.card?.n || ''}`.trim(),
    ch: { hand: { to: m.seat, it: structuredClone(it), n } },
    lose: { out: { uid: it.uid, ...(it.id !== undefined ? { id: it.id } : { name: it.name }), n } }, back: { back: { it: structuredClone(it), n } },
  }, then);
  /** Ещё не получено: вернуть себе. @param {import('../store/party.js').Mail} x */
  const unsend = (x) => act('take', { key: `mail:${x.id}`, n: `вернуть себе «${itemName(ctx, x.it)}»`, ch: { fetch: x.id }, own: { got: { it: x.it, n: x.n } } });

  /** Друзья прислали вещи: они сами ложатся в сумку, по одной, каждая один раз (post.js). */
  function receive() {
    if (!link || link.readonly || !met || !party?.mail) return;
    const me = party.members.find((m) => m.me)?.seat;
    for (const x of party.mail) {
      if (x.to !== me || x.got || post.has(`mail:${x.id}`)) continue;
      const r = post.take({ key: `mail:${x.id}`, n: itemName(ctx, x.it), from: x.byN, ch: { fetch: x.id, party: party.code }, own: { got: { it: x.it, n: x.n } } });
      // друг успел забрать назад: говорить не о чем
      if (!r.no) r.done.then((end) => { if (end === 'no') post.seen(); });
    }
  }
  /** @type {any} */
  let bell = null;
  /** Окошко «вам передали»: поверх любого экрана, но не поверх броска, вопроса и открытого окна. */
  function ringBell() {
    if (bell != null) clearTimeout(bell);
    bell = null;
    const list = post.got();
    if (!list.length || !app.isConnected) return;
    if (lay.busy() || app.querySelector('.app-notice, .drawer-layer:not([hidden])')) { bell = setTimeout(ringBell, HOLD_MS); return; }
    gotNotice(app, ctx, list, () => post.gotSeen(), { play: lay.play, seat: (by) => party?.members.find((m) => !m.me && m.card?.n === by)?.seat || '' });
  }

  /**
   * Отдать вещь из своей сумки в общие запасы (карточка вещи, «Ещё»).
   * @param {any} it @param {number} n @param {() => void} then @returns {Promise<string>} '' или почему не вышло
   */
  const give = (it, n, then) => {
    const what = it.id !== undefined ? { id: it.id } : { name: it.name };
    // свиток, начатая палочка и вещь с описанием едут целиком (store/whole.js). Прежний сервер вещь целиком не хранит:
    // ему заклинание, заряды и основу дописывают к ключу (store/party.js), а остальное пропало бы, и такую вещь не отдаём
    const { k: coded, name } = stockOf(it, ctx.rules);
    const made = (/** @type {any} */ as) => { const r = moveOn({ bag: { items: [], money: {} } }, { in: as }, ctx.rules); return r.no ? as : r.hero.bag.items[0]; };
    const plain = it.id ?? 'n:' + String(it.name).toLowerCase(), { k, it: whole } = party?.whole ? wholeOf(it, made(what), plain) : { k: coded, it: undefined };
    if (!party?.whole && lossOf(it, made(it.id !== undefined ? stockIn({ id: it.id, k }, ctx.rules) : what)) === 'all') {
      note = `«${name}» пока не отдать в запасы: по дороге пропало бы то, что на ней записано или потрачено. Вещь осталась у вас.`;
      paint();
      return Promise.resolve(note);
    }
    return act('give', {
      key: `stock:${k}`, n: `${name}${n > 1 ? ` × ${n}` : ''} — из своей сумки в запасы`,
      ch: { stock: { k, ...(it.id !== undefined ? { id: it.id } : {}), name, d: n, ...(whole ? { it: whole } : {}) }, note: `${name}${n > 1 ? ` × ${n}` : ''} — из своей сумки в запасы` },
      lose: { out: { uid: it.uid, ...what, n } }, back: { back: { it: structuredClone(it), n } },
    }, then);
  };

  /** @type {((() => void) & {live?: () => string}) | null} перерисовать открытую карточку «Партии» (казна, запасы): у неё в spec стоит party; live — что из общего на ней видно */
  let redrawDrawer = null;

  /** Изменить только общее: нашли, потратили, новое имя. @param {string} key @param {string} n словами @param {import('../store/party.js').Change} ch @param {() => void} [then] */
  const change = (key, n, ch, then) => act('only', { key, n, ch: { ...ch, note: n } }, then);

  /** Отказ о деле этой карточки: она скажет его сама, там, где нажали. @param {string} of с чего начинается key */
  function claim(of) {
    const no = post.said();
    if (!no?.key?.startsWith(of)) return null;
    post.seen();
    return no;
  }

  /** @type {any} */
  let fade = null;
  /**
   * Отказ на самой «Партии»: в том разделе, где нажимали, а не вверху страницы (ВП-52). Побыл на виду и ушёл.
   * @param {HTMLElement} box @param {'money' | 'stock' | ''} where
   */
  function refusal(box, where) {
    const no = post.said();
    if (!no || link?.readonly || (/^(money|stock):/.exec(no.key || '')?.[1] || '') !== where) return;
    box.append(el('p', 'party-net', sayNo(no)));
    told ||= Date.now();
    fade ??= setTimeout(function look() {
      fade = null;
      if (!post.said() || !app.isConnected) return;
      if (!seen() || covered(app) || document.hidden || busy || lay.busy() || lay.touched()) { fade = setTimeout(look, 1000); return; }
      post.seen();
      draw();
    }, GONE_MS);
  }

  /** Что ждёт связи. @param {HTMLElement} box @param {string} [but] об этом деле карточка говорит сама */
  function mail(box, but) {
    if (!link || link.readonly || busy) return;
    for (const x of post.waiting()) if (x.key !== but) box.append(el('p', 'party-net party-wait', `Ждёт связи: ${x.n}. Дойдёт само, нажимать ещё раз не нужно.`));
  }

  // ── рисование ──

  /** Строка над содержимым: что со связью и что сделать. */
  function line() {
    if (net === 'wait' && party === undefined) return 'Спрашиваем сервер…';
    if (net === 'off') return note || (party ? `Нет связи с сервером. Показано, что было в ${hhmm(at)}.` : 'Нет связи с сервером. Подключитесь к интернету и откройте «Партию» ещё раз.');
    return note;
  }

  /** Партии больше нет, а игрок из неё не выходил: что случилось и как вернуться. */
  function gone() {
    const x = party === null && sync?.lost;
    return x ? `Вас больше нет в партии${x.name ? ` «${x.name}»` : ''}. Вернуться можно по коду ${showCode(x.code)}.` : '';
  }

  /** Посылки, которые на экране ещё в пути. @type {Set<string>} */
  let onWay = new Set();
  /** «Вы передали» стоит над соратниками. Последнюю вещь забрали на глазах — раздел не прыгает вниз, пока «Партия» открыта. */
  let mailTop = false;
  /** Друг забрал вещь, а на экране она ещё в пути. */
  const took = () => (tabOn() && !covered(app) ? (party?.mail || []).find((x) => x.got && onWay.has(x.id)) : undefined);

  function draw() {
    drawAll();
    if (inTab) melt?.();
  }

  function drawAll() {
    onWay = new Set((party?.mail || []).filter((x) => !x.got).map((x) => x.id));
    drawn = onScreen = looks();
    follow();
    body.replaceChildren();
    side?.replaceChildren();
    const head = el('header', 'party-head');
    const t = el('div', 'party-t');
    t.append(el('h2', 'party-title', 'Партия'));
    if (party) t.append(el('div', 'party-sub', party.name || 'Без названия'));
    head.append(t);
    if (party && !alone()) {
      head.append(codeTile(true));
    }
    body.append(head);

    if (!link) {
      say(body, 'Партия есть у героя, который сохранён в приложении. Откройте своего героя с главной, и здесь появятся соратники, общая казна и запасы.');
      return;
    }
    if (line()) body.append(el('p', 'party-net', line()));
    if (gone()) body.append(el('p', 'party-net party-gone', gone()));
    if (!post.said()) told = 0;
    refusal(body, '');
    mail(body);
    if (link.readonly) body.append(el('p', 'party-net', party ? 'Вы просто смотрите лист. Менять казну и запасы можно, когда открыт режим «Играю на сессии».' : 'Вы просто смотрите лист. Чтобы собрать партию или войти к друзьям, нажмите «Играю на сессии».'));
    if (link.readonly && link.play) body.append(deedBtn('Играю на сессии', link.play, 'party-play'));

    if (party === undefined) return;
    if (alone() && !link.readonly) drawWay();
    if (!party) {
      if (side) { side.append(partHead('Общее партии')); say(side, 'Соберёте партию, и здесь будут общая казна, общие запасы и кто на каком языке говорит.'); }
      return;
    }
    // пока вещь в пути, её можно вернуть: это видно сразу, выше соратников
    const mailed = sent();
    mailTop = !!mailed && (mailed.way || mailTop);
    if (mailed && mailTop) body.append(mailed.sec);
    mates.draw(body);
    if (mailed && !mailTop) body.append(mailed.sec);
    drawMoney();
    drawStock();
    if (side) drawLangs(side);
    drawLog();
  }

  /** Что вы передали друзьям: в пути — всё, полученное — за сутки и не больше трёх. */
  function sent() {
    const me = party?.members.find((m) => m.me)?.seat;
    const mine = (party?.mail || []).filter((x) => x.by === me).reverse();
    const list = [...mine.filter((x) => !x.got), ...mine.filter((x) => x.got && Date.now() - Date.parse(x.at) < 864e5).slice(0, 3)];
    return list.length ? { way: list.some((x) => !x.got), sec: sentSec(ctx, list, (x) => post.has(`mail:${x.id}`), link?.readonly ? null : unsend) } : null;
  }

  /** Соратников ещё нет: партии нет или в ней один свой герой. */
  const alone = () => !(party?.members || []).some((m) => !m.me);

  /** Код партии плиткой: нажали — приглашение, название, выход. @param {boolean} [sm] */
  function codeTile(sm) {
    const code = showCode(/** @type {any} */ (party).code);
    const t = numTile({ n: sm ? 'Код' : 'Код партии', v: code, sm }, () => invite(), 'party-code');
    t.setAttribute('aria-label', `Код партии ${code}: пригласить друзей`);
    return t;
  }

  /** Кто я: собираю партию или меня позвали; что набрано в полях, переживает перерисовку. */
  const way = { guest: false, name: '', code: '' };

  /**
   * ПУТЬ ПО ШАГАМ, пока соратников нет (Алексей 2026-12-26: «открою себе раздел «Партия», и там пройди по инструкции, и тогда
   * мы появимся друг у друга»). Две дороги: собрать самому или войти к другу. Пришёл первый соратник — шаги уходят сами.
   */
  function drawWay() {
    if (!party) say(body, 'Здесь вы и друзья видите друг друга. Выберите, кто вы, и пройдите по шагам.');
    const list = el('div', 'party-way');
    const paint = () => list.replaceChildren(...(way.guest ? guestWay() : hostWay()));
    body.append(modeSwitch([{ v: false, n: 'Собираю партию' }, { v: true, n: 'Меня позвали' }], way.guest, (v) => { way.guest = v; paint(); }, { label: 'Кто вы', hide: true, key: 'party-way' }), list);
    paint();
  }

  /** Один шаг: кружок с номером, что сделать, под ним само дело. @param {number} n @param {'done' | 'now' | ''} at @param {string} title @param {string} text @param {(Node | null)[]} acts */
  function wayStep(n, at, title, text, ...acts) {
    const sec = el('section', 'party-box'), top = el('div', 'party-step');
    const node = stepNode({ icon: at === 'done' ? el('b', 'ray-num', '✓') : el('b', 'ray-num', String(n)) });
    stepMark(node, { now: at === 'now', done: at === 'done' });
    top.append(node, stepHead(title, text));
    sec.append(top);
    for (const a of acts) if (a) sec.append(a);
    return sec;
  }

  function hostWay() {
    const steps = [];
    if (!party) {
      const name = textField({ hint: 'Название (можно не писать)', value: way.name, max: 40, label: 'Название партии' });
      name.addEventListener('input', () => { way.name = name.value; });
      const go = deedBtn('Собрать партию', () => step(async () => {
        await saved();
        return /** @type {any} */ (link).api.make(/** @type {any} */ (link).hero, card(), name.value.trim());
      }), 'party-go');
      steps.push(wayStep(1, 'now', 'Соберите партию', 'Это делает кто-то один, остальные войдут к нему.', name, go));
      steps.push(wayStep(2, '', 'Позовите друзей', 'Здесь появится код и кнопка, которая отправит приглашение.'));
    } else {
      steps.push(wayStep(1, 'done', 'Партия собрана', 'Можно звать друзей.'));
      steps.push(wayStep(2, 'now', 'Позовите друзей', 'Отправьте приглашение или назовите код вслух.', codeTile(), shareBtn()));
    }
    steps.push(wayStep(3, '', 'Друг появится здесь сам', 'Он откроет ссылку, выберет героя и нажмёт «Войти». Или впишет код у себя: «Партия», «Меня позвали». Ждать на этом экране не обязательно.'));
    return steps;
  }

  function guestWay() {
    const code = textField({ hint: 'Например, K7M-4PX', value: way.code, max: 9, label: 'Код партии', cls: 'party-in-code' });
    code.autocapitalize = 'characters';
    code.spellcheck = false;
    code.addEventListener('input', () => { way.code = code.value; });
    const enter = async () => {
      const c = normCode(code.value);
      note = !c ? 'В коде шесть знаков: латинские буквы и цифры. Спросите код у того, кто собрал партию.'
        : c === party?.code ? 'Это код вашей партии. Впишите код друга или отправьте свой ему.' : '';
      if (note) { draw(); return; }
      const ok = await step(async () => {
        await saved();
        return /** @type {any} */ (link).api.join(/** @type {any} */ (link).hero, c, card());
      });
      if (ok) Object.assign(way, { guest: false, code: '' });
    };
    code.addEventListener('keydown', (e) => { if (e.key === 'Enter') enter(); });
    return [
      wayStep(1, 'now', 'Впишите код друга', `Шесть знаков, их скажет тот, кто собрал партию. Прислали ссылку? Просто откройте её.${party ? ' Свою партию вы при этом оставите: быть можно только в одной.' : ''}`,
        code, deedBtn('Войти', enter, 'party-go')),
      wayStep(2, '', 'Вы увидите друг друга', 'Друзья появятся здесь, а вы у них. Дальше всё обновляется само.'),
    ];
  }

  /** Героя могли создать только что: сервер должен его знать раньше партии. */
  const saved = () => Promise.resolve(link?.flush?.()).catch(() => {});

  /** «Отправить приглашение»: в шагах и в окне кода. */
  function shareBtn() {
    const code = /** @type {any} */ (party).code;
    const b = deedBtn('Отправить приглашение', async () => {
      const text = inviteText(code, location.origin + location.pathname);
      try {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); b.textContent = 'Скопировано, вставьте в чат'; }
      } catch (e) {
        if (/** @type {any} */ (e)?.name !== 'AbortError') b.textContent = 'Не вышло. Назовите код вслух';
      }
    }, 'party-go');
    return b;
  }

  function drawMoney() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    const sec = el('section', 'party-sec');
    sec.append(partHead('Общая казна'));
    refusal(sec, 'money');
    sec.append(pursePlate(p.money, 'Общая казна', () => moneySheet(), 'party-money'));
    (side || body).append(sec);
  }

  function drawStock() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    const sec = el('section', 'party-sec party-stock');
    sec.append(partHead('Общие запасы'));
    refusal(sec, 'stock');
    if (!p.stock.length) sec.append(el('p', 'party-empty', 'Пока пусто. Положите сюда зелья, факелы, верёвку — то, чем пользуется вся партия.'));
    // вещь в запасах — та же плитка, что в сумке; по нажатию карточка с «Взять себе» и счётом
    if (p.stock.length) sec.append(things(p.stock.map((x) => ({ it: x, k: x.k, tap: () => stockSheet(x.k) }))));
    if (!link?.readonly) sec.append(addBtn('В запасы партии', () => addSheet(), 'party-add'));
    (side || body).append(sec);
  }

  /**
   * Вещи плитками, как в сумке (tile.js, вид item): по две в ряд.
   * @param {Array<{it: {id?: string, name?: string, n?: number, it?: any}, k: string, tap: () => void}>} list
   */
  function things(list) {
    const box = el('div', 'ft-new party-things');
    const grid = markPlace(el('div', 'm2-grid'), 'party.things');
    for (const { it, k, tap } of list) {
      const known = it.id !== undefined && ctx.rules.items?.has?.(it.id);
      const b = tileEl(tileOf(ctx, { kind: 'item', it: { ...(it.it || (known ? stockIn({ id: it.id, k }, ctx.rules) : { name: it.name })), n: it.n ?? 1 } }), tap, { cls: 'b2-it' });
      b.dataset.k = k;
      grid.append(b);
    }
    box.append(grid);
    requestAnimationFrame(() => wholeWords(box));
    return box;
  }

  /** Кто на каком языке говорит: свои языки и то, что открыли соратники («О герое» в «Что обо мне видит партия»). @param {HTMLElement} to */
  function drawLangs(to) {
    const all = /** @type {import('../store/party.js').Party} */ (party).members, mates = all.filter((m) => !m.me);
    /** @type {Map<string, string[]>} */
    const who = new Map();
    const add = (/** @type {string} */ lang, /** @type {string} */ n) => who.set(lang, [...(who.get(lang) || []), n]);
    for (const l of ctx.sheet.langs || []) add(/** @type {any} */ (LANGS)[l] || l, 'вы');
    for (const m of mates) for (const l of m.card?.langs || []) add(l, m.card.n);
    if (!who.size) return;
    const sec = el('section', 'party-sec party-langs'), box = factBox();
    for (const [lang, l] of [...who].sort((a, b) => b[1].length - a[1].length)) addFact(box, lang, l.join(', '));
    sec.append(partHead('Языки партии'), box);
    const hid = mates.filter((m) => !m.card?.langs?.length).map((m) => m.card?.n).filter(Boolean);
    if (hid.length) sec.append(el('p', 'party-empty', `Языки не открыты: ${hid.join(', ')}.`));
    to.append(sec);
  }

  function drawLog() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    if (!p.log?.length) return;
    const sec = el('section', 'party-sec party-log');
    sec.append(partHead('Что менялось'));
    for (const l of p.log.slice(0, side ? 14 : 6)) {
      const r = el('p', 'party-log-r');
      r.append(el('b', '', l.who + ':'), ` ${l.what} `, el('small', '', ago(l.at)));
      sec.append(r);
    }
    (side || body).append(sec);
  }

  // ── шаги ──

  /** Взять из запасов себе в сумку. @param {{k: string, id?: string, name: string, it?: any}} x @param {number} c сколько */
  function takeItem(x, c) {
    const known = x.id && ctx.rules.items?.has?.(x.id);
    const n = `${manyOf(x.name, c)} — себе в сумку`;
    // взял — карточка закрылась, как после любого дела
    act('take', { key: `stock:${x.k}`, n, ch: { stock: { k: x.k, d: -c }, note: n }, own: x.it ? { got: { it: x.it, n: c } } : { in: { ...(known ? stockIn(x, ctx.rules) : { name: x.name }), ...(c > 1 ? { n: c } : {}) } } }, () => ctx.drawer.hide());
  }

  /** Казна: пять монет, «−» и «+» по 1 и 10; монеты перекладываются из своего кошелька или «нашли / потратили». */
  function moneySheet() {
    let fromBag = true, why = '';
    const swapKey = 'money:swap', off = () => !!link?.readonly || post.has(swapKey);
    /** Кого на что обменяли. @param {Record<string, number>} m */
    const kinds = (m) => { const [a, b] = Object.keys(m).sort((x, y) => m[x] - m[y]); return `${coins(-m[a], a)} на ${coinsFor(coins(m[b], b))}`; };
    // доска одна, пока открыто окно: сервер ответил, окно перерисовано, а монеты ещё летят
    const board = coinBoard({
      row: 'party-coin-row', off, after: () => paint(),
      money: () => party?.money || {},
      word: (k) => (fromBag ? `у вас ${num(ctx.hero.bag?.money?.[k] || 0)}` : ''),
      hint: 'Обмен идёт внутри казны, ваш кошелёк не меняется.',
      told: () => why || (post.has(swapKey) ? 'Нет связи. Обмен дойдёт сам.' : ''),
      steps: (k) => {
        const have = party?.money[k] || 0, mine = ctx.hero.bag?.money?.[k] || 0;
        return [-10, -1, 1, 10].map((d) => stepBtn(d, () => { board.forget(); why = ''; moveCoins(k, d, fromBag); }, { num: true, off: off() || post.has(`money:${k}`) || (d < 0 ? have < -d : fromBag && mine < d) }));
      },
      swap: async (now, was) => {
        why = '';
        const no = await change(swapKey, now ? `${was ? 'обмен исправлен' : 'обмен в казне'}: ${kinds(now)}` : `обмен отменён: ${kinds(was || {})}`, { money: minus(now, was) });
        why ||= no; // отказ сервера уже забрал paint, здесь то, что не пустил телефон
        note = '';
        return why || (post.has(swapKey) ? 'Нет связи. Обмен дойдёт сам.' : undefined);
      },
    });
    const paint = () => { const said = claim('money:'); if (said) why = coinNo(said); if (board.holds()) return; ctx.drawer.show({
      party: true,
      title: 'Общая казна',
      sub: party ? `всего на ${num(Object.entries(party.money).reduce((s, [k, v]) => s + v * ({ pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 }[k] || 0), 0) / 100)} в золоте` : '',
      body: (box) => {
        common = shared();
        if (!party) return;
        if (link?.readonly) { say(box, 'Вы просто смотрите лист: казну меняют в режиме «Играю на сессии».'); }
        box.append(modeSwitch([{ v: true, n: 'Из своего кошелька' }, { v: false, n: 'Нашли, потратили' }], fromBag, (v) => { fromBag = v; paint(); }, { label: 'Откуда монеты', hide: true, key: 'money' }));
        say(box, fromBag
          ? '«+» берёт монеты из вашего кошелька и кладёт в казну, «−» забирает из казны в ваш кошелёк.'
          : '«+» — партия нашла деньги, «−» — партия потратила. Ваш кошелёк не меняется.');
        if (note) box.append(el('p', 'party-net', note));
        mail(box, swapKey);
        board.draw();
        box.append(board.el);
      },
    }); };
    redrawDrawer = Object.assign(paint, { live: shared });
    note = '';
    paint();
  }

  /** @param {string} k монета @param {number} d сколько (+ в казну, − из казны) @param {boolean} fromBag */
  function moveCoins(k, d, fromBag) {
    const sum = coins(Math.abs(d), k), what = fromBag ? sum : coinsFor(sum);
    const words = fromBag ? (d > 0 ? `${what} — из своего кошелька в казну` : `${what} — из казны в свой кошелёк`) : (d > 0 ? `партия нашла ${what}` : `партия потратила ${what}`);
    const key = `money:${k}`, ch = { money: { [k]: d }, note: words };
    if (!fromBag) change(key, words, ch);
    else if (d > 0) act('give', { key, n: words, ch, lose: { m: { [k]: -d } }, back: { m: { [k]: d } } });
    else act('take', { key, n: words, ch, own: { m: { [k]: -d } } });
  }

  /** Одна вещь из запасов: «−», «+», взять себе. @param {string} key */
  function stockSheet(key) {
    let take = 1, why = '', name = '';
    const paint = () => {
      const x = party?.stock.find((s) => s.k === key), said = claim(`stock:${key}`);
      if (said) why = said.no !== 'stock' ? sayNo(said) : x ? `Не вышло: пока вы выбирали, часть уже взяли. Осталось ${num(x.n)}.` : `«${name}» уже взяли: в общих запасах больше нет.`;
      if (!x && !why) { ctx.drawer.hide(); return; }
      // опоздали: окно остаётся и говорит об этом там, где нажали (ВП-52)
      if (!x) {
        ctx.drawer.show({ party: true, title: name, sub: 'общие запасы', body: (box) => { common = shared(); box.append(el('p', 'party-net', why), deedBtn('Понятно', () => ctx.drawer.hide(), 'party-late')); } });
        return;
      }
      name = x.name;
      take = Math.min(take, x.n);
      ctx.drawer.show({
        party: true,
        title: x.name,
        sub: `в общих запасах ${x.n}`,
        body: (box) => {
          common = shared();
          if (note || why) box.append(el('p', 'party-net', note || why));
          mail(box);
          if (link?.readonly) { say(box, 'Вы просто смотрите лист: запасы меняют в режиме «Играю на сессии».'); return; }
          if (x.it?.note) say(box, x.it.note);
          say(box, x.it ? '«−» — партия потратила. «Взять себе» кладёт вещь в вашу сумку такой, какой её отдали.' : '«+» и «−» — партия нашла или потратила. «Взять себе» кладёт в вашу сумку.');
          const off = post.has(`stock:${x.k}`); // прошлое действие с этой вещью ждёт связи
          const by = (/** @type {number} */ d, /** @type {string} */ say) => stepBtn(d, () => { why = ''; change(`stock:${x.k}`, `партия ${d > 0 ? 'нашла' : 'потратила'}: ${x.name}`, { stock: { k: x.k, id: x.id, name: x.name, d } }); }, { say, off });
          const mine = deedBtn(take > 1 ? `Взять себе: ${num(take)}` : 'Взять себе', () => { why = ''; takeItem(x, take); }, 'party-take');
          mine.disabled = off;
          box.append(stepRow([by(-1, 'Партия потратила одну'), ...(x.it ? [] : [by(1, 'Партия нашла ещё одну')])], num(x.n), { w: 'в общих запасах' }), ...(x.n > 1 ? [countRow({ n: take, max: x.n, off, line: 'Взять', w: 'взять', set: (n) => { take = n; paint(); } })] : []), mine);
        },
      });
    };
    redrawDrawer = Object.assign(paint, { live: shared });
    note = '';
    paint();
  }

  /** Положить в запасы: из своей сумки, частое из правил или своё название. */
  function addSheet() {
    let why = '';
    const paint = () => { const said = claim('stock:'); if (said) why = sayNo(said); ctx.drawer.show({
      party: true,
      title: 'Положить в запасы',
      body: (box) => {
        if (note || why) box.append(el('p', 'party-net', note || why));
        mail(box);
        // своя сумка: вещь уходит от тебя в общие запасы
        const mine = (ctx.hero.bag?.items || []).filter((/** @type {any} */ it) => !it.eq && !it.hid && !it.cu);
        const acts = actsOf(box), count = el('div', '');
        const mark = chooseOne(acts, {
          wait: 'Выберите вещь', word: (/** @type {{n: string, run: () => void}} */ x) => ['Положить в запасы', x.n], run: (x) => { why = ''; x.run(); },
        });
        // стопку кладут сразу, а не по одной (ВП-53)
        /** @type {any} */
        let pile = null;
        let n = 1;
        const counted = () => count.replaceChildren(countRow({ n, max: pile?.n ?? 1, off: !pile, set: (to) => { n = to; counted(); } }));
        const choose = (/** @type {any} */ it) => { pile = it && pile !== it ? it : null; n = 1; counted(); };
        if (mine.some((/** @type {any} */ it) => (it.n ?? 1) > 1)) acts.prepend(count);
        counted();
        if (mine.length) {
          box.append(partHead('Из своей сумки'));
          if (!party?.whole && mine.some((/** @type {any} */ it) => it.note)) say(box, NOTE_STAYS);
          box.append(pickList('party.bag', mine.map((/** @type {any} */ it) => {
            const name = it.id !== undefined ? ctx.rules.items?.get?.(it.id)?.n || it.id : it.name;
            const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => { choose(it); mark(t, { n: name, run: () => { give(it, n, paint); } }); }, { cls: 'party-pick-b' });
            return { el: t, n: name };
          })));
        }
        // нашли: частое из правил
        box.append(partHead('Партия нашла'));
        box.append(pickList('party.quick', QUICK.map((id) => ctx.rules.items?.get?.(id)).filter(Boolean).map((/** @type {any} */ rec) => {
          const t = tileEl(tileOf(ctx, { kind: 'ware', rec }), () => { choose(null); mark(t, { n: rec.n, run: () => change(`stock:${rec.id}`, `партия нашла: ${rec.n}`, { stock: { k: rec.id, id: rec.id, name: rec.n, d: 1 } }) }); }, { cls: 'party-pick-b' });
          return { el: t, n: rec.n };
        })));
        const own = el('div', 'party-own ctl-row');
        const inp = textField({ hint: 'Своё название', max: 60, label: 'Своё название вещи' });
        const go = softBtn('Положить', () => {
          const name = inp.value.trim();
          if (!name) { inp.focus(); return; }
          const id = findExact(ctx.rules.items, name)?.id;
          const k = id ?? 'n:' + name.toLowerCase();
          change(`stock:${k}`, `партия нашла: ${name}`, { stock: { k, ...(id ? { id } : {}), name, d: 1 } });
        }, 'party-go');
        own.append(inp, go);
        box.append(own);
      },
    }); };
    redrawDrawer = paint;
    note = '';
    paint();
  }

  /** Пригласить: код крупно, поделиться, новый код, название, выйти из партии. */
  function invite() {
    if (!party) return;
    let swapped = false;
    const codeNow = () => party?.code || '';
    const paint = () => ctx.drawer.show({
      party: true,
      title: 'Пригласить в партию',
      sub: party?.name || 'Без названия',
      body: (box) => {
        common = codeNow();
        const p = party;
        if (!p) return;
        const big = el('div', 'party-big', showCode(p.code));
        box.append(big);
        say(box, swapped ? 'Код новый, прежний больше не пускает. Тем, кого вы звали, но кто ещё не вошёл, отправьте приглашение заново.'
          : 'Отправьте друзьям ссылку: она откроет приложение и сама предложит войти в партию. Или назовите код вслух: друг вписывает его на вкладке «Партия», «Меня позвали».');
        box.append(shareBtn());
        if (link?.readonly) return;
        say(box, 'Убрали кого-то из партии? Смените код, и по прежнему уже не войти.');
        const swap = softBtn('Новый код партии', () => sureAsk(swap, {
          title: 'Сменить код партии?', sub: showCode(p.code), yes: 'Сменить',
          text: 'Прежний код и отправленные приглашения перестанут пускать. Те, кто уже в партии, в ней и останутся.',
          run: async () => {
            const r = await /** @type {any} */ (link).api.recode(/** @type {any} */ (link).hero, p.code);
            if (!r.ok) { swap.textContent = r.status === 404 ? 'Сервер ещё не обновлён. Попробуйте позже.' : 'Нет связи с сервером. Попробуйте, когда появится интернет.'; return; }
            if (r.no && r.party) { swap.textContent = NO[r.no] || NO.bad; return; }
            take(r.party ? r : { ...r, no: 'party' });
            if (seen()) draw();
            swapped = true;
            if (!r.party) ctx.drawer.hide();
            else if (ctx.drawer.open && ctx.drawer.spec?.party) paint();
          },
        }), 'party-swap');
        box.append(swap);
        box.append(partHead('Название партии'));
        const own = el('div', 'party-own ctl-row');
        const inp = textField({ value: p.name, max: 40, label: 'Название партии' });
        const save = softBtn('Переименовать', () => change('name', `новое название партии: ${inp.value.trim() || 'без названия'}`, { name: inp.value.trim() }, () => ctx.drawer.hide()), 'party-save');
        own.append(inp, save);
        box.append(own);
        const out = riskBtn('Выйти из партии', () => sureAsk(out, {
          title: 'Выйти из партии?', sub: p.name || undefined, text: `Герой уйдёт из партии. Вернуться можно по коду ${showCode(p.code)}, пока его не сменили.`, yes: 'Выйти',
          run: async () => {
            const r = await /** @type {any} */ (link).api.leave(/** @type {any} */ (link).hero);
            if (!r.ok) { out.textContent = 'Нет связи с сервером. Попробуйте, когда появится интернет.'; return; }
            sync?.forget();
            ctx.drawer.hide();
            draw();
          },
        }), 'party-leave');
        box.append(out);
      },
    });
    redrawDrawer = Object.assign(paint, { live: codeNow });
    paint();
  }

  /** Свой герой изменился: соратники увидят (party-sync.js). */
  const touch = () => sync?.touch();

  /** Пришли по ссылке: спросить один раз, войти ли. @param {string} code */
  async function invited(code) {
    if (!link) return;
    if (party === undefined) { await link.ready; await sync?.ask(); }
    if (!app.isConnected || party?.code === code) return;
    const card0 = sureAsk(app, {
      title: `Войти в партию ${showCode(code)}?`, sub: ctx.hero.who?.name, yes: 'Войти', no: 'Не сейчас',
      text: party ? 'Герой выйдет из нынешней партии: быть можно только в одной.' : 'Друзья увидят имя героя, расу, класс, уровень и хиты. Остальное решаете вы.',
      run: () => step(async () => {
        await saved();
        return link.api.join(link.hero, code, card());
      }),
    });
    card0?.classList.add('party-ask');
  }

  /** Лист нарисован: очередь начинает работать. */
  const ready = () => {
    if (!link || link.readonly) return;
    if (link.invite) invited(link.invite);
    post.attach({ get rules() { return ctx.rules; }, busy: lay.busy, adopt: lay.adopt, changed: () => { if (!busy) paint(); ringBell(); },
      answer: (r) => { take(r); if (r.ok) note = ''; } });
    receive();
    ringBell();
  };

  return { ready, post,
    /** Есть ли кому показывать: партия есть, и игрок не просто смотрит. */
    get shows() { return !!party && !!link && !link.readonly; },
    /** Кому и как отдать вещь (окно «Кому отдать»); null — партии нет или просто смотрят. Сервер прежнего вида посылок не знает: тогда только в запасы. */
    hand: () => (party && link && !link.readonly ? { mates: party.mail ? party.members.filter((m) => !m.me && m.seat) : [], face: (/** @type {any} */ m) => pics?.of(m), send, stock: give } : null), eyes, open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep, touch, get party() { return party; }, mountTab,
    /** Имена соратников без самого героя (Сосуд гения: кого взять с собой). */
    mates: () => (party?.members || []).filter((m) => !m.me && m.card?.n).map((m) => String(m.card.n)) };
}
