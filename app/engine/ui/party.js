// «Партия»: вкладка внизу листа (Алексей 2026-12-13); прежняя правая шторка осталась для стенда (?right=party).
// Соратники (их хиты, КД, состояния), общая казна, общие запасы (зелья и прочее) и короткий журнал «что менялось».
// Партия живёт на сервере (engine/store/party.js), её находят по коду из 6 знаков. Обновление не мгновенное:
// шторка подтягивает партию, когда открывается, и после каждого изменения; своя карточка уходит после шагов игры.
// Края шторки — часть самой страницы (корешок слева), никаких торчащих язычков. Без звука, вибрации и всплывашек.

import { el, btn, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn, riskBtn, coinEl, addBtn } from './kit.js';
import { modeSwitch } from './modes.js';
import { tileOf, tileEl } from './tile.js';
import { wholeWords, markPlace } from './place.js';
import { coins, num } from './words.js';
import { findExact } from './tabs/bag.js';
import { pickList } from './picks.js';
import { descNames } from './desc.js';
import { normCode, showCode, cardOf, PARTY_KEY, PARTY_MAX } from '../store/party.js';

/** Монеты казны по старшинству. */
const COIN_ORDER = ['pp', 'gp', 'ep', 'sp', 'cp'];
const COIN_NAME = /** @type {Record<string, string>} */ ({ pp: 'Платина', gp: 'Золото', ep: 'Электрум', sp: 'Серебро', cp: 'Медь' });
/** Что чаще всего кладут в общие запасы: вещи из правил. */
const QUICK = ['potion-of-healing', 'potion-of-greater-healing', 'antitoxin', 'holy-water', 'rations', 'torch'];

/** Почему не вышло — и что сделать. */
const NO = /** @type {Record<string, string>} */ ({
  code: 'Партии с таким кодом нет. Проверьте шесть знаков у того, кто собрал партию.',
  full: `В этой партии уже ${PARTY_MAX} героев, больше не помещается.`,
  hero: 'Герой ещё не сохранён на сервере. Подключитесь к интернету и откройте «Партию» ещё раз.',
  party: 'Вы уже не в этой партии. Войдите снова по коду.',
  money: 'В казне столько нет: кто-то уже взял. Числа обновлены.',
  stock: 'В запасах столько нет: кто-то уже взял. Числа обновлены.',
});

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
 * @param {{api: ReturnType<typeof import('../store/party.js').makeParty>, hero: string, readonly?: boolean,
 *          kv?: {getItem: (k: string) => string|null, setItem: (k: string, v: string) => void, removeItem: (k: string) => void}} | undefined} link
 *   связь с сервером; без неё шторка объясняет, что партия есть только у героя из приложения
 */
