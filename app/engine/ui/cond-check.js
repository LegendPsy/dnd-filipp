// @ts-check
// Окно «Состояния»: что важно знать про каждое отмеченное состояние ДО «Применить» (Алексей 2026-12-19).
// Ядро пробует весь черновик на копии героя (apply без записи), экран ничего не решает сам:
//   «нельзя» (красный «i») — ядро откажет: иммунитет и прочее, с источником;
//   «учтите» (золотой «i») — спасбросок против состояния с преимуществом или помехой (подсказка «vs:», ядро
//     её молча не применяет), что идёт вместе с ним, что оно приостановит, что держится от другого состояния.

import { CONDITIONS } from '../format/dict.js';
import { condsText } from '../core/when.js';
import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';

/** Слова «vs:» в подсказках, которые относятся к состоянию (яд — и к Отравленному). @type {Record<string, string[]>} */
const VS = { poisoned: ['poisoned', 'poison'], grappled: ['grappled', 'grapple'] };

/** «отравленный» со строчной. @param {string} id */
export const cname = (id) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (id)] || id);
const low = (/** @type {string} */ id) => cname(id).toLowerCase();

/**
 * @typedef {{t: string, src?: any[]}} Line
 * @typedef {{no?: boolean, held?: string[], lines: Line[]}} Note
 */

/**
 * Проба черновика: сначала снять, потом истощение, потом включить — тот же порядок, что у «Применить».
 * @param {any} hero @param {any} rules @param {string[]} ids @param {{on: Set<string>, exh: number}} d
 * @returns {{cmds: any[], notes: Record<string, Note>, skip: Set<string>}} skip — отмеченные, которые ядро не включит
 */
export function condCheck(hero, rules, ids, d) {
  const had = new Set((hero.state?.cond || []).map((/** @type {any} */ c) => c.id));
  const nowExh = hero.state?.exh || 0;
  /** @type {Record<string, Note>} */
  const notes = {};
  const note = (/** @type {string} */ id) => (notes[id] ||= { lines: [] });
  const s0 = derive(hero, rules);
  /** @type {any[]} */
  const cmds = [
    ...ids.filter((id) => !d.on.has(id) && had.has(id)).map((id) => ({ t: 'cond.off', id })),
    ...(d.exh !== nowExh ? [{ t: 'exh.set', n: d.exh }] : []),
    ...ids.filter((id) => d.on.has(id) && !had.has(id)).map((id) => ({ t: 'cond.on', id })),
  ];
  /** @type {Set<string>} */
  const skip = new Set();
  let h = hero;
  for (const cmd of cmds) {
    const r = apply(h, cmd, rules);
    if (!r.no) { h = r.hero; continue; }
    if (cmd.t !== 'cond.on') continue;
    skip.add(cmd.id);
    const n = note(cmd.id);
    n.no = true;
    const src = r.no.code === 'immune' ? derive(h, rules).defense.src?.[`cimm.${cmd.id}`] : undefined;
    n.lines.push({ t: r.no.code === 'immune' ? `У героя иммунитет: состояние «${cname(cmd.id)}» на него не действует. «Применить» его пропустит.` : `${r.no.n}.`, src });
  }
  const s1 = derive(h, rules);
  for (const id of ids) {
    if (!d.on.has(id) || skip.has(id)) continue;
    const fresh = !had.has(id);
    // защита с условием, которое знает игрок («Защита природы»: фея и элементаль не очаруют и не испугают). Говорится первым
    if (fresh) {
      /** @type {Map<string, {w: string, src: any[]}>} */
      const by = new Map();
      for (const h of s1.hints || []) {
        if (h.k !== `cimm.${id}` || !h.ask?.length) continue;
        const w = condsText(h.ask).join(', ');
        by.set(w, { w, src: [...(by.get(w)?.src || []), h.src] });
      }
      for (const x of by.values()) note(id).lines.push({ t: `Не включайте, если его накладывает ${x.w.replace(/^(цель — |против: )/, '')}: от этого у вас защита.`, src: x.src });
    }
    // спасбросок против состояния: преимущество или помеха (Наследие фей, Стойкость дворфов, Аура…)
    if (fresh) {
      const words = VS[id] || [id];
      for (const [k, how] of [['adv.save', 'с преимуществом'], ['dis.save', 'с помехой']]) {
        const hs = (s1.hints || []).filter((/** @type {any} */ x) => x.k === k && String(x.if || '').split(/\s+/).some((w) => {
          const m = /^vs:(.+)$/.exec(w);
          return m && m[1].split('|').some((v) => words.includes(v));
        }));
        if (hs.length) note(id).lines.push({ t: `Если мастер просит спасбросок против этого состояния, вы бросаете его ${how}. Бросьте до того, как включать.`, src: hs.map((/** @type {any} */ x) => x.src).filter(Boolean) });
      }
      // что идёт вместе с ним
      const with_ = [...new Set([...(rules.conditions.get(id)?.implies || []), ...(id === 'unconscious' ? ['prone'] : [])])];
      if (with_.length) note(id).lines.push({ t: `Вместе с ним сами включатся: ${with_.map(low).join(', ')}.${id === 'unconscious' ? ' Оружие из рук падает.' : ''}` });
      // что оно приостановит (Окаменевший и яд, что уже был)
      const paused = (s1.paused || []).filter((/** @type {string} */ p) => !(s0.paused || []).includes(p)
        && (rules.conditions.get(id)?.mods || []).some((/** @type {any} */ m) => m.k === `cimm.${p}`));
      if (paused.length) note(id).lines.push({ t: `Пока оно на вас, ${paused.map(low).join(', ')} не действует, но и не снимается.` });
    }
  }
  // держится от другого состояния (Недееспособный при Параличе): снять его отдельно нельзя;
  // «Сбитый с ног» от Бессознательного ядро кладёт отдельной записью — очнулся, а лежит
  const own = new Set((h.state?.cond || []).map((/** @type {any} */ c) => c.id));
  for (const id of ids) {
    if (had.has(id) || d.on.has(id) || !(s1.cond || []).includes(id)) continue;
    const by = [...d.on].filter((o) => !skip.has(o) && ((rules.conditions.get(o)?.implies || []).includes(id) || (o === 'unconscious' && id === 'prone')));
    if (!by.length) continue;
    const n = note(id);
    n.held = by;
    n.lines.push({ t: own.has(id)
      ? `Включится само вместе с ${by.map((o) => `«${cname(o)}»`).join(', ')}. Останется и после него: снимите, когда встанете.`
      : `Держится, пока на герое ${by.map(low).join(', ')}. Снимите ${by.length > 1 ? 'их' : 'его'} — уйдёт и это.` });
  }
  return { cmds: cmds.filter((c) => !(c.t === 'cond.on' && skip.has(c.id))), notes, skip };
}
