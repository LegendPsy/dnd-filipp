// «Партия»: соратники без себя, окно друга, «Что обо мне видит партия», «Партии не показывать», эффекты «ранили» и «отравили»,
// убрать из партии, нет связи, портреты, приглашение ссылкой (задание П1, показ одобрен Алексеем 2026-12-26).
// Что закрытое не уходит в запросе, проверяют tests/store/party-card.test.js; здесь то же на настоящем листе.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';

/** @typedef {import('playwright').Page} Page */
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

const IVELA = 'a'.repeat(32), ME = 'f'.repeat(32);
/** @param {string} q @param {{phone?: number, size?: any}} [o] */
async function open(q, o = {}) {
  const ctx = await browser.newContext({ ...PHONES[o.phone ?? 1].options, hasTouch: true, ...o.size });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  await waitReady(page);
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** Друг у себя на телефоне стал другим. @param {Page} page @param {any} x @param {string} [id] */
const friend = (page, x, id = IVELA) => page.evaluate(async ([x, id]) => {
  const s = /** @type {any} */ (window).partyServer;
  await s.rpc('app_party_mine', { p_hero: id, p_card: { ...s.members.get(id).card, ...x } });
}, /** @type {[any, string]} */ ([x, id]));
const ivela = (/** @type {Page} */ page) => page.locator('.party-m', { hasText: 'Ивеля' }).first();
/** Звонки слышны: можно менять друга. @param {Page} page */
const ready = async (page) => {
  await page.locator('.party-m').first().waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).partyServer.rings.size > 0);
  await page.waitForTimeout(300);
};
/** Моя карточка на сервере и всё, что телефон отправлял. @param {Page} page */
const sent = (page) => page.evaluate((me) => {
  const s = /** @type {any} */ (window).partyServer;
  return { card: s.members.get(me).card, all: JSON.stringify(s.calls.filter((/** @type {any} */ c) => c.body.p_hero === me).map((/** @type {any} */ c) => c.body)) };
}, ME);
const mine = (/** @type {Page} */ page, /** @type {string} */ key, on = true) => page.waitForFunction(([me, key, on]) => (key in /** @type {any} */ (window).partyServer.members.get(me).card) === on, /** @type {const} */ ([ME, key, on]), { timeout: 4000 });

test('окно друга: всё, что он открыл; закрытое не упоминается; «Убрать из партии» спрашивает, герой цел и входит по коду', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  assert.doesNotMatch(await page.locator('.party-team').innerText(), /Тестовый чародей|это вы/);
  await ivela(page).click();
  const win = page.locator('.drawer.is-in, .drawer').first();
  await still(page);
  const words = await win.innerText();
  for (const x of ['Друид 5', '21 из 38', 'Концентрация: Лунный луч', 'Отравленный', 'Вещи и деньги', 'Боевой посох', 'Языки: Общий']) assert.ok(words.replace(/\s+/g, ' ').includes(x), `${x}: ${words}`);
  await page.locator('.drawer-close').click();
  await page.locator('.party-m', { hasText: 'Брун' }).click();
  await still(page);
  assert.doesNotMatch(await win.innerText(), /Вещи и деньги|О герое|закрыт|скры/);
  assert.match(await win.innerText(), /Щит веры · Ивеля/);
  await page.locator('.party-leave').click();
  await page.locator('button:visible', { hasText: /^Убрать$/ }).click();
  await page.waitForFunction(() => document.querySelectorAll('.party-tab .party-m').length === 2);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).partyServer.members.has('b'.repeat(32))), false);
  const back = await page.evaluate(() => /** @type {any} */ (window).partyServer.rpc('app_party_join', { p_hero: 'b'.repeat(32), p_code: 'K7M4PX', p_card: { n: 'Брун' } }));
  assert.equal(back.ok, true);
  await page.waitForFunction(() => document.querySelectorAll('.party-tab .party-m').length === 3);
  await done();
});

