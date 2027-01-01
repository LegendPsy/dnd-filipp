// КАТАЛОГ ЭЛЕМЕНТОВ ИНТЕРФЕЙСА (Алексей 2026-12-23: «нам нужно создать базу всех плиток, всех элементов интерфейса…
// Я смогу одной правкой найти все и поменять все разом, везде»; виды одобрены 2026-12-24). Один список на всё:
// код — по нему элемент называют в разговоре и находят на странице каталога; имя — что это; parts — «класс детали → файл,
// который один имеет право её создавать». Экрану нужна такая деталь — он зовёт функцию из этого файла, а не пишет класс
// сам: тогда правка одной детали меняет её везде, и второй вид появиться не может.
// Всё нажимаемое и все поля для текста обязаны быть здесь: tests/ui/same-buttons.test.js не пустит элемент мимо каталога.
// НОВЫЙ ВИД — только после «да» Алексея по картинке; код нового вида берётся следующий в своей группе, старые не меняются.
// Здесь только данные, без импорта экранов.

/** @typedef {{ code: string, n: string, parts: Record<string, string | string[]> }} Kind */

/** @type {Kind[]} */
export const CATALOG = [
  // ── кнопки ──
  { code: 'КН-1', n: 'Главная кнопка', parts: { 'go': 'buttons.js', 'go-gold': 'buttons.js', 'use-btn': 'tabs/parts.js' } }, // зелёная делает дело, золотая ведёт дальше; use-btn — она же с ценой
  { code: 'КН-5', n: 'Тихая кнопка', parts: { 'go-soft': 'buttons.js', 'go-fold': 'buttons.js' } },
  { code: 'КН-6', n: 'Опасная кнопка', parts: { 'bg-drop': 'buttons.js' } },
  { code: 'КН-9', n: 'Кнопка-переход', parts: { 'foot-b': 'buttons.js' } }, // «Отдых», «Состояния», «Общие действия», «Усиления»
  { code: 'КН-11', n: '«Начать бой», «Начать ход»', parts: { 'ft-start': 'kit.js' } },
  { code: 'КН-12', n: 'Добавить', parts: { 'go-add': 'buttons.js' } },
  { code: 'КН-13', n: 'Закрыть', parts: { 'x-b': 'buttons.js' } },
  { code: 'КН-14', n: 'Назад туда, откуда пришли', parts: { 'up-line': 'up-line.js' } },
  { code: 'КН-15', n: 'Читать целиком', parts: { 'more-b': 'buttons.js' } },
  { code: 'КН-16', n: 'Ссылка в тексте', parts: { 'lnk': 'buttons.js', 'desc-link': 'desc.js', 'tip-link': 'tips.js', 'mk-desc': 'marks.js', 'mk-cnd': 'marks.js' } }, // вид один (kit.css), открывают разное: дело, описание, правило
  { code: 'КН-17', n: '«изменить»', parts: { 'edit-b': 'buttons.js' } },
  { code: 'КН-18', n: 'Кнопка-число', parts: { 'num-b': 'nums.js', 'roll': 'nums.js' } }, // roll — вся строка броска: слова и кнопка-число
  { code: 'КН-19', n: 'Круглые кнопки шапки', parts: { 'ft-ic': ['tabs/top.js', 'tabs/fight.js', 'gear.js'], 'head-menu': 'sheet.js' } },
  { code: 'КН-20', n: 'Плюс нового уровня', parts: { 'lv-plus': 'level-sign.js' } },
  { code: 'КН-21', n: '«Снять» облик', parts: { 'fm-off': 'form.js' } },
  { code: 'КН-22', n: 'Знак «i»', parts: { 'i-b': 'buttons.js' } },
  { code: 'КН-26', n: 'Удалить героя с полки', parts: { 'home-del': 'home.js' } },
  { code: 'КН-27', n: 'Кубик на поле броска', parts: { 'r2-die': 'roll2.js' } }, // невидимая кнопка над кубиком: выбрать его для переброса
  { code: 'КН-28', n: 'Звезда вдохновения', parts: { 'insp-star': 'insp.js' } }, // первая в нижнем ряду героя
  { code: 'КН-29', n: 'Луна отдыха', parts: { 'rest-moon': 'foot.js' } }, // последняя в нижнем ряду героя
  { code: 'КН-30', n: 'Листать книгу', parts: { 'bk-turn': 'tabs/spell-book.js' } }, // стрелки под толстой книгой
  { code: 'КН-31', n: 'Звезда любимого облика', parts: { 'love-b': 'loved.js' } }, // рядом с плиткой зверя: «Облики», выбор превращения
  { code: 'КН-32', n: 'Обновить приложение', parts: { 'fresh-b': 'fresh-btn.js' } }, // две стрелки по кругу справа от входа на главной

  // ── плитки ──
  { code: 'ПЛ-1', n: 'Главная плитка', parts: { 'ft-card': ['tile.js', 'place.js'], 'ft-bact-h': 'tile.js' } }, // заклинание, умение, вещь, общее действие, действующее, свободное место; «ещё N» — место плиток
  { code: 'ПЛ-2', n: 'Место плитки', parts: { 'ft-pick-cell': 'tabs/fight.js' } }, // клетка поля в «Местах на «Бое»»: в ней плитка или пунктир
  { code: 'ПЛ-3', n: 'Плитка числа', parts: { 'num-t': ['nums.js', 'cards.js'], 'num-top': 'nums.js', 'side-r': 'kit.js' } }, // в карточке — плашка факта той же деталью; side-r — она же в левой шторке
  { code: 'ПЛ-6', n: 'Плитка запаса', parts: { 'p2-st': 'tabs/character2.js' } },
  { code: 'ПЛ-7', n: 'Плашка с метками', parts: { 'tag-p': 'nums.js' } },
  { code: 'ПЛ-9', n: 'Плитка состояния', parts: { 'cond-tile': 'kit.js' } },
  { code: 'ПЛ-12', n: 'Плитка «было и стало»', parts: { 'lv-cell': 'level.js' } },
  { code: 'ПЛ-16', n: 'Плашка с полоской', parts: { 'bar-p': 'nums.js', 'purse': 'kit.js' } }, // груз, хиты; кошелёк — та же плашка с монетами
  { code: 'ПЛ-18', n: 'Плитка «Держу»', parts: { 'ft-now': 'tabs/fight.js' } },
  { code: 'ПЛ-22', n: 'Карточка соратника', parts: { 'party-m': 'party-mates.js' } },
  { code: 'ПЛ-23', n: 'Плитка круга ячейки', parts: { 'slot-tile': 'tabs/fight.js' } }, // на карточке заклинания с броском и в вопросе «Чем наложить»
  { code: 'ПЛ-24', n: 'Полоса «бросьте сейчас»: 0 хитов, концентрация', parts: { 'ft-down': 'tabs/fight.js' } },
  { code: 'ПЛ-27', n: 'Сосуд гения в карточке', parts: { 'vessel-b': 'tabs/vessel.js' } },
  { code: 'ПЛ-28', n: 'Вид сосуда в выборе', parts: { 'vessel-look': 'tabs/vessel.js' } },
  { code: 'ПЛ-29', n: 'Кто в сосуде', parts: { 'vessel-seat': 'tabs/vessel.js' } },
  { code: 'ПЛ-30', n: 'Полоса своего умения', parts: { 'ps-bar': 'kit.js' } }, // и у приёмов, выстрелов, рун, звёздной карты, всплеска: псионика, безделушки души, астральное тело, знамение, луна
  { code: 'ПЛ-31', n: 'Место с безделушкой', parts: { 'so-it': 'souls.js' } }, // и дело с душой, число знамения, фаза луны
  { code: 'ПЛ-32', n: 'Часть астрального тела', parts: { 'as-row': 'tabs/own-kit.js' } }, // и строка с пояснением в окнах своих механик,
  { code: 'ПЛ-33', n: 'Враг или местность', parts: { 'fo-it': 'tabs/foes.js' } },
  { code: 'ПЛ-34', n: 'Призыв дрейка на вкладке', parts: { 'drake-call': 'tabs/drake.js' } },
  { code: 'ПЛ-35', n: 'Дверь раздела', parts: { 'lr-door': 'door.js' } }, // «Обучение» и «Настройки»: знак, имя, что за дверью
  { code: 'ПЛ-36', n: 'Обмен единиц и ячеек', parts: { 'sb-field': 'tabs/swap-board.js', 'sb-row': 'tabs/swap-board.js' } }, // «Чародейство»: лунки со звёздами и круги с кристаллами, одно перетаскивают в другое
  { code: 'ПЛ-37', n: 'Раздел оформления', parts: { 'dr-cat': 'dress.js' } }, // «Настройки» → «Оформление»: что менять, щит, сердце, буквы…
  { code: 'ПЛ-38', n: 'Вариант оформления', parts: { 'dr-opt': 'dress.js' } }, // там же: картинка части из этого скина и имя

  // ── вкладки и переключатели ──
  { code: 'ВК-1', n: 'Вкладки', parts: { 'tab': 'sheet.js', 'leaf-t': 'leaf-tabs.js' } }, // внизу листа и внизу шторки
  { code: 'ВК-2', n: 'Половинки', parts: { 'mode-sw': 'modes.js', 'mode-sw-b': 'modes.js', 'lv-jump-q': 'level.js' } }, // в них же «Помеха | Преимущество»; лупа стоит в ряду кругов
  { code: 'ВК-6', n: 'Отбор по цвету действия', parts: { 'mg-coin': 'magic2.js' } },
  { code: 'ВК-7', n: 'Кто призван', parts: { 'sm2-tab': 'tabs/summon2.js', 'sm2-one': 'tabs/summon2.js' } },
  { code: 'ВК-10', n: 'Дорожка шагов', parts: { 'st-node': 'steps.js', 'st-seg': 'steps.js', 'lv-to': 'level.js', 'mk-step': 'create/make.js' } }, // повышение уровня, окно броска, создание героя
  { code: 'ВК-11', n: 'Свёрнутый раздел', parts: { 'pk-fold': 'picks.js' } },
  { code: 'ВК-12', n: 'Боковые закладки', parts: { 'side-t': 'side-tabs.js' } }, // сбоку листа: полки «Предметов»; «разделители папки»
  { code: 'ВК-13', n: 'Закладки кругов в книге', parts: { 'bk-tab': 'tabs/spell-book.js' } },

  // ── строки ──
  { code: 'СТ-1', n: 'Строка', parts: { 'pk-row': 'rows.js' } },
  { code: 'СТ-2', n: 'Ступень пути героя', parts: { 'pt-row': 'path.js' } },
  { code: 'СТ-6', n: 'Строка монет', parts: { 'bg-coin': 'coin-board.js', 'cb-coin': 'coin-board.js', 'cb-range': 'coin-board.js' } }, // «Деньги» и казна: монету с числом перетаскивают на другую
  { code: 'СТ-9', n: 'Что менялось в партии', parts: { 'party-log-r': 'party.js' } },
  { code: 'СТ-11', n: 'Откуда умение у героя', parts: { 'desc-origin': 'origin.js' } },
  { code: 'СТ-12', n: 'Правила внизу окна', parts: { 'tip-row': 'tips.js' } },
  { code: 'СТ-13', n: 'Строка книги заклинаний', parts: { 'bk-ln': 'tabs/spell-book.js' } },
  { code: 'СТ-14', n: 'Урок на дорожке', parts: { 'lr-name': 'learn/window.js' } }, // имя урока у кружка; раскрыт один

  // ── поля ──
  { code: 'ПО-1', n: 'Поле поиска', parts: { 'fld-q': 'fields.js' } },
  { code: 'ПО-2', n: 'Поле для текста и числа', parts: { 'fld': 'fields.js' } },
  { code: 'ПО-5', n: 'Минус и плюс', parts: { 'k-step': 'kit.js', 'step-r': 'fields.js' } },
  { code: 'ПО-6', n: 'Выбор портрета', parts: { 'we-pic': 'who-edit.js', 'mk-portrait': 'create/make.js' } },

  // ── знаки ──
  { code: 'ЗН-1', n: 'Ячейки заклинаний', parts: { 'tk-slots': 'tabs/fight.js' } },
  { code: 'ЗН-4', n: 'Монеты действия, бонусного, реакции', parts: { 'ft-gem': 'tabs/fight.js' } },
  { code: 'ЗН-6', n: 'Знак в шапке карточки', parts: { 'card-mk': 'cards.js' } },
  { code: 'ЗН-8', n: 'Метка', parts: { 'tag': 'nums.js' } },
  { code: 'ЗН-14', n: 'Монета', parts: { 'bg-cn': 'kit.js' } },
  { code: 'ЗН-15', n: 'Флажок метки', parts: { 'tk-mk-flag': 'foe-mark.js' } },
  { code: 'ЗН-16', n: 'Ряд «было и станет»', parts: { 'ft-row': 'nums.js' } },
  { code: 'ЗН-17', n: 'Кость псионики', parts: { 'rs-die': 'res.js' } },
  { code: 'ЗН-18', n: 'Сердце магической защиты', parts: { 'ward-seal': 'tabs/ward.js', 'ward-pic': 'ward.js' } },

  // ── шапка, заголовки, итог ──
  { code: 'ЗГ-1', n: 'Шапка героя', parts: { 'ch-who': 'tabs/top.js', 'ch-subb': 'tabs/top.js', 'who': ['tabs/top.js', 'sheet.js'], 'vit-hp': 'tabs/top.js', 'vit-ac': 'tabs/top.js' } },
  { code: 'ЗГ-3', n: 'Название раздела', parts: { 'part-h': 'heads.js' } },
  { code: 'ЗГ-4', n: 'Вопрос шага', parts: { 'step-h': 'heads.js' } },
  { code: 'ЗГ-6', n: 'Слова под списком', parts: { 'pk-say': 'picks.js' } }, // что выбрано
  { code: 'ЗГ-9', n: 'Итог броска', parts: { 'tot': 'nums.js', 'r2-row-t': 'roll2.js', 'r2-sum': 'roll2.js' } }, // строка и сумма в окне броска открывают разбор
  { code: 'ЗГ-12', n: 'Напоминание в окне, где решают', parts: { 'say-line': 'remind.js' } }, // «Держать строй: бить можно и того, кто прошёл 5 футов»
  { code: 'ЗГ-10', n: 'Поле «Боя»', parts: { 'ft-cls-mark': ['tabs/fight.js', 'tabs/summon2.js'] } },

  { code: 'ЗГ-11', n: 'Подзаголовок с запасом', parts: { 'm2-gh': 'magic2.js' } }, // правая шторка: «I круг» и его ячейки, вещь и её заряды

  // ── убранное со стола ──
  { code: 'ПЛ-26', n: 'Существо на «Поле боя» (вкладка в архиве)', parts: { 'fd-medal': 'tabs/field.js' } },
];

/** Класс детали → её файл. @type {Record<string, string | string[]>} */
export const PARTS = Object.assign({}, ...CATALOG.map((k) => k.parts));
