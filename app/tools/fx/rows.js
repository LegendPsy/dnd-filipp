// СПИСОК ЭФФЕКТОВ: строка на каждое дело, которое может случиться в приложении. Просьба Алексея 2026-12-26: «если что-то с
// чем-то взаимодействует или создаёт взаимодействие, там нужно… чтобы ничего не пропустили».
//
// Список никто не пишет по памяти: он собирается из того же, из чего живёт само приложение.
//  1. Правила: каждая запись (их же считает ведомость tools/ledger) и каждое умение внутри неё, на любой глубине.
//  2. События ядра: словарь EVENTS, всё, что вообще может измениться (tables.js).
//  3. Каталог элементов интерфейса parts-list.js и окна (tables.js).
// Поэтому новое заклинание, событие или кнопка попадает сюда само, а сторож (tests/rules/fx-list.test.js) не пропустит то,
// про что не решено, нужен ли эффект.
import { AROUND } from '../../engine/core/offers.js';
import { ACTS_COMMON, BEATS, EVENT_ROWS, LATER, ROLL_ROWS, SAME, SCREEN_ROWS, WORDS } from './tables.js';
import { LIVE, alterNow, changeNow, formOf, giftNow, holdNow, lessNow, liveOf, rollNow, tileNow, waveNow } from './now.js';
import { DEEDS } from '../../engine/ui/live/parts/common-rolls.js';
import { HOOK_ADD, HOOK_BACK, HOOK_LESS, HOOK_RE } from '../../engine/ui/live/item-kin.js';
import { KIN_ACTS, QUIET, fitOf, ownItem } from './items.js';
import { BORROWED, beastKind } from './beasts.js';
import { ENDS, glassOf } from './glass.js';
import { WAIT } from './wait.js';
import { appRows } from '../ledger/app.js';
import { DAMAGE, TIME_NAMES, SCHOOLS } from '../../engine/format/dict.js';
import { basicActs } from '../../engine/format/basic.js';
import { GIFTS } from '../../engine/format/gifts.js';
import { CATALOG } from '../../engine/ui/parts-list.js';

/** @typedef {import('./now.js').Now} Now */
/** @typedef {[string, Now]} Beat миг (BEATS) и что в нём играет сейчас */
/**
 * @typedef {{k: string, sec: string, grp: string, n: string, src?: string, about?: string, beats: Beat[],
 *   need: 'own'|'kin'|'event'|'no', why?: string, draw?: string, glass?: import('./glass.js').Glass, st: 'done'|'wait'|'part'|'todo'|'no'|'as'}} Row
 *   need — что нужно: own свой рисунок, kin один рисунок на весь род (все зелья, все укусы), event играет общее событие из
 *   раздела «События», no эффект не нужен (why — почему). draw — чей это рисунок: у одинаковых дел он один.
 *   glass — плитка включается: живой материал под стеклом, пока действует, и чем кончается (glass.js). Считается отдельно от st
 *   st — done вся сцена нарисована, wait нарисовано и одобрено, но ещё не влито (wait.js), part играет только общий рисунок, todo не играет ничего, as своего не надо, играет другая строка
 */

/** Разделы по порядку. @type {[string, string][]} */
export const SECS = [['event', 'События с героем'], ['roll', 'Броски и кубики'], ['basic', 'Общие действия в бою'], ['spell', 'Заклинания'], ['class', 'Умения классов'], ['sub', 'Умения подклассов'], ['option', 'Приёмы, метамагия, руны, воззвания, вливания'],
  ['race', 'Умения рас'], ['feat', 'Черты и предыстории'], ['gift', 'Что накладывают на вас другие'], ['item', 'Вещи'], ['beast', 'Существа: призванные и облики'], ['screen', 'Окна и кнопки'], ['later', 'Впереди: чего в приложении ещё нет']];

