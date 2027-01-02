// «ПРАВИЛА СТОЛА» («Настройки»): по каким правилам играет компания. Основа, книги целиком или частями, любая отдельная вещь
// (её год или «не берём») и домашние правила. Показ и «да»: память проекта, rules-table-choice.
//
// Экран ничего не решает и года не знает: что выбрано, что бывает и как зовётся, говорит справочник столов (rules.table,
// собирает его rules/table.js), меняет выбор одна команда ядра table.set. Слова «чем отличается» — texts/ru/table.js.
//
// ВЫБИРАЮТ ОДИН РАЗ И ТОЛЬКО ЗДЕСЬ: блок «На вашем столе» (tableBlock) стоит на странице вещи в «Правилах стола» и больше нигде.
// На листе, в бою и в описаниях о годе не спрашивают и его не показывают (Алексей 2027-01-02): там правила уже действуют.
// НОВОЕ РЕШЕНИЕ видно сразу везде: всё, что на экране говорит о выборе, записано в shown и перерисовывается после команды.
// Вещи книги (мечи, посохи) списком не показываются никогда: их берут или не берут все вместе (закон «Находка», picks.js).
// Вид — sheet.css, «Правила стола»; проверка tests/ui/table.test.js.

import { BOOKS, optOn } from '../format/dict.js';
import { lateAnswer, tableAsks } from '../create/levelup.js';
import { TABLE_WORDS } from '../../texts/ru/table.js';
import { el, sayMarked } from './tabs/parts.js';
import { deedBtn, riskBtn, linkBtn, infoEl } from './kit.js';
import { setWords } from './buttons.js';
import { actsOf } from './drawer.js';
import { doorBtn } from './door.js';
import { lineIcon } from './icons.js';
import { pickRow, rowList } from './rows.js';
import { pickList, optionPicker, plusRow, setHint, setPicked, lvlTitle } from './picks.js';
import { tileEl, tileOf } from './tile.js';
import { partHead } from './heads.js';
import { modeSwitch, modeShow } from './modes.js';
import { sureAsk } from './ask-box.js';
import { descOf, descSheet } from './desc.js';
import { textsOf } from './texts.js';
import { plural } from './words.js';

/** @typedef {import('../format/allow.js').TableItem} Item @typedef {import('../format/allow.js').Tables} Tables */
/** Одно решение: о чём и какое (нет v — как в основе). @typedef {{k: string, v?: string}} Say */
/** Лист или черновик создания: герой, его правила и команда ядру. @typedef {any} Ctx */

/** @param {Ctx} ctx @returns {Tables} */
const T = (ctx) => ctx.rules.table;
/** Можно ли здесь выбирать: герой свой и правила умеют меняться. @param {Ctx} ctx @returns {boolean} */
export const hasTable = (ctx) => !!(ctx?.rules?.table && ctx.hero && ctx.play);
const now = (/** @type {Ctx} */ ctx, /** @type {string} */ k) => T(ctx).now(ctx.hero, k);
const taken = (/** @type {Ctx} */ ctx, /** @type {string} */ k) => now(ctx, k) !== 'no';
const said = (/** @type {Ctx} */ ctx) => T(ctx).said(ctx.hero);

// ——— всё, что говорит о выборе, обновляется вместе ———

/** @type {Set<{el: Element, f: () => void}>} */
const shown = new Set();
/** Нарисовать и перерисовывать после каждого решения, пока стоит на экране. @template {Element} E @param {E} node @param {() => void} f @returns {E} */
function keep(node, f) {
  f();
  shown.add({ el: node, f });
  return node;
}
/** Страницы стопки шторки, которые сейчас под верхней, с экрана сняты, но вернутся: их тоже. @param {Ctx} ctx */
function repaint(ctx) {
  const under = ctx.drawer.pages.flatMap((/** @type {any} */ p) => [p.sec, ...(p.saved || [])]);
  for (const x of [...shown]) {
    if (x.el.isConnected || under.some((/** @type {Node} */ s) => s.contains(x.el))) x.f();
    else shown.delete(x);
  }
}

// ——— команда ———

/** Начатое, которое решение поменяло бы на ходу: сначала закончить. */
const FIRST = /** @type {Record<string, string>} */ ({
  roll: 'Сначала закончите бросок: правила сменятся сразу после него.',
  level: 'Сначала закончите новый уровень: он собран по прежним правилам.',
  surge: 'Волна дикой магии уже случилась: сначала бросьте её по таблице, потом меняйте правила.',
});

/**
 * Решить. Не вышло — слова встают рядом с выбором, а сам выбор возвращается на место.
 * @param {Ctx} ctx @param {{k?: string, v?: string, list?: Say[], picks?: any}} cmd @param {Tell} tell @returns {boolean}
 */
function send(ctx, cmd, tell) {
  const wait = FIRST[ctx.unfinished];
  if (wait) { tell(wait, toFirst(ctx)); repaint(ctx); return false; }
  const r = ctx.play({ t: 'table.set', ...cmd });
  if (!r.no) ctx.redraw();
  tell(r.no && r.no.need?.field !== 'table' ? r.no.n : '');
  repaint(ctx);
  // новое правило задаёт вопрос (навык «Первобытного знания»): ответ уходит вместе с решением
  if (r.no?.need?.field === 'table') askPage(ctx, cmd, tell);
  return !r.no;
}

