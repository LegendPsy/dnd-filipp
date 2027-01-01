// Андроид: эмулятор Google на Linux, внутри настоящий Chrome. Касания даёт система (adb), в страницу смотрим через отладку Chrome.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { run, daemon, wait, until, pathOf } from './sys.js';
import { finishFrames } from './probe.js';
import { SERVER } from '../../engine/store/cloud.js';

const SDK = process.env.ANDROID_HOME ?? '/usr/local/lib/android/sdk';
// Видеокарты на машине нет, рисует процессор (Mesa). Проверено 2027-01-01 страницей eyes.html, меню и броском кубика на Android 14, 15 и 16:
//   lavapipe + GuestAngle   всё верно, меню 20 кадров в секунду, бросок 7  ← так и живём
//   host + GuestAngle       то же самое, но нужен экран понарошку (Xvfb), и включается дольше
//   swangle_indirect        2,6 и 1 кадр, экран отстаёт от страницы на 5–13 секунд и рвётся на куски: кнопок «не было»
//   host без GuestAngle     30 кадров, но холсты WebGL (кубики) не видны совсем
//   swiftshader_indirect    на Android 14 не видны никакие холсты
// Android 11 с этим не включается, а с swangle и lavapipe эмулятор падает; у него своё в devices.js (поле draw): там зрение верное.
const DRAW = '-gpu lavapipe -feature GuestAngle';
const CDP = 'http://127.0.0.1:9222';
const NO = /^(нет, спасибо|no,? thanks)$/i;

