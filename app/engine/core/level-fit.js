// @ts-check
// Состояние героя и новый уровень. Уровень взяли или отменили — и часть состояния теряет опору: подготовлено больше
// заклинаний, чем теперь можно; в книге лежит заклинание круга, которого ещё нет; действует умение, которого больше нет;
// настроено вещей больше, чем разрешает класс.
//
// ЗАКОН. Отменить уровень можно всегда, и ничего не теряется: что не помещается, откладывается в запись героя (prefs.back)
// и возвращается само, когда этот уровень берут снова. Что игрок с тех пор поменял сам (отдохнул и подготовил другое,
// снял настройку), остаётся как он поменял. Только переписанное в книгу возвращается всегда: за него платили золотом.
// Проверка: tests/create/level-state.test.js (отменить и взять снова = тот же герой, у всех подклассов на всех уровнях).

import { walkHero, castOf, maxSpellLvl, bookOf, alwaysPrepared, classAdds } from '../format/hero.js';
import { wasOnList } from '../format/allow.js';
import { rowsOf } from '../format/check.js';
import { attunedCount } from './derive.js';
import { endAct } from './life.js';
import { summonEnd, summonsGrown } from './summons.js';
import { fitPicks } from './repick.js';
import { basicAct } from '../format/basic.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Отчёт, который ничего не хранит: нужен только обход героя. */
const quiet = /** @type {any} */ ({ add() {}, errs: [] });
/** Части состояния, которые зависят от уровня. */
const PARTS = ['slots', 'res', 'hd', 'prep', 'prepOpen', 'pick', 'pickOpen', 'modes', 'modesOpen', 'act', 'conc', 'form', 'sum', 'sumRoll'];

/** @param {any} v */
const copy = (v) => (v === undefined ? undefined : structuredClone(v));
/** @param {any} a @param {any} b */
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Действия, которые есть у героя: свои, от вещей в сумке и те, что живут внутри эффекта заклинания. @param {Ctx} c @param {any} w */
function ownActs(c, w) {
  /** @type {Set<string>} */
  const out = new Set();
  /** @param {any[]|undefined} list */
  const scan = (list) => { for (const a of list || []) { out.add(a.id); scan(a.eff?.acts); } };
  for (const o of w.owned) { scan(o.f.acts); scan(rowsOf(o.f.table)); }
  for (const it of c.h.bag?.items || []) scan(c.rules.items.get(it.id)?.acts);
  for (const sp of c.rules.spells.values()) if (sp.eff?.acts) scan(sp.eff.acts);
  return out;
}

/** Потраченное не больше, чем теперь есть. @param {Ctx} c */
function fitSpent(c) {
  const st = c.st, sh = c.sheet();
  for (const [l, u] of Object.entries(st.slots?.used || {})) {
    const s = sh.slots[Number(l) - 1];
    const cap = s ? s.max + s.extra : 0;
    if (/** @type {number} */ (u) > cap) {
      if (cap) st.slots.used[l] = cap;
      else delete st.slots.used[l];
    }
  }
  for (const [id, u] of Object.entries(st.res || {})) {
    const r = sh.res[id];
    if (!r) delete st.res[id];
    else if (/** @type {number} */ (u) > r.max) st.res[id] = r.max;
  }
  for (const [d, u] of Object.entries(st.hd || {})) {
    const h = sh.hd[d];
    if (!h) delete st.hd[d];
    else if (/** @type {number} */ (u) > h.max) st.hd[d] = h.max;
  }
}

/** Действующее, облик, призванные и режимы умений, которых у героя больше нет. @param {Ctx} c @param {any} w */
function fitActs(c, w) {
  const st = c.st;
  // общее действие за новым столом ничего не держит («Засада» 2014 не делает невидимым): висеть ему не на чем.
  // У «Подготовки» эффекта нет никогда, она хранит, что сделать (opts.k), и остаётся
  for (const a of [...(st.act || [])]) if (a.src === 'basic' && !a.opts?.k && !basicAct(c.rules, a.id)?.eff) endAct(c, a);
  if (st.act?.some((/** @type {any} */ a) => a.src === 'act') || st.form || st.sum || st.sumRoll) {
    const acts = ownActs(c, w);
    const lost = (/** @type {string} */ id) => !acts.has(id) && !c.rules.spells.has(id);
    for (const a of [...(st.act || [])]) if (a.src === 'act' && !acts.has(a.id)) endAct(c, a);
    if (st.form && lost(st.form.via)) { st.form = null; c.emit('form.out', { over: 0 }); }
    for (const s of [...(st.sum || [])]) if (lost(s.via)) summonEnd(c, { uid: s.uid });
    if (st.sum) summonsGrown(c);
    for (const via of Object.keys(st.sumRoll || {})) if (lost(via)) delete st.sumRoll[via];
  }
  /** @type {Map<string, any>} */
  const modes = new Map(w.owned.flatMap((/** @type {any} */ o) => (o.f.modes || []).map((/** @type {any} */ m) => [m.id, m])));
  for (const [id, v] of Object.entries(st.modes || {})) if (!modes.get(id)?.opts.some((/** @type {any} */ o) => o.id === v)) delete st.modes[id];
  if (st.modesOpen) st.modesOpen = st.modesOpen.filter((/** @type {string} */ id) => modes.has(id));
  if (st.modesOpen && !st.modesOpen.length) delete st.modesOpen;
}

