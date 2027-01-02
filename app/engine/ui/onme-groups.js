// «Де/бафф» плитками по смыслу (тред «Сделать „На меня наложили“ плитками», 2026-12-14), как «Общие действия»:
// группы — чего это касается (защита, броски, хиты, движение, против вас); в каждой самое частое плиткой со значком.
// Остальное (191 заклинание и 55 даров) — поиском; найденное тоже плитками, значок по группе.

import { onMeEff } from '../core/onme.js';

/** Группы по смыслу: самое частое первым. Плитка без своего значка берёт значок группы. */
export const ONME_GROUPS = [
  { k: 'guard', n: 'Защита', ic: 'on-g-guard', ids: ['shield-of-faith', 'mage-armor', 'barkskin', 'protection-from-evil-and-good', 'warding-bond', 'stoneskin', 'protection-from-energy', 'aura-of-devotion', 'aura-of-courage'] },
  { k: 'roll', n: 'Броски', ic: 'on-g-roll', ids: ['bless', 'bardic-inspiration', 'guidance', 'resistance', 'aura-of-protection', 'help', 'enhance-ability', 'magic-weapon', 'flash-of-genius'] },
  { k: 'hp', n: 'Хиты', ic: 'on-g-hp', ids: ['aid', 'heroism', 'death-ward', 'beacon-of-hope', 'cure-wounds', 'healing-word', 'lay-on-hands', 'inspiring-leader', 'mass-healing-word'] },
  { k: 'move', n: 'Движение и облик', ic: 'on-g-move', ids: ['haste', 'longstrider', 'fly', 'invisibility', 'jump', 'spider-climb', 'enlarge-reduce', 'polymorph', 'gaseous-form'] },
  { k: 'foe', n: 'Против вас', ic: 'on-g-foe', ids: ['bane', 'slow', 'hold-person', 'bestow-curse', 'hex', 'faerie-fire', 'cutting-words', 'command', 'stunning-strike'] },
];

/** Коротко на плитке: что меняется в листе. @type {Record<string,string>} */
export const ONME_SHORT = {
  'shield-of-faith': '+2 КД', 'mage-armor': 'КД 13 + Лвк', barkskin: 'КД не ниже 16', 'protection-from-evil-and-good': 'от нечисти',
  'warding-bond': '+1 КД и спас', stoneskin: 'сопр. оружию', 'protection-from-energy': 'сопр. стихии',
  'aura-of-devotion': 'не очаровать', 'aura-of-courage': 'не испугать',
  bless: '+к4 атака, спас', 'bardic-inspiration': 'кость барда', guidance: '+к4 проверка', resistance: '+к4 спасбросок',
  'aura-of-protection': '+Хар к спасброскам', help: 'преимущество', 'enhance-ability': 'преимущество', 'magic-weapon': '+1 оружие',
  'flash-of-genius': '+Инт к броску',
  aid: '+5 хитов', heroism: 'врем. хиты', 'death-ward': '0 хитов → 1', 'beacon-of-hope': 'лечение макс.',
  'cure-wounds': 'лечение', 'healing-word': 'лечение', 'lay-on-hands': 'лечение', 'inspiring-leader': 'врем. хиты',
  'mass-healing-word': 'лечение',
  haste: '+2 КД, скорость ×2', longstrider: '+10 футов', fly: 'полёт 60', invisibility: 'невидимы', jump: 'прыжок ×3',
  'spider-climb': 'по стенам', 'enlarge-reduce': 'размер', polymorph: 'облик зверя', 'gaseous-form': 'облако',
  bane: '−к4 атака, спас', slow: '−2 КД, медленно', 'hold-person': 'паралич', 'bestow-curse': 'помеха по выбору',
  hex: 'помеха 1 хар.', 'faerie-fire': 'по вам с преим.', 'cutting-words': '−кость барда', command: 'одно слово', 'stunning-strike': 'ошеломлён',
};

/**
 * Подпись плитки «На меня наложили»: у записи другого года своя (Сопротивление 2024 вычитает из урона, а не прибавляет к
 * спасброску). Подпись заклинания, которым бьют по вам, говорит про заклинателя: для вас остаётся общая.
 * @param {string} id @param {any} [rec] запись заклинания @returns {string|undefined}
 */
export const onMeShort = (id, rec) => (rec?.text?.g && !onMeFoe(rec, false) ? rec.text.g : ONME_SHORT[id]);

/** Свой значок у частых (без своего — значок группы). @type {Record<string,string>} */
export const ONME_ICON = {
  'shield-of-faith': 'on-shield-of-faith', 'mage-armor': 'on-mage-armor', barkskin: 'on-barkskin', bless: 'on-bless',
  'bardic-inspiration': 'on-bardic-inspiration', guidance: 'on-guidance', resistance: 'on-resistance',
  'aura-of-protection': 'on-aura-of-protection', help: 'act-help', aid: 'hd', heroism: 'on-heroism', 'death-ward': 'on-death-ward',
  haste: 'on-haste', longstrider: 'on-g-move', fly: 'on-fly', bane: 'on-bane', slow: 'on-slow', 'hold-person': 'on-hold-person',
  invisibility: 'act-hide', 'cure-wounds': 'act-stabilize', 'healing-word': 'act-stabilize', 'lay-on-hands': 'act-stabilize',
  'mass-healing-word': 'act-stabilize', 'warding-bond': 'on-warding-bond', 'beacon-of-hope': 'on-bless',
};

