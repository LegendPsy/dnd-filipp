// ЭФФЕКТЫ В ПОЛЕ БРОСКА (Алексей 2026-12-25: «все, что работает в поле бросков, то и разыгрывание должно в соответствии
// с этим полем бросков»). Эффект показывает бросок, а не меняет его:
//  — у каждого урона и лечения в книге есть свой рисунок и своё вещество, ни один не остался без них;
//  — каждая причина переброса бьёт кубик по-своему, вдохновение всегда звездой;
//  — после броска на столе от эффекта ничего не остаётся; «меньше движения» = эффекта нет, числа те же.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';
import { standRules } from '../../stand/sheet/rules.js';
import { lineOf } from '../../engine/ui/roll-fx/book.js';
import { FORMS as BASE } from '../../engine/ui/roll-fx/forms.js';
import { PART_FORMS } from '../../engine/ui/live/parts/rolls.js';
import { MATTER } from '../../engine/ui/roll-fx/matter.js';
import { STRIKE, strikeOf } from '../../engine/ui/roll-fx/change.js';
import { leadD20, leadDmg } from '../../engine/ui/roll-fx/lead.js';
import { handsHero } from '../helpers/feature-heroes.js';
import { past } from '../helpers/live.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const FORMS = { ...BASE, ...PART_FORMS };
const KINDS = ['fire', 'cold', 'elec', 'acid', 'poi', 'snd', 'force', 'necro', 'rad', 'psy', 'slash', 'pierce', 'blunt'];

test('у каждого заклинания с уроном есть рисунок и вещество', () => {
  const rules = standRules();
  let n = 0;
  for (const s of rules.spells.values()) {
    for (const m of KINDS) {
      const l = lineOf({ kind: 'dmg', of: s.id, tags: [m] }, rules);
      assert.ok(/** @type {any} */ (FORMS)[l.form], `${s.id}: нет рисунка ${l.form}`);
      assert.ok(/** @type {any} */ (MATTER)[l.m], `${s.id}: нет вещества ${l.m}`);
    }
    n++;
  }
  assert.ok(n > 400, `заклинаний ${n}`);
  for (const m of KINDS) assert.ok(FORMS[/** @type {keyof typeof FORMS} */ (lineOf({ kind: 'dmg', of: 'w1', tags: [m] }, rules, 'Укус').form)]);
  assert.equal(lineOf({ kind: 'heal', of: 'cure-wounds' }, rules).m, 'heal');
});

test('переброс: у каждой причины свой удар, вдохновение — звезда', () => {
  const want = { insp: 'star', 'insp:0': 'star', 'lucky-roll': 'coin', 'diamond-soul': 'palm', indomitable: 'slam', 'chronal-shift': 'rewind', empowered: 'empower', seeking: 'guide', piercer: 'pierce', 'savage-attacker': 'savage', 'stroke-of-luck': 'crown', 'halfling-lucky': 'wobble', 'что-то новое': 'flick' };
  for (const [why, way] of Object.entries(want)) {
    assert.equal(strikeOf(why), way, why);
    assert.equal(typeof /** @type {any} */ (STRIKE)[way], 'function', way);
  }
});

