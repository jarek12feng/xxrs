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
export function harvestBell(j:NascentJourney){
  return j.pilgrimage.second && j.fullWorks.landing && j.fullWorks.landing!=="lostSeed" ? skyWindow(j) : undefined;
}
export function skyTell(s:State) {
  const bell=harvestBell(s.nascentJourney);
  if(bell)return "两岸稻浪隔着界门应声倒伏。第"+(bell===3?"三":"四")+"声钟响，稻芒齐齐指向归标。此时落标。";
  const third=s.nascentJourney.ending.snapshot?.tideWindow===3;
  switch(mooringTool(s)) {
    case "vial": return third ? "瓶腹随前三声钟逐渐涨满。第三声过后，流转纹托起一缕清水；第四声落下，瓶底已沾黄沙。" :
      "第三声钟落，瓶口的水还在倒吸；到第四声，流转纹才托住一线清水。";
    case "sword": return third ? "横剑贴上门索。第三声钟落，刃上拉力一松，剑尖仍悬空；第四声，剑尖在浅滩上刮出一道沙痕。" :
      "横剑贴上门索。第三声里剑脊仍被拖得发颤；第四声刚落，索松了，剑尖也没触底。";
    default: return third ? "第三声里腕绳松开，第四声绳结擦过砂底。近处另有一点亮光随你的手晃动。" :
      "第三声里腕绳被尾涡扯住，第四声绳头才浮起。近处另有一点亮光随你的手晃动。";
  }
}
export function skyBeatLabel(s:State,third:boolean) {
  const beat=third?"第三声":"第四声";
  const tool = mooringTool(s);
  return beat + (tool === "sword" ? "压剑钉索" : tool === "vial" ? "倾瓶送标" : "落绳定标");
}

export function skyMisstep(s: State, choice?: "anchorReverse" | "anchorWait" | "anchorGlare") {
  const line = "最后一截腕绳还在，渡工仍听得见你。";
  if (!choice) return "归线从手里滑了出去。" + line;
  if (choice === "anchorGlare") return "你伸手追那盏灯，灯影也跟着你的手偏了出去。" + line;
  const early = choice === "anchorReverse";
  const sign = {
    vial: early ? "第三声里的水仍往瓶口倒吸，送出的归标被扯回门缝。" : "第四声才倾瓶，瓶底的黄沙已经裹住归标。",
    sword: early ? "第三声里的门索还绷着，索一回抽，剑脊跟着震开。" : "第四声才压剑，剑尖刮着浅滩的砂底，归索从刃下滑过去。",
    rope: early ? "第三声里腕绳还被尾涡扯着，送下的绳结转眼便被卷走。" : "第四声才落绳，绳结擦过砂底，头一段归线没能搭住岸。",
  }[mooringTool(s) ?? "rope"];
  return sign + line;
}

export function usedWharfGear(round:TrialRound, window:3|4) {
  const beat=round.choice==="anchorReverse" ? 3 : round.choice==="anchorWait" ? 4 : undefined;
  return round.operation===75 && beat!==window;
}
