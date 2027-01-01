import { auctionSchedule } from "../auction/venues";
import type { Page } from "./page";
import { appraiseWithMirror } from "./mirror";
import { people, type Person, type Second } from "./state";
type Lot = Second["lot"];
const goods = { crystal: "沉纹矿晶", mirror: "照隙镜", medicine: "凝露芝心" };
export function acquire(p: Page, count = 1) {
  p.g.medicine += count;
  p.g.gathered += count;
}
// Only the unopened transfer casket still holds the second bud in its wax seal.
function appraisal(p: Page) {
  if (p.main === "spring") return "长春诀探得封蜡中另有一蕊";
  if (appraiseWithMirror(p.s))
    return "照隙镜映出封蜡中的第二蕊";
  return "";
}
function purpose(p: Page, lot: Lot) {
  if (lot === "crystal") return "可重铸二阶主器";
  if (lot === "mirror") return "断潮合印免阵资，可辨药匣暗蕊";
  return appraisal(p) ? "双蕊可供两炉" : "一月取芝心，免闯药圃";
}
function rivalUse(lot: Lot, buyer: Person) {
  if (lot === "medicine") return "芝心已入炉。";
  if (lot === "crystal")
    return buyer === "he" ? "贺崇将矿晶嵌进剑锋。" : "秦照晚以矿晶引火入听雪。";
  return buyer === "ye" ? "叶照把阵钉扣上照隙镜。" : "苏婉宁以照隙镜补盘，水面映出双月。";
}
export function bidder(v: Second, lot: Lot): Person {
  if (lot === "medicine")
    return v.holder === "he" || v.cash.he < 400 ? "liu" : "he";
  if (lot === "mirror") return v.flags.pan ? "ye" : "su";
  return v.flags.furnace ? "he" : "qin";
}
function settleLot(v: Second, lot: Lot, n: number) {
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
}
export function unattendedLot(v: Second, lot: "mirror" | "crystal") {
  const buyer = bidder(v, lot);
  const price = Math.min(lot === "mirror" ? 180 : 160, 20 * Math.floor(v.cash[buyer] / 20));
  if (price < 100) return goods[lot] + "流拍。";
  settleLot(v, lot, price);
  return price + " 石落槌，" + rivalUse(lot, buyer);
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
    people[buyer] + "出 " + start + " 石 · 余 " + (v.due - s.month) +
      " 月 · " + purpose(p, lot) +
      (lot !== "medicine" && f.free && v.due === s.month + 1
        ? " · 归来免炉已过，另付360石" : ""),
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
    s.stones < start + 20 ? "首口还差 " + (start + 20 - s.stones) + " 石" : "",
    1,
  );
}
export function market(p: Page) {
  const { v, s, f, go, add, show, pay, cost } = p;
  if (v.scene !== "market") return;
  const lot = v.lot,
    buyer = bidder(v, lot);
  const seller = lot === "medicine" && v.holder !== "none" ? v.holder : "hall";
  const insight = lot === "medicine" ? appraisal(p) : "";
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
      if (mine) acquire(p, insight ? 2 : 1);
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
        (!mine ? rivalUse(lot, buyer)
          : insight ? insight + "。你沿蜡纹分封两蕊，足开两炉。"
          : lot === "mirror" ? "镜背显出断潮闸纹。合印时御镜可省阵资。"
          : lot === "crystal" ? "矿晶可重铸灵剑或灵瓶。"
          : "芝心封好，足开一炉。"),
      "vault-bronze",
    );
  }
  show(
    "晴川 · " + goods[lot],
    (lot === "mirror" ? "玉柄垂穗，铜镜里映着一道水纹。" : insight ? insight + "。" : "") +
      people[buyer] +
      "出到 " +
      v.bid +
      " 石。" +
      (buyer === "su"
        ? "“我的盘还裂着，这面镜子我得带回去。”"
        : buyer === "he"
          ? lot === "crystal" ? "贺崇横剑比了比晶纹。“只差这一截锋。”" : "贺崇左手举牌，解开了腰边的药囊。"
          : buyer === "ye"
            ? "叶照把阵钉贴上镜背。钉影悄然没入镜中。"
          : "桌上只剩最后一张卖契。再无人应价，就要交割了。"),
    "market-hall",
    people[buyer],
  );
  for (const step of [20, 80]) {
    const n = v.bid + step;
    add(
      "up" + step,
      "出 " + n + " 石",
      purpose(p, lot) + " · 被压价不扣钱",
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
  add("pass", "收牌", people[buyer] + "得" + goods[lot] + " · 不再转卖", () =>
    close(false, v.bid),
  );
}
