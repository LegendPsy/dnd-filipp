// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/signs/index.js
import { createGlass } from "./glass.js";
import { createConditions } from "./conditions.js";
import { createChips } from "./chips.js";
export function createSigns(ctx) {
    const { scene, overlay } = ctx;
    const world = scene.world;
    let glass = null;
    let seed = 1;
    const cond = createConditions(ctx);
    const chips = createChips(ctx);
    function texts() {
        var _a;
        const root = (scene.root);
        const base = root.getBoundingClientRect();
        const out = [];
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        const saved = [];
        for (const b of world.bodies) {
            const el = (b.el);
            if (el && el.style.transform) {
                saved.push([el, el.style.transform]);
                el.style.transform = "";
            }
        }
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            if (!((_a = n.textContent) === null || _a === void 0 ? void 0 : _a.trim()))
                continue;
            const el = n.parentElement;
            if (el && el.closest('[aria-hidden="true"]'))
                continue;
            range.selectNodeContents(n);
            for (const r of range.getClientRects()) {
                if (r.width < 1 || r.height < 1)
                    continue;
                out.push({
                    x: r.left - base.left,
                    y: r.top - base.top,
                    w: r.width,
                    h: r.height,
                });
            }
        }
        for (const [el, t] of saved)
            (el).style.transform = (t);
        return out;
    }
    const signs = {
        cond,
        chips,
        get glass() {
            return glass;
        },
        texts,
        concStart(card, o = {}) {
            if (glass)
                glass.lift();
            const me = createGlass({ scene, overlay }, card, {
                seed: seed++,
                quick: o.quick,
            });
            glass = me;
            me.onGone = () => {
                if (glass === me)
                    glass = null;
            };
            return true;
        },
        concCheck(ok, at) {
            if (!glass)
                return;
            glass.check(ok, at);
            if (!ok)
                glass = null;
        },
        concEnd() {
            if (!glass)
                return;
            glass.lift();
            glass = null;
        },
        play(ev, where = {}) {
            switch (ev.type) {
                case "conc.start":
                    if (where.card)
                        signs.concStart(where.card);
                    break;
                case "conc.check":
                    signs.concCheck(!!ev.ok, where.at);
                    break;
                case "conc.break":
                    if (glass)
                        signs.concEnd();
                    break;
                case "cond.on":
                    cond.on(ev.id);
                    break;
                case "cond.off":
                    cond.off(ev.id);
                    break;
                case "slot.spend":
                case "res.spend":
                    if (where.chip)
                        chips.spend(where.chip);
                    break;
                case "slot.gain":
                case "res.gain":
                    if (where.chip)
                        chips.gain(where.chip);
                    break;
                case "rest":
                    chips.rest(where.chips);
                    break;
            }
        },
        clear() {
            glass = null;
            cond.clear();
            chips.clear();
            overlay.clear();
        },
    };
    return signs;
}
