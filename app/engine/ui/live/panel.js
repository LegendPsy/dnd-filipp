// ЖИВЫЕ ЭФФЕКТЫ В ШТОРКАХ. Алексей 2026-12-25: «если мы включаем эту ауру очищения из левой шторки или из правой, чтобы
// этот же эффект тоже сработал, но просто влетел… в эту же кнопку, и там эта иконка тоже начала так же оживлённо пульсировать».
//
// ПРАВИЛО. Лист закрыт шторкой, значит, событие случается там, где игрок сейчас смотрит: в плитке, которую он нажал. Второй
// раз на листе оно не играет. Шторки после дела остаются открытыми обе (Алексей 2026-12-29). Большое событие, у которого на
// листе свой эффект (призыв, лечение…), из правой шторки отвечает дважды и по-разному: сразу своей плиткой, а на листе, когда
// шторку закрыли. Сменился облик — лист переворачивается целиком, шторки уходят сами, играет только он.
// ОДИН ЭФФЕКТ НА ВСЕ МЕСТА (Алексей 2026-12-26: «чтобы не было кучи разных вариантов эффектов одного и того же… а был один,
// который… действовал на плитку»): те же сцены играют и на «Бое», с той же плиткой (deed.js); кольца внимания тоже одни
// (hold), меняется только место знака (seat): в шторке он в плитке, на «Бое» в строке «Держу».
// Бросок кубиков здесь не играет никогда: у него своё окно.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  1. ДЕРЖУ. Сила ячейки выходит из своего гнезда (у плитки или в заголовке круга) и бьёт в знак круга. От удара внимание
//     сходится в эту точку: три кольца стягиваются со всей шторки и защёлкиваются одно в другом. Плитка вздрагивает на
//     каждый щелчок. У заклинания своя сцена (holds/): она случается между ударом силы и кольцами, на плитках шторки.
//     Кольца остаются в ней и дышат, пока заклинание держится. У заговора ячейки нет: только кольца.
//  2. ДЕРЖУ ДРУГОЕ. Внимание одно, поэтому второго набора колец нет: те же кольца расцепляются в прежней плитке, перелетают
//     и защёлкиваются в новой. Прежняя гаснет в миг, когда они сорвались.
//  3. ЖДЁТ БРОСКА. Знак запаса (клевер Везунчика, звезда Хаоса) выпрыгивает из гнезда, перелетает и с весом вбивается слева.
//     Гнездо пусто, знак слева дышит: он уже потрачен и ждёт. Передумали — выпрыгивает обратно и защёлкивается в гнезде.
//  4. ДЕЙСТВУЕТ. Тот же путь знака, а от удара плитка отвечает по-своему (panel-own.js).
//  5. ПЛАТА. Действие без следа: знак входит в плитку, она сжимается и выпускает силу вверх, в дело.

import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, nowRow, tiles, oldParts, holdParts, can } from './kit.js';
import { OWN, metaOwn, metaWay } from './panel-own.js';
import { HOLDS, PART_AFTER, PART_WAYS } from './parts/index.js';
import { KIN_ACTS, QUIET } from './item-kin.js';
import { kinOf } from './kin-way.js';
import { put, stay } from './stay.js';
import { sceneOf, world, start, ghosts, field } from './holds/index.js';
import { ASTRAL } from '../../core/places.js';
import { kinId } from '../../format/kin.js';

/** @typedef {import('./kit.js').Stage} Stage */
/** @typedef {{x: number, y: number, l: number, t: number, w: number, h: number}} Spot */
/** @typedef {{hero: any, sheet: any}} Face */
/** @typedef {{kind: 'hold'|'wait'|'act'|'pay'|'back', id: string, from?: string, pool?: string, opts?: any, meta?: string}} Deed что случилось и с какой плиткой (pool — под каким именем плитка стоит на самом деле: действие вещи или общий запас); from — откуда ушла концентрация */

/** Где ячейки и запасы стоят сами: заголовок в шторке, ряд ячеек на листе. */
const HEAD = '.m2-gh, .tk-slot';
const PARTS = '.ft-card[data-tile], .m2-gh', AURA = '#9fe3cf';
const acts = (/** @type {Face} */ f) => /** @type {any[]} */ (f.hero.state?.act || []).filter((x) => x.src !== 'other');

/** Заклинание с концентрацией, которое даёт ещё и временные хиты: само («Боевое преображение») или выбранным вариантом (Медвежья выносливость «Улучшения
 * характеристики»). Играет его сцена, а не общее «прибавилось». @param {any} cmd @param {any} rules @returns {boolean} */
export const holdsLife = (cmd, rules) => { const s = cmd?.t === 'cast' && !!HOLDS[cmd.spell] && rules.spells.get(cmd.spell); return !!s && !!(s.thp || s.eff?.pick?.some((/** @type {any} */ x) => x.id === cmd.opts?.way && x.thp)); };

/** Кубики этого дела считают, скольких или сколько (сон, псевдожизнь, острое словцо, облик ужаса), а не бьют: в окне броска у него рисунка нет, своя сцена
 * играет на плитке, когда окно закрылось. @param {any} cmd @param {any} rules */
