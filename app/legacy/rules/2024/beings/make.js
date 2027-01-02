// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/make.js
import { CR_XP } from '../../../engine/format/dict.js';
import { altId } from '../../../engine/format/kin.js';
import { plate } from '../../2014/creatures/innate.js';
import { spells as first } from '../../2014/spells/index.js';
import { spells as next } from '../spells/index.js';
const parts = (l) => l.map(([d, t]) => ({ d, t }));
const OF = { tiny: 'Крошечного', small: 'Маленького', medium: 'Среднего', large: 'Большого', huge: 'Огромного', gargantuan: 'Исполинского' };
const upTo = (size) => (size === 'gargantuan' ? 'цель' : `цель ${(OF)[size]} размера или меньше`);
const say = (...l) => { const s = l.filter(Boolean).join('; '); return s ? { note: s } : {}; };
function then(o) {
    const { down, grab, cond = [], note, ...rest } = o;
    const all = [...(down ? [{ id: 'prone' }] : []), ...(grab ? [{ id: 'grappled' }, ...(grab[2] ? [{ id: grab[2] }] : [])] : []), ...cond];
    return {
        ...rest, ...(all.length ? { cond: all } : {}),
        ...say(down && `${upTo(down)} падает ничком`, grab && `${upTo(grab[0])} схвачена (вырваться: Сл ${grab[1]})${grab[2] ? ' и опутана, пока схвачена' : ''}`, note),
    };
}
export const hit = (id, n, bonus, dmg, { far, note, ...o } = {}) => ({
    id, n, cost: 'action', atk: 'melee-weapon', hit: bonus, reach: 5, dmg: parts(dmg),
    ...then({ ...o, ...say(far && (Array.isArray(far) ? `или бросок на ${far.join('/')} футов: оружие само возвращается в руку` : `или издали, до ${far} футов`), note) }),
});
export const shot = (id, n, bonus, range, dmg, { long, note, ...o } = {}) => ({
    id, n, cost: 'action', atk: 'ranged-weapon', hit: bonus, range, dmg: parts(dmg), ...then({ ...o, ...say(long && `дальность ${range}/${long} футов`, note) }),
});
export const multi = (...l) => ({ id: 'multi', n: 'Мультиатака', cost: 'action', multi: l.filter((x) => typeof x !== 'string').map(([a, n]) => ({ a, n })), ...say(...(l.filter((x) => typeof x === 'string'))) });
export const either = (...lists) => lists.map((l, i) => ({ ...multi(...l), id: i ? `multi-${i + 1}` : 'multi' }));
export const mix = (n, a, b) => either(...Array.from({ length: n + 1 }, (_, i) => ([[a, n - i], [b, i]].filter(([, k]) => k))));
export const save = (id, n, ab, dc, dmg, { half, ...o } = {}) => ({ id, n, cost: 'action', save: { ab, dc, ...(half ? { half } : {}) }, ...(dmg.length ? { dmg: parts(dmg) } : {}), ...then(o) });
export const act = (id, n, cost, note, o = {}) => ({ id, n, cost, ...o, note });
export const after = (id, n, dmg, note, o = {}) => ({ id, n, cost: 'free', dmg: parts(dmg), ...o, note });
export const trait = (id, n, note, o = {}) => ({ id, n, ...o, note });
export const day = (n) => ({ use: { n, on: 'long' } });
export const REGEN = (n) => act('regen', 'Регенерация', 'auto', 'в начале его хода, если хитов больше 0', { heal: String(n) });
export const SAP = (what = 'полученный урон') => `максимум хитов цели меньше на ${what}`;
export const PARRY = (n) => act('parry', 'Парирование', 'reaction', `в него попали вблизи, а в руке у него оружие: +${n} к КД против этого удара, и он может промахнуться`, { when: 'hit-melee' });
export const TELEPORT = (far, note = 'переносится на свободное место, которое видит') => act('teleport', 'Телепорт', 'bonus', `${note}, до ${far} футов`);
export const RAY = (no, id, n, ab, dmg, o) => ({ ...save(`ray-${id}`, `${no}. ${n}`, ab, 16, dmg, { ...o, range: 120 }), cost: 'free' });
export const PACK = trait('pack-tactics', 'Тактика стаи', 'преимущество на атаку, если рядом с целью союзник, который может действовать', { mods: [{ k: 'adv.attack', if: 'ally:near' }] });
export const AMPHIBIOUS = trait('amphibious', 'Амфибия', 'дышит и воздухом, и под водой');
export const GILLS = trait('water-breathing', 'Подводное дыхание', 'дышит только под водой');
export const BREATH = (t) => trait('hold-breath', 'Задержка дыхания', `задерживает дыхание на ${t}`);
export const STAND = (far, high) => trait('standing-leap', 'Прыжок с места', `с разбега и без него прыгает в длину до ${far} футов, в высоту до ${high}`);
export const GLOW = (bright, dim) => trait('illumination', 'Свечение', `яркий свет ${bright} футов и тусклый ещё ${dim}`);
export const MAGIC_RES = trait('magic-res', 'Сопротивление магии', 'преимущество на спасброски против заклинаний и других магических эффектов', { prop: { magicRes: true } });
export const FLYBY = trait('flyby', 'Облёт', 'вылетая из досягаемости врага, не провоцирует атаку');
export const AGILE = trait('agile', 'Проворный', 'уходя из досягаемости врага, не провоцирует атаку');
export const CLIMB = trait('spider-climb', 'Паучье лазание', 'лазает по стенам и потолку без проверок');
export const WEB = trait('web-walker', 'Хождение по паутине', 'паутина его не держит; касаясь её, знает, где на ней каждое существо');
export const IMMUTABLE = trait('immutable', 'Неизменная форма', 'его облик ничем не изменить');
export const SIEGE = trait('siege', 'Осадное чудище', 'предметам и строениям урон двойной');
export const FURY = trait('fury', 'Кровавая ярость', 'когда хитов половина или меньше, преимущество на атаки', { mods: [{ k: 'adv.attack', if: 'hp:half' }] });
export const SWARM = trait('swarm', 'Рой', 'стоит в пространстве другого существа и проходит всюду, где пролезет один из них; не лечится и не получает временных хитов', { prop: { noHeal: true } });
export const SUN = trait('sun', 'Чувствительность к солнцу', 'под солнечным светом помеха на атаки и проверки характеристик', { mods: [{ k: 'dis.attack', if: 'light:sun' }] });
export const LEAP = trait('running-leap', 'Прыжок с разбега', 'с разбега в 10 футов прыгает в длину до 25 футов');
export const GHOSTLY = trait('incorporeal', 'Бестелесное движение', 'проходит сквозь существ и предметы, как через труднопроходимую местность; закончив ход внутри предмета, получает 1к10 урона силовым полем');
export const GLIDE = trait('glide', 'Скольжение сквозь землю', 'роет немагическую необработанную землю и камень, не тревожа их');
export const BURDEN = trait('beast-of-burden', 'Вьючное животное', 'считается на размер больше, когда считают, сколько он несёт');
export const DEVIL_SIGHT = trait('devil-sight', 'Дьявольское зрение', 'магическая тьма не мешает его тёмному зрению');
export const NARROW = trait('narrow', 'Пролезает в щели', 'проходит через щель шириной в дюйм, не тратя лишнего движения');
export const FRENZY = trait('blood-frenzy', 'Кровавое бешенство', 'преимущество на атаку укусом, если у цели хитов меньше максимума', { prop: { frenzy: true } });
export const TELE = (far, who = '') => trait('telepathy', `Телепатия ${far} футов`, `мысленно говорит с существами в ${far} футах${who ? `, но только ${who}` : ''}`);
export const LEGEND_RES = (n) => trait('legend-res', 'Легендарное сопротивление', `${n} раза в день: провалив спасбросок, может считать его успешным (счёт за вами)`);
const HOME = { demonic: 'в Бездне', diabolical: 'в Девяти Преисподних', fiendish: 'на своём нижнем плане', exalted: 'на своём верхнем плане' };
export const REBORN = (v) => trait('reborn', 'Возвращение домой', v === 'hellish' ? 'убитый в Девяти Преисподних, оживает со всеми хитами через 1к10 дней; не оживёт, если убил его тот, на ком «Благословение», или останки окропили святой водой'
    : v === 'elemental' ? 'убитый не на плане своей стихии, через 1к4 дня оживает там со всеми хитами' : `убитый не на своём плане, тут же оживает со всеми хитами ${HOME[v]}`);
