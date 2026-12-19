// Состояния редакции 2014 (Книга игрока, приложение «Состояния»; сверено с dnd.su 2026-12-05).
// Только цифры и связи; тексты — texts/ru/features/conditions.js.
//
// Как ядро это читает (engine/core/derive.js, life.js):
// - mods — изменения броска и листа, пока состояние на герое;
// - implies — какие состояния идут вместе с этим (Без сознания → Недееспособен и Сбит с ног);
// - steps — ступени истощения: ступень N даёт изменения ступеней 1…N;
// - условие «sense:sight» и «near:5» ядро не знает: это подсказка экрану, молча не применяется;
// - «see:frightened» — источник страха в поле зрения (state.cond[].far не стоит).
// Что ядро делает кодом, а не данными (life.js): Без сознания роняет вещи из рук и кладёт «Сбит с ног»
// отдельной записью (очнулся — всё ещё лежит); Очарованный не атакует очаровавшего; Недееспособный
// и смерть прерывают концентрацию; Недееспособный и скорость 0 кончают «Уклонение»; Окаменевший
// приостанавливает яд, который уже был.

/** @type {any[]} */
export const conditions = [
  {
    id: 'blinded', n: 'Ослеплённый', en: 'Blinded', book: 'phb', srd: true,
    mods: [{ k: 'dis.attack' }, { k: 'adv.attacked' }, { k: 'check.fail', if: 'sense:sight' }],
  },
  {
    // не атакует очаровавшего и не целит в него вредом (ядро: attack/cast с vs = state.cond[].by);
    // очаровавший — с преимуществом на проверки общения с героем (это бросок того, не героя)
    id: 'charmed', n: 'Очарованный', en: 'Charmed', book: 'phb', srd: true,
  },
  {
    id: 'deafened', n: 'Оглохший', en: 'Deafened', book: 'phb', srd: true,
    mods: [{ k: 'check.fail', if: 'sense:hear' }],
  },
  {
    // помеха, пока источник страха виден; ближе к нему по своей воле не подойти
    id: 'frightened', n: 'Испуганный', en: 'Frightened', book: 'phb', srd: true,
    mods: [{ k: 'dis.check', if: 'see:frightened' }, { k: 'dis.attack', if: 'see:frightened' }],
  },
  {
    // скорость 0, прибавки к скорости не помогают; кончается, когда схвативший недееспособен
    // или героя унесло из его досягаемости
    id: 'grappled', n: 'Схваченный', en: 'Grappled', book: 'phb', srd: true,
    mods: [{ k: 'speed.mul', v: 0 }],
  },
  {
    // ни действий, ни бонусных действий, ни реакций; передвигаться можно. Автопровала против захвата в книге нет
    // (SRD 5.1 и PHB 2014: «не может совершать действия и реакции» — и всё; было по пересказу dnd.su, убрано 2026-12-19)
    id: 'incapacitated', n: 'Недееспособный', en: 'Incapacitated', book: 'phb', srd: true,
    mods: [{ k: 'no.action' }, { k: 'no.bonus' }, { k: 'no.reaction' }],
  },
  {
    id: 'invisible', n: 'Невидимый', en: 'Invisible', book: 'phb', srd: true,
    mods: [{ k: 'adv.attack' }, { k: 'dis.attacked' }],
  },
  {
    id: 'paralyzed', n: 'Парализованный', en: 'Paralyzed', book: 'phb', srd: true, implies: ['incapacitated'],
    mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'crit.taken.near' }],
  },
  {
    // вес ×10 и не стареет — в тексте; уже действующий яд приостановлен (cimm.poisoned), не снят
    id: 'petrified', n: 'Окаменевший', en: 'Petrified', book: 'phb', srd: true, implies: ['incapacitated'],
    mods: [
      { k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' },
      { k: 'res.all' }, { k: 'cimm.poisoned' }, { k: 'immune.poison' }, { k: 'immune.disease' },
    ],
  },
  {
    id: 'poisoned', n: 'Отравленный', en: 'Poisoned', book: 'phb', srd: true,
    mods: [{ k: 'dis.attack' }, { k: 'dis.check' }],
  },
  {
    // ползком: каждый фут стоит 2; встать — половина скорости (команда stand)
    id: 'prone', n: 'Сбитый с ног', en: 'Prone', book: 'phb', srd: true,
    mods: [{ k: 'dis.attack' }, { k: 'adv.attacked', if: 'near:5' }, { k: 'dis.attacked', if: '!near:5' }],
  },
  {
    id: 'restrained', n: 'Опутанный', en: 'Restrained', book: 'phb', srd: true,
    mods: [{ k: 'speed.mul', v: 0 }, { k: 'adv.attacked' }, { k: 'dis.attack' }, { k: 'dis.save-dex' }],
  },
  {
    // говорит запинаясь: заклинания с голосом можно
    id: 'stunned', n: 'Ошеломлённый', en: 'Stunned', book: 'phb', srd: true, implies: ['incapacitated'],
    mods: [{ k: 'no.move' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }],
  },
  {
    id: 'unconscious', n: 'Бессознательный', en: 'Unconscious', book: 'phb', srd: true, implies: ['incapacitated', 'prone'],
    mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'crit.taken.near' }],
  },
  {
    // ступени складываются; продолжительный отдых с едой и питьём −1; 6 — смерть
    id: 'exhaustion', n: 'Истощение', en: 'Exhaustion', book: 'phb', srd: true,
    steps: [
      [{ k: 'dis.check' }],
      [{ k: 'speed.mul', v: 0.5 }],
      [{ k: 'dis.attack' }, { k: 'dis.save' }],
      [{ k: 'hp.max.mul', v: 0.5 }],
      [{ k: 'speed.mul', v: 0 }],
      [],
    ],
  },
];
