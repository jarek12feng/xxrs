import { get, active } from "./peers/house";
import type { State } from "../world";
import { appraisal, sealedLot } from "./thunder-script";
import type { Page } from "../high-realms/page";
import { actors, lots, smallBidLimit, type Lot, type Patron } from "./fortune";
import { cash, short, history, transfer } from "./holdings";
import { book } from "./market";

export const buyer = { su: "苏婉宁", he: "贺崇", qin: "秦照晚", sect: "照霜门" };
// Su, Qin, He and the sect reserve different sums for their next breakthrough.
const catalogue: Record<Lot, [string, string, number, number, number, number]> =
  {
    ore: ["沉星铁", "炼纹可省一上品，不能代替雷鳞", 3, 10, 7, 5],
    map: ["残潮图", "争潮辨伏，落入贺崇手里则他先出手", 10, 2, 8, 4],
    scroll: ["三家残卷", "可代旧学参悟第三式", 5, 6, 4, 10],
    seed: ["还神莲子", "入园养莲，足百二十年药力可换极品", 7, 3, 5, 9],
    key: ["遗府玉钥", "元婴中期可开遗府争极品，免寻旧图", 8, 9, 8, 11],
  };
export function saleList(s: State) {
  return lots.map(k => {
    const who = s.estate?.history?.lot[k];
    return {
      k, name: catalogue[k][0], purpose: catalogue[k][1], sign: appraisal(s, k),
      owner: !who ? "" : who === "me" ? "入囊" : who === "none" ? "流拍" : buyer[who],
    };
  });
}
function upcoming(s: State) {
  return lots.find((k) => !s.estate?.history?.lot[k]);
}
export function sale(p: Page) {
  const { s, v, b } = p;
  if (v.scene !== "auction") return;
  const k = upcoming(s);
  if (!k) return;
  const { item, price, leader, amount, winner } = quotes(p, k);
  const bid = Math.max(900, price + 300);

  const settle = (id: Patron | "me" | "none", n: number) => {
    const h = history(s);
    h.price = 0;
    h.bidder = "";
    h.lot[k] = id;
    if (id === "none") {
      b.last = item[0] + "无人接价，退回匣中。";
      return;
    }
    if (id === "me") {
      transfer(s, -n);
      b.last = item[0] + "入囊，付了" + cash(n) + "。" +
        (k === sealedLot(s) ? "匣底浮出雷篆！渡三雷时，首合可借雷还击。" : appraisal(s,k) ? "匣底只有空印。" : item[1] + "。");
      return;
    }
    v.funds[id] -= n;
    b.last = buyer[id] + "花了" + cash(n) + "，拿走了" + item[0] + "。" +
      (k === sealedLot(s) ? "匣底一亮，雷篆也归了对方。" : "");
  };
  const add = book(p, "集市");
  const offer = add(
    "lot-" + k,
    item[0] + " · 出" + cash(bid),
    [item[1], appraisal(s, k)].filter(Boolean).join(" · "),
    () => {
      if (leader.cap < bid + 300) settle("me", bid);
      else {
        history(s).price = bid + 300;
        history(s).bidder = leader.id;
        b.last =
          buyer[leader.id] + "举牌压到" + cash(bid + 300) + "。你尚未付石。";
      }
    },
    short(s, bid),
  );
  offer.price = bid;
  add(
    "pass-" + k,
    "略过" + item[0],
    amount < 900 ? "无人应价" : buyer[winner] + "将付" + cash(amount),
    () => settle(amount >= 900 ? winner : "none", amount),
  );
}
function quotes(p: Page, k: Lot, funds = p.v.funds, current = true) {
  const { s } = p;
  const item = catalogue[k],
    price = current ? s.estate?.history?.price ?? 0 : 0;
  const offers = actors
    .map((id, i) => {
      const present = active(s, id) && (id === "sect" || p[id]);
      const home = get(s, id);
      const want =
        (item[2 + i] as number) +
        Number(
          !!home?.level &&
            ((id === "qin" && k === "ore") ||
              (id === "su" && k === "map") ||
              (id === "he" && k === "key")),
        );
      const reserve = { su: 4800, he: 3600, qin: 4200, sect: 3400 }[id];
      const cap = Math.floor((funds[id] - reserve) / 300) * 300;
      return { id, cap: present ? Math.max(0, Math.min(want * 300, cap, smallBidLimit)) : 0 };
    })
    .sort((a, b) => b.cap - a.cap);
  const leader = offers[0]!;
  const standing = current && s.estate?.history?.bidder;
  const held = standing && price >= leader.cap;
  const amount = held ? price : Math.min(leader.cap, Math.max(900, offers[1]!.cap + 300, price));
  return { item, price, leader, amount, winner: held ? standing : leader.id };
}
// Quote unclaimed lots in order. Only the first can have a standing bid.
export function remainingSales(p: Page) {
  const funds = { ...p.v.funds };
  const lot = { ...p.s.estate?.history?.lot };
  let current = true;
  for (const k of lots) {
    if (lot[k]) continue;
    const { winner: id, amount } = quotes(p, k, funds, current);
    current = false;
    if (amount >= 900) {
      funds[id] -= amount;
      lot[k] = id;
    } else lot[k] = "none";
  }
  return { funds, lot };
}
export function finishSale(p: Page) {
  const { funds, lot } = remainingSales(p);
  const h = history(p.s);
  p.v.funds = funds;
  h.lot = lot;
  h.price = 0;
  h.bidder = "";
}
export function saleReport(s: State) {
  if (!s.high || !s.estate?.history) return "";
  const notes = saleList(s).filter(row => row.owner).map(row =>
    row.name + (row.k === sealedLot(s) ? "（雷篆）" : "") + " · " + row.owner);
  const has = (key: string) => s.high!.marks.includes(key);
  const owner = has("copper") ? (has("suTrade") ? "与苏婉宁合拍" : "入囊")
    : has("suTrade") ? buyer.su : has("debt") ? buyer[s.high.rival] : "";
  if (owner) notes.push("引雷铜骨 · " + owner);
  return notes.join("　");
}
