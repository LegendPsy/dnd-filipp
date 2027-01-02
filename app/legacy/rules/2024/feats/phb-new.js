// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/feats/phb-new.js
import { MENTAL, expertise, half } from '../../2014/feats/parts.js';
import { SKILLS } from '../../../engine/format/dict.js';
import { boon, fresh, freshOrigin } from './parts.js';
const CRAFT = {
    'carpenters-tools': ['ladder', 'torch'],
    'leatherworkers-tools': ['crossbow-bolt-case', 'map-scroll-case', 'pouch'],
    'masons-tools': ['block-and-tackle'],
    'potters-tools': ['jug', 'lamp'],
    'smiths-tools': ['ball-bearings', 'bucket', 'caltrops', 'grappling-hook', 'iron-pot'],
    'tinkers-tools': ['bell', 'shovel', 'tinderbox'],
    'weavers-tools': ['basket', 'hempen-rope', 'net', 'tent'],
    'woodcarvers-tools': ['club', 'greatclub', 'quarterstaff'],
};
const NINE = ['acid', 'cold', 'fire', 'necro', 'elec', 'poi', 'psy', 'rad', 'snd'];
const SHADOW = ['acid', 'blunt', 'cold', 'fire', 'force', 'elec', 'necro', 'pierce', 'poi', 'slash', 'snd'];
const LONG = { n: 1, on: 'long' };
const P = 'phb';
export const phbNew = Object.fromEntries([
    freshOrigin('crafter', 'Ремесленник', 'Crafter', P, 200, {
        choose: [{ id: 'crafter-tools', n: 'Три инструмента ремесленника', from: { tools: Object.keys(CRAFT) }, count: 3 }],
        acts: [{
                id: 'crafter-make', n: 'Ремесленник: поделка', cost: 'free', when: 'rest-long', use: LONG, hook: 'give', give: { from: Object.values(CRAFT).flat(), by: CRAFT, ask: 'Что смастерить?' },
                eff: { id: 'crafter-make', dur: 'disp', end: 'rest-long' }, note: 'закончили продолжительный отдых: одна простая вещь вашим инструментом; она развалится, когда закончите следующий',
            }],
        note: 'обычные вещи покупаете на пятую часть дешевле',
        s: 'Три инструмента, скидка на покупки и простая вещь своими руками после каждого долгого отдыха.',
        f: '— Вы владеете тремя инструментами ремесленника на выбор.\n— Обычные, не волшебные вещи вам продают на 20% дешевле.\n— Закончив продолжительный отдых, вы можете смастерить одну простую вещь. Нужен инструмент, которым вы владеете, и он должен быть при вас: плотник делает лестницу или факел, кузнец ведро, крюк или калтропы, резчик дубинку, палицу или посох. Вещь служит, пока вы не закончите следующий продолжительный отдых, и тогда разваливается.',
    }),
    freshOrigin('musician', 'Музыкант', 'Musician', P, 201, {
        choose: [{ id: 'musician-instruments', n: 'Три музыкальных инструмента', from: { tools: 'music' }, count: 3 }],
        acts: [{ id: 'musician-song', n: 'Музыкант: песня', cost: 'free', when: ['rest-short', 'rest-long'], use: { n: 1, on: 'short' }, tgt: { n: 'pb', self: false }, note: 'вы закончили отдых и сыграли: союзники, которые слышат песню, получают героическое вдохновение, их столько, каков ваш бонус мастерства. Скажите им и мастеру' }],
        s: 'Три инструмента, а ваша песня после отдыха даёт союзникам героическое вдохновение.',
        f: '— Вы владеете тремя музыкальными инструментами на выбор.\n— Закончив короткий или продолжительный отдых, вы можете сыграть на инструменте, которым владеете. Союзники, которые слышат песню, получают героическое вдохновение. Их может быть столько, каков ваш {r|бонус мастерства}.',
    }),
    fresh('martial-weapon-training', 'Владение воинским оружием', 'Martial Weapon Training', P, 205, undefined, {
        asi: half('str', 'dex'), mods: [{ k: 'prof.weapon.martial' }],
        s: 'Сила или Ловкость +1, вы владеете всем воинским оружием.',
        f: 'Вы владеете всем воинским оружием.',
    }),
    boon('boon-of-combat-prowess', 'Дар боевого мастерства', 'Boon of Combat Prowess', P, 210, {
        srd: true,
        acts: [{ id: 'boon-of-combat-prowess', cost: 'free', when: 'miss', use: { n: 1, on: 'turn' }, hook: 'roll-twenty', note: 'промах становится попаданием; снова — с начала вашего следующего хода' }],
        s: 'Раз за ход промах превращается в попадание.',
        f: 'Промахнувшись броском атаки, вы можете попасть. Снова так можно с начала вашего следующего хода.',
    }),
    boon('boon-of-dimensional-travel', 'Дар пространственного шага', 'Boon of Dimensional Travel', P, 210, {
        srd: true,
        acts: [{ id: 'boon-of-dimensional-travel', cost: 'free', if: 'turn:own', afterAct: 'attack-magic', range: 30, tags: ['teleport'], note: 'сразу после действия «Атака» или заклинания действием: перемещение до 30 футов в свободное место, которое вы видите' }],
        s: 'Сразу после атаки или заклинания переноситесь на 30 футов.',
        f: 'Сразу после действия «Атака» или «Магия» вы можете переместиться до 30 футов в свободное место, которое видите.',
    }),
    boon('boon-of-energy-resistance', 'Дар стойкости к стихиям', 'Boon of Energy Resistance', P, 210, {
        choose: [{ id: 'boon-of-energy-resistance-type', n: 'Два вида урона', from: { dmg: NINE }, count: 2, swap: 'long' }],
        mods: [{ k: 'res.$boon-of-energy-resistance-type' }],
        acts: [{
                id: 'boon-of-energy-resistance-turn', n: 'Отразить стихию', cost: 'reaction', when: 'damage', if: 'type:$boon-of-energy-resistance-type', range: 60, tgt: { n: 1, self: false },
                save: { ab: 'dex', dc: '8 + pb + mod.con' }, dmg: [{ d: '2d12 + mod.con', t: '$boon-of-energy-resistance-type' }], note: 'урон того же вида, что получили вы, достаётся другому существу в 60 футах: вы его видите, и оно не за укрытием; успех — без урона',
            }],
        note: 'виды урона можно сменить после каждого продолжительного отдыха',
        s: 'Сопротивление двум видам урона, а полученный урон бьёт и другого врага.',
        f: '— Выберите два вида урона: кислота, холод, огонь, некротический, электричество, яд, психический, излучение или звук. У вас сопротивление им. Закончив продолжительный отдых, вы можете выбрать другие.\n— Получив урон одного из этих видов, вы можете реакцией направить такой же в другое существо в пределах 60 футов. Вы его видите, и оно не за укрытием. Оно проходит {r|спасбросок Ловкости} со Сл 8 + бонус мастерства + модификатор Телосложения или получает 2к12 + модификатор Телосложения урона этого вида.',
    }),
    boon('boon-of-fate', 'Дар судьбы', 'Boon of Fate', P, 210, {
        srd: true,
        acts: [{ id: 'boon-of-fate', cost: 'free', when: ['fail-save', 'fail-check', 'miss', 'other-roll', 'hit', 'ally-hit'], range: 60, use: { n: 1, on: ['init', 'short'] }, roll: '2d4', hook: 'add-to-roll', note: 'исход броска к20 уже ясен, ваш он или существа в 60 футах: прибавить или вычесть 2к4' }],
        s: 'Раз за бой или отдых прибавляете к любому броску к20 рядом 2к4 или вычитаете.',
        f: 'Когда вы или другое существо в пределах 60 футов от вас преуспевает или проваливается в броске к20, вы можете бросить {d:dmg|2к4} и прибавить выпавшее к этому броску или вычесть из него. Снова так можно после броска инициативы, короткого или продолжительного отдыха.',
    }),
    boon('boon-of-fortitude', 'Дар крепости', 'Boon of Fortitude', P, 210, {
        mods: [{ k: 'hp.max', v: 40 }, { k: 'heal.more', v: 'mod.con' }],
        res: [{ id: 'boon-of-fortitude-more', n: 'Дар крепости: ещё хиты', max: 1, on: 'turn' }],
        s: 'Максимум хитов +40, и любое лечение даёт вам ещё несколько хитов.',
        f: '— Ваш максимум хитов больше на 40.\n— Восстанавливая хиты, вы можете восстановить ещё столько, каков ваш модификатор Телосложения. Снова так можно с начала вашего следующего хода.',
    }),
    boon('boon-of-irresistible-offense', 'Дар неодолимого натиска', 'Boon of Irresistible Offense', P, 211, {
        srd: true,
        mods: ['blunt', 'pierce', 'slash'].map((t) => ({ k: `ignore.res.${t}` })),
        acts: [{ id: 'boon-of-irresistible-offense-strike', n: 'Дар неодолимого натиска', cost: 'free', when: 'my-hit', face: 20, dmg: [{ d: 'score.$boon-of-irresistible-offense', t: 'weapon' }], note: 'на к20 атаки выпало 20: урон больше на значение характеристики, которую подняла черта' }],
        s: 'Оружие не замечает сопротивления, а выпавшая 20 добавляет урон силой всей характеристики.',
        f: '— Дробящий, колющий и рубящий урон, который вы наносите, не замечает сопротивления.\n— Когда на к20 броска атаки выпадает 20, вы можете нанести цели ещё урон: столько, каково значение характеристики, которую подняла эта черта. Вид урона тот же, что у атаки.',
    }, ['str', 'dex']),
    boon('boon-of-recovery', 'Дар восстановления', 'Boon of Recovery', P, 211, {
        res: [{ id: 'boon-of-recovery-dice', n: 'Кости восстановления', max: 10, on: 'long', die: 10 }],
        acts: [
            { id: 'boon-of-recovery-stand', n: 'Дар восстановления: устоять', cost: 'auto', when: 'zero', use: LONG, hook: 'relentless', heal: 'floor(hp.max / 2)', note: 'хиты упали бы до 0: остаётся 1, и сразу возвращается половина максимума' },
            { id: 'boon-of-recovery-heal', n: 'Дар восстановления: лечение', cost: 'bonus', tgt: { self: 'only' }, pay: [{ res: 'boon-of-recovery-dice', n: 'n', min: 1 }], heal: '(n)d10', note: 'тратите сколько угодно оставшихся к10 и восстанавливаете выпавшее' },
        ],
        s: 'Вместо падения встаёте с половиной хитов, и у вас запас из десяти к10 на лечение.',
        f: '— Когда хиты опустились бы до 0, у вас остаётся 1, и вы сразу восстанавливаете половину максимума хитов. Снова так можно после продолжительного отдыха.\n— У вас запас из десяти к10. Бонусным действием вы тратите из него сколько хотите костей, бросаете их и восстанавливаете выпавшее. Все потраченные кости возвращаются после продолжительного отдыха.',
    }),
    boon('boon-of-skill', 'Дар умелости', 'Boon of Skill', P, 211, {
        mods: Object.keys(SKILLS).map((k) => ({ k: `skill.prof.${k}` })),
        choose: [expertise('boon-of-skill-exp')],
        s: 'Вы владеете всеми навыками, и в одном у вас компетентность.',
        f: '— Вы владеете всеми навыками.\n— Выберите один навык, в котором у вас нет компетентности. Теперь она есть.',
    }),
    boon('boon-of-speed', 'Дар быстроты', 'Boon of Speed', P, 211, {
        mods: [{ k: 'speed.walk.add', v: 30 }],
        acts: [{ id: 'boon-of-speed-disengage', n: 'Отход', cost: 'bonus', tgt: { self: 'only' }, cure: ['grappled'], eff: { id: 'boon-of-speed-disengage', dur: 'special', end: 'turn-end' }, note: 'до конца хода ваше перемещение не провоцирует атак; если вас держали в захвате, вы свободны' }],
        s: 'Скорость +30 футов, а «Отход» бонусным действием вырывает вас из захвата.',
        f: '— Действие «Отход» вы можете совершать бонусным действием, и оно же освобождает вас из захвата.\n— Ваша скорость больше на 30 футов.',
    }),
    boon('boon-of-spell-recall', 'Дар памяти на заклинания', 'Boon of Spell Recall', P, 211, {
        srd: true,
        acts: [{ id: 'boon-of-spell-recall', cost: 'auto', when: 'cast', hook: 'slot-keep', roll: '1d4', note: 'заклинание ячейкой 1–4 круга: выпал круг ячейки — она не потрачена' }],
        s: 'Накладывая заклинание ячейкой до 4 круга, можете её сохранить: решает к4.',
        f: 'Накладывая заклинание ячейкой 1–4 круга, бросьте {d:dmg|1к4}. Выпало число, равное кругу ячейки: она не потрачена.',
    }, MENTAL, { cast: 'class' }),
    boon('boon-of-the-night-spirit', 'Дар ночного духа', 'Boon of the Night Spirit', P, 211, {
        srd: true,
        mods: SHADOW.map((t) => ({ k: `res.${t}`, if: 'light:dim|dark' })),
        acts: [{ id: 'boon-of-the-night-spirit-hide', n: 'Слиться с тенями', cost: 'bonus', if: 'light:dim|dark', tgt: { self: 'only' }, eff: { id: 'boon-of-the-night-spirit-hide', dur: 'special', end: 'acted-any', cond: ['invisible'] }, note: 'в тусклом свете или темноте: вы невидимы, пока не совершите действие, бонусное действие или реакцию' }],
        s: 'В тени становитесь невидимым и почти любой урон получаете вдвое меньше.',
        f: 'Пока вы в тусклом свете или темноте:\n— Бонусным действием вы становитесь невидимым. Невидимость кончается сразу после вашего действия, бонусного действия или реакции.\n— У вас сопротивление любому урону, кроме психического и излучения.',
    }),
    boon('boon-of-truesight', 'Дар истинного зрения', 'Boon of Truesight', P, 211, {
        srd: true,
        mods: [{ k: 'sense.truesight', v: 60 }],
        s: 'Видите истинную суть вещей на 60 футов: сквозь тьму, иллюзии и невидимость.',
        f: 'У вас истинное зрение на 60 футов.',
    }),
].map((f) => [f.id, f]));
