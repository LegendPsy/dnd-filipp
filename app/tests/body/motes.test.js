// Частицы и снаряды мира без браузера (тред B4, план 4.3 и 4.6, пункт 2):
// падают на верхние края тел и садятся, с наклонённого края скатываются и
// срываются с угла, подброшены ударом по телу, жидкость на лице тела ползёт
// вниз и срывается каплей, снаряд отскакивает от тел и рамы, снаряд «в стену»
// бьёт ровно в точку на теле, закрытие броска убирает всё там, где лежит,
// одинаковое зерно — одинаковое движение, после всего мир спит.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standWorld } from './layout.js';
import { createMotes, FLY, SIT, CLING, HANG, DEAD } from '../../engine/body/motes.js';
import { hit } from '../../engine/body/forces.js';
import { CH } from '../../engine/body/kinds.js';
import { placeOf } from '../../engine/body/place.js';

/**
 * Холст «над» без рисования: только время рисунков и их жизнь по кадрам,
 * как в overlay.js (tick до рисования, конец по life).
 * @param {import('../../engine/body/world.js').World} world
 */
function fakeOver(world) {
  /** @type {any[]} */
  const items = [];
  let on = false;
  const actor = {
    step(/** @type {number} */ ms) {
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.t += ms;
        if (it.t >= 0) it.o.tick(it, { still: world.still, dt: ms }, ms);
        if (it.t >= it.life) {
          items.splice(i, 1);
          it.end?.();
        }
      }
      if (!items.length) on = false;
      return items.length > 0;
    },
  };
  return /** @type {any} */ ({
    items,
    sprite(/** @type {string} */ _p, /** @type {any} */ o, /** @type {any} */ more = {}) {
      const it = { t: -(o.delay ?? 0), life: more.life ?? 1000, o, end: more.end };
      items.push(it);
      if (!on) {
        on = true;
        world.addActor(actor);
      } else world.wake();
      return it;
    },
  });
}

const LOOK = { gl() {} };

/** @param {ReturnType<typeof standWorld>['world']} world @param {string} name */
const body = (world, name) => {
  const b = world.bodies.find((x) => x.name === name);
  if (!b) throw new Error('нет тела ' + name);
  return b;
};

function setup() {
  const w = standWorld();
  const over = fakeOver(w.world);
  const motes = createMotes(w.world, over);
  return { ...w, over, motes };
}

test('выступы: карточки, фишки, вкладки, счётчик хитов; не рама, не панель, не шапка с детьми', () => {
  const { world, motes } = setup();
  const names = motes.ledges.map((b) => b.name).sort();
  assert.ok(names.includes('card0') && names.includes('chip3') && names.includes('tab1') && names.includes('hp'));
  assert.ok(!names.includes('panel') && !names.includes('header'));
  const skip = world.bodies.filter((b) => b.k.fixed || ['panel', 'header'].includes(b.name)).length;
  assert.equal(names.length, world.bodies.length - skip);
});

test('частица падает на верхний край карточки и садится; потом уходит там, где лежит, и мир засыпает', () => {
  const { world, clock, motes } = setup();
  const c = body(world, 'card4'); // нижний ряд, середина
  const x = c.rect.x + c.rect.w / 2;
  const g = motes.spawn([{ x, y: c.rect.y - 60, r: 1.5, e: 0.2, fadeAfter: 400, fadeMs: 300 }], LOOK);
  const m = g.motes[0];
  clock.advance(600);
  assert.equal(m.mode, SIT, 'села на край');
  assert.equal(m.body, c);
  assert.ok(Math.abs(m.y - (c.rect.y - m.r)) < 0.6, `лежит на кромке: y ${m.y}, кромка ${c.rect.y}`);
  assert.ok(Math.abs(m.x - x) < 6, 'упала отвесно, а не уехала');
  clock.runUntilIdle(5000);
  assert.equal(m.mode, DEAD, 'ушла');
  assert.ok(Math.abs(m.x - x) < 6, 'ушла там, где лежала');
  assert.equal(world.awake, false, 'мир уснул');
  assert.equal(clock.pending(), 0);
});

