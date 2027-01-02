// НОВЫЙ УРОВЕНЬ: окно, которое открывает плюс в шапке «Персонажа», рядом с «5 уровень».
//
// ЗАМЫСЕЛ (Алексей 2026-12-23: «нужно очень хорошо, очень круто разработать систему повышения уровня… она должна быть
// идеальной»)
//  • ДОРОЖКА. Сверху всегда видно, откуда и куда: ромб «5», узлы шагов, ромб «6». Шаг сделан — отрезок дорожки
//    золотеет. Сколько осталось, видно без слов; узел нажимается и возвращает к шагу.
//  • ПО ОДНОМУ ВОПРОСУ. Сначала «что даёт уровень» и хиты, потом каждый выбор на своём листе, в конце всё вместе:
//    было → стало. Уровень, где выбирать нечего, — один лист и одна кнопка.
//  • ВЗЯЛ И ПОЛОЖИЛ. Внизу гнёзда для выбранного. Нажал на плитку — она переезжает в гнездо; под гнездом сразу сказано,
//    что это. Читать целиком — по нажатию, выбор при этом не теряется.
//  • ВСЁ СЧИТАЕТ ЛИСТ. Экран ничего не знает о правилах: что выбирать и что изменится, говорит engine/create/levelup.js,
//    слова ставит level-words.js, сам шаг делает ядро (level.up), кость хитов бросает тоже ядро (level.roll).
//  • НИЧЕГО НЕ ТЕРЯЕТСЯ. Закрыл посередине — плюс откроет то же место с теми же ответами (память устройства).
//  • КНОПКА НАЗЫВАЕТ СЛЕДУЮЩИЙ ШАГ («Дальше: заклинание», «Взять 6 уровень»), а пока шаг не сделан — что сделать.
//
// ЧТО ПРОИСХОДИТ (скилл physical-truth-effects). Знак в шапке — ромб в золотой оправе. Нажали — оправа растёт от него
// во весь экран, и внутри неё уже окно: раскрывается сам знак, ничего не прилетает из ниоткуда. Уровень взят — золото
// пробегает по дорожке, разгоняясь, и бьёт в ромб «6»: он вспыхивает золотой стороной, от удара летят крупинки золота и падают вниз
// (у них есть вес), окно вздрагивает. Оправа стягивается обратно к шапке вместе с ромбом «6»; он ложится на место
// знака, лежит число вверх и переворачивается, как монета, снова плюсом. Числа, что выросли, на миг теплеют.
// Любое нажатие пропускает всё это. Просят без движения — его нет.
//
// УРОВНИ ПОДРЯД. Герой начинает не с первого (create/raise.js): окно то же, но не закрывается, взял уровень — сразу
// следующий; крестика нет, потому что листа под ним ещё нет, а «Назад» с первого шага ведёт к прошлому уровню.
//
// Вид — level.css, знак — level-sign.js. Проверка: tests/ui/level.test.js.

import { tableLeveler } from '../create/levelup.js';
import { needsPrep } from '../create/raise.js';
import { asideEntry } from '../core/level-fit.js';
import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';
import { KEY } from '../store/local.js';
import { ABILITY_NAMES, SKILLS, optOn } from '../format/dict.js';
import { sayLines } from '../../texts/ru/describe.js';
import { textsOf } from './texts.js';
import { classHints } from '../../texts/ru/create.js';
import { el, btn, sayMarked } from './tabs/parts.js';
import { defTag } from './tabs/character.js';
import { lineIcon } from './icons.js';
import { withArt } from './sign-art.js';
import { classGlyph } from './class-signs.js';
import { optionPicker, pickList, sayCard, OUT_GROUP, OUT_SAY, setPicked, settle, tray, fitTiles } from './picks.js';
import { tileOf, tileEl, freeTile, allDmg } from './tile.js';
import { modeSwitch } from './modes.js';
import { deedBtn, softBtn, closeBtn, linkBtn } from './kit.js';
import { descSheet, hasDesc, nameTag } from './desc.js';
import { anchorNext } from './cards.js';
import { medal, takeWords } from './level-sign.js';
import { stepNode, stepSeg, stepIc, stepMark } from './steps.js';
import { takeFx, takeNext, openFx, shutFx, flyTo, nudge } from './level-fx.js';
import { gainCells, gainPower, gainTags, gainFeats, newCircle, effectChips, stepWords, optionRef } from './level-words.js';
import { signed, spellFacts, roman } from './words.js';
import { tagEl, numTile, stepNum } from './nums.js';
import { partHead, stepHead } from './heads.js';
import { pickRow, rowList } from './rows.js';
import { edgeMelt } from './melt.js';
import { sureAsk } from './ask-box.js';
import { prepSheet } from './prep.js';

/** Механика повышения одна на правила: она помнит посчитанное. @param {any} rules */
export const levelerOf = (rules) => tableLeveler(rules);

/** @typedef {import('../create/levelup.js').Question} Question */
/** @typedef {import('../create/levelup.js').LevelDraft} LevelDraft */
/** @typedef {import('../create/levelup.js').Option} Option */
/**
 * Шаг окна. short — как его зовёт кнопка («Дальше: заклинание»), want — что сделать, пока он не сделан.
 * @typedef {{id: string, kind: 'class'|'new'|'sub'|'pick'|'asi'|'swap'|'end', q?: Question, plus?: Question, short: string, title: string, done: boolean}} Step
 */

/** @param {any} v @returns {string[]} */
const listOf = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
/** Сердце хитов линией: то же, что в шапке героя. */
const HEART = '<path d="M12 19.6C7.4 15.9 4.2 13 4.2 9.3c0-2.5 1.9-4.3 4.2-4.3 1.5 0 2.8.8 3.6 2.1C12.8 5.8 14.1 5 15.6 5c2.3 0 4.2 1.8 4.2 4.3 0 3.7-3.2 6.6-7.8 10.3z"/>';

/** Значок шага. @param {Step} s @param {string} cls класс героя */
function stepIcon(s, cls) {
  const line = (/** @type {string} */ id) => stepIc(id);
  const own = (/** @type {string} */ d) => stepIc('', d);
  const glyph = () => { const g = el('i', 'st-ic st-gl'); g.innerHTML = classGlyph(cls); return g; };
  // сердце без плюса: плюс в сердце читается как лечение (Алексей: «не медицинский плюсик»)
  if (s.kind === 'new') return own(HEART);
  // развилка: дальше герой идёт одним из путей
  if (s.kind === 'sub') return own('<path d="M12 20.5v-6M12 14.5c0-4.6-5.6-3.8-5.6-9.5M12 14.5c0-4.6 5.6-3.8 5.6-9.5M3.8 7.6 6.4 5 9 7.6M15 7.6 17.6 5l2.6 2.6"/>');
  if (s.kind === 'asi') return own('<path d="M5.5 12.5 12 6l6.5 6.5M5.5 19 12 12.5 18.5 19"/>');
  if (s.kind === 'swap') return own('<path d="M4 8.5h14.5M15 5l3.5 3.5L15 12M20 15.5H5.5M9 12l-3.5 3.5L9 19"/>');
  if (s.kind === 'pick') {
    const f = s.q?.data?.from || {};
    if (f.spells) return line('int');
    if (f.skills) return line('tab-char');
    if (f.langs) return line('tab-talk');
    if (f.tools) return line('act-use-object');
    if (f.feats || s.q?.src?.owner?.kind === 'feat') return line('points');
  }
  return glyph();
}

/**
 * Окно нового уровня поверх листа.
 * @param {HTMLElement} app корень листа @param {any} ctx
 * @param {{kv?: Storage | null, id?: string}} [o] память устройства и код героя: где помнить начатый уровень
 */