// Алексей 2026-12-26: у броска с несколькими усилениями играет он сам и первое выбранное, остальные считаются без эффекта.
test('несколько усилений: играет первое выбранное, сняли его — следующее, ничего не выбрали — первое сработавшее само', () => {
  const act = (/** @type {string} */ id) => ({ key: `act:${id}`, pre: [{ t: 'use', act: id }] }), spell = (/** @type {string} */ id) => ({ key: `act:spell:${id}`, pre: [{ t: 'cast', spell: id }] });
  const plus = (/** @type {string[]} */ ...l) => ({ kind: 'attack', plus: l.map((of) => ({ of, d: 4, v: 2 })) });
  const both = plus('guidance', 'bless');
  assert.deepEqual(leadD20(both, { on: [spell('bless'), spell('guidance')] }, []), { of: 'bless' });
  assert.deepEqual(leadD20(both, { on: [spell('guidance'), spell('bless')] }, []), { of: 'guidance' });
  assert.deepEqual(leadD20(plus('bless'), { on: [act('steady-aim')] }, ['bless']), { way: 'aim' }, 'выбранное раньше того, что действует само');
  assert.deepEqual(leadD20(plus('bless'), { on: [spell('bless'), act('tides-of-chaos')] }, []), { of: 'bless' }, 'поток хаоса вторым: кубик не рвётся');
  assert.deepEqual(leadD20(plus('potion-of-heroism'), { on: [act('potion-of-heroism-use')] }, []), { of: 'potion-of-heroism' });
  assert.deepEqual(leadD20({ kind: 'save', fate: true }, { on: [{ key: 'act:portent-self:17', pre: [{ t: 'use', act: 'portent-self' }] }] }, []), { way: 'fate' });
  assert.deepEqual(leadD20(plus('bless'), { on: [{ key: 'insp', patch: { insp: true } }] }, ['bless', 'rage']), { of: 'bless' }, 'преимущество рисунка не имеет и очередь не занимает');
  assert.deepEqual(leadD20({ kind: 'attack' }, { on: [{ key: 'end:tides-of-chaos', hide: true, pre: [{ t: 'act.end', id: 'tides-of-chaos' }] }] }, []), {}, 'поток хаоса сняли');
  assert.deepEqual(leadD20({ kind: 'attack' }, null, []), {});

  const hit = ['longsword', 'divine-favor', 'divine-smite', 'divine-smite-undead'].map((of) => ({ kind: 'dmg', of })), add = (/** @type {string} */ id) => ({ key: `add:${id}`, patch: { add: [{ act: id }] } });
  const plays = (/** @type {any[]} */ on) => hit.filter(leadDmg(hit, { cmd: { t: 'attack' }, on })).map((e) => e.of);
  assert.deepEqual(plays([add('divine-smite'), add('divine-smite-undead')]), ['longsword', 'divine-smite']);
  assert.deepEqual(plays([add('divine-smite-undead'), add('divine-smite')]), ['longsword', 'divine-smite-undead']);
  assert.deepEqual(plays([]), ['longsword', 'divine-favor']);
});