test('с наклонённого края частица скатывается в сторону наклона и срывается с угла', () => {
  const { world, clock, motes } = setup();
  const c = body(world, 'card4');
  const g = motes.spawn([{ x: c.rect.x + c.rect.w * 0.6, y: c.rect.y - 30, r: 1.5, e: 0.1, roll: 0.02, fadeAfter: 5000, life: 8000 }], LOOK);
  const m = g.motes[0];
  clock.advance(400);
  assert.equal(m.mode, SIT);
  // карточку держат наклонённой вправо вниз (поворот по часовой)
  const lock = () => {
    c.p[CH.R] = 3;
    c.v[CH.R] = 0;
    c.moving = true;
  };
  const x0 = m.x;
  let fell = false;
  for (let t = 0; t < 3000 && !fell; t += 16) {
    lock();
    clock.advance(16);
    if (m.mode === FLY) fell = true;
  }
  c.p[CH.R] = 0;
  assert.ok(fell, 'сорвалась с края');
  assert.ok(m.x > x0 + 15, `катилась вправо: ${x0.toFixed(1)} → ${m.x.toFixed(1)}`);
  assert.ok(m.x > c.rect.x + c.rect.w - 4, 'сорвалась у правого угла');
});

test('удар по карточке подбрасывает то, что на ней лежит', () => {
  const { world, clock, motes } = setup();
  const c = body(world, 'card4');
  const g = motes.spawn([{ x: c.rect.x + c.rect.w / 2, y: c.rect.y - 20, r: 1.5, e: 0.1, fadeAfter: 5000, life: 8000 }], LOOK);
  const m = g.motes[0];
  clock.advance(400);
  assert.equal(m.mode, SIT);
  const y0 = m.y;
  // удар снизу вверх по самой карточке
  hit(world, { x: c.rect.x + c.rect.w / 2, y: c.rect.y + c.rect.h * 0.9, power: 5, dir: { x: 0, y: -1 } });
  let flew = false;
  let top = y0;
  for (let t = 0; t < 600; t += 16) {
    clock.advance(16);
    if (m.mode === FLY) flew = true;
    top = Math.min(top, m.y);
  }
  assert.ok(flew, 'подбросило');
  assert.ok(top < y0 - 2, `взлетела над краем: ${y0.toFixed(1)} → ${top.toFixed(1)}`);
});

test('жидкость на лице карточки ползёт вниз, висит на нижнем крае и срывается каплей', () => {
  const { world, clock, motes } = setup();
  const c = body(world, 'card1');
  const lx = c.rect.x + 40;
  const g = motes.spawn([{ mode: CLING, body: c, lx, ly: c.rect.y + 30, r: 2.5, creep: 60, hangMs: 200, stick: 0.8, fadeAfter: 400, life: 8000 }], LOOK);
  const m = g.motes[0];
  clock.advance(500);
  assert.equal(m.mode, CLING, 'держится');
  assert.ok(m.ly > c.rect.y + 45 && m.ly < c.rect.y + c.rect.h, `ползёт вниз: ${m.ly}`);
  /** @type {number[]} */
  const seen = [m.mode];
  for (let t = 0; t < 3000 && m.mode !== DEAD; t += 16) {
    clock.advance(16);
    if (seen[seen.length - 1] !== m.mode) seen.push(m.mode);
  }
  assert.deepEqual(seen.slice(1, 4), [HANG, FLY, SIT], `сначала висит, потом падает и садится на край ниже (${seen})`);
});

test('снаряд вдоль стены отскакивает от рамы и тел, каждый удар сообщает точку и нормаль', () => {
  const { world, clock, motes } = setup();
  /** @type {any[]} */
  const hits = [];
  const { mote: m } = motes.shoot({ from: { x: 40, y: 250 }, v: { x: -700, y: -300 }, r: 4, e: 0.55, onHit: (_m, h) => (hits.push(h), 'bounce'), onRest: () => {} }, LOOK);
  clock.advance(1500);
  assert.ok(hits.length >= 2, `ударов ${hits.length}`);
  assert.ok(hits.some((h) => h.body === null), 'ударился о раму');
  assert.ok(hits.some((h) => h.body), 'ударился о тело');
  for (const h of hits) assert.ok(Math.abs(Math.hypot(h.n.x, h.n.y) - 1) < 1e-6 && h.into > 0, 'нормаль единичная, удар в поверхность');
  // после отскока от тела летит от него
  const F = world.frame;
  assert.ok(m.x >= F.x && m.x <= F.x + F.w && m.y <= F.y + F.h, 'не вылетел за раму');
});