/** Кнопка туда, где начатое заканчивают. @param {Ctx} ctx */
const toFirst = (ctx) => (ctx.unfinished === 'level' ? linkBtn('Открыть новый уровень', () => ctx.level()) : undefined);

/** Слова под выбором, когда решение не вышло, и кнопка, что сделать. @typedef {(words: string, act?: Element) => void} Tell */
/** Строка ответа под выбором: пуста, пока всё получилось. @returns {{el: HTMLElement, tell: Tell}} */
function answerLine() {
  const p = el('div', 'pt-note tb-note');
  p.setAttribute('role', 'status');
  p.hidden = true;
  return { el: p, tell: (words, act) => { p.replaceChildren(...(words ? [act ? el('span', '', words) : words, ...(act ? [act] : [])] : [])); p.hidden = !words; } };
}

/**
 * Вопросы новых умений. Один выбор, который растёт с уровнем («Освоенное оружие»: три вида на 1 уровне, ещё один на 4), —
 * одним списком на все уровни: два одинаковых списка подряд дали бы взять одно и то же дважды. «+1 к чему» у каждой черты своё.
 * @param {Array<{lvl: number, qs: any[]}>} late @returns {Array<{id: string, q: any, n: number, parts: Array<{lvl: number, n: number}>}>}
 */
export function joinAsks(late) {
  /** @type {Array<{id: string, q: any, n: number, parts: Array<{lvl: number, n: number}>, key: string}>} */
  const out = [];
  for (const { lvl, qs } of late) for (const q of qs) {
    const key = `${q.kind === 'plus' ? lvl : ''}${q.id}|${q.options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id)}`, same = out.find((x) => x.key === key);
    if (same) { same.parts.push({ lvl, n: q.n }); same.n += q.n; } else out.push({ id: q.id, q, n: q.n, parts: [{ lvl, n: q.n }], key });
  }
  return out;
}
/**
 * Ответы по уровням: первые взятые — нижнему.
 * @param {ReturnType<typeof joinAsks>} asks @param {string[][]} got @param {Record<string, any>} [was] уже отвеченное @returns {Record<string, Record<string, any>>}
 */
export function splitAsks(asks, got, was = {}) {
  /** @type {Record<string, Record<string, any>>} */
  const picks = { ...was };
  asks.forEach((a, i) => {
    let k = 0;
    for (const { lvl, n } of a.parts) {
      const [id, v] = lateAnswer({ ...a.q, n }, got[i].slice(k, (k += n)));
      picks[lvl] = { ...picks[lvl], [id]: v };
    }
  });
  return picks;
}

/** Где это взято: «4 уровень», «1 и 4 уровни», «создание героя». @param {Array<{lvl: number}>} parts */
function atSay(parts) {
  const lv = parts.map((p) => p.lvl || 'создание героя');
  return lv.length > 1 ? `${lv.slice(0, -1).join(', ')} и ${lv.at(-1)} уровни` : parts[0].lvl ? `${lv[0]} уровень` : String(lv[0]);
}

/**
 * Что выбрать вместе с правилом. Ответ открыл новый вопрос (другой список «Посвящённого в магию» — его заговоры) — страница та же,
 * кнопка ведёт дальше; последняя отдаёт всё вместе с решением.
 * @param {Ctx} ctx @param {any} cmd @param {Tell} tell
 */
function askPage(ctx, cmd, tell) {
  const turn = T(ctx).turn(ctx.hero, cmd);
  const due = (/** @type {any} */ picks) => tableAsks(ctx.rules, ctx.hero, turn, picks);
  let now = due(cmd.picks);
  // выбирать не из чего («Актёр»: только Харизма): ответы встали сами, спрашивать не о чем
  if (!now.late.length) { if (cmd.picks !== now.picks) send(ctx, { ...cmd, picks: now.picks }, tell); return; }
  ctx.drawer.push({
    title: 'Выберите вместе с правилом', sub: 'его дают умения, которые у героя уже есть', self: true,
    body: (/** @type {HTMLElement} */ box) => {
      const list = el('div', 'tb-asks');
      /** Что станет с ответами этой страницы. @type {ReturnType<typeof due> | null} */
      let next = null;
      const go = deedBtn('Взять', () => {
        if (!next) return;
        if (next.late.length) { now = next; draw(); list.scrollIntoView?.({ block: 'start' }); } else if (send(ctx, { ...cmd, picks: next.picks }, tell)) ctx.drawer.back();
      });
      const draw = () => {
        const W = textsOf(T(ctx).of(now.then)), asks = joinAsks(now.late);
        /** @type {string[][]} */
        const got = asks.map(() => []);
        const ready = () => {
          next = asks.every((a, i) => got[i].length === a.n) ? due(splitAsks(asks, got, now.picks)) : null;
          /** @type {HTMLButtonElement} */ (go).disabled = !next;
          setWords(go, next?.late.length ? 'Дальше' : 'Взять');
        };
        list.replaceChildren();
        asks.forEach((a, i) => {
          list.append(partHead(a.q.title, { note: `${atSay(a.parts)}${a.n > 1 && !a.q.flex ? `, выберите ${a.n}` : ''}` }));
          if (a.q.kind === 'plus') {
            const row = el('div');
            const put = (/** @type {string[]} */ v) => { got[i] = v; row.replaceChildren(plusRow(a.q, v, put)); ready(); };
            list.append(row);
            put([]);
            return;
          }
          // что даёт вариант, теми же словами, что на новом уровне
          const opts = a.q.options.map((/** @type {any} */ o) => ({ ...o, s: a.q.data?.from?.spells ? undefined : W.pick(a.id, { id: o.id }, a.q.data?.from)?.s }));
          list.append(optionPicker(ctx, 'table.ask', opts, [], (id) => {
            const have = got[i];
            got[i] = have.includes(id) ? have.filter((x) => x !== id) : a.n === 1 ? [id] : [...have, id].slice(-a.n);
            ready();
            return got[i];
          }));
        });
        ready();
      };
      box.append(list);
      draw();
      actsOf(box).append(go);
    },
  });
}

