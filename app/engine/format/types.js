// Типы формата (только описания для проверки типов, кода здесь нет).
// Подробное объяснение каждого поля с примерами: engine/format/README.md.
// Слова в полях берутся из словарей dict.js; проверка check.js не пропустит лишнее поле или незнакомое слово.

export {};

/**
 * @typedef {string} Id        латиница через дефис: 'fire-bolt', 'sorcery-points'
 * @typedef {string} Formula   формула (formula.js): '1d10 + clvl', 'max(1, mod.cha)', '(slot+5)d6'
 * @typedef {number|Formula} Num
 * @typedef {string} Dur       'inst' | '1 round' | '1 min' | '10 min' | '1 h' | '8 h' | '7 d' | 'disp' | 'special' | 'upto 1 min'
 * @typedef {string} Time      'action' | 'bonus' | 'reaction' | 'free' | 'auto' | 'special' | '1 min' | '10 min' | '1 h' | '8 h'
 * @typedef {string} Recharge  'short' | 'long' | 'dawn' | 'dusk' | 'turn' | 'round' | 'init' | 'never' | имя из TRIGGERS
 * @typedef {number|string} Range  футы числом; 'self' | 'touch' | 'sight' | 'unlimited' | 'special' | '1 mi'
 * @typedef {string} If        условие: 'armor:none & !shield', 'type:fire', 'vs:charmed' (dict.IF)
 */

/**
 * Общие поля любой записи правил.
 * @typedef {Object} Base
 * @property {Id} id
 * @property {string} n          имя по-русски
 * @property {string} [en]       имя в английском оригинале (для сверки и перевода SRD)
 * @property {string} [book]     книга (dict.BOOKS); внутри класса можно не писать — берётся книга класса
 * @property {number} [page]
 * @property {boolean} [srd]     есть в открытых правилах SRD 5.1
 * @property {string} [opt]      действует только при включённом необязательном правиле (dict.OPTIONAL)
 * @property {string[]} [tags]   слова из dict.TAGS
 * @property {string} [fx]       id авторского эффекта (этап G); пока нет — общий ответ панели
 * @property {string} [note]     заметка для разработчика
 * @property {string} [year]     год издания, если запись не из основы стола (ставит сборщик rules/table.js)
 * @property {'new'|'all'} [off]  решение стола «не берём» (ставит сборщик): 'new' — новым не предлагать, взятое остаётся; 'all' — умения у героя нет
 * @property {{s: string, f?: string, g?: string, up?: string, hit?: string, fail?: string, ok?: string}} [text]  свои слова записи: строка на карточке, описание, два слова на плитку; у заклинания ещё «кругом выше» и что сказать после броска. У записей 2014 года они лежат в texts/ru по id
 * @property {string} [archive]  запись в архиве, здесь причина («черновик Unearthed Arcana»): новым героям и в поиске
 *   не предлагается, у готового героя работает как прежде; вернуть — убрать поле (Алексей 2026-12-25: «неофициальное в архив»)
 */

/**
 * Изменение цифры («свойство» в плане). Ключ из dict.MODS.
 * @typedef {Object} Mod
 * @property {string} k          'ac', 'save.dex', 'res.fire', 'skill.prof.arcana', 'x.wild_cr' …
 * @property {Num|string|boolean} [v]  величина; у флага можно не писать
 * @property {If} [if]
 * @property {number} [at]       с какого уровня владельца (класса для умения класса, персонажа для расы)
 * @property {'cast'|'turn'|'attack'|'round'} [once]  не чаще раза за …; 'attack' у эффекта — до следующей атаки (Точное прицеливание)
 * @property {string|string[]} [t]  у лишней кости урона (dmg.dice.*): её вид урона; не задан — как у самого броска;
 *                              список — выбирают при накладывании (Стихийное оружие: cast {opts.type}) (тред Б4)
 */

/**
 * Цена: что тратится. Ровно одно из res, slot, hp, hd, charges, item.
 * @typedef {Object} Cost
 * @property {Id|Id[]} [res]     ресурс (Resource.id или id умения с собственными использованиями); списком — один из этих запасов (opts.pool), его кость — переменная die
 * @property {number|'any'} [slot] ячейка не ниже этого круга
 * @property {Num} [hp]
 * @property {number} [hd]       кости хитов
 * @property {Num} [charges]     заряды вещи
 * @property {Num} [item]        сколько штук самой вещи расходуется (зелье выпито, свиток прочитан, стрела выпущена); не осталось — вещи нет
 * @property {number} [gp]       золото из кошелька: материалы расходуются (Жестянщик, доза яда)
 * @property {Num} [n]           сколько (по умолчанию 1); 'n' — сколько решит игрок
 * @property {number} [min]
 * @property {number} [max]
 * @property {true} [own]        у ячейки: только обычная, ячейкой договора платить нельзя («ячейка следопыта»)
 * @property {true} [soft]       засчитать, если ещё есть; уже потрачено — не отказ (кость Предпочтительного противника)
 * @property {Id} [also]        сначала платить из этого запаса, если он есть, остальное из res («Адепт метамагии»: свои 2 единицы)
 * @property {true} [keep]       запас должен быть, но не тратится
 * @property {true} [gain]       только у зарядов: вещь их не тратит, а получает (посох магов поглотил заклинание)
 * @property {number} [step]     тратится порциями по столько («Наложение рук»: по 5 на болезнь или яд)
 * @property {number} [at]        с какого уровня владельца эта цена доступна («Псионическое чародейство» с 6)
 */

/**
 * Ресурс: счётчик использований. В герое хранится только потраченное (state.res).
 * @typedef {Object} Resource
 * @property {Id} id
 * @property {string} n
 * @property {Num} max
 * @property {Recharge|Recharge[]} on   когда возвращается целиком
 * @property {Num} [die]        размер кости ресурса (кости превосходства: 8)
 * @property {Num} [roll]       по `on` возвращается не всё, а столько, сколько выпало (заряды вещей: '1d6' на рассвете)
 * @property {true} [gain]      запас копят: сначала пуст, прибавляет hook 'regain-one'; условие have:<id> — есть хоть один
 * @property {true} [share]     общий запас нескольких классов (Божественный канал жреца и паладина): у всех share,
 *                              запас один, max — наибольший из них (использований от второго класса не прибавляется)
 */