export function mountLevel(app, ctx, { kv = null, id = '' } = {}) {
  const L = levelerOf(ctx.rules);
  const layer = el('div', 'lv-layer');
  layer.hidden = true;
  const win = el('section', 'lv');
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-modal', 'true');
  const head = el('header', 'lv-head');
  const name = el('div', 'lv-title');
  const body = el('div', 'lv-body');
  const melt = edgeMelt(body);
  const dock = el('footer', 'lv-dock');
  win.append(head, name, body, dock);
  layer.append(win);
  /** Герой ещё создаётся: уровни идут подряд. @type {import('./sheet.js').Raise | undefined} */
  const raise = ctx.raise;
  /** Соседняя страница широкого экрана: «Ваш герой». */
  const beside = el('aside', 'lv-side');
  if (raise) layer.append(beside);
  app.append(layer);

  let open = false;
  /** Уровень, который берут. */
  let lvl = 0;
  /** @type {LevelDraft} */
  let dr;
  /** @type {Step[]} */
  let steps = [];
  let at = 'new';
  /** Спросить класс: классов больше одного или игрок сам захотел другой. */
  let askCls = false;
  /**
   * Класс начатого уровня, который больше не взять: второй класс за столом выключили. Пока не решено, шаг «Чей уровень?»
   * не сделан: свой класс молча не подставляется (2027-01-02: игрок был уверен, что взял барда, а записался следопыт).
   */
  let wish = '';
  /** Что сейчас читают под гнёздами: id варианта на этом шаге. @type {string | null} */
  let look = null;
  /** Черта вместо характеристик (шаг «характеристики»). */
  let byFeat = false;
  /** Черновики других классов, пока окно открыто: посмотрел соседний класс, вернулся — ответы на месте. @type {Map<string, LevelDraft>} */
  const kept = new Map();
  /** Среднее после броска: ждём второго нажатия «мастер разрешил». */
  let sure = '';
  /** Начатый уровень, когда памяти устройства нет (стенд). @type {string | null} */
  let mem = null;
  /** Откуда открыли: туда же окно и закроется. @type {HTMLElement | null} */
  let from = null;
  /** Открыли кнопкой «Пути героя»: закрыл, не взяв уровень, — карточка снова на месте. */
  let card = false;
  let busy = false;
  /** Замены на уровне, который уже взят (кнопка ступени в «Пути героя»). @type {ReturnType<ReturnType<typeof tableLeveler>['past']> | null} */
  let past = null;

  /**
   * Последний взятый уровень отдают другому классу. Пока новый не собран, прежний остаётся у героя: окно работает с героем
   * «без этого уровня», а меняет его одной командой level.redo в конце. Закрыл на полпути — ничего не потерял.
   * @type {{src: any, hero: any, sheet: any, was: string} | null}
   */
  let redo = null;
  /** Герой без последнего уровня. */
  const lowered = () => {
    const src = ctx.hero, h = apply(src, { t: 'level.down' }, ctx.rules).hero;
    return { src, hero: h, sheet: derive(h, ctx.rules), was: src.build.lv[src.build.lv.length - 1].cls };
  };
  const redoNow = () => { if (redo && redo.src !== ctx.hero && ctx.hero.build.lv.length > 1) redo = lowered(); return redo; };

  const key = id ? KEY.grow(id) : '';
  /** Герой перед этим уровнем. */
  const hero = () => (past ? past.hero : redoNow()?.hero || ctx.hero);
  /** Лист перед этим уровнем. */
  const sheetNow = () => redoNow()?.sheet || ctx.sheet;
  const need = () => hero().build.lv.length + 1;

  // ——— память ———
  const saved = () => readBegun(key && kv ? kv.getItem(key) : mem, hero(), ctx.rules);
  /** У каждого уровня свой черновик: начатый восьмой не пропадает, пока правят седьмой. @param {number} n @param {any} v черновик или null — забыть */
  const write = (n, v) => {
    const by = drafts(key && kv ? kv.getItem(key) : mem);
    if (v) by[n] = v; else delete by[n];
    mem = JSON.stringify({ by });
    try { if (key) kv?.setItem(key, mem); } catch { /* памяти нет: уровень помнится до закрытия приложения */ }
  };
  // взятый уровень память не стирает: нажали «Отменить» — плюс предложит продолжить с теми же ответами
  const save = () => { if (!past) write(lvl, { dr, at, ...(redo ? { redo: true } : {}), ...(askCls ? { cls: true } : {}), ...(wish ? { wish } : {}) }); };
  /**
   * Уровень отменили в «Пути героя»: его выборы лежат в самой записи героя (core/level-fit.js, у каждого отменённого уровня
   * свои), и окно начнёт с них. Черновик, что остался с прошлого раза, старше: его забываем.
   */
  const undone = () => write(need(), null);

  // ——— шаги ———
  const questions = () => (past ? past.questions(dr) : L.questions(hero(), dr));
  const hpQ = () => /** @type {Question} */ (questions().find((q) => q.kind === 'hp'));
  /** Замена, без которой уровень не взять: воззвание больше не подходит к новому дару. */
  const owed = () => questions().find((q) => q.kind === 'swap' && q.need && !q.done);
  const swaps = () => questions().filter((q) => q.kind === 'swap' && q.from?.length);

  /** @returns {Step[]} */
  function stepsNow() {
    const qs = questions();
    /** @type {Step[]} */
    const out = [];
    if (past) {
      for (const q of qs) if (q.kind === 'pick') { const w = stepWords(q); out.push({ id: q.id, kind: 'pick', q, short: w.short, title: w.title, done: q.done }); }
      out.push({ id: 'end', kind: 'end', short: 'замены', title: `Замены на ${lvl} уровне`, done: out.every((s) => s.done) && !owed() });
      return out;
    }
    if (askCls) out.push({ id: 'class', kind: 'class', short: 'класс', title: `Чей ${lvl} уровень?`, done: !wish });
    out.push({ id: 'new', kind: 'new', q: hpQ(), short: `что даёт ${lvl} уровень`, title: `Что даёт ${lvl} уровень`, done: hpQ().done });
    for (const q of qs) {
      if (q.kind === 'hp' || q.kind === 'plus' || q.kind === 'swap' || q.auto) continue;
      const plus = qs.find((x) => x.kind === 'plus' && x.data?.id === q.data?.id);
      const w = stepWords(q);
      out.push({ id: q.id, kind: /** @type {'sub'|'pick'|'asi'} */ (q.kind), q, plus, short: w.short, title: w.title, done: !!q.done && (!plus || !!plus.done) });
    }
    if (out.length > (askCls ? 2 : 1)) out.push({ id: 'end', kind: 'end', short: 'итог', title: `Итог: ${lvl} уровень`, done: out.every((s) => s.done) && !owed() });
    return out;
  }
  const now = () => /** @type {Step} */ (swapStep() || steps.find((s) => s.id === at) || steps[0]);
  /** Замена по желанию — свой лист, но не узел дорожки: с неё возвращаются туда, откуда пришли. @returns {Step | null} */
  const swapStep = () => {
    if (!at.startsWith('swap:')) return null;
    const q = questions().find((x) => x.id === at);
    return q ? { id: q.id, kind: 'swap', q, short: 'замена', title: stepWords(q).swap, done: q.done } : null;
  };
  const home = () => (past || steps.some((s) => s.id === 'end') ? 'end' : 'new');
  const ready = () => steps.every((s) => s.done);

  /** Перейти к шагу. @param {string} to */
  function go(to) {
    const order = (/** @type {string} */ x) => (x.startsWith('swap:') ? 99 : steps.findIndex((s) => s.id === x));
    const dir = Math.sign(order(to) - order(at)) || 1;
    at = to;
    sure = '';
    const s = now();
    look = s.kind === 'class' ? wish || null : s.q && s.kind !== 'new' ? listOf(answerOf(s))[0] || null : null;
    byFeat = s.kind === 'asi' && !!s.q?.value?.feat;
    save();
    render(dir);
  }
  /** Ответ шага списком id. @param {Step} s @returns {string[]} */
  const answerOf = (s) => (s.kind === 'asi' ? listOf(s.q?.value?.feat) : s.kind === 'swap' ? listOf(s.q?.value?.in) : s.q && s.kind !== 'new' ? listOf(s.q.value) : []);

  /** Записать ответ и перерисовать то, что от него зависит. @param {string} qid @param {any} v */
  function put(qid, v) {
    dr = L.answer(hero(), dr, qid, v);
    steps = stepsNow();
    save();
  }

  // ——— рисуем ———
  /** @param {number} [dir] 1 — вперёд, −1 — назад, 0 — тот же лист */
  function render(dir = 0) {
    steps = stepsNow();
    if (!at.startsWith('swap:') && !steps.some((s) => s.id === at)) at = 'new';
    drawHead();
    drawName();
    drawBody(dir);
    drawDock();
  }
  /** «Ваш герой» рядом: с тем, что выбрано сейчас. */
  function drawSide() {
    if (!raise) return;
    raise.side(beside, { sheet: L.after(hero(), dr) || sheetNow(), lvl, ...(dr.hp === null ? { hp: sheetNow().hp.max } : {}),
      sub: [clsName(), subName(), ctx.rules.races.get(hero().build.race)?.n].filter(Boolean).join(' · ') });
  }

  let headKey = '';
  /** Дорожка: ромб прежнего уровня, узлы шагов, ромб нового. */
  function drawHead() {
    const path = steps.filter((s) => s.kind !== 'end');
    const k = `${past ? 'past' : ''}${lvl}|${dr.cls}|${path.map((s) => s.id).join()}`;
    if (k !== headKey) {
      headKey = k;
      const x = raise ? '' : closeBtn(() => close(), 'lv-x', past ? 'Закрыть, ничего не меняя' : 'Закрыть. Выборы сохранятся');
      const way = el('nav', 'lv-way');
      way.setAttribute('aria-label', `Шаги ${lvl} уровня`);
      way.append(medal(lvl - 1, { cls: 'lv-from' }), stepSeg());
      path.forEach((s, i) => {
        const b = stepNode({ icon: stepIcon(s, dr.cls), onTap: () => { if (at !== s.id) go(s.id); } });
        b.dataset.step = s.id;
        b.dataset.i = String(i + 1);
        way.append(b, stepSeg());
      });
      const to = btn('lv-to', () => { if (steps.some((s) => s.id === 'end') && at !== 'end') go('end'); });
      to.append(medal(lvl, { up: true }));
      way.append(to);
      head.replaceChildren(way, x);
      if (!path.length) return;
      // палец у каждого узла до середины отрезка; пять узлов на узком телефоне стоят теснее 44 точек
      const nodes = /** @type {HTMLElement[]} */ ([...way.querySelectorAll('.st-node')]);
      const w = nodes[0].offsetWidth, gap = (way.clientWidth - 38 - 48 - nodes.length * w) / (nodes.length + 1);
      way.style.setProperty('--reach', `${Math.max(3, Math.min(14, gap / 2 + 1.5))}px`);
      if (w + gap < 45) for (const b of nodes) b.dataset.small = 'узлы стоят тесно, то же делают «Назад» и «Дальше»';
    }
    const segs = /** @type {HTMLElement[]} */ ([...head.querySelectorAll('.st-seg')]);
    segs[0].classList.add('is-on');
    path.forEach((s, i) => {
      const b = /** @type {HTMLElement} */ (head.querySelectorAll('.st-node')[i]);
      stepMark(b, { now: at === s.id, done: s.done });
      b.setAttribute('aria-label', `Шаг ${i + 1} из ${path.length}: ${s.short}${s.done ? ', сделан' : ''}`);
      segs[i + 1].classList.toggle('is-on', s.done);
    });
    const to = /** @type {HTMLElement} */ (head.querySelector('.lv-to'));
    to.classList.toggle('is-lit', ready());
    to.classList.toggle('is-now', at === 'end');
    to.setAttribute('aria-label', steps.some((s) => s.id === 'end') ? `Итог: ${lvl} уровень` : `${lvl} уровень`);
    /** @type {HTMLButtonElement} */ (to).disabled = !steps.some((s) => s.id === 'end');
  }

  const clsName = () => ctx.rules.classes.get(dr.cls)?.n || dr.cls;
  const subName = () => ctx.rules.subclasses.get(dr.sub || hero().build.lv.find((/** @type {any} */ e) => e.cls === dr.cls && e.sub)?.sub)?.n || '';

  /** Название шага и откуда этот выбор. */
  function drawName() {
    const s = now();
    /** @type {string | Node} */
    let p = '';
    const many = Object.keys(sheetNow().levels || {}).length > 1 || !sheetNow().levels?.[dr.cls];
    if (past && s.kind === 'end') p = 'Уровень уже взят: хиты и прежние выборы останутся';
    else if (s.kind === 'new' || s.kind === 'end') p = [clsName(), subName()].filter(Boolean).join(', ') + (many ? `: ${L.nextK(hero(), dr.cls)} уровень класса` : '') + (raise ? `. Создаём героя ${raise.aim} уровня` : '');
    else if (s.kind === 'class') p = redo ? `Пока не возьмёте новый, уровень остаётся у класса «${ctx.rules.classes.get(redo.was)?.n}»` : 'Своего класса или нового';
    else if (s.kind === 'swap') p = s.q?.value?.out ? `Что взять вместо «${optN(/** @type {Question} */ (s.q), s.q.value.out)}»?` : 'Что убрать? Можно ничего не менять';
    else if (s.kind === 'sub') p = 'Выбор на всю игру: от него зависят умения';
    else {
      const src = s.q?.src, own = src?.owner?.kind;
      // выбор внутри варианта («Договор гримуара» даёт заговоры) ведёт к самому варианту
      const ref = own === 'feat' ? `feat:${src?.id}` : [`cf:${src?.owner?.id}:${src?.id}`, `opt:${src?.id}`].find((r) => hasDesc(ctx, r)) || '';
      if (src && src.n !== s.title && hasDesc(ctx, ref)) {
        p = linkBtn(`${own === 'feat' ? 'Черта ' : ref.startsWith('cf:') ? 'Умение ' : ''}«${src.n}»`, () => descSheet(ctx, ref), 'lv-src');
      } else p = [clsName(), subName()].filter(Boolean).join(', ');
    }
    name.replaceChildren(stepHead(s.title, p));
    // та же кнопка, что на каждом шаге создания
    if (raise?.onMenu) name.append(softBtn('В меню', () => { if (!busy) { save(); raise.onMenu?.(); } }, 'mk-menu'));
  }

  /** @param {number} dir */
  function drawBody(dir) {
    const s = now();
    const top = dir ? 0 : body.scrollTop;
    const box = el('div', 'lv-page');
    box.dataset.kind = s.kind;
    const draw = { class: classPage, new: newPage, sub: subPage, pick: pickPage, asi: asiPage, swap: swapPage, end: endPage }[s.kind];
    draw(box, s);
    body.replaceChildren(box);
    body.scrollTop = top;
    melt();
    if (dir && typeof box.animate === 'function' && !still()) {
      box.animate([{ transform: `translateX(${dir * 22}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
  }
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (open) melt(); }).observe(body);

  // ——— что даёт уровень ———
  /** Плитка числа «было → стало». @param {import('./level-words.js').Gain} g */
  function cell(g) {
    const tap = g.ref && hasDesc(ctx, g.ref) ? () => descSheet(ctx, /** @type {string} */ (g.ref)) : null;
    const c = numTile({ n: g.n, v: stepNum(g.from, g.to, g.up) }, tap, 'lv-cell' + (g.wide ? ' is-wide' : ''));
    c.dataset.k = g.k;
    return c;
  }
  /** Блоки «Станет больше» и «Теперь у вас есть». @param {HTMLElement} box @param {any} g @param {boolean} scores итог: с характеристиками и именами новых умений */
  function cells(box, g, scores) {
    const many = (sheetNow().spellcasting || []).length > 1 || g.cast.length > 1;
    const list = gainCells(ctx.rules, g, { scores, many });
    const power = gainPower(ctx.rules, g);
    const tags = gainTags(ctx.rules, g);
    // умение, которое само и есть выбор («Воинский архетип», «Добыча охотника»), уже стоит в «Ваш выбор»
    const feats = scores ? gainFeats(ctx.rules, g).filter((f) => !steps.some((s) => s.title.startsWith(f.n))) : [];
    if (list.length || power.length) {
      const grid = el('div', 'lv-grid');
      const small = list.map(cell);
      // ряды по три; остаток раскладывается по два, чтобы ни одна ячейка не висела одна: 4 = 2+2, 5 = 3+2, 7 = 3+2+2
      const n = small.length, pairs = n === 1 ? 0 : n % 3 === 0 ? 0 : n % 3 === 1 ? 4 : 2;
      small.forEach((c, i) => c.classList.add(n === 1 ? 'is-wide' : i >= n - pairs ? 'is-half' : 'is-third'));
      grid.append(...small, ...power.map(cell));
      box.append(partHead('Станет больше'), grid);
      if (g.pb.from !== g.pb.to) box.append(el('p', 'lv-note', 'С бонусом мастерства растёт всё, чем вы владеете: атаки, навыки, спасброски.'));
    }
    if (tags.length || feats.length) {
      const list2 = el('div', 'lv-tags');
      if (feats.length) {
        const row = el('p', 'lv-tag is-tap');
        row.append(el('span', 'lv-tag-n', feats.length > 1 ? 'Умения' : 'Умение'));
        for (const f of feats) { row.append(tagEl(f.n, f.ref, 'lv-val')); }
        list2.append(row);
      }
      for (const t of tags) {
        const row = el('p', 'lv-tag');
        row.append(el('span', 'lv-tag-n', t.n));
        for (const x of t.xs) row.append(x.d || x.c ? defTag(x) : nameTag(x.n));
        list2.append(row);
      }
      box.append(partHead('Теперь у вас есть'), list2);
    }
  }

  /** @param {HTMLElement} box */
  function newPage(box) {
    const g = L.diff(hero(), dr);
    if (!g) return;
    const asks = new Set(steps.map((s) => s.q?.src?.id).filter(Boolean));
    const feats = gainFeats(ctx.rules, g, /** @type {Set<string>} */ (asks));
    // «Воинский архетип» — это сам выбор архетипа
    const sub = steps.find((s) => s.kind === 'sub')?.title;
    for (const f of feats) if (f.n === sub) f.ask = true;
    if (feats.length) {
      const rows = rowList();
      for (const f of feats) {
        const r = pickRow(f.n, f.s, () => descSheet(ctx, f.ref), { cls: 'lv-feat', go: true });
        if (f.ask) r.querySelector('b')?.append(' ', el('i', 'lv-ask', 'выбор дальше'));
        r.dataset.feat = f.id;
        rows.append(r);
      }
      box.append(partHead(feats.length > 1 ? 'Новые умения' : 'Новое умение'), rows);
    }
    // заклинания, которые даёт само умение: их не выбирают, но о них надо знать
    const given = g.given.filter((x) => ctx.rules.spells.has(x.id));
    if (given.length) {
      // плитка сразу такая, какой она ляжет на «Бой», когда уровень взят: цена хода и ячейка по новому листу
      const then = { ...ctx, sheet: L.after(hero(), dr) || sheetNow() };
      const t = tray('lv.given', given.map((x) => tileEl(tileOf(then, { kind: 'spell', rec: ctx.rules.spells.get(x.id) }), () => descSheet(ctx, 'spell:' + x.id), { lit: true })));
      box.append(partHead(given.length > 1 ? 'Новые заклинания, всегда с вами' : 'Новое заклинание, всегда с вами'), t);
      settle(t);
    }
    const c = newCircle(g);
    if (c.learn) {
      const prep = L.after(hero(), dr)?.spellcasting?.some((/** @type {any} */ x) => x.cls === dr.cls && x.prep);
      // круг у каждого класса свой: у чародея 5 и колдуна 1 открылся первый круг колдуна, а не первый вообще
      const whose = hero().build.lv.some((/** @type {any} */ e) => e.cls !== dr.cls) ? `${clsName()}: открылся` : 'Открылся';
      box.append(el('p', 'lv-note is-lead', `${whose} ${roman(c.learn)} круг, ${prep ? 'эти заклинания теперь можно готовить.' : 'теперь можно брать заклинания этого круга.'}`));
    }
    if (c.slots) box.append(el('p', 'lv-note is-lead', `Появились ячейки ${roman(c.slots)} круга. Заклинаний такого круга ни один ваш класс пока не знает: тратьте эти ячейки на младшие, многие от этого сильнее.`));
    cells(box, g, false);
    if (!feats.length && !given.length && !box.children.length) box.append(el('p', 'lv-note is-lead', 'На этом уровне растут хиты.'));
    if (home() === 'new') wishes(box);
    // второй класс даёт не всё, что первый: об этом говорят сразу, а не когда спасбросок вдруг не вырос
    if (L.nextK(hero(), dr.cls) === 1) box.append(el('p', 'lv-note', 'Спасброски и снаряжение даёт только первый класс героя.'));
    if (!askCls) box.prepend(partHead('Чей это уровень'), whoseRow());
  }
  /**
   * Чей это уровень — первой строкой листа, а не ссылкой под умениями: её не замечали, брали уровень своего класса и
   * потом искали заклинания второго (2027-01-02).
   */
  function whoseRow() {
    const b = pickRow(`Класс: ${clsName()}`, optOn(hero().house, 'multi') ? 'Можно взять уровень в другом классе' : 'Можно взять другой класс, если мастер разрешает',
      toClasses, { cls: 'lv-whose', side: 'Сменить', go: true });
    b.dataset.allow = 'multi';
    return rowList([b]);
  }
  /** Второй класс разрешает мастер: правило включают прямо здесь, где оно понадобилось, а не только в «Правилах стола». */
  function toClasses() {
    if (!optOn(hero().house, 'multi')) {
      if (ctx.play({ t: 'house.set', opt: 'multi', on: true }).no) return;
      ctx.redraw();
    }
    askCls = true;
    steps = stepsNow();
    go('class');
  }

  // ——— класс ———
  /**
   * Чей это уровень: те же плитки классов, что при создании героя. Сначала свои, потом остальные. НАЖАЛ — ВЫБРАЛ, любой:
   * не хватает характеристик — это сказано на плитке и внизу, но решает мастер за столом, а не лист. Отдельного «разрешить»
   * нет (Алексей 2027-01-02: «ужасно непонятно… даже я не могу въехать»). @param {HTMLElement} box
   */
  function classPage(box) {
    const opts = L.classes(hero());
    const own = (/** @type {Option} */ o) => hero().build.lv.some((/** @type {any} */ e) => e.cls === o.id);
    const list = opts.filter((o) => own(o) || opts.off !== 'rule');
    const picks = list.map((o) => {
      const mine = own(o);
      const gist = mine ? `${Number(o.v) - 1} → ${o.v} уровень` : o.lack || (classHints[/** @type {keyof typeof classHints} */ (o.id)] || '');
      const b = tileEl(tileOf(ctx, { kind: 'opt', id: o.id, n: o.n, gist }), () => pickClass(o), { lit: true });
      b.dataset.id = o.id;
      setPicked(b, !wish && dr.cls === o.id);
      return { el: b, n: o.n, g: mine ? 'own' : 'new' };
    });
    box.append(pickList('lv.cls', picks, { groups: [
      { key: 'own', title: picks.filter((x) => x.g === 'own').length > 1 ? 'Ваши классы' : 'Ваш класс', bare: true },
      { key: 'new', title: 'Другой класс', bare: true },
    ] }));
    // правило выключили, а окно помнит, что спрашивали про другой класс
    if (opts.off === 'rule') {
      const b = linkBtn('Мастер разрешает второй класс? Выбрать', toClasses, 'lv-link');
      b.dataset.allow = 'multi';
      box.append(b);
    }
  }
  /** Черновик этого класса встаёт на место прежнего, прежний ждёт рядом. @param {string} cls */
  function turnTo(cls) {
    wish = '';
    if (cls !== dr.cls) {
      kept.set(dr.cls, dr);
      dr = draft(cls, kept.get(cls));
    }
    steps = stepsNow();
  }
  /** Нажали на класс: он и выбран. @param {Option} o */
  function pickClass(o) {
    look = o.id;
    turnTo(o.id);
    save();
    mark(body, [o.id]);
    drawHead();
    drawDock();
  }
  /**
   * Характеристик меньше, чем просит книга, а уровень берут: значит, мастер разрешил. Его слово пишется само, вместе с
   * уровнем; видно его в «Мастер разрешил» (ui/gm.js). @returns {boolean} получилось ли
   */
  const allowed = () => L.classes(hero()).find((o) => o.id === dr.cls)?.gm !== 'may' || !ctx.play({ t: 'gm.set', k: 'cls', id: dr.cls, v: 1 }).no;
  /** Что даст уровень этого класса и, если характеристик не хватает, что об этом говорит книга. */
  function classDock() {
    const opts = L.classes(hero());
    const o = opts.find((x) => x.id === look) || opts.find((x) => x.id === dr.cls);
    if (!o) return;
    const ref = 'cls:' + o.id;
    const onTap = hasDesc(ctx, ref) ? () => descSheet(ctx, ref) : null;
    if (!takes(o)) { dock.append(sayCard({ n: o.n, s: o.why, onTap })); return; }
    // «Увеличение характеристик» тоже: из-за него часто и решают, чьим уровень взять
    const feats = (L.diff(hero(), o.id === dr.cls ? dr : L.start(hero(), o.id))?.feats || []).map((f) => f.n);
    dock.append(sayCard({ n: o.n, facts: `${o.v} уровень класса · кость хитов к${ctx.rules.classes.get(o.id).hd}`,
      s: feats.length ? `Даст: ${feats.join(', ')}.` : 'Растут числа, новых умений нет.', onTap }));
    if (o.gm === 'may') dock.append(el('p', 'lv-note', `${o.why?.replace(/^Нужно:/, 'По книге нужно:')} Мастер разрешил? Тогда берите.`));
  }

  // ——— варианты ———
  /** Короткий и полный текст варианта. @param {Question} q @param {string} oid @returns {{s?: string, f?: string} | undefined} */
  function textOf(q, oid) {
    const f = q.data?.from || {};
    if (q.kind === 'sub') { const r = ctx.rules.subclasses.get(oid); const W = textsOf(ctx.rules); return W.feature({ id: oid, cls: r?.cls }) || W.pick('sub', { id: oid }); }
    if (f.spells) return textsOf(ctx.rules).spell(oid);
    if (q.kind === 'asi' || f.feats) return textsOf(ctx.rules).feature({ id: oid, kind: 'feat' });
    return textsOf(ctx.rules).pick(q.data?.id || q.id, { id: oid }, f);
  }
  /** Ссылка на описание варианта. @param {Question} q @param {string} oid */
  const refOf = (q, oid) => (q.kind === 'sub' ? 'sub:' + oid : q.kind === 'asi' ? 'feat:' + oid : optionRef(q.data?.from, oid));
  /** Читать вариант целиком. @param {Question} q @param {string} oid */
  function read(q, oid) {
    const ref = refOf(q, oid);
    const t = textOf(q, oid);
    if (q.kind === 'sub') { subSheet(oid); return; }
    if (!t?.f && hasDesc(ctx, ref)) { descSheet(ctx, ref); return; }
    if (hasDesc(ctx, ref) && !ref.startsWith('opt:')) { descSheet(ctx, ref); return; }
    if (t) ctx.drawer.show({ title: optN(q, oid), sub: q.title, body: (/** @type {HTMLElement} */ x) => { for (const line of sayLines(t)) sayMarked(x, line); } });
  }
  /** Имя варианта. @param {Question} q @param {string} oid */
  const optN = (q, oid) => (q.kind === 'sub' ? ctx.rules.subclasses.get(oid)?.n : L.nameOf(q.kind === 'asi' ? { feats: 'any' } : q.data?.from, oid)) || oid;

  /** Слова под именем варианта: у навыка — сколько сейчас и сколько станет, у остального — одно предложение. @param {Question} q @param {Option} o @returns {Option & {s?: string}} */
  function withText(q, o) {
    const f = q.data?.from || {};
    const sh = L.before(hero());
    if (f.spells) return o;
    if (f.skills && o.ok) return { ...o, why: `${ABILITY_NAMES[/** @type {'str'} */ (SKILLS[o.id]?.ab)]}: ${signed(sh.skills[o.id].v)} → ${signed(sh.skills[o.id].v + sh.pb)}` };
    const exp = f.opts?.find((/** @type {any} */ x) => x.id === o.id)?.mods?.map((/** @type {any} */ m) => /^skill\.exp\.([a-z]+)$/.exec(m.k)?.[1]).find(Boolean);
    if (exp && o.ok) return { ...o, why: `${signed(sh.skills[exp].v)} → ${signed(sh.skills[exp].v + sh.pb)}` };
    if (f.langs || f.tools || f.dmg) return o;
    return { ...o, s: textOf(q, o.id)?.s };
  }

  /** Плитка выбранного для гнезда. @param {Question} q @param {string} oid @param {() => void} tap */
  function chosenTile(q, oid, tap) {
    const rec = q.data?.from?.spells ? ctx.rules.spells.get(oid) : null;
    const tile = tileOf(ctx, rec ? { kind: 'book', rec } : { kind: 'opt', id: oid, n: optN(q, oid), gist: '' });
    const t = tileEl(allDmg([oid]) && !rec ? { ...tile, dmg: oid } : tile, tap, { lit: true, cls: 'lv-got' });
    t.dataset.id = oid;
    return t;
  }

  /**
   * Нажали на вариант: он переезжает в гнездо (или возвращается из него). Мест больше нет — гнёзда вздрагивают, а слова
   * под ними говорят, как освободить место. @param {Step} s @param {string} oid @returns {string[]} что отмечено теперь
   */
  function take(s, oid) {
    const q = /** @type {Question} */ (s.q);
    const have = answerOf(s);
    const n = s.kind === 'pick' ? q.n : 1;
    look = oid;
    if (have.includes(oid) && s.kind === 'pick' && n > 1) return give(s, oid);
    if (!have.includes(oid)) {
      if (n > 1 && have.length >= n) {
        drawDock('Все места заняты. Нажмите на выбранное здесь, чтобы освободить место.');
        nudge(dock.querySelector('.lv-slots'));
        return have;
      }
      const next = n > 1 ? [...have, oid] : oid;
      put(q.id, s.kind === 'asi' ? { feat: oid } : next);
      fly(oid, n > 1 ? have.length : 0);
    } else drawDock();
    return answerOf(now());
  }
  /** Освободить гнездо. @param {Step} s @param {string} oid */
  function give(s, oid) {
    const q = /** @type {Question} */ (s.q);
    const left = answerOf(s).filter((x) => x !== oid);
    put(q.id, left.length ? left : null);
    look = left[0] || null;
    drawHead();
    drawDock();
    return left;
  }
  /** Плитка из списка едет в своё гнездо. @param {string} oid @param {number} i */
  function fly(oid, i) {
    const src = /** @type {HTMLElement | null} */ (body.querySelector(`[data-id="${CSS.escape(oid)}"]`));
    drawHead();
    drawDock();
    const slot = /** @type {HTMLElement | null} */ (dock.querySelectorAll('.lv-slots > *')[i] || null);
    if (src && slot && !still()) flyTo(layer, src, slot);
  }

  /** Чего мир героя не предлагает: отдельной группой, взять можно. @param {Question} q @param {'options'|'feats'} [what] @returns {any[]} */
  const outOf = (q, what) => L.outside(hero(), dr, q.id, what).map((/** @type {any} */ o) => ({ ...o, out: true }));
  /** @param {HTMLElement} box @param {Step} s */
  function pickPage(box, s) {
    const q = /** @type {Question} */ (s.q);
    const opts = [...q.options, ...outOf(q)].map((o) => withText(q, o));
    const spells = !!q.data?.from?.spells;
    if (!opts.some((o) => o.ok)) {
      box.append(el('p', 'lv-note is-lead', q.ofBook ? 'Выбирают из своей книги, а подходящих заклинаний в ней пока нет.' : 'Подходящих вариантов нет.'));
      const bookStep = steps.find((x) => x.id !== s.id && x.q?.data?.from?.spells && x.kind === 'pick');
      if (q.ofBook && bookStep) {
        box.append(softBtn(`Сначала: ${bookStep.short} в книгу`, () => go(bookStep.id), 'lv-fix'));
      }
      return;
    }
    const pk = optionPicker(ctx, 'lv.' + q.id, opts, answerOf(s), (oid) => { const r = take(now(), oid); mark(pk, r); }, { high: spells });
    // вопрос, которого не задаёт ни одно умение (владение пришло второй раз): почему спрашиваем
    if (q.about) box.append(el('p', 'lv-note is-lead', q.about));
    if (spells) jumps(box, pk);
    box.append(pk);
  }
  /** Отметить в списке взятое. @param {HTMLElement} root @param {string[]} ids */
  const mark = (root, ids) => { for (const b of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll('[data-id]'))) setPicked(b, ids.includes(b.dataset.id || '')); };

  /**
   * Длинный список заклинаний: круги и поиск одной строкой, которая всегда под рукой. Нажал на круг — лист докатился;
   * нажал на лупу — на месте кругов поле поиска. @param {HTMLElement} box @param {HTMLElement} pk
   */
  function jumps(box, pk) {
    const secs = /** @type {HTMLElement[]} */ ([...pk.querySelectorAll('.pk-sec')]).filter((x) => /^\d$/.test(x.dataset.sec || ''));
    const find = /** @type {HTMLElement | null} */ (pk.querySelector('.fld-find'));
    if (!find || secs.length < 2) return;
    const inp = /** @type {HTMLInputElement} */ (find.querySelector('input'));
    const row = el('div', 'lv-jump');
    const rail = el('div', 'lv-jump-rail');
    const sw = modeSwitch(secs.map((x) => { const c = Number(x.dataset.sec); return { v: c, n: c ? roman(c) : '0', data: { word: c ? `${roman(c)} круг` : 'Заговоры' } }; }), Number(secs[0].dataset.sec), (c) => {
      const x = secs.find((y) => Number(y.dataset.sec) === c);
      if (x) body.scrollTo({ top: x.offsetTop - row.offsetHeight + 2, behavior: still() ? 'auto' : 'smooth' });
    }, { label: 'К какому кругу перейти', hide: true, again: true, key: 'jump', cols: secs.length });
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (sw.querySelectorAll('.mode-sw-b'))) b.setAttribute('aria-label', b.dataset.word || '');
    sw.style.setProperty('--many', String(secs.length));
    rail.append(sw);
    // не помещаются — край тает, пока за ним есть круги
    const edge = () => {
      rail.classList.toggle('is-long', rail.scrollWidth > rail.clientWidth + 1);
      rail.classList.toggle('is-end', rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 2);
    };
    rail.addEventListener('scroll', edge, { passive: true });
    requestAnimationFrame(edge);
    const look = btn('lv-jump-q', () => {
      const on = !row.classList.contains('is-find');
      row.classList.toggle('is-find', on);
      look.setAttribute('aria-label', on ? 'Закрыть поиск' : 'Найти по названию');
      if (on) { inp.focus(); return; }
      inp.value = '';
      inp.dispatchEvent(new Event('input'));
    });
    look.setAttribute('aria-label', 'Найти по названию');
    const face = el('span');
    face.append(lineIcon('act-search', 'lv-ic'));
    look.append(face);
    row.append(rail, find, look);
    box.append(row);
  }

  // ——— подкласс ———
  /** @param {HTMLElement} box @param {Step} s */
  function subPage(box, s) {
    const q = /** @type {Question} */ (s.q);
    const extra = outOf(q);
    /** @type {import('./picks.js').Pick[]} */
    const picks = [...q.options, ...extra].map((/** @type {any} */ o) => {
      const b = pickRow(o.n, textOf(q, o.id)?.s || '', () => { take(now(), o.id); mark(box, answerOf(now())); });
      b.dataset.id = o.id;
      setPicked(b, q.value === o.id);
      return { el: b, n: o.n, g: o.out ? OUT_GROUP.key : '' };
    });
    box.append(pickList('lv.sub', picks, { rows: true, find: false, groups: [{ key: '' }, { ...OUT_GROUP, fold: q.options.length > 0 && !extra.some((o) => o.id === q.value) }] }));
  }
  /** Карточка подкласса: о чём он и что даст на каждом уровне. @param {string} sid */
  function subSheet(sid) {
    const rec = ctx.rules.subclasses.get(sid);
    const t = textOf(/** @type {Question} */ ({ kind: 'sub', id: 'sub' }), sid);
    ctx.drawer.show({
      title: rec?.n || sid, sub: ctx.rules.classes.get(rec?.cls)?.sub.n || '',
      body: (/** @type {HTMLElement} */ x) => {
        for (const line of sayLines(t)) sayMarked(x, line);
        x.append(partHead('Что даст по уровням'));
        const list = rowList();
        const names = (/** @type {string[]} */ ids) => ids.map((fid) => (rec.feats || []).find((/** @type {any} */ f) => f.id === fid) || ctx.rules.features.get(fid)?.f).filter((/** @type {any} */ f) => f?.n);
        for (const [k, ids] of Object.entries(rec?.levels || {})) {
          for (const f of names(/** @type {string[]} */ (ids))) {
            const ft = textsOf(ctx.rules).feature({ id: f.id, kind: 'subclass', from: sid, cls: rec.cls });
            const ref = `cf:${sid}:${f.id}`;
            list.append(pickRow(f.n, ft?.s || '', () => descSheet(ctx, ref), { side: `${k} уровень`, go: true }));
          }
        }
        x.append(list);
      },
    });
  }

  // ——— характеристики или черта ———
  /** Главные характеристики класса: от чего он колдует и что просит от совместителя. */
  function mainAbs() {
    const c = ctx.rules.classes.get(dr.cls);
    const n = c?.multi?.need || {};
    return new Set([c?.cast?.ab, ...Object.keys(n.score || {}), ...(n.any || []).flatMap((/** @type {any} */ x) => Object.keys(x))].filter(Boolean));
  }
  /** @param {HTMLElement} box @param {Step} s */
  function asiPage(box, s) {
    const q = /** @type {Question} */ (s.q);
    const feats = hero().house?.opt?.feats === true;
    if (feats) {
      box.append(modeSwitch([{ v: false, n: 'Характеристики' }, { v: true, n: 'Черта' }], byFeat, (v) => {
        byFeat = v;
        put(q.id, null);
        look = null;
        render();
      }, { label: 'Что взять', hide: true, key: 'lv-asi' }));
    }
    if (byFeat && feats) {
      const opts = [...(q.feats || []), ...outOf(q, 'feats')].map((o) => ({ ...o, s: textOf(q, o.id)?.s }));
      const pk = optionPicker(ctx, 'lv.feat', opts, answerOf(s), (oid) => { const r = take(now(), oid); mark(pk, r); });
      box.append(pk);
      return;
    }
    const add = /** @type {Record<string, number>} */ (q.value?.ab || {});
    const main = mainAbs();
    const mod = (/** @type {number} */ v) => Math.floor((v - 10) / 2);
    const grid = el('div', 'lv-abs');
    for (const o of q.options) {
      const v = Number(o.v), up = add[o.id] || 0;
      const grew = mod(v + up) > mod(v);
      const b = numTile({ n: o.n, v: el('b', `num-n${up ? ' is-up' : ''}`, String(v + up)), mod: signed(mod(v + up)), note: up ? `было ${v}, +${up}` : main.has(o.id) ? 'главная' : ' ', ab: true }, () => bump(o.id), 'lv-ab');
      b.dataset.ab = o.id;
      b.classList.toggle('is-on', up > 0);
      b.classList.toggle('is-full', !o.ok);
      if (grew) b.querySelector('.num-m')?.classList.add('is-up');
      b.setAttribute('aria-label', `${o.n} ${v}${up ? `, станет ${v + up}` : ''}. ${o.ok ? 'Нажмите, чтобы прибавить' : o.why || ''}`);
      grid.append(b);
    }
    box.append(grid, el('p', 'lv-note', 'Прибавка к броскам растёт на каждом чётном числе: 14, 16, 18, 20. Нажмите ещё раз, чтобы дать +2, и ещё раз, чтобы убрать.'));
    if (!feats) {
      box.append(linkBtn('Мастер разрешает черты? Взять черту', () => {
        const r = ctx.play({ t: 'house.set', opt: 'feats', on: true });
        if (r.no) return;
        byFeat = true;
        ctx.redraw();
      }, 'lv-link'));
    }
  }
  /** Нажатие по кругу: +1, +2, снова ноль. Очков больше нет — гнёзда вздрагивают. @param {string} ab */
  function bump(ab) {
    const s = now(), q = /** @type {Question} */ (s.q);
    const add = { .../** @type {Record<string, number>} */ (q.value?.ab || {}) };
    const o = q.options.find((x) => x.id === ab);
    const left = 2 - Object.values(add).reduce((a, b) => a + b, 0);
    const v = Number(o?.v), up = add[ab] || 0, cap = q.cap?.[ab] ?? 20;
    if (!o?.ok) { drawDock(`${o?.n}: ${o?.why}.`); nudge(dock.querySelector('.lv-gems')); return; }
    if (up && (!left || v + up >= cap)) delete add[ab];
    else if (left && v + up < cap) add[ab] = up + 1;
    else { drawDock('Оба очка уже розданы. Нажмите на прибавленное, чтобы забрать очко назад.'); nudge(dock.querySelector('.lv-gems')); return; }
    put(q.id, Object.keys(add).length ? { ab: add } : null);
    drawHead();
    drawBody(0);
    drawDock();
  }

  // ——— замены по желанию ———
  /** Строки «заменить…»: не нужно — можно пройти мимо. @param {HTMLElement} box */
  function wishes(box) {
    const list = swaps();
    if (!list.length) { box.append(...allow(true)); return; }
    const rows = rowList();
    for (const q of list) {
      const v = q.value;
      const b = pickRow(stepWords(q).swap, v?.in ? `${optN(q, v.out)} → ${optN(q, v.in)}`
        : q.need ? `«${optN(q, v?.out)}» больше не подходит: выберите, что взять вместо.`
          : q.instead ? `За уровень меняют что-то одно: эта замена снимет прежнюю («${q.instead}»).` : 'Одно из прежних можно сменить на другое.', () => go(q.id), { side: v?.in ? 'изменить' : q.need ? 'выбрать' : '', go: true });
      b.classList.toggle('is-todo', q.need && !v?.in);
      b.dataset.swap = q.id;
      setPicked(b, !!v?.in);
      rows.append(b);
    }
    box.append(partHead('По желанию'), rows, ...allow(false));
  }
  /**
   * Что ещё можно сменить, если мастер разрешит: правило видно там, где оно нужно, а не только в «Правилах стола».
   * @param {boolean} alone других замен на листе нет: нужен свой заголовок @returns {HTMLElement[]}
   */
  function allow(alone) {
    const list = L.offer(hero(), dr).filter((q) => q.from?.length);
    if (!list.length) return [];
    const what = [...new Set(list.map((q) => stepWords(q).todo.replace(/^Выберите /, '')))];
    const say = what.length > 1 ? `${what.slice(0, -1).join(', ')} или ${what[what.length - 1]}` : what[0];
    const b = linkBtn(`Мастер разрешает замены? Сменить ${say}`, () => {
      const r = ctx.play({ t: 'house.set', opt: 'swaps', on: true });
      if (!r.no) ctx.redraw();
    }, 'lv-link');
    b.dataset.allow = 'swaps';
    return [...(alone ? [partHead('По желанию')] : []), b];
  }
  /** @param {HTMLElement} box @param {Step} s */
  function swapPage(box, s) {
    const q = /** @type {Question} */ (s.q);
    const out = q.value?.out;
    if (!out) {
      const opts = (q.from || []).map((o) => withText(q, { ...o, ok: true }));
      box.append(optionPicker(ctx, 'lv.out', opts, [], (oid) => { look = oid; put(q.id, { out: oid }); drawName(); drawBody(1); drawDock(); }));
      return;
    }
    const opts = [...q.options, ...outOf(q)].map((o) => withText(q, o));
    if (!opts.some((o) => o.ok)) { box.append(el('p', 'lv-note is-lead', 'Заменить это пока не на что.')); return; }
    const pk = optionPicker(ctx, 'lv.in', opts, listOf(q.value?.in), (oid) => {
      look = oid;
      put(q.id, { out, in: oid });
      mark(pk, [oid]);
      fly(oid, 1);
    }, { high: !!q.data?.from?.spells });
    if (q.data?.from?.spells) jumps(box, pk);
    box.append(pk);
  }

  // ——— итог ———
  /** @param {HTMLElement} box */
  function endPage(box) {
    if (past) {
      const rows = rowList();
      for (const s of steps) {
        if (s.kind === 'end') continue;
        const b = pickRow(s.title, answerWords(s), () => go(s.id), { cls: 'lv-ans', side: s.done ? 'изменить' : 'выбрать', go: true });
        b.classList.toggle('is-todo', !s.done);
        b.dataset.step = s.id;
        rows.append(b);
      }
      wishes(box);
      if (rows.children.length) box.append(partHead('Новые выборы'), rows);
      return;
    }
    const g = L.diff(hero(), dr);
    const rows = rowList();
    for (const s of steps) {
      if (s.kind === 'end') continue;
      const b = pickRow(s.kind === 'new' ? 'Хиты' : s.title, s.kind === 'new' ? '' : answerWords(s), () => go(s.id), { cls: 'lv-ans', side: s.done ? 'изменить' : 'выбрать', go: true });
      if (s.kind === 'new') b.querySelector('.pk-row-t')?.append(hpWords(g));
      b.classList.toggle('is-todo', !s.done);
      b.dataset.step = s.id;
      rows.append(b);
    }
    box.append(partHead('Ваш выбор'), rows);
    wishes(box);
    if (g) cells(box, g, true);
    const again = linkBtn('Выбрать всё заново', () => {
      sureAsk(again, { title: 'Выбрать всё заново?', text: 'Выборы этого уровня сотрутся.', yes: 'Стереть выборы', run: () => {
        dr = L.start(hero(), dr.cls);
        byFeat = false;
        go('new');
      } });
    }, 'lv-link is-quiet');
    box.append(again);
  }
  /** «32 → 38: 4 + 2 от Телосложения». @param {any} g */
  function hpWords(g) {
    const s = el('span');
    if (!g || dr.hp === null) s.append('не выбраны');
    else s.append(`${g.hp.from} → `, el('b', 'is-up', String(g.hp.to)), `: ${hpParts()}`);
    return s;
  }
  /** Ответ шага словами. @param {Step} s */
  function answerWords(s) {
    const q = s.q;
    if (s.kind === 'class') return `${clsName()}: ${L.nextK(hero(), dr.cls)} уровень класса`;
    if (!q) return '';
    if (s.kind === 'asi' && q.value?.ab && !q.value.feat) return Object.entries(q.value.ab).map(([a, v]) => `${ABILITY_NAMES[/** @type {'str'} */ (a)]} +${v}`).join(', ') || 'не выбрано';
    const plus = s.plus?.value ? ` (${Object.keys(s.plus.value).map((a) => `${ABILITY_NAMES[/** @type {'str'} */ (a)]} +1`).join(', ')})` : '';
    return (answerOf(s).map((x) => optN(q, x)).join(', ') || 'не выбрано') + plus;
  }

  // ——— низ: гнёзда, слова и кнопка ———
  /** @param {string} [words] вместо описания: почему не вышло и что сделать */
  function drawDock(words = '') {
    const s = now();
    drawSide();
    dock.replaceChildren();
    dock.dataset.kind = s.kind;
    if (s.kind === 'new') hpDock();
    else if (s.kind === 'class') classDock();
    else if (s.kind === 'asi' && !byFeat) asiDock(s, words);
    else if (s.kind === 'swap') swapDock(s, words);
    else if (s.kind === 'pick' || s.kind === 'sub' || s.kind === 'asi') slotDock(s, words);
    else if (words) dock.append(sayCard({ stop: words })); // «Взять» не вышло: на итоге гнёзд нет, слова встают над кнопкой
    dock.append(acts(s));
  }

  /** Нижняя строка: шаг назад и дело, названное словами. @param {Step} s */
  function acts(s) {
    const row = el('div', 'lv-acts');
    if (s.kind === 'swap') {
      // «Назад» и «Ничего не менять» делали бы одно и то же, поэтому кнопка одна; выбрано новое — рядом встаёт «Готово»
      const whole = !!s.q?.value?.in;
      // вынужденную замену оставить прежней нельзя: «Назад» ведёт к итогу, где видно, из-за чего она понадобилась
      const no = softBtn(s.q?.need ? 'Назад' : whole ? 'Не менять' : 'Ничего не менять', () => { if (s.q?.value && !s.q.need) put(s.id, null); go(home()); }, 'lv-back');
      no.classList.toggle('is-only', !whole);
      row.append(no);
      if (whole) row.append(deedBtn('Готово', () => go(home()), 'lv-go'));
      return row;
    }
    const i = steps.findIndex((x) => x.id === s.id);
    const next = steps.slice(i + 1).find((x) => !x.done) || steps[i + 1];
    const back = steps[i - 1]?.id;
    if (back) row.append(softBtn('Назад', () => go(back), 'lv-back'));
    else if (raise) row.append(softBtn('Назад', prev, 'lv-back'));
    const g = deedBtn('', () => {
      if (busy) return;
      const must = s.kind === 'end' && steps.every((x) => x === s || x.done) ? owed() : null;
      if (must) { go(must.id); return; }
      if (past && s.kind === 'end' && s.done) { trade(); return; }
      if (!s.done && s.kind !== 'end') { drawDock(s.q?.bad || todo(s)); nudge(dock.querySelector('.lv-slots, .lv-gems, .lv-two') || dock.querySelector('.lv-acts')); return; }
      if (next && !(s.kind === 'end')) { go(next.id); return; }
      const left = steps.find((x) => !x.done);
      if (left) { go(left.id); return; }
      finish();
    }, 'lv-go');
    const last = s.kind === 'end' || !next;
    if (!s.done && s.kind !== 'end') { g.textContent = todo(s); g.classList.add('is-wait'); }
    else if (past && last) g.textContent = ready() ? (fresh() ? 'Заменить' : 'Ничего не менять') : 'Выбрать замену';
    else if (last) {
      if (ready()) takeWords(g, lvl, askCls || optOn(hero().house, 'multi') ? clsName().toLowerCase() : '');
      else { g.textContent = 'Дойти до невыбранного'; }
    } else g.textContent = `Дальше: ${s.kind === 'class' ? clsName().toLowerCase() : next.short}`;
    row.append(g);
    return row;
  }
  /** Что сделать, чтобы шаг был сделан. @param {Step} s */
  function todo(s) {
    const q = s.q;
    if (s.kind === 'new') return 'Выберите хиты';
    if (s.kind === 'class') return 'Выберите класс';
    if (!q) return 'Сделайте выбор';
    if (q.bad) return s.kind === 'asi' ? 'Выберите другую черту' : 'Выберите другое';
    if (s.plus && !s.plus.done && answerOf(s).length) return 'Выберите характеристику';
    if (s.kind === 'asi') {
      if (byFeat) return 'Выберите черту';
      return Object.keys(q.value?.ab || {}).length ? 'Раздайте ещё +1' : 'Раздайте +2';
    }
    const have = answerOf(s).length;
    return q.n > 1 ? (have ? `Выберите ещё ${q.n - have}` : `Выберите ${q.n}`) : stepWords(q).todo;
  }

  /** Гнёзда выбранного и слова о том, что сейчас читают. @param {Step} s @param {string} words */
  function slotDock(s, words) {
    const q = /** @type {Question} */ (s.q);
    const have = answerOf(s);
    const n = s.kind === 'pick' ? q.n : 1;
    const box = tray('lv.slots');
    box.classList.add('lv-slots');
    for (let i = 0; i < n; i++) {
      const oid = have[i];
      if (oid) box.append(chosenTile(q, oid, () => { look = oid; if (n > 1) { const r = give(now(), oid); mark(body, r); } else drawDock(); }));
      else {
        box.append(freeTile(s.kind === 'asi' ? 'Черта' : s.kind === 'sub' ? 'Путь' : n > 1 ? `Место ${i + 1}` : 'Свободно', 'выберите выше', null, 'lv-hole'));
      }
    }
    dock.append(box);
    // «+1 к чему»: черта, которая ещё и поднимает характеристику
    if (s.plus) dock.append(plusRow(s.plus));
    // начатый выбор больше не годится (заклинание с тех пор переписали в книгу): это сказано сразу, не дожидаясь нажатия
    dock.append(sayBox(q, words || q.bad || '', have.length ? '' : 'Нажмите на вариант: здесь будет сказано, что он даёт.'));
    fitTiles(box);
    settle(box);
  }
  /** @param {Question} p */
  function plusRow(p) {
    const row = el('div', 'lv-plus1');
    const have = Object.keys(p.value || {});
    if (p.options.length <= p.n) {
      // выбирать не из чего: только сказать, что вырастет
      for (const o of p.options) row.append(el('span', 'lv-plus1-n', o.why ? `${o.n} ${o.why}, остальное от черты вы получите` : `${o.n} ${o.v} → ${Number(o.v) + 1}`));
      return row;
    }
    row.classList.toggle('is-many', p.options.length > 3);
    row.append(el('span', 'lv-plus1-n', p.n > 1 ? `+1 к ${p.n} характеристикам на выбор` : '+1 к характеристике на выбор'));
    for (const o of p.options) {
      const b = numTile({ n: o.n, v: have.includes(o.id) && !o.why ? `${o.v} → ${Number(o.v) + 1}` : `${o.v}`, note: o.why ? 'не вырастет' : undefined, sm: true }, () => {
        const next = have.includes(o.id) ? have.filter((x) => x !== o.id) : p.n > 1 ? [...have, o.id].slice(-p.n) : [o.id];
        put(p.id, Object.fromEntries(next.map((x) => [x, 1])));
        drawHead();
        drawDock();
      }, 'lv-p1');
      b.dataset.ab = o.id;
      /** @type {HTMLButtonElement} */ (b).disabled = !o.ok;
      setPicked(b, have.includes(o.id));
      row.append(b);
    }
    return row;
  }
  /** Слова под гнёздами: что это; нажатие открывает целиком. @param {Question} q @param {string} words @param {string} hint */
  function sayBox(q, words, hint) {
    const oid = look;
    const t = oid && !words ? textOf(q, oid) : null;
    if (words || !oid || (!t && !hasDesc(ctx, refOf(q, oid)))) return sayCard({ stop: words, hint });
    const rec = q.data?.from?.spells ? ctx.rules.spells.get(oid) : null;
    const f = rec ? spellFacts(rec) : null;
    const far = [...outOf(q), ...(q.kind === 'asi' ? outOf(q, 'feats') : [])].some((o) => o.id === oid) ? `${OUT_SAY} ` : '';
    return sayCard({ s: far + (t?.s || optN(q, oid)), facts: f ? [f.time, f.range, `${f.dur}${rec.conc ? ', концентрация' : ''}`].filter(Boolean).join(' · ') : '',
      more: q.kind === 'sub' ? 'Что даст по уровням' : undefined, onTap: () => read(q, oid) });
  }

  /** Очки характеристик и что они изменят. @param {Step} s @param {string} words */
  function asiDock(s, words) {
    const q = /** @type {Question} */ (s.q);
    const spent = Object.values(q.value?.ab || {}).reduce((/** @type {number} */ a, b) => a + Number(b), 0);
    const gems = el('div', 'lv-gems');
    gems.append(el('i', 'lv-gem' + (spent > 0 ? ' is-spent' : '')), el('i', 'lv-gem' + (spent > 1 ? ' is-spent' : '')), el('span', '', spent === 0 ? 'Два очка: одной характеристике или двум' : spent === 1 ? 'Осталось одно очко' : 'Оба очка розданы'));
    dock.append(gems);
    if (words) { dock.append(sayBox(q, words, '')); return; }
    const box = el('div', 'lv-chips');
    const list = spent ? effectChips(ctx.rules, L.effect(hero(), dr, q.id, q.value)) : [];
    for (const c of list.slice(0, 6)) {
      const x = el('span', 'lv-chip');
      x.append(c.n, ' ', stepNum(c.from, c.to, c.up));
      box.append(x);
    }
    if (list.length > 6) box.append(el('span', 'lv-chip', `и ещё ${list.length - 6}`));
    if (!list.length) box.append(el('span', 'lv-chips-h', spent ? 'Прибавка к броскам пока не вырастет: она растёт на чётных числах.' : 'Нажмите на характеристику: здесь будет видно, что изменится.'));
    dock.append(box);
  }

  /** «Убрать → взять». @param {Step} s @param {string} words */
  function swapDock(s, words) {
    const q = /** @type {Question} */ (s.q);
    const box = tray('lv.slots');
    box.classList.add('lv-slots', 'is-swap');
    const v = q.value;
    if (v?.out) {
      const t = chosenTile(q, v.out, () => { look = null; put(q.id, null); drawName(); drawBody(-1); drawDock(); });
      t.classList.add('is-off');
      box.append(t);
    } else box.append(freeTile('Что убрать', 'выберите выше', null, 'lv-hole'));
    box.append(v?.in ? chosenTile(q, v.in, () => { look = v.in; put(q.id, { out: v.out }); mark(body, []); drawDock(); }) : freeTile('Что взять', v?.out ? 'выберите выше' : 'после того, что убрать', null, 'lv-hole'));
    dock.append(box, sayBox(q, words, v?.out ? 'Теперь выберите, что взять вместо.' : 'Нажмите на то, что хотите заменить.'));
    fitTiles(box);
    settle(box);
  }

  // ——— хиты ———
  /** «+ 2 от Телосложения»; ноль не пишем. @param {number} v @param {string} w */
  const plusOf = (v, w) => (v ? `${v > 0 ? '+' : '−'} ${Math.abs(v)} ${w}` : '');
  /** Из чего сложились хиты уровня: «4 + 2 от Телосложения + 1 от умений»; Телосложение выросло — «+ 7 за прошлые уровни». */
  function hpParts() {
    const p = L.hpParts(hero(), dr);
    return p ? [String(p.got), plusOf(p.con, 'от Телосложения'), plusOf(p.past, 'за прошлые уровни'), plusOf(p.more, p.more < 0 ? 'из-за истощения' : 'от умений')].filter(Boolean).join(' ') : '';
  }
  function hpDock() {
    const q = hpQ();
    const g = L.diff(hero(), dr);
    if (!g) return;
    const die = q.die || 0;
    const mean = q.options.find((o) => o.id === 'avg')?.v || 0;
    const only = !!hero().house?.rules?.hp_avg;
    const con = L.hpParts(hero(), dr)?.con ?? 0;
    const maxOf = (/** @type {any} */ v) => L.after(hero(), L.answer(hero(), { ...dr, roll: null }, 'hp', v))?.hp.max ?? 0;
    const line = el('div', 'lv-hp');
    const heart = withArt(lineIcon('', 'lv-hp-i'), 'ic-on-g-hp'); // то же сердце, что в наложении рук
    heart.innerHTML = HEART;
    line.append(heart, el('span', 'lv-hp-n', 'Хиты'));
    const v = stepNum(String(g.hp.from), dr.hp === null ? '?' : String(g.hp.to));
    v.classList.add('lv-num');
    line.append(v);
    if (dr.hp !== null) line.append(el('span', 'lv-hp-w lv-num', hpParts()));
    else line.append(el('span', 'lv-hp-w', [`к${die}`, plusOf(con, 'от Телосложения')].filter(Boolean).join(' ')));
    dock.append(line);
    if (only) { dock.append(sayCard({ hint: 'Мастер велел брать среднее. Это правило можно выключить в «Пути героя»: нажмите на имя героя.' })); return; }

    const two = tray('lv.hp');
    two.classList.add('lv-two');
    const own = !!dr.own && typeof dr.hp === 'number';
    const byDie = typeof dr.hp === 'number';
    // среднее после броска — только если мастер разрешил: спрашиваем вторым нажатием
    const avg = tileEl(tileOf(ctx, { kind: 'opt', id: 'avg', n: `Среднее: ${mean}`, gist: sure === 'avg' ? 'мастер разрешил? ещё раз' : `станет ${maxOf('avg')}` }), () => {
      if (dr.roll && dr.hp === dr.roll && sure !== 'avg') { sure = 'avg'; drawDock(); return; }
      sure = '';
      put('hp', 'avg');
      drawHead();
      drawDock();
    });
    setPicked(avg, dr.hp === 'avg');
    const roll = tileEl(tileOf(ctx, own ? { kind: 'opt', id: 'roll', n: `За столом: ${dr.hp}`, gist: `станет ${g.hp.to}` }
      : dr.roll ? { kind: 'opt', id: 'roll', n: `Выпало: ${dr.roll}`, gist: `станет ${maxOf(dr.roll)}` }
        : { kind: 'opt', id: 'roll', n: `Бросить к${die}`, gist: `станет от ${maxOf(1)} до ${maxOf(die)}` }), () => {
      sure = '';
      if (own) { tableSheet(die); return; }
      if (dr.roll) { put('hp', 'roll'); drawHead(); drawDock(); return; }
      // кубик летит в окне бросков; итог приходит с листом (refresh), отменили бросок — хиты снова не выбраны
      const r = ctx.play({ t: 'level.roll', cls: dr.cls, ...(redo ? { redo: true } : {}) }, () => ctx.redraw());
      if (!r.no) ctx.redraw();
    });
    setPicked(roll, byDie);
    if (dr.roll || own) roll.classList.add('lv-num');
    two.append(avg, el('span', 'lv-or', 'или'), roll);
    dock.append(two);
    fitTiles(two);
    settle(two);
    if (!dr.roll) {
      dock.append(linkBtn(own ? 'Исправить число' : `Бросили настоящий к${die}? Впишите число`, () => tableSheet(die), 'lv-link is-quiet lv-table'));
    }
  }
  /** Кость бросили за столом: какое число выпало. @param {number} die */
  function tableSheet(die) {
    ctx.drawer.show({
      title: `Что выпало на к${die}?`, sub: 'бросок за столом',
      body: (/** @type {HTMLElement} */ x) => {
        const grid = el('div', 'lv-nums');
        for (let i = 1; i <= die; i++) {
          const b = numTile({ n: '', v: String(i) }, () => { put('hp', i); ctx.drawer.hide(); drawHead(); drawDock(); }, 'lv-n');
          setPicked(b, dr.hp === i);
          grid.append(b);
        }
        grid.dataset.stay = '';
        x.append(grid);
      },
    });
  }

  // ——— замены на взятом уровне ———
  /** Отличается ли ответ от того, что уже записано. */
  const fresh = () => !!past && JSON.stringify(past.finish(dr).entry) !== JSON.stringify(past.entry);
  function trade() {
    if (!past) return;
    if (!fresh()) { close(); return; }
    const { entry, problems } = past.finish(dr);
    const r = problems.length ? null : ctx.play({ t: 'level.swap', at: lvl, entry });
    if (!r || r.no) { drawDock(`${problems[0] || r?.no?.n}.`); nudge(dock); return; }
    close();
  }

  // ——— взять ———
  function finish() {
    if (!allowed()) return;
    const { entry, problems } = L.finish(hero(), dr);
    if (problems.length) {
      const s = steps.find((x) => problems[0].startsWith(x.title));
      if (s && s.id !== at) go(s.id);
      drawDock(problems[0] + '.');
      nudge(dock);
      return;
    }
    const g = L.diff(hero(), dr), before = sheetNow();
    const r = ctx.play({ t: redo ? 'level.redo' : 'level.up', entry });
    if (r.no) { drawDock(r.no.code === 'invalid' ? 'Ответы не сходятся с правилами. Нажмите «Выбрать всё заново».' : r.no.n); nudge(dock); return; }
    busy = true;
    open = false;
    if (raise) {
      const last = lvl >= raise.aim;
      ctx.redraw();
      takeNext({ layer, win, head, last, done: () => {
        busy = false;
        if (last) { raise.onDone(); return; }
        begin();
        open = true;
        render(1);
      } });
      return;
    }
    if (redo) { write(lvl, null); redo = null; }
    const plusNow = () => /** @type {HTMLElement | null} */ (app.querySelector('.lv-plus'));
    ctx.redraw();
    takeFx({
      app, layer, win, head, lvl,
      plus: plusNow,
      grew: g ? keysOf(g) : [],
      done: () => { busy = false; layer.hidden = true; layer.classList.remove('is-open'); from = null; headKey = ''; firstDay(before); },
    });
  }
  /**
   * Класс, который готовит заклинания на день, пришёл только что: сразу выбрать, что готово сегодня, как при создании.
   * Без этого взятое в книгу не видно ни на «Бое», ни в шторке (2027-01-02). Закрыли, не выбрав, — зовёт «Заклинания» справа.
   * @param {any} was лист до уровня
   */
  function firstDay(was) {
    const had = new Set((was.spellcasting || []).filter((/** @type {any} */ x) => x.prep).map((/** @type {any} */ x) => x.cls));
    const sc = ctx.sheet.spellcasting.find((/** @type {any} */ x) => x.prep && !had.has(x.cls));
    if (sc && ctx.hero.state?.prepOpen && needsPrep(ctx.hero, ctx.rules)) prepSheet(ctx, { cls: sc.cls, done: (r) => { ctx.redraw(); if (!r.no) ctx.drawer.hide(); } });
  }
  /** Какие ячейки «Персонажа» выросли. @param {any} g */
  const keysOf = (g) => gainCells(ctx.rules, g, { scores: true }).map((c) => c.k);

  // ——— открыть и закрыть ———
  /** @param {HTMLElement | null} [src] знак, от которого раскрыться @param {number} [n] взятый уровень, на котором меняют выбранное @param {string} [cls] чей уровень берут: '' — спросить @param {boolean} [again] последний взятый уровень отдают другому классу */
  function show(src = null, n = 0, cls, again = false) {
    if (open || busy) return;
    past = n ? L.past(ctx.hero, n) : null;
    redo = again && ctx.hero.build.lv.length > 1 ? lowered() : null;
    // черновик того же уровня, что остался с прошлого раза, старше взятого; начатую смену класса продолжают
    if (redo && !saved()?.redo) undone();
    if (!past && hero().build.lv.length >= 20) { ctx.grow(); return; }
    card = !!src?.closest('.drawer-layer');
    ctx.drawer.hide();
    begin();
    if (!past && cls !== undefined) {
      askCls = true;
      if (cls && fits(cls)) turnTo(cls); else steps = stepsNow();
      at = 'class';
      look = wish || null;
    }
    open = true;
    from = src;
    layer.hidden = false;
    render();
    body.scrollTop = 0;
    openFx({ layer, win, from: src, still: still() });
    layer.classList.add('is-open');
  }
  /** Черновик уровня этого класса. Герой создаётся: хиты считают так же, как на прошлом уровне, «Среднее» выбирают один раз. @param {string} cls @param {any} [seed] */
  function draft(cls, seed) {
    const lv = hero().build.lv, d = L.start(hero(), cls, seed);
    return raise && d.hp === null && lv.length > 1 && lv[lv.length - 1].hp === 'avg' ? L.answer(hero(), d, 'hp', 'avg') : d;
  }
  /** Черновик следующего уровня: начатый раньше или новый. */
  function begin() {
    lvl = need();
    win.setAttribute('aria-label', past ? `Замены на ${lvl} уровне` : `${lvl} уровень`);
    wish = '';
    if (past) {
      askCls = false;
      dr = past.start();
      at = 'end';
      steps = stepsNow();
      sure = headKey = '';
      look = null;
      byFeat = false;
      return;
    }
    const own = Object.keys(sheetNow().levels || {});
    const begun = saved(), was = begun && fits(begun.dr.cls) ? begun : null;
    // уровень отменили, а второй класс за столом берут: отменяют часто ради него, поэтому «чей» спрашивают снова
    askCls = own.length > 1 || !!was?.cls || !!(begun && !was) || !!(!raise && begun?.back && optOn(hero().house, 'multi'));
    const last = hero().build.lv[hero().build.lv.length - 1]?.cls;
    kept.clear();
    dr = draft(was?.dr.cls || last || own[0], was?.dr);
    // хотели класс, которого было нельзя: с тех пор разрешили — он и стоит, нет — спросят снова
    if (begun && !was) wish = begun.dr.cls;
    else if (was?.wish && fits(was.wish)) { turnTo(was.wish); was.at = 'class'; }
    else if (was?.wish && ctx.rules.classes.has(was.wish)) wish = was.wish;
    steps = stepsNow();
    at = was?.at && !(was.back && askCls) && (was.at.startsWith('swap:') || steps.some((s) => s.id === was.at)) ? was.at : askCls ? 'class' : 'new';
    // уровень уже выбирали (вернулись к нему или поменяли ответ в создании): сразу его итог
    if (raise && was && ready() && !at.startsWith('swap:')) at = home();
    sure = '';
    headKey = '';
    const s = now();
    look = s.kind === 'class' ? wish || null : answerOf(s)[0] || null;
    byFeat = s.kind === 'asi' && !!s.q?.value?.feat;
    // начатый класс больше не годится: лист спрашивает заново и говорит о нём, а ответы ждут, если его снова откроют
    if (begun && !was) kept.set(begun.dr.cls, begun.dr);
  }
  /** Можно ли ещё взять уровень этого класса: мастер мог передумать, а характеристики упасть. @param {string} cls */
  const fits = (cls) => L.classes(hero()).some((o) => o.id === cls && takes(o));
  /** Взять можно: по книге или по слову мастера. @param {Option} o */
  const takes = (o) => o.ok || o.gm === 'may';
  /** Уровни подряд, «Назад» с первого шага: прошлый уровень снова не взят и стоит на своём итоге; раньше второго — создание. */
  function prev() {
    if (!raise || busy) return;
    if (lvl <= 2) { save(); raise.onBack(); return; }
    open = false;
    ctx.play({ t: 'level.down' });
    ctx.redraw();
    begin();
    open = true;
    render(-1);
  }
  function close() {
    if (!open || busy || raise) return;
    save();
    past = null;
    redo = null;
    open = false;
    ctx.drawer.hide();
    layer.classList.remove('is-open');
    ctx.redraw(); // подпись знака: «продолжить»
    const to = (card && backToPath()) || (from?.isConnected ? from : /** @type {HTMLElement | null} */ (app.querySelector('.lv-plus') || app.querySelector('.hero-top .who-lvl b')));
    layer.classList.toggle('is-lift', card); // поверх карточки, пока стягивается в неё
    shutFx({ layer, win, to, still: still(), done: () => { if (!open) { layer.hidden = true; from = null; } layer.classList.remove('is-lift'); } });
  }
  /**
   * Из любого окна возвращаются туда, откуда пришли: «Путь героя» встаёт на место под окном, и окно стягивается в ту же
   * кнопку, из которой выросло. @returns {HTMLElement | null}
   */
  function backToPath() {
    const who = app.querySelector('.hero-top .who');
    if (who) anchorNext(who);
    ctx.grow({ now: true }); // под окном её не видно: сразу на место, чтобы кнопка стояла там, куда окно придёт
    const b = /** @type {HTMLElement | null} */ (app.querySelector('.drawer .lv-go'));
    const sign = /** @type {HTMLElement | null} */ (b?.querySelector('.lv-m') || null);
    return sign?.getBoundingClientRect().width ? sign : b;
  }

  /** Лист перерисовался: кость брошена или бросок отменён, мастер сменил правило, уровень отменили. */
  function refresh() {
    if (!open) return;
    if (past) {
      // правило включили прямо здесь: герой новый, ответы прежние
      if (!ctx.hero.build.lv[lvl - 1]) { open = false; layer.hidden = true; past = null; return; }
      past = L.past(ctx.hero, lvl);
    }
    if (need() !== lvl) { open = false; layer.hidden = true; return; }
    if (!past && !fits(dr.cls)) { save(); begin(); render(); return; }
    dr = L.start(hero(), dr.cls, dr);
    steps = stepsNow();
    save();
    render();
  }

  return { open: show, close, refresh, undone, begun: () => answered(saved()), get isOpen() { return open || busy; } };
}

/** Черновики уровней из памяти устройства: номер уровня → черновик. До 2026-12-27 помнился один. @param {string | null | undefined} text @returns {Record<string, any>} */
function drafts(text) {
  try {
    const v = JSON.parse(text || 'null');
    return v?.by && typeof v.by === 'object' ? v.by : v?.lvl ? { [v.lvl]: v } : {};
  } catch { return {}; }
}
/**
 * Начатый и не законченный следующий уровень героя: черновик из памяти устройства, а нет его — выборы отменённого уровня.
 * @param {string | null | undefined} text @param {any} hero @param {any} rules
 * @returns {{lvl: number, dr: LevelDraft, at: string, cls?: boolean, wish?: string, back?: boolean, redo?: boolean} | null} wish — класс, который хотели, а было нельзя; back — это выборы отменённого уровня; redo — начали отдавать взятый уровень другому классу
 */
function readBegun(text, hero, rules) {
  const lvl = hero.build.lv.length + 1;
  const back = asideEntry(hero, lvl);
  const v = drafts(text)[lvl] || (back && { dr: back, at: 'new', back: true });
  return v?.dr?.cls && rules.classes.has(v.dr.cls) ? { ...v, lvl } : null;
}
/** Есть ли что продолжать: хоть один ответ уже дан. @param {ReturnType<typeof readBegun>} s */
const answered = (s) => !!s && (s.dr.hp !== null || !!s.dr.sub || Object.keys(s.dr.picks || {}).length > 0);
/** То же без окна: его строят при первом нажатии, а подпись знака нужна сразу. @param {Storage | null | undefined} kv @param {string | undefined} id @param {any} hero @param {any} rules */
export function levelBegun(kv, id, hero, rules) {
  try { return !!id && !!kv && answered(readBegun(kv.getItem(KEY.grow(id)), hero, rules)); } catch { return false; }
}

/** Просят без движения. */
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
