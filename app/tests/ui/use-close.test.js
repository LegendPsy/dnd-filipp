// Применили — карточка закрылась сама (Алексей 2026-12-23: «какие-то закрываются сразу после использования, какие-то ещё
// остаются вкладки открытыми, например, лунный луч или огонь феи… я хочу, чтобы все после использования закрывались»;
// «когда друид превратился… передо мной все еще открыта вкладка дикого облика… нужно везде искать»).
// Правило одно: closeUsed в engine/ui/sheet.js. Здесь: заклинания без броска, умения и заклинания с выбором; карточка
// остаётся, только пока дело не кончено: вопрос, отказ с кнопкой «что сделать», оплаченная атака.
// Облики: tests/ui/form.test.js. Окно броска и вещи: tests/ui/use2.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { openRight, bookLine } from '../helpers/magic.js';
import { PHONES } from '../helpers/phones.js';
import { NOTICE } from '../helpers/notice.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { DRUID14 } from '../../samples/druid14.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} own */
async function sheet(own) {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, own);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  const fight = async () => {
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
  };
  const open = async () => {
    await fight();
    await openRight(page);
  };
  return { ctx, page, errors, open, fight };
}

/** Открыть карточку плитки из «Всех умений». @param {import('playwright').Page} page @param {string} tile @param {string} id */
async function card(page, tile, id) {
  await page.locator(`.mg2 .ft-card[data-tile="${tile}"][data-${tile}="${id}"]`).first().evaluate((b) => /** @type {HTMLElement} */ (b).click());
  await page.locator('.drawer.is-in .use-btn').first().waitFor();
}

const gone = (/** @type {import('playwright').Page} */ page) => page.locator('.drawer-layer').waitFor({ state: 'hidden', timeout: 5000 });

/** Нажать первый настоящий ответ во всех окошках-вопросах подряд. @param {import('playwright').Page} page */
async function answer(page) {
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(300);
    const did = await page.evaluate((sel) => {
      const n = document.querySelector(sel);
      const b = /** @type {HTMLElement[]} */ ([...(n?.querySelectorAll('button') || [])]).find((x) => x.offsetHeight && !/** @type {any} */ (x).disabled && !/Отмен|Назад|Закрыть|Оставить|Не сейчас/.test(x.textContent || ''));
      b?.click();
      return !!b;
    }, NOTICE);
    if (!did) return;
  }
}

