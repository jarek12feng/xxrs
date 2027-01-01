import { bench, household, oldSchool } from "../household/record";
import { built, build } from "../abode/state";
import type { State } from "../world";
import {
  account,
  knows,
  record,
  transfer,
  type School,
  type Deed,
  cash,
} from "./holdings";

const wages = {
  blade: [2, 82, 500, 1800],
  spring: [2, 64, 300, 1500],
  breath: [2, 74, 400, 2000],
};
const commissions = {
  blade: ["替药行斩荆棘", "炼去矿脉剑煞", "替炉主去剑煞", "斩去废阵残锋"],
  spring: ["掘取药根", "催熟药田", "合炼药引", "疏理枯脉"],
  breath: ["采收鲜叶", "疏引阵脉", "校正炉眼", "梳理支脉"],
};
export function wage(s: State) {
  const key = (s.journey.main || "breath") as School;
  return { amount: wages[key][s.realm]!, job: commissions[key][s.realm]! };
}
export const tradeNames = { blade: "磨锋石", spring: "药根", breath: "量水签" };
type Offer = (
  id: string,
  text: string,
  hint: string,
  run: () => void,
  blocked?: string,
  months?: number,
) => unknown;
export function firstCraft(s: State, add: Offer) {
  const m = s.journey.main as School,
    b = s.qiJourney.volume!;
  if (!m || !b.flags.trained || knows(s, "soldKit") || knows(s, "keptKit"))
    return;
  const item = tradeNames[m];
  if (!knows(s, "apprenticed")) {
    add(
      "cutKit",
      { blade: "试刃断藤", spring: "分一畦嫩根", breath: "量坡下的水脉" }[m],
      "两月 · 用两株草换" + item + "，可售可留",
      () => {
        s.herbs -= 2;
        record(s, "apprenticed");
        b.last =
          "师傅把" + item + "裹好。“行里收十石。留着自己开坊，能省八十。”";
      },
      s.herbs < 2 ? "还差灵草" : "",
      2,
    );
  } else {
    add(
      "sellKit",
      "卖出" + item,
      "药行出十枚下品，筑基后需另备料",
      () => {
        b.economy.cash.shop -= 10;
        transfer(s, 10);
        record(s, "soldKit");
        b.last = "药行结清了这一笔。";
      },
      b.economy.cash.shop < 10 ? "药行还没回款" : "",
    );
    add(
      "keepKit",
      "把" + item + "留在身边",
      "筑基后自开工坊可少付八十下品",
      () => {
        record(s, "keptKit");
        b.last = "你把" + item + "放进储物袋最里层。";
      },
    );
  }
}
export function foundationCraft(s: State, add: Offer) {
  const m = s.journey.main as School,
    v = s.second!,
    b = s.qiJourney.volume!;
  const saved = knows(s, "keptKit"),
    cost = saved ? 40 : 120;
  if (!knows(s, "stocked")) {
    add(
      "openShop",
      { blade: "在洞府立剑砧", spring: "在洞府育灵苗", breath: "在洞府排水阵" }[
        m
      ],
      (saved ? "用旧" + tradeNames[m] + " · " : "") +
        cash(cost) +
        " · 此后可留传承或售出",
      () => {
        transfer(s, -cost);
        v.cash.hall += cost;
        record(s, "stocked");
        household(s).shop = m;
        b.last = (saved ? "旧物终于派上了用场。" : "") + "晴川行送来一纸买契。";
      },
      s.stones < cost ? "还差" + cash(cost - s.stones) : "",
      3,
    );
  } else if (!knows(s, "soldSeed") && !knows(s, "seeded")) {
    const origin = oldSchool(s) ?? m;
    add(
      "keepShop",
      "留下自用",
      "每月多得18石 · 借阵少付30石 · 结丹后可" +
        (
          {
            blade: "借剑池交剑意",
            breath: "凭星台交阵图",
            spring: "采园药交丹材",
          } as const
        )[origin],
      () => {
        record(s, "seeded");
        build(s, bench[origin]);
        b.last = "买契退了回去。你在器架旁记下第一页心得。";
        s.study = Math.min(4, s.study + 1);
      },
      "",
      3,
    );
    add(
      "sellShop",
      "将手艺和器具一并让出",
      "收两枚中品 · 结丹后须另找传承",
      () => {
        v.cash.hall -= 200;
        transfer(s, 200);
        record(s, "soldSeed");
        b.last = "晴川行收走器具，奉上两枚中品。";
      },
      v.cash.hall < 200 ? "晴川行尚未回款" : "",
    );
  }
}
export function season(s: State) {
  const b = s.high;
  if (!b) return 0;
  return (
    (s.realm === 2 ? 1 : 5) +
    [300, 600, 900].filter((n) => b.power >= (s.realm === 3 ? n * 2 : n)).length
  );
}
export function demand(s: State) {
  const same = s.estate?.season === season(s);
  return {
    stock: same ? s.estate!.stock : s.realm === 2 ? 1 : 3,
    orders: same ? s.estate!.orders : 1,
  };
}
export function openMarket(s: State) {
  const { orders, stock } = demand(s),
    a = account(s);
  a.orders = orders;
  a.stock = stock;
  a.season = season(s);
  return a;
}
export function specialty(s: State) {
  const m = s.journey.main as School,
    v = s.high!,
    h = (k: string) => v.marks.includes(k);
  const legacy = knows(s, "seeded");
  const [name, ready, material]: [string, boolean, Deed] =
    m === "blade"
      ? ["淬炼剑骨", legacy || v.wins >= 2, "bladeMerit"]
      : m === "spring"
        ? [
            "合炼一炉灵药",
            (legacy || s.study >= 2) && s.herbs >= 2,
            "springMerit",
          ]
        : [
            "刻录山河阵图",
            legacy || h("map") || h("fordRule") || s.sense >= 24,
            "breathMerit",
          ];
  const extra =
    legacy ||
    built(
      s,
      ({ blade: "pool", spring: "garden", breath: "stars" } as const)[m],
    );
  const amount =
    (s.realm === 2 ? 2400 : 12000) +
    (extra ? (s.realm === 2 ? 1200 : 6000) : 0);
  return {
    name,
    amount,
    ready,
    material,
    extra,
    months: m === "blade" ? 5 : m === "spring" ? 6 : 4,
  };
}
