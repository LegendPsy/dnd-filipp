// @ts-check
// «Когда срабатывает» (Act.when, Spell.when) и условия умения к конкретному событию боя (тред Б1+Б2, карта механик К1).
//
// Чистые помощники без действий: какие слова dict.TRIGGERS подходят к событию, подходит ли условие умения `if`
// к этой атаке, и что спросить у игрока словами, если ядро само знать не может («цель — нежить?»).
// Ими пользуются offers.js («что можно сейчас») и attack с добавками («после попадания»).

import * as D from '../format/dict.js';
import { parseToken, rollToken, ROLL_WORDS, fitsRoll } from './mods.js';

/** Виды урона «стихии» для слова damage-elemental (Поглощение стихий): звук, кислота, огонь, холод, электричество. */
export const ELEMENTAL = ['acid', 'cold', 'fire', 'elec', 'snd'];

/**
 * Событие боя, к которому ищут ответ.
 * @typedef {Object} FightEvent
 * @property {string} t           слово из dict.TRIGGERS: hit, attacked, damage, my-hit, miss, attack, fail-save, zero, see-cast …
 * @property {string} [with]      (my-hit, attack, miss) какой атакой героя: id из листа (attacks[].with или uid)
 * @property {boolean} [throw]    (my-hit, attack, miss) оружие метнули (attack {throw: true})
 * @property {boolean} [crit]     (my-hit) критическое попадание
 * @property {string[]} [atk]     (hit, attacked, missed-me) вид чужой атаки, если игрок его знает: melee, ranged, weapon, spell
 * @property {string} [type]      (damage) вид урона
 * @property {number} [n]         (damage) сколько урона
 * @property {string} [foe]       цель боя (state.foes), если игрок её назвал: по кому попал (my-hit) или кто бьёт (hit, attacked)
 * @property {string} [roll]      (attack, miss, fail-save, fail-check) бросок к20 из журнала: к нему прибавляют кость (add-to-roll)
 * @property {string} [spell]     (cast) какое заклинание герой только что наложил
 * @property {string} [cls]       (cast, my-hit, miss) чьё это заклинание, если его знают два класса (whose.js)
 * @property {number} [slot]      (cast, my-dmg, my-heal) какой ячейкой
 * @property {string} [via]       (cast) каким способом: 'res' — бесплатным разом (условие pay:free)
 * @property {string[]} [rolls]   (my-dmg, my-heal) броски урона или лечения в журнале, к которым ищут умения
 */

/** Слова «когда» умения или заклинания списком. @param {any} raw @returns {string[]} */
export function whenOf(raw) {
  return /** @type {string[]} */ ([]).concat(raw?.when ?? []);
}

/**
 * Какие слова TRIGGERS подходят к событию. Одно событие бывает сразу несколькими словами:
 * попадание рукопашной — и «hit», и «hit-melee»; урон огнём — и «damage», и «damage-elemental»; крит — и «my-hit», и «crit».
 * @param {FightEvent} ev @param {Set<string>} [atk] вид атаки (для своей атаки — из листа)
 * @returns {Set<string>}
 */
export function triggersOf(ev, atk) {
  const set = new Set([ev.t]);
  const kind = atk || new Set(ev.atk || []);
  // вид атаки или урона не назван (окно «Меня ранили» его не спрашивает): слово подходит, но с вопросом игроку (guessed)
  if (ev.t === 'hit' && (kind.has('melee') || !kind.size)) set.add('hit-melee');
  if (ev.t === 'damage' && (ev.type ? ELEMENTAL.includes(ev.type) : true)) set.add('damage-elemental');
  if (ev.t === 'my-hit' && ev.crit) set.add('crit');
  if (ev.t === 'miss' && kind.has('spell')) set.add('spell-miss');
  // провал — это и просто проверка или спасбросок: умения «к любой проверке» (Непревзойдённый навык) тоже к месту
  if (ev.t === 'fail-check') set.add('check').add('check-or-save');
  if (ev.t === 'fail-save') set.add('save').add('check-or-save');
  // бросок урона уже брошен: своим заклинанием — это и «урон заклинания» (Разрушительные заклинания, Всплеск мощи)
  if (ev.t === 'my-dmg' && ev.spell) set.add('dmg-roll').add('cast-dmg');
  if (ev.t === 'my-heal') set.add('heal-roll');
  return set;
}

