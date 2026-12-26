// Виртуальные телефоны для проверок. Все живут на бесплатных машинах GitHub:
// айфоны на Mac (симулятор Apple, настоящий Safari этой версии iOS), андроиды на Linux (эмулятор Google, настоящий Chrome).
// Имя слева пишут в команде: node tools/phones/phone.js start iphone,android

/**
 * @typedef {Object} Device
 * @property {'ios'|'android'} kind
 * @property {string} machine  на какой машине GitHub работает
 * @property {string} what     что это за телефон, словами
 * @property {string} [model]  айфон: название модели у Apple
 * @property {string} [os]     айфон: начало номера iOS («27» = самая свежая 27.x на машине)
 * @property {string} [image]  андроид: образ системы
 * @property {[number, number, number]} [screen]  андроид: ширина и высота в точках экрана, плотность (dpi)
 */

/** @type {Record<string, Device>} */
export const DEVICES = {
  'iphone': { kind: 'ios', machine: 'xcode-27', model: 'iPhone 18 Pro', os: '27', what: 'айфон 18 Pro, iOS 27: главный, как у Алексея' },
  'iphone-max': { kind: 'ios', machine: 'xcode-27', model: 'iPhone 18 Pro Max', os: '27', what: 'самый большой айфон, iOS 27' },
  'iphone-26': { kind: 'ios', machine: 'macos-26', model: 'iPhone 17', os: '26', what: 'айфон 17, прошлая система iOS 26' },
  'iphone-small': { kind: 'ios', machine: 'macos-26', model: 'iPhone SE (3rd generation)', os: '26', what: 'айфон SE, самый маленький экран, кнопка «Домой», iOS 26' },
  'iphone-18': { kind: 'ios', machine: 'macos-15', model: 'iPhone 16', os: '18', what: 'айфон 16, старая система iOS 18' },
  'ipad': { kind: 'ios', machine: 'xcode-27', model: 'iPad Air 11-inch (M4)', os: '27', what: 'айпад 11 дюймов, iOS 27' },
  'android': { kind: 'android', machine: 'ubuntu-latest', image: 'system-images;android-36;google_apis;x86_64', screen: [1080, 2400, 420], what: 'большой андроид (как Pixel 9), Android 16' },
  'android-small': { kind: 'android', machine: 'ubuntu-latest', image: 'system-images;android-34;google_apis;x86_64', screen: [1080, 2220, 480], what: 'узкий андроид 360 точек (как Galaxy S8 и дешёвые Samsung), Android 14' },
  'android-old': { kind: 'android', machine: 'ubuntu-latest', image: 'system-images;android-30;google_apis;x86_64', screen: [1080, 2340, 440], what: 'старый андроид 11 со старым Chrome' },
  'android-tablet': { kind: 'android', machine: 'ubuntu-latest', image: 'system-images;android-35;google_apis;x86_64', screen: [2560, 1600, 320], what: 'планшет на андроиде, Android 15' },
};

/** Наборы: одно слово вместо списка. @type {Record<string, string[]>} */
export const SETS = {
  main: ['iphone', 'android'],
  all: Object.keys(DEVICES),
};

/** Разбирает «iphone,android» или «main». @param {string} text @returns {string[]} */
export function pickDevices(text) {
  const names = text.split(',').map((s) => s.trim()).filter(Boolean).flatMap((s) => SETS[s] ?? [s]);
  const bad = names.filter((n) => !DEVICES[n]);
  if (bad.length || !names.length) {
    throw new Error(`Нет такого телефона: ${bad.join(', ') || '(пусто)'}. Есть: ${Object.keys(DEVICES).join(', ')}; наборы: ${Object.keys(SETS).join(', ')}`);
  }
  return [...new Set(names)];
}
