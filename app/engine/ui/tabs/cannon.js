// МИСТИЧЕСКАЯ ПУШКА (артиллерист): лист пушки на «Призванных» и окно «Поставить пушку» (показ одобрен Алексеем 2026-12-25).
// Вид выбирают, когда ставят, и он не меняется; с 15 уровня пушек две, ставят их одним действием, и каждая срабатывает
// раз за ход тем же бонусным действием. Какая пушка чья и кто уже сработал, ведёт ядро (core/artificer.js cannonFor).
import { CANNON, CANNON_KIND, cannonKind } from '../../core/artificer.js';
import { restSheet } from '../rest.js';
import { costOpen } from '../tile.js';
import { roman, signed } from '../words.js';
import { atkSheet } from './fight.js';
import { recallSheet } from './recall.js';
import { sumPick } from './summon2.js';
import { gunName, isCannon } from '../own.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, row, rows, acts, actOf, lvlOf, low, relabel } from './own-kit.js';

/** Виды: имя, кнопка, что делает, коротко, две такие. @type {Record<string, {n: string, go: string, t: string, s: string, two: string}>} */
const CN = {
  'cannon-flamethrower': { n: 'Огнемёт', go: 'Дать огня', t: 'Струя огня из пушки, 15 футов конусом. Всем в ней спасбросок Ловкости, при успехе половина.', s: 'жжёт конусом', two: 'два огнемёта' },
  'cannon-force-ballista': { n: 'Баллиста', go: 'Выстрелить', t: 'Выстрел силой до 120 футов. Попали, и цель отлетает на 5 футов.', s: 'бьёт далеко', two: 'две баллисты' },
  'cannon-protector': { n: 'Защитник', go: 'Прикрыть своих', t: 'Волна вокруг пушки, 10 футов: ей и всем, кого выберете, временные хиты.', s: 'даёт хиты', two: 'два защитника' },
};
const KS = Object.keys(CN);
/** Слова о выстреле: их показывает и карточка атаки. @param {string} act */
export const gunSay = (act) => CN[act]?.t;
/** Пушка этого вида. @param {string} k */
export const gunPic = (k) => svg(`ow-gun is-${k.slice(7).replace(/-.*/, '')}`, '0 0 120 70', `<path class="b" d="M22 28h56l${k === 'cannon-flamethrower' ? '10-6v26l-10-6' : '14 3v8l-14 3'}H22c-9 0-9-14 0-14z"/><circle class="b" cx="42" cy="50" r="11"/><path class="l" d="M42 39v22M31 50h22M30 28v14M66 28v14"/>${
  k === 'cannon-flamethrower' ? '<path class="fi" d="M92 35c6-10 14-6 20-14-2 10 4 12 2 20-6 8-16 4-22-6z"/>' : k === 'cannon-force-ballista' ? '<path class="fo" d="M96 35h20M108 29l8 6-8 6"/>' : '<path class="pr" d="M98 20c10 6 10 24 0 30M106 14c14 9 14 33 0 42"/>'}`);
const guns = (/** @type {any} */ ctx) => /** @type {any[]} */ ((ctx.sheet.sum || []).filter(isCannon));

/** Пушка поставлена своим умением, и её вид герою известен: у неё свой лист. @param {any} ctx @param {any} s */
export const gunMine = (ctx, s) => isCannon(s) && !!actOf(ctx, cannonKind(s));
/** Уже сработала в этот ход. @param {any} ctx @param {any} s */
export const gunShot = (ctx, s) => (ctx.hero.state?.turn?.used?.guns || []).includes(s.uid);
/** Бонусное действие свободно, или его начала вторая пушка. @param {any} ctx @param {any} s */
const gunReady = (ctx, s) => !gunShot(ctx, s) && (costOpen(ctx, 'bonus') || (guns(ctx).length > 1 && KS.includes(ctx.hero.state?.turn?.used?.bonusBy)));
/** Строка «что сейчас» на листе пушки. @param {any} ctx @param {any} s */
export const gunNow = (ctx, s) => (gunShot(ctx, s) ? 'Сработала. Снова сможет в ваш следующий ход.' : !gunReady(ctx, s) ? 'Бонусное действие уже потрачено.'
  : costOpen(ctx, 'bonus') ? 'Ждёт вашего бонусного действия.' : 'Ждёт: сработает тем же бонусным действием.');

