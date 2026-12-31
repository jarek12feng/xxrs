import { transfer } from "../economy/holdings";
import { wage } from "../economy/livelihood";
import { qiCap } from "../progression/caps";
import type { State } from "../world";
import type { Page } from "./actions";
import { northBuyer } from "./ledger";

const reserve = 128;
export function northFair(s: State) {
  const { flags: f, economy: e } = s.qiJourney.volume!;
  if (s.realm || f.paid || f.herb || f.crop || s.pills >= 2) return;
  // Before the harvest only promise a sale if the gathering party gets the root.
  const expected = !f.race && f.tome && northBuyer(s) === "shop";
  if (!expected && e.north !== "shop") return;
  const opens = e.ready || 249;
  const last = opens + 17;
  if (s.month > last) return;
  const start = s.month < opens ? "第" + opens + "月开拍" : "最迟第" + last + "月举牌";
  const gain = Math.max(0, Math.min(6, 24 - s.foundation));
  const benefit = gain
    ? "余露洗脉，根基 +" + gain + (s.foundation + gain === 24 ? "，可护末息" : "")
    : "根基已满，余露无益";
  const hint = (expected && s.month <= 237 ? "不取芝则" : "") + start + " · 上品丹 108 石起";
  return { opens, last, gain, benefit, hint };
}

export function earnWages(s: State, months: number, amount: number) {
  transfer(s, months * amount);
  if (s.journey.main === "breath") s.qi = Math.min(qiCap(s), s.qi + months);
}

export function fundBottle(p: Page) {
  const { s, add, go } = p;
  const fair = northFair(s);
  if (!fair || s.stones >= reserve) return;
  const { job, amount } = wage(s);
  const target = s.month + Math.ceil((reserve - s.stones) / amount) <= fair.last ? reserve : 108;
  const months = Math.ceil((target - s.stones) / amount);
  if (months <= 0 || s.month + months > fair.last || months >= s.limit - s.age) return;
  add("fundBottle", job + "，备足" + target + "石",
    months + "月 · 得" + months * amount + "石 · " +
      (target === reserve ? "留足追价钱" : "只够起价") + (p.main === "breath" ? " · 兼修吐纳" : ""),
    () => {
      earnWages(s, months, amount);
      go("dose", "你把工钱装入灵石袋。" +
        (s.month < fair.opens ? "离揭炉还有" + (fair.opens - s.month) + "个月。" : "药行的号牌还挂着。"),
        "cloth-lift");
    }, "", months);
}
