// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/cleric/domains-phb.js
import { CLERIC, domainSpells, divineStrike, potentSpellcasting } from './parts.js';
import { CHANNEL } from './class.js';
import { PROF_WAYS } from '../parts.js';
import { SKILLS } from '../../../../engine/format/dict.js';
const WIS_USES = { n: 'max(1, mod.wis)', on: 'long' };
const HEAVY = [{ k: 'prof.armor.heavy' }];
export const knowledgeDomain = {
    id: 'knowledge-domain', n: 'Домен Знаний', en: 'Knowledge Domain', book: 'phb', page: 59, cls: CLERIC,
    levels: { 1: ['knowledge-spells', 'blessings-of-knowledge'], 2: ['knowledge-of-the-ages'], 6: ['read-thoughts'], 8: ['knowledge-potent'], 17: ['visions-of-the-past'] },
    feats: [
        { id: 'knowledge-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['command', 'identify'], ['augury', 'suggestion'], ['nondetection', 'speak-with-dead'], ['arcane-eye', 'confusion'], ['legend-lore', 'scrying']]) },
        {
            id: 'blessings-of-knowledge', n: 'Благословения знаний', en: 'Blessings of Knowledge',
            choose: [
                { id: 'knowledge-langs', n: 'Два языка', from: { langs: 'any' }, count: 2 },
                {
                    id: 'knowledge-skills', n: 'Два навыка', count: 2,
                    from: { opts: ['arcana', 'history', 'nature', 'religion'].map((s) => ({ id: `knowledge-${s}`, n: SKILLS[s].n, mods: [{ k: `skill.prof.${s}` }, { k: `skill.exp.${s}` }] })) },
                },
            ],
        },
        {
            id: 'knowledge-of-the-ages', n: 'Божественный канал: Знание веков', en: 'Channel Divinity: Knowledge of the Ages',
            acts: [{ id: 'knowledge-of-the-ages', n: 'Знание веков', cost: 'action', pay: CHANNEL, eff: { dur: '10 min', ask: 'каким навыком или инструментом овладеть?', pick: PROF_WAYS }, note: 'владение выбранным навыком или инструментом на 10 минут' }],
        },
        {
            id: 'read-thoughts', n: 'Божественный канал: Чтение мыслей', en: 'Channel Divinity: Read Thoughts',
            acts: [{ id: 'read-thoughts', n: 'Чтение мыслей', cost: 'action', pay: CHANNEL, range: 60, tgt: { n: 1 }, save: { ab: 'wis' }, sameFoe: 'save', eff: { dur: '1 min', foe: {} }, note: 'пока действует — действием закончить и наложить «Внушение» без ячейки, цель проваливает спасбросок сама; устояла — на неё нельзя до продолжительного отдыха' }],
            spells: [{ id: 'suggestion', how: 'innate', cls: CLERIC, if: 'act:read-thoughts', ends: 'read-thoughts' }],
        },
        potentSpellcasting('knowledge'),
        {
            id: 'visions-of-the-past', n: 'Видения прошлого', en: 'Visions of the Past',
            acts: [{ id: 'visions-of-the-past', n: 'Видения прошлого', cost: '1 min', use: { n: 1, on: 'short' }, eff: { dur: 'special', conc: true }, note: 'концентрация не дольше минут, чем ваша Мудрость; предмет: прежние владельцы за дни, равные Мудрости; место (куб до 50 футов): по событию в минуту за те же дни' }],
        },
    ],
};
export const lifeDomain = {
    id: 'life-domain', n: 'Домен Жизни', en: 'Life Domain', book: 'phb', page: 60, srd: true, cls: CLERIC,
    levels: { 1: ['life-spells', 'life-bonus-proficiency', 'disciple-of-life'], 2: ['preserve-life'], 6: ['blessed-healer'], 8: ['life-strike'], 17: ['supreme-healing'] },
    feats: [
        { id: 'life-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['bless', 'cure-wounds'], ['lesser-restoration', 'spiritual-weapon'], ['beacon-of-hope', 'revivify'], ['death-ward', 'guardian-of-faith'], ['mass-cure-wounds', 'raise-dead']]) },
        { id: 'life-bonus-proficiency', n: 'Дополнительное владение', en: 'Bonus Proficiency', mods: HEAVY },
        { id: 'disciple-of-life', n: 'Ученик жизни', en: 'Disciple of Life', mods: [{ k: 'heal.spell', v: '2 + slot', if: 'lvl:1' }] },
        {
            id: 'preserve-life', n: 'Божественный канал: Сохранение жизни', en: 'Channel Divinity: Preserve Life',
            acts: [{ id: 'preserve-life', n: 'Сохранение жизни', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, tgt: { self: true, many: true, share: true }, heal: '5 * clvl', healHalf: true, note: 'хиты делятся между существами по выбору; поднимает только до половины максимума хитов; не на нежить и конструктов' }],
        },
        { id: 'blessed-healer', n: 'Благословенный целитель', en: 'Blessed Healer', mods: [{ k: 'heal.back', v: '2 + slot', if: 'lvl:1' }] },
        divineStrike('life', 'rad'),
        { id: 'supreme-healing', n: 'Высшее исцеление', en: 'Supreme Healing', mods: [{ k: 'heal.max' }] },
    ],
};
export const lightDomain = {
    id: 'light-domain', n: 'Домен Света', en: 'Light Domain', book: 'phb', page: 60, cls: CLERIC,
    levels: { 1: ['light-spells', 'light-bonus-cantrip', 'warding-flare'], 2: ['radiance-of-the-dawn'], 6: ['improved-flare'], 8: ['light-potent'], 17: ['corona-of-light'] },
    feats: [
        { id: 'light-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['burning-hands', 'faerie-fire'], ['flaming-sphere', 'scorching-ray'], ['daylight', 'fireball'], ['guardian-of-faith', 'wall-of-fire'], ['flame-strike', 'scrying']]) },
        { id: 'light-bonus-cantrip', n: 'Дополнительный заговор', en: 'Bonus Cantrip', spells: [{ id: 'light', how: 'known', cls: CLERIC }] },
        {
            id: 'warding-flare', n: 'Защитная вспышка', en: 'Warding Flare',
            acts: [{ id: 'warding-flare', n: 'Защитная вспышка', cost: 'reaction', when: 'attacked', use: WIS_USES, range: 30, note: 'помеха нападающему; кого нельзя ослепить — не действует' }],
        },
        {
            id: 'radiance-of-the-dawn', n: 'Божественный канал: Сияние рассвета', en: 'Channel Divinity: Radiance of the Dawn',
            acts: [{ id: 'radiance-of-the-dawn', n: 'Сияние рассвета', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'con', half: true }, dmg: [{ d: '2d10 + clvl', t: 'rad' }], note: 'рассеивает магическую тьму в 30 футах; существа за полным укрытием от вас не затронуты' }],
        },
        {
            id: 'improved-flare', n: 'Улучшенная вспышка', en: 'Improved Flare', lifts: ['warding-flare'],
            acts: [{ id: 'improved-flare', n: 'Защитная вспышка за другого', cost: 'reaction', when: 'ally-attacked', pay: [{ res: 'warding-flare' }], range: 30, note: 'атакуют другое существо; тратит использование Защитной вспышки' }],
        },
        potentSpellcasting('light'),
        {
            id: 'corona-of-light', n: 'Венец света', en: 'Corona of Light',
            acts: [{ id: 'corona-of-light', n: 'Венец света', cost: 'action', eff: { dur: '1 min', quit: 'action', caster: true, mods: [{ k: 'say.save', v: 'враги в вашем ярком свете бросают его с помехой, скажите мастеру', if: 'has:save & type:fire|rad' }] }, area: { shape: 'emanation', size: 60 }, note: 'враги в ярком свете — помеха на спасброски от заклинаний с огнём или излучением; закончить раньше — действием' }],
        },
    ],
};
export const natureDomain = {
    id: 'nature-domain', n: 'Домен Природы', en: 'Nature Domain', book: 'phb', page: 61, cls: CLERIC,
    levels: { 1: ['nature-spells', 'acolyte-of-nature', 'nature-bonus-proficiency'], 2: ['charm-animals-and-plants'], 6: ['dampen-elements'], 8: ['nature-strike'], 17: ['master-of-nature'] },
    feats: [
        { id: 'nature-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['animal-friendship', 'speak-with-animals'], ['barkskin', 'spike-growth'], ['plant-growth', 'wind-wall'], ['dominate-beast', 'grasping-vine'], ['insect-plague', 'tree-stride']]) },
        {
            id: 'acolyte-of-nature', n: 'Послушник природы', en: 'Acolyte of Nature',
            choose: [
                { id: 'nature-cantrip', n: 'Заговор друида', from: { spells: { lists: ['druid'], lvl: [0] } }, count: 1 },
                { id: 'nature-skill', n: 'Навык', from: { skills: ['animals', 'nature', 'survival'] }, count: 1 },
            ],
        },
        { id: 'nature-bonus-proficiency', n: 'Дополнительное владение', en: 'Bonus Proficiency', mods: HEAVY },
        {
            id: 'charm-animals-and-plants', n: 'Божественный канал: Очарование животных и растений', en: 'Channel Divinity: Charm Animals and Plants',
            acts: [{ id: 'charm-animals-and-plants', n: 'Очарование животных и растений', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, cond: [{ id: 'charmed', dur: '1 min' }], note: 'только звери и растения; дружелюбны к вам и указанным вами существам; кончается от урона' }],
        },
        {
            id: 'dampen-elements', n: 'Ослабление стихий', en: 'Dampen Elements',
            acts: [{ id: 'dampen-elements', n: 'Ослабление стихий', cost: 'reaction', when: ['damage-elemental', 'ally-damage'], range: 30, if: 'type:acid|cold|fire|elec|snd', hook: 'res-dmg', note: 'сопротивление этому урону кислотой, холодом, огнём, электричеством или звуком' }],
        },
        divineStrike('nature', ['cold', 'fire', 'elec']),
        {
            id: 'master-of-nature', n: 'Повелитель природы', en: 'Master of Nature', lifts: ['charm-animals-and-plants'],
            acts: [{ id: 'master-of-nature', n: 'Приказ очарованным', cost: 'bonus', note: 'существа, очарованные Очарованием животных и растений' }],
        },
    ],
};
export const tempestDomain = {
    id: 'tempest-domain', n: 'Домен Бури', en: 'Tempest Domain', book: 'phb', page: 62, cls: CLERIC,
    levels: { 1: ['tempest-spells', 'tempest-bonus-proficiencies', 'wrath-of-the-storm'], 2: ['destructive-wrath'], 6: ['thunderbolt-strike'], 8: ['tempest-strike'], 17: ['stormborn'] },
    feats: [
        { id: 'tempest-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['fog-cloud', 'thunderwave'], ['gust-of-wind', 'shatter'], ['call-lightning', 'sleet-storm'], ['control-water', 'ice-storm'], ['destructive-wave', 'insect-plague']]) },
        { id: 'tempest-bonus-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.weapon.martial' }, ...HEAVY] },
        {
            id: 'wrath-of-the-storm', n: 'Гнев бури', en: 'Wrath of the Storm',
            acts: [{ id: 'wrath-of-the-storm', n: 'Гнев бури', cost: 'reaction', when: 'hit', use: WIS_USES, range: 5, save: { ab: 'dex', half: true }, dmg: [{ d: '2d8', t: ['elec', 'snd'] }], note: 'нападающий в 5 футах, которого вы видите' }],
        },
        {
            id: 'destructive-wrath', n: 'Божественный канал: Разрушительный гнев', en: 'Channel Divinity: Destructive Wrath',
            acts: [{ id: 'destructive-wrath', n: 'Разрушительный гнев', cost: 'free', when: 'my-dmg', if: 'type:elec|snd', pay: CHANNEL, hook: 'max-roll', note: 'урон электричеством или звуком по максимуму, без броска' }],
        },
        { id: 'thunderbolt-strike', n: 'Громовой удар', en: 'Thunderbolt Strike', mods: [{ k: 'say.dmg', v: 'цель Большого размера или меньше можно оттолкнуть на 10 футов от себя', if: 'type:elec' }], note: 'урон электричеством по Большому или меньшему существу — можно оттолкнуть на 10 футов от себя' },
        divineStrike('tempest', 'snd'),
        { id: 'stormborn', n: 'Рождённый бурей', en: 'Stormborn', mods: [{ k: 'speed.fly', v: 'speed.walk', if: 'terrain:outdoors' }] },
    ],
};
export const trickeryDomain = {
    id: 'trickery-domain', n: 'Домен Обмана', en: 'Trickery Domain', book: 'phb', page: 62, cls: CLERIC,
    levels: { 1: ['trickery-spells', 'blessing-of-the-trickster'], 2: ['invoke-duplicity'], 6: ['cloak-of-shadows'], 8: ['trickery-strike'], 17: ['improved-duplicity'] },
    feats: [
        { id: 'trickery-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['charm-person', 'disguise-self'], ['mirror-image', 'pass-without-trace'], ['blink', 'dispel-magic'], ['dimension-door', 'polymorph'], ['dominate-person', 'modify-memory']]) },
        {
            id: 'blessing-of-the-trickster', n: 'Благословение обманщика', en: 'Blessing of the Trickster',
            acts: [{ id: 'blessing-of-the-trickster', n: 'Благословение обманщика', cost: 'action', range: 'touch', tgt: { n: 1 }, eff: { dur: '1 h' }, note: 'не на себя; преимущество на проверки Ловкости (Скрытность)' }],
        },
        {
            id: 'invoke-duplicity', n: 'Божественный канал: Призыв двойника', en: 'Channel Divinity: Invoke Duplicity',
            acts: [{ id: 'invoke-duplicity', n: 'Призыв двойника', cost: 'action', pay: CHANNEL, range: 30, eff: { dur: '1 min', conc: true, caster: true, mods: [{ k: 'adv.attack', if: 'target:near-duplicate' }], acts: [{ id: 'duplicity-move', n: 'Сдвинуть двойника', cost: 'bonus', range: 120, note: 'на 30 футов в место, которое вы видите, не дальше 120 футов от вас; с 17 уровня — любых из четырёх двойников' }] }, note: 'двойник двигается бонусным действием на 30 футов; заклинания — из его места; вы и он в 5 футах от существа — преимущество на атаки по нему' }],
        },
        {
            id: 'cloak-of-shadows', n: 'Божественный канал: Плащ теней', en: 'Channel Divinity: Cloak of Shadows',
            acts: [{ id: 'cloak-of-shadows', n: 'Плащ теней', cost: 'action', pay: CHANNEL, tgt: { self: 'only' }, eff: { dur: 'next-turn-end', cond: ['invisible'], end: ['attack', 'cast'] }, note: 'вы невидимы; атака или заклинание делают видимым' }],
        },
        divineStrike('trickery', 'poi'),
        { id: 'improved-duplicity', n: 'Улучшенный двойник', en: 'Improved Duplicity', lifts: ['invoke-duplicity'], note: 'Призыв двойника создаёт до четырёх двойников; бонусным действием двигать любых на 30 футов, не дальше 120 футов' },
    ],
};
export const warDomain = {
    id: 'war-domain', n: 'Домен Войны', en: 'War Domain', book: 'phb', page: 63, cls: CLERIC,
    levels: { 1: ['war-spells', 'war-bonus-proficiencies', 'war-priest'], 2: ['guided-strike'], 6: ['war-gods-blessing'], 8: ['war-strike'], 17: ['avatar-of-battle'] },
    feats: [
        { id: 'war-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['divine-favor', 'shield-of-faith'], ['magic-weapon', 'spiritual-weapon'], ['crusaders-mantle', 'spirit-guardians'], ['freedom-of-movement', 'stoneskin'], ['flame-strike', 'hold-monster']]) },
        { id: 'war-bonus-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.weapon.martial' }, ...HEAVY] },
        {
            id: 'war-priest', n: 'Боевой священник', en: 'War Priest',
            acts: [{ id: 'war-priest', n: 'Боевой священник', cost: 'bonus', if: 'turn:own', afterAct: 'attack', use: WIS_USES, grant: { n: 1, only: 'weapon' }, note: 'одна атака оружием, если в этот ход было действие Атака' }],
        },
        {
            id: 'guided-strike', n: 'Божественный канал: Направленный удар', en: 'Channel Divinity: Guided Strike',
            acts: [{ id: 'guided-strike', n: 'Направленный удар', cost: 'free', when: ['attack', 'miss'], pay: CHANNEL, roll: '10', hook: 'add-to-roll', note: '+10 к своему броску атаки, после броска, пока не ясен итог' }],
        },
        {
            id: 'war-gods-blessing', n: 'Божественный канал: Благословение бога войны', en: "Channel Divinity: War God's Blessing",
            acts: [{ id: 'war-gods-blessing', n: 'Благословение бога войны', cost: 'reaction', when: 'other-roll', range: 30, kinds: ['attack'], pay: CHANNEL, roll: '10', hook: 'add-to-roll', note: 'только к броску атаки; после броска, пока не ясен итог' }],
        },
        divineStrike('war', 'weapon', 'раз в свой ход, при попадании атакой оружием; вид урона — как у оружия'),
        { id: 'avatar-of-battle', n: 'Аватар битвы', en: 'Avatar of Battle', mods: ['blunt', 'pierce', 'slash'].map((t) => ({ k: `res.${t}`, if: 'vs:nonmagical' })) },
    ],
};
export const domainsPhb = [knowledgeDomain, lifeDomain, lightDomain, natureDomain, tempestDomain, trickeryDomain, warDomain];