const dmgName = (/** @type {string} */ t) => /** @type {any} */ (DAMAGE)[t]?.n || /** @type {any} */ (DAMAGE)[t] || '';
/** @param {any} v @returns {any[]} */
const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const uniq = (/** @type {any[]} */ l) => [...new Set(l.filter(Boolean))];
/** Имя рисунка: одно и то же дело у разных рас, изданий и вещей рисуют один раз. @param {string} n */
export const drawKey = (n) => n.toLowerCase().replace(/ё/g, 'е').replace(/[«»"]/g, '').replace(/\s*[(:].*$/, '').replace(/\s+/g, ' ').trim();

/** Всё, что в записи можно нажать или что сработает само, на любой глубине: варианты выбора, действия внутри действий. @param {any} rec @returns {any[]} */
export function actsOf(rec) {
  /** @type {any[]} */ const out = [];
  const seen = new Set();
  /** @param {any} o */
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    for (const [k, v] of Object.entries(o)) {
      if (/^(acts|actions|bonus|reactions|traits)$/.test(k) && Array.isArray(v)) for (const a of v) if (a?.id && !seen.has(a.id)) { seen.add(a.id); out.push(a); }
      walk(v);
    }
  };
  walk(rec);
  return out;
}

/** Прибавки, от которых кубик ведёт себя иначе на глазах: переброс, лишняя кость, крит раньше двадцатки. */
const DICE_MOD = /^(d20\.reroll1|dmg\.reroll|dmg\.savage|dmg\.die\.min|dmg\.dice|roll\.min|total\.min|luck|third|crit\.|hd\.(reroll|max|heal)|heal\.(max|back|spell|mine)|d20\.set|spell\.two|power\.attack)/;
/** Прибавки, что встают на пути удара или беды. */
const GUARD_MOD = /^(dmg\.taken|res|imm|cimm|immune|conc\.keep|zero|death\.stable)(\.|$)/;
/** Запас, который возвращается сам в начале боя. */
const BACK_MOD = /^back\..*init-empty$/;

const HOOK_THING = /^(give|table-item|reload|book-take|swap-prep|pick-spell|kin)$/;

/** О чём рисунок: коротко, для того, кто будет рисовать. @param {any} a */
const aboutOf = (a) => {
  const t = uniq([...list(a.dmg), ...list(a.eff?.dmg)].map((d) => dmgName(d?.t)));
  const area = a.area ? WORDS.area[a.area.shape] : '';
  const cond = uniq(list(a.cond).map((c) => WORDS.cond(c.id)));
  return uniq([a.school ? /** @type {any} */ (SCHOOLS)[a.school]?.n || /** @type {any} */ (SCHOOLS)[a.school] : '', a.cost && a.cost !== 'free' ? /** @type {any} */ (TIME_NAMES)[a.cost] || '' : '', a.when ? WORDS.when(a.when) : '', area, t.join(', '), a.save ? 'цель спасается' : '', cond.length ? `цель: ${cond.join(', ')}` : '',
    a.summon ? 'призыв' : '', /teleport/.test(String(a.tags || '')) ? 'телепорт' : '', a.eff ? 'действует, пока не кончится' : '', list(a.eff?.pick).length > 1 ? `на выбор: ${list(a.eff.pick).map((p) => String(p.n || '').toLowerCase()).filter(Boolean).slice(0, 8).join(', ')}` : '']).join(' · ');
};

/** Умение срабатывает само, но от того, о чём лист не узнает: врага убили, союзника ранили, на вас напал зверь. @param {any} a */
const unseen = (a) => {
  if (a.cost !== 'auto') return '';
  if (/target:surprised/.test(a.if || '')) return 'лист об этом не знает: застигнута ли цель врасплох, говорит мастер';
  const w = list(a.when);
  return w.length && w.every((x) => x === 'hit' || AROUND.includes(x)) ? `лист об этом не знает: ${WORDS.when(w).replace(/ \([^)]*\)/g, '')}, а нажать это умение нельзя` : '';
};

/** Дело что-то тратит: действие, реакцию, время, ячейку, запас, число использований. @param {any} a */
const spends = (a) => !/^(free|auto)?$/.test(a.cost || '') || !!a.pay || !!a.use || !!a.less || a.hook === 'portent' || !!a.payAlt;
/** Бесплатная добавка: ничего не тратит и только прибавляет условие к броску или заклинанию («луч ещё и отталкивает»). Алексей
 * 2026-12-26: такое остаётся фантазии игрока. Не добавка: то, что включается на герое и держится; призыв; строка волны магии;
 * первый удар заклинания, за который уже отдана ячейка (кара, взрыв знака). @param {any} a @param {any} rec @param {string} sec */
function addOn(a, rec, sec) {
  if (spends(a) || a.summon || a.lo !== undefined) return false;
  if (a.eff && !list(a.when).some((/** @type {string} */ w) => /hit|crit|miss/.test(w))) return false;
  if (sec === 'spell' && a.cost === 'auto' && list(a.when).includes('my-hit')) return false;
  if (sec === 'spell' && !list(rec.dmg).length && !rec.hit && !rec.atk) { const hits = actsOf(rec).filter((/** @type {any} */ x) => list(x.dmg).length || (x.cost === 'auto' && x.when === 'my-hit')); return hits[0]?.id !== a.id; }
  return true;
}
/** Лишний второй эффект на одно нажатие. Умение только даёт удар: играет удар. Уже призванное двигают или меняют: само оно
 * нарисовано, когда появилось. Второе действие заклинания без урона: тоже управление. '' — эффект свой. @param {any} a @param {string} n @param {string} sec */
function twice(a, n, sec) {
  if (a.summon || a.eff || a.heal || a.thp || a.pay || list(a.dmg).length) return '';
  if (a.grant && !list(a.grant.dmg).length) return 'даёт ещё один удар: играет сам удар';
  if (sec === 'spell') return 'управляете тем, что уже наложено: рисунок у самого заклинания';
  return /^(Сдвинуть|Передвинуть|Двигать|Управлять|Приказ|Сменить)/.test(n) ? 'управляете тем, что уже есть: рисунок был, когда оно появилось' : '';
}
const EXTRA = 'бесплатная добавка, ничего не тратит: играет сам удар, бросок или заклинание, остальное дорисует игрок';

/** Миги одного умения или заклинания. @param {any} a @param {string} n @param {any} rules @param {boolean} [spell] @returns {Beat[]} */
export function beatsOf(a, n, rules, spell = false) {
  /** @type {Beat[]} */ const b = [];
  const ids = uniq([a.id, a.eff?.id]), h = a.hook || '', rolls = !!(list(a.dmg).length || a.hit !== undefined || a.atk), star = /^starry-form-/.test(a.id || '');
  // без единого кубика (5 холодом, 1 хит от ягоды) окна броска нет: рисунок играет на плитке
  const flat = (/** @type {any} */ x) => list(x).every((q) => !/d\d/.test(String(q?.d ?? q))), rollOr = (/** @type {any} */ x) => (flat(x) && tileNow(ids) === 'own' ? 'own' : rollNow(ids));
  // призвали, лечит, сняло состояние: событие играет само, но оно одно на все способы, свой способ рисуется у плитки
  if (a.summon) b.push(['summon', tileNow(ids) === 'own' || (a.conc && holdNow(ids) === 'own') ? 'own' : tileNow(ids)]);
  if (star || a.form || a.formKind || h === 'wild-shape' || h === 'starry-switch') b.push(['form', 'own']); // у каждого облика свой знак и своя сцена (form.beast, form.else)
  // меняет облик только себе: лист стал листом существа, сцена облика идёт вместо сцены концентрации
  if (a.form?.kind === 'shape') { /* играет «Приняли облик» */ }
  else if (a.conc || a.eff?.conc) b.push(['hold', holdNow(ids)]);
  // заговор, который всегда бросает кубики, целиком играет в окне броска: на плитке второй раз не повторяется
  else if (spell && !a.lvl && rolls && !a.eff?.pick) { /* своего мига на плитке нет */ }
  // попал, и на цели осталось: это видно в самом броске, плитка героя не включается
  else if (spell && rolls && a.eff?.hit) { /* играет бросок */ }
  else if (star) { /* зажгли созвездие: лист уже перевернулся */ }
  // включается самим ударом (защитный росчерк): удар и показывает, что включилось
  // включается, вмешавшись в бросок (Магическое отражение: спасбросок): своя сцена у самих кубиков
  // заклинание, которое по другим правилам держат концентрацией, здесь просто действует: играет та же сцена (panel.js, unheld)
  else if (a.eff || (spell && a.dur !== 'inst')) b.push([a.cost === 'auto' ? 'auto' : 'on', rolls && list(a.when).includes('my-hit') && rollNow(ids) === 'own' ? 'own' : HOOK_ADD.test(h) && giftNow(a.id) ? 'own' : spell ? holdNow(ids) : tileNow(ids)]);
  if (a.multi) b.push(['roll', 'common']);
  // атака без урона (облили маслом): попал, и рисунок играет на плитке, как у бросков без кубиков
  if (rolls) b.push(['roll', (a.atk || a.hit !== undefined) && list(a.dmg).length ? rollNow(ids) : rollOr(a.dmg)]);
  if (a.heal || a.healHalf || a.healMin) b.push(['heal', rollOr(a.heal)]);
  if (a.thp) b.push(['temp', tileNow(ids) === 'own' ? 'own' : rollNow(ids)]); // своя плитка или свой рисунок у кубиков
  if (a.cure || a.cureOne) b.push(['cure', tileNow(ids)]);
  // то, что умение делает не сразу: ранит в конце хода, лечит каждый ход, прибавляет хиты, пока держится
  // ранит потом: сам урон бросает кнопка, которую даёт заклинание (или строка её таблицы), её удар и играет
  if (list(a.later?.dmg).length) { const by = list(a.eff?.acts).flatMap((x) => (x.table ? x.table.map((/** @type {any[]} */ t) => t[3]) : list(x.dmg).length ? [x.id] : [])).filter(Boolean); b.push(['later', by.length && rollNow(by) === 'own' ? 'own' : rollOr(a.later.dmg)]); }
  if (list(a.grant?.dmg).length && !rolls) b.push(['roll', rollNow(ids)]);
  if (a.later?.heal || a.eff?.grow || a.eff?.turn?.heal || list(a.eff?.mods).some((m) => m.k === 'hp.max')) b.push(['heal', 'common']);
  if (a.eff?.turn?.thp || list(a.eff?.pick).some((p) => p.thp)) b.push(['temp', (a.conc && holdNow(ids) === 'own') ? 'own' : 'common']);
  if (HOOK_RE.test(h) || a.redo || a.advReroll) b.push(['change', changeNow(a.id, 're')]);
  if (HOOK_ADD.test(h)) b.push(['change', changeNow(a.id, 'add')]);
  // кубик только считает (острое словцо, таблица историй): своя сцена играет на плитке, когда окно броска закрылось
  const told = !!a.roll && tileNow(ids) === 'own';
  if (HOOK_LESS.test(h) || a.less) b.push(['less', told ? 'own' : lessNow(a.id)]);
  if (HOOK_BACK.test(h) || a.regain) b.push(['back', liveOf(a.id) || /slot|recover/.test(h) || tileNow(ids) === 'own' ? 'own' : 'none']);
  if (HOOK_THING.test(h)) b.push(['thing', tileNow(ids)]);
  if (a.table) b.push(['table', told || liveOf(a.id) || /surge/.test(a.id) ? 'own' : 'none']);
  if (a.alter || a.eff?.alter) b.push(['alter', alterNow(a.id, ids)]);
  if (!b.length || (a.cost === 'auto' && !b.some(([x]) => x === 'auto' || x === 'roll'))) b.push(a.cost === 'auto' ? ['auto', liveOf(a.id) ? 'own' : 'none'] : ['use', tileNow(ids)]);
  return b;
}

/** Что с этой строкой. @param {Pick<Row, 'need'|'beats'>} r @returns {Row['st']} */
const state = ({ need, beats }) => {
  if (need === 'no') return 'no';
  if (need === 'event') return 'as';
  if (beats.every(([, s]) => s === 'own')) return 'done';
  return beats.every(([, s]) => s === 'none') ? 'todo' : 'part';
};
/** @param {Omit<Row, 'st'>} r @returns {Row} */
const row = (r) => {
  const st = state(r), id = r.k.split('>').pop()?.replace(/^spell:/, '') || '';
  return { ...r, st: (st === 'part' || st === 'todo') && WAIT.has(id) ? 'wait' : st };
};

/** У рода вещей рисунок играет на плитке и отвечает за всё, что случилось; бросок, переброс и защита рисуются отдельно. @param {string} id @param {Beat[]} beats @returns {Beat[]} */
const kinBeats = (id, beats) => (KIN_ACTS.has(id) ? beats.map(([b, s]) => [b, /^(roll|change|less)$/.test(b) ? s : 'own']) : beats);

/** Умения записи строками. @param {any} rec @param {string} key @param {string} sec @param {string} grp @param {string} src @param {any} rules @returns {Row[]} */
function actRows(rec, key, sec, grp, src, rules) {
  return actsOf(rec).filter((a) => a.cost || a.when || a.hook || a.dmg || a.eff || a.note).map((a) => {
    const n = a.n || (a.spell && rules.spells.get(a.spell)?.n) || rec.n;
    const common = { k: `${key}>${a.id}`, sec, grp, n, src: src === n ? grp : src };
    // вещь или умение накладывает заклинание — это то же заклинание, второй рисунок ему не нужен
    if (a.spell) return row({ ...common, beats: [], need: 'event', why: `играет эффект заклинания «${rules.spells.get(a.spell)?.n || a.spell}»`, draw: `spell:${a.spell}` });
    if (a.store) return row({ ...common, beats: [], need: 'event', why: 'играет эффект того заклинания, которое вложено в вещь' });
    const same = ACTS_COMMON.find(([re]) => re.test(n));
    if (same) return row({ ...common, about: `итог тот же, что у «${same[1]}», способ свой`, beats: [['use', tileNow([a.id]) === 'own' ? 'own' : same[2]]], need: 'own', draw: wayKey(n, sec, grp, a), glass: glassOf(a) });
    const beats = kinBeats(a.id, beatsOf(a, n, rules)), blind = unseen(a);
    if (blind) return row({ ...common, beats: [], need: 'no', why: blind });
    // нарисованное и одобренное не трогаем
    const drawn = beats.every(([, s]) => s === 'own') || WAIT.has(a.id);
    if (!drawn && !(sec === 'item' && ownItem(rec)) && addOn(a, rec, sec)) return row({ ...common, beats: [], need: 'event', why: EXTRA });
    const more = drawn || (sec === 'item' && ownItem(rec)) ? '' : twice(a, n, sec);
    if (more) return row({ ...common, beats: [], need: 'event', why: more });
    // одно заклинание — один рисунок: наложили, ударили ещё раз, взорвалось
    if (sec === 'spell') return row({ ...common, about: aboutOf(a), beats, need: 'own', draw: key, glass: glassOf(a) });
    if (sec !== 'item') return row({ ...common, about: aboutOf(a), beats, need: 'own', draw: wayKey(n, sec, grp, a), glass: glassOf(a) });
    // вещи: особенным свой рисунок, остальным один на род дела и только тем, кому он идёт (items.js)
    const own = ownItem(rec), kin = own ? '' : fitOf(a.id);
    if (own) return row({ ...common, about: aboutOf(a), beats, need: 'own', draw: `вещь:${own}`, glass: glassOf(a) });
    if (!kin && QUIET.has(a.id) && !list(a.dmg).length) return row({ ...common, beats: [], need: 'no', why: 'ни один рисунок вещи не идёт: без эффекта' });
    if (!kin) return row({ ...common, about: aboutOf(a), beats, need: 'event', why: 'урон этого вида рисует окно броска' });
    return row({ ...common, about: aboutOf(a), beats, need: 'kin', draw: `род:${kin}`, glass: glassOf(a) });
  });
}

/** Чей это рисунок. Тот же итог другим способом — другой рисунок: крылья дракона не «Полёт», а «Плащ теней» жреца не плащ
 * монаха. Один рисунок у того же умения в двух изданиях расы и у умений из SAME: там и способ один. @param {string} n @param {string} sec @param {string} grp @param {any} a */
function wayKey(n, sec, grp, a) {
  const k = drawKey(n), t = list(a.dmg)[0]?.t;
  if (SAME.has(k)) return `act:${k}${t ? `|${t}` : ''}`;
  return `act:${k}|${sec === 'spell' ? '' : drawKey(grp)}${sec === 'race' && a.area && t ? `|${t}` : ''}`;
}
/** Запись без нажимаемого: работает числом, словом или меняет кубик. @param {any} rec @param {string} key @param {string} sec @param {string} grp @param {string} src @returns {Row} */
function quiet(rec, key, sec, grp, src) {
  /** @type {any[]} */ const mods = [];
  /** @param {any} o */
  const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } if (Array.isArray(o.mods)) mods.push(...o.mods); for (const [k, v] of Object.entries(o)) if (k !== 'acts') walk(v); };
  walk(rec);
  const base = { k: key, sec, grp, n: rec.n, src }, keys = mods.map((m) => String(m.k));
  const extra = WORDS.extra[rec.id];
  if (extra) return row({ ...base, about: extra[1], beats: [[extra[0], extra[2] || 'none']], need: 'own', draw: wayKey(rec.n, sec, grp, {}) });
  const dice = keys.find((x) => DICE_MOD.test(x));
  const redo = dice && changeNow(dice === 'd20.reroll1' ? 'reroll1' : dice === 'dmg.reroll' ? 'dmg.reroll' : rec.id, 're');
  if (redo === 'own') return row({ ...base, about: 'меняет сам бросок', beats: [['change', 'own']], need: 'own', draw: wayKey(rec.n, sec, grp, {}) });
  if (dice) return row({ ...base, beats: [], need: 'no', why: 'меняет кубики само, ничего не тратит: хватает самих кубиков' });
  if (keys.includes('unarmed.die')) return row({ ...base, about: 'бьёт своим телом, а не оружием', beats: [['roll', rollNow([rec.id])]], need: 'own', draw: wayKey(rec.n, sec, grp, {}) });
  if (keys.includes('speed.fly')) return row({ ...base, beats: [], need: 'no', why: 'лист не знает, когда вы взлетели: кнопки нет, крылья работают числом скорости' });
  if (keys.some((x) => BACK_MOD.test(x))) return row({ ...base, about: 'запас вернулся в начале боя', beats: [['back', 'none']], need: 'event', why: 'играет событие «Запас вернулся»' });
  if (keys.some((x) => GUARD_MOD.test(x))) return row({ ...base, beats: [], need: 'event', why: 'работает само, ничего не тратит: играет рана по итоговому урону' });
  if (rec.modes) return row({ ...base, beats: [], need: 'event', why: 'играет событие «Выбран режим»' });
  if (rec.spells) return row({ ...base, beats: [], need: 'no', why: 'даёт заклинания, эффект у них самих' });
  if (rec.choose) return row({ ...base, beats: [], need: 'no', why: 'выбор при создании или на новом уровне, эффект у того, что выбрано' });
  return row({ ...base, beats: [], need: 'no', why: keys.length ? 'работает числом само, своего мига нет' : 'правило словами, на листе ничего не меняется' });
}

