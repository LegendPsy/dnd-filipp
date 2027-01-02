// @ts-check
// ЧТО ОБЪЯВИТЬ МАСТЕРУ. Умение изменило заклинание (метамагия, «при накладывании», эффект вещи) или дело раздаёт хиты:
// расчёт это знает, а человеку за столом нужны слова. Каждое изменение из dict.ALTERS либо читает само ядро
// (CORE_READS: другие кости, другая цена), либо говорит словами отсюда (SAID). Нового вида без читателя не пустит
// tests/rules/promises.test.js. Кто показывает: withWords, итог заклинания и умения (tabs/fight.js).
import { DAMAGE } from '../format/dict.js';
import { plural, roman, span } from './words.js';


const ft = (/** @type {number} */ n) => `${n} ${plural(n, 'фут', 'фута', 'футов')}`;
const beings = (/** @type {number} */ n) => plural(n, 'существа', 'существ', 'существ');
const hits = (/** @type {number} */ n, /** @type {any} */ thp) => (thp ? plural(n, 'временный хит', 'временных хита', 'временных хитов') : plural(n, 'хит', 'хита', 'хитов'));

/** Дальность словами, умноженная на k; касание становится 30 футов. @param {any} r @param {number} k @returns {string} */
function farther(r, k) {
  if (r === 'touch') return 'Дальность 30 футов вместо касания.';
  if (typeof r === 'number') return `Дальность ${ft(r * k)} вместо ${r}.`;
  const mi = /^(\d+) mi$/.exec(String(r));
  if (!mi) return '';
  const n = Number(mi[1]) * k;
  return `Дальность ${n} ${plural(n, 'миля', 'мили', 'миль')} вместо ${mi[1]}.`;
}

/** Компоненты, которые не нужны. @param {string} v */
function noComp(v) {
  const l = [v.includes('V') ? 'слов' : '', v.includes('S') ? 'жестов' : '', v.includes('M') ? 'материального компонента' : ''].filter(Boolean);
  return l.length ? `Без ${l.length > 1 ? `${l.slice(0, -1).join(', ')} и ${l.at(-1)}` : l[0]}.` : '';
}

/**
 * Слова об изменении: x — {v, rec, cast (out.cast), cmd, far}. hold — без этих слов мастер посчитает неверно: окно их дождётся.
 * @type {Record<string, {hold?: true, say: (x: any) => string}>}
 */
export const SAID = {
  'save.dis': { hold: true, say: (x) => (x.v === 'all' ? 'Волна дикой магии: все бросают спасбросок от этого заклинания с помехой, скажите мастеру.' : 'Скажите мастеру: одна цель на ваш выбор бросает первый спасбросок с помехой.') },
  protect: { hold: true, say: (x) => `Скажите мастеру: до ${x.v} ${beings(x.v)} на ваш выбор сами проходят спасбросок${(x.cmd.opts?.with || []).includes('sculpt-spells') ? ' и не получают урона' : ''}.` },
  range: { say: (x) => farther(x.far ?? x.rec.range, Number(x.v) || 2) },
  'range.add': { say: (x) => { const r = x.far ?? x.rec.range; return typeof r === 'number' ? `Дальность ${ft(r + Number(x.v))} вместо ${r}.` : r === 'touch' ? farther(r, 1) : `Дальность ещё +${ft(Number(x.v))}.`; } },
  target: { hold: true, say: (x) => (x.cast.twin && x.rec.atk ? '' : x.rec.heal !== undefined ? 'Целей две: каждая получает столько же, назовите обе мастеру.' : 'Целей две: назовите обе мастеру.') },
  time: { say: (x) => ({ bonus: 'Накладывается бонусным действием.', reaction: 'Накладывается реакцией.', action: 'Накладывается действием.' }[/** @type {'bonus'} */ (x.v)] || '') },
  dur: { say: (x) => `Длится вдвое дольше: ${span(String(x.v))}.` },
  comp: { say: (x) => noComp(String(x.v)) },
  'slot.as': { hold: true, say: (x) => `Действует как заклинание ${roman(x.v)} круга.` },
  'tgt.near': { hold: true, say: (x) => `Можно взять и вторую цель не дальше ${x.v} футов от первой.` },
  'caster.sees': { say: () => 'Вы видите сквозь эту тьму, остальные нет.' },
  bead: { hold: true, say: (x) => `Заклинание ещё не сработало: оно в бусине на 1 час (КД 15, 1 хит). Кто держит бусину, выпустит его действием с вашей Сл и вашей атакой.` },
  'no-conc': { say: (x) => `Концентрация не нужна, длится ${span(String(x.v))}.` },
};

/** Эти изменения доводит до конца само ядро: меняет кости, вид урона или цену. */
export const CORE_READS = ['dmg.reroll', 'atk.reroll', 'dmg.type', 'cost.down', 'heal.reroll', 'dmg.max'];

/** Слова умения «две цели вместо одной» (Жнец, «Лунный огонь»): до накладывания и в итоге одни. @param {string} n имя умения */
export const twoWords = (n) => `${n}: можно взять и вторую цель не дальше 5 футов от первой.`;

/**
 * Что сказать мастеру после дела. @param {any} ctx @param {any} r ответ ядра @param {any} [cmd] команда
 * @returns {{lines: string[], hold: boolean}} hold — окно не закрывать само: слова ещё не прочитаны
 */
