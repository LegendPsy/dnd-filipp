// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/dress.js
import { el, btn, fitLabels } from './tabs/parts.js';
import { edgeFade } from './cards.js';
import { doorBtn } from './door.js';
import { setPicked } from './picks.js';
import { numTile } from './nums.js';
import { tileEl } from './tile.js';
import { markPlace } from './place.js';
import { deedBtn } from './buttons.js';
import { signed } from './words.js';
import { ABILITIES, ABILITY_NAMES, CLASS_IDS } from '../format/dict.js';
import { heroTop } from './tabs/top.js';
import { warmPics } from '../body/gl/pics.js';
import { CLASS_SKINS, coverClass, loadSkins, lookNow, saveLook, wearLook } from './skin.js';
const nameOfSkin = (v) => (v === 'cut' ? 'Огранка' : v === 'carnival' ? 'Карнавал' : CLASS_IDS[v]);
const ALL = ['cut', ...CLASS_SKINS];
const heroId = (ctx) => { var _a; return ((_a = ctx.save) === null || _a === void 0 ? void 0 : _a.id) || ''; };
function partPic(ctx, id) {
    const p = el('span', `dr-p dr-p-${id}`);
    if (id === 'shield')
        p.append(el('b', '', String(ctx.sheet.ac)));
    if (id === 'tiles')
        p.append(el('b', '', '18'), el('i', '', '+4'));
    return p;
}
function demo(ctx) {
    var _a, _b;
    const box = el('div', 'dr-demo'), row = markPlace(el('div', 'dr-demo-r'), 'dress.demo'), { scores = {}, mod = {} } = ctx.sheet;
    box.inert = true;
    box.setAttribute('aria-hidden', 'true');
    const best = [...ABILITIES].sort((a, b) => (scores[b] || 0) - (scores[a] || 0))[0];
    row.append(numTile({ n: ABILITY_NAMES[best], v: String((_a = scores[best]) !== null && _a !== void 0 ? _a : 10), mod: signed((_b = mod[best]) !== null && _b !== void 0 ? _b : 0), ab: true }, null), tileEl({ kind: 'sign', id: 'dress', n: 'Полёт', lvl: 3, cost: 'action', gist: '60 футов', res: { id: 'slot', price: 1, r: { left: 2, max: 3 } }, spent: false }, () => { }), deedBtn('Бросить', () => { }));
    box.append(heroTop(ctx), row);
    return box;
}
function nowSay() {
    const row = el('span', 'set-now', 'Сейчас: ');
    row.append(el('em', '', nameOfSkin(lookNow())));
    return row;
}
export function dressDoor(ctx) {
    const pic = el('span', 'dr-door');
    pic.append(partPic(ctx, 'shield'), partPic(ctx, 'heart'));
    const b = doorBtn({ id: 'dress', ic: pic, n: 'Оформление', s: nowSay() }, () => dressSheet(ctx, () => { var _a; return (_a = b.querySelector('.lr-door-s')) === null || _a === void 0 ? void 0 : _a.replaceChildren(nowSay()); }));
    return b;
}
export function dressSheet(ctx, after = () => { }) {
    ctx.drawer.push({
        title: 'Оформление',
        body: (box) => {
            box.classList.add('dr-body');
            const top = el('div', 'dr-top'), list = el('div', 'dr-list'), grid = el('div', 'dr-grid');
            list.addEventListener('scroll', () => edgeFade(list), { passive: true });
            grid.dataset.stay = '';
            let look = lookNow();
            const marks = () => { for (const b of (grid.querySelectorAll('.dr-opt')))
                setPicked(b, b.dataset.v === look); };
            const pick = async (v) => {
                look = v;
                marks();
                if (!(await wearLook(v, true))) {
                    look = lookNow();
                    fill();
                    list.scrollTop = 0;
                    return;
                }
                if (v !== look)
                    return;
                saveLook(heroId(ctx), look);
                if (away.isConnected)
                    fill();
                dispatchEvent(new Event('resize'));
                after();
            };
            const say = el('p', 'set-say', 'Нажмите, и весь лист переоденется.');
            const away = el('p', 'set-say dr-away', 'Бледные ещё не на этом устройстве. Включите интернет и нажмите на нужный.');
            const check = async (b, v) => {
                if (await loadSkins([v]) && await warmPics(coverClass(v)) || !b.isConnected)
                    return;
                b.classList.add('is-away');
                if (!away.isConnected)
                    grid.before(away);
            };
            const fill = () => {
                away.remove();
                grid.replaceChildren(...ALL.map((v) => {
                    const b = btn('dr-opt', () => { pick(v); }), pic = el('span', `dr-p dr-p-all ${coverClass(v)}`);
                    pic.append(partPic(ctx, 'shield'), partPic(ctx, 'heart'), partPic(ctx, 'tiles'));
                    b.append(pic, el('span', 'dr-opt-n', nameOfSkin(v)));
                    b.dataset.v = v;
                    return b;
                }));
                marks();
                edgeFade(list);
                fitLabels(grid, '.dr-opt-n', '--opt-fit', (n) => (n.parentElement).clientWidth - 4);
                for (const b of (grid.querySelectorAll('.dr-opt')))
                    if (b.dataset.v !== 'cut')
                        check(b, b.dataset.v || '');
            };
            top.append(demo(ctx));
            list.append(say, grid);
            box.append(top, list);
            loadSkins(CLASS_SKINS).then(fill);
        },
    });
}
