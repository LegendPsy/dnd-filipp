// ВИТРИНА: где в приложении стоят все элементы. Два вида путей: обход (герой, вкладка, шторка: нажать на каждую деталь
// нового вида и посмотреть, что открылось) и свои пути к редкому: новый уровень, создание героя, бросок, облик зверя.
// Новый элемент обычно находит обход; не нашёл (проверка tests/ui/show.test.js назовёт код) — допиши сюда героя или путь.
import { startServer } from '../static-server.js';
import { launch, waitReady, watchErrors } from '../../tests/helpers/browser.js';
import { still } from '../../tests/helpers/looks.js';
import { openLevel, walkLevel } from '../../tests/helpers/level.js';
import { throwDice } from '../../tests/helpers/roll.js';
import { openSpellBook } from '../../tests/helpers/magic.js';
import * as F from '../../tests/helpers/feature-heroes.js';
import { walk } from '../../tests/rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { SORC5 } from '../../samples/sorc5.js';
import { collect, measure, ownRules, tappable } from './collect.js';
import { KINDS, SCREENS } from './kinds.js';
import { BY_CODE, COMMON, NAMED, strangers } from './signs.js';

/** @typedef {import('playwright').Page} Page */
/** @typedef {{ code: string, state: string[], cls: string[], look: string, inner: string, w: number, h: number, d: string, text: string, html: string, up: [string, Record<string, string>][], torn: boolean, paper: boolean, title?: string, sub?: string, has?: string[], true: ReturnType<typeof measure>, at: string, ord: number }} Piece */

const SEL = /** @type {[string, string, boolean][]} */ (KINDS.filter((k) => k.sel).map((k) => [k.code, k.sel, !!k.inner]));
const bundle = rules2014();
/** Герой подкласса на уровне. @param {string} cls @param {string} sub @param {number} n @param {any} [state] @returns {any} */
function at(cls, sub, n, state) {
  /** @type {any} */ let r;
  walk(sub, bundle, (/** @type {number} */ l, /** @type {any} */ h) => { if (l === n) r = structuredClone(h); }, cls);
  return { ...r, who: { ...r.who, name: 'Герой' }, state: { ...r.state, ...state } };
}

/**
 * Обход: стенд листа. q — адрес, h — герой, side — шторка, war — начать бой, deep — сколько нажатий вглубь.
 * @typedef {{ q: string, h?: () => any, side?: 'left' | 'right', war?: boolean, deep?: number, scr?: string }} Walk
 */
/** @param {string} tab @param {string} [more] @param {Partial<Walk>} [o] @returns {Walk} */
const w = (tab, more = '', o = {}) => ({ q: `tab=${tab}${more}`, ...o });
/** @type {Walk[]} */
const WALKS = [
  ...['fight', 'char', 'talk', 'bag', 'gear'].map((t) => w(t, '', { deep: 2, scr: t })),
  w('summon', '&hero=ranger', { deep: 2, scr: 'summon' }), w('party', '', { deep: 2, scr: 'party' }), w('party', '&party=none'), w('party', '&party=off'), w('summon'),
  w('fight', '', { side: 'left', deep: 2, scr: 'left' }), w('fight', '', { side: 'right', deep: 2, scr: 'right' }), w('fight', '', { war: true, deep: 1, scr: 'war' }),
  w('fight', '&hero=wiz20', { side: 'right' }),  w('bag', '&hero=wizard', { deep: 2 }), w('char', '&hero=wiz20', { deep: 2 }), w('fight', '&hero=conc'),
  w('bag', '&hero=hoard'), w('gear', '&hero=art20'), w('fight', '&hero=life'), w('fight', '&hero=paladin'), w('fight', '&hero=echo'),
  w('fight', '', { side: 'left', h: () => at('rogue', 'thief', 6) }), w('fight', '', { side: 'left', h: () => at('bard', 'college-of-lore', 5) }),
  w('fight', '', { h: () => at('fighter', 'champion', 5, { hp: { cur: 0, temp: 0 } }) }),
  w('fight', '', { h: () => at('wizard', 'evocation', 5, { slots: { 1: 9, 2: 9, 3: 9 } }) }),
  // свои механики: полосы, безделушки, сосуд, метка, дрейк, враг и местность
  ...[F.handsHero, F.vesselHero, F.markHero, F.psiHero, F.soulHero, F.elementHero, F.phantomHero, F.astralHero, F.foeHero, F.rageHero, F.wardHero, F.omenHero, F.sorcHero, F.lockHero, F.forgeHero, F.armorHero, F.gunHero, F.shelfHero, F.moonDruid, F.starDruid, F.maneuverHero, F.archerHero, F.runeHero, F.wildHero]
    .map((h) => w('fight', '', { h: () => h(), deep: 2 })),
  w('char', '', { h: () => F.phantomHero() }), w('summon', '', { h: () => F.drakeHero() }), w('summon', '', { h: () => F.echoHero() }), w('char', '', { h: () => F.moonDruid() }), w('char', '', { h: () => F.wardHero(), deep: 2 }),
];

