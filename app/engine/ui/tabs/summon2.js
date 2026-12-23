// Вкладка «Призванные», версия 2.0 (Алексей 2026-12-23: «нужно разработать усовершенствованную версию 2.0 раздела
// призванных»). Включается переключателем «Настройки» → «Вид приложения» (engine/ui/ver.js); нынешняя вкладка — tabs/summon.js,
// она не меняется.
//
// ЗАМЫСЕЛ. Раньше вкладка была списком карточек, а всё дело жило в окне существа с пятью разделами и прокруткой: атака
// волка — это карточка, раздел, прокрутка, кнопка. Теперь ЛИСТ СУЩЕСТВА СТОИТ ПРЯМО НА ВКЛАДКЕ, как «Бой» у героя:
//   ЗАКЛАДКИ   — кто рядом, по одной на вид («Волк ×8»), с общей полосой хитов; открытая закладка — край самого листа.
//                Один призванный — закладок нет, лист сразу его;
//   СТАЯ       — одинаковых зверей переключает ряд мест под закладками: номер, хиты, полоса. Сходивший погашен;
//   ШАПКА      — та же деталь, что у героя: знак существа, щит КД, хиты сердцем (нажал — «Ранили», «Вылечили»);
//   ЧТО СЕЙЧАС — одна строка: ждёт ли приказа, чей ход, верхом ли; рядом кнопка того, что можно сделать, и её цена;
//   ДЕЛА       — атаки и действия общими плитками размера «Боя» (tile.js, вид sum), горит то, что можно прямо сейчас;
//                ниже общие действия (Уклонение, Рывок…) и особенности, которые работают сами;
//   НИЗ        — «Броски», «Состояния», «О существе»: переходы, на одном месте у любого существа.
// «Призвать» — под портретом героя (на «Бое» там «Общие действия»): место постоянное, лист существа она не двигает.
// Нажатие на плитку сначала описывает дело, бросок — кнопкой в карточке, дальше всё идёт в окне применения.
// Ядро знает больше, чем спрашивал прежний вид: «союзник рядом с целью» (Тактика стаи) и «разбежался» (Натиск, Прыжок
// на добычу) теперь спрашиваются там, где они меняют бросок.
// Ничего не движется само. Окна и шаги атаки общие с нынешним видом (summon.js), здесь только раскладка.
// Стили: engine/ui/summon2.css. Знаки существ: engine/ui/being-signs.js. Проверка: tests/ui/summon2.test.js.

import { BASIC_ACTS, CONDITIONS } from '../../format/dict.js';
import { summonPlaces } from '../../core/places.js';
import { sumFree } from '../../core/summons.js';
import { leftOf } from '../res.js';
import { el, btn, useBtn, say } from './parts.js';
import { dice } from './bag.js';
import { beingTop } from './top.js';
import { fightCoins, costSign, costOpen, modeRow, COST_WORDS, BASIC_TEXT, useMark, inWin } from './fight.js';
import { actsOf } from '../drawer.js';
import { tile } from '../tile.js';
import { markPlace, wholeWords } from '../place.js';
import { beingGlyph } from '../being-signs.js';
import { signed } from '../words.js';
import {
  sumList, leftWord, sumSheet, sumPlay, atkStart, useNow, useNote, abWord, callCard, dmgLine, SUM_BASIC, speedList,
} from './summon.js';

/** @typedef {{s: any, name: string}} Being */

/** Столько мест стаи видно сразу (два ряда по пять); дальше «ещё N ›». */
const PACK_MAX = 10;
/** Столько закладок в ряд; дальше «ещё N ›». */
const TABS_MAX = 3;

/** Идёт ли бой. @param {any} ctx */
const inFight = (ctx) => !!ctx.hero.state?.turn;

/**
 * Открыть лист призванного на вкладке: закрыть окно, запомнить выбор и сказать итог строкой «что сейчас».
 * uid пуст или этого существа больше нет — откроется следующий из той же стаи.
 * @param {any} ctx @param {string} uid @param {string} [note]
 */
export function sumPick(ctx, uid, note) {
  if (uid) ctx.ui.sum = uid;
  ctx.ui.sumNote = note || '';
  ctx.drawer.hide();
  ctx.redraw();
}