/** @param {import('./devices.js').Device} dev @param {{dir: string, base: string, log: (s: string) => void, realServer?: boolean}} o */
export async function makeAndroid(dev, o) {
  const { log } = o, draw = (process.env.PHONE_DRAW || dev.draw || DRAW).split(' ');
  const adb = (/** @type {string[]} */ ...a) => run('adb', a, { ms: 60000 });
  const sh = (/** @type {string} */ cmd, soft = false) => run('adb', ['shell', cmd], { ms: 60000, soft }).catch(async (e) => {
    if (!/find service|device (offline|not found)|closed|system running/i.test(e.message)) throw e;
    await awake(); // оболочка телефона перезапускается: дождаться и повторить
    return run('adb', ['shell', cmd], { ms: 60000 });
  });
  const [w, h, dpi] = dev.screen ?? [1080, 2400, 420];
  process.env.ANDROID_AVD_HOME = `${o.dir}-avd`; // чтобы создатель и эмулятор искали телефон в одном месте
  mkdirSync(process.env.ANDROID_AVD_HOME, { recursive: true });
  const avd = `${process.env.ANDROID_AVD_HOME}/phone.avd/config.ini`;
  await run('bash', ['-c', `echo no | ${SDK}/cmdline-tools/latest/bin/avdmanager create avd -f -n phone -k '${dev.image}' -d pixel_7`], { ms: 120000 });
  const ini = readFileSync(avd, 'utf8').split('\n')
    .filter((l) => !/^(hw\.lcd|skin\.|hw\.ramSize|disk\.dataPartition|hw\.keyboard|showDeviceFrame|hw\.gpu)/.test(l));
  writeFileSync(avd, ini.concat([
    `hw.lcd.width=${w}`, `hw.lcd.height=${h}`, `hw.lcd.density=${dpi}`, 'hw.ramSize=4096', 'disk.dataPartition.size=6G', 'hw.keyboard=no', 'showDeviceFrame=no', 'hw.gpu.enabled=yes', `hw.gpu.mode=${draw[1]}`,
  ]).join('\n') + '\n');
  const emu = daemon(`${SDK}/emulator/emulator`, ['-avd', 'phone', '-no-window', '-no-audio', '-no-boot-anim', '-no-snapshot', '-change-locale', 'ru-RU', ...draw, '-camera-back', 'none', '-cores', '4'], `${o.dir}/emulator.log`);
  let dead = '';
  emu.on('exit', (c, sig) => { dead = `эмулятор выключился (${c ?? sig})`; log(dead + '\n' + readFileSync(`${o.dir}/emulator.log`, 'utf8').slice(-3000)); });
  await run('adb', ['start-server']);
  // Android 14 после первого включения иногда сам перезапускает оболочку, поэтому «включился» = службы на месте три секунды подряд
  const awake = async () => {
    let ok = 0;
    await until('андроид включится', 420000, async () => {
      if (dead) return true;
      const s = await sh('getprop sys.boot_completed; service check activity; service check package; pm path com.android.chrome', true);
      ok = /^1/.test(s) && (s.match(/: found/g) ?? []).length === 2 && s.includes('package:') ? ok + 1 : 0;
      return ok >= 3;
    }, 1000);
  };
  await awake();
  if (dead) throw new Error(dead);
  log('телефон включился');
  const version = (await sh('getprop ro.build.version.release')).trim();
  await adb('root').catch(() => ''); await wait(1500); await run('adb', ['wait-for-device'], { ms: 60000 });
  const chrome = /versionName=(\S+)/.exec(await sh('dumpsys package com.android.chrome | grep versionName', true))?.[1] ?? 'нет';
  log(`Android ${version}, Chrome ${chrome}`);
  // сервер героев закрыт всегда, если его не попросили словом: забыть закрыть нельзя (2027-01-01 опыт в обход пульта создал там чужих героев)
  const block = o.realServer ? '' : `MAP ${new URL(SERVER.url).hostname} 127.0.0.1:9`;
  writeFileSync(`${o.dir}/flags`, `chrome --disable-fre --no-first-run --no-default-browser-check --remote-allow-origins=* --host-resolver-rules="${block}"\n`);
  await adb('push', `${o.dir}/flags`, '/data/local/tmp/chrome-command-line'); await sh('chmod 644 /data/local/tmp/chrome-command-line');
  await sh('am set-debug-app --persistent com.android.chrome');
  await sh('settings put secure show_ime_with_hard_keyboard 1; settings put system screen_off_timeout 1800000; svc power stayon true; settings put global policy_control immersive.preconfirms=*; settings put secure immersive_mode_confirmations confirmed', true);
  await sh('pm grant com.android.chrome android.permission.POST_NOTIFICATIONS', true);

  /** @type {WebSocket|null} */ let ws = null;
  /** @type {string[]} */ let console_ = [];
  let id = 0;
  /** @type {Map<number, (v: any) => void>} */ const asks = new Map();
  /** @param {string} method @param {any} [params] @returns {Promise<any>} */
  const cdp = (method, params = {}) => new Promise((ok, no) => {
    if (!ws || ws.readyState !== 1) return no(new Error('нет связи со страницей'));
    const n = ++id;
    const t = setTimeout(() => { asks.delete(n); no(new Error('страница не ответила: ' + method)); }, 60000);
    asks.set(n, (m) => { clearTimeout(t); if (m.error) no(new Error(m.error.message)); else ok(m.result); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  /** @param {string} path путь в адресе, целиком */
  const attach = async (path, ms = 60000) => {
    ws?.close(); ws = null;
    await until('страница ' + path, ms, async () => {
      await adb('forward', 'tcp:9222', 'localabstract:chrome_devtools_remote');
      const list = /** @type {any[]} */ (await fetch(CDP + '/json', { signal: AbortSignal.timeout(4000) }).then((r) => r.json()));
      const p = list.find((x) => x.type === 'page' && pathOf(x.url) === path);
      if (!p) return false;
      const s = new WebSocket(p.webSocketDebuggerUrl);
      await new Promise((ok, no) => { s.onopen = ok; s.onerror = () => no(new Error('страница не пустила')); });
      s.onmessage = (e) => {
        const m = JSON.parse(String(e.data));
        if (m.id) { asks.get(m.id)?.(m); asks.delete(m.id); }
        else if (m.method === 'Runtime.exceptionThrown') console_.push('ошибка: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 400));
        else if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type)) console_.push(m.params.type + ': ' + m.params.args.map((/** @type {any} */ a) => a.value ?? a.description).join(' ').slice(0, 300));
      };
      ws = s;
      await cdp('Runtime.enable'); await cdp('Page.enable');
      await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${finishFrames})()` });
      // страница открылась раньше, чем мы к ней подошли: открыть ещё раз, уже с ожиданием видеокарты
      const has = await cdp('Runtime.evaluate', { expression: '!!window.__finish', returnByValue: true });
      if (!has.result.value) { await cdp('Page.reload'); await until('страница откроется заново', 20000, async () => (await cdp('Runtime.evaluate', { expression: '!!window.__finish', returnByValue: true })).result.value, 300); }
      return true;
    }, 700);
  };
  const xml = async () => { await sh('rm -f /sdcard/ui.xml; timeout 15 uiautomator dump /sdcard/ui.xml', true); return sh('cat /sdcard/ui.xml 2>/dev/null', true); };
  const nodes = async () => [...(await xml()).matchAll(/<node [^>]*>/g)].map(([n]) => {
    const a = (/** @type {string} */ k) => (new RegExp(` ${k}="([^"]*)"`).exec(n)?.[1] ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    const b = /\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/.exec(a('bounds'))?.slice(1).map(Number) ?? [0, 0, 0, 0];
    return { label: a('text') || a('content-desc'), type: a('class').split('.').pop(), click: a('clickable') === 'true', x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 };
  }).filter((n) => n.label);

  /** @type {any} */ let rec = null;
  let own = false; // открыто со значка, в своём окне
  const phone = {
    kind: 'android', version: `${version}, Chrome ${chrome}`,
    scale: dpi / 160,
    async size() { const m = /(\d+)x(\d+)/.exec(await sh('wm size')); return { w: Number(m?.[1]) / phone.scale, h: Number(m?.[2]) / phone.scale }; },
    /** @param {string} url */
    async open(url) {
      await adb('reverse', `tcp:${new URL(url).port || 80}`, `tcp:${new URL(url).port || 80}`).catch(() => '');
      // Chrome мог остаться свёрнутым: сначала вернуть его на экран
      if (ws?.readyState === 1 && !own) await sh('am start -W --activity-clear-top -n com.android.chrome/com.google.android.apps.chrome.Main', true);
      if (ws?.readyState === 1 && await cdp('Page.navigate', { url }).then(() => true, () => false)) return void await wait(300);
      // первый запуск Chrome на новой машине иногда теряет адрес: тогда просим ещё раз
      for (const end = Date.now() + 150000; ;) {
        try {
          await sh(`am start -W -a android.intent.action.VIEW -d '${url}' -p com.android.chrome`);
          return void await attach(pathOf(url), 25000);
        } catch (e) { if (Date.now() > end) throw e; await wait(4000); await awake(); }
      }
    },
    attach,
    /** @param {string} fn @param {any[]} args */
    async js(fn, ...args) {
      const r = await cdp('Runtime.evaluate', { expression: `(${fn}).apply(null, ${JSON.stringify(args)})`, returnByValue: true, awaitPromise: true, userGesture: false });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    /** @param {string} file */
    async shot(file) { writeFileSync(file, await run('adb', ['exec-out', 'screencap', '-p'], { raw: true })); },
    /** @param {number} x @param {number} y @param {number} ms */
    async tap(x, y, ms = 60) {
      const [a, b] = [Math.round(x * phone.scale), Math.round(y * phone.scale)];
      await sh(ms <= 100 ? `input tap ${a} ${b}` : `input swipe ${a} ${b} ${a} ${b} ${ms}`);
    },
    /** @param {[number, number][]} pts @param {number} ms */
    async drag(pts, ms) {
      const p = pts.map(([x, y]) => [Math.round(x * phone.scale), Math.round(y * phone.scale)]);
      if (p.length === 2) return void await sh(`input touchscreen swipe ${p[0].join(' ')} ${p[1].join(' ')} ${ms}`);
      const steps = [`input motionevent DOWN ${p[0].join(' ')}`, ...p.slice(1).map((q) => `input motionevent MOVE ${q.join(' ')}`), `input motionevent UP ${p[p.length - 1].join(' ')}`];
      await sh(steps.join('; '));
    },
    /** @param {string} text */
    async type(text) { await cdp('Input.insertText', { text }); },
    /** @param {string} name */
    async key(name) {
      const code = { enter: 66, backspace: 67, home: 3, back: 4 }[name];
      if (!code) throw new Error('нет клавиши ' + name);
      await sh(`input keyevent ${code}`); await wait(400);
    },
    /** @param {boolean} land */
    async rotate(land) { await sh(`settings put system accelerometer_rotation 0; settings put system user_rotation ${land ? 1 : 0}`); await wait(1500); },
    /** @param {boolean} dark */
    async theme(dark) { await sh(`cmd uimode night ${dark ? 'yes' : 'no'}`); },
    /** @param {string} size */
    async font(size) { await sh(`settings put system font_scale ${{ normal: '1.0', big: '1.3', huge: '1.8' }[size] ?? size}`); },
    async ui() { return (await nodes()).map((n) => ({ text: `${n.type}: ${n.label}`.slice(0, 80), x: Math.round(n.x / phone.scale), y: Math.round(n.y / phone.scale) })); },
    /** @param {string} label */
    async uiTap(label) {
      const l = label.toLowerCase().split('|');
      const n = /** @type {any} */ (await until('системная кнопка «' + label + '»', 20000, async () => {
        const all = await nodes();
        const no = all.find((x) => NO.test(x.label));
        if (no && !l.includes(no.label.toLowerCase())) { await sh(`input tap ${Math.round(no.x)} ${Math.round(no.y)}`); return false; }
        return all.find((x) => l.includes(x.label.toLowerCase())) ?? all.find((x) => l.some((t) => x.label.toLowerCase().includes(t)));
      }));
      await sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`);
      return { x: n.x / phone.scale, y: n.y / phone.scale };
    },
    async kill() { ws?.close(); ws = null; own = false; await sh('am force-stop com.android.chrome'); },
    /** @param {number} sec */
    async background(sec) { await phone.key('home'); await wait(sec * 1000); await sh('am start -W -n com.android.chrome/com.google.android.apps.chrome.Main'); await wait(1000); },
    /** Поставить значок через меню Chrome, как игрок, и открыть с него. */
    async home() {
      if (!phone.icon) {
        await phone.open(o.base); await wait(2500);
        await phone.uiTap('Customize and control Google Chrome|Настройка и управление Google Chrome|Настройки и управление Google Chrome|Персонализация и управление Google Chrome|More options|Ещё'); await wait(700);
        await phone.uiTap('Add to Home screen|Install app|Добавить на гл|Установить приложение');
        // дальше одно-три окна, у каждого Chrome свои: жать «Установить» или «Добавить», пока экран телефона не спросит последним
        await until('значок поставится', 60000, async () => {
          await wait(1500);
          const all = await nodes();
          const put = all.find((n) => n.type === 'Button' && /^(add to home screen|add automatically|добавить на главный экран|добавить автоматически)$/i.test(n.label));
          const go = put ?? all.filter((n) => /^(install|add|установить|добавить)$/i.test(n.label)).pop();
          if (go) await sh(`input tap ${Math.round(go.x)} ${Math.round(go.y)}`);
          return !!put;
        });
        await wait(2500);
        phone.icon = true;
      }
      await phone.kill();
      await phone.key('home'); await wait(1500);
      await phone.uiTap('Герой');
      own = true;
      await wait(3000);
      await attach(pathOf(o.base));
    },
    icon: false,
    /** @param {string} file */
    async video(file) {
      if (file) { rec = daemon('adb', ['shell', 'screenrecord', '--bit-rate', '6000000', '/sdcard/v.mp4'], `${o.dir}/video.log`); rec.file = file; await wait(1000); return ''; }
      if (!rec) return '';
      await sh('pkill -INT screenrecord', true); await wait(2500);
      await adb('pull', '/sdcard/v.mp4', rec.file);
      const f = rec.file; rec = null; return f;
    },
    async logs() { const l = console_; console_ = []; return l; },
    /** Убрать с дороги окно Chrome «включите уведомления»: оно выскакивает при первом открытии и закрывает страницу. */
    async clear() {
      const no = (await nodes()).find((x) => NO.test(x.label));
      if (no) { await sh(`input tap ${Math.round(no.x)} ${Math.round(no.y)}`); await wait(800); }
    },
    /** Команда самой системе. @param {string} line */
    sys: (line) => sh(line, true),
    cdp, sh, adb,
    async close() { await run('adb', ['emu', 'kill'], { soft: true }); },
  };
  return phone;
}