test('заклинания без броска: «Лунный луч», «Огонь фей» и прочие закрывают карточку, Сл держится у «Держу»', async () => {
  const { ctx, page, errors, open } = await sheet(DRUID14);
  for (const id of ['moonbeam', 'faerie-fire', 'pass-without-trace', 'spike-growth']) {
    await open();
    const tile = await page.locator(`.mg2 .ft-card[data-spell="${id}"]`).first().getAttribute('data-tile');
    await card(page, String(tile), id);
    // пока задан вопрос «Чем наложить», карточка под ним стоит
    await page.locator('.drawer.is-in .use-btn').first().click();
    await page.locator(NOTICE).waitFor();
    assert.equal(await page.locator('.drawer-layer.is-open').count(), 1, `${id}: вопрос не закрывает карточку`);
    await answer(page);
    await gone(page);
    // шторка ещё открыта, а «Держу» под ней: концентрация защёлкнется живым эффектом, когда лист снова виден
    await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.magic.close());
    await still(page);
    // спасбросок цели бросают каждый ход, а карточка закрылась: Сл видна на «Бое»
    if (id === 'moonbeam' || id === 'faerie-fire') assert.match(await page.locator('.ft-now').textContent() || '', /Сл \d+/, id);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ОДИН ХОД НА ВСЁ С ВЫБОРОМ СУЩЕСТВА (Алексей 2026-12-23, «Дикий спутник»: «это окно закрывается, открывается новое окно…
// и после того, как ты призвал, все предыдущие окошки закрываются»): описание → кнопка называет выбор → окно выбора → всё ушло.
test('призыв и облик: описание уходит, на его месте выбор, выбрали — закрылось всё', { timeout: 180000 }, async () => {
  const { ctx, page, errors, open } = await sheet(DRUID14);
  for (const [tile, id, word] of /** @type {[string, string, string][]} */ ([
    ['act', 'wild-companion', 'Выбрать спутника'],
    ['act', 'wild-shape-bonus', 'Выбрать облик'], // Круг Луны: плитка одна, на ней то, чем сейчас можно, — бонусное
    ['spell', 'conjure-animals', 'Выбрать, кого призвать'],
    ['spell', 'conjure-woodland-beings', 'Выбрать, кого призвать'],
    ['spell', 'conjure-elemental', 'Выбрать, кого призвать'],
  ])) {
    await open();
    await card(page, tile, id);
    assert.equal((await page.locator('.drawer.is-in .use-btn-n, .drawer.is-in .use-btn').first().innerText()).trim().split('\n')[0], word, id);
    await page.locator('.drawer.is-in .use-btn').first().click();
    await answer(page);
    await page.locator('.drawer.is-in [data-creature]').first().waitFor();
    assert.equal(await page.locator('.drawer.is-in .use-btn, .drawer.is-in .tk-facts').count(), 0, `${id}: описания в окне выбора нет`);
    assert.equal(await page.locator('.drawer.is-in').count(), 1, `${id}: окно одно`);
    await page.locator('.drawer.is-in [data-creature]').first().click();
    await page.locator('.drawer.is-in .pk-go').click();
    await gone(page);
    const st = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
    assert.ok(st.form || st.sum?.length, `${id}: дело сделано`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Снимок Алексея 2026-12-23, «Поиск фамильяра» из книги ритуалом: список раскрывался прямо под описанием. И призыв, где
// существо выбирают уже после броска («Призыв низших демонов»): окно выбора оставалось открытым.
test('фамильяр ритуалом из книги и демоны после броска: выбор своим окном, потом закрылось всё', { timeout: 120000 }, async () => {
  const { WIZ20 } = await import('../../samples/wiz20.js');
  for (const [id, prep, word] of /** @type {[string, string[], string][]} */ ([
    ['find-familiar', [], 'Выбрать фамильяра'],
    ['summon-lesser-demons', ['summon-lesser-demons'], 'Бросить 1к6'] /* сколько придёт, решает кубик: выбор после него */,
  ])) {
    const own = /** @type {any} */ (structuredClone(WIZ20));
    own.state = { ...(own.state || {}), prep: { ...(own.state?.prep || {}), wizard: prep } };
    own.bag.items.push({ uid: 'cmp1', name: 'Компонент', comp: id, n: 5 });
    const { ctx, page, errors, open, fight } = await sheet(own);
    // не подготовленный ритуал лежит в книге, подготовленное — в правой шторке
    if (prep.length) {
      await open();
      await page.locator(`.mg2 [data-spell="${id}"]`).first().evaluate((b) => /** @type {HTMLElement} */ (b).click());
    } else {
      await fight();
      await (await bookLine(page, id, 1)).click();
    }
    await page.locator('.drawer.is-in .use-btn', { hasText: word }).click();
    await answer(page);
    await page.locator('.drawer.is-in [data-creature]').first().waitFor();
    assert.equal(await page.locator('.drawer.is-in .use-btn, .drawer.is-in .tk-facts').count(), 0, `${id}: описания в окне выбора нет`);
    await page.locator('.drawer.is-in [data-creature]').first().click();
    await page.locator('.drawer.is-in .pk-go').click();
    await answer(page);
    await gone(page);
    assert.ok(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.sum?.length), `${id}: призван`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('отказ и оплаченная атака карточку не закрывают', async () => {
  const { ctx, page, open } = await sheet(DRUID14);
  await open();
  // «Дубинка» со скимитаром в руке: ложится только на дубинку или боевой посох
  await card(page, String(await page.locator('.mg2 .ft-card[data-spell="shillelagh"]').first().getAttribute('data-tile')), 'shillelagh');
  await page.locator('.drawer.is-in .use-btn').first().click();
  await page.locator('.drawer.is-in .fix-go').waitFor();
  assert.match(await page.locator('.drawer.is-in').textContent() || '', /только на оружие в руке/);
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 1);
  await ctx.close();
});

test('умения всех классов: применилось без броска — карточки нет', { timeout: 420000 }, async () => {
  const bundle = rules2014();
  /** @type {string[]} */
  const bad = [];
  let used = 0;
  const seen = new Set();
  for (const cls of ['barbarian', 'paladin', 'monk', 'sorcerer', 'artificer']) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls);
    /** @type {any} */
    let own;
    walk(subs[1 % subs.length].id, bundle, (l, h) => { if (l === 11) own = { ...structuredClone(h), who: { name: 'Герой' } }; }, cls);
    own.state = { ...own.state, hp: { cur: 20, temp: 0 } }; // ранен: здорового руками не лечат, кнопка об этом говорит
    const { ctx, page, open } = await sheet(own);
    await open();
    const ids = await page.locator('.mg2 .ft-card[data-tile="act"]').evaluateAll((l) => l.map((b) => String(/** @type {HTMLElement} */ (b).dataset.act)));
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      await open();
      await page.locator(`.mg2 .ft-card[data-act="${id}"]`).first().evaluate((b) => /** @type {HTMLElement} */ (b).click());
      await page.waitForTimeout(250);
      const use = page.locator('.drawer.is-in .use-btn').first();
      if (!await use.count()) continue; // пассивное
      const name = await page.locator('.drawer.is-in .drawer-title').innerText();
      await use.click();
      await answer(page);
      await page.waitForTimeout(450);
      const left = await page.evaluate(() => {
        const d = document.querySelector('.drawer-layer.is-open .drawer.is-in');
        if (!d) return '';
        // дело не кончено: отказ, ответ «попал или мимо», продолжение, вопрос, вид существа, кубики (лоток в проверке выключен)
        if (d.querySelector('.fix, [data-pend], [data-more], [data-creature]') || document.querySelector('.app-notice:not(.is-off)')) return 'ждёт';
        // «Чародейство»: сначала выбирают круг, кнопка так и говорит
        if (/^Выберите /.test(d.querySelector('.use-btn')?.textContent?.trim() || '')) return 'ждёт';
        const t = d.textContent || '';
        return /Выпало|Урон \d|Лечение \d|\d+ (огонь|урона)/.test(t) ? 'ждёт' : `осталась: ${t.replace(/\s+/g, ' ').slice(-120)}`;
      });
      if (!left) used++;
      else if (left !== 'ждёт') bad.push(`${cls}, «${name}» ${left}`);
    }
    await ctx.close();
  }
  assert.ok(used >= 15, `применилось и закрылось: ${used}`);
  assert.deepEqual(bad, []);
});