/** Поле пушки на «Призванных»: рисунок, что делает, одна кнопка. @param {any} ctx @param {any} s @returns {HTMLElement[]} */
export function cannonFields(ctx, s) {
  const k = cannonKind(s), a = actOf(ctx, k), mine = guns(ctx), sec = el('section', 'ow-can'), out = el('p', 'drawer-foot'), pic = el('div', 'ow-suits');
  const hit = (ctx.sheet.attacks || []).find((/** @type {any} */ y) => y.act === k), d = (a?.dmg || []).map((/** @type {any} */ y) => String(y.d).replace(/d/g, 'к')).join(' + ');
  out.setAttribute('aria-live', 'polite');
  pic.append(gunPic(k));
  sec.append(pic, el('p', 'pw-at', CN[k].t), el('p', 'ow-out', k === 'cannon-protector' ? `1к8 + ${Math.max(1, ctx.sheet.mod?.int ?? 0)} временных хитов`
    : k === 'cannon-force-ballista' ? `атака ${signed(hit?.hit ?? 0)}, урон ${d} силовым полем` : `сложность ${a?.save?.dc}, урон ${d} огнём`));
  const next = mine.find((y) => y.uid !== s.uid && gunReady(ctx, y)), opts = { sum: s.uid };
  if (gunReady(ctx, s)) sec.append(useBtn(() => (hit ? atkSheet(ctx, hit, { opts }) : void go(ctx, out, { t: 'use', act: k, opts })), { label: CN[k].go }));
  else if (next) sec.append(useBtn(() => sumPick(ctx, next.uid), { label: `Дальше: ${low(gunName(ctx, next))}` }));
  sec.append(out, note(`Ваше бонусное действие${mine.length > 1 ? ', одно на обе пушки' : ''}. Вы не дальше 60 футов от неё. Если у пушки есть ноги, этим же действием она пройдёт 15 футов.`));
  const boom = actOf(ctx, 'cannon-detonate');
  if (boom) sec.append(head('Взорвать насовсем'), acts(ctx, 'own.boom', ['cannon-detonate']));
  if ((s.acts || []).some((/** @type {any} */ y) => y.id === 'cannon-mended')) sec.append(note('Подлечить пушку можно заговором «Починка»: 2к6 хитов за минуту. Яд, испуг и другие состояния ей не вредят.'));
  return [sec];
}

/** «Поставить пушку»: вид выбирают здесь, один раз. С 15 уровня две, одним действием. @param {any} ctx */
export function gunSheet(ctx) {
  const max = lvlOf(ctx, 'artificer') >= 15 ? 2 : 1, here = guns(ctx), room = Math.max(0, max - here.length);
  // первая бесплатно раз в долгий отдых, остальные за ячейку: берётся самая малая
  const free = (ctx.sheet.res?.[CANNON]?.left || 0) > 0, slots = (ctx.sheet.slotsPay || []).flatMap((/** @type {any} */ y) => Array(y.left || 0).fill(y.lvl)).sort((/** @type {number} */ a, /** @type {number} */ b) => a - b);
  const pays = [...(free ? [0] : []), ...slots].slice(0, room);
  /** @type {Array<string | null>} */
  const want = pays.map(() => null);
  win(ctx, 'Поставить пушку', 'действие', (box, top, out) => {
    if (here.length) {
      box.append(head(here.length > 1 ? 'Уже стоят' : 'Уже стоит'), rows(here.map((s) => {
        const w = row(gunName(ctx, s), 'убрать', `хиты ${s.hp.cur} из ${s.hp.max}`, () => recallSheet(ctx, s.uid), 'is-gun-row');
        w.prepend(gunPic(cannonKind(s)));
        return w;
      })));
    }
    if (!room) { box.append(note(`${max > 1 ? 'Больше двух пушек не бывает. Чтобы поставить другую, сначала уберите одну из них.' : 'Пушка может быть только одна. Чтобы поставить другую, сначала уберите эту.'} Это ваше действие, новая встанет в следующий ход.`)); return; }
    if (!pays.length) {
      box.append(note('Бесплатная пушка и ячейки кончились. Всё вернётся после долгого отдыха.'));
      top.append(useBtn(() => restSheet(ctx), { label: 'Открыть отдых' }));
      return;
    }
    const chosen = () => /** @type {string[]} */ (want.filter(Boolean));
    const b = useBtn(() => {
      // бесплатная идёт первой, даже если выбрали только вторую
      const cmds = chosen().map((k, i) => ({ t: 'use', act: CANNON, opts: { pick: { [CANNON_KIND]: k }, ...(pays[i] ? { alt: true, slot: pays[i] } : {}) } }));
      const was = new Set(here.map((s) => s.uid));
      if (cmds[1]) { const r = ctx.play(cmds[0]); if (r.no) { out.textContent = r.no.n; return; } }
      if (go(ctx, out, cmds[cmds.length - 1], { again: () => gunSheet(ctx) })) { ctx.go('summon'); sumPick(ctx, guns(ctx).find((s) => !was.has(s.uid))?.uid || ''); }
    });
    const cells = el('div'), f = foot('');
    const draw = () => {
      cells.replaceChildren(...want.flatMap((k, i) => {
        const h = head(room > 1 || here.length ? (i || here.length ? 'Вторая пушка' : 'Первая пушка') : 'Какую'), pay = el('small', 'ow-gun-pay', pays[i] ? 'ячейка' : 'бесплатно');
        if (pays[i]) pay.append(el('b', 'tk-lvl', roman(pays[i])));
        h.append(pay);
        return [h, pickGrid(KS.map((y) => ({ v: y, pic: gunPic(y), n: CN[y].n, s: CN[y].s })), k, (v) => { want[i] = k === v ? null : v; draw(); }, { cols: 3, cls: 'is-gun', label: 'Вид пушки' })];
      }));
      const l = chosen();
      b.hidden = !l.length;
      relabel(b, `Поставить: ${l[1] && l[0] === l[1] ? CN[l[0]].two : l.map((x) => low(CN[x].n)).join(' и ')}`);
      f.textContent = !l.length ? 'Выберите вид. Потом он не меняется, пока пушка стоит.' : want.length > 1 && l.length < 2 ? 'Вторую можно не ставить. Обе встают одним действием.' : 'Пушка простоит час или пока её не сломают.';
    };
    draw();
    box.append(cells);
    top.append(b, f);
  });
}
