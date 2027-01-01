// ЖИВЫЕ ЭФФЕКТЫ ИНТЕРФЕЙСА, РЕЖИССЁР. Алексей 2026-12-24: «выбери, где ещё может быть уместно что-то подобное… просто
// относящиеся к интерфейсу… где броски кубиков вообще не задействуются».
//
// КАК УСТРОЕНО. Эффект не привязан к кнопке: лист перерисовался, и режиссёр сравнивает героя «до» и «после». Призвали
// существо, вышел облик, вернулись хиты — событие узнаётся по самому листу, каким бы путём к нему ни пришли.
//  1. take() — до перерисовки: что случилось (when) и что запомнить со старого листа (pre).
//  2. вернувшаяся функция — после неё: новый лист придерживает прежний вид там, где сейчас всё случится (post).
//  3. окна закрылись (free) — эффект идёт (go). Новое событие или нажатие убирает недоигранное сразу.
// Пока эффект ждёт или идёт, на листе стоит data-live с его именем (по нему ждут проверки: tests/helpers/browser.js still).
// «Отменить» ничего из этого не играет, у него свой эффект.

import { can, playing } from './kit.js';
import { warmPuffs } from '../roll-fx/tex.js';

/** Реакция, что приняла удар временными хитами («Гробница Левистуса»): своей командой её не нажимают, её берут в окне урона, а сцена у неё та же. @param {any} cmd @param {any} rules */
const soaked = (cmd, rules) => (cmd.t === 'hp.damage' && cmd.dodge && rules.acts.get(cmd.by)?.a?.hook === 'soak-dmg' ? [{ t: 'use', act: cmd.by, soak: true }] : []);

/**
 * @typedef {{hero: any, sheet: any, tab: string}} Shot лист в один миг
 * @typedef {{a: Shot, b: Shot, cmds: any[], dice?: boolean, tap?: string, app: HTMLElement, rules: any}} News что изменилось: a — было, b — стало, cmds — команды между ними, dice — среди них был бросок, tap — имя плитки листа, с которой всё началось
 * @typedef {{id: string, look?: boolean, undo?: boolean, more?: boolean, keep?: boolean, smooth?: boolean, ready?: () => Promise<any>, own?: (n: News, d: any) => boolean, when: (n: News) => any, pre?: (n: News, d: any) => any,
 *   post: (n: News, d: any, was: any) => {go: () => void, drop?: () => void} | null}} Effect
 *   undo — играет только на «Отменить», остальные на нём молчат
 *   more — повторы, пока окно открыто, складываются в один раз
 *   keep — ждёт дальше, даже если в открытом окне случилось ещё что-то без своего рисунка
 *     (то же самое, если when ответил { keep: true }: проверка и удар того же дела)
 *   ready — чего дождаться до начала (рисунки ещё едут); до этого лист держат в прежнем виде
 *   smooth — начинать, только когда кадры пошли ровно: сразу после загрузки телефон ещё занят, и начало пропадало в запинке
 *   own — случившееся следом и есть продолжение ждущего дела (бросок потратил одноразовое умение): других рисунков не искать
 *   look — эффект сам показывает смену облика, переворот листа не нужен; то же у одного случая: flat в том, что вернул when
 * @typedef {{e: Effect, n: News, d: any, was: any, act: {go: () => void, drop?: () => void} | null}} Wait
 */

/** Эффект взял смену облика на себя: лист не переворачивают, а окна поверх него закрываются. flat — только когда облик и правда сменился: иначе
 * закрылось бы окно, где ещё спрашивают («Попал» или «Мимо» у «Ведьмина снаряда»). @param {Effect} e @param {News} n @param {any} d */
const closes = (e, n, d) => !!e.look || (!!d.flat && n.a.sheet.look?.key !== n.b.sheet.look?.key);

/** Столько ровных кадров подряд значит «телефон освободился»; дольше EVEN_MS не ждём: слабый телефон ровным не станет. */
const EVEN = 5, EVEN_MS = 1200;

/** Последние команды игрока, новая первая. @type {any[]} */
let last = [];
/** Что сделали n команд назад (0 — только что): броску видно, что было прямо перед ним. @param {number} n */
export const lately = (n) => last[n];

/**
 * @param {HTMLElement} app @param {{free: () => boolean, rules: any, effects: Effect[]}} o
 */