/**
 * Слово подошло только «может быть»: по вам попали, а вблизи или издали, не сказано; ранили, а чем, не сказано.
 * Возвращает условие, которое нужно спросить у игрока, или undefined, если всё известно.
 * @param {any} raw умение или заклинание @param {FightEvent} ev @param {Set<string>} [atk] @returns {string|undefined}
 */
export function guessed(raw, ev, atk) {
  const when = whenOf(raw);
  const kind = atk || new Set(ev.atk || []);
  if (when.includes(ev.t)) return undefined;
  if (ev.t === 'hit' && !kind.size && when.includes('hit-melee')) return 'atk:melee';
  if (ev.t === 'damage' && !ev.type && when.includes('damage-elemental')) return `type:${ELEMENTAL.join('|')}`;
  return undefined;
}

/** Подходит ли умение к словам события. @param {any} raw @param {Set<string>} trig */
export function whenFits(raw, trig) {
  return whenOf(raw).some((w) => trig.has(w));
}

/** Заклинание, которое накладывают сразу после своего удара (кары 2024 года: 'my-hit'; Стрела-молния: и после промаха). @param {any} rec */
export const onBlow = (rec) => whenOf(rec).includes('my-hit');

/** «выпало 20», «выпало 19 или 20». @param {number} face */
export const faceWords = (face) => (face === 20 ? 'выпало 20' : face === 19 ? 'выпало 19 или 20' : `выпало ${face} или больше`);

/**
 * Что выпало на к20 атаки, по которой сейчас бросают урон: последняя атака этим же оружием, урон которой ещё не брошен.
 * undefined — неизвестно (кубик за столом, «Попал» без броска, крит сказал мастер): тогда спрашиваем игрока.
 * @param {any[]} log журнал @param {any} row строка атаки @param {boolean} [crit] сказано, что попадание критическое @returns {number|undefined}
 */
export function hitNat(log, row, crit) {
  const mine = (/** @type {any} */ e) => e.of !== undefined && (e.of === row.with || e.of === row.uid);
  const at = log.findLastIndex((e) => e.kind === 'attack' && !e.sum);
  const e = log[at];
  if (!e || !mine(e) || e.nat === undefined || log.slice(at + 1).some((x) => x.kind === 'dmg' && mine(x))) return undefined;
  return crit && !e.crit && e.nat < 20 ? undefined : e.nat;
}

/**
 * Строка атаки для броска этим оружием (attack {throw: true}): дальнобойная атака со своими числами из row.throw.
 * Импровизированный бросок (секира) — без свойств оружия. Рука (вторая — бонусное действие) остаётся.
 * @param {any} row строка атаки оружием
 */
export function throwRow(row) {
  const t = row.throw;
  return { ...row, ...t, abBy: t.abBy, dry: t.dry, range: 'ranged', reach: undefined, thrown: true, props: t.impro ? [] : row.props, power: t.power, extra: t.extra, savage: undefined };
}

/**
 * Тот же удар без модификатора характеристики к урону (row.dry): второе существо Рассекающего, второе лёгкое оружие той же
 * рукой, когда в другой щит. Кость, прибавки оружия и эффектов остаются. @param {any} row строка атаки оружием
 */
export const dryRow = (row) => (row.dry === undefined ? row : { ...row, dmg: row.dry, dry: undefined, offNoMod: true });

/**
 * «Быстрое»: второй удар двумя оружиями входит в само действие «Атака» и бонусного действия не берёт. Хватает, что свойство есть
 * у одного из двух: книга не уточняет, у какого, а порядок ударов игрок всё равно выбирает сам. Черта даёт второй удар ещё и бонусным
 * действием (row.twfMore): без цены тогда остаётся один, и только лёгким оружием.
 * @param {any} used потраченное в этот ход @param {any} row строка оружия второго удара
 */
export const quickOff = (used, row) => (row.mastery === 'nick' || !!used?.quick) && !(row.twfMore && (used?.off || !(row.props || []).includes('light')));

/** Умение даёт ещё один удар тем же оружием («Рассекающее»): к урону первого оно ничего не прибавляет. @param {any} rules @param {string} id */
export const nextBlow = (rules, id) => rules.acts.get(id)?.a?.grant?.only === 'same';