/** Чей лист открыт: выбранный; ушёл — следующий такой же; иначе тот, кто ждёт приказа, или первый. @param {any} ctx @param {Being[]} list @returns {Being} */
function current(ctx, list) {
  const x = list.find((y) => y.s.uid === ctx.ui.sum) || list.find((y) => y.s.id === ctx.ui.sumId) || list.find((y) => waits(ctx, y.s)) || list[0];
  ctx.ui.sum = x.s.uid;
  ctx.ui.sumId = x.s.id;
  return x;
}

/** Всё, что он может сделать сам: атаки (фамильяр без права атаковать их не показывает) и действия. @param {any} s */
function doings(s) {
  const mute = s.kind === 'familiar' && !s.chain && !s.invest;
  return [...(mute ? [] : s.attacks || []), ...(s.acts || [])];
}

/** Его ход идёт, а действие уже потрачено до конца. @param {any} ctx @param {any} s */
function acted(ctx, s) {
  if (!inFight(ctx) || !s.on || !s.used?.action) return false;
  return !doings(s).some((a) => (a.cost ?? 'action') === 'action' && sumFree(s, a, { fight: true }));
}

/** Ждёт приказа прямо сейчас: ваш ход, приказ нужен и не отдан. @param {any} ctx @param {any} s */
const waits = (ctx, s) => !!ctx.hero.state?.turn?.me && s.order !== 'none' && !s.ordered && !s.loose && !s.away;

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountSummon2(pane, ctx) {
  const box = el('div', 'fight summon ft-new sm2');
  pane.append(box);
  const main = el('div', 'ft-main');
  const coins = fightCoins(ctx, false);
  const call = callBtn(ctx);
  if (call) coins.firstElementChild?.replaceWith(call);
  main.append(coins);
  const side = el('div', 'ft-side sm2-side');
  box.append(main, side);
  if (ctx.ui.hl) box.dataset.hl = ctx.ui.hl;
  side.dataset.fit = '1';

  const list = sumList(ctx);
  if (!list.length) { side.append(el('p', 'ft-empty', 'Рядом никого нет. Призвать можно заклинанием или умением.')); return; }
  const x = current(ctx, list);
  const s = x.s;
  const groups = groupsOf(list);
  const mates = list.filter((y) => y.s.id === s.id);

  if (groups.length > 1) side.append(tabsRow(ctx, groups, s.id));
  const page = el('section', 'sm2-page');
  page.dataset.uid = s.uid;
  if (groups.length > 1) page.classList.add('has-tabs');
  side.append(page);
  if (mates.length > 1) page.append(packRow(ctx, mates, s.uid));
  page.append(headOf(ctx, x));
  if (s.missing) { page.append(el('p', 'drawer-text', 'Этого существа нет в правилах приложения. Его можно только отпустить.'), endMissing(ctx, x)); return; }
  page.append(nowStrip(ctx, x, list));

  const mid = el('div', 'sm2-mid');
  page.append(mid);
  const acts = doings(s);
  if (s.multi && s.multi.list.reduce((/** @type {number} */ k, /** @type {any} */ m) => k + m.n, 0) > 1) mid.append(el('p', 'sm2-cap', multiWords(s)));
  if (acts.length) {
    const grid = markPlace(el('div', 'ft-grid sm2-acts'), 'sum.do');
    for (const a of acts) grid.append(tile(ctx, { kind: 'sum', s, a }, () => doSheet(ctx, s.uid, a.with ?? a.id)));
    mid.append(grid);
    requestAnimationFrame(() => wholeWords(grid));
    document.fonts?.ready.then(() => requestAnimationFrame(() => { if (grid.isConnected) wholeWords(grid); }));
  }
  // создание заклинания без хитов (Божественное оружие, Страж веры) не уклоняется и не помогает: общих действий у него нет
  if (!s.noHarm) mid.append(basicRow(ctx, x));
  for (const t of s.traits || []) mid.append(traitRow(ctx, x, t));
  page.append(footRow(ctx, x));

  // не вошло (низкий телефон, много особенностей): листается середина, шапка и низ стоят; край тает, пока есть что ниже
  const more = () => mid.classList.toggle('has-more', mid.scrollHeight - mid.scrollTop - mid.clientHeight > 2);
  mid.addEventListener('scroll', () => { more(); ctx.ui.sumTop = mid.scrollTop; }, { passive: true });
  // после броска или урона лист рисуется заново: середина остаётся там, где её оставили (у того же существа)
  if (ctx.ui.sumTopOf === s.id && ctx.ui.sumTop) mid.scrollTop = ctx.ui.sumTop;
  else ctx.ui.sumTop = 0;
  ctx.ui.sumTopOf = s.id;
  requestAnimationFrame(more);
  document.fonts?.ready.then(() => requestAnimationFrame(more));
}

