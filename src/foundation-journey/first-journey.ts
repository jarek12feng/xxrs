import { firstRosterEnds } from "../timeline/first-roster";
import type { State } from "../core";
import { activityInterruption } from "../scene-activity";
import { travelLocation, travelQuote } from "../wayfaring/rules";
import { maleMainline } from "./heroine";

export function firstFoundationJourney(s: State) {
  if (s.realm !== 1 || s.foundationJourney.ferry || travelLocation(s) !== "home" || activityInterruption(s))
    return null;
  if (!s.adventure.road.surveyed) return {
    kind: "ridge" as const,
    label: "接着走青嶂旧路",
    clue: s.adventure.road.passed
      ? "云栈旅亭有一页旧图，画着无名渡水下的丹室。"
      : s.qiJourney.narrative.pursuit === "yielded" && s.month < firstRosterEnds && !s.adventure.road.passed
        ? "有人在青嶂山口见过段厉。他腰间还挂着那本札记。"
        : "青嶂云壁背后，时有一道金光落入江心。",
  };

  if (maleMainline(s) && s.foundationJourney.heroine.meeting === "none") return {
    kind: "survey" as const,
    label: "找勘路人看石梁",
    clue: "一名女修带来半张古图，石梁下刻着另一半。",
  };

  const land = travelQuote(s, "ferry", "land");
  if (land.error) return null;
  const flight = travelQuote(s, "ferry", "flight");
  return {
    kind: "ferry" as const,
    label: flight.error ? "看无名渡的陆路" : "看无名渡的御剑路程",
    clue: flight.error ? `无名渡有一口沉井，沿陆路过去要 ${land.remaining} 月。`
      : `从这里到无名渡，御剑 ${flight.remaining} 月，陆路 ${land.remaining} 月。`,
  };
}

export function returnFromRidgeLabel(s: State) {
  const next = firstFoundationJourney(s);
  if (next?.kind === "survey") return "回行前居 · 勘石梁";
  if (next?.kind === "ferry") return s.wayfaring.swordFlight === "none" ? "回行前居 · 看试剑坡" : "回行前居 · 看无名渡路程";
  return "";
}
