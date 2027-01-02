// Учебная тревога, участок «Броски», окно с кубиками (2027-01-02; без кубиков — alarm-rolls.test.js). Код окна и карточки
// броска нарочно портили по одному месту. То, чего не замечала ни одна проверка, сверяется здесь по самому герою: какие
// кубики записаны, что потрачено, что вернулось.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openRight } from '../helpers/magic.js';
import { PHONES } from '../helpers/phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { apply } from '../../engine/core/apply.js';
import { raceHero } from '../helpers/race-heroes.js';
import { clericHero } from '../helpers/clerics.js';
import { rogueHero } from '../helpers/rogues.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
// «Бросить» жмут сами проверки: решают до броска здесь же
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** Герой, с которым это уже случилось. @param {any} hero @param {any[]} cmds */
function withActs(hero, cmds) {
  const rules = standRules();
  let h = structuredClone(hero);
  for (const c of cmds) {
    const r = apply(h, c, rules);
    assert.equal(r.no, undefined, `${c.t}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}
/** Чародей «Дикой магии» 5 уровня с этой метамагией. @param {string[]} [meta] */
function sorc(meta) {
  const h = /** @type {any} */ (structuredClone(SORC5));
  if (meta) for (const lv of h.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = meta;
  return h;
}

/** @typedef {{page: import('playwright').Page, hero: () => Promise<any>, last: (kind?: string) => Promise<any>, feed: (v: number[]) => Promise<void>, lands: (act: () => Promise<any>) => Promise<void>, item: (t: string|RegExp) => Promise<void>, side: () => Promise<void>, card: (id: string) => Promise<void>, go: () => Promise<void>}} Win */
/**
 * Открыть лист с этим героем; кубики по заказу (feed, с единицы), кончились — 11, 12, … 17: ни 1, ни 20.
 * @param {any} hero @param {(p: Win) => Promise<void>} fn
 */
async function on(hero, fn) {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = /** @type {any} */ (window).FEED?.shift?.() ?? 10 + (k++ % 7);
      return a;
    };
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  assert.equal(await waitReady(page), '1');
  const now = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero);
  /** Сделать и дождаться, пока кубики лягут. @param {() => Promise<any>} act */
  const lands = async (act) => {
    const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
    await act();
    await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 30000 });
    await page.waitForTimeout(300);
  };
  await fn({
    page, hero: now, lands,
    last: async (kind) => (await now()).log.filter((/** @type {any} */ e) => !kind || e.kind === kind).at(-1),
    feed: (v) => page.evaluate((x) => { /** @type {any} */ (window).FEED = x; }, v.map((n) => n - 1)),
    // плитка «что применить» и кнопка в её описании
    item: async (t) => {
      // в длинных словах плитки стоят мягкие переносы: сравниваем без них
      const find = async () => (await page.locator('.tb-item:visible').allInnerTexts()).map((x) => x.replace(/\u00ad/g, '')).findIndex((x) => (typeof t === 'string' ? x.includes(t) : t.test(x)));
      for (let i = 0; i < 40 && await find() < 0; i++) await page.waitForTimeout(100);
      const n = await find();
      assert.ok(n >= 0, `нет плитки ${t}`);
      await page.locator('.tb-item:visible').nth(n).click();
      await page.locator('.tb-apply:visible').first().click();
    },
    side: async () => {
      await page.evaluate(() => {
        const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
        const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
        t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
        t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
      });
      await page.locator('.side-layer.is-open').waitFor();
      await page.waitForTimeout(300);
    },
    card: async (id) => {
      const tile = page.locator(`.ft-fields .ft-card[data-atk="${id}"]`).first();
      if (await tile.count()) await tile.click();
      else { await openRight(page); await page.locator(`.mg2 [data-spell="${id}"]:visible`).first().click(); }
      await page.locator('.drawer .r3-go').waitFor();
      await page.waitForTimeout(300);
    },
    go: () => lands(() => page.locator('.drawer .r3-go:visible, .r2-foot .r3-go:visible').last().click()),
  });
  assert.deepEqual(errors, []);
  await ctx.close();
}
const TIDES = 'tides-of-chaos';
/** Кнопка «Мастер сказал»: 1 преимущество, −1 помеха. @param {import('playwright').Page} page @param {number} v */
const mode = (page, v) => page.locator(`.tray-zone:visible .mode-sw-b[data-mode="${v}"]`).first().click();

test('до броска: «Отменить» снимает применённое, кубик один и умение цело', async () => {
  await on(sorc(), async ({ page, hero, last, item, card, go }) => {
    await card('fire-bolt');
    await item('Поток хаоса');
    await page.locator('.tb-item.is-on', { hasText: 'Поток хаоса' }).waitFor();
    await item('Поток хаоса');
    await page.locator('.tb-item.is-on').waitFor({ state: 'detached' });
    await go();
    assert.equal((await last('attack')).dice.length, 1);
    assert.equal((await hero()).state.res?.[TIDES] ?? 0, 0, '«Поток хаоса» не потрачен');
  });
});

test('до броска выбрали «Помеху»: применённое и включённое заранее преимущество снимается и не тратится', async () => {
  await on(sorc(), async ({ page, hero, last, item, card, go }) => {
    await card('fire-bolt');
    await item('Поток хаоса');
    await page.locator('.tb-item.is-on', { hasText: 'Поток хаоса' }).waitFor();
    await mode(page, -1);
    await go();
    const e = await last('attack');
    assert.equal(e.adv, -1);
    assert.equal(e.dice.length, 2);
    assert.equal(e.nat, Math.min(...e.dice.map((/** @type {any} */ d) => d.v)), 'в счёт меньший');
    assert.equal((await hero()).state.res?.[TIDES] ?? 0, 0, '«Поток хаоса» цел');
  });
  await on(withActs(sorc(), [{ t: 'use', act: TIDES }]), async ({ page, hero, last, card, go }) => {
    assert.equal((await hero()).state.res[TIDES], 1);
    await card('fire-bolt');
    await mode(page, -1);
    await go();
    const e = await last('attack');
    assert.equal(e.adv, -1);
    assert.equal(e.dice.length, 2);
    assert.equal((await hero()).state.res?.[TIDES] ?? 0, 0, 'включённое заранее вернулось');
  });
});

test('«Забыли помеху»: кубик лежит, помеха добавляет второй, а умение, давшее преимущество, возвращается', async () => {
  await on(sorc(), async ({ page, hero, last, item, side, go, lands }) => {
    await side();
    await page.locator('.side-r[data-skill="insight"]').click();
    await page.locator('.r2-foot .r3-go').waitFor();
    await item('Поток хаоса');
    await go();
    assert.equal((await last('skill')).adv, 1);
    const was = (await last('skill')).dice.map((/** @type {any} */ d) => d.v);
    await lands(() => mode(page, -1)).catch(() => {});
    const e = await last('skill');
    assert.equal(e.adv, -1);
    assert.deepEqual(e.dice.map((/** @type {any} */ d) => d.v), was, 'кубики те же, в счёт теперь меньший');
    assert.equal(e.nat, Math.min(...was));
    assert.equal((await hero()).state.res?.[TIDES] ?? 0, 0, '«Поток хаоса» вернулся');
  });
});

test('луч лежит, мастер вспомнил про помеху: падает второй кубик, в счёт меньший', async () => {
  await on(sorc(), async ({ page, feed, last, card, go, lands }) => {
    await card('scorching-ray');
    await feed([15]);
    await go();
    await feed([6]);
    await lands(() => mode(page, -1));
    const e = await last('attack');
    assert.deepEqual(e.dice.map((/** @type {any} */ d) => d.v), [15, 6]);
    assert.equal(e.nat, 6);
  });
});

test('Преобразованное заклинание: летит тот вид урона, который выбрали', async () => {
  await on(sorc(['transmuted', 'empowered']), async ({ hero, last, item, card, go }) => {
    await card('fireball');
    await item('Преобразованное заклинание: звук');
    await go();
    assert.deepEqual((await last('dmg')).tags.slice(0, 1), ['snd']);
    assert.equal((await hero()).state.res['sorcery-points'], 1);
  });
});

test('Ускоренное и следом Усиленное: бонусное действие остаётся бонусным, единицы списаны за оба, перебрасываются выбранные', async () => {
  const h = withActs(sorc(['quickened', 'empowered']), [{ t: 'fight.start' }, { t: 'turn.start' }]);
  await on(h, async ({ page, hero, last, card, go, lands }) => {
    await card('fireball');
    await page.locator('.drawer [data-with="quickened"]').click();
    await go();
    await page.locator('.r2-die').nth(7).waitFor();
    await page.locator('.r2-zone .tb-item', { hasText: 'Усиленное' }).click();
    await page.locator('.r2-die').nth(2).click();
    await page.locator('.r2-die').nth(5).click();
    await lands(() => page.locator('.r2-zone .tb-apply').click());
    assert.deepEqual((await last('dmg')).dice.map((/** @type {any} */ d) => d.was !== undefined), [false, false, true, false, false, true, false, false]);
    const s = (await hero()).state;
    assert.equal(s.res['sorcery-points'], 3, 'две единицы за Ускоренное и одна за Усиленное');
    assert.ok(s.turn.used.bonus, 'бонусное действие потрачено');
    assert.ok(!s.turn.used.action, 'действие осталось');
  });
});

test('до броска не предлагают того, после чего этот удар уже не сделать', async () => {
  const h = rogueHero(5);
  h.bag.items = [{ uid: 'r1', id: 'dagger', eq: 'main', rdy: true }, { uid: 'r2', id: 'dagger', eq: 'off', rdy: true }];
  const turn = [{ t: 'fight.start' }, { t: 'turn.start' }];
  const aim = async (/** @type {import('playwright').Page} */ page) => (await page.locator('.drawer .tb-item').allInnerTexts()).some((t) => t.replace(/\u00ad/g, '').includes('Точное прицеливание'));
  await on(withActs(h, turn), async ({ page, card }) => {
    await card('r1');
    assert.equal(await aim(page), true, 'к удару действием подходит');
  });
  await on(withActs(h, [...turn, { t: 'attack', with: 'r1' }]), async ({ page, card }) => {
    await card('r2');
    assert.equal(await aim(page), false, 'второй удар сам бонусное действие, прицеливание его отняло бы');
  });
});

/** Левая шторка: нажать навык, окно ждёт «Бросить». @param {Win} w @param {string} id */
async function skill({ page, side }, id) {
  await side();
  await page.locator(`.side-r[data-skill="${id}"]`).click();
  await page.locator('.r2-foot .r3-go').waitFor();
}
/** Кости, прибавленные к броску. @param {any} e */
const plus = (e) => (e.plus || []).filter((/** @type {any} */ p) => p.d).map((/** @type {any} */ p) => p.d);

test('до броска: «Указание» и кость барда прибавлены к этому броску и ушли с ним', async () => {
  const cleric = clericHero('life', { n: 5 });
  cleric.bag.items = [];
  await on(cleric, async (w) => {
    await skill(w, 'insight');
    await w.item('Указание');
    await w.go();
    assert.deepEqual(plus(await w.last('skill')), [4]);
    assert.equal((await w.hero()).state.act?.some((/** @type {any} */ a) => a.id === 'guidance') ?? false, false, '«Указание» потрачено');
  });
  await on(withActs(cleric, [{ t: 'eff.add', gift: 'bardic-inspiration', die: 8, by: 'Бард' }]), async (w) => {
    await skill(w, 'insight');
    await w.item('Вдохновение барда');
    await w.go();
    assert.deepEqual(plus(await w.last('skill')), [8]);
    assert.equal((await w.hero()).state.act?.some((/** @type {any} */ a) => a.gift === 'bardic-inspiration') ?? false, false, 'кость барда потрачена');
  });
});

test('до броска: «Улучшение характеристики» накладывается той характеристикой, которую проверяют', async () => {
  const h = clericHero('life', { n: 5 });
  h.bag.items = [];
  h.state.prep.cleric.push('enhance-ability');
  await on(h, async (w) => {
    await skill(w, 'insight');
    await w.item('Улучшение характеристики');
    await w.go();
    const e = await w.last('skill'), s = (await w.hero()).state;
    assert.equal(e.adv, 1);
    assert.equal(e.dice.length, 2);
    assert.equal(s.slots.used[2], 2, 'ячейка второго круга потрачена');
    assert.equal(s.act.find((/** @type {any} */ a) => a.id === 'enhance-ability').opts.way, 'wis');
  });
});

test('вдохновение при двух к20: перебрасывается тот, которого коснулись', async () => {
  const h = sorc();
  h.state.insp = 1;
  await on(h, async (w) => {
    await skill(w, 'insight');
    await w.item('Поток хаоса');
    await w.go();
    const was = (await w.last('skill')).dice.map((/** @type {any} */ d) => d.v);
    assert.notEqual(was[0], was[1]);
    await w.page.locator('.r2-die[data-ref="0:1"]').click();
    await w.lands(() => w.page.locator('.r2-zone .tb-apply').click());
    const e = await w.last('skill');
    assert.deepEqual(e.dice.map((/** @type {any} */ d) => d.was), [undefined, was[1]]);
    assert.equal(e.dice[0].v, was[0]);
    assert.equal(e.nat, Math.max(...e.dice.map((/** @type {any} */ d) => d.v)));
    assert.equal((await w.hero()).state.insp || 0, 0);
  });
});

test('«Сохранить лицо +3» прибавляет к проверке три', async () => {
  await on(raceHero('hobgoblin'), async ({ page, hero, last, side, go, item }) => {
    await side();
    await page.locator('.side-r[data-skill="insight"]').click();
    await page.locator('.r2-foot .r3-go').waitFor();
    await go();
    const was = await last('skill');
    await item(/Сохранить лицо[\s\S]*прибавить 3/);
    await page.waitForFunction((t) => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).total !== t, was.total);
    const e = (await hero()).log.find((/** @type {any} */ x) => x.id === was.id);
    assert.equal(e.total, was.total + 3);
    assert.equal(Number(await page.locator('.r2-v').first().innerText()), was.total + 3);
  });
});

test('шторка: бросок с вдохновением закрыли крестиком, вдохновение цело и по-прежнему включено', async () => {
  const h = sorc();
  h.house.rules.insp_any = false;
  h.state.insp = 1;
  await on(h, async ({ page, hero, last, side, go }) => {
    await page.click('.insp-star');
    await page.locator('.drawer .use-btn', { hasText: 'Бросить с вдохновением' }).click();
    await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
    await side();
    await page.locator('.side-r.is-save').first().click();
    await page.locator('.r2-foot .r3-go').waitFor();
    await page.locator('.r2-layer .r2-x').click();
    await page.locator('.r2-layer').waitFor({ state: 'hidden' });
    assert.equal((await hero()).state.insp, 1);
    await page.locator('.side-r.is-save').first().click();
    await page.locator('.r2-foot .r3-go').waitFor();
    await go();
    assert.equal((await last('save')).dice.length, 2, 'следующий бросок всё так же с вдохновением');
    assert.equal((await hero()).state.insp || 0, 0);
  });
});

test('лучи вместе: урон от метки получает только луч, которому назвали эту цель', async () => {
  const lock = {
    fmt: 1, id: 'alarm-lock', edition: '2014', books: 'all', who: { name: 'Проба' },
    build: { gen: 'array', base: { str: 8, dex: 14, con: 13, int: 10, wis: 12, cha: 15 }, race: 'human', bg: 'acolyte', picks: {},
      lv: Array.from({ length: 5 }, (_, i) => ({ cls: 'warlock', hp: i ? 'avg' : 'max', ...(i ? {} : { sub: 'the-fiend' }), picks: i ? {} : { 'warlock-cantrips': ['eldritch-blast', 'mage-hand'], 'warlock-spells': ['hex', 'hellish-rebuke'] } })) },
    state: { hp: { cur: 30, temp: 0 }, foes: [{ id: 'f1', n: 'Орк', hp: { cur: 100, max: 100 } }] }, bag: { items: [] },
  };
  await on(withActs(lock, [{ t: 'cast', spell: 'hex', slot: 3, opts: { foe: 'f1', way: 'str' } }]), async ({ page, hero, card, lands }) => {
    await card('eldritch-blast');
    await lands(() => page.locator('.drawer .r3-all').click());
    const n = (await hero()).log.length;
    await page.locator('.r2-dock .mode-sw-b', { hasText: 'Орк' }).click();
    await page.locator('.r2-foot .r2-btn:visible', { hasText: /^Попал$/ }).click();
    await page.waitForTimeout(300);
    await page.locator('.r2-dock .mode-sw-b', { hasText: 'Другой' }).click();
    await page.locator('.r2-foot .r2-btn:visible', { hasText: /^Попал$/ }).click();
    await lands(() => page.locator('.r2-layer button:visible', { hasText: 'Бросить урон' }).first().click());
    const dmg = (await hero()).log.slice(n).filter((/** @type {any} */ e) => e.kind === 'dmg');
    assert.deepEqual(dmg.map((/** @type {any} */ e) => e.tags?.[0]).sort(), ['force', 'force', 'necro'], 'некротический урон метки один');
  });
});
