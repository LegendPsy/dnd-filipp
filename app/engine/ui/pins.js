// @ts-check
// Любимые наверху листа (идея 1 из сравнения с Foundry, 2026-12-12): игрок сам закрепляет до шести атак, заклинаний,
// умений, вещей, навыков или спасбросков, и они стоят одной строкой под шапкой «Боя» (с «Персонажа» убраны 2026-12-19).
// Нажатие на плитку открывает то же, что карточка «Боя» (сначала понять, потом нажать); навык и спасбросок — шторка броска.
// Закрепить и убрать — шторка «Любимые» (плитка «+»). Хранится привычкой героя: prefs.pins (команда ядра pin).

import { resPipsEl } from './res.js';
import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, roman } from './words.js';
import { el, btn, say, rollSheet } from './tabs/parts.js';
import { openPinned, actLabel } from './tabs/fight.js';
import { itemSheet, nameOf } from './tabs/bag.js';
import { manySwitch } from './modes.js';
import { fromRoll } from './roll-explain.js';

/** Родительный падеж для спасброска. @type {Record<string, string>} */
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/** Сколько любимых держит лист (как в ядре, things.PINS_MAX). */
const MAX = 6;

/**
 * Что закреплено, словами для плитки: имя, маленькое число справа (бонус, круг, сколько штук), есть ли сейчас.
 * @param {any} ctx @param {{k: string, id: string}} p
 * @returns {{n: string, v: string, ok: boolean, res?: {id: string, r: any}}}
 */
export function pinView(ctx, p) {
  const s = ctx.sheet;
  switch (p.k) {
    case 'skill': {
      const x = SKILLS[/** @type {keyof typeof SKILLS} */ (p.id)];
      return { n: x?.n || p.id, v: x ? signed(s.skills[p.id].v) : '', ok: !!x };
    }
    case 'save': return { n: `Спасбросок ${AB_OF[p.id] || ''}`.trim(), v: s.saves[p.id] ? signed(s.saves[p.id].v) : '', ok: !!s.saves[p.id] };
    case 'atk': {
      const a = s.attacks.find((/** @type {any} */ x) => (x.uid || x.with) === p.id);
      return { n: a ? (a.kind === 'unarmed' ? 'Удар без оружия' : a.n || p.id) : 'Атака', v: a ? signed(a.hit) : '', ok: !!a };
    }
    case 'spell': {
      const rec = ctx.rules.spells.get(p.id);
      const ok = s.spells.some((/** @type {any} */ x) => x.id === p.id);
      return { n: rec?.n || p.id, v: rec ? (rec.lvl ? roman(rec.lvl) : 'заговор') : '', ok };
    }
    case 'act': {
      const a = s.acts.find((/** @type {any} */ x) => x.id === p.id);
      const r = a ? s.res?.[a.res || a.id] : undefined;
      return { n: a ? actLabel(a) : 'Умение', v: '', ok: !!a, res: r ? { id: a.res || a.id, r } : undefined };
    }
    case 'item': {
      const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === p.id);
      return { n: it ? nameOf(ctx, it) : 'Вещь', v: it && (it.n ?? 1) > 1 ? String(it.n) : '', ok: !!it };
    }
  }
  return { n: p.id, v: '', ok: false };
}

/** Открыть закреплённое. @param {any} ctx @param {{k: string, id: string}} p */
function openPin(ctx, p) {
  const s = ctx.sheet;
  if (p.k === 'skill' && SKILLS[/** @type {keyof typeof SKILLS} */ (p.id)]) {
    const x = SKILLS[/** @type {keyof typeof SKILLS} */ (p.id)];
    rollSheet(ctx, { mode: true, title: x.n, sub: ABILITY_NAMES[x.ab], tile: { n: x.n, v: signed(s.skills[p.id].v), prof: s.skills[p.id].prof }, from: fromRoll(s, { kind: 'skill', skill: p.id }, s.skills[p.id].v), rows: [{ n: x.n, v: s.skills[p.id].v, prof: s.skills[p.id].prof, cmd: { t: 'roll.check', ab: x.ab, skill: p.id } }] });
    return;
  }
  if (p.k === 'save' && s.saves[p.id]) {
    rollSheet(ctx, { mode: true, title: `Спасбросок ${AB_OF[p.id]}`, tile: { n: ABILITY_NAMES[p.id], v: signed(s.saves[p.id].v), prof: s.saves[p.id].prof ? 1 : 0, save: true }, from: fromRoll(s, { kind: 'save', ab: p.id }, s.saves[p.id].v), rows: [{ n: `Спасбросок ${AB_OF[p.id]}`, v: s.saves[p.id].v, prof: s.saves[p.id].prof ? 1 : 0, cmd: { t: 'roll.save', ab: p.id } }] });
    return;
  }
  if (p.k === 'item' && (ctx.hero.bag?.items || []).some((/** @type {any} */ x) => x.uid === p.id)) {
    itemSheet(ctx, p.id);
    return;
  }
  if (!openPinned(ctx, p)) pinsSheet(ctx, 'Этого сейчас нет у героя: уберите плитку или закрепите другое.');
}