test('кара поверх благоволения в окне: рисунок у меча и у кары, кости благоволения падают просто так, а урон считается весь', async () => {
  const h = handsHero();
  h.state.prep = { ...h.state.prep, paladin: ['divine-favor'] };
  h.state.slots = { used: {} };
  h.bag = { items: [{ uid: 'fx', id: 'longsword', eq: 'main', rdy: true }] };
  // «Бросить» здесь жмёт проверка: пока урон не полетел, к нему выбирают кару
  const own = await launch({ tray: true, hold: true });
  const { page, errors, rolls } = await table({ from: own, hero: past(h, [{ t: 'cast', spell: 'divine-favor', slot: 1, opts: { self: true } }], 'паладин') });
  // чьи рисунки попросили: формы подменены на счётчик в той же странице
  await page.evaluate(async () => {
    const w = /** @type {any} */ (globalThis), at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/roll-fx/${f}.js`, location.href).href);
    const { FORMS } = await at('forms');
    w.DRAWN = [];
    for (const k of Object.keys(FORMS)) { const f = FORMS[k]; FORMS[k] = (/** @type {any} */ c) => { w.DRAWN.push(k); f(c); }; }
  });
  await page.locator('.ft-fields .ft-card[data-atk="fx"]').click();
  await rolls(() => page.locator('.drawer .r3-go').click());
  await page.locator('.r2-layer button:visible', { hasText: /^Попал/ }).first().click();
  await page.locator('.r2-zone .tb-item[data-key="add:divine-smite"]').click();
  await page.locator('.r2-zone .tb-apply').click();
  await rolls(() => page.locator('.r2-foot .r2-throw').click());
  const got = await page.evaluate(() => ({ drawn: /** @type {any} */ (window).DRAWN, of: /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').map((/** @type {any} */ e) => e.of) }));
  assert.deepEqual(got.of.slice().sort(), ['divine-favor', 'divine-smite', 'longsword']);
  assert.deepEqual(got.drawn, ['cut', 'smite']);
  assert.deepEqual(errors, []);
  await own.close();
});

/** Чародей на «Бое», холсты эффекта под присмотром. @param {{calm?: boolean, face?: number, hero?: any, from?: import('playwright').Browser}} [o] face — все к20 одной гранью; hero — другой герой; from — другой браузер */
async function table(o = {}) {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const hero = /** @type {any} */ (structuredClone(o.hero || SORC5));
  if (!o.hero) { hero.house.rules.insp_any = true; hero.state = { ...hero.state, insp: 1 }; }
  const ctx = await (o.from || browser).newContext({ ...phone.options, hasTouch: true, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(([h, face]) => {
    const w = /** @type {any} */ (globalThis);
    w.APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = face ? face - 1 : 10 + (k++ % 7);
      return a;
    };
    // сколько краски на холстах эффекта прямо сейчас и сколько было за всё время
    const small = document.createElement('canvas');
    small.width = small.height = 24;
    w.INK = () => {
      const g = /** @type {CanvasRenderingContext2D} */ (small.getContext('2d', { willReadFrequently: true }));
      g.clearRect(0, 0, 24, 24);
      for (const c of document.querySelectorAll('canvas.r2-fx')) if (/** @type {HTMLCanvasElement} */ (c).width) g.drawImage(/** @type {HTMLCanvasElement} */ (c), 0, 0, 24, 24);
      let n = 0;
      const px = g.getImageData(0, 0, 24, 24).data;
      for (let i = 3; i < px.length; i += 4) n += px[i];
      return n;
    };
    w.INK_MAX = 0;
    setInterval(() => { w.INK_MAX = Math.max(w.INK_MAX, w.INK()); }, 40);
  }, /** @type {const} */ ([hero, o.face || 0]));
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  /** @param {() => Promise<any>} act */
  const rolls = async (act) => {
    const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
    await act();
    await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 30000 });
  };
  /** Краска за время дела; потом стол снова чист. @param {() => Promise<any>} act */
  const ink = async (act) => {
    await page.evaluate(() => { /** @type {any} */ (window).INK_MAX = 0; });
    await rolls(act);
    const max = await page.evaluate(() => /** @type {any} */ (window).INK_MAX);
    await page.waitForFunction(() => /** @type {any} */ (window).INK() === 0, null, { timeout: 15000 });
    return max;
  };
  return { ctx, page, errors, rolls, ink };
}

/** Чародей бросает Палящий луч, оба луча попали. @param {{calm?: boolean}} [o] */
async function rays(o = {}) {
  const { ctx, page, errors, rolls, ink } = await table(o);
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await rolls(() => page.locator('.drawer .r3-all').click());
  await page.locator('.r2-dock button', { hasText: 'Попали все' }).click();
  const thrown = await ink(() => page.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click());
  const dmg = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').map((/** @type {any} */ e) => e.total));
  const first = await dmg();
  await page.locator('.r2-zone .tb-item[data-key^="insp"]').click();
  await page.locator('.r2-die').nth(1).click();
  const redone = await ink(() => page.locator('.r2-zone .tb-apply').click());
  const out = { thrown, redone, first, second: await dmg(), insp: await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.insp || 0), errors };
  await ctx.close();
  return out;
}

test('лучи и звезда вдохновения: эффект виден, потом стол чист, вдохновение ушло; «меньше движения» — эффекта нет', async () => {
  // По очереди: два объёмных стола сразу делят одну слабую машину GitHub, кадр там длится секунды, и один бросок
  // не укладывался в 30 секунд (2027-01-02)
  const live = await rays();
  const calm = await rays({ calm: true });
  for (const r of [live, calm]) { assert.deepEqual(r.errors, []); assert.equal(r.insp, 0, 'вдохновение потрачено'); assert.equal(r.first.length, r.second.length, 'бросков столько же'); }
  assert.ok(live.thrown > 0, 'лучи видны');
  assert.ok(live.redone > 0, 'удар звезды виден');
  assert.equal(calm.thrown + calm.redone, 0, 'эффекта нет');
});

// Алексей 2026-12-26: «Больше пассивного айдл эффекта сияния, восторга», у спасброска от смерти «больше ощущения что ты
// возвращаешься к жизни»: оба живут, пока кубик лежит, и уходят вместе с ним.
test('двадцатка сияет, пока лежит, и ничего не оставляет после закрытия', async () => {
  const { ctx, page, errors, rolls } = await table({ face: 20 });
  await page.locator('.ft-fields .ft-card[data-atk="fire-bolt"]').click();
  await rolls(() => page.locator('.drawer .r3-go').click());
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(900); assert.ok(await page.evaluate(() => /** @type {any} */ (window).INK()) > 0, 'сияет'); }
  // дальше урон: двадцатка уходит, а с ней и сияние
  await page.locator('.r2-foot .r2-btn', { hasText: /урон|Попал/i }).first().click();
  await page.locator('.r2-foot .r2-btn', { hasText: 'Готово' }).click();
  await page.locator('.r2-layer').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => /** @type {any} */ (window).INK() === 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