/**
 * Длящийся эффект: пока идёт, лежит в state.act и действуют его изменения.
 * @typedef {Object} Effect
 * @property {Id} [id]
 * @property {Dur} [dur]
 * @property {string} [rolled]  длительность бросается: '1d4 h' — столько часов (Зелье увеличения); dur тогда не пишется
 * @property {boolean} [conc]
 * @property {string|string[]} [end]  когда кончается раньше (TRIGGERS)
 * @property {Mod[]} [mods]
 * @property {Act[]} [acts]      что можно делать, пока эффект идёт
 * @property {string[]} [cond]   состояния на себе, пока идёт (невидимость)
 * @property {string[]} [tags]
 * @property {Alter[]} [alter]   как меняются заклинания героя, пока идёт (с end 'cast-dmg'/'cast-save' — только следующее подходящее)
 * @property {{heal?:Num, hook?:string}} [turn]  что случается в начале каждого вашего хода, пока идёт
 * @property {'one'|'stock'} [rows]  кнопки acts — строки таблицы умения (table): есть только выпавшие (state.act[].opts.rows); one — новая заменяет
 *                              прежнюю (Всплеск дикости), stock — копятся, нажатая уходит (эликсиры алхимика)
 * @property {true} [temp]      временные хиты пропадают вместе с эффектом (Полное безрассудство); без end 'temp-out' эффект живёт и без них (Героизм)
 * @property {true} [tally]    считает ваши закончившиеся ходы: n в формулах действий эффекта (Замедленный огненный шар)
 * @property {boolean} [grow]     вместе с максимумом хитов растут и текущие (Подмога)
 * @property {boolean} [healFull] лечение целей этого заклинания идёт по максимуму (Маяк надежды), вместе с heal.mine.max
 * @property {boolean} [caster]   эффект всегда на наложившем, хотя цель другая (Воскрешение)
 * @property {Id} [tail]        дар из gifts.js, который остаётся, когда эффект кончился (вялость после Ускорения)
 * @property {number} [pickAt]  вариант pick спрашивают только с этого круга ячейки (Голод Хадара: какой урон вырос); ниже действует первый
 * @property {true|number|'foe'} [many]  разные варианты pick действуют вместе (карты колоды), а не сменяют друг друга; число — сколько длящихся разом, одинаковые тоже (Лепка земли: 2);
 *                              'foe' — на каждой цели свой (Отвлекающее)
 * @property {number} [d20]      что «выпало» на к20 ближайшего броска вместо самого броска (вместе с mods fate.<бросок>)
 * @property {{n:string, cat?:string[], ids?:Id[], prop?:string, part?:string, loose?:string, free?:true}} [on]  вливание ложится в вещь (state.act[].opts.uid,
 *                              opts.part — часть мистического доспеха): cat, ids, prop — что из сумки подходит, loose — как звать вещь, которой в сумке нет,
 *                              free — вещь появляется сама (gives), а стать частью доспеха может
 * @property {true} [suit]      эффект на надетом доспехе: снят — молчит, надели другой — кончился (Мистический доспех)
 * @property {{tag:string, n:Num, part?:Num}} [cap]  одновременно не больше n эффектов со словом tag в tags (вливания изобретателя):
 *                              новый сверх предела снимает самый старый; part — из них столько только частям мистического доспеха
 * @property {{move?:Time, at?:number, end?:'down', vul?:true}} [foe]  эффект лежит на одной цели боя (Сглаз, Клятва вражды): move — когда у цели 0 хитов,
 *                              метку переносят этой ценой хода; end 'down' — кончается, когда у цели 0 хитов (тред Б3);
 *                              vul — следующий попавший удар по ней с уязвимостью ко всему урону, и эффект кончился (Путь в могилу)
 * @property {true} [onZero]    ложится, только если умение (less) сбило урон до 0: снаряд пойман (Отражение снарядов)
 * @property {Id[]} [over]  целое вместо частей (Пробуждение астрального тела): эти эффекты кончаются, а отдельно их больше не призвать
 * @property {'bonus'|'action'} [quit]  закончить раньше срока стоит хода (Призрачная походка: act.leave)
 * @property {{n:number, feat:Id}} [guests]  герой берёт с собой до n существ, когда у него есть умение feat (Сосуд гения: act.leave)
 * @property {Record<string, Dur>} [durUp]  длительность от круга ячейки: {3: '8 h', 5: '24 h'} — с 3 круга 8 часов, с 5 — сутки
 * @property {true} [stay]       у эффекта с действием next (кары): после срабатывания эффект остаётся до конца заклинания
 *                              (цель горит, испугана, опутана); без stay — заклинание кончается вместе с зарядом
 * @property {Id} [with]        кончается вместе с этим эффектом (Форма зверя — с Яростью)
 * @property {'stay'|'idle'} [off]  у кнопки вещи: вещь сняли, а эффект живёт сам (stay) или молчит до возвращения вещи (idle); без поля кончается
 * @property {true} [grip]      заклинание на оружии кончается, когда оружие выпустили из руки (Дубинка)
 * @property {number} [exh]     столько ступеней истощения герой получает, когда эффект кончился (Бешенство)
 */

/**
 * Таблица на кости (Волна дикой магии). Строка — умение «само» (cost 'auto') с диапазоном выпавшего lo–hi;
 * строки идут подряд от 1 до die без дыр. Эффект строки с dur 'special' и roll длится выпавшее на roll число дней.
 * at — на каком числе к20 случается (нет — на 1); slot — только от заклинания, на которое потратили ячейку; auto — ресурс («Поток
 * хаоса»): пока он потрачен, такое заклинание возвращает его и приводит волну само, без к20.
 * @typedef {{id:Id, n:string, die:number, rows:TableRow[], at?:number, slot?:true, auto?:Id}} Table
 * Строка: sub — второй бросок («бросьте к8, чтобы узнать какая»), его исходы — такие же строки; every — id строки, все исходы которой
 * случаются разом; text — свои слова: f — фраза таблицы, r — итог по числам (texts/ru/features/surge-results.js).
 * @typedef {Act & {lo:number, hi:number, sub?:{die:number, rows:TableRow[]}, every?:Id, text?:{f:string, r?:(x:any) => any}}} TableRow
 */

/**
 * @typedef {Object} Save
 * @property {string} ab         характеристика (или '$выбор.поле')
 * @property {Num|'spell'} [dc]  по умолчанию 'spell' — Сл заклинаний героя
 * @property {boolean} [half]    при успехе половина урона
 * @property {boolean} [full]    урон целиком и при успехе: спасбросок только от остального (отталкивания)
 */

/**
 * @typedef {Object} Damage
 * @property {Formula} d
 * @property {string|string[]} t  вид урона; массив — на выбор; 'roll' — решает бросок (hook); 'weapon' — как у оружия
 * @property {Num} [hurt]        кость вместо d, если цель уже ранена (Погребальный звон)
 * @property {number} [both]     вместе с apart 'other': с этого уровня класса тот же урон получает и цель удара
 * @property {{on:number, max:Num}} [more] выпало on — бросают ещё одну такую же кость, всего таких не больше max (Чародейский всплеск)
 * @property {{max:Num}} [leap] на костях этого урона одно число на двух — заклинание скачет на другую цель, всего скачков не больше max (Цветной шарик)
 * @property {true} [miss]       часть, которая достаётся и при промахе (холод Ледяного кинжала)
 * @property {true|'other'} [apart] у добавки после попадания: отдельный урон, не часть удара (Град шипов — цель и всё вокруг
 *                              со спасброском): на крите не удваивается и в сумму удара не входит; other — его получает
 *                              не цель удара, а другое существо (Широкий удар): хиты цели он не трогает
 * @property {true} [half]       в сумму удара идёт половина выпавшего (Стрела-молния при промахе)
 */

/** @typedef {{id:string, dur?:Dur, end?:string|string[]}} CondApply */

/**
 * @typedef {Object} Area
 * @property {string} shape      dict.AREAS
 * @property {number} size       радиус, ребро, длина
 * @property {number} [w]        ширина линии или толщина стены
 * @property {number} [h]        высота цилиндра или стены
 */