/**
 * Весь список. @param {any} bundle набор правил @param {any} rules он же, собранный makeRules @returns {Row[]}
 */
export function fxRows(bundle, rules) {
  /** @type {Row[]} */ const out = [];
  const name = (/** @type {any} */ r) => (r.parent ? r.parent.n : '');
  for (const e of EVENT_ROWS) out.push(row({ sec: 'event', beats: [], ...e }));
  for (const e of ROLL_ROWS) out.push(row({ sec: 'roll', beats: [], ...e }));
  for (const a of basicActs(rules)) {
    // рисунок дела живёт на кубиках окна броска: у захвата по сложности (rolls нет) бросает цель, и играть ему не на чем
    const own = liveOf(a.id) === 'basic' || (!!DEEDS[a.id] && !!a.rolls);
    const other = /** @type {Record<string, string>} */ ({ search: 'это обычная проверка, хватает кубиков', study: 'это обычная проверка, хватает кубиков', influence: 'это обычная проверка, хватает кубиков', 'use-object': 'играет сама вещь', opportunity: 'играет сам удар' })[a.id];
    if (other) { out.push(row({ k: `basic:${a.id}`, sec: 'basic', grp: 'Общие действия', n: a.n, beats: [], need: 'event', why: other })); continue; }
    out.push(row({ k: `basic:${a.id}`, sec: 'basic', grp: 'Общие действия', n: a.n, about: a.note, beats: [[a.eff ? 'on' : 'use', own ? 'own' : 'none']], need: 'own', draw: `basic:${a.n}`, glass: glassOf(a) }));
  }
  for (const [id, g] of Object.entries(GIFTS)) out.push(row({ k: `gift:${id}`, sec: 'gift', grp: 'Дары и беды от других', n: g.n, src: g.who, beats: [['onme', LIVE.has('ties.laid') ? 'own' : 'none']], need: 'kin', draw: 'род:наложили на вас' }));
  /** @type {Map<string, Row & {who: string[]}>} */ const beasts = new Map();
  const spells = new Set([...rules.spells.values()].map((/** @type {any} */ s) => s.n.toLowerCase()));
  for (const r of appRows(bundle)) {
    const { rec } = r;
    if (r.kind === 'spell') {
      const beats = beatsOf(rec, rec.n, rules, true);
      out.push(row({ k: r.key, sec: 'spell', grp: rec.lvl ? `${rec.lvl} круг` : 'Заговоры', n: rec.n, about: aboutOf({ ...rec, cost: '' }), beats, need: 'own', draw: r.key, glass: glassOf(rec, true) }));
      out.push(...actRows({ n: rec.n, dmg: rec.dmg, atk: rec.atk, eff: rec.eff, on: rec.on }, r.key, 'spell', rec.lvl ? `${rec.lvl} круг` : 'Заговоры', rec.n, rules));
    } else if (r.kind === 'class' || r.kind === 'subclass') {
      out.push(row({ k: r.key, sec: r.kind === 'class' ? 'class' : 'sub', grp: rec.n, n: r.kind === 'class' ? `Класс: ${rec.n}` : `Подкласс: ${rec.n}`, beats: [], need: 'event', why: 'выбор играет в окне создания героя и нового уровня' }));
    } else if (/^(classFeature|subclassFeature|option|feat|background|race|subrace)$/.test(r.kind)) {
      const [sec, grp] = r.kind === 'classFeature' ? ['class', name(r)] : r.kind === 'subclassFeature' ? ['sub', name(r)] : r.kind === 'option' ? ['option', WORDS.grp[rec.grp] || rec.grp] : /race$/.test(r.kind) ? ['race', name(r) || rec.n] : ['feat', r.kind === 'feat' ? 'Черты' : 'Предыстории'];
      const parts = rec.feats || [rec];
      if (rec.feats) out.push(row({ k: r.key, sec, grp, n: rec.n, beats: [], need: 'event', why: 'выбор играет в окне создания героя' }));
      for (const f of parts) {
        const key = f === rec ? r.key : `${r.key}/${f.id}`, a = actRows(f, key, sec, grp, f.n, rules);
        out.push(...a);
        if (!a.length) out.push(quiet(f, key, sec, grp, f === rec ? '' : rec.n));
      }
      // у расы бывают варианты выбора со своими действиями, помимо умений
      if (rec.feats && rec.choose) out.push(...actRows({ n: rec.n, choose: rec.choose }, r.key, sec, grp, rec.n, rules));
    } else if (r.kind === 'item') {
      const grp = WORDS.cat[rec.cat] || rec.cat, a = actRows(rec, r.key, 'item', grp, rec.n, rules).map((x) => (x.need === 'kin' ? { ...x, grp: `Род: ${x.draw?.slice(4)}` } : x.need === 'own' ? { ...x, grp: 'Особенные вещи' } : x));
      if (rec.weapon) {
        const t = rec.weapon.t || 'blunt', form = formOf(rec.id, rec.n, t, rules);
        out.push(row({ k: `${r.key}>hit`, sec: 'item', grp: 'Удары оружием', n: rec.n, about: dmgName(t), beats: [['roll', 'own']], need: 'kin', draw: `удар:${form}:${t}` }));
      }
      out.push(...a);
      if (!a.length && !rec.weapon) out.push(row({ k: r.key, sec: 'item', grp, n: rec.n, beats: [], need: 'event', why: WORDS.still(rec) }));
    } else if (r.kind === 'creature') {
      const does = [...list(rec.actions), ...list(rec.bonus), ...list(rec.reactions), ...list(rec.legendary?.acts), ...list(rec.traits).filter((t) => t.cost || t.dmg || t.save || t.when || t.eff || t.spell)];
      for (const a of does) {
        const nm = String(a.n || rec.n), t = list(a.dmg)[0]?.t || '', { kin, via } = beastKind(a, nm, rec.n, t, spells), dk = `${drawKey(nm).replace(/ (вдогонку|на бегу)$/, '')}${t && !a.atk ? `|${t}` : ''}${kin ? `|${kin}` : ''}`, old = beasts.get(dk);
        if (old) { if (!old.who.includes(rec.n)) old.who.push(rec.n); continue; }
        const form = t ? formOf(a.id || '', nm, t, rules) : '', beats = beatsOf(a, nm, rules).map(([b, s]) => /** @type {Beat} */ ([b, b === 'roll' && kin && BORROWED.has(kin) ? 'common' : b === 'roll' && s === 'common' && (a.area || (form && form !== 'bolt')) ? 'own' : s]));
        const base = { k: `beast:${dk}`, sec: 'beast', n: nm.replace(/ \(.*$/, ''), about: aboutOf(a), beats };
        beasts.set(dk, { ...row(kin ? { ...base, grp: `Род: ${kin}`, need: 'kin', draw: `зверь:${kin}` } : { ...base, grp: 'Играет другое', need: 'event', why: via }), who: [rec.n] });
      }
      out.push(row({ k: r.key, sec: 'beast', grp: 'Приход и уход', n: rec.n, beats: [], need: 'event', why: 'играют события «Призвали», «Приняли облик»' }));
    } else if (r.kind === 'condition') {
      out.push(row({ k: r.key, sec: 'event', grp: 'Состояния', n: rec.n, beats: [], need: 'event', why: 'играют события «наложено» и «прошло»' }));
    } else out.push(row({ k: r.key, sec: 'screen', grp: 'Общие правила', n: rec.n || r.key.replace(/^\w+:/, ''), beats: [], need: 'no', why: 'таблица чисел для расчёта, на экране её нет' }));
  }
  // таблицы умений (волна дикой магии): каждая строка меняет героя по-своему
  for (const { t, owner } of rules.tables.values()) for (const x of t.rows) {
    const base = { k: `table:${t.id}>${x.id}`, sec: 'sub', grp: bundle.subclasses.find((/** @type {any} */ y) => y.id === owner?.id)?.n || t.n, n: x.n, src: t.n }, spell = x.spell || x.cast?.spell;
    // саму волну рисует общее «выпала строка», строке нужен свой итог
    out.push(spell ? row({ ...base, beats: [], need: 'event', why: `играет эффект заклинания «${rules.spells.get(spell)?.n || spell}»`, draw: `spell:${spell}` })
      : row({ ...base, about: aboutOf(x) || x.note, beats: beatsOf(x, x.n, rules).map(([b, s]) => /** @type {Beat} */ ([b, waveNow(x.id) || (s === 'none' ? 'common' : s)])), need: 'own', draw: `act:${drawKey(x.n)}|${t.id}` }));
  }
  for (const { who, ...b } of beasts.values()) out.push({ ...b, src: who.length > 3 ? `${who.slice(0, 3).join(', ')} и ещё ${who.length - 3}` : who.join(', ') });
  for (const c of CATALOG) { const d = SCREEN_ROWS.kinds[c.code]; out.push(row({ k: `ui:${c.code}`, sec: 'screen', grp: 'Элементы каталога', n: `${c.code} ${c.n}`, beats: [], need: 'no', why: '', ...(d || { why: '?' }) })); }
  for (const w of SCREEN_ROWS.windows) out.push(row({ sec: 'screen', beats: [], ...w }));
  for (const l of LATER) out.push(row({ sec: 'later', beats: [], ...l }));
  return out;
}

/** Сколько чего. @param {Row[]} rows */
export function countOf(rows) {
  const c = { all: rows.length, done: 0, wait: 0, part: 0, todo: 0, no: 0, as: 0 };
  for (const r of rows) c[r.st]++;
  return c;
}
/** Плитки, которые включаются: сколько материалов всего, одобрено и ещё не влито, осталось. @param {Row[]} rows */
export const glassCount = (rows) => {
  const of = (/** @type {(g: import('./glass.js').Glass) => boolean} */ f) => new Set(rows.filter((r) => r.glass && (r.need === 'own' || r.need === 'kin') && f(r.glass)).map((r) => r.draw || r.k)).size;
  return { all: of(() => true), own: of((g) => g.now === 'own'), wait: of((g) => g.now === 'wait'), left: of((g) => g.now === 'none') };
};
/** Сколько рисунков осталось: одинаковые дела считаются одним. @param {Row[]} rows */
export const drawsLeft = (rows) => new Set(rows.filter((r) => r.st === 'part' || r.st === 'todo').map((r) => r.draw || r.k)).size;
export { BEATS, ENDS };