// ——— кто рядом ———

/** По видам, в том порядке, как пришли. @param {Being[]} list @returns {Being[][]} */
function groupsOf(list) {
  /** @type {Map<string, Being[]>} */
  const m = new Map();
  for (const x of list) m.set(x.s.id, [...(m.get(x.s.id) || []), x]);
  return [...m.values()];
}

/** Полоса хитов (общая для стаи). @param {Being[]} g */
function hpBar(g) {
  const cur = g.reduce((k, x) => k + Math.max(0, x.s.hp?.cur || 0), 0);
  const max = g.reduce((k, x) => k + (x.s.hp?.max || 0), 0) || 1;
  const bar = el('i', 'sm2-bar');
  const f = el('i', 'sm2-fill');
  f.style.width = `${Math.min(1, cur / max) * 100}%`;
  bar.append(f);
  return bar;
}

/** Знак существа. @param {any} s @param {string} cls */
function sign(s, cls) {
  const i = el('i', cls);
  i.innerHTML = beingGlyph(s.id, s.type);
  return i;
}

/** Закладки: по одной на вид существа. @param {any} ctx @param {Being[][]} groups @param {string} id */
function tabsRow(ctx, groups, id) {
  const row = el('div', 'sm2-tabs');
  row.setAttribute('role', 'tablist');
  // открытая закладка всегда видна, даже если она за «ещё»
  let show = groups;
  if (groups.length > TABS_MAX) {
    show = groups.slice(0, TABS_MAX - 1);
    const on = groups.find((g) => g[0].s.id === id);
    if (on && !show.includes(on)) show[show.length - 1] = on;
  }
  for (const g of show) row.append(tabOf(ctx, g, g[0].s.id === id));
  if (show.length < groups.length) {
    const m = btn('sm2-tab sm2-more', () => allSheet(ctx, groups));
    m.append(el('span', 'sm2-tab-n', `ещё ${groups.length - show.length} ›`));
    row.append(m);
  }
  return row;
}

/** @param {any} ctx @param {Being[]} g @param {boolean} on */
function tabOf(ctx, g, on) {
  const s = g[0].s;
  const b = btn('sm2-tab' + (on ? ' is-on' : ''), () => { if (!on) sumPick(ctx, (g.find((x) => !acted(ctx, x.s)) || g[0]).s.uid); });
  b.dataset.id = s.id;
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-selected', String(on));
  const n = el('span', 'sm2-tab-n', s.n || s.id);
  if (g.length > 1) n.append(el('b', '', ` ×${g.length}`));
  const t = el('span', 'sm2-tab-t');
  t.append(sign(s, 'sm2-ic'), n);
  // ждёт приказа — тот же знак цены, что на монетах: чем приказать
  if (g.some((x) => waits(ctx, x.s))) { const c = costSign(s.order); if (c) { c.title = 'Ждёт приказа'; t.append(c); } }
  b.append(t);
  if (!s.noHarm && !s.missing) b.append(hpBar(g));
  if (g.every((x) => acted(ctx, x.s))) b.classList.add('is-spent');
  return b;
}

