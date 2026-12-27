// Часть «Умения барда» (заход 1, порция 3.5): сцены engine/ui/live/parts/bard.js, материалы bard-mats.js, броски bard-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { bardHero } from '../helpers/feature-heroes.js';
import * as scenes from '../../engine/ui/live/parts/bard.js';
import * as mats from '../../engine/ui/live/parts/bard-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/bard-rolls.js';

const TALE = 'tales-from-beyond', self = { opts: { self: true } };
/** @param {string} sub */
const bard = (sub) => () => bardHero(14, sub);
/** Историю уже выбрал кубик. @param {number} n */
const told = (n) => () => { const h = bardHero(14, 'spirits'); h.state.act = [{ id: TALE, src: 'act', left: 'special', opts: { rows: [`tale-${n}`] } }]; return h; };
/** Умение без броска на «Бое». @param {string} id @param {() => any} who @param {any} [o] @param {string} [fx] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, who, o = {}, fx = 'tile.deed') => [id, [fx, who, 'fight', [], [{ t: 'use', act: id, ...o }]]];

// концентрация у мантии величия не от заклинания, поэтому она в общей таблице, а не среди заклинаний. Завораживающее выступление и сеанс
// живут только в правой шторке: у них своя проверка ниже
const DEEP = ['enthralling-performance', 'spirit-session'];
testPart({
  name: 'умения барда', mats, jobs: 5,
  scenes: { WAYS: { 'mantle-of-majesty': [scenes.HOLDS['mantle-of-majesty'], 0], ...Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => !DEEP.includes(id))) } },
  uses: [
    use('mantle-of-majesty', bard('glamour'), {}, 'ties.focus'), use('mantle-of-inspiration', bard('glamour'), { opts: { self: false } }), use('unbreakable-majesty', bard('glamour')),
    use('blade-flourish', bard('swords')), use('cutting-words', bard('lore')), use('shadow-lore', bard('whispers')),
    use('performance-of-creation', bard('creation')), use('animating-performance', bard('creation')), use('unsettling-words', bard('eloquence')), use('universal-speech', bard('eloquence')),
    use(TALE, bard('spirits')), use('tale-1', told(1), self), use('tale-3', told(3), { opts: { self: false } }), use('tale-4', told(4)), use('tale-5', told(5), self), use('tale-6', told(6), self), use('tale-8', told(8), self),
  ],
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('умения барда: выступление и сеанс играют в правой шторке', async () => {
  for (const [sub, cmd] of /** @type {[string, any][]} */ ([['glamour', { t: 'use', act: DEEP[0] }], ['spirits', { t: 'use', act: DEEP[1], opts: { v: 'augury' } }]])) {
    const { ctx, page, errors } = await openAt(browser, server, bardHero(14, sub), 'fight');
    await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
    const tile = page.locator(`.is-open .ft-card[data-act="${cmd.act}"]`).first();
    await tile.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
    await play(page, [cmd]);
    await page.locator('.live-fx').waitFor({ state: 'attached' });
    await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
    assert.deepEqual(errors, [], cmd.act);
    await ctx.close();
  }
});

// нажатие, а не команда ядра: на компьютере выбор заклинания в окне сеанса принимали за нажатую плитку, и сеанс молчал
for (const [mode, viewport] of /** @type {[string, {width: number, height: number}][]} */ ([['land', { width: 1180, height: 820 }], ['desk', { width: 1366, height: 800 }], ['desk', { width: 1920, height: 1080 }]])) test(`умения барда, ${viewport.width}×${viewport.height}: нажатые плитки играют сами`, async () => {
  for (const [sub, id, keys] of /** @type {[string, string, string[]][]} */ ([['spirits', DEEP[1], ['^Выбрать заклинание', 'Опознание']], ['glamour', DEEP[0], ['^Использовать']], ['glamour', 'mantle-of-majesty', ['^Использовать']]])) {
    const { ctx, page, errors } = await openAt(browser, server, bardHero(14, sub), mode === 'desk' ? 'gear' : 'magic', { viewport, isMobile: false, hasTouch: false });
    await page.waitForSelector(`.sheet[data-wide="${mode}"]`);
    const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await tile.click();
    for (const k of keys) await page.locator(':is(button, .ft-card):visible').filter({ hasText: new RegExp(k) }).last().click();
    await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 6000 }).catch(() => assert.fail(`${id}, ${mode}: нажали, а эффект молчит`));
    await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('умения барда: рассказанная история живёт на плитке «Истории с того света»', async () => {
  for (const n of [1, 5, 6, 8]) {
    const { ctx, page, errors } = await openAt(browser, server, told(n)(), 'fight');
    await play(page, [{ t: 'use', act: `tale-${n}`, ...self }]);
    assert.equal(await page.locator(`.ft-card[data-act="${TALE}"]`).first().getAttribute('data-mat'), `tale-${n}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('умения барда: дубль открыл все двенадцать историй и вытеснил свою плитку, а книга всё равно играет', async () => {
  const { ctx, page, errors } = await openAt(browser, server, bardHero(14, 'spirits'), 'fight');
  await page.evaluate(() => { Math.random = () => .55; crypto.getRandomValues = (a) => { new Uint8Array(/** @type {any} */ (a).buffer).fill(77); return a; }; });
  assert.equal(await play(page, [{ t: 'use', act: TALE }]), 'tile.deed');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.state.act[0].opts.rows.length), 12);
  assert.equal(await page.locator(`.sheet-pane .ft-card[data-act="${TALE}"]`).count(), 0);
  await page.locator('.live-fx').waitFor({ state: 'attached' });
  await page.locator('.live-fx').waitFor({ state: 'detached' });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения барда: у каждого росчерка и удара истории своя форма броска', () => {
  for (const [id, [form]] of Object.entries(BOOK)) assert.ok(FORMS[form], id);
  const own = Object.keys(BOOK).filter((id) => !id.startsWith('masters-')).map((id) => BOOK[id][0]);
  assert.equal(new Set(own).size, own.length);
});
