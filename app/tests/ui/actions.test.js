// Одна кнопка «Действия» на «Бое» (просьба Алексея 2026-12-12): все общие действия боя в одной шторке,
// включая Провоцированную атаку (реакция, одна рукопашная) и Подготовку (условие словами, срабатывает реакцией;
// заклинание тратит ячейку сразу и держится концентрацией). Правила считает ядро (tests/core/ready-opp.test.js),
// здесь — что на экране всё доступно и ведёт к нужным командам. Снимки — в tests/out/actions-*.png.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/?tab=fight';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page */
const closeDrawer = async (page) => {
  // после применения окно закрывается само; закрываем рукой только то, что осталось
  await page.waitForTimeout(450);
  if (await page.locator('.drawer-layer.is-open').count()) await page.tap('.drawer-layer.is-open .drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
};

/** Шторка не вылезает вбок; кнопка видна. @param {import('playwright').Page} page */
const sideways = (page) => page.evaluate(() => {
  const d = document.querySelector('.drawer');
  return d ? d.scrollWidth > d.clientWidth + 1 : false;
});

test('Действия: подготовить заклинание, выпустить реакцией; провоцированная атака; всё через ядро', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  assert.match(String(await page.textContent('.ft-basic .foot-n')), /^Общие действия$/);

  // бой, мой ход
  await page.tap('.tab[data-tab=\"fight\"]'); // уже на «Бое»: повторное нажатие включает бой и ход

  // Подготовка: условие, «Заклинание», какое и какой ячейкой
  await page.tap('.ft-basic');
  await page.screenshot({ path: join(OUT_DIR, 'actions-1-list.png') });
  await page.tap('.drawer .ft-bact[data-basic="ready"] .ft-bact-h');
  await page.fill('.drawer .ft-bact[data-basic="ready"] .ft-input', 'орки войдут в дверь');
  await page.tap('.drawer .ft-bact[data-basic="ready"] .mode-sw-b[data-what="spell"]');
  const first = page.locator('.drawer .ft-bact[data-basic="ready"] .mode-sw-b[data-spell]').first();
  const spell = String(await first.getAttribute('data-spell'));
  await first.tap();
  await page.screenshot({ path: join(OUT_DIR, 'actions-2-ready.png') });
  await page.locator('.drawer .ft-bact[data-basic="ready"] .tk-cast .use-btn').tap();
  // метамагия по желанию — шагом всплывающего окошка (Алексей 2026-12-20), там же «Подготовить»
  await page.locator('.app-notice:not(.is-off) .go:not(.go-soft)').tap();
  // подготовили — шторка закрылась сама (Алексей 2026-12-23); открыли снова — подготовленное в ней первым
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await page.tap('.ft-basic');
  assert.match(String(await page.textContent('.drawer .ft-ready')), /орки войдут в дверь/);
  assert.equal(await sideways(page), false);
  await closeDrawer(page);
  assert.match(String(await page.getAttribute('.ft-basic', 'aria-label')), /Подготовлено: орки войдут в дверь/);
  assert.match(String(await page.textContent('.ft-now')), /Подготовка/);

  // ход закончен; условие случилось — «Сработало: выпустить» (реакция), ячейку второй раз не берёт
  await page.tap('.ft-turn-coin'); // мечи: ход окончен, монета переворачивается песочными часами
  await page.tap('.ft-basic');
  // чужой ход: реакции наверху
  assert.equal(await page.getAttribute('.drawer .ft-bgroup >> nth=0', 'data-group'), 'reaction');
  await page.screenshot({ path: join(OUT_DIR, 'actions-3-wait.png') });
  await page.tap('.drawer .ft-ready .go');
  assert.match(String(await page.textContent('.drawer-sub, .drawer')), /подготовленное заклинание/);
  const release = page.locator('.drawer .tk-cast > .use-btn');
  await release.tap();
  assert.equal(await page.locator('.ft-gem[data-gem="reaction"].is-spent').count(), 1, 'реакция потрачена');
  await closeDrawer(page);
  assert.doesNotMatch(String(await page.getAttribute('.ft-basic', 'aria-label')), /Подготовлено/);
  assert.ok(spell);

  // Провоцированная атака: реакции уже нет — так и сказано, бросок отказывает «что сделать»
  await page.tap('.ft-basic');
  await page.tap('.drawer .ft-bact[data-basic="opportunity"] .ft-bact-h');
  assert.match(String(await page.textContent('.drawer .ft-bact[data-basic="opportunity"] .ft-note')), /Реакция уже потрачена/);
  await page.tap('.drawer .ft-bact[data-basic="opportunity"] .go[data-atk="unarmed"]');
  assert.match(String(await page.textContent('.drawer')), /провоцированная атака/);
  await page.tap('.drawer .ft-flow > .use-btn');
  assert.match(String(await page.textContent('.drawer .ft-note')), /Реакция уже потрачена/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const phone of PHONES) {
  test(`Общие действия: ${phone.name} — всё без прокрутки, каждая плитка нажимается`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    await waitReady(page);
    // кнопка-переход, как внизу листа: значок, имя, «›» (каталог, КН-9; мечи — знак монеты хода)
    assert.equal(await page.locator('.ft-top3 .ft-basic > .foot-ic').count(), 1);
    assert.equal(await page.locator('.ft-top3 .ft-basic > .foot-more').count(), 1);
    assert.equal(String(await page.textContent('.ft-top3 .ft-basic .foot-n')), 'Общие действия');
    await page.tap('.ft-basic');
    await page.waitForSelector('.drawer .ft-bgroups', { state: 'attached' });
    await page.waitForTimeout(400);
    assert.equal(await sideways(page), false);
    // все плитки видны целиком без прокрутки, даже на iPhone SE (Алексей 2026-12-14)
    const fit = await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer-body')); return b.scrollHeight - b.clientHeight; });
    assert.ok(fit <= 1, `шторка прокручивается на ${fit} точек`);
    const vh = page.viewportSize()?.height || 0;
    for (const id of ['dash', 'grapple', 'cover-half', 'opportunity', 'ready', 'search']) {
      const h = page.locator(`.drawer .ft-bact[data-basic="${id}"] .ft-bact-h`);
      const box = await h.boundingBox();
      assert.ok(box && box.height >= 44, `${id}: плитка не ниже 44 точек`);
      assert.ok(box && box.y + box.height <= vh, `${id}: плитка на экране`);
    }
    // текст плитки не вылезает за рамку
    const over = await page.evaluate(() => [...document.querySelectorAll('.drawer .ft-bact-h')].filter((b) => { const r = b.getBoundingClientRect(); const q = /** @type {HTMLElement} */ (b.querySelector('.ft-card-nm')).getBoundingClientRect(); return q.right > r.right + 0.5 || q.left < r.left - 0.5; }).length);
    assert.equal(over, 0);
    // все плитки одного размера (Алексей 2026-12-14: «бросается в глаза, что по размеру разные»)
    const hs = await page.locator('.drawer .ft-bact-h').evaluateAll((l) => [...new Set(l.map((e) => Math.round(e.getBoundingClientRect().height)))]);
    assert.equal(hs.length, 1, `высоты плиток: ${hs.join(', ')}`);
    await page.screenshot({ path: join(OUT_DIR, `actions-tiles-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// «Сделать», которое ничего не делает, — бред (Алексей 2026-12-14): Поиск, Засада, Первая помощь, Захват, Толчок —
// кнопки бросков прямо в описании; нажатие тратит действие и бросает нужный навык, итог виден в строке.
test('Общие действия: в описании Поиска и Засады — кнопки бросков навыков, бросок идёт', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.tap('.ft-basic');
  await page.tap('.drawer .ft-bact[data-basic="search"] .ft-bact-h');
  assert.deepEqual(await page.locator('.drawer .ft-brolls .roll').evaluateAll((l) => l.map((e) => /** @type {HTMLElement} */ (e).dataset.skill)), ['perception', 'investigation']);
  assert.equal(await page.locator('.drawer .ft-bact .go', { hasText: /^Сделать$/ }).count(), 0, 'пустого «Сделать» нет');
  await page.tap('.drawer .ft-brolls .roll[data-skill="perception"]');
  assert.match(String(await page.textContent('.drawer .ft-brolls .roll[data-skill="perception"] .roll-total')), /^\d+$/);
  assert.match(String(await page.textContent('.drawer .ft-bact > .ft-bact-b > .ft-note')), /мастеру/);
  await page.tap('.drawer .drawer-up');
  await page.tap('.drawer .ft-bact[data-basic="stabilize"] .ft-bact-h');
  await page.tap('.drawer .ft-brolls .roll[data-skill="medicine"]');
  assert.match(String(await page.textContent('.drawer .ft-bact > .ft-bact-b > .ft-note')), /стабилизировано|Меньше 10/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
