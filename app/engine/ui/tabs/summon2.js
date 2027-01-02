// Вкладка «Призванные» — БОЕВОЙ ЛИСТ СУЩЕСТВА (Алексей 2026-12-23: «там должна быть шапка призванного существа… не окно,
// а лист, боевой лист вот этого существа»). Окна и шаги атаки — tabs/summon.js.
//
// ЗАМЫСЕЛ. Открыл вкладку — и держишь в руках лист зверя, а не свой. Тот же порядок, что на «Бое» у героя, поэтому
// учиться заново нечему:
//   ШАПКА      — общая деталь листа (top.js sheetTop), но описывает она существо: знак, имя, кто это и скорости, щит
//                КД, хиты сердцем (у зверя сердце со следом лапы). Единственное исключение из «шапка героя везде»;
//   РЯД ПОД НЕЙ — слева «Отозвать существо» (всегда на виду, на месте «Общих действий»), посередине «Начать бой» или
//                монета хода, справа хозяин: его хиты и раунд, нажал — «Ранили» и «Вылечили» хозяина;
//   ЗАКЛАДКИ   — кто рядом, по одной на вид («Волк ×8»), с общей полосой хитов; там же «+ Призвать» (вид один —
//                закладок нет, «+ Призвать» в строке «что сейчас»). Одинаковых зверей переключает ряд мест стаи: номер,
//                хиты, полоса. Сходивший погашен;
//   ЧТО СЕЙЧАС — одна строка: ждёт ли приказа, чей ход, верхом ли; рядом кнопка того, что можно сделать, и её цена;
//   ПОЛЯ       — действие, бонусное, реакция: те же рамки с монетой, что на «Бое», но монеты ЕГО (потратил он, а не вы);
//   ПАССИВНЫЕ  — то, что работает само: пунктир, целиком словами; тесно — имена плитками, текст по нажатию;
//   НИЗ        — «Броски», «Состояния», «О существе».
// ВСЁ О ПРИЗЫВЕ ЖИВЁТ ТОЛЬКО ЗДЕСЬ (Алексей 2026-12-23): на остальных листах от призыва остаётся лишь то, что потратил
// сам герой (ячейка, запас, действие) и концентрация. Касание фамильяра — плитка «Передать касание» на его листе, а не
// переключатель в каждом заклинании героя.
// Нажатие на плитку сначала описывает дело, бросок — кнопкой в карточке, дальше всё идёт в окне применения.
// Ничего не движется само. Стили: engine/ui/summon2.css. Знаки существ: engine/ui/being-signs.js.
// Проверка: tests/ui/summon2.test.js.

import { CONDITIONS, CREATURE_TYPES } from '../../format/dict.js';
import { summonPlaces } from '../../core/places.js';
import { castWays } from '../../core/gather.js';
import { sumFree } from '../../core/summons.js';
import { leftOf } from '../res.js';
import { el, btn, useBtn, say, picBox } from './parts.js';
import { dice } from './bag.js';
import { heroTop, sheetTop } from './top.js';
import { costSign, costOpen, COST_WORDS, useMark, inWin, coin, turnKey, hpSheet, spellSheet, atkSheet } from './fight.js';
import { actsOf } from '../drawer.js';
import { formNow, multiCap } from '../form.js';
import { tile, actTile, tileEl } from '../tile.js';
import { deedBtn, softBtn, addBtn, condTile } from '../kit.js';
import { markPlace, wholeWords } from '../place.js';
import { beingGlyph } from '../being-signs.js';
import { signed } from '../words.js';
import {
  sumList, leftWord, rollPart, infoPart, loosePart, sumSheet, sumPlay, atkStart, useNow, justNumber, useNote, abWord, callSheet, dmgLine, SUM_BASIC, speedList,
} from './summon.js';
import { recallSheet } from './recall.js';
import { footBtn, footRow, soft, statesBtn } from '../foot.js';
import { onName } from '../desc.js';
import { lineIcon } from '../icons.js';
import { barPlate, factBox } from '../nums.js';
import { settle, pickList } from '../picks.js';

import { partHead } from '../heads.js';
import { echoFields, echoHit, echoSay, isEcho } from './echo.js';
import { callDrake, drakeHero, drakeSub, essence, isDrake, nameSheet } from './drake.js';
import { isCannon } from '../own.js';
import { CANNON } from '../../core/artificer.js';
import { cannonFields, gunMine, gunNow, gunShot } from './cannon.js';
import { edgeMelt } from '../melt.js';
import { textsOf } from '../texts.js';
import { basicAct } from '../../format/basic.js';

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

/** Фамильяр без права атаковать: его атак на листе нет. @param {any} s */
const mute = (s) => s.kind === 'familiar' && !s.chain && !s.invest;

/** Всё, что он может сделать сам: атаки (фамильяр без права атаковать их не показывает) и действия. @param {any} s */
export function doings(s) {
  return [...(mute(s) ? [] : s.attacks || []), ...(s.acts || [])];
}

/** Какой частью своего хода он это делает: атака фамильяра Договора цепи — реакцией. @param {any} s @param {any} a */
export const costOf = (s, a) => (a.with !== undefined && s.kind === 'familiar' && (s.atkOk ? s.atkOk === 'react' : !s.invest) ? 'reaction' : a.cost ?? 'action');

/** Его ход идёт, а действие уже потрачено до конца. @param {any} ctx @param {any} s */
function acted(ctx, s) {
  if (!inFight(ctx) || !s.on || !s.used?.action) return false;
  return !doings(s).some((a) => (a.cost ?? 'action') === 'action' && sumFree(s, a, { fight: true }));
}