/**
 * Призыв.
 * @typedef {Object} Summon
 * @property {Id|Id[]} [creature]
 * @property {{type:string, sub?:string, cr?:Formula, size?:string, alt?:boolean}} [from] выбор существа по виду и подвиду; alt — из второй версии (kin.js, ставит сборщик набора)
 * @property {Array<{cr:number, n:number}>} [table]       таблица: одно ПО 2, или два ПО 1 …
 * @property {Formula} [n]
 * @property {Formula} [mul]                               множитель (ячейка выше)
 * @property {Formula} [thp]                               временные хиты призванного (считает призвавший)
 * @property {Num} [hp]                                    хиты призванного вместо блока существа (зомби «Грибного заражения»: 1)
 * @property {Formula} [max]                               сколько могут стоять вместе; лишний, самый старый, уходит (две пушки артиллериста)
 * @property {'after-me'|'own-init'|'my-turn'} [turn]      как ходит: сразу после вас (по умолчанию), своя инициатива, в ваш ход
 * @property {boolean} [die]                              существо выбирает кость самого умения (roll): число по порядку в creature
 * @property {'none'|'bonus'|'action'} [order]            чего стоит приказ (без приказа — только Уклонение); по умолчанию none
 * @property {boolean} [hold]                             умение держится, пока стоит хоть один призванный (две пушки: ушла последняя, кончилось и умение)
 * @property {string[]} [tags]
 */

/**
 * Облик (Дикий облик, превращение).
 * @typedef {Object} Form
 * @property {number} [to]  roll-twenty: чем считать выпавшее вместо 20 (Заводные доспехи: 10)
 * @property {string} [drainT]  вместе с drain: лечит только урон этого вида от самой вещи (Хрустальный клинок)
 * @property {number} [nat]  roll-twenty: только когда на к20 выпало это число (Маска Шута: 1 считается за 20)
 * @property {Id} [way]  кнопка из eff.acts есть, только когда выбран этот вариант eff.pick (Шлем богов: заклинание своего бога)
 * @property {'wild'|'poly'|'shapes'|'shape'|'mask'} kind   wild — Дикий облик (свой ум); poly — Превращение (тело и ум существа); shape — Изменение формы (свой ум, заклинания можно); mask — числа существа, а ум, владения, речь и заклинания свои (Дар изменчивых форм)
 * @property {{type?:string, types?:string[], only?:Id[], not?:string[], notSize?:string[], alt?:boolean}} from   only — только эти существа (стихийный облик); types — один из этих видов; not — кроме этих видов
 * @property {Formula} cr        наибольший показатель опасности
 * @property {Formula} [fly]     1 — можно с полётом
 * @property {Formula} [swim]
 * @property {Formula} [hours]
 * @property {true|'own'|'out'} [thp]  true — хиты облика временные: лечение идёт своим хитам, чужие временные их не заменяют (Множественное превращение 2014);
 *   own — хиты остаются свои, а хиты облика приходят обычными временными и только при первом превращении (Изменение формы 2024);
 *   out — то же, но когда временные кончились, кончается и заклинание (Превращение 2024)
 * @property {{self?:boolean, mind?:boolean, voice?:'yes'|'no'|'creature', cast?:'yes'|'no'}} [body]  чем это тело отличается от своего вида (rules.forms.kinds)
 * @property {'action'|'bonus'} [leave]  заклинание без концентрации: какой ценой хода снимают облик
 * @property {number} [more]  вместе с thp own или out: на сколько временных хитов больше, чем хитов у самого существа (Дар текучих обликов: 20)
 */

/**
 * Изменение заклинания (метамагия, умение). k из dict.ALTERS; if — только при условии ('pay:alt' — наложено за единицы чародейства).
 * @typedef {{k:string, v?:any, if?:If}} Alter
 */

/**
 * Что происходит: общая часть заклинания, умения, атаки существа.
 * @typedef {Object} Do
 * @property {Range} [range]
 * @property {Area|string} [area]
 * @property {{n?:Num, self?:boolean|'only'|'also', half?:true, many?:true, share?:true, ask?:string, kin?:'one'|'all'}} [tgt] кому: self — можно ли себе (also — себе всегда, и другим);
 *   many — существам по выбору без счёта; share — heal или thp это общий запас, его делят, себе — сколько ответят (opts.mine); ask — свой вопрос «на кого»
 * @property {string} [atk]      dict.ATTACKS
 * @property {Num} [hit]         свой бонус атаки (существо, вещь)
 * @property {number} [reach]
 * @property {Save} [save]
 * @property {Damage[]} [dmg]
 * @property {Num} [heal]
 * @property {true} [healAll]    цель получает все свои хиты: союзнику — его максимум, а не число heal
 * @property {Num} [thp]
 * @property {Num} [roll]       кость, которую бросают и называют вслух (к4 «Подчинения удачи», кость превосходства)
 * @property {CondApply[]} [cond]
 * @property {Effect} [eff]
 * @property {Summon} [summon]
 * @property {Form} [form]
 * @property {Num} [rep]         сколько раз (лучи, дротики)
 * @property {Id} [spell]        действие накладывает это заклинание
 * @property {string} [ab]       (у действия со spell) характеристика заклинания, если своего заклинательства нет: Сл 8 + бонус мастерства + она (монах)
 * @property {Num} [slot]        каким кругом
 * @property {{creature?:Id, way?:Id}} [set]  (у действия со spell) выбор заклинания, который сделала сама вещь (жаровня: элементаль огня)
 * @property {Alter[]} [alter]
 * @property {string} [hook]     особая механика кодом (редко)
 * @property {{res:Id, n?:Num}} [regain]  при hook 'regain': какой запас и сколько единиц вернуть (по умолчанию 1; можно кости)
 * @property {'wild'|'poly'|'shapes'|'shape'|'mask'} [formKind]  заклинание облика из вещи идёт с другим видом тела (rules.forms.kinds): Превращение, но ум свой
 * @property {'all'|'half'|'last'|'last-half'} [drain]  урон лечит вас: этой кнопки — на столько же (all) или на половину (half); last — сколько нанёс сам удар
 * @property {{n:string, ask:string, from:Record<string,string>}} [kins]  при hook 'kin': вопрос игроку и виды вещи
 * @property {true} [noCrit]  при hook relentless: не спасает от критического попадания (Сила могилы)
 * @property {string} [kin]  кнопка вещи только этого вида (вид назван кнопкой с hook 'kin', лежит у вещи в сумке)
 * @property {{from:Id[], n?:number, ask?:string, same?:true, onto?:true|'two-handed'}} [give]  при hook 'give': какие вещи можно сделать, сколько штук, вопрос игроку; same — пока эффект держится, вещь всегда та, что выбрана первой; onto — новая вещь с основой делается из обычной вещи сумки (two-handed: оружие только двуручное рукопашное)
 * @property {Id} [pick]          при hook 'pick-spell': какой выбор (swap 'act') делает умение
 * @property {Num} [pickMax]      при hook 'pick-spell': самый высокий круг заклинания (сеанс: участников не больше бонуса мастерства)
 * @property {true} [nock]  боеприпас на тетиву: цену взяла кнопка, следующая атака своего уже не тратит (core/ammo.js)
 * @property {{from:Id, full?:true}} [reload]  при hook 'reload': чем заряжают; full — одна штука наполняет весь магазин (энергоячейка)
 * @property {'next-turn'} [from]  кнопка эффекта появляется со следующего хода
 * @property {{n:number, top:Num}} [slotBack]  при hook 'recover-slots': вернуть до n ячеек не выше круга top (Ночные раздумья)
 * @property {{cls:Id, school?:string}} [swapPrep]  при hook 'swap-prep': чьё подготовленное заклинание меняют и какой школы новое
 * @property {string[]} [cure]   снять состояния (эликсир здоровья снимает слепоту, глухоту, паралич, отравление; истощение — целиком)
 */