/** Стая: место каждого зверя. @param {any} ctx @param {Being[]} mates @param {string} uid */
function packRow(ctx, mates, uid) {
  const row = el('div', 'sm2-pack');
  let show = mates;
  if (mates.length > PACK_MAX) {
    show = mates.slice(0, PACK_MAX - 1);
    const on = mates.find((x) => x.s.uid === uid);
    if (on && !show.includes(on)) show[show.length - 1] = on;
  }
  for (const x of show) row.append(packCell(ctx, x, uid));
  if (show.length < mates.length) {
    const m = btn('sm2-one sm2-more', () => allSheet(ctx, [mates]));
    m.textContent = `ещё ${mates.length - show.length} ›`;
    row.append(m);
  }
  return row;
}

/** @param {any} ctx @param {Being} x @param {string} uid */
function packCell(ctx, x, uid) {
  const s = x.s;
  const on = s.uid === uid;
  const b = btn('sm2-one' + (on ? ' is-on' : ''), () => { if (!on || ctx.drawer.open) sumPick(ctx, s.uid); });
  b.dataset.uid = s.uid;
  b.setAttribute('aria-pressed', String(on));
  const done = acted(ctx, s);
  b.setAttribute('aria-label', `${x.name}${s.noHarm ? '' : `: хиты ${s.hp.cur} из ${s.hp.max}`}${done ? ', уже сходил' : ''}${s.cond?.length ? `, ${condWords(s)}` : ''}`);
  const t = el('span', 'sm2-one-t');
  t.append(el('small', '', x.name.replace(/^.* /, '')));
  if (!s.noHarm) t.append(el('b', '', `${s.hp.cur}`));
  b.append(t);
  if (!s.noHarm) b.append(hpBar([x]));
  if (done) b.classList.add('is-spent');
  if (s.cond?.length) b.classList.add('has-cond');
  return b;
}

/** Все рядом (когда закладки или стая не вошли): виды с их местами. @param {any} ctx @param {Being[][]} groups */
function allSheet(ctx, groups) {
  const n = groups.reduce((k, g) => k + g.length, 0);
  ctx.drawer.show({
    title: 'Рядом с вами', sub: `${n}`,
    body: (box) => {
      for (const g of groups) {
        if (g.length === 1) {
          const b = tabOf(ctx, g, false);
          b.classList.add('sm2-wide');
          box.append(b);
          continue;
        }
        box.append(el('h3', 'ft-h3', `${g[0].s.n} ×${g.length}`));
        const row = el('div', 'sm2-pack');
        for (const x of g) row.append(packCell(ctx, x, ''));
        box.append(row);
      }
    },
  });
}

// ——— лист существа ———

/** Состояния словами. @param {any} s */
const condWords = (s) => s.cond.map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()).join(', ');

/** «Скорость 30, полёт 60, парит». @param {any} s */
const speedWords = (s) => {
  const l = speedList(s).filter((v) => v !== '0');
  if (!l.length) return '';
  // по земле не ходит (акула, квиппер): «Плавание 40», а не «Скорость плавание 40»
  return `${/^\d/.test(l[0]) ? `Скорость ${l.join(', ')}` : cap(l.join(', '))}${s.speed.hover ? ', парит' : ''}`;
};

/** Шапка: знак, имя, КД щитом, хиты сердцем — деталь общая с героем (top.js beingTop). @param {any} ctx @param {Being} x */
function headOf(ctx, x) {
  const s = x.s;
  if (s.noHarm || s.missing) {
    const h = el('div', 'sm2-head is-made');
    h.append(sign(s, 'sm2-face'), whoOf(x, s.missing ? '' : 'Создание заклинания: ранить его нельзя'));
    return h;
  }
  const h = beingTop({ id: s.id, n: x.name, hp: s.hp, ac: s.ac }, () => sumSheet(ctx, s.uid, { mode: 'hp' }));
  h.classList.add('sm2-head');
  h.querySelector('.ft-beast-l')?.replaceWith(sign(s, 'sm2-face'));
  h.querySelector('.ch-right')?.prepend(whoOf(x, speedWords(s)));
  return h;
}

/** Имя и строка под ним. @param {Being} x @param {string} sub */
function whoOf(x, sub) {
  const w = el('div', 'sm2-who');
  w.append(el('h2', 'sm2-name', x.name));
  if (sub) w.append(el('p', 'sm2-sub', sub));
  return w;
}