test('«Что обо мне видит партия»: сразу отмечен только «Бой»; закрытое не уходит; выбор живёт с героем', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  await mine(page, 'hp');
  let s = await sent(page);
  for (const k of ['ac', 'money', 'hands', 'worn', 'langs']) assert.ok(!s.all.includes(`"${k}"`), k);
  await page.locator('.party-see').click();
  const on = () => page.locator('.gr-opt').evaluateAll((l) => l.filter((x) => x.classList.contains('is-on') || x.getAttribute('aria-pressed') === 'true').map((x) => /** @type {HTMLElement} */ (x).dataset.id));
  assert.deepEqual(await on(), ['fight']);
  await page.locator('.gr-opt[data-id="things"]').click();
  assert.deepEqual(await on(), ['fight', 'things']);
  assert.match(await page.locator('.party-as').innerText(), /Вещи и деньги/);
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'party-see.png') });
  await mine(page, 'money');
  await page.locator('.gr-opt[data-id="things"]').click();
  await page.locator('.gr-opt[data-id="fight"]').click();
  await mine(page, 'hp', false);
  s = await sent(page);
  assert.deepEqual(Object.keys(s.card).sort(), ['cls', 'lvl', 'n', 'race']);
  await page.locator('.drawer button', { hasText: 'Готово' }).click();
  assert.match(await page.locator('.party-see').innerText(), /только имя, раса, класс и уровень/);
  assert.deepEqual(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.prefs.see.fight), false);
  // «↶» возвращает ход игры, а не выбор
  await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx; c.play({ t: 'hp.damage', n: 1 }); c.play({ t: 'undo' }); });
  assert.deepEqual(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.prefs.see.fight), false);
  await done();
});

test('«Партии не показывать» в описании вещи: в карточке её нет, даже когда вещи открыты', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  await page.locator('.tab[data-tab="bag"]').click();
  const name = await page.evaluate(() => {
    const c = /** @type {any} */ (window).APP_SHEET.ctx;
    c.partySee({ see: { things: true } });
    const no = c.play({ t: 'item.add', id: 'ring-of-protection' }).no;
    if (no) throw new Error(JSON.stringify(no));
    const it = c.hero.bag.items.find((/** @type {any} */ x) => x.id === 'ring-of-protection');
    c.play({ t: 'item.wear', uid: it.uid, slot: 'ring1' });
    /** @type {any} */ (window).APP_SHEET.redraw();
    return c.rules.items.get('ring-of-protection').n;
  });
  await page.waitForFunction(([me, n]) => (/** @type {any} */ (window).partyServer.members.get(me).card.worn || []).includes(n), [ME, name], { timeout: 4000 });
  await page.locator('.tab[data-tab="bag"]').click(); // оборот: «Экипировка»
  await page.locator('.ft-card, .gear-row, .bg-row', { hasText: name }).first().click();
  const row = page.locator('.party-hide');
  if (!await row.isVisible()) await page.locator('.drawer button, .drawer summary', { hasText: 'Ещё' }).first().click();
  await row.click();
  await page.waitForFunction(([me, n]) => !(/** @type {any} */ (window).partyServer.members.get(me).card.worn || []).includes(n), [ME, name], { timeout: 4000 });
  assert.deepEqual(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.prefs.hide), ['item:ring-of-protection']);
  await done();
});

test('друга вылечили, на него легло состояние и прошло: у каждого своя сцена, чужое состояние раньше времени не пропадает', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  const over = () => page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 6000 });
  const words = (/** @type {string} */ has, /** @type {string} */ no) => page.waitForFunction(([has, no]) => {
    const t = document.querySelector('.party-m')?.textContent || '';
    return !document.querySelector('.live-fx') && (!has || t.includes(has)) && (!no || !t.includes(no));
  }, [has, no], { timeout: 9000 });
  await friend(page, { cond: [] });
  await words('', 'Отравленный');
  await friend(page, { hp: [30, 38, 0] });
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 3000 });
  await page.waitForFunction(() => document.querySelector('.party-m .party-hp-v b')?.textContent === '30', null, { timeout: 4000 });
  await over();
  await friend(page, { cond: ['Опутанный'] });
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 3000 });
  await words('Опутанный', '');
  // одно легло, другое прошло: сначала слово ложится, прежнее ещё на месте и уходит своей сценой
  await friend(page, { cond: ['Истощение 1'] });
  await page.waitForFunction(() => /Истощение 1/.test(document.querySelector('.party-m')?.textContent || ''), null, { timeout: 5000 });
  assert.match(await ivela(page).innerText(), /Опутанный/);
  await words('Истощение 1', 'Опутанный');
  // истощение сильнее: то же слово с другим числом, а не второе
  await friend(page, { cond: ['Истощение 2'] });
  await words('Истощение 2', 'Истощение 1');
  const left = await ivela(page).evaluate((n) => [n.style.transformOrigin, n.style.visibility, n.getAnimations().length]);
  assert.deepEqual(left, ['', '', 0]);
  await done();
});

