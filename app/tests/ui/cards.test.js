// ВЕРСИЯ 2.0: новая подача описаний (engine/ui/cards.js, engine/ui/hint.js, ветка версии в engine/ui/drawer.js).
// Алексей 2026-12-23: «все наши шторки и всплывающие шторки… людям не зашли… разработай новую систему подачи
// описаний и разъяснений» — и влить её как версию 2.0 на выбор в «Настройках», нынешнюю не удаляя.
// Здесь проверяется сама новая подача (три веса: подсказка у слова, карточка у плитки, длинное по «Читать целиком»)
// и то, что нынешний вид при этом не тронут. Все остальные проверки приложения идут в нынешнем виде.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ ui: '2' }); });
after(async () => { await browser?.close(); await server?.close(); });

const IPHONE = PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];

/** @param {import('./../helpers/phones.js').Phone} ph @param {string} tab @param {string} [hero] */
async function openSheet(ph, tab, hero = '') {
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
  assert.equal(await waitReady(page), '1');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.ui), '2', 'проверка идёт в версии 2.0');
  return { ctx, page, errors };
}

/** Нажать плитку с этим названием и дождаться карточки. @param {import('playwright').Page} page @param {string} name */
async function tapTile(page, name) {
  const b = page.locator('button, [role=button]', { hasText: name }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForSelector('.drawer.is-in');
  await page.waitForTimeout(350); // карточка выдвинулась
  return b;
}

/** Где стоит карточка и что в ней. @param {import('playwright').Page} page */
const cardInfo = (page) => page.evaluate(() => {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
  const r = d.getBoundingClientRect();
  const spot = document.querySelector('.card-spot')?.getBoundingClientRect();
  const body = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-body'));
  const acts = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-acts')).getBoundingClientRect();
  const more = /** @type {HTMLElement|null} */ (d.querySelector(':scope > .drawer-more'));
  const x = /** @type {HTMLElement} */ (d.querySelector('.drawer-close')).getBoundingClientRect();
  return {
    title: d.querySelector('.drawer-title')?.textContent || '',
    side: d.dataset.side || '',
    top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height,
    spot: spot ? { top: spot.top, bottom: spot.bottom, left: spot.left, right: spot.right } : null,
    clip: body.classList.contains('is-clip'),
    more: !!more && !more.hidden,
    actsH: acts.height, actsGap: r.bottom - acts.bottom,
    closeW: x.width, closeH: x.height,
    cards: [...document.querySelectorAll('.drawer, .dghost')].filter((e) => getComputedStyle(e).display !== 'none').length,
    vw: innerWidth, vh: innerHeight,
  };
});

for (const ph of PHONES) {
  test(`карточка встаёт вплотную к нажатой плитке и не закрывает её: ${ph.name}`, async () => {
    const { ctx, page, errors } = await openSheet(ph, 'fight');
    for (const name of ['Огненный снаряд', 'Щит']) {
      const tile = await tapTile(page, name);
      const t = /** @type {{x: number, y: number, width: number, height: number}} */ (await tile.boundingBox());
      const c = await cardInfo(page);
      assert.equal(c.title, name);
      assert.match(c.side, /^(up|down)$/, `${name}: карточка стоит рядом с плиткой (${c.side})`);
      // вплотную: между плиткой и карточкой только зазор; плитка целиком видна
      const gap = c.side === 'up' ? t.y - c.bottom : c.top - (t.y + t.height);
      assert.ok(gap >= 0 && gap <= 10, `${name}: зазор до плитки ${gap.toFixed(1)}`);
      assert.ok(c.top >= 0 && c.bottom <= c.vh + 0.5 && c.left >= 0 && c.right <= c.vw + 0.5, `${name}: карточка целиком на экране`);
      // нажатая плитка остаётся на свету: окошко в тени стоит ровно на ней
      assert.ok(c.spot, `${name}: плитка на свету`);
      if (c.spot) assert.ok(Math.abs(c.spot.top - t.y) <= 1.5 && Math.abs(c.spot.left - t.x) <= 1.5 && Math.abs(c.spot.bottom - (t.y + t.height)) <= 1.5, `${name}: свет стоит на плитке`);
      assert.equal(c.cards, 1, 'карточка одна, стопки нет');
      // кнопка дела — на нижнем краю карточки, под палец
      assert.ok(c.actsH >= MIN_TAP && c.actsGap >= 0 && c.actsGap < 24, `${name}: «Использовать» на нижнем краю (${c.actsGap.toFixed(1)})`);
      assert.ok(c.closeW >= MIN_TAP && c.closeH >= MIN_TAP, `${name}: крестик под палец (${c.closeW}×${c.closeH})`);
      const small = await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP });
      assert.deepEqual(small.filter((x) => /drawer|card-|fact/.test(x.sel)).map((x) => `${x.kind} ${x.sel} «${x.text}» ${x.v}`), [], `${name}: в карточке всё крупно и под палец`);
      // закрыть нажатием мимо: карточка уходит, свет гаснет
      await page.locator('.drawer-close').tap();
      await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-layer')).hidden);
      assert.equal(await page.locator('.card-spot').count(), 0);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('короткое объяснение занимает столько места, сколько в нём текста', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'hero');
  await tapTile(page, 'Бонус мастерства');
  const c = await cardInfo(page);
  assert.equal(c.title, 'Бонус мастерства');
  assert.ok(c.h < c.vh * 0.4, `карточка невысокая (${Math.round(c.h)} из ${c.vh})`);
  assert.equal(c.more, false, 'короткий текст виден весь');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('длинный текст у плитки показан не весь; «Читать целиком» раскрывает карточку', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'fight');
  await tapTile(page, 'Огненный снаряд');
  const a = await cardInfo(page);
  assert.ok(a.clip && a.more, 'текст тает к низу, под ним «Читать целиком»');
  const m = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.drawer-more').boundingBox());
  assert.ok(m.height >= MIN_TAP, `«Читать целиком» под палец (${m.height})`);
  await page.locator('.drawer-more').tap();
  await page.waitForTimeout(400);
  const b = await cardInfo(page);
  assert.equal(b.title, 'Огненный снаряд');
  assert.ok(!b.clip && !b.more, 'текст открыт целиком');
  assert.ok(b.h > a.h + 40, `карточка выросла (${Math.round(a.h)} → ${Math.round(b.h)})`);
  assert.ok(b.top >= 0 && b.bottom <= b.vh + 0.5, 'и осталась на экране');
  // всё, что не поместилось, листается внутри карточки, кнопка дела стоит на месте
  const still = await page.evaluate(() => {
    const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
    const body = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-body'));
    const go = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-acts .use-btn'));
    const y0 = go.getBoundingClientRect().top;
    body.scrollTop = body.scrollHeight;
    return Math.abs(go.getBoundingClientRect().top - y0) < 1 && go.getBoundingClientRect().bottom <= innerHeight;
  });
  assert.ok(still, '«Использовать» не уезжает с текстом');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('слово-правило отвечает подсказкой у слова; «Подробнее» — следующая страница той же карточки, «назад» ровно на шаг', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'fight');
  await tapTile(page, 'Огненный снаряд');
  const word = page.locator('.drawer-body [data-desc="rule:attack"]').first();
  const w = /** @type {{x: number, y: number, width: number, height: number}} */ (await word.boundingBox());
  await word.tap();
  await page.waitForSelector('.card-hint.is-in');
  await page.waitForTimeout(250); // ярлычок выдвинулся
  const h = await page.evaluate(() => {
    const n = /** @type {HTMLElement} */ (document.querySelector('.card-hint'));
    const r = n.getBoundingClientRect();
    const more = /** @type {HTMLElement|null} */ (n.querySelector('.card-hint-more'));
    return {
      title: n.querySelector('.card-hint-t')?.textContent || '', text: n.querySelector('.card-hint-x')?.textContent || '',
      top: r.top, bottom: r.bottom, left: r.left, right: r.right, moreH: more ? more.getBoundingClientRect().height : 0,
      card: document.querySelector('.drawer-title')?.textContent, vw: innerWidth, vh: innerHeight,
    };
  });
  assert.equal(h.title, 'Бросок атаки');
  assert.ok(h.text.length > 20 && h.text.length <= 200, `суть в одну-две строки (${h.text.length})`);
  assert.equal(h.card, 'Огненный снаряд', 'карточка под подсказкой осталась как была');
  assert.ok(h.left >= 0 && h.right <= h.vw && h.top >= 0 && h.bottom <= h.vh, 'подсказка целиком на экране');
  assert.ok(h.bottom <= w.y + 2 || h.top >= w.y + w.height - 2, 'подсказка не закрывает само слово');
  assert.ok(h.moreH >= MIN_TAP, `«Подробнее» под палец (${h.moreH})`);
  // второе нажатие на то же слово убирает подсказку
  await word.tap();
  await page.waitForFunction(() => !document.querySelector('.card-hint.is-in'));
  assert.equal(await page.locator('.drawer-title').textContent(), 'Огненный снаряд');
  // «Подробнее»: правило целиком в той же карточке
  await word.tap();
  await page.waitForSelector('.card-hint.is-in');
  await page.locator('.card-hint.is-in .card-hint-more').tap();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Бросок атаки');
  await page.waitForTimeout(300);
  const next = await cardInfo(page);
  assert.equal(next.cards, 1, 'видна одна карточка: стопки нет');
  assert.equal(await page.locator('.card-hint.is-in').count(), 0, 'подсказка ушла');
  const up = page.locator('.drawer-up');
  assert.match(await up.textContent() || '', /Огненный снаряд/, 'над названием — откуда пришли');
  const ub = /** @type {{x: number, y: number, width: number, height: number}} */ (await up.boundingBox());
  assert.ok(ub.height >= MIN_TAP, `«назад» под палец (${ub.height})`);
  await up.tap();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Огненный снаряд');
  assert.equal(await page.locator('.drawer-up:visible').count(), 0, 'на первой странице «назад» нет');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нажатие мимо закрывает подсказку, а не карточку; нажатие мимо карточки закрывает её', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'fight');
  await tapTile(page, 'Огненный снаряд');
  await page.locator('.drawer-body [data-desc="rule:attack"]').first().tap();
  await page.waitForSelector('.card-hint.is-in');
  // в поле карточки, мимо ярлычка и мимо кнопок
  const c = await cardInfo(page);
  await page.touchscreen.tap(c.left + 5, c.top + c.h * 0.62);
  await page.waitForFunction(() => !document.querySelector('.card-hint.is-in'));
  assert.equal(await page.locator('.drawer-title').textContent(), 'Огненный снаряд', 'карточка осталась');
  // мимо карточки (в тень над ней или под ней)
  await page.touchscreen.tap(12, c.top > 60 ? 30 : c.vh - 6);
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-layer')).hidden);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('вопрос по делу встаёт у нажатой кнопки, а не у верхнего края экрана', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'fight');
  await tapTile(page, 'Снаряд хаоса');
  const go = page.locator('.drawer .drawer-acts .use-btn').first();
  const g = /** @type {{x: number, y: number, width: number, height: number}} */ (await go.boundingBox());
  await go.tap();
  await page.waitForSelector('.app-notice.is-on .app-notice-card');
  await page.waitForTimeout(350);
  const n = await page.evaluate(() => {
    const r = /** @type {HTMLElement} */ (document.querySelector('.app-notice-card')).getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, vh: innerHeight, q: document.querySelector('.app-notice-q')?.textContent || '' };
  });
  assert.match(n.q, /Чем наложить/);
  assert.ok(n.top >= 0 && n.bottom <= n.vh, 'вопрос целиком на экране');
  assert.ok(n.bottom >= g.y + g.height - 2 && n.bottom - (g.y + g.height) <= 24, `нижний край вопроса у нажатой кнопки (${Math.round(n.bottom)} и ${Math.round(g.y + g.height)})`);
  assert.ok(n.top > n.vh * 0.2, 'вопрос не у верхнего края');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окна с полями и списками открываются в свой рост и целиком на экране', async () => {
  for (const ph of [PHONES[0], PHONES[1]]) {
    const { ctx, page, errors } = await openSheet(ph, 'fight');
    for (const [sel, title] of /** @type {[string, string][]} */ ([['.vit-hp', 'Хиты'], ['.ft-basic', 'Общие действия']])) {
      await page.locator(sel).first().tap();
      await page.waitForSelector('.drawer.is-in');
      await page.waitForTimeout(350);
      const c = await cardInfo(page);
      assert.equal(c.title, title);
      assert.equal(c.more, false, `${title}: окно с кнопками не режется «Читать целиком»`);
      assert.ok(c.top >= 0 && c.bottom <= c.vh + 0.5 && c.left >= 0 && c.right <= c.vw + 0.5, `${title}: целиком на экране (${ph.name})`);
      await page.locator('.drawer-close').tap();
      await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-layer')).hidden);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('игрок вернулся к нынешнему виду — окна снова открываются шторкой снизу', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'fight');
  await page.locator('[aria-label="Настройки"]').first().tap();
  await page.waitForSelector('.drawer.is-in');
  await page.locator('.set-ver-b', { hasText: 'Нынешний' }).tap();
  await page.waitForFunction(() => document.documentElement.dataset.ui === '1');
  // настройки открылись заново уже в выбранном виде
  await page.waitForSelector('.drawer.is-in');
  assert.equal(await page.locator('.drawer-title').textContent(), 'Настройки');
  assert.equal(await page.locator('.drawer').getAttribute('data-side'), null, 'это шторка, а не карточка');
  assert.match(await page.locator('.drawer-close').textContent() || '', /Закрыть/);
  await page.locator('.drawer-close').tap();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-layer')).hidden);
  await tapTile(page, 'Огненный снаряд');
  const r = await page.evaluate(() => {
    const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
    const b = d.getBoundingClientRect();
    return { side: d.dataset.side || '', bottom: Math.round(b.bottom), vh: innerHeight, spot: document.querySelectorAll('.card-spot').length, more: document.querySelectorAll('.drawer-more').length };
  });
  assert.equal(r.side, '');
  assert.ok(Math.abs(r.bottom - r.vh) <= 1, 'шторка стоит на нижнем краю экрана');
  assert.equal(r.spot + r.more, 0, 'от версии 2.0 ничего не осталось');
  assert.deepEqual(errors, []);
  await ctx.close();
});