export const counts = (cmd, rules) => {
  if (holdsLife(cmd, rules) || (cmd?.t === 'cast' && PART_AFTER.has(cmd.spell))) return true;
  const id = cmd?.t === 'cast' ? cmd.spell : cmd?.t === 'use' ? cmd.act : '', s = !!PART_WAYS[id] && (cmd.t === 'cast' ? rules.spells.get(id) : rules.acts.get(id)?.a);
  // новолуние и бьёт, и прячет: удар в окне, затмение потом на плитке; малое желание бросает, сколько отдыхов ждать; дух дикого огня сперва обжигает место, где встал, потом бежит к призванным
  // выверенная стрела бьёт и дальше ждёт единицы, гравитация бьёт и держит на месте: сперва удар в окне, потом сцена на плитке. Реакция и выбор (поглощение стихий, пламя в руке) — свои случаи
  if (s && cmd.t === 'cast' && s.dmg && s.time !== 'reaction' && ((s.eff && !s.eff.pick) || s.on?.eff)) return true;
  // встречная проверка (толчок щитом, захват): кубик меряется с чужим, а толкает сама плитка
  // мастерят, а кубик говорит, сколько штук вышло (дротики людоящера): сцена после окна
  // «Увядание и цветение»: кубик ранит другого, а цветёт сама плитка: сцена после окна
  return !!s && !!(s.roll || s.thp || s.hurts || (s.summon && s.dmg) || (s.dmg && s.eff?.dur === 'inst') || (cmd.t === 'use' && s.eff && s.dmg) || /d\d/.test(s.use?.rests || '') || s.hook === 'contest' || /d\d/.test(s.give?.n || '') || goesOn(s));
};
/** Заклинание бьёт броском на попадание, а сцена у него своя, после урона (кислотная стрела) или после «Попал» (касание без урона, «Заражение»). @param {any} cmd @param {any} rules */
export const strikes = (cmd, rules) => cmd?.t === 'cast' && PART_AFTER.has(cmd.spell) && !!rules.spells.get(cmd.spell)?.atk;
/** Удар попал: бросили урон, а не нажали «Мимо». @param {any} cmd */
export const landed = (cmd) => cmd.t === 'attack' && (cmd.mode === 'dmg' || cmd.mode === 'crit');
/** Дело продолжается в том же окне: проверка против цели, удар, который оно дало, или бросок на попадание без урона (облили маслом). Сцена ждёт конца, а не пропадает от следующего кубика.
 * @param {any} s запись умения */
const goesOn = (s) => !!(s.check || s.grant || bare(s));
/** Бросок на попадание без урона. @param {any} s */
const bare = (s) => !!s.atk && ![s.dmg || []].flat().length;
/** Умение только даёт удар и само ничем не действует («Удар по метке»): снимать нечего, сцена ждёт исхода удара. @param {any} cmd @param {any} rules */
export const lends = (cmd, rules) => { const a = cmd?.t === 'use' && PART_WAYS[cmd.act] && rules.acts.get(cmd.act)?.a; return !!(a && a.grant && !a.eff); };
/** Промах снимает сцену, только если удар был один: у «Шквала ударов» впереди ещё удар, а ци уже потрачена. @param {any} cmd @param {any} rules */
export const oneBlow = (cmd, rules) => lends(cmd, rules) && !(rules.acts.get(cmd.act).a.grant.n > 1);
/** Умение сняли рукой: «Не вышло», «Закончить». @param {any[]} cmds @param {string} id */
export const quit = (cmds, id) => cmds.some((c) => c.t === 'act.end' && c.id === id);
/** Окно ещё открыто, дело в силе: ждать его дальше. На «Не вышло» умение снято, и играть нечего. Но одноразовое (преимущество на одну
 * проверку) тратит сам её бросок: это сделано, а не отменено. Проверка, что ничего не включает (взлом портала), ждёт своего броска так же. @param {any} cmd @param {any} rules @param {Face} b @param {any[]} next что случилось следом */
export const waits = (cmd, rules, b, next) => {
  // несколько лучей подряд в одном окне (выверенная стрела): сцена ждёт последнего
  if (cmd?.t === 'cast') return !!rules.spells.get(cmd.spell)?.rep && counts(cmd, rules) && acts(b).some((x) => x.id === cmd.spell);
  const a = cmd?.t === 'use' && PART_WAYS[cmd.act] && rules.acts.get(cmd.act)?.a;
  return !!a && goesOn(a) && !quit(next, cmd.act) && (!!a.eff?.once || bare(a) || (!!a.check && !a.eff) || lends(cmd, rules) || acts(b).some((x) => x.id === cmd.act));
};
/** Одноразовое умение потратил бросок этого шага («Отменить всё» возвращает лист без единой команды, это не трата). @param {Face} a @param {Face} b @param {any[]} cmds @param {string} id */
export const spent = (a, b, cmds, id) => !!cmds.length && !quit(cmds, id) && acts(a).some((x) => x.id === id) && !acts(b).some((x) => x.id === id);
/** Какие умения дело открывает, пока действует. @param {any} x */
const gives = (x) => /** @type {any[]} */ (x?.a.eff?.acts || []).map((y) => y.id);
/** Умение или заклинание (удар зефира), которое дало это дело, если его плитка видна. @param {HTMLElement} host @param {any} rules @param {string} id */
export const giver = (host, rules, id) => {
  for (const [k, x] of rules?.acts || []) if (k !== id && gives(x).includes(id) && tileFor(host, k)) return k;
  for (const [k, a] of rules?.spells || []) if (gives({ a }).includes(id) && tileFor(host, k)) return k;
  return '';
};
/** Чья плитка играет: своя; пропала вместе с делом (рассказанную историю второй раз не рассказать) — умения, которое его дало; вытеснена тем,
 * что дело открыло (дубль на «Историях с того света» открывает все двенадцать) — первая из открытых.
 * @param {HTMLElement} host @param {any} rules @param {string} id @param {string} [own] плитка запаса, если нажали её @returns {string} */
export const standIn = (host, rules, id, own = id) => {
  if (tileFor(host, own)) return own;
  return giver(host, rules, id) || gives(rules?.acts?.get(id)).find((k) => tileFor(host, k)) || own;
};
/** Запас, из которого взяли; платят и двумя сразу (божественный канал и «раз в день» самого умения): тогда тот, чья плитка на виду. @param {HTMLElement} host @param {Face} a @param {Face} b */
const poolOf = (host, a, b) => { const A = a.hero.state?.res || {}, B = b.hero.state?.res || {}, all = Object.keys(B).filter((k) => (B[k] || 0) > (A[k] || 0)); return all.find((k) => tileFor(host, k)) || all[0] || ''; };