export function mountParty(app, ctx, link) {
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

  try {
    const saved = link && kv ? JSON.parse(kv.getItem(PARTY_KEY(link.hero)) || 'null') : null;
    if (saved?.party) { party = saved.party; at = saved.at || 0; }
  } catch { /* испорченная копия: спросим сервер */ }

  /** @param {import('../store/party.js').Party | null} p */
  const keep = (p) => {
    party = p;
    at = Date.now();
    if (!link || !kv) return;
    try {
      if (p) kv.setItem(PARTY_KEY(link.hero), JSON.stringify({ party: p, at }));
      else kv.removeItem(PARTY_KEY(link.hero));
    } catch { /* места нет: живём в памяти */ }
  };

  const card = () => cardOf(ctx.hero, ctx.sheet, ctx.rules);

  /**
   * Ответ сервера: новая партия или «что сделать».
   * @param {import('../store/party.js').PartyAnswer} r @param {boolean} [keepOld] при null не забывать партию (ответ на шаг)
   */
  const take = (r, keepOld = false) => {
    if (!r.ok) {
      net = 'off';
      note = /404/.test(r.why) ? 'Сервер партии ещё не включён. Попробуйте позже.' : '';
      return false;
    }
    net = 'ok';
    if (r.party || !keepOld || r.no === 'party') keep(r.party);
    note = r.no ? NO[r.no] || '' : '';
    return !r.no;
  };

  const close = () => {
    if (!open) return;
    open = false;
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
  const toPanel = () => { body = ovBody; inTab = false; };
  const show = () => {
    toPanel();
    if (peeked) {
      peeked = false;
      open = true;
      layer.classList.add('is-open');
      refresh();
      return;
    }
    note = '';
    net = link ? 'wait' : 'ok';
    draw();
    layer.hidden = false;
    open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    refresh();
  };
  dim.addEventListener('click', close);

  /** Подтянуть партию с сервера (и отдать свою карточку). */
  async function refresh() {
    if (!link) return;
    const r = await link.api.mine(link.hero, link.readonly ? undefined : card());
    take(r);
    if (seen()) draw();
  }

  /**
   * Вкладка «Партия» внизу листа: то же содержимое, что в шторке, на весь экран вкладки.
   * Открыли вкладку — партия подтягивается с сервера (и уходит своя карточка).
   * @param {HTMLElement} pane
   */
  function mountTab(pane) {
    const box = el('div', 'party-body party-tab');
    pane.append(box);
    body = box;
    inTab = true;
    note = '';
    if (party === undefined || net === 'off') net = link ? 'wait' : 'ok';
    draw();
    refresh();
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
      ok = take(await ask(), true);
      if (ok) then?.();
    } finally {
      busy = false;
      panel.classList.remove('is-busy');
      body.classList.remove('is-busy');
    }
    if (seen()) draw();
    if (ctx.drawer.open && ok) redrawDrawer?.();
    return ok;
  }
  /** @type {(() => void) | null} перерисовать открытую шторку снизу (казна, запасы) */
  let redrawDrawer = null;

  /** Изменить общее. @param {import('../store/party.js').Change} ch @param {() => void} [then] */
  const change = (ch, then) => step(() => /** @type {any} */ (link).api.change(/** @type {any} */ (link).hero, ch), then);

  // ── рисование ──

  function draw() {
    body.replaceChildren();
    const head = el('header', 'party-head');
    const t = el('div', 'party-t');
    t.append(el('h2', 'party-title', 'Партия'));
    if (party) t.append(el('div', 'party-sub', party.name || 'Без названия'));
    head.append(t);
    if (party) {
      const code = btn('party-code', () => invite());
      code.setAttribute('aria-label', `Код партии ${showCode(party.code)}: пригласить друзей`);
      code.append(el('small', '', 'Код'), el('b', '', showCode(party.code)));
      head.append(code);
    }
    body.append(head);

    if (!link) {
      say(body, 'Партия есть у героя, который сохранён в приложении. Откройте своего героя с главной, и здесь появятся соратники, общая казна и запасы.');
      return;
    }
    const line = el('p', 'party-net');
    if (net === 'wait' && party === undefined) line.textContent = 'Спрашиваем сервер…';
    else if (net === 'off') line.textContent = note || (party ? `Нет связи с сервером. Показано, что было в ${hhmm(at)}.` : 'Нет связи с сервером. Подключитесь к интернету и откройте «Партию» ещё раз.');
    else if (note) line.textContent = note;
    if (line.textContent) body.append(line);
    if (link.readonly && party) body.append(el('p', 'party-net', 'Вы просто смотрите лист. Менять казну и запасы можно, когда открыт режим «Играю на сессии».'));

    if (party === undefined) return;
    if (!party) { drawNone(); return; }
    drawMembers();
    drawMoney();
    drawStock();
    drawLog();
  }

  /** Партии нет: собрать или войти по коду. */
  function drawNone() {
    say(body, 'Соберите партию с друзьями: здесь будут их хиты и состояния, общая казна и общие зелья. Каждый играет на своём телефоне.');
    if (link?.readonly) return;
    const make = el('section', 'party-box');
    make.append(el('h3', 'party-h', 'Собрать партию'));
    const name = /** @type {HTMLInputElement} */ (el('input', 'party-in'));
    name.placeholder = 'Название (можно не писать)';
    name.maxLength = 40;
    name.setAttribute('aria-label', 'Название партии');
    const go = deedBtn('Собрать и получить код', () => step(() => /** @type {any} */ (link).api.make(/** @type {any} */ (link).hero, card(), name.value.trim())), 'party-go');
    make.append(name, go);

    const join = el('section', 'party-box');
    join.append(el('h3', 'party-h', 'Войти по коду'));
    const code = /** @type {HTMLInputElement} */ (el('input', 'party-in party-in-code'));
    code.placeholder = 'Шесть знаков, например K7M-4PX';
    code.maxLength = 9;
    code.autocapitalize = 'characters';
    code.spellcheck = false;
    code.setAttribute('aria-label', 'Код партии');
    const enter = deedBtn('Войти', () => {
      if (!normCode(code.value)) { note = 'В коде шесть знаков: латинские буквы и цифры. Спросите код у того, кто собрал партию.'; draw(); return; }
      step(() => /** @type {any} */ (link).api.join(/** @type {any} */ (link).hero, code.value, card()));
    }, 'party-go');
    join.append(code, enter);
    body.append(make, join);
  }

  function drawMembers() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    const sec = el('section', 'party-sec party-team');
    sec.append(el('h3', 'party-h', `Соратники · ${p.members.length}`));
    for (const m of p.members) {
      const c = m.me && !link?.readonly ? card() : m.card || {};
      const row = el('div', 'party-m' + (m.me ? ' is-me' : ''));
      const hp = Array.isArray(c.hp) ? c.hp : [0, 0, 0];
      const down = hp[1] > 0 && hp[0] <= 0;
      if (down) row.classList.add('is-down');
      const pic = el('span', 'party-pic', String(c.n || '?').trim().charAt(0).toUpperCase());
      const ac = el('span', 'party-ac');
      ac.setAttribute('aria-label', `Класс доспеха ${c.ac ?? '?'}`);
      ac.append(el('b', '', String(c.ac ?? '?')));
      pic.append(ac);
      const txt = el('div', 'party-m-t');
      const nm = el('div', 'party-m-n', c.n || 'Герой');
      if (m.me) nm.append(el('small', 'party-me', 'это вы'));
      txt.append(nm, el('div', 'party-m-s', [c.cls, c.race].filter(Boolean).join(' · ')));
      // хиты: полоса и числа
      const bar = el('div', 'party-hp');
      const fill = el('i', 'party-hp-f');
      fill.style.width = `${hp[1] ? Math.max(0, Math.min(1, hp[0] / hp[1])) * 100 : 0}%`;
      bar.append(fill);
      const hv = el('div', 'party-hp-v');
      hv.append(el('b', '', String(hp[0])), el('small', '', ` из ${hp[1]}${hp[2] ? `, временные ${hp[2]}` : ''}`));
      txt.append(bar, hv);
      const tags = [...(down && !(c.cond || []).includes('Бессознательный') ? ['Без сознания'] : []), ...(c.form ? [`В облике: ${c.form}`] : []), ...(c.conc ? ['Концентрация'] : []), ...(c.cond || [])];
      if (tags.length) {
        const tg = el('div', 'party-tags');
        for (const x of tags) {
          // состояние и концентрация нажимаются: правило открывается шторкой листа (справка, desc.js)
          const ref = x === 'Без сознания' ? 'cond:unconscious' : descNames().get(x.toLowerCase());
          const t = el('span', 'party-tag', x);
          if (ref) {
            t.setAttribute('role', 'button');
            t.tabIndex = 0;
            if (ref.startsWith('cond:')) t.dataset.tip = ref.slice(5); else t.dataset.desc = ref;
            t.classList.add('mk-desc');
          }
          tg.append(t);
        }
        txt.append(tg);
      }
      if (!m.me && m.at && Date.now() - Date.parse(m.at) > 10 * 60000) txt.append(el('div', 'party-m-at', `обновлялся ${ago(m.at)}`));
      row.append(pic, txt);
      sec.append(row);
    }
    body.append(sec);
  }

  function drawMoney() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    const b = btn('party-sec party-money', () => moneySheet());
    b.setAttribute('aria-label', 'Общая казна');
    b.append(el('h3', 'party-h', 'Общая казна'));
    const row = el('div', 'party-coins');
    for (const k of COIN_ORDER) {
      if (!p.money[k] && (k === 'pp' || k === 'ep')) continue;
      row.append(coinEl(k, COIN_NAME[k], p.money[k] || 0));
    }
    b.append(row);
    body.append(b);
  }

  function drawStock() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    const sec = el('section', 'party-sec party-stock');
    sec.append(el('h3', 'party-h', 'Общие запасы'));
    if (!p.stock.length) sec.append(el('p', 'party-empty', 'Пока пусто. Положите сюда зелья, факелы, верёвку — то, чем пользуется вся партия.'));
    // вещь в запасах — та же плитка, что в сумке; по нажатию карточка с «Взять себе» и счётом
    if (p.stock.length) sec.append(things(p.stock.map((x) => ({ it: x, k: x.k, tap: () => stockSheet(x.k) }))));
    if (!link?.readonly) sec.append(addBtn('В запасы партии', () => addSheet(), 'party-add'));
    body.append(sec);
  }

  /**
   * Вещи плитками, как в сумке (tile.js, вид item): по две в ряд.
   * @param {Array<{it: {id?: string, name?: string, n?: number}, k: string, tap: () => void}>} list
   */
  function things(list) {
    const box = el('div', 'ft-new party-things');
    const grid = markPlace(el('div', 'm2-grid'), 'party.things');
    for (const { it, k, tap } of list) {
      const known = it.id !== undefined && ctx.rules.items?.has?.(it.id);
      const b = tileEl(tileOf(ctx, { kind: 'item', it: { ...(known ? { id: it.id } : { name: it.name }), n: it.n ?? 1 } }), tap, { cls: 'b2-it' });
      b.dataset.k = k;
      grid.append(b);
    }
    box.append(grid);
    requestAnimationFrame(() => wholeWords(box));
    return box;
  }

  function drawLog() {
    const p = /** @type {import('../store/party.js').Party} */ (party);
    if (!p.log?.length) return;
    const sec = el('section', 'party-sec party-log');
    sec.append(el('h3', 'party-h', 'Что менялось'));
    for (const l of p.log.slice(0, 6)) {
      const r = el('p', 'party-log-r');
      r.append(el('b', '', l.who + ':'), ` ${l.what} `, el('small', '', ago(l.at)));
      sec.append(r);
    }
    body.append(sec);
  }

  // ── шаги ──

  /** Взять одну вещь из запасов себе в сумку. @param {{k: string, id?: string, name: string}} x */
  function takeItem(x) {
    const known = x.id && ctx.rules.items?.has?.(x.id);
    change({ stock: { k: x.k, d: -1 }, note: `${x.name} — себе в сумку` }, () => {
      ctx.play(known ? { t: 'item.add', id: x.id } : { t: 'item.add', name: x.name });
      ctx.redraw();
      ctx.drawer.hide(); // взял — карточка закрылась, как после любого дела
    });
  }

  /** Казна: пять монет, «−» и «+» по 1 и 10; монеты перекладываются из своего кошелька или «нашли / потратили». */
  function moneySheet() {
    let fromBag = true;
    const paint = () => ctx.drawer.show({
      title: 'Общая казна',
      sub: party ? `всего на ${num(Object.entries(party.money).reduce((s, [k, v]) => s + v * ({ pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 }[k] || 0), 0) / 100)} в золоте` : '',
      body: (box) => {
        if (!party) return;
        if (link?.readonly) { say(box, 'Вы просто смотрите лист: казну меняют в режиме «Играю на сессии».'); }
        box.append(modeSwitch([{ v: true, n: 'Из своего кошелька' }, { v: false, n: 'Нашли, потратили' }], fromBag, (v) => { fromBag = v; paint(); }, { label: 'Откуда монеты', hide: true, key: 'money' }));
        say(box, fromBag
          ? '«+» берёт монеты из вашего кошелька и кладёт в казну, «−» забирает из казны в ваш кошелёк.'
          : '«+» — партия нашла деньги, «−» — партия потратила. Ваш кошелёк не меняется.');
        if (note) box.append(el('p', 'party-net', note));
        const rows = el('div', 'party-coin-rows');
        for (const k of COIN_ORDER) {
          const have = party.money[k] || 0;
          const mine = ctx.hero.bag?.money?.[k] || 0;
          const row = el('div', 'party-coin-row');
          row.dataset.coin = k;
          const n = el('span', 'party-coin-n');
          n.append(el('b', '', num(have)), el('small', '', COIN_NAME[k] + (fromBag ? ` · у вас ${num(mine)}` : '')));
          row.append(n);
          for (const d of [-10, -1, 1, 10]) {
            row.append(stepBtn(d, () => moveCoins(k, d, fromBag), { num: true, off: !!link?.readonly || (d < 0 ? have < -d : fromBag && mine < d) }));
          }
          rows.append(row);
        }
        box.append(rows);
      },
    });
    redrawDrawer = paint;
    note = '';
    paint();
  }

  /** @param {string} k монета @param {number} d сколько (+ в казну, − из казны) @param {boolean} fromBag */
  function moveCoins(k, d, fromBag) {
    const what = coins(Math.abs(d), k);
    const words = fromBag ? (d > 0 ? `${what} — из своего кошелька в казну` : `${what} — из казны в свой кошелёк`) : (d > 0 ? `партия нашла ${what}` : `партия потратила ${what}`);
    change({ money: { [k]: d }, note: words }, () => {
      if (!fromBag) return;
      ctx.play({ t: 'money.add', [k]: -d });
      ctx.redraw();
    });
  }

  /** Одна вещь из запасов: «−», «+», взять себе. @param {string} key */
  function stockSheet(key) {
    const paint = () => {
      const x = party?.stock.find((s) => s.k === key);
      if (!x) { ctx.drawer.hide(); return; }
      ctx.drawer.show({
        title: x.name,
        sub: `в общих запасах ${x.n}`,
        body: (box) => {
          if (note) box.append(el('p', 'party-net', note));
          if (link?.readonly) { say(box, 'Вы просто смотрите лист: запасы меняют в режиме «Играю на сессии».'); return; }
          say(box, '«+» и «−» — партия нашла или потратила. «Взять себе» кладёт одну в вашу сумку.');
          const row = el('div', 'bg-count');
          const by = (/** @type {number} */ d, /** @type {string} */ say) => stepBtn(d, () => change({ stock: { k: x.k, id: x.id, name: x.name, d }, note: `партия ${d > 0 ? 'нашла' : 'потратила'}: ${x.name}` }), { say });
          row.append(el('span', 'bg-count-l', 'Сколько'), by(-1, 'Партия потратила одну'), el('b', 'bg-count-v', num(x.n)), by(1, 'Партия нашла ещё одну'));
          box.append(row, deedBtn('Взять себе', () => takeItem(x), 'party-take'));
        },
      });
    };
    redrawDrawer = paint;
    note = '';
    paint();
  }

  /** Положить в запасы: из своей сумки, частое из правил или своё название. */
  function addSheet() {
    const paint = () => ctx.drawer.show({
      title: 'Положить в запасы',
      body: (box) => {
        if (note) box.append(el('p', 'party-net', note));
        // своя сумка: вещь уходит от тебя в общие запасы
        const mine = (ctx.hero.bag?.items || []).filter((/** @type {any} */ it) => !it.eq && !it.hid && !it.curse);
        if (mine.length) {
          box.append(el('h3', 'party-h', 'Из своей сумки'));
          box.append(pickList('party.bag', mine.map((/** @type {any} */ it) => {
            const name = it.id !== undefined ? ctx.rules.items?.get?.(it.id)?.n || it.id : it.name;
            const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => change({ stock: { k: it.id ?? 'n:' + String(name).toLowerCase(), ...(it.id !== undefined ? { id: it.id } : {}), name, d: 1 }, note: `${name} — из своей сумки в запасы` }, () => {
              ctx.play({ t: 'item.drop', uid: it.uid, n: 1 });
              ctx.redraw();
            }), { cls: 'party-pick-b' });
            return { el: t, n: name };
          })));
        }
        // нашли: частое из правил
        box.append(el('h3', 'party-h', 'Партия нашла'));
        box.append(pickList('party.quick', QUICK.map((id) => ctx.rules.items?.get?.(id)).filter(Boolean).map((/** @type {any} */ rec) => (
          { el: tileEl(tileOf(ctx, { kind: 'ware', rec }), () => change({ stock: { k: rec.id, id: rec.id, name: rec.n, d: 1 }, note: `партия нашла: ${rec.n}` }), { cls: 'party-pick-b' }), n: rec.n }))));
        const own = el('div', 'party-own ctl-row');
        const inp = /** @type {HTMLInputElement} */ (el('input', 'party-in'));
        inp.placeholder = 'Своё название';
        inp.maxLength = 60;
        inp.setAttribute('aria-label', 'Своё название вещи');
        const go = deedBtn('Положить', () => {
          const name = inp.value.trim();
          if (!name) { inp.focus(); return; }
          const id = findExact(ctx.rules.items, name)?.id;
          change({ stock: { k: id ?? 'n:' + name.toLowerCase(), ...(id ? { id } : {}), name, d: 1 }, note: `партия нашла: ${name}` });
        }, 'party-go');
        own.append(inp, go);
        box.append(own);
      },
    });
    redrawDrawer = paint;
    note = '';
    paint();
  }

  /** Пригласить: код крупно, поделиться, название, выйти из партии. */
  function invite() {
    if (!party) return;
    const p = party;
    let armed = false;
    ctx.drawer.show({
      title: 'Пригласить в партию',
      sub: p.name || 'Без названия',
      body: (box) => {
        const big = el('div', 'party-big', showCode(p.code));
        box.append(big);
        say(box, 'Скажите этот код друзьям. Они открывают своего героя, внизу вкладку «Партия» и нажимают «Войти по коду».');
        const share = deedBtn('Поделиться кодом', async () => {
          const text = `Код нашей партии: ${showCode(p.code)}`;
          try {
            if (navigator.share) await navigator.share({ text });
            else { await navigator.clipboard.writeText(text); share.textContent = 'Код скопирован'; }
          } catch { /* отменили */ }
        }, 'party-go');
        box.append(share);
        if (link?.readonly) return;
        box.append(el('h3', 'party-h', 'Название партии'));
        const own = el('div', 'party-own ctl-row');
        const inp = /** @type {HTMLInputElement} */ (el('input', 'party-in'));
        inp.value = p.name;
        inp.maxLength = 40;
        inp.setAttribute('aria-label', 'Название партии');
        const save = softBtn('Переименовать', () => change({ name: inp.value.trim(), note: `новое название партии: ${inp.value.trim() || 'без названия'}` }, () => ctx.drawer.hide()), 'party-save');
        own.append(inp, save);
        box.append(own);
        const out = riskBtn('Выйти из партии', async () => {
          if (!armed) { armed = true; out.classList.add('is-sure'); out.textContent = 'Нажмите ещё раз: герой выйдет из партии (вернуться можно тем же кодом)'; return; }
          const r = await /** @type {any} */ (link).api.leave(/** @type {any} */ (link).hero);
          if (!r.ok) { out.textContent = 'Нет связи с сервером. Попробуйте, когда появится интернет.'; return; }
          keep(null);
          ctx.drawer.hide();
          draw();
        }, 'party-leave');
        box.append(out);
      },
    });
  }

  // своя карточка уходит соратникам после шагов игры (хиты, состояния), не чаще раза в 4 секунды
  /** @type {ReturnType<typeof setTimeout> | null} */
  let timer = null;
  const touch = () => {
    if (!link || link.readonly || !party || timer) return;
    timer = setTimeout(() => {
      timer = null;
      link.api.mine(link.hero, card()).then((r) => { take(r); if (seen()) draw(); });
    }, 4000);
  };

  return { open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep, touch, get party() { return party; }, mountTab };
}
