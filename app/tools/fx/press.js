// СВЕРКА НАЖАТИЕМ. Список собран чтением правил, а здесь он проверяется с другой стороны: берём живых героев всех
// подклассов, нажимаем каждое умение, накладываем каждое заклинание, берём в руки каждую вещь и смотрим, что изменилось.
// Изменилось, а в списке про это ничего нет — значит, пропущено.
import { QUIET } from './items.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { COMMANDS } from '../../engine/format/dict.js';
import { walk } from '../../tests/rules/helpers.js';

/** Что случилось на листе → какие миги должны стоять у строки. @type {Record<string, RegExp>} */
const MUST = {
  'hp.heal': /^heal$/, 'hp.temp': /^(temp|on|auto|less)$/, 'summon.in': /^summon$/, 'form.in': /^(form|on)$/, 'conc.start': /^hold$/, 'act.on': /^(on|hold|auto|change|form|less|alter|back|use|roll|thp|temp|heal|summon|table)$/,
  'res.gain': /^(back|on|auto|use|less|change)$/, 'slot.gain': /^back$/, 'cond.off': /^(cure|on|hold|heal|use|auto)$/, surge: /^(table|change|use|on|auto)$/, 'item.add': /^(thing|use|on|back|table)$/, roll: /./,
};

/** Нажать и ответить на вопросы ядра первым подходящим. @param {any} h @param {any} cmd @param {any} rules */
function press(h, cmd, rules) {
  let c = cmd;
  const asked = new Set();
  for (let i = 0; i < 6; i++) {
    const r = apply(h, c, rules, { src: () => 9 });
    if (!r.no) return r;
    const need = r.no.need, f = need?.field;
    if (!f || asked.has(f)) return null;
    asked.add(f);
    const x = Array.isArray(need.from) ? need.from[0] : undefined, v = (x && typeof x === 'object' ? x.id ?? x.uid ?? x.v : x) ?? true;
    // так же отвечает и экран (withField в tabs/fight.js)
    const [f0, f1] = f.split('.');
    if (f1) c = { ...c, opts: { ...(c.opts || {}), [f0]: { ...(c.opts?.[f0] || {}), [f1]: v } } };
    else if (/** @type {any} */ (COMMANDS)[c.t]?.f?.[f]) c = { ...c, [f]: v };
    else c = { ...c, opts: { ...(c.opts || {}), [f]: v } };
  }
  return null;
}

/** Имя дела у строки. @param {import('./rows.js').Row} r */
const idOf = (r) => (r.k.includes('>') ? r.k.split('>').pop() || '' : /^(spell|basic)$/.test(r.sec) ? r.k.slice(6) : '');

/** @param {any} bundle @param {any} rules @param {import('./rows.js').Row[]} rows @param {number[]} [levels] */
export function pressAll(bundle, rules, rows, levels = [3, 6, 11, 17, 20]) {
  /** @type {Map<string, import('./rows.js').Row[]>} */ const by = new Map();
  for (const r of rows) { const id = idOf(r); if (id) (by.get(id) || by.set(id, []).get(id))?.push(r); }
  /** @type {Map<string, Set<string>>} */ const lost = new Map();
  const done = new Set(), tried = new Set(), on = new Set();
  /** @param {string} id @param {any} r @param {string} n */
  const look = (id, r, n) => {
    tried.add(id);
    const mine = by.get(id);
    if (!mine) { lost.set(`${n} (${id}): строки нет`, new Set()); return; }
    if (!r) return;
    done.add(id);
    // свиток заклинания: дальше играет само заклинание, его строка своя
    if (mine.some((x) => /прочитали свиток/.test(x.draw || ''))) return;
    if (mine.every((x) => x.need === 'event')) return;
    // вещь, которой ни один рисунок не идёт: играть нечему
    if (QUIET.has(id)) return;
    const beats = mine.flatMap((x) => x.beats.map(([b]) => b));
    // дело действует, и его плитка включена — у строки должен стоять материал под стеклом; легло на врага (Слепота) — под стеклом пусто
    const st = r.hero.state, lit = st.conc?.id === id || (st.act || []).some((/** @type {any} */ x) => x.id === id && x.src !== 'other' && x.opts?.self !== false);
    if (lit && !mine.some((x) => x.glass)) lost.set(`${n} (${id}): плитка включена, а в списке этого нет`, new Set());
    if (lit) on.add(id);
    for (const e of r.events) if (MUST[e.t] && !beats.some((b) => MUST[e.t].test(b))) (lost.get(`${n} (${id})`) || lost.set(`${n} (${id})`, new Set()).get(`${n} (${id})`))?.add(e.t);
  };
  /** @param {any} h @param {(a: any) => boolean} [only] */
  const acts = (h, only = () => true) => {
    const sh = derive(h, rules);
    for (const a of sh.acts.filter(only)) { const id = a.of || a.id; if (!done.has(id)) look(id, a.spell ? null : press(h, { t: 'use', act: a.id }, rules), a.n); }
    return sh;
  };
  /** @type {any} */ let last = null;
  for (const cls of bundle.classes) for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
    walk(sub.id, bundle, (/** @type {number} */ lvl, /** @type {any} */ hero) => {
      if (!levels.includes(lvl)) return;
      const f = apply(structuredClone(hero), { t: 'turn.start' }, rules, { src: () => 9 }), h = f.no ? hero : f.hero;
      if (h.state?.hp) h.state.hp.cur = Math.max(1, Math.floor(h.state.hp.cur / 2));
      last = structuredClone(h);
      const sh = acts(h);
      for (const s of sh.spells) {
        if (done.has(s.id)) continue;
        const rec = rules.spells.get(s.id), slot = rec.lvl ? sh.slots.find((/** @type {any} */ x) => x.lvl >= rec.lvl && x.max > 0)?.lvl ?? (sh.pact?.lvl >= rec.lvl ? sh.pact.lvl : undefined) : undefined;
        look(s.id, press(h, { t: 'cast', spell: s.id, ...(slot ? { slot } : {}) }, rules), rec.n);
      }
    }, cls.id);
  }
  for (const it of bundle.items) {
    const add = apply(last, { t: 'item.add', id: it.id }, rules, { src: () => 9 });
    if (add.no) continue;
    let h = add.hero;
    const uid = h.bag.items.at(-1).uid;
    const worn = /^(weapon|staff|wand|rod|focus)$/.test(it.cat) ? 'main' : it.cat === 'armor' ? 'armor' : it.cat === 'shield' ? 'shield' : it.cat === 'ring' ? 'ring1' : it.cat === 'wondrous' ? it.wear || 'worn' : '';
    for (const cmd of [{ t: 'item.study', uid, how: 'rest' }, ...(worn ? [{ t: 'item.wear', uid, slot: worn }] : []), { t: 'item.attune', uid, on: true }]) { try { const r = apply(h, cmd, rules, { src: () => 9 }); if (!r.no) h = r.hero; } catch { /* вещь этого не умеет */ } }
    acts(h, (a) => a.item === uid);
  }
  return { tried: tried.size, pressed: done.size, on: on.size, idle: rows.filter((r) => r.glass && done.has(idOf(r)) && !on.has(idOf(r)) && r.need !== 'event').map((r) => `${r.n} (${idOf(r)})`), lost: [...lost].map(([k, v]) => `${k}${v.size ? ` — ${[...v].join(', ')}` : ''}`) };
}