/**
 * Кнопка строки «что сейчас»: дело одним нажатием, цена хода знаком. Отказ ядра («что сделать») встаёт под строкой.
 * @typedef {{label: string, cmd: any, cost?: string|null, soft?: boolean, note?: string, go?: () => void, off?: boolean}} NowBtn
 */

/**
 * Что с ним сейчас и что можно сделать (приказ, его ход, верхом, карман). Одна строка слов: главное, а не всё подряд.
 * @param {any} ctx @param {Being} x @param {Being[]} list @returns {{text: string, ask?: boolean, btns: NowBtn[]}}
 */
function nowOf(ctx, x, list) {
  const s = x.s;
  const uid = s.uid;
  const fight = inFight(ctx);
  const me = !!ctx.hero.state?.turn?.me;
  /** @type {NowBtn[]} */
  const btns = [];
  if (s.away) return { text: 'В кармане: его не ранить и не увидеть.', btns: [{ label: 'Позвать', cost: fight ? 'action' : null, cmd: { t: 'summon.away', uid, off: true } }] };
  if (s.free) return { text: `Вне контроля, пробудет ещё ${leftWord(s.left)}. Что он делает, решает мастер.`, btns };
  if (s.wild) return { text: 'Власть кончилась: он больше не слушается. Что он делает, решает мастер.', btns };
  if (s.loose) return { text: 'Вне контроля: приказов не слушается. Что он делает, решает мастер.', btns };
  // фамильяр: карман и право атаковать; скакун: верхом
  /** @type {NowBtn[]} */
  const own = [];
  if (s.kind === 'familiar') {
    if (s.chain) own.push({ label: s.atkOk ? 'Приказ отдан' : 'Атаковать вместо вас', off: !!s.atkOk, cmd: { t: 'summon.order', uid, how: 'forgo' } });
    if (s.invest && !s.atkOk) own.push({ label: 'Приказать атаковать', cost: 'bonus', cmd: { t: 'summon.order', uid, how: 'bonus' } });
    own.push({ label: 'В карман', soft: true, cost: fight ? 'action' : null, cmd: { t: 'summon.away', uid } });
  }
  if (s.ride) return { text: 'Вы верхом. Он ходит в ваш ход: только Рывок, Отход или Уклонение.', btns: [{ label: 'Спешиться', soft: true, cmd: { t: 'summon.ride', uid, off: true } }] };
  if (s.kind === 'steed' || s.mount) own.push({ label: 'Сесть верхом', soft: true, cmd: { t: 'summon.ride', uid }, note: 'Вы верхом. Сесть или слезть стоит половину вашей скорости.' });
  const tail = s.ctrl ? ` Власть ещё ${leftWord(s.ctrl)}.` : '';
  const costBy = s.order === 'bonus' ? 'бонусным действием' : 'действием';

  if (s.order !== 'none') {
    if (!fight) return { text: `В бою ему приказывают ${costBy}, без приказа он только уклоняется.${tail}`, btns: own };
    if (me) {
      if (s.ordered) return { text: s.turn === 'my-turn' ? 'Приказ отдан: действует сейчас.' : 'Приказ отдан: сделает, когда вы закончите ход.', btns: own };
      btns.push({ label: 'Приказать', cost: s.order, cmd: { t: 'summon.order', uid } });
      if (s.kind === 'companion' && s.order === 'bonus') btns.push({ label: 'Атака вместо вашей', soft: true, cmd: { t: 'summon.order', uid, how: 'forgo' } });
      if (s.kind === 'companion' && s.order === 'action' && (ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === 'exceptional-training')) {
        btns.push({ label: 'Рывок, Отход, Помощь', soft: true, cost: 'bonus', cmd: { t: 'summon.order', uid, how: 'bonus' } });
      }
      return { text: 'Ждёт приказа. Без него только уклоняется.', ask: true, btns: [...btns, ...own] };
    }
    if (s.on && !s.go) return { text: 'Приказа не было: в этот ход только уклоняется.', btns: own };
  }
  if (fight && s.on) {
    if (!acted(ctx, s)) return { text: `Его ход: действуйте за него.${tail}`, ask: true, btns: own };
    const next = list.find((y) => y.s.uid !== uid && y.s.id === s.id && y.s.on && !acted(ctx, y.s)) || list.find((y) => y.s.uid !== uid && y.s.on && !y.s.loose && !acted(ctx, y.s) && doings(y.s).length);
    if (next) btns.push({ label: `Дальше: ${next.name}`, cmd: null, go: () => sumPick(ctx, next.s.uid) });
    return { text: next ? 'Действие сделано.' : 'Действие сделано. Осталось движение, если нужно.', btns: [...btns, ...own] };
  }
  if (s.turn === 'own-init') {
    if (fight && !me) return { text: `Ждёт своей очереди инициативы.${tail}`, btns: [{ label: list.filter((y) => y.s.via === s.via).length > 1 ? 'Их ход' : 'Его ход', cmd: { t: 'summon.turn', uid } }, ...own] };
    return { text: `${s.kind === 'familiar' && !s.chain && !s.invest ? 'Сам не атакует: разведывает, помогает, передаёт ваши касания.' : 'В бою ходит в свою очередь инициативы.'}${tail}`, btns: own };
  }
  if (s.turn === 'my-turn') return { text: `В бою действует в ваш ход.${tail}`, btns: own };
  return { text: `${me ? 'Ходит сразу после вас: закончите свой ход.' : 'В бою ходит сразу после вас.'}${tail}`, btns: own };
}

