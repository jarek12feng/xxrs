import type { State } from "../world";
import type { NascentJourney } from "./state";

export type WharfGear = "tube" | "rope";
export type ConvoyLanding = "whole" | "lostSeed" | "lostSkiff" | "spentTube" | "spentRope";
export type WharfMove = "drainSteps" | "freeTowline";

export function wharfMove(s: State): WharfMove | undefined {
  const j = s.nascentJourney;
  if (j.location !== "trialBank" || !j.voyage.returned || j.voyage.domain || j.growth.cultivation < 1200) return;
  const id = s.journey.equipped;
  if (!id || s.journey.relics[id] !== 2) return;
  if (id === "sword") return "freeTowline";
  if (s.workshop.temper.vial === "flow") return "drainSteps";
}

export function rescueWharf(j: NascentJourney, k: WharfMove) {
  j.voyage.domain = true;
  j.fullWorks.wharfGear = k === "drainSteps" ? "tube" : "rope";
  return k === "drainSteps" ? "小域圈住渡工脚下的水阶，你把二阶瓶口抵上排水竹筒。流转纹带走倒灌的水，渡工踏着露出的三级石阶把整根筒抱上岸，收在下闸备用。"
    : "你把断桩和渡工一起定在浪里，一剑削掉咬索的木楔。渡工抓住松开的长索荡回石阶，顺手把仍完好的索盘挂在下闸。";
}

export function convoyWindow(j: NascentJourney): 3 | 4 {
  const usualLateWater = j.voyage.bank === "ridge";
  return usualLateWater !== !!j.fullWorks.shiftedCurrent ? 4 : 3;
}

export function convoyReading(j: NascentJourney) {
  return convoyWindow(j) === 3 ? "三格的麻结擦过龙骨，只沾清水；四格的麻结拖过滩底，带出一指黄沙。"
    : "三格的麻结还被船尾的白涡拽进水下；四格的麻结贴过龙骨，水清，索也松开了。";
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

export function landConvoy(j: NascentJourney, result: ConvoyLanding) {
  j.fullWorks.failed = false;
  j.fullWorks.phase = 2;
  j.fullWorks.landing = result;
  return landingRecord(j);
}
