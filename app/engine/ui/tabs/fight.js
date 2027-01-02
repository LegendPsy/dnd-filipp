// Вкладка «Бой» (этап C3): весь бой на одном экране без прокрутки.
// Сверху ход (раунд, три камня: действие, бонусное, реакция), справка и отмена; строка целей боя с «+ враг»;
// хиты (ранили, вылечили, спасброски от смерти), класс доспеха и что сейчас действует; атаки; заклинания и умения;
// общие действия боя. Нажатие сначала показывает, что это; бросок, заклинание, умение — кнопкой из шторки.
// Экран ничего не считает: ядро решает, можно ли, сколько стоит и что сделать (no.n, no.go, need), а после события
// говорит, что можно сейчас (offers): Щит после «по вам попали», Адское возмездие после урона, кары после попадания.

import { pane } from '../live/glass.js';
import { moreMark } from '../leave.js';
import { tellOf, twoWords } from '../tell.js';
import { liftText } from '../lifts.js';
import { markedBy, moveCost } from '../../core/foes.js';
import { OTHER } from '../../core/foes.js';
import { VESSEL } from '../../core/vessel.js';
import { actGroup, BAR_POOLS } from '../../core/places.js';
import { ammoBack, ammoLack } from '../../core/ammo.js';
import { attackCls, entryOf, shotCls, shotVia, spellRow } from '../../core/whose.js';
import { cellKind } from '../../core/slots.js';
import { grabSave } from '../../core/grab.js';
import { bodyBasic } from '../../core/forms.js';
import { clsFact, clsOf, ownSp, whoseRow } from '../whose.js';
import { flagFor, flagMark, markOf, marksNow } from '../foe-mark.js';
import { handsSheet } from './hands.js';
import { vesselSheet, inVessel } from './vessel.js';
import { markSheet, markSwitch } from './mark.js';
import { psiBars, elementField, powerCard } from './power.js';
import { soulBars, soulOpen } from './souls.js';
import { astralBars, astralOpen } from './astral.js';
import { ownBars, ownOpen } from './own.js';
import { storeSheet } from './store-item.js';
import { gunSay } from './cannon.js';
import { isStoreRes, storeFrom, storeOnly, shadeName } from '../own.js';
import { surgeNext, surgeWaits } from './wild-surge.js';
import { atkName } from '../astral.js';
import { raysNew } from './rays.js';
import { rollMeaning } from '../roll-meaning.js';
import { helpWindow, barHelp } from './help.js';
import { explainTap } from '../roll-explain.js';
import { remind, sayLine, ofAttack, ofSpell } from '../remind.js';
import { says } from '../../core/says.js';
import { DAMAGE, CONDITIONS, SKILLS, COMMANDS, CREATURE_TYPES, GIFTS, ABILITIES, TRIGGERS } from '../../format/dict.js';
import { onMeSpells, onMeNote, onMeEff } from '../../core/onme.js';
import { condsText, quickOff, offOpen, nextBlow } from '../../core/when.js';
import { costNow, itemCast, outCold } from '../../core/ready.js';
import { beadAct, twoBy, withOf } from '../../core/actions.js';
import { onEdge, onOne } from '../../core/ctx.js';
import { fitsRoll } from '../../core/mods.js';
import { ONME_GROUPS, ONME_ICON, onMeShort, onMeGroup, onMeLayout } from '../onme-groups.js';
import { offers, selfCare, fixOf, AFTER_ROLL, slotTo, zoneWhen } from '../../core/offers.js';
import { thingName } from '../../core/spend.js';
import { missEnds, onlyFromAttack, withDamage } from '../../core/life.js';
import { attackItems, afterItems, inspItems, slotSwitch } from '../tray-boost.js';
import { apply } from '../../core/apply.js';
import { secondWhy as secondWhyCore, surpOpen } from '../../core/time.js';
import { anchorNext, forgetTap } from '../cards.js';
import { surgeTurn, surgeCard, tameBtn, SURGE_ACT, TAME_ACT } from '../surge.js';
import { surgeTable } from '../surge-result.js';
import { GO_SAME } from '../../core/go.js';
import { slotsSheet } from '../fix.js';
import { textsOf } from '../texts.js';
import { basicAct, basicActs, basicRoll } from '../../format/basic.js';
import { afterTexts } from '../../../texts/ru/spells/after.js';
import { saidIn } from '../eff-words.js';
import { signed, plural, roman, minsWords, spellFacts, spellTime, span, SPAN_WORDS } from '../words.js';
import { PROPS, TEXT_ROOM, dice } from './bag.js';
import { throwOrUse, throwCard } from '../throw-card.js';
import { el, btn, useBtn, say, sayMarked, modeRow, rerollOffer, soft, softWords, warnNote, scrollNear } from './parts.js';
import { castFlow, castWords, spellCost, spendMarkOf, itemSpellFacts } from './charges.js';
import { formNow, creatureChooser, creatureSheet, enterSheet, leaveSheet, multiCap } from '../form.js';
import { compAsk, numAsk, slotsAsk, isLongNum, wordsAsk, isLongWords, pickSay } from '../asks.js';
import { modeSwitch, manySwitch, modeShow } from '../modes.js';
import { dressFacts } from '../cards.js';
import { tipRow } from '../tips.js';
import { nowSheet } from '../now.js';
import { prepSheet } from '../prep.js';
import { heroRow, footBtn } from '../foot.js';
import { actRef, nameNode, wordLink, onName, srcLinks, srcRef, hasDesc, originBox, actOrigin } from '../desc.js';

import { icon, lineIcon } from '../icons.js';
import { resKind, resLook, resClass, costPips, resPipsEl, slotGems, slotWords, leftOf, backWords, timesWords, backShort } from '../res.js';
import { concSign, linkDesc } from '../marks.js';
import { castWays } from '../../core/gather.js';
import { longCast, ritualMins } from '../../core/ritual.js';
import { inspReroll } from '../../core/derive.js';
import { hpIn } from '../../core/forms.js';
import { raceGlyph } from '../race-signs.js';
import { classGlyph } from '../class-signs.js';
import { mainClass } from '../hero-words.js';
import { actsOf } from '../drawer.js';
import { startBtn, deedBtn, softBtn, moreBtn } from '../kit.js';
import { settle, setPicked, tray, dmgPicks } from '../picks.js';
import { notice } from '../ask-box.js';
import { shortStock } from '../../../texts/ru/short-names.js';
import { fightPlaces, fightAttacks, turnCost, actWays, attackCost, atkLeft, heldWeapon, grantOk } from '../../core/places.js';
import { fillPlace, needRows, fitPlaces, hintAlts, fitHints, wholeWords } from '../place.js';
import { COST_WORDS, RITUAL_WAIT, times, dmgWord, turnState, costOpen, costSign, spellLack, spellGist, castLvl, actN, ofCls, actHint, tile, tileOf, tileEl, isAuto, autoMark, marksOf, raceSign, actTile, basicLive, signTile, freeTile, wayTile, allDmg, resWords, usesPact } from '../tile.js';
import { numTile, rollRow, totalLine, addFact, factBox } from '../nums.js';
import { partHead } from '../heads.js';
import { findBox, numField, textField } from '../fields.js';
export { numField } from '../fields.js';
import { pickRow, rowList, workRow } from '../rows.js';
import { deathPips, zeroState } from './top.js';
import { askRage, furySay, rageOpen } from './rage.js';
import { echoOpen } from './echo.js';
import { wardOpen, wardRows, wardUp } from './ward.js';
import { drakeOpen } from './drake.js';
import { sumPick } from './summon2.js';
import { strikeInto, strikeWays } from './strike.js';
import { wide, wideCols, byScreen, byMouse } from '../wide-mode.js';
export { COST_WORDS, dmgWord, costOpen, costSign, spellLack, spellGist, isAuto, autoMark } from '../tile.js';

/** «1d8 + 2» → «1к8 + 2». @param {string} d */
const dd = (d) => dice(d);
/** Лишняя кость урона со знаком: «+ 1к8», а у Уменьшения «− 1к4». @param {string} d */
const plusD = (d) => (String(d).startsWith('-') ? `− ${dd(String(d).slice(1))}` : `+ ${dd(d)}`);

/** Характеристики в именительном падеже для спасброска. @type {Record<string,string>} */
export const AB_SAVE = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountFight(pane, ctx) {
  const box = el('div', 'fight ft-new');
  if (formNow(ctx)) box.classList.add('is-form');
  pane.append(box);
  // новый «Бой» (Алексей 2026-12-14, макет «монеты в углах»): сверху «Общие действия», монета хода и строка
  // раунда (при концентрации — «Держу: …»); дальше поле действия, поля бонусного и реакции (монета в левом верхнем
  // углу своего поля), внизу умения класса и расы. Всё, что умеет герой, по смыслу — в правой шторке.
  const main = el('div', 'ft-main');
  main.append(topRow(ctx));
  const due = concDueRow(ctx);
  if (due) main.append(due);
  const down = downRow(ctx);
  if (down) { main.append(down); if (!ctx.sheet.flags?.zeroAwake) box.classList.add('is-down'); }
  // «Любимого» на «Бое» нет (Алексей 2026-12-20: звёздочку и строку убрать целиком, место отдано полю)
  const side = el('div', 'ft-side ft-fields');
  const f = fieldsOf(ctx);
  // ячейки заклинаний одной полосой над всеми блоками (схема В, Алексей 2026-12-19)
  const bar = slotBar(ctx);
  side.append(...(bar ? [bar] : []), f.action.field, f.pair, ...(f.cls ? [f.cls.field] : []));
  box.append(main, side, heroRow(ctx));
  // Сколько плиток влезает, решает высота экрана (fitFields): лишние уходят в «ещё N · все ›». Страница не прокручивается.
  fitFields(side, f, ctx.ui);
}

// ——— поля по цене хода и блок класса ———

/** Верхний ряд «Боя»: «Общие действия», «Начать бой» или монета хода, справа всегда кнопка того, что действует. @param {any} ctx */
function topRow(ctx) {
  const row = el('div', 'ft-top3');
  // вне боя вместо тусклой монеты — явная кнопка «Начать бой» (Алексей 2026-12-18, шаг 2 доделки); в бою — монета хода.
  // Справа кнопка НИКОГДА не уступает место надписи (Алексей 2026-12-26: «Бой закончен · ↶ вернёт» — «ужасная надпись»).
  row.append(actsBtn(ctx), turnKey(ctx), nowKey(ctx));
  return row;
}

/** Кнопка справа в верхнем ряду: то, что действует, или «Ничего не действует». Слово о Ярости после конца хода
 * один раз пишется на ней же. @param {any} ctx @returns {HTMLElement} */
function nowKey(ctx) {
  const fury = furySay(ctx);
  const now = fury ? null : nowTile(ctx);
  if (now) return now;
  const b = btn(`tile ft-now${fury ? '' : ' is-empty'}`, () => nowSheet(ctx));
  b.append(el('span', 'ft-now-v', fury || 'Ничего не действует'));
  return b;
}

/** «Начать бой» квадратной кнопкой, а в бою на том же месте монета хода («Бой» и «Призванные»). @param {any} ctx */
export function turnKey(ctx) {
  const ts = turnState(ctx);
  if (ts) return turnCoin(ctx, ts, ctx.ui.coins || (ctx.ui.coins = {}));
  return startBtn(() => toggleFight(ctx));
}

/**
 * 0 хитов (Алексей 2026-12-18, шаг 2 доделки): «Бой» прямо говорит, что сейчас можно — только спасбросок от смерти;
 * плитки ниже гаснут. Нажатие — окно спасбросков. В облике со своими хитами строки нет.
 * @param {any} ctx @returns {HTMLElement | null}
 */
function downRow(ctx) {
  if (ctx.hero.state?.form?.hp || (ctx.sheet.hp?.cur ?? 1) > 0) return null;
  const d = ctx.sheet.death || { ok: 0, fail: 0 };
  const z = zeroState(ctx.sheet);
  const [t, sub] = z === 'dead'
    ? ['Герой погиб', 'Ошибка — нажмите «Отменить» на портрете']
    : z === 'stable'
      ? ['0 хитов · вы стабильны', 'Бросать не нужно: очнётесь, когда вылечат, или через 1к4 часа']
      : z === 'awake' ? ['0 хитов · Ярость держит вас на ногах', 'Вы действуете, но в свой ход бросаете спасбросок от смерти. Нажмите, чтобы бросить']
      : ['0 хитов · вы без сознания', 'В свой ход только спасбросок от смерти. Нажмите, чтобы бросить'];
  return strip(t, sub, deathPips(d), () => hpSheet(ctx, 'death'));
}

/** Полоса «бросьте сейчас»: что ждёт кубика и знак справа. @param {string} t @param {string} sub @param {Element} sign @param {() => void} go */
function strip(t, sub, sign, go) {
  const b = btn('ft-down', go);
  const tx = el('span', 'ft-down-tx');
  tx.append(el('b', 'ft-down-t', t), el('span', 'ft-down-h', sub));
  b.append(tx, sign);
  return b;
}

/**
 * Урон записан, а спасбросок концентрации за него ещё не брошен (закрыли окно броска, перезапустили приложение):
 * полоса стоит, пока не бросят. За каждый урон свой спасбросок, сначала самый давний.
 * @param {any} ctx @param {(r: any) => void} [then] итог броска; без него лист просто перерисуется @returns {HTMLElement | null}
 */
function concDueRow(ctx, then) {
  const due = ctx.hero.state?.concDue || [];
  if (!due.length || !ctx.hero.state?.conc) return null;
  const sub = `Сл ${due[0]}${due.length > 1 ? `, потом ещё ${due.length - 1}` : ''}. Нажмите, чтобы бросить`;
  const go = () => {
    const done = (/** @type {any} */ r) => { ctx.redraw(); then?.(r); };
    done(ctx.play({ t: 'conc.check', due: true }, done));
  };
  return strip('Бросьте спасбросок концентрации', sub, concRings(), go);
}

/** Чем кончился спасбросок концентрации: по броску в журнале, после Везунчика или «считать успехом» он уже другой. @param {any} ctx @param {any} c out.conc ядра */
export function concWords(ctx, c) {
  const e = logOf(ctx, c.roll);
  return `Концентрация ${(e ? e.ok : c.ok) ? 'удержана' : 'прервана'} (спасбросок ${e?.total ?? ''}, нужно ${c.dc}).`;
}

/** Подписи полей. @type {Record<string, string>} */
const FIELD_WORDS = { action: 'Действием', bonus: 'Бонусным действием', reaction: 'Реакцией', cls: 'Класс и раса' };

/**
 * Поле «Боя» — это МЕСТО (engine/ui/place.js): закреплённая зона, которую заполняет ядро (engine/core/places.js).
 * @typedef {import('../place.js').PlaceItem} FieldItem
 * @typedef {import('../place.js').Place} Field
 */

/**
 * Поля «Боя»: атаки, заклинания для боя и кнопки вещей — по цене хода (действие, бонусное, реакция);
 * умения класса и расы — своим блоком внизу. У каждого поля своя монета в левом верхнем углу: нажатие открывает
 * выбор, что держать на «Бое» (Алексей 2026-12-14). Плитки «ещё N» нет нигде: что не влезло — в правой шторке.
 * @param {any} ctx
 */
function fieldsOf(ctx) {
  // что в каком месте стоит и в каком порядке, решает ядро (core/places.js); здесь — только как это показать
  const P = fightPlaces(ctx.hero, ctx.sheet, ctx.rules);
  /** @param {import('../../core/places.js').PlaceRef} r @returns {FieldItem} */
  const item = (r) => {
    if (r.kind === 'atk') {
      const a = r.a;
      const n = atkName(ctx, a);
      const ref = a.kind === 'spell' ? `spell:${a.with}` : a.kind === 'weapon' ? `item:${a.with}` : a.kind === 'act' && ctx.rules.acts.get(a.with) ? actRef(ctx, ctx.rules.acts.get(a.with).a) : undefined;
      return { key: r.key, cost: r.cost, rank: r.rank, n, ref, ...(a.kind === 'spell' ? { lvl: ctx.rules.spells.get(a.with)?.lvl } : {}), make: () => atkCard(ctx, a) };
    }
    if (r.kind === 'spell') return { key: r.key, cost: r.cost, rank: r.rank, n: r.rec.n, ref: `spell:${r.rec.id}`, lvl: r.rec.lvl, make: () => moreCard(ctx, { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost }) };
    if (r.kind === 'basic') return { key: r.key, cost: r.cost, rank: r.rank, n: 'Провоцированная атака', ref: 'basic:opportunity', make: () => oppCard(ctx) };
    // умение: в блоке класса — плитка блока (та же общая плитка), в полях по цене хода — кнопка вещи
    return { key: r.key, cost: r.cost, rank: r.rank, n: actN(r.act), g: r.g, ref: actRef(ctx, r.act), make: () => (r.place === 'fight.class' ? clsChip(ctx, r.act) : moreCard(ctx, { kind: 'act', act: r.act, cost: r.cost })) };
  };
  /** @param {import('../../core/places.js').PlaceList} l */
  // mine — набор выбран для того вида, в каком герой сейчас: у облика он свой, и «Само» возвращает только его
  // широкий экран: места больше, и за выбранным само встаёт остальное; набор, который игрок собрал сам, не трогаем
  // компьютер: удары оружием впереди. Заклинания, которые не вошли, всегда лежат в «Умениях и магии», а ударов там нет
  const more = (l) => {
    if (!wide() || l.picked) return l.items;
    const out = [...l.items, ...l.all.filter((x) => !l.items.some((y) => y.key === x.key))];
    return wide() === 'desk' ? out.sort((x, y) => Number(y.kind === 'atk') - Number(x.kind === 'atk')) : out;
  };
  /** @param {import('../../core/places.js').PlaceList} l */
  const list = (l) => ({ id: l.id, all: l.all.map(item), items: more(l).map(item), picked: l.picked, mine: ctx.sheet.look ? !!l.mine : l.picked });
  const acts = P.cls.all.map((r) => r.act);
  const ts = turnState(ctx);
  const prev = ctx.ui.coins || (ctx.ui.coins = {});
  const mk = (/** @type {'action'|'bonus'|'reaction'} */ k) => costField(ctx, k, list(P[k]), ts, prev);
  const action = mk('action'), bonus = mk('bonus'), reaction = mk('reaction');
  // в облике действие бьёт так, как бьёт это существо
  const body = formNow(ctx);
  const cap = body && multiCap(body.multis, (id) => (ctx.rules.creatures.get(body.id)?.actions || []).find((/** @type {any} */ a) => a.id === id)?.n, body.multiNotes);
  if (cap) action.field.insertBefore(cap, action.grid);
  // бонусное и реакция делят строку, если у каждого не больше одной плитки (Алексей 2026-12-14); иначе — каждое своей строкой
  // на широком экране плитка всюду одной ширины, поэтому у каждого поля своя строка
  const shared = !wide() && bonus.items.length <= 1 && reaction.items.length <= 1;
  const pair = el('div', shared ? 'ft-pair is-shared' : 'ft-pair');
  pair.append(bonus.field, reaction.field);
  if (shared) { bonus.cols = 1; reaction.cols = 1; }
  const cls = clsBlock(ctx, list(P.cls), P.pools, P.elements);
  // пустое поле говорит, где его цена всё же тратится: «внизу: Ярость» (умения класса живут в блоке класса)
  // (Алексей 2026-12-18, шаг 2 доделки: «внизу: Звёздный о…», «в «Общих действиях»», «нет» непонятны) — словами целиком;
  // у пустой реакции рабочая плитка «Провоцированная атака»: она есть у каждого героя
  for (const x of [bonus, reaction]) {
    if (x.items.length) continue;
    const there = acts.filter((a) => a.cost === x.kind).map(actN);
    x.empty = there.length ? `${x.kind === 'bonus' ? 'Бонусные' : 'Реакции'} — в умениях ниже` : x.kind === 'bonus' ? 'Бонусных действий нет' : 'Реакций нет';
  }
  return { action, bonus, reaction, pair, shared, cls };
}

/** Всё, что герой может на «Бое», из всех четырёх полей: поиск на компьютере (wide.js). @param {any} ctx @returns {FieldItem[]} */
export function fightItems(ctx) {
  const f = fieldsOf(ctx);
  return [f.action, f.bonus, f.reaction, f.cls].flatMap((x) => x?.all || []);
}

/** Монета поля: лицо со знаком цены; потрачено — перевёрнута. Нажатие — выбор плиток. @param {any} ctx @param {string} k @param {boolean} back @param {Record<string,string>} prev */
function fieldCoin(ctx, k, back, prev) {
  const g = coin(prev, k, back, () => pickSheet(ctx, k), costSign(k), costSign(k));
  g.classList.add('ft-fcoin');
  g.setAttribute('aria-label', `${FIELD_WORDS[k]}: ${back ? 'потрачено' : 'есть'}. Нажмите — выбрать, что держать на «Бое»`);
  return g;
}

/**
 * Поле одной цены хода: тонкая рамка и лёгкая заливка своего цвета, монета в левом верхнем углу, плитки в сетке.
 * Пустое поле остаётся маленьким — монета видна всегда: по ней видно, потрачено ли.
 * @param {any} ctx @param {string} k @param {{id: string, all: FieldItem[], items: FieldItem[], picked: boolean, mine: boolean}} l @param {any} ts @param {Record<string,string>} prev @returns {Field}
 */
function costField(ctx, k, l, ts, prev) {
  const field = el('section', `ft-field is-${k}`);
  field.dataset.field = k;
  const back = !!ts && !ts[k];
  const grid = el('div', 'ft-grid');
  field.append(fieldCoin(ctx, k, back, prev), grid);
  field.dataset.place = l.id;
  if (!l.items.length) field.classList.add('is-empty');
  return { id: l.id, field, grid, cols: 2, kind: k, items: l.items, all: l.all, picked: l.picked, mine: l.mine, empty: k === 'action' ? 'Атак нет: возьмите оружие на «Экипировке».' : 'нет' };
}

/**
 * Окно монеты поля (Алексей 2026-12-14; переделка 2026-12-19 по его описанию). Сверху — такое же поле, как на «Бое»:
 * та же рамка с монетой и те же места, плитки нарисованы той же деталью, что на «Бое» (make). Ниже — всё, что можно
 * поставить, такими же плитками. Нажатие на плитку — описание («Использовать», «Сделать избранным» / «Убрать с «Боя»»).
 * Удержал и повёл — плитка поднимается и едет за пальцем: на место в поле (занятое — меняются местами), из поля
 * в список — уходит с «Боя». «Сделать избранным» — плитки поля подрагивают, как значки iPhone при перестановке
 * (только в этом режиме), нажатие на плитку поля отдаёт её место новой.
 * Мест в окне столько, сколько поле МОЖЕТ показать на этом телефоне (ctx.ui.room; Алексей: «выбрано 4, а показано 3»):
 * свободное место в окне правда занимается, плитка берёт ровно одно место и стоит там, куда её положили. Всё занято —
 * окно говорит, сколько помещается; если плитка всё же не видна, шаг отменяется, красная записка «что сделать».
 * Выбор помнит герой (команда ядра fight.pick); «Само» — поле снова заполняется само.
 *
 * Физический сценарий перетаскивания (скилл physical-truth-effects; отклик интерфейса, без эффектов урона):
 *   причина — палец держит плитку неподвижно ~0,3 с; носитель — палец, плитка держится за точку касания 1:1;
 *   материал — те же лёгкие плитки, что на «Бое»: не гнутся, едут целиком; поднятая чуть крупнее и светлее
 *   (без тёмной тени), на её месте остаётся бледный след; место под пальцем отвечает светлой рамкой;
 *   возврат — отпущенная плитка доезжает до места (или назад, если отпустили мимо) и ложится; подрагивание
 *   режима замены затихает сразу, как место выбрано.
 * @param {any} ctx @param {string} k @param {string} [note] красная записка @param {string} [want] плитка ждёт места
 * @param {boolean} [fav] режим «Сделать избранным» (записка не красная — это просьба выбрать место)
 */
function pickSheet(ctx, k, note, want, fav = false) {
  const f = fieldsOf(ctx);
  /** @type {Field | null} */
  const fld = k === 'cls' ? f.cls : /** @type {any} */ (f)[k];
  if (!fld) return;
  const shown = Math.min(fld.items.length, ctx.ui.shown?.[k] ?? fld.items.length);
  const on = fld.items.slice(0, shown).map((x) => x.key);
  // выбрано раньше, но на «Бое» не видно (экран стал теснее): говорим и предлагаем место
  const lost = fld.picked ? fld.items.slice(shown) : [];
  if (!note && !want && lost.length) {
    note = `${lost.map((x) => `«${x.n}»`).join(', ')} не ${lost.length > 1 ? 'помещаются' : 'помещается'} на «Бое». Нажмите на плитку в поле, и «${lost[0].n}» встанет на её место.`;
    want = lost[0].key;
  }
  const byKey = new Map(fld.all.map((x) => [x.key, x]));
  const wantIt = want ? byKey.get(want) : undefined;
  // заклинания по кругам подряд, с уроном и без: иначе после «Огненной бури» шли заговоры, и нужное терялось в конце списка
  const pool = fld.all.filter((x) => !on.includes(x.key)).sort((x, y) => (x.lvl ?? 99) - (y.lvl ?? 99));
  // мест в поле окна: сколько поле может показать на этом телефоне (ui.room, одно правило для всех четырёх полей)
  const slots = Math.max(1, Math.min(fld.all.length, Math.max(on.length, ctx.ui.room?.[k] ?? 0)));
  // свободных мест нет, а поставить ещё есть что: сказать, сколько помещается и что делать
  const full = pool.length > 0 && on.length >= slots;
  const save = (/** @type {string[] | undefined} */ list, /** @type {FieldItem | undefined} */ add = undefined) => {
    const r = ctx.play(list ? { t: 'fight.pick', field: k, list } : { t: 'fight.pick', field: k });
    if (r.no) { pickSheet(ctx, k, r.no.n); return; }
    ctx.redraw();
    const now = ctx.ui.shown?.[k];
    if (list && add && now !== undefined && list.length > now) {
      // на этом телефоне столько не видно: шаг назад, плитка ждёт места
      if (r.step) ctx.play({ t: 'undo' });
      ctx.redraw();
      pickSheet(ctx, k, `На «Бое» здесь видно только ${now}. Нажмите на плитку в поле, и «${add.n}» встанет на её место.`, add.key);
      return;
    }
    pickSheet(ctx, k);
  };
  /** Поставить плитку на место i (занятое — меняются местами; пришла из поля — меняются, из списка — та уходит). */
  const placeAt = (/** @type {string} */ key, /** @type {number} */ i) => {
    const list = [...on];
    const from = list.indexOf(key);
    if (i >= list.length) { if (from >= 0) list.splice(from, 1); list.push(key); }
    else if (from >= 0) { [list[from], list[i]] = [list[i], list[from]]; }
    else list[i] = key;
    save(list, from >= 0 ? undefined : byKey.get(key));
  };
  const remove = (/** @type {string} */ key) => save(on.filter((y) => y !== key));

  /** Плитку нажали: её обычная карточка поверх окна, и в ней — убрать плитку с «Боя» или поставить (ОК-6). @param {FieldItem} x */
  const about = (x) => {
    const isOn = on.includes(x.key);
    ctx.drawer.extra((/** @type {HTMLElement} */ acts) => acts.prepend(isOn
      ? softBtn('Убрать с «Боя»', () => { ctx.drawer.back(); remove(x.key); }, 'ft-pick-out')
      : softBtn('Сделать избранным', () => { ctx.drawer.back(); pickSheet(ctx, k, undefined, x.key, true); }, 'ft-pick-out')));
    x.make().click();
  };

  ctx.drawer.show({
    title: `${FIELD_WORDS[k]} на «Бое»`, sub: `на «Бое» ${on.length} из ${fld.all.length}${ctx.sheet.look ? ` · набор облика «${ctx.sheet.look.n}»` : ''}`,
    body: (box) => {
      box.classList.add('ft-pick');
      if (wantIt && fav) {
        const ask = el('div', 'ft-pick-ask');
        ask.append(el('span', '', `Нажмите на плитку в поле: её место займёт «${wantIt.n}».`));
        const no = softBtn('Отмена', () => pickSheet(ctx, k));
        ask.append(no);
        box.append(ask);
      } else if (note) box.append(warnNote(note));
      else box.append(el('p', 'drawer-foot', `Нажмите на плитку — описание. Удержите и перетащите — поставить на нужное место.${full ? ` Все места заняты: на этом экране сюда ${plural(slots, 'помещается', 'помещаются', 'помещается')} ${slots}. Новую плитку положите на ту, которую она заменит.` : ''}`));

      // поле — копия поля «Боя»: та же рамка, тот же знак в углу (без нажатия)
      const field = el('section', k === 'cls' ? 'ft-field is-cls ft-pick-field' : `ft-field is-${k} ft-pick-field`);
      const src = document.querySelector(k === 'cls' ? '.fight .ft-cls .ft-cls-mark' : `.fight .ft-field[data-field="${k}"] .ft-fcoin`);
      if (src) {
        // тот же вид, но не кнопка: нажимать здесь нечего
        const mark = el('span', src.className + ' ft-pick-mark');
        for (const [k2, v] of Object.entries(/** @type {HTMLElement} */ (src).dataset)) mark.dataset[k2] = v || '';
        mark.append(...src.cloneNode(true).childNodes);
        mark.setAttribute('aria-hidden', 'true');
        field.append(mark);
      }
      const grid = el('div', 'ft-grid ft-pick-slots');
      /** @type {HTMLElement[]} */
      const cells = [];
      const cell = (/** @type {FieldItem | undefined} */ x, /** @type {number} */ i) => {
        const c = el('div', 'ft-pick-cell');
        c.dataset.slot = String(i);
        if (x) {
          c.dataset.key = x.key;
          const card = x.make();
          card.tabIndex = -1;
          c.append(card);
          c.setAttribute('role', 'button');
          c.tabIndex = 0;
          c.setAttribute('aria-label', `${x.n}: место ${i + 1}. Нажмите — описание, удержите — переставить`);
        } else {
          c.classList.add('is-free');
          const free = freeTile('Свободно', wantIt ? 'поставить сюда' : 'перетащите плитку', null);
          c.append(free);
          c.setAttribute('aria-label', `Место ${i + 1}: свободно`);
        }
        if (wantIt) {
          // режим замены: плитки поля подрагивают, каждая в свою фазу и чуть своим темпом
          c.classList.add('is-jiggle');
          c.style.setProperty('--wg-d', `${(-Math.random() * 0.3).toFixed(3)}s`);
          c.style.setProperty('--wg-t', `${(0.24 + (i % 3) * 0.025 + Math.random() * 0.02).toFixed(3)}s`);
        }
        cells.push(c);
        return c;
      };
      for (let i = 0; i < slots; i++) grid.append(cell(byKey.get(on[i]), i));
      field.append(grid);
      // та же обёртка, что на «Бое» (.fight.ft-new .ft-fields): рамка, отступы, монета и плитки — по тем же правилам
      const wrap = (/** @type {HTMLElement} */ inner) => { const w = el('div', 'fight ft-new ft-pick-wrap'); const fs = el('div', 'ft-fields'); fs.append(inner); w.append(fs); return w; };
      box.append(wrap(field));

      // поле и подсказка стоят на месте (в них перетаскивают), листается только список ниже (Алексей 2026-12-20)
      const scroll = el('div', 'ft-pick-scroll');
      scroll.append(el('h3', 'ft-h3', pool.length ? 'Можно поставить' : 'Всё уже на «Бое»'));
      const list = el('div', 'ft-grid ft-pick-pool');
      for (const x of pool) {
        const c = el('div', `ft-pick-cell${wantIt && x.key === want ? ' is-want' : ''}`);
        c.dataset.key = x.key;
        const card = x.make();
        card.tabIndex = -1;
        c.append(card);
        c.setAttribute('role', 'button');
        c.tabIndex = 0;
        c.setAttribute('aria-label', `${x.n}. Нажмите — описание, удержите — перетащить в поле`);
        list.append(c);
      }
      scroll.append(wrap(list));
      if (fld.mine) {
        const reset = softBtn('Само: заполнять по порядку', () => save(undefined));
        scroll.append(reset);
      }
      box.append(scroll);

      /** Нажатие (не перетаскивание): в режиме замены — место плитки поля, иначе — описание. @param {HTMLElement} c */
      const tap = (c) => {
        const key = c.dataset.key;
        if (wantIt && c.dataset.slot !== undefined) { placeAt(wantIt.key, Number(c.dataset.slot)); return; }
        const x = key ? byKey.get(key) : undefined;
        if (x) about(x);
      };
      dragCells(box, field, list, tap, (key, slot) => {
        if (slot === undefined) { if (on.includes(key)) remove(key); else pickSheet(ctx, k); return; }
        placeAt(key, slot);
      });
      requestAnimationFrame(() => { wholeWords(grid); wholeWords(list); });
    },
  });
}

const DRAG_HOLD = 300; // мс неподвижного касания до подъёма плитки (короче — это нажатие или прокрутка)
const DRAG_SLOP = 8; // точек: сдвинулся раньше — это прокрутка окна, не перетаскивание

/**
 * Перетаскивание плиток в окне выбора: удержание поднимает плитку (призрак держится за точку касания), место под
 * пальцем отвечает рамкой, отпускание кладёт на место (slot) или в список (slot undefined). Прокрутка окна и жест
 * «потянуть шторку» во время перетаскивания стоят. Короткое касание — tap.
 * @param {HTMLElement} box @param {HTMLElement} field @param {HTMLElement} list
 * @param {(c: HTMLElement) => void} tap @param {(key: string, slot: number | undefined) => void} drop
 */
function dragCells(box, field, list, tap, drop) {
  /** @type {null | {c: HTMLElement, id: number, x0: number, y0: number, timer: any}} */
  let press = null;
  /** @type {null | {c: HTMLElement, ghost: HTMLElement, dx: number, dy: number, over: HTMLElement | null}} */
  let drag = null;
  let eat = false;
  const cellAt = (/** @type {EventTarget | null} */ t) => /** @type {HTMLElement | null} */ (t instanceof Element ? t.closest('.ft-pick-cell') : null);
  const target = (/** @type {number} */ x, /** @type {number} */ y) => {
    const h = document.elementFromPoint(x, y);
    if (!h) return null;
    const c = /** @type {HTMLElement | null} */ (h.closest('.ft-pick-slots .ft-pick-cell'));
    // плитки стоят подряд: над любым свободным местом отвечает то, куда плитка встанет, — первое свободное
    if (c && field.contains(c)) return c.classList.contains('is-free') ? /** @type {HTMLElement} */ (field.querySelector('.ft-pick-cell.is-free')) : c;
    // мимо мест поля, но в окне ниже поля — в список (уходит с «Боя»): список длинный и может быть за краем экрана
    if (list.contains(h) || (box.contains(h) && !field.contains(h) && y > field.getBoundingClientRect().bottom)) return list;
    return null;
  };
  const lift = () => {
    if (!press) return;
    const { c, x0, y0 } = press;
    const key = c.dataset.key;
    press = null;
    if (!key) return;
    const r = c.getBoundingClientRect();
    // призрак в такой же обёртке, как на «Бое», чтобы плитка в пальце выглядела так же
    const ghost = el('div', 'fight ft-new ft-pick-ghost');
    const copy = /** @type {HTMLElement} */ (c.cloneNode(true));
    copy.classList.remove('is-jiggle', 'is-press', 'is-want');
    ghost.append(copy);
    ghost.style.width = `${r.width}px`;
    ghost.style.height = `${r.height}px`;
    ghost.style.left = `${r.left}px`;
    ghost.style.top = `${r.top}px`;
    // в лист, а не в body: краски облика заданы на листе; вне карточки шторки (у неё сдвиг transform)
    (box.closest('.sheet') || document.body).append(ghost);
    c.classList.add('is-src');
    box.classList.add('is-dragging');
    drag = { c, ghost, dx: 0, dy: 0, over: null };
    eat = true;
    move(x0, y0, x0, y0);
  };
  /** @param {number} x @param {number} y @param {number} [x0] @param {number} [y0] */
  const move = (x, y, x0, y0) => {
    if (!drag) return;
    if (x0 !== undefined && y0 !== undefined) { drag.dx = x0; drag.dy = y0; }
    drag.ghost.style.translate = `${(x - drag.dx).toFixed(1)}px ${(y - drag.dy).toFixed(1)}px`;
    const t = target(x, y);
    if (t !== drag.over) { drag.over?.classList.remove('is-over'); drag.over = t; t?.classList.add('is-over'); }
  };
  const end = (/** @type {boolean} */ ok) => {
    if (!drag) return;
    const { c, ghost, over } = drag;
    drag = null;
    over?.classList.remove('is-over');
    box.classList.remove('is-dragging');
    const key = /** @type {string} */ (c.dataset.key);
    const home = !ok || !over || over === c || (over === list && !field.contains(c));
    // плитка доезжает туда, куда её положили (или назад, если отпустили мимо), и ложится
    const to = (home ? c : over === list ? list : over).getBoundingClientRect();
    const from = ghost.getBoundingClientRect();
    ghost.classList.add('is-drop');
    ghost.style.translate = `${(to.left - parseFloat(ghost.style.left)).toFixed(1)}px ${(over === list && !home ? Math.min(to.top, innerHeight - from.height) - parseFloat(ghost.style.top) : to.top - parseFloat(ghost.style.top)).toFixed(1)}px`;
    setTimeout(() => {
      ghost.remove();
      c.classList.remove('is-src');
      if (home) return;
      drop(key, over === list ? undefined : Number(over.dataset.slot));
    }, 190);
  };
  const clear = () => { if (press) clearTimeout(press.timer); press = null; };

  box.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || drag) return;
    const c = cellAt(e.target);
    if (!c || !c.dataset.key) return;
    clear();
    const p = { c, id: e.pointerId, x0: e.clientX, y0: e.clientY, timer: /** @type {any} */ (0) };
    p.timer = setTimeout(() => { if (press === p) lift(); }, DRAG_HOLD);
    press = p;
    c.classList.add('is-press');
  });
  box.addEventListener('pointermove', (e) => {
    if (drag) { e.preventDefault(); e.stopPropagation(); move(e.clientX, e.clientY); return; }
    if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > DRAG_SLOP) { press.c.classList.remove('is-press'); clear(); }
  });
  // пока плитка в пальце, окно не листается и шторка не тянется вниз
  box.addEventListener('touchmove', (e) => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  const up = (/** @type {PointerEvent} */ e) => {
    box.querySelectorAll('.is-press').forEach((n) => n.classList.remove('is-press'));
    if (drag) { end(e.type === 'pointerup'); return; }
    clear();
  };
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
  // сама плитка-кнопка внутри клетки не нажимается: нажатие ведёт окно (описание или выбор места)
  box.addEventListener('click', (e) => {
    const c = cellAt(e.target);
    if (!c) return;
    e.stopPropagation();
    e.preventDefault();
    if (eat) { eat = false; return; }
    if (c.classList.contains('is-free') && !c.classList.contains('is-jiggle')) return;
    tap(c);
  }, true);
  box.addEventListener('keydown', (e) => {
    const c = cellAt(e.target);
    if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(c); }
  });
  box.addEventListener('contextmenu', (e) => { if (cellAt(e.target)) e.preventDefault(); });
}

/** «Чародей и тифлинг»: классы и раса героя. @param {any} ctx */
function clsTitle(ctx) {
  const { hero, sheet, rules } = ctx;
  const parts = Object.keys(sheet.levels || {}).map((c, i) => {
    const n = rules.classes?.get?.(c)?.n || c;
    return i ? n.toLowerCase() : n;
  });
  const race = rules.races?.get?.(hero.build?.race)?.n;
  if (race) parts.push(parts.length ? race.toLowerCase() : race);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} и ${parts[parts.length - 1]}` : parts[0] || 'Умения';
}

/**
 * Полоса ячеек заклинаний над всеми блоками «Боя» (Алексей 2026-12-19, схема В: ячейки тратят заклинания, а не умения
 * класса, — значит, место ячеек над заклинаниями). Девять мест одной ширины: римская цифра, под ней камешки 2×2;
 * круги, которых у героя нет, серые. Ячейки договора колдуна — на месте своего круга и своим знаком; есть у этого круга и
 * обычные — стоят рядом (их бывает до шести: 3×2). Нет ячеек — полосы нет.
 * Нажатие — окно ячеек (вернуть, сделать из единиц чародейства и т.п.).
 * @param {any} ctx @returns {HTMLElement | null}
 */
function slotBar(ctx) {
  const s = ctx.sheet;
  // в облике, где ячейки тратить не на что, полосы нет: место плиткам
  if (!s.shows.slots) return null;
  /** @type {Map<number, any>} */
  const by = new Map((s.slotsPay || []).filter((/** @type {any} */ x) => x.max || x.left).map((/** @type {any} */ x) => [x.lvl, x]));
  if (!by.size) return null;
  const bar = btn('tk-slots ft-slotbar', () => slotsSheet(ctx));
  bar.setAttribute('aria-label', `Ячейки заклинаний: ${[...by].map(([l, x]) => `${roman(l)} круг ${x.left} из ${x.max}${x.pact ? `, договора ${x.pact.left} из ${x.pact.max}` : ''}`).join(', ')}`);
  for (let l = 1; l <= 9; l++) {
    const x = by.get(l);
    const g = el('span', x ? 'tk-slot' : 'tk-slot is-none');
    g.dataset.lvl = String(l);
    g.append(el('b', '', roman(l)));
    const pips = el('span', 'pips'), gems = x ? slotGems(x, { cls: 'pip-gem' }) : [];
    pips.classList.toggle('is-many', gems.length > 4);
    pips.append(...gems);
    g.append(pips);
    bar.append(g);
  }
  return bar;
}

/**
 * Блок класса и расы внизу «Боя»: умения, которыми герой управляет собой (Поток хаоса, ячейки ↔ единицы, Ярость,
 * Второе дыхание, расовое). Знак класса в углу — выбор, что держать здесь, когда умений больше, чем мест.
 * Ячейки стоят полосой над заклинаниями (slotBar), здесь только запасы класса и расы. Запас, который тратит одно умение,
 * живёт внутри его плитки. Общий запас («Ци · 20/20») — полоской над плитками; раньше он был заголовком между плитками,
 * начинал новый ряд, и рядом с одиночной плиткой оставалось место, которое нельзя было занять (Алексей 2026-12-23:
 * «ставятся на одно место, но занимают два»). Теперь плитки стоят подряд по 2, ровно в том порядке, как их поставил игрок.
 * Нет умений — блока нет. Что в блоке и в каком порядке, решает ядро (core/places.js: fightPlaces → cls, pools).
 * @param {any} ctx @param {{id: string, all: FieldItem[], items: FieldItem[], picked: boolean, mine: boolean}} l @param {string[]} pools
 * @param {import('../../core/places.js').PlaceList} elements приёмы стихий: своё поле над умениями
 * @returns {Field | null}
 */
function clsBlock(ctx, l, pools, elements) {
  const s = ctx.sheet;
  // свои полосы: кости псионики, безделушки души, астральное тело, остальные механики (own.js)
  const bars = [...psiBars(ctx), ...soulBars(ctx), ...astralBars(ctx), ...ownBars(ctx)];
  if (!l.all.length && !elements.items.length && !bars.length) return null;
  const field = el('section', 'ft-cls');
  field.dataset.field = 'cls';
  const head = el('div', 'ft-cls-h');
  // «Жрец и полуэльф» новичку непонятно (шаг 2 доделки): что это за блок — словами; чьи умения — знак в углу и шторка
  head.append(partHead('Умения класса и расы', { s: true }));
  const grid = el('div', 'ft-grid ft-cls-grid');
  // у блока класса не монета (монета переворачивается от хода), а знак класса в углу — один, скруглённый квадрат
  // той же матовой выделки, что монеты хода (Алексей 2026-12-15; раньше было два знака веером — класс и раса).
  // Нажатие — выбор плиток
  const mark = btn('ft-cls-mark', () => pickSheet(ctx, 'cls'));
  mark.setAttribute('aria-label', `${clsTitle(ctx)}. Нажмите — выбрать, что держать на «Бое»`);
  const card = (/** @type {string} */ k, /** @type {string} */ svg) => { const c = el('span', `ft-fan is-${k}`); c.innerHTML = svg || raceGlyph(undefined); return c; };
  // у героя нескольких классов знак того, которого больше: тот же, что на главной
  mark.append(card('cls', classGlyph(mainClass(ctx.hero))));
  field.append(mark, head, grid);
  // общие запасы (их у героя не больше двух) — одной полоской над плитками: на ней остаток, на плитке — цена тем же знаком.
  // Свой запас одного умения живёт в его плитке
  const strip = el('div', 'ft-cls-gs');
  // полоса своего умения открывает его окно
  head.after(...bars, strip);
  // приёмы стихий: своё место внутри блока; без них место умений — весь блок
  const el4 = elementField(elements, (a) => clsChip(ctx, a));
  strip.after(...el4.els);
  (elements.items.length ? grid : field).dataset.place = l.id;
  /** @param {string} g @param {number} _ @param {string[]} two сколько полосок в строке: две — имя короткое */
  const poolHead = (g, _, two) => {
    const r = s.res[g];
    const h = el('div', 'ft-cls-g is-pool');
    const nm = el('span', 'ft-cls-gn', (two.length > 1 && shortStock(r.n || '')) || r.n || g);
    // название запаса открывает его описание (как названия в шторках); строка заголовка — подпись, не кнопка
    const ref = srcRef(ctx, r.src);
    if (ref && hasDesc(ctx, ref)) nm.dataset.desc = ref;
    h.append(nm);
    h.dataset.res = g;
    h.setAttribute('aria-label', `${r.n || g}: ${leftOf(r.left, r.max)}`);
    h.append(resPips(r.left, r.max, resLook(g, r.src), 6));
    return h;
  };
  /** Полоска: запасы тех плиток, что видны. @param {FieldItem[]} shown */
  const top = (shown) => {
    el4.fit();
    const uses = [...shown, ...elements.items];
    strip.replaceChildren(...pools.filter((g) => s.res[g] && !BAR_POOLS.includes(g) && uses.some((x) => x.g === g)).map(poolHead));
    strip.hidden = !strip.childElementCount;
    strip.classList.toggle('is-two', strip.childElementCount > 1);
  };
  return { id: l.id, field, grid, cols: 2, kind: 'cls', items: l.items, all: l.all, picked: l.picked, mine: l.mine, empty: '', top };
}

/** Камешки запаса: больше many (8) — числом. @param {number} left @param {number} max @param {string} look классы знака (resLook) @param {number} [many] */
function resPips(left, max, look, many = 8) {
  const box = el('span', 'ft-pips');
  if (max > many) { box.append(el('i', `pip ${look}`), el('b', 'ft-pips-n', `${left}`), el('small', '', `/${max}`)); return box; }
  for (let i = 0; i < max; i++) { const p = el('i', `pip ${look}`); if (i >= left) p.classList.add('is-spent'); box.append(p); }
  return box;
}

/**
 * Плитка умения класса или расы: общая плитка (tile.js). Запас одного умения — на плитке («сколько осталось»),
 * общий запас — заголовком группы, на плитке его цена: это решает tile.js одинаково для всех окон.
 * @param {any} ctx @param {any} a
 */
function clsChip(ctx, a) {
  return tile(ctx, { kind: 'act', act: a }, () => actSheet(ctx, a), { cls: 'ft-cl' });
}

/** Цена атаки, оружие в руках, списки боя — из ядра (core/places.js); здесь короткие имена для окон «Боя». */
const atkCost = (/** @type {any} */ ctx, /** @type {any} */ a) => (a.kind === 'spell' ? costNow(ctx.sheet, attackCost(ctx.hero, ctx.rules, a)) : attackCost(ctx.hero, ctx.rules, a));
const held = (/** @type {any} */ ctx, /** @type {any} */ a) => heldWeapon(ctx.hero, a);
const attackList = (/** @type {any} */ ctx) => fightAttacks(ctx.hero, ctx.sheet);
// ——— ход, справка, отмена ———

/** Почему второго хода Вора нет (ядро решает; пусто — можно). @param {any} ctx */
function secondWhy(ctx) {
  return secondWhyCore(/** @type {any} */ ({ st: ctx.hero.state || {}, sheet: () => ctx.sheet }));
}

// isAuto, autoMark живут в tile.js (плитка решает «само» одна на все окна)

/**
 * Когда умение «само» срабатывает, словами: «Срабатывает само: вы попали атакой по существу.»
 * @param {any} ctx @param {any} a
 */
export function autoWords(ctx, a) {
  const raw = ctx.rules.acts?.get?.(a.id)?.a || a;
  const when = /** @type {string[]} */ ([]).concat(raw.when ?? []).flatMap((w) => String(w).split(','))
    .map((w) => /** @type {Record<string, string>} */ (TRIGGERS)[w.trim()]).filter(Boolean)
    .map((w) => w.replace(/ \([^)]*\)$/, ''));
  return when.length ? `Срабатывает само: ${[...new Set(when)].join('; или ')}. Нажимать ничего не нужно.` : 'Срабатывает само. Нажимать ничего не нужно.';
}

/**
 * Волна после заклинания: ask — вопрос с двумя кнопками, иначе карточка волны целиком (единица уже выпала).
 * @param {any} ctx @param {boolean} ask
 */
export function surgeOpen(ctx, ask) {
  const a = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === SURGE_ACT);
  if (!a) return;
  forgetTap();
  // плитка волны живёт в «Запасах»: карточка выходит из их кнопки, а открыты они на листе (компьютер) — из самой плитки
  const at = [...document.querySelectorAll('.foot-stocks, .op [data-res="surge"]')].find((x) => /** @type {HTMLElement} */ (x).offsetHeight);
  if (at) anchorNext(at);
  ctx.drawer.push({
    title: actN(a), sub: !ask ? 'после заклинания' : surgeTable(ctx)?.slot ? 'Бросать необязательно: не хотите, просто закройте' : 'Мастер попросил бросок? Если нет, просто закройте',
    body: (/** @type {HTMLElement} */ box) => {
      const flow = el('div', 'ft-flow');
      actsOf(box).append(flow);
      ctx.useFlow?.(flow, { name: actN(a), tile: () => useHead({ ...tileOf(ctx, { kind: 'act', act: a }), gist: '' }, actRef(ctx, a))() });
      useMark(flow, true);
      surgeCard(ctx, flow, true);
    },
  });
}

/** Справка «?» в общей шапке героя на «Бое» и «Призванных». @param {any} ctx */
export const fightTop = (ctx) => ({ help: () => helpSheet(ctx) });

/*
 * Переворот монеты (physical-truth-effects). Причина: ход потратил действие (или вы закончили ход).
 * Носитель: сама монета. Контакт: палец поддевает край — монета подлетает к глазам, переворачивается
 * вокруг вертикальной оси и падает обратно на своё место; при касании стола чуть оседает (тяжёлая, металл)
 * и замирает другой стороной. Ничего не светится, ничего не вылетает; одна монета — один толчок.
 * Перевернулась только та, чья сторона сменилась; при повторной перерисовке не играет.
 */
/** @param {Record<string, string>} prev прошлые стороны монет @param {string} k @param {boolean} back
 *  @param {() => void} onTap @param {Node | null} front @param {Node | null} backFace */
export function coin(prev, k, back, onTap, front, backFace) {
  const g = btn('ft-gem', onTap);
  g.dataset.gem = k;
  const side = back ? 'b' : 'f';
  if (back) g.classList.add('is-spent');
  const inner = el('span', 'ft-coin-in');
  const f = el('span', 'ft-face is-front');
  const b = el('span', 'ft-face is-back');
  if (front) f.append(front);
  if (backFace) b.append(backFace);
  inner.append(f, b);
  if (prev[k] && prev[k] !== side) inner.classList.add(back ? 'flip-to-back' : 'flip-to-front');
  prev[k] = side;
  g.append(inner);
  return g;
}

/** Монета хода (только в бою; вне боя на её месте кнопка «Начать бой»): на ней только номер раунда, без значка (Алексей
 * 2026-12-29). Ваш ход — монета золотая, нажал — ход окончен, она перевернулась тёмной стороной; нажал ещё — снова ваш ход. @param {any} ctx @param {any} ts @param {Record<string,string>} prev */
function turnCoin(ctx, ts, prev) {
  const round = ts?.round ? `Раунд ${ts.round}` : '';
  const side = () => {
    const n = el('span', 'ft-turn-n');
    if (round) n.append(el('small', '', 'Раунд'), ' ', el('b', '', `${ts.round}`));
    return n;
  };
  const g = coin(prev, 'turn', !!ts && !ts.me, () => turnTap(ctx), side(), side());
  g.classList.add('ft-turn-coin');
  if (!ts) g.classList.add('is-idle');
  else if (ts.me) g.classList.add('is-me');
  g.setAttribute('aria-label', !ts ? 'Ход: бой не идёт' : `${round ? `${round}. ` : ''}${ts.me ? 'Ваш ход: нажмите, чтобы закончить' : 'Ожидание: нажмите, когда настанет ваш ход'}`);
  return g;
}

/** Нажатие на монету хода. @param {any} ctx */
function turnTap(ctx) {
  const ts = turnState(ctx);
  if (!ts) { turnSheet(ctx); return; }
  if (ts.me) {
    if (askRage(ctx)) return;
    // есть что сделать перед концом хода (Дух-защитник) — сначала шторка хода
    if (offers(ctx.hero, { t: 'turn-end' }, ctx.rules).list.length || says(ctx.sheet, 'turn-end').length) { turnSheet(ctx); return; }
    const r = ctx.play({ t: 'turn.end' });
    ctx.redraw();
    if (r.no) turnSheet(ctx, r.no.n);
    return;
  }
  // у Вора в первом раунде впереди может быть второй ход: какой из двух настал, знает только игрок (ПВ-20)
  if (!secondWhy(ctx)) { turnSheet(ctx); return; }
  myTurn(ctx);
}

/** Начать свой ход (и бой, если не идёт); есть что сделать в начале хода — шторка хода скажет. @param {any} ctx */
function myTurn(ctx) {
  const fresh = !turnState(ctx);
  const r = ctx.play({ t: 'turn.start' });
  ctx.redraw();
  if (r.no) { turnSheet(ctx, r.no.n); return; }
  const start = offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto);
  const surge = turnSurge(ctx, r, start);
  // бой только начался, и умению есть что сказать (Воровские рефлексы, Дикий инстинкт): окно открывается один раз за бой
  if (start.length || surge || (fresh && says(ctx.sheet, 'start').length)) turnSheet(ctx, surge, start.length ? start : undefined);
}

/**
 * Волна «каждый ход» в шторке хода; выбор из двух исходов доигрывается там же, и то, что можно в начале хода, остаётся.
 * @param {any} ctx @param {any} r @param {any[]} start
 */
function turnSurge(ctx, r, start) {
  return surgeTurn(ctx, r, (draw) => turnSheet(ctx, draw, start.length ? start : undefined));
}

/** Отмена как в листах Филиппа и Арадии: круглая кнопка со стрелкой назад, одно нажатие возвращает последний шаг. @param {any} ctx */
export function undoBtn(ctx) {
  const b = btn('ft-ic ft-undo', () => {
    if (!ctx.canUndo) { undoSheet(ctx); return; }
    const r = ctx.play({ t: 'undo' });
    ctx.redraw();
    if (r.no) undoSheet(ctx, r.no);
  });
  b.setAttribute('aria-label', 'Отменить последнее');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  if (!ctx.canUndo) b.classList.add('is-quiet');
  return b;
}

/**
 * Включить или выключить бой повторным нажатием на вкладку «Бой» (Алексей 2026-12-13, как в листе Филиппа);
 * вне боя то же делает кнопка «Начать бой» в шторке монеты хода (Алексей 2026-12-14). Вход ничего не бросает (инициативу у многих считает мастер; для своих
 * бросков есть «Инициатива» в левой шторке) и сразу начинает ход героя «Раунд 1». Выход — одним шагом,
 * «Отменить» его возвращает. @param {any} ctx
 */
export function toggleFight(ctx) {
  ctx.drawer.hide();
  if (turnState(ctx)) {
    const r = ctx.play({ t: 'fight.end' });
    ctx.redraw();
    if (r.no) turnSheet(ctx, r.no.n);
    return;
  }
  myTurn(ctx);
}

/** Что значит «застали врасплох» за этим столом (rules.play.surprise). @type {Record<string, string>} */
const SURP = {
  'skip-turn': 'Вас застали врасплох: в этот ход ни действий, ни передвижения. Реакция вернётся, когда ход закончится.',
  'init-dis': 'Вас застали врасплох: инициативу бросаете с помехой. Сам ход обычный.',
};
/** Слова о внезапности, пока она что-то меняет. @param {any} ctx @param {any} ts */
const surpWords = (ctx, ts) => {
  const how = ctx.rules.play?.surprise;
  return ctx.hero.state.turn?.surp && (how === 'skip-turn' || ts.init === undefined) ? SURP[how] || '' : '';
};

/** Мастер сказал, что героя застали врасплох. Бой не идёт — он начинается. @param {any} ctx */
function surprised(ctx) {
  const on = turnState(ctx), dis = ctx.rules.play?.surprise === 'init-dis';
  const begin = () => { const r = ctx.play({ t: 'fight.start', surp: true }); return { r, r2: !r.no && !on ? ctx.play({ t: 'turn.start' }) : r }; };
  // помеха меняет инициативу: окно стоит, пока её не бросят или не прочтут новую
  const { r, r2 } = dis ? ctx.stay('дальше инициатива с помехой', begin) : begin();
  ctx.redraw();
  // инициатива уже была брошена: к ней докинут второй кубик, берётся меньший
  const late = !r2.no && !r.out.alert && dis && on?.init !== undefined ? `Вас застали врасплох: к инициативе докинут второй кубик. ${initLine(ctx)}` : '';
  turnSheet(ctx, r2.no ? r2.no.n : r.out.alert ? 'Вас врасплох не застать: ход обычный.' : late);
}

/** Шторка хода: мой ход, закончить ход; вне боя — «Начать бой»; выключается бой вкладкой «Бой». @param {any} ctx @param {string | ((box: HTMLElement) => void)} [note] слова сверху или что там нарисовать @param {any[]} [after] что можно в начале хода */
function turnSheet(ctx, note, after) {
  const ts = turnState(ctx);
  ctx.drawer.show({
    title: ts ? (ts.round ? `Раунд ${ts.round}` : 'Бой начался') : 'Бой',
    sub: ts ? [ts.me ? 'ваш ход' : 'ходят другие', ts.init !== undefined ? `инициатива ${ts.init}` : ''].filter(Boolean).join(' · ') : 'бой не идёт',
    body: (box) => {
      if (typeof note === 'function') { note(box); const m = el('i'); m.hidden = true; box.append(moreMark(m, 'волну хода доигрывают здесь')); }
      else if (note) box.append(el('p', 'ft-note', note));
      // начало хода: что делается сейчас (Защищённый разум, Аура завоевания, Ужасающий засадчик)
      if (ts?.me && after) { box.append(moreMark(el('h3', 'ft-h3', 'В начале хода можно'), 'в начале хода есть что сделать')); offerTiles(ctx, box, after); }
      /** @param {string} label @param {any[]} cmds @param {(r: any, start: any[]) => string | ((box: HTMLElement) => void) | undefined} [after] @param {typeof deedBtn} [make] */
      const go = (label, cmds, after, make = deedBtn) => {
        box.append(make(label, () => {
          if (cmds.some((c) => c.t === 'turn.end') && askRage(ctx)) return;
          let last = null;
          for (const c of cmds) {
            const r = ctx.play(c);
            if (r.no) { ctx.redraw(); turnSheet(ctx, r.no.n); return; }
            last = r;
          }
          ctx.redraw();
          const start = cmds.some((c) => c.t === 'turn.start') ? offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto) : [];
          turnSheet(ctx, after ? after(last, start) : '', start.length ? start : undefined);
        }));
      };
      if (!ts) {
        // «Начать бой» прямо здесь (Алексей 2026-12-14: «чтобы можно было и там, и тут»): то же, что второе нажатие на вкладку
        box.append(startBtn(() => toggleFight(ctx)));
        box.append(softBtn('Начать бой: меня застали врасплох', () => surprised(ctx)));
        say(box, `Когда мастер объявит бой, нажмите «Начать бой» здесь или ещё раз вкладку «Бой» ${tabsAt()}: лист начнёт считать ход, вкладка станет красной. Ещё одно нажатие на неё закончит бой.`);
        say(box, 'Кубик инициативы сам не бросается: если бросаете сами, ' + byScreen('он в левой шторке', 'он на странице бросков', 'он в левой шторке') + '. В свой ход у вас есть действие, бонусное действие (если умение или заклинание его даёт) и передвижение; реакция одна на раунд и возвращается в начале вашего хода.');
        return;
      }
      if (ts.me) {
        const surp = surpWords(ctx, ts);
        if (surp) say(box, surp);
        if (!surp || ctx.rules.play?.surprise !== 'skip-turn') say(box, gemsText(ts));
        if (ts.round === 1 && !ts.second) remind(ctx, box, 'start');
        remind(ctx, box, 'turn-end', undefined, { pre: 'в конце хода ' });
        // в конце хода (Дух-защитник): до кнопки «Закончить ход»
        const endOffers = offers(ctx.hero, { t: 'turn-end' }, ctx.rules);
        if (endOffers.list.length) { box.append(el('h3', 'ft-h3', 'Перед концом хода можно')); offerTiles(ctx, box, endOffers.list); }
        go('Закончить ход', [{ t: 'turn.end' }], () => 'Ход окончен. Реакция остаётся до начала вашего следующего хода.');
      } else {
        // Воровские рефлексы: в первом раунде второй ход на инициативе − 10
        const second = !secondWhy(ctx);
        say(box, `Ходят другие. Реакцией можно ответить на чужое действие: например, Щитом, когда по вам попали.${second ? '' : ' Когда очередь дойдёт до вас, нажмите «Мой ход».'}`);
        if (second) {
          say(box, `Воровские рефлексы: в первом раунде у вас ещё один ход${ts.init !== undefined ? `, на инициативе ${ts.init - 10}` : ', на инициативе − 10'}. Когда до него дойдёт очередь, нажмите «Второй ход». Если раунд уже закончился, нажмите «Мой ход в раунде 2».`);
          go('Второй ход', [{ t: 'turn.start', second: true }], (r, start) => turnSurge(ctx, r, start));
        }
        go(second ? 'Мой ход в раунде 2' : 'Мой ход', [{ t: 'turn.start' }], (r, start) => turnSurge(ctx, r, start), second ? softBtn : deedBtn);
      }
      // инициатива брошена, ходы только начинаются: поменяться местом с союзником (Бдительный)
      const swap = ts.init !== undefined && ts.round <= 1 ? offers(ctx.hero, { t: 'init' }, ctx.rules).list.filter((/** @type {any} */ o) => o.can) : [];
      if (swap.length) { box.append(el('h3', 'ft-h3', 'Сразу после инициативы можно')); offerTiles(ctx, box, swap); }
      if (ts.init === undefined) go('Бросить инициативу', [{ t: 'roll.init', ...(ctx.adv ? { adv: ctx.adv } : {}) }], () => initLine(ctx), softBtn);
      box.append(softBtn('Закончить бой', () => toggleFight(ctx)));
    },
  });
}

/** Где стоят вкладки: лёжа на планшете и на компьютере они сбоку. */
const tabsAt = () => (wide() === 'land' || wide() === 'desk' ? 'слева' : 'внизу');

/** «Инициатива 17 (к20: 12)» из последнего броска. @param {any} ctx */
function initLine(ctx) {
  const r = [...(ctx.hero.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'init');
  return r ? `Инициатива ${r.total} (к20: ${d20Text(r)}).` : '';
}

/** Что осталось в ходу словами. @param {any} ts */
function gemsText(ts) {
  const left = [ts.action && 'действие', ts.bonus && 'бонусное действие', ts.reaction && 'реакция'].filter(Boolean);
  return left.length ? `Осталось: ${left.join(', ')}.` : 'Действие и бонусное действие потрачены. Если больше ничего не делаете, закончите ход.';
}

/** Справка: как читать экран. */
function helpSheet(ctx) {
  helpWindow((spec) => ctx.drawer.show(spec), {
    title: 'Как устроен бой',
    parts: /** @type {import('./help.js').HelpPart[]} */ ([
      ['Действие, бонусное, реакция', 'что можно успеть за ход', (box) => {
        const legend = el('div', 'ft-legend');
        // цвет рамки кнопки = цена хода (знаков на кнопках нет, Алексей 2026-12-14)
        for (const [k, w, t] of [['ta', 'Действие', ': одно за ход. Атака, заклинание, Рывок, Уклонение.'], ['tb', 'Бонусное действие', ': одно за ход, только если умение или заклинание его даёт.'], ['tr', 'Реакция', ': одна до начала вашего следующего хода, можно и в чужой ход.']]) {
          const r = el('p', 'drawer-text ft-leg');
          const ws = linkDesc(el('span', 'mk-time mk-' + k, w), k === 'tr' ? 'rule:reaction' : 'rule:action');
          r.append(ws, t);
          legend.append(r);
        }
        box.append(legend);
        say(box, 'Рамка плитки того же цвета, что монета. Потратили действие — монета переворачивается. Тусклая плитка всё равно нажимается: окно скажет, что сделать.');
      }],
      ['Как начать и закончить бой', 'монета хода, чья очередь', `Начать: «Начать бой» наверху или «Бой» ${tabsAt()}, когда вкладка уже открыта. Закончить: нажать на вкладку «В бою» (так она зовётся, пока идёт бой) или «Закончить бой» в окне раунда.\nВ бою на месте кнопки монета хода, на ней номер раунда. Золотая — ваш ход: нажмите, когда закончили. Тёмная — ходят другие: нажмите, когда очередь дойдёт до вас.`],
      ['Атака и урон', 'что сказать мастеру', 'Нажмите «Бросить атаку» и назовите число мастеру. Он скажет «попал» или «мимо». После попадания лист сам предложит, что добавить к урону, и бросит урон одним разом.'],
      ['Метка на враге', 'Сглаз, Метка охотника и подобные', 'Наложили метку — на плитках оружия появится её знак, а перед ударом лист спросит, по кому вы бьёте: «По отмеченному» или «По другому». Добавка к урону идёт только по отмеченному. Враг упал — нажмите на метку в «Действует сейчас»: её можно перенести на другого.'],
      ['Хиты', 'урон и лечение', 'Нажмите на сердце, чтобы записать урон или лечение. Лист сам проверит концентрацию и спасброски от смерти и скажет, чем можно ответить.'],
      ['Отменить шаг', 'стрелка «↶» наверху', 'Возвращает последний шаг. Выпавшее на кубиках не отменяется.'],
      ['Нижний ряд', 'звезда, три кнопки, луна', 'Тот же, что на «Персонаже». Звезда: вдохновение от мастера. «Де/бафф»: что на вас наложили другие, помощь или вред. «Состояния»: отравлен, сбит с ног и другие. «Запасы»: кости хитов и всё, что возвращает отдых. Луна: отдых.'],
      ...barHelp(ctx),
    ]),
  });
}

/** Подпись шага для «Отменить». @param {any} ctx @param {any} cmd */
function stepName(ctx, cmd) {
  if (!cmd) return 'последний шаг';
  const sp = (/** @type {string} */ id) => ctx.rules.spells.get(id)?.n;
  const act = (/** @type {string} */ id) => basicAct(ctx.rules, id)?.n || ctx.sheet.acts.find((/** @type {any} */ a) => a.id === id)?.n || ctx.rules.acts.get(id)?.a?.n || id;
  const row = (/** @type {string} */ w) => ctx.sheet.attacks.find((/** @type {any} */ a) => a.uid === w || a.with === w)?.n || sp(w) || w;
  switch (cmd.t) {
    case 'cast': return `заклинание «${sp(cmd.spell) || cmd.spell}»`;
    case 'attack': return cmd.mode === 'dmg' || cmd.mode === 'crit' ? `урон: ${row(cmd.with)}` : cmd.mode === 'miss' ? `промах: ${row(cmd.with)}` : `атака: ${row(cmd.with)}`;
    case 'use': return `«${act(cmd.act)}»`;
    case 'hp.damage': return `урон ${cmd.n}`;
    case 'hp.heal': return `лечение ${cmd.n}`;
    case 'hp.temp': return `временные хиты ${cmd.n}`;
    case 'foe.add': return 'новая цель';
    case 'roll.init': return 'бросок инициативы';
    case 'turn.start': return ctx.hero.state?.turn?.round === 1 ? 'начало боя' : 'начало хода';
    case 'fight.end': return 'конец боя';
    case 'ammo.pick': return 'подобранные боеприпасы';
    case 'roll.death': return 'спасбросок от смерти';
    case 'conc.check': return 'спасбросок концентрации';
    case 'summon.hurt': return `урон ${cmd.n}: ${sumName(ctx, cmd.uid)}`;
    case 'summon.heal': return `лечение ${cmd.n}: ${sumName(ctx, cmd.uid)}`;
    case 'summon.attack': return `${cmd.mode === 'dmg' || cmd.mode === 'crit' ? 'урон' : 'атака'}: ${sumName(ctx, cmd.uid)}`;
    case 'summon.use': case 'summon.order': case 'summon.turn': case 'summon.cond': case 'summon.end': return `${COMMANDS[cmd.t].n}: ${sumName(ctx, cmd.uid)}`;
    default: return COMMANDS[cmd.t]?.n || 'последний шаг';
  }
}

/** Имя призванного по uid. @param {any} ctx @param {string} uid */
const sumName = (ctx, uid) => (ctx.sheet.sum || []).find((/** @type {any} */ x) => x.uid === uid)?.n || 'призванный';

/** Отменить: что именно вернётся, кнопкой. */
function undoSheet(ctx, no) {
  ctx.drawer.show({
    title: 'Отменить',
    body: (box) => {
      if (no?.code === 'party') { say(box, `${no.n}.`); return; } // монеты этого шага уже в общей казне (store/post.js)
      if (no?.code === 'party-last') { // последним было перекладывание с партией: сам ход ещё не отменён
        say(box, `${no.n}.`);
        box.append(softBtn('Открыть «Партию»', () => { ctx.drawer.hide(); ctx.go('party'); }));
        return;
      }
      if (!ctx.canUndo) { say(box, 'Отменять нечего: на этом устройстве шагов ещё не было.'); return; }
      say(box, `Вернуть: ${stepName(ctx, ctx.lastCmd)}. Лист станет таким, каким был до этого шага. Что выпало на кубиках, не отменяется: кубик честный.`);
      const b = deedBtn('Отменить', () => {
        const r = ctx.play({ t: 'undo' });
        ctx.redraw();
        if (r.no) { out.textContent = r.no.n; return; }
        undoSheet(ctx);
      });
      const out = el('p', 'drawer-foot');
      box.append(b, out);
    },
  });
}

// ——— цели боя ———

/** Живые цели и выбранная (выбор живёт в ctx.ui между перерисовками). @param {any} ctx */
function foesOf(ctx) {
  /** @type {any[]} */
  const foes = ctx.hero.state?.foes || [];
  let pick = foes.find((f) => f.id === ctx.ui.foe && !f.down);
  if (!pick) pick = foes.find((f) => !f.down);
  ctx.ui.foe = pick?.id;
  return { foes, pick };
}

/** Цель, по которой бьём сейчас (для attack/cast). @param {any} ctx */
export function pickedFoe(ctx) {
  // метки стоят: бьём по отмеченному, пока не выбрали «Другой» (mark.js markSwitch)
  const on = marksNow(ctx).map((a) => a.opts.foe);
  if (on.length) return ctx.ui.foe === OTHER || on.includes(ctx.ui.foe) ? ctx.ui.foe : on[0];
  return foesOf(ctx).pick?.id;
}

/**
 * Вторая цель «Удвоенного заклинания»: книга велит взять другое существо, поэтому предлагаем не того, в кого уже летело.
 * @param {any} ctx @param {string | undefined} was в кого первый бросок @returns {string | undefined}
 */
export function otherFoe(ctx, was) {
  if (was === undefined) return undefined;
  const on = marksNow(ctx).map((a) => a.opts.foe);
  return on.find((x) => x !== was) ?? (was === OTHER ? undefined : OTHER);
}

/** Метки героя на цели: имя эффекта и запись (для переноса). @param {any} ctx @param {string} foe */
function marksOn(ctx, foe) {
  return (ctx.hero.state?.act || []).filter((/** @type {any} */ a) => markedBy(a).includes(foe)).map((/** @type {any} */ a) => {
    const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : ctx.rules.acts.get(a.id)?.a;
    const eff = rec?.eff;
    return { a, n: rec?.n || a.id, move: moveCost(ctx.sheet, eff), spent: a.opts?.spent };
  });
}

/** Кнопка цели: имя и метки на ней. */
function foeChip(ctx, f, on) {
  const marks = marksOn(ctx, f.id);
  const sub = f.down ? (marks.some((m) => m.move) ? 'упал · перенести метку' : 'упал') : marks.map((m) => m.n).join(', ');
  const b = wayTile(f.n, sub, () => {
    if (!on && !f.down) { ctx.ui.foe = f.id; ctx.redraw(); ctx.leave(); return; }
    foeSheet(ctx, f.id);
  }, 'ft-foe' + (f.down ? ' is-down' : ''));
  b.dataset.foe = f.id;
  setPicked(b, on);
  return b;
}

/** Все цели (когда в строку не влезли). */
function allFoesSheet(ctx) {
  const { foes } = foesOf(ctx);
  ctx.drawer.show({
    title: 'Цели боя', sub: `${foes.length} ${plural(foes.length, 'цель', 'цели', 'целей')}`,
    body: (box) => {
      say(box, 'Нажмите цель, чтобы бить по ней. Ещё раз — её шторка: имя, «упала», перенос метки.');
      box.append(tray('foes', foes.map((/** @type {any} */ f) => foeChip(ctx, f, f.id === ctx.ui.foe))));
    },
  });
}

/**
 * Шторка цели: метки, перенос, «0 хитов», «ушла из боя», имя. Из списка целей ложится поверх него («Назад»);
 * обновление после дела (fresh) заменяет страницу: имя могло смениться.
 * @param {any} ctx @param {string} id @param {string} [note] @param {boolean} [fresh]
 */
function foeSheet(ctx, id, note, fresh) {
  const f = (ctx.hero.state?.foes || []).find((/** @type {any} */ x) => x.id === id);
  if (!f) { ctx.drawer.hide(); return; }
  const marks = marksOn(ctx, f.id);
  const again = (/** @type {string} */ n) => { ctx.redraw(); foeSheet(ctx, id, n, true); };
  ctx.drawer[fresh ? 'show' : 'push']({
    title: f.n, sub: f.down ? 'у цели 0 хитов' : 'цель боя',
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      say(box, f.hp ? `Хиты ${f.hp.cur} из ${f.hp.max}. Хиты, состояния и сопротивления цели правятся на вкладке «Поле боя».` : 'Хиты, класс доспеха и состояния цели можно записать на вкладке «Поле боя»: тогда урон ваших атак по ней отнимается сам.');
      if (marks.length) {
        box.append(el('h3', 'ft-h3', 'Ваши метки на цели'));
        for (const m of marks) {
          const p = el('div', 'ft-mark');
          p.append(el('b', '', m.n), el('span', '', m.move ? `переносится ${COST_WORDS[m.move] ? 'за ' + COST_WORDS[m.move] : ''}, когда у цели 0 хитов` : 'не переносится'));
          box.append(p);
          if (f.down && m.move) {
            const to = el('div', 'ft-moves');
            const others = (ctx.hero.state?.foes || []).filter((/** @type {any} */ x) => !x.down && x.id !== f.id);
            for (const o of [...others, { id: 'new', n: 'новая цель' }]) {
              const b = softBtn(`на ${o.n}`, () => {
                const r = ctx.play({ t: 'mark.move', id: m.a.id, from: f.id, foe: o.id });
                if (r.no) { again(r.no.n); return; }
                const nf = o.id === 'new' ? r.out?.foe?.id || (ctx.hero.state?.foes || []).slice(-1)[0]?.id : o.id;
                if (nf) ctx.ui.foe = nf;
                again(`«${m.n}» перенесено.`);
              });
              to.append(b);
            }
            box.append(to);
          }
        }
      }
      const name = el('label', 'ft-name');
      name.append(el('span', 'tk-field-n', 'Имя цели'));
      const inp = textField({ value: f.n, max: 40 });
      inp.enterKeyHint = 'done';
      const save = softBtn('Назвать', () => {
        const v = inp.value.trim();
        if (!v || v === f.n) return;
        const r = ctx.play({ t: 'foe.name', foe: f.id, n: v });
        again(r.no ? r.no.n : 'Имя записано.');
      });
      name.append(inp, save);
      box.append(name);
      const down = deedBtn('', () => {
        const r = ctx.play({ t: 'foe.down', foe: f.id, ...(f.down ? { up: true } : {}) });
        if (r.no) { again(r.no.n); return; }
        const ended = (r.out.down?.ended || []).map((/** @type {string} */ x) => ctx.rules.spells.get(x)?.n || ctx.rules.acts.get(x)?.a?.n || x);
        again(f.down ? 'Цель снова на ногах.' : ['У цели 0 хитов.', ended.length ? `Закончилось: ${ended.join(', ')}.` : '', r.out.down?.move?.length ? 'Метку можно перенести на другую цель кнопкой выше.' : ''].filter(Boolean).join(' '));
      });
      down.textContent = f.down ? 'Снова на ногах' : 'У цели 0 хитов';
      box.append(down);
      const off = softBtn('Ушла из боя', () => {
        const r = ctx.play({ t: 'foe.off', foe: f.id });
        if (r.no) { again(r.no.n); return; }
        ctx.redraw();
        ctx.drawer.hide();
      });
      box.append(off);
    },
  });
}

// ——— хиты, класс доспеха, что действует ———

/** Имя действующего эффекта. @param {any} ctx @param {any} a */
export function actName(ctx, a) {
  if (a.src === 'other') return a.spell ? ctx.rules.spells.get(a.spell)?.n || a.spell : a.n || 'Эффект';
  if (a.src === 'spell') return ctx.rules.spells.get(a.id)?.n || a.id;
  if (a.src === 'basic' && a.id === 'ready' && a.opts?.spell) return `Подготовка: ${ctx.rules.spells.get(a.opts.spell)?.n || a.opts.spell}`;
  if (a.src === 'basic') return basicAct(ctx.rules, a.id)?.n || a.id;
  return shadeName(ctx, a.id) || thingName(ctx.rules, a) || ctx.sheet.acts.find((/** @type {any} */ x) => x.id === a.id)?.n || ctx.rules.acts.get(a.id)?.a?.n || a.id;
}

/**
 * Знак концентрации в строке «Держу»: тот же рисунок и цвет, что на плитке и в описании (marks.js concSign); здесь он
 * ещё и медленно дышит кольцами (один тихий живой элемент, без мигания): заклинание держится прямо сейчас.
 */
export function concRings() {
  const r = el('span', 'ft-conc-g');
  r.setAttribute('aria-hidden', 'true');
  const g = concSign();
  [...g.children].forEach((c, i) => c.setAttribute('class', `r${i + 1}`));
  r.append(g);
  return r;
}

/** Что держится концентрацией, по-русски. @param {any} ctx */
function concName(ctx) {
  const st = ctx.hero.state || {};
  if (!st.conc) return '';
  const concAct = (st.act || []).find((/** @type {any} */ a) => a.conc);
  return actName(ctx, concAct || { id: st.conc.id, src: st.conc.src || 'spell' });
}

/** Спасбросок цели словами: «Телосложения, Сл 15»; у заклинания без спасброска — ''. @param {any} rec @param {any} sp */
export function saveLine(rec, sp) {
  const ab = rec?.save?.ab;
  if (!ab || sp?.dc === undefined) return '';
  return `${[].concat(ab).map((/** @type {string} */ x) => AB_SAVE[/** @type {keyof typeof AB_SAVE} */ (x)] || x).join(' или ')}, Сл ${sp.dc}`;
}

/** Сл спасброска того, что держится концентрацией: карточка закрылась, а цели бросают каждый ход. @param {any} ctx */
function heldDc(ctx) {
  const st = ctx.hero.state || {};
  if (!st.conc) return '';
  const act = (st.act || []).find((/** @type {any} */ a) => a.conc) || st.conc;
  if (act.src === 'other') return '';
  const id = act.spell || act.id;
  const rec = ctx.rules.spells.get(id);
  const sp = entryOf({ spells: (ctx.sheet.spells || []).filter((/** @type {any} */ x) => x.dc !== undefined) }, id, act.opts?.cls);
  return rec?.save && sp ? `Сл ${sp.dc}` : '';
}

/** Строка «Действует»: концентрация (кольца дышат), эффекты на себе и на целях, состояния.
 * Ничего не действует — строки нет (null). @returns {HTMLElement | null} */
function nowTile(ctx) {
  const st = ctx.hero.state || {};
  /** @type {any[]} */
  const acts = st.act || [];
  const conds = (st.cond || []).map((/** @type {any} */ c) => CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (c.id)]).filter(Boolean);
  conds.push(...(st.ills || []));
  if (st.exh) conds.push(`${CONDITIONS.exhaustion} ${st.exh}`);
  const names = [...(st.conc ? [concName(ctx)] : []), ...acts.filter((a) => !a.conc).map((a) => actName(ctx, a)), ...conds];
  if (!names.length) return null;
  // в сосуде действует только он: сразу его карточка с выходом; есть и другое — общее окно, сосуд в нём первым шагом
  const only = names.length === 1 && inVessel(ctx);
  const b = btn('tile ft-now', () => (only ? vesselSheet(ctx) : nowSheet(ctx)));
  if (st.conc) {
    b.classList.add('is-conc');
    const held = el('span', 'ft-now-v');
    held.append(...softWords(`Держу: ${names[0]}`));
    b.append(concRings(), held);
    const dc = heldDc(ctx);
    if (dc) b.append(el('span', 'ft-now-dc', dc));
  } else {
    b.append(el('span', 'tile-l', 'Действует'), el('span', 'ft-now-v', inVessel(ctx) ? 'Вы в сосуде' : soft(names[0])));
  }
  if (names.length > 1) b.append(el('span', 'ft-now-h', `+${names.length - 1}`));
  if (conds.length) b.classList.add('is-cond');
  return b;
}

/** Заклинание уходит в бусину («Сжатие магии»), а не срабатывает. @param {any} ctx @param {any} cmd */
const toBead = (ctx, cmd) => (cmd.opts?.with || []).some((/** @type {string} */ id) => ctx.rules.acts.get(id)?.a?.hook === 'bead');

/** Что начнёт концентрацию эта команда: название или ''. @param {any} ctx @param {any} cmd */
function concStarts(ctx, cmd) {
  if (cmd.t === 'cast' && !cmd.held && !toBead(ctx, cmd)) {
    const rec = ctx.rules.spells.get(cmd.spell);
    if (cmd.ready) return `Подготовка: ${rec?.n || cmd.spell}`;
    // ритуал и заклинания в минутах и часах сами держатся концентрацией, пока их накладывают
    return rec?.conc || longStart(ctx, cmd) ? rec.n || cmd.spell : '';
  }
  if (cmd.t === 'use') {
    const raw = ctx.rules.acts.get(cmd.act)?.a;
    const view = ctx.sheet.acts.find((/** @type {any} */ x) => x.id === cmd.act);
    if (raw?.eff?.conc) return view?.n || raw.n || cmd.act;
    // заклинание из вещи (жезл, посох, кольцо), со свитка или из кольца хранения: концентрацию решает само заклинание
    let sp = raw?.spell;
    if (!sp && raw && (raw.scroll !== undefined || raw.store)) {
      const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === view?.item);
      sp = it?.sp ?? cmd.opts?.scroll;
    }
    const rec = sp ? ctx.rules.spells.get(sp) : null;
    return rec?.conc ? rec.n || sp : '';
  }
  return '';
}

/** Команда накладывает заклинание дольше действия (ритуал, минуты, часы). Вещью (act) — время вещи, не своё. @param {any} ctx @param {any} cmd */
const longStart = (ctx, cmd) => {
  const rec = ctx.rules.spells.get(cmd.spell);
  return !!rec && !cmd.act && longCast(rec, cmd);
};

/** Сколько займёт наложение словами. @param {any} rec @param {any} cmd */
const castSpan = (rec, cmd) => (cmd.via === 'ritual' && !cmd.quick ? minsWords(ritualMins(rec)) : spellFacts(rec).time);

/**
 * Умение, которое своей концентрации не просит, но держать чужую не даёт (Ярость; дело, после которого герой
 * недееспособен). Пробный ход ядра, запись не меняется. Решают кубики — заранее не знаем и не пугаем (ПВ-14).
 * @param {any} ctx @param {any} cmd @returns {string} имя умения или ''
 */
function concStops(ctx, cmd) {
  if (cmd.t !== 'use' || !ctx.hero.state?.conc) return '';
  const r = apply(ctx.hero, cmd, ctx.rules);
  if (r.no || r.hero.state?.conc || !['no-conc', 'incapacitated'].includes(r.out?.concWhy) || r.events.some((/** @type {any} */ e) => e.t === 'roll')) return '';
  return ctx.sheet.acts.find((/** @type {any} */ x) => x.id === cmd.act)?.n || ctx.rules.acts.get(cmd.act)?.a?.n || '';
}

/** Строка вопроса о концентрации: что держится. @param {string} n @param {string} h @param {string} cls */
function concRow(n, h, cls) {
  const r = el('div', `ft-conc-row ${cls}`);
  const t = el('div', 'ft-conc-t');
  t.append(el('b', '', n), el('span', '', h));
  r.append(concRings(), t);
  return r;
}

/**
 * Держать можно одно: если команда начнёт новую концентрацию, а старая держится, — спросить прямо в шторке.
 * Возвращает true, когда вопрос показан (команду пока не выполнять); «Сменить» вызовет go().
 * @param {any} ctx @param {HTMLElement} out куда поставить вопрос @param {any} cmd @param {() => void} go
 * @param {() => void} [_back] прежний параметр: шторку больше не очищаем, возвращать нечего
 */
export function concAsk(ctx, out, cmd, go, _back) {
  const st = ctx.hero.state || {};
  const nw = st.conc ? concStarts(ctx, cmd) : '';
  const old = st.conc ? concName(ctx) : '';
  const stop = nw ? '' : concStops(ctx, cmd);
  if (stop) {
    const body = el('div', 'ft-conc-ask');
    body.append(concRow(old, 'держите сейчас · закончится', 'is-old'), el('p', 'drawer-foot', `Пока действует «${stop}», концентрацию не удержать: «${old}» закончится сразу.`));
    notice(out, { title: `«${stop}» оборвёт «${old}»`, body, yes: `Использовать «${stop}»`, no: `Оставить «${old}»`, onYes: go });
    return true;
  }
  if (!nw) return false;
  // само заклинание концентрации не требует, но накладывают его дольше действия: держать прежнее в это время нельзя
  const rec = cmd.t === 'cast' ? ctx.rules.spells.get(cmd.spell) : null;
  const long = !!rec && !rec.conc && longStart(ctx, cmd);
  // то же заклинание ещё раз: не «сменить Паутину на Паутину», а наложить заново (прежняя закончится)
  const same = old === nw;
  const row = concRow;
  const body = el('div', 'ft-conc-ask');
  if (same) {
    body.append(
      row(old, 'держите сейчас · закончится', 'is-old'),
      el('p', 'drawer-foot', `Держать можно только одно. Наложите «${nw}» заново — прежняя закончится, новая начнётся с полной длительностью.`),
    );
  } else {
    body.append(
      row(old, 'держите сейчас · закончится', 'is-old'),
      el('div', 'ft-conc-arrow', '↓'),
      row(nw, long ? `концентрация, пока накладываете: ${castSpan(rec, cmd)}` : 'новое, тоже с концентрацией', 'is-new'),
      el('p', 'drawer-foot', long
        ? `Заклинание дольше одного действия накладывают, не отвлекаясь: «${old}» в это время не удержать, оно закончится.`
        : `Держать можно только одно. Сделаете «${nw}» — и «${old}» закончится.`),
    );
  }
  notice(out, {
    title: same ? `Наложить «${nw}» заново?` : long ? `Отпустить «${old}»?` : 'Сменить концентрацию?',
    body,
    yes: same ? 'Наложить заново' : long ? `Отпустить и наложить «${nw}»` : `Сменить на «${nw}»`,
    no: same ? 'Оставить прежнюю' : `Оставить «${old}»`,
    onYes: go,
  });
  return true;
}

/**
 * Урон своей области: кто-то вошёл в неё впервые за ход или начал там ход (или закончил, zoneAt). Ячейка и ход не тратятся.
 * @param {any} ctx @param {any} rec @param {(n: string) => void} again
 */
export function zoneRow(ctx, rec, again) {
  const z = el('div', 'ft-zone');
  z.append(el('span', '', `Кто-то ${zoneWhen(rec).who}`));
  /** @param {string} [save] */
  const hit = (save) => {
    const r = ctx.play({ t: 'zone.hit', id: rec.id, ...(save ? { save } : {}) });
    if (r.no) { again(r.no.n); return; }
    const o = r.out.zone;
    // провал значит не только урон (опутан, оглох): вторая половина словами, как после броска заклинания
    const more = save === 'fail' ? failWords(ctx, rec) : '';
    again(`${rec.n}: урон ${o.total}${o.saved ? ' (спасся)' : ''}.${more ? ` Провал: ${more}.` : ''}${rollsLine(ctx, r)}`);
  };
  const row = el('div', 'ft-types');
  if (rec.save) {
    const fail = softBtn('Провалил спасбросок', () => hit('fail'));
    const ok = softBtn('Спасся', () => hit('ok'));
    row.append(fail, ok);
  } else {
    const b = deedBtn('Урон', () => hit());
    row.append(b);
  }
  z.append(row);
  return z;
}

/** Подпись заклинания в списке: что это и сколько длится. @param {any} sp */
function onMeTags(sp) {
  const on = sp.on || {};
  if (on.go === 'heal') return 'лечение — в окне хитов';
  if (on.go === 'cure') return 'снять — в «Действует»';
  if (on.go === 'revive') return 'возвращение к жизни';
  if (on.cond) return `состояние: ${on.cond.map((/** @type {any} */ c) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (c.id)] || c.id).toLowerCase()).join(', ')}`;
  if (sp.form && !on.eff) return 'облик';
  const eff = onMeEff(sp);
  return [sp.conc || eff.conc ? 'концентрация у наложившего' : '', eff.dur && eff.dur !== 'inst' && eff.dur !== 'special' ? span(eff.dur) : ''].filter(Boolean).join(' · ');
}

/** Поиск без регистра и «ё». @param {string} t */
const fold = (t) => String(t || '').toLowerCase().replace(/ё/g, 'е');


/**
 * Долгое нажатие (как перестановка вкладок, 480 мс): палец сдвинулся — это прокрутка, не удержание.
 * @param {HTMLElement} b @param {() => void} fn
 */
export function holdToPin(b, fn) {
  let t = 0, x0 = 0, y0 = 0, id = -1;
  const stop = () => { clearTimeout(t); t = 0; };
  // удержание сбивает только тот палец (указатель), который нажал: мышь, проходящая мимо, его не отменяет
  const mine = (/** @type {PointerEvent} */ e) => { if (e.pointerId === id) stop(); };
  b.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; id = e.pointerId; stop(); t = window.setTimeout(() => { t = 0; fn(); }, 480); });
  b.addEventListener('pointermove', (e) => { if (t && e.pointerId === id && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) stop(); });
  b.addEventListener('pointerup', mine);
  b.addEventListener('pointercancel', mine);
  b.addEventListener('pointerleave', mine);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}

/** Запись по id: заклинание или дар. @param {any} ctx @param {string} id */
function onMeRec(ctx, id) {
  const sp = ctx.rules.spells.get(id);
  if (sp) return { id, sp, n: sp.n };
  const g = /** @type {any} */ (GIFTS)[id];
  return g ? { id, g, n: g.n } : null;
}

/** Уже действует на героя? @param {any} ctx @param {string} id */
const onMeActive = (ctx, id) => (ctx.hero.state?.act || []).some((/** @type {any} */ a) => a.src === 'other' && (a.spell === id || a.gift === id));

/**
 * Шторка «Де/бафф» плитками по смыслу (Алексей 2026-12-14: «в подобном стиле», как «Общие действия»):
 * группы — защита, броски, хиты, движение, против вас; в каждой самое частое; остальное поиском, найденное тоже плитками.
 * Нажатие на плитку — страница поверх: что делает с вами и кнопка «На меня» (кость, число или окно хитов).
 * @param {any} ctx @param {() => void} back
 */
export function othersSheet(ctx, back) {
  const all = onMeSpells(ctx.rules);
  const total = all.length + Object.keys(GIFTS).length;
  ctx.drawer.push({
    title: 'Де/бафф', sub: 'что на вас наложили другие',
    body: (/** @type {HTMLElement} */ box) => {
      const wrap = el('div', 'ft-acts ft-onme-t');
      const { el: findEl, inp: find } = findBox(`Название или класс, всего ${total}`, () => draw(), { label: 'Найти, что на вас наложили', cls: 'ft-find', boxCls: 'ft-onme-q' });
      const area = el('div', 'ft-onme-area');
      /** @param {any} r @param {string} k группа @param {boolean} short */
      const tile = (r, k, short) => {
        const g = ONME_GROUPS.find((x) => x.k === k);
        const card = signTile(ONME_ICON[r.id] || g?.ic || 'act-on-me', r.n, () => { if (held) { held = false; return; } onMeDetail(ctx, r, back); },
          { sub: short ? onMeShort(r.id, r.sp) || (r.g ? giftShort(r.g) : onMeTagShort(r.sp)) : '' });
        card.dataset.onme = r.id;
        card.dataset.kind = k || 'other';
        const head = /** @type {HTMLElement} */ (card.firstElementChild);
        head.addEventListener('pointerdown', () => { held = false; });
        holdToPin(head, () => { held = true; pinToggle(r.id); });
        if (pins.includes(r.id)) { card.classList.add('is-pin'); head.append(lineIcon('on-pin', 'ft-onme-pin')); }
        if (onMeActive(ctx, r.id)) { card.classList.add('is-on'); const on = el('span', 'ft-onme-on', '✓'); on.title = 'действует'; on.setAttribute('aria-label', 'действует'); head.append(on); }
        return card;
      };
      /** Свои закреплённые (prefs.onMe). @type {string[]} */
      let pins = [...(ctx.hero.prefs?.onMe || [])];
      let held = false; // долгое нажатие сработало: отпускание — не «открыть»
      /** Закрепить или открепить плитку долгим нажатием (Алексей 2026-12-14); значок на плитке, порядок как закрепляли. @param {string} id */
      const pinToggle = (id) => {
        const r = ctx.play({ t: 'onme.pin', id, on: !pins.includes(id) });
        if (r.no) { hint(r.no.n); return; }
        pins = [...(ctx.hero.prefs?.onMe || [])];
        draw();
      };
      let hintText = '';
      const hint = (/** @type {string} */ t) => { hintText = t; draw(); hintText = ''; };
      /** @param {any} g @param {string[]} ids @param {boolean} short */
      const group = (g, ids, short) => {
        const sec = el('div', 'ft-bgroup');
        sec.dataset.group = g.k;
        if (ids.length === 1) sec.classList.add('is-one');
        const h = partHead(g.n, { s: true });
        const tiles = el('div', 'ft-btiles');
        for (const id of ids) { const r = onMeRec(ctx, id); if (r) tiles.append(tile(r, g.k, short)); }
        sec.append(h, tiles);
        return sec;
      };
      const draw = () => {
        area.replaceChildren();
        const q = fold(find.value.trim());
        const grid = el('div', 'ft-bgroups');
        if (q) {
          /** @type {any[]} */
          const found = [
            ...Object.entries(GIFTS).filter(([, g]) => fold(g.n).includes(q) || fold(g.who).includes(q)).map(([id, g]) => ({ id, g, n: g.n })),
            ...all.filter((sp) => fold(sp.n).includes(q) || fold(sp.en).includes(q))
              .sort((x, y) => Number(!fold(x.n).startsWith(q)) - Number(!fold(y.n).startsWith(q)) || x.lvl - y.lvl)
              .map((sp) => ({ id: sp.id, sp, n: sp.n })),
          ];
          const sec = el('div', 'ft-bgroup is-found');
          sec.style.setProperty('--n', '3');
          const tiles = el('div', 'ft-btiles');
          for (const r of found.slice(0, 30)) tiles.append(tile(r, onMeGroup(r.g ? { id: r.id, ...r.g } : r.sp, !!r.g), true));
          sec.append(tiles);
          grid.append(sec);
          if (!found.length) area.append(el('p', 'drawer-text', 'Не нашлось. Можно искать по части слова или по классу («паладин»).'));
          else area.append(el('p', 'ft-onme-hint', hintText || (found.length > 30 ? `Нашлось ${found.length}, видно 30: уточните название.` : `Нашлось: ${found.length}. Красные — против вас. Удержите плитку — закрепится.`)));
          area.append(grid);
          settle(grid);
        } else {
          // записка: здесь только частое, остальное — поиском (Алексей 2026-12-14)
          // записка: здесь частое и своё, остальное — поиском; удержание закрепляет (Алексей 2026-12-14)
          area.append(el('p', 'ft-onme-hint', hintText || (pins.length
            ? 'Здесь ваши закреплённые (с булавкой) и частое. Удержите плитку — закрепить или открепить.'
            : 'Здесь самое частое. Нужное найдите поиском; удержите плитку — закрепится здесь.')));
          const lay = onMeLayout(pins.map((id) => { const r = onMeRec(ctx, id); return { id, k: r ? onMeGroup(r.g ? { id, ...r.g } : r.sp, !!r.g) : '' }; }));
          for (const x of lay) grid.append(group(x.g, x.ids, false));
          area.append(grid);
          settle(grid);
        }
      };
      wrap.append(findEl, area);
      box.append(wrap);
      draw();
    },
  });
}

/** Короткая подпись дара без своей: лечение, временные хиты или чей (класс). @param {any} g */
export function giftShort(g) {
  if (g.go) return g.go === 'temp' ? 'врем. хиты' : 'лечение';
  return String(g.who).split(' ')[0];
}

/** Короткая подпись найденного заклинания без своей: состояние или срок. @param {any} sp */
export function onMeTagShort(sp) {
  const go = sp.on?.go;
  if (go) return go === 'heal' ? 'лечение' : go === 'cure' ? 'снимает' : 'к жизни';
  const t = onMeTags(sp);
  return t.startsWith('состояние: ') ? t.slice(11) : t.split(' · ').pop() || '';
}

/**
 * Страница плитки «Де/бафф»: что делает с вами, кто наложил (по желанию), кнопка «На меня».
 * @param {any} ctx @param {any} r {id, sp?|g?, n} @param {() => void} back
 */
function onMeDetail(ctx, r, back) {
  const sp = r.sp, g = r.g;
  ctx.drawer.push({
    title: r.n, sub: g ? g.who : ['заклинание другого', ...onMeTags(sp).split(' · ').filter((x) => x && x !== 'концентрация у наложившего')].join(' · '),
    body: (/** @type {HTMLElement} */ box) => {
      const wrap = el('div', 'ft-acts is-detail ft-onme-d');
      const what = g ? g.note : onMeNote(sp), conc = !g && !sp.on?.go && !!(sp.conc || onMeEff(sp).conc);
      // короткое «+2 к КД» — плашкой; длинное словами под плашками
      wrap.append(factBox([['Даёт', what.length <= 38 ? what : ''], ['Держит', conc && 'концентрация у наложившего']]));
      if (what.length > 38) say(wrap, what);
      if (onMeActive(ctx, r.id)) wrap.append(el('p', 'ft-note', 'Уже действует. Наложили снова — новое заменит прежнее.'));
      const byLab = el('label', 'ft-num ft-text');
      byLab.append(el('span', 'tk-field-n', 'Кто наложил (можно не писать)'));
      const by = textField({ max: 40, hint: 'Жрец, паладин…' });
      byLab.append(by);
      const out = el('p', 'ft-note');
      /** @param {any} cmd */
      const send = (cmd) => {
        const full = { t: 'eff.add', ...cmd, ...(by.value.trim() ? { by: by.value.trim() } : {}) };
        const res = ctx.play(full);
        // вариант на выбор (какая характеристика, какой зверь) — кнопками, нажатие повторяет
        if (res.no?.need) { askNeed(ctx, out, res.no, full, (c2) => send({ ...cmd, ...(c2.way ? { way: c2.way } : {}), ...(c2.creature ? { creature: c2.creature } : {}), ...(c2.die ? { die: c2.die } : {}), ...(c2.num ? { num: c2.num } : {}) })); return; }
        if (res.no) { out.textContent = res.no.n; return; }
        ctx.redraw();
        back();
      };
      const row = el('div', 'ft-types ft-onme-go');
      if (g && g.dice) for (const d of g.dice) {
        const b = softBtn(`${g.sign === -1 ? '−' : ''}к${d}`, () => send({ gift: r.id, die: d }));
        row.append(b);
      } else if (g && g.nums) for (const v of g.nums) {
        const b = softBtn(`${g.sign === -1 ? '−' : '+'}${v}`, () => send({ gift: r.id, num: v }));
        row.append(b);
      }
      const go = g ? g.go : sp.on?.go;
      if (go === 'cure') {
        wrap.append(out);
        actsOf(box).append(deedBtn('Открыть «Действует»', () => nowSheet(ctx, sp.on.note)));
      } else if (go) {
        const temp = go === 'temp';
        wrap.append(out);
        actsOf(box).append(deedBtn(temp ? 'Вписать временные хиты' : 'Вписать лечение', () => hpSheet(ctx, temp ? 'temp' : 'heal', { note: `${r.n}: ${g ? g.note : sp.on.note}` })));
      } else {
        if (row.children.length) { wrap.append(byLab, el('span', 'tk-field-n', g.dice ? 'Какая кость?' : 'Какое число?'), row, out); }
        else {
          wrap.append(byLab, out);
          actsOf(box).append(deedBtn('Наложено на меня', () => send(g ? { gift: r.id } : { spell: r.id })));
        }
      }
      box.append(wrap);
    },
  });
}

/** «осталось 1 час» или срок-слово без «осталось» («до следующего броска»). @param {string} t */
export const leftWords = (t) => (SPAN_WORDS[t] ? SPAN_WORDS[t] : `осталось ${span(t)}`);

// ——— меня ранили, вылечили, спасброски от смерти ———

/** «к20: 12» или «к20: 12, 5 (5 не в счёт)». @param {any} r */
export function d20Text(r) {
  const used = r.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = r.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  return `${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}`;
}

/** Бросок из журнала по id. @param {any} ctx @param {string} id */
export const logOf = (ctx, id) => (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === id);

/**
 * Шторка хитов: «Меня ранили», «Меня вылечили», «Временные хиты»; при 0 хитов — спасброски от смерти.
 * @param {any} ctx @param {'hurt'|'heal'|'temp'|'death'} mode @param {{note?: string, after?: any}} [st]
 */
export function hpSheet(ctx, mode, st = {}) {
  const s = ctx.sheet;
  const hp = s.hp;
  const byWard = mode === 'hurt' && wardUp(ctx);
  const dead = zeroState(s) === 'dead';
  ctx.drawer.show({
    title: dead ? 'Герой погиб' : byWard ? 'Магическая защита' : 'Хиты', sub: byWard ? 'урон сначала берёт она' : formNow(ctx) && s.form?.hp && ctx.hero.state?.form?.hp ? `облик: ${ctx.hero.state.form.hp.cur} из ${s.form.hp.max}, свои ${hp.cur} из ${hp.max}` : `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
    body: (box) => {
      /** @type {[string, string][]} */
      const modes = [['hurt', 'Ранили'], ['heal', 'Вылечили'], ['temp', 'Временные']];
      if (hp.cur <= 0) modes.unshift(['death', 'При смерти']);
      // погибшего не ранят и не лечат: остаётся один лист, выбирать не из чего
      if (dead) { modes.length = 1; mode = 'death'; }
      else box.append(modeSwitch(modes.map(([v, n]) => ({ v, n })), mode, (v) => hpSheet(ctx, v), { label: 'Что случилось', hide: true, key: 'hp' }));
      const due = concDueRow(ctx, (r) => hpSheet(ctx, mode, { ...st, note: [st.note, r.out?.conc && concWords(ctx, r.out.conc)].filter(Boolean).join(' ') }));
      if (due) box.append(due);
      if (st.note) { const p = el('p', 'ft-note'); defenseInto(ctx, p, st.note); box.append(p); }
      // «что можно сейчас» — только то, что можно сделать (Алексей 2026-12-13: «если что-то можешь сделать»)
      if (st.after) {
        const list = st.after.list.filter((/** @type {any} */ o) => o.can);
        if (list.length) { box.append(moreMark(el('h3', 'ft-h3', st.after.title || 'Можно сейчас'), 'на урон можно ответить')); offerTiles(ctx, box, list); }
      }
      // Все вкладки одной высоты (Алексей 2026-12-13: «при переключении мерцает из-за того, что меняется высота»):
      // все части на миг кладутся в одну ячейку сетки, ячейка встаёт по самой высокой; эту высоту запоминаем,
      // лишние части убираем. Всё — до того, как шторку видно (она ещё за краем или уже открыта с прошлой вкладкой).
      const stack = el('div', 'hp-stack');
      box.classList.add('is-hp');
      for (const k of [mode, ...modes.map((x) => x[0]).filter((x) => x !== mode)]) {
        const pane = el('div', 'hp-pane');
        pane.dataset.mode = k;
        if (k !== mode) {
          pane.classList.add('hp-ghost');
          pane.inert = true;
          pane.setAttribute('aria-hidden', 'true');
        }
        stack.append(pane);
        if (k === 'death') deathPart(ctx, pane);
        else if (k === 'hurt') hurtPart(ctx, pane, k === mode && !!st.note);
        else numPart(ctx, pane, /** @type {'heal'|'temp'} */ (k));
      }
      box.append(stack);
      fixHeight(box, stack);
      // за компьютером число набирают сразу, без щелчка в поле (ШЭ-11)
      const inp = /** @type {HTMLInputElement | null} */ (stack.querySelector('.fld-num'));
      if (inp && !st.note && byMouse()) requestAnimationFrame(() => { if (inp.isConnected) inp.focus({ preventScroll: true }); });
    },
  });
}

/**
 * Высота вкладок окна хитов — по самой высокой (но не выше шторки): замер, пока все части в одной ячейке, затем лишние убрать.
 * Закрытая шторка на миг получает раскладку за краем экрана: замер синхронный, ничего не мелькает.
 * @param {HTMLElement} box @param {HTMLElement} stack
 */
function fixHeight(box, stack) {
  const layer = /** @type {HTMLElement|null} */ (box.closest('.drawer-layer'));
  const hidden = !!layer?.hidden;
  if (layer && hidden) layer.hidden = false;
  // высота содержимого, а не самой ячейки: предел высоты карточки, пока её не поставили, другой, и ячейка выходила ниже
  const h = Math.max(...[...stack.children].map((p) => p.scrollHeight));
  if (layer && hidden) layer.hidden = true;
  if (h > 0) stack.style.flexBasis = `${Math.ceil(h)}px`;
  for (const p of [...stack.children]) if (p.classList.contains('hp-ghost')) p.remove();
}

/** Меня ранили: сначала «по вам попали — можно ответить» (Щит), потом урон и вид. */
/**
 * Защита героя к виду урона словами. before — до записи (тип выбран): что лист учтёт; after — что сработало (out.def ядра).
 * «Сопротивление: огонь (Адское сопротивление) — урон вдвое меньше».
 * @param {any} sheet @param {any} what вид урона (before) или out.def (after) @param {'before'|'after'} when
 */
export function defenseWords(sheet, what, when) {
  const type = when === 'before' ? what : what.type;
  const word = dmgWord(type);
  // источники ставятся меткой ключа (DEF_MARK res.fire DEF_MARK): defenseInto делает каждое имя нажимаемым (Алексей 2026-12-18)
  const from = (/** @type {string} */ k) => {
    const f = sheet.defense?.from?.[`${k}.${type}`] || (when === 'after' ? what.from : []) || [];
    return f.length ? ` (${DEF_MARK}${k}.${type}${DEF_MARK})` : '';
  };
  const HOW = { imm: 'урона не будет', res: 'урон вдвое меньше', vuln: 'урон вдвое больше' };
  const NAME = { imm: 'Иммунитет', res: 'Сопротивление', vuln: 'Уязвимость' };
  const k = when === 'after' ? what.k : ['imm', 'res', 'vuln'].filter((x) => sheet.defense?.[x]?.includes(type));
  const list = Array.isArray(k) ? k : [k];
  if (list.includes('imm')) return `${NAME.imm} к виду «${word}»${from('imm')}: ${when === 'after' ? 'урона нет' : HOW.imm}${when === 'after' ? (what.back ? `, вам вернулось ${what.back} ${plural(what.back, 'хит', 'хита', 'хитов')}` : '') : sheet.defense?.absorb?.includes(type) ? ', а половина вернётся хитами' : ''}.`;
  if (list.includes('both') || (list.includes('res') && list.includes('vuln'))) return `Сопротивление и уязвимость к виду «${word}» гасят друг друга: урон как есть.`;
  if (list.includes('res')) return `${NAME.res} к виду «${word}»${from('res')}: ${when === 'after' ? 'урон уменьшен вдвое' : HOW.res}.`;
  if (list.includes('vuln')) return `${NAME.vuln} к виду «${word}»${from('vuln')}: ${when === 'after' ? 'урон удвоен' : HOW.vuln}.`;
  // вычет, который лист сделает сам или спросит о нём при записи (Мастер тяжёлых доспехов; «немагический урон вдвое»)
  const cut = when === 'before' ? [...cutsOf(sheet, type), ...askedOf(sheet, type)] : [];
  if (cut.length) return `${cut.join('. ')}.`;
  return `К виду «${word}» особой защиты нет: урон как есть.`;
}

/** Постоянные вычеты из урона этого вида, которые сработают без «вдвое»: «Мастер тяжёлых доспехов: урон меньше на 3». @param {any} sheet @param {string} type */
function cutsOf(sheet, type) {
  const fit = (/** @type {any} */ h) => h.k === 'dmg.taken' && (!h.roll?.length || fitsRoll(h, { type: [type] }));
  const sure = (sheet.changes?.get('dmg.taken', { type: [type] }, sheet.hpOk) || []).map((/** @type {any} */ e) => ({ e, ask: [] }));
  const maybe = (sheet.hints || []).filter(fit).map((/** @type {any} */ e) => ({ e, ask: e.ask || [] }));
  return [...sure, ...maybe].map(({ e, ask }) => ({ n: e.src?.n || '', v: sheet.valueOf(e), ask })).filter((x) => x.v < 0)
    .map((x) => `${x.n}: урон меньше на ${-x.v}${x.ask.length ? `, если ${condsText(x.ask).join(' и ')}` : ''}`);
}

/** Сопротивление или иммунитет с условием, о котором лист спросит после числа (элементаль: «немагическое оружие»). @param {any} sheet @param {string} type */
function askedOf(sheet, type) {
  return (sheet.hints || []).filter((/** @type {any} */ h) => ['imm', 'res', 'vuln'].some((k) => h.k === `${k}.${type}` || h.k === `${k}.all`))
    .map((/** @type {any} */ h) => `${h.src?.n || ''}: ${{ imm: 'урона не будет', res: 'урон вдвое меньше', vuln: 'урон вдвое больше' }[/** @type {'imm'} */ (h.k.split('.')[0])]}, если ${condsText(h.ask).join(' и ')}`);
}

/** Метка источников защиты внутри строки defenseWords. */
const DEF_MARK = '\u0001';

/**
 * Вписать строку с защитой (defenseWords) в элемент: источники в скобках — нажимаемые названия с описанием.
 * @param {any} ctx @param {HTMLElement} box @param {string} text
 */
export function defenseInto(ctx, box, text) {
  const bits = String(text).split(DEF_MARK);
  box.replaceChildren();
  bits.forEach((b, i) => {
    if (!(i % 2)) { if (b) box.append(b); return; }
    const src = ctx.sheet?.defense?.src?.[b];
    if (src?.length) box.append(srcLinks(ctx, src));
    else box.append((ctx.sheet?.defense?.from?.[b] || []).join(', '));
  });
}

/** Что сделает реакция, которую отмечают вместе с уроном. @param {any} raw @param {string} [roll] её кость числами героя */
function halfWords(raw, roll = '') {
  if (raw?.less === 'all') return 'урона нет';
  if (raw?.less !== undefined) return raw.less === 'roll' ? (roll && !/[(]/.test(roll) ? `урон меньше на ${dd(roll)}` : 'урон меньше на выпавшее') : 'урон меньше';
  if (raw?.hook === 'void-dmg') return raw.back === 'all' ? 'урона нет, хиты вернутся на столько же' : raw.back === 'half' ? 'урона нет, хиты вернутся на половину' : 'урона нет';
  if (raw?.hook === 'soak-dmg') return 'сначала урон примут временные хиты';
  if (raw?.hook === 'half-dmg') return onlyFromAttack(raw) ? 'урон атаки вдвое' : 'урон вдвое';
  return 'сопротивление этому урону';
}

/**
 * Урон сбит до 0, и это открыло атаку (eff.onZero: «Отражение снарядов» поймало снаряд): плитка этой атаки и хватает ли на неё запаса.
 * @param {any} ctx @param {string} [id] чем сбили урон
 */
function thrownBack(ctx, id) {
  const raw = (/** @type {string} */ x) => ctx.rules.acts.get(x)?.a;
  if (!id || !raw(id)?.eff?.onZero) return null;
  const a = ctx.sheet.acts.find((/** @type {any} */ x) => x.row && x.ok !== false && raw(x.id)?.ends === id);
  if (!a) return null;
  return { id: a.id, kind: 'act', n: a.n, can: (raw(a.id).pay || []).every((/** @type {any} */ p) => !p.res || (ctx.sheet.res[p.res]?.left ?? 0) >= (p.n ?? 1)) };
}

/** @param {any} ctx @param {HTMLElement} box @param {boolean} [done] урон уже записан: «до урона» не показываем */
function hurtPart(ctx, box, done) {
  // реакции «по вам попали» (до урона): Щит, Парирование… — только если у героя такие есть
  const hit = offers(ctx.hero, { t: 'hit' }, ctx.rules);
  // Невероятное уклонение делит урон в самой записи: переключатель ниже, а не кнопка «до урона»
  // заклинание, которое уменьшает урон (Ответный удар), стоит в том же ряду, что Парирование
  const rawOf = (/** @type {string} */ id) => ctx.rules.acts.get(id)?.a ?? (ctx.rules.spells.get(id)?.less !== undefined ? ctx.rules.spells.get(id) : undefined);
  const halves = (/** @type {string} */ id) => withDamage(rawOf(id));
  // «урон меньше на выпавшее» (Парирование, Отражение снарядов, Медленное падение): вычитает сама запись урона.
  // Можно ли сейчас (кость, ячейка, реакция) и при каком ударе, говорит ядро теми же предложениями
  /** @type {Map<string, any>} */
  const lessNow = new Map();
  for (const t of ['hit', 'damage', 'fall']) {
    for (const o of offers(ctx.hero, { t }, ctx.rules).list) if (o.can && rawOf(o.id)?.less !== undefined && !lessNow.has(o.id)) lessNow.set(o.id, o);
  }
  // щит «Бастиона закона» бывает и на другом: тогда он гасит чужой урон
  const onMe = (/** @type {any} */ a) => !a.from || (ctx.hero.state.act || []).find((/** @type {any} */ x) => x.id === a.from)?.opts?.self !== false;
  const dodgeActs = ctx.sheet.acts.filter((/** @type {any} */ a) => a.ok !== false && halves(a.id) && (rawOf(a.id)?.less !== undefined ? lessNow.has(a.id) && onMe(a) : (ctx.sheet.res[a.id]?.left ?? 1) > 0 && (a.cost !== 'reaction' || rawOf(a.id)?.cost === 'free' || costOpen(ctx, 'reaction'))))
    .concat([...lessNow.values()].filter((o) => o.kind === 'spell'));
  const halfSave = ctx.sheet.acts.some((/** @type {any} */ a) => a.ok !== false && /** @type {string[]} */ ([]).concat(rawOf(a.id)?.when).includes('half-save'));
  // «Увёртливость» и щит: Ловкость, половина или ноль. Одна «Круг силы»: любой спасбросок от магии, успех убирает урон, провал весь
  const halfActs = ctx.sheet.acts.filter((/** @type {any} */ a) => a.ok !== false && /** @type {string[]} */ ([]).concat(rawOf(a.id)?.when).includes('half-save'));
  const calmBy = halfActs.length && halfActs.every((/** @type {any} */ a) => rawOf(a.id)?.okOnly) ? rawOf(halfActs[0].id).n : '';
  // только то, что можно сделать сейчас (Алексей 2026-12-13): нет ячейки или реакции — строки нет
  hit.list = hit.list.filter((/** @type {any} */ o) => o.can && (!halves(o.id) || /** @type {string[]} */ ([]).concat(rawOf(o.id)?.when).includes('other-roll')));
  if (hit.list.length && !done) {
    const sec = el('div', 'ft-before');
    sec.append(el('h3', 'ft-h3', 'По вам попали? До урона можно ответить'));
    offerTiles(ctx, sec, hit.list);
    box.append(sec);
  }
  const { lab, inp } = numField('Сколько урона');
  box.append(lab);
  if (!done) { remind(ctx, box, 'hurt'); remind(ctx, box, 'fall', undefined, { pre: 'если упали, ' }); }
  // магическая защита берёт урон первой: два ряда сразу под числом; кубик или реакция в счёте — хиты заранее не известны
  const ward = done ? null : wardRows(ctx, box, inp, (n) => (dodge || also.size ? null : { t: 'hp.damage', n, ...(type ? { type } : {}), ...(dex ? { dex } : {}) }));
  // чем уменьшить урон: сразу под числом. Ниже видов урона строки уходили под край, и про реакцию легко забыть
  const cuts = el('div', 'ft-cuts');
  box.append(cuts);
  box.append(el('h3', 'ft-h3', 'Вид урона'));
  /** @type {string|undefined} */
  let type;
  // защита героя к выбранному виду: заранее видно, что лист учтёт (идея 5 из сравнения с Foundry)
  const defNote = el('p', 'drawer-text ft-def');
  const showDef = () => defenseInto(ctx, defNote, type ? defenseWords(ctx.sheet, type, 'before') : 'Вид урона важен для сопротивлений: не помните — не выбирайте.');
  // у героя есть защита к этому виду — тонкая пометка у слова
  const defOf = (/** @type {string} */ k) => ['imm', 'res', 'vuln'].find((x) => ctx.sheet.defense?.[x]?.includes(k));
  const defWord = (/** @type {string} */ k) => ({ imm: 'иммунитет: урона нет', res: 'сопротивление: вдвое', vuln: 'уязвимость: вдвое больше' }[defOf(k) || ''] || '');
  const kinds = dmgPicks(Object.keys(DAMAGE), { label: 'Вид урона', gist: defWord, set: (k, on) => { type = on ? k : undefined; showDef(); dodgeFit(); ward?.(); } });
  for (const b of /** @type {HTMLElement[]} */ ([...kinds.children])) { const d = defOf(String(b.dataset.dmg)); if (d) b.dataset.def = d; }
  box.append(kinds);
  showDef();
  box.append(defNote);
  /** @type {'ok'|'fail'|undefined} */
  let dex;
  /** @type {string|undefined} чем делим урон или уменьшаем его */
  let dodge;
  /** @type {Set<string>} что ещё уменьшит урон и реакцию не тратит (кости «Бастиона закона») */
  const also = new Set();
  /** @type {HTMLElement | null} */
  let dexSw = null;
  /** @type {HTMLElement | null} */
  let dodgeSw = null;
  // ответ только на свой вид урона (Первородный страж: пять видов, пять неуязвимостей): строка видна, когда этот вид назван
  const dodgeFit = () => {
    for (const a of dodgeActs) {
      const only = /^type:([a-z|]+)$/.exec(String(rawOf(a.id)?.if || ''))?.[1].split('|');
      const b = only && dodgeSw?.querySelector(`[data-act="${a.id}"]`);
      if (!b) continue;
      const fits = type !== undefined && only.includes(type);
      /** @type {HTMLElement} */ (b).hidden = !fits;
      if (!fits) { if (dodge === a.id) dodge = undefined; also.delete(a.id); }
    }
    if (dodgeSw) dodgeSw.hidden = ![...dodgeSw.querySelectorAll('.mode-sw-b')].some((b) => !(/** @type {HTMLElement} */ (b).hidden));
    mark();
  };
  const mark = () => {
    if (dexSw) modeShow(dexSw, dex);
    if (dodgeSw) modeShow(dodgeSw, [...(dodge ? [dodge] : []), ...also]);
    ward?.();
  };
  if (halfSave) {
    // Увёртливость, Мастер щитов: вопрос про спасбросок только тому, у кого урон был от эффекта «на половину при успехе» (шаг 6 доделки):
    // одна строка-переключатель, а «Удался / Провален» открываются по нажатию
    const row = el('div', 'ft-half-b');
    row.hidden = true;
    const ask = manySwitch([{ v: 'half', n: calmBy ? 'Урон от магии со спасброском «на половину»' : 'Урон от эффекта со спасброском Ловкости «на половину»' }], (_, open) => {
      row.hidden = !open;
      if (!open) { dex = undefined; mark(); }
    }, { label: 'Урон от эффекта со спасброском', hide: true, key: 'half' });
    dexSw = modeSwitch([{ v: 'ok', n: 'Спасбросок удался' }, { v: 'fail', n: 'Спасбросок провален' }], dex, (k) => { dex = k; if (dex) dodge = undefined; mark(); }, { label: calmBy ? 'Спасбросок' : 'Спасбросок Ловкости', hide: true, off: true, key: 'dex' });
    row.append(dexSw);
    box.append(ask, row);
    const hint = el('p', 'drawer-text');
    hint.textContent = calmBy ? `Впишите полный урон, который назвал мастер. ${calmBy}: спасбросок удался, урона нет; провален, проходит весь.`
      : halfActs.some((/** @type {any} */ a) => rawOf(a.id)?.okOnly) ? 'Впишите полный урон, который назвал мастер. Успех убирает его совсем. При провале от Ловкости Увёртливость оставит половину.'
        : 'Впишите полный урон, который назвал мастер: Увёртливость сама оставит половину или ноль.';
    row.append(hint);
  }
  if (dodgeActs.length) {
    const freeOf = (/** @type {string} */ id) => rawOf(id)?.cost === 'free';
    dodgeSw = manySwitch(dodgeActs.map((/** @type {any} */ a) => ({ v: a.id, n: `${rawOf(a.id)?.n || a.src?.n || a.n}: ${halfWords(rawOf(a.id), lessNow.get(a.id)?.roll)}${freeOf(a.id) ? '' : ', тратит реакцию'}`, data: { act: a.id } })), (id, yes) => {
      if (freeOf(id)) { if (yes) also.add(id); else also.delete(id); } else {
        dodge = yes ? id : undefined;
        if (dodge && onlyFromAttack(rawOf(id))) dex = undefined;
      }
      mark();
    }, { label: 'Чем уменьшить урон', hide: true, key: 'dodge', cols: 1 });
    cuts.append(dodgeSw);
    dodgeFit();
    for (const a of dodgeActs) {
      const o = lessNow.get(a.id);
      if (o?.ask?.length) cuts.append(el('p', 'drawer-text ft-def ft-dodge-if', `${dodgeActs.length > 1 ? `${rawOf(a.id)?.n || a.n}: если` : 'Если'} ${o.ask.join('; ')}.`));
    }
  }
  const out = el('p', 'ft-note');
  const by = () => {
    const all = [...(dodge ? [dodge] : []), ...also];
    return all.length ? { dodge: true, by: all[0], ...(all.length > 1 ? { also: all.slice(1) } : {}) } : {};
  };
  /** @param {any} extra */
  const send = (extra = {}) => {
    const n = Number(inp.value);
    if (!Number.isInteger(n) || n <= 0) { out.textContent = 'Впишите, сколько урона назвал мастер.'; inp.focus(); return; }
    const cmd = { t: 'hp.damage', n, later: true, ...(type ? { type } : {}), ...(dex ? { dex } : {}), ...by(), ...extra };
    // урон и спасбросок концентрации — два дела. Урон записан сразу: мастер его назвал, кубик тут ни при чём.
    // Спасбросок летит следом своей командой: закрыли его крестиком — урон остался, а спасбросок ждёт полосой «бросьте»
    /** @type {any} */
    let first;
    /** Чем кончился спасбросок концентрации (out.conc). @type {any} */
    let conc;
    let closed = false;
    const dice = (/** @type {any} */ x) => (x.events || []).some((/** @type {any} */ e) => e.t === 'roll' && e.dice?.length);
    const r = ctx.play(cmd, (r2) => {
      if (r2.cancelled) { if (!closed) hpSheet(ctx, 'hurt'); else ctx.redraw(); return; }
      if (r2.no) return;
      // бросок прошёл заново (урон тоже): новый итог; поменяли только кубик — итог урона прежний
      if (r2.out?.taken !== undefined) first = r2;
      ctx.redraw();
      if (!closed) shown(first);
      askConc(r2);
    });
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, cmd, (c2) => send({ ...extra, ...(c2.opts ? { opts: c2.opts } : {}), ...(r.no.need.field in c2 ? { [r.no.need.field]: c2[r.no.need.field] } : {}) })); return; }
      out.textContent = r.no.n;
      return;
    }
    first = r;
    ctx.redraw();
    shown(r);
    askConc(r);
    /** Спасбросок концентрации за этот урон: сразу, а если урон уменьшали кубиком — кнопкой под его числом. @param {any} r */
    function askConc(r) {
      if (r.out?.concDue === undefined) return;
      const go = () => concDone(ctx.play({ t: 'conc.check', due: true }, concDone));
      if (dice(r) && ctx.useOn()) ctx.trayAsk([{ n: `Спасбросок концентрации, Сл ${r.out.concDue}`, main: true, go }]);
      else go();
    }
    /** @param {any} r */
    function concDone(r) {
      if (r.out?.conc) conc = r.out.conc;
      if (r.no) conc = undefined;
      ctx.redraw();
      if (!closed || r.cancelled) { closed = false; shown(first); }
    }
    /** @param {any} r */
    function shown(r) {
      const sh = ctx.sheet;
      const wd = r.out.ward;
      /** @type {any[]} пойманное можно тут же бросить обратно */
      const caught = [];
      const parts = [!wd?.took ? `Получено ${r.out.taken ?? n}.` : r.out.taken ? `Защита приняла ${wd.took}, вам досталось ${r.out.taken}.` : `Защита приняла весь урон: ${wd.took}.`];
      for (const x of r.out.less || []) {
        const name = x.n || rawOf(x.act)?.n || sh.acts.find((/** @type {any} */ a) => a.id === x.act)?.n || '';
        const back = x.cut >= x.from ? thrownBack(ctx, x.act) : null;
        parts.push(x.cut >= x.from ? `«${name}»: урон снят целиком.${back ? ' Снаряд пойман.' : ''}` : `«${name}»: урон меньше на ${x.cut}.`);
        if (back?.can) caught.push(back);
      }
      // роза рассыпалась вместо раны (ОЩ-183)
      if (r.out.crumb) parts.push(`«${r.out.crumb}»: вещь рассыпалась, урона нет.`);
      // постоянный вычет черты (без act) не прячет слова об уклонении
      // временные хиты встали до урона (Гробница Левистуса): сколько приняли и сколько осталось
      else if (r.out.soak) {
        const left = ctx.hero.state.hp.temp || 0;
        parts.push(`«${rawOf(r.out.soak.act)?.n}»: временные хиты приняли ${r.out.soak.thp - left}, осталось ${left}.`);
      } else if (r.out.less?.some((/** @type {any} */ x) => x.act) || (r.out.less && !dodge && !dex)) { if (r.out.def) parts.push(defenseWords(ctx.sheet, r.out.def, 'after')); }
      else if (dodge && rawOf(dodge)?.hook === 'void-dmg') parts.push(`${rawOf(dodge)?.n}: урона нет.${r.out.healed ? ` Хитов вернулось: ${r.out.healed}.` : ''}`);
      else if (dodge) parts.push(`${rawOf(dodge)?.n}: урон вдвое.`);
      else if (dex) { if ((r.out.taken ?? n) === 0) parts.push('Спасбросок удался: урона нет.'); }
      else if (r.out.def) parts.push(defenseWords(ctx.sheet, r.out.def, 'after'));
      else if ((r.out.taken ?? n) < (wd ? wd.rest : n)) parts.push('Часть урона поглотили временные хиты.');
      // упал бы, но умение оставило 1 хит (Непоколебимая стойкость, Дух Гундрена): молча это выглядит ошибкой листа
      if (typeof r.out.kept === 'string') parts.push(`«${ctx.rules.spells.get(r.out.kept)?.n || rawOf(r.out.kept)?.n || sh.acts.find((/** @type {any} */ a) => a.id === r.out.kept)?.src?.n}»: вместо 0 у вас остался 1 хит${r.out.keptHeal ? ` и сразу вернулось ещё ${r.out.keptHeal}` : ''}.`);
      if (r.out.woke) parts.push(`Урон вас разбудил: «${r.out.woke.join('», «')}» больше не действует.${(sh.cond || []).includes('prone') ? ' Вы лежите: чтобы встать, снимите «Сбитый с ног».' : ''}`);
      if (r.out.hardy) parts.push('Неутомимый: облик удержался на 1 хите. Снова так сможет после отдыха.');
      // урон записан как есть, отвечать нечем: окно закрывается само (проверка 2026-12-18), хиты видны в шапке;
      // итог спасброска концентрации показал лоток. Защита, уклонение, временные хиты — остаёмся и объясняем
      const plain = parts.length === 1;
      if (conc) parts.push(concWords(ctx, conc));
      const waits = !conc && !!ctx.hero.state?.concDue?.length;
      // на нуле объяснение спасбросков от смерти уже в самой вкладке «При смерти» — второй раз не пишем
      const after = offers(ctx.hero, { t: 'damage', n: r.out.taken ?? n, ...(type ? { type } : {}) }, ctx.rules);
      after.list = after.list.filter((/** @type {any} */ o) => !halves(o.id));
      after.list.push(...caught);
      if (typeof r.out.kept === 'string') after.list.push(...offers(ctx.hero, { t: 'kept' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto));
      // хиты на нуле: Сила перед смертью, Некротическая оболочка, Пылающее возрождение (само — уже сработало)
      if (sh.hp.cur <= 0) after.list.push(...offers(ctx.hero, { t: 'zero' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto));
      if (plain && !waits && sh.hp.cur > 0 && !after.list.some((/** @type {any} */ o) => o.can)) { closed = true; ctx.drawer.hide(); return; }
      hpSheet(ctx, sh.hp.cur > 0 ? 'hurt' : 'death', { note: parts.join(' '), after: after.list.length ? { list: after.list, title: 'Можно ответить сейчас' } : undefined });
    }
  };
  tipRow(ctx, box, ['res', 'temp', 'conc', 'zero']);
  const go = deedBtn('Записать урон', () => send());
  const stick = el('div', 'ft-sticky');
  stick.append(go, out);
  box.append(stick);
}

/**
 * Лечение и временные хиты: число, которое назвали, и под ним — что герой может сделать для себя сам
 * (заклинания, умения, зелья, свитки, вещи). Только то, на что есть ресурс: нет ячейки или зелья — строки нет.
 * Свободное место до кнопки занимает тихий рисунок (больше двух строк места — виден, меньше — прячется).
 * @param {any} ctx @param {HTMLElement} box @param {'heal'|'temp'} mode
 */
function numPart(ctx, box, mode) {
  const { lab, inp } = numField(mode === 'heal' ? 'Сколько вылечили' : 'Сколько временных хитов');
  box.append(lab);
  if (mode === 'heal') remind(ctx, box, 'heal');
  const out = el('p', 'ft-note');
  const care = selfCare(ctx.hero, mode, ctx.rules);
  if (care.length) {
    box.append(el('h3', 'ft-h3', mode === 'heal' ? 'Или вылечите себя сами' : 'Или дайте их себе сами'));
    offerTiles(ctx, box, care, { self: true });
  }
  if (mode === 'temp') box.append(el('p', 'hp-rule', 'Временные хиты тратятся первыми и не складываются: остаётся больший запас.'));
  const free = el('div', 'hp-free');
  free.append(hpArt(mode));
  box.append(free);
  const go = deedBtn(mode === 'heal' ? 'Вылечить' : 'Получить временные хиты', () => {
    const n = Number(inp.value);
    if (!Number.isInteger(n) || n <= 0) { out.textContent = 'Впишите число.'; inp.focus(); return; }
    /** @param {any} cmd */
    const send = (cmd) => {
      const r = ctx.play(cmd);
      if (r.no?.need) { askNeed(ctx, out, r.no, cmd, send); return; }
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
      hpSheet(ctx, mode, { note: mode === 'heal' ? `Вылечено ${r.out.healed ?? n}. Хиты: ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}.` : `Временные хиты: ${ctx.sheet.hp.temp}.` });
    };
    send({ t: mode === 'heal' ? 'hp.heal' : 'hp.temp', n });
  });
  const stick = el('div', 'ft-sticky hp-foot');
  stick.append(go, out);
  box.append(stick);
}

/**
 * Тихий рисунок на свободном месте, нарисованный кодом: лечение — тёплый росток с листьями в мягком свете,
 * временные хиты — светлые кольца оберега. Неподвижный, светлый, без мигания (заветы 3 и 5).
 * @param {'heal'|'temp'} mode
 */
function hpArt(mode) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', `hp-art hp-art-${mode}`);
  svg.setAttribute('viewBox', '0 0 200 120');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = mode === 'heal' ? HEAL_ART : TEMP_ART;
  return svg;
}

/** Росток: стебель дугой, пять листьев с прожилкой, тёплое сияние за ним и несколько светлых пылинок. */
const HEAL_ART = `
<defs>
  <radialGradient id="hpGlowH" cx="50%" cy="58%" r="50%"><stop offset="0" stop-color="var(--art-heal-halo)" stop-opacity=".34"/><stop offset=".55" stop-color="var(--art-heal-halo-lo)" stop-opacity=".1"/><stop offset="1" stop-color="var(--art-heal-halo-lo)" stop-opacity="0"/></radialGradient>
  <linearGradient id="hpLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--art-heal-leaf-hi)"/><stop offset="1" stop-color="var(--art-heal-leaf-lo)"/></linearGradient>
</defs>
<ellipse cx="100" cy="70" rx="92" ry="52" fill="url(#hpGlowH)"/>
<g fill="none" stroke="var(--art-heal-stem)" stroke-linecap="round" stroke-opacity=".55">
  <path d="M100 116 C 99 96, 96 80, 101 62 S 106 34, 100 18" stroke-width="2.2"/>
</g>
<g fill="url(#hpLeaf)" fill-opacity=".42" stroke="var(--art-heal-leaf-rim)" stroke-opacity=".5" stroke-width=".8">
  <path d="M100 92 C 86 92, 72 84, 66 72 C 80 70, 94 78, 100 92 Z"/>
  <path d="M101 80 C 114 80, 128 72, 134 60 C 120 58, 106 66, 101 80 Z"/>
  <path d="M101 62 C 90 60, 80 52, 77 42 C 89 42, 98 50, 101 62 Z"/>
  <path d="M102 48 C 112 46, 120 38, 122 29 C 112 29, 104 37, 102 48 Z"/>
  <path d="M100 19 C 95 14, 95 7, 100 2 C 105 7, 105 14, 100 19 Z"/>
</g>
<g stroke="var(--art-heal-vein)" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round">
  <path d="M98 89 L 72 73"/><path d="M103 78 L 128 61"/><path d="M99 60 L 81 44"/><path d="M104 46 L 119 31"/>
</g>
<g fill="var(--art-heal-dust)" fill-opacity=".55">
  <circle cx="62" cy="40" r="1.4"/><circle cx="142" cy="44" r="1.1"/><circle cx="128" cy="18" r="1"/><circle cx="74" cy="22" r="0.9"/><circle cx="150" cy="80" r="1.2"/><circle cx="52" cy="86" r="1"/>
</g>`;

/** Оберег: три тонких кольца вокруг светлого ядра, руны-штрихи по среднему кольцу, мягкое голубое сияние. */
const TEMP_ART = `
<defs>
  <radialGradient id="hpGlowT" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--art-ward-halo)" stop-opacity=".22"/><stop offset=".6" stop-color="var(--art-ward-halo-lo)" stop-opacity=".06"/><stop offset="1" stop-color="var(--art-ward-halo-lo)" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="100" cy="60" rx="80" ry="54" fill="url(#hpGlowT)"/>
<g fill="none" stroke="var(--art-ward-ring)" stroke-linecap="round">
  <circle cx="100" cy="60" r="46" stroke-opacity=".12" stroke-width=".8"/>
  <circle cx="100" cy="60" r="35" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="7 6"/>
  <circle cx="100" cy="60" r="24" stroke-opacity=".3" stroke-width="1"/>
</g>
<path d="M100 45 C 109 48, 113 49, 113 55 C 113 64, 107 70, 100 74 C 93 70, 87 64, 87 55 C 87 49, 91 48, 100 45 Z" fill="var(--art-ward-core)" fill-opacity=".14" stroke="var(--art-ward-core-rim)" stroke-opacity=".38" stroke-width=".9"/>
<path d="M100 51 C 104 55, 106 59, 100 68 C 94 59, 96 55, 100 51 Z" fill="var(--art-ward-heart)" fill-opacity=".22"/>
<g fill="var(--art-ward-dust)" fill-opacity=".35">
  <circle cx="100" cy="14" r="1.1"/><circle cx="146" cy="60" r="1.1"/><circle cx="100" cy="106" r="1.1"/><circle cx="54" cy="60" r="1.1"/>
  <circle cx="125" cy="31" r=".8"/><circle cx="125" cy="89" r=".8"/><circle cx="75" cy="89" r=".8"/><circle cx="75" cy="31" r=".8"/>
</g>`;

/** Волна дикой магии 91–92 у погибшего. */
const SECOND_CHANCE = '«Второй шанс» дикой магии ещё действует: вы сразу возвращаетесь к жизни в новом теле, как после «Реинкарнации». Спросите мастера, сколько у вас хитов, и нажмите «Меня воскресил мастер».';
/** Герой погиб: вернуть его может мастер, а ошибку нажатия — «Отменить». @param {any} ctx @param {HTMLElement} box */
function deadPart(ctx, box) {
  box.append(deathPips(ctx.sheet.death));
  // то, что возвращает сразу в миг смерти (Кольцо временного спасения, ОЩ-147): плитка раньше слов «только мастер»
  const back = offers(ctx.hero, { t: 'dead' }, ctx.rules).list.filter((/** @type {any} */ x) => x.can && !x.auto);
  if (back.length) {
    box.append(el('h3', 'ft-h3', 'Вас может вернуть'));
    offerTiles(ctx, box, back);
  }
  say(box, `Спасброски и лечение уже не помогут. ${back.length ? 'Кроме этого, вернуть' : 'Вернуть'} героя может только мастер.`);
  // волна дикой магии 91–92: смерть в эту минуту сразу отменяется. Сколько хитов, книга не говорит: решает мастер
  if ((ctx.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'surge-91')) say(box, SECOND_CHANCE);
  const out = el('p', 'ft-note');
  // сколько хитов вернулось, говорит мастер; по умолчанию 1
  const { lab, inp } = numField('Хитов после возвращения');
  inp.min = '1'; inp.value = '1';
  const up = deedBtn('Меня воскресил мастер', () => {
    const n = Math.max(1, Math.floor(Number(inp.value) || 1));
    const r = ctx.play({ t: 'death.revive', n });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    hpSheet(ctx, 'hurt', { note: `Мастер вернул вас: ${ctx.sheet.hp.cur} ${plural(ctx.sheet.hp.cur, 'хит', 'хита', 'хитов')}. Спасброски от смерти сброшены.` });
  });
  box.append(lab, up);
  if (ctx.canUndo) {
    box.append(softBtn('Ошибка: отменить последний шаг', () => {
      const r = ctx.play({ t: 'undo' });
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
      hpSheet(ctx, ctx.sheet.hp.cur > 0 ? 'hurt' : 'death', { note: `Последний шаг отменён. Хиты: ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}.` });
    }));
  }
  box.append(out);
}

/** При смерти: ромбы, спасбросок, стабилизация. */
function deathPart(ctx, box) {
  const z = zeroState(ctx.sheet);
  if (z === 'dead') { deadPart(ctx, box); return; }
  const d = ctx.sheet.death || { ok: 0, fail: 0 };
  box.append(deathPips(d));
  if (z === 'stable') { say(box, 'Вы стабильны: спасброски от смерти больше не нужны. Очнётесь, когда вылечат, или через 1к4 часа с 1 хитом. Если снова ранят, спасброски начнутся заново.'); return; }
  say(box, 'В начале своего хода бросьте спасбросок от смерти: 10 и больше — успех, меньше — провал. Три успеха — вы стабильны, три провала — смерть. 20 на кубике — встаёте с 1 хитом, 1 — два провала. Урон при 0 хитов — провал, критический — два.');
  remind(ctx, box, 'zero');
  const out = el('p', 'ft-note');
  const roll = deedBtn('Спасбросок от смерти', () => {
    /** @param {any} r */
    const shown = (r) => {
      ctx.redraw();
      const e = (r.events || []).find((/** @type {any} */ x) => x.t === 'roll');
      // смысл итога словами, как под числом в лотке: «Успех, 1 из 3»
      const m = e ? rollMeaning(e, r.events || []) : '';
      hpSheet(ctx, ctx.sheet.hp.cur > 0 ? 'hurt' : 'death', { note: e ? `Выпало ${e.total}${m ? `: ${m.charAt(0).toLowerCase()}${m.slice(1)}` : ''}.` : '' });
    };
    const r = ctx.play({ t: 'roll.death' }, shown);
    if (r.no) { out.textContent = r.no.n; return; }
    shown(r);
  });
  const stab = softBtn('Меня стабилизировали', () => {
    const r = ctx.play({ t: 'death.stable' });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    hpSheet(ctx, 'death', { note: 'Вы стабильны: спасброски больше не нужны. Через 1к4 часа очнётесь с 1 хитом, если раньше не вылечат.' });
  });
  box.append(roll, stab);
  box.append(out);
}

// ——— «что можно сейчас»: реакции и умения после события ———

/**
 * «Что можно сейчас» в окнах «Хиты» и «Ход»: те же плитки, что на «Бое», по нажатию — та же карточка с «Использовать»
 * (закон «одна кнопка везде одинаковая», kit.js; раньше здесь были свои строки с золотыми кнопками «Ячейкой I»,
 * «I II III»). Карточка сама спросит круг ячейки. Под плиткой — условие ответа или почему сейчас нельзя.
 * @param {any} ctx @param {HTMLElement} box @param {any[]} list предложения ядра (offers, selfCare)
 * @param {{self?: boolean}} [o] self — для себя: карточка не спрашивает, на кого, и дело ложится на героя
 */
export function offerTiles(ctx, box, list, o = {}) {
  const wrap = el('div', 'ft-new ft-can');
  const grid = el('div', 'm2-grid');
  for (const x of list) {
    const sp = x.kind === 'spell' ? ctx.sheet.spells.find((/** @type {any} */ s) => s.id === x.id) : null;
    const act = x.kind === 'act' ? ctx.sheet.acts.find((/** @type {any} */ a) => a.id === x.id) : null;
    /** @type {any} */
    const t = sp ? { kind: 'spell', rec: ctx.rules.spells.get(x.id), sp } : act ? { kind: 'act', act } : null;
    if (!t) continue;
    const cell = el('div', 'ft-can-c');
    cell.dataset.can = x.id;
    cell.append(tile(ctx, t, () => (sp ? spellSheet(ctx, t, o.self ? { self: true } : {}) : actSheet(ctx, act, undefined, undefined, o.self))));
    // на плитке свитка только его круг: какое заклинание в нём, говорит подпись
    if (x.item && x.n.startsWith('Свиток: ')) cell.append(el('span', 'ft-can-w', x.n));
    if (x.ask?.length) cell.append(el('span', 'ft-can-w', `Если ${x.ask.join('; ')}.`));
    if (!x.can && x.no) cell.append(el('span', 'ft-can-w ft-no', x.no.n));
    grid.append(cell);
  }
  wrap.append(grid);
  box.append(wrap);
  requestAnimationFrame(() => wholeWords(wrap));
}

/**
 * Предложения ядра кнопками. Нельзя — строка «что сделать». После нажатия — заново с подписью.
 * @param {any} ctx @param {HTMLElement} box @param {{list: any[], title?: string}} o @param {(note: string) => void} done
 * @param {boolean} [bare] без заголовка
 */
function offersBlock(ctx, box, o, done, bare) {
  const sec = el('div', 'ft-offers');
  if (!bare) sec.append(el('h3', 'ft-h3', o.title || 'Можно сейчас'));
  for (const x of o.list) {
    const acts = [];
    if (x.can && !x.auto && x.cmd?.t) {
      const b = deedBtn(x.slots?.length ? `Ячейкой ${roman(x.cmd.slot)}` : x.cmd.via === 'pact' ? 'Ячейкой договора' : 'Сделать', () => {
        const r = ctx.play(x.cmd);
        ctx.redraw();
        done(r.no ? r.no.n : `${x.n}: готово.${rollsLine(ctx, r)}`);
      });
      acts.push(b);
    }
    const card = workRow(offerName(x), offerSay(x, 'Если'), acts, 'ft-offer');
    if (!x.can) card.classList.add('is-no');
    sec.append(card);
  }
  box.append(sec);
}

/** Имя предложения: знак цены и название со справкой. @param {any} x @param {boolean} [inside] внутри нажимаемой строки */
function offerName(x, inside) {
  const sign = costSign(x.cost);
  const n = inside ? nameNode(x.n, '', true) : nameNode(x.n);
  return sign ? [sign, ' ', n] : [n];
}

/** Что предложение даёт, при каком условии, почему сейчас нельзя: по строке на каждое. @param {any} x @param {string} lead @param {boolean} [bare] без отказа */
function offerSay(x, lead, bare) {
  const facts = offerFacts(x);
  return [
    ...(facts ? [facts] : []),
    ...(x.ask?.length ? [el('span', 'ft-ask', `${lead} ${x.ask.join('; ')}.`)] : []),
    ...(!bare && !x.can && x.no ? [el('span', 'ft-no', x.no.n)] : []),
  ];
}

/** Урон, спасбросок, кость предложения словами. @param {any} x */
function offerFacts(x) {
  const p = [];
  if (x.auto) p.push('само');
  if (x.pay) p.push(x.pay);
  if (x.dmg?.length) p.push(x.dmg.map((/** @type {any} */ d) => `${dd(d.d)} ${dmgWord(d.t)}`.trim()).join(' + '));
  if (x.save) p.push(`спасбросок ${AB_SAVE[x.save.ab] || x.save.ab}, Сл ${x.save.dc}`);
  if (x.roll) p.push(`кость ${dd(x.roll)}${x.rollAdv ? ' с преимуществом' : ''}`);
  if (x.heal) p.push(`лечение ${dd(x.heal)}`);
  if (x.note) p.push(x.note);
  return p.join(' · ');
}

/** Что выпало в ответе ядра: урон и броски одной строкой. @param {any} ctx @param {any} r */
export function rollsLine(ctx, r) {
  const ids = [...(r.out?.cast?.rolls || []), ...(r.out?.dmg || [])];
  // урон себе (Передача жизни, Создание гомункула) — своими словами, а не «Урон»: цель его не получает
  const hurt = r.out?.selfHurt?.t ? r.out.selfHurt : null;
  const rolls = ids.filter((id) => id !== hurt?.roll).map((/** @type {string} */ id) => logOf(ctx, id)).filter(Boolean);
  const own = hurt ? ` Вам ${hurt.n} урона, его не уменьшить; хиты уже уменьшены.${r.out.given ? ` Цель восстанавливает ${r.out.given}.` : ''}` : '';
  if (!rolls.length) return own;
  // лечение и временные хиты — не урон: своими словами (раньше «Лечение ран» отвечало «Урон 9»)
  /** @param {(x: any) => boolean} f */
  const sum = (f) => rolls.filter(f).reduce((/** @type {number} */ a, /** @type {any} */ x) => a + x.total, 0);
  const heal = sum((x) => x.kind === 'heal');
  const thp = sum((x) => x.kind === 'thp');
  const die = sum((x) => x.kind === 'die');
  const total = sum((x) => !['attack', 'heal', 'thp', 'die'].includes(x.kind));
  return `${total ? ` Урон ${total}.` : ''}${heal ? ` Лечение ${heal}.` : ''}${thp ? ` Временные хиты ${thp}.` : ''}${die ? ` Выпало ${die}.` : ''}${own}`;
}

/** Слова длиннее не входят в плитку и двумя строками: вариант встаёт строкой. */
const TILE_LONG = 44;

/**
 * Ядро спрашивает, чего не хватает (need): плитки вариантов, нажатие повторяет команду.
 * @param {any} ctx @param {HTMLElement} out куда @param {any} no @param {any} cmd @param {(cmd: any) => void} retry
 */
export function askNeed(ctx, out, no, cmd, retry) {
  out.replaceChildren(el('span', '', no.n));
  const f = no.need.field;
  // существо (облик зверя, призыв) — своим окном: описание закрывается, на его месте выбор (Алексей 2026-12-23, «Дикий
  // облик» и «Дикий спутник»: «это окно закрывается, открывается новое окно»). Выбрали — дело сделано, закрылось и оно
  if (f === 'creature' && out.isConnected && out.closest('.drawer-layer')) {
    const flow = /** @type {HTMLElement|null} */ (out.closest('[data-use-flow]'));
    const of = ctx.rules.spells.get(cmd.spell)?.n || (cmd.act && (ctx.sheet.acts.find((/** @type {any} */ x) => x.id === cmd.act)?.n || ctx.rules.acts.get(cmd.act)?.a?.n));
    creatureSheet(ctx, { title: of || no.n, text: of && no.n !== of && no.need.n !== 'Существо' ? no.n : '', from: no.need.from, cmd, pick: (id, slot) => {
      // отказ и следующий вопрос отвечают уже здесь
      out.replaceChildren();
      slot.replaceChildren(out);
      retry(withField(cmd, f, id));
      // дело не кончено (волна дикой магии, оплаченная атака): шаги карточки переезжают на место списка
      if (slot.isConnected && flow && !flow.isConnected && (flow.matches('[data-more]') || flow.querySelector('[data-more]'))) slot.parentElement?.replaceChildren(flow);
    } });
    return;
  }
  // вне карточки (окно броска): длинный список — с поиском, опасностью, хитами и движением
  if (manyBeings(no.need)) {
    const box = el('div', '');
    box.dataset.more = ''; // выбор ещё впереди: карточка не закрывается (sheet.js cardWaits)
    out.append(box);
    creatureChooser(ctx, box, no.need.from, (id) => { box.remove(); retry(withField(cmd, f, id)); }, { cmd });
    return;
  }
  // компонент с ценой: только подходящее из сумки, остальное за отдельной строкой (engine/ui/asks.js)
  if (f === 'comp' || f === 'innerComp') { compAsk(ctx, out, no.need, (v) => retry(v === undefined ? cmd : withField(cmd, f, v))); return; }
  if (no.need.dmg || allDmg(no.need.from || []) || no.need.spells || isLongWords(no.need) || no.need.from?.some((/** @type {string} */ v) => pickSay(ctx, no.need, v))) { wordsAsk(ctx, out, no, (v) => retry(withField(cmd, f, v))); return; }
  if (isLongNum(no.need)) { numAsk(ctx, out, no, (v) => retry(withField(cmd, f, v))); return; }
  if (f === 'slots' && (no.need.sum || no.need.max)) { slotsAsk(ctx, out, no, (v) => retry(withField(cmd, f, v))); return; }
  let wrap = el('div', 'ft-types');
  // вопрос действия — во всплывающем окошке (Алексей 2026-12-20), ответ кнопкой; в шторке ничего не сдвигается
  const pop = !!out.isConnected && !!out.closest('.drawer-layer, .side-layer, .app-notice');
  /** @type {any} */
  let card = null;
  // круг выбирают той же плиткой с ячейками, что у заклинания (Алексей 2026-12-26: «лучше показывать эти ячейки с кругами»);
  // ячейку возвращают — та, что вернётся, светится. «За 4 круг придёт ячейка 3 круга»: чужую не зажигаем
  const cells = f === 'slot', back = cells && /верн|созда/i.test(no.n) && !/придёт/.test(no.n);
  if (cells) wrap.className = 'slot-tiles';
  // ответы словами в окошке стоят общими плитками по две в ряд, как любой выбор (Алексей 2026-12-23: «огромные списки огромных
  // кнопок»); очень длинные слова строками, а голое число остаётся кнопкой. В окне броска ответы уходят в его нижний ряд (roll2.js)
  const list = (no.need.from || []).map((/** @type {any} */ v) => no.need.words?.[v] ?? needWord(ctx, f, v));
  const tiles = pop && !cells && !list.every((/** @type {string} */ w) => /^\d+$/.test(w));
  const long = tiles && list.some((/** @type {string} */ w) => w.length > TILE_LONG);
  if (tiles) wrap = long ? rowList() : tray('ask.words');
  for (const v of no.need.from || []) {
    const word = no.need.words?.[v] ?? needWord(ctx, f, v), sl = cells ? (ctx.sheet.slotsPay || ctx.sheet.slots || []).find((/** @type {any} */ x) => x.lvl === v) : null;
    const pickIt = () => {
      const c = withField(cmd, f, v);
      if (card) card.run(() => retry(c)); else retry(c);
    };
    const b = cells ? slotTile(word, sl?.max ? slotPips(sl, back) : null, pickIt) : long ? pickRow(word, '', pickIt) : tiles ? wayTile(word, '', pickIt) : softBtn(word, pickIt);
    if (sl?.max) b.setAttribute('aria-label', `${word}, ${slotWords(sl)}`);
    wrap.append(b);
  }
  if (pop) {
    out.replaceChildren();
    card = notice(out, { title: no.n, body: wrap });
    if (tiles && !long) settle(wrap);
    return;
  }
  out.append(wrap);
}

/** Выбор существа из длинного списка (поиск, опасность, хиты), а не кнопками. @param {any} need */
const manyBeings = (need) => need?.field === 'creature' && (need.from || []).length > 6;

/**
 * Вопрос, который ядро задаст на эту команду, или null. Ничего не тратит и не бросает: команда идёт по копии героя.
 * @param {any} ctx @param {any} cmd @returns {{no: any, need: any}}
 */
export function askOf(ctx, cmd) {
  const no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no || null;
  return { no, need: no?.need || null };
}

/**
 * Слово на кнопке, если нажатие ещё не дело, а выбор (Алексей 2026-12-23, «Дикий облик»: «сейчас эта кнопка
 * „Использовать“, а должна быть „Выбрать облик“»): что придётся выбрать. Выбирать нечего — undefined, кнопка прежняя.
 * @param {any} need вопрос ядра (askOf) @param {string} [of] чьё это: «Дикий спутник» — «Выбрать спутника»
 * @returns {string|undefined}
 */
export function pickLabel(need, of) {
  if (!need) return undefined;
  const f = String(need.field);
  if (f === 'creature') return beingLabel(of);
  if (f === 'comp') return 'Выбрать компонент';
  if (f === 'roll') return 'Выбрать бросок';
  if (f === 'slot' || f === 'slots') return 'Выбрать ячейку';
  if (f === 'self' || f.endsWith('.self')) return 'Выбрать, на кого';
  if (f === 'foe' || f === 'foe2' || f.startsWith('saves.')) return 'Выбрать цель';
  if (f === 'scroll') return 'Выбрать заклинание';
  const n = String(need.n || 'вариант').split(/[:,(]/)[0].trim();
  const low = n[0].toLowerCase() + n.slice(1);
  return `Выбрать${/^(сколько|на кого|что)/.test(low) ? ',' : ''} ${low}`;
}

/**
 * Чем можно ударить этой оплаченной атакой: тем, что в руках. Метательное выхватывают той же атакой («Быстрый бросок»),
 * поэтому годится и то, что в сумке; в руках ничего подходящего — тоже: взять его можно, нападая.
 * @param {any} ctx @param {{only: string}} g @returns {any[]}
 */
function grantRows(ctx, g) {
  // на «Бое» только подготовленное; метнуть можно и то, что лежит в сумке, одинаковые одной строкой
  const seen = new Set();
  const all = g.only !== 'thrown' ? attackList(ctx) : (ctx.sheet.attacks || []).filter((/** @type {any} */ x) => !seen.has(x.with) && seen.add(x.with));
  const fit = all.filter((/** @type {any} */ x) => x.kind !== 'spell' && !x.away && grantOk(g.only, x));
  const now = fit.filter((/** @type {any} */ x) => held(ctx, x));
  return g.only === 'thrown' || !now.length ? fit : now;
}

/**
 * Что после удара этим заклинанием: «эффект остаётся на цели» — или дело, которое ждёт своей минуты («Пламя перескакивает»).
 * @param {any} ctx @param {string} id
 */
function stayWords(ctx, id) {
  const rec = ctx.rules.spells.get(id) || ctx.rules.acts.get(id)?.a;
  const next = (rec?.eff?.acts || []).filter((/** @type {any} */ a) => a.after);
  return next.length ? `Дальше, когда случится: ${next.map((/** @type {any} */ a) => `«${a.n}»`).join(', ')}. Плитка ждёт на «Бое».` : `${rec?.n || id}: эффект остаётся на цели.`;
}

/** Умение оплатит атаку: выбирать, чем бить, или бить одним. @param {any} ctx @param {{only: string}|undefined} g */
function grantLabel(ctx, g) {
  if (!g) return undefined;
  const n = grantRows(ctx, g).length;
  return n > 1 ? 'Выбрать, чем бить' : n ? 'К удару' : undefined;
}

/** Кого выбирают, своим словом. @param {string} [of] название умения или заклинания */
function beingLabel(of) {
  if (/спутник/i.test(of || '')) return 'Выбрать спутника';
  if (/фамильяр/i.test(of || '')) return 'Выбрать фамильяра';
  if (/скакун/i.test(of || '')) return 'Выбрать скакуна';
  return 'Выбрать, кого призвать';
}

/**
 * Заклинание, где главное — выбор: призыв на выбор, облик на себя, удар оружием (Громовой клинок). Слово на его кнопке, иначе undefined.
 * @param {any} rec
 */
export function spellPick(rec) {
  if (rec?.form) return rec.range === 'self' ? 'Выбрать облик' : undefined;
  if (rec?.grant) return 'Выбрать, чем бить';
  const s = rec?.summon;
  if (!s) return undefined;
  const n = s.from ? 2 : [].concat(s.creature || [], ...(s.by || []).map((/** @type {any} */ b) => b.creature)).length;
  return n > 1 ? beingLabel(rec.n) : undefined;
}

/**
 * Слово на кнопке свойства вещи: проверку и атаку за цену вещи бросают в карточке умения, туда кнопка и ведёт;
 * ядро спросит — что выбрать; иначе прежнее «Использовать». @param {any} ctx @param {any} a @param {any} [raw] запись умения
 */
export function goLabel(ctx, a, raw) {
  return raw?.check ? 'К проверке' : raw?.grant ? 'К атаке' : pickLabel(askOf(ctx, { t: 'use', act: a.id }).need, a.n);
}

/** Поле ответа: в саму команду, если оно у неё есть, иначе в opts. @param {any} cmd @param {string} f @param {any} v */
function withField(cmd, f, v) {
  // выбор внутри выбора: 'pick.spirit-family' → opts.pick['spirit-family'] (призыв духа дракона)
  const [f0, f1] = f.split('.');
  if (f1) return { ...cmd, opts: { ...(cmd.opts || {}), [f0]: { ...(cmd.opts?.[f0] || {}), [f1]: v } } };
  if (COMMANDS[cmd.t]?.f?.[f]) return { ...cmd, [f]: v };
  return { ...cmd, opts: { ...(cmd.opts || {}), [f]: v } };
}

/** Вариант ответа словами. @param {any} ctx @param {string} f @param {any} v */
function needWord(ctx, f, v) {
  if (f === 'self' || f.endsWith('.self')) return v ? 'На себя' : 'На другое существо';
  if (f === 'renew') return v ? 'Продлить власть' : 'Поднять новых';
  if (f.startsWith('saves.') || f === 'save') return v === 'ok' ? 'Спаслась' : v === 'fail' ? 'Провалила' : String(v);
  if (f === 'how') return v === 'prone' ? 'Сбить с ног' : v === 'push' ? 'Оттолкнуть на 5 футов' : String(v);
  if (v === true) return 'Да';
  if (v === false) return 'Нет';
  if (f === 'foe' || f === 'foe2') return v === 'new' ? 'Новая цель' : (ctx.hero.state?.foes || []).find((/** @type {any} */ x) => x.id === v)?.n || String(v);
  if (f === 'creature') return ctx.rules.creatures?.get?.(v)?.n || String(v);
  if (f.startsWith('pick.')) return pickWord(ctx, f.slice(5), v);
  if (f === 'type' || f === 'to') return DAMAGE[/** @type {keyof typeof DAMAGE} */ (v)] || String(v);
  if (f === 'as') return CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (v)] || String(v);
  if (f === 'move') return v === 'fly' ? 'Полёт 40 футов' : 'Плавание 40 футов';
  if (f === 'slot') return `${roman(v)} круг`;
  if (f === 'skill') return SKILLS[/** @type {keyof typeof SKILLS} */ (v)]?.n || String(v);
  return String(v);
}

/** Вариант выбора существа словами: имя варианта из правил, вид урона, иначе как есть. @param {any} ctx @param {string} id @param {any} v */
function pickWord(ctx, id, v) {
  for (const x of ctx.rules.creatures?.values?.() || []) {
    const o = (x.choose || []).find((/** @type {any} */ ch) => ch.id === id)?.from?.opts?.find((/** @type {any} */ o) => o.id === v);
    if (o) return o.n;
  }
  return DAMAGE[/** @type {keyof typeof DAMAGE} */ (v)] || String(v);
}

/** Герой без сознания или погиб: отказ виден сразу, на месте «Использовать» (ВП-41). @param {any} ctx @param {HTMLElement} box @returns {boolean} */
function coldLine(ctx, box) {
  const why = outCold(ctx.hero.state, ctx.sheet.flags);
  if (!why) return false;
  const p = el('p', 'ft-note ft-lack');
  noLine(ctx, p, why, () => {});
  box.append(p);
  return true;
}

/** Нельзя: что сделать — и кнопка туда, где это решается (завет 9). @param {any} ctx @param {HTMLElement} out @param {any} no @param {() => void} again */
export function noLine(ctx, out, no, again) {
  out.replaceChildren(el('span', '', no.n));
  /** шаг, который сам убирает помеху; не вышел и он — его слова встают на место прежних @param {any} cmd */
  const step = (cmd) => { const r = ctx.stay('помеху убрали, а само дело ещё впереди', () => ctx.play(cmd)); ctx.redraw(); if (r.no) noLine(ctx, out, r.no, again); else again(); };
  /** @type {Record<string, [string, () => void]>} */
  const GO = {
    'turn.end': ['Закончить ход', () => step({ t: 'turn.end' })],
    'turn.start': ['Мой ход', () => step({ t: 'turn.start' })],
    // вернётся с новой инициативой: бой идёт — закончить его; боя нет — начать новый
    'fight.end': ctx.hero.state?.turn ? ['Закончить бой', () => step({ t: 'fight.end' })] : ['Начать бой', () => toggleFight(ctx)],
    'fight.start': ['Начать бой', () => toggleFight(ctx)],
    fight: ['Открыть «Бой»', () => ctx.go('fight')],
    'item.wear': ['Открыть «Экипировку»', () => ctx.go('gear')],
    'item.off': ['Открыть «Экипировку»', () => ctx.go('gear')],
    bag: ['Открыть «Предметы»', () => ctx.go('bag')],
    'item.add': ['Открыть «Предметы»', () => ctx.go('bag')],
    'money.add': ['Открыть «Предметы»: деньги', () => ctx.go('bag')],
    'rest.long': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
    'rest.short': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
    'prep.set': ['Выбрать заклинания', () => prepSheet(ctx, { done: () => { ctx.redraw(); ctx.drawer.hide(); } })],
    'mode.set': ['Открыть «Персонаж»: отдых и выбор', () => ctx.go('char')],
    char: ['Открыть «Персонаж»', () => ctx.go('char')],
    talk: ['Открыть «Отыгрыш»', () => ctx.go(ctx.hero.state?.turn ? 'char' : 'talk')],
    grow: ['Открыть «Путь героя»', () => ctx.grow()],
    'slot.make': ['Единицы чародейства в ячейку', () => { const a = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === 'points-to-slot'); if (a) actSheet(ctx, a); }],
    // другая ячейка: заклинание откроется заново, круг выбирается там
    slot: ['Выбрать другую ячейку', () => again()],
    cast: ['Открыть заклинания', () => { ctx.drawer.hide(); ctx.openMagic?.(); }],
    surge: ['Открыть «Волну дикой магии»', () => surgeOpen(ctx, false)],
    cond: ['Открыть «Персонаж»: состояния', () => ctx.go('char')],
    // эффекта уже нет: отметить заново можно только там, где его накладывают
    onme: ['Открыть «Де/бафф»', () => othersSheet(ctx, () => nowSheet(ctx))],
    // то, что мешает, действует на герое: там же его и заканчивают (Ярость, облик, свой эффект)
    'act.end': ['Открыть «Действует сейчас»', () => nowSheet(ctx)],
    conc: ['Закончить концентрацию', () => step({ t: 'conc.drop' })],
    // бой двумя оружиями: сначала атака основной рукой
    attack: ['Атаковать основной рукой', () => { const m = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.twfMain); if (m) atkSheet(ctx, m); else ctx.go('fight'); }],
    'hp.heal': ['Открыть «Хиты»: лечение', () => hpSheet(ctx, 'heal')],
    'hp.damage': ['Открыть «Меня ранили»', () => hpSheet(ctx, 'hurt')],
    'roll.death': ['Открыть спасброски от смерти', () => hpSheet(ctx, 'death')],
    'form.leave': ['Снять облик', () => leaveSheet(ctx)],
    foe: ['Открыть цели боя', () => allFoesSheet(ctx)],
    'foe.add': ['Открыть цели боя', () => allFoesSheet(ctx)],
    party: ['Открыть «Партию»', () => ctx.go('party')],
    summon: ['Открыть «Призванных»', () => ctx.go((ctx.hero.state?.sum?.length ?? 0) > 0 ? 'summon' : 'fight')],
    'summon.order': ['Открыть «Призванных»', () => ctx.go('summon')],
    'summon.turn': ['Открыть «Призванных»', () => ctx.go('summon')],
    'summon.cond': ['Открыть «Призванных»', () => ctx.go('summon')],
    'summon.attack': ['Открыть «Призванных»', () => ctx.go('summon')],
    'summon.away': ['Открыть «Призванных»', () => ctx.go('summon')],
  };
  // облик зверя: открыть умение, которое превращает (Дикий облик и подобные)
  const shape = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.form);
  GO['form.take'] = shape ? [`Открыть «${actN(shape)}»`, () => actSheet(ctx, shape)] : ['Открыть «Бой»', () => ctx.go('fight')];
  // отменить последний шаг (герой погиб от ошибки нажатия и т. п.)
  GO.undo = ctx.canUndo ? ['Отменить последний шаг', () => step({ t: 'undo' })] : ['Выбрать другое', () => close()];
  // выбрать другое: записка закрывается, можно нажать другое или исправить ввод
  GO.again = ['Выбрать другое', () => close()];
  // герой не сохранился (open.js, tellLost): что делать, сказано словами, выбирать здесь нечего
  GO.unsaved = ['Понятно', () => close()];
  // «сначала включите „Ярость“»: кнопка открывает само это умение
  const need = typeof no.go === 'string' && no.go.startsWith('act:') ? (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === no.go.slice(4)) : null;
  if (need) GO[no.go] = [`Открыть «${actN(need)}»`, () => actSheet(ctx, need)];
  // старые слова ядра, которые значат то же (core/go.js GO_SAME); неизвестное — «Выбрать другое», без кнопки отказ не остаётся
  const g = GO[no.go] || GO[GO_SAME[no.go]] || GO.again;
  fixLine(out, no.n, g[0], g[1]);
  /** закрыть записку: выехавшая шторкой «Сначала вот что» снимается, записка внутри шторки убирается */
  function close() {
    if (out.classList.contains('refuse-note')) ctx.drawer.back();
    else out.replaceChildren();
  }
}

/**
 * «Что сделать» (завет 9): слова отказа и под ними кнопка туда, где это решается. Одна деталь на всё приложение
 * (Алексей 2026-12-14: серый овал посреди текста не вписывается в шторки).
 * @param {HTMLElement} out @param {string} say @param {string} label @param {() => void} fn
 */
export function fixLine(out, say, label, fn) {
  const box = el('span', 'fix');
  const b = softBtn(label, fn, 'fix-go');
  box.append(el('span', 'fix-say', say), b);
  out.replaceChildren(box);
  // кнопка видна сразу: шторка докручивается до неё сама, если низ ушёл за край
  requestAnimationFrame(() => { if (box.isConnected) scrollNear(box); });
}

// ——— атаки ———

/** Строка атаки на карточке: «+5 · 1к4 + 2 колющий», «Сл 15 Ловкость · 8к6 огонь». @param {any} a */
function atkLine(a) {
  const p = [];
  if (a.hit !== undefined) p.push(!a.dc && (!a.dmg || a.dmg === '0') && !a.extra?.length ? `попадание ${signed(a.hit)}` : signed(a.hit));
  if (a.dc) p.push(`Сл ${a.dc} ${AB_SAVE[a.save] || ''}`.trim());
  if (a.dmg && a.dmg !== '0') p.push(`${times(a.rep)}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`);
  for (const x of a.extra || []) p.push(`${plusD(x.d)} ${dmgWord(x.t)}`.trim());
  return p.join(' · ');
}

/** Урон атаки одной строкой: «2 × 1к10 огонь + 1к6 холод». @param {any} a */
function atkDmg(a) {
  // сеть урона не наносит: «0 дробящий» не пишем (ОЩ-140)
  // а удар слабого героя без оружия это честный ноль (1 и отрицательная Сила): его говорим, иначе на плитке стояло попадание (ВП-27)
  if (!a.dmg || (a.dmg === '0' && !a.extra?.length && a.kind !== 'unarmed')) return '';
  const p = [`${times(a.rep)}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`];
  for (const x of a.extra || []) p.push(`${plusD(x.d)} ${dmgWord(x.t)}`.trim());
  return p.join(' ');
}

/** Брошенное оружие того же вида, что эта строка: лежит. @param {any} ctx @param {any} a */
function awayLike(ctx, a) {
  return (ctx.sheet.attacks || []).filter((/** @type {any} */ x) => x.kind === 'weapon' && x.away && x.with === a.with);
}

/**
 * Плитка атаки (её описание для tile.js): своё у атаки только содержание (урон второй строкой). Одна на «Бой» и на окно
 * применения 2.0: одно умение выглядит одинаково везде. @param {any} ctx @param {any} a @returns {import('../tile.js').Tile}
 */
function atkTile(ctx, a) {
  const cost = atkCost(ctx, a);
  // наготове, но не в руке — тоже урон: в руку возьмётся само при атаке; брошенное лежит
  const lie = a.away ? awayLike(ctx, a).length : 0;
  // заклинание-атака несёт те же знаки, что плитка этого заклинания в любом другом окне (tile.js): ячейку и бесплатный
  // раз от расы или черты. Раньше бесплатный раз здесь терялся: у «Адского возмездия» тифлинга в правой шторке стояли
  // рога, а на «Бое» их не было (одно умение — одинаковая плитка везде)
  const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
  const st = rec ? tileOf(ctx, { kind: 'spell', rec, sp: ctx.sheet.spells.find((/** @type {any} */ x) => x.id === a.with) }) : null;
  return /** @type {any} */ ({
    kind: 'atk', id: a.uid || a.with, lvl: a.kind === 'spell' ? a.lvl || 0 : 0, cost,
    // выстрелы в магазине: те же заряды, что на плитке самой вещи
    res: st?.res || (a.mag ? { id: 'item-charges', r: ctx.sheet.charges?.[a.uid] } : null), race: st?.race,
    pay: st?.pay || [], live: st?.live, mat: st?.mat,
    conc: a.kind === 'spell' && !!ctx.rules.spells.get(a.with)?.conc,
    // на враге стоит метка, и этому удару она помогает: флажок, как на самой метке
    flag: flagFor(ctx, a) || undefined,
    n: atkName(ctx, a),
    // вторая строка — только урон: сколько костей какого вида (попадание и Сл — в шторке атаки; Алексей 2026-12-14)
    gist: a.away ? `лежит${lie > 1 ? ` ${lie} шт.` : ''}: поднять` : a.recharge && !a.recharge.ready ? `ждёт ${a.recharge.at}–6 на к6` : [(rec ? spellGist(ctx, rec, undefined, a) : atkDmg(a)) || atkLine(a), rec && storeOnly(ctx, a.with) ? storeFrom(ctx) : '', ammoLies(ctx, a) ? 'подобрать' : ''].filter(Boolean).join(' · '),
    // нечем наложить (ячеек нужного круга нет) — карточка гаснет; нажатие скажет, что сделать
    spent: (!costOpen(ctx, cost) && !(cost === 'action' && atkLeft(ctx.hero, a))) || (!!a.ammo && !a.ammo.left && !a.ammo.nock) || twfWait(ctx, a) || (!!a.recharge && !a.recharge.ready && !a.recharge.of) || (a.kind === 'spell' && !!spellLack(ctx, ctx.rules.spells.get(a.with))),
  });
}

/** Карточка атаки на «Бое»: общая плитка, нажатие открывает атаку. */
export function atkCard(ctx, a) {
  return tileEl(atkTile(ctx, a), () => atkSheet(ctx, a), a.away ? { cls: 'is-off' } : {});
}

/** Та же плитка удара, открытая с пометкой: с места эха, провоцированной атакой. @param {any} ctx @param {any} a @param {{opp?: boolean, from?: string, throw?: boolean, melee?: boolean}} mode */
export const atkFrom = (ctx, a, mode) => tileEl({ ...atkTile(ctx, a), ...(mode.opp ? { cost: 'reaction' } : {}) }, () => atkSheet(ctx, a, mode));

/** Удар второй рукой ждёт атаки основной рукой (свой ход, действие «Атака» ещё не било лёгким оружием). @param {any} ctx @param {any} a */
function twfWait(ctx, a) {
  const t = ctx.hero.state?.turn;
  return a.kind === 'weapon' && a.hand === 'off' && !!t?.me && !t.used?.twf;
}

/**
 * Чем можно ударить второй рукой бонусным действием прямо сейчас: оружие во второй руке или лёгкое наготове
 * (в руку возьмётся само). По одному на название.
 * @param {any} ctx @returns {any[]}
 */
function twfReady(ctx) {
  const t = ctx.hero.state?.turn;
  if (!t?.me || !t.used?.twf) return [];
  const seen = new Set();
  return (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'weapon' && !a.away && offOpen(t.used, a)
    && ((a.hand === 'off' && a.eq) || (a.twfOff && a.ready && !a.eq))).sort((x, y) => (y.eq ? 1 : 0) - (x.eq ? 1 : 0))
    .filter((/** @type {any} */ a) => !seen.has(a.n) && seen.add(a.n));
}

/** Кнопки «Второй рукой: …» после атаки лёгким оружием основной рукой. @param {any} ctx @param {HTMLElement} flow @param {any} a чем били */
function twfNext(ctx, flow, a) {
  // в руку оружие могло взяться само при этой атаке — рука по свежему листу
  const now = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.uid === a?.uid) || a;
  if (!now?.twfMain) return;
  const list = twfReady(ctx);
  if (!list.length) return;
  const quick = list.some((x) => quickOff(ctx.hero.state?.turn?.used, x));
  flow.append(el('p', 'drawer-foot', quick ? 'Быстрое: второй удар входит в эту же атаку. Бонусное действие остаётся.' : 'Бонусным действием можно ударить лёгким оружием во второй руке: вблизи или метнуть.'));
  for (const off of list) {
    const b = softBtn('', () => atkSheet(ctx, off, { off: true }));
    b.dataset.twf = off.uid;
    b.textContent = `Второй рукой: ${off.n}`;
    flow.append(b);
  }
}

/** Свойство мастерства словом: нажатие открывает, что оно делает. @param {any} ctx @param {string} id 'topple' */
export const masteryWord = (ctx, id) => wordLink((ctx.rules.options.get(`mastery-${id}`)?.n || id).toLowerCase(), `opt:mastery-${id}`, '', true);

/**
 * Удар попал и открыл ещё один этим же оружием («Рассекающее»): кнопка после урона, когда о первом враге уже всё сказано.
 * В бою ядро помнит, чем попали, и само считает раз в ход; без боя удар просто идёт без модификатора.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a чем били @param {any} base
 */
function sameNext(ctx, flow, a, base) {
  const list = offers(ctx.hero, { t: 'my-hit', with: base.with }, ctx.rules).list.filter((/** @type {any} */ x) => x.can && nextBlow(ctx.rules, x.id));
  for (const x of list) {
    const def = ctx.rules.acts.get(x.id).a, row = { ...a, dmg: def.grant.noMod ? a.dry ?? a.dmg : a.dmg };
    flow.append(el('p', 'drawer-foot', `${def.n}: ${def.note}. Урон ${dd(row.dmg)}${def.grant.noMod && a.dry !== undefined ? ', без модификатора' : ''}.`));
    const out = el('div', 'ft-note');
    const b = softBtn(`Ударить второго: ${a.n}`, () => {
      const fight = !!ctx.hero.state?.turn;
      if (fight) {
        // сам удар ещё впереди: окно не закрывается, его место займёт карточка второго удара
        const r = ctx.stay('второй удар ещё впереди', () => ctx.play({ t: 'use', act: x.id }));
        if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
        ctx.redraw();
      }
      atkSheet(ctx, row, { melee: true, free: true, from: def.n, ...(fight || !def.grant.noMod ? {} : { dry: true }) });
    });
    b.dataset.blow = x.id;
    flow.append(b, out);
  }
}

/**
 * Шаги сейчас в окне применения (roll2.js): узел переехал из карточки в панель окна. Там кнопки шага стоят
 * внизу окна, числа бросков — на стекле над панелью, поэтому шаг не повторяет их у себя.
 * @param {Element} flow
 */
export const inWin = (flow) => !!flow.closest?.('.r2-dock');

/**
 * Шаг ждёт ответа или броска (pend) либо применение дошло до конца; step — номер шага в строке шагов окна.
 * Окно применения по этой метке решает, что стоит внизу («Готово» только в конце) и спрашивать ли при закрытии.
 * @param {HTMLElement} flow @param {boolean} pend @param {number} [step]
 */
export function useMark(flow, pend, step) {
  if (pend) flow.dataset.pend = '1'; else delete flow.dataset.pend;
  if (step !== undefined) flow.dataset.step = String(step);
}

/**
 * Плитка в шапке окна применения: та же общая плитка, что нажимали (lit: не гаснет от собственной траты).
 * Нажатие открывает описание в окне же. @param {import('../tile.js').Tile} t @param {string} [ref] ссылка на описание
 * @param {(slot: number) => object} [up] что меняется на плитке от ячейки, которой наложили
 * @returns {(slot?: number) => HTMLElement}
 */
export function useHead(t, ref, up) {
  return (slot) => {
    // наложили ячейкой старше: круг и кости на плитке — этой ячейки (ПМ-8)
    const b = tileEl(slot && up ? { ...t, ...up(slot) } : t, () => {}, { lit: true });
    if (ref) b.dataset.desc = ref;
    return b;
  };
}

/** Плитка заклинания, наложенного ячейкой другого круга: круг и кости той ячейки. @param {any} ctx @param {any} rec @param {any} [row] */
const slotFace = (ctx, rec, row) => (/** @type {number} */ slot) => {
  const gist = slot > (rec.lvl || 0) && rec.lvl ? spellGist(ctx, rec, slot, row) : '';
  return gist ? { lvl: slot, gist } : {};
};

/**
 * Шторка атаки: цифры, текст заклинания, бросок попадания, «попал / мимо», добавки после попадания, урон одним разом.
 * Состояние шагов живёт в замыкании, шторка перерисовывает только свою нижнюю часть.
 * @param {any} ctx @param {any} a
 */
export function atkSheet(ctx, a, mode = {}) {
  // заклинание есть только в хранящем предмете: у вещи своё окно
  if (a.kind === 'spell' && !mode.held && storeOnly(ctx, a.with)) { storeSheet(ctx); return; }
  const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
  let sp = rec ? entryOf(ctx.sheet, rec.id, a.cls) : null;
  // провоцированная, подготовленная атака и выпуск подготовленного заклинания — реакцией; вторая рука — бонусным
  const cost = mode.bead ? 'action' : mode.opp || mode.ready || mode.held ? 'reaction' : mode.free ? 'free' : mode.off ? (quickOff(ctx.hero.state?.turn?.used, a) ? 'free' : 'bonus') : atkCost(ctx, a);
  const name = atkName(ctx, a);
  // оружие можно и метнуть (метательное — по своей дистанции, остальное рукопашное — как подручный предмет);
  // провоцированная атака бывает только рукопашной
  const canThrow = (a.kind === 'weapon' || a.kind === 'act') && !!a.throw && !mode.opp && !mode.melee && !a.away;
  const sub = [
    mode.from || '',
    a.away ? 'брошено' : mode.opp ? 'провоцированная атака' : mode.ready ? 'подготовленная атака' : mode.held ? heldWord(mode) : mode.off ? 'вторая рука' : '',
    a.away ? '' : a.kind === 'spell' ? (a.lvl ? `${roman(a.lvl)} круг` : 'заговор') : mode.throw && canThrow ? 'дальнобойная атака, бросок' : canThrow ? (a.throw.impro ? 'рукопашная атака, можно бросить' : 'рукопашная атака, можно метнуть') : `${a.range === 'ranged' ? 'дальнобойная атака' : 'рукопашная атака'}${a.kind === 'act' && a.spell ? ' заклинанием' : ''}`,
    a.away ? '' : COST_WORDS[cost] || '', rec?.conc ? 'концентрация' : '',
  ].filter(Boolean).join(' · ');
  /** как бьём оружием: вблизи (hit) или бросок (throw); метательное по умолчанию — как выбрали в прошлый раз */
  let how = canThrow && (mode.throw || ctx.ui.how?.[a.uid] === 'throw') ? 'throw' : 'hit';
  // знаки плитки словами: у заклинания-атаки и умения-атаки те же, что на их плитке
  const asAct = a.kind === 'act' ? (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === a.act) : null;
  // новое окно удара начинается с отмеченного врага
  if (ctx.ui.foe === OTHER) ctx.ui.foe = undefined;
  const flag = mode.held ? '' : flagFor(ctx, a);
  const signs = () => [...(flag ? [flagMark(flag)] : []), ...(mode.held || mode.opp || mode.ready ? [] : rec && sp ? marksOf(ctx, { kind: 'spell', rec, sp }) : asAct ? marksOf(ctx, { kind: 'act', act: asAct }) : [])];
  ctx.drawer.push({
    title: name, sub, marks: signs(),
    body: (box) => {
      // как бить и кнопки броска — сверху под названием (полоса действий шторки), описание листается под ними
      const top = actsOf(box);
      // режим («вблизи / броском») стоит под названием и остаётся на месте: под ним меняются только числа и слова
      const sw = mode.throw ? null : canThrow ? howRow(a, how, (k) => { how = k; (ctx.ui.how = ctx.ui.how || {})[a.uid] = k; draw(); dressFacts(info); })
        : rec?.atk && rec.rep !== undefined && !ctx.useOn?.() ? rayRow(ctx) : null;
      // заклинание знают два класса: чьим накладывать, выбирают у кнопки; следом меняются числа, ячейка и знаки под названием
      const who = rec ? whoseRow(ctx, rec, sp, mode, (x) => {
        sp = x;
        a = spellRow(ctx.sheet, rec.id, x.cls) || a;
        ctx.drawer.marks(signs());
        draw();
        dressFacts(ctx.drawer.sec || info);
      }) : null;
      const info = el('div', 'atk-info');
      box.replaceChildren(...(sw ? [sw] : []), info);
      if (who) top.append(who);
      const draw = () => {
        info.replaceChildren();
        // переключатель класса стоит, остальное у кнопки новое (вынуть его значило бы оборвать ход пластинки)
        for (const n of [...top.children]) if (n !== who) n.remove();
        if (a.kind === 'weapon' && a.away) return awayPart(ctx, info, a, mode);
        const thr = how === 'throw';
        // «Быстрое» у любого из двух оружий: второй удар входит в саму атаку
        const quick = quickOff(ctx.hero.state?.turn?.used, a) || (ctx.sheet.attacks || []).some((/** @type {any} */ y) => y.twfMain && y.mastery === 'nick');
        const x = thr ? { ...a, ...a.throw, range: 'ranged', extra: a.throw.extra } : a;
        const facts = factBox();
        /** @param {string} k @param {string} v */
        const fact = (k, v) => addFact(facts, k, v);
        if (x.hit !== undefined) fact('Попадание', `${signed(x.hit)} к к20`);
        if (x.dc) fact('Спасбросок', `${AB_SAVE[x.save] || x.save}, Сл ${x.dc}${x.half ? ', при успехе половина' : x.full ? ', урон и при успехе' : ''}`);
        // сеть урона не наносит: числа «0» не пишем, условие сказано текстом
        if (x.dmg && dd(x.dmg) !== '0') fact('Урон', `${times(x.rep)}${dd(x.dmg)}${x.t && x.t !== 'roll' ? ' ' + dmgWord(x.t) : ''}${(x.extra || []).map((/** @type {any} */ e) => ` ${plusD(e.d)} ${dmgWord(e.t)} (${e.n || ''})`).join('')}`);
        if (a.kind === 'act') {
          if (thr || a.range === 'ranged') fact('Дальность', rngWords(ctx, x, thr));
          else fact('Дальность', `${a.reach || 5} футов`);
          fact('Свойства', (a.props || []).map((/** @type {string} */ p) => PROPS[p] || p).join(', '));
        }
        if (a.kind === 'weapon') {
          fact('Дальность', thr || (a.range === 'ranged' && a.rng) ? rngWords(ctx, x, thr) : `${a.reach || 5} футов`);
          fact('Свойства', propWords(ctx, a));
          if (a.mastery) addFact(facts, 'Мастерство', masteryWord(ctx, a.mastery));
          if (a.ammo && !thr) fact(a.ammo.n, `${a.ammo.left}${a.ammo.nock ? ` и на тетиве «${ctx.rules.items.get(a.ammo.nock)?.n}»` : ''}`);
          if (a.hand === 'off' || mode.off) fact('Вторая рука', `${quick ? 'в том же действии «Атака», бонусное действие остаётся; после удара' : 'бонусным действием, после атаки'} лёгким оружием основной рукой${a.offNoMod || mode.off ? '; к урону без прибавки характеристики' : ''}`);
        }
        if (a.kind === 'unarmed') fact('Дальность', `${a.reach || 5} футов`);
        if (thr || x.range === 'ranged') farFacts(ctx, x, thr, fact);
        if (rec) {
          const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ y) => y.with === rec.id)?.far, ctx.sheet);
          fact('Время', f.time); fact('Дальность', f.range); fact('Длительность', f.dur); fact('Компоненты', f.comp);
          fact('Класс', clsFact(ctx, rec, sp, mode));
        }
        info.append(facts);
        if (mode.opp) remind(ctx, info, 'opp');
        else remind(ctx, info, 'attack', ofAttack({ ...x, thrown: thr }));
        if (rec) { remind(ctx, info, 'cast', ofSpell(rec, sp)); remind(ctx, info, 'save', ofSpell(rec, sp)); }
        if (thr && a.kind === 'weapon') info.append(el('p', 'drawer-foot', throwWords(ctx, a)));
        else if (a.kind === 'weapon' && a.ammo) ammoPart(ctx, info, a, mode);
        if (!thr && a.kind === 'weapon' && !held(ctx, a)) info.append(el('p', 'drawer-foot', `«${name}» возьмётся в руку само при атаке: менять оружие ход не тратит.`));
        // умение-атака: его описание (своё или заметка), откуда оно
        if (a.kind === 'act') {
          const view = (ctx.sheet.acts || []).find((/** @type {any} */ v) => v.id === a.act);
          const t = view ? textsOf(ctx.rules).act(view) : null;
          const better = liftText(ctx, view);
          if (better) sayMarked(info, better);
          if (gunSay(a.act)) say(info, gunSay(a.act)); else if (t?.f) sayMarked(info, t.f); else if (t?.s) sayMarked(info, t.s); else if (view?.note || ctx.rules.acts?.get?.(a.act)?.a?.note) say(info, view?.note || ctx.rules.acts.get(a.act).a.note);
        }
        if (rec) {
          const t = textsOf(ctx.rules).spell(rec.id);
          farLine(ctx, info, rec);
          if (t?.f) sayMarked(info, t.f); else if (t?.s) sayMarked(info, t.s);
          if (t?.up) sayMarked(info, t.up);
        }
        if (a.twfNo && !mode.off) info.append(el('p', 'drawer-foot', a.twfNo));
        const flow = el('div', 'ft-flow');
        top.append(flow);
        // с первого броска шаги переезжают в окно применения и живут там до конца (sheet.js useFlow)
        ctx.useFlow?.(flow, {
          name,
          // та же плитка, что на «Бое» (снятая до нажатия: трата на ней ещё не погашена); нажатие — описание в окне
          tile: useHead(atkTile(ctx, thr ? { ...a, dmg: x.dmg, t: x.t ?? a.t, extra: x.extra } : a), rec ? 'spell:' + rec.id : a.kind === 'weapon' ? 'item:' + a.with : a.kind === 'act' && ctx.rules.acts.get(a.act) ? actRef(ctx, ctx.rules.acts.get(a.act).a) : '', rec ? slotFace(ctx, rec, a) : undefined),
          steps: x.hit !== undefined && x.dmg ? ['Попадание', 'Урон'] : undefined,
        });
        if (twfWait(ctx, a) && !mode.opp && !mode.ready) {
          const out = el('p', 'ft-note');
          noLine(ctx, out, { n: 'Второй рукой бьют бонусным действием после атаки основной рукой.', go: 'attack' }, () => {});
          flow.append(out);
          return;
        }
        const lack = outCold(ctx.hero.state, ctx.sheet.flags) || (a.kind === 'spell' && !mode.held ? spellLack(ctx, rec, sp) : a.kind === 'weapon' && a.ammo && !thr && !a.ammo.left && !a.ammo.nock ? ammoLack(ctx.hero, ctx.rules, a) : null);
        // что сделать — сразу под шапкой, не под длинным описанием
        if (lack) { const out = el('p', 'ft-note ft-lack'); noLine(ctx, out, lack, () => {}); top.prepend(out); return; }
        if (a.kind !== 'spell') {
          return hitStep(ctx, flow, x, { with: a.uid || a.with, ...(mode.dry ? { dry: true } : {}), ...(thr ? { throw: true } : {}), ...(mode.off ? { off: true } : {}), ...(mode.opp ? { opp: true } : {}), ...(mode.ready ? { ready: true } : {}), ...(mode.opts ? { opts: mode.opts } : {}) });
        }
        spellStep(ctx, flow, a, rec, sp, mode);
      };
      draw();
    },
  });
}

/** Кто это разрешил: « (Меткий стрелок)». @param {any[]} l */
const byWho = (l) => { const n = [...new Set(l.map((e) => e.src?.n).filter(Boolean))]; return n.length ? ` (${n.join(', ')})` : ''; };

/** Дальность броском или выстрелом: за первым числом помеха, если её не снимает черта. @param {any} ctx @param {any} x строка атаки @param {boolean} thr */
function rngWords(ctx, x, thr) {
  if (!x.rng) return '';
  if (x.rng[0] === x.rng[1]) return `${x.rng[0]} футов`;
  const free = ctx.sheet.changes.get('range.long', ofAttack({ ...x, thrown: thr }), ctx.sheet.hpOk);
  return `${x.rng[0]} футов, до ${x.rng[1]} футов ${free.length ? `тоже без помехи${byWho(free)}` : 'с помехой'}`;
}

/** Что не мешает дальнобойной атаке: укрытие цели и враг вплотную. @param {any} ctx @param {any} x @param {boolean} thr @param {(k: string, v: string) => void} fact */
function farFacts(ctx, x, thr, fact) {
  const c = ofAttack({ ...x, thrown: thr });
  const cover = ctx.sheet.changes.get('cover.ignore', c, ctx.sheet.hpOk), near = ctx.sheet.changes.get('range.near', c, ctx.sheet.hpOk);
  if (cover.length) fact('Укрытие', `на половину и на три четверти не мешает${byWho(cover)}`);
  if (near.length) fact('Враг рядом', `в 5 футах не даёт помехи${byWho(near)}`);
}

/** Свойства оружия; «перезарядка», которую сняли черта или вливание, не названа, а многозарядному не нужны и боеприпасы. @param {any} ctx @param {any} a */
function propWords(ctx, a) {
  const free = (a.props || []).includes('loading') && a.one !== 'loading';
  const many = selfAmmo(ctx, a);
  return (a.props || []).filter((/** @type {string} */ p) => !(free && p === 'loading') && !(many && p === 'ammunition')).map((/** @type {string} */ p) => PROPS[p] || p).join(', ');
}
/** Оружие само создаёт боеприпасы (вливание «Многозарядное оружие»). @param {any} ctx @param {any} a */
const selfAmmo = (ctx, a) => (ctx.hero.state?.act || []).some((/** @type {any} */ x) => x.id === 'repeating-shot' && x.opts?.uid === a.uid);

/** Как бить оружием: режим вверху карточки. Ничего не начинает, само дело — кнопка внизу (hitWord). @param {any} a @param {string} how @param {(k: string) => void} set */
function howRow(a, how, set) {
  return modeSwitch([{ v: 'hit', n: a.range === 'ranged' ? 'Выстрелом' : 'Вблизи' }, { v: 'throw', n: 'Броском' }], how, set, { label: 'Как бить', key: 'how' });
}

/** Что случится от нажатия, словом на кнопке. @param {any} a строка атаки @param {{throw?: boolean, [k: string]: any}} base */
function hitWord(a, base) {
  return base.throw ? 'Бросить' : a.range === 'ranged' ? 'Выстрелить' : 'Ударить';
}

/** Что значит бросок этим оружием — словами, без догадок игрока. @param {any} ctx @param {any} a */
function throwWords(ctx, a) {
  const t = a.throw;
  const AB = { str: 'Силой', dex: 'Ловкостью' };
  const p = [];
  if (t.impro) {
    p.push(`У «${a.n}» нет свойства «метательное»: брошенное, оно бьёт как подручный предмет — урон 1к4, дальность 20 футов (до 60 с помехой), бросок Ловкостью${t.prof ? '' : ', без бонуса мастерства'}.`);
    if ((a.props || []).includes('two-handed')) p.push('Двуручное оружие и бросают двумя руками.');
  } else p.push(`Метнуть — дальнобойная атака ${AB[/** @type {'str'|'dex'} */ (t.ab)] || ''} той же прибавкой, что вблизи.`.replace('  ', ' '));
  p.push(a.returns ? 'После атаки оружие сразу возвращается в руку.' : 'Брошенное лежит там, куда упало: чтобы поднять, нажмите на его карточку.');
  // ярость: атака любая продлевает ярость, а урон ярости — только к рукопашной атаке Силой
  if ((ctx.hero.state?.act || []).some((/** @type {any} */ x) => x.id === 'rage')) p.push('Ярость: бросок — тоже атака, ярость он продлевает; урон ярости к нему не прибавляется, он только к рукопашной атаке Силой.');
  return p.join(' ');
}

/** Брошенное оружие лежит: поднять (всё брошенное этого вида разом). @param {any} ctx @param {HTMLElement} box @param {any} a @param {any} mode */
function awayPart(ctx, box, a, mode) {
  const out = el('p', 'ft-note');
  const all = awayLike(ctx, a);
  fixLine(out, `${all.length > 1 ? `Брошено ${all.length} шт.: лежат` : 'Брошено и лежит'} там, куда упало. Подойдите и поднимите: взять предмет — бесплатное дело раз в ход.`, all.length > 1 ? 'Поднять все' : 'Поднять', () => {
    for (const x of all) {
      const r = ctx.play({ t: 'item.pick', uid: x.uid });
      if (r.no) { out.replaceChildren(el('span', '', r.no.n)); return; }
    }
    ctx.redraw();
    const now = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.uid === a.uid);
    ctx.drawer.hide();
    if (now) atkSheet(ctx, now, mode);
  });
  box.append(out);
}

/** Что выпустили в прошедшем бою этим видом боеприпасов и сколько найдётся. @param {any} ctx @param {any} a */
const ammoLies = (ctx, a) => (a.ammo && !turnState(ctx) ? ammoBack(ctx.hero.state).find((x) => x.id === a.ammo.id) : undefined);

/** После боя: подобрать половину выпущенного. @param {any} ctx @param {HTMLElement} box @param {any} a @param {any} mode */
function ammoPart(ctx, box, a, mode) {
  const got = ammoLies(ctx, a);
  if (!got) return;
  // это не помеха, а дело после боя: обычная строка и мягкая кнопка, без красной рамки
  const out = el('p', 'drawer-foot', `За бой выпущено: ${got.shot}. За минуту поисков найдётся половина: ${got.n}.`);
  const b = softBtn('Подобрать половину', () => {
    const r = ctx.play({ t: 'ammo.pick' });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    const now = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.uid === a.uid);
    ctx.drawer.hide();
    if (now) atkSheet(ctx, now, mode);
  });
  box.append(out, b);
}

/** Режим броска прямо в шторке — общий, из parts.js (его же берут другие вкладки отсюда). */
export { modeRow };

/** По кому бьёте: ряд перед ударом, когда на враге стоит метка и этому удару она помогает. @param {any} ctx @param {HTMLElement} flow @param {any} a */
export function foeRow(ctx, flow, a) {
  const sw = markSwitch(ctx, a, pickedFoe(ctx), (v) => { ctx.ui.foe = v; });
  if (sw) flow.append(sw);
}

/**
 * Оружие: бросок атаки → мастер говорит «попал» или «мимо».
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {{with: string, slot?: number, power?: boolean, opp?: boolean, ready?: boolean, blow?: (hits: boolean[]) => void}} base
 * @param {boolean} [now] ещё одна атака того же применения: окно броска уже открыто, оно само спросит, что решить до броска
 */
function hitStep(ctx, flow, a, base, now = false) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  const redo = () => hitStep(ctx, flow, a, base);
  foeRow(ctx, flow, a);
  // Мастер большого оружия, Меткий стрелок: −5 к атаке ради +10 к урону; выбор идёт и в бросок урона (base.power)
  if (a.power) flow.append(toggleCard('−5 к атаке, +10 к урону', 'Мастер большого оружия или Меткий стрелок: решите до броска', !!base.power, (on) => {
    if (on) base.power = true; else delete base.power;
    redo();
  }));
  const out = el('div', 'ft-note');
  const cmdOf = () => {
    const foe = pickedFoe(ctx);
    // вдохновение по книге (включено на «Персонаже»): преимущество на этот бросок, вдохновение уходит
    const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules);
    return { t: 'attack', ...base, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}), ...(insp ? { insp: true } : {}) };
  };
  const fire = () => {
    const cmd = cmdOf();
    // в лотке к атаке применили умение до броска — бросок прошёл заново: итог попадания новый
    const r = ctx.play(cmd, (r2) => {
      ctx.redraw();
      // «Отменить бросок» в лотке: атаки не было — шторка атаки закрывается
      if (r2.cancelled) { ctx.drawer.hide(); return; }
      // «Можно ещё» в лотке (Точная атака…) поменяло этот же бросок: номер в out.roll
      hitResult(ctx, flow, a, base, logOf(ctx, r2.out.attack?.roll ?? r2.out.roll));
    });
    if (r.no) { noLine(ctx, out, r.no, redo); return; }
    if (cmd.insp) ctx.ui.insp = false;
    ctx.redraw();
    const roll = logOf(ctx, r.out.attack?.roll);
    hitResult(ctx, flow, a, base, roll);
    // попадание провоцированной атакой даёт своё (Страж, Держать строй, Неумолимый мститель)
    if (base.opp) { const box = el('div'); if (remind(ctx, box, 'opp-hit', undefined, { pre: 'если попали, ' })) flow.insertBefore(box, flow.children[1] || null); }
  };
  if (now && inWin(flow)) { flow.append(out); fire(); return; }
  // помеха и преимущество, умения до броска и сама кнопка — низ карточки (throw-card.js); бросок начался — их меняют в окне у кубика
  if (!inWin(flow)) {
    const T = throwCard(ctx, { cmds: () => [cmdOf()], fire });
    if (T.draw()) { flow.append(T.zone, T.row, out); return; }
    flow.append(modeRow(ctx, redo));
  }
  // одна кнопка использования (Алексей 2026-12-20): бросок одним нажатием, режим — переключателем над ней
  flow.append(useBtn(fire, { label: hitWord(a, base), say: `бросок атаки ${signed(a.hit - (base.power ? 5 : 0))}` }), out);
}

/**
 * Переключатель-карточка «включено / нет» в шторке (как добавки после попадания).
 * @param {string} title @param {string} note @param {boolean} on @param {(on: boolean) => void} set
 */
function toggleCard(title, note, on, set) {
  let v = on;
  const card = pickRow(title, note, () => { v = !v; setPicked(card, v); set(v); }, { cls: 'ft-offer ft-add-o' });
  setPicked(card, v);
  return card;
}

/** Удар облика «с преимуществом» бьёт сильнее: было ли оно, видно по броску. @param {any} a @param {any} base @param {any} roll */
const struck = (a, base, roll) => {
  const h = roll?.adv > 0 && a.hows?.find((/** @type {any} */ x) => x.adv);
  return h ? { ...base, how: h.id } : base;
};
/** Кнопки «Попал с разбега», «Попал двумя руками» у тела, которое принял герой. @param {any} a @param {boolean} crit @param {(o: any) => void} go */
const bodyWays = (a, crit, go) => (a.kind === 'creature' ? strikeWays({ charge: a.charge?.feet, hits: (a.hows || []).filter((/** @type {any} */ h) => !h.adv) }, crit, go) : []);

/** Итог броска попадания и вопрос мастеру. @param {any} roll @param {boolean} [afterMiss] бросок уже переброшен после промаха */
function hitResult(ctx, flow, a, base, roll, afterMiss) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  // в окне применения число и слова о нём стоят на стекле у кубика: здесь их не повторяем
  const win = inWin(flow);
  if (!win) flow.append(rollOut(roll?.total ?? '?', roll?.id, roll ? explainTap(ctx, el('small', 'tot-s', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : ''));
  if (roll && !afterMiss && roll.nat === 20) remind(ctx, flow, 'nat20', ofAttack(a), { pre: 'на кубике 20, ' });
  // «выпала 1»: оружие бьёт своего, ломается, портит хозяина (ОЩ-171) — кнопка тут же, раньше ответа «Мимо»
  if (roll?.nat === 1) nextTiles(ctx, flow, offers(ctx.hero, { t: 'nat1', with: base.with }, ctx.rules).list.filter((/** @type {any} */ x) => x.can && !x.auto), 'На кубике 1');
  if (roll?.crit) {
    // урона у заклинания нет (Луч слабости): удваивать нечего, просто попали
    const mute = (a.kind === 'spell' && !ctx.rules.spells.get(a.with)?.dmg) || (a.kind === 'creature' && !a.parts?.length);
    const dice = mute ? '' : 'Кости урона бросаются дважды.', word = mute ? 'Попал' : 'Бросить урон крита';
    if (dice || !win) flow.append(el('p', 'ft-note', win ? dice : `20 на кубике: критическое попадание. ${dice}`.trim()));
    const c = deedBtn(word, () => dmgStep(ctx, flow, a, struck(a, base, roll), true, true));
    flow.append(c, ...bodyWays(a, true, (o) => dmgStep(ctx, flow, a, { ...base, ...o }, true, true)));
    reveal(flow);
    // ответ прямо в лотке (Алексей 2026-12-18, вариант В): кубики урона рука вносит в тот же лоток
    ctx.trayAsk?.([{ n: word, main: true, go: () => c.click() }]);
    return;
  }
  // «Удача» плута: промах уже стал попаданием, спрашивать мастера не о чем (ПВ-10)
  if (roll?.sure) {
    flow.append(el('p', 'ft-note', 'Промах стал попаданием: мастера спрашивать не нужно.'));
    const c = deedBtn('Бросить урон', () => dmgStep(ctx, flow, a, base, false, true));
    flow.append(c);
    reveal(flow);
    ctx.trayAsk?.([{ n: 'Бросить урон', main: true, go: () => c.click() }]);
    return;
  }
  if (roll?.fumble) { if (!win) flow.append(el('p', 'ft-note', '1 на кубике: промах, что бы ни было.')); }
  else if (!win) flow.append(el('p', 'ft-note', 'Назовите число мастеру. Что он скажет?'));
  let preHere = false;
  // к броску атаки, пока итог не объявлен (Направляемый удар, Точная атака, Убийца врагов)
  // единица на к20: ядро оставляет только то, что меняет сам к20 (Везунчик)
  let trayMiss = false;
  if (roll) {
    const ev = { t: 'attack', with: base.with, roll: roll.id, ...(pickedFoe(ctx) ? { foe: pickedFoe(ctx) } : {}) };
    const pre = offers(ctx.hero, ev, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto);
    // лоток открыт с этим броском — предложения в нём, до «Попал / Мимо»; закрыли — больше ничего
    // (Алексей 2026-12-19: «когда уже закрылся лоток с кубом, уже не надо больше ничего»)
    const inTray = (pre.length > 0 || inspItems(ctx, roll.id).length > 0) && !!ctx.trayMore?.(roll.id, () => attackItems(ctx, ev));
    preHere = pre.length > 0 && !inTray;
    trayMiss = !!roll.fumble && inTray;
    if (preHere) offersBlock(ctx, flow, { list: pre, title: 'До ответа мастера можно' }, (n) => {
      hitResult(ctx, flow, a, base, logOf(ctx, roll.id));
      flow.prepend(el('p', 'ft-note', n));
    });
  }
  const row = el('div', 'ft-two');
  if (!roll?.fumble) {
    // «Попал» сразу бросает урон, если добавить нечего (проверка 2026-12-18: 8 нажатий на атаку)
    const hit = deedBtn('Попал', () => dmgStep(ctx, flow, a, struck(a, base, roll), false, true));
    row.append(hit);
    flow.append(...bodyWays(a, false, (o) => dmgStep(ctx, flow, a, { ...base, ...o }, false, true)));
    // «попадание по такой цели — критическое» (Ликвидация), а про цель знает только мастер: своя кнопка. С целью на «Поле боя» решает ядро
    const foe = pickedFoe(ctx);
    const sure = roll && (ctx.hero.state?.turn?.round ?? 1) <= 1 && offers(ctx.hero, { t: 'my-hit', with: base.with, ...(foe ? { foe } : {}) }, ctx.rules).list.find((x) => x.auto && x.ask?.length && ctx.rules.acts.get(x.id)?.a?.crit);
    if (sure) {
      const b = softBtn('Попал, это крит', () => dmgStep(ctx, flow, a, base, true, true));
      b.dataset.crit = sure.id;
      flow.append(el('p', 'ft-note', `${sure.n}: попадание критическое, если ${sure.ask?.join(', ')}.`), b);
    }
  }
  const miss = softBtn('Мимо', () => {
    const foe = pickedFoe(ctx);
    // промах: срабатывают заряды «при промахе» (Стрела-молния — половина), остальные ждут следующей атаки
    const missOffers = offers(ctx.hero, { t: 'miss', with: base.with, ...(roll ? { roll: roll.id } : {}), ...(foe ? { foe } : {}) }, ctx.rules);
    const auto = missOffers.list.filter((x) => x.auto);
    let note = 'Мимо.';
    // заклинание, которому нужно попадание (Ведьмин снаряд): держать нечего, ядро отпускает его само
    const slip = missEnds(ctx.hero, ctx.rules, base.with);
    // часть урона идёт и при промахе (холод Ледяного кинжала)
    const missPart = !!ctx.rules.spells.get(base.with)?.dmg?.some((/** @type {any} */ d) => d.miss);
    /** @type {string[]} */
    let around = [];
    /** Что случилось и при промахе, словами. @param {any} r */
    const said = (r) => {
      if (r.out.sum?.total) note = `Мимо, но урон всё равно есть: ${r.out.sum.total} (${byWords(r.out.sum.by)}).`;
      // урон, который случился и при промахе: на стекле итог ядра (половина), а не сумма всех кубиков; о тех, кто рядом, — строкой
      if (r.out.sum?.total || r.out.apart) {
        ctx.trayTotal?.({ total: r.out.sum?.total || 0, apart: r.out.apart?.rolls });
        around = [...spellLines(ctx, r, base, true), ...addLines(ctx, r)];
        if (!r.out.sum?.total) note = 'Мимо, но урон вокруг цели всё равно есть.';
      } else around = addLines(ctx, r);
    };
    if (auto.length || slip || missPart) {
      const r = ctx.play({ t: 'attack', ...base, mode: 'miss', ...(foe ? { foe } : {}) });
      ctx.redraw();
      if (!r.no && r.out.back) note = 'Мимо. Не помогло, поэтому кость осталась у вас.';
      // весь урон промаха дало одно свойство («Задевающее»): одна строка, а число для мастера встаёт на стекло
      const own = !r.no && r.out.sum?.total && !r.out.apart && (r.out.adds || []).find((/** @type {any} */ x) => ctx.rules.acts.get(x.act)?.a?.fixed);
      if (own && r.out.adds.length === 1) {
        ctx.redraw();
        flow.replaceChildren(el('p', 'ft-note', `${ctx.rules.acts.get(own.act).a.n}: вы промахнулись, но цель всё равно получает ${r.out.sum.total} (${kindsOf(r.out.sum.by).slice(2)}).`));
        remind(ctx, flow, 'miss', ofAttack(a));
        useMark(flow, false, 1);
        const e = (r.events || []).find((/** @type {any} */ v) => v.t === 'roll');
        ctx.trayFlat?.(r.out.sum.total, `Мимо, но урон есть. Назовите мастеру${kindsOf(r.out.sum.by)}`, e);
        if (!base.opp && !base.ready) twfNext(ctx, flow, a);
        useTail(ctx, flow, false);
        return;
      }
      if (!r.no) said(r);
      if (!r.no && slip) note += ` «${ctx.rules.spells.get(slip.id)?.n}» больше не держится.`;
    }
    flow.replaceChildren(el('p', 'ft-note', note), ...around.map((t) => el('p', 'ft-note', t)));
    remind(ctx, flow, 'miss', ofAttack(a));
    useMark(flow, false);
    ctx.trayMean?.('Мимо');
    // после промаха, пока ход не пошёл дальше: переброс («Ищущее заклинание» — только атака заклинанием, «Безошибочная
    // точность») и прибавка к этому броску (Удача, Сосредоточенное прицеливание, Любимчик богов)
    const hookOf = (/** @type {any} */ x) => fixOf(ctx.rules, x)?.hook;
    const again = roll && !afterMiss ? missOffers.list.filter((x) => !x.auto && x.can && (hookOf(x) === 'reroll-fail' || hookOf(x) === 'new-attack' || (AFTER_ROLL.has(hookOf(x)) && x.cmd?.opts?.roll === roll.id))) : [];
    // лоток ещё открыт с этим броском (нажали «Мимо» в нём): умения «после промаха» там же, лоток не уходит
    const inTray = again.length > 0 && !!ctx.trayMore?.(roll.id, () => afterItems(ctx, roll.id, 'miss', { with: base.with, ...(foe ? { foe } : {}) }, () => {
      hitStep(ctx, flow, a, base, true);
    }), true);
    if (again.length && !inTray) {
      flow.append(el('p', 'ft-note', 'После промаха можно'));
      for (const o of again) {
        const re = hookOf(o) === 'reroll-fail';
        // ещё одна атака (Странствующая стрела, Охотничья ярость): цена тратится сразу, дальше новый бросок атаки
        const again2 = hookOf(o) === 'new-attack';
        const no = el('div', 'ft-note');
        const b = pickRow(re ? `${o.n}: перебросить к20` : again2 ? `${o.n}: ещё одна атака` : o.n, o.note || '', () => {
          const send = (/** @type {any} */ cmd) => {
            const r = ctx.play(cmd);
            if (r.no) {
              if (r.no.need) askNeed(ctx, no, r.no, cmd, send); else noLine(ctx, no, r.no, () => no.replaceChildren());
              return;
            }
            ctx.redraw();
            if (again2) {
              hitStep(ctx, flow, a, base);
              flow.prepend(el('p', 'ft-note', `${o.n}: бросьте новую атаку${o.id === 'curving-shot' ? ' по другой цели в 60 футах от первой' : ''}.`));
              return;
            }
            hitResult(ctx, flow, a, base, logOf(ctx, roll.id), true);
            flow.prepend(el('p', 'ft-note', re ? `${o.n}: к20 брошен заново, берётся новый бросок.` : `${o.n}: бросок изменён.`));
          };
          send(o.kind === 'spell' ? o.cmd : re ? { t: 'reroll', roll: roll.id, via: o.id } : { t: 'use', act: o.id, opts: o.cmd.opts });
        }, { cls: 'ft-offer ft-add-o' });
        b.dataset.again = o.id;
        flow.append(b, no);
      }
    }
    // заклинание сразу после промаха (Стрела-молния 2024 года): та же карточка и выбор ячейки, что у добавок к попаданию
    const blows = missOffers.list.filter((x) => x.kind === 'spell' && x.can);
    if (blows.length && !again.length) flow.append(el('p', 'ft-note', 'После промаха можно'));
    for (const o of blows) {
      const no = el('div', 'ft-note');
      const b = pickRow(offerName(o, true), offerSay(o, 'Только если'), (e) => {
        if (onName(e)) return;
        const r = ctx.play({ t: 'attack', ...base, mode: 'miss', ...(foe ? { foe } : {}), add: [o.cmd] });
        if (r.no) { noLine(ctx, no, r.no, () => no.replaceChildren()); return; }
        ctx.redraw();
        said(r);
        flow.replaceChildren(el('p', 'ft-note', note), ...around.map((t) => el('p', 'ft-note', t)));
        useMark(flow, false);
        edgeTiles(ctx, flow);
        if (!base.opp && !base.ready) twfNext(ctx, flow, a);
        useTail(ctx, flow, false);
      }, { cls: 'ft-offer ft-add-o' });
      b.dataset.add = o.id;
      flow.append(b, ...(o.slots && o.slots.length > 1 ? [slotSwitch(o.slots, (s) => { o.cmd = slotTo(o.cmd, s); })] : []), no);
    }
    edgeTiles(ctx, flow);
    if (!base.opp && !base.ready) twfNext(ctx, flow, a);
    useTail(ctx, flow, !auto.length && !missPart && !again.length && !blows.length && !flow.querySelector('[data-more]'));
  });
  row.append(miss);
  flow.append(row);
  reveal(flow);
  // «Попал / Мимо» прямо в лотке (Алексей 2026-12-18, вариант В: «если там ещё будут броски костей, смысла закрывать
  // нету»). Есть что сделать до ответа мастера (Направляемый удар…) или 1 на кубике — лоток уходит, решают в шторке
  const hitB = /** @type {HTMLButtonElement|null} */ (row.querySelector('.go:not(.go-soft)'));
  if (trayMiss) ctx.trayAsk?.([{ n: 'Мимо', main: true, go: () => miss.click() }]);
  else if (hitB && !preHere) ctx.trayAsk?.([{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}

/**
 * Место числа броска в шторке: окно броска, уходя, переносит туда своё число (roll2.js, вариант Б).
 * @param {HTMLElement} node @param {string|string[]|undefined} ids номера бросков в журнале
 */
export function rollAt(node, ids) {
  const list = /** @type {string[]} */ ([]).concat(ids || []).filter(Boolean);
  if (list.length) node.dataset.rollAt = list.join(' ');
  return node;
}

/** Итог броска в карточке: общая деталь, число ждёт прилёта из окна броска. @param {string | number} v @param {string|string[]|undefined} ids @param {string | Node} how */
export function rollOut(v, ids, how) {
  const r = totalLine(v, { how });
  rollAt(r.v, ids);
  return r.b;
}

/** Показать итог в шторке: длинный текст заклинания не должен прятать кнопки «попал / мимо». @param {HTMLElement} flow */
export function reveal(flow) {
  requestAnimationFrame(() => { if (flow.lastElementChild) scrollNear(flow.lastElementChild); });
}

/** «огонь 10, излучение 4». @param {Record<string, number>} by */
function byWords(by) {
  return Object.entries(by || {}).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');
}

/**
 * После попадания: что можно добавить (кары, Скрытая атака, приёмы) и урон одним броском.
 * quick — после «Попал»: если выбирать нечего (ни кар, ни приёмов, ни Дикого атакующего), урон бросается сразу.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {{with: string, slot?: number, power?: boolean, opp?: boolean, ready?: boolean, leap?: boolean, dry?: boolean, blow?: (hits: boolean[]) => void}} base0 @param {boolean} crit
 * @param {boolean} [quick]
 */
function dmgStep(ctx, flow, a, base0, crit, quick) {
  // удар самой вещью (алхимический огонь): урон бросает её же команда
  if (base0.blow) { base0.blow([crit]); return; }
  flow.replaceChildren();
  useMark(flow, true, 1);
  // сеть: урона нет, бросать нечего — сразу то, что она делает при попадании (ОЩ-140)
  if (a.dmg === '0' && !a.extra?.length) {
    flow.append(el('p', 'drawer-foot', 'Урона это оружие не наносит.'));
    nextTiles(ctx, flow, offers(ctx.hero, { t: 'my-hit', with: base0.with, crit }, ctx.rules).list.filter((/** @type {any} */ x) => x.can && !x.auto), 'При попадании');
    useTail(ctx, flow, false);
    reveal(flow);
    return;
  }
  // перескочивший снаряд бьёт другую цель: отмеченной на «Поле боя» его урон не идёт
  const { leap, ...base } = base0;
  const foe = leap ? undefined : pickedFoe(ctx);
  const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit, ...(foe ? { foe } : {}) }, ctx.rules);
  // ещё один удар этим же оружием к урону ничего не добавляет: его кнопка ждёт после урона (sameNext)
  o.list = o.list.filter((x) => !nextBlow(ctx.rules, x.id));
  const chosen = addPicker(flow, o);
  // Дикий атакующий: раз в ход кости урона оружия дважды, берётся лучшее
  let savage = false;
  if (base.opp && a.oppTwice) flow.append(toggleCard(a.oppTwice, 'Бросить кости урона дважды и взять лучшее', false, (on) => { savage = on; }));
  else if (a.savage) flow.append(toggleCard('Дикий атакующий', 'Перебросить кости урона оружия и взять лучшее. Раз в ход', false, (on) => { savage = on; }));
  const out = el('div', 'ft-note');
  const go = deedBtn(crit ? 'Бросить урон крита' : 'Бросить урон', () => {
    const add = o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
    const cmd = { t: 'attack', ...base, mode: crit ? 'crit' : 'dmg', ...(foe ? { foe } : {}), ...(add.length ? { add } : {}), ...(savage ? { savage: true } : {}) };
    const shown = (/** @type {any} */ r) => {
      dmgResult(ctx, flow, r, base);
      if (r.out.leap) flow.append(leapAsk(ctx, flow, a, base));
      afterRolls(ctx, flow, dmgEvent(ctx, base, r.out.dmg));
      edgeTiles(ctx, flow);
      if (!base.dry) sameNext(ctx, flow, a, base);
      if (!base.opp && !base.ready) twfNext(ctx, flow, a);
      useTail(ctx, flow, false);
    };
    const send = (/** @type {any} */ c) => {
      // в лотке к урону добавили кару или Скрытую атаку, пока кубики в руке: урон брошен заново
      const r = ctx.play(c, (/** @type {any} */ r2) => {
        ctx.redraw();
        // «Отменить бросок» в лотке: урона не было — снова выбор в шторке
        if (r2.cancelled) { dmgStep(ctx, flow, a, base0, crit); return; }
        shown(r2);
      });
      if (r.no) {
        if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
        noLine(ctx, out, r.no, () => dmgStep(ctx, flow, a, base0, crit));
        return;
      }
      ctx.redraw();
      shown(r);
    };
    send(cmd);
  });
  flow.append(go, out);
  reveal(flow);
  // Урон без кубиков (кулак: 1 + Сила): лежать в лотке нечему, поэтому есть что добавить (приём, кара) — выбор здесь, до урона
  const flat = !/d/.test(String(a.dmg ?? 'd'));
  // «Попал» в лотке: урон сразу в тот же лоток, добавки (кары, Скрытая атака, Дикий атакующий) выбираются там же,
  // пока кубики в руке (Алексей 2026-12-19: «чтобы не было промежуточного момента, что лоток закрывается и открывается»).
  // Без лотка (проверки экранов) — как раньше: есть что выбрать — выбор в шторке
  const tray = !(/** @type {any} */ (globalThis).APP_TRAY_OFF);
  if (quick && ((tray && !flat) || (!a.savage && !o.list.some((x) => x.can && !x.auto)))) go.click();
}

/**
 * Добавки после попадания переключателями (кары, Скрытая атака, приёмы); то, что срабатывает само, отмечено сразу.
 * @param {HTMLElement} flow @param {any} o ответ offers на my-hit @returns {Set<string>} что выбрал игрок
 */
function addPicker(flow, o) {
  /** @type {Set<string>} */
  const chosen = new Set();
  if (o.list.length || o.plus?.length) {
    flow.append(el('h3', 'ft-h3', 'После попадания можно добавить'));
    for (const x of o.list) {
      const card = pickRow(offerName(x, true), offerSay(x, 'Только если'), (e) => {
        if (onName(e) || !x.can || x.auto) return;
        if (chosen.has(x.id)) chosen.delete(x.id); else chosen.add(x.id);
        setPicked(card, chosen.has(x.id));
      }, { cls: 'ft-offer ft-add-o' });
      setPicked(card, !!x.auto);
      if (!x.can) card.classList.add('is-no');
      if (x.auto) card.classList.add('is-auto');
      card.dataset.add = x.id;
      flow.append(card);
      if (x.can && !x.auto && x.slots?.length > 1) flow.append(slotSwitch(x.slots, (s) => { x.cmd = slotTo(x.cmd, s); }));
    }
    for (const p of o.plus || []) flow.append(el('p', 'drawer-foot', `${p.n}: +${p.v} к урону по этой цели, само.`));
  }
  return chosen;
}

/** «: дробящий, огонь» — виды урона без чисел. @param {Record<string, number>} by */
const kindsOf = (by) => { const w = Object.keys(by || {}).map((t) => dmgWord(t)).filter(Boolean); return w.length ? `: ${w.join(', ')}` : ''; };

/**
 * Снаряд хаоса и Цветной шарик 2024 года, на двух костях выпало одно число: снаряд перескакивает на другое существо в 30 футах — новая атака и новый
 * урон, ячейка уже заплачена. Кнопка бросает эту атаку в том же окне; цель на «Поле боя» другая, поэтому не передаётся.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {any} base
 */
function leapAsk(ctx, flow, a, base) {
  const box = el('div', 'ft-leap');
  const out = el('div', 'ft-note');
  const next = { with: base.with, ...(base.slot ? { slot: base.slot } : {}), leap: true };
  const go = deedBtn('Бросить атаку по новой цели', () => {
    const was = [...flow.childNodes];
    const r = ctx.play({ t: 'attack', with: next.with, ...(next.slot ? { slot: next.slot } : {}), ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}) }, (/** @type {any} */ r2) => {
      ctx.redraw();
      // «Отменить бросок»: снаряд ещё не перескочил — снова итог урона с этой кнопкой
      if (r2.cancelled) { flow.replaceChildren(...was); useMark(flow, false, 1); return; }
      hitResult(ctx, flow, a, next, logOf(ctx, r2.out.attack?.roll ?? r2.out.roll));
    });
    if (r.no) { noLine(ctx, out, r.no, () => out.replaceChildren()); return; }
    ctx.redraw();
    hitResult(ctx, flow, a, next, logOf(ctx, r.out.attack?.roll));
  });
  box.append(el('p', 'ft-note', 'На двух костях одно число: снаряд перескакивает на другое существо в 30 футах от цели. Мастер назовёт кого.'), go, out);
  return box;
}

/** Прибавки к урону по отмеченной цели, у которых нет кубика (Проклятие: + бонус мастерства), словами. @param {any} ctx @param {any} r */
const plusWords = (ctx, r) => (r.out.plus || []).map((/** @type {any} */ x) => `ещё ${x.n} · ${ctx.rules.acts.get(x.from)?.a?.n || ctx.rules.spells.get(x.from)?.n || 'по отмеченной цели'}`).join(', ');

/**
 * Урон, который решает спасбросок цели (яд на клинке), словами под итогом удара: в сам итог он не входит.
 * @param {any} ctx @param {any} r @returns {string}
 */
export function lateWords(ctx, r) {
  const late = r.out.apart?.late || {};
  return Object.keys(late).map((id) => {
    const e = logOf(ctx, id);
    if (!e?.total) return '';
    const kind = dmgWord(e.tags?.[0]);
    return `ещё ${e.total}${kind ? ` (${kind})` : ''}, если цель провалит спасбросок${late[id] === 'half' ? `, иначе ${Math.floor(e.total / 2)}` : ''}`;
  }).filter(Boolean).join('; ');
}

/** Заметка умения предложением: «Провал — сбита с ног.» @param {string|undefined} note */
const noteLine = (note) => (note ? `${note.charAt(0).toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}` : '');

/**
 * Что сказать мастеру о добавках к удару (приём, особый выстрел, кара, яд на клинке): спасбросок цели со Сл и что решает
 * провал; урон, который в сумму удара не входит (Град шипов, Широкий удар). Без этого приём бросал кость урона, а о
 * спасброске цели окно молчало.
 * @param {any} ctx @param {any} r ответ ядра на урон @returns {string[]}
 */
function addLines(ctx, r) {
  // both — тот же урон получает и цель удара, и второе существо (Могильные вопли с 17 уровня)
  const both = new Set(r.out.both || []);
  const apart = new Set([...(r.out.apart?.rolls || []), ...both]);
  /** @type {string[]} */
  const out = [];
  for (const x of r.out.adds || []) {
    const own = (x.rolls || []).filter((/** @type {string} */ id) => apart.has(id));
    // прибавка без кубиков (Пожиратель жизни): у кубиков её не видно, а в «Всего» она уже есть — сказать, откуда
    const flat = (x.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'dmg' && !e.dice?.length && e.total && !apart.has(e.id));
    const view = (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === x.act);
    const def = ctx.rules.acts.get(x.act)?.a || view || {};
    // у следующего удара есть своя пометка без спасброска (Изгоняющая кара: 50 хитов или меньше — изгнана)
    const noted = !!def.next && !!def.note;
    if (!x.save && !own.length && !x.said && !flat.length && !noted) continue;
    const spell = ctx.rules.spells.get(view?.src?.id) || ctx.rules.spells.get(String(x.act).replace(/-hit$/, ''));
    const n = own.reduce((/** @type {number} */ k, /** @type {string} */ id) => k + (logOf(ctx, id)?.total || 0), 0);
    const kind = own.length ? dmgWord(logOf(ctx, own[0])?.tags?.[0]) : '';
    // провал удваивает весь урон удара (Смертельный удар): назвать оба числа, а не «вдвое больше»
    const twice = def.double && x.save && r.out.sum?.total;
    if (flat.length) {
      out.push(`${def.n || view?.n || 'Добавка'}: ещё ${flat.map((/** @type {any} */ e) => `${e.total} (${dmgWord(e.tags?.[0]) || 'урон'})`).join(' и ')}, уже в сумме.`);
      if (!x.save && !own.length && !x.said && !noted) continue;
    }
    out.push([
      `${def.n || view?.n || spell?.n || 'Добавка'}.`,
      x.ask?.length ? `Если ${condsText(x.ask).join(', ')}.` : '',
      own.length ? (own.some((/** @type {string} */ id) => both.has(id)) ? `Второму существу тоже ${n} (${kind || 'урон'}).` : `Отдельно ${n} (${kind || 'урон'}), в сумму удара не входит.`) : '',
      // отдельный урон — тем, кто рядом: спасбросок бросают они и от него одного, а не от всей добавки (Стрела-молния, ОЩ-11)
      x.save ? own.length && def.area ? saveWords(ctx, { save: x.save }, undefined, { dmg: n, who: aroundWho(def.area, (def.dmg || []).some((/** @type {any} */ d) => d.apart === 'other')) })
        : twice ? saveWords(ctx, { id: x.act, save: { ...x.save, half: true } }, undefined, { dmg: twice * 2 })
          : saveWords(ctx, { id: x.act, save: x.save }, { out: { use: { rolls: x.rolls, save: x.save } } }) : '',
      twice ? '' : noteLine(def.note || spell?.note),
    ].filter(Boolean).join(' '));
  }
  return out;
}

/** Описание заклинания называет дальность книги, а у героя она другая (Таинственное копьё, Меткое заклинание): сказать до текста. @param {any} ctx @param {HTMLElement} box @param {any} rec */
function farLine(ctx, box, rec) {
  const far = ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far;
  if (typeof far === 'number' && far !== rec.range) box.append(el('p', 'drawer-foot', `Дальность у вас ${far} ${plural(far, 'фут', 'фута', 'футов')}, в описании ниже названа обычная.`));
  // воззвания, которые что-то добавляют попаданию этим заклинанием (Отталкивающий взрыв): после броска их скажет ядро (say.dmg)
  for (const m of ctx.sheet.changes.get('say.dmg', { spell: true, spellId: rec.id }, ctx.sheet.hpOk)) box.append(el('p', 'drawer-foot', `${m.src.n}: ${m.v}.`));
}

/** Буквы компонентов словами: «без жестов и материала». @param {string} v */
const lackWords = (v) => { const l = [['V', 'слов'], ['S', 'жестов'], ['M', 'материала']].filter(([k]) => v.includes(k)).map(([, n]) => n); return l.length === 3 ? 'без слов, жестов и материала' : `без ${l.join(' и ')}`; };

/**
 * На каких условиях это заклинание даёт раса, черта или воззвание: «рука невидима», «только на змей» (ОЩ-62, 119).
 * То же заклинание от класса идёт по обычным правилам, поэтому названо, от кого условие.
 * @param {any} ctx @param {HTMLElement} box @param {any} rec
 */
function spellTerms(ctx, box, rec) {
  const all = (ctx.sheet.spells || []).filter((/** @type {any} */ s) => s.id === rec.id);
  const seen = new Set();
  for (const s of all) {
    if (!s.src) continue;
    const comp = (s.alter || []).filter((/** @type {any} */ a) => a.k === 'comp' && !a.if).map((/** @type {any} */ a) => String(a.v)).join('');
    // обычным путём компоненты нужны, этим нет; единственный путь уже показан в строке «Компоненты»
    const lack = comp && all.some((/** @type {any} */ x) => !x.alter) ? lackWords([...comp].filter((k) => String(rec.comp).includes(k)).join('')) : '';
    const v = [lack.length > 4 ? lack : '', s.say || ''].filter(Boolean).join('; ');
    if (!v || seen.has(v)) continue;
    seen.add(v);
    box.append(sayLine(ctx, 'terms', s.src, v));
  }
}

/**
 * Что сказать мастеру о самом заклинании после «Попал» (или промаха, если часть урона идёт и тогда): спасбросок попавшей цели
 * (Луч болезни), отдельный урон со спасброском вокруг неё (Ледяной кинжал), помеха, скорость, реакции (texts.after).
 * @param {any} ctx @param {any} r @param {any} base @param {boolean} [miss] @returns {string[]}
 */
export function spellLines(ctx, r, base, miss = false) {
  const rec = ctx.rules.spells.get(base.with);
  if (!rec) return [];
  const row = (ctx.sheet.shot?.with === rec.id && ctx.hero.state?.shot ? ctx.sheet.shot : null) || spellRow(ctx.sheet, rec.id, shotCls(ctx.hero.log, rec.id)) || {};
  const own = (r.out.apart?.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.of === rec.id);
  const n = own.reduce((/** @type {number} */ k, /** @type {any} */ e) => k + e.total, 0);
  const kind = own.length ? dmgWord(own[0].tags?.[0]) : '';
  return [
    own.length ? [`Отдельно ${n} (${kind || 'урон'}).`, spellSave(ctx, rec, row, n, aroundWho({ size: 5 }, false))].join(' ') : miss ? '' : spellSave(ctx, rec, row, 0),
    miss ? '' : hitWords(ctx, rec),
  ].filter(Boolean);
}

/** Что с целью после «Попал», своими словами заклинания; у спасброска в них названа и Сл. @param {any} ctx @param {any} rec */
function hitWords(ctx, rec) {
  const dc = entryOf(ctx.sheet, rec.id, shotCls(ctx.hero.log, rec.id))?.dc;
  return (textsOf(ctx.rules).after(rec.id)?.hit || '').replace(/спасбросок [А-Я][а-я]+/, (w) => (dc ? `${w}, Сл ${dc}` : w));
}

/**
 * Цель с записанными хитами спасается от удвоения урона (Смертельный удар): сам урон с неё уже снят, «Провалила» снимает ещё столько же.
 * @param {any} ctx @param {{by: Record<string, number>, foe: string}} d @param {number} total
 */
function twiceAsk(ctx, d, total) {
  const row = el('div', 'ft-two');
  const done = (/** @type {string} */ t) => row.replaceWith(el('p', 'ft-note', t));
  row.append(
    deedBtn(`Провалила: ${total * 2}`, () => {
      const r = ctx.play({ t: 'foe.hurt', foe: d.foe, by: d.by, again: true });
      if (r.no) { noLine(ctx, row, r.no, () => {}); return; }
      ctx.redraw();
      done(`Цель провалила спасбросок: урон ${total * 2}, снято ещё ${r.out.hurt?.n ?? total}.`);
    }),
    softBtn(`Устояла: ${total}`, () => done(`Цель устояла: урон остаётся ${total}.`)),
  );
  return row;
}

/** Итог урона: сумма и по видам; отдельный урон (Град шипов) отдельной строкой. @param {any} ctx @param {HTMLElement} flow @param {any} r @param {any} [base] чем били */
function dmgResult(ctx, flow, r, base = {}) {
  flow.replaceChildren();
  useMark(flow, false, 1);
  const win = inWin(flow);
  const sum = r.out.sum || { total: 0, by: {} };
  /** @type {any[]} */
  const rolls = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll');
  // атака попала, а урона у неё нет (Луч слабости, Заражение): вместо «0, назовите урон мастеру» — что случилось с целью
  const empty = !sum.total && !rolls.some((e) => e.dice?.length) && !r.out.apart;
  if (empty && (textsOf(ctx.rules).after(base.with)?.hit || r.out.strike)) {
    if (win) ctx.trayMean?.('Попал');
    strikeInto(flow, r, true);
    for (const t of spellLines(ctx, r, base)) flow.append(el('p', 'ft-note', t));
    reveal(flow);
    return;
  }
  // в окне применения сумма и виды урона стоят на стекле у кубиков; ни одного кубика — число встаёт туда само
  if (!win) flow.append(rollOut(sum.total, rolls.map((e) => e.id), byWords(sum.by)));
  else if (!rolls.some((e) => e.dice?.length)) ctx.trayFlat?.(sum.total, `Назовите урон мастеру${kindsOf(sum.by)}`, rolls[0]);
  else ctx.trayTotal?.({ total: sum.total, apart: r.out.apart?.rolls, plus: plusWords(ctx, r), late: lateWords(ctx, r) });
  // Снаряд хаоса: вид урона — по одной из двух к8, какой из двух, выбирает игрок
  const kinds = (r.out.chaos?.types || []).map((/** @type {string} */ t) => dmgWord(t));
  if (kinds.length) flow.append(el('p', 'ft-note', kinds.length > 1 ? `Вид урона решили к8: ${kinds.join(' или ')}. Выберите один и назовите мастеру.` : `Вид урона решили к8: ${kinds[0]}.`));
  strikeInto(flow, r, true);
  for (const t of [...spellLines(ctx, r, base), ...addLines(ctx, r)]) flow.append(el('p', 'ft-note', t));
  if (r.out.double?.foe && !r.out.hurt?.down) flow.append(twiceAsk(ctx, r.out.double, sum.total));
  // цель записана на «Поле боя»: с её хитов снято всё сразу, а этот урон ещё может не пройти
  if (Object.keys(r.out.apart?.late || {}).some((id) => logOf(ctx, id)?.to?.foes?.length)) flow.append(el('p', 'ft-note', 'Хиты цели на «Поле боя» уже уменьшены и на этот урон. Если она спаслась, верните их там: «Вылечился».'));
  tellTail(ctx, flow, r);
  if (!base.ray) remind(ctx, flow, 'kill', undefined, { pre: 'если враг убит, ' });
  // добавка оплатила ещё один удар (Мастер большого оружия после крита): чем бить — тут же, после «Готово» о нём уже не вспомнят
  const more = r.out.grant || (r.out.adds || []).map((/** @type {any} */ x) => ctx.rules.acts.get(x.act)?.a?.grant).find(Boolean);
  if (more) grantAtks(ctx, flow, more);
  for (const x of r.out.adds || []) if (x.spent === 'stay') flow.append(el('p', 'drawer-foot', stayWords(ctx, x.act)));
  if (!win) flow.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
  reveal(flow);
}

/**
 * Заклинание из «Атак»: наложить ячейкой; с броском атаки — дальше как оружие, со спасброском — урон сразу.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {any} rec @param {any} sp
 */
function spellStep(ctx, flow, a, rec, sp, mode = {}) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  const redo = () => spellStep(ctx, flow, a, rec, sp, mode);
  // несколько лучей (Палящий луч, Мистический заряд): по одному, слово мастера у каждого своё — в окне броска (rays.js);
  // окна нет — выбор «все сразу / по одному» и прежние шаги (raysStep)
  const multi = !!rec.atk && rec.rep !== undefined;
  foeRow(ctx, flow, a);
  /** Ответы мастера по лучам этого накладывания: бросок изменили умением — у нетронутых лучей ответ остаётся. @type {RaySaid | undefined} */
  let raysSaid;
  castButtons(ctx, flow, rec, sp, (r, cmd, again) => {
    // в бусину: броска ещё нет, говорить о попадании рано
    if (r.out.cast?.bead) {
      flow.replaceChildren(el('p', 'ft-note', `${rec.n}: в бусине, ячейка ${roman(r.out.cast.slot)} круга потрачена.`), tellLine(ctx, r, cmd, withWords(ctx, r, cmd)));
      useMark(flow, false);
      useTail(ctx, flow, false);
      return;
    }
    const ids = r.out.cast?.rolls || [];
    const atkRolls = ids.map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ x) => x?.kind === 'attack');
    const atkRoll = atkRolls[0];
    const n = r.out.cast?.rays || atkRolls.length;
    const twin = !!r.out.cast?.twin;
    const ww = withWords(ctx, r, cmd);
    if (n > 1 && ctx.useOn?.()) {
      raysNew(ctx, flow, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, n, ww || undefined, twin);
      return;
    }
    if (n > 1) {
      raysSaid = raysStep(ctx, flow, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, n, atkRolls, again ? raysSaid : undefined, undefined, twin);
      if (ww) flow.append(el('p', 'ft-note act-with', ww));
      return;
    }
    if (atkRoll) {
      hitResult(ctx, flow, a, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, atkRoll);
      if (ww) flow.append(el('p', 'ft-note act-with', ww));
      return;
    }
    flow.replaceChildren();
    useMark(flow, false);
    const win = inWin(flow);
    if (ww) flow.append(tellLine(ctx, r, cmd, ww));
    const dmg = ids.map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ x) => x?.kind === 'dmg');
    if (dmg.length) {
      const total = dmg.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.total, 0);
      if (!win) flow.append(rollOut(total, dmg.map((/** @type {any} */ x) => x.id), dmg.length > 1 ? dmg.map((/** @type {any} */ x) => x.total).join(' + ') : dmgWord(dmg[0].tags?.[0])));
    }
    flow.append(el('p', 'ft-note', [`${rec.n}: наложено${cmd.slot ? `, ячейка ${roman(cmd.slot)} круга` : ''}.`,
      spellSave(ctx, rec, { ...a, dc: r.out.cast?.dc ?? a.dc }, dmg.filter((/** @type {any} */ x) => !x.me && x.of === rec.id).reduce((/** @type {number} */ n, /** @type {any} */ x) => n + x.total, 0)),
      a.rep && dmg.length > 1 ? 'Каждый снаряд — своей цели или одной, как решите.' : ''].filter(Boolean).join(' ')));
    useTail(ctx, flow, false);
    reveal(flow);
  }, rec.atk ? (cmd) => ((multi || twinOf(ctx, cmd)) && (ctx.useOn?.() || ctx.ui.rayHit === 'one') ? { one: true } : {}) : undefined, { ...mode, roll: a.hit !== undefined && !mode.prep });
  // слово мастера стоит в самом низу карточки, у кнопки «Бросить» (throw-card.js); здесь — только если броска с карточки нет
  if (a.hit !== undefined && !inWin(flow) && !(multi && ctx.useOn?.()) && !flow.querySelector('.r3-row')) flow.prepend(modeRow(ctx, redo));
}

/** Броски попадания лучей: «Все сразу / По одному»; помнится между шторками. @param {any} ctx */
function rayRow(ctx) {
  return modeSwitch([{ v: 'all', n: 'Все сразу' }, { v: 'one', n: 'По одному' }], ctx.ui.rayHit === 'one' ? 'one' : 'all', (v) => { ctx.ui.rayHit = v; }, { label: 'Лучи бросать', key: 'rays' });
}

/** @typedef {{list: any[], said: Map<number, boolean>, aims: (string | undefined)[]}} RaySaid броски лучей и ответы мастера по ним */

/**
 * Луч и ответ мастера по нему (Алексей 2026-12-23: «сразу отмечено мимо, хотя я ничего не выбирал… у меня не
 * спрашивали, попал я или не попал»): число и две кнопки «Попал / Мимо», как у одиночной атаки. Заранее не отмечено
 * ничего. 20 и 1 на кубике решают сами: вместо кнопок слово.
 * @param {any} ctx @param {number} i @param {any} roll @param {boolean|undefined} ans ответ: попал, мимо или ещё не сказали
 * @param {(v: boolean) => void} set @param {boolean} win карточка стоит в окне применения: число и кубик уже на стекле
 * @param {string} [one] чей это бросок: «Луч» или «Атака» (три щупальца жезла)
 */
export function rayCard(ctx, i, roll, ans, set, win, one = 'Луч') {
  const card = el('div', 'ft-ray');
  card.dataset.ray = String(i + 1);
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', `${one} ${i + 1}: ${roll?.total ?? '?'}`);
  const t = el('div', 'ft-ray-t');
  t.append(el('b', '', `${one} ${i + 1}: ${roll?.total ?? '?'}`));
  if (!win && roll) t.append(explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll));
  card.append(t);
  if (roll?.crit || roll?.fumble) {
    card.classList.add(roll.crit ? 'is-auto' : 'is-no');
    card.append(el('span', 'ft-ray-auto', roll.crit ? (win ? 'Крит' : '20 на кубике: крит, кости урона вдвое') : (win ? '1: мимо' : '1 на кубике: мимо, что бы ни было')));
    return card;
  }
  card.append(modeSwitch([{ v: true, n: 'Попал', data: { hit: '1' } }, { v: false, n: 'Мимо', data: { hit: '0' } }], ans, set, { label: 'Что сказал мастер', hide: true, key: 'ray' }));
  return card;
}

/**
 * Лучи заклинания: у каждого брошенного луча свой ответ мастера (rayCard), урон идёт, когда ответ есть у всех;
 * «по одному» — кнопка следующего луча, перед ним можно сменить преимущество. Потом урон попавших.
 * @param {any} ctx @param {HTMLElement} flow @param {{with: string, slot?: number, power?: boolean}} base @param {number} n сколько лучей
 * @param {any[]} rolls уже брошенные атаки (все сразу — все)
 * @param {RaySaid} [was] ответы до того, как бросок изменили: остаются у лучей, чьё число не поменялось
 * @param {(hits: boolean[]) => void} [blow] это не лучи, а несколько атак вещи одним нажатием (три щупальца жезла):
 *   урон попавших бросает команда вещи (true — крит)
 * @param {boolean} [twin] это две цели «Удвоенного заклинания»
 * @returns {RaySaid}
 */
function raysStep(ctx, flow, base, n, rolls, was, blow, twin) {
  /** Как зовут бросок: луч, атака вещи или цель «Удвоенного заклинания». */
  const W = blow ? { one: 'атака', One: 'Атака', of: 'атаку', each: 'каждую атаку' } : twin ? { one: 'цель', One: 'Цель', of: 'цель', each: 'каждую цель' } : { one: 'луч', One: 'Луч', of: 'луч', each: 'каждый луч' };
  const list = rolls.slice();
  /** В кого летит каждый луч: брошены вместе — все в одного, по одному — свой выбор у каждого. @type {(string | undefined)[]} */
  const aims = list.map((_, i) => was?.aims[i] ?? (twin && i ? otherFoe(ctx, pickedFoe(ctx)) : pickedFoe(ctx)));
  useMark(flow, true, 0);
  /** К лучу, пока мастер не ответил (Везунчик после броска, Направляемый удар): в лотке «Можно ещё». @param {any} roll @param {string} [foe] */
  const more = (roll, foe) => {
    if (roll && !roll.crit) ctx.trayMore?.(roll.id, () => attackItems(ctx, { t: 'attack', with: base.with, roll: roll.id, ...(foe ? { foe } : {}) }));
  };
  // все сразу: лоток держит все лучи — к каждому свои пункты, с номером луча
  if (list.length > 1) {
    const foe = pickedFoe(ctx);
    const first = list.find((x) => x && !x.crit);
    if (first) ctx.trayMore?.(first.id, () => list.flatMap((x, i) => (!x || x.crit ? [] : attackItems(ctx, { t: 'attack', with: base.with, roll: x.id, ...(foe ? { foe } : {}) })
      .map((it) => ({ ...it, key: `${it.key}@${i + 1}`, same: it.n, n: `${it.n} · ${W.one} ${i + 1}`, way: `${W.one} ${i + 1}: ${x.total}` })))));
  }
  /** Ответ мастера по лучам: номер → попал; ещё не сказали — номера нет. @type {Map<number, boolean>} */
  const said = new Map([...(was?.said || [])].filter(([i]) => list[i] && list[i].total === was?.list[i]?.total));
  /** 20 и 1 на кубике мастеру решать не надо. @param {number} i */
  const auto = (i) => !!(list[i]?.crit || list[i]?.fumble);
  const isHit = (/** @type {number} */ i) => !!list[i]?.crit || (!list[i]?.fumble && said.get(i) === true);
  const out = el('div', 'ft-note');
  const draw = () => {
    flow.replaceChildren();
    useMark(flow, true, 0);
    // в окне применения числа лучей стоят на стекле у кубиков: здесь только вопрос и ответ мастера по каждому
    const win = inWin(flow);
    if (!win && !blow) flow.append(el('h3', 'ft-h3', list.length < n ? `${twin ? 'Цели' : 'Лучи'}: брошено ${list.length} из ${n}` : `${twin ? 'Цели' : 'Лучи'}: ${n}`));
    if (list.length) {
      const free = list.some((_, i) => !auto(i));
      if (free) flow.append(el('p', 'ft-note ft-ray-q', list.length > 1 ? `Что сказал мастер про ${W.each}?` : 'Что сказал мастер?'));
      const rays = el('div', 'ft-rays');
      list.forEach((roll, i) => rays.append(rayCard(ctx, i, roll, said.get(i), (v) => {
        said.set(i, v);
        drawGo();
      }, win, W.One)));
      flow.append(rays);
    }
    if (list.length < n) {
      if (!ctx.useOn?.()) flow.append(modeRow(ctx, draw));
      foeRow(ctx, flow, { with: base.with });
      const go = deedBtn(twin ? `Бросить по цели ${list.length + 1} из ${n}` : `Бросить луч ${list.length + 1} из ${n}`, () => {
        const foe = pickedFoe(ctx);
        const k = list.length;
        // луч — атака заклинанием: в лотке до броска вдохновение, Везунчик, Знамение (бросок заново), после — «Можно ещё»
        const r = ctx.play({ t: 'attack', ...base, ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}) }, (r2) => {
          ctx.redraw();
          if (r2.cancelled) {
            list.splice(k, 1);
            aims.splice(k, 1);
            said.delete(k);
          } else {
            const now = logOf(ctx, r2.out?.attack?.roll ?? r2.out?.roll ?? list[k]?.id);
            // число стало другим — мастер отвечает заново
            if (now?.total !== list[k]?.total) said.delete(k);
            list[k] = now;
            more(now, foe);
          }
          draw();
        });
        if (r.no) { noLine(ctx, out, r.no, draw); return; }
        ctx.redraw();
        const roll = logOf(ctx, r.out.attack?.roll);
        list.push(roll);
        aims.push(foe);
        more(roll, foe);
        draw();
      });
      flow.append(go);
    }
    flow.append(goBox, out);
    drawGo();
    reveal(flow);
  };
  const goBox = el('div', 'ft-ray-go');
  /** Все лучи мимо: урона не будет, применение кончилось. */
  const noHits = () => {
    flow.replaceChildren(el('p', 'ft-note', blow ? 'Все атаки мимо.' : twin ? 'Мимо обеих целей.' : 'Все лучи мимо.'));
    useMark(flow, false);
    useTail(ctx, flow, true);
  };
  /** Кнопки под лучами: пока ответа нет — ответ сразу по всем; ответили по каждому — урон попавших. */
  const drawGo = () => {
    goBox.replaceChildren();
    if (list.length < n) return;
    const row = el('div', 'ft-two');
    const open = list.map((_, i) => i).filter((i) => !auto(i) && !said.has(i));
    goBox.append(row);
    if (open.length) {
      // «Попали все» отвечает за все лучи без ответа разом; часть уже отмечена (или крит) — за остальные
      const rest = open.length < n;
      if (open.length > 1 || !rest) {
        row.append(deedBtn(rest ? 'Остальные попали' : 'Попали все', () => { for (const i of open) said.set(i, true); draw(); }));
        row.append(softBtn(rest ? 'Остальные мимо' : 'Все мимо', () => {
          for (const i of open) said.set(i, false);
          if (list.some((_, i) => isHit(i))) draw(); else noHits();
        }));
      } else row.append(deedBtn(`Ответьте про ${W.of} ${open[0] + 1}`, () => {}, 'is-wait'));
      const w = row.querySelector('.is-wait');
      if (w) /** @type {HTMLButtonElement} */ (w).disabled = true;
      row.classList.toggle('ft-two', !w);
      return;
    }
    const hits = list.map((_, i) => i).filter(isHit);
    if (!hits.length) {
      row.append(deedBtn('Все мимо: закончить', noHits));
      row.classList.remove('ft-two');
      return;
    }
    if (blow) {
      row.append(deedBtn('Бросить урон', () => blow(hits.map((i) => !!list[i]?.crit))));
      row.classList.remove('ft-two');
      return;
    }
    const dmg = (/** @type {'all'|'one'} */ way) => raysDmg(ctx, flow, base, hits.map((i) => ({ i, crit: !!list[i]?.crit, foe: aims[i] })), way, twin);
    row.append(deedBtn(hits.length > 1 ? (twin ? 'Урон обеим целям разом' : `Урон ${hits.length} лучей разом`) : `Урон ${twin ? 'цели' : 'луча'} ${hits[0] + 1}`, () => dmg('all')));
    if (hits.length > 1) row.append(softBtn('Урон по очереди', () => dmg('one')));
    else row.classList.remove('ft-two');
  };
  draw();
  return { list, said, aims };
}

/**
 * Урон попавших лучей: добавки после попадания (к первому лучу), потом все разом одним шагом или по лучу за нажатие.
 * Крит — у своего луча. @param {any} ctx @param {HTMLElement} flow @param {{with: string, slot?: number, power?: boolean}} base
 * @param {Array<{i: number, crit: boolean, foe?: string}>} hits foe — в кого летел луч @param {'all'|'one'} way @param {boolean} [twin]
 */
function raysDmg(ctx, flow, base, hits, way, twin) {
  flow.replaceChildren();
  useMark(flow, true, 1);
  const win = inWin(flow);
  const foe = hits[0].foe;
  const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit: hits[0].crit, ...(foe ? { foe } : {}) }, ctx.rules);
  const chosen = addPicker(flow, o);
  if (o.list.some((x) => x.can && !x.auto) && hits.length > 1) flow.append(el('p', 'drawer-foot', `Выбранное здесь добавится к ${twin ? 'первой цели' : 'первому лучу'}.`));
  const tally = el('div', 'ft-ray-sum');
  const out = el('div', 'ft-note');
  const box = el('div', 'ft-ray-go');
  flow.append(tally, box, out);
  /** броски урона по порядку: ответ ядра и какие лучи он покрыл @type {{r: any, part: Array<{i: number, crit: boolean}>}[]} */
  const parts = [];
  /** @type {any[]} */
  let done = [];
  /** @type {string[]} */
  let ids = [];
  /** @type {Record<string, number>} */
  let by = {};
  let total = 0;
  /** Итог по всем брошенным лучам заново (бросок могли изменить умением или отменить). */
  const sumUp = () => {
    done = []; ids = []; by = {}; total = 0;
    for (const p of parts) {
      ids.push(...(p.r.out.dmg || []));
      (p.r.out.rays || []).forEach((/** @type {any} */ x, /** @type {number} */ k) => {
        done.push({ ...x, i: p.part[k].i });
        total += x.total;
        for (const [t, v] of Object.entries(x.by || {})) by[t] = (by[t] || 0) + Number(v);
      });
    }
  };
  /** На стекле у каждой строки урона видно, какой это луч: мастер спросит, по кому сколько. @param {any} r @param {Array<{i: number, crit: boolean}>} part */
  const nameRays = (r, part) => ctx.trayNames?.(Object.fromEntries((r.out.rays || []).flatMap((/** @type {any} */ x, /** @type {number} */ k) => (x.rolls || []).map((/** @type {string} */ id) => [id, `${twin ? 'Цель' : 'Луч'} ${part[k].i + 1}`]))));
  const pick = () => o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
  /** @param {number} from @param {number} count */
  const roll = (from, count) => {
    const part = hits.slice(from, from + count);
    const add = from === 0 ? pick() : [];
    const cmd = { t: 'attack', ...base, mode: 'dmg', rays: part.map((h) => h.crit), ...(from ? { from } : {}), ...(part[0].foe ? { foe: part[0].foe } : {}),
      ...(part.some((h) => h.foe !== part[0].foe) ? { foes: part.map((h) => h.foe) } : {}), ...(add.length ? { add } : {}) };
    const at = parts.length;
    const send = (/** @type {any} */ c) => {
      const r = ctx.play(c, (/** @type {any} */ r2) => {
        ctx.redraw();
        // «Отменить бросок» («бросаю сам»): этого урона не было — снова кнопка броска
        if (r2.cancelled) parts.length = at;
        // к кубикам урона применили умение: бросок прошёл заново, итог новый
        else { parts[at] = { r: r2, part }; nameRays(r2, part); }
        sumUp();
        show();
      });
      if (r.no) {
        if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
        noLine(ctx, out, r.no, () => {});
        return;
      }
      ctx.redraw();
      // добавки выбраны и потрачены: переключатели больше не нужны
      for (const e of flow.querySelectorAll('.ft-add-o, .ft-h3, .drawer-foot')) e.remove();
      parts[at] = { r, part };
      nameRays(r, part);
      sumUp();
      out.replaceChildren();
      show();
    };
    send(cmd);
  };
  const show = () => {
    tally.replaceChildren();
    const fin = done.length >= hits.length;
    useMark(flow, !fin, 1);
    // в окне применения урон одного броска стоит на стекле у кубиков; здесь только то, чего там нет:
    // сумма по лучам, брошенным по очереди
    if (done.length && !win) {
      tally.append(rollOut(total, [], byWords(by)));
      for (const x of done) tally.append(el('p', 'drawer-foot ft-ray-d', `${twin ? 'Цель' : 'Луч'} ${x.i + 1}${x.crit ? ', крит' : ''}: ${x.total} (${byWords(x.by)})`));
    } else if (done.length > 1 && way === 'one') {
      tally.append(el('p', 'ft-note ft-ray-all', `${twin ? 'По целям' : 'По лучам'}: ${done.map((x) => `${twin ? 'цель' : 'луч'} ${x.i + 1}: ${x.total}`).join(', ')}. Всего ${total} (${byWords(by)})`));
    }
    box.replaceChildren();
    if (fin) {
      for (const p of parts.slice(0, 1)) tellTail(ctx, tally, p.r);
      if (!win) tally.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
      afterRolls(ctx, tally, dmgEvent(ctx, base, ids));
      useTail(ctx, flow, false);
      reveal(flow);
      return;
    }
    if (way === 'all' && !done.length) {
      const go = deedBtn(hits.some((h) => h.crit) ? 'Бросить урон (крит у своих лучей)' : 'Бросить урон', () => roll(0, hits.length));
      box.append(go);
    } else {
      const next = hits[done.length];
      const go = deedBtn(`Урон ${twin ? 'цели' : 'луча'} ${next.i + 1}${next.crit ? ' — крит' : ''}`, () => roll(done.length, 1));
      box.append(go);
    }
    reveal(flow);
  };
  show();
  // в окне урон летит сразу (как у обычной атаки): добавки к нему выбирают в панели окна, пока кубики на стекле
  if (win) /** @type {HTMLElement|null} */ (box.querySelector('button.go'))?.click();
}

/**
 * Одношаговое применение из окна со многими делами (вещь из сумки, свойство вещи на зарядах, заклинание из вещи):
 * узел для окна применения. Его кладут в карточку и называют в миг нажатия, прямо перед ctx.play:
 * бросок с кубиками перенесёт узел в окно. После конца применения окно под ним рисуется заново (info.after).
 * Показ бросков выключен — null.
 * @param {any} ctx @param {HTMLElement} host где узел постоит в карточке @param {{name: string, tile?: () => (HTMLElement|null), steps?: string[], undone?: () => void}} info
 */
export function useOne(ctx, host, info) {
  if (!ctx.useOn?.()) return null;
  const flow = el('div', 'ft-flow');
  host.append(flow);
  useMark(flow, true);
  ctx.useFlow?.(flow, info);
  return flow;
}

/**
 * Итог одношагового применения. Бросок открыл окно применения — слова итога встают в его панели (true), внизу
 * «Готово». Окна нет (кубиков не было, отказ) — узел не понадобился и убран (false): итог показывает сама карточка.
 * @param {HTMLElement|null} flow @param {string} [text]
 */
export function useOneDone(flow, text) {
  if (!flow) return false;
  if (!inWin(flow)) { flow.remove(); return false; }
  flow.replaceChildren(...(text ? [el('p', 'ft-note', text)] : []));
  useMark(flow, false);
  return true;
}

// ——— дело вещи с броском атаки ———
// Свиток «Палящий луч», диадема, алхимический огонь, щит-бумеранг, щупальца жезла. Раньше такая вещь бросала атаку и
// урон разом (или урона не давала вовсе), а «попал или мимо» никто не спрашивал. В окне применения теперь те
// же два шага, что у обычной атаки: бросок атаки → ответ мастера → урон (Алексей 2026-12-23: «везде в других местах тоже
// найти, тоже исправить»).

/** Удар самой вещью: бросок атаки есть, а строки атаки на листе нет. @param {any} ctx @param {any} a @returns {any} */
function blowDef(ctx, a) {
  const d = ctx.rules.acts?.get?.(a.id)?.a;
  return d?.atk && d.hit !== undefined && !a.row && !d.spell ? d : null;
}

/** Заклинание, которое наложит вещь: своё, записанное на свитке или названное при чтении. @param {any} ctx @param {any} a @param {any} [cmd] @returns {any} */
function blowSpell(ctx, a, cmd) {
  const d = ctx.rules.acts?.get?.(a.id)?.a;
  const sp = d?.scroll !== undefined || d?.store ? (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === a.item)?.sp : undefined;
  return ctx.rules.spells.get(a.spell ?? d?.spell ?? cmd?.opts?.scroll ?? sp) || null;
}

/**
 * Шаги строки «Попадание — Урон» для дела вещи; без броска атаки — нет.
 * @param {any} ctx @param {any} a @param {any} [cmd] @returns {string[]|undefined}
 */
export function blowSteps(ctx, a, cmd) {
  const d = blowDef(ctx, a);
  const sp = d ? null : blowSpell(ctx, a, cmd);
  if (!d && !sp?.atk) return undefined;
  return (d || sp).dmg ? ['Попадание', 'Урон'] : undefined;
}

/** Одна ячейка знаком: обычная или договора. @param {'slot'|'pact'} kind */
const gemOf = (kind) => el('i', 'pip ' + resClass(kind));

/** Ячейки круга квадратиками: сколько осталось из всех. @param {import('../res.js').SlotSet} sl @param {boolean} [back] одну сейчас вернут: она светится */
function slotPips(sl, back) {
  const pips = el('span', 'pips');
  pips.append(...slotGems(sl, { back: back ? 1 : 0 }));
  return pips;
}

/**
 * Плитка способа наложить: «III круг», под ним ячейки. Одна и та же на карточке заклинания с броском и в вопросе «Чем наложить».
 * @param {string} n @param {Element | null | undefined} sub чем платят, знаками @param {() => void} onTap @returns {HTMLButtonElement}
 */
function slotTile(n, sub, onTap) {
  const t = /** @type {HTMLButtonElement} */ (numTile({ n, v: /** @type {any} */ (sub) || '' }, onTap, 'slot-tile'));
  if (!sub) t.querySelector('.num-v')?.remove();
  return t;
}

/**
 * Команда дела вещи для окна применения: удар вещью — по шагам, к броску атаки — «Мастер сказал» и вдохновение.
 * @param {any} ctx @param {any} a @param {any} cmd
 */
export function blowCmd(ctx, a, cmd) {
  if (!ctx.useOn?.() || cmd.t !== 'use' || cmd.mode) return cmd;
  const d = blowDef(ctx, a);
  if (!d && !blowSpell(ctx, a, cmd)?.atk) return cmd;
  const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules);
  return { ...cmd, ...(d ? { mode: 'hit' } : {}), ...(ctx.adv ? { adv: ctx.adv } : {}), ...(insp ? { insp: true } : {}) };
}

/**
 * Дело вещи бросило атаку в окне применения: спросить «попал или мимо», потом урон. Другое дело — false, итог
 * показывает сама карточка. Бросок изменили в окне (преимущество, Везунчик) — зовут снова с тем же o.
 * @param {any} ctx @param {HTMLElement|null} flow @param {any} a @param {any} r ответ ядра
 * @param {{end: (r: any) => void, ids?: string[], rays?: RaySaid, cast?: any}} o end — итог после урона; остальное — память шага
 */
export function blowNext(ctx, flow, a, r, o) {
  if (!flow || !inWin(flow)) return false;
  if (r.out?.cast) {
    o.cast = r.out.cast;
    o.ids = (r.out.cast.rolls || []).filter((/** @type {string} */ id) => logOf(ctx, id)?.kind === 'attack');
  } else if (r.out?.attack) o.ids = (r.out.attacks || [r.out.attack]).map((/** @type {any} */ x) => x.roll);
  if (!o.ids?.length || (!o.cast && !blowDef(ctx, a))) return false;
  ctx.ui.insp = false;
  const rolls = o.ids.map((id) => logOf(ctx, id));
  if (o.cast) {
    const base = { with: o.cast.spell, ...(o.cast.slot ? { slot: o.cast.slot } : {}) };
    if (rolls.length > 1) o.rays = raysStep(ctx, flow, base, rolls.length, rolls, o.rays);
    else hitResult(ctx, flow, ctx.sheet.shot || { with: o.cast.spell, kind: 'spell' }, base, rolls[0]);
    return true;
  }
  const def = blowDef(ctx, a);
  /** @param {boolean[]} hits попавшие, true — крит */
  const blow = (hits) => {
    // урона у вещи нет (железные ленты): «Попал» — уже итог, что делать с целью, скажет её описание
    if (!def.dmg && !def.roll) { ctx.trayMean?.('Попал'); o.end({ ...r, out: { use: { act: a.id, rolls: [] } } }); return; }
    useMark(flow, true, 1);
    /** @param {any} r2 */
    const shown = (r2) => {
      const ids = /** @type {string[]} */ (r2.out?.use?.rolls || []);
      const dmg = ids.map((id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'dmg');
      if (hits.length > 1) ctx.trayNames?.(Object.fromEntries(dmg.map((/** @type {any} */ e, /** @type {number} */ i) => [e.id, `Атака ${Math.floor(i / (dmg.length / hits.length)) + 1}`])));
      if (dmg.length && !dmg.some((/** @type {any} */ e) => e.dice?.length)) ctx.trayFlat?.(dmg.reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0), 'Назовите урон мастеру', dmg[0]);
      o.end(r2);
      useTail(ctx, flow, false);
    };
    const r1 = ctx.play({ t: 'use', act: a.id, mode: 'dmg', hits }, (/** @type {any} */ r2) => {
      ctx.redraw();
      // «Отменить бросок», пока кубики урона в руке: снова вопрос «попал или мимо»
      if (r2.cancelled) { blowNext(ctx, flow, a, r, o); return; }
      if (r2.out?.use) shown(r2);
    });
    if (r1.no) { noLine(ctx, flow, r1.no, () => blowNext(ctx, flow, a, r, o)); return; }
    ctx.redraw();
    shown(r1);
  };
  const base = { with: a.id, blow };
  if (rolls.length > 1) o.rays = raysStep(ctx, flow, base, rolls.length, rolls, o.rays, blow);
  else hitResult(ctx, flow, a, base, rolls[0]);
  return true;
}

/**
 * Конец применения в окне 2.0 (шаги стоят в его панели). Если сказать больше нечего (plain: «Мимо» уже ответ игрока) и шаг ничего не предлагает, окно и
 * карточка закрываются сами — лишнее «Готово» не нужно. Иначе внизу окна стоит «Готово».
 * @param {any} ctx @param {HTMLElement} flow @param {boolean} plain
 */
export function useTail(ctx, flow, plain) {
  if (!inWin(flow)) return;
  if (plain && !flow.querySelector('button')) ctx.useClose?.();
}

// ——— после броска урона или лечения ———

/** По кому били, когда это спросили до броска (foeRow): добавка «к урону по отмеченному» второй раз не спрашивает. @param {any} ctx */
const atPicked = (ctx) => { const foe = pickedFoe(ctx); return foe ? { foe } : {}; };

/**
 * Событие «урон брошен» для подсказок под итогом: атакой оружием или заклинанием с броском атаки.
 * @param {any} ctx @param {any} base {with, slot?, cls?} @param {string[]|undefined} ids броски урона в журнале
 */
export function dmgEvent(ctx, base, ids) {
  const spell = ctx.rules.spells.has(base.with) ? base.with : undefined, cls = spell && (base.cls ?? shotCls(ctx.hero.log, spell));
  const via = spell && shotVia(ctx.hero.log, spell);
  return { t: 'my-dmg', rolls: ids || [], with: base.with, ...atPicked(ctx), ...(spell ? { spell } : {}), ...(cls ? { cls } : {}), ...(spell && base.slot ? { slot: base.slot } : {}), ...(via ? { via } : {}) };
}

/**
 * События после наложения: урон заклинания со спасброском и лечение — по отдельности (у каждого свои умения).
 * @param {any} ctx @param {any} r ответ ядра на cast @returns {any[]}
 */
function castEvents(ctx, r) {
  const c = r.out?.cast;
  if (!c) return [];
  const rolls = (c.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter(Boolean);
  const more = { spell: c.spell, ...(c.cls ? { cls: c.cls } : {}), ...(c.slot ? { slot: c.slot } : {}), ...(c.via ? { via: c.via } : {}) };
  /** @type {any[]} */
  const out = [];
  const dmg = rolls.filter((/** @type {any} */ x) => x.kind === 'dmg').map((/** @type {any} */ x) => x.id);
  const heal = rolls.filter((/** @type {any} */ x) => x.kind === 'heal').map((/** @type {any} */ x) => x.id);
  if (dmg.length) out.push({ t: 'my-dmg', rolls: dmg, ...more, ...atPicked(ctx) });
  if (heal.length) out.push({ t: 'my-heal', rolls: heal, ...more });
  return out;
}

/**
 * Умения, которые открыло только что сделанное: «вместе с ним» (did:), «выпало 1 или 20», «вы наложили заклинание».
 * Те же плитки, что везде; окно ждёт, пока на них смотрят (hold) — иначе игрок о них не узнает.
 * @param {any} ctx @param {HTMLElement} box @param {any[]} list предложения ядра или [{id, kind: 'act'}] @param {string} title @param {boolean} [hold]
 * @returns {boolean} показано ли что-нибудь
 */
function nextTiles(ctx, box, list, title, hold = true) {
  if (!list.length) return false;
  const h = el('h3', 'ft-h3', title);
  box.append(hold ? moreMark(h, 'сделанное открыло ещё одно умение') : h);
  offerTiles(ctx, box, list);
  return true;
}

/** Что можно вместе с умением, которое сейчас сделали (Фейский шаг: лето, Сплачивающий крик): условие did: стало верным. @param {any} ctx @param {any} a */
const withActs = (ctx, a) => (ctx.sheet.acts || []).filter((/** @type {any} */ v) => v.ok !== false && v.cost !== 'auto' && withOf(ctx.rules.acts.get(v.id)?.a).includes(a.id)).map((/** @type {any} */ v) => ({ id: v.id, kind: 'act', can: true }));

/** На к20 последней своей атаки 1 или 20 (Хаотическая вспышка): плитка в окне удара. @param {any} ctx @param {HTMLElement} box */
function edgeTiles(ctx, box) {
  const roll = (ctx.hero.log || []).findLast((/** @type {any} */ e) => e.kind === 'attack' && !e.sum);
  if (onOne(roll)) nextTiles(ctx, box, offers(ctx.hero, { t: 'one' }, ctx.rules).list.filter((/** @type {any} */ x) => x.can && !x.auto), 'На к20 выпала 1');
  if (onEdge(roll)) nextTiles(ctx, box, offers(ctx.hero, { t: 'edge' }, ctx.rules).list.filter((/** @type {any} */ x) => x.can && !x.auto), 'На к20 выпало 1 или 20');
}

/**
 * После заклинания: умения «вы наложили заклинание» (Искажённая метка, Эксперт прорицания). Только те, чьё условие ядро
 * проверило само: «вы применили метамагию» оно не знает, такие живут своей плиткой. Есть кубики — окно и так стоит;
 * нет — ждёт ради бесплатных умений, их пропустить обиднее. @param {any} ctx @param {HTMLElement} box @param {any} c out.cast
 */
function castTiles(ctx, box, c) {
  if (!c?.spell || c.ready || c.bead) return;
  // урон или лечение уже брошены: что меняет их, стоит под итогом (afterRolls), вторая кнопка того же дела не нужна
  const under = new Set(castEvents(ctx, { out: { cast: c } }).flatMap((ev) => offers(ctx.hero, ev, ctx.rules).list.map((/** @type {any} */ x) => x.id)));
  const list = offers(ctx.hero, { t: 'cast', spell: c.spell, via: c.via, ...(c.cls ? { cls: c.cls } : {}), ...(c.slot ? { slot: c.slot } : {}) }, ctx.rules).list
    // «вы применили метамагию» ход помнит сам (used.meta): осколки чародея встают тут же (ОЩ-148)
    .filter((/** @type {any} */ x) => x.kind === 'act' && x.can && !x.auto && !under.has(x.id) && (ctx.rules.acts.get(x.id)?.a?.if || (ctx.rules.acts.get(x.id)?.a?.afterAct === 'meta' && ctx.hero.state?.turn?.used?.meta)) && !onSpell(x.id, ctx.rules.acts.get(x.id)?.a));
  nextTiles(ctx, box, list, 'К этому заклинанию можно', list.some((/** @type {any} */ x) => x.cost === 'free'));
}

/** Нажатое под последним броском и как показать, что вышло. @type {WeakMap<any, {key: string, used: Set<string>, draw?: (note?: string) => void}>} */
const pressedAt = new WeakMap();
/**
 * Под итогом броска урона или лечения: умения, которые меняют этот бросок, кнопкой. Нажал — ядро тратит ресурс, меняет бросок
 * и само поправляет хиты целей и героя; строка «было → стало». Нельзя — что сделать (и кнопка туда, где это решается).
 * @param {any} ctx @param {HTMLElement} box @param {any} ev {t: 'my-dmg'|'my-heal', rolls, spell?, slot?, with?}
 */
export function afterRolls(ctx, box, ev) {
  if (!ev.rolls?.length) return;
  const sec = el('div', 'ft-offers ft-after');
  sec.dataset.after = ev.t;
  box.append(sec);
  // уже нажатые к этому броску: второй раз их не показываем, даже когда низ окна собран заново (кубик упал ещё раз)
  const key = ev.rolls.join(), kept = pressedAt.get(ctx), used = kept && kept.key === key ? kept.used : /** @type {Set<string>} */ (new Set());
  /** @type {{key: string, used: Set<string>, draw?: (note?: string) => void}} */
  const mine = { key, used };
  pressedAt.set(ctx, mine);
  // «или — или» на одно попадание (Укус вампира: хиты либо прилив сил): взяли одно, второго уже нет
  const oneOf = (/** @type {string} */ id) => ctx.rules.acts.get(id)?.a?.hitOne;
  const ones = () => [...used].map(oneOf).filter(Boolean);
  /** @param {string} [note] */
  const draw = (note) => {
    sec.replaceChildren();
    if (note) sec.append(el('p', 'ft-note ft-after-done', note));
    // «и так наибольший» и уже нажатое здесь — менять нечего, не показываем
    const list = offers(ctx.hero, ev, ctx.rules).list.filter((/** @type {any} */ x) => !x.auto && !(used.has(x.id) && !x.can) && x.no?.code !== 'max' && !ones().includes(oneOf(x.id)));
    if (!list.length) return;
    sec.append(el('h3', 'ft-h3', ev.t === 'my-heal' ? 'К этому лечению можно' : 'К этому урону можно'));
    for (const x of list) {
      const out = el('div', 'ft-note');
      const card = workRow(offerName(x), offerSay(x, 'Только если', true), [out], 'ft-offer');
      card.dataset.act = x.id;
      if (!x.can) card.classList.add('is-no');
      if (!x.can && x.no) noLine(ctx, out, x.no, () => draw());
      else if (x.can && x.cmd?.t) {
        const row = el('div', 'ft-offer-go');
        /** @param {string} label @param {any} cmd */
        const go = (label, cmd) => {
          const b = deedBtn(label, () => send(cmd, x, out));
          row.append(b);
        };
        // лишнее лечение отдельным броском (Чаша звёзд): себе или другому — его хиты назовёте вслух
        if (x.heal) {
          go('Себе', { ...x.cmd, opts: { ...(x.cmd.opts || {}), self: true } });
          go('Другому', x.cmd);
        } else if (ctx.rules.acts.get(x.id)?.a?.check) {
          // за умением стоит своя проверка (Удар с захватом: Атлетика и кость приёма): она в его окне
          const act = (ctx.sheet.acts || []).find((/** @type {any} */ y) => y.id === x.id);
          row.append(deedBtn('К проверке', () => actSheet(ctx, act)));
        } else go('Сделать', x.cmd);
        out.append(row);
      }
      sec.append(card);
    }
  };
  /** @param {any} cmd @param {any} x @param {HTMLElement} out */
  const send = (cmd, x, out) => {
    used.add(x.id);
    const r = ctx.play(cmd);
    if (r.no) {
      used.delete(x.id);
      if (r.no.need) { askNeed(ctx, out, r.no, cmd, (c) => send(c, x, out)); return; }
      noLine(ctx, out, r.no, () => draw());
      return;
    }
    ctx.redraw();
    // крупное число итога над подсказками — новое
    const a = r.out?.after;
    const big = /** @type {HTMLElement|null} */ (box.querySelector('.tot-v'));
    if (big && a?.total !== undefined && ev.t === 'my-dmg' && /^\d+$/.test(big.textContent || '')) big.textContent = String(Number(big.textContent) + a.total - a.was);
    // итог под кубиками собран заново с новым числом, вместе с этим списком: что вышло, говорит новый список
    const top = pressedAt.get(ctx);
    (top && top.key === key && top.draw || draw)(afterWords(ctx, x, r, cmd));
  };
  mine.draw = draw;
  draw();
}

/**
 * Что изменилось после умения под броском — одной строкой.
 * @param {any} ctx @param {any} x предложение @param {any} r ответ ядра @param {any} cmd
 */
function afterWords(ctx, x, r, cmd) {
  const a = r.out?.after;
  const foeN = (/** @type {string} */ id) => (ctx.hero.state?.foes || []).find((/** @type {any} */ f) => f.id === id)?.n || id;
  const foes = (/** @type {any[]} */ list) => (list || []).filter((f) => f.left !== undefined).map((f) => `${foeN(f.foe)}: осталось ${f.left} хитов${f.down ? ', упал' : ''}`).join('; ');
  const p = [];
  if (a?.total !== undefined) {
    p.push(`${x.n}: было ${a.was}, стало ${a.total}${a.add ? ` (+${a.add})` : ''}.`);
    if (a.self) p.push(a.self > 0 ? `Вам ещё ${a.self} хитов.` : `У вас на ${-a.self} хитов меньше.`);
    const f = foes(a.foes);
    if (f) p.push(`${f}.`);
    else if (a.total !== a.was) p.push('Назовите мастеру новый итог.');
  } else if (a?.extra !== undefined) {
    p.push(`${x.n}: ещё ${a.extra} (${byWords(a.by)}).`);
    const f = foes(a.foes);
    p.push(f ? `${f}.` : 'Назовите урон мастеру.');
  } else if (a?.heal !== undefined) {
    p.push(`${x.n}: вам ${a.healed} хитов.`);
  } else {
    const heal = (r.out?.use?.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).find((/** @type {any} */ e) => e?.kind === 'heal');
    if (heal) p.push(cmd.opts?.self ? `${x.n}: вам ${r.out.healed ?? heal.total} хитов.` : `${x.n}: лечение ${heal.total}. Назовите, кого лечите.`);
    else p.push(r.out?.healed ? `${x.n}: вам ${r.out.healed} ${plural(r.out.healed, 'хит', 'хита', 'хитов')}.` : `${x.n}: готово.`);
  }
  return p.join(' ');
}

/**
 * Умения, которые меняют само заклинание и выбираются до него: метамагия чародея (mm-…) и «при накладывании»
 * с изменением (alter: Перегрузка, Построение заклинаний). Те, что к этому заклинанию не подходят, не показываются.
 * @param {any} ctx @param {any} rec @param {string} [cls] чьим накладывают, если заклинание знают два класса
 * @returns {{id: string, n: string, cost: string, meta: boolean}[]}
 */
export function withList(ctx, rec, cls) {
  /** @type {{id: string, n: string, cost: string, meta: boolean}[]} */
  const list = [];
  const seen = new Set();
  // только ритуалом (книга, черта): подходит ли умение, спрашиваем у ритуала — ячейкой ядро откажет раньше, чем проверит умение
  const ways = castWays(ctx.sheet, ctx.rules, rec.id, cls);
  const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual');
  for (const v of ctx.sheet.acts || []) {
    if (seen.has(v.id)) continue;
    const raw = ctx.rules.acts.get(v.id)?.a;
    if (!onSpell(v.id, raw)) continue;
    const meta = v.id.startsWith('mm-');
    // Усиленное заклинание решают по выпавшим костям: его предлагает окно броска под уроном, здесь выбирали бы вслепую
    if ((raw.alter || []).some((/** @type {any} */ a) => a.k === 'dmg.reroll')) continue;
    // вид урона меняют в окне броска, плитками «в холод», «в огонь» под «Можно изменить урон»: двух кнопок одному делу не надо (ОЩ-92)
    if (rec.dmg?.length && raw.alter?.length && raw.alter.every((/** @type {any} */ a) => a.k === 'dmg.type')) continue;
    seen.add(v.id);
    const key = meta ? v.id.slice(3) : v.id;
    /** @type {any} */
    const cmd = { t: 'cast', spell: rec.id, ...(cls ? { cls } : {}), ...(rite ? { via: 'ritual' } : rec.lvl ? { slot: rec.lvl } : {}), ...(meta ? { meta: [key] } : { opts: { with: [v.id] } }) };
    let no;
    try {
      no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no;
      // заклинание с выбором сперва спрашивает вариант: отвечаем первым попавшимся, пока не дойдёт до самой добавки (ОЩ-177)
      for (let k = 0; no?.code === 'need' && no.need?.from?.length && k < 6; k++) {
        /** @type {any} */
        let at = cmd.opts ||= {};
        const path = no.need.field.split('.');
        for (const p of path.slice(0, -1)) at = at[p] ||= {};
        const key2 = path[path.length - 1];
        if (key2 in at) break;
        at[key2] = no.need.from[0];
        no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no;
      }
    } catch {
      continue;
    }
    if (no && ['meta-if', 'meta-atk', 'with-if', 'bead-slot', 'none'].includes(no.code)) continue;
    const p = (raw.pay || []).find((/** @type {any} */ x) => x.res === 'sorcery-points');
    const cost = p ? (typeof p.n === 'number' ? `${p.n} ${plural(p.n, 'единица', 'единицы', 'единиц')}` : 'единица за круг') : raw.hook === 'overchannel' && ctx.sheet.res[v.id] && ctx.sheet.res[v.id].left <= 0 ? 'ранит вас' : '';
    list.push({ id: key, n: raw.n || v.src?.n || v.id, cost, meta });
  }
  return list;
}

/** Включают на самом заклинании: меняет его (метамагия, Перегрузка) или берёт своё от подходящего («Сопротивление стихии предка»: от заклинания
 * своей стихии). Своей плитки у умения нет, живёт только в этом окне (spot: 'window', «Заклинание из места разума»): тоже здесь. @param {string} id @param {any} raw */
const onSpell = (id, raw) => !!raw && (!!raw.alter || !!(raw.eff && raw.if) || raw.spot === 'window') && (id.startsWith('mm-') || /** @type {string[]} */ ([]).concat(raw.when || []).includes('cast'));

/**
 * Что изменили отмеченные умения и что из этого объявить мастеру (tell.js): «Перегрузка: урон по максимуму. Перегрузка ранила
 * вас: 14 урона», «Непреодолимое заклинание. Скажите мастеру: одна цель бросает первый спасбросок с помехой».
 * @param {any} ctx @param {any} r @param {any} cmd
 */
function withWords(ctx, r, cmd) {
  const names = [...(cmd.meta || []).map((/** @type {string} */ m) => `mm-${m}`), ...(cmd.opts?.with || [])]
    .map((id) => ctx.rules.acts.get(id)?.a?.n || ctx.sheet.acts.find((/** @type {any} */ v) => v.id === id)?.src?.n || id);
  /** @type {string[]} */
  const p = [];
  if (names.length) p.push(`${names.join(', ')}${r.out?.cast?.max ? ': урон по максимуму' : ''}.`);
  p.push(...tellOf(ctx, r, cmd).lines);
  if (!names.length) return p.join(' ');
  const h = r.out?.selfHurt;
  if (h && !h.t) p.push(`${ctx.rules.acts.get(h.by)?.a?.n || h.by} ранила вас: ${h.n} некротического урона, сопротивление не помогает. Хиты уже уменьшены.`);
  return p.join(' ');
}

/** Строка «что объявить мастеру»; пока без неё мастер посчитал бы неверно, окно само не уходит. @param {any} ctx @param {any} r @param {any} cmd @param {string} words */
function tellLine(ctx, r, cmd, words) {
  const p = el('p', 'ft-note act-with', words);
  return tellOf(ctx, r, cmd).hold ? moreMark(p, 'эти слова говорят мастеру') : p;
}

/** После умения: что объявить мастеру, если есть что. @param {any} ctx @param {HTMLElement} box @param {any} r @param {any} [cmd] */
export function tellTail(ctx, box, r, cmd) {
  const { lines } = tellOf(ctx, r, cmd);
  if (lines.length) box.append(tellLine(ctx, r, cmd, lines.join(' ')));
}

/**
 * Ряд переключателей «изменить заклинание» над кнопками «Наложить».
 * @param {any} ctx @param {HTMLElement} box @param {any} rec @param {string} [cls]
 * @returns {(() => {meta: string[], with: string[]}) | null}
 */
function withChips(ctx, box, rec, cls) {
  const list = withList(ctx, rec, cls);
  if (!list.length) return null;
  const on = new Set();
  box.append(el('p', 'drawer-foot', 'Изменить заклинание (по желанию):'));
  // «заклинание» уже сказано строкой выше, цена мелко под именем: иначе в половинке три строки и буквы на кромке
  box.append(manySwitch(list.map((x) => ({ v: x, n: x.n.replace(/\s+заклинание$/i, ''), by: x.cost || undefined, data: { with: x.id } })), (x, yes) => { if (yes) on.add(x); else on.delete(x); }, { label: 'Изменить заклинание', hide: true, key: 'with', cols: 2 }));
  return () => ({ meta: [...on].filter((x) => x.meta).map((x) => x.id), with: [...on].filter((x) => !x.meta).map((x) => x.id) });
}

/** Есть ли в команде вторая цель: метамагия («Удвоенное заклинание») или умение, которое её даёт (Жнец, opts.two). @param {any} ctx @param {any} cmd */
const twinOf = (ctx, cmd) => !!cmd?.opts?.two || (cmd?.meta || []).some((/** @type {string} */ m) => (ctx.rules.acts.get(`mm-${m}`)?.a?.alter || []).some((/** @type {any} */ a) => a.k === 'target'));

/** Добавить к команде «наложить» отмеченное. @param {any} cmd @param {{meta: string[], with: string[]}} p */
function withPicked(cmd, p) {
  let c = cmd;
  if (p.meta.length) c = { ...c, meta: p.meta };
  if (p.with.length) c = { ...c, opts: { ...(c.opts || {}), with: p.with } };
  return c;
}

/**
 * Кнопки «наложить»: заговор — одна; заклинание круга — по одной на каждый круг с ячейками; раз до отдыха — своя.
 * @param {any} ctx @param {HTMLElement} box @param {any} rec @param {any} sp @param {(r: any, cmd: any, again?: boolean) => void} done again — тот же бросок, изменённый умением
 * @param {(cmd: any) => any} [more] поля, которые добавить к команде в миг нажатия (лучи «по одному»)
 * @param {{held?: boolean, bead?: boolean, prep?: string, roll?: boolean, book?: boolean, self?: boolean, by?: {uid: string, n: string}, pay?: string}} [mode] held — выпустить подготовленное или из бусины (ячейка уже потрачена);
 *   prep — подготовить по условию: ячейка сейчас, цели — потом, при выпуске;
 *   book — заклинание из книги, не подготовлено (только ритуалом);
 *   roll — у заклинания бросок атаки: режим броска (помеха, преимущество) из переключателя уходит в команду
 */
export function castButtons(ctx, box, rec, sp, done, more, mode = {}) {
  // чьим накладывают: команды, ячейка по умолчанию и метамагия — этого класса
  const cls = mode.held ? undefined : clsOf(ctx, rec, sp);
  const wrap = el('div', 'tk-cast');
  const out = el('div', 'ft-note');
  if (coldLine(ctx, box)) return;
  // всё, что выбирают до наложения (цели, фамильяр, метамагия), едет во всплывающее окошко вместе с кругами
  const pre = el('div', 'app-notice-pre');
  /** @type {any} открытое окошко-уведомление «Чем наложить» */
  let card = null;
  // заклинание касанием передаёт фамильяр (плитка «Передать касание» на его листе, «Призванные»)
  /** @type {string|undefined} */
  const by = mode.by?.uid;
  if (mode.by) pre.append(el('p', 'drawer-foot ft-by', `Касание передаёт ${mode.by.n}: он тратит свою реакцию и должен быть не дальше 100 футов от вас.`));
  // заклинание со спасброском по целям боя: выбрать, по кому (ядро спросит про каждую, спаслась ли)
  /** @type {string[]} */
  const foes = [];
  const alive = (ctx.hero.state?.foes || []).filter((/** @type {any} */ f) => !f.down);
  if (rec.save && !rec.atk && !rec.eff?.foe && alive.length && !mode.prep) {
    pre.append(el('p', 'drawer-foot', 'По кому? Отметьте цели: урон и состояния лягут на них сами.'));
    pre.append(manySwitch(alive.map((/** @type {any} */ f) => ({ v: f.id, n: f.n, data: { foe: f.id } })), (id, yes) => { if (yes) foes.push(id); else foes.splice(foes.indexOf(id), 1); }, { label: 'По кому', hide: true, key: 'foes' }));
  }
  // Жнец, «Лунный огонь»: вторая цель рядом с первой. Об этом сказано до накладывания; у атаки по второй цели свой бросок
  const pairBy = mode.held || mode.prep ? undefined : twoBy(ctx.sheet, rec, sp?.cls, rec.lvl);
  let pair = false;
  if (pairBy) pre.append(el('p', 'drawer-foot act-two', twoWords(pairBy.src?.n || 'Умение')));
  if (pairBy && rec.atk && ctx.useOn?.()) pre.append(modeSwitch([{ v: false, n: 'Одна цель' }, { v: true, n: 'Две цели' }], false, (v) => { pair = v; }, { label: 'Сколько целей', hide: true, key: 'two' }));
  // «Условие»: словами, когда сработает второе заклинание; лист помнит их и напомнит в «Действует сейчас»
  const when = rec.hook === 'contingency' && !mode.held ? textField({ hint: 'Например: у меня 0 хитов', max: 120, label: 'Когда сработает второе заклинание', value: '' }) : null;
  if (when) pre.append(el('p', 'drawer-foot', 'Когда сработает второе заклинание? Само заклинание выберете на следующем шаге.'), when);
  // метамагия и умения «к заклинанию» (Перегрузка, Построение заклинаний): отметить до кнопки «Наложить»
  const picks = mode.held ? null : withChips(ctx, pre, rec, cls);
  // всё, что выбирают до наложения, живёт только в окошке: в шторке одна кнопка «Использовать»
  box.append(wrap, out);
  /** Кнопка использования без выбора круга (заговор, «выпустить» подготовленное): ячейка не тратится — значка нет.
   *  Есть что выбрать до наложения (цели, фамильяр, метамагия) — сначала шаг окошка. @param {any} cmd */
  const add = (cmd) => wrap.append(useBtn(() => {
    if (!pre.childElementCount) { send(cmd); return; }
    card = notice(wrap, { title: `${mode.prep ? 'Подготовить' : 'Наложить'} «${rec.n}»`, body: pre, yes: mode.prep ? 'Подготовить' : 'Наложить', onYes: () => send(cmd), onNo: () => { card = null; } });
  }, { label: mode.prep ? 'Подготовить' : spellPick(rec) }));
  let swapOk = false; // смену концентрации уже подтвердили — повторный вопрос ядра не спрашивает снова
  const addPair = (/** @type {any} */ c) => (pair ? { ...c, opts: { ...(c.opts || {}), two: true } } : c);
  const send = (/** @type {any} */ c1) => {
    const cy = addPair(picks ? withPicked(c1, picks()) : c1);
    const cx = when ? { ...cy, opts: { ...(cy.opts || {}), when: when.value } } : cy;
    const c0 = { ...cx, ...more?.(cx), ...(mode.prep ? { ready: mode.prep } : {}) };
    if (!swapOk && concAsk(ctx, out, c0, () => { swapOk = true; send(c1); })) return;

    const c00 = foes.length && c0.opts?.foes === undefined ? { ...c0, opts: { ...(c0.opts || {}), foes: [...foes] } } : c0;
    const c01 = mode.self && c00.opts?.self === undefined ? { ...c00, opts: { ...(c00.opts || {}), self: true } } : c00;
    const c = by && c01.opts?.by === undefined ? { ...c01, opts: { ...(c01.opts || {}), by } } : c01;
    const foe = pickedFoe(ctx);
    const eff = rec.eff?.foe;
    const c1f = eff && foe && !c.opts?.foe ? { ...c, opts: { ...(c.opts || {}), foe } } : c;
    // атака заклинанием по отмеченной цели: ядро само учтёт её состояние (сбита с ног, опутана, невидима)
    const c2 = rec.atk && foe && !c1f.act && !c1f.ready && c1f.foe === undefined ? { ...c1f, foe } : c1f;
    // бросок атаки заклинания: помеха или преимущество из переключателя над кнопкой
    const cmd = mode.roll && ctx.adv && c2.adv === undefined ? { ...c2, adv: ctx.adv } : c2;
    /** @type {any} последнее накладывание: «Можно ещё» в лотке поменяло его бросок — шторка перерисовывается по нему */
    let last = null;
    const finish = (/** @type {any} */ r1, again = false) => {
      last = r1;
      // заклинание наложено, кубик решил, сколько придёт (Призыв низших демонов): теперь — кого
      if (r1.out?.ask) { wrap.replaceChildren(); askThen(ctx, out, r1.out.ask, done); return; }
      done(r1, cmd, again);
      // под итогом урона или лечения — умения, которые меняют этот бросок (Разрушительный гнев, Усиленное лечение)
      if (!mode.prep) {
        for (const ev of castEvents(ctx, r1)) afterRolls(ctx, box, ev);
        castTiles(ctx, box, r1.out?.cast);
      }
    };
    // заклинание вещью (посох, палочка): ядру — кнопка вещи, опции заклинания внутри.
    // В лотке к броску заклинания применили что-то до броска (вдохновение, Везунчик, Усиленное заклинание) — заклинание
    // наложено заново: итог новый; после броска (Везунчик к лучу) — тот же бросок изменён: итог по журналу
    const r = ctx.play(cmd.act ? { t: 'use', act: cmd.act, opts: { spell: cmd.opts } } : cmd, (r2) => {
      ctx.redraw();
      if (r2.cancelled) { ctx.drawer.hide(); return; }
      if (r2.out?.cast) finish(r2, true);
      else if (last) finish(last, true);
    });
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, cmd, send); return; }
      noLine(ctx, out, r.no, () => {});
      return;
    }
    ctx.redraw();
    finish(r);
  };
  /** выбор в окошке «Чем наложить»: следующий вопрос — тем же окошком, иначе оно уезжает @param {any} cmd */
  const choose = (cmd) => {
    // без условия дальше идти незачем: окно остаётся, строка над полем зовёт его вписать
    if (when && !when.value.trim()) { if (when.previousElementSibling) when.previousElementSibling.textContent = 'Сначала напишите, когда сработает второе заклинание. Потом выберите ячейку.'; when.focus(); return; }
    if (card) card.run(() => send(cmd)); else send(cmd);
  };
  if (!mode.held && !mode.prep && !inWin(box) && throwSpell()) return;
  /** Заклинание с броском: круг, метамагия и усиления выбирают прямо на карточке, кнопка говорит, что полетит. */
  function throwSpell() {
    const sh = ctx.sheet;
    // первым стоит и выбрано то, что ничего не стоит (сколько угодно раз без ячейки), за ним ячейка договора, если ею заплатила бы
    // и сама команда (cellKind): на плитке стоит её же знак
    const pact = cellKind(sh, ctx.rules, rec, cls) === 'pact';
    const rank = (/** @type {any} */ w) => (w.via === 'free' ? 0 : w.via === 'pact' && pact ? 1 : 2);
    const ways = castWays(sh, ctx.rules, rec.id, cls).filter((/** @type {any} */ w) => w.via !== 'ritual' && w.ok).sort((/** @type {any} */ a, /** @type {any} */ b) => rank(a) - rank(b));
    // обычные ячейки у героя тоже есть: «II круг» бывает дважды, поэтому плитка договора названа
    const both = (sh.slots || []).some((/** @type {any} */ x) => x.max > 0);
    /** @type {{n: string, lvl?: number, via?: string, res?: string, say?: string, sub?: Element | null, cmd: any, mark: () => Element | null}[]} */
    const list = [];
    if (!rec.lvl) list.push({ n: '', cmd: ways.find((/** @type {any} */ w) => w.via === 'free')?.cmd || { t: 'cast', spell: rec.id, ...(cls ? { cls } : {}) }, mark: () => null });
    else {
      const slot = () => gemOf('slot');
      for (const w of ways) {
        if (w.via === 'pact') {
          const sl = { left: w.left ?? 0, max: w.max ?? 0 };
          list.push({ n: both ? `Договор\u00a0${roman(w.lvl ?? rec.lvl)}` : `${roman(w.lvl ?? rec.lvl)} круг`, say: `Ячейкой договора ${roman(w.lvl ?? rec.lvl)} круга, ${leftOf(sl.left, sl.max)}`, via: 'pact',
            sub: slotPips({ ...sl, pact: sl }), cmd: w.cmd, mark: () => gemOf('pact') });
          continue;
        }
        if (w.via === 'slot') {
          for (const sl of (sh.slots || []).filter((/** @type {any} */ x) => w.lvls?.includes(x.lvl))) {
            list.push({ n: `${roman(sl.lvl)} круг`, lvl: sl.lvl, say: `Ячейкой ${roman(sl.lvl)} круга, ${leftOf(sl.left, sl.max)}`, sub: slotPips(sl), cmd: { ...w.cmd, slot: sl.lvl }, mark: slot });
          }
          continue;
        }
        const r = w.res ? sh.res?.[w.res] : null;
        const mk = () => (w.via === 'act' && w.price ? costPips('charge', w.price) : w.via === 'alt' && w.price ? costPips(resKind(w.res || ''), w.price, undefined, w.res, r?.src) : r ? resPipsEl(/** @type {string} */ (w.res), r) : null);
        const n = w.via === 'free' ? 'Без ячейки' : w.via === 'alt' ? 'Вместо ячейки' 
          // свой запас назван тем, что его дало (черта, раса): таких способов бывает два сразу
          : w.via === 'act' ? String(w.n) : r?.src?.n || w.from || 'Своим запасом';
        list.push({ n, res: w.via === 'res' ? w.res : undefined, say: `${n}${r ? `, ${leftOf(r.left, r.max)}` : w.left !== undefined && w.max ? `, ${leftOf(w.left, w.max)}` : ''}`, sub: mk(), cmd: w.via === 'act' ? { t: 'cast', spell: rec.id, act: /** @type {any} */ (w.cmd).act } : w.cmd, mark: mk });
      }
    }
    if (!list.length) return false;
    // пришли из окна, что обещало свой запас («с карты, даром»): он и выбран (ОБ-5). Кончился — первый способ, как везде
    let at = Math.max(0, mode.pay ? list.findIndex((x) => x.res === mode.pay) : 0);
    const many = !!rec.atk && rec.rep !== undefined;
    /** Броски по одному: лучи или две цели «Удвоенного заклинания» (его отмечают здесь же, на карточке). */
    const twin = () => !!rec.atk && !!ctx.useOn?.() && twinOf(ctx, addPair(picks ? withPicked(list[at].cmd, picks()) : list[at].cmd));
    const rays = () => many || twin();
    // окна броска нет (не завелось): лучи идут прежними шагами в шторке, с выбором «по одному / все сразу»
    if (many && !ctx.useOn?.()) return false;
    // лечение бросается прямо с карточки, поэтому «кого лечите» отвечают здесь же. Раненому герою сначала предлагаем его самого
    const whom = rec.heal && !mode.self ? ctx.peek([list[0].cmd]).no : null;
    const asks = whom?.need?.field === 'self' ? whom.need : null;
    const hurt = (hpIn(ctx.hero.state)?.cur ?? 0) < (ctx.hero.state?.form ? sh.form?.hp?.max ?? 0 : sh.hp.max);
    /** @type {boolean | 'full'} */
    let me = hurt;
    const own = (/** @type {any} */ c) => (asks || (mode.self && c.opts?.self === undefined) ? { ...c, opts: { ...(c.opts || {}), self: asks ? me : true } } : c);
    const full = () => {
      const c1w = own(list[at].cmd);
      const c0 = addPair(picks ? withPicked(c1w, picks()) : c1w);
      const c1 = { ...c0, ...more?.(c0) };
      return mode.roll && ctx.adv && !rays() ? { ...c1, adv: ctx.adv } : c1;
    };
    const cmds = () => (rays() ? [full(), { t: 'attack', with: rec.id, ...(list[at].cmd.slot ? { slot: list[at].cmd.slot } : {}), ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}) }] : [full()]);
    const T = throwCard(ctx, {
      cmds, fire: () => send(own(list[at].cmd)), mark: () => list[at].mark(),
      // «Удвоенное заклинание» включают и снимают здесь же: слова кнопки и «вместе» спрашиваются при каждой перерисовке
      get word() { return rays() ? () => (many ? 'луч 1' : 'по цели 1') : undefined; },
      get all() { return rays() ? { n: many ? 'Все вместе' : 'Оба вместе', fire: () => { send(list[at].cmd); ctx.throwAll(); } } : undefined; },
    });
    /** @type {HTMLElement | undefined} */ let whomRow;
    /** Уходит в бусину: кубики сейчас не летят и цели не спрашивают, кнопка обычная. */
    const draw = () => {
      const bead = !!picks && toBead(ctx, withPicked(list[at].cmd, picks()));
      if (whomRow) whomRow.hidden = bead;
      if (!bead) return T.draw();
      T.zone.hidden = true;
      T.row.replaceChildren(useBtn(() => send(list[at].cmd), { label: 'Убрать в бусину', mark: list[at].mark() }));
      return true;
    };
    if (!draw()) return false;
    if (asks) {
      const w = asks.words || {};
      whomRow = modeSwitch(asks.from.map((/** @type {any} */ v) => ({ v, n: w[v] || (v ? 'Себя' : 'Другого') })), me, (v) => { me = v; draw(); }, { label: whom?.n || 'Кого лечите?', key: 'whom' });
      wrap.append(whomRow);
    }
    if (list.length > 1) {
      const row = el('div', 'r3-ways');
      const pickWay = () => [...row.children].forEach((b, i) => { b.setAttribute('aria-pressed', String(i === at)); b.classList.toggle('is-picked', i === at); });
      list.forEach((x, i) => {
        const b = slotTile(x.n, x.sub, () => { at = i; pickWay(); draw(); });
        if (x.lvl) b.dataset.lvl = String(x.lvl);
        if (x.via) b.dataset.via = x.via;
        b.setAttribute('aria-label', x.say || x.n);
        row.append(b);
      });
      pickWay();
      wrap.append(row);
    }
    if (pre.childElementCount) { wrap.append(pre); pre.addEventListener('click', () => queueMicrotask(() => draw())); }
    wrap.append(T.zone, T.row);
    return true;
  }
  // выпустить подготовленное: одна кнопка, ячейка уже потрачена
  if (mode.held) { add({ t: 'cast', spell: rec.id, held: true, ...(mode.bead ? { bead: true } : {}) }); return; }
  // ЧЕМ НАЛОЖИТЬ (Алексей 2026-12-15): каждый способ — своя плитка-кнопка со значком того, что тратится.
  // Способы берутся из общего списка ядра castWays (engine/core/gather.js) — тот же список видит вся программа,
  // поэтому здесь не теряются бесплатный раз от черты или расы, ячейка договора, единицы чародейства, посох и ритуал.
  const sh = ctx.sheet;
  const inFight = !!ctx.hero.state?.turn;
  const ways = castWays(sh, ctx.rules, rec.id, cls).filter((w) =>
    // подготовить по условию можно только своё заклинание одним действием: без вещи и без ритуала
    !(mode.prep && (w.via === 'act' || w.via === 'ritual' || w.via === 'alt'))
    // ритуал идёт на 10 минут дольше: в бою его не предлагаем
    && !(w.via === 'ritual' && !w.quick && inFight)
    // другая цена, до которой герой ещё не дорос (с 6 уровня), — не способ
    && !(w.via === 'alt' && !w.ok && (w.left ?? 0) >= (w.price ?? 1)));
  if (!rec.lvl) {
    if (ways.length || sp) add(ways.find((w) => w.via === 'free')?.cmd || { t: 'cast', spell: rec.id, ...(cls ? { cls } : {}) });
  } else {
    const pick = el('div', 'slot-pick');
    pick.append(el('p', 'slot-pick-t', mode.prep ? 'У вашего героя: чем подготовить' : 'У вашего героя: чем наложить'));
    /** @param {Element} mark @param {string|(string|Node)[]} t @param {string} sub @param {any} cmd @param {boolean} [off] */
    const way = (mark, t, sub, cmd, off) => pick.append(useTile(mark, t, sub, (e) => { if (!onName(e)) choose(cmd); }, off));
    /** Заголовок плитки «Способ · Источник»: источник — нажимаемое слово со справкой. @param {string} lead @param {string} [n] @param {any} [src] */
    const titleOf = (lead, n, src) => {
      if (!n) return lead;
      const ref = src ? srcRef(ctx, src) : undefined;
      return [lead + ' · ', ref && hasDesc(ctx, ref) ? wordLink(n, ref, '', true) : nameNode(n, '', true)];
    };
    const waysOf = (/** @type {string} */ v) => ways.filter((w) => w.via === v);
    const from = (/** @type {any} */ w) => (w.from ? ' · ' + w.from : '');
    // сначала то, что ничего не стоит: без ячейки, бесплатный раз
    // Алексей 2026-12-19: «Бесплатно» путает — тратится другой запас; пишем точно, что не тратится ячейка заклинаний.
    // Название источника внутри плитки нажимается и открывает его описание («что это за Мастерство заклинателя»).
    for (const w of waysOf('free')) {
      const lvl = w.lvl ?? rec.lvl;
      way(el('i', 'way-inf', '∞'), titleOf('Без ячейки', w.from), `Сколько угодно раз, только ${roman(lvl)} кругом: усилить нельзя.`, w.cmd, false);
    }
    spellTerms(ctx, pick, rec);
    for (const w of waysOf('res')) {
      const r = sh.res?.[/** @type {string} */ (w.res)];
      if (!r) continue;
      const n = r.src?.n || w.from || '';
      const times = isStoreRes(r) ? 'раз из вещи' : timesWords(r);
      way(resPipsEl(/** @type {string} */ (w.res), r), isStoreRes(r) ? `Из вещи: ${storeFrom(ctx)}` : titleOf('Своим запасом', n, r.src),
        `${resWords(r, times, usesPact(sh, rec.id, w.res))} ${backWords(r)}`.trim(), w.cmd);
    }
    // ячейка договора (колдун): круг всегда круг договора, возвращается коротким отдыхом
    for (const w of waysOf('pact')) {
      way(resPipsEl(/** @type {string} */ (w.res), { left: w.left ?? 0, max: w.max ?? 0 }), `Ячейкой договора · ${roman(w.lvl ?? rec.lvl)} круг`,
        w.left ? `Осталось ${w.left} из ${w.max}. Вернётся после короткого или долгого отдыха.` : 'Потрачено. Вернётся после короткого или долгого отдыха.', w.cmd);
    }
    // за единицы чародейства и подобное: столько знаков, сколько тратится
    for (const w of waysOf('alt')) {
      const r = w.res ? sh.res?.[w.res] : null;
      const mark = (w.price && costPips(resKind(w.res || ''), w.price, undefined, w.res, r?.src)) || el('i', 'way-inf', '✦');
      const nw = String(w.n).replace(/^за /, '');
      way(mark, `Вместо ячейки · ${nw}`, `${w.price ? `Потратится ${w.price}. ` : ''}${r ? `Осталось ${r.left} из ${r.max}. ${backWords(r)}` : ''}${w.from ? ` Это даёт «${w.from}».` : ''}`.trim(), w.cmd);
    }
    // ячейки — плитка на круг: римская цифра и квадратики (осталось из всех)
    const slotWay = waysOf('slot')[0];
    const ok = slotWay ? (sh.slots || []).filter((/** @type {any} */ x) => x.max > 0 && x.lvl >= rec.lvl) : [];
    if (ok.some((/** @type {any} */ x) => x.left)) {
      if (pick.childElementCount > 1) pick.append(el('p', 'slot-pick-t', 'Ячейкой заклинания'));
      const grid = el('div', 'slot-tiles');
      for (const sl of ok) {
        const t = slotTile(`${roman(sl.lvl)} круг`, slotPips(sl), () => choose({ ...slotWay.cmd, slot: sl.lvl }));
        t.dataset.lvl = String(sl.lvl);
        t.setAttribute('aria-label', `${mode.prep ? 'Подготовить ячейкой' : 'Ячейкой'} ${roman(sl.lvl)} круга, ${leftOf(sl.left, sl.max)}`);
        if (!sl.left) t.disabled = true;
        grid.append(t);
      }
      pick.append(grid);
    }
    // вещью: посох, палочка, кольцо — заряды вещи
    const acts = waysOf('act');
    if (acts.length && pick.childElementCount > 1) pick.append(el('p', 'slot-pick-t', 'Вещью'));
    for (const w of acts) {
      const mark = (w.price && costPips('charge', w.price)) || el('i', 'way-inf', '◆');
      const left = w.left !== undefined ? ` Осталось ${w.left} из ${w.max}.` : '';
      const sub = w.price ? `Потратится ${w.price} ${plural(w.price, 'заряд', 'заряда', 'зарядов')} вещи.${left}` : `Свойство вещи.${left}`;
      way(mark, String(w.n), sub, { t: 'cast', spell: rec.id, act: /** @type {any} */ (w.cmd).act });
    }
    // ритуалом: без ячейки, на 10 минут дольше (в бою не предлагается)
    for (const w of waysOf('ritual')) {
      const r = w.quick && w.res ? sh.res?.[w.res] : null;
      if (r) way(resPipsEl(/** @type {string} */ (w.res), r), 'Быстрым ритуалом', `Ячейка не тратится, время обычное: ${spellFacts(rec).time}. ${leftOf(r.left, r.max)}. ${backWords(r)}`.trim(), w.cmd);
      else way(el('i', 'way-inf', '◷'), w.n === 'ритуалом' ? 'Ритуалом' : 'Ритуалом из книги', `Ячейка не тратится. Займёт ${minsWords(ritualMins(rec))}.`, w.cmd);
    }
    // нечем наложить совсем (всё потрачено): блока нет, ниже строка «что сделать»
    // ПРОБА (Алексей 2026-12-20): в шторке одна кнопка «Использовать», выбор круга и все вопросы — во всплывающем окошке
    /** Значок на кнопке: что потратится. Есть ячейки — знак той, которой заклинание заплатит само (круг выбирается в окошке); иначе единственный способ — его знаки. */
    const spendMark = () => {
      if (ways.some((w) => w.ok && (w.via === 'slot' || w.via === 'pact'))) return gemOf(cellKind(sh, ctx.rules, rec, cls));
      const live = ways.filter((w) => w.ok && w.via !== 'slot');
      if (live.length !== 1) return null;
      const w = live[0];
      const r = w.res ? sh.res?.[w.res] : null;
      // раз от расы — тем же знаком расы, что на плитке и в строке знаков описания (одна вещь — один знак)
      if (w.via === 'res' && r && r.src?.kind === 'race') return raceSign(ctx.hero.build?.race || 'human', r.left > 0);
      if (w.via === 'res' && r) return resPipsEl(/** @type {string} */ (w.res), r);
      if (w.via === 'act' && w.price) return costPips('charge', w.price);
      if (w.via === 'alt' && w.price) return costPips(resKind(w.res || ''), w.price, undefined, w.res, r?.src);
      return null;
    };
    if (ways.some((w) => w.ok && (w.via !== 'slot' || ok.some((/** @type {any} */ x) => x.left)))) {
      // остался один способ, и это ритуал (книга, черта, ячейки кончились): выбирать не из чего — окошко говорит, что будет
      const live = ways.filter((w) => w.ok);
      const rite = live.length === 1 && live[0].via === 'ritual' && !live[0].quick ? live[0] : null;
      wrap.append(useBtn(() => {
        if (rite) {
          const body = el('div', 'app-notice-pick');
          body.append(pre, el('p', 'drawer-foot', `Займёт ${minsWords(ritualMins(rec))}. Ячейка не тратится, круг свой: ${roman(rec.lvl)}, усилить нельзя. Всё это время нужно не отвлекаться: собьют концентрацию — ритуал не выйдет.`));
          card = notice(wrap, { title: `Провести ритуал «${rec.n}»?`, body, yes: 'Провести ритуал', no: 'Не сейчас', onYes: () => send(rite.cmd), onNo: () => { card = null; } });
          return;
        }
        const body = el('div', 'app-notice-pick');
        pick.querySelector('.slot-pick-t')?.remove();
        body.append(pre, pick);
        card = notice(wrap, { title: `${mode.prep ? 'Чем подготовить' : 'Чем наложить'} «${rec.n}»?`, body, onNo: () => { card = null; } });
      }, { label: mode.prep ? 'Подготовить' : spellPick(rec), mark: rite ? null : spendMark(), say: rite ? 'провести ритуал, ячейка не тратится' : 'потратится ячейка или запас, выбор в окошке' }));
    }
  }
  const all = wrap.childElementCount || !inFight ? [] : castWays(sh, ctx.rules, rec.id, cls);
  if (all.length && all.every((w) => w.via === 'ritual' && !w.quick)) {
    // только ритуалом (книга, черта), а идёт бой: что сделать, и кнопка тут же; бой закончился — на её месте «Использовать»
    const p = el('p', 'ft-note ft-lack');
    noLine(ctx, p, RITUAL_WAIT, () => { wrap.remove(); out.remove(); castButtons(ctx, box, rec, sp, done, more, mode); });
    wrap.append(p);
    return;
  }
  if (!wrap.childElementCount) {
    const resOnly = ways.length > 0 && ways.every((w) => w.via === 'res');
    const lack = spellLack(ctx, rec, sp) || { n: resOnly ? 'Бесплатный раз уже потрачен. Он вернётся после долгого отдыха на «Персонаже».' : 'Ячеек нужного круга не осталось. Они вернутся после долгого отдыха на «Персонаже».', go: 'rest.long' };
    const out = el('p', 'ft-note ft-lack');
    noLine(ctx, out, lack, () => {});
    wrap.append(out);
  }
}

/**
 * Вопрос ядра после успешной команды (c.out.ask: {n, need, cmd}): кнопки вариантов, нажатие — следующая команда.
 * @param {any} ctx @param {HTMLElement} out @param {{n:string, need:any, cmd:any}} ask @param {(r: any, cmd: any) => void} done
 */
export function askThen(ctx, out, ask, done) {
  const send = (/** @type {any} */ c) => {
    const r = ctx.play(c);
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
      noLine(ctx, out, r.no, () => {});
      return;
    }
    ctx.redraw();
    done(r, c);
  };
  askNeed(ctx, out, { n: ask.n, need: ask.need }, ask.cmd, send);
}

// ——— заклинания и умения ———

/** Карточка заклинания или умения: общая плитка (tile.js). */
function moreCard(ctx, x) {
  return tile(ctx, x, () => (x.kind === 'spell' ? spellSheet(ctx, x) : actSheet(ctx, x.act)));
}

/** Плитка «Провоцированная атака» в пустом поле реакции: открывает её описание с кнопкой атаки (общие действия). @param {any} ctx */
function oppCard(ctx) {
  return tileEl({ kind: 'basic', id: 'opportunity', n: 'Провоцированная атака', lvl: 0, cost: 'reaction', gist: 'враг уходит от вас', res: null, spent: !costOpen(ctx, 'reaction') || !!ctx.sheet.no?.opportunity },
    () => basicSheet(ctx, undefined, 'opportunity'));
}

/** Когда берут реакцию, коротко. @type {Record<string,string>} */
const TRIG_SHORT = { hit: 'по вам попали', 'hit-melee': 'по вам попали', damage: 'вас ранили', 'damage-elemental': 'урон стихией', 'see-cast': 'враг колдует', 'magic-missile': 'в вас Волшебная стрела', attacked: 'вас атакуют', zero: 'хиты на нуле', 'fail-save': 'провал спасброска', save: 'враг заставил делать спасбросок', 'ally-hit': 'по союзнику попали', leave: 'враг уходит' };

/**
 * Плитка-кнопка «чем платим»: слева значок того, что тратится, справа что это и когда вернётся (Алексей 2026-12-15).
 * Одна для заклинаний (бесплатный раз, без ячейки) и умений с запасом.
 * @param {Element} mark @param {string|(string|Node)[]} t заголовок; часть может быть нажимаемым названием @param {string} sub @param {(e?: Event) => void} onTap @param {boolean} [off]
 */
export function useTile(mark, t, sub, onTap, off) {
  const m = el('span', 'way-mark');
  m.append(mark);
  const b = /** @type {HTMLButtonElement} */ (pickRow(t, sub, onTap, { cls: 'way-tile', pic: m }));
  if (off) b.disabled = true;
  return b;
}

// слова «когда запас вернётся» и «раз в день от расы» живут в engine/ui/res.js (их же берёт строка знаков плитки, tile.js)
export { backWords };

/** Что тратит умение из запасов героя: [{id, r, n}] (свой счётчик умения и цена в общем запасе). @param {any} ctx @param {any} a */
function spendOf(ctx, a) {
  const res = ctx.sheet.res || {};
  /** @type {{id: string, r: any, n: number}[]} */
  const out = [];
  if (a.res && res[a.res]) out.push({ id: a.res, r: res[a.res], n: 1 });
  for (const p of a.pay || []) {
    const id = [p.res].flat().find((/** @type {string} */ x) => x && res[x]);
    if (id && typeof p.n === 'number' && !out.some((x) => x.id === id)) out.push({ id, r: res[id], n: p.n });
  }
  return out;
}

/** Откуда выпускают заклинание. @param {any} mode */
const heldWord = (mode) => (mode.own ? 'ждало условия' : mode.bead ? 'заклинание из бусины' : 'подготовленное заклинание');

/** Шторка заклинания без атаки: основа, текст, наложить. */
export function spellSheet(ctx, x, mode = {}) {
  if (!mode.held && !mode.prep && !mode.book && storeOnly(ctx, x.rec.id)) { storeSheet(ctx); return; }
  // метка этого заклинания уже стоит: карточка про неё (наложить заново: снять и открыть ещё раз)
  const on = mode.held || mode.prep ? null : markOf(ctx, x.rec.id);
  if (on) { markSheet(ctx, on); return; }
  const { rec } = x;
  let sp = mode.held || mode.book ? x.sp : ownSp(ctx, rec, x.sp);
  const signs = () => (mode.held ? [] : marksOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp, srcs: x.srcs }));
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far, ctx.sheet);
  // только ритуалом (книга, черта, тотемный воин): «действие» было бы неправдой — называем время ритуала
  const ways = mode.held ? [] : castWays(ctx.sheet, ctx.rules, rec.id);
  const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual') ? `ритуал, ${minsWords(ritualMins(rec))}` : '';
  if (rite) f.time = rite;
  ctx.drawer.push({
    title: rec.n, sub: [mode.held ? heldWord(mode) : mode.book ? 'в книге, не подготовлено' : '', rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', mode.held ? (mode.own ? '' : COST_WORDS[mode.bead ? 'action' : 'reaction']) : rite || (spellTime(ctx.sheet, rec) === rec.time && COST_WORDS[rec.time]) || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
    // знаки плитки словами (подготовленное уже оплачено: его знаки траты здесь были бы неправдой)
    marks: signs(),
    body: (box) => {
      const facts = () => factBox([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp], ['Спасбросок', saveLine(rec, sp)],
        ['Когда', rec.when && [].concat(rec.when).map((/** @type {string} */ w) => TRIG_SHORT[w]).filter(Boolean).join(', ')], ['Класс', clsFact(ctx, rec, sp, mode)]]);
      let dl = facts();
      box.append(dl);
      const t = textsOf(ctx.rules).spell(rec.id);
      farLine(ctx, box, rec);
      spellTerms(ctx, box, rec);
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s);
      if (t?.up) sayMarked(box, t.up);
      remind(ctx, box, 'cast', ofSpell(rec, sp));
      remind(ctx, box, 'save', ofSpell(rec, sp));
      if (mode.book) say(box, 'Сейчас его можно провести ритуалом прямо из книги. Чтобы накладывать ячейкой, подготовьте его после продолжительного отдыха.');
      // заклинание знают два класса: чьим накладывать, выбирают у кнопки; следом меняются сложность, ячейка и знаки под названием
      const who = whoseRow(ctx, rec, sp, mode, (s) => {
        sp = s;
        const now = facts();
        dl.replaceWith(now);
        dl = now;
        dressFacts(ctx.drawer.sec || box);
        ctx.drawer.marks(signs());
        flow.replaceChildren();
        cast();
      });
      const flow = el('div', 'ft-flow');
      actsOf(box).append(...(who ? [who] : []), flow); // чем наложить — сверху, под названием (полоса действий шторки)
      // бросок заклинания (урон, лечение) переносит шаги в окно применения, итог встаёт там же
      ctx.useFlow?.(flow, { name: rec.n, tile: useHead(tileOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp }), 'spell:' + rec.id, slotFace(ctx, rec)) });
      useMark(flow, true);
      const cast = () => castButtons(ctx, flow, rec, sp, (r, cmd) => {
        who?.remove(); // наложено: выбирать больше нечего
        const { slot, via } = r.out.cast || {};
        // ячейку называем, только когда она потрачена: ритуал, свой запас и «без ячейки» её не тратят
        const how = r.out.cast?.bead ? `в бусине, ячейка ${roman(slot)} круга потрачена` : mode.held ? `выпущено${slot ? `, ${roman(slot)} круг` : ''}`
          : via === 'ritual' ? `ритуал проведён${cmd.quick ? '' : ` за ${minsWords(ritualMins(rec))}`}, ячейка не потрачена`
            : `наложено${slot ? (via === 'slot' || via === 'pact' ? `, ячейка ${roman(slot)} круга` : `, ${roman(slot)} круг`) : ''}`;
        flow.replaceChildren(el('p', 'ft-note', `${rec.n}: ${how}.${rollsLine(ctx, r)}`));
        const ww = withWords(ctx, r, cmd);
        if (ww) flow.append(tellLine(ctx, r, cmd, ww));
        // урона нет, а цель бросает спасбросок (Приказ, Очарование личности): слова итога. Окно они не держат: Сл и что при провале
        // стоят на карточке ещё до «Использовать», а после применения она уходит сама (Алексей 2026-12-23, «Лунный луч», «Огонь фей»)
        const sv = r.out.cast?.ready || r.out.cast?.bead ? '' : spellSave(ctx, rec, { dc: r.out.cast?.dc ?? sp?.dc }, 0);
        if (sv) flow.append(el('p', 'ft-note', sv));
        useMark(flow, false);
        // заклинание-удар (Громовой клинок, Клинок зелёного пламени): атака оружием входит в накладывание — сразу кнопками
        const g = r.out.cast?.grant;
        if (g && !inWin(flow) && !flow.querySelector('[data-more]') && paidSheet(ctx, rec.n, `${rec.n}: ${how}.`, (b) => grantAtks(ctx, b, g))) return;
        if (g) grantAtks(ctx, flow, g);
        useTail(ctx, flow, false);
      }, undefined, mode);
      cast();
    },
  });
}

/** Способы «Божественного канала» двумя словами: в одном окне их выбирают глазами, по делу, а не по имени. @type {Record<string, string>} */
const CHANNEL_WAY = {
  'turn-undead': 'нежить бежит', 'harness-divine-power': 'вернуть ячейку', 'paladin-harness-divine-power': 'вернуть ячейку',
  'knowledge-of-the-ages': 'навык на время', 'read-thoughts': 'мысли существа', 'preserve-life': 'лечить раненых', 'radiance-of-the-dawn': 'урон светом вокруг',
  'charm-animals-and-plants': 'звери дружелюбны', 'destructive-wrath': 'урон без броска', 'invoke-duplicity': 'ваш двойник', 'cloak-of-shadows': 'невидимость',
  'guided-strike': '+10 к атаке', 'conquest-guided-strike': '+10 к атаке', 'war-gods-blessing': '+10 к атаке друга', 'touch-of-death': 'урон при ударе',
  'arcane-abjuration': 'отпугнуть чужака', 'artisans-blessing': 'создать предмет', 'path-to-the-grave': 'уязвимость цели', 'orders-demand': 'очаровать врагов',
  'balm-of-peace': 'лечить на ходу', 'twilight-sanctuary': 'сфера сумерек', 'sacred-weapon': 'оружие сияет', 'turn-the-unholy': 'нежить бежит',
  'natures-wrath': 'лозы держат врага', 'turn-the-faithless': 'феи бегут', 'abjure-enemy': 'испугать врага', 'vow-of-enmity': 'метка на враге',
  'control-undead': 'подчинить нежить', 'dreadful-aspect': 'испугать врагов', 'champion-challenge': 'враги не уйдут', 'turn-the-tide': 'лечить друзей',
  'conquering-presence': 'испугать врагов', 'emissary-of-peace': '+5 к убеждению', 'rebuke-the-violent': 'вернуть урон', 'inspiring-smite': 'временные хиты',
  'peerless-athlete': 'сила и прыжки', 'watchers-will': 'защита разума', 'abjure-the-extraplanar': 'отпугнуть чужака',
};

/** Плитка способа под своим запасом: общий остаток сказан один раз выше, на плитке только свой счётчик. @param {any} ctx @param {any} a @param {string} pool */
function wayPool(ctx, a, pool) {
  const own = a.res && a.res !== pool ? ctx.sheet.res?.[a.res] : null;
  // сколько хитов делить, известно без броска (Сохранение жизни): число на плитке, его называют вслух
  const gist = /^\d+$/.test(a.heal || '') ? `лечение ${a.heal}` : CHANNEL_WAY[a.id];
  return { ...(gist && !markOf(ctx, a.id) ? { gist: ofCls(a, gist) } : {}), res: own ? { id: a.res, r: own } : null, spent: !ctx.sheet.res[pool].left || (!!own && !own.left) || !costOpen(ctx, a.cost) };
}

/** Чем платят за дело, у которого две цены хода. @type {Record<string, string>} */
const WAY_WORDS = { action: 'Действием', bonus: 'Бонусным', reaction: 'Реакцией' };

/**
 * Шторка умения: что делает, использовать. Кнопка делает то, что требует текст (Алексей 2026-12-14: «кнопка,
 * которая ничего не делает, — бред»): проверка навыка — кнопками навыков, атака — кнопками атак за цену умения,
 * спасбросок цели — строкой со Сл, кости — в лоток с итогом здесь же.
 * @param {any} ctx @param {any} a @param {string} [note] @param {any} [done] ответ ядра на прошлое нажатие
 * @param {boolean} [me] открыто из окна «Хиты»: лечение и временные хиты достаются самому герою
 * @param {any} [did] команда прошлого нажатия: кому досталось (tell.js)
 */
export function actSheet(ctx, a, note, done, me, did) {
  if (itemCast(a)) { itemSpellSheet(ctx, a, note, me); return; }
  // умение-атака (Психический клинок): шторка атаки — к20, «попал / мимо», урон с добавками
  const asRow = a.row && !done ? (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.kind === 'act' && x.act === a.id) : null;
  if (asRow) { atkSheet(ctx, asRow); return; }
  if (!done && ownOpen(ctx, a)) return;
  // свои окна: идущая Ярость, умения эха, магическая защита, призыв дрейка
  if (!done && (rageOpen(ctx, a) || echoOpen(ctx, a) || wardOpen(ctx, a) || drakeOpen(ctx, a))) return;
  if (!done) {
    // метка уже стоит: карточка про неё, а не про то, как её поставить
    const m = markOf(ctx, a.id);
    if (m) { markSheet(ctx, m); return; }
    if (a.id === VESSEL) { vesselSheet(ctx); return; }
    if (soulOpen(ctx, a) || astralOpen(ctx, a)) return;
  }
  // одна плитка общего запаса: окно одно, способ выбирают в нём
  const g = done ? null : actGroup(ctx.sheet, ctx.rules, a);
  if (g?.id === 'lay-on-hands') { handsSheet(ctx, a.one || !a.cure ? 'heal' : 'cure'); return; }
  if (a.one) a = a.one.ways.find((/** @type {any} */ x) => x.id === a.id) || a;
  const t = textsOf(ctx.rules).act(a);
  const def = ctx.rules.acts?.get?.(a.id)?.a || {};
  // свой запас умения стоит плашкой «Осталось», знак с плитки внутри неё; остальные знаки строкой под названием
  // сила псионики и приём стихий: короткий текст, сколько костей или ци останется, одна кнопка (power.js)
  const pw = done ? null : powerCard(ctx, a);
  const stock = pw ? [] : spendOf(ctx, a), marks = pw ? [] : marksOf(ctx, { kind: 'act', act: a });
  // плашка у всех одна: «Осталось», знак запаса и число; чей запас, словами, только когда их два (ВП-19)
  const ownRes = a.res ?? tileOf(ctx, { kind: 'act', act: a }).res?.id;
  const left = stock.some((c) => c.id === ownRes) ? marks.find((m) => m.k === 'left') : undefined;
  /** @param {{id: string, r: any}} c */
  const stockV = (c) => {
    const v = el('span', 'fact-res', c.r.free ? 'без счёта' : `${c.r.left} из ${c.r.max}`), sign = resPipsEl(c.id, c.r, 4);
    sign.querySelector('b')?.remove();
    sign.setAttribute('aria-hidden', 'true');
    v.prepend(sign);
    return v;
  };
  ctx.drawer.push({
    end: !!done, title: g ? g.n : actN(a), sub: [...new Set([COST_WORDS[a.cost] || '', pw ? '' : actHint(ctx, a)])].filter(Boolean).join(' · '),
    marks: marks.filter((m) => m !== left),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      if (done) tellTail(ctx, box, done, did);
      if (g) {
        const ways = tray('act.ways', g.ways.map((x) => {
          // выбранный способ отмечен; другой открывается на том же месте (название окна то же, лишнего шага нет)
          const b = tileEl({ ...tileOf(ctx, { kind: 'act', act: x }), ...wayPool(ctx, x, g.id) }, () => { if (x.id !== a.id) actSheet(ctx, x, undefined, undefined, me); });
          setPicked(b, x.id === a.id);
          return b;
        }));
        ways.dataset.stay = '';
        box.append(settle(ways), partHead(actN(a), { s: true }));
      }
      if (stock.length) box.append(factBox([...stock.map((c) => /** @type {[string, Node]} */ ([stock.length === 1 || c.id === a.res || !c.r.n ? 'Осталось' : c.r.n, stockV(c)])), ['Кость', stock[0].r.die ? `к${stock[0].r.die}` : ''], ['Вернётся', backShort(stock[0].r)]]));
      // откуда умение (Алексей 2026-12-19): вид, «Варвар → …», на каком уровне — до текста, родители нажимаются
      const og = pw ? null : originBox(ctx, actOrigin(ctx, a, actN(a)), actN(a), true);
      if (og) box.append(og);
      // одно дело двумя ценами хода («Дикий облик» Круга Луны): плитка одна, цену выбирают здесь
      const ways = done ? [] : actWays(ctx.sheet, ctx.rules, a);
      if (ways.length > 1) {
        box.append(modeSwitch(ways.map((x) => ({ v: x.id, n: WAY_WORDS[x.cost] || COST_WORDS[x.cost] })), a.id,
          (id) => actSheet(ctx, ways.find((x) => x.id === id), undefined, undefined, me), { label: 'Чем', key: 'way' }));
      }
      const better = liftText(ctx, a);
      if (better) sayMarked(box, better);
      // описание одно на все кнопки вещи или умения: сперва сказать, что делает эта (проверка promise-notes, 2027-01-02)
      const mine = pw ? '' : textsOf(ctx.rules).actLine(a, def.note, ctx.sheet.acts);
      if (mine && !saidIn(mine, t?.f || t?.s || '')) say(box, mine);
      if (pw) pw.text(box); else if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s); else if (a.note) say(box, a.note);
      if (t?.up && !pw) sayMarked(box, t.up);
      const sv = pw ? '' : saveWords(ctx, a, done);
      if (sv) box.append(el('p', 'drawer-foot act-save', sv));
      if (!done) remind(ctx, box, 'use', { with: a.id });
      // кнопки и то, что они ответили, — сверху под названием (полоса действий шторки), текст листается под ними
      const top = actsOf(box);
      // заклинание уже в бусине: здесь его выпускают
      const inIt = !done && def.hook === 'bead' && (ctx.hero.state.act || []).find((/** @type {any} */ x) => x.id === a.id)?.opts?.spell;
      const bead = inIt ? beadNow(ctx, inIt) : null;
      if (bead) {
        const card = el('div', 'ft-ready');
        card.append(el('b', '', `В бусине: «${bead.rec.n}»`), el('span', '', `${roman(bead.a.slot)} круг, ${leftWords(bead.a.left)}`), deedBtn('Выпустить', bead.open));
        top.append(card);
        return;
      }
      // атака оплачена: дальше — выбрать, чем бить; вторая кнопка «Использовать» тут только запутает
      if (done && actAfter(ctx, top, a, done)) return;
      const out = el('div', 'ft-note');
      // шаги умения одним узлом — с первого броска он переезжает в окно и живёт там
      // до конца
      const flow = ctx.useOn?.() ? el('div', 'ft-flow') : null;
      const host = flow || top;
      const face = tileOf(ctx, { kind: 'act', act: a });
      if (flow) {
        top.append(flow);
        ctx.useFlow?.(flow, { name: actN(a), tile: useHead(face, pw ? `act:${a.id}` : actRef(ctx, a)), steps: blowSteps(ctx, a) });
        useMark(flow, true);
        if (a.id === SURGE_ACT) ctx.useFlow?.(flow, { name: actN(a), tile: () => useHead({ ...tileOf(ctx, { kind: 'act', act: a }), gist: '' }, actRef(ctx, a))() });
      }
      if (a.id === SURGE_ACT) { surgeCard(ctx, host); return; }
      // «Укрощённая волна»: дело здесь одно, выбрать исход; потрачена — общая строка отказа ниже скажет, когда вернётся
      const tame = a.id === TAME_ACT && tameBtn(ctx);
      if (tame) { host.append(tame); return; }
      /** память шагов «попал или мимо» у дела с броском атаки */
      const blow = /** @type {any} */ ({ end: (/** @type {any} */ r1) => actDone(ctx, /** @type {HTMLElement} */ (flow), a, `${actN(a)}: готово.${actRollWords(ctx, r1)}`, r1, blow.cmd) });
      let swapOk = false;
      /** @param {any} c @param {(r: any) => void} [then] */
      const send = (c, then) => {
        if (!swapOk && concAsk(ctx, out, c, () => { swapOk = true; send(c, then); })) return;
        /** @param {any} r1 */
        const shown = (r1) => { if (!blowNext(ctx, flow, a, r1, blow)) blow.end(r1); };
        blow.cmd = c;
        // к броску умения в окне применили что-то из панели: бросок прошёл заново — итог в окне новый
        const r = ctx.play(then ? c : blowCmd(ctx, a, c), flow && !then ? (r2) => {
          ctx.redraw();
          if (r2.cancelled) { ctx.drawer.hide(); return; }
          if (inWin(flow)) shown(r2);
        } : undefined);
        if (r.no) {
          if (r.no.need) { askNeed(ctx, out, r.no, c, (c2) => send(c2, then)); return; }
          noLine(ctx, out, r.no, () => actSheet(ctx, a, undefined, undefined, me));
          return;
        }
        ctx.redraw();
        // Ярость дикой магии: всплеск случается вместе с ней, он и есть следующий шаг
        if (a.id === 'rage' && surgeWaits(ctx)) { surgeNext(ctx); return; }
        // эхо пришло: дальше им действуют на его листе
        if (a.id === 'manifest-echo' && r.out.uids?.[0]) { sumPick(ctx, r.out.uids[0], ''); ctx.go('summon'); return; }
        if (then) { then(r); return; }
        // бросок умения открыл окно применения: итог встаёт в нём же, карточка под окном не открывается заново
        if (flow && inWin(flow)) { shown(r); return; }
        const said = `${actN(a)}: готово.${actRollWords(ctx, r)}`;
        // оплачена атака — чем бить, выбирают своим окном: описание закрылось
        if (paidSheet(ctx, actN(a), said, (b) => actAfter(ctx, b, a, r))) return;
        actSheet(ctx, a, said, r, undefined, c);
      };
      // выпала строка таблицы с кнопкой (Палочка чудес: «Огненный шар») — сразу её кнопка, заряд уже потрачен
      const rolled = done ? tableNext(ctx, done) : [];
      if (rolled.length) {
        const line = tableLine(ctx, a, rolled);
        for (const b of line.slice(1)) b.dataset.more = '';
        top.append(...line);
        return;
      }
      // СРАБАТЫВАЕТ САМО (Алексей 2026-12-19): кнопки нет, только пометка, когда это случится
      if (def.cost === 'auto' || a.cost === 'auto') {
        const p = el('p', 'drawer-foot auto-note');
        p.append(autoMark(), ' ', autoWords(ctx, a));
        top.append(p);
        return;
      }
      // без сознания можно только то, что ядро разрешает и на нуле (Пылающее возрождение, Везунчик к спасброску от смерти)
      if (!done && ['zero', 'dead'].includes(askOf(ctx, { t: 'use', act: a.id }).no?.code) && coldLine(ctx, host)) return;
      if (def.check) { actChecks(ctx, host, a, a.check || def.check, send, out); return; }
      // «Засада» плута, следопыта и гоблина — то же общее действие другой ценой: бросок и то, что он даёт, общие
      const twin = basicActs(ctx.rules).find((/** @type {any} */ b) => b.twins?.includes(a.id));
      if (twin) { actChecks(ctx, host, a, { act: twin.id, skill: twin.rolls.skills, dc: twin.rolls.dc }, send, out); return; }
      // меняет само заклинание (метамагия, Перегрузка): кнопка здесь ничего бы не изменила — выбирается на заклинании
      if (onSpell(a.id, def)) {
        box.append(el('p', 'drawer-foot act-with', 'Отмечается на самом заклинании: откройте заклинание и включите это умение над кнопками «Наложить». Цена спишется вместе с заклинанием.'));
        return;
      }
      // ЧТО ПОТРАТИТСЯ (Алексей 2026-12-20): одна кнопка использования, справа знаки запаса (сколько осталось).
      // Тратиться нечему — знаков нет. Потраченный запас не гасим: нажатие покажет, что сделать (вернуть отдыхом).
      const costs = spendOf(ctx, a);
      const c = costs[0];
      const spendSay = c ? (c.r.left ? `запас «${c.r.n || actN(a)}», ${leftOf(c.r.left, c.r.max)}, уйдёт ${c.n}` : `запас «${c.r.n || actN(a)}» ${c.r.gain ? 'пуст' : 'потрачен'}`) : undefined;
      // метка: враг один на все метки, пока не сказали иначе («Отметить другого» в карточке стоящей метки)
      const foe = def.eff?.foe ? pickedFoe(ctx) : undefined;
      const opts = { ...(foe ? { foe: foe === OTHER ? 'new' : foe } : {}), ...(me ? { self: true } : {}) };
      const cmd = { t: 'use', act: a.id, ...(Object.keys(opts).length ? { opts } : {}) };
      const { need } = askOf(ctx, cmd);
      const go = () => {
        // облик — своим окном: описание закрывается, на его месте список; прочих существ так же спросит askNeed
        if (a.form && need?.field === 'creature') enterSheet(ctx, a, need.from); else send(cmd);
      };
      // приём уже применён, итог выше: второй раз тратить кость или ци отсюда незачем
      if (done && powerCard(ctx, a)) { host.append(out); return; }
      if (pw) { host.append(...pw.pay(host, cmd, face, go), out); return; }
      const ask = a.form && def.form?.from?.only?.length !== 1 ? 'Выбрать облик' : pickLabel(need, actN(a)) || grantLabel(ctx, def.grant);
      // сначала выбор — кнопка называет его; выбирать нечего — говорит, что полетит
      host.append(...(ask ? [useBtn(go, { label: ask, mark: spendMarkOf(ctx, a), spent: !!c && !c.r.left, say: spendSay })]
        : throwOrUse(ctx, () => blowCmd(ctx, a, cmd), go, { mark: () => spendMarkOf(ctx, a), spent: !!c && !c.r.left, say: spendSay })), out);
    },
  });
}

/**
 * Итог умения в окне применения: то же, что карточка показала бы после нажатия (что случилось, спасбросок
 * цели со Сл, выпавшая строка таблицы, оплаченные атаки), но в панели окна — карточка под окном не открывается заново.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {string} say @param {any} r ответ ядра @param {any} [cmd]
 */
function actDone(ctx, flow, a, say, r, cmd) {
  flow.replaceChildren(el('p', 'ft-note', say));
  tellTail(ctx, flow, r, cmd);
  useMark(flow, false);
  const sv = saveWords(ctx, a, r);
  if (sv) flow.append(el('p', 'drawer-foot act-save', sv));
  // «Выпало 7» само по себе ничего не говорит: рядом, что с этим числом делать (карточка с описанием осталась под окном)
  const def = ctx.rules.acts?.get?.(a.id)?.a;
  const rolls = /** @type {string[]} */ (r.out?.use?.rolls || []).map((id) => logOf(ctx, id)).filter(Boolean);
  const dice = rolls.filter((/** @type {any} */ e) => e.kind === 'die');
  const what = (dice.length && !def?.table) || sv ? noteLine(def?.note || a.note) : '';
  if (what) flow.append(el('p', 'drawer-foot act-what', what));
  const next = tableNext(ctx, r);
  if (next.length) {
    flow.append(...tableLine(ctx, a, next));
    return;
  }
  actAfter(ctx, flow, a, r);
}

/** Слова итога броска по виду. @type {Record<string, string>} */
const ROLL_KIND = { dmg: 'Урон', heal: 'Лечение', thp: 'Временные хиты', die: 'Выпало', attack: 'Атака' };

/**
 * Итог бросков умения словами: «Урон 9. Выпало 4.» (урон заклинания из вещи — как раньше).
 * @param {any} ctx @param {any} r
 */
export function actRollWords(ctx, r) {
  const ids = /** @type {string[]} */ (r.out?.use?.rolls || []);
  if (!ids.length) return rollsLine(ctx, r);
  /** @type {Record<string, number>} */
  const sum = {};
  for (const id of ids) {
    const e = logOf(ctx, id);
    if (!e) continue;
    const k = e.kind === 'attack' ? 'attack' : e.kind;
    if (!ROLL_KIND[k]) continue;
    sum[k] = (sum[k] || 0) + e.total;
  }
  // несколько атак одним нажатием (три щупальца): каждая со своим уроном, а не одной суммой
  const atks = r.out?.attacks;
  if (atks?.length > 1) {
    const dmg = ids.map((id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'dmg');
    const per = dmg.length % atks.length ? 0 : dmg.length / atks.length;
    const line = atks.map((/** @type {any} */ a, /** @type {number} */ i) => `${a.total}${a.crit ? ' (крит)' : ''}${per ? ` → урон ${dmg.slice(i * per, i * per + per).reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0)}` : ''}`).join('; ');
    delete sum.attack;
    delete sum.dmg;
    return ` Атаки: ${line}. Урон — только у попавших.` + Object.entries(sum).map(([k, v]) => ` ${ROLL_KIND[k]} ${v}.`).join('') + tableWords(ctx, r);
  }
  // два броска по одной таблице, из которых берут один («Контролируемый всплеск»): числа рядом, а не суммой
  const two = (r.out.use.rows || []).length > 1 ? ids.map((id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'die').map((/** @type {any} */ e) => e.total) : [];
  const parts = Object.entries(sum).map(([k, v]) => ` ${ROLL_KIND[k]} ${k === 'die' && two.length > 1 ? two.join(' и ') : v}.`);
  return parts.join('') + tableWords(ctx, r) + rollsLine(ctx, { out: { cast: r.out.cast, dmg: r.out.dmg } });
}

/**
 * Что выпало по таблице вещи или умения (table: [[от, до, что], …]): «Выпало 57: …».
 * @param {any} ctx @param {any} r
 */
export function tableWords(ctx, r) {
  const row = tableRow(ctx, r);
  return row ? ` По таблице: ${row[2]}.` : '';
}

/** Действия, которые открыли выпавшие строки таблицы (виды из листа): одна, а бросали дважды — две на выбор. @param {any} ctx @param {any} r @returns {any[]} */
function tableNext(ctx, r) {
  // сделанное впрок (эликсир) сразу не открываем: его плитка ждёт на «Бое»
  if (ctx.rules.acts?.get?.(r?.out?.use?.act)?.a?.eff?.rows === 'stock') return [];
  const one = tableRow(ctx, r)?.[3];
  const ids = r?.out?.use?.rows || (one ? [one] : []);
  return ids.map((/** @type {string} */ id) => (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === id)).filter(Boolean);
}

/**
 * Что выпало по таблице и кнопка этой строки; строк несколько (Контролируемый всплеск) — список на выбор.
 * @param {any} ctx @param {any} a умение с таблицей @param {any[]} next @returns {HTMLElement[]}
 */
function tableLine(ctx, a, next) {
  if (next.length === 1) {
    // заряд вещи уже потрачен — значка траты нет
    const paid = (a.pay || []).some((/** @type {any} */ p) => p.charges !== undefined) ? ' Заряд уже потрачен.' : '';
    return [el('p', 'drawer-foot', `Выпало: «${actN(next[0])}».${paid}`), useBtn(() => actSheet(ctx, next[0]), { label: `Открыть «${actN(next[0])}»` })];
  }
  const said = next.length === 2 ? `Выпало: «${actN(next[0])}» и «${actN(next[1])}». Выберите одно.` : 'На обеих костях одно и то же: выберите любую строку таблицы.';
  const wrap = el('div', 'ft-types');
  wrap.append(...next.map((x) => softBtn(actN(x), () => actSheet(ctx, x))));
  return [el('p', 'drawer-foot', said), wrap];
}

/** Выпавшая строка таблицы умения или вещи. @param {any} ctx @param {any} r @returns {any[]|null} */
function tableRow(ctx, r) {
  if (r?.out?.use?.rows?.length > 1) return null;
  const id = r?.out?.use?.act;
  const def = id ? ctx.rules.acts?.get?.(id)?.a : null;
  if (!def?.table) return null;
  const die = (r.out.use.rolls || []).map((/** @type {string} */ x) => logOf(ctx, x)).find((/** @type {any} */ e) => e?.kind === 'die');
  if (!die) return null;
  return def.table.find((/** @type {any[]} */ t) => die.total >= t[0] && die.total <= t[1]) || null;
}

/**
 * Спасбросок цели словами со Сл: «Цель бросает спасбросок Мудрости, Сл 14». После броска урона — сколько при провале и при успехе,
 * и что ещё с провалившей (save.fail). Урон — из ответа ядра done или числом o.dmg (урон части удара).
 * @param {any} ctx @param {any} a вид умения из листа (save: {ab, dc, half, fail, ok}) @param {any} [done]
 * @param {{dmg?: number, who?: string}} [o] who — кто бросает: «Остальные в 10 футах от цели» (о них во множественном числе)
 */
export function saveWords(ctx, a, done, o = {}) {
  // спасбросок делает сам герой (тёмный дар: «выпала 1»)
  const own = a.trial;
  if (own) {
    const t = done?.out?.trial;
    if (!t) return `Ваш спасбросок ${AB_SAVE[/** @type {keyof typeof AB_SAVE} */ (own.ab)]}, Сл ${own.dc}.`;
    return !t.ok ? 'Спасбросок провален.' : ctx.rules.acts.get(a.id)?.a?.trial?.end ? 'Спасбросок удался: всё прошло.' : 'Спасбросок удался: ничего не случилось.';
  }
  const s = a.save;
  if (!s) return '';
  const abs = /** @type {string[]} */ ([]).concat(s.ab || []);
  const ab = abs.length > 2 ? 'той характеристикой, которой колдует' : abs.map((x) => AB_SAVE[/** @type {keyof typeof AB_SAVE} */ (x)] || x).join(' или ');
  const dc = s.dc ?? done?.out?.use?.save?.dc;
  const W = o.who ? { who: `${o.who} бросают`, bad: 'Провалили', ok: 'спаслись' } : { who: 'Цель бросает', bad: 'Провалила', ok: 'спаслась' };
  const Ok = W.ok[0].toUpperCase() + W.ok.slice(1);
  const head = `${W.who} спасбросок ${ab}${dc != null ? `, Сл ${dc}` : ', Сл считается в момент действия'}.`;
  const dmg = o.dmg ?? [...(done?.out?.use?.rolls || []), ...(done?.out?.cast?.rolls || [])].map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'dmg' && !e.me).reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0);
  // full — урон проходит и при успехе, спасбросок решает только остальное (Дрожащая ладонь: провал — 0 хитов)
  const bad = s.fail || condFail(ctx.rules.acts.get(a.id)?.a);
  const fail = bad ? ` ${W.bad} — ${bad}.` : '';
  const ok = s.ok ? ` ${Ok} — ${s.ok}.` : '';
  if (!dmg) return head + (s.half ? ' При успехе урон вдвое меньше.' : '') + fail + ok + ' Назовите Сл мастеру.';
  // both — провал добавляет к урону, а не заменяет его (Раскалённый металл)
  if (s.full && bad && (s.both || !s.fail)) return `${head} ${W.bad} — ${dmg} урона и ${bad}. ${Ok} — ${s.ok || `${dmg} урона`}.`;
  if (s.full) return s.fail ? `${head}${fail} ${Ok} — ${dmg} урона.` : `${head} Урон ${dmg} проходит в любом случае, спасбросок решает остальное.`;
  return `${head} ${W.bad} — ${dmg} урона${bad ? ` и ${bad}` : ''}, ${W.ok} — ${s.ok || (s.half ? Math.floor(dmg / 2) : 0)}.`;
}

/** Состояние словом о цели: «отравлена». @type {Record<string, string>} */
const COND_FAIL = { blinded: 'ослеплена', charmed: 'очарована', deafened: 'оглохла', frightened: 'испугана', grappled: 'схвачена', incapacitated: 'недееспособна', paralyzed: 'парализована', petrified: 'окаменела', poisoned: 'отравлена', prone: 'падает ничком', restrained: 'опутана', stunned: 'ошеломлена', unconscious: 'без сознания', exhaustion: 'степень истощения' };

/** На сколько состояние, если не до его снятия. @type {Record<string, string>} */
const COND_FOR = { 'next-turn-end': ' до конца вашего следующего хода', '1 round': ' до начала вашего следующего хода', '1 min': ' на минуту', '1 h': ' на час' };

/** Что с провалившим, по состояниям умения («Холмовой удар»: падает ничком); пометка умения уже говорит о провале — молчим. @param {any} def */
function condFail(def) {
  if (!def?.cond?.length || /провал|спасается/i.test(def.note || '')) return '';
  const l = def.cond.map((/** @type {any} */ c) => COND_FAIL[c.id] && COND_FAIL[c.id] + (COND_FOR[c.dur] || '')).filter(Boolean);
  return l.join(' и ');
}

/** Что с провалившим спасбросок заклинания, кроме урона: слова записи или её состояния. @param {any} ctx @param {any} rec */
const failWords = (ctx, rec) => textsOf(ctx.rules).after(rec.id)?.fail || (rec.cond || []).map((/** @type {any} */ c) => COND_FAIL[c.id]).filter(Boolean).join(' и ');

/**
 * Спасбросок заклинания словами после броска (ОЩ-15): Сл, урон при провале и успехе и вторая половина заклинания — помеха,
 * толчок, отравление (texts/ru/spells/after.js; одно состояние называется по cond). Раньше лист говорил только урон.
 * @param {any} rec запись заклинания @param {any} a строка атаки или заклинание листа: dc, half @param {number} dmg брошенный урон
 * @param {string} [who]
 */
export function spellSave(ctx, rec, a, dmg, who) {
  if (!rec?.save || a?.dc == null) return '';
  const t = textsOf(ctx.rules).after(rec.id);
  return saveWords(ctx, { save: { ...rec.save, dc: a.dc, half: rec.save.half || a.half, fail: failWords(ctx, rec) || undefined, ok: t?.ok, both: true } }, undefined, { dmg, who });
}

/** Кто бросает спасбросок от области вокруг цели удара: other — цель уже получила своё. @param {any} area @param {boolean} other */
const aroundWho = (area, other) => `${other ? 'Остальные' : 'Цель и все'} в ${area?.size || 5} футах от ${other ? 'цели' : 'неё'}`;

/**
 * После нажатия: атаки, которые умение оплатило (Шквал ударов, Ответный удар), — сразу кнопками здесь же.
 * @param {any} ctx @param {HTMLElement} box @param {any} a @param {any} r @returns {boolean} показаны ли атаки
 */
function actAfter(ctx, box, a, r) {
  // вне боя цену хода не считают (ядро оплату атак не ведёт): кнопки всё равно здесь, по тому, какими атаками можно
  const def = ctx.rules.acts?.get?.(a.id)?.a;
  // в ту же цену атака умением (вход в облик Лучника и первый выстрел): её карточка здесь же
  const then = r.out?.then ? (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.kind === 'act' && x.act === r.out.then) : null;
  if (then) {
    box.append(el('p', 'drawer-foot', 'Атака этим же действием уже оплачена:'));
    const list = el('div', 'tk-list act-atks');
    list.dataset.more = '';
    list.append(atkCard(ctx, then));
    box.append(list);
    return true;
  }
  const g = r.out?.grant || (!ctx.hero.state?.turn && def?.grant);
  const paid = !!g && grantAtks(ctx, box, g);
  return nextTiles(ctx, box, withActs(ctx, a), 'Вместе с этим можно') || paid;
}

/**
 * Окно «чем бить»: умение или заклинание уже применено, описание закрылось, на его месте оплаченные атаки
 * (Алексей 2026-12-23: описание не разрастается, выбор — своим окном). Выбирать нечего — false, окна нет.
 * @param {any} ctx @param {string} title @param {string} note что сделано @param {(box: HTMLElement) => boolean} fill
 */
function paidSheet(ctx, title, note, fill) {
  if (!fill(el('div', ''))) return false;
  ctx.drawer.show({ title, body: (/** @type {HTMLElement} */ box) => { box.append(el('p', 'ft-note', note)); fill(box); } });
  return true;
}

/**
 * Атаки, уже оплаченные умением или заклинанием-ударом (Громовой клинок), — кнопками: чем бить.
 * @param {any} ctx @param {HTMLElement} box @param {{n:number, only:string}} g @returns {boolean} показаны ли атаки
 */
function grantAtks(ctx, box, g) {
  const fit = grantRows(ctx, g);
  if (!fit.length) return false;
  const n = ctx.hero.state?.turn?.used?.grant?.n ?? g.n;
  box.append(el('p', 'drawer-foot', n > 1 ? `Оплачено атак: ${n}. Выберите, чем бить:` : 'Атака оплачена. Выберите, чем бить:'));
  const list = el('div', 'tk-list act-atks');
  list.dataset.more = '';
  // «Быстрый бросок» оплатил бросок: вблизи этой атакой не бьют, выбирать нечего
  for (const x of fit) list.append(g.only === 'thrown' ? atkFrom(ctx, x, { throw: true }) : /^melee/.test(g.only) ? atkFrom(ctx, x, { melee: true }) : atkCard(ctx, x));
  box.append(list);
  // вместо удара (Исцеляющая рука в Шквале): уже оплачено, своей цены нет
  const swap = (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.flow && ctx.rules.acts.get(a.id)?.a?.within?.take !== undefined).map((/** @type {any} */ a) => ({ kind: 'act', id: a.id }));
  if (swap.length) { box.append(el('p', 'drawer-foot', 'Или вместо одного из ударов:')); offerTiles(ctx, box, swap); }
  return true;
}

/**
 * Кнопки проверок умения (check: {skill: [навыки], vs?: [навыки цели], adv?: true}). Нажатие тратит цену умения и бросает
 * проверку через лоток. Состязание: после броска — «Победил» (эффект остаётся) или «Не вышло» (эффект снимается, цена потрачена).
 * @param {any} ctx @param {HTMLElement} box @param {any} a @param {any} spec @param {(c: any, then?: (r: any) => void) => void} send @param {HTMLElement} out
 */
function actChecks(ctx, box, a, spec, send, out) {
  const vs = /** @type {string[]} */ ([]).concat(spec.vs || []);
  if (vs.length) box.append(el('p', 'drawer-foot', `Против проверки цели: ${vs.map((id) => skillName(id)).join(' или ')}. Мастер бросает за неё.`));
  if (spec.adv) box.append(el('p', 'drawer-foot', 'Проверка идёт с преимуществом.'));
  // это общее действие другой ценой («Засада» плута, «Поиск» Наблюдательного): слова и метка броска его же
  const deed = spec.act ? basicAct(ctx.rules, spec.act) : undefined;
  if (deed?.text?.s || spec.dc) box.append(el('p', 'drawer-foot', deed?.text?.s || `Нужно ${spec.dc} или больше.`));
  const list = el('div', 'rolls ft-brolls act-rolls');
  const foot = el('div', 'rr-box');
  const sk = formNow(ctx) && ctx.sheet.form?.skills ? ctx.sheet.form.skills : ctx.sheet.skills;
  for (const id of /** @type {string[]} */ ([]).concat(spec.skill)) {
    // проверка характеристики без навыка (Интеллект Сл 15): число — из проверок листа
    const isAb = /** @type {readonly string[]} */ (ABILITIES).includes(id);
    const k = isAb ? { v: (formNow(ctx) && ctx.sheet.form?.checks?.[id]) ?? ctx.sheet.checks?.[id] ?? 0, prof: 0 } : sk?.[id] || { v: 0, prof: 0 };
    const { b, out: res } = rollRow(skillName(id), signed(k.v || 0), () => {
      out.replaceChildren();
      // кость умения (приём «Засада»: кость превосходства к Скрытности) прибавляется к итогу проверки
      let die = 0;
      /** @param {any} r */
      const shown = (r) => {
        const ev = logOf(ctx, r.out?.roll);
        if (!ev) return;
        const total = ev.total + die;
        res.replaceChildren(el('b', 'roll-total', String(total)));
        b.classList.add('is-rolled');
        for (const x of list.querySelectorAll('button')) if (x !== b) /** @type {HTMLButtonElement} */ (x).disabled = true;
        rerollOffer(ctx, foot, ev.id, 'fail-check');
        const plus = die ? ` (проверка ${ev.total} и кость ${die})` : '';
        // окно применения: состязание ждёт ответа мастера, иначе проверка и есть конец применения
        const fl = /** @type {HTMLElement|null} */ (out.closest('.ft-flow'));
        if (fl) useMark(fl, vs.length > 0);
        if (vs.length) contestAsk(ctx, out, a, total, plus);
        else if (deed?.rolls.eff) out.textContent = `${rollMeaning(ev, [])}.`;
        else if (deed?.text?.after) out.textContent = deed.text.after;
        else if (spec.dc) out.textContent = total >= spec.dc ? `Успех: ${total}${plus}, нужно было ${spec.dc}.` : `Провал: ${total}${plus}, нужно было ${spec.dc}.`;
        else out.textContent = `Назовите итог мастеру: ${total}${plus}.`;
      };
      send({ t: 'use', act: a.id }, (r0) => {
        die = (r0.out?.use?.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'die').reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0);
        /** @type {any} */
        const adv = spec.adv ? Math.max(1, ctx.adv || 0) : ctx.adv;
        const cmd = { t: 'roll.check', ...(isAb ? { ab: id } : { ab: /** @type {any} */ (SKILLS)[id]?.ab, skill: id }), ...(deed ? basicRoll(deed) : {}), ...(adv ? { adv } : {}) };
        const r = ctx.play(cmd, (r2) => shown(r2));
        ctx.redraw();
        if (!r.no) shown(r); else noLine(ctx, out, r.no, () => actSheet(ctx, a));
      });
    }, { prof: k.prof || 0 });
    b.dataset.skill = id;
    list.append(b);
  }
  box.append(list, foot);
  // кость без проверки (кость приёма к инициативе): та же цена, только кость
  if (ctx.rules.acts?.get?.(a.id)?.a?.roll) {
    const only = softBtn('Только бросить кость', () => send({ t: 'use', act: a.id }));
    box.append(only);
  }
  box.append(out);
}

/** Имя навыка или проверки характеристики («Проверка Интеллекта»). @param {string} id */
const skillName = (id) => /** @type {any} */ (SKILLS)[id]?.n || (AB_CHECK[/** @type {keyof typeof AB_CHECK} */ (id)] ? `Проверка ${AB_CHECK[/** @type {keyof typeof AB_CHECK} */ (id)]}` : id);
/** Характеристика в родительном падеже — то же, что у спасбросков. */
const AB_CHECK = AB_SAVE;

/**
 * Состязание: мастер сравнил итоги. «Победил» — эффект умения остаётся; «Не вышло» — эффект снимается.
 * @param {any} ctx @param {HTMLElement} out @param {any} a @param {number} total @param {string} [plus]
 */
function contestAsk(ctx, out, a, total, plus = '') {
  out.replaceChildren(el('span', '', `Ваш итог ${total}${plus}. Мастер сравнит с проверкой цели. Кто выше?`));
  const row = el('div', 'ft-types');
  // ответ получен: в окне применения это конец применения (внизу встаёт «Готово»)
  const end = () => { const fl = /** @type {HTMLElement|null} */ (out.closest('.ft-flow')); if (fl) useMark(fl, false); };
  // в окне применения эти ответы стоят внизу окна, как кнопки любого шага
  const win = softBtn('Победил', () => { out.replaceChildren(el('span', '', 'Победа: умение действует.')); end(); });
  const lose = softBtn('Не вышло', () => {
    const on = (ctx.hero.state?.act || []).find((/** @type {any} */ x) => x.id === a.id);
    if (on) { ctx.play({ t: 'act.end', id: a.id }); ctx.redraw(); }
    out.replaceChildren(el('span', '', 'Не вышло: умение не подействовало, цена потрачена.'));
    end();
  });
  row.append(win, lose);
  out.append(row);
}

/** Шторка заклинания из вещи: из какой вещи, цена, Сл, текст заклинания, кнопки наложения. @param {any} ctx @param {any} a @param {string} [note] @param {boolean} [me] */
function itemSpellSheet(ctx, a, note, me) {
  const rec = ctx.rules.spells.get(a.spell);
  const f = itemSpellFacts(ctx, a);
  ctx.drawer.push({
    title: a.n, sub: [a.src?.n, f.time].filter(Boolean).join(' · '),
    marks: marksOf(ctx, { kind: 'act', act: a }),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      const sv = f.dc ? `${f.dc} (вещи)` : rec.save ? 'Сл ваша' : '';
      const ch = ctx.sheet.charges?.[a.item];
      const facts = factBox([['Из вещи', a.src?.n], ['Цена', spellCost(ctx, a)], ['Заряды', ch ? leftOf(ch.left, ch.max) : ''], ['Спасбросок', sv], ['Атака', a.hit !== undefined ? `+${a.hit} (вещи)` : ''],
        ['Дальность', f.range], ['Длительность', f.dur]]);
      // условие вещи первым: под «Читать целиком» уходит книжный текст, а не то, когда заклинание сработает
      if (f.own) say(box, f.own);
      box.append(facts);
      for (const n of f.notes) if (n !== f.own) say(box, n);
      if (f.text) sayMarked(box, f.text);
      if (!note) remind(ctx, box, 'cast', ofSpell(rec));
      const out = el('div', 'ft-note');
      // бросок заклинания вещи переносит шаги в окно, итог встаёт там же
      const flow = ctx.useOn?.() ? el('div', 'ft-flow') : null;
      if (flow) {
        flow.append(out);
        actsOf(box).append(flow);
        ctx.useFlow?.(flow, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), 'spell:' + rec.id), steps: blowSteps(ctx, a) });
        useMark(flow, true);
      } else actsOf(box).append(out);
      if (!note && coldLine(ctx, out)) return;
      const blow = /** @type {any} */ ({ end: () => {} });
      castFlow(ctx, a, out, (r) => {
        ctx.redraw();
        if (blowNext(ctx, flow, a, r, blow)) return;
        if (flow && inWin(flow)) {
          flow.replaceChildren(el('p', 'ft-note', castWords(ctx, a, r)));
          useMark(flow, false);
          return;
        }
        itemSpellSheet(ctx, a, castWords(ctx, a, r), me);
      }, undefined, me);
    },
  });
}

// ——— общие действия боя ———

/** Подготовленное действие героя (запись «Подготовка») или null. @param {any} ctx */
function readyNow(ctx) {
  return (ctx.hero.state?.act || []).find((/** @type {any} */ a) => a.id === 'ready' && a.src === 'basic') || null;
}

/** Переход «Общие действия» (значок бега: мечи — знак начала боя): все общие действия боя в одной шторке. @param {any} ctx */
function actsBtn(ctx) {
  const rd = readyNow(ctx);
  const b = footBtn('ft-basic', lineIcon('act-dash'), 'Общие действия', () => basicSheet(ctx), rd ? 'Подготовлено' : '');
  // подготовленное ждёт: кнопка горит материалом подготовки до вашего хода
  if (rd) { b.setAttribute('aria-label', `Общие действия. Подготовлено: ${rd.opts?.when || ''}`); b.classList.add('is-lv'); pane(b, 'ready'); }
  if (!costOpen(ctx, 'action') && !costOpen(ctx, 'reaction')) b.classList.add('is-spent');
  return b;
}

/** Группы общих действий по смыслу — чего хочется (Алексей 2026-12-14, вариант В); цена хода — цветом рамки плитки.
 * Реакции наверху, когда ход чужой. Плитки по две в ряд; две группы по одной плитке стоят рядом. */
const BASIC_MEANING = [
  { k: 'guard', n: 'Защититься', ids: ['dodge', 'cover-half', 'cover-three'] },
  { k: 'move', n: 'Двигаться', ids: ['dash', 'disengage'] },
  { k: 'wait', n: 'Ждать', ids: ['ready'] },
  { k: 'reaction', n: 'Реакцией', ids: ['opportunity'] },
  { k: 'wrestle', n: 'Бороться', ids: ['grapple', 'shove', 'escape'] },
  { k: 'aid', n: 'Помочь', ids: ['help', 'stabilize'] },
  { k: 'item', n: 'Предмет', ids: ['use-object'] },
  { k: 'talk', n: 'Говорить', ids: ['influence'] },
  { k: 'look', n: 'Спрятаться и искать', ids: ['hide', 'search'] },
];
/** За столом, где есть «Изучение» и «Влияние», «Засада» встаёт четвёртой к защите: иначе шторка на маленьком телефоне просит прокрутки. */
const BASIC_MEANING_MORE = BASIC_MEANING.map((g) => (g.k === 'guard' ? { ...g, ids: [...g.ids, 'hide'] } : g.k === 'look' ? { ...g, n: 'Искать и изучать', ids: ['search', 'study'] } : g));
/** Цена плитки: цвет края. @type {Record<string,string>} */
const BASIC_COST = { grapple: 'attack', shove: 'attack', 'cover-half': 'free', 'cover-three': 'free', opportunity: 'reaction' };
/** Слова цены в описании. @type {Record<string,string>} */
const BASIC_COST_WORDS = { action: 'действие', attack: 'вместо одной атаки действия «Атака»', free: 'ничего не тратит', reaction: 'реакция' };

/** Что сделать по подготовке словами. @type {Record<string,string>} */
const READY_WHAT = { attack: 'Атака', spell: 'Заклинание', move: 'Перемещение', other: 'Другое' };

/**
 * Шторка «Общие действия»: все общие действия боя плитками, без прокрутки. Нажатие на плитку открывает,
 * что это, и кнопку «Сделать» на месте плиток («‹ Все действия» — назад). Провоцированная атака — выбор
 * рукопашной атаки, подготовка — условие и что сделать. Подготовленное, которое ждёт условия, — первым.
 * @param {any} ctx @param {string} [note] @param {string} [open] раскрытое действие
 */
export function basicSheet(ctx, note, open) {
  const ts = turnState(ctx);
  const theirs = !!ts && !ts.me;
  const a0 = open ? basicAct(ctx.rules, open) : null;
  if (a0) {
    // страница описания ложится поверх плиток: «Назад» шторки возвращает к ним (drawer.push)
    ctx.drawer.push({
      title: a0.n, sub: BASIC_COST_WORDS[BASIC_COST[a0.id] || 'action'],
      body: (box) => {
        const wrap = el('div', 'ft-acts is-detail');
        wrap.append(basicRow(ctx, a0, true, actsOf(box)));
        box.append(wrap);
      },
    });
    return;
  }
  let groups = basicAct(ctx.rules, 'study') ? BASIC_MEANING_MORE : BASIC_MEANING;
  if (theirs) groups = [...groups.filter((g) => g.k === 'reaction'), ...groups.filter((g) => g.k !== 'reaction')];
  const grappled = (ctx.sheet.cond || []).includes('grappled');
  ctx.drawer.show({
    title: 'Общие действия',
    sub: theirs ? 'сейчас чужой ход: реакции наверху' : '',
    body: (box) => {
      const wrap = el('div', 'ft-acts');
      wrap.append(costLegend());
      if (note) wrap.append(el('p', 'ft-note', note));
      basicNotes(ctx, wrap);
      const grid = el('div', 'ft-bgroups');
      for (const g of groups) {
        // «Влияние» и «Изучение» есть не за каждым столом (rules/table.js, basic)
        const ids = g.ids.filter((id) => basicAct(ctx.rules, id) && (id !== 'escape' || grappled));
        if (!ids.length) continue;
        const sec = el('div', 'ft-bgroup');
        sec.dataset.group = g.k;
        if (ids.length === 1) sec.classList.add('is-one');
        const h = partHead(g.n, { s: true });
        const tiles = el('div', 'ft-btiles');
        for (const id of ids) {
          tiles.append(basicTile(ctx, basicAct(ctx.rules, id)));
        }
        sec.append(h, tiles);
        grid.append(sec);
      }
      wrap.append(grid);
      box.append(wrap);
      settle(grid);
    },
  });
}

/** Над общими действиями, в окне и на листе компьютера: подготовленное, внезапность, напоминания. @param {any} ctx @param {HTMLElement} wrap */
export function basicNotes(ctx, wrap) {
  const ts = turnState(ctx), rd = readyNow(ctx);
  if (rd) wrap.append(readyCard(ctx, rd));
  // первый ход, и ещё ничего не сделано: мастер может сказать о внезапности (PHB гл. 9)
  if (ts?.me && surpOpen(ctx.hero.state.turn)) wrap.append(softBtn('Меня застали врасплох', () => surprised(ctx)));
  remind(ctx, wrap, 'act');
  if (!ts?.me) { remind(ctx, wrap, 'ally', undefined, { pre: 'если ранили союзника, ' }); remind(ctx, wrap, 'other'); }
}

/** Строка-подсказка: какая рамка что тратит. */
function costLegend() {
  const row = el('div', 'ft-legend');
  for (const [k, n] of [['action', 'действие'], ['reaction', 'реакция'], ['free', 'бесплатно']]) {
    const s = el('span', 'ft-legend-i');
    s.dataset.cost = k;
    s.textContent = n;
    // нажатие — правило: что такое действие и реакция (справка)
    const rule = k === 'action' ? 'action' : k === 'reaction' ? 'reaction' : '';
    if (rule) linkDesc(s, 'rule:' + rule);
    row.append(s);
  }
  return row;
}

/** Все общие действия подряд, в порядке смысла: для места, где они лежат открытыми (desk-open.js). @param {any} ctx */
export function basicTiles(ctx) {
  const held = (ctx.sheet.cond || []).includes('grappled');
  const groups = basicAct(ctx.rules, 'study') ? BASIC_MEANING_MORE : BASIC_MEANING;
  return groups.flatMap((g) => g.ids).filter((id) => basicAct(ctx.rules, id) && (id !== 'escape' || held)).map((id) => basicTile(ctx, basicAct(ctx.rules, id)));
}

/** Плитка общего действия (kit.js, одна на «Бой», «Призванные» и «Класс доспеха»); нажатие — описание. @param {any} ctx @param {any} a */
function basicTile(ctx, a) {
  const cost = BASIC_COST[a.id] || 'action';
  const c = cost === 'attack' ? 'action' : cost;
  return actTile(a, () => basicSheet(ctx, undefined, a.id), { cost, spent: (c === 'action' || c === 'reaction') && !costOpen(ctx, c), live: basicLive(ctx, a.id) });
}

/** Раскрытое действие: описание и кнопка. @param {any} ctx @param {any} a @param {boolean} on */
function basicRow(ctx, a, on, acts) {
  const card = el('div', 'ft-bact');
  card.dataset.basic = a.id;
  card.dataset.cost = BASIC_COST[a.id] || 'action';
  const body = el('div', 'ft-bact-b');
  const full = textsOf(ctx.rules).basic(a.id) || a.note || '';
  // длинный текст с кнопками бросков под ним: сначала суть, остальное за «Читать целиком» (как у вещи в сумке)
  if (a.rolls && a.text?.s && full.length > TEXT_ROOM) {
    const text = el('div', 'bg-text');
    say(text, a.text.s);
    text.append(moreBtn(() => { text.replaceChildren(); say(text, full); }, { cls: 'bg-text-more' }));
    body.append(text);
  } else say(body, full);
  if (a.id === 'dash' || a.id === 'hide') remind(ctx, body, a.id);
  // помогают тем, чем владеют сами: напомнить, чем именно
  if (a.mine === 'prof') ownSkills(ctx, body);
  // цель защищается сама, своего броска нет: сложность видна до нажатия
  if (grabs(a) && !a.rolls) body.append(el('p', 'drawer-foot act-save', saveWords(ctx, { id: a.id, save: grabSave(ctx.sheet, a.id) })));
  const out = el('div', 'ft-note');
  if (a.id === 'opportunity') oppBody(ctx, body, out);
  else if (a.id === 'ready') readyBody(ctx, body, out);
  else if (a.rolls) basicRolls(ctx, a, body, out);
  else {
    const send = basicSend(ctx, a, out);
    // что сделает кнопка, сказано описанием прямо над ней (ОК-32)
    acts.append(useBtn(() => send({ t: 'use', act: a.id })));
    // предмет выбирается в сумке: зелья, свитки и вещи с кнопкой тратят свою цену сами
    if (a.id === 'use-object') {
      body.append(softBtn('Открыть сумку', () => { ctx.drawer.hide(); ctx.go('bag'); }));
    }
  }
  body.append(out);
  if (on) card.classList.add('is-open');
  card.append(body);
  return card;
}

/** Захват и толчок. @param {any} a */
const grabs = (a) => a.hook === 'contest';

/** Отправить общее действие: спросить недостающее, сказать отказ на месте, итог — строкой над плитками. @param {any} ctx @param {any} a @param {HTMLElement} out */
function basicSend(ctx, a, out) {
  const send = (/** @type {any} */ c) => {
    const r = ctx.play(c);
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
      noLine(ctx, out, r.no, () => basicSheet(ctx, undefined, a.id));
      return;
    }
    ctx.redraw();
    basicSheet(ctx, basicDone(ctx, a, r));
  };
  return send;
}

/** Навыки и инструменты, которыми герой владеет, одной строкой. @param {any} ctx @param {HTMLElement} body */
function ownSkills(ctx, body) {
  const list = [...Object.entries(ctx.sheet.skills || {}).filter(([, k]) => /** @type {any} */ (k).prof >= 1).map(([id]) => skillName(id)),
    ...(ctx.sheet.prof?.tools || []).map((/** @type {string} */ id) => ctx.rules.items.get(id)?.n || '').filter(Boolean)];
  if (list.length) body.append(el('p', 'drawer-foot', `Вы владеете: ${list.join(', ')}.`));
}

/**
 * Кнопки бросков прямо в описании: «Восприятие +5», «Анализ +3». Нажатие тратит цену действия и бросает
 * через лоток (захват, толчок, высвобождение бросает само ядро). Итог — в строке кнопки, под ним — что дальше.
 * @param {any} ctx @param {any} a @param {HTMLElement} body @param {HTMLElement} out
 */
function basicRolls(ctx, a, body, out) {
  const spec = a.rolls;
  const list = el('div', 'rolls ft-brolls');
  const foot = el('div', 'rr-box');
  const sk = formNow(ctx) && ctx.sheet.form?.skills ? ctx.sheet.form.skills : ctx.sheet.skills;
  for (const id of spec.skills) {
    const k = sk?.[id] || { v: 0, prof: 0 };
    const { b, out: res } = rollRow(skillName(id), signed(k.v || 0), () => {
      out.replaceChildren();
      /** @param {any} r */
      const shown = (r) => {
        if (r.no) {
          if (r.no.need) { askNeed(ctx, out, r.no, cmd, (c2) => { const r2 = ctx.play(c2); if (!r2.no) { ctx.redraw(); shown(r2); } else noLine(ctx, out, r2.no, () => basicSheet(ctx, undefined, a.id)); }); return; }
          noLine(ctx, out, r.no, () => basicSheet(ctx, undefined, a.id));
          return;
        }
        const ev = (r.events || []).find((/** @type {any} */ e) => e.t === 'roll');
        if (!ev) return;
        res.replaceChildren(el('b', 'roll-total', String(ev.total)));
        b.classList.add('is-rolled');
        // вырвались ли, решает мастер: «Да» снимает состояние тут же, иначе скорость так и останется 0
        if (a.id === 'escape' && r.out.escape && r.out.escape.won === undefined) {
          fixLine(out, rollAfter(ctx, a, r, ev), 'Вырвались: снять «Схваченный»', () => { ctx.play({ t: 'cond.off', id: 'grappled' }); ctx.redraw(); ctx.drawer.hide(); });
          moreMark(/** @type {HTMLElement} */ (out.firstElementChild), 'вырвались ли, говорит мастер');
        } else out.textContent = rollAfter(ctx, a, r, ev);
        rerollOffer(ctx, foot, ev.id, 'fail-check');
      };
      // захват, толчок и высвобождение бросает ядро в самом действии; остальное — цена действия, потом проверка
      /** @type {any} */
      let cmd = { t: 'use', act: a.id, ...(a.id === 'escape' ? { opts: { skill: id } } : {}) };
      if (a.hook) {
        const r = ctx.play(cmd);
        if (!r.no) ctx.redraw();
        shown(r);
        return;
      }
      const used = ctx.play(cmd);
      if (used.no) { shown(used); return; }
      // метка дела: по ней окно броска рисует само действие (засада, первая помощь)
      cmd = { t: 'roll.check', ab: /** @type {any} */ (SKILLS)[id]?.ab, skill: id, ...basicRoll(a), ...(ctx.adv ? { adv: ctx.adv } : {}) };
      const r = ctx.play(cmd, (r2) => shown(r2));
      ctx.redraw();
      shown(r);
    }, { prof: k.prof || 0 });
    b.dataset.skill = id;
    list.append(b);
  }
  body.append(list, foot);
}

/** Что дальше после броска действия. @param {any} ctx @param {any} a @param {any} r @param {any} ev */
function rollAfter(ctx, a, r, ev) {
  if (a.hook) return basicDone(ctx, a, r);
  if (a.text?.after) return a.text.after;
  if (a.rolls.eff) return `${rollMeaning(ev, r.events || [])}.`;
  if (a.id === 'stabilize') return ev.total >= 10 ? 'Успех: существо стабилизировано, больше не бросает спасброски от смерти.' : 'Меньше 10: не вышло. Можно попробовать снова следующим действием.';
  if (a.id === 'hide') return 'Назовите итог мастеру: он сравнит с пассивным Восприятием врагов.';
  return 'Назовите итог мастеру: он скажет, что вы нашли.';
}

/** Что вышло после «Сделать». @param {any} ctx @param {any} a @param {any} r */
function basicDone(ctx, a, r) {
  const esc = r.out.escape;
  const ct = r.out.contest;
  if (ct) {
    const what = ct.kind === 'grapple' ? 'Захват' : 'Толчок';
    if (ct.save) return `${what}. ${saveWords(ctx, { id: a.id, save: ct.save })}`;
    return `${what}: Атлетика ${ct.total}.${ct.won === true ? (ct.kind === 'grapple' ? ' Цель схвачена: её скорость 0, пока держите.' : ct.how === 'prone' ? ' Цель сбита с ног.' : ' Цель отлетела на 5 футов.') : ct.won === false ? ' Не вышло.' : ' Цель бросает Атлетику или Акробатику: у вас больше — вышло, ничья — нет.'}`;
  }
  if (esc) return `Высвободиться: выпало ${esc.total}.${esc.won === true ? ' Вы свободны.' : esc.won === false ? ' Захват держится.' : ` ${esc.n || ''}`}`;
  return `${a.n}: готово.`;
}

/** Атаки, которыми можно ударить реакцией: рукопашные (провоцированная) или любые оружием (подготовленная). @param {any} ctx @param {boolean} melee */
function reactAttacks(ctx, melee) {
  const form = formNow(ctx) ? ctx.sheet.form?.attacks || [] : null;
  const list = form || ctx.sheet.attacks || [];
  return list.filter((/** @type {any} */ a) => a.kind !== 'spell' && (!melee || a.range === 'melee') && held(ctx, a));
}

/** Провоцированная атака: чем ударить, подсказки черт. @param {any} ctx @param {HTMLElement} body @param {HTMLElement} out */
function oppBody(ctx, body, out) {
  remind(ctx, body, 'opp');
  remind(ctx, body, 'opp-hit', undefined, { pre: 'если попали, ' });
  const list = reactAttacks(ctx, true);
  if (!list.length) { body.append(el('p', 'drawer-foot', 'Рукопашной атаки нет: возьмите оружие ближнего боя на «Экипировке» или бейте без оружия.')); return; }
  // без рук (облик зверя) схватить нельзя, толкнуть можно: чего тело не может, того и не предлагаем
  const grab = ctx.rules.play?.grapple?.opp ? ['grapple', 'shove'].filter((id) => !bodyBasic(ctx.sheet.body, id, ctx.rules)) : [];
  const GRAB = /** @type {Record<string, string>} */ ({ grapple: 'схватить', shove: 'толкнуть' }), words = grab.map((id) => GRAB[id]).join(' или ');
  body.append(el('p', 'drawer-foot', grab.length > 1 ? `Ударить, ${words}?` : words ? `Ударить или ${words}?` : 'Чем ударить?'));
  const row = el('div', 'ft-types');
  for (const a of list) {
    const b = softBtn(a.kind === 'unarmed' ? 'Без оружия' : a.n || a.with, () => atkSheet(ctx, a, { opp: true }));
    b.dataset.atk = a.uid || a.with;
    row.append(b);
  }
  // удар без оружия вместо урона хватает или толкает: за этим столом и реакцией (rules.play.grapple.opp)
  for (const id of grab) {
    const a = basicAct(ctx.rules, id), b = softBtn(a.n, () => basicSend(ctx, a, out)({ t: 'use', act: id, opts: { opp: true } }));
    b.dataset.grab = id;
    row.append(b);
  }
  if (!costOpen(ctx, 'reaction')) out.textContent = 'Реакция уже потрачена: она вернётся в начале вашего хода.';
  body.append(row);
  if (words) body.append(el('p', 'drawer-foot act-save', `${words[0].toUpperCase()}${words.slice(1)}. ${saveWords(ctx, { id: 'grapple', save: { ...grabSave(ctx.sheet, 'grapple'), fail: '' } })}`));
}

/** Подготовка: условие словами, что сделать, для заклинания — какое и какой ячейкой. @param {any} ctx @param {HTMLElement} body @param {HTMLElement} out */
function readyBody(ctx, body, out) {
  const when = textField({ hint: 'Когда… например, «гоблин выйдет из-за угла»', max: 120, label: 'Что должно случиться', value: ctx.ui.readyWhen || '' });
  when.addEventListener('input', () => { ctx.ui.readyWhen = when.value; });
  body.append(el('p', 'drawer-foot', 'Что должно случиться?'), when, el('p', 'drawer-foot', 'Что тогда сделаете?'));
  const sub = el('div', 'ft-flow');
  const spells = readySpells(ctx);
  const text = () => when.value.trim();
  const chips = modeSwitch(['attack', 'spell', 'move', 'other'].filter((k) => k !== 'spell' || spells.length).map((k) => ({ v: k, n: READY_WHAT[k], data: { what: k } })), undefined, (k) => {
    out.replaceChildren();
    sub.replaceChildren();
    if (k === 'spell') { readySpellPick(ctx, sub, spells, text, out); return; }
    const go = deedBtn('Подготовить', () => {
      const r = ctx.play({ t: 'ready', what: k, when: text() });
      if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
      ctx.ui.readyWhen = '';
      ctx.redraw();
      basicSheet(ctx, `Подготовлено: ${text()}. Когда это случится, нажмите «Сработало» — это ваша реакция.`);
    });
    sub.append(go);
  }, { label: 'Что тогда сделаете', hide: true, key: 'ready' });
  body.append(chips, sub);
}

/** Заклинания героя, которые можно подготовить: время «1 действие». @param {any} ctx */
function readySpells(ctx) {
  /** @type {{rec:any, sp:any}[]} */
  const list = [];
  const seen = new Set();
  for (const sp of ctx.sheet.spells || []) {
    const rec = ctx.rules.spells.get(sp.id);
    if (!rec || seen.has(rec.id) || turnCost(rec, [sp]) !== 'action') continue;
    if (sp.how === 'book' || sp.prep === false) continue;
    seen.add(rec.id);
    list.push({ rec, sp });
  }
  // сначала то, что бьёт или требует спасброска (обычно готовят его), потом остальное; внутри — по кругу
  const hits = (/** @type {any} */ r) => (r.dmg || r.atk || r.save || r.cond ? 0 : 1);
  return list.sort((a, b) => hits(a.rec) - hits(b.rec) || a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}

/**
 * Какое заклинание подготовить и какой ячейкой (ячейка тратится сейчас, концентрация держит энергию).
 * @param {any} ctx @param {HTMLElement} sub @param {{rec:any, sp:any}[]} spells @param {() => string} text @param {HTMLElement} out
 */
function readySpellPick(ctx, sub, spells, text, out) {
  sub.append(el('p', 'drawer-foot', 'Ячейка тратится сейчас, а заклинание держится концентрацией до условия. Прервётся концентрация — заклинание пропадёт.'));
  const slotBox = el('div', 'ft-flow');
  const row = modeSwitch(spells.map((x) => ({ v: x, n: x.rec.n, data: { spell: x.rec.id } })), undefined, (x) => {
    slotBox.replaceChildren();
    if (!text()) { out.textContent = 'Сначала напишите, что должно случиться.'; return; }
    out.replaceChildren();
    const box = el('div', 'ft-flow');
    const put = (/** @type {any} */ sp) => {
      box.replaceChildren();
      castButtons(ctx, box, x.rec, sp, () => {
        ctx.ui.readyWhen = '';
        basicSheet(ctx, `Подготовлено: «${x.rec.n}» — ${text()}. Когда это случится, нажмите «Выпустить» — это ваша реакция.`);
      }, undefined, { prep: text() });
    };
    const sp = ownSp(ctx, x.rec, x.sp), who = whoseRow(ctx, x.rec, sp, {}, put);
    slotBox.append(...(who ? [who] : []), box);
    put(sp);
  }, { label: 'Какое заклинание подготовить', hide: true, again: true, key: 'spells', cols: 2 });
  sub.append(row, slotBox);
}

/** Выпустить отложенное заклинание: своё окно, но ячейка уже потрачена; числа того класса, чьим его отложили (mode.cls). @param {any} ctx @param {any} rec @param {any} mode */
function heldSheet(ctx, rec, mode) {
  const sp = entryOf(ctx.sheet, rec.id, mode.cls), atk = spellRow(ctx.sheet, rec.id, mode.cls);
  if (atk) atkSheet(ctx, atk, mode); else spellSheet(ctx, { rec, sp }, mode);
}

/** Заклинание в бусине «Сжатия магии» или в «Условии»: что ждёт и как выпустить; нет такого — null. @param {any} ctx @param {string} [spell] */
export function beadNow(ctx, spell) {
  const a = beadAct(ctx.rules, ctx.hero.state, spell);
  const rec = a && ctx.rules.spells.get(a.opts.spell);
  return rec ? { a, rec, slot: a.opts.slot ?? a.slot, when: a.opts.when || '', open: () => heldSheet(ctx, rec, { held: true, bead: true, cls: a.opts.cls, ...(a.src === 'spell' ? { own: true } : {}) }) } : null;
}

/** Подготовленное ждёт условия: что и когда, «Сработало», «Отменить». @param {any} ctx @param {any} rd */
function readyCard(ctx, rd) {
  const o = rd.opts || {};
  const card = el('div', 'ft-ready');
  const rec = o.spell ? ctx.rules.spells.get(o.spell) : null;
  card.append(el('b', '', `Подготовлено: ${rec ? `«${rec.n}»` : READY_WHAT[o.k] || ''}`), el('span', '', `Когда: ${o.when || ''}`));
  const out = el('div', 'ft-note');
  const row = el('div', 'ft-types');
  if (o.k === 'attack') {
    const list = reactAttacks(ctx, false);
    if (!list.length) card.append(el('p', 'drawer-foot', 'Оружия в руках нет: возьмите его на «Экипировке».'));
    for (const a of list) {
      const b = deedBtn(`Сработало: ${a.kind === 'unarmed' ? 'без оружия' : a.n || a.with}`, () => atkSheet(ctx, a, { ready: true }));
      row.append(b);
    }
  } else if (rec) {
    row.append(deedBtn('Сработало: выпустить', () => heldSheet(ctx, rec, { held: true, cls: o.cls })));
  } else {
    const b = deedBtn('Сработало', () => {
      const r = ctx.play({ t: 'ready.go' });
      if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
      ctx.redraw();
      basicSheet(ctx, `Сработало: ${o.when || ''}. Реакция потрачена.`);
    });
    row.append(b);
  }
  const off = softBtn('Отменить', () => {
    const r = ctx.play({ t: 'act.end', id: 'ready' });
    if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
    ctx.redraw();
    basicSheet(ctx, rec ? `«${rec.n}» отпущено: ячейка потрачена зря.` : 'Подготовка отменена.');
  });
  row.append(off);
  card.append(row, out);
  return card;
}

// ——— раскладка без прокрутки ———

/**
 * Подстройка «Боя» под любой телефон и любой лист (Алексей 2026-12-14). Плитки сеткой по 2 (у бонусного и реакции
 * в общей строке — по 1), каждая ровно в две строки. Плитки «ещё N» нет: что не влезло — выбирается монетой поля.
 *  1. основа: выбранному игроком — столько рядов, сколько он поставил; что заполняется само: действию 3 ряда (6 плиток),
 *     бонусному и реакции по ряду, блоку класса — всё остальное;
 *  2. не влезло — уступает то, что заполнено САМО: блок класса до одного ряда, потом действие до двух, потом уходит
 *     шапка блока класса; выбор игрока уступает последним (раньше само заполненное действие вытесняло то, что игрок
 *     поставил в блок класса: Алексей 2026-12-23 «какие-то конфликтуют»);
 *  3. место осталось — сначала ещё ряд действию (+2 плитки), потом бонусному, потом реакции, блоку класса, и так по кругу,
 *     пока есть что показать;
 *  4. плитки не растут: плиток мало — поле сжимается, свободное место остаётся внизу; длинное имя — в две строки (wholeWords).
 * Сколько плиток видно, помнит ui.shown; сколько поле МОЖЕТ показать, если остальные само заполненные потеснятся, — ui.room:
 * столько мест предлагает окно монеты. Пересчёт после шрифтов и при повороте.
 * @param {HTMLElement} side
 * @param {{action: Field, bonus: Field, reaction: Field, pair?: HTMLElement, shared: boolean, cls: Field | null}} f
 * @param {any} [ui] ctx.ui — сколько мест у каждого поля
 */
export function fitFields(side, f, ui) {
  const cls = f.cls;
  /** @type {Field[]} */
  const blocks = [f.action, f.bonus, f.reaction, ...(cls ? [cls] : [])];
  /** Высота плитки от подписи не зависит, поэтому примерять можно без подгонки слов: она одна, в конце, на всех. @param {Field} b @param {number} n */
  const fill = (b, n) => fillPlace(b, n, true);
  const need = needRows;
  const over = () => side.scrollHeight > side.clientHeight + 0.5;
  const rowsOf = (/** @type {Field} */ b) => b.rows || 1;
  /** Меньше этого поле не уступает другим: выбранное игроком — всё, само заполненное — действие 2 ряда, прочие один. @param {Field} b */
  const floor = (b) => (b.picked ? need(b) : Math.min(need(b), b === f.action ? 2 : 1));
  /** Уступить по ряду, пока не влезет. @param {Field | null} b @param {number} min */
  const yieldTo = (b, min) => { while (b && over() && rowsOf(b) > min) fill(b, rowsOf(b) - 1); };
  const tight = (/** @type {boolean} */ on) => { side.classList.toggle('is-tight', on); cls?.field.classList.toggle('is-tight', on); };
  /** Ещё ряд блоку, если есть что показать и влезает. @param {Field} b */
  const more = (b) => {
    if ((b.rows || 0) >= need(b)) return false;
    fill(b, (b.rows || 0) + 1);
    if (over()) { fill(b, (b.rows || 1) - 1); return false; }
    return true;
  };
  const fit = () => {
    if (!side.isConnected) { removeEventListener('resize', fit); return; }
    delete side.dataset.fit;
    side.style.removeProperty('--ft-grow');
    side.classList.remove('is-short');
    if (wide()) {
      // плиток в ряд столько, сколько входит в страницу: у всех полей поровну
      const n = wideCols(f.action.grid);
      side.style.setProperty('--ft-cols', String(n));
      for (const b of blocks) b.cols = n;
    }
    fill(f.action, f.action.picked ? need(f.action) : Math.min(3, need(f.action)));
    for (const b of [f.bonus, f.reaction]) fill(b, b.picked ? need(b) : 1);
    if (cls) fill(cls, need(cls));
    tight(false);
    cls?.field.classList.remove('is-lean', 'is-bare');
    // не влезло: сначала уступает то, что заполнено само
    if (cls && !cls.picked) yieldTo(cls, floor(cls));
    if (!f.action.picked) yieldTo(f.action, floor(f.action));
    // тесно: шапка блока класса уходит, полоса ячеек становится ниже (камешки одной строкой) — поля держат свои ряды
    if (over()) tight(true);
    // совсем тесно (другой телефон, поворот): уступает и выбор игрока, окно монеты скажет, что не поместилось
    if (cls) yieldTo(cls, 1);
    yieldTo(f.reaction, 1);
    yieldTo(f.bonus, 1);
    yieldTo(f.action, 1);
    // самый маленький экран у монаха стихий: приёмы важнее, прочие умения остаются во «Всех умениях»
    if (cls && over() && cls.field.querySelector('.el-grid')) { fill(cls, 0); cls.field.classList.add('is-lean'); if (over()) cls.field.classList.add('is-bare'); }
    // окно ниже самых малых полей (страница увеличена до 150%): поля держат по ряду, а столбик крутится (ШЭ-4)
    if (wide() && over()) { side.classList.add('is-short'); if (cls && !cls.field.classList.contains('is-lean')) fill(cls, need(cls)); }
    // место осталось: ряд действию, потом бонусному и реакции (если не делят строку), потом блоку класса, по кругу
    const order = [f.action, ...(f.shared ? [] : [f.bonus, f.reaction]), ...(cls ? [cls] : [])];
    let grew = true;
    while (grew) { grew = false; for (const b of order) if (more(b)) grew = true; }
    // плитки не растут в высоту (Алексей 2026-12-14): плиток мало — поле меньше, остаток места просто свободен
    for (const b of blocks) wholeWords(b.grid);
    if (ui) {
      // сколько плиток поле показало на самом деле: по этому числу окно выбора не даёт выбрать больше, чем видно
      ui.shown = Object.fromEntries(blocks.map((b) => [b.kind, b.shown || 0]));
      ui.room = roomOf();
    }
    side.dataset.fit = '1';
  };
  /**
   * Сколько плиток поле может показать, если остальные поля потеснятся до своего (floor). Считается по высоте, без
   * перерисовки: примерить каждому полю n плиток и сложить высоту всех полей в самом тесном виде.
   * Окно выбора предлагает ровно столько мест: «свободно» в окне значит, что плитка правда встанет на «Бой».
   * @returns {Record<string, number>}
   */
  const roomOf = () => {
    const was = side.classList.contains('is-tight');
    tight(true);
    const h = (/** @type {Element | null | undefined} */ x) => x?.getBoundingClientRect().height || 0;
    const gap = (/** @type {Element} */ x) => parseFloat(getComputedStyle(x).rowGap) || 0;
    const g = gap(f.action.grid), tile = h(side.querySelector('.ft-field .ft-card, .ft-cls .ft-card')) || 51;
    /** Высота n плиток в cols колонок. @param {number} n @param {number} cols */
    const rowsH = (n, cols) => (n ? Math.ceil(n / cols) * (tile + g) - g : 0);
    // рамка и отступы поля без плиток: по любому полю, где плитки уже стоят
    const some = [f.action, f.bonus, f.reaction].find((b) => b.shown);
    const pad = some ? h(some.field) - rowsH(some.shown || 0, some.cols) : 16;
    // блок класса меряем с полосками всех своих общих запасов: новая плитка может вызвать ту, которой сейчас нет
    const now = h(cls?.field);
    cls?.top?.(cls.all);
    const clsPad = cls ? h(cls.field) - rowsH(cls.shown || 0, cls.cols) : 0;
    cls?.top?.(cls.items.slice(0, cls.shown || 0));
    const fieldH = (/** @type {number} */ n, cols = f.shared ? 2 : f.action.cols) => (n ? pad + rowsH(n, cols) : EMPTY_FIELD);
    const pair = f.pair || f.bonus.field, line = gap(side);
    const box = getComputedStyle(side), kids = [...side.children];
    const all = kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom - kids[0].getBoundingClientRect().top : 0;
    /** Высота, которая достаётся полям (полоса ячеек и промежутки вычтены). */
    const free = side.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom) - (all - h(f.action.field) - h(pair) - now) + 0.5;
    tight(was);
    return Object.fromEntries(blocks.map((b) => {
      const fits = (/** @type {number} */ n) => {
        // остальные: выбранное и своё наименьшее; поле, которое игрок опустошил, держит место хотя бы под одну плитку
        const min = (/** @type {Field} */ x) => Math.max(x.items.length, x.all.length ? 1 : 0);
        const of = (/** @type {Field} */ x) => (x === b ? n : Math.min(min(x), floor(x) * x.cols));
        const nb = b === f.bonus ? n : min(f.bonus), nr = b === f.reaction ? n : min(f.reaction);
        // бонусное и реакция делят строку, пока у каждого не больше одной плитки (fieldsOf)
        const two = !wide() && nb <= 1 && nr <= 1 ? Math.max(fieldH(nb, 1), fieldH(nr, 1)) : fieldH(of(f.bonus)) + fieldH(of(f.reaction)) + line;
        return fieldH(of(f.action)) + two + (cls ? clsPad + rowsH(of(cls), cls.cols) : 0) <= free;
      };
      let n = Math.max(1, b.shown || 0);
      while (n < b.all.length && fits(n + 1)) n++;
      return [b.kind, n];
    }));
  };
  // сразу, если колонка уже на странице (перерисовка после хода не показывает пустых полей ни кадра), и ещё раз после кадра
  if (side.isConnected) fit();
  // второй раз то же самое не раскладываем: место, соседи по колонке и буквы те же, значит, и ответ тот же, а лист замирает на целый кадр
  const sizes = () => { const k = [...side.children]; return [side.clientWidth, side.clientHeight, side.scrollHeight, document.fonts?.status, ...k.map((x) => x.getBoundingClientRect().height)].join(); };
  let had = side.isConnected ? sizes() : '';
  const again = () => { if (had && had === sizes()) return; fit(); had = side.isConnected ? sizes() : ''; };
  requestAnimationFrame(again);
  document.fonts?.ready?.then(() => requestAnimationFrame(again));
  addEventListener('resize', fit);
}

/** Высота пустого поля (windows.css: .ft-field.is-empty). */
const EMPTY_FIELD = 37;

/**
 * Открыть закреплённое наверху листа (идея 1): шторку атаки, заклинания или умения, как с карточки «Боя».
 * Возвращает false, если такого у героя сейчас нет (заклинание забыто, умение ушло с уровнем).
 * @param {any} ctx @param {{k: string, id: string, cls?: string, pay?: string}} p cls — чьё заклинание, если его знают два класса @param {any} [mode] какая это атака: провоцированная, второй рукой…
 */
export function openPinned(ctx, p, mode) {
  const s = ctx.sheet;
  if (p.k === 'atk') {
    const a = s.attacks.find((/** @type {any} */ x) => (x.uid || x.with) === p.id);
    if (!a) return false;
    atkSheet(ctx, a, mode);
    return true;
  }
  if (p.k === 'spell') {
    const rec = ctx.rules.spells.get(p.id);
    const sp = entryOf(s, p.id, p.cls);
    if (!rec || !sp) return false;
    const a = spellRow(s, p.id, p.cls);
    if (p.pay) mode = { ...mode, pay: p.pay };
    if (a) atkSheet(ctx, a, mode); else spellSheet(ctx, { rec, sp }, mode);
    return true;
  }
  if (p.k === 'act') {
    const a = s.acts.find((/** @type {any} */ x) => x.id === p.id);
    if (!a) return false;
    actSheet(ctx, a);
    return true;
  }
  return false;
}

/** Имя умения листа (для любимых). @param {any} a */
export const actLabel = (a) => actN(a);

// раскладка мест переехала в engine/ui/place.js; старые имена остаются для окон и проверок
export { fitPlaces, hintAlts, fitHints };

/** Открыть карточку, с которой началось применение cmd (его не закончили и вернулись к началу); такой нет — вкладку, где она живёт. @param {any} ctx @param {any} cmd */
export function openCmd(ctx, cmd) {
  ctx.go(cmd.t.startsWith('summon.') ? 'summon' : cmd.item ? 'bag' : 'fight');
  const mode = Object.fromEntries(['opp', 'off', 'ready', 'held', 'bead'].filter((k) => cmd[k]).map((k) => [k, true]));
  if (cmd.throw) (ctx.ui.how ||= {})[cmd.with] = 'throw';
  // чьим классом накладывали, говорит команда; у отложенного это помнит оно само
  const wait = cmd.held ? (cmd.bead ? beadAct(ctx.rules, ctx.hero.state, cmd.spell) : (ctx.hero.state?.act || []).find((/** @type {any} */ x) => x.id === 'ready')) : null;
  const cls = cmd.cls ?? wait?.opts?.cls;
  if (wait) Object.assign(mode, { cls });
  if (cmd.t === 'attack') return openPinned(ctx, { k: 'atk', id: cmd.with }, mode) || openPinned(ctx, { k: 'spell', id: cmd.with, cls: attackCls(ctx.hero, cmd) }, mode);
  if (cmd.t === 'cast' && !cmd.item) return openPinned(ctx, { k: 'spell', id: cmd.spell, cls }, mode);
  return cmd.t === 'use' && openPinned(ctx, { k: 'act', id: cmd.act });
}