/**
 * Использование: действие, реакция, «само».
 * @typedef {Do & {
 *   id: Id, n?: string, as?: Id, cost: Time, when?: string, at?: number, till?: number,
 *   pay?: Cost[], payAlt?: Cost[], use?: {n:Num, on:Recharge|Recharge[]},
 *   ifOk?: true, needs?: Id, joins?: Id[], joinsAt?: number, ride?: true,
 *   first?: 'free'|'only'|'cast', redo?: {act:Id, pick?:true}, twice?: Id, instead?: 'attack', within?: {by:Id, at?:number, take?:Num}, hitOne?: string, recolor?: string, thpOwn?: true, thpSwap?: true, auto?: true, restHd?: true, takes?: {flat?: true, ask?: true, t?: string, half?: Num}, asHit?: true, thpBy?: Id, cureOne?: true|'all', sameFoe?: 'use'|'save'|'ever', afterAct?: 'attack'|'attack-unarmed'|'spell'|'cantrip'|'dash'|'ki'|'meta', afterAny?: number, afterBy?: {if: If|If[], n: string, all?: true}, renews?: true, ends?: Id, reway?: true, reform?: true, okOnly?: true, share?: Id, bearer?: true|'also', hurts?: {d:Num, t:string},
 *   if?: If, combo?: boolean, recharge?: number,
 *   multi?: Array<{a:Id, n:Num}>, tags?: string[], fx?: string, note?: string, ab?: string|string[], dc?: number,
 *   next?: true, after?: true, swap?: true, crit?: true, scroll?: number,
 *   store?: {max?: number, min?: number, lvl?: number, check?: true, keep?: true, time?: true, cls?: Id[], again?: true, bySlot?: true, long?: true, act?: true}, rollAdv?: true, usedOf?: Id, worn?: true|'spent'
 * }} Act
 *   rollAdv — свой бросок (roll, к20) с преимуществом: два к20, в счёт больший; usedOf — чьи нажатия считает used в формуле roll
 *   worn  — заклинание вещи кончается, когда вещь сняли; 'spent' — когда оно кончилось, вещь теряет магию
 *   ifOk  — кость к броску тратится, только если бросок после неё удался (Самонаводящиеся удары)
 *   needs — только вместе с этим умением к тому же попаданию (Могильные вопли — сразу после Скрытой атаки)
 *   first — кнопка из eff.acts: free — первый раз без действия, дальше по своей цене; only — один раз за эффект
 *   redo  — то же умение другой ценой: снова его таблица (pick — строку называет игрок); twice — с этим умением таблицу бросают дважды
 *   instead — вместо одной атаки действия «Атака» (при cost bonus — и атака, и бонусное действие: Командирский удар); within — внутри ударов, оплаченных умением by: без цены (take — вместо стольких из них)
 *   hitOne — семья, из которой на одну атаку берут что-то одно (приёмы Мастера боевых искусств, техники Открытой ладони)
 *   endSpell — кончает одно заклинание на цели (Очищающее касание)
 *   cureOne — из cure снимается что-то одно на выбор (Прикосновение целителя); 'all' — истощение уходит со всеми ступенями (Амулет предательства)
 *   sameFoe — умение помнит цель (вместе с save и eff.foe): use — на неё снова только после продолжительного отдыха, save — если
 *           устояла, ever — устояла, и больше никогда. Спаслась ли — спрашивается до оплаты; устояла — эффект не ложится (foes.foeSaves)
 *   renews — действие эффекта продлевает сам эффект ещё на его срок (Гипнотический взгляд); ends — обрывает эффект другого умения
 *           (у заклинания умения spells[].ends — то же: «Внушение» кончает Чтение мыслей)
 *   use.rests — кость: сколько продолжительных отдыхов ждать возврата (Малое желание: 1d4)
 *   eff.weapon.not: 'two-handed' — на такое оружие эффект не кладётся; summon.like — сила призыва растёт как у заклинания
 *   afterAct — бонусное действие только после действия «Атака» (attack) или заклинания своего класса действием (spell) в этот ход; cantrip — после заговора любого класса, а с уровня afterAny этого класса — после любого заклинания; meta — сразу после заклинания с метамагией (цена любая);
 *           у бесплатного с grant («ещё один удар в действии „Атака“»): attack — действие «Атака» уже идёт, attack-unarmed — все его удары сделаны, и все руками
 *           attack-magic — сразу после действия «Атака» или заклинания действием (Дар пространственного шага)
 *           dash — после действия «Рывок»; ki — если в этот ход потрачено ци частью действия
 *   afterBy — вместе с afterAct 'attack': чем должны были бить действием «Атака» (if — слова об атаке, список — любое из них; all — такими все удары); n — отказ словами
 *   grant.part — оплаченный удар сам и есть действие «Атака» (Ускорение): к нему подходит всё, что «в действии Атака» (paid:attack)
 *   grant.only 'same' — тем же оружием, которым только что попали; grant.noMod — к урону этой атаки модификатор характеристики не прибавляют (Рассекающее)
 *   eff.onZero — у умения с less: эффект ложится, только если урон стал 0 (пойманный снаряд)
 *   thpBy — временные хиты есть, только если у героя есть это умение (эликсир с Восстанавливающими реагентами)
 *   thpOwn — временные хиты умения получает сам герой, а не цели (Теневые щупальца, Зов охоты)
 *   thpSwap — временные хиты заменяют прежние, даже если тех больше; берут себе в убыток только с согласия (Защитное поле)
 *   asHit — броска атаки нет, а урон оружия из with: есть: он встаёт перед dmg (Пронзающая и Ищущая стрелы)
 *   recolor — весь урон этого попадания становится такого вида (Планарный воин)
 *   ride  — кость заявлена до броска атаки (Финт, Атака с выпадом): к урону той атаки, если она попала, на крите вдвое
 *   joins — тем же действием или бонусным, которым в этот ход сделано одно из этих умений (руки и лик астрального тела);
 *   joinsAt — с этого уровня класса (артиллерист 15: две пушки разом)
 *   till  — до какого уровня владельца умение есть (Божественное вмешательство с броском: до 19)
 *   as    — то же самое дело, что умение с этим id, за другую цену хода («Дикий облик» Круга Луны бонусным действием):
 *           на экране одна плитка, цена выбирается в карточке (core/places.js actsOnce)
 *   dc    — своя Сл заклинания из вещи (жезл огненных шаров: Сл 15); своя атака — hit. Без них — Сл и атака героя
 *   next  — заряд на одно ближайшее подходящее попадание (кары): сработал — уходит, а с ним и эффект, если у эффекта нет stay;
 *   after — доступно, только когда заряд эффекта уже сработал (пламя Палящей кары в начале хода цели);
 *   swap  — урон добавки идёт вместо урона самого оружия (Стрела-молния)
 *   crit  — попадание по такой цели критическое (Ликвидация: по застигнутой врасплох); решается, когда цель боя названа
 *   store — (time: тратится время самого заклинания, а не cost кнопки) заклинание, сохранённое в вещи (кольцо хранения, самоцвет, татуировка): записано в вещи (sp) или названо при накладывании;
 *           max/min — круги, lvl — только этот круг; check — выше ваших ячеек: проверка Сл 10 + круг; keep — не уходит из вещи;
 *           cls — только из списков этих классов; again — заговор, который вы уже наложили в этот ход; bySlot — накладывают ячейкой из pay, круг заклинания — её круг
 *   scroll — свиток заклинания этого круга (0 — заговор): какое заклинание записано, решает вещь в сумке (sp) или игрок при чтении
 */

