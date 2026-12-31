import type { TrialRound } from "./ending-state";
import type { State } from "../world";
import type { NascentJourney } from "./state";
import { convoyWindow } from "./lock-convoy";

export function skyWindow(j:NascentJourney) {
  return j.works.plan === "locks" && j.fullWorks.landing ? convoyWindow(j) : undefined;
}
export function mooringTool(s:State) {
  const id = s.journey.equipped;
  if (id && s.journey.relics[id] === 2) {
    if (id === "sword") return "sword";
    if (s.workshop.temper.vial === "flow") return "vial";
  }
}
export function rescueMooring(s:State) {
  const j=s.nascentJourney, f=j.fullWorks;
  if (!j.pilgrimage.second || f.landing==="lostSkiff") return;
  const tool=mooringTool(s);
  if (tool==="sword" && f.wharfGear==="rope" && f.landing!=="spentRope") return "spliceSkyRope";
  if (tool==="vial" && f.wharfGear==="tube" && f.landing!=="spentTube" && f.landing!=="lostSeed") return "drawSkyWater";
}
export function skyBeatLabel(s:State,third:boolean) {
  const beat=third?"第三声":"第四声";
  const tool = mooringTool(s);
  return beat + (tool === "sword" ? "压剑钉索" : tool === "vial" ? "倾瓶送标" : "落绳定标");
}

export function usedWharfGear(round:TrialRound, window:3|4) {
  const beat=round.choice==="anchorReverse" ? 3 : round.choice==="anchorWait" ? 4 : undefined;
  return round.operation===75 && beat!==window;
}
