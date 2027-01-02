// «Призванные» — боевой лист существа (engine/ui/tabs/summon2.js, Алексей 2026-12-23): шапка вкладки — само существо.
//  — лист каждого существа правил на узком телефоне цел: ничего не обрезано, не мельче 11, под палец, низ на экране;
//  — закладки по видам, стая рядом мест; «ещё N ›», когда не вошли;
//  — приказ, атака, «Дальше», общий урон по стае, «Призвать» — с самого листа;
//  — «Отозвать существо» на виду у любого существа, окно говорит, что будет, и делает именно это;
//  — призыв ничего не меняет на остальных листах героя;
//  — союзник рядом с целью и разбег спрашиваются там, где меняют бросок, и доходят до ядра.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { badTouch } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { DRUID } from '../../stand/sheet/druid.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const rules = makeRules(rules2014());
/** @param {any} h @param {any[]} cmds @returns {any} */
const run = (h, ...cmds) => {
  let x = structuredClone(h);
  for (const c of cmds) { const r = apply(x, c, rules, { src: (n = 12) => Math.min(n, 12) }); assert.ok(!r.no, `${c.t}: ${JSON.stringify(r.no)}`); x = r.hero; }
  return x;
};
/** Друид, рядом с которым только эти существа. @param {string[]} ids @param {any} [more] @returns {any} */
const withThem = (ids, more = {}) => {
  /** @type {any} */ const h = structuredClone(DRUID);
  h.state.sum = ids.map((id, i) => ({ uid: `t${i + 1}`, id, via: 'conjure-animals', slot: 5, cls: 'druid', hp: { cur: 7 }, turn: 'own-init', order: 'none', ...more }));
  delete h.state.conc;
  return h;
};
const wolves = () => run(DRUID, { t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } });

/**
 * Вкладка «Призванные» на стенде.
 * @param {any} hero @param {(page: import('playwright').Page) => Promise<void>} go @param {{phone?: number, mid?: boolean}} [o] mid — к20 без 1 и 20
 */
