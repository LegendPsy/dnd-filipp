// ЭХО РЫЦАРЯ ЭХА (показ одобрен Алексеем 2026-12-24): обычный призванный с одним хитом, но своего хода у него нет. На его
// листе стоят удары героя «с места эха», обмен местами, реакции и аватар; монеты полей показывают ход героя. На «Бое» от
// эха только «Призвать эхо» (core/places.js ECHO_ACTS). Без эха его умения ведут к призыву.
import { el, useBtn, sayMarked } from './parts.js';
import { actsOf } from '../drawer.js';
import { tile, tileEl, costOpen } from '../tile.js';
import { markPlace } from '../place.js';
import { actText } from '../../../texts/ru/describe.js';
import { actSheet, atkFrom, noLine } from './fight.js';
import { callSheet } from './summon.js';
import { sumPick } from './summon2.js';

const AVATAR = 'echo-avatar', OPP = 'echo-opportunity', CALL = 'manifest-echo', BACK = 'reclaim-potential';
/** Умения, которых без эха не бывает. */
const NEEDS = ['echo-swap', OPP, 'unleash-incarnation', AVATAR, 'shadow-martyr'];
/** Откуда удар: слова в подзаголовке окна атаки. */
const PLACE = { from: 'с места эха' };
const p = (/** @type {HTMLElement} */ box, /** @type {string} */ t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const actOf = (/** @type {any} */ ctx, /** @type {string} */ id) => ctx.sheet.acts.find((/** @type {any} */ a) => a.id === id);
const inAvatar = (/** @type {any} */ ctx) => (ctx.hero.state?.act || []).some((/** @type {any} */ a) => a.id === AVATAR);

/** Призванный — эхо. @param {any} s */
export const isEcho = (s) => s?.id === 'echo';
/** Строка о том, что сейчас с эхом. @param {any} ctx */
export const echoSay = (ctx) => (inAvatar(ctx) ? 'Вы смотрите глазами эха и можете увести его до 1000 футов.' : 'Эхо бьёт вашими действиями, своих у него нет. Двигать его можно даром.');

/** Своё окно вместо обычной карточки умения. @param {any} ctx @param {any} a @returns {boolean} открыто ли */
export function echoOpen(ctx, a) {
  if (!NEEDS.includes(a.id)) return false;
  if (!(ctx.sheet.sum || []).some(isEcho)) { noEcho(ctx, a); return true; }
  if (a.id === AVATAR && inAvatar(ctx)) { avatarSheet(ctx); return true; }
  if (a.id === OPP) { oppSheet(ctx); return true; }
  return false;
}

/** Эха нет: что это за умение и кнопка призыва. @param {any} ctx @param {any} a */
function noEcho(ctx, a) {
  ctx.drawer.push({
    title: a.n, sub: 'эха рядом нет',
    body: (/** @type {HTMLElement} */ box) => {
      const t = actText(a);
      if (t?.f || t?.s) sayMarked(box, t.f || t.s);
      actsOf(box).append(useBtn(() => callSheet(ctx, { kind: 'act', act: actOf(ctx, CALL) }), { label: 'Призвать эхо' }),
        el('p', 'drawer-foot', 'Сначала призовите эхо, потом это умение появится на его листе.'));
    },
  });
}

/** Идёт аватар: вернуться можно без действия. @param {any} ctx */
function avatarSheet(ctx) {
  ctx.drawer.push({
    title: 'Аватар эха', sub: 'действует',
    body: (/** @type {HTMLElement} */ box) => {
      p(box, 'Вы видите и слышите из эха, а сами пока слепы и глухи. Так можно до 10 минут.');
      const out = el('p', 'ft-note');
      actsOf(box).append(useBtn(() => {
        const r = ctx.play({ t: 'act.end', id: AVATAR });
        if (r.no) { noLine(ctx, out, r.no, () => avatarSheet(ctx)); return; }
        ctx.redraw();
        ctx.drawer.hide();
      }, { label: 'Вернуться в себя' }), out);
    },
  });
}

/** Чем герой бьёт с места эха: оружием и рукой. @param {any} ctx */
const blows = (ctx) => ctx.sheet.attacks.filter((/** @type {any} */ a) => (a.kind === 'weapon' || a.kind === 'unarmed') && !a.away);

/** Провоцированная атака с места эха: чем. @param {any} ctx */
function oppSheet(ctx) {
  ctx.drawer.push({
    title: 'Провоцированная атака от эха', sub: 'реакция', cls: 'ft-new',
    body: (/** @type {HTMLElement} */ box) => {
      p(box, 'Враг был в 5 футах от эха и отходит от него. Чем бьёте?');
      const g = markPlace(el('div', 'ft-grid sm2-acts'), 'sum.reaction');
      g.append(...blows(ctx).filter((/** @type {any} */ a) => a.range === 'melee').map((/** @type {any} */ a) => atkFrom(ctx, a, { opp: true, ...PLACE })));
      box.append(g);
    },
  });
}

/**
 * Поля листа эха: удары героя с его места и умения, которые без него не бывают.
 * @param {any} ctx @param {any} x @param {{costField: (ctx: any, x: any, k: 'action'|'bonus'|'reaction', tiles: HTMLElement[], solo?: boolean) => HTMLElement, traitField: (ctx: any, x: any, auto: HTMLElement[]) => HTMLElement}} h
 */
export function echoFields(ctx, x, h) {
  const t = (/** @type {string} */ id) => { const a = actOf(ctx, id); return a ? [tile(ctx, { kind: 'act', act: a }, () => actSheet(ctx, a))] : []; };
  const opp = tileEl({ kind: 'act', id: OPP, n: 'Провоцированная атака', lvl: 0, cost: 'reaction', gist: 'враг уходит от эха', res: null, spent: !costOpen(ctx, 'reaction') }, () => oppSheet(ctx));
  const act = h.costField(ctx, x, 'action', [...blows(ctx).map((/** @type {any} */ a) => atkFrom(ctx, a, PLACE)), ...t('unleash-incarnation'), ...t(AVATAR)]);
  const re = [opp, ...t('shadow-martyr')], shared = re.length < 2;
  const pair = el('div', shared ? 'ft-pair is-shared' : 'ft-pair');
  pair.append(h.costField(ctx, x, 'bonus', t('echo-swap'), shared), h.costField(ctx, x, 'reaction', re, shared));
  return [act, pair, h.traitField(ctx, x, [])];
}

/** Сердце эха: хит один, поэтому вопрос один. @param {any} ctx @param {any} x */
export function echoHit(ctx, x) {
  ctx.drawer.show({
    title: 'По эху попали?', sub: `${x.name}, 1 хит`,
    body: (/** @type {HTMLElement} */ box) => {
      p(box, `Попадают по нему, если бросок атаки ${x.s.ac} или больше. Любой урон его уничтожает, промах ничего не делает.`);
      const back = actOf(ctx, BACK), left = ctx.sheet.res?.[BACK]?.left || 0, out = el('p', 'ft-note');
      if (back) p(box, left ? `Потом можно «Поглотить потенциал»: осталось ${left}.` : '«Поглотить потенциал» вернётся после долгого отдыха.', 'drawer-foot');
      actsOf(box).append(useBtn(() => {
        // временные хиты уже есть: по правилу потенциал не поглотить
        const why = back && left && !ctx.sheet.hp.temp ? 'дальше предложат «Поглотить потенциал»' : '';
        const r = ctx.stay(why, () => ctx.play({ t: 'summon.hurt', uid: x.s.uid, n: 1 }));
        if (r.no) { noLine(ctx, out, r.no, () => echoHit(ctx, x)); return; }
        sumPick(ctx, '', '');
        if (why) actSheet(ctx, actOf(ctx, BACK), 'Эхо уничтожено. Его сила может перейти к вам.');
      }, { label: 'Эхо уничтожено' }), out);
    },
  });
}