test('снаряд «в стену» бьёт ровно в точку на теле, даже если тело сдвинулось в полёте', () => {
  const { world, clock, motes } = setup();
  const c = body(world, 'card1');
  const to = { x: c.rect.x + 30, y: c.rect.y + 40 };
  /** @type {any} */
  let got = null;
  const lx = to.x;
  const ly = to.y;
  motes.throwAt(
    {
      from: { x: 185, y: 540 },
      to,
      body: c,
      T: 400,
      arc: 60,
      onHit: (m, h) => {
        // та же точка тела (в его координатах при броске) — где она на экране в миг удара
        const M = placeOf(c);
        got = { ...h.at, z: m.shot?.z, t: m.age, want: { x: M[0] * lx + M[2] * ly + M[4], y: M[1] * lx + M[3] * ly + M[5] }, moved: Math.hypot(c.p[CH.X], c.p[CH.Y]) };
      },
    },
    LOOK,
  );
  // тело толкнули посреди полёта
  clock.advance(280);
  hit(world, { x: c.rect.x + 5, y: c.rect.y + 60, power: 4, dir: { x: 1, y: 0 } });
  clock.advance(200);
  assert.ok(got, 'ударил');
  assert.ok(Math.abs(got.t - 400) < 20, `в срок: ${got.t}`);
  assert.equal(got.z, 0, 'долетел до стены');
  assert.ok(got.moved > 0.5, `тело в миг удара сдвинуто (${got.moved.toFixed(2)} px)`);
  assert.ok(Math.hypot(got.x - got.want.x, got.y - got.want.y) < 0.5, 'попал в ту же точку тела, а не туда, где она была при броске');
});

test('закрытие броска: всё лежащее и летящее уходит там, где застало, быстро', () => {
  const { world, clock, motes } = setup();
  const c = body(world, 'card4');
  /** @type {any[]} */
  const list = [];
  for (let i = 0; i < 20; i++) list.push({ x: c.rect.x + 5 + i * 4, y: c.rect.y - 40 - i * 3, r: 1.2, fadeAfter: 99999, life: 99999 });
  const g = motes.spawn(list, LOOK);
  clock.advance(500);
  const where = g.motes.map((m) => [m.x, m.y]);
  motes.dissolve(300);
  clock.advance(320);
  assert.equal(motes.count, 0, 'ушли все');
  g.motes.forEach((m, i) => assert.ok(Math.abs(m.x - where[i][0]) < 12, 'ушли там, где были'));
  clock.runUntilIdle(2000);
  assert.equal(world.awake, false);
});

test('одно зерно — одно движение (повтор кадр в кадр)', () => {
  const run = () => {
    const { world, clock, motes } = setup();
    const c = body(world, 'card1');
    /** @type {any[]} */
    const list = [];
    for (let i = 0; i < 12; i++) list.push({ x: c.rect.x + 50, y: c.rect.y + 50, vx: Math.cos(i) * 200, vy: Math.sin(i) * 200 - 150, r: 1.3 });
    const g = motes.spawn(list, LOOK);
    hit(world, { x: c.rect.x + 50, y: c.rect.y + 50, power: 3 });
    clock.advance(900);
    return g.motes.map((m) => `${m.x.toFixed(3)},${m.y.toFixed(3)},${m.mode}`).join(';');
  };
  assert.equal(run(), run());
});

test('без движения частицы стоят и уходят по жизни', () => {
  const w = standWorld({ still: true });
  const motes = createMotes(w.world, fakeOver(w.world));
  const g = motes.spawn([{ x: 100, y: 50, vy: 300, life: 500, fadeMs: 200 }], LOOK);
  w.clock.advance(300);
  assert.equal(g.motes[0].y, 50, 'не двигается');
  w.clock.runUntilIdle(2000);
  assert.equal(g.motes[0].mode, DEAD);
  assert.equal(w.world.awake, false);
});
