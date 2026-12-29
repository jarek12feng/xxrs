import { cash, transfer, account, record } from "../economy/holdings";
import { page } from "./page";
import type { State } from "../world";
import type { Page } from "./page";
import type { High } from "./state";

const names = { su: "苏婉宁", he: "贺崇", qin: "秦照晚", sect: "照霜门" };
type Bidder = High["rival"];
// Keep the order stable on reload. A buyer never pledges their last furnace fee.
export function bids(p: Page) {
  const { v, has, su, he, qin, s } = p;
  const wants: Record<Bidder, number> = {
    su: su ? (v.bond === "su" ? 4800 : has("map") ? 7200 : 9600) : 0,
    he: he ? (s.second!.flags.scar ? 4200 : 6600) : 0,
    qin: qin && !has("qinHelp") ? 5400 : 0,
    sect: has("proof") ? 6000 : 7800,
  };
  const reserve: Record<Bidder, number> = {
    su: has("map") ? 2400 : 3600,
    he: s.second!.flags.scar ? 4800 : 1800,
    qin: 3600,
    sect: has("proof") ? 2400 : 1200,
  };
  const posted = (Object.keys(wants) as Bidder[])
    .map((id) => ({
      id,
      cap: Math.min(wants[id], Math.max(0, v.funds[id] - reserve[id])),
    }))
    .sort((a, b) => b.cap - a.cap);
  return posted;
}
export function auction(p: Page) {
  const { v, s, b, go, add, buy, show, su } = p;
  const name = names[v.rival];
  const bid = v.bid;
  show(
    "引雷铜骨 · " + cash(bid - 600),
    name + "的玉牌还悬着。铜骨上缠着七根细线，正好能接上照神阵里缺的那一截。",
    "market-hall",
    v.rival === "sect" ? "" : name,
    "trade-moves",
  );
  add(
    "raise",
    "出 " + cash(bid),
    "若被盖价，押金原数退回",
    () => {
      const next = bids(p).filter((a) => a.cap >= bid + 600);
      if (next.length) {
        const challenger = next.find((a) => a.id !== v.rival) ?? next[0]!;
        v.rival = challenger.id;
        v.bid += 1200;
        b.last = names[v.rival] + "又加了六枚中品。";
      } else {
        transfer(s, -bid);
        go("assembly", "铜骨入手。末端那枚小印，刻着一个乔字。", "copper");
      }
    },
    p.cost(bid),
  );
  add("pass", "让槌", name + "取走铜骨", () => {
    const paid = bid - 600;
    v.funds[v.rival] -= paid;
    go(
      "assembly",
      name + "付了 " + cash(paid) + "，收起铜骨。",
      v.rival === "su" ? "suTrade" : "debt",
    );
  });
  if (su && v.bond === "su" && bid === 2400 && v.funds.su >= 2400) {
    const price =
      Math.max(
        ...bids(p)
          .filter((a) => a.id !== "su")
          .map((a) => a.cap),
      ) + 600;
    buy(
      "joint",
      "与婉宁合拍",
      price - 2400,
      0,
      "她出二十四中品，合压末价",
      () => {
        v.funds.su -= 2400;
        go("assembly", "她把铜骨从正中拆开，一人一半。", "copper", "suTrade");
      },
    );
  }
}

export function closeAuction(s: State, before: State) {
  const v = s.high!;
  if (v.scene !== "auction") {
    if (s.estate) s.estate.auction = 0;
    return;
  }
  const a = account(s);
  if (!a.auction)
    a.auction = (before.high?.scene === "auction" ? before.month : s.month) + 6;
  if (s.month <= a.auction) return;
  const p = page(s),
    [winner, second] = bids(p);
  const paid = Math.min(winner!.cap, Math.max(1800, second!.cap + 600));
  if (paid >= 1800) v.funds[winner!.id] -= paid;
  v.rival = winner!.id;
  s.conclave.stage = 1;
  s.outerSea.cultivation = v.power = 300;
  record(s, "auctionLost");
  a.auction = 0;
  const last = p.b.last;
  p.go(
    "assembly",
    last +
      (paid >= 1800
        ? " 铜骨已落槌。" + names[winner!.id] + "付了" + cash(paid) + "。"
        : " 铜骨流拍。"),
    ...(paid >= 1800 ? [winner!.id === "su" ? "suTrade" : "debt"] : []),
  );
}
