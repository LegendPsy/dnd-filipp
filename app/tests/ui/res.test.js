// Знаки ресурсов (Алексей 2026-12-13, «цвет и своя форма»): одинаковые ресурсы — одинаковыми знаками, разные — разными.
// Ромб — только цена хода «действие»; любой камешок запаса несёт свой вид (rs-*), свою форму и свой цвет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { sorcHero } from '../helpers/feature-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Камешки на экране: вид, форма, цвет. @param {import('playwright').Page} page */
const pipsNow = (page) => page.$$eval('.pip', (ps) => ps.filter((p) => p.getClientRects().length).map((p) => {
  const cs = getComputedStyle(p);
  return { kind: [...p.classList].find((c) => /^rs-k\d/.test(c)) || [...p.classList].find((c) => /^rs-/.test(c)) || '', clip: cs.clipPath, mask: cs.maskImage || cs.webkitMaskImage || '', bg: cs.backgroundColor + cs.backgroundImage + cs.backgroundPosition, r: cs.borderRadius, w: cs.width };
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
  all.push(...await page.$$eval('.mg2 .pip', (ps) => ps.map((p) => {
    const cs = getComputedStyle(p);
    return { kind: [...p.classList].find((c) => /^rs-k\d/.test(c)) || [...p.classList].find((c) => /^rs-/.test(c)) || '', clip: cs.clipPath, mask: cs.maskImage || cs.webkitMaskImage || '', bg: cs.backgroundColor + cs.backgroundImage + cs.backgroundPosition, r: cs.borderRadius, w: cs.width };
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
  assert.ok(all.filter((p) => /^rs-k\d/.test(p.kind)).every((p) => /res\.webp/.test(p.bg) && p.mask === 'none'), 'у значка запаса своя клетка на картинке знаков');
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
      // «Общие действия» — переход, а не действие: без рамки (Алексей 2026-12-23)
      border[k] = [...new Set([...document.querySelectorAll(`button:not(.ft-gem):not(.mg-fcoin):not(.ft-top3 > .ft-basic):has(.cost-${k})`)].map((b) => getComputedStyle(b).borderTopColor))];
    }
    // цвет монеты — имя облика: сама монета может быть и рисунком (в «Огранке» это гранёный камень)
    /** @type {Record<string, string>} */ const coin = {};
    for (const [k, n] of [['action', 'act'], ['bonus', 'bon'], ['reaction', 'rea']]) { const i = document.createElement('i'); i.style.color = `var(--cost-${n})`; document.body.append(i); coin[k] = getComputedStyle(i).color; i.remove(); }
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
  // общая плитка (tile.js): у умения, не тратящего ход, знака цены нет вовсе — ни кружка, ни цветной рамки
  const free = await page.$$eval('.mg2 .ft-card[data-tile="act"]:not(:has(.cost))', (bs) => bs.map((b) => getComputedStyle(b).borderTopColor));
  assert.ok(free.length > 0, 'есть умения, которые не тратят ход');
  assert.equal(await page.locator('.mg2 .cost-free').count(), 0, 'не тратит ход — пустого кружка нет');
  const actC = await page.evaluate(() => { const b = document.querySelector('.mg2 .ft-card:has(.cost-action)'); return b ? getComputedStyle(b).borderTopColor : ''; });
  for (const c of free) assert.notEqual(c, actC, 'не тратит ход — рамка обычная, не цвета действия');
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
  const L = '.drawer-layer.is-open';
  await page.locator(`${L} .ft-pick-slots .ft-pick-cell`).first().waitFor();
  // сверху копия поля: столько же плиток, сколько на «Бое»; варианты не повторяются
  assert.equal(await page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-key]`).count(), before, 'в поле окна — то, что сейчас на «Бое»');
  const keys = await page.locator(`${L} .ft-pick-cell[data-key]`).evaluateAll((bs) => bs.map((b) => b.getAttribute('data-key')));
  assert.equal(new Set(keys).size, keys.length, 'варианты не повторяются');
  // убрать первую плитку: нажатие — описание, там «Убрать с «Боя»»
  const key = await page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-key]`).first().getAttribute('data-key');
  await page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-key]`).first().click();
  await page.locator(`${L} .ft-pick-out`, { hasText: 'Убрать с «Боя»' }).click();
  await page.waitForTimeout(400);
  assert.equal(await page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-key="${key}"]`).count(), 0, 'место освободилось');
  assert.equal(await react.count(), before - 1, 'на «Бое» плитки нет');
  // поставить обратно: «Сделать избранным» и нажать на свободное место
  await page.locator(`${L} .ft-pick-pool .ft-pick-cell[data-key="${key}"]`).click();
  await page.locator(`${L} .ft-pick-out`, { hasText: 'Сделать избранным' }).click();
  await page.locator(`${L} .ft-pick-ask`).waitFor();
  await page.locator(`${L} .ft-pick-slots .ft-pick-cell.is-free`).first().evaluate((c) => /** @type {HTMLElement} */ (c).click());
  await page.waitForTimeout(400);
  assert.equal(await page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-key="${key}"]`).count(), 1, 'встала на свободное место');
  // «Само» — поле снова заполняется само
  await page.locator('.drawer .go', { hasText: 'Само' }).tap();
  await page.waitForTimeout(250);
  assert.equal(await react.count(), before);
  await page.locator('.drawer-close').tap();
  await page.waitForTimeout(400);
  // знак класса: не монета, не переворачивается, открывает такой же выбор
  const mark = page.locator('.ft-cls .ft-cls-mark');
  assert.equal(await mark.count(), 1);
  assert.equal(await page.locator('.ft-cls .ft-gem').count(), 0, 'у блока класса нет монеты');
  await mark.tap();
  await page.locator('.drawer-layer.is-open .ft-pick-cell').first().waitFor();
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
  assert.equal(await row.locator('.rs-left').getAttribute('aria-label'), 'осталось 2 из 2');
  await row.locator('.k-step').first().click();
  await page.waitForTimeout(250);
  await page.locator('.drawer .fx-row').nth(2).locator('.k-step').first().click();
  await page.waitForTimeout(250);
  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  assert.equal(await card.evaluate((c) => c.classList.contains('is-spent')), true, 'ячеек нет — карточка погасла');
  await card.click();
  await page.locator('.drawer-layer.is-open').waitFor();
  const lack = page.locator('.drawer .ft-lack');
  assert.match(await lack.textContent() || '', /Ячеек III круга не осталось/);
  assert.match(await lack.textContent() || '', /единиц чародейства/, 'чародею подсказано сделать ячейку из единиц');
  assert.equal(await page.locator('.drawer .ft-lack .go').count(), 1, 'кнопка туда, где это решается');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('цена в запасе знаками: «тратит 2» — две звёздочки, в описании рядом со словами тоже', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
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
  const chips = await page.$$eval('.mg2 .ft-card[data-tile="act"]', (bs) => bs.map((b) => ({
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

test('знак запаса один в любом скине: своя клетка общей картинки у каждого', async () => {
  // 12-26 гранёная звезда лежала в облике, а на листе стояла плоская: общий вид значков закрашивал её сверху
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, sorcHero(10));
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=auto');
  await waitReady(page);
  const star = await page.evaluate(async (base) => {
    const { ICON } = await import(base + 'engine/ui/res-icons.js'), { resLook } = await import(base + 'engine/ui/res.js');
    const box = document.createElement('div'), keys = Object.keys(ICON);
    box.id = 'all-res';
    for (const k of keys) {
      const p = document.createElement('i'), [id, src] = k.split('|');
      p.className = `pip ${resLook(id === '*' ? 'x' : id, src ? { id: src } : undefined)}`;
      p.dataset.k = k;
      box.append(p);
    }
    /** @type {Element} */ (document.querySelector('.skin-on .sheet-pane, .skin-on')).append(box);
    const of = (/** @type {Element} */ p) => getComputedStyle(p).backgroundImage;
    const had = getComputedStyle(/** @type {Element} */ (document.querySelector('.skin-cut'))).getPropertyValue('--art-res');
    return { had: had.includes('res.webp'), on: of(/** @type {Element} */ (box.querySelector('[data-k="sorcery-points"]'))).includes('res.webp') };
  }, server.appUrl);
  assert.deepEqual(star, { had: true, on: true }, 'звезда на листе та же, что в облике');
  // знаки с обработанным краем (Алексей 2027-01-02) лежат в облике одной картинкой, клетка приходит к каждому сама; своя заливка облика заменяет и её
  const flat = await page.evaluate(async (base) => {
    const { cols, rows } = (await import(base + 'engine/ui/sign-cells.js')).CELLS.res;
    const all = [...document.querySelectorAll('.pip.rs-ic:not(.rs-die)')], url = (/** @type {Element} */ p) => getComputedStyle(p).backgroundImage.match(/url\("([^"]*cut\/img\/res\.webp)"\)/)?.[1];
    const pic = new Image();
    pic.src = all.map(url).find(Boolean) || '';
    await pic.decode();
    return { n: all.length, cells: pic.naturalWidth / cols === pic.naturalHeight / rows, size: all.every((p) => getComputedStyle(p).backgroundSize === `${cols * 100}% ${rows * 100}%`), flat: all.filter((p) => !url(p) || getComputedStyle(p).maskImage !== 'none').map((p) => /** @type {HTMLElement} */ (p).dataset.k || p.className) };
  }, server.appUrl);
  assert.ok(flat.n > 500 && flat.cells && flat.size, JSON.stringify(flat));
  assert.deepEqual(flat.flat, [], 'знак остался без своей клетки');
  // надели «Карнавал» и чародея: знаки те же самые (Алексей 2027-01-02)
  const same = await page.evaluate(async (base) => {
    const { wearLook } = await import(base + 'engine/ui/skin.js'), { raceSign } = await import(base + 'engine/ui/tile.js'), box = /** @type {Element} */ (document.getElementById('all-res'));
    for (const c of ['rs rs-hd', 'rs rs-charge', 'rs rs-pool', 'rs rs-pool rs-ic rs-die rs-d8', 'rs rs-pool rs-ic rs-die rs-d8 is-spent']) { const p = document.createElement('i'); p.className = `pip ${c}`; p.dataset.k = c; box.append(p); }
    const race = raceSign('tiefling', true); race.dataset.k = 'раса'; box.append(race);
    const look = () => [...box.children].filter((p) => !p.matches('.rs-slot')).map((p) => { const c = getComputedStyle(p.matches('.pip') ? p : /** @type {Element} */ (p.firstElementChild)); return [/** @type {HTMLElement} */ (p).dataset.k, c.backgroundImage, c.backgroundPosition, c.maskImage, c.clipPath, c.width, c.opacity, c.filter].join(' '); });
    const was = look(), bad = [];
    for (const skin of ['carnival', 'sorcerer', 'wizard']) { await wearLook(skin); bad.push(...look().filter((x, i) => x !== was[i]).map((x) => `${skin}: ${x}`)); }
    await wearLook('cut');
    box.remove();
    return { n: was.length, bad: bad.slice(0, 5), race: was[was.length - 1].includes('marks.webp') };
  }, server.appUrl);
  assert.ok(same.n > 500 && same.race);
  assert.deepEqual(same.bad, [], 'скин перекрасил знак запаса');
  assert.deepEqual(errors, []);
  await ctx.close();
});
