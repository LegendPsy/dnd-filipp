// Айфон: симулятор Apple на Mac. Палец настоящий (касания даёт система, а не страница),
// поэтому работают законы айфона: молчащие кнопки, клавиатура, жесты, вырезы экрана.
import { copyFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { run, daemon, wait, until, http, pathOf } from './sys.js';

const APPIUM = 'http://127.0.0.1:4723';
const WDA = 'http://127.0.0.1:8100';
const CLIP = 'Лист героя';

/** @param {import('./devices.js').Device} dev @param {{dir: string, base: string, log: (s: string) => void}} o */
export async function makeIos(dev, o) {
  const { log } = o;
  /** @type {any} */ const sims = JSON.parse(await run('xcrun', ['simctl', 'list', '-j'], { ms: 180000 }));
  const runtimes = sims.runtimes.filter((/** @type {any} */ r) => r.isAvailable && r.platform === 'iOS' && r.version.startsWith(dev.os + '.'))
    .sort((/** @type {any} */ a, /** @type {any} */ b) => a.version.localeCompare(b.version, 'en', { numeric: true }));
  let udid = '', version = '';
  // самая свежая система, где есть такая модель
  for (const rt of [...runtimes].reverse()) {
    const have = (sims.devices[rt.identifier] ?? []).find((/** @type {any} */ d) => d.name === dev.model && d.isAvailable);
    const type = sims.devicetypes.find((/** @type {any} */ t) => t.name === dev.model);
    if (have) udid = have.udid;
    else if (type) udid = (await run('xcrun', ['simctl', 'create', dev.model ?? 'phone', type.identifier, rt.identifier], { soft: true })).trim();
    if (/^[0-9A-F-]{36}$/i.test(udid)) { version = rt.version; break; }
    udid = '';
  }
  if (!udid) throw new Error(`На машине нет ${dev.model} с iOS ${dev.os}. Системы: ${sims.runtimes.map((/** @type {any} */ r) => r.name).join(', ')}`);
  log(`${dev.model}, iOS ${version}`);

  // телефон русский, как у игроков (иначе браузер предлагает перевести страницу)
  const prefs = `${process.env.HOME}/Library/Developer/CoreSimulator/Devices/${udid}/data/Library/Preferences`;
  mkdirSync(prefs, { recursive: true }); // у телефона, который ни разу не включали, этой папки ещё нет
  const global = `${prefs}/.GlobalPreferences.plist`;
  if (!existsSync(global)) await run('plutil', ['-create', 'xml1', global], { soft: true });
  await run('plutil', ['-replace', 'AppleLanguages', '-json', '["ru-RU","en-US"]', global], { soft: true });
  await run('plutil', ['-replace', 'AppleLocale', '-string', 'ru_KZ', global], { soft: true });
  // страна не Россия нарочно: в России Safari первым делом спрашивает про поисковую систему и закрывает этим страницу
  // значок приложения кладём сразу, до первого включения: меню «Поделиться» на этой машине открывается по полминуты
  const clip = `${process.env.HOME}/Library/Developer/CoreSimulator/Devices/${udid}/data/Library/WebClips/${randomUUID().replace(/-/g, '').toUpperCase()}.webclip`;
  mkdirSync(clip, { recursive: true });
  copyFileSync(fileURLToPath(new URL('../../icons/apple-touch-icon.png', import.meta.url)), clip + '/icon.png');
  writeFileSync(clip + '/Info.plist', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>ApplicationBundleVersion</key><integer>1</integer><key>ClassicMode</key><false/><key>ConfigurationIsManaged</key><false/><key>FullScreen</key><true/><key>IconIsPrecomposed</key><true/><key>IconIsScreenShotBased</key><false/><key>IgnoreManifestScope</key><false/><key>IsAppClip</key><false/><key>Orientations</key><integer>0</integer><key>ScenelessBackgroundLaunch</key><false/><key>Title</key><string>${CLIP}</string><key>URL</key><string>${o.base}</string><key>WebClipStatusBarStyle</key><string>UIWebClipStatusBarStyleDefault</string></dict></plist>
`);
  const appium = daemon('appium', ['--port', '4723', '--log-level', 'info', '--allow-insecure', '*:chromedriver_autodownload'], `${o.dir}/appium.log`);
  // окно симулятора открыть до включения: без окна iOS 27 со значка показывает белый экран, а если открыть позже, телефон включается второй раз
  const xcode = (await run('xcode-select', ['-p'])).trim();
  await run('open', ['-Fn', `${xcode}/Applications/Simulator.app`, '--args', '-CurrentDeviceUDID', udid], { soft: true });
  await run('xcrun', ['simctl', 'boot', udid], { soft: true, ms: 300000 });
  await run('xcrun', ['simctl', 'bootstatus', udid, '-b'], { ms: 600000 });
  log('телефон включился');
  await run('xcrun', ['simctl', 'status_bar', udid, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--wifiBars', '3'], { soft: true });
  await until('Appium', 60000, () => http('GET', APPIUM + '/status', undefined, 3000));
  const wdaApp = process.env.WDA_APP;
  const session = () => http('POST', APPIUM + '/session', {
    capabilities: {
      alwaysMatch: {
        platformName: 'iOS', browserName: 'Safari', 'appium:automationName': 'XCUITest', 'appium:udid': udid, 'appium:platformVersion': version,
        'appium:deviceName': dev.model, 'appium:noReset': true,
        'appium:newCommandTimeout': 0, 'appium:wdaLocalPort': 8100,
        'appium:wdaLaunchTimeout': 600000, 'appium:wdaConnectionTimeout': 600000, 'appium:simulatorStartupTimeout': 600000,
        'appium:includeSafariInWebviews': true, 'appium:additionalWebviewBundleIds': ['*'], 'appium:fullContextList': true,
        'appium:webviewConnectTimeout': 60000, 'appium:safariInitialUrl': 'about:blank', 'appium:connectHardwareKeyboard': false, 'appium:showSafariConsoleLog': true,
        ...(wdaApp && existsSync(wdaApp) ? { 'appium:usePreinstalledWDA': true, 'appium:prebuiltWDAPath': wdaApp } : {}),
      },
      firstMatch: [{}],
    },
  }, 480000); // обычно до шести минут; если замолчало дольше, быстрее начать заново
  /** @type {any} */ let s;
  // только что включённый телефон иногда не даёт поставить управление с первого раза
  for (let i = 0; !s; i++) try { s = await session(); } catch (e) { if (i >= 3) throw e; log('управление не завелось, пробую ещё раз'); await wait(15000); }
  const sid = s.sessionId;
  const ap = (/** @type {string} */ m, /** @type {string} */ p, /** @type {any} */ b = undefined, ms = 60000) => http(m, `${APPIUM}/session/${sid}${p}`, b, ms);
  log('управление готово');

  /** Прямой разговор с пальцем: без прослойки быстрее. */
  let wsid = '';
  const wda = async (/** @type {string} */ m, /** @type {string} */ p, /** @type {any} */ b = undefined, ms = 60000) => {
    if (!wsid) wsid = (await fetch(WDA + '/status').then((r) => r.json())).sessionId;
    return http(m, `${WDA}/session/${wsid}${p}`, b, ms);
  };
  let web = '';
  let own = false; // открыто со значка, в своём окне
  /** Перейти к странице приложения (вкладка Safari или запуск со значка). @param {string} path путь в адресе, целиком: соседняя вкладка спит и не отвечает */
  const attach = async (path, ms = 60000) => {
    web = '';
    await until('страница ' + path, ms, async () => {
      const list = await ap('GET', '/contexts');
      // закрытое приложение ещё висит в списке: брать страницу того, что открыто, и только если она отвечает
      const c = [...list].reverse().find((/** @type {any} */ x) => pathOf(x.url) === path && own !== /mobilesafari/.test(x.bundleId ?? 'mobilesafari'));
      if (!c) return false;
      await ap('POST', '/context', { name: c.id });
      await execute('return 1', [], 10000);
      web = c.id;
      return true;
    }, 700);
  };
  const execute = (/** @type {string} */ script, /** @type {any[]} */ args = [], ms = 60000) => ap('POST', '/execute/sync', { script, args }, ms);

  const pointer = (/** @type {any[]} */ actions) => wda('POST', '/actions', { actions: [{ type: 'pointer', id: 'finger1', parameters: { pointerType: 'touch' }, actions }] });
  const predicate = async (/** @type {string} */ value) => {
    const l = await wda('POST', '/elements', { using: 'predicate string', value });
    return l.map((/** @type {any} */ e) => e.ELEMENT ?? Object.values(e)[0]);
  };
  const center = async (/** @type {string} */ el) => { const r = await wda('GET', `/element/${el}/rect`, undefined); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };

  /** @type {any} */ let rec = null;
  const phone = {
    kind: 'ios', version, udid,
    /** точек экрана в одной точке касания */
    scale: 1,
    size: () => until('размер экрана', 30000, async () => { const r = await wda('GET', '/window/size', undefined); return r.width > 0 && { w: r.width, h: r.height }; }),
    /** Открыть адрес в Safari. @param {string} url */
    async open(url) {
      // в той же вкладке, если она есть; иначе как по ссылке из чата
      const same = web && await ap('POST', '/url', { url }).then(() => true, () => false);
      if (same) return;
      own = false;
      // после «закрыть совсем» Safari на этой машине иногда не успевает открыться за отведённое симулятором время
      for (let i = 0; ; i++) {
        try { await run('xcrun', ['simctl', 'openurl', udid, url], { ms: 90000 }); return void await attach(pathOf(url)); } catch (e) { if (i >= 2) throw e; await wait(3000); }
      }
    },
    attach,
    /** @param {string} fn текст функции @param {any[]} args */
    async js(fn, ...args) { return execute(`return (${fn}).apply(null, arguments)`, args); },
    /** @param {string} file */
    async shot(file) { await run('xcrun', ['simctl', 'io', udid, 'screenshot', '--type=jpeg', file], { ms: 60000 }); },
    /** @param {number} x @param {number} y @param {number} ms */
    async tap(x, y, ms = 60) {
      await pointer([{ type: 'pointerMove', duration: 0, x, y, origin: 'viewport' }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: ms }, { type: 'pointerUp', button: 0 }]);
    },
    /** Провести пальцем по точкам. @param {[number, number][]} pts @param {number} ms */
    async drag(pts, ms) {
      const step = Math.round(ms / (pts.length - 1));
      await pointer([
        { type: 'pointerMove', duration: 0, x: pts[0][0], y: pts[0][1], origin: 'viewport' }, { type: 'pointerDown', button: 0 },
        ...pts.slice(1).map(([x, y]) => ({ type: 'pointerMove', duration: step, x, y, origin: 'viewport' })), { type: 'pointerUp', button: 0 },
      ]);
    },
    /** @param {string} text */
    async type(text) { await wda('POST', '/wda/keys', { value: [...text] }, 120000); },
    /** @param {string} name */
    async key(name) {
      if (name === 'enter') return phone.type('\n');
      if (name === 'backspace') return phone.type('\b');
      if (name === 'home') return void await http('POST', `${WDA}/wda/homescreen`, {});
      if (name === 'back') return phone.drag([[2, 400], [120, 400], [300, 400]], 300); // жест «назад» от левого края
      throw new Error('на айфоне нет клавиши ' + name);
    },
    /** @param {boolean} land */
    async rotate(land) { await wda('POST', '/orientation', { orientation: land ? 'LANDSCAPE' : 'PORTRAIT' }); await wait(1200); },
    /** @param {boolean} dark */
    async theme(dark) { await run('xcrun', ['simctl', 'ui', udid, 'appearance', dark ? 'dark' : 'light']); },
    /** @param {string} size normal | big | huge */
    async font(size) { await run('xcrun', ['simctl', 'ui', udid, 'content_size', { normal: 'large', big: 'extra-extra-extra-large', huge: 'accessibility-extra-large' }[size] ?? size]); },
    /** Подписи всего, что видит система (кнопки Safari, меню, клавиатура). */
    async ui() {
      const src = await wda('GET', '/source?format=json', undefined, 120000);
      /** @type {any[]} */ const out = [];
      const walk = (/** @type {any} */ n) => {
        if (n.label && n.isVisible !== '0' && !/^(StaticText|Other|Window|Application)$/.test(n.type)) out.push({ text: `${n.type}: ${n.label}`.slice(0, 80), x: Math.round(n.rect.x + n.rect.width / 2), y: Math.round(n.rect.y + n.rect.height / 2) });
        (n.children ?? []).forEach(walk);
      };
      walk(src);
      return out;
    },
    /** Нажать системную кнопку по подписи. @param {string} label @param {number} [ms] сколько её ждать */
    async uiTap(label, ms = 15000) {
      const esc = label.replace(/["\\]/g, '\\$&');
      const any = (/** @type {string} */ op) => esc.split('|').map((l) => `label ${op}[c] "${l}"`).join(' OR ');
      const el = await until('системная кнопка «' + label + '»', ms, async () => (await predicate(`(${any('==')}) AND visible == 1`))[0] ?? (await predicate(`(${any('CONTAINS')}) AND visible == 1`))[0]);
      const c = await center(el);
      await phone.tap(c.x, c.y);
      return c;
    },
    /** Закрыть приложение совсем. Через управление, а не мимо него: иначе оно решит, что Safari сломался, и откажется нажимать дальше. */
    async kill() {
      web = ''; own = false;
      for (const bundleId of ['com.apple.mobilesafari', 'com.apple.webapp']) {
        await wda('POST', '/wda/apps/terminate', { bundleId }).catch(() => run('xcrun', ['simctl', 'terminate', udid, bundleId], { soft: true }));
      }
    },
    /** Свернуть и вернуться. @param {number} sec */
    async background(sec) {
      const app = (await wda('GET', '/wda/activeAppInfo', undefined)).bundleId;
      await phone.key('home'); await wait(sec * 1000);
      await run('xcrun', ['simctl', 'launch', udid, app], { soft: true });
      await wait(1000);
    },
    /** Открыть со значка на экране «Домой», без панелей Safari: так приложение запускает игрок. */
    async home() {
      await phone.kill();
      await phone.key('home'); await wait(1500);
      await phone.uiTap(CLIP, 150000); // первый взгляд на экран «Домой» у машины занимает до минуты
      await wait(1500);
      own = true;
      await attach(pathOf(o.base), 180000);
    },
    /** @param {string} file */
    async video(file) {
      if (file) { rec = daemon('xcrun', ['simctl', 'io', udid, 'recordVideo', '--codec=h264', '--force', file], `${o.dir}/video.log`); rec.file = file; await wait(1500); return ''; }
      if (!rec) return '';
      const done = new Promise((r) => rec.on('exit', r));
      rec.kill('SIGINT'); await Promise.race([done, wait(15000)]);
      const f = rec.file; rec = null; return f;
    },
    async logs() {
      const l = await ap('POST', '/log', { type: 'safariConsole' }).catch(() => ap('POST', '/se/log', { type: 'safariConsole' })).catch((e) => [{ message: String(e) }]);
      // предупреждение о «interactive-widget» Safari пишет на каждой странице, а сервер героев закрыт нарочно
      return l.map((/** @type {any} */ x) => (typeof x.message === 'string' ? x.message : JSON.stringify(x))).filter((/** @type {string} */ m) => !/interactive-widget|supabase\.co/.test(m)).map((/** @type {string} */ m) => m.slice(0, 400));
    },
    /** Команда симулятору: xcrun simctl … («booted» = этот телефон). @param {string} line */
    sys: (line) => run('xcrun', ['simctl', ...line.split(/\s+/)], { soft: true }),
    wda, ap, execute, predicate, center,
    async close() { appium.kill(); await run('xcrun', ['simctl', 'shutdown', udid], { soft: true }); },
  };
  return phone;
}