// ——— имена и слова ———

/** @param {Ctx} ctx @param {string} k */
const nameOf = (ctx, k) => TABLE_WORDS[k]?.n || T(ctx).item(k)?.n || k;
/** Слова о вещи: её карточка в справке; у варианта выбора слова лежат при самом выборе. @param {Ctx} ctx @param {string} k @returns {{ref: string, text: string, n?: string} | undefined} */
function textOf(ctx, k) {
  const i = T(ctx).item(k), [own, id] = (i?.id || '').split(':');
  const refs = i?.of === 'race' ? [`rf:${own}:${id}`] : i?.of && i.of !== 'cls' && i.of !== 'sub' ? [`own:${i.of}:${id}`] : T(ctx).refs(k);
  for (const ref of refs) { const d = descOf(ctx, ref); if (d) return { ref, text: d.text, n: d.title }; }
  const t = i?.ch ? textsOf(ctx.rules).pick(i.ch, { id }) : undefined;
  return t ? { ref: k, text: t.f || t.s || '' } : undefined;
}
/** Остальные карточки справки, слова которых меняет общее правило. @param {Ctx} ctx @param {string} k @param {string} [first] уже показанная @returns {{ref: string, n: string}[]} */
const alsoOf = (ctx, k, first) => (k.startsWith('rule:') ? T(ctx).refs(k) : []).filter((ref) => ref !== first).map((ref) => ({ ref, n: descOf(ctx, ref)?.title || '' })).filter((x) => x.n);
const baseSay = (/** @type {Ctx} */ ctx) => `правила ${T(ctx).base(ctx.hero)} года`;
/** Чем отличается вторая версия. @param {Ctx} ctx @param {string} k */
const diffSay = (ctx, k) => { const w = TABLE_WORDS[k]; return w ? `В правилах ${T(ctx).years(k).at(-1)} года: ${w.diff}.` : ''; };

/** Что решение значит для этого героя: числа, которые игрок увидит на листе. @param {Ctx} ctx @param {string} k @returns {string} */
function mineSay(ctx, k) {
  const s = ctx.sheet, id = k.slice(k.indexOf(':') + 1);
  if (!s) return '';
  const has = k.startsWith('feat:') ? s.feats.some((/** @type {any} */ f) => f.id === id) : k.startsWith('sub:') ? Object.values(s.subs || {}).includes(id) : false;
  if (!has) return '';
  if (!taken(ctx, k)) return 'У вашего героя это уже есть и останется.';
  if (k === 'feat:lucky') return `У вашего героя сейчас очков удачи: ${s.res['luck-points']?.max ?? 0}.`;
  if (T(ctx).years(k).length && k.endsWith('-armored')) return s.prof.armor.includes('shield') ? 'Ваш герой владеет щитом.' : `Ваш герой щитом не владеет: пока щит в руке, ${ctx.rules.play.shieldNoProf === 'no-ac' ? 'класс доспеха от него не растёт' : 'колдовать нельзя'}.`;
  const t = ctx.rules.features.get(s.hooks?.['wild-surge'])?.f.table;
  if (k === 'sub:wild-magic' && t) return `У вашего героя волна случается, когда на к20 выпало ${t.at ?? 1}.`;
  return '';
}

/**
 * Блок «На вашем столе»: половинки года или «берём / не берём», под ними словами, что это значит.
 * @param {Ctx} ctx @param {string} k
 */
function tableBlock(ctx, k) {
  const wrap = el('div', 'set-way tb-way'), years = T(ctx).years(k), line = answerLine();
  const NO = { v: 'no', n: 'Не берём' };
  const parts = years.length ? [...years.map((y) => ({ v: y, n: y })), ...(T(ctx).can(k, 'no') ? [NO] : [])] : [{ v: 'yes', n: 'Берём' }, NO];
  const sw = modeSwitch(parts, now(ctx, k), (v) => send(ctx, { k, v }, line.tell), { label: 'На вашем столе', hide: true, key: 'table' });
  const say = el('p', 'set-say'), mine = el('p', 'set-say tb-mine');
  mine.setAttribute('role', 'status');
  wrap.append(partHead('На вашем столе', { s: true }), sw, line.el, say, mine);
  return keep(wrap, () => {
    const v = now(ctx, k);
    modeShow(sw, v);
    const own = T(ctx).item(k), inside = own?.kind === 'cf' && !own.from;
    say.textContent = v === 'no' ? (inside ? 'Этого умения за вашим столом нет.' : 'Новым это не предлагается. Кто уже взял, у того останется.')
      : years.length ? diffSay(ctx, k) : inside ? 'Есть у всех, кому его даёт книга.' : 'Есть в выборах.';
    mine.textContent = mineSay(ctx, k);
    mine.hidden = !mine.textContent;
  });
}

