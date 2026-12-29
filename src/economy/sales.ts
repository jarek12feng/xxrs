import { get, active } from "./peers/house";
import type { State } from "../world";
import { page } from "../high-realms/page";
import type { Page } from "../high-realms/page";
import { actors, lots, type Lot, type Patron } from "./fortune";
import { cash, short, history, transfer } from "./holdings";
import { book } from "./market";

const buyer = { su: "苏婉宁", he: "贺崇", qin: "秦照晚", sect: "照霜门" };
// Su, Qin, He and the sect reserve different sums for their next breakthrough.
const catalogue: Record<Lot, [string, string, number, number, number, number]> =
  {
    ore: ["沉星铁", "抵一次炼纹材料，听雪也缺这块铁", 3, 11, 7, 5],
    map: ["残潮图", "争潮辨伏，落入贺崇手里则他先出手", 10, 2, 8, 4],
    scroll: ["三家残卷", "可代旧学参悟第三式", 5, 6, 4, 10],
    seed: ["还神莲子", "引泉养药，可活百年", 7, 3, 5, 9],
    key: ["遗府玉钥", "元婴后可入内府争极品", 8, 9, 8, 11],
  };
function upcoming(s: State) {
  return lots.find((k) => !s.estate?.history?.lot[k]);
}
export function sale(p: Page) {
  const { s, v, b } = p;
  if (v.scene !== "auction") return;
  const k = upcoming(s);
  if (!k) return;
  const { item, price, leader, offers } = quotes(p, k);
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
      b.last = item[0] + "落槌。" + item[1] + "。";
      return;
    }
    v.funds[id] -= n;
    b.last = buyer[id] + "花了" + cash(n) + "，拿走了" + item[0] + "。";
  };
  const add = book(p, "集市");
  add(
    "lot-" + k,
    item[0] + " · 出" + cash(bid),
    item[1],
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
  const n = Math.min(leader.cap, Math.max(price, 900, offers[1]!.cap + 300));
  add(
    "pass-" + k,
    "略过" + item[0],
    n < 900 ? "无人应价" : buyer[leader.id] + "将付" + cash(n),
    () => settle(n >= 900 ? leader.id : "none", n),
  );
}
function quotes(p: Page, k: Lot) {
  const { s, v } = p;
  const item = catalogue[k],
    price = s.estate?.history?.price ?? 0;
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
      const cap = Math.floor((v.funds[id] - reserve) / 300) * 300;
      return { id, cap: present ? Math.max(0, Math.min(want * 300, cap)) : 0 };
    })
    .sort((a, b) => b.cap - a.cap);
  return { item, price, offers, leader: offers[0]! };
}
export function finishSale(s: State, before: State) {
  if (before.high?.scene !== "auction" || s.high?.scene === "auction") return;
  const h = history(s),
    p = page(s),
    v = s.high!;
  for (const k of lots) {
    if (h.lot[k]) continue;
    const { leader, offers } = quotes(p, k);
    const id = h.bidder || leader.id;
    const amount =
      h.price || Math.min(leader.cap, Math.max(900, offers[1]!.cap + 300));
    if (amount >= 900) {
      v.funds[id] -= amount;
      h.lot[k] = id;
    } else h.lot[k] = "none";
    h.price = 0;
    h.bidder = "";
  }
}
export function saleReport(s: State) {
  return lots
    .flatMap((k) => {
      const who = s.estate?.history?.lot[k];
      if (!who) return [];
      return [
        catalogue[k][0] +
          " · " +
          (who === "me" ? "入囊" : who === "none" ? "流拍" : buyer[who]),
      ];
    })
    .join("　");
}