/**
 * Заклинание, которое даёт умение, раса, вещь.
 * @typedef {Object} Grant
 * @property {Id} id
 * @property {number} [at]
 * @property {'known'|'prepared'|'innate'|'list'|'book'} how
 *   known — известно и не считается в лимите; prepared — всегда подготовлено; innate — накладывается этим умением;
 *   list — только добавляется в список класса; book — записано в книгу заклинаний класса (готовится как остальные)
 * @property {Id} [cls]          считается заклинанием этого класса
 * @property {string} [ab]       базовая характеристика (для innate)
 * @property {number} [slot]     каким кругом
 * @property {{n:Num, on:Recharge|Recharge[], cast?:string, hit?:number, say?:string[]}} [use]  hit — раз тратится, только если на кости броска выпало не меньше (двойник принял удар); cast — возвращает и такое заклинание
 * @property {Id[]} [held]      умение-атака бьёт оружием в руке, одним из этих: попадание и прибавки его, кость из dmg («Мастер древкового оружия»)
 * @property {'half'|'all'} [back] при hook void-dmg: сколько хитов вернётся от исчезнувшего урона
 * @property {string} [less]    на сколько меньше урон, вместе с которым умение отмечено: 'roll' — на итог roll, 'all' — весь, иначе формула
 * @property {'bar'|'door'|'window'} [spot] где умение живёт, если у него своё окно: door — плитка-дверь на «Бое», bar — на «Бое» его открывает полоса своего окна
 *                              (в правой шторке плитка есть), window — только в своём окне (dict.SPOTS)
 * @property {'weapon'} [part]  это оружие — часть мистического доспеха: вливание в «оружие модели» ложится на него
 * @property {true} [fixed]     к урону этого умения ничего не прибавляется (Задевающее: ровно модификатор)
 * @property {true} [double]    провал спасброска удваивает урон удара, после которого умение сработало (Смертельный удар)
 * @property {string} [turnOnce] раз в ход; одно имя у нескольких умений — общий счёт (Магическая встряска: урон или лечение)
 * @property {number} [exh]     столько ступеней истощения стоит само умение
 * @property {Cost[]} [payAlt]   другой способ наложить (единицы чародейства)
 * @property {{schools?:string[], lists?:Id[]}} [swap]   можно заменять при новом уровне класса:
 *   LevelEntry.swap {c: id умения, out, in}; новое того же круга, из этих школ и списков
 * @property {If} [if]           действует только при условии (фаза луны: 'mode:lunar-phase=full')
 * @property {true|'only'} [ritual]  true — можно ещё и ритуалом (Договор цепи); 'only' — только ритуалом (тотемный воин)
 * @property {Alter[]} [alter]   как меняется заклинание из этого умения
 * @property {Time} [time]       у этого героя накладывается за другое время (Круг смертности: бонусным действием)
 * @property {number} [range]    и на другую дальность в футах (Направляющий шёпот: «Указание» на 60)
 */

/**
 * Вариант выбора, описанный прямо в выборе.
 * @typedef {Feature & {data?: Record<string, any>}} Option
 */

/**
 * Выбор игрока. Ответ лежит в hero.build: picks[id].
 * @typedef {Object} Choice
 * @property {Id} id             уникален во всех правилах
 * @property {string} [n]
 * @property {ChoiceFrom} from
 * @property {number|Record<string,number>} [count]  сколько новых выборов на уровнях владельца
 * @property {Formula} [total]   сколько всего должно быть выбрано на уровне владельца
 * @property {number} [multi]    сколько выбирают, если класс взят вторым (PHB гл. 6, владения мультикласса): 0 — ничего
 * @property {boolean} [each]    спрашивается каждый раз, когда умение стоит в таблице класса (увеличение характеристик)
 * @property {string} [have]     выбор есть, только если это у героя уже было: 'skill.persuasion', 'save.wis', 'tool.smiths-tools', 'lang.giant', 'spell.minor-illusion'
 * @property {string|string[]} [swap]  когда можно заменить (check.SWAPS): level, learn, asi, asi-tce, long, act, never
 * @property {Id} [swapWith]     замена общая с этим выбором: за уровень меняют что-то одно из двух
 * @property {ChoiceFrom} [swapFrom]  на что меняют, если не из того же списка («Тайны магии»: на заклинание барда)
 * @property {string} [opt]
 * @property {string} [ab]       базовая характеристика выбранных заклинаний (или '$выбор.поле', '$черта')
 * @property {{n:Num, on:Recharge|Recharge[]}} [use]  выбранное заклинание (не заговор) накладывается без ячейки столько раз
 * @property {'book'|'prepared'|'innate'} [how]  book — в книгу заклинаний класса; prepared — всегда подготовлено, не в лимите;
 *   innate — накладывается без ячейки на своём круге сколько угодно
 * @property {true} [late]       вложенный выбор появился позже умения: у героя, собранного раньше, ответа нет, и это не ошибка
 * @property {number} [up]       (вместе с use) заклинание считается кругом выше на столько (свиток Мастера скриптория: 1)
 * @property {'only'} [ritual]   выбранные заклинания накладываются только ритуалом («Ритуальный заклинатель»)
 */

/**
 * Откуда выбирают. Ровно одно поле.
 * @typedef {Object} ChoiceFrom
 * @property {Option[]} [opts]
 * @property {string} [grp]      группа вариантов из rules.options (metamagic, maneuver, fighting-style)
 * @property {Id[]} [only]
 * @property {string[]|'any'} [skills]
 * @property {string[]|'any'} [langs]
 * @property {Id[]|'any'|'artisan'|'gaming'|'music'} [tools]
 * @property {{lists?:Id[], ids?:Id[], own?:true, also?:Id[], lvl?:number[]|'slot'|'slot+0', school?:string[], ritual?:true, atk?:true, time?:Time, book?:true}} [spells]  lists или ids (названные заклинания); book — только из книги заклинаний класса
 * @property {true} [asi]        увеличение характеристик или черта
 * @property {Id[]|'any'} [feats] одна черта (вариант человека, своё происхождение, предыстория); ответ 'id' или {feat, ab}
 * @property {string[]|string} [dmg]  виды урона или '$выбор.поле'
 * @property {{type:string, cr?:Formula, alt?:boolean}} [creatures]
 */