/** Страница вещи: сначала выбор, потом её описание. @param {Ctx} ctx @param {string} k */
export function thingPage(ctx, k) {
  const i = T(ctx).item(k);
  ctx.drawer.push({
    title: nameOf(ctx, k), sub: i ? [i.by, i.book ? BOOKS[i.book]?.n : ''].filter(Boolean).join(' · ') : 'общее правило', self: true,
    body: (/** @type {HTMLElement} */ box) => {
      const text = el('div', 'tb-text');
      box.append(tableBlock(ctx, k), keep(text, () => {
        const d = textOf(ctx, k), more = alsoOf(ctx, k, d?.ref), was = [d?.text, ...more.map((x) => x.ref)].join();
        if (text.dataset.was === was) return;
        text.dataset.was = was;
        text.replaceChildren();
        // карточек несколько, и первая не тёзка правила («Состояния» начинаются со «Схваченного»): назвать и её
        if (more.length && d?.n && d.n !== nameOf(ctx, k)) text.append(partHead(d.n, { s: true }));
        if (d) sayMarked(text, d.text, { self: d.ref });
        // правило меняет ещё и другие карточки справки (пять состояний, пять действий): они тут же строками
        if (more.length) text.append(partHead('О чём ещё это правило', { s: true }), rowList(more.map((x) => pickRow(x.n, '', () => descSheet(ctx, x.ref), { go: true }))));
      }));
    },
  });
}

/** Слово на плитке. @param {Ctx} ctx @param {string} k */
const valueSay = (ctx, k) => { const v = now(ctx, k); return v === 'no' ? 'не берём' : v === 'yes' ? 'берём' : v === 'part' ? 'по частям' : v; };

// ——— книги ———

/** Вещи по книгам: одни у всех столов. @type {WeakMap<object, Map<string, Item[]>>} */
const BY_BOOK = new WeakMap();
/** @param {Ctx} ctx @param {string} b @returns {Item[]} */
function inBook(ctx, b) {
  let m = BY_BOOK.get(T(ctx));
  if (!m) {
    BY_BOOK.set(T(ctx), (m = new Map()));
    for (const i of T(ctx).items()) if (i.book) { const list = m.get(i.book) || []; list.push(i); m.set(i.book, list); }
  }
  return m.get(b) || [];
}

/** Книги, с которыми играют чаще всего, по порядку; остальные свёрнуты. Основную книгу целиком не снимают: из неё не берут вещи по одной. */
const MAIN = ['tce', 'xge', 'mpmm', 'vgm', 'mtf', 'scag', 'ftd', 'eepc', 'vrgr', 'erlw', 'egw', 'ggr', 'mot', 'scc', 'aag', 'bgg', 'dsotdq', 'bmt'];
const CORE = new Set(['phb']);

/** Разделы книги по порядку. */
const PARTS = /** @type {Record<string, string>} */ ({ cls: 'Классы', cf: 'Умения классов', sub: 'Подклассы', feat: 'Черты', spell: 'Заклинания', race: 'Расы', bg: 'Предыстории', opt: 'Воззвания, приёмы, метамагия', item: 'Вещи' });
/** @param {string} p @param {Item[]} list */
const partName = (p, list) => (p === 'cf' && !list.every((i) => i.of === 'cls' || i.of === 'sub') ? 'Остальное' : PARTS[p]);
/** Общие варианты классов по видам. */
const GROUPS = /** @type {Record<string, string>} */ ({
  metamagic: 'Метамагия', invocation: 'Таинственные воззвания', 'pact-boon': 'Предмет договора', maneuver: 'Приёмы мастера боевых искусств', 'fighting-style': 'Боевые стили',
  'arcane-shot': 'Волшебные выстрелы', rune: 'Руны', 'elemental-discipline': 'Стихийные практики', 'artificer-infusion': 'Инфузии', 'land-terrain': 'Местность друида', 'bg-feature': 'Умения предысторий',
});

/** Чего из этого не берут. @param {Ctx} ctx @param {Item[]} list */
const offOf = (ctx, list) => list.filter((i) => !taken(ctx, i.k));
/** @param {Ctx} ctx @param {Item[]} list @returns {'yes' | 'part' | 'no'} */
const stateOf = (ctx, list) => { const n = offOf(ctx, list).length; return !n ? 'yes' : n === list.length ? 'no' : 'part'; };
const names = (/** @type {Item[]} */ list) => list.map((i) => i.n).join(', ');

/** @param {Ctx} ctx @param {string} b */
function bookSay(ctx, b) {
  const list = inBook(ctx, b), off = offOf(ctx, list);
  if (!off.length) return 'берём всю';
  if (off.length === list.length) return 'не берём';
  const on = list.filter((i) => !off.includes(i));
  return off.length <= 3 ? `берём, кроме: ${names(off)}` : on.length <= 3 ? `берём только: ${names(on)}` : 'берём по частям';
}
/** Решали ли об этой книге или о чём-то из неё. @param {Ctx} ctx @param {string} b */
const bookSaid = (ctx, b) => Object.keys(said(ctx)).some((k) => (k.startsWith('book:') ? k.slice(5).split('/')[0] : T(ctx).item(k)?.book) === b);

