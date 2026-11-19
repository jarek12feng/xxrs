import { relics } from "../equipment";
import { medicines, getMedicine } from "../medicines";
export { medicines } from "../medicines";
export const products = {
  ...medicines,
  foundation: getMedicine("foundation"),
  ward: getMedicine("ward"),
  sword: {
    name: relics.sword.name,
    hint: "装配后增强交锋伤害。筑基后可炼至二阶，增进剑势与吐纳。",
  },
  vial: {
    name: relics.vial.name,
    hint: "装配后减轻交锋承伤。筑基后可炼至二阶，增进护持与吐纳。",
  },
  iron: { name: "玄铁料", hint: "用于刻纹、重铸器纹。坊市常备，可直接购入。" },
} as const;
export type Product = keyof typeof products;
export type Method = "craft" | "buy" | "commission";
export function foundationCost(s: {
  wisdom: number;
  study: number;
  sense: number;
}) {
  return {
    herbs: s.wisdom >= 8 && s.study >= 2 ? 4 : 6,
    stones: s.sense >= 8 ? 8 : 12,
  };
}
