// ВСПЛЕСК ДИКОСТИ (Путь дикой магии): открывается сам следующим шагом Ярости, дальше полоса на «Бое» (показ одобрен Алексеем
// 2026-12-25). Окно говорит, что случилось, что лист уже учёл и что сделать самим: вид тот же, что у итога волны дикой магии
// (surge-result.js). С 14 уровня из двух исходов берут один (row.pick). Что бросать и сколько длится, решает ядро.
import { stripBar } from '../kit.js';
import { moreMark } from '../leave.js';
import { anchorNext } from '../cards.js';
import { signPart } from '../surge-result.js';
import { throwOrUse } from '../throw-card.js';
import { el, useBtn, p, note, foot, win, go, row, rows, actOf, onAct, hasFeat, low, relabel } from './own-kit.js';

const SURGE = 'barbarian-wild-surge', BACK = 'unstable-backlash';
/** Исходы таблицы словами: once — случается сразу; auto — лист уже учёл; self — делает игрок; b — кнопка дела. @type {Record<string, {once?: true, what: string, auto?: string[], self?: string[], b?: string}>} */
const ROWS = {
  1: { once: true, what: 'Вокруг вас хлещут теневые щупальца.', self: ['Выберите любых, кого видите в 30 футах: им спасбросок Телосложения.', 'Вам достанутся временные хиты.'], b: 'Хлестнуть щупальцами' },
  2: { what: 'Вы исчезаете и появляетесь в другом месте, до 30 футов.', self: ['Переставьте себя на поле.', 'Потом каждый ход можно снова, бонусным действием.'], b: 'Перенестись' },
  3: { what: 'Рядом с тем, кого вы выбрали, появляется дух и в конце хода взрывается.', self: ['Все в 5 футах от духа делают спасбросок Ловкости.', 'Потом каждый ход можно нового, бонусным действием.'], b: 'Позвать духа' },
  4: { what: 'Оружие в руке наливается силой: бьёт силовым полем, стало лёгким, его можно метнуть, и оно вернётся.', auto: ['Урон оружия стал силовым полем.', 'Оружие можно бросить на 20 или 60 футов.'], b: 'Выбрать оружие' },
  5: { what: 'Магия бьёт в ответ каждого, кто по вам попал.', auto: ['Когда запишете удар по вам, лист напомнит про ответ.'], self: ['Попали по вам: бросьте к6 силовым полем.'] },
  6: { what: 'Вас окружают разноцветные огни.', auto: ['Ваш класс доспеха стал на 1 больше.'], self: ['Скажите друзьям в 10 футах от вас: им тоже +1.'] },
  7: { what: 'Вокруг вырастают цветы и лозы.', self: ['Скажите мастеру: врагам в 15 футах от вас труднее идти.'] },
  8: { what: 'Из груди бьёт луч света.', self: ['Выберите одного в 30 футах: ему спасбросок Телосложения, иначе он ослеплён.', 'Потом каждый ход можно снова, бонусным действием.'], b: 'Ударить лучом' },
};
const wordOf = (/** @type {string} */ id) => ROWS[id.slice(-1)];
/** Выпавшее: строка, с 14 уровня две на выбор. @param {any} ctx @returns {string[]} */
const drawn = (ctx) => onAct(ctx, SURGE)?.opts?.rows || [];
const nameOfRow = (/** @type {any} */ ctx, /** @type {string} */ id) => ctx.rules.acts.get(id)?.a?.n || '';

/** Всплеск этой Ярости ещё впереди. @param {any} ctx */
export const surgeWaits = (ctx) => { const a = actOf(ctx, SURGE); return !!a && a.ok !== false && !drawn(ctx).length && !!ctx.sheet.res?.[SURGE]?.left; };

/** Вошли в Ярость: карточку Ярости лист закрывает сам тем же шагом, следом от своей полосы открывается всплеск. @param {any} ctx */
export function surgeNext(ctx) {
  queueMicrotask(() => {
    ctx.drawer.hide();
    fromBar(ctx);
  });
}
/** Окно открывается от своей полосы: лист перерисован, прежнего места у карточки уже нет. @param {any} ctx */
function fromBar(ctx) {
  const bar = document.querySelector('.sheet-pane .ps-bar.is-wild');
  if (bar) anchorNext(bar);
  surgeSheet(ctx);
}

