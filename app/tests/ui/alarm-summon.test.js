// Учебная тревога, участок «Призванные», метка на враге и «Поле боя» (2027-01-02): код нарочно портили по одному месту,
// и эти поломки не замечала ни одна проверка: кнопка нажималась, окно отвечало, а записывалось не то. Поэтому после
// нажатия сверяется сам герой (journal.hero): кто ранен, чей ход, чьё действие потрачено, каким был бросок.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { apply } from '../../engine/core/apply.js';
import { DRUID } from '../../stand/sheet/druid.js';
import { mageHero } from '../helpers/feat-heroes.js';
import { openRight } from '../helpers/magic.js';
import { beastHero, echoHero, gunHero, lockHero, markHero } from '../helpers/feature-heroes.js';
import { hero as bookHero } from '../rules/final-kit.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const rules = standRules();
/** Герой, с которым это уже случилось. @param {any} h @param {any[]} cmds @returns {any} */
const run = (h, ...cmds) => {
  let x = structuredClone(h);
  for (const c of cmds) { const r = apply(x, c, rules, { src: (n = 12) => Math.min(n, 12) }); assert.ok(!r.no, `${c.t}: ${JSON.stringify(r.no)}`); x = r.hero; }
  return x;
};
/** Рядом с героем только эти существа. @param {any[]} ids @param {any} [more] @param {any} [hero] @returns {any} */
const withThem = (ids, more = {}, hero = DRUID) => {
  const h = structuredClone(hero);
  h.state.sum = ids.map((id, i) => ({ uid: `t${i + 1}`, id, via: 'conjure-animals', slot: 5, cls: 'druid', turn: 'own-init', order: 'none', ...more, hp: { cur: 7, temp: 0, ...more.hp } }));
  delete h.state.conc;
  return h;
};
const START = { t: 'fight.start' }, MY = { t: 'turn.start' }, END = { t: 'turn.end' };

/**
 * Лист этого героя на стенде. die: что показывают кубики (0 — единицы, 19 — двадцатка на к20, иначе 11…17).
 * @param {any} hero @param {(p: {page: import('playwright').Page, st: () => Promise<any>, one: () => Promise<any>, last: (kind?: string) => Promise<any>,
 *   tap: (sel: string, i?: number) => Promise<void>, go: (t: string|RegExp) => Promise<void>, until: (fn: string) => Promise<void>, close: () => Promise<void>}) => Promise<void>} fn
 * @param {{tab?: string, die?: number, q?: string}} [o]
 */