/** Строка «что сейчас». @param {any} ctx @param {Being} x @param {Being[]} list */
function nowStrip(ctx, x, list) {
  const n = nowOf(ctx, x, list);
  const note = ctx.ui.sumNote || '';
  ctx.ui.sumNote = '';
  const sec = el('div', 'sm2-now' + (n.ask ? ' is-ask' : ''));
  const words = el('div', 'sm2-now-t');
  if (note) words.append(el('p', 'sm2-note', note));
  words.append(el('p', '', n.text));
  sec.append(words);
  const out = el('div', 'ft-note sm2-out');
  const row = el('div', 'sm2-now-b');
  for (const b of n.btns) {
    const g = btn('go' + (b.soft ? ' go-2' : ''), b.go || (() => sumPlay(ctx, out, b.cmd, () => sumPick(ctx, x.s.uid, b.note), () => ctx.redraw())));
    const c = b.cost ? costSign(b.cost) : null;
    if (c) g.append(c);
    g.append(el('span', '', b.label));
    if (b.off || (b.cost && !costOpen(ctx, b.cost))) g.classList.add('is-spent');
    if (b.cmd) g.dataset.cmd = b.cmd.t + (b.cmd.how ? `:${b.cmd.how}` : '');
    row.append(g);
  }
  if (n.btns.length) sec.append(row);
  if (n.btns.length > 1) sec.classList.add('is-wide');
  sec.append(out);
  return sec;
}

/** «Мультиатака за одно действие: 2 × Когти, Укус». @param {any} s */
function multiWords(s) {
  const p = s.multi.list.map((/** @type {any} */ m) => `${m.n > 1 ? `${m.n} × ` : ''}${doings(s).find((/** @type {any} */ a) => (a.with ?? a.id) === m.a)?.n || m.a}`);
  return `За одно действие: ${p.join(' и ')}`;
}

/** Общие действия одним рядом. @param {any} ctx @param {Being} x */
function basicRow(ctx, x) {
  const row = el('div', 'sm2-basic');
  row.setAttribute('aria-label', 'Общие действия');
  for (const id of SUM_BASIC) {
    const a = BASIC_ACTS.find((b) => b.id === id);
    if (!a) continue;
    const b = btn('sm2-ba', () => basicCard(ctx, x.s.uid, a));
    b.textContent = a.n;
    b.dataset.basic = id;
    if (!sumFree(x.s, a, { fight: inFight(ctx), basic: true })) b.classList.add('is-spent');
    row.append(b);
  }
  return row;
}