/** Книга: вся, по частям или не берём; ниже её разделы. @param {Ctx} ctx @param {string} b */
function bookPage(ctx, b) {
  const all = inBook(ctx, b);
  const parts = Object.keys(PARTS).map((p) => /** @type {[string, Item[]]} */ ([p, all.filter((i) => i.kind === p)])).filter(([, xs]) => xs.length);
  ctx.drawer.push({
    title: BOOKS[b]?.n || b, sub: 'что из неё берёт ваш стол', self: true,
    body: (/** @type {HTMLElement} */ box) => {
      box.append(threeWay(ctx, `book:${b}`, all, ['Вся', 'По частям', 'Не берём'], 'Книга на вашем столе', {
        yes: 'Всё из этой книги есть в выборах.', part: 'Откройте раздел ниже и отметьте, что берёте.', no: 'Из этой книги ничего не предлагается. Кто уже взял, у того останется.',
      }), partHead('Что в книге'), rowList(parts.map(([p, xs]) => {
        const r = pickRow(partName(p, xs), ' ', () => partPage(ctx, b, p, xs), { go: true, side: String(xs.length) });
        r.dataset.part = p;
        const s = r.querySelector('.pk-row-t > span');
        return keep(r, () => {
          const off = offOf(ctx, xs);
          if (s) s.textContent = !off.length ? 'берём все' : off.length === xs.length ? 'не берём' : off.length <= 2 ? `кроме: ${names(off)}` : `берём ${xs.length - off.length} из ${xs.length}`;
        });
      })));
    },
  });
}

/** Взять всё, по частям или ничего: одна деталь у книги и у её раздела. @param {Ctx} ctx @param {string} k @param {Item[]} list @param {string[]} n @param {string} label @param {{yes: string, part: string, no: string}} words */
function threeWay(ctx, k, list, n, label, words) {
  const wrap = el('div', 'set-way'), line = answerLine(), say = el('p', 'set-say');
  const sw = modeSwitch([{ v: 'yes', n: n[0] }, { v: 'part', n: n[1] }, { v: 'no', n: n[2] }], stateOf(ctx, list), (v) => {
    // «По частям» само ничего не меняет: говорит, где отмечать
    if (v === 'part') say.textContent = words.part;
    else send(ctx, { k, v }, line.tell);
  }, { label, hide: true, key: 'book' });
  wrap.append(sw, line.el, say);
  return keep(wrap, () => { const v = stateOf(ctx, list); modeShow(sw, v); say.textContent = words[v]; });
}

const byName = (/** @type {Item} */ a, /** @type {Item} */ b) => a.n.localeCompare(b.n, 'ru');
/** Группа вещи в списке и её заголовок. @param {Ctx} ctx @param {Item} i @returns {[string, string]} ключ по порядку, имя */
function groupOf(ctx, i) {
  if (i.kind === 'spell') return [String(i.lvl), lvlTitle(i.lvl || 0)];
  if (i.kind === 'sub') { const n = ctx.rules.classes.get(i.cls)?.n || ''; return [n, n]; }
  if (i.kind === 'opt') { const n = GROUPS[i.grp || ''] || 'Другое'; return [n, n]; }
  const n = [i.by, i.from].filter(Boolean).join(': ');
  return [n, n];
}
/** Группы списка по порядку. @param {Ctx} ctx @param {Item[]} list @param {boolean} [fold] */
const groupsOf = (ctx, list, fold) => [...new Map(list.map((i) => groupOf(ctx, i)))].sort(([a], [b]) => a.localeCompare(b, 'ru')).map(([key, title]) => ({ key, title, ...(fold ? { fold } : { bare: true }) }));

/** Раздел книги: плитки, нажатие берёт и снимает; «i» открывает описание. @param {Ctx} ctx @param {string} b @param {string} p @param {Item[]} xs */
function partPage(ctx, b, p, xs) {
  // вещи поштучно не показываем: ни сами, ни в инфузиях, которые их копируют (закон «Находка»)
  const list = p === 'item' ? [] : xs.filter((i) => i.of !== 'opt').sort(byName);
  ctx.drawer.push({
    title: partName(p, xs), sub: BOOKS[b]?.n, self: true,
    body: (/** @type {HTMLElement} */ box) => {
      const whole = 'Всё из этого раздела берут или не берут вместе.', line = answerLine();
      box.append(threeWay(ctx, `book:${b}/${p}`, xs, ['Все', 'На выбор', 'Ни одного'], partName(p, xs), list.length ? {
        yes: 'Нажмите на плитку, чтобы снять. Знак «i» расскажет, что это.', part: 'Нажмите, чтобы взять или снять. Знак «i» расскажет, что это.', no: 'Нажмите на плитку, чтобы взять. Знак «i» расскажет, что это.',
      } : { yes: whole, part: whole, no: whole }), line.el);
      if (!list.length) return;
      const groups = groupsOf(ctx, list);
      box.append(pickList(`table.${p}`, list.map((i) => ({ el: flagTile(ctx, i, line.tell), n: i.n, g: groupOf(ctx, i)[0] })), { groups: groups.length > 1 ? groups : groups.map((g) => ({ key: g.key })) }));
    },
  });
}

/** Плитка «берём / не берём». @param {Ctx} ctx @param {Item} i @param {Tell} tell */
function flagTile(ctx, i, tell) {
  const t = tileEl(tileOf(ctx, { kind: 'opt', id: i.k, n: i.n, gist: valueSay(ctx, i.k) }), (e) => {
    if (e?.target instanceof Element && e.target.closest('.tb-i')) thingPage(ctx, i.k);
    else send(ctx, { k: i.k, v: taken(ctx, i.k) ? 'no' : T(ctx).years(i.k).length ? T(ctx).base(ctx.hero) : 'yes' }, tell);
  });
  const sign = infoEl({ cls: 'tb-i' });
  sign.setAttribute('aria-label', `Что это: ${i.n}`);
  sign.dataset.small = 'знак на плитке, своя зона нажатия 44 точки';
  t.append(sign);
  t.dataset.key = i.k;
  return keep(t, () => { setHint(t, valueSay(ctx, i.k)); setPicked(t, taken(ctx, i.k)); });
}