async function open(hero, fn, { tab = 'summon', die, q = '' } = {}) {
  const ctx = await browser.newContext({ ...PHONES[1].options, reducedMotion: 'reduce' });
  await ctx.addInitScript(({ h, die }) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = die ?? 10 + (k++ % 7);
      return a;
    };
  }, { h: hero, die });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${q}`);
  assert.equal(await waitReady(page), '1');
  const st = () => page.evaluate(() => structuredClone(/** @type {any} */ (window).APP_SHEET.journal.hero.state));
  // мимо движения шторки: нажимает сам узел, видимый
  const press = async (/** @type {import('playwright').Locator} */ l) => { await l.waitFor({ state: 'attached' }); await l.evaluate((/** @type {HTMLElement} */ e) => e.click()); };
  try {
    await fn({
      page, st,
      one: async () => (await st()).sum?.[0],
      last: (kind) => page.evaluate((k) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).filter((/** @type {any} */ e) => !k || e.kind === k).at(-1), kind),
      tap: (sel, i = 0) => press(page.locator(sel).filter({ visible: true }).nth(i)),
      go: (t) => press(page.locator('.drawer button, .app-notice button').filter({ visible: true, hasText: t }).first()),
      until: async (f) => { await page.waitForFunction((src) => { const s = /** @type {any} */ (window).APP_SHEET.journal.hero.state; return new Function('s', `return ${src}`)(s); }, f); },
      close: async () => { await page.evaluate(() => /** @type {HTMLElement|null} */ (document.querySelector('.drawer-layer.is-open .drawer-close, .drawer-layer.is-open [aria-label="Закрыть"]'))?.click()); await page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open')); },
    });
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
}

// ——— «Броски» существа ———

test('«Броски» существа: катится то, что нажали, с тем режимом, что выбрали', async () => {
  await open(withThem(['satyr']), async ({ tap, last }) => {
    await tap('.sm2-foot [data-mode="roll"]');
    await tap('.drawer [data-save="dex"]');
    let e = await last();
    assert.deepEqual([e.kind, e.tags, e.adv || 0], ['save', ['t1', 'dex'], 0]);
    await tap('.drawer [data-modes="adv"] [data-mode="-1"]');
    await tap('.drawer [data-save="wis"]');
    e = await last();
    assert.deepEqual([e.kind, e.tags[1], e.adv], ['save', 'wis', -1], 'помеха дошла до кубиков');
    await tap('.drawer [data-check="stealth"]');
    e = await last();
    assert.deepEqual([e.kind, e.tags[1], e.adv], ['check', 'stealth', -1], 'навык, а не голая характеристика');
    await tap('.drawer [data-check="cha"]');
    e = await last();
    assert.deepEqual([e.kind, e.tags[1], e.adv], ['check', 'cha', -1]);
    // сопротивление магии: преимущество только когда отмечено, что это магия; с помехой они гасят друг друга
    await tap('.drawer [data-modes="adv"] [data-mode="-1"]'); // второе нажатие снимает помеху
    await tap('.drawer [data-mode="magic"]');
    await tap('.drawer [data-save="con"]');
    e = await last();
    assert.deepEqual([e.tags[1], e.adv], ['con', 1], 'против магии с преимуществом');
  });
});

// ——— атака ———

test('атака существа: «Преимущество» уходит в бросок; на 20 кости урона удваиваются; на 1 «Попал» нет', async () => {
  const bear = withThem(['brown-bear'], { hp: { cur: 30 } });
  const bite = async (/** @type {any} */ p) => { await p.tap('.sm2-acts .ft-card'); await p.page.waitForSelector('.drawer [data-modes="adv"]'); };
  await open(bear, async (p) => {
    await bite(p);
    await p.tap('.drawer [data-modes="adv"] [data-mode="1"]');
    await p.tap('.drawer .r3-go');
    await p.page.waitForSelector('.drawer .go:has-text("Попал")', { state: 'attached' });
    assert.equal((await p.last()).adv, 1);
    await p.go(/^Попал$/);
    await p.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).kind === 'dmg');
    assert.equal((await p.last('dmg')).dice.length, 1, 'обычный урон: 1к8');
  });
  await open(bear, async (p) => {
    await bite(p);
    await p.tap('.drawer .r3-go');
    await p.go('Бросить урон крита');
    await p.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).kind === 'dmg');
    assert.equal((await p.last('dmg')).dice.length, 2, 'крит: кости дважды');
  }, { die: 19 });
  await open(bear, async (p) => {
    await bite(p);
    await p.tap('.drawer .r3-go');
    await p.page.waitForSelector('.drawer .go:has-text("Мимо")', { state: 'attached' });
    assert.equal(await p.page.locator('.drawer .go:has-text("Попал")').count(), 0, 'единица всегда промах');
  }, { die: 0 });
});

test('укус паука: яд под спасброском назван отдельно, в сумму удара не сложен', async () => {
  await open(withThem(['giant-spider']), async (p) => {
    await p.tap('.sm2-acts .ft-card');
    await p.tap('.drawer .r3-go');
    await p.go(/^Попал$/);
    await p.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).kind === 'dmg');
    const log = await p.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').slice(-2));
    assert.deepEqual(log.map((/** @type {any} */ e) => e.tags[0]), ['pierce', 'poi'], JSON.stringify(log));
    const shown = Number(await p.page.locator('.drawer .tot-v').first().textContent());
    assert.equal(shown, log.find((/** @type {any} */ e) => e.tags[0] === 'pierce').total, 'большое число: только укус');
  });
});

// ——— хиты и состояния ———

test('хиты существа: «Вылечили» прибавляет, вид урона доходит до сопротивления', async () => {
  const hp = async (/** @type {any} */ p) => { await p.close(); await p.tap('.sm2-head .vit-hp'); await p.page.waitForSelector('.drawer input'); };
  await open(withThem(['boggle'], { hp: { cur: 10 } }), async (p) => {
    await hp(p);
    await p.tap('.drawer [data-dmg="fire"]');
    await p.page.locator('.drawer input').first().fill('6');
    await p.go('Записать урон');
    await p.until('s.sum[0].hp.cur !== 10');
    assert.equal((await p.one()).hp.cur, 7, 'огонь вдвое');
    await hp(p);
    await p.tap('.drawer [data-modes="hp"] [data-mode="heal"]');
    await p.page.locator('.drawer input').first().fill('4');
    await p.go(/^Вылечить$/);
    await p.until('s.sum[0].hp.cur !== 7');
    assert.equal((await p.one()).hp.cur, 11);
  });
});

test('состояния существа: два сразу записаны оба, снятое снято', async () => {
  await open(withThem(['wolf'], { cond: ['prone'] }), async (p) => {
    await p.tap('.sm2-foot [data-mode="cond"]');
    for (const c of ['prone', 'blinded', 'poisoned']) await p.tap(`.drawer .cond-tile[data-cond="${c}"]`);
    await p.go(/^Применить$/);
    await p.page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open'));
    assert.deepEqual([...(await p.one()).cond].sort(), ['blinded', 'poisoned']);
  });
});

// ——— чей ход и кто приказал ———

test('ход и приказ: «Их ход» начинает ход; отказ «сначала прикажите» тут же приказывает', async () => {
  await open(run(withThem(['wolf']), START, MY, END), async (p) => {
    // чужая очередь: укус отказан, и кнопка отказа начинает его ход
    await p.tap('.sm2-acts .ft-card');
    await p.tap('.drawer .r3-go');
    await p.go('Его ход');
    await p.until('s.sum[0].on');
  });
  await open(run(withThem(['wolf']), START, MY, END), async (p) => {
    await p.tap('.sm2-now [data-cmd="summon.turn"]');
    await p.until('s.sum[0].on');
  });
  // спутник без приказа только уклоняется: «Рывок» отказан, и кнопка отказа тут же приказывает
  await open(run(beastHero(true), { t: 'use', act: 'primal-companion-call', opts: { creature: 'beast-of-the-land' } }, START, MY), async (p) => {
    await p.tap('.sm2-basic [data-basic="dash"] button');
    await p.tap('.drawer .use-btn');
    await p.go('Отдать приказ');
    await p.until('s.turn.used.bonus');
    assert.ok((await p.one()).go, 'приказ отдан, спутник действует');
  });
});

test('спутник: «Атака вместо вашей» берёт атаку, а не бонусное действие', async () => {
  await open(run(beastHero(true), { t: 'use', act: 'primal-companion-call', opts: { creature: 'beast-of-the-land' } }, START, MY), async (p) => {
    await p.tap('.sm2-now [data-cmd="summon.order:forgo"]');
    await p.until('s.sum[0].go');
    const st = await p.st();
    assert.ok(st.turn.used.action && !st.turn.used.bonus, JSON.stringify(st.turn.used));
    assert.equal(st.sum[0].lim, 'attack');
  });
});

test('следопыт 7 уровня: «Рывок, Отход, Помощь» стоит бонусного действия, действие цело', async () => {
  const h = beastHero();
  h.build.lv.push({ cls: 'ranger', hp: 'avg', picks: {} }, { cls: 'ranger', hp: 'avg', picks: {} });
  await open(run(h, { t: 'use', act: 'rangers-companion-call', opts: { creature: 'wolf' } }, START, MY), async (p) => {
    await p.tap('.sm2-now [data-cmd="summon.order:bonus"]');
    await p.until('s.sum[0].go');
    const st = await p.st();
    assert.ok(st.turn.used.bonus && !st.turn.used.action, JSON.stringify(st.turn.used));
  });
});

test('скакун: сели верхом и спешились', async () => {
  await open(withThem(['warhorse'], { via: 'find-steed', kind: 'steed' }), async (p) => {
    await p.tap('.sm2-now [data-cmd="summon.ride"]');
    await p.until('s.sum[0].ride');
    await p.page.locator('.sm2-now button', { hasText: 'Спешиться' }).waitFor();
    await p.tap('.sm2-now [data-cmd="summon.ride"]');
    await p.until('!s.sum[0].ride');
  });
});

// ——— фамильяр ———

const FAM = { via: 'find-familiar', kind: 'familiar' };

test('фамильяр: позвали обратно; приказ атаковать вместо вас и бонусным действием', async () => {
  await open(withThem(['owl'], { ...FAM, away: true }), async (p) => {
    await p.tap('.sm2-now [data-cmd="summon.away"]');
    await p.until('!s.sum[0].away');
  });
  const imp = run(withThem(['imp'], { ...FAM, chain: true, invest: true }), START, MY);
  for (const [how, used, ok] of [['forgo', 'action', 'react'], ['bonus', 'bonus', 'turn']]) {
    await open(imp, async (p) => {
      await p.tap(`.sm2-now [data-cmd="summon.order:${how}"]`);
      await p.until('s.sum[0].atkOk');
      const st = await p.st();
      assert.equal(st.sum[0].atkOk, ok);
      assert.deepEqual(['action', 'bonus'].filter((k) => st.turn.used[k]), [used]);
    });
  }
});

test('«Передать касание»: реакцию тратит фамильяр, и у лечения, и у заклинания с атакой', async () => {
  const mage = mageHero([]);
  mage.build.lv[0].picks['wizard-cantrips'] = ['shocking-grasp', 'light', 'mage-hand'];
  const druid = structuredClone(DRUID);
  druid.state.prep = { druid: [...new Set([...(druid.state.prep?.druid || []).slice(1), 'cure-wounds'])] };
  for (const [hero, spell] of /** @type {[any, string][]} */ ([[mage, 'shocking-grasp'], [druid, 'cure-wounds']])) {
    await open(run(withThem(['owl'], FAM, hero), START, MY), async (p) => {
      await p.page.locator('.sm2 .ft-card', { hasText: 'касание' }).first().evaluate((/** @type {HTMLElement} */ e) => e.click());
      await p.tap(`.drawer [data-spell="${spell}"]`);
      await p.page.waitForTimeout(300);
      await p.tap(spell === 'cure-wounds' ? '.drawer .ft-types button, .drawer .use-btn' : '.drawer .r3-go');
      await p.until('s.turn.used.action');
      assert.ok((await p.one()).used?.reaction, `${spell}: реакция фамильяра потрачена`);
    });
  }
});

test('провоцированная атака с выбором, чем ударить: реакция существа, а не его действие', async () => {
  await open(run(withThem(['brown-bear'], { hp: { cur: 30 } }), START, MY), async (p) => {
    await p.tap('.ft-field[data-field="reaction"] .ft-card');
    await p.tap('.drawer .ft-card', 1);
    await p.page.waitForFunction(() => /уходит из его досягаемости/.test(document.querySelector('.drawer')?.textContent || '') && document.querySelector('.drawer .r3-go'));
    await p.tap('.drawer .r3-go');
    await p.until('s.sum[0].used?.reaction');
    assert.ok(!(await p.one()).used.action);
  });
});

test('помеха на солнце сказана в окне атаки', async () => {
  await open(withThem(['shadow-demon']), async (p) => {
    await p.tap('.sm2-acts .ft-card');
    await p.page.waitForSelector('.drawer .r3-go', { state: 'attached' });
    const t = [...(rules.creatures.get('shadow-demon')?.traits || [])].find((/** @type {any} */ x) => (x.mods || []).some((/** @type {any} */ m) => String(m.if || '').startsWith('light:')));
    assert.ok((await p.page.locator('.drawer').innerText()).replace(/\u00ad/g, '').includes(t.n), t.n);
  });
});

// ——— кто выходит из-под контроля ———

test('истинное имя включается и выключается; проваленная проверка выпускает дьявола из-под контроля', async () => {
  await open(withThem(['dretch'], { via: 'summon-greater-demon' }), async (p) => {
    await p.tap('.sm2-foot [data-mode="info"]');
    await p.go('Называю истинное имя');
    await p.until('s.sum[0].named');
    await p.close();
    await p.tap('.sm2-foot [data-mode="info"]');
    await p.go('Больше не называю');
    await p.until('!s.sum[0].named');
  });
  await open(withThem(['imp'], { via: 'infernal-calling' }), async (p) => {
    await p.tap('.sm2-foot [data-mode="info"]');
    await p.go('Проверка Харизмы провалена');
    await p.until('s.sum[0].loose');
  });
});

test('низшие демоны: выпавшего хватает на тех, кого предлагают, и приходит столько, сколько выпало', async () => {
  const mage = mageHero([]);
  for (const k of ['prep', 'book']) mage.state[k].wizard.push('summon-lesser-demons');
  const h = run(withThem(['owl'], FAM, mage), { t: 'cast', spell: 'summon-lesser-demons', slot: 3 });
  const got = h.state.sumRoll['summon-lesser-demons'];
  await open(h, async (p) => {
    await p.tap('.sm2-call');
    await p.tap('.drawer [data-spell="summon-lesser-demons"]');
    const cards = p.page.locator('.drawer .ft-card[data-creature]');
    await cards.first().waitFor();
    const ids = await cards.evaluateAll((l) => l.map((e) => String(/** @type {HTMLElement} */ (e).dataset.creature)));
    assert.ok(ids.length > 1);
    assert.deepEqual(ids.filter((id) => rules.creatures.get(id).cr > got.cr), [], 'сильнее выпавшего не предлагают');
    await p.tap('.drawer .ft-card[data-creature="dretch"]');
    await p.tap('.drawer .pk-go');
    await p.until('s.sum.length > 1');
    const came = (await p.st()).sum.filter((/** @type {any} */ s) => s.via === 'summon-lesser-demons');
    assert.equal(came.length, got.n);
    assert.equal(came[0].id, 'dretch');
  });
});

// ——— отозвать ———

test('отозвать: что уходит, что остаётся и чего стоит в бою', async () => {
  const fight = (/** @type {any} */ h) => run(h, START, MY);
  const elem = withThem(['fire-elemental'], { via: 'conjure-elemental', hp: { cur: 50 } });
  elem.state.conc = { id: 'conjure-elemental' };
  elem.state.act = [{ id: 'conjure-elemental', src: 'spell', conc: true, left: '50 min' }];
  /** @type {[string, any, string|RegExp, (st: any) => void][]} */
  const CASES = [
    ['фамильяр насовсем', fight(withThem(['owl'], FAM)), 'Отозвать насовсем', (st) => { assert.ok(!st.sum?.length); assert.ok(st.turn.used.action, 'действие потрачено'); }],
    ['скакун', fight(withThem(['warhorse'], { via: 'find-steed', kind: 'steed' })), /^.*Отозвать$/, (st) => { assert.ok(!st.sum?.length); assert.ok(st.turn.used.action, 'действие потрачено'); }],
    ['купленная лошадь', fight(withThem(['riding-horse'], { via: 'riding-horse-mount-out', kind: 'mount' })), 'Увести', (st) => { assert.ok(!st.sum?.length); assert.ok(!st.turn.used.action, 'действие цело'); }],
    ['нежить', withThem(['skeleton'], { via: 'animate-dead', ctrl: '20 h' }), 'Убрать с листа', (st) => assert.ok(!st.sum?.length)],
    ['элементаль', elem, 'Отпустить концентрацию', (st) => { assert.ok(!st.conc); assert.ok(st.sum[0].loose && st.sum[0].free, 'остался и не слушается'); }],
    ['пушка', fight(run(gunHero(), { t: 'use', act: 'eldritch-cannon', opts: { pick: { 'cannon-kind': 'cannon-flamethrower' } } })), 'Убрать', (st) => { assert.ok(!st.sum?.length); assert.ok(st.turn.used.action, 'действие потрачено'); }],
    ['все без концентрации', withThem(['wolf', 'wolf', 'wolf']), 'Отозвать всех', (st) => assert.ok(!st.sum?.length)],
    ['один из троих', withThem(['wolf', 'wolf', 'wolf']), 'Ушёл только', (st) => assert.deepEqual(st.sum.map((/** @type {any} */ s) => s.uid), ['t2', 't3'])],
  ];
  for (const [n, h, btn, ok] of CASES) {
    await open(h, async (p) => {
      const was = JSON.stringify(await p.st());
      await p.tap('.sm2-recall');
      await p.page.waitForSelector('.drawer .sm2-way');
      await p.page.locator('.drawer .sm2-way', { hasText: btn }).first().evaluate((/** @type {HTMLElement} */ e) => e.click());
      await p.page.waitForFunction((w) => JSON.stringify(/** @type {any} */ (window).APP_SHEET.journal.hero.state) !== w, was);
      try { ok(await p.st()); } catch (e) { throw new Error(`${n}: ${/** @type {Error} */ (e).message}`); }
    });
  }
});

test('аватар эха: «Вернуться в себя» возвращает', async () => {
  await open(run(echoHero(), { t: 'use', act: 'manifest-echo' }, { t: 'use', act: 'echo-avatar' }), async (p) => {
    await p.tap('.sm2 [data-act="echo-avatar"]');
    await p.go('Вернуться в себя');
    await p.until("!(s.act || []).some((a) => a.id === 'echo-avatar')");
    assert.equal((await p.st()).sum.length, 1, 'эхо на месте');
  });
});

// ——— метка на враге ———

test('метка: имя врага записано, «Враг упал: на другого» переносит, «Снять метку» отпускает концентрацию', async () => {
  const h = lockHero();
  h.build.lv[0].picks['warlock-spells'] = ['hex', 'hellish-rebuke'];
  await open(run(h, { t: 'cast', spell: 'hex', opts: { foe: 'new', way: 'str' } }), async (p) => {
    const mark = async () => (await p.st()).act.find((/** @type {any} */ a) => a.id === 'hex').opts.foe;
    const was = await mark();
    const card = async () => { await p.close(); await openRight(p.page); await p.tap('.mg2 [data-spell="hex"]'); await p.page.waitForSelector('.drawer .mark-who input'); };
    await card();
    await p.page.locator('.drawer .mark-who input').fill('Гоблин');
    await p.page.locator('.drawer .mark-who input').press('Enter');
    await p.until("s.foes.some((f) => f.n === 'Гоблин')");
    await p.go('на другого');
    await p.until(`s.act.find((a) => a.id === 'hex').opts.foe !== '${was}'`);
    assert.ok((await p.st()).conc, 'концентрация держится');
    await card();
    await p.go('Снять метку');
    await p.until("!s.conc && !(s.act || []).some((a) => a.id === 'hex')");
  }, { tab: 'fight' });
});

test('метка: «Враг упал» кончает обет; «Отметить другого» переводит добычу на нового', async () => {
  await open(run(bookHero('paladin', 5, 'oath-of-vengeance'), { t: 'use', act: 'vow-of-enmity', opts: { foe: 'new' } }), async (p) => {
    await openRight(p.page);
    await p.page.locator('.mg2 .ft-card', { hasText: 'Божественный канал' }).first().evaluate((/** @type {HTMLElement} */ e) => e.click());
    await p.tap('.drawer [data-act="vow-of-enmity"], .drawer [data-v="vow-of-enmity"]');
    await p.go('Враг упал');
    await p.until("!(s.act || []).some((a) => a.id === 'vow-of-enmity')");
  }, { tab: 'fight' });
  await open(run(markHero(), { t: 'use', act: 'slayers-prey', opts: { foe: 'new' } }), async (p) => {
    const was = (await p.st()).act.find((/** @type {any} */ a) => a.id === 'slayers-prey').opts.foe;
    await openRight(p.page);
    await p.tap('.mg2 [data-act="slayers-prey"]');
    await p.go('Отметить другого');
    await p.until(`s.act.find((a) => a.id === 'slayers-prey').opts.foe !== '${was}'`);
  }, { tab: 'fight' });
});

// ——— «Поле боя»: вкладка в архиве, открывается адресом &archive=1 ———

/** «Поле боя» с этими врагами и союзником. @param {any} hero @param {Parameters<typeof open>[1]} fn */
const onField = (hero, fn) => open(hero, async (p) => { await p.tap('.tab[data-tab="field"]'); await p.page.waitForSelector('.field'); await fn(p); }, { tab: 'fight', q: '&archive=1' });

test('поле боя: разные враги каждый со своими хитами; хиты, вид, сопротивления, «Снова на ногах»', async () => {
  await onField(run(DRUID, START, MY), async (p) => {
    const foe = async () => (await p.st()).foes[0];
    const card = async () => { await p.close(); await p.tap('.fd-medal[data-foe="f1"]'); await p.page.waitForSelector('.drawer .fld-num'); };
    await p.tap('.fd-add');
    await p.tap('.drawer [data-modes="count"] [data-mode="2"]');
    await p.tap('.drawer [data-modes="same"] [data-mode="false"]');
    for (const [i, v] of ['Орк', '30', '13', 'Гоблин', '7', '15'].entries()) await p.page.locator('.drawer .fd-form input').nth(i).fill(v);
    await p.go('Добавить врагов: 2');
    await p.until('s.foes?.length === 2');
    assert.deepEqual((await p.st()).foes.map((/** @type {any} */ f) => [f.n, f.hp.max, f.ac]), [['Орк', 30, 13], ['Гоблин', 7, 15]]);
    await card();
    await p.page.locator('.drawer .fld-num').fill('12');
    await p.go('Хиты стали');
    await p.until('s.foes[0].hp.cur !== 30');
    assert.deepEqual((await foe()).hp, { cur: 12, max: 30 });
    await card();
    await p.tap('.drawer [data-kind="undead"]');
    await p.until("s.foes[0].kind === 'undead'");
    await card();
    await p.tap('.drawer [data-dmg="fire"]');
    await p.until('s.foes[0].res?.length === 1');
    await card();
    await p.tap('.drawer [data-dmg="cold"]');
    await p.until("s.foes[0].res.includes('cold')");
    assert.deepEqual((await foe()).res, ['fire', 'cold']);
    await card();
    await p.go('У цели 0 хитов');
    await p.until('s.foes[0].down');
    await card();
    await p.go('Снова на ногах');
    await p.until('!s.foes[0].down');
  });
});

test('поле боя: своя область по врагу, «Провалил» берёт весь урон, «Спасся» половину', async () => {
  const h = structuredClone(DRUID);
  h.state.prep = { druid: [...new Set([...(h.state.prep?.druid || []).slice(1), 'moonbeam'])] };
  delete /** @type {any} */ (h).state.conc;
  delete /** @type {any} */ (h).state.sum;
  h.state.act = [];
  const start = run(h, START, MY, { t: 'foe.add', n: 'Орк', hp: 100 }, { t: 'cast', spell: 'moonbeam', slot: 2 });
  for (const [word, part] of /** @type {[string, number][]} */ ([['Провалил', 1], ['Спасся', 0.5]])) {
    await onField(start, async (p) => {
      await p.page.locator('.fd-zone button', { hasText: word }).evaluate((/** @type {HTMLElement} */ e) => e.click());
      await p.until('s.foes[0].hp.cur < 100');
      assert.equal(100 - (await p.st()).foes[0].hp.cur, Math.floor((await p.last('dmg')).total * part), word);
    });
  }
});

test('поле боя: союзника ранили, вылечили, поправили хиты; состояние и чужой эффект снимаются; лечение из записки ему', async () => {
  const h = structuredClone(DRUID);
  h.state.prep = { druid: [...new Set([...(h.state.prep?.druid || []).slice(1), 'cure-wounds'])] };
  await onField(run(h, START, MY, { t: 'ally.add', n: 'Торн', max: 30 }), async (p) => {
    const ally = async () => (await p.st()).allies[0];
    const card = async () => {
      await p.close();
      await p.tap('.fd-medal[data-ally="a1"]');
      await p.page.waitForTimeout(150);
      if (!await p.page.locator('.drawer .fld-num').count()) await p.tap('.fd-medal[data-ally="a1"]');
      await p.page.waitForSelector('.drawer .fld-num');
    };
    /** @type {[string, string, number][]} */
    const STEPS = [['Ранили', '12', 18], ['Вылечили', '5', 23], ['Хиты стали', '9', 9]];
    for (const [b, n, want] of STEPS) {
      await card();
      await p.page.locator('.drawer .fld-num').fill(n);
      const was = (await ally()).hp.cur;
      await p.go(b);
      await p.until(`s.allies[0].hp.cur !== ${was}`);
      assert.equal((await ally()).hp.cur, want, b);
    }
    for (const want of [true, false]) {
      await card();
      await p.tap('.drawer [data-cond="prone"]');
      await p.until(`(s.allies[0].cond || []).includes('prone') === ${want}`);
    }
    await card();
    await p.page.locator('.drawer .ft-name input').fill('Ускорение');
    await p.go(/^Записать$/);
    await p.until('s.allies[0].eff?.length === 1');
    await card();
    await p.go('Ускорение ✕');
    await p.until('!s.allies[0].eff?.length');
    await p.close();
    await p.page.locator('.fd-offer', { hasText: 'Лечение ран' }).evaluate((/** @type {HTMLElement} */ e) => e.click());
    await p.until('s.allies[0].hp.cur > 9');
  });
});

// ——— что показано после дела ———

test('лист после дела говорит правду: остаток хитов, уход, взрыв, стойкость нежити, «Неутомимый»', async () => {
  const hurt = async (/** @type {any} */ p, /** @type {number} */ n) => {
    await p.tap('.sm2-head .vit-hp');
    await p.page.locator('.drawer input').first().waitFor();
    await p.page.locator('.drawer input').first().fill(String(n));
    await p.go('Записать урон');
  };
  /** Слова о случившемся: строка листа, а если существа больше нет, окно «Призванный ушёл». @param {any} p @param {RegExp} re */
  const note = async (p, re) => (await p.page.waitForFunction((/** @type {string} */ src) => {
    const t = [...document.querySelectorAll('.sm2-note, .drawer-layer.is-open .ft-note')].map((e) => (e.textContent || '').replace(/\u00ad/g, '')).join(' ');
    return new RegExp(src).test(t) ? t : '';
  }, re.source)).jsonValue();
  await open(withThem(['wolf', 'wolf'], { hp: { cur: 9 } }), async (p) => {
    await hurt(p, 4);
    await note(p, /Осталось 5 хитов/);
    await p.page.waitForTimeout(900); // число на клетке меняется, когда удар долетел
    assert.deepEqual((await p.page.locator('.sm2-one b').allInnerTexts()).map(Number), [5, 9], 'на клетках оставшиеся хиты');
    await hurt(p, 5);
    await p.until('s.sum.length === 1');
    assert.equal((await p.one()).uid, 't2', 'ушёл раненый, а не сосед');
  });
  // пар: погиб и обжёг соседей, число то же, что на кубике
  await open(withThem(['steam-mephit', 'owl']), async (p) => {
    await hurt(p, 7);
    const t = await note(p, /Хиты на нуле: Паровой мефит исчезает.*Умирая, задевает всех в 5 футах: спасбросок Ловкости, Сл 10/);
    assert.ok(t.includes(`урон ${(await p.last('dmg')).total} `), t);
  });
  await open(withThem(['boar'], { hp: { cur: 5 } }), async (p) => {
    await hurt(p, 6);
    await note(p, /Неутомимый: остался 1 хит/);
    assert.equal((await p.one()).hp.cur, 1);
  });
  // зомби: 20 на кубике, удержался — и слова о том же
  await open(withThem(['zombie'], { hp: { cur: 5 } }), async (p) => {
    await hurt(p, 6);
    await p.go(/^Нет$/);
    await note(p, /Стойкость нежити: .*остался 1 хит/);
    assert.equal((await p.one()).hp.cur, 1);
  }, { die: 19 });
});

test('броски существа словами: названо выпавшее; паралич проваливает Ловкость сам; урон дыхания и бонус атаки те же, что в броске', async () => {
  await open(withThem(['wolf'], { cond: ['paralyzed'] }), async (p) => {
    const said = async (/** @type {RegExp} */ re) => { await p.page.waitForFunction((src) => new RegExp(src).test(document.querySelector('.drawer .sm-note')?.textContent || ''), re.source); return p.page.locator('.drawer .sm-note').innerText(); };
    await p.tap('.sm2-foot [data-mode="roll"]');
    await p.tap('.drawer [data-save="wis"]');
    assert.ok((await said(/Мудрости/)).includes(`: ${(await p.last()).total}`));
    await p.tap('.drawer [data-save="dex"]');
    assert.match(await said(/Ловкости/), /провал сам \(парализованный\)|провал сам/i);
  });
  await open(run(withThem(['magma-mephit'], { turn: 'own-init' }), START, MY, END, { t: 'summon.turn', uid: 't1' }), async (p) => {
    const coin = () => p.page.locator('.ft-field[data-field="action"] .ft-fcoin').first().getAttribute('class');
    assert.doesNotMatch(String(await coin()), /is-spent/);
    await p.page.locator('.sm2-acts .ft-card', { hasText: 'дыхание' }).first().evaluate((/** @type {HTMLElement} */ e) => e.click());
    await p.tap('.drawer .use-btn');
    await p.until('s.sum[0].used?.action');
    const dmg = (await p.last('dmg')).total;
    await p.page.waitForFunction((n) => (document.body.innerText || '').includes(`Урон ${n}`), dmg);
    await p.close();
    await p.page.waitForFunction(() => document.querySelector('.ft-field[data-field="action"] .ft-fcoin')?.classList.contains('is-spent'));
  });
  await open(withThem(['brown-bear']), async (p) => {
    await p.tap('.sm2-acts .ft-card');
    await p.page.waitForSelector('.drawer .r3-go', { state: 'attached' });
    const t = (await p.page.locator('.drawer').innerText()).replace(/\u00ad/g, '');
    await p.tap('.drawer .r3-go');
    await p.page.waitForFunction(() => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).at(-1)?.kind === 'attack');
    assert.ok(t.includes(`+${(await p.last('attack')).mod} к к20`), t.slice(0, 200));
  });
  await open(withThem(['imp'], { via: 'infernal-calling', loose: true }), async (p) => {
    assert.match(await p.page.locator('.sm2-now').innerText(), /Вне контроля/);
  });
});
