import { auctionSchedule } from "../auction/venues";
import type { Page } from "./page";
import { people, type Person, type Second } from "./state";
type Lot = Second["lot"];
const goods = { crystal: "沉纹矿晶", mirror: "照隙镜", medicine: "凝露芝心" };
export function acquire(p: Page) {
  p.g.medicine++;
  p.g.gathered++;
}
export function bidder(v: Second, lot: Lot): Person {
  if (lot === "medicine")
    return v.holder === "he" || v.cash.he < 400 ? "liu" : "he";
  if (lot === "mirror") return v.flags.pan ? "ye" : "su";
  return v.flags.furnace ? "he" : "qin";
}
export function settleLot(v: Second, lot: Lot, n: number) {
  const buyer = bidder(v, lot);
  const seller = lot === "medicine" && v.holder !== "none" ? v.holder : "hall";
  v.cash[buyer] -= n;
  v.cash[seller] += n;
  if (lot === "crystal") {
    v.flags.bought = true;
    if (buyer === "qin") v.flags.furnace = true;
    else v.flags.forged = true;
  }
  if (lot === "mirror") v.mirror = buyer;
  if (lot === "medicine") v.holder = "none";
  return people[buyer];
}
export function auction(p: Page, lot: Lot) {
  const { v, s, f, go, add, roll } = p;
  const buyer = bidder(v, lot);
  const start = lot === "medicine" ? 400 : 100;
  if (v.cash[buyer] < start || s.month >= v.due) return;
  const schedule = auctionSchedule(s.month + 1, "foundation");
  const when =
    schedule.opens <= s.month + 1
      ? "晴川竞拍"
      : s.month >= schedule.announces
        ? "会前议价"
        : "私下议价";
  add(
    "bid" + lot,
    when + " · " + goods[lot],
    people[buyer] +
      "应价 · " +
      start +
      " 石起 · 尚余 " +
      (v.due - s.month) +
      " 月",
    () => {
      v.lot = lot;
      v.bid = start;
      const want =
        (lot === "medicine" ? 480 : lot === "crystal" ? 160 : 180) +
        20 * Math.floor(roll() / 22) +
        (lot === "mirror" && f.snatch ? 60 : 0);
      v.ceiling = Math.max(
        start,
        Math.min(Math.floor(v.cash[buyer] / 20) * 20, want),
      );
      go("market", people[buyer] + "举起了号牌。", "vault-bronze");
    },
    s.stones < start + 20 ? "备足 " + (start + 20) + " 石再去" : "",
    1,
  );
}
export function market(p: Page) {
  const { v, s, f, go, add, show, pay, cost } = p;
  if (v.scene !== "market") return;
  const lot = v.lot,
    buyer = bidder(v, lot);
  const seller = lot === "medicine" && v.holder !== "none" ? v.holder : "hall";
  function close(mine: boolean, n: number) {
    if (mine) pay(n, seller);
    else settleLot(v, lot, n);
    if (mine && lot === "mirror") {
      v.mirror = "me";
      s.treasures.owned.mirror = Math.max(1, s.treasures.owned.mirror);
      if (
        !s.treasures.equipped.includes("mirror") &&
        !s.treasures.equipped.length
      )
        s.treasures.equipped.push("mirror");
    }
    if (mine && lot === "crystal") {
      f.bought = f.ore = true;
      s.itemGrowth.ore++;
      s.itemGrowth.collected++;
    }
    if (lot === "medicine") {
      v.holder = "none";
      if (mine) acquire(p);
    }
    v.bid = v.ceiling = 0;
    go(
      lot === "medicine" ? "medicine" : "commission",
      (mine ? "你" : people[buyer]) +
        "以 " +
        n +
        " 石取走" +
        goods[lot] +
        "。" +
        (!mine && lot === "medicine" ? "芝心已入炉。" : ""),
      "vault-bronze",
    );
  }
  show(
    "晴川 · " + goods[lot],
    people[buyer] +
      "出到 " +
      v.bid +
      " 石。" +
      (buyer === "su"
        ? "“我的盘还裂着，这面镜子我得带回去。”"
        : buyer === "he"
          ? "贺崇左手举牌，解开了腰边的药囊。"
          : "桌上只剩最后一张卖契。再无人应价，就要交割了。"),
    "market-hall",
    people[buyer],
  );
  for (const step of [20, 80]) {
    const n = v.bid + step;
    add(
      "up" + step,
      "出 " + n + " 石",
      "若被压价，无须付钱",
      () => {
        if (n >= v.ceiling) close(true, n);
        else {
          v.bid = n + 20;
          go("market", people[buyer] + "又加了二十。", "vault-bronze");
        }
      },
      cost(n),
    );
  }
  add("pass", "收牌", people[buyer] + "得" + goods[lot], () =>
    close(false, v.bid),
  );
}
