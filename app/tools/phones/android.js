// Андроид: эмулятор Google на Linux, внутри настоящий Chrome. Касания даёт система (adb), в страницу смотрим через отладку Chrome.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { run, daemon, wait, until } from './sys.js';

const SDK = process.env.ANDROID_HOME ?? '/usr/local/lib/android/sdk';
const CDP = 'http://127.0.0.1:9222';

/** @param {import('./devices.js').Device} dev @param {{dir: string, log: (s: string) => void, block: string[]}} o */
export async function makeAndroid(dev, o) {
  const { log } = o;
  const adb = (/** @type {string[]} */ ...a) => run('adb', a, { ms: 60000 });
  const sh = (/** @type {string} */ cmd, soft = false) => run('adb', ['shell', cmd], { ms: 60000, soft });
  const [w, h, dpi] = dev.screen ?? [1080, 2400, 420];
  process.env.ANDROID_AVD_HOME = `${o.dir}-avd`; // чтобы создатель и эмулятор искали телефон в одном месте
  mkdirSync(process.env.ANDROID_AVD_HOME, { recursive: true });
  const avd = `${process.env.ANDROID_AVD_HOME}/phone.avd/config.ini`;
  await run('bash', ['-c', `echo no | ${SDK}/cmdline-tools/latest/bin/avdmanager create avd -f -n phone -k '${dev.image}' -d pixel_7`], { ms: 120000 });
  const ini = readFileSync(avd, 'utf8').split('\n')
    .filter((l) => !/^(hw\.lcd|skin\.|hw\.ramSize|disk\.dataPartition|hw\.keyboard|showDeviceFrame|hw\.gpu)/.test(l));
  writeFileSync(avd, ini.concat([
    `hw.lcd.width=${w}`, `hw.lcd.height=${h}`, `hw.lcd.density=${dpi}`, 'hw.ramSize=4096', 'disk.dataPartition.size=6G', 'hw.keyboard=no', 'showDeviceFrame=no', 'hw.gpu.enabled=yes', 'hw.gpu.mode=swiftshader_indirect',
  ]).join('\n') + '\n');
  const emu = daemon(`${SDK}/emulator/emulator`, ['-avd', 'phone', '-no-window', '-no-audio', '-no-boot-anim', '-no-snapshot', '-gpu', 'swiftshader_indirect', '-camera-back', 'none', '-cores', '4'], `${o.dir}/emulator.log`);
  let dead = '';
  emu.on('exit', (c) => { dead = `эмулятор не запустился (${c})`; });
  await run('adb', ['start-server']);
  await until('андроид включится', 420000, async () => dead || (await sh('getprop sys.boot_completed', true)).trim() === '1', 1000);
  if (dead) throw new Error(dead);
  log('телефон включился');
  const version = (await sh('getprop ro.build.version.release')).trim();
  await adb('root').catch(() => ''); await wait(1500); await run('adb', ['wait-for-device'], { ms: 60000 });
  const chrome = /versionName=(\S+)/.exec(await sh('dumpsys package com.android.chrome | grep versionName', true))?.[1] ?? 'нет';
  log(`Android ${version}, Chrome ${chrome}`);
  const block = o.block.map((b) => `MAP ${b} 127.0.0.1:9`).join(',');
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
  /** @param {string} part */
  const attach = async (part, ms = 60000) => {
    ws?.close(); ws = null;
    await until('страница ' + part, ms, async () => {
      await adb('forward', 'tcp:9222', 'localabstract:chrome_devtools_remote');
      const list = /** @type {any[]} */ (await fetch(CDP + '/json', { signal: AbortSignal.timeout(4000) }).then((r) => r.json()));
      const p = list.find((x) => x.type === 'page' && x.url.includes(part));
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
      return true;
    }, 700);
  };
  const xml = async () => { await sh('uiautomator dump /sdcard/ui.xml', true); return sh('cat /sdcard/ui.xml'); };
  const nodes = async () => [...(await xml()).matchAll(/<node [^>]*>/g)].map(([n]) => {
    const a = (/** @type {string} */ k) => (new RegExp(` ${k}="([^"]*)"`).exec(n)?.[1] ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    const b = /\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/.exec(a('bounds'))?.slice(1).map(Number) ?? [0, 0, 0, 0];
    return { label: a('text') || a('content-desc'), type: a('class').split('.').pop(), click: a('clickable') === 'true', x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 };
  }).filter((n) => n.label);

  /** @type {any} */ let rec = null;
  const phone = {
    kind: 'android', version: `${version}, Chrome ${chrome}`,
    scale: dpi / 160,
    async size() { const m = /(\d+)x(\d+)/.exec(await sh('wm size')); return { w: Number(m?.[1]) / phone.scale, h: Number(m?.[2]) / phone.scale }; },
    /** @param {string} url */
    async open(url) {
      await adb('reverse', `tcp:${new URL(url).port || 80}`, `tcp:${new URL(url).port || 80}`).catch(() => '');
      await sh(`am start -W -n com.android.chrome/com.google.android.apps.chrome.Main -a android.intent.action.VIEW -d '${url}'`);
      await attach(new URL(url).pathname);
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
      const l = label.toLowerCase();
      const n = /** @type {any} */ (await until('системная кнопка «' + label + '»', 20000, async () => { const all = await nodes(); return all.find((x) => x.label.toLowerCase() === l) ?? all.find((x) => x.label.toLowerCase().includes(l)); }));
      await sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`);
      return { x: n.x / phone.scale, y: n.y / phone.scale };
    },
    async kill() { await sh('am force-stop com.android.chrome'); },
    /** @param {number} sec */
    async background(sec) { await phone.key('home'); await wait(sec * 1000); await sh('am start -W -n com.android.chrome/com.google.android.apps.chrome.Main'); await wait(1000); },
    async home() { throw new Error('значок на андроиде ставится через меню Chrome'); },
    /** @param {string} file */
    async video(file) {
      if (file) { rec = daemon('adb', ['shell', 'screenrecord', '--bit-rate', '6000000', '/sdcard/v.mp4'], `${o.dir}/video.log`); rec.file = file; await wait(1000); return ''; }
      if (!rec) return '';
      await sh('pkill -INT screenrecord', true); await wait(2500);
      await adb('pull', '/sdcard/v.mp4', rec.file);
      const f = rec.file; rec = null; return f;
    },
    async logs() { const l = console_; console_ = []; return l; },
    cdp, sh, adb,
    async close() { await run('adb', ['emu', 'kill'], { soft: true }); },
  };
  return phone;
}
