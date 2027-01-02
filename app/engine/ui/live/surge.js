// ИТОГ ВОЛНЫ ДИКОЙ МАГИИ НА ЛИСТЕ. Итог читают в карточке (ui/surge-result.js), сцена ждёт, пока она закроется, и показывает, что
// случилось с героем. Герой здесь портрет: волна вырывается из него. У каждой строки таблицы свой рисунок, он лежит в своей
// части (parts/, список ROWS). Строка без рисунка (заклинание) сюда не попадает: играет само заклинание.

import { stage, clamp, press, warm, rnd, seen, tiles, oldParts, holdParts, hpLook, hpHold } from './kit.js';
import { world } from './holds/world.js';
import { PART_ROWS } from './parts/index.js';
import { HUES, cardOf } from './parts/surge-draw.js';

/** @typedef {import('./live.js').Effect} Effect */
/** @typedef {import('./live.js').News} News */
/** @typedef {import('./kit.js').Spot} Spot */
/**
 * Что есть у сцены. v — лист, p — портрет, card — его картинка, row — строка «Действует» (на широком экране её нет, вместо неё портрет),
 * held — детали листа, что ждут turn (прежний вид; mine — новый), spent — сколько единиц чародейства было потрачено, die — кость строки, hp — хиты, что ведёт сцена, turn — лист становится новым, spell — заклинание ли это, face — спрятать портрет и вернуть.
 * @typedef {{S: import('./kit.js').Stage, F: import('../roll-fx/stage.js').Fx, w: import('./holds/world.js').World, lo: CanvasRenderingContext2D, hi: CanvasRenderingContext2D, v: Spot, p: Spot, pic: HTMLElement, card: HTMLCanvasElement,
 *   row: Spot, k: number, die: number, spent: number, held: ReturnType<typeof holdParts>['list'], hp: ReturnType<typeof hpHold>, turn: () => void, spell: (id: string) => boolean, face: {hide: () => void, show: () => void}}} Bag
 * @typedef {{ms: number, step: (t: number, dt: number) => void}} Run ms — вся сцена
 * @typedef {(b: Bag) => Run} Row
 */

const NOW = '.ft-now', PARTS = `${NOW}, .foot-cond, .vit-ac, .ps-bar, .tk-slot, .sheet-pane .ft-card`;

/**
 * Какая строка таблицы только что сыграла: из двух выпавших её назвал игрок, одну называет журнал. Повтор «Хаос не утихает»
 * в самом повторе ничего не добавляет. @param {Pick<News, 'a' | 'b' | 'cmds' | 'rules'>} n @returns {{id: string, die: number, spent: number} | null}
 */
export function rowNow({ a, b, cmds, rules }) {
  if (b.hero.state?.surge) return null;
  const was = new Set((a.hero.log || []).map((/** @type {any} */ x) => x.id)), fresh = (b.hero.log || []).filter((/** @type {any} */ x) => !was.has(x.id));
  const cmd = cmds.find((c) => c.t === 'surge.pick'), roll = cmd?.roll ?? fresh.find((/** @type {any} */ x) => x.kind === 'surge-table')?.total;
  const named = cmds.find((c) => c.t === 'use' && rules.acts?.get(c.act)?.a?.hook === 'tamed-surge')?.opts?.row; // «Укрощённая волна»: исход назвал игрок
  if (roll === undefined && !named) return null;
  const at = (/** @type {any[]} */ l, /** @type {number} */ v) => l.find((r) => v >= r.lo && v <= r.hi), all = rules.tables?.get('wild-surge')?.t.rows || [];
  const top = named ? all.find((/** @type {any} */ r) => r.id === named) : at(all, roll);
  // второй бросок («бросьте к8, какая причуда»): рисунок у его исхода
  const row = top?.sub ? at(top.sub.rows, fresh.find((/** @type {any} */ x) => x.kind === 'die' && x.of === top.id)?.total) : top;
  if (!row || (!named && row.lo === 1 && row === top && (a.hero.state?.act || []).some((/** @type {any} */ x) => x.id === row.id))) return null;
  return { id: row.id, die: fresh.find((/** @type {any} */ x) => x.kind === 'die' && x.of === row.id)?.total ?? 1, spent: a.hero.state?.res?.['sorcery-points'] || 0 };
}


/** @type {Effect} */
export const surgeRow = {
  id: 'surge.row',
  when: (n) => { const r = rowNow(n); return r && PART_ROWS[r.id] && seen(n.app, '.ch-pic') ? r : null; },
  pre: ({ app }) => ({ parts: oldParts(app, PARTS), hp: hpLook(app) }),
  post: ({ app, rules }, { id, die, spent }, was) => {
    const h = holdParts(app, was.parts, PARTS), hp = hpHold(app, was.hp);
    hp?.put(0);
    const drop = () => { h.drop(); hp?.put(1); };
    return { drop, go: () => {
      const pic = /** @type {HTMLElement} */ (seen(app, '.ch-pic')), pane = seen(app, '.sheet-pane');
      const S = stage(app, { end: drop }), a = pane ? S.at(pane) : { l: 0, t: 0, w: S.w, h: S.h, x: 0, y: 0 };
      // на широком экране волна идёт по всему листу, а не по одному столбцу: гости приходят из-за края экрана
      const t = Math.max(0, a.t), h1 = Math.min(S.h, a.t + a.h) - t, v = { ...a, ...(S.w > 700 ? { l: 0, w: S.w, x: S.w / 2 } : {}), t, h: h1, y: t + h1 / 2 }, p = S.at(pic), now = seen(app, NOW), row = now ? S.at(now) : p;
      const w = world(S, { view: v, els: tiles(app), from: pic, me: pic, c: row }), inner = pic.querySelector('.ch-face, .ch-mono');
      /** @type {() => void} */ let show = () => {};
      let on = false;
      /** @type {Bag} */
      const b = { S, F: w.F, w, lo: w.lo, hi: w.hi, v, p, pic, card: cardOf(pic, p), row, k: clamp(S.w / 400, .9, 1.35), die, spent, held: h.list, hp, spell: (x) => !!rules.spells?.has(x),
        turn() { if (on) return; on = true; h.drop(); const n = seen(app, NOW); press(S, n, .7); warm(S, n); },
        face: { hide() { show = S.hide(inner); }, show() { show(); press(S, pic, .5); } } };
      // волна вырвалась из героя: с этого начинается любой исход
      S.move(pic, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .3 }, { transform: 'scale(1.05)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      for (let i = 0; i < 30; i++) { const f = rnd(0, 6.283), s = rnd(60, 330), c = HUES[i % HUES.length]; S.crumb(p.x + Math.cos(f) * p.w * .42, p.y + Math.sin(f) * p.h * .42, Math.cos(f) * s, Math.sin(f) * s, { ramp: [[.25, '#ffffff'], [1, c]], fall: 180, r: rnd(.6, 1.7), life: rnd(.25, .6) }); }
      const run = PART_ROWS[id](b);
      let last = 0;
      w.F.run(() => { if (!S.live || S.now > run.ms) return false; const t = S.now; if (t > 0) run.step(t, Math.min(.05, (t - last) / 1000)); last = t; return true; });
      S.run((t) => t < run.ms);
    } };
  },
};