test('на компьютере шторки стоят по бокам и «Партии» не мешают: сцена играет, карточка новая', async () => {
  const { page, done } = await open('tab=party', { size: { viewport: { width: 1440, height: 900 }, isMobile: false } });
  await ready(page);
  await friend(page, { hp: [6, 38, 0] });
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 3000 });
  await page.waitForFunction(() => document.querySelector('.party-m .party-hp-v b')?.textContent === '6' && !document.querySelector('.live-fx'), null, { timeout: 5000 });
  await done();
});

test('друга ранили и отравили: сцена играет на карточке, по одной; кончилась — карточка новая, следов сцены нет', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  await friend(page, { cond: [] });
  await page.waitForFunction(() => !/Отравленный/.test(document.querySelector('.party-m')?.textContent || ''));
  await friend(page, { hp: [6, 38, 0], cond: ['Отравленный'] });
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 3000 });
  await page.waitForFunction(() => document.querySelector('.party-m .party-hp-v b')?.textContent === '6', null, { timeout: 3000 });
  assert.doesNotMatch(await ivela(page).innerText(), /Отравленный/, 'сначала удар, яд следом');
  await page.waitForFunction(() => /Отравленный/.test(document.querySelector('.party-m')?.textContent || '') && !document.querySelector('.live-fx'), null, { timeout: 6000 });
  const end = await page.evaluate(() => { const f = /** @type {HTMLElement} */ (document.querySelector('.party-m .party-hp-f')); return [f.style.width, f.style.transition, /** @type {HTMLElement} */ (document.querySelector('.party-m')).style.visibility]; });
  assert.deepEqual([Math.round(parseFloat(end[0])), end[1], end[2]], [16, '', '']);
  // ушли с «Партии»: ничего не копится
  await page.locator('.tab[data-tab="fight"]').click();
  await friend(page, { hp: [2, 38, 0] });
  await page.waitForTimeout(500);
  await page.locator('.tab[data-tab="party"]').click();
  await page.waitForFunction(() => document.querySelector('.party-m .party-hp-v b')?.textContent === '2');
  await page.waitForTimeout(600);
  assert.equal(await page.locator('.live-fx').count(), 0);
  await done();
});

test('нет связи: написано, с какого времени, хиты последние известные; портрет приходит отдельно от карточки', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  const tisa = page.locator('.party-m', { hasText: 'Тиса' });
  assert.match(await tisa.innerText(), /нет связи с (\d\d:\d\d|\d+ [а-я]+)/); // сразу после полуночи это уже вчера, и стоит день
  // сегодняшнее словами часов, вчерашнее днём: своим временем, чтобы проверка не зависела от того, когда её запустили
  assert.deepEqual(await page.evaluate(async () => {
    const { since } = await import(/** @type {any} */ (new URL('../../engine/ui/party-mates.js', location.href).href));
    const now = new Date(), day = (/** @type {number} */ d) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 9, 5).toISOString();
    return [/^09:05$/.test(since(day(0))), /^\d+ [а-я]+$/.test(since(day(-1)))];
  }), [true, true]);
  await tisa.click();
  assert.match(await page.locator('.drawer').first().innerText(), /Показано, что было тогда/);
  await page.locator('.drawer-close').click();
  await page.evaluate(async (id) => {
    const c = Object.assign(document.createElement('canvas'), { width: 8, height: 8 });
    await /** @type {any} */ (window).partyServer.rpc('app_party_pic', { p_hero: id, p_pic: c.toDataURL('image/png'), p_mark: 'abcdef0123456789' });
  }, IVELA);
  await ivela(page).locator('.party-pic img').waitFor({ timeout: 3000 });
  const r = await ivela(page).locator('.party-pic img').evaluate((i) => [getComputedStyle(i).borderRadius, i.getBoundingClientRect().width <= /** @type {Element} */ (i.closest('.party-pic')).getBoundingClientRect().width + 1]);
  assert.notEqual(r[0], '0px', 'портрет круглый');
  assert.equal(r[1], true);
  await done();
});