export function mountLive(app, { free, rules, effects }) {
  /** @type {Shot | null} */
  let shown = null;
  /** @type {any[]} */
  let cmds = [], dice = false, tap = '';
  // с какой плитки листа начали: у одной плитки бывает несколько умений (выбор в её окне), и играть должна она
  app.addEventListener('click', (e) => {
    const n = /** @type {Element} */ (e.target), d = /** @type {HTMLElement | null | undefined} */ (n.closest?.('.sheet-pane .ft-card'))?.dataset;
    if (d) tap = d.act || d.spell || d.atk || ''; else if (!n.closest?.('.drawer-layer, .app-notice')) tap = '';
  }, true);
  // готовить заранее только в тишине: посреди эффекта это запинка
  const puffs = () => { if (app.dataset.live) setTimeout(puffs, 500); else warmPuffs(); };
  if (can()) setTimeout(puffs, 1500);
  /** Ждёт, пока закроются окна. @type {Wait | null} */
  let wait = /** @type {Wait | null} */ (null);

  /** Вернуть прежний вид на лист заново. @param {Wait} w */
  const hold = (w) => { w.act?.drop?.(); w.act = w.e.post(w.n, w.d, w.was); };
  const drop = () => { wait?.act?.drop?.(); wait = null; delete app.dataset.live; };
  /** @param {Wait} w */
  const start = (w) => {
    let clear = 0, first = true, come = !w.e.ready, even = w.e.smooth ? 0 : EVEN, last = 0, since = 0;
    w.e.ready?.().finally(() => { come = true; });
    const tick = (/** @type {number} */ t) => {
      if (wait !== w) return;
      if (!app.isConnected) { drop(); return; }
      // ряды плиток раскладываются по местам кадром позже перерисовки (place.js) — придержать прежний вид и на них
      if (first) { first = false; hold(w); }
      clear = free() && come ? clear + 1 : 0;
      if (clear === 1) since = t;
      if (even < EVEN) even = clear > 1 && t - last < 45 ? even + 1 : 0;
      last = t;
      if (clear < 2 || (even < EVEN && t - since < EVEN_MS)) { requestAnimationFrame(tick); return; }
      wait = null;
      w.act?.go();
      const done = () => { if (!wait) delete app.dataset.live; };
      const S = playing();
      if (S) S.back(done); else done();
    };
    requestAnimationFrame(tick);
  };

  return {
    /** Команда сыграна. @param {any} cmd @param {boolean} [rolled] с броском кубиков */
    did(cmd, rolled) { last = [cmd, ...last].slice(0, 3); cmds.push(cmd, ...soaked(cmd, rules)); dice ||= !!rolled; },
    /** Сыграть своё: лист только что открыт, сравнивать ещё не с чем. @param {Effect} e */
    play(e) {
      if (!shown || !can()) return;
      drop();
      const n = { a: shown, b: shown, cmds: [], tap: '', app, rules };
      wait = { e, n, d: true, was: undefined, act: e.post(n, true, undefined) };
      app.dataset.live = e.id;
      start(wait);
    },
    /**
     * Перед перерисовкой: что случилось с прошлой.
     * @param {Shot} next @param {boolean} [own] событие играет в открытой шторке (panel.js), на листе его не повторять @returns {{look: boolean, id: string, after: () => void} | null}
     */
    take(next, own = false) {
      const a = shown, list = cmds, rolled = dice;
      dice = false;
      shown = next;
      if (own && a?.hero !== next.hero) { cmds = []; drop(); return null; }
      if (!a || !can()) { cmds = []; return null; }
      if (a.hero === next.hero) {
        // тот же герой: лист перерисовали, пока эффект ждёт, — придержать прежний вид заново
        if (!wait) return null;
        const w = wait;
        return { look: false, id: w.e.id, after: () => { if (wait === w) hold(w); } };
      }
      cmds = [];
      const prev = /** @type {Wait | null} */ (wait);
      drop();
      const n = { a, b: next, cmds: list, dice: rolled, tap, app, rules }, back = list.some((c) => c.t === 'undo');
      const goes = !back && !!prev?.d?.keep && !!prev.e.own?.(n, prev.d);
      if (!goes) for (const e of effects) {
        if (back !== !!e.undo) continue;
        const d0 = e.when(n);
        if (!d0) continue;
        // пока окно открыто, то же самое повторили («+10», ещё «+10»): сыграет один раз и сразу за всё
        const sum = e.more && prev?.e === e && e.when({ ...n, a: prev.n.a });
        if (sum) n.a = /** @type {Wait} */ (prev).n.a;
        const d = sum || d0, was = sum ? /** @type {Wait} */ (prev).was : e.pre?.(n, d);
        return { look: closes(e, n, d), id: e.id, after: () => { const act = e.post(n, d, was); if (!act) return; wait = { e, n, d, was, act }; app.dataset.live = e.id; start(wait); } };
      }
      // окно ещё открыто, и в нём случилось то, у чего своего рисунка нет (урон «Ведьмина снаряда» после наложения): прежнее ждёт дальше
      if ((prev?.e.keep || prev?.d?.keep) && prev && !back) {
        const m = { ...n, a: prev.n.a, cmds: [...prev.n.cmds, ...list], tap: prev.n.tap }, d = prev.e.when(m);
        if (d) return { look: closes(prev.e, m, d), id: prev.e.id, after: () => { const act = prev.e.post(m, d, prev.was); if (!act) return; wait = { ...prev, n: m, d, act }; app.dataset.live = prev.e.id; start(wait); } };
      }
      return null;
    },
  };
}