/** Ждёт приказа прямо сейчас: ваш ход, приказ нужен и не отдан. @param {any} ctx @param {any} s */
const waits = (ctx, s) => !!ctx.hero.state?.turn?.me && s.order !== 'none' && !s.ordered && !s.loose && !s.away;

/**
 * Шапка вкладки: само существо. Никого нет — шапка героя, как везде.
 * @param {any} ctx @param {{help?: () => void}} o
 */
export function summonHead(ctx, o) {
  const list = sumList(ctx);
  if (!list.length) return heroTop(ctx, o);
  const x = current(ctx, list);
  const s = x.s;
  const pic = picBox(sign(s, 'sm2-face'), ' sm2-pic');
  if (s.away) pic.classList.add('is-away');
  if (isDrake(s)) pic.dataset.ess = essence(ctx, s) || '';
  const beast = ctx.rules.creatures.get(s.id)?.type === 'beast';
  // «Дух аберрации (многоглазый) 2»: уточнение уходит в строку ниже, иначе имя мельчает
  const m = /^(.*?) \(([^)]*)\)( \d+)?$/.exec(x.name);
  return sheetTop(ctx, {
    // имя не нажимается: «О существе» стоит внизу листа, второй вход в то же окно был бы лишней кнопкой; имя дрейка
    // даёт игрок, поэтому оно нажимается
    cls: 'sm2-head', ...(isDrake(s) ? { onName: () => nameSheet(ctx), say: `${x.name}: дать имя` } : {}), pic, n: m ? m[1] + (m[3] || '') : x.name,
    sub: s.missing ? '' : isCannon(s) ? 'Мистическая пушка · скорость 15' : isDrake(s) ? drakeSub(ctx, s, speedWords(s)) : cap([m?.[2] || '', kindWord(ctx, s).toLowerCase(), speedWords(s)].filter(Boolean).join(' · ')),
    ac: s.noHarm || s.missing ? null : s.ac, onAc: () => acCard(ctx, x),
    hp: s.noHarm || s.missing ? null : {
      cur: s.hp.cur, max: s.hp.max, temp: s.hp.temp, seal: beast ? 'beast' : '', zero: s.hp.cur <= 0,
      say: `${x.name}: хиты ${s.hp.cur} из ${s.hp.max}. Ранили или вылечили`, onTap: () => (isEcho(s) ? echoHit(ctx, x) : sumSheet(ctx, s.uid, { mode: 'hp' })),
    },
    noHp: s.missing ? '' : 'Ранить нельзя',
    help: () => o.help?.(),
  });
}

/** Кто это одним словом. @param {any} ctx @param {any} s */
function kindWord(ctx, s) {
  const own = { familiar: 'Фамильяр', steed: 'Скакун', companion: 'Спутник' }[/** @type {'familiar'} */ (s.kind)];
  if (own) return own;
  if (s.made) return ctx.rules.spells.has(s.via) ? 'Создание заклинания' : 'Создание умения';
  return CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (s.type)] || '';
}

/** Окно щита: что значит число (из чего оно сложено, у существа решать нечего). @param {any} ctx @param {Being} x */
function acCard(ctx, x) {
  ctx.drawer.show({
    title: `Класс доспеха ${x.s.ac}`, sub: x.name,
    body: (box) => {
      if (x.s.acNote) say(box, `Откуда: ${x.s.acNote}.`);
      say(box, `По нему попадают, если бросок атаки ${x.s.ac} или больше. Назовите это число мастеру, когда атакуют его, а не вас.`);
    },
  });
}

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountSummon2(pane, ctx) {
  const box = el('div', 'fight summon ft-new sm2');
  pane.append(box);
  const main = el('div', 'ft-main');
  const mid = el('div', 'ft-side ft-fields sm2-mid');
  box.append(main, mid);
  const list = sumList(ctx);
  const call = callBtn(ctx);
  if (!list.length) {
    const drake = drakeHero(ctx) ? callDrake(ctx, true) : null;
    if (drake) { mid.append(drake); return; }
    mid.append(el('p', 'ft-empty', 'Рядом никого нет. Призвать можно заклинанием или умением.'));
    if (call) main.append(rosterRow([], call));
    return;
  }
  const x = current(ctx, list);
  const s = x.s;
  box.dataset.uid = s.uid;
  const groups = groupsOf(list);
  const mates = list.filter((y) => y.s.id === s.id);

  main.append(topRow(ctx, x));
  // «+ Призвать» — в конце ряда, пока там есть место (две закладки); иначе в строке «что сейчас»
  const inRow = groups.length === 2;
  if (groups.length > 1) main.append(rosterRow(tabsOf(ctx, groups, s.id, TABS_MAX), inRow ? call : null));
  if (mates.length > 1) main.append(packRow(ctx, mates, s.uid));
  if (s.missing) { mid.append(el('p', 'drawer-text', 'Этого существа нет в правилах приложения. Его можно только отозвать.')); return; }
  // один вид рядом — закладка повторяла бы шапку: ряда нет
  main.append(nowStrip(ctx, x, list, inRow ? null : call));
  mid.append(...fieldsOf(ctx, x));
  box.append(beingFoot(ctx, x));

  for (const grid of /** @type {NodeListOf<HTMLElement>} */ (mid.querySelectorAll('.ft-grid'))) requestAnimationFrame(() => wholeWords(grid));
  // не вошло — листается середина, а шапка, «Отозвать» и низ стоят; край тает, пока есть что ниже
  const more = edgeMelt(mid);
  const fit = () => {
    if (!mid.isConnected) return;
    // после броска или урона лист рисуется заново: середина остаётся там, где её оставили (у того же существа)
    if (ctx.ui.sumTopOf === s.id && ctx.ui.sumTop) mid.scrollTop = ctx.ui.sumTop; else ctx.ui.sumTop = 0;
    ctx.ui.sumTopOf = s.id;
    mid.dataset.fit = '1';
    more();
  };
  fit();
  mid.addEventListener('scroll', () => { ctx.ui.sumTop = mid.scrollTop; }, { passive: true });
  requestAnimationFrame(fit);
  document.fonts?.ready.then(() => requestAnimationFrame(() => {
    if (!mid.isConnected) return;
    for (const grid of /** @type {NodeListOf<HTMLElement>} */ (mid.querySelectorAll('.ft-grid'))) wholeWords(grid);
    fit();
  }));
}