/** Дело со своей сценой сделано, и делать его больше нечем: плитка ушла отовсюду. @param {Face} b @param {any} cmd */
export const gone = (b, cmd) => cmd.t === 'use' && !!PART_WAYS[cmd.act] && !b.sheet.acts?.some((/** @type {any} */ x) => x.id === cmd.act);

/**
 * Что выбрали, когда начали держать (очаровать или испугать). Кого призвали, какого он рода и что ему выбрали, помнит само существо,
 * а не заклинание: берём оттуда, иначе вместо выбранной совы сцена покажет зверя по умолчанию.
 * @param {Face} f @param {string} id
 */
export const held = (f, id) => {
  const o = acts(f).find((x) => x.id === id)?.opts, who = /** @type {any[]} */ (f.hero.state?.sum || []).filter((x) => x.via === id);
  return who.length ? { ...o, creature: who.map((x) => kinId(x.id)), ...(who[0].as && { as: who[0].as }), ...(who[0].pick && { pick: who[0].pick }) } : o;
};
/** Заклинание или умение само отнимает хиты у того, кто его творит («Связь с иным планом»: провалил спасбросок; «Защитная связь» и «Аура стража»:
 * принял чужой урон, `takes`), и у него есть свой рисунок: играет он, а не рана. @param {any} cmd @param {any} rules */
export const bleeds = (cmd, rules) => {
  const own = cmd?.t === 'cast' ? PART_WAYS[cmd.spell] && rules.spells.get(cmd.spell) : cmd?.t === 'use' && PART_WAYS[cmd.act] && rules.acts.get(cmd.act)?.a;
  return !!(own && (own.hurts || own.takes));
};

/** Метамагия на заклинании без кубиков: первая, у которой есть рисунок. То же, если на самом заклинании отметили умение или вещь, которые меняют не урон,
 * а само накладывание («Воплощение закона», «Сфера Скориуса»). @param {any} cmd @param {boolean} [dice] @returns {string} */
export const metaIn = (cmd, dice) => (cmd?.t === 'cast' && !dice && [...(cmd.meta || []), ...(cmd.opts?.with || [])].find((/** @type {string} */ m) => PART_WAYS[`mm-${m}`])) || '';
/** Что случилось: одно, самое важное. Метамагия идёт вместе с заклинанием; были кубики, значит, она уже сыграла в окне броска. @param {Face} a @param {Face} b @param {any} cmd @param {boolean} [dice] @returns {Deed | null} */
export function deedOf(a, b, cmd, dice = false) {
  if (cmd?.opts?.creature) cmd = { ...cmd, opts: { ...cmd.opts, creature: kinId(cmd.opts.creature) } }; // сцене всё равно, какой версии волк
  const d = happened(a, b, cmd); if (d && d.kind !== 'hold' && (QUIET.has(d.id) || (cmd.t === 'use' && QUIET.has(cmd.act)))) return null; // вещь без рисунка
  const meta = d && d.kind !== 'back' ? metaIn(cmd, dice) : '';
  // что выбрали для умения, отмеченного на заклинании (свойство камня), держит не заклинание, а само умение: берём из команды
  const way = cmd?.opts?.withWay, kin = d ? kinOf(b.hero, d.id) : undefined; // предка-дракона выбрали при создании героя: сцена берёт его цвет
  return d && meta ? { ...d, meta, ...(way && { opts: { ...d.opts, withWay: way } }) } : d && kin ? { ...d, opts: { ...d.opts, kin } } : d;
}
/** Что выпало на кубике самого дела («Божественное вмешательство»: ответили или нет): сцене нужен исход, иначе она соврёт. @param {Face} b @param {any} cmd */
const fell = (b, cmd) => { const e = cmd.t === 'use' && b.hero.log?.findLast((/** @type {any} */ x) => x.of === cmd.act && x.kind === 'die'); return e ? { ...cmd.opts, total: e.total, lv: /** @type {any[]} */ (b.hero.build?.lv || []).map((x) => x.cls) } : cmd.opts; };
/** @param {Face} a @param {Face} b @param {any} cmd @returns {Deed | null} */
function happened(a, b, cmd) {
  const was = a.hero.state?.conc?.id || '', now = b.hero.state?.conc?.id || '';
  if (now && now !== was) return { kind: 'hold', id: now, from: was, opts: held(b, now) };
  const A = acts(a), B = acts(b), fresh = B.find((x) => !A.some((y) => y.id === x.id) && (!cmd.added || x.id === cmd.act));
  if (fresh) return { kind: fresh.left === 'roll' ? 'wait' : 'act', id: fresh.id, opts: cmd.added ? { ...cmd.opts, ...fresh.opts } : cmd.act === fresh.id && fell(b, cmd)?.total !== undefined ? { total: fell(b, cmd).total, ...held(b, fresh.id) } : held(b, fresh.id) };
  const gone = A.find((x) => x.left === 'roll' && !B.some((y) => y.id === x.id));
  if (gone && cmd.t === 'act.end') return { kind: 'back', id: gone.id };
  if (cmd.t === 'cast' || cmd.t === 'use') return { kind: 'pay', id: cmd.spell || cmd.act, opts: fell(b, cmd) };
  return null;
}

