// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/item-kin.js
import { fitOf } from './item-fit.js';
import { MATS } from './glass-mats.js';
import { OWN, scene } from './panel-own.js';
import { PART_GUARDS, PART_WAYS } from './parts/index.js';
import { BOOK } from '../roll-fx/book.js';
import { PART_GIFTS, PART_GROW, PART_META, PART_REDO } from './parts/rolls.js';
import { KINS } from './parts/items.js';
import { SAVERS } from './parts/items-hurt.js';
import { MAT_OF } from './parts/items-mats.js';
import { ROLL_OF } from './parts/items-rolls.js';
import { toneOf } from './parts/items-tone.js';
export const OWN_ITEMS = [
    [/^carpet-of-flying/, 'Ковёр-самолёт'], [/^deck-of-many-things/, 'Колода многих вещей'], [/^dancing-sword/, 'Танцующий меч'], [/^flame-tongue/, 'Язык пламени'], [/^(sun-blade|sunsword)/, 'Солнечный клинок'], [/^vorpal-sword/, 'Меч головоруб'],
    [/^ring-of-invisibility/, 'Кольцо невидимости'], [/^horn-of-valhalla/, 'Рог Валгаллы'], [/^decanter-of-endless-water/, 'Графин бесконечной воды'], [/^portable-hole/, 'Переносная дыра'], [/^boots-of-speed/, 'Сапоги скорости'], [/^cube-of-force/, 'Куб силового поля'],
    [/^staff-of-the-python/, 'Посох питона'], [/^bag-of-beans/, 'Сумка с бобами'], [/^sphere-of-annihilation/, 'Сфера аннигиляции'],
];
export const ownItem = (it) => { var _a; return ((_a = OWN_ITEMS.find(([re]) => re.test(it.id))) === null || _a === void 0 ? void 0 : _a[1]) || ''; };
export const HOOK_RE = /^(reroll-fail|reroll-die|reroll-dmg|max-roll|lucky|roll-pass|roll-twenty|new-attack|portent)$/;
export const HOOK_ADD = /^(add-to-roll|add-die|extra-dmg|spell-bombardment|drake-strike|maneuver)$/;
export const HOOK_LESS = /^(half-dmg|res-dmg|void-dmg|soak-dmg|arcane-ward|relentless|zero-awake|end-infusion)$/;
export const HOOK_BACK = /^(regain|regain-one|regain-slot|regain-points|recover-slots|refuel-slot|divination-slot|harness-divine-power|item-slot|charge-slot|pact-one|pact-restore|grim-harvest|flexible-casting|action-surge|extra-action)$/;
export const KIN_ACTS = new Map();
export const QUIET = new Set();
const known = new WeakSet();
export function learnKin(rules) {
    var _a;
    if (!(rules === null || rules === void 0 ? void 0 : rules.acts) || known.has(rules))
        return;
    known.add(rules);
    for (const [id, { a, owner }] of rules.acts) {
        const it = (owner === null || owner === void 0 ? void 0 : owner.kind) === 'item' && rules.items.get(owner.id);
        if (!it || ownItem(it))
            continue;
        const kin = fitOf(id), draw = KINS[kin];
        if (!draw) {
            if (!a.spell && !a.store && !PART_WAYS[id] && !OWN[id])
                QUIET.add(id);
            continue;
        }
        KIN_ACTS.set(id, kin);
        const thing = { id: it.id, n: it.n, cat: it.cat, act: a.n || it.n, tone: toneOf(it, a), a };
        if (draw.tile && !PART_WAYS[id]) {
            const [make, ms] = draw.tile;
            const way = (w) => { (w).thing = thing; return make(w); };
            PART_WAYS[id] = [way, ms];
            OWN[id] = { still: true, ms, go: (x) => scene(x, way, ms) };
        }
        const guard = draw.guard || KINS['вещь защитила'].guard;
        if (guard && (a.less || HOOK_LESS.test(a.hook || ''))) {
            PART_GUARDS[id] || (PART_GUARDS[id] = guard(thing));
            SAVERS.set(id, thing);
        }
        const mat = a.eff || a.conc ? MAT_OF(kin, thing.tone) : undefined;
        if (mat)
            MATS[id] || (MATS[id] = mat);
        const r = ROLL_OF(kin, thing);
        if (r.book)
            BOOK[id] || (BOOK[id] = r.book);
        if (r.redo)
            PART_REDO[id] || (PART_REDO[id] = r.redo);
        if (r.meta) {
            PART_META[id] || (PART_META[id] = r.meta);
            if (draw.tile)
                PART_WAYS[_a = `mm-${id}`] || (PART_WAYS[_a] = PART_WAYS[id]);
        }
        if (r.gift)
            PART_GIFTS[id] || (PART_GIFTS[id] = r.gift);
        if (r.grow)
            PART_GROW[id] || (PART_GROW[id] = r.grow);
    }
}