// ——— ряд под шапкой: отозвать, ход, хозяин ———

/** @param {any} ctx @param {Being} x */
function topRow(ctx, x) {
  const row = el('div', 'ft-top3 sm2-top');
  const back = footBtn('ft-basic sm2-recall', lineIcon('recall'), 'Отозвать существо', () => recallSheet(ctx, x.s.uid));
  row.append(back, turnKey(ctx), ownerChip(ctx));
  return row;
}

/** Хозяин: лицо и его хиты. Единственное место вкладки, где речь о герое. @param {any} ctx */
function ownerChip(ctx) {
  const hp = formNow(ctx)?.hp || ctx.sheet.hp;
  const b = barPlate({ n: 'Ваши хиты', v: `${hp.cur}`, of: `${hp.max}`, part: hp.max ? hp.cur / hp.max : 0, hp: true }, () => hpSheet(ctx, hp.cur > 0 ? 'hurt' : 'death'), 'sm2-me');
  b.setAttribute('aria-label', `Вы: хиты ${hp.cur} из ${hp.max}. Ранили или вылечили вас`);
  return b;
}

// ——— поля: действие, бонусное, реакция, особенности ———

/** Слова монет существа. @type {Record<string, string>} */
const COIN_WORDS = { action: 'Действие', bonus: 'Бонусное действие', reaction: 'Реакция' };

/**
 * Поле одной части ЕГО хода: рамка и монета те же, что на «Бое». Монета перевёрнута — он это потратил.
 * @param {any} ctx @param {Being} x @param {'action'|'bonus'|'reaction'} k @param {HTMLElement[]} tiles @param {boolean} [solo]
 */
function costField(ctx, x, k, tiles, solo) {
  const s = x.s;
  const field = el('section', `ft-field is-${k}`);
  field.dataset.field = k;
  // у эха своего хода нет: монеты показывают ход героя
  const back = isEcho(s) ? !costOpen(ctx, k) : inFight(ctx) && (k === 'action' ? acted(ctx, s) : !!s.used?.[k]);
  const all = ctx.ui.sumCoins || (ctx.ui.sumCoins = {});
  const c = coin(all[s.uid] || (all[s.uid] = {}), k, back, () => coinCard(ctx, x, k, back), costSign(k), costSign(k));
  c.classList.add('ft-fcoin');
  c.setAttribute('aria-label', `${COIN_WORDS[k]} существа: ${back ? 'потрачено' : 'есть'}`);
  field.append(c);
  if (tiles.length) {
    const grid = markPlace(el('div', 'ft-grid sm2-acts' + (solo ? ' is-solo' : '')), `sum.${k}`);
    grid.append(...tiles);
    field.append(grid);
  } else if (k !== 'action') {
    field.classList.add('is-empty');
    field.append(el('p', 'ft-empty', k === 'bonus' ? 'Бонусных действий нет' : 'Реакций нет'));
  }
  return field;
}

/** Что такое монета на его листе. @param {any} ctx @param {Being} x @param {string} k @param {boolean} back */
function coinCard(ctx, x, k, back) {
  /** @type {Record<string, string>} */
  const T = {
    action: 'Одно действие в его ход: атака, умение или общее действие.',
    bonus: 'Одно бонусное действие в его ход, только если оно у него есть.',
    reaction: 'Одна реакция до начала его следующего хода: ответить на чужое действие.',
  };
  ctx.drawer.show({
    title: COIN_WORDS[k], sub: x.name,
    body: (box) => {
      if (isEcho(x.s)) { say(box, `Это ваша часть хода: своей у эха нет. ${back ? 'Уже потрачена.' : 'Ещё не потрачена.'}`); return; }
      say(box, `${T[k]} Это его часть хода, вашу она не тратит.`);
      say(box, back ? 'Уже потрачено. Вернётся в начале его следующего хода.' : 'Не потрачено.');
    },
  });
}