/** Книги списком. @param {Ctx} ctx */
function booksPage(ctx) {
  const late = T(ctx).list().next;
  const row = (/** @type {string} */ b) => {
    const r = pickRow(BOOKS[b]?.n || b, ' ', () => bookPage(ctx, b), { go: true }), s = r.querySelector('.pk-row-t > span');
    r.dataset.book = b;
    return { el: keep(r, () => { if (s) s.textContent = bookSay(ctx, b); r.classList.toggle('is-on', bookSaid(ctx, b)); }), n: BOOKS[b]?.n || b, g: MAIN.includes(b) ? '' : late.books.includes(b) ? 'late' : 'more' };
  };
  const rest = Object.keys(T(ctx).list().books).filter((b) => !MAIN.includes(b) && !late.books.includes(b) && !CORE.has(b)).sort((a, b) => (BOOKS[a]?.n || a).localeCompare(BOOKS[b]?.n || b, 'ru'));
  ctx.drawer.push({
    title: 'Книги', sub: 'что берёт ваш стол', self: true,
    body: (/** @type {HTMLElement} */ box) => box.append(el('p', 'drawer-text', 'Книгу можно взять всю, по частям или не брать. «Книга игрока» у всех: из неё не берут только отдельные вещи.'),
      pickList('table.books', [...[...MAIN, ...late.books].filter((b) => inBook(ctx, b).length), ...rest].map(row), { rows: true, find: 'Найти книгу', groups: [{ key: '' }, { key: 'late', title: `Книги ${late.n} года`, bare: true }, { key: 'more', title: 'Приключения и другие книги', fold: true }] })),
  });
}

// ——— разделы по вещам ———

/** @type {[string, string, string[]][]} */
const SECTS = [
  ['cls', 'Классы и подклассы', ['cls', 'sub', 'opt']],
  ['feat', 'Черты', ['feat']],
  ['spell', 'Заклинания', ['spell']],
  ['origin', 'Расы и предыстории', ['race', 'bg']],
];

/** Что в разделе решено, словами. @param {Ctx} ctx @param {string[]} kinds @param {string} none */
function sectSay(ctx, kinds, none) {
  const own = Object.keys(said(ctx)).filter((k) => kinds.includes(k.split(':')[0]));
  return own.length ? own.slice(0, 3).map((k) => `${nameOf(ctx, k)}: ${valueSay(ctx, k)}`).join(', ') + (own.length > 3 ? ` и ещё ${own.length - 3}` : '') : none;
}

/** Строка раздела, которая сама помнит, что в нём решено. @param {Ctx} ctx @param {string} id @param {string} n @param {() => string} say @param {() => void} open @param {() => boolean} [on] */
function sectRow(ctx, id, n, say, open, on) {
  const r = pickRow(n, ' ', open, { go: true }), s = r.querySelector('.pk-row-t > span');
  r.dataset.sect = id;
  return keep(r, () => { if (s) s.textContent = say(); if (on) r.classList.toggle('is-on', on()); });
}

/** Общие правила: какой год у каждого. @param {Ctx} ctx */
function rulesPage(ctx) {
  ctx.drawer.push({
    title: 'Общие правила', sub: 'одни на всю компанию', self: true,
    body: (/** @type {HTMLElement} */ box) => box.append(rowList(T(ctx).list().years.filter((k) => k.startsWith('rule:')).map((k) => {
      const r = pickRow(nameOf(ctx, k), diffSay(ctx, k), () => thingPage(ctx, k), { go: true, side: now(ctx, k) }), v = r.querySelector('.pk-row-s');
      r.dataset.key = k;
      return keep(r, () => { if (v) v.textContent = now(ctx, k); r.classList.toggle('is-on', Object.hasOwn(said(ctx), k)); });
    }))),
  });
}

/** Раздел по вещам: сверху то, о чём стол уже решил, и то, у чего две версии. @param {Ctx} ctx @param {string} id @param {string} title @param {string[]} kinds */
function sectPage(ctx, id, title, kinds) {
  const list = T(ctx).items().filter((i) => kinds.includes(i.kind)).sort(byName), own = said(ctx);
  const { fresh: late, next } = T(ctx).list(), fresh = new Set(late);
  const head = (/** @type {Item} */ i) => (Object.hasOwn(own, i.k) ? 'own' : T(ctx).years(i.k).length ? 'two' : fresh.has(i.k) ? 'fresh' : '');
  const HEADS = /** @type {Record<string, string>} */ ({ cls: 'Классы', feat: 'Остальные черты', race: 'Расы', bg: 'Предыстории' });
  const g = (/** @type {Item} */ i) => head(i) || HEADS[i.kind] || groupOf(ctx, i)[0];
  const rest = list.filter((i) => !head(i));
  const folds = [...new Set(kinds.flatMap((kind) => { const mine = rest.filter((i) => i.kind === kind); return HEADS[kind] ? (mine.length ? [HEADS[kind]] : []) : groupsOf(ctx, mine).map((x) => x.key); }))];
  const word = new Map(rest.map((i) => groupOf(ctx, i)));
  ctx.drawer.push({
    title, sub: 'правила стола', self: true,
    body: (/** @type {HTMLElement} */ box) => box.append(el('p', 'drawer-text', 'Нажмите, чтобы прочитать и решить.'), pickList(`table.sect.${id}`, list.map((i) => {
      const t = tileEl(tileOf(ctx, { kind: 'opt', id: i.k, n: i.n, gist: valueSay(ctx, i.k) }), () => thingPage(ctx, i.k));
      t.dataset.key = i.k;
      return { el: keep(t, () => { setHint(t, valueSay(ctx, i.k)); setPicked(t, Object.hasOwn(said(ctx), i.k)); }), n: i.n, g: g(i) };
    }), { seek: true, groups: [{ key: 'own', title: 'Решено за вашим столом', bare: true }, { key: 'two', title: 'Есть в двух версиях', bare: true }, { key: 'fresh', title: `Появилось в ${next.n} году`, fold: true }, ...folds.map((k) => ({ key: k, title: word.get(k) || k, fold: true }))] })),
  });
}