/** Книга заклинаний и подготовленное: только то, что можно на этом уровне. @param {Ctx} c @param {any} w @param {boolean} up уровень взят: число подготовленных не урезаем */
function fitSpells(c, w, up) {
  const st = c.st, R = c.rules;
  const casts = (/** @type {string} */ cid) => (w.levels[cid] ? castOf(R, cid, w.subs[cid]) : null);
  const top = (/** @type {string} */ cid, /** @type {any} */ cast) => maxSpellLvl(cast, R.classes.get(cid), w.levels[cid]);
  for (const [cid, list] of Object.entries(st.book || {})) {
    const cast = casts(cid);
    if (cast?.kind !== 'book') { delete st.book[cid]; continue; }
    // то, что дал сам уровень (выбор или умение: «Оживление мертвецов» некроманта), второй раз в книге не числится
    const own = new Set(bookOf(w, cid)), max = top(cid, cast);
    st.book[cid] = /** @type {string[]} */ (list).filter((id) => !own.has(id) && (R.spells.get(id)?.lvl ?? 0) <= max);
    if (!st.book[cid].length) delete st.book[cid];
  }
  if (st.book && !Object.keys(st.book).length) delete st.book;
  for (const [cid, list] of Object.entries(st.prep || {})) {
    const cast = casts(cid);
    const max = cast?.kind === 'prepared' || cast?.kind === 'book' ? top(cid, cast) : 0;
    if (max < 1) { delete st.prep[cid]; continue; }
    const book = cast.kind === 'book' ? new Set(bookOf(w, cid, st)) : null;
    const always = new Set(alwaysPrepared(w, cid));
    const adds = classAdds(w.owned, cast.list);
    // новый уровень готового не отнимает, даже если вещь, с которой готовили, уже сняли: предел отмеряют при подготовке
    const lim = up ? Infinity : c.sheet().spellcasting.find((/** @type {any} */ x) => x.cls === cid)?.prep?.max ?? 0;
    let n = 0;
    st.prep[cid] = /** @type {string[]} */ (list).filter((id) => {
      const sp = R.spells.get(id);
      if (!sp || sp.lvl < 1 || sp.lvl > max) return false;
      if (book ? !book.has(id) : !wasOnList(c.h, R, sp, cast.list, adds)) return false;
      return always.has(id) || ++n <= lim;
    });
  }
  // готовить больше некому: день выбирать не из чего
  if (st.prepOpen && !c.sheet().spellcasting.some((/** @type {any} */ x) => x.prep)) delete st.prepOpen;
}

/** Настройка: лишнее снимается с последних. @param {Ctx} c */
function fitAttune(c) {
  const max = Math.max(3, c.sheet().x?.attune ?? 0);
  const on = (c.h.bag?.items || []).filter((/** @type {any} */ it) => it.att);
  while (on.length && attunedCount(c.h, c.rules) > max) {
    const it = on.pop();
    delete it.att;
    c.emit('item.attune', { uid: it.uid, on: false });
  }
}

/** Убрать из состояния то, чего у героя с этим уровнем нет. @param {Ctx} c @param {boolean} [up] уровень взят, а не отменён */
export function fitLevel(c, up = false) {
  fitPicks(c);
  const w = walkHero(c.h, c.rules, quiet);
  fitActs(c, w);
  c.dirty();
  fitSpells(c, w, up);
  fitAttune(c);
  c.dirty();
  fitSpent(c);
  c.dirty();
}

/** Состояние перед отменой уровня: с ним сравнят то, что останется. @param {Ctx} c */
export function levelState(c) {
  const st = c.st;
  return {
    hp: st.hp.cur,
    parts: Object.fromEntries(PARTS.map((k) => [k, copy(st[k])])),
    book: copy(st.book) || {},
    att: (c.h.bag?.items || []).filter((/** @type {any} */ it) => it.att).map((/** @type {any} */ it) => it.uid),
  };
}

