// Планшет и компьютер, руками тестировщика (находки ШЭ-1…15, 2026-12-27):
//  — повернул или сузил окно посреди броска и посреди урока: ничего не закрылось, урок показывает на живое место;
//  — одними клавишами от поиска до «Готово»; Enter после мыши, двойное нажатие, Esc в сумке, хиты сразу с клавиш;
//  — низкое окно (масштаб 125–150%): всё достаётся прокруткой, закладки сумки целые;
//  — слова на плитках посохов целиком; герои на главной листаются точкой и колесом, «Настройки» закрываются по Esc;
//  — вещь, которую сюда нельзя, не зажигает место.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @typedef {import('playwright').Page} Page */

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {string} q @param {number} w @param {number} h @param {boolean} [touch] */
async function open(q, w, h, touch = false) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + q);
  await waitReady(page);
  return { ctx, page, errors };
}
const SHEET = 'stand/sheet/?tab=fight&hero=';
const tile = (/** @type {Page} */ page, /** @type {string} */ name) => page.locator('.sheet-pane:not(.w-p2) .ft-card', { hasText: name }).first();
const card = (/** @type {Page} */ page) => page.locator('.drawer-layer:not([hidden]) > .drawer:not(.is-out)');
const roll = (/** @type {Page} */ page) => page.locator('.r2-layer:not([hidden]):not(.is-leaving)');
const mode = (/** @type {Page} */ page, /** @type {string} */ m) => page.waitForFunction((x) => (document.querySelector('.sheet')?.getAttribute('data-wide') || '') === x, m);
const frames = (/** @type {Page} */ page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('бросок переживает поворот планшета и сужение окна', async () => {
  for (const [a, b, m] of /** @type {[number[], number[], string][]} */ ([[[820, 1180], [1180, 820], 'land'], [[1440, 900], [640, 900], '']])) {
    const { ctx, page, errors } = await open(SHEET, a[0], a[1], true);
    // к20 без 1 и 20: на единице остаётся одно тихое «Готово», и каждый десятый прогон падал зря (2026-12-31)
    await page.evaluate(() => {
      const real = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (/** @type {any} */ x) => { if (!(x instanceof Uint32Array) || x.length !== 1) return real(x); x[0] = 11; return x; };
    });
    await tile(page, 'Огненный снаряд').click();
    await card(page).first().waitFor();
    await page.setViewportSize({ width: b[0], height: b[1] });
    await mode(page, m);
    await frames(page);
    assert.equal(await card(page).count(), 1, `${a} → ${b}: описание закрылось само`);
    await card(page).locator('.go:not(.go-soft)').first().click();
    await roll(page).waitFor();
    await page.setViewportSize({ width: a[0], height: a[1] });
    await page.waitForFunction((x) => document.querySelector('.sheet')?.getAttribute('data-wide') !== x, m);
    await frames(page);
    assert.equal(await roll(page).count(), 1, `${b} → ${a}: окно броска закрылось само`);
    // выпало 12: «Попал»
    await page.locator('.r2-foot .go:not(.go-soft)').first().click();
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('урок после поворота показывает на то место, которое есть на экране', async () => {
  const { ctx, page, errors } = await open(SHEET, 1180, 820, true);
  await page.evaluate(async (url) => {
    const [{ runLesson }, { lessonOf }, { standRules }] = await Promise.all([import(url + 'engine/ui/learn/run.js'), import(url + 'engine/ui/learn/plan.js'), import(url + 'stand/sheet/rules.js')]);
    /** @type {any} */ (window).LEARN = runLesson(document.getElementById('app'), { rules: standRules(), lesson: lessonOf('read'), onEnd: () => {} });
  }, server.appUrl);
  const alive = () => page.waitForFunction(() => {
    const t = /** @type {any} */ (window).LEARN?.target, r = t?.isConnected && t.getBoundingClientRect();
    return !!r && r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1;
  }, null, { timeout: 15000 });
  await alive();
  for (const [w, h, m] of /** @type {[number, number, string][]} */ ([[820, 1180, 'port'], [640, 900, ''], [1440, 900, 'desk']])) {
    await page.setViewportSize({ width: w, height: h });
    await mode(page, m);
    await alive();
    assert.equal(await page.locator('.learn').count(), 1, `${w}×${h}: урок закрылся`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('компьютер одними клавишами: поиск, бросок, «Попал», урон, «Готово»', async () => {
  const { ctx, page, errors } = await open(SHEET, 1440, 900);
  // настоящие нажатия русских букв: keyboard.type вставляет их мимо клавиш
  const cdp = await ctx.newCDPSession(page);
  for (const ch of 'огн') {
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
  }
  await page.locator('.w-hit').first().waitFor();
  const first = await page.locator('.w-hit').first().textContent();
  await page.keyboard.press('ArrowDown');
  assert.notEqual(await page.locator('.w-hit').first().textContent(), first, 'стрелка не перешла к следующей находке');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await card(page).first().waitFor();
  await page.keyboard.press('Enter');
  await roll(page).waitFor();
  // дальше Enter ведёт до конца сам, сколько бы шагов ни было
  for (let i = 0; i < 40 && await roll(page).count(); i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
  }
  assert.equal(await roll(page).count(), 0, 'Enter не довёл бросок до конца');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('на кубике 1: осталось одно тихое «Мимо», Enter жмёт его и доводит бросок до конца', async () => {
  const { ctx, page, errors } = await open(SHEET, 1440, 900);
  // к20 всегда 1; числа при этом разные: из той же случайности складываются номера бросков
  await page.evaluate(() => {
    const real = crypto.getRandomValues.bind(crypto);
    let k = 0;
    crypto.getRandomValues = (/** @type {any} */ x) => { if (!(x instanceof Uint32Array) || x.length !== 1) return real(x); x[0] = 20 * ++k; return x; };
  });
  await tile(page, 'Огненный снаряд').click();
  await card(page).first().waitFor();
  await page.keyboard.press('Enter');
  await roll(page).waitFor();
  // слушаем само нажатие: кнопка успевает появиться между взглядом проверки и Enter, и взгляд её пропускал
  await page.evaluate(() => document.addEventListener('click', (e) => {
    const b = /** @type {HTMLElement} */ (e.target).closest?.('.r2-foot .r2-step:only-child');
    if (b?.textContent === 'Мимо') /** @type {any} */ (window).MISS = true;
  }, true));
  for (let i = 0; i < 40 && await roll(page).count(); i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
  }
  assert.equal(await roll(page).count(), 0, 'на единице Enter не довёл бросок до конца');
  assert.ok(await page.evaluate(() => /** @type {any} */ (window).MISS), 'единица не выпала: проверка ничего не проверила');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('мышь и клавиши вместе: Enter после нажатия, двойное нажатие, хиты, Esc в сумке', async () => {
  const { ctx, page, errors } = await open(SHEET, 1440, 900);
  const spell = tile(page, 'Огненный снаряд');
  await spell.dblclick();
  await page.waitForTimeout(700);
  assert.equal(await card(page).count(), 1, 'второе нажатие мыши закрыло описание');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.drawer-layer:not([hidden]) > .drawer:not(.is-out)'));
  await spell.click();
  await card(page).first().waitFor();
  await page.keyboard.press('Enter');
  await roll(page).waitFor();
  await page.goto(server.appUrl + SHEET);
  await waitReady(page);
  // Enter сразу за нажатием, пока карточка ещё выезжает: на медленной машине он терялся
  await tile(page, 'Огненный снаряд').evaluate((el) => {
    /** @type {HTMLElement} */ (el).click();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  });
  await roll(page).waitFor();
  await page.goto(server.appUrl + SHEET);
  await waitReady(page);

  await page.locator('.vit-hp').first().click();
  await card(page).first().waitFor();
  await page.keyboard.type('12');
  assert.equal(await page.locator('.fld-num').first().inputValue(), '12', 'число хитов ушло мимо поля');

  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  await waitReady(page);
  const find = page.locator('.b2-find input');
  await find.fill('кинжал');
  await page.keyboard.press('Escape');
  assert.equal(await find.inputValue(), '', 'Esc не очистил поиск в сумке');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('низкое окно: клавиши живы, «Бой» достаётся целиком, закладки сумки не срезаны', async () => {
  const { ctx, page, errors } = await open(SHEET + 'wiz20', 1024, 576);
  await page.keyboard.press('3');
  await page.waitForFunction(() => document.querySelector('.tab.is-on')?.getAttribute('data-tab') !== 'fight');
  for (const [w, h] of [[1024, 576], [853, 480], [1093, 500]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(server.appUrl + SHEET + 'wiz20');
    await waitReady(page);
    await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
    const lost = await page.evaluate(() => {
      const s = /** @type {HTMLElement} */ (document.querySelector('.ft-side'));
      s.scrollTop = s.scrollHeight;
      const end = /** @type {HTMLElement} */ (document.querySelector('.ft-cls')).getBoundingClientRect().bottom;
      return Math.round(end - s.getBoundingClientRect().bottom);
    });
    assert.ok(lost <= 1, `${w}×${h}: низ умений класса не достать, не хватает ${lost}`);
  }
  for (const [w, h] of [[1280, 590], [1366, 640], [1280, 720], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(server.appUrl + 'stand/sheet/?tab=bag&hero=wiz20');
    await waitReady(page);
    await frames(page);
    const tabs = await page.evaluate(() => {
      const p = /** @type {HTMLElement} */ (document.querySelector('.w-p2')).getBoundingClientRect();
      return [...document.querySelectorAll('.w-p2 .side-t')].map((e) => e.getBoundingClientRect()).map((r) => ({ h: Math.round(r.height), cut: r.bottom > p.bottom + 1 }));
    });
    assert.ok(tabs.length > 1, 'закладок сумки нет');
    assert.deepEqual(tabs.filter((t) => t.cut || t.h < 43), [], `${w}×${h}: закладки сумки срезаны`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('главная на компьютере: точка и колесо листают героев, «Настройки» закрываются по Esc', async () => {
  const { ctx, page, errors } = await open('', 1440, 900);
  await ctx.route(/supabase\.co/, (r) => r.abort());
  for (const [sample, name] of [['sorc5', 'Первый'], ['wiz20', 'Второй']]) {
    await page.goto(server.appUrl + '?sample=' + sample);
    await page.waitForURL(/[?&]h=/);
    await waitReady(page);
    const id = new URL(page.url()).searchParams.get('h') || '';
    await page.goto(server.appUrl);
    await waitReady(page);
    await page.evaluate(([x, n, s]) => {
      localStorage.removeItem('app-sample:' + s);
      const k = 'app-hero:' + x, r = JSON.parse(localStorage.getItem(k) || '');
      r.hero.who.name = n;
      localStorage.setItem(k, JSON.stringify(r));
      localStorage.setItem('app-heroes', JSON.stringify(JSON.parse(localStorage.getItem('app-heroes') || '[]').map((/** @type {any} */ h) => (h.id === x ? { ...h, name: n } : h))));
    }, [id, name, sample]);
  }
  await page.goto(server.appUrl);
  await waitReady(page);
  const on = () => page.evaluate(() => [...document.querySelectorAll('.hm-dots i')].findIndex((e) => e.classList.contains('is-on')));
  const was = await on();
  assert.ok(was >= 0, 'точек нет');
  const dot = await page.locator('.hm-dots i').nth(1 - was).boundingBox();
  assert.ok(dot);
  await page.mouse.click(dot.x + dot.width / 2, dot.y + dot.height / 2);
  await page.waitForFunction((n) => document.querySelectorAll('.hm-dots i')[n].classList.contains('is-on'), 1 - was);
  const strip = await page.locator('.hm-strip').boundingBox();
  assert.ok(strip);
  await page.mouse.move(strip.x + strip.width / 2, strip.y + strip.height / 2);
  await page.waitForTimeout(700);
  await page.mouse.wheel(0, was ? 100 : -100);
  await page.waitForFunction((n) => document.querySelectorAll('.hm-dots i')[n].classList.contains('is-on'), was);
  await page.locator('.hm .ft-gear').click();
  await page.locator('.home-shelf.is-open').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.home-shelf.is-open'));
  assert.deepEqual(errors.filter((e) => !/ERR_/.test(e)), []);
  await ctx.close();
});

test('плитки посохов: слова целиком, без «ответный удар: д…»', async () => {
  const { ctx, page, errors } = await open(SHEET + 'wiz20', 1440, 900);
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  const cut = await page.evaluate(() => [...document.querySelectorAll('.ft-card .ft-hint, .ft-card small')]
    .filter((e) => /взрыв|ответный/.test(e.textContent || '') && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
  assert.deepEqual(cut, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('перетаскивание: место загорается только под вещью, которую туда можно', async () => {
  const { ctx, page, errors } = await open('stand/sheet/?tab=bag&hero=wiz20', 1440, 900);
  /** Подержать вещь над местом. @param {string} name @param {string} over */
  const hold = async (name, over) => {
    const a = await page.locator('.b2-list .ft-card[data-uid]', { hasText: name }).first().boundingBox();
    const b = await page.locator(over).first().boundingBox();
    assert.ok(a && b, `нет «${name}» или места`);
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
    const lit = await page.locator('.w-over').count();
    await page.mouse.move(2, 2, { steps: 2 });
    await page.mouse.up();
    return lit;
  };
  await page.waitForSelector('.b2-list .ft-card[data-uid]');
  assert.equal(await hold('Арбалетные болты', '.sheet-pane [data-hand="off"]'), 0, 'болты в руку нельзя, а место горит');
  assert.equal(await hold('палочка молний', '.sheet-pane [data-hand="off"]'), 1, 'палочку в руку можно, а место не горит');
  assert.deepEqual(errors, []);
  await ctx.close();
});
