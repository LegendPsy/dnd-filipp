// @ts-check
// По какому столу работает инструмент: набор собирает тот же rules/table.js, что и приложение.
//   без параметра              основа, как в приложении у нового героя
//   --table 2024               всё, что внесено из книг 2024 года
//   --table feat:lucky=2024,book:tce=no   исключения, как в house.mix
import { makeRules } from '../engine/format/check.js';
import { tableRules } from '../rules/table.js';

/** Вынуть --table из списка параметров. @param {string[]} args меняется @returns {{bundle: any, rules: any, who: {edition: string, house?: any}}} */
export function tableArg(args) {
  const i = args.indexOf('--table'), say = i < 0 ? '' : args.splice(i, 2)[1] || '';
  const who = /^\d{4}$/.test(say) ? { edition: say } : { edition: '2014', ...(say ? { house: { mix: Object.fromEntries(say.split(',').map((x) => x.split('='))) } } : {}) };
  const bundle = tableRules(who);
  return { bundle, rules: makeRules(bundle), who };
}