/** Открыт ли сейчас второй удар этим оружием: первый уже был, и есть чем платить. @param {any} used @param {any} row */
export const offOpen = (used, row) => !!used?.twf && (row.twfMore || !used.off) && (!used.bonus || quickOff(used, row));

/**
 * Что известно о броске атаки из строки листа (attacks[] или облик): для слов условия «бросок».
 * Знаем всё: full = true. Для чужой атаки (по герою попали) знаем только то, что сказал игрок (atk).
 * @param {any} row строка атаки листа
 * @returns {import('./mods.js').RollCtx & {full?: boolean}}
 */
export function rowCtx(row) {
  if (row.kind === 'spell') {
    return {
      full: true, atk: new Set(['spell', row.range].filter(Boolean)), weapon: new Set(), spell: true, spellId: row.with, with: row.with,
      cls: row.cls, lvl: row.lvl, type: [row.t].flat(),
    };
  }
  // умение-атака заклинанием (Звёздная стрела, щупальце): атака заклинанием, но не само заклинание (слова spell:/school: не подходят)
  if (row.kind === 'act' && row.spell) {
    return { full: true, atk: new Set(['spell', row.range].filter(Boolean)), weapon: new Set(), spell: false, ab: row.ab, type: [row.t].flat(), with: row.with };
  }
  const atk = new Set(['weapon', row.range].filter(Boolean));
  if (row.kind === 'unarmed') atk.add('unarmed');
  if (row.thrown) atk.add('throw');
  if (row.impro) atk.add('improvised');
  return { full: true, atk, weapon: new Set(row.props || []), ab: row.ab, prof: !!row.prof, type: [row.t].flat(), spell: false, magic: !!row.magic, bonus: !!row.bonus, ...(row.mastery && !row.impro ? { mastery: row.mastery } : {}), ...(row.item ? { item: row.item } : {}), with: row.with, ...(row.base !== undefined ? { base: row.base } : {}), ...(row.uid !== undefined ? { uid: row.uid } : {}) };
}

/**
 * Умение «только к такому броску» (Act.kinds): вид броска (attack, skill) или сам навык и инициатива (Засада: stealth, init).
 * @param {string[]} kinds @param {any} e бросок журнала
 */
export const kindFits = (kinds, e) => kinds.includes(e.kind) || (typeof e.of === 'string' && kinds.includes(e.of));

/**
 * Кость приёма к проверке (Засада) этому броску уже дана: прибавили к нему или бросили прямо перед ним в окне приёма.
 * @param {any} a умение @param {any} e бросок @param {any[]} log журнал
 */
export const dieGiven = (a, e, log) => !!a.check && a.hook === 'add-to-roll' && (!!e.one?.includes(a.id) || log[log.indexOf(e) - 1]?.of === a.id);

/**
 * «Урон, как от попадания» оружием из условия with: (Пронзающая и Ищущая стрелы: броска атаки нет, урон стрелы есть):
 * атака, чьей стрелой бьют, и её урон частями. Сначала то, что в руке; свободное оружие тоже годится: достать его ничего не стоит.
 * @param {any} a умение @param {any[]} attacks атаки листа @returns {{row: any, dmg: Array<{d: string, t: any}>} | null}
 */
export function asHitOf(a, attacks) {
  const ids = String(a.if || '').split(' & ').filter((t) => t.startsWith('with:')).flatMap((t) => t.slice(5).split('|'));
  const fit = attacks.filter((x) => x.kind === 'weapon' && !x.away && (ids.includes(x.with) || ids.includes(x.base)));
  const row = fit.find((x) => ['main', 'both', 'off'].includes(x.eq)) || fit[0];
  if (!row) return null;
  const t = [row.t].flat()[0];
  return { row, dmg: [{ d: row.dmg, t }, ...(row.extra || []).filter((/** @type {any} */ x) => !String(x.d).startsWith('-')).map((/** @type {any} */ x) => ({ d: x.d, t: x.t || t }))] };
}

/** Какое поле RollCtx отвечает за слово условия (чтобы понять, знаем ли мы его). */
const FIELD = /** @type {Record<string, string>} */ ({
  atk: 'atk', weapon: 'weapon', mastery: 'mastery', ab: 'ab', spell: 'spell', cls: 'cls', lvl: 'lvl', cantrip: 'lvl', school: 'school',
  type: 'type', prof: 'prof', has: 'has', time: 'time', pay: 'alt', with: 'with', magic: 'magic', bonus: 'bonus', skill: 'skill', tool: 'tool',
});

