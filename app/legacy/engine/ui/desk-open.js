// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/desk-open.js
import { CONDITIONS } from '../format/dict.js';
import { condCheck } from './cond-check.js';
import { el } from './tabs/parts.js';
import { soft } from './foot.js';
import { partHead } from './heads.js';
import { condGo, condTile } from './kit.js';
import { settle } from './picks.js';
import { onName } from './desc.js';
import { condSheet } from './tabs/character.js';
import { stocksGrid } from './tabs/character2.js';
import { basicNotes, basicTiles } from './tabs/fight.js';
import { illsSheet } from './tabs/ills.js';
function condsGrid(ctx) {
    var _a, _b, _c, _d, _e;
    const grid = el('div', 'op-conds');
    const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
    const now = new Set((((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => c.id)), exh = ((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.exh) || 0;
    const { notes } = condCheck(ctx.hero, ctx.rules, ids, { on: now, exh });
    for (const id of ids) {
        const held = !!((_c = notes[id]) === null || _c === void 0 ? void 0 : _c.held) && !now.has(id);
        const t = condTile(id, (e) => {
            var _a;
            if (onName(e))
                return;
            if (held) {
                condSheet(ctx);
                return;
            }
            const on = new Set(now);
            if (on.has(id))
                on.delete(id);
            else
                on.add(id);
            const chk = condCheck(ctx.hero, ctx.rules, ids, { on, exh });
            if (on.has(id) && ((_a = chk.notes[id]) === null || _a === void 0 ? void 0 : _a.no)) {
                condSheet(ctx);
                return;
            }
            for (const cmd of chk.cmds)
                if (ctx.play(cmd).no) {
                    ctx.redraw();
                    condSheet(ctx);
                    return;
                }
            ctx.redraw();
        }, { on: now.has(id) || held, held, n: soft(CONDITIONS[id]) });
        grid.append(t);
    }
    grid.append(condGo(exh ? `Истощение ${exh}` : 'Истощение', !!exh, () => condSheet(ctx)), condGo('Яды и болезни', !!((_e = (_d = ctx.hero.state) === null || _d === void 0 ? void 0 : _d.ills) === null || _e === void 0 ? void 0 : _e.length), () => illsSheet(ctx)));
    return grid;
}
function basicsOf(ctx) {
    const box = el('div', 'op-note'), g = el('div', 'ft-acts op-basics');
    basicNotes(ctx, box);
    g.append(...basicTiles(ctx));
    box.append(settle(g));
    return box;
}
const BLOCKS = {
    stocks: { n: 'Запасы', foot: '.foot-stocks', make: (ctx) => stocksGrid(ctx) },
    basics: { n: 'Общие действия', foot: '', make: basicsOf },
    conds: { n: 'Состояния', foot: '.foot-cond', make: condsGrid },
};
export function openBlocks(ctx, ids) {
    const box = el('div', 'op');
    const parts = ids.map((id) => {
        const sec = el('section', 'op-b');
        sec.dataset.open = id;
        sec.append(partHead(BLOCKS[id].n, { s: true }), BLOCKS[id].make(ctx));
        box.append(sec);
        return { id, sec, keys: ([]) };
    });
    const hide = (id, key) => { var _a; if (key)
        (_a = parts.find((p) => p.id === id)) === null || _a === void 0 ? void 0 : _a.keys.push(key); };
    return {
        box,
        all: ids.length,
        hide,
        show(k) {
            parts.forEach((p, i) => {
                p.sec.hidden = i >= k;
                for (const b of p.keys)
                    b.hidden = i < k;
            });
            box.hidden = !k;
        },
        foot(row) {
            for (const p of parts)
                if (BLOCKS[p.id].foot)
                    hide(p.id, row.querySelector(BLOCKS[p.id].foot));
            row.classList.add('is-open');
            return row;
        },
    };
}
function fitOpen(open, fits) {
    var _a;
    const fit = () => {
        if (!open.box.isConnected) {
            removeEventListener('resize', fit);
            return;
        }
        for (let k = open.all; k >= 0; k--) {
            open.show(k);
            if (!k || fits())
                return;
        }
    };
    fit();
    requestAnimationFrame(fit);
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => requestAnimationFrame(fit));
    addEventListener('resize', fit);
}
export function mountFightSide(pane, ctx, fight) {
    const open = openBlocks(ctx, ['stocks', 'basics', 'conds']);
    pane.append(open.box);
    open.hide('basics', fight.querySelector('.ft-top3 > .ft-basic'));
    const row = (fight.querySelector('.foot-row.is-hero'));
    if (row)
        open.foot(row);
    fitOpen(open, () => open.box.offsetHeight <= pane.clientHeight - 20);
}
export function mountHeroUnder(pane, ctx) {
    const top = (pane.querySelector('.p2-top')), row = (pane.querySelector('.p2-now > .foot-row'));
    if (!top || !row)
        return;
    const open = openBlocks(ctx, ['stocks', 'conds']);
    top.append(open.box);
    open.foot(row);
    fitOpen(open, () => top.scrollHeight <= top.clientHeight + 1);
}
