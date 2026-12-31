import type { NascentJourney } from "./state";

export type WharfGear = "tube" | "rope";
export type ConvoyLanding = "whole" | "lostSeed" | "lostSkiff" | "spentTube" | "spentRope";

export function convoyWindow(j: NascentJourney): 3 | 4 {
  const usualLateWater = j.voyage.bank === "ridge";
  return usualLateWater !== !!j.fullWorks.shiftedCurrent ? 4 : 3;
}

export function landingRecord(j: NascentJourney) {
  switch (j.fullWorks.landing) {
    case "whole": return "末舟的春种干着上了岸，侧渡的小艇还在。";
    case "lostSeed": return "侧渡小艇还系在原桩，等春种的人只接到一截割开的袋绳。";
    case "lostSkiff": return "春种卸在干地上。侧渡桩旁只剩拆下的小艇船板，人们得等正班船来接。";
    case "spentTube": return "春种和侧渡小艇都到了。渡工仍把手伸向挂筒的旧钉，那根堵住舱缝的竹筒已经取不出来。";
    case "spentRope": return "春种和侧渡小艇都到了。渡工摸了摸空索钩，那盘牵住重舟的长索已被铜齿绞断。";
    default: return "";
  }
}
