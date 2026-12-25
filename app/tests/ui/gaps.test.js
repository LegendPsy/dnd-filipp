// Поле листа и наслоения (Алексей 2026-12-23: «слишком близко расположено… наслоение… кажется, как будто не продумано»).
//  — нижние кнопки вкладки не стоят на краю листа и на ярлычке открытой вкладки;
//  — круги на углах портрета не касаются края листа и следующего ряда;
//  — монета поля на «Бое» не заходит на полосу ячеек;
//  — нижний ряд «Персонажа» стоит в ширину ячеек над ним, звезда вдохновения впереди; «Состояния» на «Бое» и «Персонаже»
//    одинаковые точка в точку (место, размер, шрифт, слова), и с включённым состоянием тоже;
//  — окно «Состояния»: знак «i» или «!» целиком внутри своей плитки, не на названии и не срезан краем окна;
//  — окно «Класс и раса»: знак класса не заходит на первую плитку.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {import('playwright').Page} page @param {string} sel @returns {Promise<{l:number,t:number,r:number,b:number}[]>} */
const boxes = (page, sel) => page.$$eval(sel, (es) => es.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
  .map((r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })));

/** Нижний ряд кнопок вкладки. */
const FOOT = { char: '.foot-row > *', talk: '.rl-nav > *', fight: '.foot-row > *', summon: '.sm2-foot > *' };