export const BURST = (note, { dmg, ...o }) => trait('burst', 'Взрыв при смерти', note, { prop: { burst: { ...o, ...(dmg ? { dmg: parts(dmg) } : {}) } } });
export const RUN = ({ a, down, dmg, feet = 20, note, bonus }) => {
    const what = [dmg && `ещё ${dmg[0].replace('d', 'к')} такого же урона`, down && `${upTo(down)} падает ничком`, note].filter(Boolean).join(', и ');
    return trait('charge', 'Натиск', `пробежал прямо к цели не меньше ${feet} футов и попал: ${what}`, {
        prop: { charge: { ...(feet !== 20 ? { feet } : {}), a: [a], ...(dmg ? { dmg: parts([dmg]) } : {}), ...(down ? { cond: ['prone'] } : {}), ...(bonus ? { bonus } : {}) } },
    });
};
export const NIMBLE = act('nimble', 'Ловкий побег', 'bonus', 'Отход или Засада на выбор');
export const INK = (size, near) => act('ink-cloud', 'Чернильное облако', 'reaction', `под водой, в ответ на ${near ? 'то, что кто-то закончил ход в 5 футах от него' : 'полученный урон'}: чернила заполняют куб со стороной ${size} футов вокруг него, там ничего не видно минуту; сам проплывает до своей скорости плавания`, { ...day(1), when: near ? 'end-turn-near' : 'damage' });
const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const AB = { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма', con: 'Телосложение' };
const BOOK = new Map([...first, ...Object.values(next).filter((r) => typeof r === 'object')].map((s) => [s.id, typeof next[s.id] === 'function' ? next[s.id](s, '2024') : s]));
function magic(who, m) {
    var _a, _b, _d, _e, _f;
    const out = { actions: [], bonus: [], reactions: [], traits: [] };
    const slow = [];
    const PER = ['сколько угодно раз', 'раз в день', 'дважды в день', 'трижды в день'];
    for (const [per, ids] of Object.entries(m.list))
        for (const at of ids) {
            const [id, lvl] = at.split('@'), n = Number(per), s = BOOK.get(id);
            if (!s)
                throw new Error(`магия ${who}: заклинания «${id}» нет`);
            const p = plate(who, s, ({ ...m, dc: (_a = m.dc) !== null && _a !== void 0 ? _a : 0, mod: (_b = m.mod) !== null && _b !== void 0 ? _b : 0 }), { words: PER[n], note: (_d = m.note) === null || _d === void 0 ? void 0 : _d[id], quick: (_e = m.quick) === null || _e === void 0 ? void 0 : _e.includes(id), ...(lvl ? { lvl: Number(lvl) } : {}), ...(n ? day(n) : {}) });
            if (p)
                out[p.group].push({ ...p.act, id });
            else
                slow.push(`«${s.n}» (${PER[n]})`);
        }
    out.traits.push(trait('innate', 'Заклинания', `накладывает без ячеек (${AB[m.ab]}${m.dc ? `, Сл ${m.dc}` : ''}, ${(_f = m.comp) !== null && _f !== void 0 ? _f : 'без материальных компонентов'}): они стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`));
    return out;
}
export function being(x, was = {}) {
    var _a;
    const who = x.alt === true ? x.id : x.alt;
    const { ab, magic: m, init, skills, senses, xp, traits = [], actions = [], bonus = [], reactions = [], legendary, pool, charge: _c, ...o } = x;
    const full = (id) => altId(`${who}-${id}`);
    const named = (a) => {
        var _a;
        return ({
            ...a, id: full(a.id),
            ...(a.multi ? { multi: a.multi.map((y) => ({ ...y, a: full(y.a) })) } : {}),
            ...(((_a = a.prop) === null || _a === void 0 ? void 0 : _a.charge) ? { prop: { ...a.prop, charge: { ...a.prop.charge, a: a.prop.charge.a.map(full), ...(a.prop.charge.bonus ? { bonus: full(a.prop.charge.bonus) } : {}) } } } : {}),
        });
    };
    const pay = (v) => (v.pay ? { ...v, pay: Object.fromEntries(Object.entries(v.pay).map(([k, n]) => [full(k), n])) } : v);
    const sp = m ? magic(who, m) : { traits: [], actions: [], bonus: [], reactions: [] };
    const legend = legendary ? [trait('legendary', 'Легендарные действия', `три раза за круг, сразу после чужого хода, по одному делу: ${legendary.acts.map((a) => `«${a.n}»`).join(', ')}; счёт возвращается в начале его хода`)] : [];
    const lists = { traits: [...traits, ...legend, ...(init !== undefined ? [trait('init', 'Быстрый', `к инициативе +${init}`)] : []), ...sp.traits], actions: [...actions, ...sp.actions], bonus: [...bonus, ...sp.bonus], reactions: [...reactions, ...sp.reactions] };
    const wis = ab[4];
    return {
        n: was.n, en: was.en, book: 'mm', size: was.size, type: was.type, ...(was.sub ? { sub: was.sub } : {}), align: was.align, ...(was.mount ? { mount: was.mount } : {}),
        ...o, id: x.alt === true ? x.id : altId(x.alt),
        ab: Object.fromEntries(ABILITIES.map((a, i) => [a, ab[i]])), ...(skills ? { skills } : {}),
        senses: { ...senses, pp: 10 + ((_a = skills === null || skills === void 0 ? void 0 : skills.perception) !== null && _a !== void 0 ? _a : Math.floor((wis - 10) / 2)) }, xp: xp !== null && xp !== void 0 ? xp : CR_XP[String(x.cr)],
        ...Object.fromEntries(Object.entries(lists).filter(([k, l]) => l.length || k === 'actions').map(([k, l]) => [k, l.map(named)])),
        ...(pool ? { pool: pay(pool) } : {}), ...(legendary ? { legendary: pay({ ...legendary, acts: legendary.acts.map(named) }) } : {}),
    };
}
