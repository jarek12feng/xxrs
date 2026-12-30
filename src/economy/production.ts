import type { Page } from "../high-realms/page";
import { usableVein } from "../abode/cycles";
import { built } from "../abode/state";
import { cash, knows, record, transfer } from "./holdings";
import { openMarket, type specialty } from "./livelihood";

// The merchant takes either a completed lot or a personal commission, once
// per stage. The lot uses the same stored resource as medicine or combat.
export function deliverStock(p: Page, offer: ReturnType<typeof specialty>) {
  const { s, b, main } = p;
  const a = s.abode;
  if (!a) return;
  const crop = main === "spring";
  const pair = crop && s.realm === 2;
  const plants = pair ? 2 : 1;
  if (
    crop
      ? a.fruit < plants
      : !a.charge || a.mode !== (main === "blade" ? "sword" : "star")
  )
    return;
  const legacy = knows(s, "seeded");
  const vein =
    s.realm === 3 &&
    usableVein(s) &&
    knows(s, "guarded") &&
    a.mode !== "sell" &&
    a.mode !== "crystal";
  const upper = s.realm === 2 ? 0 : vein ? 3 : 2;
  const product = {
    blade: "封存剑池锋芒",
    breath: "拓下观星图",
    spring: pair ? "交两株药合炼一炉" : "交一株园中灵药",
  }[main];
  const amount =
    offer.amount + (crop && !pair ? 3600 : 1200) + (legacy ? 1200 : 0);
  const order = p.add(
    "deliverStock",
    product,
    cash(amount) +
      (upper ? "、" + upper + "上品" : "") +
      (vein ? " · 含守脉分成一上品" : "") +
      (legacy ? " · 含旧坊名款12中品" : "") +
      (pair ? " · 用两株" : crop ? " · 用一株" : " · 下战不再借势") +
      " · 抵此阶委托",
    () => {
      openMarket(s).orders--;
      if (crop) a.fruit -= plants;
      else {
        a.charge = 0;
        a.since = s.month;
      }
      record(s, offer.material);
      transfer(s, amount, upper);
      b.cue = "vault-bronze";
      b.last =
        (legacy
          ? "商行认出晴川旧款，添了一封灵石。"
          : "商行当面验过货，摘下了委托牌。") +
        (vein ? "无春泉这季又分得一枚上品。" : "");
    },
  );
  order.side = true;
  order.section = "集市";
}

export function renewalYears(s: Page["s"]) {
  return knows(s, "seeded") || built(s, "stars") ? 6 : 4;
}
