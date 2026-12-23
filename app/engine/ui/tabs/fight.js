// Вкладка «Бой» (этап C3): весь бой на одном экране без прокрутки.
// Сверху ход (раунд, три камня: действие, бонусное, реакция), справка и отмена; строка целей боя с «+ враг»;
// хиты (ранили, вылечили, спасброски от смерти), класс доспеха и что сейчас действует; атаки; заклинания и умения;
// общие действия боя. Нажатие сначала показывает, что это; бросок, заклинание, умение — кнопкой из шторки.
// Экран ничего не считает: ядро решает, можно ли, сколько стоит и что сделать (no.n, no.go, need), а после события
// говорит, что можно сейчас (offers): Щит после «по вам попали», Адское возмездие после урона, кары после попадания.

import { rollMeaning } from '../roll-meaning.js';
import { explainTap } from '../roll-explain.js';
import { DAMAGE, CONDITIONS, BASIC_ACTS, SKILLS, COMMANDS, CREATURE_TYPES, GIFTS, ABILITIES, TRIGGERS } from '../../format/dict.js';
import { onMeSpells, onMeNote, onMeEff } from '../../core/onme.js';
import { ONME_GROUPS, ONME_SHORT, ONME_ICON, ONME_OTHER, onMeGroup, onMeLayout } from '../onme-groups.js';
import { offers, selfCare, AFTER_ROLL } from '../../core/offers.js';
import { attackItems, afterItems } from '../tray-boost.js';
import { apply } from '../../core/apply.js';
import { secondWhy as secondWhyCore } from '../../core/time.js';
import { surgeAsk, surgeWords, surgeSheet } from '../surge.js';
import { GO_SAME } from '../../core/go.js';
import { slotsSheet } from '../fix.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { SPELL_GIST } from '../../../texts/ru/spells/gist.js';
import { actText } from '../../../texts/ru/describe.js';
import { signed, plural, roman, minsWords, spellFacts, span, SPAN_WORDS } from '../words.js';
import { PROPS, dice } from './bag.js';
import { el, btn, useBtn, say, sayMarked, modeRow, heroPic, rerollOffer, fitLabels, soft, warnNote, scrollNear } from './parts.js';
import { castFlow, castWords, spellCost, spellReady, spendMarkOf } from './charges.js';
import { formNow, formRow, creatureChooser, creatureSheet, enterSheet } from '../form.js';
import { compAsk, numAsk, isLongNum } from '../asks.js';
import { modeSwitch } from '../modes.js';
import { dressFacts } from '../cards.js';
import { tipRow } from '../tips.js';
import { condSheet } from './character.js';
import { descLink, descOf, actRef, nameNode, onName, srcLinks, srcRef, hasDesc, originBox, actOrigin } from '../desc.js';
import { acSheet } from './ac.js';
import { icon, lineIcon } from '../icons.js';
import { resKind, resLook, costPips, resPipsEl, leftOf, SPENT_WORDS, backWords, timesWords } from '../res.js';
import { dmgMark, markHead, concSign } from '../marks.js';
import { castWays } from '../../core/gather.js';
import { longCast, ritualMins } from '../../core/ritual.js';
import { evaluate } from '../../format/formula.js';
import { tierOf, inspReroll } from '../../core/derive.js';
import { raceGlyph } from '../race-signs.js';
import { classGlyph } from '../class-signs.js';
import { actsOf } from '../drawer.js';
import { tabIcon } from '../magic-tabs.js';
import { placeAsk } from '../cards.js';
import { shortStock } from '../../../texts/ru/short-names.js';
import { fightPlaces, fightAttacks, fightMore, fightSpell, attackCost, heldWeapon, grantOk } from '../../core/places.js';
import { fillPlace, needRows, fitPlaces, hintAlts, fitHints, wholeWords } from '../place.js';
import { COST_WORDS, RITUAL_WAIT, dmgWord, turnState, costOpen, costSign, spellLack, spellGist, actN, itemVerb, actHint, tile, tileOf, tileEl, tilePay, payMarks, isAuto, autoMark, marksOf, raceSign } from '../tile.js';
export { COST_WORDS, dmgWord, costOpen, costSign, spellLack, spellGist, isAuto, autoMark } from '../tile.js';

/** «1d8 + 2» → «1к8 + 2». @param {string} d */
const dd = (d) => dice(d);

/** Характеристики в именительном падеже для спасброска. @type {Record<string,string>} */
export const AB_SAVE = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/** Свои короткие описания общих действий боя (Книга игрока 2014, гл. 9). @type {Record<string,string>} */
export const BASIC_TEXT = {
  dodge: 'До начала вашего следующего хода атаки по вам совершаются с помехой, если вы видите атакующего, а спасброски Ловкости вы делаете с преимуществом. Пропадает, если вы стали недееспособны или ваша скорость стала 0.',
  dash: 'В этот ход вы можете пройти ещё столько же, сколько ваша скорость сейчас (с учётом прибавок и штрафов к ней).',
  disengage: 'До конца хода ваше перемещение не провоцирует атак по возможности. Само действие не двигает вас: двигаетесь вы своей скоростью.',
  help: 'Союзник получает преимущество: на следующую проверку в деле, где вы помогаете (до начала вашего следующего хода), или на первую атаку по существу в 5 футах от вас.',
  hide: 'Попробовать спрятаться: проверка Ловкости (Скрытность). Спрятаться можно, только если вас не видят ясно: за укрытием или в тени. Мастер сверяет итог с пассивной Внимательностью врагов. Атака или громкий звук выдаёт, где вы.',
  ready: 'Назовите, что должно случиться и что вы тогда сделаете (или на сколько сдвинетесь). Когда это случится, вы делаете это реакцией до начала своего следующего хода; можно и пропустить. Подготовить заклинание можно, если оно творится за действие: оно держится концентрацией, ячейка тратится сразу, а если концентрация сорвалась, заклинание пропало.',
  search: 'Поискать что-то: проверка Мудрости (Восприятие) или Интеллекта (Анализ).',
  'use-object': 'Взять, достать или применить предмет, если на это нужно действие. Одно простое касание предмета за ход и так бесплатно.',
  escape: 'Вырваться из захвата: проверка Силы (Атлетика) или Ловкости (Акробатика) против Силы (Атлетики) схватившего. При ничьей захват держится.',
  stabilize: 'Помочь существу с 0 хитов, которое без сознания: проверка Мудрости (Медицина) Сл 10. Успех — оно стабилизировано и больше не бросает спасброски от смерти.',
  opportunity: 'Враг, которого вы видите, уходит из вашей досягаемости: вы бьёте его одной рукопашной атакой, пока он не ушёл. Не провоцирует тот, кто совершил Отход, телепортировался или кого переместили без его движения.',
  grapple: 'Вместо одной атаки действия «Атака» схватить существо не больше вас на один размер свободной рукой: ваша Сила (Атлетика) против его Силы (Атлетики) или Ловкости (Акробатики), он выбирает сам. Недееспособное существо схватить удаётся само. Победа — его скорость 0, пока держите; отпустить можно бесплатно. Тащить его с собой можно со скоростью вдвое меньше. Ничья — не вышло.',
  shove: 'Вместо одной атаки действия «Атака» толкнуть существо не больше вас на один размер: ваша Сила (Атлетика) против его Силы (Атлетики) или Ловкости (Акробатики). Недееспособное существо толкнуть удаётся само. Победа — сбить его с ног или оттолкнуть на 5 футов.',
  'cover-half': 'Вы наполовину за преградой: низкая стена, мебель, другое существо. +2 к классу доспеха и спасброскам Ловкости, но только против атак и эффектов с противоположной стороны преграды.',
  'cover-three': 'Вы на три четверти за преградой: бойница, толстый ствол дерева. +5 к классу доспеха и спасброскам Ловкости, но только против атак и эффектов с противоположной стороны преграды.',
};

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
  const down = downRow(ctx);
  if (down) { main.append(down); box.classList.add('is-down'); }
  // «Любимого» на «Бое» нет (Алексей 2026-12-20: звёздочку и строку убрать целиком, место отдано полю)
  const fr = formRow(ctx);
  if (fr) main.append(fr);
  const side = el('div', 'ft-side ft-fields');
  const f = fieldsOf(ctx);
  // ячейки заклинаний одной полосой над всеми блоками (схема В, Алексей 2026-12-19)
  const bar = slotBar(ctx);
  side.append(...(bar ? [bar] : []), f.action.field, f.pair, ...(f.cls ? [f.cls.field] : []));
  box.append(main, side, footRow(ctx));
  // Сколько плиток влезает, решает высота экрана (fitFields): лишние уходят в «ещё N · все ›». Страница не прокручивается.
  fitFields(side, f, ctx.ui);
  if (ctx.ui.hl) box.dataset.hl = ctx.ui.hl;
}

// ——— поля по цене хода и блок класса ———

/** Верхний ряд «Боя»: «Общие действия», монета хода, справа «Раунд N · ваш ход» или то, что держится и действует. @param {any} ctx */
function topRow(ctx) {
  const ts = turnState(ctx);
  const prev = ctx.ui.coins || (ctx.ui.coins = {});
  const row = el('div', 'ft-top3');
  const now = nowTile(ctx);
  // вне боя вместо тусклой монеты — явная кнопка «Начать бой» (Алексей 2026-12-18, шаг 2 доделки); в бою — монета хода
  if (!ts) {
    const start = btn('ft-start', () => toggleFight(ctx));
    start.append(icon('tab-fight', 'ft-swords'), el('span', 'ft-start-t', 'Начать бой'));
    start.setAttribute('aria-label', 'Начать бой: лист начнёт считать ход');
    // «Начать бой» — квадратная кнопка на месте монеты хода (Алексей 2026-12-20: «маленькая квадратная, а не огромная»);
    // справа в том же ряду то, что действует («Держу: …», состояния), или тихая строка «Бой закончен · ↶ вернёт»;
    // нечего сказать — тихая кнопка «Ничего не действует» (там же объяснено, что появится)
    let said = now || roundLine(ctx, ts);
    if (!now && !said.textContent) {
      said = btn('tile ft-now is-empty', () => nowSheet(ctx));
      said.append(el('span', 'ft-now-v', 'Ничего не действует'));
    }
    row.append(actsBtn(ctx), start, said);
    return row;
  }
  row.append(actsBtn(ctx), turnCoin(ctx, ts, prev), now || roundLine(ctx, ts));
  return row;
}

/**
 * 0 хитов (Алексей 2026-12-18, шаг 2 доделки): «Бой» прямо говорит, что сейчас можно — только спасбросок от смерти;
 * плитки ниже гаснут. Нажатие — окно спасбросков. В облике зверя хиты свои у зверя — строки нет.
 * @param {any} ctx @returns {HTMLElement | null}
 */
function downRow(ctx) {
  if (formNow(ctx) || (ctx.sheet.hp?.cur ?? 1) > 0) return null;
  const d = ctx.sheet.death || { ok: 0, fail: 0 };
  const b = btn('ft-down', () => hpSheet(ctx, 'death'));
  const tx = el('span', 'ft-down-tx');
  const [t, sub] = d.dead
    ? ['Герой погиб', 'Ошибка — нажмите «Отменить» на портрете']
    : d.stable
      ? ['0 хитов · вы стабильны', 'Бросать не нужно: очнётесь, когда вылечат, или через 1к4 часа']
      : ['0 хитов · вы без сознания', 'В свой ход только спасбросок от смерти. Нажмите, чтобы бросить'];
  tx.append(el('b', 'ft-down-t', t), el('span', 'ft-down-h', sub));
  b.append(tx, deathPips(d));
  return b;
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
      const n = a.kind === 'unarmed' ? 'Удар без оружия' : a.n || ctx.rules.spells.get(a.with)?.n || a.with;
      const ref = a.kind === 'spell' ? `spell:${a.with}` : a.kind === 'weapon' ? `item:${a.with}` : a.kind === 'act' && ctx.rules.acts.get(a.with) ? actRef(ctx, ctx.rules.acts.get(a.with).a) : undefined;
      return { key: r.key, cost: r.cost, rank: r.rank, n, ref, make: () => atkCard(ctx, a) };
    }
    if (r.kind === 'spell') return { key: r.key, cost: r.cost, rank: r.rank, n: r.rec.n, ref: `spell:${r.rec.id}`, make: () => moreCard(ctx, { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost }) };
    if (r.kind === 'basic') return { key: r.key, cost: r.cost, rank: r.rank, n: 'Провоцированная атака', ref: 'basic:opportunity', make: () => oppCard(ctx) };
    // умение: в блоке класса — плитка блока (та же общая плитка), в полях по цене хода — кнопка вещи
    return { key: r.key, cost: r.cost, rank: r.rank, n: actN(r.act), g: r.g, ref: actRef(ctx, r.act), make: () => (r.place === 'fight.class' ? clsChip(ctx, r.act) : moreCard(ctx, { kind: 'act', act: r.act, cost: r.cost })) };
  };
  /** @param {import('../../core/places.js').PlaceList} l */
  const list = (l) => ({ id: l.id, all: l.all.map(item), items: l.items.map(item), picked: l.picked });
  const acts = P.cls.all.map((r) => r.act);
  const ts = turnState(ctx);
  const prev = ctx.ui.coins || (ctx.ui.coins = {});
  const mk = (/** @type {'action'|'bonus'|'reaction'} */ k) => costField(ctx, k, list(P[k]), ts, prev);
  const action = mk('action'), bonus = mk('bonus'), reaction = mk('reaction');
  // бонусное и реакция делят строку, если у каждого не больше одной плитки (Алексей 2026-12-14); иначе — каждое своей строкой
  const shared = bonus.items.length <= 1 && reaction.items.length <= 1;
  const pair = el('div', shared ? 'ft-pair is-shared' : 'ft-pair');
  pair.append(bonus.field, reaction.field);
  if (shared) { bonus.cols = 1; reaction.cols = 1; }
  const cls = clsBlock(ctx, list(P.cls), P.pools);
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
 * @param {any} ctx @param {string} k @param {{id: string, all: FieldItem[], items: FieldItem[], picked: boolean}} l @param {any} ts @param {Record<string,string>} prev @returns {Field}
 */