/** Все поля листа. @param {any} ctx @param {Being} x @returns {HTMLElement[]} */
function fieldsOf(ctx, x) {
  const s = x.s;
  // пушка, поставленная не своим умением (призвал кто-то ещё), остаётся обычным листом существа
  if (gunMine(ctx, s)) return cannonFields(ctx, s);
  if (isEcho(s)) return echoFields(ctx, x, { costField, traitField });
  /** @type {Record<string, HTMLElement[]>} */
  const by = { action: [], bonus: [], reaction: [], auto: [] };
  for (const a of doings(s)) {
    const cost = costOf(s, a);
    (by[cost] || by.action).push(tile(ctx, { kind: 'sum', s, a: { ...a, cost } }, () => doSheet(ctx, s.uid, a.with ?? a.id)));
  }
  const hits = oppAttacks(s);
  if (hits.length) by.reaction.push(noteTile(ctx, x, 'Провоцированная атака', 'враг уходит от него', { ...hits[0], cost: 'reaction' }, () => oppSheet(ctx, s.uid)));
  if (s.kind === 'familiar' && touchSpells(ctx).length) {
    by.reaction.push(noteTile(ctx, x, 'Передать касание', 'ваше заклинание', { id: 'touch', cost: 'reaction' }, () => touchSheet(ctx, s.uid)));
  }
  /** @type {HTMLElement[]} */
  const out = [];
  // создание заклинания без хитов (Божественное оружие, Страж веры) и эхо сами не уклоняются и не помогают: общих
  // действий у них нет, а пустые поля ничего не говорят — стоит только то, что есть
  const thing = s.noHarm || s.noCheck;
  if (by.action.length || !thing) {
    const f = costField(ctx, x, 'action', by.action);
    const cap = multiCap(s.multis?.map((/** @type {any} */ m) => m.list), multiName(s), s.multis?.map((/** @type {any} */ m) => m.note));
    if (cap) f.insertBefore(cap, f.querySelector('.ft-grid'));
    if (!thing) f.append(basicRow(ctx, x));
    out.push(f);
  }
  if (thing) {
    for (const k of /** @type {('bonus'|'reaction')[]} */ (['bonus', 'reaction'])) if (by[k].length) out.push(costField(ctx, x, k, by[k]));
  } else {
    const shared = by.bonus.length <= 1 && by.reaction.length <= 1;
    const pair = el('div', 'ft-pair' + (shared ? ' is-shared' : ''));
    pair.append(costField(ctx, x, 'bonus', by.bonus, shared), costField(ctx, x, 'reaction', by.reaction, shared));
    out.push(pair);
  }
  if (by.auto.length || s.traits?.length) out.push(traitField(ctx, x, by.auto));
  return out;
}

/** Плитка дела со своей подписью (провоцированная атака, касание): вид общий. @param {any} ctx @param {Being} x @param {string} n @param {string} gist @param {any} a @param {() => void} go */
function noteTile(ctx, x, n, gist, a, go) {
  return tile(ctx, { kind: 'sum', s: x.s, a: { ...a, n }, gist }, go);
}

/** Чем он ударит уходящего врага: атаки вблизи. Фамильяр не атакует, под седлом ходит ваш ход. @param {any} s @returns {any[]} */
export const oppAttacks = (s) => (s.noHarm || s.noCheck || s.kind === 'familiar' || s.ride ? [] : (s.attacks || []).filter((/** @type {any} */ a) => a.range === 'melee' && !a.recharge && (a.cost ?? 'action') === 'action'));