test('два телефона с пустого места: один собрал и отправил приглашение, другой вписал код, и оба видят друг друга', async () => {
  /** @type {ReturnType<typeof fakePartyServer> | null} */
  let fake = null;
  const phone = async () => {
    const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
    await ctx.route(/supabase\.co/, async (r) => {
      const fn = r.request().url().split('/rpc/')[1] || '';
      if (!fn.startsWith('app_party') || !fake) return r.abort();
      const a = await fake.rpc(fn, r.request().postDataJSON());
      return r.fulfill({ status: a.ok ? 200 : a.status || 400, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(a.data ?? null) });
    });
    await ctx.routeWebSocket(/supabase\.co/, (ws) => ws.close());
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    // «Поделиться» телефона: запоминаем, что ушло бы в чат
    await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: async (/** @type {any} */ d) => { /** @type {any} */ (window).sent = d.text; } }); });
    await page.goto(server.appUrl + '?sample=wiz20');
    await page.waitForURL(/h=/);
    await waitReady(page);
    return { ctx, page, id: String(new URL(page.url()).searchParams.get('h')) };
  };
  const [a, b] = await Promise.all([phone(), phone()]);
  fake = fakePartyServer({ heroes: [a.id, b.id] });
  const enter = async (/** @type {import('playwright').Page} */ p, /** @type {RegExp} */ how) => {
    const ask = p.locator('.ask button', { hasText: how });
    if (await ask.count()) await ask.click();
    await p.locator('.tab[data-tab=party]').click();
  };
  await enter(a.page, /^Играю/);
  await a.page.locator('.party-go', { hasText: 'Собрать партию' }).click();
  await a.page.locator('.party-go', { hasText: 'Отправить приглашение' }).click();
  const code = await a.page.locator('.party-way .party-code b').innerText();
  const sent = await a.page.evaluate(() => /** @type {any} */ (window).sent);
  assert.match(sent, new RegExp(`\\?party=${code.replace('-', '')}\\n`));
  assert.ok(sent.includes(`код ${code}`), sent);
  // друг открыл лист «просто посмотреть»: вкладка сама говорит, что нажать
  await enter(b.page, /^Просто/);
  if (await b.page.locator('.party-play').count()) await b.page.locator('.party-play').click();
  await b.page.locator('.mode-sw-b', { hasText: 'Меня позвали' }).click();
  await b.page.locator('.party-in-code').fill(code);
  await b.page.locator('.party-go', { hasText: 'Войти' }).click();
  await b.page.locator('.party-m').waitFor();
  assert.equal(await b.page.locator('.party-way').count(), 0);
  // у первого друг появляется сам: каналов здесь нет, значит опрос, до 10 секунд
  await a.page.locator('.party-m').waitFor({ timeout: 14000 });
  assert.equal(await a.page.locator('.party-way').count(), 0);
  assert.match(await a.page.locator('.party-head .party-code').innerText(), new RegExp(code));
  await Promise.all([a.ctx.close(), b.ctx.close()]);
});