/** Особенность: работает сама, на листе видно имя и суть, целиком — по нажатию. @param {any} ctx @param {Being} x @param {any} t */
function traitRow(ctx, x, t) {
  const b = btn('sm2-trait', () => ctx.drawer.show({ title: t.n, sub: `${x.name} · особенность`, body: (box) => { say(box, cap(t.note || '')); box.append(el('p', 'drawer-foot', 'Работает само, действие не тратится.')); } }));
  b.append(el('b', '', t.n), el('span', '', cap(t.note || '')));
  b.dataset.trait = t.id;
  return b;
}
/** С большой буквы, кости по-русски: «1к4». @param {string} t */
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1).replace(/(\d)d(?=\d)/g, '$1к') : t);

/** Низ листа: переходы. @param {any} ctx @param {Being} x */
function footRow(ctx, x) {
  const s = x.s;
  const row = el('div', 'ft-foot sm2-foot');
  /** @param {'roll'|'cond'|'info'} mode @param {string} n @param {string} [sub] */
  const nav = (mode, n, sub) => {
    const b = btn('ft-basic', () => sumSheet(ctx, s.uid, { mode }));
    b.dataset.mode = mode;
    const t = el('span', 'ft-basic-t');
    t.append(el('span', 'ft-basic-n', n));
    if (sub) { b.classList.add('has-on'); t.append(el('span', 'ft-basic-h is-on', sub)); }
    b.append(t, el('span', 'ft-basic-more', '›'));
    row.append(b);
  };
  if (!s.noHarm) { nav('roll', 'Броски'); nav('cond', 'Состояния', s.cond?.length ? condWords(s) : ''); }
  nav('info', 'О существе');
  return row;
}

/** Существа нет в правилах: только отпустить. @param {any} ctx @param {Being} x */
function endMissing(ctx, x) {
  const b = btn('go go-2', () => { ctx.play({ t: 'summon.end', uid: x.s.uid }); ctx.redraw(); });
  b.textContent = 'Отпустить';
  return b;
}

// ——— карточка дела ———

/** Есть ли у существа преимущество от союзника рядом с целью (Тактика стаи). @param {any} ctx @param {any} s @returns {string} имя особенности */
function nearTrait(ctx, s) {
  const t = (ctx.rules.creatures.get(s.id)?.traits || []).find((/** @type {any} */ y) => (y.mods || []).some((/** @type {any} */ m) => m.k === 'adv.attack' && m.if === 'ally:near'));
  return t?.n || '';
}

/** Карточка атаки или действия призванного: что это, условия, бросок. @param {any} ctx @param {string} uid @param {string} key @param {string} [note] */
function doSheet(ctx, uid, key, note) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  const a = x && doings(x.s).find((/** @type {any} */ y) => (y.with ?? y.id) === key);
  if (!x || !a) { sumPick(ctx, uid, note); return; }
  const s = x.s;
  const cost = a.cost ?? 'action';
  ctx.drawer.show({
    title: a.n, sub: [x.name, COST_WORDS[cost] || (cost === 'auto' ? 'срабатывает само' : '')].filter(Boolean).join(' · '),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      const facts = a.with !== undefined
        ? [a.hit === null || a.hit === undefined ? '' : `${signed(a.hit)} к попаданию`, a.feet ? `${a.range === 'melee' ? 'досягаемость' : 'дальность'} ${a.feet} футов` : '', dmgLine(a.dmg)]
        : [a.save ? `спасбросок ${abWord(a.save.ab)}, Сл ${a.save.dc}${a.save.half ? ', при успехе половина' : ''}` : '', a.dmg ? dmgLine(a.dmg) : '', a.heal ? `лечит ${dice(a.heal)}` : '',
          a.thp ? `временные хиты ${dice(a.thp)}` : '', a.left !== undefined ? leftOf(a.left) : '', a.recharge ? (a.recharge.ready ? `перезарядка ${a.recharge.at}–6` : `ждёт перезарядки ${a.recharge.at}–6`) : ''];
      const line = facts.filter(Boolean).join(' · ');
      if (line) box.append(el('p', 'drawer-text', cap(line)));
      if (a.note) say(box, cap(a.note));
      if (a.with !== undefined && a.inMulti) box.append(el('p', 'drawer-foot', `${multiWords(s)}. Каждая атака бросается отдельно.`));
      const flow = el('div', 'ft-flow');
      if (a.with !== undefined) {
        const near = nearTrait(ctx, s);
        let on = false;
        if (near) {
          const b = btn('ft-chip sm2-near', () => { on = !on; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
          b.textContent = 'Рядом с целью есть союзник';
          b.setAttribute('aria-pressed', 'false');
          b.dataset.stay = '1';
          box.append(b, el('p', 'drawer-foot', `${near}: тогда бросок с преимуществом. Отметьте до броска.`));
        }
        // преимущество и помеху выбирают у кубика («Мастер сказал»); без окна применения — здесь
        if (!ctx.useOn?.()) box.append(modeRow(ctx, () => doSheet(ctx, uid, key)));
        actsOf(box).append(flow);
        atkStart(ctx, flow, x, a, () => (near ? { near: on } : {}));
        return;
      }
      const out = el('div', 'ft-note');
      const go = useBtn(() => {
        if (ctx.useOn?.()) { useMark(flow, true); useNow(ctx, flow, x, a.n, undefined, a); }
        sumPlay(ctx, out, { t: 'summon.use', uid, act: a.id }, (r) => {
          const say2 = useNote(ctx, a, r.out.use);
          if (inWin(flow)) { flow.replaceChildren(el('p', 'ft-note', say2)); useMark(flow, false); return; }
          sumPick(ctx, uid, say2);
        }, () => doSheet(ctx, uid, key));
      }, { spent: !sumFree(s, a, { fight: inFight(ctx) }) });
      actsOf(box).append(go, out, flow);
    },
  });
}

