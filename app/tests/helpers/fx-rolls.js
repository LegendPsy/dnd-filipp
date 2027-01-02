// Рисунки окна броска поодиночке, без самого окна: кубики здесь ненастоящие, летят и ложатся по часам измерителя (fx-cost.js).
// Одна открытая страница проигрывает их все подряд, поэтому это быстро. Кто зовёт: tools/fx-cost.js и tests/ui/fx-cost.test.js.
import { probe } from './fx-cost.js';

/**
 * Страница с измерителем, на которой рисунки играют один за другим.
 * @param {import('playwright').Browser} browser @param {{appUrl: string}} server @param {(p: import('playwright').Page) => Promise<any>} ready
 */
export async function rollsPage(browser, server, ready) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await ctx.newPage();
  await ctx.addInitScript(probe);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await ready(page);
  const names = /** @type {string[]} */ (await page.evaluate(rollCost, ''));
  return { ctx, page, names, play: (/** @type {string} */ n) => /** @type {Promise<{name: string, frames: import('./fx-cost.js').Frame[], cold: string[], looks: string[], bad: string[]}>} */ (page.evaluate(rollCost, n)) };
}

/**
 * Внутри страницы. Без имени отвечает списком всех рисунков, с именем играет один и отвечает, что стоили кадры.
 * @param {string} [name]
 */
export async function rollCost(name) {
  const w = /** @type {any} */ (window), at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/${f}.js`, location.href).href);
  if (!w.FX_ROLLS) {
    const [{ FORMS }, parts, { BOOK, lineOf }, { MATTER }, { fxStage }, { standRules }, { CHANGE }] = await Promise.all([at('roll-fx/forms'), at('live/parts/rolls'), at('roll-fx/book'), at('roll-fx/matter'), at('roll-fx/stage'), import(new URL('rules.js', location.href).href), at('roll-fx/change')]);
    const rules = standRules(), W = 390, H = 760;
    const layer = document.createElement('div'), cube = document.createElement('canvas');
    layer.style.cssText = `position:fixed;inset:0 auto auto 0;width:${W}px;height:${H}px;z-index:99999;background:#1a1720`;
    cube.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px`;
    layer.append(cube); document.body.append(layer);
    const tray = { look: (/** @type {any} */ d) => ({ x: d.x, y: d.y, r: 24 }), skin() {}, hide() {}, show() {} }, S = fxStage(layer, () => cube, () => tray);
    /** @type {Record<string, (go: {dice: any[], from: any}) => any>} */ const all = {};
    const cast = (/** @type {any} */ ln) => (/** @type {any} */ { dice, from }) => {
      const c = { S, dice, m: MATTER[ln.m] ? ln.m : 'blunt', from, pow: ln.p?.pow || 1, p: ln.p || {}, n: 0, of: 1, first: null, on: /** @type {any[]} */ ([]), each: /** @type {any[]} */ ([]) };
      (parts.PART_FORMS[ln.form] || FORMS[ln.form])(c);
      return c;
    };
    const forms = new Set();
    const line = (/** @type {any} */ e) => { const ln = lineOf(e, rules, '', []); forms.add(ln.form); all[`${e.kind} ${e.of} ${e.tags?.[0] || ''}`.trim()] = cast(ln); };
    for (const id of new Set([...Object.keys(BOOK), ...[...rules.spells.values()].filter((s) => s.dmg?.length || s.heal).map((s) => s.id)])) {
      const s = rules.spells.get(id), t = s?.dmg?.[0]?.t;
      line({ kind: s?.heal ? 'heal' : 'dmg', of: id, tags: [typeof t === 'string' ? t : Array.isArray(t) ? t[0] : 'fire'] });
    }
    for (const f of Object.keys({ ...FORMS, ...parts.PART_FORMS })) if (!forms.has(f)) all[`form ${f}`] = cast({ form: f, m: 'fire', p: {} });
    for (const [id, f] of Object.entries(parts.PART_META)) all[`meta ${id}`] = ({ dice, from }) => { f({ S, dice, from, m: 'fire', was: 'fire', to: 'cold' }); };
    for (const [id, f] of Object.entries(parts.PART_GIFTS)) all[`gift ${id}`] = ({ dice }) => { S.when(700, () => f(S, dice[0], {})); };
    for (const [id, f] of Object.entries(parts.PART_GROW)) all[`grow ${id}`] = ({ dice }) => { S.when(500, () => f(S, dice, () => {})); };
    for (const id of Object.keys(parts.PART_REDO)) all[`redo ${id}`] = ({ dice, from }) => { S.when(500, () => CHANGE.redo(S, { why: id, m: 'fire', dice, at: from, star: null }, () => {})); };
    w.FX_ROLLS = { all, S };
  }
  const { all, S } = w.FX_ROLLS;
  if (!name) return Object.keys(all);
  const from = { x: 195, y: 720 }, dice = [0, 1].map((i) => ({ x: from.x, y: from.y, state: 'fly', i, shape: { id: i ? 'd6' : 'd20' } })), bad = /** @type {string[]} */ ([]);
  /** @type {any} */ let c = null;
  S.clear();
  w.FX_COST.start(() => { c = all[name]({ dice: dice.map((d) => S.die(d)), from }); });
  await new Promise((done) => {
    let t = 0, n = 0;
    const step = () => {
      t += 1000 / 30; n++;
      for (const d of dice) {
        const q = Math.min(1, t / 420), was = d.state;
        d.x = from.x + (140 + d.i * 110 - from.x) * q; d.y = from.y + (330 + d.i * 40 - from.y) * q;
        if (q >= 1 && was === 'fly') {
          d.state = 'rest';
          if (c) try { const D = S.die(d), hit = { x: d.x, y: d.y, k: .9, dir: { x: -.2, y: -.97 }, d: D }; D.hits++; if (!c.first) { c.first = hit; for (const f of c.on) f(hit); } for (const f of c.each) f(d.x, d.y, .9, hit.dir, D, true, true); } catch (e) { bad.push(String(e)); }
        }
      }
      if ((S.busy || t < 800) && n < 200) requestAnimationFrame(step); else done(undefined);
    };
    requestAnimationFrame(step);
  });
  const got = w.FX_COST.stop();
  S.clear();
  return { name: `roll ${name}`, ...got, bad };
}
