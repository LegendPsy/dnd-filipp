// Знаки ресурсов (Алексей 2026-12-13, «цвет и своя форма»): одинаковые ресурсы — одинаковыми знаками, разные — разными.
// Ромб — только цена хода «действие»; любой камешок запаса несёт свой вид (rs-*), свою форму и свой цвет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Камешки на экране: вид, форма, цвет. @param {import('playwright').Page} page */
const pipsNow = (page) => page.$$eval('.pip', (ps) => ps.filter((p) => p.getClientRects().length).map((p) => {
  const cs = getComputedStyle(p);
  return { kind: [...p.classList].find((c) => /^rs-k\d/.test(c)) || [...p.classList].find((c) => /^rs-/.test(c)) || '', clip: cs.clipPath, mask: cs.maskImage || cs.webkitMaskImage || '', bg: cs.backgroundColor + cs.backgroundImage, r: cs.borderRadius, w: cs.width };
}));
const DIAMOND = /polygon\(50% 0(%|px)?, 100% 50%, 50% 100%, 0(%|px)? 50%\)/;

test('знаки ресурсов: у каждого вида запаса своя форма и свой цвет, ромбов среди запасов нет', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=character');
  await waitReady(page);
  /** @type {any[]} */ const all = [...await pipsNow(page)];
  await page.locator('.tab[data-tab="fight"]').click();
  await page.waitForTimeout(300);
  all.push(...await pipsNow(page));
  // правая шторка
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(335, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(335)], changedTouches: [at(335)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(115)] }));
  });
  await page.locator('.mg-layer.is-open').waitFor();
  await page.waitForTimeout(400);
  all.push(...await page.$$eval('.mg .pip', (ps) => ps.map((p) => {
    const cs = getComputedStyle(p);
    return { kind: [...p.classList].find((c) => /^rs-k\d/.test(c)) || [...p.classList].find((c) => /^rs-/.test(c)) || '', clip: cs.clipPath, mask: cs.maskImage || cs.webkitMaskImage || '', bg: cs.backgroundColor + cs.backgroundImage, r: cs.borderRadius, w: cs.width };
  })));
  assert.ok(all.length > 10, 'камешки нашлись');
  const bare = all.filter((p) => !p.kind);
  assert.equal(bare.length, 0, 'у каждого камешка есть вид запаса');
  assert.equal(all.filter((p) => DIAMOND.test(p.clip)).length, 0, 'ромбом запас не рисуется — ромб только у действия');
  // один вид — один облик; разные виды — разный облик (форма+цвет)
  /** @type {Map<string, string>} */ const look = new Map();
  for (const p of all) {
    const l = [p.clip, p.mask, p.bg, p.clip === 'none' ? p.r : ''].join('|'); // размер зависит от места
    if (look.has(p.kind)) assert.equal(look.get(p.kind), l, `${p.kind} везде одинаковый`);
    else look.set(p.kind, l);
  }
  const kinds = [...look.keys()];
  // свой значок у каждого запаса (Алексей 2026-12-15): единицы чародейства и Поток хаоса — со своим рисунком (rs-k*)
  assert.ok(kinds.includes('rs-slot') && kinds.filter((k) => /^rs-k\d/.test(k)).length >= 2, `видны ячейки и значки запасов: ${kinds}`);
  assert.ok(all.filter((p) => /^rs-k\d/.test(p.kind)).every((p) => /data:image\/svg/.test(p.mask)), 'у значка запаса свой рисунок');
  assert.equal(new Set(look.values()).size, look.size, 'разные запасы выглядят по-разному');
  const act = await page.$eval('.cost-action', (e) => getComputedStyle(e).clipPath);
  assert.match(act, DIAMOND, 'действие — ромб');
  // край кнопки цветом цены (Алексей 2026-12-14): на кнопках знаков не видно, рамка цвета монеты; цвета цены не носит ни один запас
  // монеты-фильтры правой шторки (Алексей 2026-12-19) — монеты, как на «Бое»: знак на них виден
  const edge = await page.evaluate(() => {
    const vis = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0; };
    const signs = [...document.querySelectorAll('button:not(.ft-gem):not(.mg-fcoin) .cost:not(.cost-free)')].filter(vis).length;
    /** @type {Record<string, string[]>} */ const border = {};
    for (const k of ['action', 'bonus', 'reaction']) {
      border[k] = [...new Set([...document.querySelectorAll(`button:not(.ft-gem):not(.mg-fcoin):has(.cost-${k})`)].map((b) => getComputedStyle(b).borderTopColor))];
    }
    /** @type {Record<string, string>} */ const coin = {};
    for (const k of ['action', 'bonus', 'reaction']) { const i = document.createElement('i'); i.className = 'cost cost-' + k; document.body.append(i); coin[k] = getComputedStyle(i).backgroundColor; i.remove(); }
    return { signs, border, coin };
  });
  assert.equal(edge.signs, 0, 'знаков цены на кнопках не видно');
  for (const k of ['action', 'bonus', 'reaction']) {
    if (!edge.border[k].length) continue;
    assert.deepEqual(edge.border[k], [edge.coin[k]], `рамка кнопок «${k}» цвета своей монеты`);
  }
  assert.ok(edge.border.action.length, 'есть кнопки с золотой рамкой');
  const costColors = Object.values(edge.coin);
  assert.equal(all.filter((p) => costColors.some((c) => p.bg.includes(c))).length, 0, 'ни один запас не носит цвет цены хода');
  // слово «реакция» в описаниях — того же аметиста, что рамка реакции (Алексей 2026-12-14: осталось голубым)
  const word = await page.evaluate(() => {
    const s = document.createElement('span'); s.className = 'mk-time mk-tr'; s.textContent = 'реакция';
    (document.querySelector('.sheet') || document.body).append(s);
    const c = getComputedStyle(s).color.match(/\d+/g)?.map(Number) || []; s.remove(); return c;
  });
  assert.ok(word[0] > word[1] && word[2] > word[1] && word[0] > 150, `«реакция» аметистовая, а не голубая: ${word}`);
  // умение без траты хода (у варвара «Безрассудная атака»): пустого кружка нет, рамка обычная
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&hero=berserk');
  await waitReady(page);
  await tapInMagic(page, 'Безрассудная атака').catch(() => {});
  const free = await page.$$eval('.mg-act:has(> .cost-free)', (bs) => bs.map((b) => getComputedStyle(/** @type {Element} */ (b.querySelector('.cost-free'))).display));
  assert.ok(free.length > 0, 'есть умения, которые не тратят ход');
  for (const d of free) assert.equal(d, 'none', 'не тратит ход — пустого кружка нет, рамка обычная');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('монета поля открывает выбор плиток: убрать с «Боя», вернуть, «Само»; знак класса — так же', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  const react = page.locator('.ft-field[data-field="reaction"] .ft-card');
  const before = await react.count();
  assert.ok(before > 0, 'в реакции есть плитки');
  await page.locator('.ft-field[data-field="reaction"] .ft-fcoin').tap();
  await page.locator('.drawer-layer.is-open .ft-pick-it').first().waitFor();
  // одна сетка без повторов: каждая плитка один раз, стоящие на «Бое» — с номером места
  const keys = await page.locator('.drawer .ft-pick-it').evaluateAll((bs) => bs.map((b) => b.getAttribute('data-key')));
  assert.equal(new Set(keys).size, keys.length, 'варианты не повторяются');
  assert.equal(await page.locator('.drawer .ft-pick-it.is-on').count(), before, 'с номером — то, что сейчас на «Бое»');
  assert.equal(await page.locator('.drawer .ft-pick-it.is-on .ft-pick-no').first().innerText(), '1');
  // убрать первую плитку
  const key = await page.locator('.drawer .ft-pick-it.is-on').first().getAttribute('data-key');
  await page.locator('.drawer .ft-pick-it.is-on').first().tap();
  await page.waitForTimeout(250);
  assert.equal(await page.locator(`.drawer .ft-pick-it.is-on[data-key="${key}"]`).count(), 0, 'место освободилось');
  assert.equal(await react.count(), before - 1, 'на «Бое» плитки нет');
  // поставить обратно
  await page.locator(`.drawer .ft-pick-it[data-key="${key}"]`).tap();
  await page.waitForTimeout(250);
  assert.equal(await page.locator(`.drawer .ft-pick-it.is-on[data-key="${key}"]`).count(), 1, 'встала на свободное место');
  // «Само» — поле снова заполняется само
  await page.locator('.drawer .go', { hasText: 'Само' }).tap();
  await page.waitForTimeout(250);
  assert.equal(await react.count(), before);
  await page.locator('.drawer-layer.is-open .drawer-x, .drawer-layer.is-open button:has-text("Закрыть")').first().tap();
  await page.waitForTimeout(400);
  // знак класса: не монета, не переворачивается, открывает такой же выбор
  const mark = page.locator('.ft-cls .ft-cls-mark');
  assert.equal(await mark.count(), 1);
  assert.equal(await page.locator('.ft-cls .ft-gem').count(), 0, 'у блока класса нет монеты');
  await mark.tap();
  await page.locator('.drawer-layer.is-open .ft-pick-it').first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нет ячеек нужного круга: заклинание гаснет, по нажатию — что сделать', async () => {
  const ph = PHONES[3];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  const card = page.locator('.ft-card[data-atk="fireball"]');
  assert.equal(await card.count(), 1, 'Огненный шар на экране');
  assert.equal(await card.evaluate((c) => c.classList.contains('is-spent')), false, 'пока ячейки есть — светится');
  // тратим обе ячейки III круга вручную
  await page.locator('button.tk-slots').first().click();
  await page.locator('.drawer-layer.is-open').waitFor();
  const row = page.locator('.drawer .fx-row').nth(2);
  assert.match(await row.locator('.fx-mid').textContent() || '', /осталось 2 из 2/);
  await row.locator('.fx-b').first().click();
  await page.waitForTimeout(250);
  await page.locator('.drawer .fx-row').nth(2).locator('.fx-b').first().click();
  await page.waitForTimeout(250);
  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  assert.equal(await card.evaluate((c) => c.classList.contains('is-spent')), true, 'ячеек нет — карточка погасла');
  await card.click();
  await page.locator('.drawer-layer.is-open').waitFor();
  const lack = page.locator('.drawer .ft-lack');
  assert.match(await lack.textContent() || '', /Ячеек III круга не осталось/);
  assert.match(await lack.textContent() || '', /единиц чародейства/, 'чародею подсказано сделать ячейку из единиц');
  assert.equal(await page.locator('.drawer .ft-lack .ft-chip-go').count(), 1, 'кнопка туда, где это решается');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('цена в запасе знаками: «тратит 2» — две звёздочки, в описании рядом со словами тоже', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.addInitScript(() => sessionStorage.setItem('magic-layout', 'kind'));
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(335, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(335)], changedTouches: [at(335)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(115)] }));
  });
  await page.locator('.mg-layer.is-open').waitFor();
  // правая шторка: умения запаса — цена знаками самого запаса, цифр-кружков нет
  const chips = await page.$$eval('.mg-pool .mg-chip', (bs) => bs.map((b) => ({
    t: b.textContent || '', n: b.querySelectorAll('.rs-cost .pip.rs-sorc').length, em: b.querySelectorAll('em').length,
  })));
  const by = (/** @type {string} */ s) => chips.find((c) => c.t.includes(s));
  assert.equal(by('Ускоренное')?.n, 2, 'Ускоренное заклинание — две звёздочки');
  assert.equal(by('Волшебное указание')?.n, 1, 'Волшебное указание — одна звёздочка');
  assert.equal(chips.filter((c) => c.em).length, 0, 'цены цифрой в кружке нет');
  // описания: рядом со словами столько знаков, сколько сказано
  const n = await page.evaluate(async (/** @type {string} */ url) => {
    const { markText } = await import(url);
    const count = (/** @type {string} */ s, /** @type {string} */ k) => {
      const box = document.createElement('div'); box.append(markText(s)); return box.querySelectorAll('.rs-cost .pip.rs-' + k).length;
    };
    return {
      one: count('заплатите 1 единицу чародейства и перебросьте', 'sorc'),
      two: count('потратив две единицы чародейства', 'sorc'),
      word: count('потратьте единицу чародейства', 'sorc'),
      charges: count('тратит 3 заряда', 'charge'),
      hd: count('потратить одну кость хитов', 'hd'),
      none: count('кости хитов восстанавливаются', 'hd'),
      slot: count('тратит ячейку 2 круга', 'slot'),
    };
  }, server.appUrl + 'engine/ui/marks.js');
  assert.deepEqual(n, { one: 1, two: 2, word: 1, charges: 3, hd: 1, none: 0, slot: 1 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно поля: мест нет — красная записка «что сделать», нажатие на плитку с номером меняет их местами', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  await ctx.route(/supabase\.co/, (r) => r.abort()); // тестовый герой без сервера
  const errors = watchErrors(page);
  await page.goto(server.appUrl + '?sample=art20');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  await page.locator('.tab[data-tab="fight"]').click();
  await page.waitForTimeout(300);
  await page.locator('.ft-field[data-field="action"] .ft-fcoin').tap();
  await page.locator('.drawer-layer.is-open .ft-pick-it').first().waitFor();
  const free = page.locator('.drawer .ft-pick-it:not(.is-on)').first();
  assert.ok(await free.count(), 'есть что поставить');
  const want = await free.getAttribute('data-key');
  await free.tap();
  await page.waitForTimeout(250);
  const warn = page.locator('.drawer .warn');
  assert.equal(await warn.count(), 1, 'красная записка');
  assert.match(await warn.innerText(), /Нажмите на плитку с номером/);
  const look = await warn.evaluate((w) => ({ line: getComputedStyle(w).borderLeftColor, mark: getComputedStyle(w, '::before').content, top: w.getBoundingClientRect().top, vh: innerHeight }));
  assert.equal(look.mark, '"!"', 'красный кружок «!»');
  assert.ok(look.top >= 0 && look.top < look.vh, 'записка видна');
  assert.equal(await page.locator(`.drawer .ft-pick-it.is-want[data-key="${want}"]`).count(), 1, 'выбранная плитка ждёт места');
  const gone = await page.locator('.drawer .ft-pick-it.is-on').nth(1).getAttribute('data-key');
  await page.locator('.drawer .ft-pick-it.is-on').nth(1).tap();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.drawer .warn').count(), 0, 'записка ушла');
  assert.equal(await page.locator(`.drawer .ft-pick-it.is-on[data-key="${want}"] .ft-pick-no`).innerText(), '2', 'встала на то же место');
  assert.equal(await page.locator(`.drawer .ft-pick-it.is-on[data-key="${gone}"]`).count(), 0, 'прежняя ушла');
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), [], 'сервер в проверке отключён');
  await ctx.close();
});
