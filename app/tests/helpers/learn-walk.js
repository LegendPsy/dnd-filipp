// Пройти урок «Обучения» касанием, как прошёл бы игрок: нажимаем только туда, куда показывает золотая рамка.
// Урок сам говорит, что за шаг (data-act, data-step на слое урока, engine/ui/learn/run.js).
import { startServer } from './server.js';
import { launch } from './browser.js';
import { LESSONS } from '../../engine/ui/learn/plan.js';

/** Сколько шаг может ждать своего места (на машине GitHub рисование в несколько раз медленнее). */
const STEP_MS = 20000;

/** Уроки, которые на этом экране предлагает «Обучение». @param {'phone'|'tab'|'desk'} kind */
export const lessonsFor = (kind) => LESSONS.filter((l) => !l.on || (l.on === 'phone' ? kind === 'phone' : kind !== 'phone'));

/** Что впишет игрок, который делает по-своему, вместо предложенного уроком. @type {Record<string, string>} */
const OWN = { 11: '16', 12: '30', 9: '4', 8: '15', 6: '3', 'Факел': 'Кинжал', 'Своих не бросаю': 'Правда дороже золота', 'Трактирщик Орм': 'Старуха Мирта', 'луч': 'мол' };
/** Уроки, где у игрока есть свой путь: вписать своё или выбрать другое. */
export const FREE = LESSONS.filter((l) => l.steps.some((s) => s.or || s.act === 'type')).map((l) => l.id);

/**
 * @param {import('playwright').Browser} browser @param {string} appUrl @param {string} id
 * @param {{width: number, height: number}} size @param {boolean} [own] делать по-своему везде, где урок это принимает
 * @param {any} [who] чей стол: урок учит тому, как играют здесь (Lesson.byTable)
 * @returns {Promise<string[]>} что не так; пусто — урок пройден до конца
 */
export async function walkLesson(browser, appUrl, id, size, own = false, who = undefined) {
  const { width: W, height: H } = size;
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, isMobile: W < 700 });
  const page = await ctx.newPage();
  /** @type {string[]} */ const bad = [];
  page.on('pageerror', (e) => bad.push(`ошибка страницы: ${e.message.slice(0, 200)}`));
  try {
    await page.goto(appUrl + 'stand/sheet/?tab=fight');
    await page.waitForSelector('html[data-ready="1"]');
    await page.evaluate(async ({ id, url, who }) => {
      const [{ runLesson }, { lessonOf }, { standRules }] = await Promise.all([import(url + 'engine/ui/learn/run.js'), import(url + 'engine/ui/learn/plan.js'), import(url + 'stand/sheet/rules.js')]);
      /** @type {any} */ (window).LEARN = runLesson(/** @type {HTMLElement} */ (document.getElementById('app')), { rules: standRules(who), lesson: lessonOf(id), onEnd: () => {} });
    }, { id, url: appUrl, who });
    const cdp = await ctx.newCDPSession(page);
    const touch = (/** @type {'touchStart'|'touchMove'|'touchEnd'} */ type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    /** Провести пальцем; first — сколько задержать в начале. @param {number[]} a @param {number[]} b @param {number} [first] */
    const drag = async ([x0, y0], [x1, y1], first = 0) => {
      await touch('touchStart', x0, y0);
      if (first) await page.waitForTimeout(first);
      for (let k = 1; k <= 12; k++) { await touch('touchMove', x0 + (x1 - x0) * k / 12, y0 + (y1 - y0) * k / 12); await page.waitForTimeout(16); }
      await touch('touchEnd');
    };
    let last = 0, tries = 0, at = Date.now();
    for (;;) {
      const s = await page.evaluate(stepNow);
      if (!s) { bad.push('урок закрылся сам'); break; }
      if (s.act === 'over') { if (s.ahead) bad.push(`шаг ${s.ahead}: пройден сам, без игрока`); break; }
      const same = s.step === last;
      if (!s.on || s.act === 'wait' || (same && Date.now() - at < 3000 * tries)) {
        if (Date.now() - at > STEP_MS) { bad.push(s.act === 'wait' ? `шаг ${s.step + (same ? 1 : 0)}: место не появилось` : `шаг ${last} «${s.say}»: сделан, но урок не пошёл дальше`); break; }
        await page.waitForTimeout(60);
        continue;
      }
      if (same && tries >= 4) { bad.push(`шаг ${last} «${s.say}»: сделан, но урок не пошёл дальше`); break; }
      // рамка и полоса садятся на место: жмём, когда остановились
      let m = await page.evaluate(measure);
      for (let k = 0; k < 30; k++) { await page.waitForTimeout(90); const n = await page.evaluate(measure); const calm = JSON.stringify(n) === JSON.stringify(m) && n.bar[1] >= 0 && n.bar[1] + n.bar[3] <= H + 1 && !n.covered && !n.fly; m = n; if (calm) break; }
      if (m.step !== s.step) continue; // пока рамка садилась, прошлое нажатие дошло: шаг уже другой
      if (!same) {
        if (m.covered) bad.push(`шаг ${s.step} «${s.say}»: место закрыто другим окном`);
        const [bx, by, bw, bh] = m.bar;
        if (by < 0 || by + bh > H + 1 || bx < 0 || bx + bw > W + 1) bad.push(`шаг ${s.step} «${s.say}»: полоса урока за краем экрана`);
        if (m.target && s.act !== 'swipe') {
          // стрелка касается места, о котором речь
          const [px, py] = m.point || [-99, -99], [tx, ty, tw, th] = m.target;
          if (Math.max(tx - px, px - tx - tw, ty - py, py - ty - th) > 8) bad.push(`шаг ${s.step} «${s.say}»: стрелка (${m.point}) не у места (${m.target})`);
        }
        const spot = s.act === 'read' ? m.look : m.ring;
        if (s.act !== 'swipe' && spot && Math.min(by + bh, spot[1] + spot[3]) - Math.max(by, spot[1]) > 4 && Math.min(bx + bw, spot[0] + spot[2]) - Math.max(bx, spot[0]) > 4) bad.push(`шаг ${s.step} «${s.say}»: полоса урока закрыла место (${m.bar} на ${spot})`);
        tries = 0;
        at = Date.now();
      }
      last = s.step;
      tries++;
      const [x, y, w, h] = m.ring || [0, 0, 0, 0], mid = [x + w / 2, y + h / 2];
      const other = own && s.act === 'tap' ? await page.evaluate(otherSpot) : null;
      if (other) await page.touchscreen.tap(other[0], other[1]);
      else if (s.act === 'read' || s.act === 'tap') await page.touchscreen.tap(mid[0], mid[1]);
      else if (s.act === 'type') { await page.touchscreen.tap(mid[0], mid[1]); await page.keyboard.type((own && OWN[s.text]) || s.text); } else if (s.act === 'swipe') await (s.dir === 'right' ? drag([W * 0.2, H * 0.45], [W * 0.85, H * 0.45]) : drag([W * 0.85, H * 0.45], [W * 0.15, H * 0.45]));
      else if (s.act === 'hold') { await touch('touchStart', mid[0], mid[1]); await page.waitForTimeout(700); await touch('touchEnd'); } else if (s.act === 'drag' && m.look) { const [kx, ky, kw, kh] = m.look; await drag(mid, [kx + kw / 2, ky + kh / 2], s.long ? 650 : 80); }
    }
  } catch (e) { bad.push(String(/** @type {Error} */ (e).message).slice(0, 300)); }
  await ctx.close().catch(() => {});
  return bad;
}