export function tellOf(ctx, r, cmd = {}) {
  /** @type {string[]} */
  const lines = [];
  let hold = false;
  const put = (/** @type {string} */ t, /** @type {boolean} */ h = false) => { if (t && !lines.includes(t)) { lines.push(t); hold ||= h; } };
  const cast = r.out?.cast;
  const rec = cast && ctx.rules.spells.get(cast.spell);
  if (rec) {
    const list = [...(cast.alter || []), ...(cast.time ? [{ k: 'time', v: cast.time }] : []), ...(cast.dur ? [{ k: 'dur', v: cast.dur }] : [])];
    const far = ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far;
    for (const a of list) { const s = SAID[a.k]; if (s) put(s.say({ v: a.v, rec, cast, cmd, far }), s.hold); }
    if (cast.inner) put(`«${ctx.rules.spells.get(cast.inner.spell)?.n}» ждёт условия: ${cast.inner.when}. На него ушла ячейка ${roman(cast.inner.slot)} круга. Скажите условие мастеру; когда оно случится, нажмите «Выпустить» в «Действует сейчас».`, true);
    if (cast.two && !cast.twin) put(twoWords(cast.two));
  }
  // кости брошены как обычно, а кому-то из целей положено наибольшее (Круг смертности, Маяк надежды)
  if (r.out?.healBack) put(`Вы лечили другого и вылечились сами: ${r.out.healBack} ${hits(r.out.healBack, false)} (${(ctx.sheet.changes?.get('heal.back', undefined, ctx.sheet.hpOk) || []).map((/** @type {any} */ m) => m.src?.n).filter(Boolean).join(', ') || 'ваше умение'}).`, true);
  if (r.out?.healMore) put(`Сверху ещё ${r.out.healMore.n} ${hits(r.out.healMore.n, false)}: «${r.out.healMore.by}».`);
  const full = r.out?.healFull;
  if (full) put(`Если лечите того, ${full.who.join(' или ')}, он получает сразу ${full.n} ${hits(full.n, false)}: кубики для него не считаются.`, true);
  // умения, которым есть что сказать об этом уроне или заклинании: Громовой удар, Неотвратимое разрушение, Гравитационный колодец
  for (const x of r.out?.say || []) put(`${x.n}: ${x.v || `сопротивление этот урон не уменьшает (${String(DAMAGE[/** @type {'fire'} */ (x.res)]).toLowerCase()})`}.`, !cast?.rolls?.length && !r.out?.dmg);
  for (const x of r.out?.kin || []) put(`${x.name}: +${x.n} ${hits(x.n, false)}.`, true);
  const share = r.out?.share;
  if (share) {
    const w = (/** @type {number} */ n) => `${n} ${hits(n, share.thp)}`;
    put(`${share.mine ? `Вам ${w(share.mine)}. ` : ''}${share.left ? `Осталось раздать другим: ${w(share.left)}. Скажите мастеру, кому сколько.` : 'Весь запас роздан.'}`, share.left > 0);
  }
  const def = rec || ctx.rules.acts.get(r.out?.use?.act)?.a;
  if (def && !share && cmd.opts?.self === false && (def.heal !== undefined || def.thp !== undefined)) {
    // без кубиков окно ушло бы раньше, чем игрок прочтёт, сколько хитов назвать
    const rolls = [...(cast?.rolls || []), ...(r.out?.use?.rolls || [])].map((id) => (ctx.hero.log || []).find((/** @type {any} */ e) => e.id === id)).filter((e) => e && (e.kind === 'heal' || e.kind === 'thp'));
    if (def.healAll) put('Цель получает все свои хиты, скажите мастеру.', true);
    else if (rolls.length) put(r.out.healBack ? 'Число на кубиках назовите мастеру: это хиты того, кого вы лечили.' : 'Себе вы ничего не взяли: назовите мастеру, кому эти хиты.', rolls.every((e) => !e.dice?.length));
  }
  // число без кубиков (половина уровня: «Отражающий покров»): окна броска нет, и без этих слов игрок его не увидит
  const flat = [...(cast?.rolls || []), ...(r.out?.use?.rolls || [])].map((id) => (ctx.hero.log || []).find((/** @type {any} */ e) => e.id === id)).filter((e) => e?.kind === 'dmg' && !e.me && !e.dice?.length && e.total > 0);
  // урон умения, сработавшего вместе с заклинанием, называет себя сам: чей, кому и какой (Сердце шторма)
  for (const e of flat.filter((x) => cast && x.of !== cast.spell)) {
    const a = ctx.rules.acts.get(e.of)?.a, t = (a?.dmg || []).flatMap((/** @type {any} */ d) => (Array.isArray(d.t) ? d.t : []));
    if (!a) continue;
    const kinds = (t.length ? t : e.tags || []).map((/** @type {string} */ k) => String(DAMAGE[/** @type {'fire'} */ (k)] || '').toLowerCase()).filter(Boolean);
    put(`${a.n || ctx.sheet.acts.find((/** @type {any} */ x) => x.id === e.of)?.n}: ${e.total} урона (${kinds.join(' или ')}${kinds.length > 1 ? ', на выбор' : ''})${a.area?.size ? ` в ${a.area.size} футах от вас` : ''}${a.note ? `, ${a.note}` : ''}. Скажите мастеру.`, true);
    flat.splice(flat.indexOf(e), 1);
  }
  if (flat.length && !r.out?.foes) put(`Назовите урон мастеру: ${flat.map((e) => `${e.total}${e.tags?.[0] in DAMAGE ? ` (${DAMAGE[/** @type {'fire'} */ (e.tags[0])].toLowerCase()})` : ''}`).join(', ')}.`, true);
  return { lines, hold };
}
