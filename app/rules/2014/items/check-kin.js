// Существа, которых вызывают вещи: настоящий призыв кнопкой вместо слов (последняя сверка, шаг 6, 2026-12-25).
//
// Раньше этих существ в приложении не было, и вещь только рассказывала, кто придёт. Теперь все они лежат в
// rules/2014/creatures/ (item-kin.js, outsiders.js, beasts-more.js), а этот слой даёт вещам `summon` и облики.
// Слой ложится последним, поверх прежних (index.js); поля записи — в начале check-dmg.js, помощники — check-kit.js.
//
// Врагов мастера вещи не призывают: ифрит, который напал из бутылки, тень, ставшая самостоятельной, и тарраск
// из зуба остаются словами.

import { ONE, layer } from './check-kit.js';

const { BOOK, put, act, add, fix } = layer('c');

/** Поправки вещей, которые вызывают существ. */
export const KIN = BOOK;

/** Вещь зовёт существо и держит его положенный срок. @param {string|string[]} creature @param {string} [dur] @param {any} [more] */
const call = (creature, dur, more = {}) => ({ summon: { creature, turn: 'own-init', ...more }, ...(dur ? { eff: { dur } } : {}) });

// ——— рога Валгаллы: сколько духов, решает бросок ———
const FOES = 'иначе они нападут на вас, и вести их будет мастер';
for (const [id, dice, who, need] of /** @type {[string, string, string, string][]} */ ([
  ['horn-of-valhalla-silver', '2к4 + 2', 'духов-берсерков', ''],
  ['horn-of-valhalla-brass', '3к4 + 3', 'духов-берсерков', 'всем простым оружием'],
  ['horn-of-valhalla-bronze', '4к4 + 4', 'духов-берсерков', 'всеми средними доспехами'],
  ['horn-of-valhalla-iron', '5к4 + 5', 'духов-берсерков', 'всем воинским оружием'],
  ['horn-of-the-endless-maze', '3к4 + 3', 'духов-минотавров (числа берсерков)', 'всем простым оружием'],
])) {
  fix(id, 'm1', {
    ...call('berserker', '1 h', { n: 'roll' }),
    note: `${dice} ${who} в 60 футах на час или до 0 хитов: дружелюбны к вам и спутникам, слушаются. ${need ? `Нужно владение ${need}, ${FOES}. ` : ''}Снова через 7 дней`,
  });
}

put('horn-of-the-endless-maze', { when: 'held' });

// ——— рунные ключи гильдий ———
/** @param {string} id @param {string} creature @param {string} who кем становится @param {string} dur @param {string} [more] */
const keyrune = (id, creature, who, dur, more = '') => fix(id, 'b1', {
  ...call(creature, dur),
  note: `скажите слово и поставьте ключ на землю в свободное место в 5 футах: он становится ${who}. ${more}Дружелюбен к вам, спутникам и членам гильдии, которые вам не враждебны; понимает ваши языки и слушается слов, без приказов уклоняется и избегает опасности. Мало места — не превращается. Вернуть раньше: действием сказать слово, касаясь; при 0 хитов возвращается сам. Снова не раньше чем через 36 часов`,
});
keyrune('rakdos-keyrune', 'cackler', 'хохотуном на срок до часа', '1 h');
keyrune('simic-keyrune', 'krasis-1', 'кразой первой категории с «Хваталкой» и «Устойчивыми ногами» на срок до 5 часов', '5 h');
keyrune('izzet-keyrune', 'galvanice-weird', 'гальваноледяным вихревиком на срок до 3 часов', '3 h', 'Он телохранитель, носильщик или подопытный. ');
keyrune('dimir-keyrune', 'intellect-devourer', 'пожирателем интеллекта на срок до 24 часов', '24 h', 'У него одно поручение: обычно занять чьё-то тело и выдать себя за него или выведать тайны; выполнив его, он возвращается в ключ. ');
keyrune('boros-keyrune', 'veteran', 'ветераном (человеком) на срок до 8 часов', '8 h', 'Он сражается за вас и охотно даёт советы; вблизи видно, что он искусственный. ');
keyrune('orzhov-keyrune', 'winged-thrull', 'крылатым труллом на срок до 2 часов', '2 h', 'Если вы не из семьи олигархов, он служит неохотно и передразнивает вас. ');