/** Где стоит это дело: своя плитка, полоса умения на «Бое»; у трёх частей астрального тела место одно на всех. @param {string} id @param {string} [at] */
export const placeOf = (id, at = '') => [id, ...(ASTRAL.includes(id) && id !== ASTRAL[0] ? [ASTRAL[0]] : [])].flatMap((x) => [...['spell', 'act', 'atk'].map((k) => `${at}.ft-card[data-${k}="${CSS.escape(x)}"]`), `${at}.ps-bar[data-act="${CSS.escape(x)}"]`]).join(', ');
/** Плитка этого дела в шторке; у вещи на «Экипировке» и в «Предметах» — плитка самой вещи. @param {HTMLElement} host @param {string} id */
export const tileFor = (host, id) => (id ? seen(host, placeOf(id)) || seen(host, `.ft-card[data-does~="${CSS.escape(id)}"]`) : null);
/** Под каким именем плитка дела стоит на самом деле: заклинание из вещи — под именем её действия, общий запас — под своим. @param {HTMLElement} host @param {Deed} d @param {Face} a @param {Face} b @param {any} cmd */
export const named = (host, d, a, b, cmd) => { if (!tileFor(host, d.id) || (cmd.act && tileFor(host, cmd.act))) d.pool = cmd.act && tileFor(host, cmd.act) ? cmd.act : poolOf(host, a, b); return tileFor(host, d.pool || d.id); };
/** Плитка видна целиком: под прокруткой играть нечего. Низ шторки занят закладками, поэтому край берётся у самой прокрутки. @param {HTMLElement} host @param {HTMLElement | null} n */
export const inView = (host, n) => { const r = n?.getBoundingClientRect(), v = host.getBoundingClientRect(), low = n?.closest('.mg2-body, .side-body')?.getBoundingClientRect().bottom ?? v.bottom; return !!r && r.top >= v.top - 4 && r.bottom <= Math.min(v.bottom, low) + 4; };

/** Плитку срезал край шторки, или она сразу за ним, в двух своих ростах: нажатое дело прибавило строку выше и сдвинуло её. @param {HTMLElement} host @param {HTMLElement} n */
const cut = (host, n) => { const r = n.getBoundingClientRect(), v = host.getBoundingClientRect(), h = r.height * 2; return !inView(host, n) && r.bottom > v.top - h && r.top < v.bottom + h; };

/**
 * Копия детали на слое сцены: летит сама вещь, а не рисунок похожей. Плитка одета стилями своего места, поэтому с неё
 * снимок; знаки малы и просты, им хватает копии разметки. @param {Stage} S @param {Element} n
 */
export function twin(S, n) {
  const pic = n.matches('.ft-card') ? ghosts({ S }, { el: /** @type {HTMLElement} */ (n), ...S.at(n) })[0] : null;
  if (pic) return pic;
  const p = S.at(n), box = document.createElement('div'), c = /** @type {HTMLElement} */ (n.cloneNode(true));
  box.className = 'live-twin ft-new';
  box.style.cssText = `position:absolute;left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;transform-origin:50% 50%`;
  c.style.cssText += ';position:absolute;inset:0;width:100%;height:100%;margin:0;translate:none;visibility:visible';
  box.append(c);
  S.layer.append(box);
  return box;
}

/** Знаки запаса, что погасли: из них и вышла сила. @param {ReturnType<typeof holdParts>} h @param {HTMLElement | null} tile @returns {HTMLElement | null} */
function paidPip(h, tile) {
  const lit = (/** @type {ChildNode[]} */ l) => /** @type {HTMLElement[]} */ (l.flatMap((n) => (n instanceof HTMLElement ? [...(n.matches('.pip') ? [n] : []), ...n.querySelectorAll('.pip')] : [])));
  /** @type {HTMLElement | null} */
  let own = null;
  for (const x of h.list) {
    const old = lit(x.keep), now = lit(x.mine), i = old.findIndex((p, k) => !p.classList.contains('is-spent') && (!now[k] || now[k].classList.contains('is-spent')));
    if (i < 0 || !old[i].getClientRects().length) continue;
    // запас с кнопками говорит в своём заголовке, он важнее знака цены на плитке
    if (x.n.matches(HEAD)) return old[i];
    if (x.n === tile) own = old[i];
  }
  return own || /** @type {HTMLElement | null} */ (tile?.querySelector('.ft-res .pip:not(.is-spent)') || null);
}

/** Удар по соседям в шторке. @param {Stage} S @param {HTMLElement} host @param {Spot} c @param {HTMLElement} tile @param {number} push */
export const jolt = (S, host, c, tile, push = 5) => shove(S, c, { push, far: 90, ms: 260, skip: (x) => x === tile, list: host.matches('.sheet-pane') ? tiles(S.app) : /** @type {HTMLElement[]} */ ([...host.querySelectorAll('.ft-card, .m2-gh, .side-lab')]) });

/** Три кольца внимания. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {number} a @param {number} gap @param {number} spin @param {number} w */
function hoop(g, x, y, r, a, gap, spin, w) {
  for (const [k, col] of /** @type {[number, string][]} */ ([[2.4, 'rgba(18, 13, 21, .5)'], [1, AURA]])) {
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, Math.max(.4, r), spin + i * 2.094 + gap / 3, spin + (i + 1) * 2.094 - gap / 3 + (gap ? 0 : .01)); g.stroke(); }
  }
  g.globalAlpha = 1;
}

/** Знак слева на плитке: где дышит то, что держится или ждёт. @param {Element | null | undefined} tile */
const markOf = (tile) => /** @type {HTMLElement | null} */ (tile?.querySelector('.ft-conc.is-live, .ft-wait') || null);

/** @typedef {{S: Stage, g: CanvasRenderingContext2D, host: HTMLElement, tile: HTMLElement, h: ReturnType<typeof holdParts>, d: Deed, rules?: any, seat?: {n: () => HTMLElement | null, x: number, y: number, sign: string} | null}} Play seat — где живёт знак «держу», если не в самой плитке: строка, место знака и чем он нарисован */