/** Особенности: работают сами, поэтому пунктиром. @param {any} ctx @param {Being} x @param {HTMLElement[]} auto */
function traitField(ctx, x, auto) {
  const f = el('section', 'ft-cls sm2-traits');
  f.dataset.field = 'traits';
  const mark = el('span', 'ft-cls-mark');
  mark.append(sign(x.s, 'ft-fan'));
  const head = el('div', 'ft-cls-h');
  head.append(partHead('Пассивные способности', { s: true }));
  f.append(mark, head);
  if (auto.length) {
    const g = markPlace(el('div', 'ft-grid sm2-acts'), 'sum.auto');
    g.append(...auto);
    f.append(g);
  }
  const list = markPlace(el('div', 'ft-grid sm2-acts is-roomy'), 'sum.trait');
  for (const t of x.s.traits || []) list.append(traitTile(ctx, x, t));
  if (list.children.length) f.append(settle(list));
  return f;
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

/** Ряд закладок и «+ Призвать» в конце. @param {HTMLElement[]} tabs @param {HTMLElement | null} call */
function rosterRow(tabs, call) {
  const row = el('div', 'sm2-tabs');
  if (tabs.length) {
    const l = el('div', 'sm2-tabl');
    l.setAttribute('role', 'tablist');
    l.append(...tabs);
    row.append(l);
  }
  if (call) row.append(call);
  return row;
}

/** Закладки: по одной на вид существа. @param {any} ctx @param {Being[][]} groups @param {string} id @param {number} max @returns {HTMLElement[]} */
function tabsOf(ctx, groups, id, max) {
  // открытая закладка всегда видна, даже если она за «ещё»
  let show = groups;
  if (groups.length > max) {
    show = groups.slice(0, max - 1);
    const on = groups.find((g) => g[0].s.id === id);
    if (on && !show.includes(on)) show[show.length - 1] = on;
  }
  const out = show.map((g) => tabOf(ctx, g, g[0].s.id === id));
  if (show.length < groups.length) {
    const m = btn('sm2-tab sm2-more', () => allSheet(ctx, groups));
    m.append(el('span', 'sm2-tab-n', `ещё ${groups.length - show.length} ›`));
    out.push(m);
  }
  return out;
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
  const done = gunMine(ctx, s) ? gunShot(ctx, s) : acted(ctx, s);
  b.setAttribute('aria-label', `${x.name}${s.noHarm ? '' : `: хиты ${s.hp.cur} из ${s.hp.max}`}${done ? ', уже сходил' : ''}${s.cond?.length ? `, ${condWords(s)}` : ''}`);
  const t = el('span', 'sm2-one-t');
  t.append(el('small', '', isCannon(s) ? x.name : x.name.replace(/^.* /, '')));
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
const condWords = (s) => s.cond.map((/** @type {string} */ k) => condName(k).toLowerCase()).join(', ');
/** @param {string} k */
const condName = (k) => CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k;

/** «скорость 30, полёт 60, парит». @param {any} s */
const speedWords = (s) => {
  const l = speedList(s).filter((v) => v !== '0');
  if (!l.length) return '';
  // по земле не ходит (акула, квиппер): «плавание 40», а не «скорость плавание 40»
  return `${/^\d/.test(l[0]) ? 'скорость ' : ''}${l.join(', ')}${s.speed.hover ? ', парит' : ''}`;
};

/**
 * Кнопка строки «что сейчас»: дело одним нажатием, цена хода знаком. Отказ ядра («что сделать») встаёт под строкой.
 * @typedef {{label: string, cmd: any, cost?: string|null, soft?: boolean, note?: string, go?: () => void, off?: boolean}} NowBtn
 */

/**
 * Что с ним сейчас и что можно сделать (приказ, его ход, верхом). Одна строка слов: главное, а не всё подряд.
 * @param {any} ctx @param {Being} x @param {Being[]} list @returns {{text: string, ask?: boolean, btns: NowBtn[]}}
 */
function nowOf(ctx, x, list) {
  const s = x.s;
  const uid = s.uid;
  const fight = inFight(ctx);
  const me = !!ctx.hero.state?.turn?.me;
  /** @type {NowBtn[]} */
  const btns = [];
  if (isEcho(s)) return { text: echoSay(ctx), btns };
  if (gunMine(ctx, s)) return { text: gunNow(ctx, s), btns };
  if (s.away) return { text: 'Спрятан в другом месте: его не видно и не ранить. Вернётся рядом с вами.', btns: [{ label: 'Позвать обратно', cost: fight ? 'action' : null, cmd: { t: 'summon.away', uid, off: true } }] };
  if (s.free) return { text: `Вне контроля, пробудет ещё ${leftWord(s.left)}. Что он делает, решает мастер.`, btns };
  if (s.wild) return { text: 'Власть кончилась: он больше не слушается. Что он делает, решает мастер.', btns };
  if (s.loose) return { text: 'Вне контроля: приказов не слушается. Что он делает, решает мастер.', btns };
  // фамильяр: право атаковать; скакун: верхом
  /** @type {NowBtn[]} */
  const own = [];
  if (s.kind === 'familiar') {
    if (s.chain) own.push({ label: s.atkOk ? 'Приказ отдан' : 'Атаковать вместо вас', off: !!s.atkOk, cmd: { t: 'summon.order', uid, how: 'forgo' } });
    if (s.invest && !s.atkOk) own.push({ label: 'Приказать атаковать', cost: 'bonus', cmd: { t: 'summon.order', uid, how: 'bonus' } });
  }
  if (s.ride) return { text: 'Вы верхом. Он ходит в ваш ход: только Рывок, Отход или Уклонение.', btns: [{ label: 'Спешиться', soft: true, cmd: { t: 'summon.ride', uid, off: true } }] };
  if (s.kind === 'steed' || s.mount) own.push({ label: 'Сесть верхом', soft: true, cmd: { t: 'summon.ride', uid }, note: 'Вы верхом. Сесть или слезть стоит половину вашей скорости.' });
  const tail = s.ctrl ? ` Власть ещё ${leftWord(s.ctrl)}.` : '';
  const costBy = s.order === 'bonus' ? 'бонусным действием' : 'действием';

  // создание заклинания (Божественное оружие) уклоняться не умеет
  const idle = s.noHarm ? 'ничего не делает' : 'только уклоняется';
  if (s.order !== 'none') {
    if (!fight) return { text: `В бою ему приказывают ${costBy}, без приказа ${idle}.${tail}`, btns: own };
    if (me) {
      if (s.ordered) return { text: s.turn === 'my-turn' ? 'Приказ отдан: действует сейчас.' : 'Приказ отдан: сделает, когда вы закончите ход.', btns: own };
      btns.push({ label: 'Приказать', cost: s.order, cmd: { t: 'summon.order', uid } });
      if (s.kind === 'companion' && s.order === 'bonus') btns.push({ label: 'Атака вместо вашей', soft: true, cmd: { t: 'summon.order', uid, how: 'forgo' } });
      if (s.kind === 'companion' && s.order === 'action' && (ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === 'exceptional-training')) {
        btns.push({ label: 'Рывок, Отход, Помощь', soft: true, cost: 'bonus', cmd: { t: 'summon.order', uid, how: 'bonus' } });
      }
      return { text: `Ждёт приказа. Без него ${idle}.`, ask: true, btns: [...btns, ...own] };
    }
    if (s.on && !s.go) return { text: `Приказа не было: в этот ход ${idle}.`, btns: own };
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

/** Строка «что сейчас». @param {any} ctx @param {Being} x @param {Being[]} list @param {HTMLElement | null} call «+ Призвать», если в ряду закладок ей нет места */
function nowStrip(ctx, x, list, call) {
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
    const g = (b.soft ? softBtn : deedBtn)('', b.go || (() => sumPlay(ctx, out, b.cmd, () => sumPick(ctx, x.s.uid, b.note), () => ctx.redraw())));
    const c = b.cost ? costSign(b.cost) : null;
    if (c) g.append(c);
    g.append(el('span', '', b.label));
    if (b.off || (b.cost && !costOpen(ctx, b.cost))) g.classList.add('is-spent');
    if (b.cmd) g.dataset.cmd = b.cmd.t + (b.cmd.how ? `:${b.cmd.how}` : '');
    row.append(g);
  }
  if (call && !isEcho(x.s)) row.append(call);
  if (row.children.length) sec.append(row);
  if (row.children.length > 1) sec.classList.add('is-wide');
  sec.append(out);
  return sec;
}

/** Имя атаки из состава мультиатаки. @param {any} s @returns {(id: string) => string|undefined} */
const multiName = (s) => (id) => doings(s).find((/** @type {any} */ a) => (a.with ?? a.id) === id)?.n;

/** Общие действия одним рядом. @param {any} ctx @param {Being} x */
function basicRow(ctx, x) {
  const row = markPlace(el('div', 'k-acts sm2-basic'), 'sum.basic');
  row.setAttribute('aria-label', 'Общие действия');
  const on = { fight: inFight(ctx), basic: true };
  for (const id of SUM_BASIC) {
    const a = basicAct(ctx.rules, id);
    if (!a) continue;
    row.append(actTile(a, () => basicCard(ctx, x.s.uid, a), { spent: !sumFree(x.s, a, on) }));
  }
  return row;
}

/** Особенность: главная плитка пунктиром (работает сама), под именем суть, если входит; целиком — по нажатию. @param {any} ctx @param {Being} x @param {any} t */
function traitTile(ctx, x, t) {
  const b = tileEl({ kind: 'opt', id: t.id, n: t.n, lvl: 0, cost: '', gist: traitGist(t.note || ''), res: null, spent: false, auto: true },
    () => ctx.drawer.show({ title: t.n, sub: `${x.name} · особенность`, body: (/** @type {HTMLElement} */ box) => { say(box, cap(t.note || '')); box.append(el('p', 'drawer-foot', 'Работает само, действие не тратится.')); } }), { cls: 'sm2-trait' });
  b.dataset.trait = t.id;
  return b;
}
/** Суть особенности двумя-тремя словами: частые обороты короче, остальное как есть (не войдёт — останется имя). @param {string} s */
export function traitGist(s) {
  const sense = /^преимущество на (?:проверки )?Мудрост[ьи] \(Восприятие\), если .*полага(?:ется|ются) на (.+)$/.exec(s);
  if (sense) return `преимущество: ${sense[1].replace(/обоняние/, 'нюх')}`;
  if (/^преимущество на спасброски (?:против|от) заклинаний/.test(s)) return 'преимущество на спасброски';
  if (/^преимущество на атаку, если рядом с целью/.test(s)) return 'рядом с союзником';
  if (/^сопротивление .*урону от немагического оружия/.test(s)) return 'половина от простого оружия';
  if (/^(?:неуязвим|иммунитет) к .*урону от немагического оружия/.test(s)) return 'простое оружие не ранит';
  if (/^накладывает без ячеек/.test(s)) return 'заклинания без ячеек';
  return s.replace(/(\d)d(?=\d)/g, '$1к');
}
/** С большой буквы, кости по-русски: «1к4». @param {string} t */
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1).replace(/(\d)d(?=\d)/g, '$1к') : t);

/** Низ листа: те же переходы, что у героя (foot.js), «Состояния» так же в середине. @param {any} ctx @param {Being} x */
function beingFoot(ctx, x) {
  const s = x.s;
  /** @param {'roll'|'cond'|'info'} mode @param {HTMLElement} b */
  const as = (mode, b) => { b.dataset.mode = mode; return b; };
  const go = (/** @type {'roll'|'cond'|'info'} */ mode) => () => sumSheet(ctx, s.uid, { mode });
  const row = footRow(
    s.noHarm ? null : as('roll', footBtn('foot-roll', lineIcon('rolls'), 'Броски', isDrake(s) && ctx.openSide ? () => ctx.openSide() : go('roll'))),
    s.noHarm ? null : as('cond', statesBtn((s.cond || []).map(condName), go('cond'))),
    as('info', footBtn('foot-info', lineIcon('about'), 'О существе', go('info'))),
  );
  row.classList.add('sm2-foot');
  return row;
}

// ——— второе окно (компьютер): его числа, броски и состояния ———

/**
 * Второе окно «Призванных» (Алексей 2027-01-02: «разделить… на боевую часть и часть со всякими там статами и бросками»):
 * то, что на телефоне за кнопками «Броски», «Состояния», «О существе», лежит открытым, и кнопок внизу нет.
 * Никого рядом нет — здесь, кого можно призвать.
 * @param {HTMLElement} pane @param {any} ctx @param {HTMLElement} fight первое окно
 */
export function mountBeingSide(pane, ctx, fight) {
  const box = el('div', 'sm2-side sm2');
  pane.append(box);
  const list = sumList(ctx);
  if (!list.length) {
    const can = callList(ctx);
    if (can.length) box.append(partHead('Кого можно призвать'), callPicks(ctx, can));
    return;
  }
  const x = current(ctx, list), s = x.s;
  if (s.missing) return;
  /** @type {any} */
  const at = ctx.ui.sumSide?.uid === s.uid ? ctx.ui.sumSide : (ctx.ui.sumSide = { uid: s.uid, adv: 0, magic: false, note: '', top: 0 });
  const draw = () => {
    box.replaceChildren();
    if (!s.noHarm) {
      // у дрейка броски лежат в левой шторке: она на компьютере всегда открыта
      if (!isDrake(s)) {
        if (at.note) box.append(el('p', 'ft-note sm-note', at.note));
        rollPart(ctx, box, x, { adv: at.adv, magic: at.magic, again: (note, more = {}) => { Object.assign(at, more, { note: '', wait: note }); at.draw(); told(at); } });
      }
      box.append(partHead('Состояния', { s: true }), beingConds(ctx, x));
    }
    box.append(partHead('О существе', { s: true }));
    infoPart(ctx, box, x);
    loosePart(ctx, box, x);
    more();
  };
  const more = edgeMelt(box);
  at.draw = () => { if (box.isConnected) draw(); };
  draw();
  box.addEventListener('scroll', () => { if (box.isConnected) at.top = box.scrollTop; }, { passive: true });
  box.scrollTop = at.top;
  requestAnimationFrame(more);
  fight.querySelector('.sm2-foot')?.remove();
}

/** Итог броска пишется на листе, только когда кубики ушли: ядро знает число раньше, игрок узнаёт его с кубика. @param {any} at */
function told(at) {
  clearTimeout(at.timer);
  if (document.querySelector('.r2-layer:not([hidden])')) { at.timer = setTimeout(() => told(at), 150); return; }
  at.timer = setTimeout(() => {
    if (document.querySelector('.r2-layer:not([hidden])')) { told(at); return; }
    at.note = at.wait;
    at.draw();
  }, 60);
}

/** Состояния существа одним нажатием; чего у него не бывает, объясняет окно. @param {any} ctx @param {Being} x */
function beingConds(ctx, x) {
  const s = x.s, had = new Set(/** @type {string[]} */ (s.cond || [])), grid = el('div', 'op-conds');
  for (const id of Object.keys(CONDITIONS).filter((c) => c !== 'exhaustion')) {
    const no = s.cimm.includes(id) && !had.has(id);
    grid.append(condTile(id, (e) => {
      if (onName(e)) return;
      if (no || ctx.play({ t: 'summon.cond', uid: s.uid, id, ...(had.has(id) ? { off: true } : {}) }).no) { sumSheet(ctx, s.uid, { mode: 'cond' }); return; }
      ctx.redraw();
    }, { on: had.has(id), no, warn: no, n: soft(condName(id)) }));
  }
  return grid;
}

// ——— карточка дела ———

/** Есть ли у существа преимущество от союзника рядом с целью (Тактика стаи). @param {any} ctx @param {any} s @returns {string} имя особенности */
function nearTrait(ctx, s) {
  const t = (ctx.rules.creatures.get(s.id)?.traits || []).find((/** @type {any} */ y) => (y.mods || []).some((/** @type {any} */ m) => m.k === 'adv.attack' && m.if === 'ally:near'));
  return t?.n || '';
}

/** Черты, из-за которых он атакует с помехой, когда вокруг светло (кобольд на солнце): это решает игрок. @param {any} ctx @param {any} s @returns {any[]} */
const lightTraits = (ctx, s) => (ctx.rules.creatures.get(s.id)?.traits || []).filter((/** @type {any} */ t) => (t.mods || []).some((/** @type {any} */ m) => m.k === 'dis.attack' && String(m.if || '').startsWith('light:')));

/** Карточка атаки или действия призванного: что это, условия, бросок. @param {any} ctx @param {string} uid @param {string} key @param {string} [note] @param {boolean} [react] атака реакцией: враг уходит */
export function doSheet(ctx, uid, key, note, react = false) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  const a0 = x && doings(x.s).find((/** @type {any} */ y) => (y.with ?? y.id) === key);
  const a = x && a0 ? { ...a0, cost: react ? 'reaction' : costOf(x.s, a0) } : null;
  if (!x || !a) { sumPick(ctx, uid, note); return; }
  const s = x.s;
  const cost = a.cost;
  ctx.drawer.show({
    title: react ? 'Провоцированная атака' : a.n, sub: [react ? a.n : '', x.name, COST_WORDS[cost] || (a.legend ? 'в конце чужого хода' : a.stays ? 'хода не тратит' : cost === 'auto' ? 'срабатывает само' : '')].filter(Boolean).join(' · '),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      // числа плашками, как у атаки героя (ОК-1)
      box.append(factBox([
        ['Попадание', a.with !== undefined && a.hit !== null && a.hit !== undefined && `${signed(a.hit)} к к20`],
        ['Спасбросок', a.save && `${abWord(a.save.ab)}, Сл ${a.save.dc}${a.save.half ? ', при успехе половина' : ''}`],
        [justNumber(a.dmg) ? 'Бросок' : 'Урон', a.dmg && dmgLine(a.dmg)],
        [a.range === 'melee' ? 'Досягаемость' : 'Дальность', a.with !== undefined && a.feet && `${a.feet} футов`],
        ['Лечит', a.heal && dice(a.heal)],
        ['Временные хиты', a.thp && dice(a.thp)],
        ['Осталось', a.left !== undefined && leftOf(a.left).replace(/^осталось /, '')],
        ['Перезарядка', a.recharge && `${a.recharge.ready ? '' : 'ждёт '}${a.recharge.at}–6 на к6`],
      ]));
      if (a.note) say(box, cap(a.note));
      // одна атака за действие (дух зверя из ячейки 2 круга) — говорить нечего
      const mine = (s.multis || []).filter((/** @type {any} */ m) => m.list.some((/** @type {any} */ y) => y.a === a.with));
      const many = a.with !== undefined && a.inMulti && !react ? multiCap(mine.map((/** @type {any} */ m) => m.list), multiName(s), mine.map((/** @type {any} */ m) => m.note)) : null;
      if (many) box.append(el('p', 'drawer-foot', `${many.textContent}. Каждая атака бросается отдельно.`));
      const flow = el('div', 'ft-flow');
      if (a.with !== undefined) {
        const near = nearTrait(ctx, s);
        if (near) say(box, `${near}: если рядом с целью союзник, бросок с преимуществом.`);
        for (const t of lightTraits(ctx, s)) say(box, `${t.n}: ${t.note}.`);
        const acts = actsOf(box);
        /** Тактика стаи даёт преимущество сама: ядро назовёт её в разборе броска. */
        const adv = () => (near && ctx.adv === 1 ? { near: true } : {});
        acts.append(flow);
        atkStart(ctx, flow, x, a, adv, near);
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

/** Провоцированная атака: враг уходит от него, он бьёт реакцией. Одна атака вблизи — сразу её карточка. @param {any} ctx @param {string} uid */
export function oppSheet(ctx, uid) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  const hits = x ? oppAttacks(x.s) : [];
  if (!x || !hits.length) { sumPick(ctx, uid); return; }
  const why = 'Враг, которого он видит, уходит из его досягаемости: он бьёт один раз реакцией, приказ не нужен.';
  if (hits.length === 1) { doSheet(ctx, uid, hits[0].with, why, true); return; }
  ctx.drawer.show({
    title: 'Провоцированная атака', sub: `${x.name} · ${COST_WORDS.reaction}`,
    body: (box) => {
      say(box, `${why} Чем ударить?`);
      const g = el('div', 'ft-grid sm2-acts');
      for (const a of hits) g.append(tile(ctx, { kind: 'sum', s: x.s, a: { ...a, cost: 'reaction' } }, () => doSheet(ctx, uid, a.with, why, true)));
      box.append(g);
      requestAnimationFrame(() => wholeWords(g));
    },
  });
}

/** Заклинания героя с дальностью «касание», которые он сейчас знает: их передаёт фамильяр. @param {any} ctx @returns {{rec: any, sp: any}[]} */
function touchSpells(ctx) {
  /** @type {Map<string, {rec: any, sp: any}>} */
  const m = new Map();
  for (const sp of ctx.sheet.spells || []) {
    const rec = ctx.rules.spells.get(sp.id);
    if (rec?.range === 'touch' && !m.has(sp.id) && castWays(ctx.sheet, ctx.rules, sp.id).length) m.set(sp.id, { rec, sp });
  }
  return [...m.values()].sort((a, b) => (a.rec.lvl || 0) - (b.rec.lvl || 0) || a.rec.n.localeCompare(b.rec.n));
}

/** «Передать касание»: какое ваше заклинание он донесёт. @param {any} ctx @param {string} uid */
function touchSheet(ctx, uid) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  if (!x) { sumPick(ctx, uid); return; }
  const by = { uid, n: x.name };
  ctx.drawer.show({
    title: 'Передать касание', sub: `${x.name} · ${COST_WORDS.reaction}`, cls: 'ft-new',
    body: (box) => {
      say(box, 'Вы накладываете заклинание касанием, а дотрагивается за вас фамильяр. Он тратит свою реакцию и должен быть не дальше 100 футов от вас. Ячейка и действие ваши, бросок атаки тоже ваш.');
      const g = el('div', 'ft-grid sm2-acts');
      for (const { rec, sp } of touchSpells(ctx)) {
        const a = (ctx.sheet.attacks || []).find((/** @type {any} */ y) => y.kind === 'spell' && y.with === rec.id);
        g.append(tile(ctx, { kind: 'spell', rec, sp, cost: rec.time }, () => (a ? atkSheet(ctx, a, { by }) : spellSheet(ctx, { rec, sp }, { by }))));
      }
      box.append(g);
      requestAnimationFrame(() => wholeWords(g));
    },
  });
}

/** Карточка общего действия: словами о существе, а не о герое. @type {Record<string, string>} */
const BASIC_SUM = {
  dodge: 'До начала его следующего хода атаки по нему идут с помехой, если он видит атакующего, а спасброски Ловкости он делает с преимуществом. Пропадает, если он недееспособен или его скорость стала 0.',
  dash: 'В этот ход он может пройти ещё столько же, сколько его скорость.',
  disengage: 'До конца хода его движение не провоцирует атак по возможности.',
  help: 'Кто-то из вас получает преимущество: на следующую проверку в деле, где он помогает, или на первую атаку по существу в 5 футах от него.',
  hide: 'Он пробует спрятаться: проверка его Ловкости (Скрытность). Мастер сверяет итог с пассивным Восприятием врагов.',
};

/** @param {any} ctx @param {string} uid @param {any} a */
export function basicCard(ctx, uid, a) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  if (!x) { sumPick(ctx, uid); return; }
  ctx.drawer.show({
    title: a.n, sub: `${x.name} · ${COST_WORDS.action}`,
    body: (box) => {
      say(box, a.text?.sum || BASIC_SUM[a.id] || textsOf(ctx.rules).basic(a.id) || '');
      const out = el('div', 'ft-note');
      actsOf(box).append(useBtn(() => sumPlay(ctx, out, { t: 'summon.use', uid, act: a.id }, () => sumPick(ctx, uid, `${a.n}: сделано.`), () => basicCard(ctx, uid, a)),
        { spent: !sumFree(x.s, a, { fight: inFight(ctx), basic: true }) }), out);
    },
  });
}

// ——— призвать ещё ———

/** Чем можно призвать. @param {any} ctx @returns {any[]} */
const callList = (ctx) => summonPlaces(ctx.sheet, ctx.rules).call.items
  .map((r) => (r.kind === 'spell' ? { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost } : { kind: 'act', act: r.act, cost: r.cost }));

/** Плитки призыва: подпись «кто придёт» даёт сама плитка; нажатие открывает карточку, призывают уже там. @param {any} ctx @param {any[]} list */
const callPicks = (ctx, list) => pickList('sum.call', list.map((c) => ({ el: tile(ctx, c, () => callSheet(ctx, c)), n: '', g: c.kind })), {
  find: false, groups: [{ key: 'act', title: 'Умения' }, { key: 'spell', title: 'Заклинания' }],
});

/** «+ Призвать» в конце ряда закладок. @param {any} ctx */
function callBtn(ctx) {
  const list = callList(ctx);
  if (!list.length) return null;
  // звать можно только пушку: сразу её окно, без списка из одного
  if (list.length === 1 && list[0].act?.id === CANNON) return addBtn('Призвать', () => callSheet(ctx, list[0]), 'sm2-call');
  return addBtn('Призвать', () => ctx.drawer.show({
    title: 'Призвать', sub: 'чем позвать существо', cls: 'ft-new',
    body: (box) => {
      box.append(callPicks(ctx, list));
    },
  }), 'sm2-call');
}