/**
 * Подходит ли условие умения к этой атаке или событию.
 * Слова «состояние» здесь не смотрятся: их уже решил лист (acts[].ok). Слова «бросок» сверяются с ctx,
 * а если ctx их не знает (чужая атака без подробностей), становятся вопросом. Слова «спросить» — всегда вопрос.
 * @param {string|undefined} cond условие после подстановок
 * @param {import('./mods.js').RollCtx & {full?: boolean}} ctx
 * @returns {{ok: boolean, ask: string[], bad: string[], roll: string[]}} ok — не противоречит; ask — что спросить; bad — что не подошло;
 *   roll — все слова «бросок» условия (для подсказки «нужна рукопашная атака оружием»)
 */
export function fitIf(cond, ctx) {
  /** @type {{ok: boolean, ask: string[], bad: string[], roll: string[]}} */
  const out = { ok: true, ask: [], bad: [], roll: [] };
  if (!cond) return out;
  for (const raw of cond.split(' & ')) {
    const t = parseToken(raw);
    const rule = D.IF[t.key];
    if (!rule) continue;
    // по отмеченной цели: цель события названа — ядро знает само, на ком отметки героя
    const fk = foeKnown(t, ctx);
    if (fk !== undefined) {
      if (!fk) {
        out.ok = false;
        out.bad.push(raw.trim());
      }
      continue;
    }
    // «оружием договора»: оружие отмечено умением (eff.weapon.as), спрашивать нечего
    if (t.key === 'item' && ctx.item && t.vals.every((v) => ctx.item?.[v] !== undefined)) {
      if (t.vals.some((v) => ctx.item?.[v]) === t.neg) {
        out.ok = false;
        out.bad.push(raw.trim());
      }
      continue;
    }
    if (rule.kind === 'ask') {
      out.ask.push(raw.trim());
      continue;
    }
    if (!ROLL_WORDS.has(t.key)) continue;
    out.roll.push(raw.trim());
    const field = FIELD[t.key];
    const known = ctx.full || (field !== undefined && /** @type {any} */ (ctx)[field] !== undefined);
    if (!known) {
      out.ask.push(raw.trim());
      continue;
    }
    if (!rollToken(t, ctx)) {
      out.ok = false;
      out.bad.push(raw.trim());
    }
  }
  return out;
}

/**
 * Слово foe:<эффект> — «цель этой атаки та, на ком отметка». undefined — не это слово или цель события не названа.
 * @param {{neg:boolean, key:string, vals:string[]}} t @param {import('./mods.js').RollCtx} ctx @returns {boolean|undefined}
 */
export function foeKnown(t, ctx) {
  // «цель — застигнута врасплох / сбита с ног / нежить»: цель названа, и всё, о чём спрашивают, о ней известно (foes.foeTags)
  if (t.key === 'target' && ctx.foe !== undefined && ctx.ftags) {
    const known = ctx.ftags.known;
    if (!t.vals.length || !t.vals.every((v) => known.includes(v))) return undefined;
    const ok = t.vals.some((v) => ctx.ftags?.tags.includes(v));
    return t.neg ? !ok : ok;
  }
  if (t.key !== 'foe' || ctx.foe === undefined || !ctx.marks) return undefined;
  const ok = t.vals.some((v) => ctx.marks?.[v]?.includes(/** @type {string} */ (ctx.foe)));
  return t.neg ? !ok : ok;
}

/**
 * Изменения листа, которые ждут ответа «по отмеченной цели?» (подсказки с foe:), а цель уже названа и отмечена:
 * Клятва вражды (преимущество), Проклятие Ведьмовского клинка (+бонус мастерства к урону, крит с 19).
 * Подходят, только если все слова «спросить» у изменения — слова foe и все верны, а слова броска подходят к ctx.
 * @param {any} sh лист @param {string[]} keys ключи изменений ('dmg.all', 'adv.attack' …)
 * @param {import('./mods.js').RollCtx} ctx @returns {any[]} записи подсказок листа (k, v, src)
 */
