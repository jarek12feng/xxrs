import { cash, transfer, account, record } from "../economy/holdings";
import { buyer as names, finishSale, remainingSales } from "../economy/sales";
import { wage } from "../economy/livelihood";
import { page } from "./page";
import type { State } from "../world";
import type { Page } from "./page";
import type { High } from "./state";

type Bidder = High["rival"];
export function prepareBid(p: Page) {
  const { s, b, v } = p;
  const { job, amount } = wage(s);
  // 84 middle stones cover the 78-stone sect bid. Other buyers may still raise.
  const months = Math.ceil((8400 - s.stones) / amount);
  if (months <= 0) return;
  p.add("saveForBone", "为铜骨筹资 · " + job,
    "得" + cash(months * amount) + " · 备至八十四中品，未必够压末价",
    () => {
      transfer(s, months * amount);
      v.work += months;
      b.last = "委托已了。你将" + cash(s.stones) + "收进储物袋，拍帖仍在。";
    }, "", months);
}
// Keep the order stable on reload. A buyer never pledges their last furnace fee.
export function bids(p: Page, funds = p.v.funds) {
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
      cap: Math.floor(Math.min(wants[id], Math.max(0, funds[id] - reserve[id])) / 600) * 600,
    }))
    .sort((a, b) => b.cap - a.cap);
  return posted;
}
function lastCall(p: Page) {
  const { v } = p;
  const floor = v.scene === "bid" ? v.bid - 600 : 0;
  const [first, second] = bids(p).map(a =>
    a.id === v.rival ? { ...a, cap: Math.max(a.cap, floor) } : a
  ).sort((a, b) => b.cap - a.cap || (floor ? Number(b.id === v.rival) - Number(a.id === v.rival) : 0));
  const paid = Math.min(first!.cap, Math.max(1800, second!.cap + 600, floor));
  return { id: first!.id, paid, line: paid < 1800 ? "铜骨流拍" : names[first!.id] + "付" + cash(paid) + "取走铜骨" };
}
function settle(p: Page, prefix: string) {
  const { id, paid, line } = lastCall(p);
  p.v.rival = id;
  if (paid >= 1800) p.v.funds[id] -= paid;
  p.go("assembly", prefix + line + "。", ...(paid >= 1800 ? [id === "su" ? "suTrade" : "debt"] : []));
  p.b.cue = "vault-bronze";
}
function jointShare(p: Page, funds: High["funds"]) {
  if (!p.su || p.v.bond !== "su" || funds.su < 2400) return 0;
  const other = bids(p, funds).filter(a => a.id !== "su").map(a => a.cap);
  return Math.max(2400, ...other) + 600 - 2400;
}
export function seats(p: Page) {
  const { s, add } = p;
  const { funds } = remainingSales(p);
  const alone = bids(p, funds)[0]!.cap < 1800;
  const share = alone ? 0 : jointShare(p, funds);
  const forecast = share ? " · 与婉宁合拍自付" + cash(share) +
    (share > s.stones ? "，差" + cash(share - s.stones) : "") : "";
  const left = (s.estate?.auction ?? s.month + 6) - s.month;
  const enter = add("bid", alone ? "底价取铜骨 · 二十四中品" : "入席争铜骨",
    (alone ? "无人争价，直接成交" : "首报二十四中品" + forecast) + " · 余" + left + "月 · 入席后小拍收槌，不能再筹钱",
    () => takeSeat(p, true), alone ? p.cost(2400) : "");
  if (alone) enter.price = 2400;
  add("skipAuction", "不入席，赴会谷", "未拍的宝物留给场中人 · 本届不再开席", () => takeSeat(p, false));
}
function takeSeat(p: Page, attend: boolean) {
  const { s, v } = p;
  // The small lots draw from the same purses and close first.
  finishSale(p);
  s.conclave.stage = 1;
  s.outerSea.cultivation = v.power = 300;
  if (!attend) {
    record(s, "auctionLost");
    settle(p, "你在渡口收功，丹息越过第二道水线。会中传来消息，");
    return;
  }
  const offers = bids(p);
  if (offers[0]!.cap < 1800) {
    transfer(s, -2400);
    p.go("assembly", "无人再举牌。二十四中品换得铜骨，七线可卸劫雷。", "copper");
    p.b.cue = "vault-bronze";
    return;
  }
  const first = offers.find(a => a.id === "su" && a.cap >= 1800) ?? offers[0]!;
  v.rival = first.id;
  v.bid = 2400;
  p.go("bid", "铜骨一振，丹息越过第二道水线。余下小拍已落槌，归属记在行囊。");
}
export function auction(p: Page) {
  const { v, s, b, go, add, buy, show } = p;
  const name = names[v.rival];
  const bid = v.bid;
  show(
    "引雷铜骨 · " + cash(bid - 600),
    name + "的玉牌还悬着。七根铜丝随雷声明灭。拍师举起木槌。“乔家最后一副引雷铜骨，还有谁应价？”",
    "golden-hall",
    v.rival === "sect" ? "" : name,
    "trade-moves",
  );
  add(
    "raise",
    "出 " + cash(bid),
    "余" + cash(Math.max(0, s.stones - bid)) + " · 被盖价不扣款，入手可省试雷费三十六中品",
    () => {
      const next = bids(p).filter((a) => a.cap >= bid + 600);
      if (next.length) {
        const challenger = next.find((a) => a.id !== v.rival) ?? next[0]!;
        v.rival = challenger.id;
        v.bid += 1200;
        b.last = names[v.rival] + "又加了六枚中品。";
      } else {
        transfer(s, -bid);
        go("assembly", "付了" + cash(bid) + "，铜骨入手。乔字印下刻着折骨锁剑的口诀，七线可卸劫雷。", "copper");
        b.cue = "vault-bronze";
      }
    },
    p.cost(bid),
  );
  add("pass", "让槌", "不再跟价 · " + lastCall(p).line, () => settle(p, "玉牌落案。"));
  const share = bid === 2400 ? jointShare(p, v.funds) : 0;
  if (share) {
    buy(
      "joint",
      "与婉宁合拍",
      share,
      0,
      "她另出二十四中品，各分半副，仍可借骨卸雷",
      () => {
        v.funds.su -= 2400;
        go("assembly", "她把铜骨从正中拆开，一人一半。", "copper", "suTrade");
        b.cue = "vault-bronze";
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
  const p = page(s);
  finishSale(p);
  s.conclave.stage = 1;
  s.outerSea.cultivation = v.power = 300;
  record(s, "auctionLost");
  a.auction = 0;
  settle(p, p.b.last + " 拍期已过，");
}