test('приглашение ссылкой: главная говорит, куда зовут; выбрал героя — вопрос «Войти?»; вошёл — партия на экране, ссылка второй раз не спросит', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  /** @type {ReturnType<typeof fakePartyServer> | null} */
  let fake = null;
  await ctx.route(/supabase\.co/, async (r) => {
    const fn = r.request().url().split('/rpc/')[1] || '', body = r.request().postDataJSON();
    if (!fn.startsWith('app_party')) return r.abort();
    fake ??= fakePartyServer({ heroes: [body.p_hero], seed: { code: 'K7M4PX', name: 'Наши', members: [{ hero: IVELA, card: { n: 'Ивеля', cls: 'Друид 5', lvl: 5, hp: [21, 38, 0] } }] } });
    const a = await fake.rpc(fn, body);
    return r.fulfill({ status: a.ok ? 200 : a.status || 400, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(a.data ?? null) });
  });
  const page = await ctx.newPage();
  await page.goto(server.appUrl + '?sample=wiz20');
  await page.waitForURL(/h=/);
  await waitReady(page);
  await page.goto(server.appUrl + '?party=K7M4PX');
  await waitReady(page);
  assert.match(await page.locator('.hm-says').innerText(), /Вас зовут в партию K7M-4PX/);
  await page.screenshot({ path: join(OUT_DIR, 'party-invite-home.png') });
  // герои свёрнуты: важно, что их ссылка несёт приглашение с собой
  const href = await page.locator('.home-row.is-test .home-hero').first().getAttribute('href');
  assert.match(String(href), /party=K7M4PX/);
  await page.goto(server.appUrl + href);
  await page.waitForURL(/h=/);
  await waitReady(page);
  const play = page.locator('button:visible', { hasText: /^Играю/ });
  await Promise.race([play.first().waitFor(), page.locator('.party-ask').waitFor()]).catch(() => {});
  if (await play.count()) await play.first().click();
  await page.locator('.party-ask').waitFor({ timeout: 8000 });
  assert.match(await page.locator('.party-ask').innerText(), /Войти в партию K7M-4PX\?/);
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'party-invite-ask.png') });
  await page.locator('.party-ask button', { hasText: /^Войти$/ }).click();
  await ivela(page).waitFor();
  assert.equal(new URL(page.url()).searchParams.has('party'), false);
  await page.reload();
  await waitReady(page);
  await page.waitForTimeout(800);
  assert.equal(await page.locator('.party-ask').count(), 0);
  await ctx.close();
});

test('друг в облике зверя: видно хиты облика и свои; ранили облик — удар по ним; вышел из облика — это не рана', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  await friend(page, { cond: [], conc: undefined, form: 'Бурый медведь', fhp: [34, 34, 0] });
  await page.waitForFunction(() => /^34 из 34 свои 21 из 38$/.test([...document.querySelectorAll('.party-m')[0].querySelectorAll('.party-hp-v')].map((x) => x.textContent).join(' ')));
  await friend(page, { fhp: [1, 34, 0] });
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 3000 });
  await page.waitForFunction(() => document.querySelector('.party-m .party-hp-v b')?.textContent === '1' && !document.querySelector('.live-fx'), null, { timeout: 4000 });
  await ivela(page).click();
  await still(page);
  assert.match((await page.locator('.drawer').first().innerText()).replace(/\s+/g, ' '), /1 из 34 свои 21 из 38/);
  await page.locator('.drawer-close').click();
  await friend(page, { form: undefined, fhp: undefined });
  await page.waitForFunction(() => document.querySelector('.party-m .party-hp-v b')?.textContent === '21');
  assert.equal(await page.locator('.live-fx').count(), 0);
  await done();
});

test('вас убрали из партии: сказано, из какой и по какому коду вернуться; вошли снова — строки нет', async () => {
  const { page, done } = await open('tab=party');
  await ready(page);
  await page.evaluate(async (me) => {
    const s = /** @type {any} */ (window).partyServer;
    await s.rpc('app_party_drop', { p_hero: 'a'.repeat(32), p_seat: s.members.get(me).seat });
  }, ME);
  const line = page.locator('.party-gone');
  await line.waitFor({ timeout: 4000 });
  assert.equal(await line.innerText(), 'Вас больше нет в партии «Ночные странники». Вернуться можно по коду K7M-4PX.');
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'party-gone.png') });
  await page.locator('.mode-sw-b', { hasText: 'Меня позвали' }).click();
  await page.locator('.party-in-code').fill('K7M-4PX');
  await page.locator('.party-go', { hasText: 'Войти' }).click();
  await page.locator('.party-m').first().waitFor();
  assert.equal(await line.count(), 0);
  await done();
});
