// Страницы стендов только для автопроверок и инструментов разработки (решение Алексея 2026-12-19:
// в приложении остаётся только то, куда попадаешь из главного меню). На сайте этих страниц нет:
// их отдаёт лишь маленький сервер проверок (tools/static-server.js) по прежним адресам app/stand/…,
// код стендов (stand/**/*.js) лежит на месте. Тестовые герои для телефона: engine/ui/samples.js.

/** Путь страницы от app/ → её текст. */
export const STAND_PAGES = /** @type {Record<string, string>} */ ({
  "stand/index.html": `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
  <meta name="theme-color" content="#15131b">
  <meta name="color-scheme" content="dark">
  <title>Стенд живой панели</title>
  <link rel="stylesheet" href="../skins/base/skin.css">
  <link rel="stylesheet" href="stand.css">
  <script>
    // На телефоне нет консоли: если что-то сломалось, это видно в строке внизу стенда.
    (function () {
      function show(msg) {
        var s = document.getElementById('status');
        if (s) s.textContent = 'Ошибка: ' + msg;
        else addEventListener('DOMContentLoaded', function () { show(msg); });
      }
      addEventListener('error', function (e) {
        var t = e.target;
        if (t && t !== window && (t.src || t.href)) show('не загрузился ' + String(t.src || t.href).split('/').pop());
        else show(e.message || 'неизвестная');
      }, true);
      addEventListener('unhandledrejection', function (e) {
        show((e.reason && e.reason.message) || String(e.reason));
      });
      // Стенд всегда со свежими файлами: сервис-воркер приложения отдаёт его «сначала из сети»,
      // иначе телефон после обновления может взять новую страницу, но старый код из своей памяти.
      if ('serviceWorker' in navigator) {
        addEventListener('load', function () {
          navigator.serviceWorker.register('../sw.js', { scope: '../', updateViaCache: 'none' }).catch(function () {});
        });
      }
    })();
  </script>
  <!-- Экран загрузки: закрывает страницу, пока приложение не загрузилось (см. engine/shell/loader.js). -->
  <script src="../engine/shell/loadmap.js"></script>
  <script src="../engine/shell/loader.js"></script>
  <!-- Код стенда грузит start.js: новый или запасной для старых телефонов (см. engine/shell/start.js). -->
  <script src="../engine/shell/start.js" data-main="stand/stand.js"></script>
</head>
<body>
  <script>window.appLoading && appLoading.mount()</script>
  <main class="stand">
    <!-- Сцена: рама экрана. Всё с data-body имеет вес и отвечает на удары. -->
    <section id="scene" class="scene" data-body="frame" aria-label="Живая панель: нажми, проведи или подержи палец">
      <header class="bar" data-body="shelf" data-name="header">
        <div class="who">
          <span class="who-name">Тестовый герой</span>
          <span class="who-cls">Чародей, 5 уровень</span>
        </div>
        <div class="hp" data-body="shelf" data-name="hp" aria-label="Хиты 27 из 31">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.1 4c2 0 3.6 1.1 4.9 2.9C13.3 5.1 14.9 4 16.9 4c3.5 0 5.7 3.6 4.4 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>
          <b>27</b><span>/ 31</span>
        </div>
      </header>

      <div class="board" data-body="panel" data-name="panel">
        <div class="cards">
          <article class="card" data-body="card" data-name="str"><span class="ab">Сила</span><b class="mod">−1</b><span class="score">8</span></article>
          <article class="card" data-body="card" data-name="dex"><span class="ab">Ловкость</span><b class="mod">+2</b><span class="score">14</span></article>
          <article class="card" data-body="card" data-name="con"><span class="ab">Телосложение</span><b class="mod">+2</b><span class="score">14</span></article>
          <article class="card" data-body="card" data-name="int"><span class="ab">Интеллект</span><b class="mod">+0</b><span class="score">10</span></article>
          <article class="card" data-body="card" data-name="wis"><span class="ab">Мудрость</span><b class="mod">+1</b><span class="score">12</span></article>
          <article class="card" data-body="card" data-name="cha"><span class="ab">Харизма</span><b class="mod">+3</b><span class="score">17</span></article>
        </div>
        <div class="chips" aria-label="Ячейки заклинаний: четыре первого круга, три второго">
          <span class="chip" data-body="chip" data-name="slot1a">I</span>
          <span class="chip" data-body="chip" data-name="slot1b">I</span>
          <span class="chip" data-body="chip" data-name="slot1c">I</span>
          <span class="chip" data-body="chip" data-name="slot1d">I</span>
          <span class="chip two" data-body="chip" data-name="slot2a">II</span>
          <span class="chip two" data-body="chip" data-name="slot2b">II</span>
          <span class="chip two" data-body="chip" data-name="slot2c">II</span>
        </div>
      </div>

      <nav class="tabs" aria-label="Вкладки">
        <span class="tab" data-body="shelf" data-name="tab-hero" aria-label="Персонаж">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.8-4 3.6-6.2 7.2-6.2s6.4 2.2 7.2 6.2"/></svg>
        </span>
        <span class="tab" data-body="shelf" data-name="tab-talk" aria-label="Общение">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5C4 5.1 5.1 4 6.5 4h11C18.9 4 20 5.1 20 6.5v7c0 1.4-1.1 2.5-2.5 2.5H11l-4.5 4v-4h0C5.1 16 4 14.9 4 13.5z"/></svg>
        </span>
        <span class="tab" data-body="shelf" data-name="tab-fight" aria-label="Бой">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l9.5 9.5M4 5.2V4h1.2M14.5 13.5l-2 2M13 15l3.5 3.5M16 20l4-4M19 4l-9.5 9.5M20 5.2V4h-1.2M9.5 13.5l2 2M11 15l-3.5 3.5M8 20l-4-4"/></svg>
        </span>
        <span class="tab" data-body="shelf" data-name="tab-bag" aria-label="Вещи">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7V6a3 3 0 0 1 6 0v1M5.5 7h13l-1 12.5a1.6 1.6 0 0 1-1.6 1.5H8.1a1.6 1.6 0 0 1-1.6-1.5z"/><path d="M9.5 11.5h5"/></svg>
        </span>
      </nav>
    </section>

    <!-- Пульт стенда. Он не часть мира: кнопки здесь без эффектов. -->
    <section class="deck" aria-label="Пульт">
      <div class="row modes" role="tablist" aria-label="Что пробуем">
        <button class="mode" role="tab" data-mode="dice" aria-selected="true">Кубики</button>
        <button class="mode" role="tab" data-mode="dmg" aria-selected="false">Виды урона</button>
        <button class="mode" role="tab" data-mode="carry" aria-selected="false">Кубик урона</button>
        <button class="mode" role="tab" data-mode="world" aria-selected="false">Частицы</button>
      </div>
      <!-- B4: частицы и снаряды мира. Проба, в приложение не входит. -->
      <div class="pane" data-pane="world" role="radiogroup" aria-label="Что бросаем" hidden>
        <div class="row">
          <button class="btn tool" data-tool="acid" role="radio" aria-checked="true">Брызги кислоты</button>
          <button class="btn tool" data-tool="chalk" role="radio" aria-checked="false">Мел</button>
        </div>
      </div>
      <div class="pane" data-pane="dice">
        <div class="row dice-row" aria-label="Бросить кубик">
          <button class="die-btn" data-roll="4">к4</button>
          <button class="die-btn" data-roll="6">к6</button>
          <button class="die-btn" data-roll="8">к8</button>
          <button class="die-btn" data-roll="10">к10</button>
          <button class="die-btn" data-roll="12">к12</button>
          <button class="die-btn" data-roll="20">к20</button>
          <button class="die-btn" data-roll="100">к100</button>
          <button class="die-btn" data-roll="6x8">8к6</button>
        </div>
        <div class="row">
          <button class="btn" id="adv">Преимущество</button>
          <button class="btn" id="dis">Помеха</button>
          <button class="btn" id="reroll">Переброс</button>
        </div>
      </div>
      <!-- 13 видов урона: значок цветом своего вида. Выбрал — нажимай на панель. -->
      <div class="pane kinds" data-pane="dmg" role="radiogroup" aria-label="Вид урона" hidden>
        <button class="kind" data-kind="blunt" role="radio" aria-label="Дробящий"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l8.2-8.2"/><path d="M10.6 7.6l4.2-4.2 5.8 5.8-4.2 4.2z"/></svg></button>
        <button class="kind" data-kind="pierce" role="radio" aria-label="Колющий"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20L19 5"/><path d="M19 5h-6.5M19 5v6.5"/></svg></button>
        <button class="kind" data-kind="slash" role="radio" aria-label="Рубящий"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17.5C9.5 15.5 15 10.5 20 3.5"/><path d="M7.5 20.5c4.5-1.6 8.6-5 12-10"/></svg></button>
        <button class="kind" data-kind="fire" role="radio" aria-label="Огонь"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.6 5 5.6 5 10.2a5 5 0 0 1-10 0c0-2.5 1.4-4 2.5-5 .3 1.6 1 2.6 2 3 .6-3-.6-5.4.5-8.2z"/></svg></button>
        <button class="kind" data-kind="cold" role="radio" aria-label="Холод"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.6 4.4L12 6.4l2.4-2M9.6 19.6l2.4-2 2.4 2"/></svg></button>
        <button class="kind" data-kind="elec" role="radio" aria-label="Электричество"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 3L5.5 13.5h6L10.5 21l8-10.5h-6z"/></svg></button>
        <button class="kind" data-kind="snd" role="radio" aria-label="Звук"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15 9a4 4 0 0 1 0 6M17.6 6.4a7.6 7.6 0 0 1 0 11.2"/></svg></button>
        <button class="kind" data-kind="acid" role="radio" aria-label="Кислота"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 4 5.2 6.6 5.2 9.8a5.2 5.2 0 0 1-10.4 0C6.8 9.6 9 7 12 3z"/><path d="M9.8 13.6c0 1.4.9 2.3 2.2 2.4"/></svg></button>
        <button class="kind" data-kind="poi" role="radio" aria-label="Яд"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 3.5h5M10.5 3.5v5L6 17a2.5 2.5 0 0 0 2.2 3.5h7.6A2.5 2.5 0 0 0 18 17l-4.5-8.5v-5"/><path d="M10 15.8h.01M13.4 13.6h.01M12.6 17.6h.01"/></svg></button>
        <button class="kind" data-kind="necro" role="radio" aria-label="Некротическая энергия"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a7 7 0 0 0-7 7c0 2.3 1.1 3.8 2.5 4.8V18h9v-2.7c1.4-1 2.5-2.5 2.5-4.8a7 7 0 0 0-7-7z"/><path d="M9.4 10.8h.01M14.6 10.8h.01M10.6 18v2.2M13.4 18v2.2"/></svg></button>
        <button class="kind" data-kind="rad" role="radio" aria-label="Излучение"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M5.5 18.5l2.1-2.1M16.4 7.6l2.1-2.1"/></svg></button>
        <button class="kind" data-kind="psy" role="radio" aria-label="Психическая энергия"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a1 1 0 0 1 2 0a3 3 0 0 1-6 0a5 5 0 0 1 10 0a7.5 7.5 0 0 1-15 0"/></svg></button>
        <button class="kind" data-kind="force" role="radio" aria-label="Силовое поле"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 4v16"/><path d="M4 8h10M11 5l3 3-3 3M4 16h10M11 13l3 3-3 3"/></svg></button>
        <button class="kind all" id="all" aria-label="Все тринадцать подряд">Все</button>
      </div>
      <div class="row" role="radiogroup" aria-label="Сила удара">
        <span class="row-label">Сила</span>
        <button class="seg" data-power="1" role="radio">1</button>
        <button class="seg" data-power="2" role="radio">2</button>
        <button class="seg" data-power="3" role="radio">3</button>
        <button class="seg" data-power="4" role="radio">4</button>
        <button class="seg" data-power="5" role="radio">5</button>
      </div>
      <div class="row">
        <button class="btn" id="quake">Встряска</button>
        <button class="btn toggle" id="slow" aria-pressed="false">Медленно</button>
        <button class="btn toggle" id="vibro" aria-pressed="false">Вибрация</button>
      </div>
      <p class="status" id="status" aria-live="polite">Нажми: удар · Проведи: толчок · Держи: тянет</p>
    </section>
  </main>
</body>
</html>
`,
  "stand/sheet/index.html": `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
  <meta name="theme-color" content="#121016">
  <title>Стенд листа героя</title>
  <link rel="stylesheet" href="../../skins/base/skin.css">
  <link rel="stylesheet" href="../../engine/ui/sheet.css">
  <link rel="stylesheet" href="../../engine/ui/windows.css">
  <link rel="stylesheet" href="../../engine/ui/cards.css">
  <link rel="stylesheet" href="../../engine/ui/char2.css">
  <link rel="stylesheet" href="../../engine/ui/talk2.css">
  <link rel="stylesheet" href="../../engine/ui/summon2.css">
  <link rel="stylesheet" href="../../skins/glass/skin.css">
  <link rel="stylesheet" href="../../engine/ui/party.css">
  <link rel="stylesheet" href="../../engine/ui/magic.css">
  <link rel="stylesheet" href="../../engine/ui/magic2.css">
  <link rel="stylesheet" href="../../engine/ui/side2.css">
  <link rel="stylesheet" href="../../engine/ui/tabbar2.css">
  <link rel="stylesheet" href="../../engine/ui/bag2.css">
  <link rel="stylesheet" href="../../engine/ui/gear2.css">
  <link rel="stylesheet" href="../../engine/ui/res.css">
  <link rel="stylesheet" href="../../skins/diary/skin.css">
  <script src="../../engine/shell/loadmap.js"></script>
  <script src="../../engine/shell/loader.js"></script>
  <script src="../../engine/shell/start.js" data-main="stand/sheet/main.js"></script>
</head>
<body>
  <script>window.appLoading && appLoading.mount()</script>
  <main id="app"></main>
</body>
</html>
`,
  "stand/create/index.html": `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no, interactive-widget=resizes-content">
  <meta name="theme-color" content="#121016">
  <title>Стенд создания героя</title>
  <link rel="stylesheet" href="../../skins/base/skin.css">
  <link rel="stylesheet" href="../../engine/ui/sheet.css">
  <link rel="stylesheet" href="../../engine/ui/windows.css">
  <link rel="stylesheet" href="../../engine/ui/cards.css">
  <link rel="stylesheet" href="../../skins/glass/skin.css">
  <link rel="stylesheet" href="../../skins/diary/skin.css">
  <link rel="stylesheet" href="../../engine/ui/create/make.css">
  <script src="../../engine/shell/loadmap.js"></script>
  <script src="../../engine/shell/loader.js"></script>
  <script src="../../engine/shell/start.js" data-main="stand/create/main.js"></script>
</head>
<body>
  <script>window.appLoading && appLoading.mount()</script>
  <main id="app"></main>
</body>
</html>
`,
  "stand/tray3d/index.html": `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
  <meta name="theme-color" content="#2a1d14">
  <title>Лоток для бросков (проба 3D)</title>
  <style>
    html, body { margin: 0; height: 100%; background: #2a1d14 url(../../skins/diary/img/desk.webp) center / cover; color: #f3e6cc; font: 16px/1.3 Literata, Georgia, serif; overscroll-behavior: none; }
    body { display: flex; flex-direction: column; align-items: stretch; padding: max(10px, env(safe-area-inset-top)) 10px max(10px, env(safe-area-inset-bottom)); box-sizing: border-box; gap: 10px; }
    #tray { flex: 1 1 auto; min-height: 0; width: 100%; border-radius: 10px; touch-action: none; display: block; box-shadow: 0 2px 10px rgba(0,0,0,.35); }
    .row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    button { font: inherit; color: #3a2414; background: #ead7b0; border: 1px solid #8a5a32; border-radius: 9px; padding: 9px 14px; min-width: 64px; }
    button.on { background: #c98d4e; color: #fff6e6; }
    #status { text-align: center; font-size: 14px; min-height: 18px; opacity: .85; }
  </style>
</head>
<body>
  <canvas id="tray"></canvas>
  <div id="status">Возьми лежащий кубик пальцем, потряси и швырни</div>
  <div class="row" id="throws">
    <button data-d="20">к20</button>
    <button data-d="6,6">2к6</button>
    <button data-d="4,6,8,10,12,20">набор</button>
    <button data-d="100">к100</button>
  </div>
  <div class="row" id="tilts">
    <button data-t="0">сверху 0°</button>
    <button data-t="9">наклон 9°</button>
  </div>
  <script type="module" src="main.js"></script>
</body>
</html>
`,
});