/**
 * Строка любимых: плитки закреплённого и «+». Пустая — одна тонкая плитка «Закрепить любимое».
 * @param {any} ctx @param {string} [cls]
 */
export function pinsRow(ctx, cls = '') {
  /** @type {Array<{k: string, id: string}>} */
  const pins = ctx.hero.prefs?.pins || [];
  const row = el('div', `pins ${cls}`.trim());
  row.setAttribute('aria-label', 'Любимое');
  for (const p of pins) {
    const v = pinView(ctx, p);
    const b = btn('pin', () => openPin(ctx, p));
    b.dataset.pin = `${p.k}:${p.id}`;
    if (!v.ok) b.classList.add('is-gone');
    b.append(el('span', 'pin-n', v.n));
    if (v.v) b.append(el('b', 'pin-v', v.v));
    if (v.res) b.append(resPipsEl(v.res.id, v.res.r));
    row.append(b);
  }
  const add = btn(pins.length ? 'pin pin-add' : 'pin pin-add is-empty', () => pinsSheet(ctx));
  add.setAttribute('aria-label', 'Закрепить любимое');
  add.textContent = pins.length ? '+' : '+ Закрепить любимое';
  row.append(add);
  return row;
}

/**
 * Шторка «Любимые»: всё, что можно закрепить, по группам; закреплённое светится, повторное нажатие убирает.
 * @param {any} ctx @param {string} [note]
 */
export function pinsSheet(ctx, note) {
  ctx.drawer.show({
    title: 'Любимое наверху листа', sub: `${(ctx.hero.prefs?.pins || []).length} из ${MAX}`,
    body: (/** @type {HTMLElement} */ box) => {
      const s = ctx.sheet;
      if (note) box.append(el('p', 'ft-note', note));
      say(box, `Выберите до ${MAX}: что нажимаете чаще всего. Они встанут строкой на «Персонаже» и в «Бою». Нажмите ещё раз, чтобы убрать.`);
      const out = el('p', 'ft-note');
      /** @type {Array<{k: string, id: string}>} */
      const pins = ctx.hero.prefs?.pins || [];
      const on = (/** @type {string} */ k, /** @type {string} */ id) => pins.some((p) => p.k === k && p.id === id);
      /** @param {string} title @param {Array<{k: string, id: string, n: string}>} list */
      const group = (title, list) => {
        if (!list.length) return;
        box.append(el('h3', 'ft-h3', title));
        box.append(manySwitch(list.map((x) => ({ v: x, n: x.n, on: on(x.k, x.id) })), (x, yes) => {
          const r = ctx.play({ t: 'pin', k: x.k, id: x.id, on: yes });
          if (!r.no) ctx.redraw();
          pinsSheet(ctx, r.no?.n);
        }, { label: title, hide: true, key: 'pins', cols: 2 }));
      };
      // закреплённое, которого у героя больше нет, — убрать
      const gone = pins.filter((p) => !pinView(ctx, p).ok).map((p) => ({ ...p, n: `${pinView(ctx, p).n} (нет)` }));
      group('Уже нет у героя', gone);
      group('Атаки', s.attacks.filter((/** @type {any} */ a) => a.kind !== 'spell').map((/** @type {any} */ a) => ({ k: 'atk', id: a.uid || a.with, n: a.kind === 'unarmed' ? 'Удар без оружия' : a.n || a.with })));
      group('Заклинания', s.spells.map((/** @type {any} */ x) => ({ k: 'spell', id: x.id, n: ctx.rules.spells.get(x.id)?.n || x.id }))
        .filter((/** @type {any} */ x, /** @type {number} */ i, /** @type {any[]} */ all) => all.findIndex((y) => y.id === x.id) === i));
      group('Умения', s.acts.filter((/** @type {any} */ a) => ['action', 'bonus', 'reaction', 'free'].includes(a.cost) && !a.item).map((/** @type {any} */ a) => ({ k: 'act', id: a.id, n: actLabel(a) })));
      group('Вещи', (ctx.hero.bag?.items || []).filter((/** @type {any} */ it) => !it.hid && ctx.rules.items.get(it.id)?.acts?.length).map((/** @type {any} */ it) => ({ k: 'item', id: it.uid, n: nameOf(ctx, it) })));
      group('Навыки', Object.entries(SKILLS).map(([id, x]) => ({ k: 'skill', id, n: x.n })));
      group('Спасброски', ABILITIES.map((ab) => ({ k: 'save', id: ab, n: `Спасбросок ${AB_OF[ab]}` })));
      box.append(out);
    },
  });
}