/** Карточка общего действия: словами о существе, а не о герое. @type {Record<string, string>} */
const BASIC_SUM = {
  dodge: 'До начала его следующего хода атаки по нему идут с помехой, если он видит атакующего, а спасброски Ловкости он делает с преимуществом. Пропадает, если он недееспособен или его скорость стала 0.',
  dash: 'В этот ход он может пройти ещё столько же, сколько его скорость.',
  disengage: 'До конца хода его движение не провоцирует атак по возможности.',
  help: 'Кто-то из вас получает преимущество: на следующую проверку в деле, где он помогает, или на первую атаку по существу в 5 футах от него.',
  hide: 'Он пробует спрятаться: проверка его Ловкости (Скрытность). Мастер сверяет итог с пассивной Внимательностью врагов.',
};

/** @param {any} ctx @param {string} uid @param {any} a */
function basicCard(ctx, uid, a) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  if (!x) { sumPick(ctx, uid); return; }
  ctx.drawer.show({
    title: a.n, sub: `${x.name} · ${COST_WORDS.action}`,
    body: (box) => {
      say(box, BASIC_SUM[a.id] || BASIC_TEXT[a.id] || '');
      const out = el('div', 'ft-note');
      actsOf(box).append(useBtn(() => sumPlay(ctx, out, { t: 'summon.use', uid, act: a.id }, () => sumPick(ctx, uid, `${a.n}: сделано.`), () => basicCard(ctx, uid, a)),
        { spent: !sumFree(x.s, a, { fight: inFight(ctx), basic: true }) }), out);
    },
  });
}

// ——— призвать ещё ———

/** Переход «Призвать» под портретом героя. @param {any} ctx */
function callBtn(ctx) {
  const items = summonPlaces(ctx.sheet, ctx.rules).call.items;
  if (!items.length) return null;
  const list = items.map((r) => (r.kind === 'spell' ? { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost } : { kind: 'act', act: r.act, cost: r.cost }));
  const b = btn('ft-basic sm2-call', () => ctx.drawer.show({
    title: 'Призвать', sub: 'заклинания и умения призыва', cls: 'ft-new',
    body: (box) => {
      const g = markPlace(el('div', 'ft-grid sm2-acts'), 'sum.call');
      for (const c of list) g.append(callCard(ctx, c));
      box.append(g);
      requestAnimationFrame(() => wholeWords(g));
    },
  }));
  b.append(el('span', 'ft-basic-n', 'Призвать'), el('span', 'sm2-go', '›'));
  return b;
}