/**
 * Режим, который герой держит (фаза луны).
 * @typedef {{id:Id, n:string, opts:Array<{id:Id,n:string}>, set:Recharge, change?:Act}} Mode
 */

/**
 * Требование (черты, мультикласс).
 * @typedef {Object} Prereq
 * @property {Record<string,number>} [score]          все из списка
 * @property {Array<Record<string,number>>} [any]     хотя бы одно
 * @property {boolean} [cast]                         умеет накладывать заклинание
 * @property {Id[]} [race]
 * @property {Id[]} [sub]                             разновидность расы (дроу, высший эльф)
 * @property {string[]} [size]                        размер расы ('small')
 * @property {Id[]} [bg]                              предыстория
 * @property {Id[]} [cls]                             есть уровень в одном из классов
 * @property {number} [lvl]                           уровень персонажа не ниже
 * @property {Id[]} [has]                             уже есть черта или умение (вариант черты) — хотя бы одно
 * @property {string} [prof]                          'armor.medium'
 * @property {Prereq} [not]                           это не выполнено («нет метки дракона»)
 * @property {Prereq[]} [or]                          хотя бы одно из требований
 */

/**
 * Умение, особенность расы, черта, вариант (метамагия, приём), состояние.
 * @typedef {Base & {
 *   lvl?: number, grp?: string, pre?: Prereq,
 *   mods?: Mod[], res?: Resource[], acts?: Act[], spells?: Grant[], choose?: Choice[], modes?: Mode[],
 *   asi?: {from:string[], n:number, flex?:boolean}, steps?: Mod[][], implies?: string[], hook?: string, again?: boolean, sole?: string, lifts?: Id[], brings?: Id[],
 *   rest?: {swap: Id, all?: true},
 *   table?: Table,
 *   where?: Array<'fight'|'talk'|'road'>
 * }} Feature
 */

/**
 * @typedef {Object} Cast
 * @property {string} ab
 * @property {'known'|'prepared'|'book'|'pact'} kind
 * @property {string} slots      dict.CASTER
 * @property {Id} list           чей список заклинаний
 * @property {number} [from]     с какого уровня класса
 * @property {'arcane'|'druid'|'holy'|'music'|'tools'} [focus]   tools — воровские инструменты или инструменты ремесленника (изобретатель)
 * @property {'prepared'|'book'|'known'|false} [ritual]
 * @property {Formula} [prep]    сколько готовит
 */

/**
 * Снаряжение на старте: вещь, «или», «любое из».
 * @typedef {{id:Id, n?:number} | {name:string, n?:number} | {or: Equip[][]} | {any:string, n?:number}} Equip   name — вещь без записи в правилах (письмо, трофей)
 */

/**
 * @typedef {Base & {
 *   hd: number, saves: string[],
 *   prof: {armor:string[], weapons:string[], tools:string[]},
 *   skills: {n:number, from:string[]|'any'},
 *   multi?: {need: Prereq, prof?: {armor?:string[], weapons?:string[], tools?:string[]}, skills?: number},
 *   equip?: Array<Equip|Equip[]>, gold?: Formula,
 *   cast?: Cast,
 *   cols?: Record<string, number[]>,
 *   levels: Record<string, Id[]>,
 *   feats: Feature[],
 *   sub: {n:string, at:number}
 * }} ClassRec
 */

/** Подкласс. cast — только у подклассов незаклинающих классов (Мистический рыцарь, Мистический ловкач). @typedef {Base & {cls:Id, levels: Record<string, Id[]>, feats: Feature[], cast?: Cast}} Subclass */

/**
 * @typedef {Base & {
 *   size: string, type?: string, speed: Record<string, number>,
 *   asi?: Record<string, number>, langs?: string[], feats?: Feature[], choose?: Choice[], kin?: Id[],
 *   subs?: Array<Base & {asi?:Record<string,number>, speed?:Record<string,number>, langs?:string[], langsNot?:string[], feats?:Feature[], choose?:Choice[]}>
 * }} Race
 */

/**
 * Предыстория. alt — необязательные умения вместо основного (Слуги вместо Привилегированности).
 * kit — вещи и деньги берут у любой другой предыстории («Своя предыстория»): создание спрашивает, у какой.
 * @typedef {Base & {
 *   skills: string[], tools?: Id[], langs?: string[], choose?: Choice[],
 *   equip?: Array<Equip|Equip[]>, gold?: string, feats: Feature[],
 *   alt?: Feature[], kit?: 'any'
 * }} Background
 */

/**
 * Заклинание.
 * @typedef {Base & Do & {
 *   lvl: number, school: string, ritual?: boolean,
 *   time: Time, when?: string,
 *   comp: string, mat?: {gp?:number, eat?:boolean, what?:string, by?:string}, royal?: number|string,
 *   dur: Dur, conc?: boolean,
 *   lists: Id[], listsOpt?: Id[], listsWas?: Id[],
 *   where?: Array<'fight'|'talk'|'road'>,
 *   zone?: true|'cast', zoneAt?: 'end', less?: 'roll',
 *   grant?: {n:number, only:string}, advReroll?: true,
 *   on?: {note?: string, eff?: Effect, cond?: Array<{id: Id, dur?: Dur}>, go?: 'heal'|'cure'|'revive', keep?: true, skip?: true, unconc?: true}
 * }} Spell
 *   zone — область с уроном каждый ход (Лунный луч, Духовные стражи): урон бросается командой zone.hit, когда существо входит
 *          или начинает ход внутри; true — при накладывании не бросается, 'cast' — бросается и при накладывании (Огненная стена)
 *   less — реакция уменьшает урон по вам на итог roll; отмечают в «Меня ранили» (Ответный удар)
 *   zoneAt — когда бьёт область: 'end' — существо оказалось в ней (вошло или область его накрыла) или закончило в ней ход; нет — вошло или начало ход
 *   grant — заклинание-удар (Громовой клинок, Клинок зелёного пламени): накладывание оплачивает атаку оружием, она идёт без своей цены хода
 *   hook у заклинания-реакции — меняет уже сделанный бросок (offers.fixOf): 'reroll-fail' — перебросить провал (advReroll — с преимуществом),
 *          'roll-twenty' — считать выпавшим число to
 *   eff.pick[].upto — «хитов у цели не больше стольких»: хиты известны — вариант выбирает ядро (Слова силы)
 */