export function foeMods(sh, keys, ctx) {
  if (ctx.foe === undefined || (!ctx.marks && !ctx.ftags)) return [];
  return sh.hints.filter((/** @type {any} */ h) => {
    if (!keys.includes(h.k) || !h.ask.length) return false;
    if (!h.ask.every((/** @type {string} */ raw) => foeKnown(parseToken(raw), ctx) === true)) return false;
    // слова броска этой записи (atk:weapon) — из исходного условия
    const roll = String(h.if || '').split(' & ').map((x) => x.trim()).filter((x) => ROLL_WORDS.has(parseToken(x).key));
    return fitsRoll(/** @type {any} */ ({ roll }), ctx);
  });
}

const ATK_WORDS = /** @type {Record<string, string>} */ ({
  melee: 'рукопашная', ranged: 'дальнобойная', weapon: 'оружием', spell: 'заклинанием', unarmed: 'безоружный удар', throw: 'брошенным рукопашным оружием', improvised: 'оружием не по назначению',
});
const PROP_WORDS = /** @type {Record<string, string>} */ ({
  finesse: 'фехтовальное оружие', ammunition: 'стрелковое оружие (лук, арбалет, праща)', thrown: 'метательное оружие',
  heavy: 'тяжёлое оружие', light: 'лёгкое оружие', reach: 'оружие с досягаемостью', 'two-handed': 'двуручное оружие', versatile: 'универсальное оружие',
  firearm: 'огнестрельное оружие', loading: 'оружие с перезарядкой', reload: 'оружие с магазином', burst: 'оружие со стрельбой очередью',
});
/** Слова has: что есть у заклинания. */
const HAS_WORDS = /** @type {Record<string, string>} */ ({
  save: 'заклинание со спасброском', atk: 'заклинание с броском атаки', dmg: 'заклинание с уроном', heal: 'заклинание с лечением', conc: 'заклинание с концентрацией',
  touch: 'заклинание касанием', range: 'заклинание с дальностью', dur: 'заклинание с длительностью', vs: 'заклинание со словами или жестами', 'one-target': 'заклинание с одной целью', voice: 'заклинание со словами',
});
const ITEM_WORDS = /** @type {Record<string, string>} */ ({
  magic: 'волшебной вещью', infused: 'вещью с вашим вливанием', alchemist: 'через инструменты алхимика', pact: 'оружием договора', kensei: 'выбранным оружием кэнсэя', monk: 'оружием монаха',
});

/**
 * Несколько слов условия словами; слова о виде атаки складываются в одно: 'atk:melee', 'atk:weapon' → «рукопашная атака оружием».
 * @param {string[]} list @param {(id:string) => string} [nameOf] имя эффекта для слова foe (Сглаз) @returns {string[]}
 */
export function condsText(list, nameOf = (/** @type {string} */ id) => id) {
  const atk = list.map(parseToken).filter((t) => t.key === 'atk' && !t.neg && t.vals.length === 1);
  const rest = list.filter((raw) => !atk.some((t) => raw.trim() === `atk:${t.val}`));
  if (!atk.length) return rest.map((raw) => condText(raw, nameOf));
  const has = (/** @type {string} */ v) => atk.some((t) => t.val === v);
  let phrase;
  if (has('unarmed')) phrase = 'безоружный удар';
  else {
    const adj = has('melee') ? 'рукопашная ' : has('ranged') ? 'дальнобойная ' : '';
    const how = has('weapon') ? ' оружием' : has('spell') ? ' заклинанием' : '';
    phrase = `${adj}атака${how}`;
  }
  return [phrase, ...rest.map((raw) => condText(raw, nameOf))];
}

/** Минута боя словами игрока: пояснение из dict.IF написано для того, кто пишет правила (ОЩ-207). @type {Record<string, string>} */
const TURN_WORDS = {
  own: 'идёт ваш ход', other: 'идёт чужой ход', first: 'идёт ваш первый ход', before: 'бой начался, а ваш первый ход ещё не пришёл',
  round1: 'идёт первый раунд', fight: 'идёт бой',
};

/** Имя слова TAGS или вида существа. @param {string} v */
function tagName(v) {
  const ct = /** @type {Record<string, string>} */ (D.CREATURE_TYPES)[v];
  if (ct) return ct.toLowerCase();
  const sz = /** @type {Record<string, string>} */ (D.SIZES)[v];
  if (sz) return sz.toLowerCase();
  return D.TAGS[v] || v;
}