/** На пользу, хотя у заклинания есть спасбросок или запрет (спасбросок делают враги, а не вы). */
const GOOD = new Set(['holy-aura', 'foresight', 'greater-invisibility', 'invisibility', 'sanctuary', 'heroes-feast', 'mind-blank', 'levitate', 'seeming', 'mass-polymorph', 'true-polymorph']);

/**
 * Против вас? Спасбросок, атака или урон по вам, только состояния, помеха вам, враг-наложивший; иначе на пользу.
 * @param {any} x заклинание (с полем on) или дар @param {boolean} gift
 */
export function onMeFoe(x, gift) {
  if (GOOD.has(x.id)) return false;
  if (gift) return !!(x.cond || x.sign === -1 || /\(враг\)/.test(x.who || ''));
  const on = x.on || {};
  if (on.go) return false;
  const eff = onMeEff(x);
  const ms = (eff?.mods || []).map((/** @type {any} */ m) => String(m.k));
  return !!(on.cond || x.save || x.atk || x.dmg || x.eff?.foe || ms.some((k) => /^(dis\.(?!attacked)|vuln|no\.|adv\.attacked)/.test(k))
    || (eff?.mods || []).some((/** @type {any} */ m) => (m.k === 'speed.mul' && Number(m.v) < 1) || (m.k === 'speed.walk.add' && Number(m.v) < 0)));
}

/**
 * Группа записи (заклинание или дар) — для значка и рамки найденного поиском.
 * @param {any} x заклинание (с полем on) или дар
 * @param {boolean} gift
 */
export function onMeGroup(x, gift) {
  for (const g of ONME_GROUPS) if (x.id && g.ids.includes(x.id)) return g.k;
  if (onMeFoe(x, gift)) return 'foe';
  const on = gift ? x : (x.on || {});
  if (on.go || on.keep) return 'hp';
  const eff = gift ? { mods: x.mods } : onMeEff(x);
  const ms = (eff?.mods || []).map((/** @type {any} */ m) => String(m.k));
  if (x.form) return 'move';
  if (ms.some((k) => /^(ac|res|imm|cimm|dis\.attacked)/.test(k))) return 'guard';
  if (x.dice || x.nums || ms.some((k) => /^(adv|atk|save|check|skill|init|dmg)/.test(k))) return 'roll';
  if (ms.some((k) => /^(speed|breathe|sense)/.test(k))) return 'move';
  return '';
}

/** Сколько частых плиток видно в каждой группе без своих (вместе 18); плитки по две в ряд, поэтому числа чётные. @type {Record<string,number>} */
export const ONME_A = { guard: 4, roll: 6, hp: 2, move: 2, foe: 4 };
/** Своя плитка, которую не отнести ни к одной группе, встаёт сюда. */
export const ONME_OTHER = { k: 'other', n: 'Другое', ic: 'act-on-me', ids: /** @type {string[]} */ ([]) };

/**
 * Что видно без поиска (Алексей 2026-12-14): свои закреплённые плитки встают в свою группу первыми, всего плиток
 * не больше 18. Лишняя частая уходит из той же группы (правая нижняя); в группе частых не осталось — из самой нижней
 * группы, где частые ещё есть. Закрепил 18 — видно только своё.
 * @param {{id: string, k: string}[]} pins закреплённые по порядку, k — группа (onMeGroup, '' — «Другое»)
 * @returns {{g: any, ids: string[], pinned: string[]}[]} группы по порядку, пустые убраны
 */
export function onMeLayout(pins) {
  const TOTAL = Object.values(ONME_A).reduce((a, b) => a + b, 0);
  const pinned = new Set(pins.map((p) => p.id));
  const rows = [...ONME_GROUPS, ONME_OTHER].map((g) => ({
    g,
    pinned: pins.filter((p) => (p.k || 'other') === g.k).map((p) => p.id),
    often: g.ids.filter((id) => !pinned.has(id)).slice(0, ONME_A[g.k] || 0),
  }));
  let total = rows.reduce((a, r) => a + r.pinned.length + r.often.length, 0);
  // каждая закреплённая вытесняет правую нижнюю плитку своей группы; остаток — снизу вверх
  for (const r of rows) for (let n = r.pinned.length; n > 0 && total > TOTAL && r.often.length; n--) { r.often.pop(); total--; }
  for (const r of [...rows].reverse()) while (total > TOTAL && r.often.length) { r.often.pop(); total--; }
  return rows.map((r) => ({ g: r.g, ids: [...r.pinned, ...r.often], pinned: r.pinned })).filter((r) => r.ids.length);
}
