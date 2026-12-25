// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/echo.js
import { el, useBtn, sayMarked } from './parts.js';
import { actsOf } from '../drawer.js';
import { tile, tileEl, costOpen } from '../tile.js';
import { markPlace } from '../place.js';
import { actText } from '../../../texts/ru/describe.js';
import { actSheet, atkFrom, noLine } from './fight.js';
import { callSheet } from './summon.js';
import { sumPick } from './summon2.js';
const AVATAR = 'echo-avatar', OPP = 'echo-opportunity', CALL = 'manifest-echo', BACK = 'reclaim-potential';
const NEEDS = ['echo-swap', OPP, 'unleash-incarnation', AVATAR, 'shadow-martyr'];
const PLACE = { from: 'с места эха' };
const p = (box, t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const actOf = (ctx, id) => ctx.sheet.acts.find((a) => a.id === id);
const inAvatar = (ctx) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((a) => a.id === AVATAR); };
export const isEcho = (s) => (s === null || s === void 0 ? void 0 : s.id) === 'echo';
export const echoSay = (ctx) => (inAvatar(ctx) ? 'Вы смотрите глазами эха и можете увести его до 1000 футов.' : 'Эхо бьёт вашими действиями, своих у него нет. Двигать его можно даром.');
export function echoOpen(ctx, a) {
    if (!NEEDS.includes(a.id))
        return false;
    if (!(ctx.sheet.sum || []).some(isEcho)) {
        noEcho(ctx, a);
        return true;
    }
    if (a.id === AVATAR && inAvatar(ctx)) {
        avatarSheet(ctx);
        return true;
    }
    if (a.id === OPP) {
        oppSheet(ctx);
        return true;
    }
    return false;
}
function noEcho(ctx, a) {
    ctx.drawer.push({
        title: a.n, sub: 'эха рядом нет',
        body: (box) => {
            const t = actText(a);
            if ((t === null || t === void 0 ? void 0 : t.f) || (t === null || t === void 0 ? void 0 : t.s))
                sayMarked(box, t.f || t.s);
            actsOf(box).append(useBtn(() => callSheet(ctx, { kind: 'act', act: actOf(ctx, CALL) }), { label: 'Призвать эхо' }), el('p', 'drawer-foot', 'Сначала призовите эхо, потом это умение появится на его листе.'));
        },
    });
}
function avatarSheet(ctx) {
    ctx.drawer.push({
        title: 'Аватар эха', sub: 'действует',
        body: (box) => {
            p(box, 'Вы видите и слышите из эха, а сами пока слепы и глухи. Так можно до 10 минут.');
            const out = el('p', 'ft-note');
            actsOf(box).append(useBtn(() => {
                const r = ctx.play({ t: 'act.end', id: AVATAR });
                if (r.no) {
                    noLine(ctx, out, r.no, () => avatarSheet(ctx));
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            }, { label: 'Вернуться в себя' }), out);
        },
    });
}
const blows = (ctx) => ctx.sheet.attacks.filter((a) => (a.kind === 'weapon' || a.kind === 'unarmed') && !a.away);
function oppSheet(ctx) {
    ctx.drawer.push({
        title: 'Провоцированная атака от эха', sub: 'реакция', cls: 'ft-new',
        body: (box) => {
            p(box, 'Враг был в 5 футах от эха и отходит от него. Чем бьёте?');
            const g = markPlace(el('div', 'ft-grid sm2-acts'), 'sum.reaction');
            g.append(...blows(ctx).filter((a) => a.range === 'melee').map((a) => atkFrom(ctx, a, { opp: true, ...PLACE })));
            box.append(g);
        },
    });
}
export function echoFields(ctx, x, h) {
    const t = (id) => { const a = actOf(ctx, id); return a ? [tile(ctx, { kind: 'act', act: a }, () => actSheet(ctx, a))] : []; };
    const opp = tileEl({ kind: 'act', id: OPP, n: 'Провоцированная атака', lvl: 0, cost: 'reaction', gist: 'враг уходит от эха', res: null, spent: !costOpen(ctx, 'reaction') }, () => oppSheet(ctx));
    const act = h.costField(ctx, x, 'action', [...blows(ctx).map((a) => atkFrom(ctx, a, PLACE)), ...t('unleash-incarnation'), ...t(AVATAR)]);
    const re = [opp, ...t('shadow-martyr')], shared = re.length < 2;
    const pair = el('div', shared ? 'ft-pair is-shared' : 'ft-pair');
    pair.append(h.costField(ctx, x, 'bonus', t('echo-swap'), shared), h.costField(ctx, x, 'reaction', re, shared));
    return [act, pair, h.traitField(ctx, x, [])];
}
export function echoHit(ctx, x) {
    ctx.drawer.show({
        title: 'По эху попали?', sub: `${x.name}, 1 хит`,
        body: (box) => {
            var _a, _b;
            p(box, `Попадают по нему, если бросок атаки ${x.s.ac} или больше. Любой урон его уничтожает, промах ничего не делает.`);
            const back = actOf(ctx, BACK), left = ((_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[BACK]) === null || _b === void 0 ? void 0 : _b.left) || 0, out = el('p', 'ft-note');
            if (back)
                p(box, left ? `Потом можно «Поглотить потенциал»: осталось ${left}.` : '«Поглотить потенциал» вернётся после долгого отдыха.', 'drawer-foot');
            actsOf(box).append(useBtn(() => {
                const why = back && left && !ctx.sheet.hp.temp ? 'дальше предложат «Поглотить потенциал»' : '';
                const r = ctx.stay(why, () => ctx.play({ t: 'summon.hurt', uid: x.s.uid, n: 1 }));
                if (r.no) {
                    noLine(ctx, out, r.no, () => echoHit(ctx, x));
                    return;
                }
                sumPick(ctx, '', '');
                if (why)
                    actSheet(ctx, actOf(ctx, BACK), 'Эхо уничтожено. Его сила может перейти к вам.');
            }, { label: 'Эхо уничтожено' }), out);
        },
    });
}