async function open(hero, go, { phone = 0, mid = false } = {}) {
  const context = await browser.newContext(PHONES[phone].options);
  await context.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  if (mid) await context.addInitScript(midDice);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=summon`);
  await waitReady(page);
  await page.waitForSelector('.fight.summon');
  try { await go(page); assert.deepEqual(errors, []); } finally { await context.close(); }
}
/** к20 без 1 и 20: на 20 костей урона вдвое больше, на 1 спрашивать нечего. */
const midDice = () => {
  let k = 0;
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => {
    if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
    a[0] = 10 + (k++ % 7);
    return a;
  };
};
/** Нажать (мимо движения шторки). @param {import('playwright').Page} page @param {string} sel @param {number} [i] */
const tap = async (page, sel, i = 0) => { const l = page.locator(sel).nth(i); await l.waitFor({ state: 'attached', timeout: 8000 }); await l.evaluate((/** @type {HTMLElement} */ e) => e.click()); };
const uidOn = (/** @type {import('playwright').Page} */ page) => page.locator('.sm2').getAttribute('data-uid');
const text = (/** @type {import('playwright').Page} */ page, /** @type {string} */ sel) => page.locator(sel).first().innerText();

test('лист каждого существа правил на узком телефоне: цел, читается, под палец', async () => {
  const ids = [...rules.creatures.keys()];
  assert.ok(ids.length > 100, `существ в правилах: ${ids.length}`);
  // по сорок за раз: так быстрее, чем все разом (лист героя считается заново на каждое нажатие)
  /** @type {string[][]} */ const parts = [];
  for (let i = 0; i < ids.length; i += 40) parts.push(ids.slice(i, i + 40));
  /** @type {string[]} */ const bad = [];
  let seen = 0;
  // по двое разом: иначе на всех уходит две минуты
  const one = async (/** @type {string[]} */ part) => {
    await open(withThem(part), async (page) => {
      for (let i = 0; i < part.length; i++) {
        await tap(page, '.sm2-tabs .sm2-more');
        await tap(page, '.drawer .sm2-wide', i);
        await page.waitForFunction((uid) => document.querySelector('.sm2')?.getAttribute('data-uid') === uid && !document.querySelector('.drawer-layer:not([hidden])'), `t${i + 1}`); // список ушёл совсем: пока он виден, кнопки под ним не проверяются
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const id = part[i];
        const look = await page.evaluate(scanLook);
        const touch = await badTouch(page);
        for (const x of [...look, ...touch]) bad.push(`${id}: ${x.kind} ${x.sel} «${x.text}» ${x.v}`);
        const fit = await page.evaluate(() => {
          const foot = /** @type {Element} */ (document.querySelector('.sm2-foot')).getBoundingClientRect();
          const bar = /** @type {Element} */ (document.querySelector('.tabbar')).getBoundingClientRect();
          const mid = /** @type {Element} */ (document.querySelector('.sm2-mid')).getBoundingClientRect();
          const back = /** @type {Element} */ (document.querySelector('.sm2-recall')).getBoundingClientRect();
          return { foot: foot.bottom <= bar.top + 1 && foot.height >= 44, mid: Math.round(mid.height), back: back.height >= 44 && back.top >= 0 && back.bottom < mid.top + 1 };
        });
        if (!fit.foot) bad.push(`${id}: низ листа уехал под вкладки`);
        if (!fit.back) bad.push(`${id}: «Отозвать существо» не на виду`);
        if (fit.mid < 96) bad.push(`${id}: на дела осталось ${fit.mid} точек`);
        seen++;
      }
    });
  };
  await Promise.all([0, 1].map(async () => { for (let p = parts.shift(); p; p = parts.shift()) await one(p); }));
  assert.equal(seen, ids.length);
  assert.deepEqual([...new Set(bad)].slice(0, 40), [], `нарушений: ${bad.length}`);
});

test('стая: место каждого, атака, «Дальше», урон нескольким сразу', async () => {
  const h = run(wolves(), { t: 'turn.start' }, { t: 'turn.end' });
  const pack = h.state.sum.filter((/** @type {any} */ s) => s.id === 'wolf');
  await open(run(h, { t: 'summon.turn', uid: pack[0].uid }), async (page) => {
    await tap(page, '.sm2-tab[data-id="wolf"]');
    assert.equal(await page.locator('.sm2-pack .sm2-one').count(), pack.length, 'место у каждого волка');
    const first = await uidOn(page);
    assert.equal(await page.locator('.sm2-one.is-on').count(), 1);
    // Тактика стаи: союзник рядом с целью → преимущество
    await tap(page, '.sm2-acts .ft-card');
    await page.waitForSelector('.drawer [data-modes="adv"]');
    assert.match(await page.locator('.drawer-body').innerText(), /Тактика стаи: если рядом с целью союзник/);
    await tap(page, '[data-modes="adv"] [data-mode="1"]');
    assert.equal(await page.locator('[data-modes="adv"] [data-mode="1"]').getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('[data-modes="adv"] [data-mode="1"]').innerText(), /Тактика стаи/, 'чьё преимущество, сказано под словом');
    await tap(page, '.drawer .ft-flow .go');
    await page.waitForFunction(() => /Преимущество|преимуществ/.test(document.querySelector('.drawer')?.textContent || '') && document.querySelector('.drawer [data-hit], .drawer .ft-flow .go'));
    await tap(page, '.drawer-close');
    await page.waitForFunction((uid) => document.querySelector(`.sm2-one[data-uid="${uid}"]`)?.classList.contains('is-spent'), first);
    // сходил — «Дальше» ведёт к следующему, который ещё не ходил
    const next = page.locator('.sm2-now .go', { hasText: 'Дальше' });
    assert.equal(await next.count(), 1);
    await next.evaluate((/** @type {HTMLElement} */ e) => e.click());
    await page.waitForFunction((uid) => document.querySelector('.sm2')?.getAttribute('data-uid') !== uid, first);
    // огненный шар задел троих: урон вводится один раз, хиты у каждого свои
    const hits = async () => (await page.locator('.sm2-one b').allInnerTexts()).map(Number);
    const was = await hits();
    await tap(page, '.sm2-head .vit-hp');
    await page.waitForSelector('.drawer [data-modes="hit"]');
    assert.equal(await page.locator('.drawer [data-modes="hit"] button:not(:disabled)').count(), pack.length - 1);
    await tap(page, '.drawer [data-modes="hit"] button:not(:disabled)', 0);
    await tap(page, '.drawer [data-modes="hit"] button:not(:disabled)', 1);
    await page.locator('.drawer input').first().fill('3');
    await page.locator('.drawer .go', { hasText: 'Записать урон' }).evaluate((/** @type {HTMLElement} */ e) => e.click());
    await page.waitForFunction(() => /Урон 3/.test(document.querySelector('.sm2-now')?.textContent || ''));
    await still(page); // число на клетке меняется, когда удар долетел
    const now = await hits();
    assert.equal(was.filter((n, i) => now[i] === n - 3).length, 3, `трое ранены на 3: ${was} → ${now}`);
    assert.equal(was.filter((n, i) => now[i] === n).length, pack.length - 3, 'остальные целы');
  });
});

test('приказ отдаётся с листа и тратит бонусное действие; последнего отозвали — вкладки нет', async () => {
  const h = run(DRUID, { t: 'summon.end', uid: 's1' }, { t: 'turn.start' });
  await open(h, async (page) => {
    await tap(page, '.sm2-now .go[data-cmd="summon.order"]');
    await page.waitForFunction(() => /Приказ отдан/.test(document.querySelector('.sm2-now')?.textContent || ''));
    assert.equal(await page.locator('.sm2-now .go[data-cmd="summon.order"]').count(), 0, 'второй раз не приказать');
    await tap(page, '.sm2-recall');
    await tap(page, '.drawer .sm2-way');
    await page.waitForFunction(() => !document.querySelector('.sm2'));
  });
});

test('«+ Призвать»: список, карточка поверх, «Назад» возвращает к списку', async () => {
  await open(structuredClone(DRUID), async (page) => {
    await tap(page, '.sm2-call');
    await page.waitForSelector('.drawer-layer.is-open .ft-card');
    const title = await text(page, '.drawer-title');
    await tap(page, '.drawer .ft-card');
    await page.waitForFunction((t) => document.querySelector('.drawer-title')?.textContent !== t, title);
    await tap(page, '.drawer-up');
    await page.waitForFunction((t) => document.querySelector('.drawer-title')?.textContent === t, title);
  });
});

test('много видов и большая стая: «ещё N ›», открытый всегда на виду', async () => {
  await open(withThem(['wolf', 'owl', 'cat', 'rat', 'hawk', 'bat', ...Array(16).fill('wolf')]), async (page) => {
    assert.equal(await page.locator('.sm2-tabs .sm2-tab').count(), 3);
    assert.equal(await page.locator('.sm2-pack .sm2-one').count(), 10);
    await tap(page, '.sm2-tabs .sm2-more');
    await page.waitForSelector('.drawer .sm2-wide');
    await tap(page, '.drawer .sm2-wide', 4);
    await page.waitForFunction(() => document.querySelector('.sm2-tab.is-on')?.getAttribute('data-id') === 'bat');
  });
});

test('разбег: боевой конь попал с разбега — ядро добавляет, что делает цель', async () => {
  await open(withThem(['warhorse', 'boar']), async (page) => {
    for (const id of ['warhorse', 'boar']) {
      if (await page.locator('.sm2-tab.is-on').getAttribute('data-id') !== id) await tap(page, `.sm2-tab[data-id="${id}"]`);
      await page.waitForFunction((x) => document.querySelector('.sm2-tab.is-on')?.getAttribute('data-id') === x, id);
      await tap(page, '.sm2-acts .ft-card');
      const run = page.locator('.drawer .go', { hasText: 'с разбега' });
      const miss = page.locator('.drawer .go', { hasText: 'Мимо' });
      // единица на кубике — промах без вопросов, бросаем заново
      for (let i = 0; i < 5; i++) {
        await page.locator('.drawer .r3-go').evaluate((/** @type {HTMLElement} */ e) => e.click());
        await miss.or(run).first().waitFor({ state: 'attached' });
        if (await run.count()) break;
        await tap(page, '.drawer-close');
        await tap(page, '.sm2-acts .ft-card');
      }
      await run.first().evaluate((/** @type {HTMLElement} */ e) => e.click());
      await page.waitForFunction(() => /С разбега: цель делает спасбросок Силы, Сл \d+/.test(document.querySelector('.drawer')?.textContent || ''));
      await tap(page, '.drawer-close');
      await page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open'));
    }
  });
});

// ——— отозвать ———

/** Открыть «Отозвать существо» и прочитать окно: слова и кнопки. @param {import('playwright').Page} page */
const recall = async (page) => {
  await tap(page, '.sm2-recall');
  await page.waitForSelector('.drawer-layer.is-open .ask-acts');
  return { say: await page.locator('.drawer').innerText(), go: await page.locator('.drawer .sm2-way').allInnerTexts() };
};
const state = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => structuredClone(/** @type {any} */ (window).APP_SHEET.journal.hero.state));

test('отозвать: концентрация — уходят все, кого она держит; один из стаи — остальные остаются', async () => {
  const h = run(wolves(), { t: 'turn.start' });
  const pack = h.state.sum.filter((/** @type {any} */ s) => s.id === 'wolf');
  await open(h, async (page) => {
    await tap(page, '.sm2-tab[data-id="wolf"]');
    const r = await recall(page);
    assert.match(r.say, new RegExp(`Волк ×${pack.length}`));
    assert.match(r.say, /ячейка не вернётся/);
    assert.deepEqual(r.go, [`Отозвать всех (${pack.length})`, 'Ушёл только Волк 1']);
    await tap(page, '.drawer .sm2-way', 1);
    await page.waitForFunction((n) => document.querySelectorAll('.sm2-pack .sm2-one').length === n, pack.length - 1);
    assert.equal((await state(page)).conc?.id, 'conjure-animals', 'концентрация держится');
    await recall(page);
    await tap(page, '.drawer .sm2-way');
    await page.waitForFunction(() => !document.querySelector('.sm2-tab[data-id="wolf"], .sm2-pack'));
    const st = await state(page);
    assert.ok(!st.conc, 'концентрация отпущена');
    assert.ok(!st.turn.used.action, 'действие не потрачено');
  });
});

test('отозвать фамильяра: на время — вернётся с теми же хитами; насовсем — уходит; в бою это ваше действие', async () => {
  const h = withThem(['octopus'], { via: 'find-familiar', kind: 'familiar', hp: { cur: 2 } });
  await open(run(h, { t: 'turn.start' }), async (page) => {
    assert.deepEqual((await recall(page)).go, ['Спрятать на время', 'Отозвать насовсем']);
    await tap(page, '.drawer .sm2-way');
    await page.waitForFunction(() => /Спрятан/.test(document.querySelector('.sm2-now')?.textContent || ''));
    let st = await state(page);
    assert.ok(st.sum[0].away && st.turn.used.action, 'спрятан, действие потрачено');
    assert.equal(st.sum[0].hp.cur, 2);
    // действие уже потрачено: насовсем в этот ход нельзя, окно говорит, что сделать, а не молчит
    assert.deepEqual((await recall(page)).go, ['Отозвать насовсем']);
    await tap(page, '.drawer .sm2-way');
    await page.waitForFunction(() => /действие/i.test(document.querySelector('.drawer .ft-note')?.textContent || ''));
    st = await state(page);
    assert.equal(st.sum.length, 1);
  });
  await open(h, async (page) => {
    await recall(page);
    await tap(page, '.drawer .sm2-way', 1);
    await page.waitForFunction(() => !document.querySelector('.sm2'));
    assert.ok(!(await state(page)).sum, 'его больше нет');
  });
});

test('отозвать: скакун вернётся тем же заклинанием, нежить по слову не уходит, элементаль опасен', async () => {
  const CASES = [
    { ids: ['warhorse'], more: { via: 'find-steed', kind: 'steed' }, say: /вернётся с полными хитами/, go: ['Отозвать'] },
    { ids: ['skeleton'], more: { via: 'animate-dead', ctrl: '20 h' }, say: /не исчезает по вашему слову/, go: ['Убрать с листа'] },
    { ids: ['fire-elemental'], more: { via: 'conjure-elemental' }, conc: 'conjure-elemental', say: /выйдет из-под контроля/, go: ['Отпустить концентрацию', 'Убрать с листа'] },
    { ids: ['fire-elemental'], more: { via: 'conjure-elemental', loose: true, free: true, left: '40 min' }, say: /решает мастер/, go: ['Убрать с листа'] },
  ];
  for (const c of CASES) {
    const h = withThem(c.ids, c.more);
    if (c.conc) h.state.conc = { id: c.conc };
    await open(h, async (page) => {
      const r = await recall(page);
      assert.match(r.say, c.say, c.ids[0]);
      assert.deepEqual(r.go, c.go, c.ids[0]);
    });
  }
});

// ——— реакции существа и касание ———

test('провоцированная атака: он бьёт своей реакцией, ваши действие и реакция целы', async () => {
  await open(run(withThem(['wolf']), { t: 'turn.start' }), async (page) => {
    await tap(page, '.ft-field[data-field="reaction"] .ft-card');
    await page.waitForFunction(() => /уходит из его досягаемости/.test(document.querySelector('.drawer')?.textContent || ''));
    await tap(page, '.drawer .ft-flow .go');
    await page.waitForFunction(() => !!(/** @type {any} */ (window)).APP_SHEET.journal.hero.state.sum[0].used?.reaction);
    const st = await state(page);
    assert.ok(!st.sum[0].used.action, 'его действие цело');
    assert.ok(!st.turn.used.action && !st.turn.used.reaction, 'ваш ход цел');
    await tap(page, '.drawer-close');
    await page.waitForFunction(() => document.querySelector('.ft-field[data-field="reaction"] .ft-fcoin')?.classList.contains('is-spent'));
  });
});

// ——— что бывает потом (последняя сверка, шаг 5б) ———

test('копьё двумя руками: свой ответ «Попал»; кислота в животе жабы бросается своей кнопкой; число без вида не названо уроном', async () => {
  const fight = (/** @type {string} */ id) => run(withThem([id], { hp: { cur: 30 } }), { t: 'fight.start' }, { t: 'turn.start' });
  /** @param {import('playwright').Page} page @param {string} n */
  const press = (page, n) => page.evaluate((w) => /** @type {any} */ ([...document.querySelectorAll('.sm2 .ft-card')].find((e) => (e.textContent || '').replace(/\u00ad/g, '').includes(w)))?.click(), n);
  await open(withThem(['salamander'], { hp: { cur: 30 } }), async (page) => {
    await press(page, 'Копьё');
    await tap(page, '.drawer .ft-flow .go');
    await tap(page, '[data-how="two"]');
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.some((/** @type {any} */ e) => e.kind === 'dmg' && e.dice.length === 2 && e.dice.every((/** @type {any} */ d) => d.d === 8)));
  }, { mid: true });
  await open(fight('giant-toad'), async (page) => {
    await press(page, 'Кислота внутри');
    await page.waitForSelector('.drawer-layer.is-open');
    assert.match(await text(page, '.drawer'), /хода не тратит/);
  });
  await open(fight('stirge'), async (page) => {
    await press(page, 'Пьёт кровь');
    await page.waitForSelector('.drawer-layer.is-open');
    const say = await text(page, '.drawer');
    assert.match(say, /Бросок/);
    assert.doesNotMatch(say, /Урон/);
  });
});

// ——— призыв живёт только в «Призванных» ———

test('существо рядом ничего не меняет на остальных листах героя', async () => {
  // тот же герой, только рядом появились звери: каждая вкладка и обе боковые шторки должны остаться буква в букву
  const KINDS = [
    withThem(['octopus'], { via: 'find-familiar', kind: 'familiar' }),
    withThem(['wolf', 'wolf', 'brown-bear']),
    withThem(['warhorse'], { via: 'find-steed', kind: 'steed' }),
  ];
  const alone = withThem([]);
  delete alone.state.sum;
  /** @param {any} hero @param {any[]} cmds */
  const looks = async (hero, cmds = []) => {
    const context = await browser.newContext(PHONES[0].options);
    await context.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, run(hero, ...cmds));
    await context.addInitScript(() => localStorage.setItem('tab-coins', '0')); // все вкладки внизу сразу
    const page = await context.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?tab=char`);
    await waitReady(page);
    /** @type {Record<string, string>} */
    const out = {};
    for (const tab of ['char', 'fight', 'talk', 'bag', 'gear', 'party']) {
      if (tab === 'talk' && cmds.length) continue; // в бою «Отыгрыша» нет
      if (tab !== 'char') await tap(page, `.tab[data-tab="${tab}"]`);
      await page.waitForFunction((t) => document.querySelector('.sheet-pane')?.getAttribute('data-tab') === t, tab);
      await page.waitForTimeout(250);
      out[tab] = await page.locator('.sheet-pane').innerText();
    }
    for (const k of ['side', 'magic']) {
      const lay = await page.evaluate((n) => { const d = (/** @type {any} */ (window)).APP_SHEET[n]; d.open(); return new Promise((r) => { setTimeout(() => { const t = [...document.querySelectorAll('[role="dialog"], .side, .magic, .side-layer, .magic-layer')].map((e) => /** @type {HTMLElement} */ (e).innerText).join('\n'); d.close?.(); r(t); }, 600); }); }, k);
      out[k] = String(lay);
    }
    await context.close();
    return out;
  };
  for (const cmds of [[], [{ t: 'turn.start' }]]) {
    const [was, ...now] = await Promise.all([alone, ...KINDS].map((h) => looks(h, cmds)));
    assert.ok(was.fight.length > 50 && was.fight !== was.char, 'вкладки открылись');
    assert.ok(was.side.length > 100 && was.magic.length > 100, `шторки открылись: ${was.side.length}, ${was.magic.length}`);
    now.forEach((n, i) => assert.deepEqual(n, was, `призыв ${i + 1}${cmds.length ? ' в бою' : ''} изменил чужой лист`));
  }
});

// Учебная тревога 2027-01-02: вид урона мог не дойти до стаи, и ни одна проверка этого не замечала
test('урон по стае: выбранный вид доходит до каждого, сопротивление делит вдвое', async () => {
  await open(withThem(['boggle', 'boggle', 'boggle']), async (page) => {
    const hits = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.sum.map((/** @type {any} */ s) => s.hp.cur));
    await tap(page, '.sm2-head .vit-hp');
    await page.waitForSelector('.drawer [data-modes="hit"]');
    await tap(page, '.drawer [data-modes="hit"] button:not(:disabled)', 0);
    await tap(page, '.drawer [data-dmg="fire"]');
    await page.locator('.drawer input').first().fill('6');
    await page.locator('.drawer .go', { hasText: 'Записать урон' }).evaluate((/** @type {HTMLElement} */ e) => e.click());
    await page.waitForFunction(() => /Урон \d/.test(document.querySelector('.sm2-now')?.textContent || ''));
    assert.deepEqual((await hits()).sort(), [4, 4, 7], 'двое задеты огнём 6: сопротивление оставляет 3');
  });
});