/** Провести пальцем: left — открыть левую шторку. Выполняется в странице. @param {boolean} left */
function swipe(left) {
  const y = innerHeight / 2, x0 = left ? 30 : innerWidth - 30, x1 = innerWidth * (left ? 0.75 : 0.25);
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y));
  const send = (/** @type {string} */ n, /** @type {number} */ x) => {
    const p = [new Touch({ identifier: 1, target: t, clientX: x, clientY: y })], on = n === 'touchend' ? [] : p;
    t.dispatchEvent(new TouchEvent(n, { bubbles: true, cancelable: true, touches: on, targetTouches: on, changedTouches: p }));
  };
  send('touchstart', x0);
  for (let i = 1; i <= 6; i++) send('touchmove', x0 + (x1 - x0) * i / 6);
  send('touchend', x1);
}

/** Одинаковые числа при каждом сборе: иначе итог броска на витрине каждый раз другой. */
function sameDice() {
  let k = 0;
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => {
    if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
    a[0] = 10 + (k++ % 7);
    return a;
  };
}

/** Собрать всё. @param {{ say?: (s: string) => void, only?: RegExp }} [o] @returns {Promise<{ pieces: Piece[], bad: string[], rules: string[], odd: [string, string][] }>} */
export async function gather(o = {}) {
  const say = o.say || (() => {});
  const server = await startServer(), calm = await launch(), dicey = await launch({ tray: true, hold: true });
  /** @type {Piece[]} */ const pieces = [];
  /** @type {string[]} */ const bad = [];
  /** @type {Map<string, string>} */ const odd = new Map(); // знаки, о которых скин не знает, и где они
  const mine = [...COMMON, ...Object.keys(NAMED), ...Object.keys(BY_CODE)].join();
  /** @type {Set<string>} */ const rules = new Set(); // стили, дописанные приложением на ходу
  /** @type {Set<string>} */ const pressed = new Set();  // что уже нажимали: вид детали и место
  /** @type {Map<string, number>} */ const count = new Map();
  /** @type {Set<string>} */ const known = new Set();   // окна, которые уже сняты

  /** @param {any} hero @param {boolean} [dice] */
  const newPage = async (hero, dice) => {
    const ctx = await (dice ? dicey : calm).newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    ctx.setDefaultTimeout(9000);
    ctx.setDefaultNavigationTimeout(30000); // открыть страницу — не нажать: слабая машина GitHub грузит сотни модулей дольше 9 с
    await ctx.addInitScript(`globalThis.__measure = ${measure}`);
    await ctx.route(/supabase\.co/, (r) => r.abort());
    if (dice) await ctx.addInitScript(sameDice); else await ctx.addInitScript(still);
    if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
    const p = await ctx.newPage(), out = new Set();
    p.on('request', (q) => out.add(q));
    p.on('requestfinished', (q) => { out.delete(q); });
    p.on('requestfailed', (q) => { out.delete(q); });
    onWay.set(p, out);
    return p;
  };
  /** Что страница ещё грузит. @type {WeakMap<Page, Set<import('playwright').Request>>} */
  const onWay = new WeakMap();
  /**
   * Пауза после нажатия. Окно, которое грузится по нажатию («Обучение»), на медленной машине в неё не укладывалось,
   * и обход считал, что ничего не открылось: ждём, пока файлы доедут. @param {Page} p @param {number} ms
   */
  const rest = async (p, ms) => {
    await p.waitForTimeout(ms);
    let late = false;
    for (let k = 0; k < 150 && onWay.get(p)?.size; k++) { late = true; await p.waitForTimeout(40); }
    if (late) await p.waitForTimeout(ms);
  };
  /** @param {Page} p @param {string} q */
  const stand = async (p, q) => { await p.goto(`${server.appUrl}stand/sheet/?${q}`); await waitReady(p); await p.waitForTimeout(80); };
  /** @param {Page} p @param {string} at где это @param {number} ord @param {string} [screen] */
  const snap = async (p, at, ord, screen = '') => {
    // нажатое ещё играет своей плиткой: новый лист встаёт, когда доиграет
    await p.waitForFunction(() => !document.querySelector('.sheet[data-live]'), undefined, { timeout: 6000 }).catch(() => {});
    await p.evaluate(async () => { await document.fonts.ready; await new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }); });
    const got = await p.evaluate(collect, { kinds: SEL, screen: screen ? SCREENS[screen][0] : '' });
    for (const r of await p.evaluate(ownRules)) rules.add(r);
    for (const s of await p.evaluate(strangers, { known: mine })) if (!odd.has(s)) odd.set(s, at);
    pieces.push(...got.map((/** @type {any} */ x) => ({ ...x, at, ord })));
    return got;
  };
  /** @param {Page} p @param {string | import('playwright').Locator} l @param {number} [ms] */
  const tap = async (p, l, ms = 250) => { const e = typeof l === 'string' ? p.locator(l).first() : l; await e.scrollIntoViewIfNeeded(); await e.tap(); await rest(p, ms); };
  const USE = '.drawer:not(.is-out) .use-btn:visible, .drawer:not(.is-out) .go:visible';

  /** @param {Walk} j @param {number} ord */
  async function crawl(j, ord) {
    const page = await newPage(j.h?.()), errs = watchErrors(page), name = `${j.q}${j.side ? ' ' + j.side : ''}${j.war ? ' бой' : ''}${j.h ? ' ' + (j.h().id || '') : ''}`;
    const open = async () => {
      await stand(page, j.q);
      if (j.war) { await tap(page, '.ft-start'); const go = page.locator(USE); if (await go.count()) await tap(page, go.first()); }
      if (j.side) { await page.evaluate(swipe, j.side === 'left'); await page.waitForTimeout(260); }
    };
    const press = async (/** @type {number} */ i) => {
      const p = await page.evaluate((i) => {
        const e = /** @type {any} */ (globalThis).__show?.[i];
        if (!e) return null;
        e.scrollIntoView({ block: 'center', inline: 'center' });
        const r = e.getBoundingClientRect(); // середину плашки с метками занимает метка: саму плашку нажимают за подпись
        const q = (e.matches('.tag-p') && e.querySelector('.tag-l') || e).getBoundingClientRect();
        return { x: q.left + q.width / 2, y: q.top + q.height / 2, h: r.height };
      }, i);
      if (!p) return;
      await page.touchscreen.tap(p.x, p.y);
      await rest(page, 130);
    };
    const now = () => page.evaluate(() => JSON.stringify(/** @type {any} */ (window).APP_SHEET.journal.hero) + (document.querySelector('.sheet')?.className || '') + [...document.querySelectorAll('.side-layer.is-open, .mg-layer.is-open')].map((e) => e.className + /** @type {HTMLElement} */ (e).innerText.length).join());
    // назад к чистому листу: закрыть окно крестиком; герой изменился или закрыть нечем — открыть лист заново
    const reset = async () => {
      for (let k = 0; k < 4; k++) {
        const left = await page.evaluate(() => {
          if (document.querySelector('.app-notice-card, .r2-layer.is-open, .lv-layer.is-open')) return -1;
          const d = [...document.querySelectorAll('.drawer-layer.is-open .drawer:not(.is-out)')];
          /** @type {HTMLElement | null} */ (d.pop()?.querySelector('.x-b') || null)?.click();
          const on = document.querySelectorAll('.drawer-layer.is-open').length;
          if (!on) for (const l of document.querySelectorAll('.drawer-layer')) /** @type {HTMLElement} */ (l).hidden = true; // уходящее окно не ждём: оно съедает нажатие
          return on;
        });
        if (left < 0) break;
        if (!left) { if (await now() === clean) return; break; }
        await page.waitForTimeout(40);
      }
      await open();
    };
    const topWindow = () => page.evaluate(() => { const d = [...document.querySelectorAll('.drawer-layer.is-open .drawer:not(.is-out):not(.is-behind)')].pop(); return document.querySelector('.app-notice-card') ? 'вопрос' : d ? (d.querySelector('.drawer-title, h2')?.textContent || 'окно') : ''; });
    await open();
    const clean = await now();
    await snap(page, name, ord, j.scr);
    /** @type {{ path: number[], where: string, els: any[] }[]} */
    const queue = [{ path: [], where: 'лист', els: await page.evaluate(tappable) }];
    while (queue.length) {
      const { path, where, els } = /** @type {any} */ (queue.shift());
      for (const [i, e] of els.entries()) {
        if (e.off || /x-b|up-line|^tab(\.|$)|tb2|ft-start|home/.test(e.cls)) continue;
        const wide = /ft-card|num-t|p2-st|side-r|pk-row|cond|tag/.test(e.cls); // у этих за одинаковой плиткой разное
        const kind = `${where}|${j.side || ''}|${e.cls}|${e.tile}|${wide && path.length ? '' : e.t.replace(/\d+/g, '#').slice(0, 16)}`;
        if (pressed.has(kind)) continue;
        pressed.add(kind);
        const same = `${path.length ? 'вглубь' : 'лист'}|${e.cls.split('.')[0]}|${e.tile}`, many = (count.get(same) || 0) + 1;
        if (many > (path.length ? 6 : /ft-card/.test(e.cls) ? 400 : 12)) continue; // дальше открывается то же самое
        count.set(same, many);
        let win = '';
        for (let k = 0; k < 2 && !win; k++) { // закрывающееся окно может съесть нажатие: не открылось ничего, пробуем с чистого листа
          if (k) await open(); else await reset();
          for (const x of path) { await page.evaluate(tappable); await press(x); }
          const was = path.length ? '' : await now();
          await page.evaluate(tappable);
          await press(i);
          win = await topWindow();
          if (!win && !path.length && await now() !== was) break;
        }
        const got = await snap(page, `${name} → ${e.t}`, ord);
        if (path.length + 1 < (j.deep || 1) && win) {
          const sig = [...new Set(got.filter((/** @type {any} */ x) => x.code === 'окно').flatMap((/** @type {any} */ x) => x.has))].sort().join();
          if (known.has(sig)) continue;
          known.add(sig);
          queue.push({ path: [...path, i], where: win.replace(/\d+/g, '#').slice(0, 24), els: await page.evaluate(tappable) });
        }
      }
    }
    if (errs.length) bad.push(`${name}: ${errs[0]}`);
    await page.context().close();
  }

  /** Свои пути. @type {Record<string, (ord: number) => Promise<void>>} */
  const OWN = {
    // напоминание стоит в окне, которое «Начать бой» открывает тому, кому есть что напомнить («Дикий инстинкт»)
    async 'напоминание'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=fight&hero=berserk'); await tap(p, '.ft-start', 500); await snap(p, '«Начать бой»', ord);
      await p.context().close();
    },
    async 'главная'(ord) {
      const p = await newPage(null);
      // без видеокарты живой камень съедает всю машину GitHub, и нажатие ждёт своего кадра дольше 9 с (2026-12-28): витрине хватает готовой картины
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.goto(server.appUrl); await waitReady(p); await snap(p, 'Главная', ord, 'home');
      await tap(p, '.hm .ft-gear', 450); await snap(p, 'Настройки главной', ord, 'shelf');
      await p.goto(server.appUrl + '?sample=sorc5'); await waitReady(p).catch(() => {}); await p.waitForTimeout(900); await p.goto(server.appUrl); await waitReady(p);
      await tap(p, '.hm .ft-gear', 450); await snap(p, 'Мои герои', ord);
      await p.context().close();
    },
    async 'создание'(ord) {
      const p = await newPage(null);
      await p.goto(server.appUrl + 'stand/create/?new=1'); await waitReady(p);
      const seen = new Set();
      for (let k = 0; k < 60; k++) {
        const kind = await p.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mk-body'))?.dataset.kind || '');
        if (!kind) break;
        if (!seen.has(kind)) { await snap(p, 'Создание героя', ord, kind === 'class' ? 'create' : ''); }
        if (kind === 'class') await p.locator('.mk-opt[data-id="wizard"]').click(); else if (kind === 'text') await p.locator('.mk-input').fill('Мирра');
        for (let j = 0; j < 8 && await p.locator('.mk-next').isDisabled(); j++) await p.locator('.mk-opt:not(.is-off):not(.is-on), .mk-scores button:not([disabled])').first().click();
        if (!seen.has(kind)) { await snap(p, 'Создание героя', ord); seen.add(kind); }
        await p.locator('.mk-next').click(); await p.waitForTimeout(80);
      }
      await p.context().close();
    },
    async 'уровень'(ord) {
      for (const [q, h] of /** @type {[string, any][]} */ ([['tab=char', null], ['tab=char&hero=wizard', null], ['tab=char', at('fighter', 'battle-master', 3)]])) {
        const p = await newPage(h), seen = new Set();
        await stand(p, q); await openLevel(p);
        await walkLevel(p, { each: async (s, how) => { const k = s.kind + how; if (seen.has(k)) return; seen.add(k); await snap(p, `Новый уровень: ${s.title}`, ord, !h && how === 'done' && seen.size === 4 ? 'level' : ''); } });
        await p.context().close();
      }
    },
    async 'путь героя'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=char&hero=wiz20'); await tap(p, '.ch-who, .who', 350); await snap(p, 'Путь героя', ord);
      // окошко-вопрос: общий обход доходит до него не всегда (см. «обучение»), поэтому у него свой путь
      await tap(p, p.locator('.drawer:not(.is-out) button:visible', { hasText: /^Отменить 20/ }).first(), 350); await snap(p, 'Отменить уровень', ord);
      await tap(p, p.locator('.app-notice-card button:visible', { hasText: /^Оставить/ }).first(), 350);
      await tap(p, '.pt-row', 300); await snap(p, 'Что дал этот уровень', ord);
      await p.context().close();
    },
    async 'настройки'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=char'); await tap(p, '.hero-top .ft-gear', 350); await snap(p, 'Настройки', ord);
      await tap(p, '.lr-door[data-door="dress"]', 1200); await snap(p, 'Оформление', ord); await tap(p, '.drawer.is-in:not(.is-behind) .drawer-up', 400);
      await tap(p, '.lr-door[data-door="hero"]', 350); await tap(p, '.set-who', 350); await snap(p, 'Имя и портрет', ord);
      await p.context().close();
    },
    async 'облик'(ord) {
      const p = await newPage(at('druid', 'circle-of-the-moon', 6));
      await stand(p, 'tab=fight'); await tap(p, p.locator('.ft-card', { hasText: 'Дикий облик' }).first()); await tap(p, USE, 400); await snap(p, 'Выбрать облик', ord);
      await tap(p, '.drawer:not(.is-out) .ft-card:not(.is-off):visible', 300); await snap(p, 'Выбрать облик', ord);
      const go = p.locator(USE); if (await go.count()) await tap(p, go.first(), 900);
      await p.waitForFunction(() => !document.querySelector('.live-fx, .live-old')); // лист рвётся и собирается: ждём нового
      await snap(p, 'Лист в облике зверя', ord, 'beast');
      await tap(p, '.fm-off', 350); await snap(p, 'Снять облик', ord);
      await p.context().close();
    },
    async 'дрейк'(ord) {
      const p = await newPage(F.drakeHero());
      await stand(p, 'tab=summon'); await snap(p, 'Призыв дрейка', ord);
      await p.evaluate((c) => { const A = /** @type {any} */ (window).APP_SHEET; A.ctx.play(c); A.redraw(); }, F.drakeCall()); await p.waitForTimeout(200); await snap(p, 'Дрейк призван', ord);
      await p.context().close();
    },
    async 'пригласить'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=party'); await tap(p, p.locator('button:visible', { hasText: /Пригласить|код/i }).first(), 400); await snap(p, 'Пригласить в партию', ord);
      await p.context().close();
    },
    async 'передать другу'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=party'); await p.locator('.party-m').first().waitFor();
      await tap(p, p.locator('.party-m').getByText('Ивеля').first(), 400); await tap(p, '.hand-pick', 350); await snap(p, 'Что передать', ord);
      await stand(p, 'tab=party'); await p.locator('.party-m').first().waitFor();
      await p.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('bag')); await p.waitForTimeout(600);
      await tap(p, '.sheet-pane .ft-card[data-uid]:visible'); await tap(p, '.drawer:not(.is-out) .it-care-f:visible'); await tap(p, '.it-give', 350); await snap(p, 'Кому отдать', ord);
      await p.context().close();
    },
    async 'метка'(ord) {
      const p = await newPage(F.markHero());
      await stand(p, 'tab=fight'); await tap(p, '.ft-card[data-spell="hunters-mark"]'); await tap(p, USE);
      const slot = p.locator('.slot-tile:visible').first(); if (await slot.count()) await tap(p, slot);
      await snap(p, 'Метка на враге', ord);
      await p.context().close();
    },
    async 'враги и земли'(ord) {
      const p = await newPage(F.foeHero());
      await stand(p, 'tab=char'); await tap(p, '.foot-stocks'); await tap(p, '.drawer-layer .p2-st[data-res="foes"]'); await tap(p, '.fo-it >> nth=0'); await snap(p, 'Враги и земли', ord);
      await p.context().close();
    },
    async 'стая'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=summon&hero=druid');
      await p.evaluate(() => { const A = /** @type {any} */ (window).APP_SHEET; A.ctx.play({ t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } }); A.redraw(); });
      await p.waitForTimeout(200); await snap(p, 'Призванные', ord);
      const wolf = p.locator('.sm2-tab[data-id="wolf"]').first(); if (await wolf.count()) { await tap(p, wolf); await snap(p, 'Призванные: стая', ord); }
      await p.context().close();
    },
    async 'книга'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=fight&hero=bigwiz'); await openSpellBook(p, 1); await snap(p, 'Книга заклинаний', ord);
      await tap(p, '.drawer .bk-turn >> nth=-1', 300); await snap(p, 'Книга: дальше', ord);
      await p.context().close();
    },
    async 'подсказка'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=fight&hero=wiz20');
      for (let i = 0; i < 6; i++) {
        await tap(p, p.locator('.fight .ft-card').nth(i), 320);
        const word = p.locator('.drawer:not(.is-out) .drawer-text [data-tip]:visible, .drawer:not(.is-out) [data-hint-t]:visible').first();
        if (await word.count()) { await word.tap(); await p.waitForTimeout(300); await snap(p, 'Слово в тексте', ord); break; }
        await tap(p, '.drawer:not(.is-out) .x-b', 300);
      }
      await p.context().close();
    },
    async 'удача и провал'(ord) {
      const p = await newPage(at('fighter', 'champion', 5, { hp: { cur: 0, temp: 0 }, death: { ok: 1, fail: 2 } }));
      await stand(p, 'tab=fight'); await snap(p, '0 хитов', ord); await p.context().close();
    },
    async 'деньги'(ord) {
      const h = structuredClone(/** @type {any} */ (SORC5));
      const at = h.bag?.money ? h.bag : h; at.money = { pp: 3, gp: 15, ep: 4, sp: 12, cp: 8 };
      const p = await newPage(h);
      await stand(p, 'tab=bag'); await snap(p, 'Кошелёк', ord); await p.context().close();
    },
    async 'атака'(ord) {
      const p = await newPage(null, true);
      await stand(p, 'tab=fight&roll=self'); await tap(p, '.fight .ft-card[data-tile^="atk"]', 700); await snap(p, 'Бросок: карточка', ord);
      await tap(p, '.drawer-layer .r3-go:visible, .drawer-layer .use-btn:visible', 700); await snap(p, 'Бросок: в руке', ord);
      await throwDice(p); await p.waitForTimeout(800); await snap(p, 'Бросок: выпало', ord);
      const row = p.locator('.r2-dock .ft-card:visible').first(); if (await row.count()) { await tap(p, row, 700); await snap(p, 'Бросок: усиление', ord); const x = p.locator('.drawer:not(.is-out) .x-b:visible').last(); if (await x.count()) await tap(p, x, 700); }
      const hit = p.locator('.r2-layer button:visible', { hasText: /^Попал/ }).first();
      if (await hit.count()) { await tap(p, hit, 900); await snap(p, 'Бросок: урон', ord); }
      const x = p.locator('.r2-x:visible, .r2-layer .x-b:visible').last(); if (await x.count()) { await tap(p, x, 700); await snap(p, 'Бросок: закрыть незаконченный', ord); }
      await p.context().close();
    },
    async 'лучи'(ord) {
      const h = structuredClone(SORC5);
      for (const l of /** @type {any[]} */ (h.build.lv)) if (l.picks?.metamagic) l.picks.metamagic = ['twinned', 'empowered'];
      const p = await newPage(h, true);
      await stand(p, 'tab=fight&roll=auto');
      const land = async (/** @type {() => Promise<any>} */ act) => {
        const n = await p.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
        await act();
        // ждём, пока лягут, а не меряем скорость: на загруженной машине GitHub восемь кубиков без видеокарты катятся и 40 секунд
        await p.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 60000 });
        await p.waitForTimeout(500);
      };
      await p.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click(); await snap(p, 'Лучи: карточка', ord);
      await land(() => p.locator('.drawer .r3-all').click()); await snap(p, 'Лучи: попали или нет', ord);
      await p.locator('.r2-dock button', { hasText: 'Попали все' }).click(); await p.waitForTimeout(300); await snap(p, 'Лучи: попали', ord);
      await land(() => p.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click()); await snap(p, 'Лучи: урон', ord, 'roll');
      await p.locator('.r2-die').nth(1).click(); await p.locator('.r2-die').nth(4).click(); await p.waitForTimeout(400); await snap(p, 'Лучи: выбраны кубики', ord);
      await p.context().close();
    },
    // дверь и дорожка лежат в двух нажатиях от листа: общий обход доходит до них не всегда, смотря кто первым исчерпал счёт похожих кнопок
    async 'обучение'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=fight'); await tap(p, '.ft-help', 350); await snap(p, 'Обучение', ord);
      await tap(p, '.drawer.is-in .lr-door', 350); await snap(p, 'Обучение: дорожка', ord);
      await p.context().close();
    },
    async 'волна'(ord) {
      const p = await newPage(null);
      await stand(p, 'tab=fight'); await tap(p, '.foot-stocks'); await tap(p, '.drawer-layer .p2-st[data-res="own-surge"]', 350); await snap(p, 'Волна дикой магии', ord);
      const go = p.locator('.drawer .go:visible', { hasText: 'к20' }).first(); if (await go.count()) { await tap(p, go, 500); await snap(p, 'Волна дикой магии', ord); }
      await p.context().close();
    },
  };

  /** @type {[string, () => Promise<void>][]} */
  const jobs = [
    ...Object.entries(OWN).map(([n, f], i) => /** @type {[string, () => Promise<void>]} */ ([n, () => f(100 + i)])),
    ...WALKS.map((j, i) => /** @type {[string, () => Promise<void>]} */ ([`${j.q} ${j.side || ''}`, () => crawl(j, i)])),
  ].filter(([n]) => !o.only || o.only.test(n));
  let next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (next < jobs.length) {
      const [n, f] = jobs[next++], t = Date.now();
      try { await f(); } catch (e) { bad.push(`${n}: ${String(/** @type {Error} */ (e).message).split('\n')[0].slice(0, 200)}`); }
      say(`${n}: ${Math.round((Date.now() - t) / 1000)} с`);
    }
  }));
  await calm.close(); await dicey.close(); await server.close();
  pieces.sort((a, b) => a.ord - b.ord);
  return { pieces, bad, rules: [...rules].sort(), odd: [...odd] };
}
