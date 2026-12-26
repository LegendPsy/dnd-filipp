// Рисунки эффектов живут в браузере; списку нужны только их имена. Здесь ровно то, чего им не хватает в Node при загрузке.
const g = /** @type {any} */ (globalThis);
g.Path2D ??= class { addPath() {} };
g.HTMLElement ??= class {};
g.matchMedia ??= () => ({ matches: false, addEventListener() {} });