/**
 * Уровень lvl отменён: что из состояния пришлось убрать — отложить до того, как его возьмут снова.
 * Сама запись уровня (класс, хиты, выборы) откладывается всегда: у каждого отменённого уровня своя.
 * @param {Ctx} c @param {ReturnType<typeof levelState>} was @param {number} lvl @param {number} hp сколько хитов ушло с уровнем
 * @param {any} entry запись отменённого уровня
 */
export function putAside(c, was, lvl, hp, entry) {
  const now = levelState(c);
  /** @type {any} */
  const rec = { lvl, entry };
  // раненый герой: хитов меньше, чем уходит с уровнем, и вычесть их целиком нельзя
  if (was.hp - hp !== now.hp) rec.hp = [was.hp, now.hp];
  for (const k of PARTS) if (!same(was.parts[k], now.parts[k])) (rec.parts ||= {})[k] = [was.parts[k] ?? null, now.parts[k] ?? null];
  for (const [cid, list] of Object.entries(was.book)) {
    const gone = /** @type {string[]} */ (list).filter((id) => !now.book[cid]?.includes(id));
    if (gone.length) (rec.book ||= {})[cid] = gone;
  }
  const off = was.att.filter((/** @type {string} */ uid) => !now.att.includes(uid));
  if (off.length) rec.att = off;
  const rest = (c.h.prefs?.back || []).filter((/** @type {any} */ x) => x.lvl > lvl);
  keepBack(c, [rec, ...rest]);
}

/**
 * Запись отменённого уровня lvl, если его отменили и ещё не взяли снова: прежние выборы и хиты.
 * @param {any} hero @param {number} lvl @returns {any | null}
 */
export const asideEntry = (hero, lvl) => (hero.prefs?.back || []).find((/** @type {any} */ x) => x.lvl === lvl)?.entry || null;

/**
 * Уровень взяли снова: вернуть отложенное, если с тех пор это место не трогали. Лишнее потом уберёт fitLevel.
 * @param {Ctx} c @param {number} hp сколько хитов было до уровня
 */
export function giveBack(c, hp) {
  const all = c.h.prefs?.back;
  if (!all) return;
  const st = c.st, lvl = c.h.build.lv.length;
  const rec = all.find((/** @type {any} */ x) => x.lvl === lvl);
  const rest = all.filter((/** @type {any} */ x) => x.lvl > lvl);
  if (rec?.hp && rec.hp[1] === hp) st.hp.cur = Math.min(rec.hp[0], c.sheet().hp.max);
  for (const [k, [was, now]] of Object.entries(rec?.parts || {})) {
    if (!same(st[k], now)) continue;
    if (was === null) delete st[k];
    else st[k] = copy(was);
  }
  const w = walkHero(c.h, c.rules, quiet);
  for (const [cid, list] of Object.entries(rec?.book || {})) {
    const cast = w.levels[cid] ? castOf(c.rules, cid, w.subs[cid]) : null;
    const max = cast?.kind === 'book' ? maxSpellLvl(cast, c.rules.classes.get(cid), w.levels[cid]) : 0;
    const have = new Set(cast ? bookOf(w, cid, st) : []);
    const fits = /** @type {string[]} */ (list).filter((id) => !have.has(id) && (c.rules.spells.get(id)?.lvl ?? 99) <= max);
    if (fits.length) st.book = { ...(st.book || {}), [cid]: [...(st.book?.[cid] || []), ...fits] };
    // уровень взяли в другом классе, и круг пока мал: переписанное ждёт дальше
    const wait = /** @type {string[]} */ (list).filter((id) => !have.has(id) && !fits.includes(id));
    if (!wait.length) continue;
    let next = rest.find((/** @type {any} */ x) => x.lvl === lvl + 1);
    if (!next) rest.unshift((next = { lvl: lvl + 1 }));
    next.book = { ...(next.book || {}), [cid]: [...new Set([...(next.book?.[cid] || []), ...wait])] };
  }
  for (const it of c.h.bag?.items || []) if (rec?.att?.includes(it.uid)) it.att = true;
  keepBack(c, rest);
  c.dirty();
}

/** @param {Ctx} c @param {any[]} list */
function keepBack(c, list) {
  const { back: _was, ...prefs } = c.h.prefs || {};
  if (list.length) prefs.back = list;
  if (Object.keys(prefs).length) c.h.prefs = prefs;
  else delete c.h.prefs;
}
