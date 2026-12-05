// Владение транспортом (наземным, водным, космическим) как «вещи-владения»: предыстории дают владение видом транспорта,
// а в правилах для владения нужна запись вещи (ссылки tools проверяются по items). Самих повозок и кораблей здесь нет.
// Когда придёт тред транспорта, эти три записи можно перенести в items/ без смены id.

/** @type {any[]} */
export const vehicleProfs = [
  { id: 'vehicles-land', n: 'Транспорт (сухопутный)', en: 'Vehicles (land)', book: 'phb', cat: 'tool', kind: 'vehicle' },
  { id: 'vehicles-water', n: 'Транспорт (водный)', en: 'Vehicles (water)', book: 'phb', cat: 'tool', kind: 'vehicle' },
  { id: 'vehicles-space', n: 'Транспорт (космос)', en: 'Vehicles (space)', book: 'sais', cat: 'tool', kind: 'vehicle' },
  { id: 'vehicles-air', n: 'Транспорт (воздушный)', en: 'Vehicles (air)', book: 'erlw', cat: 'tool', kind: 'vehicle' },
];