/**
 * Слово условия — по-русски, как вопрос игроку или как подсказка «только к …».
 * @param {string} raw одно слово условия ('target:undead|fiend', 'atk:melee', 'near:5', 'foe:hex')
 * @param {(id:string) => string} [nameOf] имя эффекта по id (для foe)
 */
export function condText(raw, nameOf = (/** @type {string} */ id) => id) {
  const t = parseToken(raw);
  const not = t.neg ? 'не ' : '';
  const or = (/** @type {(v:string) => string} */ f) => t.vals.map(f).join(' или ');
  switch (t.key) {
    case 'atk': return t.vals.length === 1 && t.val === 'unarmed' ? `${not}безоружный удар` : `${not}атака: ${or((v) => ATK_WORDS[v] || v)}`;
    case 'weapon': return `${not}${or((v) => PROP_WORDS[v] || v)}`;
    case 'mastery': return `${not}освоенное оружие со свойством ${or((v) => `«${/** @type {Record<string, string>} */ (D.MASTERY)[v] || v}»`)}`;
    case 'target': return `цель — ${not}${or(tagName)}`;
    case 'near': return `в ${t.val} футах`;
    case 'item': return `${not}${or((v) => ITEM_WORDS[v] || v)}`;
    case 'vs': return `против: ${or(tagName)}`;
    case 'light': return `свет: ${or((v) => ({ bright: 'яркий', dim: 'тусклый', dark: 'темнота', sun: 'солнечный' })[v] || v)}`;
    case 'type': return `урон: ${or((v) => (D.DAMAGE[v] || v).toLowerCase())}`;
    case 'lvl': return t.neg ? 'заговор или не заклинание' : `заклинание ${t.val} круга и выше`;
    case 'cantrip': return `${not}заговор`;
    case 'spell': return t.neg ? 'не заклинание' : 'заклинание';
    case 'has': return `${not}${or((v) => HAS_WORDS[v] || v)}`;
    case 'moved': return t.val === 'none' ? 'в этот ход не перемещались' : 'в этот ход прошли не больше половины скорости';
    case 'ally': return 'рядом с целью ваш союзник';
    case 'tool': return `${not}проверка инструментом`;
    case 'skilled': return `${not}подходит навык, которым вы владеете`;
    case 'sense': return `${not}полагается на ${or((v) => ({ sight: 'зрение', hear: 'слух', smell: 'нюх' })[v] || v)}`;
    case 'terrain': return `${not}${or((v) => ({ water: 'под водой', rocky: 'среди камней', snow: 'на снегу', undergrowth: 'в зарослях', grassland: 'в поле или степи', climb: 'на скалах и деревьях', outdoors: 'под открытым небом', favored: 'на вашей местности' })[v] || v)}`;
    case 'turn': return `${not}${or((v) => TURN_WORDS[v] || v)}`;
    case 'hp': return `${not}${or((v) => ({ half: 'осталось не больше половины хитов', under: 'осталось меньше половины хитов', zero: '0 хитов', temp: 'есть временные хиты' })[v] || v)}`;
    case 'align': return `мировоззрение: ${not}${or((v) => String(/** @type {any} */ (D.ALIGNMENTS)[v] || v).toLowerCase())}`;
    case 'with': return `атака ${t.neg ? 'другой вещью' : 'этой вещью или этим заклинанием'}`;
    case 'pay': return `${not}${or((v) => ({ alt: 'оплачено другим способом', free: 'наложено даром, без ячейки', slot: 'потрачена ячейка' })[v] || v)}`;
    case 'unspent': return `бесплатный раз ${t.neg ? 'уже потрачен' : 'ещё цел'}`;
    case 'skill': return `проверка ${t.neg ? 'другого' : 'этого'} навыка`;
    case 'foe': return `цель — ${t.neg ? 'не ' : ''}та, на ком ${or((v) => `«${nameOf(v)}»`)}`;
  }
  // пояснение из dict.IF написано для того, кто пишет правила: примеры с латиницей игроку не показываем
  return `${not}${(D.IF[t.key]?.n || 'так, как сказано в описании').split(/ — |;/)[0].replace(/\s*[(:][^а-яё]*[a-z][^)]*\)?.*$/i, '')}`;
}