/** Кольца сходятся в знак. @param {Play} p */
export function hold({ S, g, host, tile, h, d, rules, seat }) {
  const row = h.list.find((x) => x.n === tile), prev = d.from ? tileFor(host, d.from) : null, old = prev && inView(host, prev) ? prev : null;
  const oldMark = old && markOf(old), a = oldMark ? S.at(oldMark) : null, box = S.at(tile), v = S.at(host);
  const lvl = tile.querySelector('.tk-lvl'), pip = lvl ? paidPip(h, tile) : null, from = pip ? S.at(pip) : null;
  // место знака и его размер — с нового вида плитки, пока на ней стоит прежний
  const has = row?.mine.length ? /** @type {HTMLElement | undefined} */ (row.mine.flatMap((n) => (n instanceof HTMLElement ? [...n.querySelectorAll('.ft-conc')] : []))[0]) : null;
  const was = /** @type {HTMLElement | null} */ (tile.querySelector('.ft-conc')), size = lvl ? 16 : 20, c0 = was ? S.at(was) : { x: box.l + 14, y: box.y };
  const c = seat ? { x: seat.x, y: seat.y } : { x: c0.x, y: c0.y }, k = seat ? 1.7 : size / 24, R = seat ? [15, 10, 4.5] : [8.5 * k, 4.5 * k, 1 * k];
  // что вздрагивает от колец и где сам знак
  const home = () => seat?.n() || tile, sign = () => (seat ? /** @type {HTMLElement | null} */ (seat.n()?.querySelector(seat.sign) || null) : markOf(tile) || has);
  const GEM = from ? 250 : 0, scene = metaWay(d.meta, sceneOf(d.id, rules));
  const cards = !scene ? [] : seat ? tiles(S.app) : around(host), body = tile.closest('.mg2-body, .side-body');
  const w = scene && world(S, { view: seat ? field(S, tile) : v, page: body && S.at(body), els: cards, from: tile, me: tile, c });
  if (w) w.opts = d.opts;
  const play = scene && w ? scene(w) : null;
  const wait = play ? play.ms - 60 : 0;
  const GO = (a ? GEM : Math.max(0, GEM - 110)) + (wait ? wait + (from ? 110 : 0) : 0), LOCK = a ? [GO + 420, GO + 500, GO + 590] : [GO + 330, GO + 420, GO + 530], END = Math.max(LOCK[2] + 330, play && w ? start(w, play, GEM) : 0);
  const fly = pip && twin(S, pip);
  if (fly && from) {
    const to = lvl ? S.at(lvl) : c, dx = to.x - from.x, dy = to.y - from.y, up = -Math.min(26, 10 + Math.abs(dx) * .1);
    S.hide(pip);
    S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .06}px, ${up * .8}px) scale(1.7)`, offset: .3, easing: 'cubic-bezier(.5, 0, 1, .7)' }, { transform: `translate(${dx}px, ${dy}px) scale(1.15) rotate(90deg)` }], { duration: GEM, fill: 'forwards', easing: 'ease-out' });
  }
  let gem = !from, n = 0, left = !a;
  /** @type {(() => void) | null} */
  let show = null;
  S.run((t) => {
    if (!gem && t >= GEM) {
      gem = true;
      fly?.remove();
      for (const x of h.list) if (x.n.matches(HEAD)) x.turn();
      S.move(lvl, [{ filter: 'brightness(3)', transform: 'scale(1.25)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: 420, easing: 'ease-out' });
      const p = lvl ? S.at(lvl) : c;
      for (let i = 0; i < 12; i++) { const f = rnd(-1.9, 1.9), s = rnd(40, 170); S.crumb(p.x, p.y, Math.cos(f) * s, Math.sin(f) * s, { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.2, .42) }); }
    }
    if (a && !left && t >= GO) { left = true; h.list.find((x) => x.n === old)?.turn(); S.move(old, [{ transform: 'scale(1.03, .94)' }, { transform: 'scale(.99, 1.03)', offset: .5 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); }
    if (t >= GO && n < 3) LOCK.forEach((T, i) => {
      if (a) {
        // те же кольца: расцепились, летят по дуге, каждое следующее чуть отстаёт
        const q = part(t, GO + i * 30, T), e = both(q), open = Math.sin(Math.min(1, q * 1.15) * Math.PI);
        const x = mix(a.x, c.x, e) + Math.sin(e * Math.PI) * (Math.abs(c.x - a.x) < 40 ? 34 : 0), y = mix(a.y, c.y, e) - Math.sin(e * Math.PI) * (Math.abs(c.x - a.x) < 40 ? 0 : 26);
        hoop(g, x, y, R[i] + open * (15 - i * 4), 1, q < 1 ? open * 1.3 : 0, q * (i % 2 ? -7 : 7), mix(1.6 * k * 2, 1.3, q));
      } else {
        const q = inn(part(t, GO + i * 55, T), 1.7), al = part(t, GO + i * 55, GO + 130 + i * 55);
        if (al > 0) hoop(g, c.x, c.y, mix(seat ? S.h * .62 : v.w * .62, R[i], q), al * mix(.45, 1, q), (1 - q) * 1.5, (1 - q) * (i % 2 ? -4 : 4), mix(3, seat ? 2 : 1.3, q));
      }
    });
    if (n < 3 && t >= LOCK[n]) {
      if (n === 0) { h.drop(); show = S.hide(sign()); }
      n++;
      S.move(home(), [{ transform: `scale(${1 - .02 * n}, ${1 - .05 * n})` }, { transform: 'scale(1.01, 1.03)', offset: .5 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
      if (n === 3) {
        show?.();
        jolt(S, host, seat ? S.at(home()) : box, home());
        if (seat) warm(S, home());
        S.move(sign(), [{ scale: '1.7', filter: 'brightness(1.8)' }, { scale: '.9', offset: .45 }, { scale: '1', filter: 'none' }], { duration: 330, easing: 'ease-out' });
        for (let i = 0; i < 14; i++) { const f = rnd(0, 6.28), s = rnd(40, 170); S.crumb(c.x, c.y, Math.cos(f) * s, Math.sin(f) * s, { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.25, .5) }); }
      }
    }
    return t < END;
  });
}

/** Цвет знака запаса: крошки от удара того же вещества. @param {Element | null} pip @returns {import('./kit.js').Ramp} */
export function rampOf(pip) {
  const cs = pip && getComputedStyle(pip);
  // значок запаса залит переходом из двух цветов: берём первый; у простого камешка цвет в самом фоне
  const m = (cs?.backgroundImage.match(/rgba?\([^)]+\)/) || cs?.backgroundColor.match(/^rgb\([^)]+\)/))?.[0].match(/[\d.]+/g)?.map(Number);
  if (!m) return RAMP.gold;
  const c = (/** @type {number} */ k, /** @type {number} */ w) => `rgb(${m.slice(0, 3).map((x) => Math.round((x * (1 - w) + 255 * w) * k)).join()})`;
  return [[.2, c(1, .75)], [.6, c(1, .15)], [1, c(.6, 0)]];
}

/** Плитки, с которыми играет сцена: те, что видны рядом с нажатой. @param {HTMLElement} host */
const around = (host) => /** @type {HTMLElement[]} */ ([...host.querySelectorAll('.ft-card')]).filter((x) => x.getClientRects().length);

/**
 * По другим правилам это заклинание держат концентрацией, а здесь оно просто действует (кары, «Дубовая кора»). Дело то же, поэтому
 * и рисунок тот же: его сцена без колец «держу». @param {string} id @param {any} rules
 */
function unheld(id, rules) {
  const scene = rules?.spells?.get?.(id) && sceneOf(id, rules);
  return scene ? { still: true, go({ S, host, tile, c, opts }) {
    const body = tile.closest('.mg2-body, .side-body');
    const w = world(S, { view: S.at(host), page: body && S.at(body), els: around(host), from: tile, me: tile, c });
    w.opts = opts;
    const end = start(w, scene(w), S.now);
    return () => S.now < end;
  } } : null;
}

/** Знак вбивается слева и остаётся: ждёт броска или действует. @param {Play} p */
function settle({ S, g, host, tile, h, d, rules }) {
  const row = h.list.find((x) => x.n === tile), pip = paidPip(h, tile), from = pip ? S.at(pip) : null, box = S.at(tile);
  const own = metaOwn(d.meta, OWN[d.id] || (d.kind === 'act' && unheld(d.id, rules)) || undefined) || (d.kind === 'act' ? OWN.any : null), HIT = from ? 360 : 90, ramp = rampOf(pip);
  const to = { x: box.l + 14, y: box.y };
  const fly = pip && twin(S, pip);
  if (fly && from) {
    const dx = to.x - from.x, dy = to.y - from.y;
    S.hide(pip);
    // выскочил из гнезда, повис, перевернулся и вбился: тяжёлый
    S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .1}px, -20px) scale(2.1) rotate(-30deg)`, offset: .32, easing: 'ease-in-out' }, { transform: `translate(${dx * .86}px, ${dy - 25}px) scale(2.5) rotate(-190deg)`, offset: .76, easing: 'cubic-bezier(.7, 0, 1, .6)' }, { transform: `translate(${dx}px, ${dy}px) scale(1.3) rotate(-360deg)` }], { duration: HIT, fill: 'forwards', easing: 'ease-out' });
  }
  let hit = false;
  /** @type {((t: number) => boolean | void) | void} */
  let more;
  S.run((t) => {
    if (!hit && t >= HIT) {
      hit = true;
      fly?.remove();
      for (const x of h.list) x.turn();
      row?.turn();
      const m = markOf(tile), c = m ? S.at(m) : { ...to, l: to.x, t: to.y, w: 0, h: 0 };
      if (!own?.still) { S.move(tile, [{ transform: 'rotate(-2.2deg) scale(.95, .9)' }, { transform: 'rotate(1deg) scale(1.015, 1.03)', offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); jolt(S, host, c, tile, 7); }
      S.move(m, [{ scale: '1.5', filter: 'brightness(2)' }, { scale: '.86', offset: .4 }, { scale: '1', filter: 'none' }], { duration: 320, easing: 'ease-out' });
      if (from) for (let i = 0; i < 16; i++) { const f = rnd(-Math.PI, .4), s = rnd(50, 210); S.crumb(c.x, c.y, Math.cos(f) * s, Math.sin(f) * s, { ramp, r: rnd(.5, 1.3), life: rnd(.25, .5) }); }
      more = own?.go({ S, g, host, tile, p: S.at(tile), c, ramp, opts: d.opts });
    }
    const on = hit && more ? more(t - HIT) : false;
    return t < HIT + 340 || on !== false;
  });
}

/** Передумали: знак выпрыгивает обратно в гнездо. @param {Play} p */
function undo({ S, host, tile, h }) {
  const m = markOf(tile), a = m ? S.at(m) : null, HIT = 330;
  const fly = m && twin(S, m.querySelector('.pip') || m);
  if (m) S.hide(m);
  const slot = /** @type {HTMLElement | undefined} */ (h.list.map((x) => {
    const pips = (/** @type {ChildNode[]} */ l) => /** @type {HTMLElement[]} */ (l.flatMap((n) => (n instanceof HTMLElement ? [...n.querySelectorAll('.pip')] : [])).filter((p) => !p.closest('.ft-wait')));
    const old = pips(x.keep), now = pips(x.mine), i = old.findIndex((p, k) => p.classList.contains('is-spent') && now[k] && !now[k].classList.contains('is-spent'));
    return i >= 0 && old[i].getClientRects().length ? old[i] : undefined;
  }).find(Boolean)), box = S.at(tile), b = slot ? S.at(slot) : { x: box.l + box.w - 14, y: box.y }, ramp = rampOf(m?.querySelector('.pip') || null);
  if (fly && a) { const dx = b.x - a.x, dy = b.y - a.y; S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .12}px, -18px) scale(1.5) rotate(60deg)`, offset: .3, easing: 'ease-in-out' }, { transform: `translate(${dx}px, ${dy}px) scale(.8) rotate(360deg)` }], { duration: HIT, fill: 'forwards', easing: 'ease-out' }); }
  let hit = false;
  S.run((t) => {
    if (!hit && t >= HIT) {
      hit = true;
      fly?.remove();
      h.drop();
      S.move(tile, [{ transform: 'rotate(1.4deg) scale(.98)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
      jolt(S, host, { ...box, ...b }, tile, 3);
      for (let i = 0; i < 8; i++) { const f = rnd(-Math.PI, 0), s = rnd(30, 120); S.crumb(b.x, b.y, Math.cos(f) * s, Math.sin(f) * s, { ramp, r: rnd(.4, .9), life: rnd(.18, .36) }); }
    }
    return t < HIT + 240;
  });
}

/** Сила вошла в плитку и ушла в дело. @param {Play} p */
function pay({ S, g, host, tile, h, d }) {
  const pip = paidPip(h, tile), from = pip ? S.at(pip) : null, box = S.at(tile), HIT = from ? 260 : 40, OUT = HIT + (from ? 130 : 30), ramp = rampOf(pip), own = metaOwn(d.meta, OWN[d.id]);
  const lvl = tile.querySelector('.tk-lvl'), to = lvl ? S.at(lvl) : { x: box.x, y: box.y }, dx = to.x - (from?.x || 0), dy = to.y - (from?.y || 0);
  const fly = pip && twin(S, pip);
  S.hide(pip);
  if (fly) S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .06}px, -18px) scale(1.8)`, offset: .35, easing: 'cubic-bezier(.5, 0, 1, .7)' }, { transform: `translate(${dx}px, ${dy}px) scale(1)` }], { duration: HIT, fill: 'forwards', easing: 'ease-out' });
  let hit = false, gone = false;
  /** @type {((t: number) => boolean | void) | void} */
  let more;
  S.run((t) => {
    if (!hit && t >= HIT) { hit = true; fly?.remove(); h.drop(); if (!own?.still) S.move(tile, [{ transform: 'none' }, { transform: 'scale(.94, .84)', offset: .35 }, { transform: 'scale(1.03, 1.08)', offset: .6 }, { transform: 'none' }], { duration: 370, easing: 'ease-out' }); }
    if (!gone && t >= OUT) {
      gone = true;
      const p = S.at(tile);
      more = own?.go({ S, g, host, tile, p, c: { ...p, ...to }, ramp, opts: d.opts });
      if (!own) { jolt(S, host, box, tile); warm(S, tile); for (let i = 0; i < 26; i++) S.crumb(rnd(box.l + 8, box.l + box.w - 8), box.t + 3, rnd(-50, 50), rnd(-330, -90), { ramp, r: rnd(.5, 1.4), fall: 260, life: rnd(.3, .6) }); }
    }
    const on = gone && more ? more(t - OUT) : false;
    return t < OUT + 260 || on !== false;
  });
}