// ——— домашние правила ———

/** Чего нет в книгах или что книга оставляет мастеру: что за правило и что будет, если его включить. @type {Array<{kind: 'opt'|'rule', k: string, n: string, s: string}>} */
const HOUSE = [
  { kind: 'opt', k: 'feats', n: 'Черты', s: 'Там, где растут характеристики, вместо +2 можно взять черту.' },
  { kind: 'opt', k: 'multi', n: 'Второй класс', s: 'Новый уровень можно взять в другом классе, если хватает характеристик или мастер разрешил и так.' },
  { kind: 'rule', k: 'hp_avg', n: 'Хиты только средние', s: 'Кость хитов не бросают: каждый уровень даёт среднее.' },
  { kind: 'opt', k: 'swaps', n: 'Замены при росте', s: 'На уровнях, где растут характеристики, можно сменить метамагию, заговор, боевой стиль, приём или дар договора. Волшебник меняет заговор после отдыха.' },
  { kind: 'opt', k: 'firearms', n: 'Огнестрельное оружие', s: 'Кто владеет воинским оружием, владеет и огнестрельным: пистолями, мушкетами, ружьями.' },
];
/** @param {Ctx} ctx @param {typeof HOUSE[0]} r */
const isOn = (ctx, r) => (r.kind === 'opt' ? optOn(ctx.hero.house, r.k) : ctx.hero.house?.rules?.[r.k] === true);
/** Решает ли это мастер: черты в правилах 2024 года обязательны (play.feats). @param {Ctx} ctx @param {typeof HOUSE[0]} r */
const asksHouse = (ctx, r) => r.k !== 'feats' || ctx.rules?.play?.feats !== 'always';
/** Что включено, через запятую. @param {Ctx} ctx */
const houseOn = (ctx) => HOUSE.filter((r) => asksHouse(ctx, r) && isOn(ctx, r)).map((r) => r.n.charAt(0).toLowerCase() + r.n.slice(1)).join(', ');

/** Домашние правила: строка включается и выключается нажатием. @param {Ctx} ctx */
function housePage(ctx) {
  ctx.drawer.push({
    title: 'Домашние правила', sub: 'что разрешил мастер', self: true,
    body: (/** @type {HTMLElement} */ box) => {
      const line = answerLine();
      // правило основы решило само (черты в книге 2024 года обязательны): включать нечего
      box.append(el('p', 'drawer-text', 'Включайте то, что разрешил мастер. Уже взятые уровни от этого не изменятся.'), line.el, rowList(HOUSE.filter((r) => asksHouse(ctx, r)).map((r) => {
        const b = pickRow(r.n, r.s, () => {
          const wait = FIRST[ctx.unfinished];
          if (wait) { line.tell(wait, toFirst(ctx)); return; }
          const res = ctx.play({ t: 'house.set', [r.kind]: r.k, on: !isOn(ctx, r) });
          if (!res.no) ctx.redraw();
          line.tell(res.no ? res.no.n : '');
          repaint(ctx);
        }, { cls: 'gr-rule', side: ' ' }), side = b.querySelector('.pk-row-s');
        b.dataset.rule = r.k;
        return keep(b, () => { const on = isOn(ctx, r); if (side) side.textContent = on ? 'включено' : 'выключено'; setPicked(b, on); });
      })));
    },
  });
}

// ——— само окно ———

/** Не как в основе: сначала вещи другого года, потом книги, потом отдельное «не берём». @param {Ctx} ctx @returns {Array<{n: string, s: string, open: () => void}>} */
function different(ctx) {
  const out = [], books = new Set(), lone = [];
  for (const k of Object.keys(said(ctx))) {
    const v = now(ctx, k), b = k.startsWith('book:') ? k.slice(5).split('/')[0] : T(ctx).item(k)?.book || '';
    if (T(ctx).years(k).includes(v)) { if (v !== T(ctx).base(ctx.hero)) out.push({ n: nameOf(ctx, k), s: `по правилам ${v} года`, open: () => thingPage(ctx, k) }); }
    else if (b && !CORE.has(b)) books.add(b);
    else lone.push({ n: nameOf(ctx, k), s: 'не берём', open: () => thingPage(ctx, k) });
  }
  return [...out, ...[...books].map((b) => ({ n: BOOKS[b]?.n || b, s: bookSay(ctx, b), open: () => bookPage(ctx, b) })), ...lone];
}

