import type { State } from "../../world";
import { hasFact, swornVow } from "../../proof-chronicle/rules";
import { kept, rescued } from "./record";

export function vowMemory(s: State) {
  const c = s.foundationJourney.cliff;
  switch (swornVow(s)) {
    case "longLife": return s.goldenCore.pills ? "熄火时，丹炉上还映着江月。" : "";
    case "summit": return s.foundationJourney.board.wins.length >= 3 ? "榜下那一声喝彩，又在耳边响起。" : "";
    case "unbound": return hasFact(s,"soloGarden") ? "药圃风里，只听得见自己的脚步。" : "";
    case "devotion": return c && rescued(c) && c.turns?.includes("he") ? "一手牵住腕绳，一手紧扣贺崇。两边都没有松开。" : "";
    case "inquiry": return s.spirit.manual === "learned" ? "一念守心，一念观火。两处火候分明可见。" : "";
    default: return "";
  }
}

export function cliffHeart(s: State) {
  if (s.realm !== 1 || s.ascension?.step !== 1) return [];
  const memory = vowMemory(s);
  if (memory) return [{
    id:"resolve" as const, label:"道心 · 践誓",
    detail:memory+"不耗灵草，紊乱减少 2。", herbs:0, strain:-2, error:"", outcome:memory,
  }];
  const q = s.foundationJourney,
    c = q.cliff;
  if (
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