// ——— джинн, ифрит, фляга ———
fix('ring-of-djinni-summoning', 'l1', {
  range: 120, summon: { creature: 'djinni', turn: 'own-init' }, eff: { dur: '1 h', conc: true },
  note: 'по слову в свободном месте в 120 футах появляется джинн: дружелюбен к вам и спутникам, слушается приказов на любом языке, без приказов только защищается. Держится, пока вы держите концентрацию, до часа, или пока у него есть хиты. Снова не раньше чем через 24 часа; погиб джинн — кольцо теряет магию',
});
add('efreeti-bottle', 'Ифрит служит вам', 'free', 'при открытии выпало 11–90 (служит час) или 91–100 (исполняет желания и тоже уходит не позже чем через час): ифрит появляется в 30 футах и делает, что вы велите', { range: 30, ...call('efreeti', '1 h') });
/** Кто сидит во фляге: таблица книги; элементаль, прыгун и суккуб в ней «любые». */
const FLASK = [
  'arcanaloth', 'cambion', 'dao', 'barlgura', 'shadow-demon', 'vrock', 'chasme', 'hezrou', 'glabrezu', 'yochlol', 'nalfeshnee', 'marilith', 'balor', 'goristro',
  'deva', 'horned-devil', 'erinyes', 'ice-devil', 'pit-fiend', 'imp', 'spined-devil', 'bearded-devil', 'barbed-devil', 'chain-devil', 'bone-devil',
  'djinni', 'efreeti', 'air-elemental', 'earth-elemental', 'fire-elemental', 'water-elemental', 'githyanki-knight', 'githzerai-zerth', 'invisible-stalker', 'marid',
  'mezzoloth', 'night-hag', 'nycaloth', 'planetar', 'salamander', 'red-slaad', 'blue-slaad', 'green-slaad', 'gray-slaad', 'death-slaad', 'solar', 'succubus', 'incubus', 'ultroloth', 'xorn',
];
fix('iron-flask', 'k1', {
  ...call(FLASK, '1 h'),
  note: 'вынимаете пробку: пленник появляется, час дружелюбен к вам и спутникам и слушается; без приказов или на смертельный приказ только защищается. Потом ведёт себя по своему нраву. Кто сидит в найденной фляге, говорит мастер: выберите его из списка. Поймали кого-то другого — его числа у мастера',
});

// ——— статуэтки и другие вещи, которые становятся существом ———
fix('figurine-of-wondrous-power-ebony-fly', 'b1', {
  ...call('giant-fly', '12 h'),
  note: 'скажите слово и бросьте статуэтку в точку на земле в 60 футах: она становится гигантской мухой на срок до 12 часов, на ней можно ехать. Слушается ваших слов; без приказов только защищается. Нет места — не превращается. Вернуть раньше: действием сказать слово, касаясь; при 0 хитов возвращается сама. Снова не раньше чем через 2 дня',
});
fix('figurine-of-wondrous-power-obsidian-steed', 'b1', call('nightmare', '24 h'));
fix('prehistoric-figurine-of-wondrous-power-jasper-tyrannosaurus-rex', 'b1', { range: 60, ...call('tyrannosaurus-rex', '1 h') });
fix('gold-canary-figurine-of-wondrous-power', 'b1', call('giant-canary', '8 h'));
fix('gold-canary-figurine-of-wondrous-power', 'b2', call('adult-gold-dragon', '1 h'));
fix('infernal-tack', 'b1', call('nightmare', '24 h', { turn: 'my-turn' }));
fix('quaals-feather-token-bird', 'use', { ...call('roc', undefined, { turn: 'my-turn' }), note: 'огромная птица с числами рух: слушается простых команд, но не атакует. Несёт до 500 фунтов на полной скорости (16 миль в час, до 144 миль в день, каждые 3 часа час отдыха) или до 1000 фунтов на половине. Через день пути или на 0 хитов исчезает; отпустить её можно действием' });
fix('knight-card', 'b1', call('deck-defender', '1 min'));
fix('plate-of-knights-fellowship', 'b1', { range: 30, ...call('knight', '1 min', { turn: 'after-me' }) });
fix('orc-stone', 'l1', { range: 30, ...call('orc-war-chief', '10 min') });
fix('pipes-of-the-sewers', 'p1', {
  ...call('swarm-of-rats', undefined, { n: 'n' }),
  note: 'играя действием: за каждый заряд идёт один рой крыс, если в полумиле хватает крыс (решает мастер). Сами по себе рои вам не подчиняются: сначала увлеките каждый',
});
fix('iggwilvs-cauldron', 'v3', call('swarm-of-bats', '1 min', { turn: 'after-me' }));
fix('ring-of-winter', 'v2', {
  summon: { from: { type: 'beast', cr: 2 }, turn: 'own-init', keep: true },
  note: 'лёд принимает вид зверя с показателем опасности до 2: те же числа, но уязвимо к огню и невосприимчиво к холоду и яду (учтите это сами). Слушается вас; тает, когда хиты упали до 0',
});