for (const ph of PHONES) {
  test(`поле листа: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    for (const [tab, hero] of [['char', ''], ['talk', ''], ['fight', ''], ['fight', 'monk20'], ['bag', ''], ['gear', ''], ['party', ''], ['summon', 'druid']]) {
      const at = `${ph.name}, ${tab} ${hero}`;
      await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
      await waitReady(page);
      const [pane] = await boxes(page, '.sheet-pane');
      if (tab in FOOT) {
        const foot = await boxes(page, FOOT[/** @type {keyof typeof FOOT} */ (tab)]);
        assert.ok(foot.length, `${at}: нижний ряд есть`);
        for (const b of foot) assert.ok(pane.b - b.b >= 7.5, `${at}: от нижних кнопок до края листа ${pane.b - b.b}`);
      }
      const marks = await boxes(page, '.sheet-pane > .hero-top :is(.ft-gear, .ft-skill, .ft-undo, .vit-ac)');
      assert.ok(marks.length >= 3, `${at}: круги на портрете есть`);
      const next = await page.$eval('.sheet-pane > .hero-top', (e) => {
        const n = /** @type {Element} */ (e.nextElementSibling);
        return Math.min(...[n, ...n.querySelectorAll('button')].map((x) => x.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top));
      });
      for (const m of marks) {
        assert.ok(m.t - pane.t >= 1.5, `${at}: круг портрета до верхнего края листа ${m.t - pane.t}`);
        assert.ok(next - m.b >= 3.5, `${at}: круг портрета до следующего ряда ${next - m.b}`);
      }
      const [bar] = await boxes(page, '.ft-slotbar');
      if (bar) for (const c of await boxes(page, '.ft-field > .ft-fcoin')) assert.ok(c.t >= bar.b - 0.5, `${at}: монета поля заходит на полосу ячеек`);
      if (tab === 'fight') {
        const [col] = await boxes(page, '.ft-fields');
        const [top] = await boxes(page, '.ft-top3');
        for (const c of await boxes(page, '.ft-fields .ft-fcoin')) {
          assert.ok(c.t >= col.t && c.l >= col.l, `${at}: монета поля срезана краем колонки`);
          assert.ok(c.t - top.b >= 1.5, `${at}: монета поля до верхнего ряда ${c.t - top.b}`);
        }
      }
      if (tab === 'char') {
        const cells = await boxes(page, '.p2-grid:first-child > .p2-cell');
        const foot = await boxes(page, FOOT.char);
        // звезда, «Де/бафф», «Состояния», «Запасы», луна (Алексей 2026-12-24: «слева… звезда, справа, симметрично… луна»)
        assert.equal(foot.length, 5, `${at}: в ряду пять мест`);
        assert.ok(Math.abs(foot[0].l - cells[0].l) < 0.6, `${at}: звезда у левого края ячеек`);
        assert.ok(Math.abs(foot[4].r - cells[2].r) < 0.6, `${at}: луна у правого края ячеек`);
        const wide = foot.map((b) => b.r - b.l), mid = wide.slice(1, 4);
        assert.ok(Math.abs(wide[0] - wide[4]) < 0.6, `${at}: звезда и луна одной ширины`);
        assert.ok(Math.max(...mid) - Math.min(...mid) < 0.6, `${at}: переходы одной ширины`);
      }
    }
    await ctx.close();
  });

  test(`вход в бой не двигает поля «Боя»: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    for (const hero of ['', 'art20', 'life']) { // без концентрации: строка «Держу» в бою встаёт отдельным рядом
      await page.goto(`${server.appUrl}stand/sheet/?tab=fight${hero ? '&hero=' + hero : ''}`);
      await waitReady(page);
      await page.locator('.ft-fields[data-fit="1"]').waitFor();
      const at = () => page.$eval('.ft-fields', (e) => ({ top: Math.round(e.getBoundingClientRect().top), tiles: [...e.querySelectorAll('.ft-card')].filter((c) => c.getBoundingClientRect().height > 0).length }));
      const start = page.locator('.ft-top3 .ft-start');
      const calm = await at();
      await start.tap();
      await page.locator('.ft-top3 .ft-turn-coin').waitFor();
      await page.waitForTimeout(400);
      assert.deepEqual(await at(), calm, `${ph.name}, ${hero || 'чародей'}: верхний ряд одной высоты до боя и в бою`);
    }
    await ctx.close();
  });

  test(`одна кнопка — один вид: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
    await waitReady(page);
    // системный шрифт машины проверок (DejaVu Sans) заметно шире телефонных: место под слова меряем шрифтом телефонной ширины
    await page.addStyleTag({ content: "html:root .sheet { --f-text: 'Liberation Sans', Arial, Roboto, sans-serif; --f-win-text: 'Liberation Sans', Arial, Roboto, sans-serif; }" });
    const look = (/** @type {string} */ sel) => page.$eval(sel, (b) => {
      const r = b.getBoundingClientRect();
      const s = (/** @type {Element} */ e) => { const c = getComputedStyle(e); return [c.font, c.color, c.backgroundColor, c.borderRadius].join(' '); };
      return { box: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 2) / 2), html: b.innerHTML, looks: [b, ...b.querySelectorAll('span')].map(s) };
    });
    /** Слова целиком внутри кнопок. */
    const over = () => page.$$eval('.foot-b', (bs) => bs.filter((b) => { const r = b.getBoundingClientRect();
      return [...b.querySelectorAll('.foot-n, .foot-on')].some((x) => { const g = document.createRange(); g.selectNodeContents(x); const q = g.getBoundingClientRect(), m = /** @type {Element} */ (b.querySelector('.foot-more')).getBoundingClientRect(); return q.right > (m.width ? m.left + 1 : r.right - 1) || q.top < r.top - 0.5 || q.bottom > r.bottom + 0.5; }); }).map((b) => b.textContent));
    const both = async (/** @type {string} */ at) => {
      const go = (/** @type {string} */ t) => page.locator(`.tab[data-tab="${t}"]`).tap().then(() => page.locator(`.sheet-pane[data-tab="${t}"] .foot-row`).waitFor());
      for (const sel of ['.foot-cond']) {
        await go('fight');
        const a = await look(sel);
        assert.deepEqual(await over(), [], `${at}, «Бой»`);
        await go('char');
        assert.deepEqual(await look(sel), a, `${at}: ${sel} на «Персонаже» как на «Бое»`);
        assert.deepEqual(await over(), [], `${at}, «Персонаж»`);
      }
    };
    await both('без состояний');
    for (const ids of [['unconscious'], ['paralyzed', 'blinded']]) {
      await page.tap('.foot-cond');
      for (const id of ids) await page.tap(`.cond-tile[data-cond="${id}"]`, { position: { x: 30, y: 20 } });
      await page.tap('.cond-apply');
      await page.waitForSelector('.drawer-layer', { state: 'hidden' });
      await both(ids.join(', '));
    }
    await ctx.close();
  });

  test(`знаки на плитках: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
    await waitReady(page);
    await page.tap('.foot-cond');
    await page.locator('.cond-tile').first().waitFor();
    const bad = () => page.$$eval('.cond-tile', (ts) => ts.flatMap((t) => {
      const box = t.getBoundingClientRect(), win = /** @type {Element} */ (t.closest('.drawer-body')).getBoundingClientRect();
      const marks = [...t.querySelectorAll('.cond-tile-i')];
      const range = document.createRange(); range.selectNodeContents(/** @type {Element} */ (t.querySelector('.cond-tile-n')));
      const text = range.getBoundingClientRect();
      const name = t.textContent || '';
      if (marks.length !== 1) return [`${name}: знаков ${marks.length}`];
      const m = marks[0].getBoundingClientRect();
      return [
        ...(m.left < box.left || m.right > box.right || m.top < box.top || m.bottom > box.bottom ? [`${name}: знак торчит за плитку`] : []),
        ...(box.right > win.right + 0.5 ? [`${name}: плитка срезана краем окна`] : []),
        ...(text.right > m.left + 0.5 ? [`${name}: знак на названии`] : []),
      ];
    }));
    assert.deepEqual(await bad(), []);
    await page.tap('.cond-tile[data-cond="petrified"]', { position: { x: 30, y: 20 } });
    await page.locator('.cond-tile-i.is-must').first().waitFor();
    assert.deepEqual(await bad(), [], 'с отметками и «!»');

    await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
    await waitReady(page);
    await page.locator('.ft-cls .ft-cls-mark').click();
    await page.locator('.ft-pick-field .ft-pick-cell').first().waitFor();
    const [sign, first] = await boxes(page, '.ft-pick-field .ft-fan, .ft-pick-field .ft-pick-cell'); // разом: окно ещё едет
    assert.ok(first.t >= sign.b, 'окно «Класс и раса»: знак класса не на плитке');
    await ctx.close();
  });
}
