// Для проверки типов sw-src.js: эти две строки дописывает tools/stamp.js при сборке sw.js.
declare const VERSION: string;
declare const FILES: Record<string, string>;
/** Файлы скинов: приходят на телефон, только когда понадобились. */
declare const LATER: Record<string, string>;