/** На чём стол договорился, одной строкой. @param {Ctx} ctx */
export const tableSay = (ctx) => { const n = different(ctx).length, b = baseSay(ctx); return n ? `${b.charAt(0).toUpperCase() + b.slice(1)}, ${n} ${plural(n, 'исключение', 'исключения', 'исключений')}` : `Всё как в правилах ${T(ctx).base(ctx.hero)} года`; };

/** Дверь в «Настройках». @param {Ctx} ctx */
export function tableDoor(ctx) {
  const ic = el('span'), s = el('span');
  ic.append(lineIcon('rules'));
  return keep(doorBtn({ id: 'table', ic, n: 'Правила стола', s }, () => tableSheet(ctx)), () => { s.textContent = tableSay(ctx); });
}

/** Строка, которая ведёт сюда из другого окна («Путь героя»). @param {Ctx} ctx */
export function tableLink(ctx) {
  const r = pickRow('Правила стола', ' ', () => tableSheet(ctx), { go: true }), s = r.querySelector('.pk-row-t > span');
  r.dataset.rules = '';
  return keep(r, () => { if (s) s.textContent = tableSay(ctx); });
}

/**
 * Основа: по каким правилам стол играет в целом. Готов один год — только слова; два — половинки, и смена спрашивает согласия.
 * У готового героя класс, подкласс, раса и предыстория остаются, как созданы (rules.table.kept): о них строка ниже.
 * @param {Ctx} ctx @param {Tell} tell @returns {Element[]}
 */
function baseBlock(ctx, tell) {
  const years = T(ctx).ready, words = el('p', 'drawer-text');
  if (years.length < 2) {
    words.append('Основа: ', el('b', '', baseSay(ctx)), '. Всё, что не отмечено ниже, работает по ней.');
    return [words];
  }
  const back = () => modeShow(sw, T(ctx).base(ctx.hero));
  const sw = modeSwitch(years.map((y) => ({ v: y, n: `${y} год` })), T(ctx).base(ctx.hero), (v) => sureAsk(sw, {
    title: `Перейти на правила ${v} года?`, yes: 'Перейти', no: 'Оставить', stop: back,
    text: 'Поменяются общие правила и всё, что герой возьмёт дальше.\nКласс, подкласс, раса, предыстория и взятые черты останутся, как созданы. Вернуться можно здесь же.',
    run: () => send(ctx, { k: 'base', v }, tell),
  }), { label: 'Основа', hide: true, key: 'base' });
  return [partHead('Основа', { s: true }), keep(sw, back), keep(words, () => {
    const mine = Object.entries(T(ctx).kept(ctx.hero)), year = mine[0]?.[1], own = mine.filter(([k]) => !k.startsWith('rule:')).map(([k]) => nameOf(ctx, k));
    words.textContent = `Всё, что не отмечено ниже, работает по ней.${own.length ? ` Ваш герой создан раньше: ${own.slice(0, 4).join(', ')}${own.length > 4 ? ` и ещё ${own.length - 4}` : ''} ${own.length === 1 ? 'остаётся' : 'остаются'} по правилам ${year} года.` : ''}`;
  })];
}

/** Окно «Правила стола». @param {Ctx} ctx */
export function tableSheet(ctx) {
  ctx.drawer.push({
    title: 'Правила стола', sub: 'как играет ваша компания', self: true,
    body: (/** @type {HTMLElement} */ box) => {
      const own = el('div'), foot = el('div', 'gm-foot'), line = answerLine();
      box.append(...baseBlock(ctx, line.tell), line.el, keep(own, () => {
        const list = different(ctx);
        own.replaceChildren(...(list.length ? [partHead('Не как в основе', { count: list.length }), rowList(list.map((x) => { const r = pickRow(x.n, x.s, x.open, { go: true }); r.classList.add('is-on'); return r; }))] : []));
      }), partHead('Выбрать своё'), rowList([
        sectRow(ctx, 'books', 'Книги', () => { const n = Object.keys(T(ctx).list().books).filter((b) => !CORE.has(b) && bookSaid(ctx, b)); return n.length ? n.slice(0, 2).map((b) => `${BOOKS[b]?.n || b}: ${bookSay(ctx, b)}`).join(', ') : 'Взять всю, по частям или не брать'; }, () => booksPage(ctx)),
        sectRow(ctx, 'rule', 'Общие правила', () => sectSay(ctx, ['rule'], 'Бой, оружие, отдых, состояния'), () => rulesPage(ctx)),
        ...SECTS.map(([id, n, kinds]) => sectRow(ctx, id, n, () => sectSay(ctx, kinds, 'Всё как в основе'), () => sectPage(ctx, id, n, kinds))),
        sectRow(ctx, 'house', 'Домашние правила', () => { const on = houseOn(ctx); return on ? `Включено: ${on}` : asksHouse(ctx, HOUSE[0]) ? 'Черты, второй класс, хиты' : 'Второй класс, хиты, замены'; }, () => housePage(ctx)),
      ]), keep(foot, () => {
        if (!Object.keys(said(ctx)).length) { foot.replaceChildren(); return; }
        if (foot.firstChild) return;
        const b = riskBtn('Вернуть всё к основе', () => sureAsk(b, {
          title: 'Вернуть всё к основе?', text: 'Все исключения уйдут, домашние правила останутся. Герой не изменится, пересчитаются только числа.', yes: 'Вернуть',
          run: () => send(ctx, { k: '*' }, line.tell),
        }));
        foot.append(b);
      }));
    },
  });
}