// ——— големы, стражи и машины: служат, пока целы ———
for (const [kind, who, days, gp] of /** @type {[string, string, string, string][]} */ ([
  ['clay', 'глиняный голем', '30 дней', '65 000'], ['flesh', 'голем из плоти', '60 дней', '50 000'], ['iron', 'железный голем', '120 дней', '100 000'], ['stone', 'каменный голем', '90 дней', '80 000'],
])) {
  put(`manual-of-${kind}-golems`, { when: 'carried', acts: [act(`manual-of-${kind}-golems`, 'Оживить голема', 'special', `${days} работы без перерывов и материалы на ${gp} зм; потом книга сгорает, а её пеплом посыпают тело: просыпается ${who}. Он под вашей властью, понимает и выполняет сказанное`, { pay: ONE, ...call(`${kind}-golem`, undefined, { keep: true }) })] });
}
fix('nether-scroll-of-azumar', 'a1', { summon: { creature: 'stone-golem', turn: 'own-init' }, note: 'после 30 дней изучения и успешной проверки Интеллекта (Магия) Сл 25; провал — 16к10 урона психической энергией. Свиток не тратится; в 60 футах от вас появляется каменный голем-союзник. Погибнете вы — он рассыплется' });
for (const id of ['shield-guardian-amulet', 'masters-amulet']) {
  put(id, { when: 'worn' });
  add(id, 'Позвать щита-стража', 'special', 'страж, связанный с этим амулетом, рядом: поставьте его к призванным. Охраняет носителя амулета и нападает, на кого велите; пока вы в 60 футах друг от друга, половина вашего урона достаётся ему. Где он сейчас и цел ли, говорит мастер', call('shield-guardian'));
}
add('mighty-servant-of-leuk-o', 'Сесть за рычаги', 'special', 'через люк на спине, 10 футов перемещения: внутри вы за полным укрытием. Машина ходит в ваш ход, её действия стоят вашего действия. Внутри нет ни одного настроенного — это просто предмет', { summon: { creature: 'mighty-servant', turn: 'my-turn', order: 'action' } });
add('stonkys-ring', 'Позвать механизм', 'special', 'механизмы, созданные прежним хозяином кольца, слушаются вас, если вы не дальше 30 футов. Сколько их рядом, говорит мастер: нажмите за каждого', call('skitterwidget', undefined, { keep: true }));
put('pot-of-awakening', { when: 'carried', acts: [act('pot-of-awakening', 'Куст проснулся', 'special', 'обычный куст рос в горшке 30 дней: он просыпается, корни разбивают горшок. Дружелюбен к вам, без приказов ничего не делает', { pay: ONE, ...call('awakened-shrub', undefined, { keep: true }) })] });

// ——— тень эльфа лунного клинка ———
fix('moonblade', 'k8', {
  range: 120, summon: { creature: 'shadow', turn: 'my-turn' },
  note: 'в 120 футах появляется тень эльфа, если её ещё нет: числа тени, но она нейтральна, её не изгнать и новых теней она не создаёт. Ходит и бьёт по вашему слову, пока у неё есть хиты; отпустить — действием. Если такая руна на вашем клинке есть: какие есть, говорит мастер',
});

// ——— зубы Дальвер-Нара: посеянный зуб зовёт союзников ———
add('teeth-of-dahlver-nar', 'Посеять зуб', 'free', 'положите вытянутый зуб на землю рядом (или бросьте в большую воду в 10 футах): появляются союзники на 10 минут, говорят на ваших языках. Выберите, кто на зубе; если их там несколько видов, нажмите за каждый. Тарраск (18) вам не подчиняется, его ведёт мастер', {
  summon: {
    by: [
      { creature: 'cat', n: 9 }, { creature: 'commoner', n: 1 }, { creature: 'goblin', n: 10 }, { creature: 'goblin-boss', n: 1 }, { creature: 'green-hag', n: 3 },
      { creature: 'lizard-queen', n: 1 }, { creature: 'lizardfolk', n: 4 }, { creature: 'incubus', n: 2 }, { creature: 'unicorn', n: 1 }, { creature: 'mind-flayer', n: 2 },
      { creature: 'giant-toad', n: 4 }, { creature: 'giant-octopus', n: 1 }, { creature: 'mage', n: 1 }, { creature: 'specter', n: 1 }, { creature: 'vampire', n: 1 },
      { creature: 'beholder', n: 1 }, { creature: 'oni', n: 3 }, { creature: 'adult-red-dracolich', n: 1 }, { creature: ['dao', 'djinni', 'efreeti', 'marid'], n: 1 },
      { creature: 'pit-fiend', n: 1 }, { creature: 'ancient-blue-dragon', n: 1 }, { creature: 'ancient-red-dragon', n: 1 }, { creature: 'priest', n: 1 },
    ],
    turn: 'own-init', keep: true,
  },
  eff: { dur: '10 min' },
});

// ——— облики ———
fix('hell-hound-cloak', 'v1', {
  eff: undefined, form: { kind: 'poly', from: { type: 'fiend', only: ['hell-hound'] }, cr: 3, hours: 1 },
  note: 'час вы адский пёс, как от «Превращения»: числа и ум пса, вещи сливаются с телом. Вернуться можно бонусным действием. С шестого раза — спасбросок Харизмы Сл 15, иначе сами вернуться не сможете',
});
put('hide-of-the-feral-guardian-exalted', { acts: [{
  id: 'hide-of-the-feral-guardian-exalted-wolf', n: 'Облик волка-стража', cost: 'action', spell: 'polymorph', pay: [{ res: 'hide-of-the-feral-guardian-exalted-cast-polymorph' }],
  formKind: 'shapes', tgt: { self: 'only' }, set: { creature: 'guardian-wolf' }, note: 'вместо совы, та же попытка до рассвета; Интеллект, Мудрость и Харизма остаются вашими',
}] });
fix('polymorph-blade', 'k3', { note: 'проклятие меча, на час: выберите облик, который выпал' });