export const SCENE = { hold, wait: settle, act: settle, back: undo, pay };

/**
 * Режиссёр шторок. @param {HTMLElement} app
 * @param {{panels: () => HTMLElement[], busy: () => boolean, big: (a: Face, b: Face, cmd: any, host: HTMLElement) => '' | 'sheet' | 'both', rules?: () => any, wide?: () => boolean}} o
 *   panels — открытые шторки (на широком экране их стоит две сразу), busy — поверх неё ещё что-то стоит, big — у события большой эффект на листе: 'sheet' — играет только он, 'both' — сейчас плитка, а лист, когда шторку закроют
 */
export function mountPanelLive(app, { panels, busy, big, rules: known, wide }) {
  /** late — ждёт окна броска, on — уже играет, hit — удар попал: бросили урон, blow — удар уже был. @type {{d: Deed, cmd: any, host: HTMLElement, late: boolean, on: boolean, both: boolean, hit?: boolean, blow?: boolean, was: Map<string, Element>, left: ReturnType<typeof stay> | null, h: ReturnType<typeof holdParts> | null, after: (() => void)[]} | null} */
  let cur = null;
  // какую плитку нажали: в шторке или на листе. На широком экране они стоят рядом, и играет та, что под пальцем
  let inside = false;
  // плитки окон (выбор стихии, облика, цели) не в счёт: это тот же шаг дела, а нажали его раньше
  const PAGE = '.sheet-pane, .side-layer, .mg-layer';
  /** Шторка нажатой плитки: на компьютере по бокам стоят обе. @type {HTMLElement | null} */
  let mine = null;
  /** Последняя нажатая плитка. Нажали что-то другое (снять усиление полоской режима): подвозить нечего. @type {HTMLElement | null} */
  let last = null;
  const panel = () => { const l = panels(); return mine && l.includes(mine) ? mine : l[0] || null; };
  app.addEventListener('click', (e) => { const to = /** @type {Element} */ (e.target), n = /** @type {HTMLElement | null} */ (to.closest?.('.ft-card')); if (to.closest?.(PAGE)) last = n; if (n?.closest(PAGE)) { mine = panels().find((x) => x.contains(n)) || null; inside = !!mine; } }, true);
  const end = () => { const c = cur; if (!c) return; cur = null; c.h?.drop(); delete app.dataset.livePanel; for (const f of c.after) f(); };
  return {
    /** Событие досталось шторке: на листе его не повторять. */
    get owns() { return !!cur; },
    /** У события есть ещё и большой эффект на листе: он сыграет, когда шторку закроют. */
    get shares() { return !!cur?.both; },
    /** Начали держать, и сцена идёт в шторке: она сама показывает смену обличья, лист рядом не переворачивать. */
    get holds() { return cur?.d.kind === 'hold'; },
    /** До перерисовки шторки. @param {Face} a @param {Face} b @param {any} cmd @param {boolean} dice */
    take(a, b, cmd, dice) {
      const rules = known?.();
      if (cur && !cur.on && busy() && (cur.cmd.added ? !cmd.added : cmd.t !== 'use' && waits(cur.cmd, rules, b, [cmd]))) { if (cmd.t === 'attack') { cur.blow = true; cur.hit = landed(cmd); } cur.h?.drop(); cur.h = null; return; }
      if (cur && !cur.on && strikes(cur.cmd, rules) && cmd.t === 'attack') { cur.hit = landed(cmd); cur.h?.drop(); cur.h = null; return; }
      // окно броска ещё открыто, и в нём случилось следующее (урон «Ведьмина снаряда» после наложения): сцена ждёт дальше
      if (cur?.late && !cur.on && b.hero.state?.conc?.id === cur.d.id) { cur.h?.drop(); cur.h = null; return; }
      end();
      const host = panel();
      if (!host || !can() || a.hero === b.hero) return;
      const d = deedOf(a, b, cmd, dice);
      if (!d) return;
      // бросок играет в своём окне. Начали держать с броском: на телефоне шторка так и стоит поверх листа, и сцена ждёт в ней конца броска;
      // на широком экране знак встаёт в строку «Действует», а нет её на этой вкладке — в плитку справа
      const late = dice && !counts(cmd, rules);
      if (late && !(d.kind === 'hold' && (!wide?.() || !nowRow(app)))) return;
      let own = named(host, d, a, b, cmd);
      // своей плитки в шторке нет, а нажали ту, чьё это дело («Удержать взгляд» на «Гипнотическом взгляде», чужой бросок на «Знамении»)
      const by = !own && last && host.contains(last) && PART_WAYS[d.id] ? last.dataset.act || last.dataset.spell || '' : '';
      if (by) own = tileFor(host, d.pool = by);
      // отметили на заклинании, а своя плитка умения прокручена с глаз: играет плитка заклинания, её и нажимали
      if (cmd.added && !(own && inView(host, own)) && tileFor(host, cmd.with)) own = tileFor(host, d.pool = cmd.with);
      const more = own ? big(a, b, cmd, host) : '';
      if (!own || more === 'sheet') return;
      // дело с одним нажатием (преимущество после «Энтропийной защиты») уводит и свою плитку: играет плитка умения, которое его дало, а нет
      // её здесь — строка «Действует» на листе
      if (gone(b, cmd) && !KIN_ACTS.has(cmd.act) && !giver(host, rules, cmd.act) && nowRow(app)) return;
      // на широком экране колонка стоит всегда: плитка в ней прокручена с глаз или нажали не её — событие играет на листе, он не закрыт
      if (wide?.() && !inside) return;
      // на широком экране нажали плитку, срезанную краем: выехала целиком, на ней и играть
      const pressed = !!last && ['spell', 'act', 'atk'].every((k) => last?.dataset[k] === own.dataset[k]);
      if (wide?.() && pressed && cut(host, own)) own.scrollIntoView({ block: 'nearest' });
      if (wide?.() && !inView(host, own)) return;
      const me = cur = { d, cmd, host, late, both: more === 'both', on: /** @type {boolean} */ (false), hit: false, blow: false, was: oldParts(host, PARTS), left: gone(b, cmd) ? stay(host, own) : null, h: /** @type {ReturnType<typeof holdParts> | null} */ (null), after: /** @type {(() => void)[]} */ ([]) };
      app.dataset.livePanel = d.kind;
      let clear = 0;
      const tick = () => {
        if (cur !== me) return;
        if (panel() !== host || !app.isConnected) { end(); return; }
        // прежний вид стоит, пока карточка уходит с плитки
        if (!me.h) me.h = holdParts(host, me.was, PARTS);
        clear = busy() ? 0 : clear + 1;
        if (clear < 2) { requestAnimationFrame(tick); return; }
        if ((strikes(cmd, rules) || (me.blow && oneBlow(cmd, rules))) && !me.hit) { end(); return; }
        // последнюю вещь израсходовали: её плитки уже нет, и сцену доигрывает прежняя
        const back = me.left && !tileFor(host, cmd.act) ? put(host, me.left) : null;
        if (back) me.after.unshift(back.drop);
        const tile = back?.n || tileFor(host, standIn(host, rules, d.id, d.pool || d.id));
        if (tile && pressed && cut(host, tile)) tile.scrollIntoView({ block: 'nearest' });
        if (!tile || !inView(host, tile)) { end(); return; }
        me.on = true;
        const S = stage(app, { end });
        S.layer.classList.add('is-panel');
        // шторку перерисовали посреди сцены: плитка уже другая, играть не с кем
        const run = S.run;
        S.run = (step) => run((t, dt) => { if (tile.isConnected) return step(t, dt); S.end(); return false; });
        const v = S.at(host);
        S.layer.style.clipPath = `inset(${Math.max(0, v.t)}px ${Math.max(0, S.w - v.l - v.w)}px 0 ${Math.max(0, v.l)}px)`;
        SCENE[d.kind]({ S, g: S.g, host, tile, h: me.h, d, rules });
      };
      requestAnimationFrame(tick);
    },
    drop: end,
  };
}