/** Шаг, который сейчас на экране (в странице). */
function stepNow() {
  const l = /** @type {HTMLElement | null} */ (document.querySelector('.learn'));
  if (!l) return null;
  const d = l.dataset;
  return { act: d.act, dir: d.dir, text: d.text || '', long: !!d.long, step: Number(d.step || 0) + (d.own ? 0.5 : 0), ahead: d.ahead || '', on: !!l.querySelector('.learn-bar.is-on'), say: l.querySelector('.learn-say')?.textContent || '' };
}
/** Где рамка, полоса и место шага (в странице). Два кадра ждём: на занятой машине рамка могла ещё не поехать. */
async function measure() {
  await new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); });
  const box = (/** @type {string} */ s) => { const r = document.querySelector(s)?.getBoundingClientRect() || new DOMRect(); return [r.x, r.y, r.width, r.height].map(Math.round); };
  const on = (/** @type {string} */ s) => (document.querySelector(s + '.is-on') ? box(s) : null);
  const t = /** @type {any} */ (window).LEARN?.target;
  let covered = false;
  if (t) {
    const r = t.getBoundingClientRect();
    covered = [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5]].every(([a, b]) => { const e = document.elementFromPoint(r.x + r.width * a, r.y + r.height * b); return !e || !(t.contains(e) || e.contains(t)); });
  }
  const d = /** @type {HTMLElement | null} */ (document.querySelector('.learn'))?.dataset;
  return { step: Number(d?.step || 0) + (d?.own ? 0.5 : 0), covered, target: t ? [/** @type {any} */ (window).LEARN.sign || t.getBoundingClientRect()].flatMap((r) => [r.x, r.y, r.width, r.height].map(Math.round)) : null, point: on('.learn-point'), fly: !!document.querySelector('.learn-point')?.getAnimations().length, ring: on('.learn-ring'), look: on('.learn-look'), bar: box('.learn-bar') };
}

/** Чем ещё можно ответить на этот шаг: место, которое видно и ничем не закрыто (в странице). */
function otherSpot() {
  for (const e of /** @type {any} */ (window).LEARN?.others || []) {
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y);
    if (t && e.contains(t)) return [x, y];
  }
  return null;
}

/**
 * Пройти уроки этого экрана, по три сразу; own — по-своему, только те, где это можно. LEARN_ONLY=ac,hold — только эти; LEARN_PART=2/4 — вторая четверть (дома удобно пускать четверти разом).
 * @param {'phone'|'tab'|'desk'} kind @param {{width: number, height: number}} size @param {boolean} [own] @param {string} [cut] какая половина: '1/2', '2/2' (уроков 158, целиком на GitHub не успевают)
 * @returns {Promise<string[]>}
 */
export async function walkAll(kind, size, own = false, cut = '1/1') {
  const only = process.env.LEARN_ONLY?.split(',');
  const [part, of] = (process.env.LEARN_PART || cut).split('/').map(Number);
  const ids = lessonsFor(kind).map((l) => l.id).filter((id) => !own || FREE.includes(id)).filter((id, i) => (only ? only.includes(id) : i % of === part - 1));
  const server = await startServer(), browser = await launch({ tray: true, hold: true });
  /** @type {string[]} */ const bad = [];
  await Promise.all([0, 1, 2].map(async () => {
    for (let id = ids.shift(); id; id = ids.shift()) for (const b of await walkLesson(browser, server.appUrl, id, size, own)) bad.push(`${id}: ${b}`);
  }));
  await browser.close();
  await server.close();
  return bad;
}
