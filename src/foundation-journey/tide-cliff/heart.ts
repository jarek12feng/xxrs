import type { State } from "../../world";
import { swornVow } from "../../proof-chronicle/rules";
import { kept, rescued } from "./record";

export function cliffHeart(s: State) {
  const q = s.foundationJourney,
    c = q.cliff;
  if (
    s.realm !== 1 ||
    s.ascension?.step !== 1 ||
    q.rescue !== 4 ||
    !c?.end ||
    (!c.entry && !c.word)
  )
    return [];
  const vow = swornVow(s);
  const both =
    rescued(c) && c.turns?.includes("he") && !c.turns.includes("scroll");
  const match =
    (vow === "keeping" && c.word === "wait" && kept(c) && rescued(c)) ||
    (vow === "shelter" && rescued(c)) ||
    (vow === "witness" && c.entry === "amendSeal");
  const resolve = match || both || c.end === "reprint" ? 2 : 1;
  const echo =
    c.end === "reprint"
      ? "旧墨散开，自己的指印还在。"
      : both
        ? "金光沉了下去，两只温热的手还在。"
        : c.end === "silence"
          ? "纸灰一片片落下。这次你没有闭眼。"
          : rescued(c)
            ? "指间一紧，水声中传来两下轻叩。"
            : c.turns?.includes("he")
              ? "闸下伸来一只旧伤未愈的手。"
              : "那半张旧图在丹田徐徐展平。";
  return [
    {
      id: "resolve" as const,
      label: "道心 · 断潮回响",
      detail:
        echo +
        (match ? "筑基时的誓言犹在。" : "") +
        "不耗灵草，紊乱减少 " +
        resolve +
        "。",
      herbs: 0,
      strain: -resolve,
      error: "",
      outcome: "断潮回响。" + echo,
    },
  ];
}