/**
 * Вещь.
 * @typedef {Base & {
 *   cat: string, cost?: string, lb?: number, qty?: number,
 *   weapon?: {cat:'simple'|'martial', range:'melee'|'ranged', d:Formula, t:string, props:string[], rng?:number[], vers?:Formula, ammo?:Id, mastery?:string, like?:Id, mount?:true}, ab?: string, was?: string,
 *   armor?: {cat:'light'|'medium'|'heavy'|'shield', ac:number, dex?:boolean|number, str?:number, stealth?:'dis', metal?:boolean},
 *   kind?: string, focus?: string, contains?: Array<{id:Id, n?:number}>,
 *   magic?: {rarity:string, attune?:boolean|string, charges?: {max:Num, start?:number, back?:Formula, on?:Recharge, last?: Array<{on:[number, number], gone?:true, into?:Id, base?:Id, gain?:Formula}>}, by?: {cls?: Id[], caster?: true}},
 *   charges?: {max:Num},
 *   when?: 'worn'|'held'|'attuned'|'carried', near?: string[],
 *   mods?: Mod[], acts?: Act[], spells?: Grant[],
 *   base?: {cat:'weapon'|'armor'|'shield'|'ammo'|'focus', of?: Id[], prof?: Id[]},
 *   sell?: 'full', curse?: true|Curse,
 *   sp?: Id, holds?: Id[], inForm?: true
 * }} Item
 * charges — заряды обычной вещи (батарея, обойма): сами не возвращаются, пополняет кнопка с gain;
 * base — основа волшебной вещи: из чего она (без of — любая этой категории); sell — продаётся за полную цену (камни, искусство, товары);
 * curse — проклята (опознание проклятие не раскрывает; И9 — подробно, см. Curse).
 * near — у вещи «в руках»: что она даёт и просто при герое (ключи изменений, id кнопок): Клинок удачи на поясе, +1 к спасброскам.
 * inForm — в чужом облике вещь не сливается с телом, а продолжает действовать (Шкура дикого стража).
 * sp — свиток с уже записанным заклинанием (находка книги приключения, И12); holds — какие заклинания записаны в найденной книге заклинаний.
 */

/**
 * Проклятие вещи (И9). Пока не сработало, игрок о нём не знает (в сумке it.cu нет).
 * @typedef {{
 *   on?: 'attune'|'wear'|'carry'|'dm', lock?: Array<'attune'|'wear'|'part'>, end?: 'spell'|'wish'|'dm',
 *   seen?: 'identify', mods?: Mod[], worn?: true, note: string
 * }} Curse
 * on — когда срабатывает: настройка (по умолчанию), надели, просто при себе, по слову мастера (сбросил камень на бегу, шестой облик);
 * lock — что запрещает: снять настройку, снять с себя, расстаться (выбросить, продать); end — чем снимается: «Снятие проклятия» (по умолчанию),
 * только «Исполнение желаний», только то, что назовёт мастер; seen — «Опознание» его раскрывает; mods — что меняет на герое, пока действует
 * (worn — только пока вещь надета); note — что делает, словами.
 */

/**
 * Существо (облики, призыв, звери друида). cr: null — призванный дух без показателя опасности;
 * у него бонусы спасбросков, навыков и пассивное Восприятие могут быть формулами от призвавшего: '2 + pb'.
 * @typedef {Base & {
 *   size: string, type: string, sub?: string, align: string,
 *   ac: Num, acNote?: string, hp: Formula, hd?: Formula,
 *   speed: Record<string, number|boolean>,
 *   ab: Record<string, number>,
 *   saves?: Record<string, Num>, skills?: Record<string, Num>,
 *   res?: string[]|string, imm?: string[], vuln?: string[], cimm?: string[],
 *   senses: Record<string, Num>, langs?: string[],
 *   cr: number|null, xp?: number, pb?: Num,
 *   traits?: Feature[], actions?: Act[], bonus?: Act[], reactions?: Act[],
 *   alt?: Id|true,  // вторая версия существа alt; true — есть только во второй (kin.js)
 *   legendary?: {n:number, acts:Act[], pay?: Record<Id, number>}, pool?: {n:number, pay: Record<Id, number>}, choose?: Choice[]
 * }} Creature
 * legendary — легендарные действия: n очков на круг, pay — цена действия (без записи 1); pool — запас, с которым создание
 * кончается: каждое действие из pay отнимает своё (Страж веры: 60 урона). cost 'free' у действия существа — последствие
 * (цель горит, рана кровоточит): хода не тратит. langs — языки, на которых говорит; кто только понимает, у того слова в note.
 */

/**
 * Все правила одной редакции.
 * @typedef {Object} RulesBundle
 * @property {string} edition
 * @property {ClassRec[]} classes
 * @property {Subclass[]} subclasses
 * @property {Race[]} races
 * @property {Background[]} backgrounds
 * @property {Feature[]} feats
 * @property {Feature[]} options      варианты по группам grp: метамагия, приёмы, боевые стили
 * @property {Feature[]} [common]     общие умения классов (увеличение характеристик 'asi')
 * @property {Spell[]} spells
 * @property {Item[]} items
 * @property {Creature[]} creatures
 * @property {Feature[]} conditions
 * @property {any[]} [campaigns]   миры и приключения для выбора при создании (rules/2014/campaigns.js)
 * @property {Play} play            общие правила игры редакции (rules/<год>/play.js): ядро спрашивает их здесь
 * @property {Forms} forms          облики: что каждый меняет и чего не даёт (rules/<год>/forms.js)
 */

/**
 * Общие правила игры одной редакции: то, что не данные записей, а устройство самой игры.
 * Значения и их смысл — rules/2014/play.js, допустимое — PLAY_SHAPE в check.js. Новое значение (правило 2024)
 * сначала учится понимать ядро, потом вносится сюда и в PLAY_SHAPE.
 * @typedef {Object} Play
 * @property {{max:number, death:number, longRest:number}} exhaustion
 * @property {{hd:'half'|'all', hdMin:number}} longRest
 * @property {'skip-turn'|'init-dis'} surprise  застигнут врасплох: первый ход пропадает или помеха на инициативу
 * @property {{how:'contest'|'save', escape:'contest'|'dc', skills:string[], opp:boolean}} grapple
 * @property {{melee:boolean, light:boolean, mainLight:boolean, dmgMod:boolean, swap:boolean}} offhand
 * @property {'adv'|'reroll'} insp
 * @property {'bonus-cantrip'|'one-slot'} spellsPerTurn
 * @property {'class'|'prepared'} ritual  ритуалом накладывает тот, кому дал класс, или любой, у кого заклинание готово
 * @property {number} concMax  выше этого сложность спасброска концентрации не бывает; 0 — потолка нет
 * @property {'small-dis'|'score-13'} heavy
 * @property {'as-armor'|'no-ac'} shieldNoProf  щит без владения: мешает, как чужой доспех, или просто не даёт КД
 * @property {'none'|'adv'} toolSkill  проверка инструментом, когда герой владеет и навыком к месту: ничего или преимущество
 * @property {Array<[number, string]>|null} riches  вещи и деньги героя, который начинает не с 1 уровня, словами: [с какого уровня, что]; null — только «от мастера»
 * @property {'other'|'none'} profTwice  одно и то же владение из двух источников: берут другое того же рода или повтор пропадает
 * @property {'race'|'bg'} origin  что даёт прибавки к характеристикам при создании: раса или предыстория (она же даёт черту)
 * @property {'ask'|'always'} feats  черты вместо увеличения характеристик: с согласия мастера или всегда
 */