/** Полоса на «Бое»: пока всплеск ждёт или длится. @param {any} ctx @returns {HTMLElement[]} */
export function surgeBar(ctx) {
  const l = drawn(ctx);
  if (!hasFeat(ctx, SURGE) || (!l.length && !surgeWaits(ctx))) return [];
  const word = l.length > 1 ? 'выберите один' : l.length ? nameOfRow(ctx, l[0]) : 'бросьте к8';
  return [stripBar('Всплеск', [el('span', 'as-st is-on', word)], () => surgeSheet(ctx), { cls: 'is-wild', mat: l.length ? (l.length === 1 && onAct(ctx, l[0]) ? l[0] : SURGE) : '', say: `Всплеск дикости: ${word}. Открыть` })];
}

/** Окно «Всплеск дикости». @param {any} ctx */
export function surgeSheet(ctx) {
  const l = drawn(ctx);
  win(ctx, 'Всплеск дикости', l.length ? '' : surgeWaits(ctx) ? 'вы впали в ярость' : 'вместе с яростью', (box, top, out) => {
    const next = () => { ctx.drawer.back(); fromBar(ctx); };
    if (!l.length) {
      if (!surgeWaits(ctx)) {
        box.append(p(onAct(ctx, 'rage') ? 'Всплеск этой ярости уже был. Новый случится, когда впадёте в ярость снова.' : 'Впадёте в ярость, и вместе с ней вырвется дикая магия. Что именно, решит кубик к8.'));
        return;
      }
      const twice = hasFeat(ctx, 'controlled-surge'), cmd = { t: 'use', act: SURGE };
      box.append(moreMark(p('Вместе с яростью вырывается дикая магия. Что именно, решит кубик к8.' + (twice ? ' Бросаете дважды и берёте один исход.' : '')), 'всплеск ещё не брошен'), note('Один из восьми исходов: щупальца, перенос, взрывной дух, сильное оружие, ответный удар, огни, лозы или луч.'));
      top.append(...throwOrUse(ctx, () => cmd, () => go(ctx, out, cmd, { stay: next, why: 'всплеск доигрывают по шагам' }), { label: 'Бросить к8' }));
      return;
    }
    if (l.length > 1) {
      let at = '';
      const b = useBtn(() => { if (at) go(ctx, out, { t: 'row.pick', act: SURGE, row: at }, { stay: next, why: 'всплеск доигрывают по шагам' }); else out.textContent = 'Сначала отметьте исход.'; }, { label: 'Выберите исход' });
      /** @type {HTMLElement[]} */
      const bs = l.map((id) => {
        const x = row(nameOfRow(ctx, id), wordOf(id).once ? 'сразу' : 'до конца ярости', wordOf(id).what, () => {
          at = id;
          for (const y of bs) { y.classList.toggle('is-on', y === x); y.setAttribute('aria-pressed', String(y === x)); }
          relabel(b, `Взять: ${low(nameOfRow(ctx, id))}`);
        });
        x.setAttribute('aria-pressed', 'false');
        return x;
      });
      box.append(moreMark(p(l.length > 2 ? 'Выпало одно и то же дважды: берите любой исход.' : 'Выпало два исхода. Какой берёте?'), 'из двух исходов берут один'), rows(bs));
      top.append(b);
      return;
    }
    const id = l[0], w = wordOf(id), v = el('div', 'sgn');
    // уже действует: оружие сияет, делать больше нечего
    const done = !!onAct(ctx, id), deed = w.b && !done && actOf(ctx, id);
    v.append(el('h2', 'sgn-t', nameOfRow(ctx, id)), el('p', 'sgn-d', w.once ? 'Случается сразу' : 'Длится: до конца ярости'), el('p', 'sgn-w', w.what));
    if (w.auto && done) v.append(signPart('done', 'Уже учтено', w.auto));
    if (w.self) v.append(signPart('self', 'Сделайте сами', w.self));
    box.append(v);
    const cmd = { t: 'use', act: id };
    top.append(...(deed ? throwOrUse(ctx, () => cmd, () => go(ctx, out, cmd), { label: w.b }) : [useBtn(() => ctx.drawer.hide(), { label: 'Понятно' })]));
    if (actOf(ctx, BACK)) top.append(foot('Вас ранили или спасбросок провален? Реакцией можно бросить заново: «Нестабильная отдача».'));
  });
}