function costField(ctx, k, l, ts, prev) {
  const field = el('section', `ft-field is-${k}`);
  field.dataset.field = k;
  const back = !!ts && !ts[k];
  const grid = el('div', 'ft-grid');
  field.append(fieldCoin(ctx, k, back, prev), grid);
  field.dataset.place = l.id;
  if (!l.items.length) field.classList.add('is-empty');
  return { id: l.id, field, grid, cols: 2, kind: k, items: l.items, all: l.all, picked: l.picked, empty: k === 'action' ? 'Атак нет: возьмите оружие на «Экипировке».' : 'нет' };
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
  const pool = fld.all.filter((x) => !on.includes(x.key));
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
      ctx.play({ t: 'undo' });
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

  /** Описание плитки поверх окна: что это, и что с ней сделать. @param {FieldItem} x */
  const about = (x) => {
    const isOn = on.includes(x.key);
    const d = x.ref ? descOf(ctx, x.ref) : undefined;
    ctx.drawer.push({
      title: x.n, sub: d?.sub || (isOn ? 'стоит на «Бое»' : 'можно поставить на «Бой»'),
      body: (/** @type {HTMLElement} */ box) => {
        const look = x.make();
        look.classList.add('ft-pick-look');
        look.inert = true;
        box.append(look);
        if (d?.text) sayMarked(box, d.text, { self: x.ref });
        else box.append(el('p', 'drawer-foot', 'Подробности — в окне плитки на «Бое»: кнопка ниже откроет его.'));
        const row = el('div', 'ft-pick-acts');
        const use = useBtn(() => { ctx.drawer.hide(); x.make().click(); }, { label: 'Открыть карточку' });
        const keep = isOn
          ? btn('go go-2', () => { ctx.drawer.back(); remove(x.key); })
          : btn('go go-2', () => { ctx.drawer.back(); pickSheet(ctx, k, undefined, x.key, true); });
        keep.textContent = isOn ? 'Убрать с «Боя»' : 'Сделать избранным';
        row.append(use, keep);
        box.append(row);
      },
    });
  };

  ctx.drawer.show({
    title: `${FIELD_WORDS[k]} на «Бое»`, sub: `на «Бое» ${on.length} из ${fld.all.length}`,
    body: (box) => {
      box.classList.add('ft-pick');
      if (wantIt && fav) {
        const ask = el('div', 'ft-pick-ask');
        ask.append(el('span', '', `Нажмите на плитку в поле: её место займёт «${wantIt.n}».`));
        const no = btn('go go-2', () => pickSheet(ctx, k));
        no.textContent = 'Отмена';
        ask.append(no);
        box.append(ask);
      } else if (note) box.append(warnNote(note));
      else box.append(el('p', 'drawer-foot', `Нажмите на плитку — описание. Удержите и перетащите — поставить на нужное место.${full ? ` Все места заняты: на этом телефоне сюда ${plural(slots, 'помещается', 'помещаются', 'помещается')} ${slots}. Новую плитку положите на ту, которую она заменит.` : ''}`));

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
          c.append(el('span', 'ft-pick-free', wantIt ? 'сюда' : 'свободно'));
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
      if (fld.picked) {
        const reset = btn('go go-2', () => save(undefined));
        reset.textContent = 'Само: заполнять по порядку';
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
 * круги, которых у героя нет, серые. Ячейки договора колдуна — на месте своего круга. Нет ячеек — полосы нет.
 * Нажатие — окно ячеек (вернуть, сделать из единиц чародейства и т.п.).
 * @param {any} ctx @returns {HTMLElement | null}
 */
function slotBar(ctx) {
  const s = ctx.sheet;
  /** @type {Map<number, {max: number, left: number, pact?: boolean}>} */
  const by = new Map();
  for (const x of s.slots || []) if (x.max > 0) by.set(x.lvl, { max: x.max, left: x.left });
  const pact = s.pact;
  if (pact?.n > 0 && pact.lvl > 0 && !by.has(pact.lvl)) by.set(pact.lvl, { max: pact.n, left: pact.left, pact: true });
  if (!by.size) return null;
  const bar = btn('tk-slots ft-slotbar', () => slotsSheet(ctx));
  bar.setAttribute('aria-label', `Ячейки заклинаний: ${[...by].map(([l, x]) => `${roman(l)} круг ${x.left} из ${x.max}`).join(', ')}`);
  for (let l = 1; l <= 9; l++) {
    const x = by.get(l);
    const g = el('span', x ? 'tk-slot' : 'tk-slot is-none');
    g.dataset.lvl = String(l);
    if (x?.pact) g.classList.add('is-pact');
    g.append(el('b', '', roman(l)));
    const pips = el('span', 'pips');
    for (let i = 0; i < (x?.max || 0); i++) { const p = el('i', 'pip pip-gem rs rs-slot'); if (i >= (x?.left || 0)) p.classList.add('is-spent'); pips.append(p); }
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
 * @param {any} ctx @param {{id: string, all: FieldItem[], items: FieldItem[], picked: boolean}} l @param {string[]} pools @returns {Field | null}
 */
function clsBlock(ctx, l, pools) {
  const s = ctx.sheet;
  if (!l.all.length) return null;
  const field = el('section', 'ft-cls');
  field.dataset.field = 'cls';
  field.dataset.place = l.id;
  const head = el('div', 'ft-cls-h');
  // «Жрец и полуэльф» новичку непонятно (шаг 2 доделки): что это за блок — словами; чьи умения — знак в углу и шторка
  head.append(el('h2', 'ft-cls-t', 'Умения класса и расы'));
  const grid = el('div', 'ft-grid ft-cls-grid');
  // у блока класса не монета (монета переворачивается от хода), а знак класса в углу — один, скруглённый квадрат
  // той же матовой выделки, что монеты хода (Алексей 2026-12-15; раньше было два знака веером — класс и раса).
  // Нажатие — выбор плиток
  const mark = btn('ft-cls-mark', () => pickSheet(ctx, 'cls'));
  mark.setAttribute('aria-label', `${clsTitle(ctx)}. Нажмите — выбрать, что держать на «Бое»`);
  const card = (/** @type {string} */ k, /** @type {string} */ svg) => { const c = el('span', `ft-fan is-${k}`); c.innerHTML = svg || raceGlyph(undefined); return c; };
  mark.append(card('cls', classGlyph(Object.keys(s.levels || {})[0])));
  field.append(mark, head, grid);
  // общие запасы (их у героя не больше двух) — одной полоской над плитками: на ней остаток, на плитке — цена тем же знаком.
  // Свой запас одного умения живёт в его плитке
  const strip = el('div', 'ft-cls-gs');
  head.after(strip);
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
    strip.replaceChildren(...pools.filter((g) => s.res[g] && shown.some((x) => x.g === g)).map(poolHead));
    strip.hidden = !strip.childElementCount;
    strip.classList.toggle('is-two', strip.childElementCount > 1);
  };
  return { id: l.id, field, grid, cols: 2, kind: 'cls', items: l.items, all: l.all, picked: l.picked, empty: '', top };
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
const atkCost = (/** @type {any} */ ctx, /** @type {any} */ a) => attackCost(ctx.hero, ctx.rules, a);
const held = (/** @type {any} */ ctx, /** @type {any} */ a) => heldWeapon(ctx.hero, a);
const attackList = (/** @type {any} */ ctx) => fightAttacks(ctx.hero, ctx.sheet);
const moreList = (/** @type {any} */ ctx) => fightMore(ctx.sheet, ctx.rules);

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

/** Справка «?» в общей шапке героя на «Бое» и «Призванных». @param {any} ctx */
export const fightTop = (ctx) => ({ help: () => helpSheet(ctx) });

/** Под общей шапкой героя: четыре монеты в ряд (действие, бонусное, реакция и монета хода: мечи — ваш ход,
 * песочные часы — ожидание) и тихая строка раунда; слева под портретом «Действия». «Призванные» показывают то же.
 * @param {any} ctx @param {boolean} [acts] кнопка «Действия» под портретом */
export function fightCoins(ctx, acts = true) {
  const ts = turnState(ctx);
  // монеты: лицо со знаком — можно; потрачено — монета переворачивается на сторону «потрачено» (знак выбит тускло)
  const gems = el('div', 'ft-gems ft-coins');
  const prev = ctx.ui.coins || (ctx.ui.coins = {});
  for (const k of ['action', 'bonus', 'reaction']) {
    const back = !!ts && !/** @type {any} */ (ts)[k];
    // нажатие подсвечивает всё на экране, что тратит эту часть хода (Алексей 2026-12-13), ещё раз — снимает
    const g = coin(prev, k, back, () => costLight(ctx, g, k), costSign(k), costSign(k));
    g.setAttribute('aria-label', `${COST_WORDS[k]}: ${back ? 'потрачено' : 'есть'}. Нажмите — подсветить, что его тратит`);
    g.setAttribute('aria-pressed', String(ctx.ui.hl === k));
    gems.append(g);
  }
  gems.append(turnCoin(ctx, ts, prev));
  const coins = el('div', 'ft-coinrow');
  coins.append(gems, roundLine(ctx, ts));
  // под портретом «Действия» узкой кнопкой (на «Бое»), под хитами монеты — те же две колонки, что у шапки
  const row = el('div', 'ft-under');
  row.append(acts ? actsBtn(ctx) : el('span', 'ft-under-gap'), coins);
  return row;
}

/** Подсветка по цене хода: экран «Боя» (или «Призванных») выделяет карточки, которые тратят эту часть хода,
 * остальные отходят в тень. Помнится между перерисовками (ctx.ui.hl). @param {any} ctx @param {HTMLElement} g @param {string} k */
function costLight(ctx, g, k) {
  ctx.ui.hl = ctx.ui.hl === k ? '' : k;
  const box = /** @type {HTMLElement | null} */ (g.closest('.fight'));
  if (!box) return;
  if (ctx.ui.hl) box.dataset.hl = ctx.ui.hl; else delete box.dataset.hl;
  for (const c of box.querySelectorAll('.ft-gem[data-gem]')) {
    const gem = /** @type {HTMLElement} */ (c);
    if (gem.dataset.gem !== 'turn') gem.setAttribute('aria-pressed', String(gem.dataset.gem === ctx.ui.hl));
  }
}

/*
 * Переворот монеты (physical-truth-effects). Причина: ход потратил действие (или вы закончили ход).
 * Носитель: сама монета. Контакт: палец поддевает край — монета подлетает к глазам, переворачивается
 * вокруг вертикальной оси и падает обратно на своё место; при касании стола чуть оседает (тяжёлая, металл)
 * и замирает другой стороной. Ничего не светится, ничего не вылетает; одна монета — один толчок.
 * Перевернулась только та, чья сторона сменилась; при повторной перерисовке не играет.
 */
/** @param {Record<string, string>} prev прошлые стороны монет @param {string} k @param {boolean} back
 *  @param {() => void} onTap @param {Node | null} front @param {Node | null} backFace */
function coin(prev, k, back, onTap, front, backFace) {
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

/** Монета хода (только в бою; вне боя на её месте кнопка «Начать бой»): ваш ход — мечи горят, нажал — ход окончен,
 * монета переворачивается песочными часами (ожидание); нажал на часы — снова ваш ход. @param {any} ctx @param {any} ts @param {Record<string,string>} prev */
function turnCoin(ctx, ts, prev) {
  const g = coin(prev, 'turn', !!ts && !ts.me, () => turnTap(ctx), icon('tab-fight', 'ft-swords'), hourglass());
  g.classList.add('ft-turn-coin');
  if (!ts) g.classList.add('is-idle');
  else if (ts.me) g.classList.add('is-me');
  g.setAttribute('aria-label', !ts ? 'Ход: бой не идёт' : ts.me ? 'Ваш ход: нажмите, чтобы закончить' : 'Ожидание: нажмите, когда настанет ваш ход');
  return g;
}

/** Нажатие на монету хода. @param {any} ctx */
function turnTap(ctx) {
  const ts = turnState(ctx);
  if (!ts) { turnSheet(ctx); return; }
  if (ts.me) {
    // есть что сделать перед концом хода (Дух-защитник) — сначала шторка хода
    if (offers(ctx.hero, { t: 'turn-end' }, ctx.rules).list.length) { turnSheet(ctx); return; }
    const r = ctx.play({ t: 'turn.end' });
    ctx.redraw();
    if (r.no) turnSheet(ctx, r.no.n);
    return;
  }
  myTurn(ctx);
}

/** Начать свой ход (и бой, если не идёт); есть что сделать в начале хода — шторка хода скажет. @param {any} ctx */
function myTurn(ctx) {
  const r = ctx.play({ t: 'turn.start' });
  ctx.redraw();
  if (r.no) { turnSheet(ctx, r.no.n); return; }
  const start = offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto);
  const surge = surgeWords(ctx, r.out?.surge);
  if (start.length || surge) turnSheet(ctx, surge, start.length ? start : undefined);
}

/** Песочные часы для обратной стороны монеты хода. */
function hourglass() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'ft-glass');
  svg.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M6 3h12M6 21h12"/><path d="M7.5 3c0 4.5 4.5 6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6-4.5 9s4.5 4.5 4.5 9"/></g>'
    + '<path fill="currentColor" d="M9.6 19.6c.6-1.9 1.6-2.8 2.4-3.3.8.5 1.8 1.4 2.4 3.3z"/>';
  return svg;
}

/** Отмена как в листах Филиппа и Арадии: круглая кнопка со стрелкой назад, одно нажатие возвращает последний шаг. @param {any} ctx */
export function undoBtn(ctx) {
  const b = btn('ft-ic ft-undo', () => {
    if (!ctx.canUndo) { undoSheet(ctx); return; }
    const name = stepName(ctx, ctx.lastCmd);
    const r = ctx.play({ t: 'undo' });
    ctx.ui.undone = r.no ? '' : name;
    ctx.redraw();
    if (r.no) undoSheet(ctx);
  });
  b.setAttribute('aria-label', 'Отменить последнее');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  if (!ctx.canUndo) b.classList.add('is-quiet');
  return b;
}

/** Тихая строка под монетами: раунд и чей ход; вне боя — как включить; после выхода и отмены — что случилось. @param {any} ctx @param {any} ts */
function roundLine(ctx, ts) {
  const line = el('p', 'ft-round');
  const undone = ctx.ui.undone;
  ctx.ui.undone = '';
  let text;
  if (undone) text = `Отменено: ${undone}`;
  else if (ts) text = `${ts.round ? `Раунд ${ts.round}` : 'Бой начался'} · ${ts.me ? 'ваш ход' : 'ожидание'}`;
  else if (ctx.lastCmd?.t === 'fight.end') text = 'Бой закончен · ↶ вернёт';
  // вне боя подписи нет (Алексей 2026-12-13: «просто надо убрать»); бой включается вкладкой «Бой», это сказано в «?»
  else text = '';
  line.textContent = text;
  if (ts?.me) line.classList.add('is-me');
  return line;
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

/** Шторка хода: мой ход, закончить ход; вне боя — «Начать бой»; выключается бой вкладкой «Бой». @param {any} ctx @param {string} [note] @param {any[]} [after] что можно в начале хода */
function turnSheet(ctx, note, after) {
  const ts = turnState(ctx);
  ctx.drawer.show({
    title: ts ? (ts.round ? `Раунд ${ts.round}` : 'Бой начался') : 'Бой',
    sub: ts ? [ts.me ? 'ваш ход' : 'ходят другие', ts.init !== undefined ? `инициатива ${ts.init}` : ''].filter(Boolean).join(' · ') : 'бой не идёт',
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      // начало хода: что делается сейчас (Защищённый разум, Аура завоевания, Ужасающий засадчик)
      if (ts?.me && after) offersBlock(ctx, box, { list: after, title: 'В начале хода можно' }, (n) => turnSheet(ctx, n));
      /** @param {string} label @param {any[]} cmds @param {(r:any)=>string} [after] @param {string} [cls] */
      const go = (label, cmds, after, cls = 'go') => {
        const b = btn(cls, () => {
          let last = null;
          for (const c of cmds) {
            const r = ctx.play(c);
            if (r.no) { ctx.redraw(); turnSheet(ctx, r.no.n); return; }
            last = r;
          }
          ctx.redraw();
          const start = cmds.some((c) => c.t === 'turn.start') ? offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto) : [];
          turnSheet(ctx, after ? after(last) : '', start.length ? start : undefined);
        });
        b.textContent = label;
        box.append(b);
      };
      if (!ts) {
        // «Начать бой» прямо здесь (Алексей 2026-12-14: «чтобы можно было и там, и тут»): то же, что второе нажатие на вкладку
        const start = btn('go', () => toggleFight(ctx));
        start.textContent = 'Начать бой';
        box.append(start);
        say(box, 'Когда мастер объявит бой, нажмите «Начать бой» здесь или ещё раз «Бой» в нижнем ряду: лист начнёт считать ход, вкладка станет красной. Ещё одно нажатие на «Бой» внизу закончит бой.');
        say(box, 'Кубик инициативы сам не бросается: если бросаете сами, он в левой шторке. В свой ход у вас есть действие, бонусное действие (если умение или заклинание его даёт) и передвижение; реакция одна на раунд и возвращается в начале вашего хода.');
        return;
      }
      if (ts.me) {
        say(box, gemsText(ts));
        // в конце хода (Дух-защитник): до кнопки «Закончить ход»
        const endOffers = offers(ctx.hero, { t: 'turn-end' }, ctx.rules);
        if (endOffers.list.length) offersBlock(ctx, box, { list: endOffers.list, title: 'Перед концом хода можно' }, (n) => turnSheet(ctx, n));
        go('Закончить ход', [{ t: 'turn.end' }], () => 'Ход окончен. Реакция остаётся до начала вашего следующего хода.');
      } else {
        say(box, 'Ходят другие. Реакцией можно ответить на чужое действие: например, Щитом, когда по вам попали. Когда очередь дойдёт до вас, нажмите «Мой ход».');
        go('Мой ход', [{ t: 'turn.start' }], (r) => surgeWords(ctx, r?.out?.surge));
        // Воровские рефлексы: в первом раунде второй ход на инициативе − 10
        if (!secondWhy(ctx)) {
          say(box, `Воровские рефлексы: в первом раунде у вас ещё один ход${ts.init !== undefined ? `, на инициативе ${ts.init - 10}` : ', на инициативе − 10'}. Когда до него дойдёт очередь, нажмите «Второй ход».`);
          go('Второй ход', [{ t: 'turn.start', second: true }], undefined, 'go go-2');
        }
      }
      if (ts.init === undefined) go('Бросить инициативу', [{ t: 'roll.init', ...(ctx.adv ? { adv: ctx.adv } : {}) }], () => initLine(ctx), 'go go-2');
      box.append(el('p', 'drawer-foot', 'Бой закончился — ещё раз нажмите «Бой» внизу.'));
    },
  });
}

/** «Инициатива 17 (к20: 12)» из последнего броска. @param {any} ctx */
function initLine(ctx) {
  const r = [...(ctx.hero.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'init');
  return r ? `Инициатива ${r.total} (к20: ${d20Text(r)}).` : '';
}

/** Что осталось в ходу словами. @param {any} ts */
function gemsText(ts) {
  const left = [ts.action && 'действие', ts.bonus && 'бонусное действие', ts.reaction && 'реакция'].filter(Boolean);
  return left.length ? `Ваш ход. Осталось: ${left.join(', ')}.` : 'Действие и бонусное действие потрачены. Если больше ничего не делаете, закончите ход.';
}

/** Справка: как читать экран. */
function helpSheet(ctx) {
  ctx.drawer.show({
    title: 'Как устроен бой', sub: 'справка',
    body: (box) => {
      const legend = el('div', 'ft-legend');
      // цвет рамки кнопки = цена хода (знаков на кнопках нет, Алексей 2026-12-14)
      for (const [k, w, t] of [['ta', 'Действие', ': одно за ход. Атака, заклинание, Рывок, Уклонение.'], ['tb', 'Бонусное действие', ': одно за ход, только если умение или заклинание его даёт.'], ['tr', 'Реакция', ': одна до начала вашего следующего хода, можно и в чужой ход.']]) {
        const r = el('p', 'drawer-text ft-leg');
        const ws = el('span', 'mk-time mk-desc mk-' + k, w);
        ws.dataset.desc = k === 'tr' ? 'rule:reaction' : 'rule:action';
        ws.setAttribute('role', 'button');
        r.append(ws, t);
        legend.append(r);
      }
      box.append(legend);
      say(box, 'Рамка кнопки того же цвета, что монета: золотая тратит действие, оранжевая бонусное, аметистовая реакцию. Монета переворачивается стороной «потрачено», когда действие потрачено. Тусклая карточка всё равно нажимается: шторка скажет, что сделать.');
      say(box, 'Бой начинается золотой кнопкой «Начать бой» наверху или нажатием на вкладку «Бой» внизу, когда она уже открыта; заканчивается ещё одним нажатием на вкладку. В бою на месте кнопки монета хода: горят мечи — ваш ход, нажмите, когда закончили; песочные часы — ходят другие, нажмите, когда очередь дойдёт до вас. «↶» одним нажатием возвращает последний шаг.');
      say(box, 'Атака: «Бросить атаку», назовите число мастеру. Он скажет «попал» или «мимо»; после попадания лист сам предложит, что можно добавить к урону, и бросит урон одним разом.');
      say(box, 'Цели: «+ враг» добавляет цель одним нажатием, по нажатию на неё можно назвать её по-своему. Выбранная цель светится: атаки и метки (Сглаз, Метка охотника) идут по ней. Упала цель — отметьте это в её шторке, метку можно перенести.');
      say(box, 'Хиты: нажмите, чтобы записать урон или лечение. Лист сам проверит концентрацию и спасброски от смерти и скажет, чем можно ответить.');
      say(box, '«Отменить» возвращает последний шаг. Выпавшее на кубиках не отменяется.');
    },
  });
}

/** Подпись шага для «Отменить». @param {any} ctx @param {any} cmd */
function stepName(ctx, cmd) {
  if (!cmd) return 'последний шаг';
  const sp = (/** @type {string} */ id) => ctx.rules.spells.get(id)?.n;
  const act = (/** @type {string} */ id) => BASIC_ACTS.find((x) => x.id === id)?.n || ctx.sheet.acts.find((/** @type {any} */ a) => a.id === id)?.n || ctx.rules.acts.get(id)?.a?.n || id;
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
    case 'roll.death': return 'спасбросок от смерти';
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
function undoSheet(ctx) {
  ctx.drawer.show({
    title: 'Отменить',
    body: (box) => {
      if (!ctx.canUndo) { say(box, 'Отменять нечего: с открытия листа шагов не было.'); return; }
      say(box, `Вернуть: ${stepName(ctx, ctx.lastCmd)}. Лист станет таким, каким был до этого шага. Что выпало на кубиках, не отменяется: кубик честный.`);
      const b = btn('go', () => {
        const r = ctx.play({ t: 'undo' });
        ctx.redraw();
        if (r.no) { out.textContent = r.no.n; return; }
        undoSheet(ctx);
      });
      b.textContent = 'Отменить';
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
const pickedFoe = (ctx) => foesOf(ctx).pick?.id;

/** Метки героя на цели: имя эффекта и запись (для переноса). @param {any} ctx @param {string} foe */
function marksOn(ctx, foe) {
  return (ctx.hero.state?.act || []).filter((/** @type {any} */ a) => a.opts?.foe === foe).map((/** @type {any} */ a) => {
    const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : ctx.rules.acts.get(a.id)?.a;
    const eff = rec?.eff;
    return { a, n: rec?.n || a.id, move: eff?.foe?.move, spent: a.opts?.spent };
  });
}

/** Сколько целей видно в строке (остальные — «ещё N»). */
const FOES_ON_SCREEN = 3;

/** Строка целей боя: кнопки целей, «+ враг». Первое нажатие выбирает цель, второе открывает её шторку. */
function foesRow(ctx) {
  const { foes, pick } = foesOf(ctx);
  const row = el('div', 'ft-foes');
  row.setAttribute('aria-label', 'Цели боя');
  const alive = foes.filter((f) => !f.down);
  const down = foes.filter((f) => f.down);
  // живые по порядку, потом упавшие (у них могут ждать переноса метки); выбранная видна всегда
  const order = [...alive, ...down];
  let shown = order.length > FOES_ON_SCREEN ? order.slice(0, FOES_ON_SCREEN - 1) : order;
  if (pick && !shown.includes(pick)) shown = [...shown.slice(0, -1), pick];
  if (!foes.length) row.append(el('span', 'ft-foes-h', 'Цели боя: по кому бьёте'));
  for (const f of shown) row.append(foeChip(ctx, f, f === pick));
  if (shown.length < order.length) {
    const more = btn('ft-foe ft-foe-more', () => allFoesSheet(ctx));
    more.append(el('span', 'ft-foe-n', `ещё ${order.length - shown.length}`), el('span', 'ft-foe-m', 'все ›'));
    row.append(more);
  }
  const add = btn('ft-foe ft-add', () => {
    const r = ctx.play({ t: 'foe.add' });
    if (r.no) return;
    ctx.ui.foe = r.out.foe?.id;
    ctx.redraw();
  });
  add.append(el('span', 'ft-foe-n', '+ враг'));
  row.append(add);
  return row;
}

/** Кнопка цели: имя и метки на ней. */
function foeChip(ctx, f, on) {
  const marks = marksOn(ctx, f.id);
  const b = btn('ft-foe', () => {
    if (!on && !f.down) { ctx.ui.foe = f.id; ctx.redraw(); return; }
    foeSheet(ctx, f.id);
  });
  b.dataset.foe = f.id;
  if (on) { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); }
  if (f.down) b.classList.add('is-down');
  b.append(el('span', 'ft-foe-n', f.n));
  const sub = f.down ? (marks.some((m) => m.move) ? 'упал · перенести метку' : 'упал') : marks.map((m) => m.n).join(', ');
  if (sub) b.append(el('span', 'ft-foe-m', sub));
  return b;
}

/** Все цели (когда в строку не влезли). */
function allFoesSheet(ctx) {
  const { foes } = foesOf(ctx);
  ctx.drawer.show({
    title: 'Цели боя', sub: `${foes.length} ${plural(foes.length, 'цель', 'цели', 'целей')}`,
    body: (box) => {
      say(box, 'Нажмите цель, чтобы бить по ней. Ещё раз — её шторка: имя, «упала», перенос метки.');
      const list = el('div', 'ft-foe-list');
      for (const f of foes) list.append(foeChip(ctx, f, f.id === ctx.ui.foe));
      box.append(list);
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
              const b = btn('ft-chip', () => {
                const r = ctx.play({ t: 'mark.move', id: m.a.id, foe: o.id });
                if (r.no) { again(r.no.n); return; }
                const nf = o.id === 'new' ? r.out?.foe?.id || (ctx.hero.state?.foes || []).slice(-1)[0]?.id : o.id;
                if (nf) ctx.ui.foe = nf;
                again(`«${m.n}» перенесено.`);
              });
              b.textContent = `на ${o.n}`;
              to.append(b);
            }
            box.append(to);
          }
        }
      }
      const name = el('label', 'ft-name');
      name.append(el('span', 'tk-field-n', 'Имя цели'));
      const inp = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
      inp.value = f.n; inp.maxLength = 40; inp.enterKeyHint = 'done';
      const save = btn('ft-chip', () => {
        const v = inp.value.trim();
        if (!v || v === f.n) return;
        const r = ctx.play({ t: 'foe.name', foe: f.id, n: v });
        again(r.no ? r.no.n : 'Имя записано.');
      });
      save.textContent = 'Назвать';
      name.append(inp, save);
      box.append(name);
      const down = btn('go', () => {
        const r = ctx.play({ t: 'foe.down', foe: f.id, ...(f.down ? { up: true } : {}) });
        if (r.no) { again(r.no.n); return; }
        const ended = (r.out.down?.ended || []).map((/** @type {string} */ x) => ctx.rules.spells.get(x)?.n || ctx.rules.acts.get(x)?.a?.n || x);
        again(f.down ? 'Цель снова на ногах.' : ['У цели 0 хитов.', ended.length ? `Закончилось: ${ended.join(', ')}.` : '', r.out.down?.move?.length ? 'Метку можно перенести на другую цель кнопкой выше.' : ''].filter(Boolean).join(' '));
      });
      down.textContent = f.down ? 'Снова на ногах' : 'У цели 0 хитов';
      box.append(down);
      const off = btn('go go-2', () => {
        const r = ctx.play({ t: 'foe.off', foe: f.id });
        if (r.no) { again(r.no.n); return; }
        ctx.redraw();
        ctx.drawer.hide();
      });
      off.textContent = 'Ушла из боя';
      box.append(off);
    },
  });
}

// ——— хиты, класс доспеха, что действует ———

/** Хиты, класс доспеха и «действует сейчас». */
export function vitRow(ctx) {
  const row = el('div', 'row ft-vit');
  row.append(hpTile(ctx), acTile(ctx), nowTile(ctx) || el('span', 'ft-now-gap'));
  return row;
}

/** Плитка хитов: нажатие — ранили или вылечили; при 0 — спасброски от смерти. @param {any} ctx */
function hpTile(ctx) {
  const s = ctx.sheet;
  // в облике зверя урон сначала снимает хиты зверя: на плитке они, свои — мелко под ними
  const form = formNow(ctx);
  const hp = form ? form.hp : s.hp;
  const hpT = btn('tile ft-hp', () => hpSheet(ctx, hp.cur > 0 ? 'hurt' : 'death'));
  hpT.append(el('i', 'ft-heart'), el('span', 'tile-l', form ? 'Хиты зверя' : 'Хиты'));
  const v = el('span', 'tile-v');
  v.append(el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}`));
  if (hp.temp) v.append(el('small', 'ft-temp', `+${hp.temp}`));
  hpT.append(v);
  if (hp.cur > 0) {
    const bar = el('div', 'hp-bar');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
    bar.append(fill);
    hpT.append(bar, el('span', 'ft-hp-h', form ? `свои ${s.hp.cur} / ${s.hp.max}` : 'ранили · вылечили'));
  } else {
    hpT.classList.add('is-zero');
    hpT.append(deathPips(s.death), el('span', 'ft-hp-h', 'спасбросок от смерти'));
  }
  return hpT;
}

/** Плитка класса доспеха (в облике — зверя). @param {any} ctx */
function acTile(ctx) {
  const s = ctx.sheet;
  const form = formNow(ctx);
  const acV = form ? form.ac : s.ac;
  const ac = btn('tile ft-ac', () => acSheet(ctx));
  ac.append(el('span', 'tile-l', 'Класс доспеха'));
  const av = el('span', 'tile-v');
  av.append(el('b', '', `${acV}`));
  ac.append(av);
  return ac;
}

/** Ромбы спасбросков от смерти: три успеха, три провала. @param {{ok:number, fail:number}} d */
function deathPips(d) {
  const p = el('span', 'ft-death');
  for (let i = 0; i < 3; i++) { const x = el('i', 'ft-dp ft-dp-ok'); if (i < (d?.ok || 0)) x.classList.add('is-on'); p.append(x); }
  p.append(el('span', 'ft-death-gap'));
  for (let i = 0; i < 3; i++) { const x = el('i', 'ft-dp ft-dp-fail'); if (i < (d?.fail || 0)) x.classList.add('is-on'); p.append(x); }
  return p;
}

/** Имя действующего эффекта. @param {any} ctx @param {any} a */
export function actName(ctx, a) {
  if (a.src === 'other') return a.spell ? ctx.rules.spells.get(a.spell)?.n || a.spell : a.n || 'Эффект';
  if (a.src === 'spell') return ctx.rules.spells.get(a.id)?.n || a.id;
  if (a.src === 'basic' && a.id === 'ready' && a.opts?.spell) return `Подготовка: ${ctx.rules.spells.get(a.opts.spell)?.n || a.opts.spell}`;
  if (a.src === 'basic') return BASIC_ACTS.find((x) => x.id === a.id)?.n || a.id;
  return ctx.sheet.acts.find((/** @type {any} */ x) => x.id === a.id)?.n || ctx.rules.acts.get(a.id)?.a?.n || a.id;
}

/**
 * Знак концентрации в строке «Держу»: тот же рисунок и цвет, что на плитке и в описании (marks.js concSign); здесь он
 * ещё и медленно дышит кольцами (один тихий живой элемент, без мигания): заклинание держится прямо сейчас.
 */
function concRings() {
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
  const sp = (ctx.sheet.spells || []).find((/** @type {any} */ x) => x.id === id && x.dc !== undefined);
  return rec?.save && sp ? `Сл ${sp.dc}` : '';
}

/** Строка «Действует»: концентрация (кольца дышат), эффекты на себе и на целях, состояния.
 * Ничего не действует — строки нет (null). @returns {HTMLElement | null} */
function nowTile(ctx) {
  const st = ctx.hero.state || {};
  /** @type {any[]} */
  const acts = st.act || [];
  const conds = (st.cond || []).map((/** @type {any} */ c) => CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (c.id)]).filter(Boolean);
  const names = [...(st.conc ? [concName(ctx)] : []), ...acts.filter((a) => !a.conc).map((a) => actName(ctx, a)), ...conds];
  if (!names.length) return null;
  const b = btn('tile ft-now', () => nowSheet(ctx));
  if (st.conc) {
    b.classList.add('is-conc');
    b.append(concRings(), el('span', 'ft-now-v', soft(`Держу: ${names[0]}`)));
    const dc = heldDc(ctx);
    if (dc) b.append(el('span', 'ft-now-dc', dc));
  } else {
    b.append(el('span', 'tile-l', 'Действует'), el('span', 'ft-now-v', soft(names[0])));
  }
  if (names.length > 1) b.append(el('span', 'ft-now-h', `+${names.length - 1}`));
  if (conds.length) b.classList.add('is-cond');
  return b;
}

/** Что начнёт концентрацию эта команда: название или ''. @param {any} ctx @param {any} cmd */
function concStarts(ctx, cmd) {
  if (cmd.t === 'cast' && !cmd.held) {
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
 * Держать можно одно: если команда начнёт новую концентрацию, а старая держится, — спросить прямо в шторке.
 * Возвращает true, когда вопрос показан (команду пока не выполнять); «Сменить» вызовет go().
 * @param {any} ctx @param {HTMLElement} out куда поставить вопрос @param {any} cmd @param {() => void} go
 * @param {() => void} [_back] прежний параметр: шторку больше не очищаем, возвращать нечего
 */
export function concAsk(ctx, out, cmd, go, _back) {
  const st = ctx.hero.state || {};
  const nw = st.conc ? concStarts(ctx, cmd) : '';
  if (!nw) return false;
  const old = concName(ctx);
  // само заклинание концентрации не требует, но накладывают его дольше действия: держать прежнее в это время нельзя
  const rec = cmd.t === 'cast' ? ctx.rules.spells.get(cmd.spell) : null;
  const long = !!rec && !rec.conc && longStart(ctx, cmd);
  // то же заклинание ещё раз: не «сменить Паутину на Паутину», а наложить заново (прежняя закончится)
  const same = old === nw;
  const row = (/** @type {string} */ n, /** @type {string} */ h, /** @type {string} */ cls) => {
    const r = el('div', `ft-conc-row ${cls}`);
    const t = el('div', 'ft-conc-t');
    t.append(el('b', '', n), el('span', '', h));
    r.append(concRings(), t);
    return r;
  };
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
 * Окошко-уведомление поверх шторки (Алексей 2026-12-20: «не ещё одна шторка, а просто как уведомление»):
 * опускается сверху, ждёт выбора (само не уходит), описание в шторке под ним не сдвигается.
 * Все вопросы одного действия идут в этом же окошке по шагам: круг → смена концентрации → на кого…
 * Окошко уже открыто — оно не открывается второй раз, а показывает следующий шаг.
 * Нажали ответ, а следующего шага не появилось — окошко уезжает вверх само.
 * @param {HTMLElement} from элемент внутри шторки или окошка
 * @param {{title: string, body: HTMLElement, yes?: string, no?: string, onYes?: () => void, onNo?: () => void}} o
 * @returns {any} окошко: step(o) — следующий шаг, close() — убрать, run(fn) — ответ (закроет, если шага не будет)
 */
export function notice(from, o) {
  const host = /** @type {HTMLElement} */ (from.closest('.app-notice')?.parentElement
    || from.closest('.drawer-layer, .side-layer, .r2-layer')?.parentElement
    || document.querySelector('.drawer-layer')?.parentElement || document.body);
  const open = /** @type {any} */ (host.querySelector(':scope > .app-notice:not(.is-off) > .app-notice-card'));
  if (open?.step) { open.step(o); return open; }
  const layer = el('div', 'app-notice');
  const card = /** @type {any} */ (el('div', 'app-notice-card'));
  card.setAttribute('role', 'alertdialog');
  let gone = false;
  card.close = (/** @type {() => void} */ then = () => {}) => {
    if (!gone) {
      gone = true;
      layer.classList.remove('is-on');
      layer.classList.add('is-off');
      // смыкается к своей середине, как карточка (cards.css)
      setTimeout(() => layer.remove(), 280);
    }
    then();
  };
  let stepped = 0;
  /** ответ: выполнить; если он не открыл следующий шаг — окошко закрывается @param {() => void} fn */
  card.run = (fn) => {
    const was = stepped;
    fn();
    if (stepped === was) card.close();
  };
  card.step = (/** @type {typeof o} */ s) => {
    const h0 = stepped ? card.offsetHeight : 0;
    stepped++;
    const inner = el('div', 'app-notice-in');
    inner.append(el('b', 'app-notice-q', s.title), s.body);
    if (s.yes) {
      const yes = btn('go', () => card.run(s.onYes || (() => {})));
      yes.textContent = s.yes;
      inner.append(yes);
    }
    const no = btn('go go-2', () => card.close(s.onNo));
    no.textContent = s.no || 'Отмена';
    inner.append(no);
    card.replaceChildren(inner);
    if (h0) {
      // следующий шаг: окошко плавно меняет высоту, новое содержимое въезжает справа
      const h1 = card.offsetHeight;
      card.animate?.([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 220, easing: 'cubic-bezier(.3, 1.2, .5, 1)' });
      inner.animate?.([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
      placeAsk(layer, card); // новый шаг выше прежнего — окошко остаётся на экране
    }
  };
  card.step(o);
  layer.append(card);
  // нажатие мимо окошка: оно чуть вздрагивает — ждёт ответа
  layer.addEventListener('pointerdown', (e) => {
    if (e.target !== layer) return;
    card.classList.remove('is-nudge');
    void card.offsetWidth;
    card.classList.add('is-nudge');
  });
  // нажали название со справкой (источник на плитке): окошко уступает место описанию, выбор — снова «Использовать»
  layer.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-desc], [data-tip]')) card.close();
  });
  host.append(layer);
  // вопрос встаёт у нажатой кнопки и раскрывается от неё (engine/ui/cards.js)
  placeAsk(layer, card);
  requestAnimationFrame(() => layer.classList.add('is-on'));
  return card;
}

/** Шторка «Действует»: закончить эффект, прекратить концентрацию, встать, снять состояние. @param {any} ctx @param {string} [note] */
function nowSheet(ctx, note) {
  const st = ctx.hero.state || {};
  const again = (/** @type {string} */ n) => { ctx.redraw(); nowSheet(ctx, n); };
  ctx.drawer.show({
    title: 'Действует сейчас',
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      /** @type {any[]} */
      const acts = st.act || [];
      if (!acts.length && !(st.cond || []).length) say(box, 'Сейчас на вас ничего не действует. Заклинания с длительностью и состояния появятся здесь.');
      if (st.conc) say(box, 'Концентрация: одно заклинание за раз. Получили урон — лист сам бросит спасбросок Телосложения (Сл 10 или половина урона, если больше). Новое заклинание с концентрацией сменит старое: лист сначала спросит.');
      for (const a of acts) {
        const card = el('div', 'ft-act');
        const foe = a.opts?.foe ? (st.foes || []).find((/** @type {any} */ f) => f.id === a.opts.foe)?.n : '';
        const t = el('div', 'ft-act-t');
        const wayN = a.src === 'other' && a.opts?.way && a.spell ? onMeEff(ctx.rules.spells.get(a.spell)).pick?.find((/** @type {any} */ w) => w.id === a.opts.way)?.n : '';
        const other = a.src === 'other' ? [wayN ? `выбрано: ${wayN}` : '', a.by ? `наложил ${a.by}` : 'наложил другой', a.held ? 'концентрацию держит он' : ''] : [];
        // название нажимается: полное описание отдельной страницей, «Назад» сюда (Алексей 2026-12-14)
        t.append(descLink(ctx, actName(ctx, a), actRef(ctx, a)), el('span', '', [...other, a.conc ? 'концентрация' : '', a.left ? leftWords(a.left) : '', foe ? `на цели «${foe}»` : ''].filter(Boolean).join(' · ')));
        // что это делает с вами — словами (то, что лист не считает сам, тоже видно)
        if (a.src === 'other' && (a.spell || a.gift)) {
          const what = a.spell ? onMeNote(ctx.rules.spells.get(a.spell)) : /** @type {any} */ (GIFTS)[a.gift]?.note;
          if (what) t.append(el('small', 'ft-other-what', what));
        }
        const end = btn('ft-chip', () => {
          const r = ctx.play(a.conc ? { t: 'conc.drop' } : { t: 'act.end', id: a.id });
          again(r.no ? r.no.n : `«${actName(ctx, a)}» закончилось.`);
        });
        end.textContent = a.conc ? 'Прекратить' : 'Закончить';
        card.append(t, end);
        // мастер просит спасбросок концентрации без урона (волна, землетрясение): Сл 10
        if (a.conc && st.conc?.id === a.id) {
          const ask = btn('ft-chip', () => {
            /** @type {any} */
            let first;
            // итог — по броску в журнале: в лотке к нему могли применить вдохновение, Везунчик, «считать успехом»
            const say1 = (/** @type {any} */ r) => {
              if (r.cancelled) { again(''); return; }
              if (r.no) { again(r.no.n); return; }
              if (r.out?.conc) first = r;
              const c = first.out.conc;
              const e = logOf(ctx, c.roll);
              again((e ? e.ok : c.ok) ? `Концентрация удержана (спасбросок ${e?.total ?? ''}, нужно ${c.dc}).` : `Концентрация прервана (спасбросок ${e?.total ?? ''}, нужно ${c.dc}).`);
            };
            say1(ctx.play({ t: 'conc.check' }, say1));
          });
          ask.textContent = 'Мастер просит спасбросок';
          card.append(ask);
        }
        box.append(card);
        // своя область с уроном (Лунный луч, Духовные стражи): существо вошло в неё или начало там ход
        const zrec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : undefined;
        if (zrec?.zone) box.append(zoneRow(ctx, zrec, again));
      }
      for (const c of st.cond || []) {
        const card = el('div', 'ft-act');
        const t = el('div', 'ft-act-t');
        t.append(descLink(ctx, CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (c.id)] || c.id, 'cond:' + c.id), el('span', '', 'состояние'));
        card.append(t);
        if (c.id === 'prone') {
          const up = btn('ft-chip', () => {
            const r = ctx.play({ t: 'stand' });
            again(r.no ? r.no.n : `Вы встали: ушло ${r.out.move ?? 'полскорости'} футов передвижения.`);
          });
          up.textContent = 'Встать';
          card.append(up);
        }
        if (c.src !== 'zero') {
          const off = btn('ft-chip', () => {
            const r = ctx.play({ t: 'cond.off', id: c.id });
            again(r.no ? r.no.n : 'Снято.');
          });
          off.textContent = 'Снять';
          card.append(off);
        }
        box.append(card);
      }
      // эффект от другого (идея 4): Благословение от жреца, Щит веры от паладина — цифры листа поменяются сами
      const add = btn('go go-2', () => othersSheet(ctx, () => nowSheet(ctx)));
      add.textContent = 'На меня наложили…';
      const all = btn('go go-2', () => ctx.go('char'));
      all.textContent = 'Все состояния — на «Персонаже»';
      box.append(add, all);
      tipRow(ctx, box, ['conc']);
    },
  });
}

/**
 * Урон своей области: кто-то вошёл в неё впервые за ход или начал там ход. Ячейка и ход не тратятся.
 * @param {any} ctx @param {any} rec @param {(n: string) => void} again
 */
function zoneRow(ctx, rec, again) {
  const z = el('div', 'ft-zone');
  z.append(el('span', '', 'Кто-то вошёл в область или начал в ней ход'));
  /** @param {string} [save] */
  const hit = (save) => {
    const r = ctx.play({ t: 'zone.hit', id: rec.id, ...(save ? { save } : {}) });
    if (r.no) { again(r.no.n); return; }
    const o = r.out.zone;
    again(`${rec.n}: урон ${o.total}${o.saved ? ' (спасся)' : ''}.${rollsLine(ctx, r)}`);
  };
  const row = el('div', 'ft-types');
  if (rec.save) {
    const fail = btn('ft-chip ft-chip-go', () => hit('fail'));
    fail.textContent = 'Провалил спасбросок';
    const ok = btn('ft-chip', () => hit('ok'));
    ok.textContent = 'Спасся';
    row.append(fail, ok);
  } else {
    const b = btn('ft-chip ft-chip-go', () => hit());
    b.textContent = 'Урон';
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
 * Шторка «На меня наложили» плитками по смыслу (Алексей 2026-12-14: «в подобном стиле», как «Общие действия»):
 * группы — защита, броски, хиты, движение, против вас; в каждой самое частое; остальное поиском, найденное тоже плитками.
 * Нажатие на плитку — страница поверх: что делает с вами и кнопка «На меня» (кость, число или окно хитов).
 * @param {any} ctx @param {() => void} back
 */
export function othersSheet(ctx, back) {
  const all = onMeSpells(ctx.rules);
  const total = all.length + Object.keys(GIFTS).length;
  ctx.drawer.push({
    title: 'На меня наложили', sub: 'эффект от другого',
    body: (/** @type {HTMLElement} */ box) => {
      const wrap = el('div', 'ft-acts ft-onme-t');
      const find = /** @type {HTMLInputElement} */ (el('input', 'ft-input ft-find'));
      find.placeholder = `Найти среди ${total}: название или класс`;
      find.setAttribute('aria-label', 'Найти, что на вас наложили');
      const area = el('div', 'ft-onme-area');
      /** @param {any} r @param {string} k группа @param {boolean} short */
      const tile = (r, k, short) => {
        const card = el('div', 'ft-bact');
        card.dataset.onme = r.id;
        card.dataset.kind = k || 'other';
        const head = btn('ft-bact-h', () => { if (held) { held = false; return; } onMeDetail(ctx, r, back); });
        head.addEventListener('pointerdown', () => { held = false; });
        holdToPin(head, () => { held = true; pinToggle(r.id); });
        const t = el('span', 'ft-bact-t');
        t.append(el('b', 'ft-bact-n', r.n));
        if (short) t.append(el('span', '', ONME_SHORT[r.id] || (r.g ? giftShort(r.g) : onMeTagShort(r.sp))));
        const g = ONME_GROUPS.find((x) => x.k === k);
        head.append(lineIcon(ONME_ICON[r.id] || g?.ic || 'act-on-me', 'ft-bact-ic'), t);
        if (pins.includes(r.id)) { card.classList.add('is-pin'); head.append(lineIcon('on-pin', 'ft-onme-pin')); }
        if (onMeActive(ctx, r.id)) { card.classList.add('is-on'); const on = el('span', 'ft-onme-on', '✓'); on.title = 'действует'; on.setAttribute('aria-label', 'действует'); head.append(on); }
        card.append(head);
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
        sec.style.setProperty('--n', String(Math.min(3, ids.length)));
        const h = el('div', 'ft-bgroup-h');
        h.append(el('span', '', g.n));
        const tiles = el('div', 'ft-btiles');
        for (const id of ids) { const r = onMeRec(ctx, id); if (r) tiles.append(tile(r, g.k, short)); }
        sec.append(h, tiles);
        return sec;
      };
      const fit = (/** @type {HTMLElement} */ grid) => fitLabels(grid, '.ft-bact-t b', '--bt-fit', (n) => {
        const h = /** @type {HTMLElement} */ (n.closest('.ft-bact-h'));
        const cs = getComputedStyle(h);
        return h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      });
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
        } else {
          // записка: здесь только частое, остальное — поиском (Алексей 2026-12-14)
          // записка: здесь частое и своё, остальное — поиском; удержание закрепляет (Алексей 2026-12-14)
          area.append(el('p', 'ft-onme-hint', hintText || (pins.length
            ? 'Здесь ваши закреплённые (с булавкой) и частое. Удержите плитку — закрепить или открепить.'
            : 'Здесь самое частое. Нужное найдите поиском; удержите плитку — закрепится здесь.')));
          const lay = onMeLayout(pins.map((id) => { const r = onMeRec(ctx, id); return { id, k: r ? onMeGroup(r.g ? { id, ...r.g } : r.sp, !!r.g) : '' }; }));
          for (const x of lay) grid.append(group(x.g, x.ids, false));
          area.append(grid);
        }
        fit(grid);
      };
      find.addEventListener('input', draw);
      wrap.append(find, area);
      box.append(wrap);
      draw();
    },
  });
}

/** Короткая подпись дара без своей: лечение, временные хиты или чей (класс). @param {any} g */
function giftShort(g) {
  if (g.go) return g.go === 'temp' ? 'врем. хиты' : 'лечение';
  return String(g.who).split(' ')[0];
}

/** Короткая подпись найденного заклинания без своей: состояние или срок. @param {any} sp */
function onMeTagShort(sp) {
  const go = sp.on?.go;
  if (go) return go === 'heal' ? 'лечение' : go === 'cure' ? 'снимает' : 'к жизни';
  const t = onMeTags(sp);
  return t.startsWith('состояние: ') ? t.slice(11) : t.split(' · ').pop() || '';
}

/**
 * Страница плитки «На меня наложили»: что делает с вами, кто наложил (по желанию), кнопка «На меня».
 * @param {any} ctx @param {any} r {id, sp?|g?, n} @param {() => void} back
 */
function onMeDetail(ctx, r, back) {
  const sp = r.sp, g = r.g;
  ctx.drawer.push({
    title: r.n, sub: g ? g.who : onMeTags(sp),
    body: (/** @type {HTMLElement} */ box) => {
      const wrap = el('div', 'ft-acts is-detail ft-onme-d');
      const k = onMeGroup(g ? { id: r.id, ...g } : sp, !!g);
      const top = el('div', 'ft-bact-top');
      top.append(lineIcon(ONME_ICON[r.id] || ONME_GROUPS.find((x) => x.k === k)?.ic || 'act-on-me', 'ft-bact-ic'), el('p', 'drawer-text', g ? g.note : onMeNote(sp)));
      wrap.append(top);
      if (onMeActive(ctx, r.id)) wrap.append(el('p', 'ft-note', 'Уже действует. Наложили снова — новое заменит прежнее.'));
      const byLab = el('label', 'ft-num ft-text');
      byLab.append(el('span', 'tk-field-n', 'Кто наложил (по желанию)'));
      const by = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
      by.maxLength = 40;
      by.placeholder = 'Жрец, паладин…';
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
        const b = btn('ft-chip', () => send({ gift: r.id, die: d }));
        b.textContent = `${g.sign === -1 ? '−' : ''}к${d}`;
        row.append(b);
      } else if (g && g.nums) for (const v of g.nums) {
        const b = btn('ft-chip', () => send({ gift: r.id, num: v }));
        b.textContent = `${g.sign === -1 ? '−' : '+'}${v}`;
        row.append(b);
      }
      const go = g ? g.go : sp.on?.go;
      if (go === 'cure') {
        const b = btn('go', () => nowSheet(ctx, sp.on.note));
        b.textContent = 'Открыть «Действует»';
        wrap.append(out, b);
      } else if (go) {
        const temp = go === 'temp';
        const b = btn('go', () => hpSheet(ctx, temp ? 'temp' : 'heal', { note: `${r.n}: ${g ? g.note : sp.on.note}` }));
        b.textContent = temp ? 'Вписать временные хиты' : 'Вписать лечение';
        wrap.append(out, b);
      } else {
        if (row.children.length) { wrap.append(byLab, el('span', 'tk-field-n', g.dice ? 'Какая кость?' : 'Какое число?'), row, out); }
        else {
          const b = btn('go', () => send(g ? { gift: r.id } : { spell: r.id }));
          b.textContent = 'Наложено на меня';
          wrap.append(byLab, out, b);
        }
      }
      box.append(wrap);
    },
  });
}

/** «осталось 1 час» или срок-слово без «осталось» («до следующего броска»). @param {string} t */
const leftWords = (t) => (SPAN_WORDS[t] ? SPAN_WORDS[t] : `осталось ${span(t)}`);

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
 * @param {any} ctx @param {'hurt'|'heal'|'temp'|'death'} mode @param {{note?: string, after?: any, surge?: boolean}} [st]
 */
export function hpSheet(ctx, mode, st = {}) {
  const s = ctx.sheet;
  const hp = s.hp;
  ctx.drawer.show({
    title: 'Хиты', sub: `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
    body: (box) => {
      const seg = el('div', 'row mode ft-seg');
      seg.setAttribute('role', 'tablist');
      /** @type {[string, string][]} */
      const modes = [['hurt', 'Ранили'], ['heal', 'Вылечили'], ['temp', 'Временные']];
      if (hp.cur <= 0) modes.unshift(['death', 'При смерти']);
      seg.style.gridTemplateColumns = `repeat(${modes.length}, 1fr)`;
      for (const [k, n] of modes) {
        const b = btn('mode-b', () => hpSheet(ctx, /** @type {any} */ (k)));
        b.textContent = n;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(mode === k));
        if (mode === k) b.classList.add('is-on');
        seg.append(b);
      }
      box.append(seg);
      if (st.note) { const p = el('p', 'ft-note'); defenseInto(ctx, p, st.note); box.append(p); }
      if (st.surge) box.append(surgeAsk(ctx));
      // «что можно сейчас» — только то, что можно сделать (Алексей 2026-12-13: «если что-то можешь сделать»)
      if (st.after) {
        const list = st.after.list.filter((/** @type {any} */ o) => o.can);
        if (list.length) offersBlock(ctx, box, { ...st.after, list }, (n) => hpSheet(ctx, mode, { note: n }));
      }
      // Все вкладки одной высоты (Алексей 2026-12-13: «при переключении мерцает из-за того, что меняется высота»):
      // все части на миг кладутся в одну ячейку сетки, ячейка встаёт по самой высокой; эту высоту запоминаем,
      // лишние части убираем. Всё — до того, как шторку видно (она ещё за краем или уже открыта с прошлой вкладкой).
      const stack = el('div', 'hp-stack');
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

/** Поле числа: крупное, цифровая клавиатура. @param {string} label */
export function numField(label) {
  const lab = el('label', 'ft-num');
  lab.append(el('span', 'tk-field-n', label));
  const inp = /** @type {HTMLInputElement} */ (el('input', 'ft-input ft-input-n'));
  inp.type = 'number'; inp.inputMode = 'numeric'; inp.min = '0'; inp.max = '999'; inp.enterKeyHint = 'done';
  lab.append(inp);
  return { lab, inp };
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
  if (list.includes('imm')) return `${NAME.imm} к виду «${word}»${from('imm')}: ${when === 'after' ? 'урона нет' : HOW.imm}.`;
  if (list.includes('both') || (list.includes('res') && list.includes('vuln'))) return `Сопротивление и уязвимость к виду «${word}» гасят друг друга: урон как есть.`;
  if (list.includes('res')) return `${NAME.res} к виду «${word}»${from('res')}: ${when === 'after' ? 'урон уменьшен вдвое' : HOW.res}.`;
  if (list.includes('vuln')) return `${NAME.vuln} к виду «${word}»${from('vuln')}: ${when === 'after' ? 'урон удвоен' : HOW.vuln}.`;
  return `К виду «${word}» особой защиты нет: урон как есть.`;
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

/** @param {any} ctx @param {HTMLElement} box @param {boolean} [done] урон уже записан: «до урона» не показываем */
function hurtPart(ctx, box, done) {
  // реакции «по вам попали» (до урона): Щит, Парирование… — только если у героя такие есть
  const hit = offers(ctx.hero, { t: 'hit' }, ctx.rules);
  // Невероятное уклонение делит урон в самой записи: переключатель ниже, а не кнопка «до урона»
  const rawOf = (/** @type {string} */ id) => ctx.rules.acts.get(id)?.a;
  const dodgeAct = ctx.sheet.acts.find((/** @type {any} */ a) => a.ok !== false && rawOf(a.id)?.hook === 'half-dmg');
  const halfSave = ctx.sheet.acts.some((/** @type {any} */ a) => a.ok !== false && /** @type {string[]} */ ([]).concat(rawOf(a.id)?.when).includes('half-save'));
  // только то, что можно сделать сейчас (Алексей 2026-12-13): нет ячейки или реакции — строки нет
  hit.list = hit.list.filter((/** @type {any} */ o) => o.can && rawOf(o.id)?.hook !== 'half-dmg');
  if (hit.list.length && !done) {
    const sec = el('div', 'ft-before');
    sec.append(el('h3', 'ft-h3', 'По вам попали? До урона можно ответить'));
    offersBlock(ctx, sec, { list: hit.list }, (n) => hpSheet(ctx, 'hurt', { note: n }), true);
    box.append(sec);
  }
  const { lab, inp } = numField('Сколько урона');
  box.append(lab);
  box.append(el('h3', 'ft-h3', 'Вид урона'));
  const types = el('div', 'ft-types');
  /** @type {string|undefined} */
  let type;
  // защита героя к выбранному виду: заранее видно, что лист учтёт (идея 5 из сравнения с Foundry)
  const defNote = el('p', 'drawer-text ft-def');
  const showDef = () => defenseInto(ctx, defNote, type ? defenseWords(ctx.sheet, type, 'before') : 'Вид урона важен для сопротивлений: не помните — не выбирайте.');
  for (const [k, n] of Object.entries(DAMAGE)) {
    const b = btn('ft-chip', () => {
      type = type === k ? undefined : k;
      for (const x of types.children) x.classList.toggle('is-on', /** @type {HTMLElement} */ (x).dataset.t === type);
      showDef();
    });
    b.dataset.t = k;
    b.dataset.dmg = k;
    // у героя есть защита к этому виду — тонкая пометка на кнопке
    const def = ['imm', 'res', 'vuln'].find((x) => ctx.sheet.defense?.[x]?.includes(k));
    if (def) b.dataset.def = def;
    b.textContent = n;
    dmgMark(b, k);
    types.append(b);
  }
  box.append(types);
  showDef();
  box.append(defNote);
  /** @type {'ok'|'fail'|undefined} */
  let dex;
  let dodge = false;
  /** @type {HTMLElement[]} */
  const dexChips = [];
  /** @type {HTMLElement|undefined} */
  let dodgeChip;
  const mark = () => {
    for (const x of dexChips) x.classList.toggle('is-on', x.dataset.dex === dex);
    dodgeChip?.classList.toggle('is-on', dodge);
  };
  if (halfSave) {
    // Увёртливость, Мастер щитов: вопрос про спасбросок только тому, у кого урон был от эффекта «на половину при успехе» (шаг 6 доделки):
    // одна строка-переключатель, а «Удался / Провален» открываются по нажатию
    const ask = btn('ft-chip ft-half', () => {
      const open = row.hidden;
      row.hidden = !open;
      ask.classList.toggle('is-on', open);
      ask.setAttribute('aria-expanded', String(open));
      if (!open) { dex = undefined; mark(); }
    });
    ask.textContent = 'Урон от эффекта со спасброском Ловкости «на половину»';
    ask.setAttribute('aria-expanded', 'false');
    const row = el('div', 'ft-types');
    row.hidden = true;
    for (const [k, n] of [['ok', 'Спасбросок удался'], ['fail', 'Спасбросок провален']]) {
      const b = btn('ft-chip', () => { dex = dex === k ? undefined : /** @type {any} */ (k); if (dex) dodge = false; mark(); });
      b.dataset.dex = k;
      b.textContent = n;
      dexChips.push(b);
      row.append(b);
    }
    box.append(ask, row);
    const hint = el('p', 'drawer-text');
    hint.textContent = 'Впишите полный урон, который назвал мастер: Увёртливость сама оставит половину или ноль.';
    row.append(hint);
  }
  if (dodgeAct) {
    dodgeChip = btn('ft-chip ft-dodge', () => { dodge = !dodge; if (dodge) dex = undefined; mark(); });
    dodgeChip.textContent = `${rawOf(dodgeAct.id)?.n || 'Невероятное уклонение'}: урон атаки вдвое, тратит реакцию`;
    box.append(dodgeChip);
  }
  const out = el('p', 'ft-note');
  /** @param {any} extra */
  const send = (extra = {}) => {
    const n = Number(inp.value);
    if (!Number.isInteger(n) || n <= 0) { out.textContent = 'Впишите, сколько урона назвал мастер.'; inp.focus(); return; }
    const cmd = { t: 'hp.damage', n, ...(type ? { type } : {}), ...(dex ? { dex } : {}), ...(dodge ? { dodge: true } : {}), ...extra };
    // спасбросок концентрации лежит в лотке: к нему применили что-то до броска или после (вдохновение, Везунчик) — итог
    // в окне тот же, что в лотке; «Отменить бросок» вернул героя до урона — окно снова ждёт урон
    /** @type {any} */
    let first;
    let closed = false;
    const r = ctx.play(cmd, (r2) => {
      if (r2.cancelled) { if (!closed) hpSheet(ctx, 'hurt'); else ctx.redraw(); return; }
      if (r2.no) return;
      // бросок прошёл заново (урон тоже): новый итог; поменяли только кубик — итог урона прежний
      if (r2.out?.taken !== undefined) first = r2;
      ctx.redraw();
      if (!closed) shown(first);
    });
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, cmd, (c2) => send({ ...extra, [r.no.need.field]: c2[r.no.need.field] })); return; }
      out.textContent = r.no.n;
      return;
    }
    first = r;
    ctx.redraw();
    shown(r);
    /** @param {any} r */
    function shown(r) {
      const sh = ctx.sheet;
      const parts = [`Получено ${r.out.taken ?? n}.`];
      if (dodge) parts.push('Уклонение: урон вдвое.');
      else if (dex) { if ((r.out.taken ?? n) === 0) parts.push('Спасбросок удался: урона нет.'); }
      else if (r.out.def) parts.push(defenseWords(ctx.sheet, r.out.def, 'after'));
      else if ((r.out.taken ?? n) < n) parts.push('Часть урона поглотили временные хиты.');
      // урон записан как есть, отвечать нечем: окно закрывается само (проверка 2026-12-18), хиты видны в шапке;
      // итог спасброска концентрации показал лоток. Защита, уклонение, временные хиты — остаёмся и объясняем
      const plain = parts.length === 1;
      // удержана ли — по самому броску в журнале: после Везунчика или «считать успехом» он уже другой
      const ce = r.out.conc ? logOf(ctx, r.out.conc.roll) : null;
      if (r.out.conc) parts.push((ce ? ce.ok : r.out.conc.ok) ? `Концентрация удержана (спасбросок ${ce?.total ?? ''}, нужно ${r.out.conc.dc}).` : `Концентрация прервана (спасбросок ${ce?.total ?? ''}, нужно ${r.out.conc.dc}).`);
      // на нуле объяснение спасбросков от смерти уже в самой вкладке «При смерти» — второй раз не пишем
      const after = offers(ctx.hero, { t: 'damage', n: r.out.taken ?? n, ...(type ? { type } : {}) }, ctx.rules);
      // хиты на нуле: Сила перед смертью, Некротическая оболочка, Пылающее возрождение (само — уже сработало)
      if (sh.hp.cur <= 0) after.list.push(...offers(ctx.hero, { t: 'zero' }, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto));
      if (plain && sh.hp.cur > 0 && !after.list.some((/** @type {any} */ o) => o.can)) { closed = true; ctx.drawer.hide(); return; }
      hpSheet(ctx, sh.hp.cur > 0 ? 'hurt' : 'death', { note: parts.join(' '), after: after.list.length ? { list: after.list, title: 'Можно ответить сейчас' } : undefined });
    }
  };
  tipRow(ctx, box, ['res', 'temp', 'conc', 'zero']);
  const go = btn('go', () => send());
  go.textContent = 'Записать урон';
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
  const out = el('p', 'ft-note');
  const care = selfCare(ctx.hero, mode, ctx.rules);
  if (care.length) {
    box.append(el('h3', 'ft-h3', mode === 'heal' ? 'Или вылечите себя сами' : 'Или дайте их себе сами'));
    careBlock(ctx, box, care, mode, out);
  }
  if (mode === 'temp') box.append(el('p', 'hp-rule', 'Временные хиты тратятся первыми и не складываются: остаётся больший запас.'));
  const free = el('div', 'hp-free');
  free.append(hpArt(mode));
  box.append(free);
  const go = btn('go', () => {
    const n = Number(inp.value);
    if (!Number.isInteger(n) || n <= 0) { out.textContent = 'Впишите число.'; inp.focus(); return; }
    const r = ctx.play({ t: mode === 'heal' ? 'hp.heal' : 'hp.temp', n });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    hpSheet(ctx, mode, { note: mode === 'heal' ? `Вылечено ${r.out.healed ?? n}. Хиты: ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}.` : `Временные хиты: ${ctx.sheet.hp.temp}.` });
  });
  go.textContent = mode === 'heal' ? 'Вылечить' : 'Получить временные хиты';
  const stick = el('div', 'ft-sticky hp-foot');
  stick.append(go, out);
  box.append(stick);
}

/**
 * Строки «сделать для себя»: имя со знаком цены хода, сколько даёт, кнопка (у заклинания — по кнопке на каждый круг ячейки).
 * @param {any} ctx @param {HTMLElement} box @param {any[]} care selfCare @param {'heal'|'temp'} mode @param {HTMLElement} out
 */
function careBlock(ctx, box, care, mode, out) {
  const sec = el('div', 'ft-offers hp-care');
  for (const x of care) {
    const card = el('div', 'ft-offer');
    card.dataset.care = x.id;
    const t = el('div', 'ft-offer-t');
    const n = el('b', '');
    const sign = costSign(x.cost);
    if (sign) n.append(sign, ' ');
    n.append(nameNode(x.n));
    t.append(n);
    const what = mode === 'heal' ? `лечение ${dd(x.heal)}` : `временные хиты ${dd(x.thp)}`;
    const left = x.qty ? `в сумке ${x.qty}` : x.left ? leftOf(x.left.n, x.left.max) : '';
    t.append(el('span', '', [what, left].filter(Boolean).join(' · ')));
    card.append(t);
    const btns = el('div', 'hp-care-b');
    /** @param {any} cmd @param {string} label */
    const add = (cmd, label) => {
      const b = btn('ft-chip ft-chip-go', () => careRun(ctx, x, cmd, mode, out));
      b.textContent = label;
      btns.append(b);
    };
    if (x.slots?.length > 1) for (const l of x.slots) add({ ...x.cmd, slot: l }, roman(l));
    else if (x.slots?.length) add(x.cmd, `Ячейкой ${roman(x.cmd.slot)}`);
    else add(x.cmd, x.word || 'Сделать');
    card.append(btns);
    sec.append(card);
  }
  box.append(sec);
}

/**
 * Сделать для себя: смена концентрации и вопросы команды — прямо в шторке; итог — строкой над вкладками.
 * @param {any} ctx @param {any} x @param {any} cmd @param {'heal'|'temp'} mode @param {HTMLElement} out
 */
function careRun(ctx, x, cmd, mode, out) {
  let swapOk = false;
  /** @param {any} c */
  const send = (c) => {
    if (!swapOk && concAsk(ctx, out, c, () => { swapOk = true; send(c); })) return;
    const was = { cur: ctx.sheet.hp.cur, temp: ctx.sheet.hp.temp || 0 };
    const r = ctx.play(c);
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
      noLine(ctx, out, r.no, () => hpSheet(ctx, mode));
      return;
    }
    ctx.redraw();
    const hp = ctx.sheet.hp;
    let note;
    if (r.out?.scroll?.did === 'failed') note = `${x.n}: проверка не удалась, свиток сгорел впустую.`;
    else if (mode === 'heal') {
      const got = hp.cur - was.cur;
      note = got > 0 ? `${x.n}: +${got} ${plural(got, 'хит', 'хита', 'хитов')}. Хиты: ${hp.cur} из ${hp.max}.` : `${x.n}: сделано. Хиты и так полные: ${hp.cur} из ${hp.max}.`;
    } else {
      const now = hp.temp || 0;
      note = now !== was.temp ? `${x.n}: временные хиты ${now}.` : `${x.n}: сделано. Выпало не больше, чем было: остались прежние ${now}.`;
    }
    hpSheet(ctx, mode, { note, surge: !!r.out?.cast?.surgeAsk });
  };
  send(cmd);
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
  <radialGradient id="hpGlowH" cx="50%" cy="58%" r="50%"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".34"/><stop offset=".55" stop-color="#e9d58e" stop-opacity=".1"/><stop offset="1" stop-color="#e9d58e" stop-opacity="0"/></radialGradient>
  <linearGradient id="hpLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4f0c2"/><stop offset="1" stop-color="#a9c98a"/></linearGradient>
</defs>
<ellipse cx="100" cy="70" rx="92" ry="52" fill="url(#hpGlowH)"/>
<g fill="none" stroke="#d9e7b8" stroke-linecap="round" stroke-opacity=".55">
  <path d="M100 116 C 99 96, 96 80, 101 62 S 106 34, 100 18" stroke-width="2.2"/>
</g>
<g fill="url(#hpLeaf)" fill-opacity=".42" stroke="#eef6d6" stroke-opacity=".5" stroke-width=".8">
  <path d="M100 92 C 86 92, 72 84, 66 72 C 80 70, 94 78, 100 92 Z"/>
  <path d="M101 80 C 114 80, 128 72, 134 60 C 120 58, 106 66, 101 80 Z"/>
  <path d="M101 62 C 90 60, 80 52, 77 42 C 89 42, 98 50, 101 62 Z"/>
  <path d="M102 48 C 112 46, 120 38, 122 29 C 112 29, 104 37, 102 48 Z"/>
  <path d="M100 19 C 95 14, 95 7, 100 2 C 105 7, 105 14, 100 19 Z"/>
</g>
<g stroke="#f4f9e4" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round">
  <path d="M98 89 L 72 73"/><path d="M103 78 L 128 61"/><path d="M99 60 L 81 44"/><path d="M104 46 L 119 31"/>
</g>
<g fill="#fff3cf" fill-opacity=".55">
  <circle cx="62" cy="40" r="1.4"/><circle cx="142" cy="44" r="1.1"/><circle cx="128" cy="18" r="1"/><circle cx="74" cy="22" r="0.9"/><circle cx="150" cy="80" r="1.2"/><circle cx="52" cy="86" r="1"/>
</g>`;

/** Оберег: три тонких кольца вокруг светлого ядра, руны-штрихи по среднему кольцу, мягкое голубое сияние. */
const TEMP_ART = `
<defs>
  <radialGradient id="hpGlowT" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d8ecff" stop-opacity=".22"/><stop offset=".6" stop-color="#b9d6f2" stop-opacity=".06"/><stop offset="1" stop-color="#b9d6f2" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="100" cy="60" rx="80" ry="54" fill="url(#hpGlowT)"/>
<g fill="none" stroke="#dcecff" stroke-linecap="round">
  <circle cx="100" cy="60" r="46" stroke-opacity=".12" stroke-width=".8"/>
  <circle cx="100" cy="60" r="35" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="7 6"/>
  <circle cx="100" cy="60" r="24" stroke-opacity=".3" stroke-width="1"/>
</g>
<path d="M100 45 C 109 48, 113 49, 113 55 C 113 64, 107 70, 100 74 C 93 70, 87 64, 87 55 C 87 49, 91 48, 100 45 Z" fill="#e6f2ff" fill-opacity=".14" stroke="#f0f7ff" stroke-opacity=".38" stroke-width=".9"/>
<path d="M100 51 C 104 55, 106 59, 100 68 C 94 59, 96 55, 100 51 Z" fill="#f6fbff" fill-opacity=".22"/>
<g fill="#eef6ff" fill-opacity=".35">
  <circle cx="100" cy="14" r="1.1"/><circle cx="146" cy="60" r="1.1"/><circle cx="100" cy="106" r="1.1"/><circle cx="54" cy="60" r="1.1"/>
  <circle cx="125" cy="31" r=".8"/><circle cx="125" cy="89" r=".8"/><circle cx="75" cy="89" r=".8"/><circle cx="75" cy="31" r=".8"/>
</g>`;

/** При смерти: ромбы, спасбросок, стабилизация. */
function deathPart(ctx, box) {
  const d = ctx.sheet.death || { ok: 0, fail: 0 };
  box.append(deathPips(d));
  say(box, 'В начале своего хода бросьте спасбросок от смерти: 10 и больше — успех, меньше — провал. Три успеха — вы стабильны, три провала — смерть. 20 на кубике — встаёте с 1 хитом, 1 — два провала. Урон при 0 хитов — провал, критический — два.');
  const out = el('p', 'ft-note');
  const roll = btn('go', () => {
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
  roll.textContent = 'Спасбросок от смерти';
  const stab = btn('go go-2', () => {
    const r = ctx.play({ t: 'death.stable' });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    hpSheet(ctx, 'death', { note: 'Вы стабильны: спасброски больше не нужны. Через 1к4 часа очнётесь с 1 хитом, если раньше не вылечат.' });
  });
  stab.textContent = 'Меня стабилизировали';
  box.append(roll, stab);
  // Мёртвого героя возвращает только мастер: говорит число хитов, по умолчанию 1
  if (d.dead) {
    const { lab, inp } = numField('Хитов после возвращения');
    inp.min = '1'; inp.value = '1';
    const up = btn('go go-2', () => {
      const n = Math.max(1, Math.floor(Number(inp.value) || 1));
      const r = ctx.play({ t: 'death.revive', n });
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
      hpSheet(ctx, 'hurt', { note: `Мастер вернул вас: ${ctx.sheet.hp.cur} хит. Спасброски от смерти сброшены.` });
    });
    up.textContent = 'Меня воскресил мастер';
    box.append(lab, up);
  }
  box.append(out);
}

// ——— «что можно сейчас»: реакции и умения после события ———

/**
 * Предложения ядра кнопками. Нельзя — строка «что сделать». После нажатия — заново с подписью.
 * @param {any} ctx @param {HTMLElement} box @param {{list: any[], title?: string}} o @param {(note: string) => void} done
 * @param {boolean} [bare] без заголовка
 */
function offersBlock(ctx, box, o, done, bare) {
  const sec = el('div', 'ft-offers');
  if (!bare) sec.append(el('h3', 'ft-h3', o.title || 'Можно сейчас'));
  for (const x of o.list) {
    const card = el('div', 'ft-offer');
    if (!x.can) card.classList.add('is-no');
    const t = el('div', 'ft-offer-t');
    const n = el('b', '');
    const sign = costSign(x.cost);
    if (sign) n.append(sign, ' ');
    n.append(nameNode(x.n));
    t.append(n);
    const facts = offerFacts(x);
    if (facts) t.append(el('span', '', facts));
    if (x.ask?.length) t.append(el('span', 'ft-ask', `Если ${x.ask.join('; ')}.`));
    if (!x.can && x.no) t.append(el('span', 'ft-no', x.no.n));
    card.append(t);
    if (x.can && !x.auto && x.cmd?.t) {
      const b = btn('ft-chip ft-chip-go', () => {
        const r = ctx.play(x.cmd);
        ctx.redraw();
        done(r.no ? r.no.n : `${x.n}: готово.${rollsLine(ctx, r)}`);
      });
      b.textContent = x.slots?.length ? `Ячейкой ${roman(x.cmd.slot)}` : 'Сделать';
      card.append(b);
    }
    sec.append(card);
  }
  box.append(sec);
}

/** Урон, спасбросок, кость предложения словами. @param {any} x */
function offerFacts(x) {
  const p = [];
  if (x.auto) p.push('само');
  if (x.dmg?.length) p.push(x.dmg.map((/** @type {any} */ d) => `${dd(d.d)} ${dmgWord(d.t)}`.trim()).join(' + '));
  if (x.save) p.push(`спасбросок ${AB_SAVE[x.save.ab] || x.save.ab}, Сл ${x.save.dc}`);
  if (x.roll) p.push(`кость ${dd(x.roll)}`);
  if (x.heal) p.push(`лечение ${dd(x.heal)}`);
  if (x.note) p.push(x.note);
  return p.join(' · ');
}

/** Что выпало в ответе ядра: урон и броски одной строкой. @param {any} ctx @param {any} r */
export function rollsLine(ctx, r) {
  const ids = [...(r.out?.cast?.rolls || []), ...(r.out?.dmg || [])];
  const rolls = ids.map((/** @type {string} */ id) => logOf(ctx, id)).filter(Boolean);
  if (!rolls.length) return '';
  // лечение и временные хиты — не урон: своими словами (раньше «Лечение ран» отвечало «Урон 9»)
  /** @param {(x: any) => boolean} f */
  const sum = (f) => rolls.filter(f).reduce((/** @type {number} */ a, /** @type {any} */ x) => a + x.total, 0);
  const heal = sum((x) => x.kind === 'heal');
  const thp = sum((x) => x.kind === 'thp');
  const total = sum((x) => x.kind !== 'attack' && x.kind !== 'heal' && x.kind !== 'thp');
  return `${total ? ` Урон ${total}.` : ''}${heal ? ` Лечение ${heal}.` : ''}${thp ? ` Временные хиты ${thp}.` : ''}`;
}

/**
 * Ядро спрашивает, чего не хватает (need): кнопки вариантов, нажатие повторяет команду.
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
    creatureSheet(ctx, { title: of || no.n, text: of && no.n !== of && no.need.n !== 'Существо' ? no.n : '', from: no.need.from, pick: (id, slot) => {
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
    creatureChooser(ctx, box, no.need.from, (id) => { box.remove(); retry(withField(cmd, f, id)); });
    return;
  }
  // компонент с ценой: только подходящее из сумки, остальное за отдельной строкой (engine/ui/asks.js)
  if (f === 'comp') { compAsk(ctx, out, no.need, (v) => retry(v === undefined ? cmd : withField(cmd, f, v))); return; }
  if (isLongNum(no.need)) { numAsk(ctx, out, no, (v) => retry(withField(cmd, f, v))); return; }
  const wrap = el('div', 'ft-types');
  // вопрос действия — во всплывающем окошке (Алексей 2026-12-20), ответ кнопкой; в шторке ничего не сдвигается
  const pop = !!out.isConnected && !!out.closest('.drawer-layer, .side-layer, .app-notice');
  /** @type {any} */
  let card = null;
  for (const v of no.need.from || []) {
    const b = btn('ft-chip', () => {
      const c = withField(cmd, f, v);
      if (card) card.run(() => retry(c)); else retry(c);
    });
    b.textContent = no.need.words?.[v] ?? needWord(ctx, f, v);
    wrap.append(b);
  }
  if (pop) {
    out.replaceChildren();
    card = notice(out, { title: no.n, body: wrap });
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
  if (f === 'foe' || f.startsWith('saves.')) return 'Выбрать цель';
  if (f === 'scroll') return 'Выбрать заклинание';
  const n = String(need.n || 'вариант').split(/[:,(]/)[0].trim();
  const low = n[0].toLowerCase() + n.slice(1);
  return `Выбрать${/^(сколько|на кого|что)/.test(low) ? ',' : ''} ${low}`;
}

/** Умение оплатит атаку: выбирать, чем бить, или бить одним. @param {any} ctx @param {{only: string}|undefined} g */
function grantLabel(ctx, g) {
  if (!g) return undefined;
  const n = attackList(ctx).filter((x) => held(ctx, x) && x.kind !== 'spell' && grantOk(g.only, x)).length;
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
  if (f === 'foe') return v === 'new' ? 'Новая цель' : (ctx.hero.state?.foes || []).find((/** @type {any} */ x) => x.id === v)?.n || String(v);
  if (f === 'creature') return ctx.rules.creatures?.get?.(v)?.n || String(v);
  if (f.startsWith('pick.')) return pickWord(ctx, f.slice(5), v);
  if (f === 'type' || f === 'to') return DAMAGE[/** @type {keyof typeof DAMAGE} */ (v)] || String(v);
  if (f === 'as') return CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (v)] || String(v);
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

/** Нельзя: что сделать — и кнопка туда, где это решается (завет 9). @param {any} ctx @param {HTMLElement} out @param {any} no @param {() => void} again */
export function noLine(ctx, out, no, again) {
  out.replaceChildren(el('span', '', no.n));
  /** шаг, который сам убирает помеху; не вышел и он — его слова встают на место прежних @param {any} cmd */
  const step = (cmd) => { const r = ctx.play(cmd); ctx.redraw(); if (r.no) noLine(ctx, out, r.no, again); else again(); };
  /** @type {Record<string, [string, () => void]>} */
  const GO = {
    'turn.end': ['Закончить ход', () => step({ t: 'turn.end' })],
    'turn.start': ['Мой ход', () => step({ t: 'turn.start' })],
    // вернётся с новой инициативой: бой идёт — закончить его; боя нет — начать новый
    'fight.end': ctx.hero.state?.turn ? ['Бой закончился', () => step({ t: 'fight.end' })] : ['Начать бой', () => toggleFight(ctx)],
    'fight.start': ['Начать бой', () => toggleFight(ctx)],
    fight: ['Открыть «Бой»', () => ctx.go('fight')],
    'item.wear': ['Открыть «Экипировку»', () => ctx.go('gear')],
    'item.off': ['Открыть «Экипировку»', () => ctx.go('gear')],
    bag: ['Открыть «Предметы»', () => ctx.go('bag')],
    'item.add': ['Открыть «Предметы»', () => ctx.go('bag')],
    'money.add': ['Открыть «Предметы»: деньги', () => ctx.go('bag')],
    'rest.long': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
    'rest.short': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
    'mode.set': ['Открыть «Персонаж»: отдых и выбор', () => ctx.go('char')],
    char: ['Открыть «Персонаж»', () => ctx.go('char')],
    talk: ['Открыть «Отыгрыш»', () => ctx.go(ctx.hero.state?.turn ? 'char' : 'talk')],
    grow: ['Открыть «Уровень»', () => ctx.grow()],
    'slot.make': ['Единицы чародейства в ячейку', () => { const a = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === 'points-to-slot'); if (a) actSheet(ctx, a); }],
    // другая ячейка: заклинание откроется заново, круг выбирается там
    slot: ['Выбрать другую ячейку', () => again()],
    cast: ['Открыть заклинания', () => { ctx.drawer.hide(); ctx.openMagic?.(); }],
    surge: ['Открыть «Волну дикой магии»', () => surgeSheet(ctx)],
    cond: ['Открыть «Персонаж»: состояния', () => ctx.go('char')],
    onme: ['Открыть «Действует сейчас»', () => nowSheet(ctx)],
    conc: ['Закончить концентрацию', () => step({ t: 'conc.drop' })],
    // бой двумя оружиями: сначала атака основной рукой
    attack: ['Атаковать основной рукой', () => { const m = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.twfMain); if (m) atkSheet(ctx, m); else ctx.go('fight'); }],
    'hp.heal': ['Открыть «Хиты»: лечение', () => hpSheet(ctx, 'heal')],
    'hp.damage': ['Открыть «Меня ранили»', () => hpSheet(ctx, 'hurt')],
    'roll.death': ['Открыть спасброски от смерти', () => hpSheet(ctx, 'death')],
    'form.leave': ['Вернуть свой облик', () => { const r = ctx.play({ t: 'form.leave' }); if (r.no) { out.replaceChildren(el('span', '', r.no.n)); return; } ctx.redraw(); again(); }],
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
  const b = btn('ft-chip ft-chip-go fix-go', fn);
  b.append(el('span', 'fix-t', label), el('span', 'fix-to'));
  box.append(el('span', 'fix-say', say), b);
  out.replaceChildren(box);
  // кнопка видна сразу: шторка докручивается до неё сама, если низ ушёл за край
  requestAnimationFrame(() => { if (box.isConnected) scrollNear(box); });
}

// ——— атаки ———

/** Строка атаки на карточке: «+5 · 1к4 + 2 колющий», «Сл 15 Ловкость · 8к6 огонь». @param {any} a */
function atkLine(a) {
  const p = [];
  if (a.hit !== undefined) p.push(signed(a.hit));
  if (a.dc) p.push(`Сл ${a.dc} ${AB_SAVE[a.save] || ''}`.trim());
  if (a.dmg) p.push(`${a.rep ? a.rep + ' × ' : ''}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`);
  for (const x of a.extra || []) p.push(`+ ${dd(x.d)} ${dmgWord(x.t)}`.trim());
  return p.join(' · ');
}

/** Урон атаки одной строкой: «2 × 1к10 огонь + 1к6 холод». @param {any} a */
function atkDmg(a) {
  if (!a.dmg) return '';
  const p = [`${a.rep ? a.rep + ' × ' : ''}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`];
  for (const x of a.extra || []) p.push(`+ ${dd(x.d)} ${dmgWord(x.t)}`.trim());
  return p.join(' ');
}

/** Брошенное оружие того же вида, что эта строка: лежит. @param {any} ctx @param {any} a */
function awayLike(ctx, a) {
  return (ctx.sheet.attacks || []).filter((/** @type {any} */ x) => x.kind === 'weapon' && x.away && x.with === a.with);
}

/** Блок «Атаки». */
function attacksBlock(ctx) {
  const block = el('section', 'ft-block ft-atk');
  const head = el('div', 'ft-bhead');
  head.append(el('h2', 'tk-title', 'Атаки'));
  if (ctx.sheet.attacksPerAction > 1) head.append(el('span', 'ft-bh-v', `${ctx.sheet.attacksPerAction} ${plural(ctx.sheet.attacksPerAction, 'атака', 'атаки', 'атак')} за действие`));
  block.append(head);
  const grid = el('div', 'ft-grid');
  block.append(grid);
  const list = attackList(ctx);
  return { block, grid, items: list.map((a) => () => atkCard(ctx, a)), more: () => atkAllSheet(ctx, list) };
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
    kind: 'atk', id: a.uid || a.with, lvl: a.kind === 'spell' ? a.lvl || 0 : 0, cost, res: st?.res || null, race: st?.race,
    pay: st?.pay || [],
    conc: a.kind === 'spell' && !!ctx.rules.spells.get(a.with)?.conc,
    n: a.kind === 'unarmed' ? 'Удар без оружия' : a.n || ctx.rules.spells.get(a.with)?.n || a.with,
    // вторая строка — только урон: сколько костей какого вида (попадание и Сл — в шторке атаки; Алексей 2026-12-14)
    gist: a.away ? `лежит${lie > 1 ? ` ${lie} шт.` : ''}: поднять` : atkDmg(a) || atkLine(a),
    // нечем наложить (ячеек нужного круга нет) — карточка гаснет; нажатие скажет, что сделать
    spent: !costOpen(ctx, cost) || twfWait(ctx, a) || (a.kind === 'spell' && !!spellLack(ctx, ctx.rules.spells.get(a.with))),
  });
}

/** Карточка атаки на «Бое»: общая плитка, нажатие открывает атаку. */
function atkCard(ctx, a) {
  return tileEl(atkTile(ctx, a), () => atkSheet(ctx, a), a.away ? { cls: 'is-off' } : {});
}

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
  if (!t?.me || !t.used?.twf || t.used?.bonus) return [];
  const seen = new Set();
  return (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'weapon' && !a.away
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
  flow.append(el('p', 'drawer-foot', 'Бонусным действием можно ударить лёгким оружием во второй руке: вблизи или метнуть.'));
  for (const off of list) {
    const b = btn('go go-2', () => atkSheet(ctx, off, { off: true }));
    b.dataset.twf = off.uid;
    b.textContent = `Второй рукой: ${off.n}`;
    flow.append(b);
  }
}

/** Все атаки (когда не влезли). */
function atkAllSheet(ctx, list) {
  ctx.drawer.show({
    title: 'Атаки', sub: `${list.length} ${plural(list.length, 'атака', 'атаки', 'атак')}`,
    body: (box) => {
      const g = el('div', 'tk-list');
      for (const a of list) g.append(atkCard(ctx, a));
      box.append(g);
    },
  });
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
 * @returns {() => HTMLElement}
 */
export function useHead(t, ref) {
  return () => {
    const b = tileEl(t, () => {}, { lit: true });
    if (ref) b.dataset.desc = ref;
    return b;
  };
}

/**
 * Шторка атаки: цифры, текст заклинания, бросок попадания, «попал / мимо», добавки после попадания, урон одним разом.
 * Состояние шагов живёт в замыкании, шторка перерисовывает только свою нижнюю часть.
 * @param {any} ctx @param {any} a
 */
function atkSheet(ctx, a, mode = {}) {
  const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
  const sp = rec ? ctx.sheet.spells.find((/** @type {any} */ x) => x.id === rec.id) : null;
  // провоцированная, подготовленная атака и выпуск подготовленного заклинания — реакцией; вторая рука — бонусным
  const cost = mode.opp || mode.ready || mode.held ? 'reaction' : mode.off ? 'bonus' : atkCost(ctx, a);
  const name = a.kind === 'unarmed' ? 'Удар без оружия' : a.n || rec?.n || a.with;
  // оружие можно и метнуть (метательное — по своей дистанции, остальное рукопашное — как подручный предмет);
  // провоцированная атака бывает только рукопашной
  const canThrow = (a.kind === 'weapon' || a.kind === 'act') && !!a.throw && !mode.opp && !a.away;
  const sub = [
    a.away ? 'брошено' : mode.opp ? 'провоцированная атака' : mode.ready ? 'подготовленная атака' : mode.held ? 'подготовленное заклинание' : mode.off ? 'вторая рука' : '',
    a.away ? '' : a.kind === 'spell' ? (a.lvl ? `${roman(a.lvl)} круг` : 'заговор') : canThrow ? (a.throw.impro ? 'рукопашная атака, можно бросить' : 'рукопашная атака, можно метнуть') : `${a.range === 'ranged' ? 'дальнобойная атака' : 'рукопашная атака'}${a.kind === 'act' && a.spell ? ' заклинанием' : ''}`,
    a.away ? '' : COST_WORDS[cost] || '', rec?.conc ? 'концентрация' : '',
  ].filter(Boolean).join(' · ');
  /** как бьём оружием: вблизи (hit) или бросок (throw); метательное по умолчанию — как выбрали в прошлый раз */
  let how = canThrow && ctx.ui.how?.[a.uid] === 'throw' ? 'throw' : 'hit';
  // знаки плитки словами: у заклинания-атаки и умения-атаки те же, что на их плитке
  const asAct = a.kind === 'act' ? (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === a.act) : null;
  const marks = mode.held || mode.opp || mode.ready ? [] : rec && sp ? marksOf(ctx, { kind: 'spell', rec, sp }) : asAct ? marksOf(ctx, { kind: 'act', act: asAct }) : [];
  ctx.drawer.push({
    title: name, sub, marks,
    body: (box) => {
      // как бить и кнопки броска — сверху под названием (полоса действий шторки), описание листается под ними
      const top = actsOf(box);
      // режим («вблизи / броском») стоит под названием и остаётся на месте: под ним меняются только числа и слова
      const sw = canThrow ? howRow(a, how, (k) => { how = k; (ctx.ui.how = ctx.ui.how || {})[a.uid] = k; draw(); dressFacts(info); })
        : rec?.atk && rec.rep !== undefined ? rayRow(ctx) : null;
      const info = el('div', 'atk-info');
      box.replaceChildren(...(sw ? [sw] : []), info);
      const draw = () => {
        info.replaceChildren();
        top.replaceChildren();
        if (a.kind === 'weapon' && a.away) return awayPart(ctx, info, a, mode);
        const thr = how === 'throw';
        const x = thr ? { ...a, ...a.throw, range: 'ranged', extra: a.throw.extra } : a;
        const facts = el('dl', 'tk-facts');
        /** @param {string} k @param {string} v */
        const fact = (k, v) => { if (v) facts.append(el('dt', '', k), el('dd', '', v)); };
        if (x.hit !== undefined) fact('Попадание', `${signed(x.hit)} к к20`);
        if (x.dc) fact('Спасбросок', `${AB_SAVE[x.save] || x.save}, Сл ${x.dc}${x.half ? ', при успехе половина' : ''}`);
        if (x.dmg) fact('Урон', `${x.rep ? x.rep + ' × ' : ''}${dd(x.dmg)}${x.t && x.t !== 'roll' ? ' ' + dmgWord(x.t) : ''}${(x.extra || []).map((/** @type {any} */ e) => ` + ${dd(e.d)} ${dmgWord(e.t)} (${e.n || ''})`).join('')}`);
        if (a.kind === 'act') {
          if (thr || a.range === 'ranged') fact('Дальность', x.rng ? (x.rng[0] === x.rng[1] ? `${x.rng[0]} футов` : `${x.rng[0]} футов, до ${x.rng[1]} футов с помехой`) : '');
          else fact('Дальность', `${a.reach || 5} футов`);
          fact('Свойства', (a.props || []).map((/** @type {string} */ p) => PROPS[p] || p).join(', '));
        }
        if (a.kind === 'weapon') {
          if (thr) fact('Дальность', `${x.rng[0]} футов, до ${x.rng[1]} футов с помехой`);
          else fact('Дальность', a.range === 'ranged' && a.rng ? `${a.rng[0]} футов, до ${a.rng[1]} футов с помехой` : `${a.reach || 5} футов`);
          fact('Свойства', (a.props || []).map((/** @type {string} */ p) => PROPS[p] || p).join(', '));
          if (a.hand === 'off' || mode.off) fact('Вторая рука', `бонусным действием, после атаки лёгким оружием основной рукой${a.offNoMod || mode.off ? '; к урону без прибавки характеристики' : ''}`);
        }
        if (rec) {
          const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ y) => y.with === rec.id)?.far);
          fact('Время', f.time); fact('Дальность', f.range); fact('Длительность', f.dur); fact('Компоненты', f.comp);
        }
        info.append(facts);
        if (thr && a.kind === 'weapon') info.append(el('p', 'drawer-foot', throwWords(ctx, a)));
        else if (a.kind === 'weapon' && !held(ctx, a)) info.append(el('p', 'drawer-foot', `«${name}» возьмётся в руку само при атаке: менять оружие ход не тратит.`));
        // умение-атака: его описание (своё или заметка), откуда оно
        if (a.kind === 'act') {
          const view = (ctx.sheet.acts || []).find((/** @type {any} */ v) => v.id === a.act);
          const t = view ? actText(view) : null;
          if (t?.f) sayMarked(info, t.f); else if (t?.s) sayMarked(info, t.s); else if (view?.note || ctx.rules.acts?.get?.(a.act)?.a?.note) say(info, view?.note || ctx.rules.acts.get(a.act).a.note);
        }
        if (rec) {
          const t = spellTexts[rec.id];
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
          tile: useHead(atkTile(ctx, a), rec ? 'spell:' + rec.id : a.kind === 'weapon' ? 'item:' + a.with : a.kind === 'act' && ctx.rules.acts.get(a.act) ? actRef(ctx, ctx.rules.acts.get(a.act).a) : ''),
          steps: x.hit !== undefined && x.dmg ? ['Попадание', 'Урон'] : undefined,
        });
        if (twfWait(ctx, a) && !mode.opp && !mode.ready) {
          const out = el('p', 'ft-note');
          noLine(ctx, out, { n: 'Второй рукой бьют бонусным действием после атаки основной рукой.', go: 'attack' }, () => {});
          flow.append(out);
          return;
        }
        const lack = a.kind === 'spell' && !mode.held ? spellLack(ctx, rec, sp) : null;
        // что сделать — сразу под шапкой, не под длинным описанием
        if (lack) { const out = el('p', 'ft-note ft-lack'); noLine(ctx, out, lack, () => {}); top.prepend(out); return; }
        if (a.kind !== 'spell') {
          return hitStep(ctx, flow, x, { with: a.uid || a.with, ...(thr ? { throw: true } : {}), ...(mode.off ? { off: true } : {}), ...(mode.opp ? { opp: true } : {}), ...(mode.ready ? { ready: true } : {}) });
        }
        spellStep(ctx, flow, a, rec, sp, mode);
      };
      draw();
    },
  });
}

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
  p.push('Брошенное лежит там, куда упало: чтобы поднять, нажмите на его карточку.');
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

/** Режим броска прямо в шторке — общий, из parts.js (его же берут другие вкладки отсюда). */
export { modeRow };

/** Цель атаки словами. @param {any} ctx */
function foeLine(ctx) {
  const id = pickedFoe(ctx);
  const f = (ctx.hero.state?.foes || []).find((/** @type {any} */ x) => x.id === id);
  return f ? `Цель: ${f.n}.` : '';
}

/**
 * Оружие: бросок атаки → мастер говорит «попал» или «мимо».
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {{with: string, slot?: number, power?: boolean, opp?: boolean, ready?: boolean, blow?: (hits: boolean[]) => void}} base
 */
function hitStep(ctx, flow, a, base) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  const redo = () => hitStep(ctx, flow, a, base);
  // преимущество и помеху выбирают в окне у кубика («Мастер сказал»), второго ряда нет
  if (!ctx.useOn?.()) flow.append(modeRow(ctx, redo));
  const fl = foeLine(ctx);
  if (fl) flow.append(el('p', 'drawer-foot', fl));
  // Мастер большого оружия, Меткий стрелок: −5 к атаке ради +10 к урону; выбор идёт и в бросок урона (base.power)
  if (a.power) flow.append(toggleCard('−5 к атаке, +10 к урону', 'Мастер большого оружия или Меткий стрелок: решите до броска', !!base.power, (on) => {
    if (on) base.power = true; else delete base.power;
    redo();
  }));
  const out = el('div', 'ft-note');
  const fire = () => {
    const foe = pickedFoe(ctx);
    // вдохновение по книге (включено на «Персонаже»): преимущество на этот бросок, вдохновение уходит
    const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) ? { insp: true } : {};
    const cmd = { t: 'attack', ...base, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}), ...insp };
    // в лотке к атаке применили умение до броска — бросок прошёл заново: итог попадания новый
    const r = ctx.play(cmd, (r2) => {
      ctx.redraw();
      // «Отменить бросок» в лотке: атаки не было — шторка атаки закрывается
      if (r2.cancelled) { ctx.drawer.hide(); return; }
      // «Можно ещё» в лотке (Точная атака…) поменяло этот же бросок: номер в out.roll
      hitResult(ctx, flow, a, base, logOf(ctx, r2.out.attack?.roll ?? r2.out.roll));
    });
    if (r.no) { noLine(ctx, out, r.no, redo); return; }
    if (insp.insp) ctx.ui.insp = false;
    ctx.redraw();
    const roll = logOf(ctx, r.out.attack?.roll);
    hitResult(ctx, flow, a, base, roll);
    // черта Страж: попадание провоцированной атакой останавливает цель
    if (r.out.sentinel) flow.insertBefore(el('p', 'ft-note', 'Страж: если попали, скорость цели 0 до конца этого хода.'), flow.children[1] || null);
  };
  // одна кнопка использования (Алексей 2026-12-20): бросок одним нажатием, режим — переключателем над ней
  flow.append(useBtn(fire, { label: hitWord(a, base), say: `бросок атаки ${signed(a.hit - (base.power ? 5 : 0))}` }), out);
}

/**
 * Переключатель-карточка «включено / нет» в шторке (как добавки после попадания).
 * @param {string} title @param {string} note @param {boolean} on @param {(on: boolean) => void} set
 */
function toggleCard(title, note, on, set) {
  let v = on;
  const card = btn('ft-offer ft-add-o', () => {
    v = !v;
    card.classList.toggle('is-on', v);
    card.setAttribute('aria-pressed', String(v));
    set(v);
  });
  card.setAttribute('aria-pressed', String(v));
  if (v) card.classList.add('is-on');
  const t = el('span', 'ft-offer-t');
  t.append(el('b', '', title), el('span', '', note));
  card.append(el('i', 'ft-tick'), t);
  return card;
}

/** Итог броска попадания и вопрос мастеру. @param {any} roll @param {boolean} [afterMiss] бросок уже переброшен после промаха */
function hitResult(ctx, flow, a, base, roll, afterMiss) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  // в окне применения число и слова о нём стоят на стекле у кубика: здесь их не повторяем
  const win = inWin(flow);
  const res = el('div', 'ft-roll');
  res.append(rollAt(el('b', 'ft-roll-v', `${roll?.total ?? '?'}`), roll?.id), roll ? explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : el('span', '', ''));
  if (!win) flow.append(res);
  if (roll?.crit) {
    flow.append(el('p', 'ft-note', win ? 'Кости урона бросаются дважды.' : '20 на кубике: критическое попадание. Кости урона бросаются дважды.'));
    const c = btn('go', () => dmgStep(ctx, flow, a, base, true, true));
    c.textContent = 'Бросить урон крита';
    flow.append(c);
    reveal(flow);
    // ответ прямо в лотке (Алексей 2026-12-18, вариант В): кубики урона рука вносит в тот же лоток
    ctx.trayAsk?.([{ n: 'Бросить урон крита', main: true, go: () => c.click() }]);
    return;
  }
  if (roll?.fumble) { if (!win) flow.append(el('p', 'ft-note', '1 на кубике: промах, что бы ни было.')); }
  else if (!win) flow.append(el('p', 'ft-note', 'Назовите число мастеру. Что он скажет?'));
  let preHere = false;
  // к броску атаки, пока итог не объявлен (Направляемый удар, Точная атака, Убийца врагов)
  if (roll && !roll.fumble) {
    const ev = { t: 'attack', with: base.with, roll: roll.id, ...(pickedFoe(ctx) ? { foe: pickedFoe(ctx) } : {}) };
    const pre = offers(ctx.hero, ev, ctx.rules).list.filter((/** @type {any} */ o) => !o.auto);
    // лоток открыт с этим броском — предложения в нём, до «Попал / Мимо»; закрыли — больше ничего
    // (Алексей 2026-12-19: «когда уже закрылся лоток с кубом, уже не надо больше ничего»)
    const inTray = pre.length > 0 && !!ctx.trayMore?.(roll.id, () => attackItems(ctx, ev));
    preHere = pre.length > 0 && !inTray;
    if (preHere) offersBlock(ctx, flow, { list: pre, title: 'До ответа мастера можно' }, (n) => {
      hitResult(ctx, flow, a, base, logOf(ctx, roll.id));
      flow.prepend(el('p', 'ft-note', n));
    });
  }
  const row = el('div', 'ft-two');
  if (!roll?.fumble) {
    // «Попал» сразу бросает урон, если добавить нечего (проверка 2026-12-18: 8 нажатий на атаку)
    const hit = btn('go', () => dmgStep(ctx, flow, a, base, false, true));
    hit.textContent = 'Попал';
    row.append(hit);
  }
  const miss = btn('go go-2', () => {
    const foe = pickedFoe(ctx);
    // промах: срабатывают заряды «при промахе» (Стрела-молния — половина), остальные ждут следующей атаки
    const missOffers = offers(ctx.hero, { t: 'miss', with: base.with, ...(roll ? { roll: roll.id } : {}), ...(foe ? { foe } : {}) }, ctx.rules);
    const auto = missOffers.list.filter((x) => x.auto);
    let note = 'Мимо.';
    if (auto.length) {
      const r = ctx.play({ t: 'attack', ...base, mode: 'miss', ...(foe ? { foe } : {}) });
      ctx.redraw();
      if (!r.no && r.out.sum?.total) note = `Мимо, но ${auto.map((x) => x.n).join(', ')}: урон ${r.out.sum.total} (${byWords(r.out.sum.by)}).`;
    }
    flow.replaceChildren(el('p', 'ft-note', note));
    useMark(flow, false);
    ctx.trayMean?.('Мимо');
    // после промаха, пока ход не пошёл дальше: переброс («Ищущее заклинание» — только атака заклинанием, «Безошибочная
    // точность») и прибавка к этому броску (Удача, Сосредоточенное прицеливание, Любимчик богов)
    const hookOf = (/** @type {any} */ x) => ctx.rules.acts.get(x.id)?.a?.hook;
    const again = roll && !afterMiss ? missOffers.list.filter((x) => !x.auto && x.can && (hookOf(x) === 'reroll-fail' || hookOf(x) === 'new-attack' || (AFTER_ROLL.has(hookOf(x)) && x.cmd?.opts?.roll === roll.id))) : [];
    // лоток ещё открыт с этим броском (нажали «Мимо» в нём): умения «после промаха» там же, лоток не уходит
    const inTray = again.length > 0 && !!ctx.trayMore?.(roll.id, () => afterItems(ctx, roll.id, 'miss', { with: base.with, ...(foe ? { foe } : {}) }, () => {
      hitStep(ctx, flow, a, base);
      flow.prepend(el('p', 'ft-note', 'Ещё одна атака: бросьте её.'));
    }), true);
    if (again.length && !inTray) {
      flow.append(el('p', 'ft-note', 'После промаха можно'));
      for (const o of again) {
        const re = hookOf(o) === 'reroll-fail';
        // ещё одна атака (Странствующая стрела, Охотничья ярость): цена тратится сразу, дальше новый бросок атаки
        const again2 = hookOf(o) === 'new-attack';
        const no = el('div', 'ft-note');
        const b = btn('ft-offer ft-add-o', () => {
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
          send(re ? { t: 'reroll', roll: roll.id, via: o.id } : { t: 'use', act: o.id, opts: o.cmd.opts });
        });
        b.dataset.again = o.id;
        const t = el('span', 'ft-offer-t');
        t.append(el('b', '', re ? `${o.n}: перебросить к20` : again2 ? `${o.n}: ещё одна атака` : o.n), el('span', '', o.note || ''));
        b.append(t);
        flow.append(b, no);
      }
    }
    if (!base.opp && !base.ready) twfNext(ctx, flow, a);
    useTail(ctx, flow, !auto.length && !again.length);
  });
  miss.textContent = 'Мимо';
  row.append(miss);
  flow.append(row);
  reveal(flow);
  // «Попал / Мимо» прямо в лотке (Алексей 2026-12-18, вариант В: «если там ещё будут броски костей, смысла закрывать
  // нету»). Есть что сделать до ответа мастера (Направляемый удар…) или 1 на кубике — лоток уходит, решают в шторке
  const hitB = /** @type {HTMLButtonElement|null} */ (row.querySelector('.go:not(.go-2)'));
  if (hitB && !preHere) ctx.trayAsk?.([{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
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

/** Показать итог в шторке: длинный текст заклинания не должен прятать кнопки «попал / мимо». @param {HTMLElement} flow */
function reveal(flow) {
  requestAnimationFrame(() => { if (flow.lastElementChild) scrollNear(flow.lastElementChild); });
}

/** «огонь 10, излучение 4». @param {Record<string, number>} by */
function byWords(by) {
  return Object.entries(by || {}).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');
}

/**
 * После попадания: что можно добавить (кары, Скрытая атака, приёмы) и урон одним броском.
 * quick — после «Попал»: если выбирать нечего (ни кар, ни приёмов, ни Дикого атакующего), урон бросается сразу.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {{with: string, slot?: number, power?: boolean, opp?: boolean, ready?: boolean, leap?: boolean, blow?: (hits: boolean[]) => void}} base0 @param {boolean} crit
 * @param {boolean} [quick]
 */
function dmgStep(ctx, flow, a, base0, crit, quick) {
  // удар самой вещью (алхимический огонь): урон бросает её же команда
  if (base0.blow) { base0.blow([crit]); return; }
  flow.replaceChildren();
  useMark(flow, true, 1);
  // перескочивший снаряд бьёт другую цель: отмеченной на «Поле боя» его урон не идёт
  const { leap, ...base } = base0;
  const foe = leap ? undefined : pickedFoe(ctx);
  const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit, ...(foe ? { foe } : {}) }, ctx.rules);
  const chosen = addPicker(flow, o);
  // Дикий атакующий: раз в ход кости урона оружия дважды, берётся лучшее
  let savage = false;
  if (a.savage) flow.append(toggleCard('Дикий атакующий', 'Перебросить кости урона оружия и взять лучшее. Раз в ход', false, (on) => { savage = on; }));
  const out = el('div', 'ft-note');
  const go = btn('go', () => {
    const add = o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
    const cmd = { t: 'attack', ...base, mode: crit ? 'crit' : 'dmg', ...(foe ? { foe } : {}), ...(add.length ? { add } : {}), ...(savage ? { savage: true } : {}) };
    const shown = (/** @type {any} */ r) => {
      dmgResult(ctx, flow, r);
      if (r.out.chaos?.leap) flow.append(leapAsk(ctx, flow, a, base));
      afterRolls(ctx, flow, dmgEvent(ctx, base, r.out.dmg));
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
  go.textContent = crit ? 'Бросить урон крита' : 'Бросить урон';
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
      const card = btn('ft-offer ft-add-o', (e) => {
        if (onName(e) || !x.can || x.auto) return;
        if (chosen.has(x.id)) chosen.delete(x.id); else chosen.add(x.id);
        card.classList.toggle('is-on', chosen.has(x.id));
        card.setAttribute('aria-pressed', String(chosen.has(x.id)));
      });
      if (!x.can) card.classList.add('is-no');
      if (x.auto) card.classList.add('is-auto');
      card.dataset.add = x.id;
      const t = el('span', 'ft-offer-t');
      const n = el('b', '');
      const sign = costSign(x.cost);
      if (sign) n.append(sign, ' ');
      n.append(nameNode(x.n, '', true));
      t.append(n);
      const f = offerFacts(x);
      if (f) t.append(el('span', '', f));
      if (x.ask?.length) t.append(el('span', 'ft-ask', `Только если ${x.ask.join('; ')}.`));
      if (!x.can && x.no) t.append(el('span', 'ft-no', x.no.n));
      card.append(el('i', 'ft-tick'), t);
      flow.append(card);
    }
    for (const p of o.plus || []) flow.append(el('p', 'drawer-foot', `${p.n}: +${p.v} к урону по этой цели, само.`));
  }
  return chosen;
}

/** «: дробящий, огонь» — виды урона без чисел. @param {Record<string, number>} by */
const kindsOf = (by) => { const w = Object.keys(by || {}).map((t) => dmgWord(t)).filter(Boolean); return w.length ? `: ${w.join(', ')}` : ''; };

/**
 * Снаряд хаоса, на двух к8 выпало одно число: снаряд перескакивает на другое существо в 30 футах — новая атака и новый
 * урон, ячейка уже заплачена. Кнопка бросает эту атаку в том же окне; цель на «Поле боя» другая, поэтому не передаётся.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {any} base
 */
function leapAsk(ctx, flow, a, base) {
  const box = el('div', 'ft-leap');
  const out = el('div', 'ft-note');
  const next = { with: base.with, ...(base.slot ? { slot: base.slot } : {}), leap: true };
  const go = btn('cond-b sg-go', () => {
    const was = [...flow.childNodes];
    const r = ctx.play({ t: 'attack', with: next.with, ...(next.slot ? { slot: next.slot } : {}), ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}) }, (/** @type {any} */ r2) => {
      ctx.redraw();
      // «Отменить бросок»: снаряд ещё не перескочил — снова итог урона с этой кнопкой
      if (r2.cancelled) { flow.replaceChildren(...was); useMark(flow, false, 1); return; }
      hitResult(ctx, flow, a, next, logOf(ctx, r2.out.attack?.roll ?? r2.out.roll));
    });
    if (r.no) { noLine(ctx, out, r.no, () => out.replaceChildren()); return; }
    ctx.redraw();
    // вопрос про волну дикой магии ещё не отвечен — он вернётся в самом конце
    if (was.some((x) => /** @type {Element} */ (x).classList?.contains('sg-ask'))) flow.dataset.surge = '1';
    hitResult(ctx, flow, a, next, logOf(ctx, r.out.attack?.roll));
  });
  go.textContent = 'Бросить атаку по новой цели';
  box.append(el('p', 'ft-note', 'На двух к8 одно число: снаряд перескакивает на другое существо в 30 футах от цели. Мастер назовёт кого.'), go, out);
  return box;
}

/** Прибавки к урону по отмеченной цели, у которых нет кубика (Проклятие: + бонус мастерства), словами. @param {any} ctx @param {any} r */
const plusWords = (ctx, r) => (r.out.plus || []).map((/** @type {any} */ x) => `ещё ${x.n} · ${ctx.rules.acts.get(x.from)?.a?.n || ctx.rules.spells.get(x.from)?.n || 'по отмеченной цели'}`).join(', ');

/** Заметка умения предложением: «Провал — сбита с ног.» @param {string|undefined} note */
const noteLine = (note) => (note ? `${note.charAt(0).toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}` : '');

/**
 * Что сказать мастеру о добавках к удару (приём, особый выстрел, кара, яд на клинке): спасбросок цели со Сл и что решает
 * провал; урон, который в сумму удара не входит (Град шипов, Широкий удар). Без этого приём бросал кость урона, а о
 * спасброске цели окно молчало.
 * @param {any} ctx @param {any} r ответ ядра на урон @returns {string[]}
 */
function addLines(ctx, r) {
  const apart = new Set(r.out.apart?.rolls || []);
  /** @type {string[]} */
  const out = [];
  for (const x of r.out.adds || []) {
    const own = (x.rolls || []).filter((/** @type {string} */ id) => apart.has(id));
    if (!x.save && !own.length) continue;
    const view = (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === x.act);
    const def = ctx.rules.acts.get(x.act)?.a || view || {};
    const spell = ctx.rules.spells.get(view?.src?.id) || ctx.rules.spells.get(String(x.act).replace(/-hit$/, ''));
    const n = own.reduce((/** @type {number} */ k, /** @type {string} */ id) => k + (logOf(ctx, id)?.total || 0), 0);
    const kind = own.length ? dmgWord(logOf(ctx, own[0])?.tags?.[0]) : '';
    out.push([
      `${def.n || view?.n || spell?.n || 'Добавка'}.`,
      own.length ? `Отдельно ${n} (${kind || 'урон'}), в сумму удара не входит.` : '',
      x.save ? saveWords(ctx, { save: x.save }, { out: { use: { rolls: x.rolls, save: x.save } } }) : '',
      noteLine(def.note || spell?.note),
    ].filter(Boolean).join(' '));
  }
  return out;
}

/** Итог урона: сумма и по видам; отдельный урон (Град шипов) отдельной строкой. @param {any} r */
function dmgResult(ctx, flow, r) {
  flow.replaceChildren();
  useMark(flow, false, 1);
  const win = inWin(flow);
  const sum = r.out.sum || { total: 0, by: {} };
  /** @type {any[]} */
  const rolls = (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll');
  const res = el('div', 'ft-roll');
  res.append(rollAt(el('b', 'ft-roll-v', `${sum.total}`), rolls.map((e) => e.id)), el('span', '', byWords(sum.by)));
  // в окне применения сумма и виды урона стоят на стекле у кубиков; ни одного кубика — число встаёт туда само
  if (!win) flow.append(res);
  else if (!rolls.some((e) => e.dice?.length)) ctx.trayFlat?.(sum.total, `Назовите урон мастеру${kindsOf(sum.by)}`, rolls[0]);
  else ctx.trayTotal?.({ total: sum.total, apart: r.out.apart?.rolls, plus: plusWords(ctx, r) });
  // Снаряд хаоса: вид урона — по одной из двух к8, какой из двух, выбирает игрок
  const kinds = (r.out.chaos?.types || []).map((/** @type {string} */ t) => dmgWord(t));
  if (kinds.length) flow.append(el('p', 'ft-note', kinds.length > 1 ? `Вид урона решили к8: ${kinds.join(' или ')}. Выберите один и назовите мастеру.` : `Вид урона решили к8: ${kinds[0]}.`));
  for (const t of addLines(ctx, r)) flow.append(el('p', 'ft-note', t));
  for (const x of r.out.adds || []) if (x.spent === 'stay') flow.append(el('p', 'drawer-foot', `${ctx.rules.spells.get(x.act)?.n || ctx.rules.acts.get(x.act)?.a?.n || x.act}: эффект остаётся на цели.`));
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
  delete flow.dataset.surge;
  const redo = () => spellStep(ctx, flow, a, rec, sp, mode);
  // преимущество и помеху выбирают в окне у кубика («Мастер сказал»)
  if (a.hit !== undefined && !ctx.useOn?.()) flow.append(modeRow(ctx, redo));
  const fl = foeLine(ctx);
  if (fl) flow.append(el('p', 'drawer-foot', fl));
  // несколько лучей (Палящий луч, Мистический заряд): бросать попадания все сразу или по одному
  const multi = !!rec.atk && rec.rep !== undefined;
  /** Ответы мастера по лучам этого накладывания: бросок изменили умением — у нетронутых лучей ответ остаётся. @type {RaySaid | undefined} */
  let raysSaid;
  castButtons(ctx, flow, rec, sp, (r, cmd, again) => {
    const ids = r.out.cast?.rolls || [];
    const atkRolls = ids.map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ x) => x?.kind === 'attack');
    const atkRoll = atkRolls[0];
    const surge = !!r.out.cast?.surgeAsk;
    // в окне применения вопрос о волне ждёт конца применения (useTail): посреди шагов он увёл бы с экрана
    if (surge) flow.dataset.surge = '1';
    const n = r.out.cast?.rays || atkRolls.length;
    const ww = withWords(ctx, r, cmd);
    if (n > 1) {
      raysSaid = raysStep(ctx, flow, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, n, atkRolls, surge, again ? raysSaid : undefined);
      if (ww) flow.append(el('p', 'ft-note act-with', ww));
      return;
    }
    if (atkRoll) {
      hitResult(ctx, flow, a, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, atkRoll);
      if (ww) flow.append(el('p', 'ft-note act-with', ww));
      if (surge && !inWin(flow)) flow.append(surgeAsk(ctx, flow));
      return;
    }
    flow.replaceChildren();
    useMark(flow, false);
    const win = inWin(flow);
    if (ww) flow.append(el('p', 'ft-note act-with', ww));
    const dmg = ids.map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ x) => x?.kind === 'dmg');
    if (dmg.length) {
      const total = dmg.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.total, 0);
      const res = el('div', 'ft-roll');
      res.append(rollAt(el('b', 'ft-roll-v', `${total}`), dmg.map((/** @type {any} */ x) => x.id)), el('span', '', dmg.length > 1 ? dmg.map((/** @type {any} */ x) => x.total).join(' + ') : dmgWord(dmg[0].tags?.[0])));
      if (!win) flow.append(res);
    }
    flow.append(el('p', 'ft-note', [`${rec.n}: наложено${cmd.slot ? `, ячейка ${roman(cmd.slot)} круга` : ''}.`,
      a.dc ? `Цели бросают спасбросок ${AB_SAVE[a.save] || a.save} против Сл ${a.dc}${a.half ? ': при успехе половина урона' : ''}.` : '',
      a.rep && dmg.length > 1 ? 'Каждый снаряд — своей цели или одной, как решите.' : ''].filter(Boolean).join(' ')));
    if (surge && !win) flow.append(surgeAsk(ctx, flow));
    useTail(ctx, flow, false);
    reveal(flow);
  }, multi ? () => (ctx.ui.rayHit === 'one' ? { one: true } : {}) : undefined, { ...mode, roll: a.hit !== undefined && !mode.prep });
}

/** Броски попадания лучей: «Все сразу / По одному»; помнится между шторками. @param {any} ctx */
function rayRow(ctx) {
  return modeSwitch([{ v: 'all', n: 'Все сразу' }, { v: 'one', n: 'По одному' }], ctx.ui.rayHit === 'one' ? 'one' : 'all', (v) => { ctx.ui.rayHit = v; }, { label: 'Лучи бросать', key: 'rays' });
}

/** @typedef {{list: any[], said: Map<number, boolean>}} RaySaid броски лучей и ответы мастера по ним */

/**
 * Луч и ответ мастера по нему (Алексей 2026-12-23: «сразу отмечено мимо, хотя я ничего не выбирал… у меня не
 * спрашивали, попал я или не попал»): число и две кнопки «Попал / Мимо», как у одиночной атаки. Заранее не отмечено
 * ничего. 20 и 1 на кубике решают сами: вместо кнопок слово.
 * @param {any} ctx @param {number} i @param {any} roll @param {boolean|undefined} ans ответ: попал, мимо или ещё не сказали
 * @param {(v: boolean) => void} set @param {boolean} win карточка стоит в окне применения: число и кубик уже на стекле
 * @param {string} [one] чей это бросок: «Луч» или «Атака» (три щупальца жезла)
 */
function rayCard(ctx, i, roll, ans, set, win, one = 'Луч') {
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
  const row = el('div', 'ft-ray-a');
  for (const [v, n] of /** @type {[boolean, string][]} */ ([[true, 'Попал'], [false, 'Мимо']])) {
    const b = btn('ft-ray-b', () => set(v));
    b.dataset.hit = v ? '1' : '0';
    b.textContent = n;
    b.classList.toggle('is-on', ans === v);
    b.setAttribute('aria-pressed', String(ans === v));
    row.append(b);
  }
  card.append(row);
  return card;
}

/**
 * Лучи заклинания: у каждого брошенного луча свой ответ мастера (rayCard), урон идёт, когда ответ есть у всех;
 * «по одному» — кнопка следующего луча, перед ним можно сменить преимущество. Потом урон попавших.
 * @param {any} ctx @param {HTMLElement} flow @param {{with: string, slot?: number, power?: boolean}} base @param {number} n сколько лучей
 * @param {any[]} rolls уже брошенные атаки (все сразу — все) @param {boolean} surge
 * @param {RaySaid} [was] ответы до того, как бросок изменили: остаются у лучей, чьё число не поменялось
 * @param {(hits: boolean[]) => void} [blow] это не лучи, а несколько атак вещи одним нажатием (три щупальца жезла):
 *   урон попавших бросает команда вещи (true — крит)
 * @returns {RaySaid}
 */
function raysStep(ctx, flow, base, n, rolls, surge, was, blow) {
  const list = rolls.slice();
  useMark(flow, true, 0);
  /** К лучу, пока мастер не ответил (Везунчик после броска, Направляемый удар): в лотке «Можно ещё». @param {any} roll @param {string} [foe] */
  const more = (roll, foe) => {
    if (roll && !roll.fumble) ctx.trayMore?.(roll.id, () => attackItems(ctx, { t: 'attack', with: base.with, roll: roll.id, ...(foe ? { foe } : {}) }));
  };
  // все сразу: лоток держит все лучи — к каждому свои пункты, с номером луча
  if (list.length > 1) {
    const foe = pickedFoe(ctx);
    const first = list.find((x) => x && !x.fumble);
    if (first) ctx.trayMore?.(first.id, () => list.flatMap((x, i) => (!x || x.fumble ? [] : attackItems(ctx, { t: 'attack', with: base.with, roll: x.id, ...(foe ? { foe } : {}) })
      .map((it) => ({ ...it, key: `${it.key}@${i + 1}`, n: `${it.n} · ${blow ? 'атака' : 'луч'} ${i + 1}` })))));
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
    if (!win && !blow) flow.append(el('h3', 'ft-h3', list.length < n ? `Лучи: брошено ${list.length} из ${n}` : `Лучи: ${n}`));
    if (list.length) {
      const free = list.some((_, i) => !auto(i));
      if (free) flow.append(el('p', 'ft-note ft-ray-q', list.length > 1 ? `Что сказал мастер про ${blow ? 'каждую атаку' : 'каждый луч'}?` : 'Что сказал мастер?'));
      const rays = el('div', 'ft-rays');
      list.forEach((roll, i) => rays.append(rayCard(ctx, i, roll, said.get(i), (v) => {
        said.set(i, v);
        for (const b of rays.querySelectorAll(`[data-ray="${i + 1}"] .ft-ray-b`)) {
          const on = /** @type {HTMLElement} */ (b).dataset.hit === (v ? '1' : '0');
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        }
        drawGo();
      }, win, blow ? 'Атака' : 'Луч')));
      flow.append(rays);
    }
    if (list.length < n) {
      if (!ctx.useOn?.()) flow.append(modeRow(ctx, draw));
      const fl = foeLine(ctx);
      if (fl) flow.append(el('p', 'drawer-foot', fl));
      const go = btn('go', () => {
        const foe = pickedFoe(ctx);
        const k = list.length;
        // луч — атака заклинанием: в лотке до броска вдохновение, Везунчик, Знамение (бросок заново), после — «Можно ещё»
        const r = ctx.play({ t: 'attack', ...base, ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}) }, (r2) => {
          ctx.redraw();
          if (r2.cancelled) {
            list.splice(k, 1);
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
        more(roll, foe);
        draw();
      });
      go.textContent = `Бросить луч ${list.length + 1} из ${n}`;
      flow.append(go);
    }
    flow.append(goBox, out);
    if (surge && !win) flow.append(surgeAsk(ctx, flow));
    drawGo();
    reveal(flow);
  };
  const goBox = el('div', 'ft-ray-go');
  /** Все лучи мимо: урона не будет, применение кончилось. */
  const noHits = () => {
    flow.replaceChildren(el('p', 'ft-note', blow ? 'Все атаки мимо.' : 'Все лучи мимо.'));
    useMark(flow, false);
    useTail(ctx, flow, true);
  };
  /** Кнопки под лучами: пока ответа нет — ответ сразу по всем; ответили по каждому — урон попавших. */
  const drawGo = () => {
    goBox.replaceChildren();
    if (list.length < n) return;
    const row = el('div', 'ft-two');
    /** @param {string} cls @param {string} text @param {() => void} f */
    const add = (cls, text, f) => {
      const b = btn(cls, f);
      b.textContent = text;
      row.append(b);
    };
    const open = list.map((_, i) => i).filter((i) => !auto(i) && !said.has(i));
    goBox.append(row);
    if (open.length) {
      // «Попали все» отвечает за все лучи без ответа разом; часть уже отмечена (или крит) — за остальные
      const rest = open.length < n;
      if (open.length > 1 || !rest) {
        add('go', rest ? 'Остальные попали' : 'Попали все', () => { for (const i of open) said.set(i, true); draw(); });
        add('go go-2', rest ? 'Остальные мимо' : 'Все мимо', () => {
          for (const i of open) said.set(i, false);
          if (list.some((_, i) => isHit(i))) draw(); else noHits();
        });
      } else add('go is-wait', `Ответьте про ${blow ? 'атаку' : 'луч'} ${open[0] + 1}`, () => {});
      const w = row.querySelector('.is-wait');
      if (w) /** @type {HTMLButtonElement} */ (w).disabled = true;
      row.classList.toggle('ft-two', !w);
      return;
    }
    const hits = list.map((_, i) => i).filter(isHit);
    if (!hits.length) {
      add('go', 'Все мимо: закончить', noHits);
      row.classList.remove('ft-two');
      return;
    }
    if (blow) {
      add('go', 'Бросить урон', () => blow(hits.map((i) => !!list[i]?.crit)));
      row.classList.remove('ft-two');
      return;
    }
    const dmg = (/** @type {'all'|'one'} */ way) => raysDmg(ctx, flow, base, hits.map((i) => ({ i, crit: !!list[i]?.crit })), way);
    add('go', hits.length > 1 ? `Урон ${hits.length} лучей разом` : `Урон луча ${hits[0] + 1}`, () => dmg('all'));
    if (hits.length > 1) add('go go-2', 'Урон по очереди', () => dmg('one'));
    else row.classList.remove('ft-two');
  };
  draw();
  // окно применения, лучи по одному: ячейка уже потрачена, поэтому первый луч летит сразу — применение с первого
  // же шага идёт в окне, где его нельзя закрыть молча
  if (ctx.useOn?.() && !list.length) /** @type {HTMLElement|null} */ (flow.querySelector('button.go'))?.click();
  return { list, said };
}

/**
 * Урон попавших лучей: добавки после попадания (к первому лучу), потом все разом одним шагом или по лучу за нажатие.
 * Крит — у своего луча. @param {any} ctx @param {HTMLElement} flow @param {{with: string, slot?: number, power?: boolean}} base
 * @param {Array<{i: number, crit: boolean}>} hits @param {'all'|'one'} way
 */
function raysDmg(ctx, flow, base, hits, way) {
  flow.replaceChildren();
  useMark(flow, true, 1);
  const win = inWin(flow);
  const foe = pickedFoe(ctx);
  const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit: hits[0].crit, ...(foe ? { foe } : {}) }, ctx.rules);
  const chosen = addPicker(flow, o);
  if (o.list.some((x) => x.can && !x.auto) && hits.length > 1) flow.append(el('p', 'drawer-foot', 'Выбранное здесь добавится к первому лучу.'));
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
  const nameRays = (r, part) => ctx.trayNames?.(Object.fromEntries((r.out.rays || []).flatMap((/** @type {any} */ x, /** @type {number} */ k) => (x.rolls || []).map((/** @type {string} */ id) => [id, `Луч ${part[k].i + 1}`]))));
  const pick = () => o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
  /** @param {number} from @param {number} count */
  const roll = (from, count) => {
    const part = hits.slice(from, from + count);
    const add = from === 0 ? pick() : [];
    const cmd = { t: 'attack', ...base, mode: 'dmg', rays: part.map((h) => h.crit), ...(from ? { from } : {}), ...(foe ? { foe } : {}), ...(add.length ? { add } : {}) };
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
      const res = el('div', 'ft-roll');
      res.append(el('b', 'ft-roll-v', `${total}`), el('span', '', byWords(by)));
      tally.append(res);
      for (const x of done) tally.append(el('p', 'drawer-foot ft-ray-d', `Луч ${x.i + 1}${x.crit ? ', крит' : ''}: ${x.total} (${byWords(x.by)})`));
    } else if (done.length > 1 && way === 'one') {
      tally.append(el('p', 'ft-note ft-ray-all', `По лучам: ${done.map((x) => `луч ${x.i + 1}: ${x.total}`).join(', ')}. Всего ${total} (${byWords(by)})`));
    }
    box.replaceChildren();
    if (fin) {
      if (!win) tally.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
      afterRolls(ctx, tally, dmgEvent(ctx, base, ids));
      useTail(ctx, flow, false);
      reveal(flow);
      return;
    }
    if (way === 'all' && !done.length) {
      const go = btn('go', () => roll(0, hits.length));
      go.textContent = hits.some((h) => h.crit) ? 'Бросить урон (крит у своих лучей)' : 'Бросить урон';
      box.append(go);
    } else {
      const next = hits[done.length];
      const go = btn('go', () => roll(done.length, 1));
      go.textContent = `Урон луча ${next.i + 1}${next.crit ? ' — крит' : ''}`;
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
    if (rolls.length > 1) o.rays = raysStep(ctx, flow, base, rolls.length, rolls, false, o.rays);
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
  if (rolls.length > 1) o.rays = raysStep(ctx, flow, base, rolls.length, rolls, false, o.rays, blow);
  else hitResult(ctx, flow, a, base, rolls[0]);
  return true;
}

/**
 * Конец применения в окне 2.0 (шаги стоят в его панели). Отложенный вопрос о волне дикой магии встаёт здесь, а не
 * посреди шагов. Если сказать больше нечего (plain: «Мимо» уже ответ игрока) и шаг ничего не предлагает, окно и
 * карточка закрываются сами — лишнее «Готово» не нужно. Иначе внизу окна стоит «Готово».
 * @param {any} ctx @param {HTMLElement} flow @param {boolean} plain
 */
export function useTail(ctx, flow, plain) {
  if (!inWin(flow)) return;
  if (flow.dataset.surge) {
    delete flow.dataset.surge;
    flow.append(surgeAsk(ctx, flow));
    return;
  }
  if (plain && !flow.querySelector('button')) ctx.useClose?.();
}

// ——— после броска урона или лечения ———

/**
 * Событие «урон брошен» для подсказок под итогом: атакой оружием или заклинанием с броском атаки.
 * @param {any} ctx @param {any} base {with, slot?} @param {string[]|undefined} ids броски урона в журнале
 */
function dmgEvent(ctx, base, ids) {
  const spell = ctx.rules.spells.has(base.with) ? base.with : undefined;
  return { t: 'my-dmg', rolls: ids || [], with: base.with, ...(spell ? { spell } : {}), ...(spell && base.slot ? { slot: base.slot } : {}) };
}

/**
 * События после наложения: урон заклинания со спасброском и лечение — по отдельности (у каждого свои умения).
 * @param {any} ctx @param {any} r ответ ядра на cast @returns {any[]}
 */
function castEvents(ctx, r) {
  const c = r.out?.cast;
  if (!c) return [];
  const rolls = (c.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter(Boolean);
  const more = { spell: c.spell, ...(c.slot ? { slot: c.slot } : {}) };
  /** @type {any[]} */
  const out = [];
  const dmg = rolls.filter((/** @type {any} */ x) => x.kind === 'dmg').map((/** @type {any} */ x) => x.id);
  const heal = rolls.filter((/** @type {any} */ x) => x.kind === 'heal').map((/** @type {any} */ x) => x.id);
  if (dmg.length) out.push({ t: 'my-dmg', rolls: dmg, ...more });
  if (heal.length) out.push({ t: 'my-heal', rolls: heal, ...more });
  return out;
}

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
  /** @type {Set<string>} уже нажатые здесь: второй раз к тому же броску их не показываем */
  const used = new Set();
  /** @param {string} [note] */
  const draw = (note) => {
    sec.replaceChildren();
    if (note) sec.append(el('p', 'ft-note ft-after-done', note));
    // «и так наибольший» и уже нажатое здесь — менять нечего, не показываем
    const list = offers(ctx.hero, ev, ctx.rules).list.filter((/** @type {any} */ x) => !x.auto && !used.has(x.id) && x.no?.code !== 'max');
    if (!list.length) return;
    sec.append(el('h3', 'ft-h3', ev.t === 'my-heal' ? 'К этому лечению можно' : 'К этому урону можно'));
    for (const x of list) {
      const card = el('div', 'ft-offer');
      card.dataset.act = x.id;
      if (!x.can) card.classList.add('is-no');
      const t = el('div', 'ft-offer-t');
      const n = el('b', '');
      const sign = costSign(x.cost);
      if (sign) n.append(sign, ' ');
      n.append(nameNode(x.n));
      t.append(n);
      const facts = offerFacts(x);
      if (facts) t.append(el('span', '', facts));
      if (x.ask?.length) t.append(el('span', 'ft-ask', `Только если ${x.ask.join('; ')}.`));
      card.append(t);
      const out = el('div', 'ft-note');
      if (!x.can && x.no) noLine(ctx, out, x.no, () => draw());
      else if (x.can && x.cmd?.t) {
        const row = el('div', 'ft-types');
        /** @param {string} label @param {any} cmd */
        const go = (label, cmd) => {
          const b = btn('ft-chip ft-chip-go', () => send(cmd, x, out));
          b.textContent = label;
          row.append(b);
        };
        // лишнее лечение отдельным броском (Чаша звёзд): себе или другому — его хиты назовёте вслух
        if (x.heal) {
          go('Себе', { ...x.cmd, opts: { ...(x.cmd.opts || {}), self: true } });
          go('Другому', x.cmd);
        } else go('Сделать', x.cmd);
        out.append(row);
      }
      card.append(out);
      sec.append(card);
    }
  };
  /** @param {any} cmd @param {any} x @param {HTMLElement} out */
  const send = (cmd, x, out) => {
    const r = ctx.play(cmd);
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, cmd, (c) => send(c, x, out)); return; }
      noLine(ctx, out, r.no, () => draw());
      return;
    }
    ctx.redraw();
    used.add(x.id);
    // крупное число итога над подсказками — новое
    const a = r.out?.after;
    const big = /** @type {HTMLElement|null} */ (box.querySelector('.ft-roll-v'));
    if (big && a?.total !== undefined && ev.t === 'my-dmg' && /^\d+$/.test(big.textContent || '')) big.textContent = String(Number(big.textContent) + a.total - a.was);
    draw(afterWords(ctx, x, r, cmd));
  };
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
    else p.push(`${x.n}: готово.`);
  }
  return p.join(' ');
}

/**
 * Умения, которые меняют само заклинание и выбираются до него: метамагия чародея (mm-…) и «при накладывании»
 * с изменением (alter: Перегрузка, Построение заклинаний). Те, что к этому заклинанию не подходят, не показываются.
 * @param {any} ctx @param {any} rec
 * @returns {{id: string, n: string, cost: string, meta: boolean}[]}
 */
export function withList(ctx, rec) {
  /** @type {{id: string, n: string, cost: string, meta: boolean}[]} */
  const list = [];
  const seen = new Set();
  // только ритуалом (книга, черта): подходит ли умение, спрашиваем у ритуала — ячейкой ядро откажет раньше, чем проверит умение
  const ways = castWays(ctx.sheet, ctx.rules, rec.id);
  const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual');
  for (const v of ctx.sheet.acts || []) {
    if (seen.has(v.id)) continue;
    const raw = ctx.rules.acts.get(v.id)?.a;
    if (!raw?.alter) continue;
    const meta = v.id.startsWith('mm-');
    if (!meta && !/** @type {string[]} */ ([]).concat(raw.when || []).includes('cast')) continue;
    seen.add(v.id);
    const key = meta ? v.id.slice(3) : v.id;
    const cmd = { t: 'cast', spell: rec.id, ...(rite ? { via: 'ritual' } : rec.lvl ? { slot: rec.lvl } : {}), ...(meta ? { meta: [key] } : { opts: { with: [v.id] } }) };
    let no;
    try {
      no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no;
    } catch {
      continue;
    }
    if (no && ['meta-if', 'meta-atk', 'with-if', 'none'].includes(no.code)) continue;
    const p = (raw.pay || []).find((/** @type {any} */ x) => x.res === 'sorcery-points');
    const cost = p ? (typeof p.n === 'number' ? `${p.n} ${plural(p.n, 'единица', 'единицы', 'единиц')}` : 'единица за круг') : raw.hook === 'overchannel' && ctx.sheet.res[v.id] && ctx.sheet.res[v.id].left <= 0 ? 'ранит вас' : '';
    list.push({ id: key, n: raw.n || v.src?.n || v.id, cost, meta });
  }
  return list;
}

/**
 * Что изменили отмеченные умения: «Ускоренное заклинание, Перегрузка: урон по максимуму. Перегрузка ранила вас: 14 урона».
 * @param {any} ctx @param {any} r @param {any} cmd
 */
function withWords(ctx, r, cmd) {
  const names = [...(cmd.meta || []).map((/** @type {string} */ m) => `mm-${m}`), ...(cmd.opts?.with || [])]
    .map((id) => ctx.rules.acts.get(id)?.a?.n || ctx.sheet.acts.find((/** @type {any} */ v) => v.id === id)?.src?.n || id);
  if (!names.length) return '';
  const p = [`${names.join(', ')}${r.out?.cast?.max ? ': урон по максимуму' : ''}.`];
  const h = r.out?.selfHurt;
  if (h) p.push(`${ctx.rules.acts.get(h.by)?.a?.n || h.by} ранила вас: ${h.n} некротического урона, сопротивление не помогает. Хиты уже уменьшены.`);
  return p.join(' ');
}

/**
 * Ряд переключателей «изменить заклинание» над кнопками «Наложить».
 * @param {any} ctx @param {HTMLElement} box @param {any} rec
 * @returns {(() => {meta: string[], with: string[]}) | null}
 */
function withChips(ctx, box, rec) {
  const list = withList(ctx, rec);
  if (!list.length) return null;
  const on = new Set();
  box.append(el('p', 'drawer-foot', 'Изменить заклинание (по желанию):'));
  const row = el('div', 'ft-types ft-with');
  for (const x of list) {
    const chip = btn('ft-chip', () => {
      const was = on.has(x);
      if (was) on.delete(x); else on.add(x);
      chip.classList.toggle('is-on', !was);
      chip.setAttribute('aria-pressed', String(!was));
    });
    chip.dataset.with = x.id;
    chip.textContent = x.cost ? `${x.n} · ${x.cost}` : x.n;
    chip.setAttribute('aria-pressed', 'false');
    row.append(chip);
  }
  box.append(row);
  return () => ({ meta: [...on].filter((x) => x.meta).map((x) => x.id), with: [...on].filter((x) => !x.meta).map((x) => x.id) });
}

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
 * @param {() => any} [more] поля, которые добавить к команде в миг нажатия (лучи «по одному»)
 * @param {{held?: boolean, prep?: string, roll?: boolean, book?: boolean}} [mode] held — выпустить подготовленное (ячейка уже потрачена);
 *   prep — подготовить по условию: ячейка сейчас, цели — потом, при выпуске;
 *   book — заклинание из книги, не подготовлено (только ритуалом);
 *   roll — у заклинания бросок атаки: режим броска (помеха, преимущество) из переключателя уходит в команду
 */
export function castButtons(ctx, box, rec, sp, done, more, mode = {}) {
  const wrap = el('div', 'tk-cast');
  const out = el('div', 'ft-note');
  // всё, что выбирают до наложения (цели, фамильяр, метамагия), едет во всплывающее окошко вместе с кругами
  const pre = el('div', 'app-notice-pre');
  /** @type {any} открытое окошко-уведомление «Чем наложить» */
  let card = null;
  // заклинание касанием: передать через фамильяра (переключатель над кнопками)
  const fam = mode.prep ? null : touchFamiliar(ctx, rec);
  /** @type {string|undefined} */
  let by;
  if (fam) {
    const chip = byChip(fam, false, (on) => {
      by = on ? fam.uid : undefined;
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    pre.append(chip);
  }
  // заклинание со спасброском по целям боя: выбрать, по кому (ядро спросит про каждую, спаслась ли)
  /** @type {string[]} */
  const foes = [];
  const alive = (ctx.hero.state?.foes || []).filter((/** @type {any} */ f) => !f.down);
  if (rec.save && !rec.atk && !rec.eff?.foe && alive.length && !mode.prep) {
    pre.append(el('p', 'drawer-foot', 'По кому? Отметьте цели: урон и состояния лягут на них сами.'));
    const row = el('div', 'ft-types');
    for (const f of alive) {
      const chip = btn('ft-chip', () => {
        const i = foes.indexOf(f.id);
        if (i >= 0) foes.splice(i, 1); else foes.push(f.id);
        chip.classList.toggle('is-on', i < 0);
        chip.setAttribute('aria-pressed', String(i < 0));
      });
      chip.dataset.foe = f.id;
      chip.textContent = f.n;
      chip.setAttribute('aria-pressed', 'false');
      row.append(chip);
    }
    pre.append(row);
  }
  // метамагия и умения «к заклинанию» (Перегрузка, Построение заклинаний): отметить до кнопки «Наложить»
  const picks = mode.held ? null : withChips(ctx, pre, rec);
  // всё, что выбирают до наложения, живёт только в окошке: в шторке одна кнопка «Использовать»
  box.append(wrap, out);
  /** Кнопка использования без выбора круга (заговор, «выпустить» подготовленное): ячейка не тратится — значка нет.
   *  Есть что выбрать до наложения (цели, фамильяр, метамагия) — сначала шаг окошка. @param {any} cmd */
  const add = (cmd) => wrap.append(useBtn(() => {
    if (!pre.childElementCount) { send(cmd); return; }
    card = notice(wrap, { title: `${mode.prep ? 'Подготовить' : 'Наложить'} «${rec.n}»`, body: pre, yes: mode.prep ? 'Подготовить' : 'Наложить', onYes: () => send(cmd), onNo: () => { card = null; } });
  }, { label: mode.prep ? 'Подготовить' : spellPick(rec) }));
  let swapOk = false; // смену концентрации уже подтвердили — повторный вопрос ядра не спрашивает снова
  const send = (/** @type {any} */ c1) => {
    const cx = picks ? withPicked(c1, picks()) : c1;
    const c0 = more ? { ...cx, ...more() } : mode.prep ? { ...cx, ready: mode.prep } : cx;
    if (!swapOk && concAsk(ctx, out, c0, () => { swapOk = true; send(c1); })) return;

    const c00 = foes.length && c0.opts?.foes === undefined ? { ...c0, opts: { ...(c0.opts || {}), foes: [...foes] } } : c0;
    const c = by && c00.opts?.by === undefined ? { ...c00, opts: { ...(c00.opts || {}), by } } : c00;
    const foe = pickedFoe(ctx);
    const eff = rec.eff?.foe;
    const c2 = eff && foe && !c.opts?.foe ? { ...c, opts: { ...(c.opts || {}), foe } } : c;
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
      if (!mode.prep) for (const ev of castEvents(ctx, r1)) afterRolls(ctx, box, ev);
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
  const choose = (cmd) => { if (card) card.run(() => send(cmd)); else send(cmd); };
  // выпустить подготовленное: одна кнопка, ячейка уже потрачена
  if (mode.held) { add({ t: 'cast', spell: rec.id, held: true }); return; }
  // ЧЕМ НАЛОЖИТЬ (Алексей 2026-12-15): каждый способ — своя плитка-кнопка со значком того, что тратится.
  // Способы берутся из общего списка ядра castWays (engine/core/gather.js) — тот же список видит вся программа,
  // поэтому здесь не теряются бесплатный раз от черты или расы, ячейка договора, единицы чародейства, посох и ритуал.
  const sh = ctx.sheet;
  const inFight = !!ctx.hero.state?.turn;
  const ways = castWays(sh, ctx.rules, rec.id).filter((w) =>
    // подготовить по условию можно только своё заклинание одним действием: без вещи и без ритуала
    !(mode.prep && (w.via === 'act' || w.via === 'ritual' || w.via === 'alt'))
    // ритуал идёт на 10 минут дольше: в бою его не предлагаем
    && !(w.via === 'ritual' && !w.quick && inFight)
    // другая цена, до которой герой ещё не дорос (с 6 уровня), — не способ
    && !(w.via === 'alt' && !w.ok && (w.left ?? 0) >= (w.price ?? 1)));
  if (!rec.lvl) {
    if (ways.length || sp) add(ways.find((w) => w.via === 'free')?.cmd || { t: 'cast', spell: rec.id });
  } else {
    const pick = el('div', 'slot-pick');
    pick.append(el('p', 'slot-pick-t', mode.prep ? 'У вашего героя: чем подготовить' : 'У вашего героя: чем наложить'));
    /** @param {Element} mark @param {string|(string|Node)[]} t @param {string} sub @param {any} cmd @param {boolean} [off] */
    const way = (mark, t, sub, cmd, off) => pick.append(useTile(mark, t, sub, (e) => { if (!onName(e)) choose(cmd); }, off));
    /** Заголовок плитки «Способ · Источник»: источник — нажимаемое слово со справкой. @param {string} lead @param {string} [n] @param {any} [src] */
    const titleOf = (lead, n, src) => {
      if (!n) return lead;
      const ref = src ? srcRef(ctx, src) : undefined;
      /** @type {Node} */
      let name;
      if (ref && hasDesc(ctx, ref)) {
        const s = el('span', 'desc-link', n);
        s.setAttribute('role', 'button'); s.tabIndex = 0; s.dataset.desc = ref;
        name = s;
      } else name = nameNode(n, '', true);
      return [lead + ' · ', name];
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
    for (const w of waysOf('res')) {
      const r = sh.res?.[/** @type {string} */ (w.res)];
      if (!r) continue;
      const n = r.src?.n || w.from || '';
      const times = timesWords(r);
      way(resPipsEl(/** @type {string} */ (w.res), r), titleOf('Своим запасом', n, r.src),
        r.left ? `Ячейка заклинаний не тратится, тратится ${times}: ${leftOf(r.left, r.max)}. ${backWords(r)}`.trim()
          : `Ячейка заклинаний не тратится, но ${times} уже потрачен. ${backWords(r)}`.trim(), w.cmd);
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
        const t = btn('slot-tile', () => choose({ ...slotWay.cmd, slot: sl.lvl }));
        t.dataset.lvl = String(sl.lvl);
        t.setAttribute('aria-label', `${mode.prep ? 'Подготовить ячейкой' : 'Ячейкой'} ${roman(sl.lvl)} круга, ${leftOf(sl.left, sl.max)}`);
        if (!sl.left) t.disabled = true;
        const pips = el('span', 'pips');
        for (let i = 0; i < sl.max; i++) { const p = el('i', 'pip rs rs-slot'); if (i >= sl.left) p.classList.add('is-spent'); pips.append(p); }
        t.append(el('b', 'tk-lvl', roman(sl.lvl)), pips);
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
    /** Значок на кнопке: что потратится. Есть ячейки — знак ячейки (круг выбирается в окошке); иначе единственный способ — его знаки. */
    const spendMark = () => {
      if (ok.some((/** @type {any} */ x) => x.left)) { const m = el('i', 'pip rs rs-slot'); return m; }
      const live = ways.filter((w) => w.ok && w.via !== 'slot');
      if (live.length !== 1) return null;
      const w = live[0];
      const r = w.res ? sh.res?.[w.res] : null;
      // раз от расы — тем же знаком расы, что на плитке и в строке знаков описания (одна вещь — один знак)
      if (w.via === 'res' && r && r.src?.kind === 'race') return raceSign(ctx.hero.build?.race || 'human', r.left > 0);
      if (w.via === 'res' && r) return resPipsEl(/** @type {string} */ (w.res), r);
      if (w.via === 'pact') return resPipsEl(/** @type {string} */ (w.res), { left: w.left ?? 0, max: w.max ?? 0 });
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
  const all = wrap.childElementCount || !inFight ? [] : castWays(sh, ctx.rules, rec.id);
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

/** Фамильяр рядом, который передаст заклинание с дальностью «касание». @param {any} ctx @param {any} rec */
export function touchFamiliar(ctx, rec) {
  if (!rec || rec.range !== 'touch') return null;
  return (ctx.sheet.sum || []).find((/** @type {any} */ s) => s.kind === 'familiar' && !s.away) || null;
}

/**
 * Переключатель «Через фамильяра»: заклинание касанием передаёт он (его реакция, он в 100 футах от вас).
 * @param {any} fam @param {boolean} on @param {(on: boolean) => void} flip
 */
function byChip(fam, on, flip) {
  const b = btn('ft-chip ft-by', () => flip(b.getAttribute('aria-pressed') !== 'true'));
  b.textContent = `Через фамильяра: ${fam.n} (его реакция)`;
  b.setAttribute('aria-pressed', String(on));
  if (on) b.classList.add('is-on');
  return b;
}

// ——— заклинания и умения ———

/** Блок «Заклинания и умения»: ячейки и карточки. */
function moreBlock(ctx) {
  const block = el('section', 'ft-block ft-more');
  const head = el('div', 'ft-bhead');
  head.append(el('h2', 'tk-title', 'Заклинания и умения'));
  const slots = (ctx.sheet.slots || []).filter((/** @type {any} */ x) => x.max > 0);
  if (slots.length) {
    const row = btn('tk-slots', () => slotsSheet(ctx));
    row.setAttribute('aria-label', 'Ячейки заклинаний');
    for (const x of slots) {
      const g = el('span', 'tk-slot');
      g.append(el('b', '', roman(x.lvl)));
      const pips = el('span', 'pips');
      for (let i = 0; i < x.max; i++) { const p = el('i', 'pip pip-gem rs rs-slot'); if (i >= x.left) p.classList.add('is-spent'); pips.append(p); }
      g.append(pips);
      row.append(g);
    }
    head.append(row);
  }
  block.append(head);
  const grid = el('div', 'ft-grid');
  block.append(grid);
  const list = moreList(ctx);
  return { block, grid, items: list.map((x) => () => moreCard(ctx, x)), more: () => moreAllSheet(ctx, list) };
}

/** Карточка заклинания или умения: общая плитка (tile.js). */
function moreCard(ctx, x) {
  return tile(ctx, x, () => (x.kind === 'spell' ? spellSheet(ctx, x) : actSheet(ctx, x.act)));
}

/** Плитка «Провоцированная атака» в пустом поле реакции: открывает её описание с кнопкой атаки (общие действия). @param {any} ctx */
function oppCard(ctx) {
  return tileEl({ kind: 'basic', id: 'opportunity', n: 'Провоцированная атака', lvl: 0, cost: 'reaction', gist: 'враг уходит от вас', res: null, spent: !costOpen(ctx, 'reaction') },
    () => basicSheet(ctx, undefined, 'opportunity'));
}

/** Когда берут реакцию, коротко. @type {Record<string,string>} */
const TRIG_SHORT = { hit: 'по вам попали', 'hit-melee': 'по вам попали', damage: 'вас ранили', 'damage-elemental': 'урон стихией', 'see-cast': 'враг колдует', 'magic-missile': 'в вас Волшебная стрела', attacked: 'вас атакуют', zero: 'хиты на нуле', 'fail-save': 'провал спасброска', save: 'враг заставил делать спасбросок', 'ally-hit': 'по союзнику попали', leave: 'враг уходит' };

/** Все заклинания и умения боя. */
function moreAllSheet(ctx, list) {
  ctx.drawer.show({
    title: 'Заклинания и умения', sub: `${list.length} в бою`,
    body: (box) => {
      const g = el('div', 'tk-list');
      for (const x of list) g.append(moreCard(ctx, x));
      box.append(g);
    },
  });
}


/**
 * Плитка-кнопка «чем платим»: слева значок того, что тратится, справа что это и когда вернётся (Алексей 2026-12-15).
 * Одна для заклинаний (бесплатный раз, без ячейки) и умений с запасом.
 * @param {Element} mark @param {string|(string|Node)[]} t заголовок; часть может быть нажимаемым названием @param {string} sub @param {(e?: Event) => void} onTap @param {boolean} [off]
 */
export function useTile(mark, t, sub, onTap, off) {
  const b = btn('way-tile', onTap);
  if (off) b.disabled = true;
  const m = el('span', 'way-mark'); m.append(mark);
  const head = el('b', ''); head.append(...[].concat(/** @type {any} */ (t)));
  const tx = el('span', 'way-tx'); tx.append(head, el('small', '', sub));
  b.append(m, tx);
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

/** Шторка заклинания без атаки: основа, текст, наложить. */
export function spellSheet(ctx, x, mode = {}) {
  const { rec, sp } = x;
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far);
  // только ритуалом (книга, черта, тотемный воин): «действие» было бы неправдой — называем время ритуала
  const ways = mode.held ? [] : castWays(ctx.sheet, ctx.rules, rec.id);
  const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual') ? `ритуал, ${minsWords(ritualMins(rec))}` : '';
  if (rite) f.time = rite;
  ctx.drawer.push({
    title: rec.n, sub: [mode.held ? 'подготовленное заклинание' : mode.book ? 'в книге, не подготовлено' : '', rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', mode.held ? COST_WORDS.reaction : rite || COST_WORDS[rec.time] || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
    // знаки плитки словами (подготовленное уже оплачено: его знаки траты здесь были бы неправдой)
    marks: mode.held ? [] : marksOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp, srcs: x.srcs }),
    body: (box) => {
      const facts = el('dl', 'tk-facts');
      for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]]) if (v) facts.append(el('dt', '', k), el('dd', '', v));
      if (saveLine(rec, sp)) facts.append(el('dt', '', 'Спасбросок'), el('dd', '', saveLine(rec, sp)));
      if (rec.when) facts.append(el('dt', '', 'Когда'), el('dd', '', [].concat(rec.when).map((/** @type {string} */ w) => TRIG_SHORT[w]).filter(Boolean).join(', ')));
      box.append(facts);
      const t = spellTexts[rec.id];
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s);
      if (t?.up) sayMarked(box, t.up);
      if (mode.book) say(box, 'Сейчас его можно провести ритуалом прямо из книги. Чтобы накладывать ячейкой, подготовьте его после продолжительного отдыха.');
      const flow = el('div', 'ft-flow');
      actsOf(box).append(flow); // чем наложить — сверху, под названием (полоса действий шторки)
      // бросок заклинания (урон, лечение) переносит шаги в окно применения, итог встаёт там же
      ctx.useFlow?.(flow, { name: rec.n, tile: useHead(tileOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp }), 'spell:' + rec.id) });
      useMark(flow, true);
      delete flow.dataset.surge;
      const fl = rec.eff?.foe ? foeLine(ctx) : '';
      if (fl) flow.append(el('p', 'drawer-foot', fl));
      castButtons(ctx, flow, rec, sp, (r, cmd) => {
        const { slot, via } = r.out.cast || {};
        // ячейку называем, только когда она потрачена: ритуал, свой запас и «без ячейки» её не тратят
        const how = mode.held ? `выпущено${slot ? `, ${roman(slot)} круг` : ''}`
          : via === 'ritual' ? `ритуал проведён${cmd.quick ? '' : ` за ${minsWords(ritualMins(rec))}`}, ячейка не потрачена`
            : `наложено${slot ? (via === 'slot' || via === 'pact' ? `, ячейка ${roman(slot)} круга` : `, ${roman(slot)} круг`) : ''}`;
        flow.replaceChildren(el('p', 'ft-note', `${rec.n}: ${how}.${rollsLine(ctx, r)}`));
        useMark(flow, false);
        // в окне применения вопрос о волне встаёт последним (useTail)
        if (r.out.cast?.surgeAsk) { if (inWin(flow)) flow.dataset.surge = '1'; else flow.append(surgeAsk(ctx, flow)); }
        // заклинание-удар (Громовой клинок, Клинок зелёного пламени): атака оружием входит в накладывание — сразу кнопками
        const g = r.out.cast?.grant;
        if (g && !inWin(flow) && !flow.querySelector('[data-more]') && paidSheet(ctx, rec.n, `${rec.n}: ${how}.`, (b) => grantAtks(ctx, b, g))) return;
        if (g) grantAtks(ctx, flow, g);
        useTail(ctx, flow, false);
      }, undefined, mode);
    },
  });
}

/**
 * Шторка умения: что делает, использовать. Кнопка делает то, что требует текст (Алексей 2026-12-14: «кнопка,
 * которая ничего не делает, — бред»): проверка навыка — кнопками навыков, атака — кнопками атак за цену умения,
 * спасбросок цели — строкой со Сл, кости — в лоток с итогом здесь же.
 * @param {any} ctx @param {any} a @param {string} [note] @param {any} [done] ответ ядра на прошлое нажатие
 */
export function actSheet(ctx, a, note, done) {
  if (a.item && a.spell) { itemSpellSheet(ctx, a, note); return; }
  // умение-атака (Психический клинок): шторка атаки — к20, «попал / мимо», урон с добавками
  const asRow = a.row && !done ? (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.kind === 'act' && x.act === a.id) : null;
  if (asRow) { atkSheet(ctx, asRow); return; }
  const t = actText(a);
  const def = ctx.rules.acts?.get?.(a.id)?.a || {};
  ctx.drawer.push({
    title: actN(a), sub: [...new Set([COST_WORDS[a.cost] || '', actHint(ctx, a)])].filter(Boolean).join(' · '),
    pips: a.res && ctx.sheet.res?.[a.res] && !(a.item && a.spell) ? { id: a.res, r: ctx.sheet.res[a.res] } : null,
    marks: marksOf(ctx, { kind: 'act', act: a }),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      // откуда умение (Алексей 2026-12-19): вид, «Варвар → …», на каком уровне — до текста, родители нажимаются
      const og = originBox(ctx, actOrigin(ctx, a, actN(a)), actN(a), true);
      if (og) box.append(og);
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s); else if (a.note) say(box, a.note);
      if (t?.up) sayMarked(box, t.up);
      const sv = saveWords(ctx, a, done);
      if (sv) box.append(el('p', 'drawer-foot act-save', sv));
      // кнопки и то, что они ответили, — сверху под названием (полоса действий шторки), текст листается под ними
      const top = actsOf(box);
      // атака оплачена: дальше — выбрать, чем бить; вторая кнопка «Использовать» тут только запутает
      if (done && actAfter(ctx, top, a, done)) return;
      const out = el('div', 'ft-note');
      // шаги умения одним узлом — с первого броска он переезжает в окно и живёт там
      // до конца
      const flow = ctx.useOn?.() ? el('div', 'ft-flow') : null;
      const host = flow || top;
      if (flow) {
        top.append(flow);
        ctx.useFlow?.(flow, { name: actN(a), tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a)), steps: blowSteps(ctx, a) });
        useMark(flow, true);
      }
      /** память шагов «попал или мимо» у дела с броском атаки */
      const blow = /** @type {any} */ ({ end: (/** @type {any} */ r1) => actDone(ctx, /** @type {HTMLElement} */ (flow), a, `${actN(a)}: готово.${actRollWords(ctx, r1)}`, r1) });
      let swapOk = false;
      /** @param {any} c @param {(r: any) => void} [then] */
      const send = (c, then) => {
        if (!swapOk && concAsk(ctx, out, c, () => { swapOk = true; send(c, then); })) return;
        /** @param {any} r1 */
        const shown = (r1) => { if (!blowNext(ctx, flow, a, r1, blow)) blow.end(r1); };
        // к броску умения в окне применили что-то из панели: бросок прошёл заново — итог в окне новый
        const r = ctx.play(then ? c : blowCmd(ctx, a, c), flow && !then ? (r2) => {
          ctx.redraw();
          if (r2.cancelled) { ctx.drawer.hide(); return; }
          if (inWin(flow)) shown(r2);
        } : undefined);
        if (r.no) {
          if (r.no.need) { askNeed(ctx, out, r.no, c, (c2) => send(c2, then)); return; }
          noLine(ctx, out, r.no, () => actSheet(ctx, a));
          return;
        }
        ctx.redraw();
        if (then) { then(r); return; }
        // бросок умения открыл окно применения: итог встаёт в нём же, карточка под окном не открывается заново
        if (flow && inWin(flow)) { shown(r); return; }
        const said = `${actN(a)}: готово.${actRollWords(ctx, r)}`;
        // оплачена атака — чем бить, выбирают своим окном: описание закрылось
        if (paidSheet(ctx, actN(a), said, (b) => actAfter(ctx, b, a, r))) return;
        actSheet(ctx, a, said, r);
      };
      // выпала строка таблицы с кнопкой (Палочка чудес: «Огненный шар») — сразу её кнопка, заряд уже потрачен
      const next = done ? tableNext(ctx, done) : null;
      if (next) {
        // заряд уже потрачен — значка траты нет
        const go = useBtn(() => actSheet(ctx, next), { label: `Открыть «${actN(next)}»` });
        go.dataset.more = '';
        top.append(el('p', 'drawer-foot', `Выпало: «${actN(next)}». Заряд уже потрачен.`), go);
        return;
      }
      // СРАБАТЫВАЕТ САМО (Алексей 2026-12-19): кнопки нет, только пометка, когда это случится
      if (def.cost === 'auto' || a.cost === 'auto') {
        const p = el('p', 'drawer-foot auto-note');
        p.append(autoMark(), ' ', autoWords(ctx, a));
        top.append(p);
        return;
      }
      if (def.check) { actChecks(ctx, host, a, def.check, send, out); return; }
      // меняет само заклинание (метамагия, Перегрузка): кнопка здесь ничего бы не изменила — выбирается на заклинании
      if (def.alter && (a.id.startsWith('mm-') || /** @type {string[]} */ ([]).concat(def.when || []).includes('cast'))) {
        box.append(el('p', 'drawer-foot act-with', 'Отмечается на самом заклинании: откройте заклинание и включите это умение над кнопками «Наложить». Цена спишется вместе с заклинанием.'));
        return;
      }
      // ЧТО ПОТРАТИТСЯ (Алексей 2026-12-20): одна кнопка использования, справа знаки запаса (сколько осталось).
      // Тратиться нечему — знаков нет. Потраченный запас не гасим: нажатие покажет, что сделать (вернуть отдыхом).
      const costs = spendOf(ctx, a);
      const c = costs[0];
      const spendSay = c ? (c.r.left ? `запас «${c.r.n || actN(a)}», ${leftOf(c.r.left, c.r.max)}, уйдёт ${c.n}` : `запас «${c.r.n || actN(a)}» потрачен`) : undefined;
      const cmd = { t: 'use', act: a.id };
      const { need } = askOf(ctx, cmd);
      const go = () => {
        // облик — своим окном: описание закрывается, на его месте список; прочих существ так же спросит askNeed
        if (a.form && need?.field === 'creature') enterSheet(ctx, a, need.from); else send(cmd);
      };
      host.append(useBtn(go, { label: a.form ? 'Выбрать облик' : pickLabel(need, actN(a)) || grantLabel(ctx, def.grant), mark: spendMarkOf(ctx, a), spent: !!c && !c.r.left, say: spendSay }), out);
    },
  });
}

/**
 * Итог умения в окне применения: то же, что карточка показала бы после нажатия (что случилось, спасбросок
 * цели со Сл, выпавшая строка таблицы, оплаченные атаки), но в панели окна — карточка под окном не открывается заново.
 * @param {any} ctx @param {HTMLElement} flow @param {any} a @param {string} say @param {any} r ответ ядра
 */
function actDone(ctx, flow, a, say, r) {
  flow.replaceChildren(el('p', 'ft-note', say));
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
  if (next) {
    flow.append(el('p', 'drawer-foot', `Выпало: «${actN(next)}». Заряд уже потрачен.`), useBtn(() => actSheet(ctx, next), { label: `Открыть «${actN(next)}»` }));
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
  const parts = Object.entries(sum).map(([k, v]) => ` ${ROLL_KIND[k]} ${v}.`);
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

/** Действие, которое открыла выпавшая строка таблицы (вид из листа). @param {any} ctx @param {any} r */
function tableNext(ctx, r) {
  const id = tableRow(ctx, r)?.[3];
  return id ? (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === id) || null : null;
}

/** Выпавшая строка таблицы умения или вещи. @param {any} ctx @param {any} r @returns {any[]|null} */
function tableRow(ctx, r) {
  const id = r.out?.use?.act;
  const def = id ? ctx.rules.acts?.get?.(id)?.a : null;
  if (!def?.table) return null;
  const die = (r.out.use.rolls || []).map((/** @type {string} */ x) => logOf(ctx, x)).find((/** @type {any} */ e) => e?.kind === 'die');
  if (!die) return null;
  return def.table.find((/** @type {any[]} */ t) => die.total >= t[0] && die.total <= t[1]) || null;
}

/**
 * Спасбросок цели словами со Сл: «Цель бросает спасбросок Мудрости, Сл 14». После броска урона — сколько при провале и при успехе.
 * @param {any} ctx @param {any} a вид умения из листа (save: {ab, dc, half, dcF}) @param {any} [done]
 */
export function saveWords(ctx, a, done) {
  const s = a.save;
  if (!s) return '';
  const abs = /** @type {string[]} */ ([]).concat(s.ab || []);
  const ab = abs.length > 2 ? 'той характеристикой, которой колдует' : abs.map((x) => AB_SAVE[/** @type {keyof typeof AB_SAVE} */ (x)] || x).join(' или ');
  const dc = s.dc ?? done?.out?.use?.save?.dc;
  const head = `Цель бросает спасбросок ${ab}${dc != null ? `, Сл ${dc}` : ', Сл считается в момент действия'}.`;
  const dmg = (done?.out?.use?.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'dmg').reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0);
  // full — урон проходит и при успехе, спасбросок решает только остальное (Дрожащая ладонь: провал — 0 хитов)
  const fail = s.fail ? ` Провалила — ${s.fail}.` : '';
  if (!dmg) return head + (s.half ? ' При успехе урон вдвое меньше.' : '') + fail + ' Назовите Сл мастеру.';
  if (s.full) return s.fail ? `${head}${fail} Спаслась — ${dmg} урона.` : `${head} Урон ${dmg} проходит в любом случае, спасбросок решает остальное.`;
  return `${head} Провалила — ${dmg} урона${s.fail ? ` и ${s.fail}` : ''}, спаслась — ${s.half ? Math.floor(dmg / 2) : 0}.`;
}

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
  if (!g) return false;
  return grantAtks(ctx, box, g);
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
  const fit = attackList(ctx).filter((x) => held(ctx, x) && x.kind !== 'spell' && grantOk(g.only, x));
  if (!fit.length) return false;
  const n = ctx.hero.state?.turn?.used?.grant?.n ?? g.n;
  box.append(el('p', 'drawer-foot', n > 1 ? `Оплачено атак: ${n}. Выберите, чем бить:` : 'Атака оплачена. Выберите, чем бить:'));
  const list = el('div', 'tk-list act-atks');
  list.dataset.more = '';
  for (const x of fit) list.append(atkCard(ctx, x));
  box.append(list);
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
  if (spec.dc) box.append(el('p', 'drawer-foot', `Нужно ${spec.dc} или больше.`));
  const list = el('div', 'rolls ft-brolls act-rolls');
  const foot = el('div', 'rr-box');
  const sk = formNow(ctx) && ctx.sheet.form?.skills ? ctx.sheet.form.skills : ctx.sheet.skills;
  for (const id of /** @type {string[]} */ ([]).concat(spec.skill)) {
    // проверка характеристики без навыка (Интеллект Сл 15): число — из проверок листа
    const isAb = /** @type {readonly string[]} */ (ABILITIES).includes(id);
    const k = isAb ? { v: (formNow(ctx) && ctx.sheet.form?.checks?.[id]) ?? ctx.sheet.checks?.[id] ?? 0, prof: 0 } : sk?.[id] || { v: 0, prof: 0 };
    const res = el('span', 'roll-out');
    const b = btn('roll', () => {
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
        else if (spec.dc) out.textContent = total >= spec.dc ? `Успех: ${total}${plus}, нужно было ${spec.dc}.` : `Провал: ${total}${plus}, нужно было ${spec.dc}.`;
        else out.textContent = `Назовите итог мастеру: ${total}${plus}.`;
      };
      send({ t: 'use', act: a.id }, (r0) => {
        die = (r0.out?.use?.rolls || []).map((/** @type {string} */ id) => logOf(ctx, id)).filter((/** @type {any} */ e) => e?.kind === 'die').reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0);
        /** @type {any} */
        const adv = spec.adv ? Math.max(1, ctx.adv || 0) : ctx.adv;
        const cmd = isAb ? { t: 'roll.check', ab: id, ...(adv ? { adv } : {}) } : { t: 'roll.check', ab: /** @type {any} */ (SKILLS)[id]?.ab, skill: id, ...(adv ? { adv } : {}) };
        const r = ctx.play(cmd, (r2) => shown(r2));
        ctx.redraw();
        if (!r.no) shown(r); else noLine(ctx, out, r.no, () => actSheet(ctx, a));
      });
    });
    b.dataset.skill = id;
    const n = el('span', 'roll-n');
    n.append(el('i', 'prof prof-' + String(k.prof || 0).replace('.', '_')), skillName(id));
    b.append(n, el('b', 'roll-v', signed(k.v || 0)), res);
    list.append(b);
  }
  box.append(list, foot);
  // кость без проверки (кость приёма к инициативе): та же цена, только кость
  if (ctx.rules.acts?.get?.(a.id)?.a?.roll) {
    const only = btn('go go-2', () => send({ t: 'use', act: a.id }));
    only.textContent = 'Только бросить кость';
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
  // use-go: в окне применения эти ответы стоят внизу окна, как кнопки любого шага
  const win = btn('ft-chip use-go', () => { out.replaceChildren(el('span', '', 'Победа: умение действует.')); end(); });
  win.textContent = 'Победил';
  const lose = btn('ft-chip use-go', () => {
    const on = (ctx.hero.state?.act || []).find((/** @type {any} */ x) => x.id === a.id);
    if (on) { ctx.play({ t: 'act.end', id: a.id }); ctx.redraw(); }
    out.replaceChildren(el('span', '', 'Не вышло: умение не подействовало, цена потрачена.'));
    end();
  });
  lose.textContent = 'Не вышло';
  row.append(win, lose);
  out.append(row);
}

/** Шторка заклинания из вещи: из какой вещи, цена, Сл, текст заклинания, кнопки наложения. @param {any} ctx @param {any} a @param {string} [note] */
function itemSpellSheet(ctx, a, note) {
  const rec = ctx.rules.spells.get(a.spell);
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far);
  ctx.drawer.push({
    title: a.n, sub: [a.src?.n, COST_WORDS[a.cost] || f.time].filter(Boolean).join(' · '),
    marks: marksOf(ctx, { kind: 'act', act: a }),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      const facts = el('dl', 'tk-facts');
      const sv = rec.save ? (a.dc !== undefined ? `Сл ${a.dc} (вещи)` : 'Сл ваша') : '';
      const ch = ctx.sheet.charges?.[a.item];
      for (const [k, v] of [['Из вещи', a.src?.n], ['Цена', spellCost(ctx, a)], ['Заряды', ch ? leftOf(ch.left, ch.max) : ''], ['Спасбросок', sv], ['Атака', a.hit !== undefined ? `+${a.hit} (вещи)` : ''],
        ['Дальность', f.range], ['Длительность', f.dur]]) if (v) facts.append(el('dt', '', k), el('dd', '', v));
      box.append(facts);
      const t = spellTexts[rec.id];
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s);
      const out = el('div', 'ft-note');
      // бросок заклинания вещи переносит шаги в окно, итог встаёт там же
      const flow = ctx.useOn?.() ? el('div', 'ft-flow') : null;
      if (flow) {
        flow.append(out);
        actsOf(box).append(flow);
        ctx.useFlow?.(flow, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), 'spell:' + rec.id), steps: blowSteps(ctx, a) });
        useMark(flow, true);
      } else actsOf(box).append(out);
      const blow = /** @type {any} */ ({ end: () => {} });
      castFlow(ctx, a, out, (r) => {
        ctx.redraw();
        if (blowNext(ctx, flow, a, r, blow)) return;
        if (flow && inWin(flow)) {
          flow.replaceChildren(el('p', 'ft-note', castWords(ctx, a, r)));
          useMark(flow, false);
          return;
        }
        itemSpellSheet(ctx, a, castWords(ctx, a, r));
      });
    },
  });
}

// ——— общие действия боя ———

/** Подготовленное действие героя (запись «Подготовка») или null. @param {any} ctx */
function readyNow(ctx) {
  return (ctx.hero.state?.act || []).find((/** @type {any} */ a) => a.id === 'ready' && a.src === 'basic') || null;
}

/** Нижняя строка в две кнопки: «На меня наложили…» и «Состояния» (Алексей 2026-12-20). */
function footRow(ctx) {
  // «Действия» стоят под портретом (actsBtn, Алексей 2026-12-13), внизу — только «На меня наложили…»
  const row = el('div', 'row ft-foot');
  // «На меня наложили…» (Алексей 2026-12-13: вместо «Случилось рядом»): чужое заклинание или дар, цифры листа меняются сами
  const m = btn('ft-basic ft-onme has-ic', () => othersSheet(ctx, () => nowSheet(ctx)));
  m.append(lineIcon('act-on-me', 'ft-basic-ic'));
  const mt = el('span', 'ft-basic-t');
  mt.append(el('span', 'ft-basic-n', 'На меня наложили…'), el('span', 'ft-basic-h', 'Благословение, Вдохновение барда'));
  m.append(mt, el('span', 'ft-basic-more', '›'));
  // рядом «Состояния», та же шторка, что на «Персонаже» (Алексей 2026-12-20: мастер сказал «у вас испуг» или
  // «окаменение» без чужого заклинания — отметить сразу с «Боя»). Включённые видны строкой под названием.
  const on = [...(ctx.hero.state?.cond || []).map((/** @type {any} */ c) => CONDITIONS[c.id]), ctx.sheet.exh ? `Истощение ${ctx.sheet.exh}` : ''].filter(Boolean);
  const c = btn('ft-basic ft-cond has-ic', () => condSheet(ctx));
  c.append(lineIcon('cond', 'ft-basic-ic'));
  const ct = el('span', 'ft-basic-t');
  ct.append(el('span', 'ft-basic-n', 'Состояния'));
  if (on.length) { c.classList.add('has-on'); ct.append(el('span', 'ft-basic-h is-on', on.join(', '))); }
  c.append(ct, el('span', 'ft-basic-more', '›'));
  row.append(m, c);
  row.classList.add('is-two');
  // вход в правую шторку «Умения и магия» виден (одним жестом её не находили) — magic2.js, пункт 5. Такой же переход, как два соседних: без рамки плитки.
  if (ctx.openMagic) {
    const a = btn('ft-basic ft-allmg has-ic', () => ctx.openMagic());
    const ic = tabIcon('book');
    ic.classList.add('ft-basic-ic');
    const at = el('span', 'ft-basic-t');
    at.append(el('span', 'ft-basic-n', 'Все умения'));
    a.append(ic, at, el('span', 'ft-basic-more', '›'));
    row.append(a);
    row.classList.add('is-three');
  }
  row.style.setProperty('--ft-foot-n', String(row.children.length));
  return row;
}

/** Кнопка «Общие действия» (без значка: мечи — знак монеты хода): все общие действия боя в одной шторке. @param {any} ctx */
function actsBtn(ctx) {
  const b = btn('ft-basic has-ic', () => basicSheet(ctx));
  const sign = costSign('action');
  if (sign) b.append(sign);
  const t = el('span', 'ft-basic-t');
  const rd = readyNow(ctx);
  t.append(el('span', 'ft-basic-n', 'Общие действия'), el('span', 'ft-basic-h', rd ? `Подготовлено: ${rd.opts?.when || ''}` : 'Рывок, Отход, Захват, Подготовка и другие'));
  b.append(t, el('span', 'ft-basic-more', 'все ›'));
  if (!costOpen(ctx, 'action') && !costOpen(ctx, 'reaction')) b.classList.add('is-spent');
  if (rd) b.classList.add('is-ready');
  return b;
}

/** Группы общих действий по смыслу — чего хочется (Алексей 2026-12-14, вариант В); цена хода — цветом рамки плитки.
 * Реакции наверху, когда ход чужой. Плитки по 3 в ряд; группы делят ряд по числу плиток. */
const BASIC_MEANING = [
  { k: 'guard', n: 'Защититься', ids: ['dodge', 'cover-half', 'cover-three'] },
  { k: 'move', n: 'Двигаться', ids: ['dash', 'disengage'] },
  { k: 'wait', n: 'Ждать', ids: ['ready'] },
  { k: 'wrestle', n: 'Бороться', ids: ['grapple', 'shove', 'escape'] },
  { k: 'reaction', n: 'Реакцией', ids: ['opportunity'] },
  { k: 'aid', n: 'Помочь', ids: ['help', 'stabilize'] },
  { k: 'item', n: 'Предмет', ids: ['use-object'] },
  { k: 'look', n: 'Спрятаться и искать', ids: ['hide', 'search'] },
];
/** Цена плитки: цвет края. @type {Record<string,string>} */
const BASIC_COST = { grapple: 'attack', shove: 'attack', 'cover-half': 'free', 'cover-three': 'free', opportunity: 'reaction' };
/** Слова цены в описании. @type {Record<string,string>} */
const BASIC_COST_WORDS = { action: 'тратит действие', attack: 'вместо одной атаки действия «Атака»', free: 'ничего не тратит', reaction: 'тратит реакцию' };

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
  const a0 = open ? BASIC_ACTS.find((x) => x.id === open) : null;
  if (a0) {
    // страница описания ложится поверх плиток: «Назад» шторки возвращает к ним (drawer.push)
    ctx.drawer.push({
      title: a0.n, sub: BASIC_COST_WORDS[BASIC_COST[a0.id] || 'action'],
      body: (box) => {
        const wrap = el('div', 'ft-acts is-detail');
        wrap.append(basicRow(ctx, a0, true));
        box.append(wrap);
      },
    });
    return;
  }
  let groups = BASIC_MEANING;
  if (theirs) groups = [...groups.filter((g) => g.k === 'reaction'), ...groups.filter((g) => g.k !== 'reaction')];
  const grappled = (ctx.sheet.cond || []).includes('grappled');
  ctx.drawer.show({
    title: 'Общие действия',
    sub: theirs ? 'сейчас чужой ход: реакции наверху' : '',
    body: (box) => {
      const wrap = el('div', 'ft-acts');
      wrap.append(costLegend());
      if (note) wrap.append(el('p', 'ft-note', note));
      const rd = readyNow(ctx);
      if (rd) wrap.append(readyCard(ctx, rd));
      const grid = el('div', 'ft-bgroups');
      for (const g of groups) {
        const ids = g.ids.filter((id) => id !== 'escape' || grappled);
        if (!ids.length) continue;
        const sec = el('div', 'ft-bgroup');
        sec.dataset.group = g.k;
        sec.style.setProperty('--n', String(ids.length));
        const h = el('div', 'ft-bgroup-h');
        h.append(el('span', '', g.n));
        const tiles = el('div', 'ft-btiles');
        for (const id of ids) {
          const a = BASIC_ACTS.find((x) => x.id === id);
          if (a) tiles.append(basicTile(ctx, a));
        }
        sec.append(h, tiles);
        grid.append(sec);
      }
      wrap.append(grid);
      box.append(wrap);
      // длинное слово («Провоцированная») не влезло в плитку — все имена чуть меньше, одним размером
      fitLabels(grid, '.ft-bact-t b', '--bt-fit', (n) => {
        const h = /** @type {HTMLElement} */ (n.closest('.ft-bact-h'));
        const cs = getComputedStyle(h);
        return h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      });
    },
  });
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
    if (rule) { s.dataset.desc = 'rule:' + rule; s.setAttribute('role', 'button'); s.classList.add('mk-desc'); }
    row.append(s);
  }
  return row;
}

/** Плитка общего действия: значок и имя; нажатие — описание. @param {any} ctx @param {any} a */
function basicTile(ctx, a) {
  const cost = BASIC_COST[a.id] || 'action';
  const card = el('div', 'ft-bact');
  card.dataset.basic = a.id;
  card.dataset.cost = cost;
  const head = btn('ft-bact-h', () => basicSheet(ctx, undefined, a.id));
  head.setAttribute('aria-expanded', 'false');
  const t = el('span', 'ft-bact-t');
  t.append(el('b', 'ft-bact-n', a.n));
  const c = cost === 'attack' ? 'action' : cost;
  const sign = costSign(c);
  if (sign) head.append(sign);
  head.append(lineIcon(`act-${a.id}`, 'ft-bact-ic'), t);
  if ((c === 'action' || c === 'reaction') && !costOpen(ctx, c)) card.classList.add('is-spent');
  card.append(head);
  return card;
}

/** Раскрытое действие: описание и кнопка. @param {any} ctx @param {any} a @param {boolean} on */
function basicRow(ctx, a, on) {
  const card = el('div', 'ft-bact');
  card.dataset.basic = a.id;
  card.dataset.cost = BASIC_COST[a.id] || 'action';
  const body = el('div', 'ft-bact-b');
  const top = el('div', 'ft-bact-top');
  top.append(lineIcon(`act-${a.id}`, 'ft-bact-ic'), el('p', 'drawer-text', BASIC_TEXT[a.id] || a.note || ''));
  body.append(top);
  const out = el('div', 'ft-note');
  if (a.id === 'opportunity') oppBody(ctx, body, out);
  else if (a.id === 'ready') readyBody(ctx, body, out);
  else if (BASIC_ROLLS[a.id]) basicRolls(ctx, a, body, out);
  else {
    const send = (/** @type {any} */ c) => {
      const r = ctx.play(c);
      if (r.no) {
        if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
        noLine(ctx, out, r.no, () => basicSheet(ctx, undefined, a.id));
        return;
      }
      ctx.redraw();
      basicSheet(ctx, basicDone(a, r));
    };
    // что сделает нажатие — словами над кнопкой; сама кнопка общая (Алексей 2026-12-20)
    if (BASIC_GO[a.id]) body.append(el('p', 'drawer-foot ft-bact-what', BASIC_GO[a.id]));
    body.append(useBtn(() => send({ t: 'use', act: a.id })));
    // предмет выбирается в сумке: зелья, свитки и вещи с кнопкой тратят свою цену сами
    if (a.id === 'use-object') {
      const bag = btn('go go-2', () => { ctx.drawer.hide(); ctx.go('bag'); });
      bag.textContent = 'Открыть сумку';
      body.append(bag);
    }
  }
  body.append(out);
  if (on) card.classList.add('is-open');
  card.append(body);
  return card;
}

/** Надпись кнопки — что именно случится (Алексей 2026-12-14: «Сделать», которое ничего не делает, — бред). @type {Record<string,string>} */
const BASIC_GO = {
  dash: 'Рывок: скорость вдвое на этот ход',
  disengage: 'Отойти без провоцированных атак',
  dodge: 'Уклоняться до начала своего хода',
  help: 'Помочь: тратит действие',
  'use-object': 'Потратить действие на предмет',
  'cover-half': 'Встать за укрытие: +2 к КД',
  'cover-three': 'Встать за укрытие: +5 к КД',
};

/** Действия, которые на деле — бросок: кнопка сразу бросает нужный навык (и тратит цену действия). */
const BASIC_ROLLS = /** @type {Record<string, {skills: string[], dc?: number, contest?: boolean}>} */ ({
  search: { skills: ['perception', 'investigation'] },
  hide: { skills: ['stealth'] },
  stabilize: { skills: ['medicine'], dc: 10 },
  grapple: { skills: ['athletics'], contest: true },
  shove: { skills: ['athletics'], contest: true },
  escape: { skills: ['athletics', 'acrobatics'] },
});

/**
 * Кнопки бросков прямо в описании: «Восприятие +5», «Анализ +3». Нажатие тратит цену действия и бросает
 * через лоток (захват, толчок, высвобождение бросает само ядро). Итог — в строке кнопки, под ним — что дальше.
 * @param {any} ctx @param {any} a @param {HTMLElement} body @param {HTMLElement} out
 */
function basicRolls(ctx, a, body, out) {
  const spec = BASIC_ROLLS[a.id];
  const list = el('div', 'rolls ft-brolls');
  const foot = el('div', 'rr-box');
  const sk = formNow(ctx) && ctx.sheet.form?.skills ? ctx.sheet.form.skills : ctx.sheet.skills;
  for (const id of spec.skills) {
    const k = sk?.[id] || { v: 0, prof: 0 };
    const name = /** @type {any} */ (SKILLS)[id]?.n || id;
    const res = el('span', 'roll-out');
    const b = btn('roll', () => {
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
        out.textContent = rollAfter(a, r, ev);
        rerollOffer(ctx, foot, ev.id, 'fail-check');
      };
      // захват, толчок и высвобождение бросает ядро в самом действии; остальное — цена действия, потом проверка
      /** @type {any} */
      let cmd = { t: 'use', act: a.id, ...(a.id === 'escape' ? { opts: { skill: id } } : {}) };
      if (spec.contest || a.id === 'escape') {
        const r = ctx.play(cmd);
        if (!r.no) ctx.redraw();
        shown(r);
        return;
      }
      const used = ctx.play(cmd);
      if (used.no) { shown(used); return; }
      cmd = { t: 'roll.check', ab: /** @type {any} */ (SKILLS)[id]?.ab, skill: id, ...(ctx.adv ? { adv: ctx.adv } : {}) };
      const r = ctx.play(cmd, (r2) => shown(r2));
      ctx.redraw();
      shown(r);
    });
    b.dataset.skill = id;
    const n = el('span', 'roll-n');
    n.append(el('i', 'prof prof-' + String(k.prof || 0).replace('.', '_')), name);
    b.append(n, el('b', 'roll-v', signed(k.v || 0)), res);
    list.append(b);
  }
  body.append(list, foot);
}

/** Что дальше после броска действия. @param {any} a @param {any} r @param {any} ev */
function rollAfter(a, r, ev) {
  if (a.id === 'grapple' || a.id === 'shove' || a.id === 'escape') return basicDone(a, r);
  if (a.id === 'stabilize') return ev.total >= 10 ? 'Успех: существо стабилизировано, больше не бросает спасброски от смерти.' : 'Меньше 10: не вышло. Можно попробовать снова следующим действием.';
  if (a.id === 'hide') return 'Назовите итог мастеру: он сравнит с внимательностью врагов.';
  return 'Назовите итог мастеру: он скажет, что вы нашли.';
}

/** Что вышло после «Сделать». @param {any} a @param {any} r */
function basicDone(a, r) {
  const esc = r.out.escape;
  const ct = r.out.contest;
  if (ct) {
    const what = ct.kind === 'grapple' ? 'Захват' : 'Толчок';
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
  const feats = new Set((ctx.sheet.feats || []).map((/** @type {any} */ f) => f.id));
  const hints = [];
  if (feats.has('sentinel')) hints.push('Страж: попали — скорость цели 0 до конца хода; Отход от вас не спасает.');
  if (feats.has('polearm-master')) hints.push('Мастер древкового оружия: с глефой, алебардой, пикой, боевым посохом или копьём враг провоцирует и когда входит в вашу досягаемость.');
  if (feats.has('war-caster')) hints.push('Боевой заклинатель: вместо удара можно наложить заклинание со временем «1 действие», нацеленное только на этого врага. Наложите его с «Боя».');
  for (const x of hints) body.append(el('p', 'drawer-foot', x));
  const list = reactAttacks(ctx, true);
  if (!list.length) { body.append(el('p', 'drawer-foot', 'Рукопашной атаки нет: возьмите оружие ближнего боя на «Экипировке» или бейте без оружия.')); return; }
  body.append(el('p', 'drawer-foot', 'Чем ударить?'));
  const row = el('div', 'ft-types');
  for (const a of list) {
    const b = btn('ft-chip', () => atkSheet(ctx, a, { opp: true }));
    b.textContent = a.kind === 'unarmed' ? 'Без оружия' : a.n || a.with;
    b.dataset.atk = a.uid || a.with;
    row.append(b);
  }
  if (!costOpen(ctx, 'reaction')) out.textContent = 'Реакция уже потрачена: она вернётся в начале вашего хода.';
  body.append(row);
}

/** Подготовка: условие словами, что сделать, для заклинания — какое и какой ячейкой. @param {any} ctx @param {HTMLElement} body @param {HTMLElement} out */
function readyBody(ctx, body, out) {
  const when = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
  when.placeholder = 'Когда… например, «гоблин выйдет из-за угла»';
  when.maxLength = 120;
  when.setAttribute('aria-label', 'Что должно случиться');
  when.value = ctx.ui.readyWhen || '';
  when.addEventListener('input', () => { ctx.ui.readyWhen = when.value; });
  body.append(el('p', 'drawer-foot', 'Что должно случиться?'), when, el('p', 'drawer-foot', 'Что тогда сделаете?'));
  const chips = el('div', 'ft-types');
  const sub = el('div', 'ft-flow');
  const spells = readySpells(ctx);
  for (const k of ['attack', 'spell', 'move', 'other']) {
    if (k === 'spell' && !spells.length) continue;
    const b = btn('ft-chip', () => {
      for (const x of chips.children) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); }
      b.classList.add('is-on');
      b.setAttribute('aria-pressed', 'true');
      out.replaceChildren();
      sub.replaceChildren();
      const text = () => when.value.trim();
      if (k === 'spell') { readySpellPick(ctx, sub, spells, text, out); return; }
      const go = btn('go', () => {
        const r = ctx.play({ t: 'ready', what: k, when: text() });
        if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
        ctx.ui.readyWhen = '';
        ctx.redraw();
        basicSheet(ctx, `Подготовлено: ${text()}. Когда это случится, нажмите «Сработало» — это ваша реакция.`);
      });
      go.textContent = 'Подготовить';
      sub.append(go);
    });
    b.textContent = READY_WHAT[k];
    b.dataset.what = k;
    b.setAttribute('aria-pressed', 'false');
    chips.append(b);
  }
  body.append(chips, sub);
}

/** Заклинания героя, которые можно подготовить: время «1 действие». @param {any} ctx */
function readySpells(ctx) {
  /** @type {{rec:any, sp:any}[]} */
  const list = [];
  const seen = new Set();
  for (const sp of ctx.sheet.spells || []) {
    const rec = ctx.rules.spells.get(sp.id);
    if (!rec || rec.time !== 'action' || seen.has(rec.id) || !fightSpell(rec)) continue;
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
  const row = el('div', 'ft-types');
  const slotBox = el('div', 'ft-flow');
  for (const x of spells) {
    const b = btn('ft-chip', () => {
      for (const y of row.children) y.classList.remove('is-on');
      b.classList.add('is-on');
      slotBox.replaceChildren();
      if (!text()) { out.textContent = 'Сначала напишите, что должно случиться.'; return; }
      out.replaceChildren();
      castButtons(ctx, slotBox, x.rec, x.sp, () => {
        ctx.ui.readyWhen = '';
        basicSheet(ctx, `Подготовлено: «${x.rec.n}» — ${text()}. Когда это случится, нажмите «Выпустить» — это ваша реакция.`);
      }, undefined, { prep: text() });
    });
    b.textContent = x.rec.n;
    b.dataset.spell = x.rec.id;
    row.append(b);
  }
  sub.append(row, slotBox);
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
      const b = btn('ft-chip ft-chip-go', () => atkSheet(ctx, a, { ready: true }));
      b.textContent = `Сработало: ${a.kind === 'unarmed' ? 'без оружия' : a.n || a.with}`;
      row.append(b);
    }
  } else if (rec) {
    const b = btn('ft-chip ft-chip-go', () => {
      const sp = ctx.sheet.spells.find((/** @type {any} */ x) => x.id === rec.id);
      const atk = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.kind === 'spell' && x.with === rec.id);
      if (atk) atkSheet(ctx, atk, { held: true }); else spellSheet(ctx, { rec, sp }, { held: true });
    });
    b.textContent = 'Сработало: выпустить';
    row.append(b);
  } else {
    const b = btn('ft-chip ft-chip-go', () => {
      const r = ctx.play({ t: 'ready.go' });
      if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
      ctx.redraw();
      basicSheet(ctx, `Сработало: ${o.when || ''}. Реакция потрачена.`);
    });
    b.textContent = 'Сработало';
    row.append(b);
  }
  const off = btn('ft-chip', () => {
    const r = ctx.play({ t: 'act.end', id: 'ready' });
    if (r.no) { noLine(ctx, out, r.no, () => {}); return; }
    ctx.redraw();
    basicSheet(ctx, rec ? `«${rec.n}» отпущено: ячейка потрачена зря.` : 'Подготовка отменена.');
  });
  off.textContent = 'Отменить';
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
  const fill = fillPlace;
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
    fill(f.action, f.action.picked ? need(f.action) : Math.min(3, need(f.action)));
    for (const b of [f.bonus, f.reaction]) fill(b, b.picked ? need(b) : 1);
    if (cls) fill(cls, need(cls));
    tight(false);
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
    // место осталось: ряд действию, потом бонусному и реакции (если не делят строку), потом блоку класса, по кругу
    const order = [f.action, ...(f.shared ? [] : [f.bonus, f.reaction]), ...(cls ? [cls] : [])];
    let grew = true;
    while (grew) { grew = false; for (const b of order) if (more(b)) grew = true; }
    // плитки не растут в высоту (Алексей 2026-12-14): плиток мало — поле меньше, остаток места просто свободен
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
    const fieldH = (/** @type {number} */ n, cols = 2) => (n ? pad + rowsH(n, cols) : EMPTY_FIELD);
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
        const two = nb <= 1 && nr <= 1 ? Math.max(fieldH(nb, 1), fieldH(nr, 1)) : fieldH(of(f.bonus)) + fieldH(of(f.reaction)) + line;
        return fieldH(of(f.action)) + two + (cls ? clsPad + rowsH(of(cls), cls.cols) : 0) <= free;
      };
      let n = Math.max(1, b.shown || 0);
      while (n < b.all.length && fits(n + 1)) n++;
      return [b.kind, n];
    }));
  };
  // сразу, если колонка уже на странице (перерисовка после хода не показывает пустых полей ни кадра), и ещё раз после кадра
  if (side.isConnected) fit();
  requestAnimationFrame(fit);
  document.fonts?.ready?.then(() => requestAnimationFrame(fit));
  addEventListener('resize', fit);
}

/** Высота пустого поля (windows.css: .ft-field.is-empty). */
const EMPTY_FIELD = 37;

/**
 * Открыть закреплённое наверху листа (идея 1): шторку атаки, заклинания или умения, как с карточки «Боя».
 * Возвращает false, если такого у героя сейчас нет (заклинание забыто, умение ушло с уровнем).
 * @param {any} ctx @param {{k: string, id: string}} p
 */
export function openPinned(ctx, p) {
  const s = ctx.sheet;
  if (p.k === 'atk') {
    const a = s.attacks.find((/** @type {any} */ x) => (x.uid || x.with) === p.id);
    if (!a) return false;
    atkSheet(ctx, a);
    return true;
  }
  if (p.k === 'spell') {
    const rec = ctx.rules.spells.get(p.id);
    const sp = s.spells.find((/** @type {any} */ x) => x.id === p.id);
    if (!rec || !sp) return false;
    const a = s.attacks.find((/** @type {any} */ x) => x.kind === 'spell' && x.with === p.id);
    if (a) atkSheet(ctx, a); else spellSheet(ctx, { rec, sp });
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
