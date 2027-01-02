// Планшет и компьютер (engine/ui/wide.js, wide-mode.js; Алексей 2026-12-25).
//  — «Бой» без прокрутки: на всех размерах четыре поля целиком на экране, в каждом есть плитки, плитка одного размера;
//  — планшет: описание ложится на соседнюю страницу: лист виден, нажатая плитка обведена;
//  — компьютер: обе шторки стоят по бокам на любой вкладке и не двигаются, описание не закрывает нажатую плитку;
//  — компьютер: поиск с клавиатуры, Enter, Esc, цифры; вещь перетаскивается мышью и действие отменяется;
//  — телефон боком остаётся телефоном; окно сузили — снова телефон, расширили — снова книга;
//  — «Партия»: новое о друзьях видно сразу и раз за разом, соратники плитками, а не полосами;
//  — главная и создание героя двумя страницами; в справке нет слов о жестах и монетках.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Размеры и какой у них вид. @type {[number, number, string][]} */
const SIZES = [
  [744, 1133, 'port'], [820, 1180, 'port'], [1024, 1366, 'port'],
  [1024, 768, 'land'], [1180, 820, 'land'],
  [1280, 720, 'desk'], [1440, 900, 'desk'], [1920, 1080, 'desk'],
];

/** @param {string} q @param {number} w @param {number} h @param {boolean} [touch] */
async function open(q, w, h, touch = false) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + q);
  await waitReady(page);
  return { ctx, page, errors };
}
const settled = (/** @type {import('playwright').Page} */ page) => page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });

for (const hero of ['', 'druid', 'wiz20', 'monk20', 'art20']) {
  test(`широкий экран, ${hero || 'чародей'}: четыре поля «Боя» целиком, без прокрутки, на восьми размерах`, async () => {
    const { ctx, page, errors } = await open(`stand/sheet/?tab=fight&hero=${hero}`, 744, 1133);
    for (const [w, h, mode] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForSelector(`.sheet[data-wide="${mode}"]`);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await settled(page);
      const r = await page.evaluate(() => {
        /** @type {string[]} */
        const bad = [];
        const pane = /** @type {HTMLElement} */ (document.querySelector('.sheet-pane:not(.w-p2)'));
        const p = pane.getBoundingClientRect();
        const foot = /** @type {HTMLElement} */ (pane.querySelector('.foot-row')).getBoundingClientRect();
        for (const q of ['[data-field="action"]', '[data-field="bonus"]', '[data-field="reaction"]', '.ft-cls']) {
          const f = /** @type {HTMLElement | null} */ (pane.querySelector('.ft-fields ' + q));
          if (!f) { bad.push('нет поля ' + q); continue; }
          const b = f.getBoundingClientRect();
          if (b.height < 20 || b.top < p.top || b.bottom > foot.top + 1) bad.push(`${q}: ${Math.round(b.top)}–${Math.round(b.bottom)}, низ листа ${Math.round(foot.top)}`);
          for (const c of f.querySelectorAll('.ft-card')) {
            const k = c.getBoundingClientRect();
            if (k.height && (k.bottom > b.bottom + 1 || k.right > b.right + 1)) bad.push(`${q}: плитка «${c.textContent}» вылезла`);
          }
        }
        for (const e of [pane, .../** @type {NodeListOf<HTMLElement>} */ (pane.querySelectorAll('.fight, .ft-fields, .ft-field, .ft-grid'))]) {
          if (e.scrollHeight > e.clientHeight + 1 || (e === pane && e.scrollWidth > e.clientWidth + 1)) bad.push(`прокрутка: ${e.className} ${e.scrollHeight}/${e.clientHeight}`);
        }
        const doc = document.documentElement;
        if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница прокручивается');
        const ws = [...pane.querySelectorAll('.ft-fields .ft-grid > .ft-card')].map((c) => c.getBoundingClientRect().width).filter(Boolean);
        return { bad, spread: Math.round(Math.max(...ws) - Math.min(...ws)), min: Math.round(Math.min(...ws)) };
      });
      const at = `${w}×${h}`;
      assert.deepEqual(r.bad, [], at);
      assert.ok(r.spread <= 1, `${at}: плитки одной ширины, разница ${r.spread}`);
      // четыре окна одной ширины (Алексей 2027-01-02): на самом узком мониторе плитка уже телефонной
      assert.ok(r.min >= (w >= 1240 ? 110 : 130), `${at}: плитка не уже предела, а ${r.min}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('планшет: описание на соседней странице, лист под ним не закрыт, вторая плитка меняет описание', async () => {
  const { ctx, page, errors } = await open('stand/sheet/?tab=fight&hero=druid', 1180, 820, true);
  await settled(page);
  const cards = page.locator('.sheet-pane:not(.w-p2) [data-field="action"] .ft-card');
  await cards.nth(0).click();
  await page.waitForSelector('.drawer-layer.is-open');
  await page.waitForTimeout(400);
  const see = () => page.evaluate(() => {
    const r = (/** @type {string} */ q) => /** @type {HTMLElement} */ (document.querySelector(q)).getBoundingClientRect();
    return { pane: r('.sheet-pane:not(.w-p2)').right, card: r('.drawer-layer').left, lit: document.querySelectorAll('.w-lit').length, title: document.querySelector('.drawer-layer h2, .drawer-layer .drawer-t')?.textContent };
  });
  const a = await see();
  assert.ok(a.card >= a.pane, 'описание не закрывает лист');
  assert.equal(a.lit, 1);
  await cards.nth(1).click();
  await page.waitForTimeout(400);
  const b = await see();
  assert.equal(b.lit, 1);
  assert.notEqual(b.title, a.title);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('компьютер: шторки всегда слева и справа, меняется только середина; описание не закрывает нажатую плитку', async () => {
  for (const [w, h] of [[1280, 720], [1366, 800], [1920, 1080]]) {
    const { ctx, page, errors } = await open('stand/sheet/?tab=fight&hero=wiz20', w, h);
    await settled(page);
    const at = () => page.evaluate(() => ['.side-layer', '.w-right', '.sheet-pane'].map((q) => { const r = /** @type {Element} */ (document.querySelector(q)).getBoundingClientRect(); return [r.left, r.right].map(Math.round); }));
    const first = await at();
    const [left, right, mid] = first;
    assert.ok(left[1] <= mid[0] + 1 && mid[1] <= right[0] + 1, `${w}: ${JSON.stringify(first)}`);
    const tabs = await page.$$eval('.tabbar .tab', (els) => els.filter((e) => !(/** @type {HTMLElement} */ (e).hidden)).map((e) => /** @type {HTMLElement} */ (e).dataset.tab));
    for (const id of tabs) {
      await page.click(`.tab[data-tab="${id}"]:not(.is-on), .tab.is-on[data-tab="${id}"]`);
      await page.waitForTimeout(250);
      const now = await at();
      assert.deepEqual(now.slice(0, 2), first.slice(0, 2), `${w}, ${id}: шторки на месте`);
      assert.ok(await page.locator('.w-right .w-magic .ft-card').first().isVisible(), `${w}, ${id}: справа умения`);
      assert.ok(await page.locator('.side-layer .side').isVisible(), `${w}, ${id}: слева броски`);
    }
    await page.click('.tab[data-tab="fight"]');
    const cards = page.locator('.sheet-pane .ft-card');
    for (let i = 0; i < Math.min(await cards.count(), 6); i++) {
      const tile = /** @type {any} */ (await cards.nth(i).boundingBox());
      await cards.nth(i).click();
      await page.waitForSelector('.drawer.is-in');
      await page.waitForTimeout(400);
      const d = /** @type {any} */ (await page.locator('.drawer.is-in').last().boundingBox());
      const over = Math.min(d.x + d.width, tile.x + tile.width) - Math.max(d.x, tile.x) > 2 && Math.min(d.y + d.height, tile.y + tile.height) - Math.max(d.y, tile.y) > 2;
      // в окне ниже 800 точек, если не входит ни сверху, ни снизу, ни сбоку, карточка встаёт свободно, как на телефоне
      assert.ok(!over || h < 800, `${w}, плитка ${i}: описание лежит поверх неё`);
      assert.ok(d.x >= left[1] - 2 && d.x + d.width <= right[0] + 2, `${w}, плитка ${i}: описание вышло на шторку`);
      await page.keyboard.press('Escape');
      await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('компьютер: печать ищет, Enter открывает, Esc закрывает по шагу, цифры открывают вкладки', async () => {
  const { ctx, page, errors } = await open('stand/sheet/?tab=fight&hero=druid', 1440, 900);
  await settled(page);
  // настоящие нажатия русских букв: keyboard.type вставляет их мимо клавиш
  const cdp = await ctx.newCDPSession(page);
  for (const ch of 'огн') {
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
  }
  await page.waitForSelector('.w-right.is-find .w-found .ft-card');
  assert.match(String(await page.textContent('.w-found')), /Огненные ладони/);
  await page.keyboard.press('Enter');
  await page.waitForSelector('.drawer-layer.is-open');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.locator('.w-right.is-find').count(), 1, 'первый Esc закрывает только описание');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.w-right.is-find').count(), 0);
  await page.evaluate(() => /** @type {HTMLElement | null} */ (document.activeElement)?.blur());
  await page.keyboard.press('3');
  assert.notEqual(await page.getAttribute('.sheet', 'data-tab'), 'fight');
  assert.ok(await page.locator('.w-right .w-magic .ft-card').count() > 5);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('компьютер: вещь мышью из сумки в руку, Ctrl+Z возвращает', async () => {
  const { ctx, page, errors } = await open('stand/sheet/?tab=bag&hero=wiz20', 1440, 900);
  const inHands = () => page.$$eval('.sheet-pane [data-hand] .ft-card-nm', (els) => els.map((e) => e.textContent).join('|'));
  await page.waitForSelector('.b2-list .ft-card[data-uid]');
  const was = await inHands();
  const a = await page.locator('.b2-list .ft-card[data-uid]', { hasText: 'Арбалетные болты' }).count();
  assert.ok(a, 'сумка на второй странице');
  const wand = /** @type {any} */ (await page.locator('.b2-list .ft-card[data-uid]', { hasText: 'палочка молний' }).first().boundingBox());
  const spot = /** @type {any} */ (await page.locator('.sheet-pane [data-hand="off"]').first().boundingBox());
  await page.mouse.move(wand.x + 30, wand.y + 20);
  await page.mouse.down();
  await page.mouse.move(wand.x + 60, wand.y + 40, { steps: 4 });
  assert.equal(await page.locator('.w-ghost').count(), 1, 'вещь в руке');
  await page.mouse.move(spot.x + spot.width / 2, spot.y + spot.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction((x) => [...document.querySelectorAll('.sheet-pane [data-hand] .ft-card-nm')].map((e) => e.textContent).join('|') !== x, was);
  assert.match(await inHands(), /палочка молний/i);
  await page.keyboard.press('Control+z');
  await page.waitForFunction((x) => [...document.querySelectorAll('.sheet-pane [data-hand] .ft-card-nm')].map((e) => e.textContent).join('|') === x, was);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('телефон боком остаётся телефоном; окно меняет ширину — вид меняется в обе стороны', async () => {
  const { ctx, page, errors } = await open('stand/sheet/?tab=fight&hero=druid', 844, 390);
  assert.equal(await page.getAttribute('.sheet', 'data-wide'), null);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForSelector('.sheet[data-wide="desk"]');
  assert.equal(await page.isVisible('.tab[data-tab="magic"]'), false, 'на компьютере «Умения» всегда справа, вкладки нет');
  await page.waitForSelector('.w-right .w-magic .ft-card');
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.waitForSelector('.sheet[data-wide="land"]');
  await page.click('.tab[data-tab="magic"]');
  await page.waitForSelector('.sheet-pane .ft-card');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForSelector('.sheet[data-wide="desk"]');
  assert.notEqual(await page.getAttribute('.sheet', 'data-tab'), 'magic', 'с планшетных «Умений» компьютер уходит на свою вкладку');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForSelector('.sheet:not([data-wide])');
  assert.equal(await page.isVisible('.tab[data-tab="magic"]'), false, 'на телефоне «Умения» — правая шторка');
  assert.equal(await page.locator('.sheet-pane').count(), 1, 'на телефоне одна страница, поверх неё ничего не лежит');
  assert.notEqual(await page.getAttribute('.sheet', 'data-tab'), 'magic');
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.waitForSelector('.sheet[data-wide="port"]');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('главная и создание героя на широком экране: две страницы', async () => {
  for (const [w, h] of [[820, 1180], [1440, 900]]) {
    const { ctx, page, errors } = await open('', w, h);
    const at = async (/** @type {string} */ q) => /** @type {any} */ (await page.locator(q).boundingBox());
    const low = await at('.hm-low'), title = await at('.hm-title');
    if (w > h) assert.ok(low.x > w / 2, 'меню стоит столбцом справа, камень открыт');
    else assert.ok(low.width <= 560 && Math.abs(low.x + low.width / 2 - w / 2) < 2, 'на планшете стоя меню посередине и не растянуто');
    assert.ok(title.y + title.height <= low.y + 1, 'название не лежит на кнопках');
    await page.click('.hm .ft-gear');
    await page.locator('.home-shelf.is-open').waitFor();
    // со своим героем: карточка видна целиком, меню её не обрезает
    await ctx.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await page.goto(server.appUrl + '?sample=wiz20');
    await page.waitForURL(/\?h=/);
    await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('app-sample:')) localStorage.removeItem(k); });
    await page.goto(server.appUrl);
    await waitReady(page);
    const card = await at('.hm-slot:not(.is-far) .hm-card'), menu = await at('.hm-low');
    assert.ok(card.y >= menu.y - 1 && card.y + card.height <= menu.y + menu.height, 'карточка героя видна целиком');
    assert.ok(await page.evaluate(() => { const l = /** @type {HTMLElement} */ (document.querySelector('.hm-low')); return l.scrollHeight <= l.clientHeight + 1; }), 'меню помещается без прокрутки');
    await page.goto(server.appUrl + 'stand/create/?new=1');
    await waitReady(page);
    await page.click('.mk-next'); // мир
    await page.click('.mk-next'); // с какого уровня
    await page.locator('.mk-opt', { hasText: 'Волшебник' }).click();
    assert.match(String(await page.textContent('.mk-side .mk-about2')), /Использование заклинаний/);
    assert.match(String(await page.textContent('.mk-side .mk-card')), /Волшебник, 1 уровень/);
    assert.equal(await page.isVisible('.mk-say'), false);
    const doc = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    assert.ok(Math.max(...doc) <= 1);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('справка на широком экране говорит о том, что на нём есть', async () => {
  const { ctx, page, errors } = await open('stand/sheet/?tab=fight', 1440, 900);
  const text = await page.evaluate(async () => {
    const { HELP, tabHelp } = await import('/' + location.pathname.split('/').slice(1, 3).join('/') + '/engine/ui/tabs/help.js');
    /** @type {string[]} */
    const out = [];
    const box = document.createElement('div');
    for (const id of Object.keys(HELP)) {
      /** @type {any[]} */
      const open = [];
      const ctx = { drawer: { show: (/** @type {any} */ s) => open.push(s) } };
      tabHelp(ctx, id);
      open[0].body(box);
      for (const b of box.querySelectorAll('button')) b.click();
      for (const s of open.slice(1)) s.body(box);
      out.push(id + ' ' + box.textContent);
      box.replaceChildren();
    }
    return out;
  });
  assert.ok(text.length >= 7);
  for (const t of text) {
    assert.doesNotMatch(t, /проведите|внизу ещё раз|перевернётся, как/, t.slice(0, 40));
    assert.match(t, /Клавиши и мышь/);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('компьютер: пока идёт бросок или берут уровень, шторки, шапка и вкладки погашены; закончили — всё снова отвечает', async () => {
  const own = await launch({ tray: true, hold: true });
  const page = await own.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  const sides = ['.side-layer', '.w-hero', '.w-right', '.tabbar'];
  /** Дождаться, пока соседи погаснут (или снова загорятся). @param {boolean} on */
  const light = (on) => page.waitForFunction(([l, on]) => /** @type {string[]} */ (l).every((q) => { const o = Number(getComputedStyle(/** @type {Element} */ (document.querySelector('.sheet > ' + q))).opacity); return on ? o === 1 : o < .6; }), /** @type {const} */ ([sides, on]), { timeout: 5000 });
  const roll = page.locator('.side-r', { hasText: 'Скрытность' });
  await light(true);
  await roll.click();
  await light(false);
  assert.equal(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.side-float'))).visibility), 'hidden', 'числа до броска не видно');
  await page.locator('.r2-x').click();
  await light(true);
  await page.locator('.lv-plus').click();
  await light(false);
  await page.waitForTimeout(500); // окно раскрылось
  await page.locator('.lv-x').click();
  await light(true);
  await roll.click({ timeout: 3000 }); // лист после окна уровня живой
  await page.locator('.r2-layer.is-open').waitFor();
  assert.deepEqual(errors, []);
  await own.close();
});

// ПТ-1 (2026-12-27): «Партия» ждала, пока закроются шторки, а на широком экране они не закрываются никогда, и хиты друзей застывали
const PARTY = /** @type {const} */ ([['планшет стоя', 820, 1180], ['планшет лёжа', 1180, 820], ['ноутбук', 1366, 768], ['монитор', 1920, 1080]]);
/** Друг у себя на телефоне стал другим. @param {import('playwright').Page} page @param {string} id @param {any} x */
const friend = (page, id, x) => page.evaluate(async ([id, x]) => {
  const s = /** @type {any} */ (window).partyServer;
  await s.rpc('app_party_mine', { p_hero: id, p_card: { ...s.members.get(id).card, ...x } });
}, /** @type {[string, any]} */ ([id, x]));
/** Хиты на карточке друга стали такими. @param {import('playwright').Page} page @param {string} name @param {RegExp} hp @param {string} why */
const mateHp = async (page, name, hp, why) => {
  const row = page.locator('.party-m', { hasText: name }).first();
  for (let i = 0; i < 40; i++) {
    if (hp.test(await row.locator('.party-hp-v').innerText({ timeout: 1000 }).catch(() => ''))) return;
    await page.waitForTimeout(100);
  }
  assert.fail(`${why}: ${name}, ${await row.locator('.party-hp-v').innerText()}`);
};
const [A, B] = ['a'.repeat(32), 'b'.repeat(32)];

for (const [name, w, h] of PARTY) {
  test(`«Партия», ${name}: друга ранят раз за разом, и новое видно у всех, даже когда рядом открыто окно`, async () => {
    const { ctx, page, errors } = await open('stand/sheet/?tab=party', w, h);
    await page.locator('.party-m').first().waitFor();
    await page.waitForFunction(() => /** @type {any} */ (window).partyServer.rings.size > 0);
    await page.waitForTimeout(300);
    await friend(page, A, { hp: [9, 38, 0] });
    await mateHp(page, 'Ивеля', /^9 /, 'первая рана');
    await friend(page, A, { hp: [4, 38, 0] });
    await friend(page, B, { hp: [44, 44, 9] });
    await mateHp(page, 'Ивеля', /^4 /, 'вторая рана');
    await mateHp(page, 'Брун', /временные 9/, 'временные хиты другого');
    // открыто окно друга: карточки, которые оно не закрыло, не ждут его; закрытая не держит остальных
    await page.locator('.party-m', { hasText: 'Ивеля' }).first().click();
    await page.locator('.drawer.is-in').waitFor();
    await friend(page, A, { hp: [2, 38, 0] });
    await friend(page, B, { hp: [44, 44, 3] });
    await mateHp(page, 'Брун', /временные 3/, 'рядом с открытым окном');
    if (w < 1240) await mateHp(page, 'Ивеля', /^2 /, 'окно лежит на соседней странице');
    await page.keyboard.press('Escape');
    await mateHp(page, 'Ивеля', /^2 /, 'окно закрыли');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('кто спрашивает, не закрыт ли лист шторкой, помнит про закреплённую: список один, engine/ui/covers.js', () => {
  const dir = new URL('../../engine/ui/', import.meta.url).pathname;
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.js'));
  assert.ok(files.length > 100);
  const bad = files.flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').map((l, i) => [l, `${f}:${i + 1}`])
    .filter(([l]) => /\.(side|mg)-layer(?![\w-])/.test(l) && /hidden/.test(l) && !/is-docked/.test(l))
    .map(([l, at]) => `${at} ${l.trim().slice(0, 140)}`));
  assert.deepEqual(bad, []);
});

for (const [w, h, cols] of /** @type {const} */ ([[820, 1180, 1], [1180, 820, 2], [1366, 768, 1], [1920, 1080, 1], [2560, 1440, 2]])) {
  test(`«Партия» из восьми, ${w}×${h}: соратники плитками, ничего не торчит${w > 1920 ? ', всё видно без прокрутки' : ''}`, async () => {
    const { ctx, page, errors } = await open('stand/sheet/?tab=party', w, h);
    await page.locator('.party-m').first().waitFor();
    await page.evaluate(async () => {
      const s = /** @type {any} */ (window).partyServer;
      for (let i = 1; i <= 4; i++) {
        const id = String(i).repeat(32);
        await s.rpc('app_party_make', { p_hero: id, p_card: {} });
        s.members.set(id, { code: 'K7M4PX', card: { n: 'Гость ' + i, cls: 'Волшебник 11', race: 'Полурослик', lvl: 11, hp: [30, 40, 0], conc: 'Проклятие ведьмовского клинка', cond: ['Отравленный'] }, ver: 0, joined: 50 + i, seen: new Date().toISOString(), seat: 'g' + i });
      }
      await s.rpc('app_party_change', { p_hero: 'a'.repeat(32), p_ch: { money: { gp: 1 }, note: 'партия нашла' } });
    });
    await page.waitForFunction(() => document.querySelectorAll('.party-m').length === 7);
    const r = await page.evaluate(() => {
      const box = /** @type {HTMLElement} */ (document.querySelector('.party-tab')), list = [...box.querySelectorAll('.party-m')];
      const out = list.flatMap((m) => { const a = m.getBoundingClientRect(); return [...m.querySelectorAll('*')].filter((n) => { const b = n.getBoundingClientRect(); return b.width && (b.right > a.right + 1 || b.left < a.left - 1); }).map((n) => `${m.querySelector('.party-m-n')?.textContent}: ${n.className} ${n.textContent}`); });
      return { cols: new Set(list.map((m) => Math.round(m.getBoundingClientRect().left))).size, out, more: box.scrollHeight - box.clientHeight };
    });
    assert.ok(r.cols >= cols, `столбцов ${r.cols}`);
    assert.deepEqual(r.out, []);
    // на компьютере соратники в одном окне из четырёх: семеро с длинными состояниями на 1080 точек листаются (2027-01-02)
    if (w > 1920) assert.ok(r.more <= 1, `под прокруткой ${r.more}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