/**
 * Облики редакции (rules/<год>/forms.js): вид чужого тела, облики своего тела, «только внешность», что умению нужно от
 * тела и какие умения сами накладывают заклинание. Значения и их смысл — в самом файле, допустимое — FORM_SHAPE в check.js.
 * @typedef {Object} Forms
 * @property {Record<string, {self:boolean, mind:boolean, gear:'ask'|'melt', gearOn:boolean, hold:boolean, hands:'no'|'creature', voice:'yes'|'no'|'creature', cast:'yes'|'no'|'flag', list?:Id}>} kinds
 * @property {Id[]} looks
 * @property {Id[]} skins
 * @property {Id[][]} [one]
 * @property {Record<string, string[]>} needs
 * @property {Record<string, string[]>} [passive]
 * @property {Id[]} casts
 * @property {Id[]} handed
 */

/**
 * Одна запись уровня героя: что случилось, когда персонаж получил этот уровень.
 * @typedef {Object} LevelEntry
 * @property {Id} cls
 * @property {'max'|'avg'|number} hp      бросок кости хитов (на 1 уровне 'max')
 * @property {Id} [sub]                    подкласс, если выбран на этом уровне
 * @property {Record<string, any>} [picks] ответы на выборы этого уровня
 * @property {Array<{c:Id, out:Id, in:Id}>} [swap]  замены при новом уровне: c — id выбора или умения с заменяемыми заклинаниями
 */

/**
 * Запись героя. Хранится только то, что нельзя посчитать: выборы, текущее, привычки.
 * Максимум хитов, КД, бонусы, ячейки считаются ядром (derive) из build + вещей + over.
 * @typedef {Object} Hero
 * @property {1} fmt
 * @property {string} id
 * @property {string} edition  основа: год правил, по которым играют
 * @property {string[]|'all'} books
 * @property {string} [camp]   мир или приключение, выбранное при создании (rules.campaigns): прячет лишнее в выборах
 * @property {{name:string, portrait?:string, align?:string, look?:Record<string,string>, about?:Record<string,string>, notes?:{id:string, cat:string, n:string, t:string}[]}} who
 * @property {{
 *   gen: 'buy'|'array'|'roll'|'manual',
 *   base: Record<string, number>,
 *   race: Id, sub?: Id, bg: Id,
 *   picks: Record<string, any>,
 *   lv: LevelEntry[], now?: number, sum?: true,
 *   gain?: Array<{kind:'feat'|'ab'|'spell'|'lang'|'skill'|'tool', id:Id, n?:number, by?:string, cls?:Id, picks?:Record<string,any>}>
 * }} build
 * @property {HeroState} state
 * @property {{items: BagItem[], money: Record<string, number>}} bag
 * @property {Record<string, any>} [prefs]     привычки игрока: плитки «Боя», закреплённое, loved — любимые звери Дикого облика
 * @property {{opt?: Record<string, boolean>, rules?: Record<string, any>, mix?: Record<string, string>, kept?: Record<string, string>}} [house]  mix — правила стола:
 *   исключения из основы (edition), ключ 'feat:lucky' → '2024' | '2014' | 'yes' | 'no' (rules/table.js); kept — что у героя осталось от
 *   прежней основы: 'cls:monk' → '2014'
 * @property {Array<Mod & {note?:string}>} [over]
 * @property {any[]} [log]
 */

/**
 * @typedef {Object} HeroState
 * @property {{cur:number, temp:number}} hp
 * @property {Record<string, number>} [hd]          потрачено костей хитов по размеру: {'6': 1}
 * @property {{used?: Record<string, number>, extra?: Record<string, number>}} [slots]
 * @property {Record<string, number>} [res]         потрачено: {'sorcery-points': 2}
 * @property {Array<{id:string, src?:string, left?:string, by?:string, far?:boolean}>} [cond]  by — кто наложил; far — источник вне поля зрения
 * @property {number} [exh]
 * @property {{id:Id, slot?:number}|null} [conc]
 * @property {Array<{id:Id, src:'spell'|'act'|'item'|'basic', slot?:number, left?:string, conc?:boolean, opts?:Record<string,any>}>} [act]
 *   left — сколько ещё: '7 round', '9 min', '8 h'; 'disp' — пока не развеют; 'roll' — до следующего броска к20
 * @property {{ok:number, fail:number, stable?:boolean, dead?:boolean}} [death]
 * @property {number} [insp]
 * @property {{id:Id, via:Id, hp?:{cur:number, temp:number}, left?:string}|null} [form]  hp нет — тратятся хиты героя (Form.thp: 'own' | 'out')
 * @property {Array<{uid:string, id:Id, via:Id, hp:{cur:number, temp:number}, opts?:Record<string,any>}>} [sum]
 * @property {{round:number, init?:number, me?:boolean, used?:Record<string, any>}|null} [turn]
 *   бой: round — сколько своих ходов начато (0 — свой ход ещё не пришёл), me — сейчас свой ход, used — что потрачено в ходу
 * @property {Record<string, Id[]>} [prep]          подготовленные заклинания по классам
 * @property {Record<string, number[]>} [dice]    заранее брошенные кости умений (Знамение: {portent: [к20, к20]})
 * @property {Record<string, Id[]>} [book]          заклинания, переписанные в книгу заклинаний класса (свитки, чужие книги; команда book.copy)
 * @property {Record<string, Id>} [modes]
 * @property {Record<Id, string>} [runes]         на какой вещи какая руна (Рыцарь рун): uid, '' — ни на какой (core/runes.js)
 * @property {Array<{n:string, know:string}>} [shades]  чьи тени носил бард и что о них знает, новая сверху (core/shades.js)
 * @property {Array<{id:string, n:string, down?:true}>} [foes]  цели боя (тред Б3): имя и «у цели 0 хитов»; хитов врагов не ведём
 * @property {{act:string, n:number, more:{slot?:number, n?:number, die?:number}, type?:string}} [blow]  удар вещью по шагам: атака брошена, урон ждёт «Попал» (use {mode: 'dmg'})
 * @property {{spell:string, slot:number, own:{cls?:string, ab?:string, dc?:number, atk?:number, fixed?:boolean}}} [shot]  атака заклинания, наложенного вещью (свиток): её урон ещё не бросили
 * @property {{spell:string, left:number, n:number, slot?:number, cls?:string, via?:string}} [rays]  лучи заклинания «по одному» (Палящий луч), которые ещё не бросили: left из n
 */

/**
 * Вещь в сумке героя.
 * @typedef {Object} BagItem
 * @property {string} uid
 * @property {Id} [id]           запись правил; нет — своя вещь игрока (тогда name)
 * @property {string} [name]
 * @property {number} [n]
 * @property {string} [eq]       куда надета (dict.EQ_SLOTS)
 * @property {Id} [comp]         компонент с ценой для этого заклинания: заклинание берёт его из сумки само
 * @property {boolean} [att]     настроен
 * @property {number} [ch]       потрачено зарядов
 * @property {Id} [sp]          заклинание, записанное на свитке (свиток заклинания: выбирает игрок при находке или чтении)
 * @property {Id} [base]         основа для шаблона («Оружие +1» → длинный меч)
 * @property {string} [in]       uid сумки, в которой лежит
 * @property {string} [note]
 */
