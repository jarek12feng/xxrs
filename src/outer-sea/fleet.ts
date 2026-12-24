import { raceOwner } from "../arena/pei-path";
import type { State } from "../world";

export const tideForms = {
 span:"镇脊 · 遗迹前两合卸去八点基础冲击",
 wake:"逐浪 · 遗迹反击破招再削十点基础气势",
 ink:"墨潮 · 遗迹辨影破招再削十二点基础气势",
};
export type TidePress = "span" | "wake" | "ink";

// The first expedition consumes the one unprepared berth. Its tide form follows the player into both ruins.
export function fleetAtQuay(s: State) {
  const o = s.outerSea;
  return s.realm === 2 && o.location === "ferry" && o.pact !== "none" &&
    !o.duel && !o.prepared && o.cleared === 0;
}

export function fleetPassages(s: State) {
  if (!fleetAtQuay(s)) return [];
  const owner = raceOwner(s, "ford");
  const loop = owner === "player" && s.social.arena.races?.ford?.move === "loop";
  const routes = [{
    press: "span" as TidePress,
    label: "压平整道潮脊",
    trade: "药液炼符 · "+tideForms.span,
    stones: -2, herbs: 2,
    result: "你将丹元一层层压入浪底。三舟并肩，舟下的镇纹自潮脊浮起。你屈指一抹，把这道劲收进符纸。",
  }];
  if (owner) routes.push({
    press: owner === "peer" ? "wake" : "ink",
    label: owner === "peer" ? "循裴逐风的旧痕分潮" : loop ? "借断桥回缆分潮" : "沿旧图墨线分潮",
    trade: "灵石分潮 · "+tideForms[owner==="peer"?"wake":"ink"],
    stones: 1, herbs: -1,
    result: (owner === "peer"
      ? "你循裴逐风旧日留下的水路送出丹元，第二道回流竟绕过了阵壁。"
      : loop ? "断桥底下用缆绳探出的回水，如今随丹元绕过整条潮脊。"
      : "你沿旧图上的墨痕催动丹元。主潮退去，藏在水下的第二道纹路才显出真形。") +
      "你收回丹元，掌心还留着一道潮纹。",
  });
  return routes;
}

export function fleetClue(s: State) {
  const owner = raceOwner(s, "ford");
  if (owner === "peer") return "裴逐风当年的行舟图上，有一道水痕穿过了阵壁。试着以丹元循迹。";
  if (owner === "player" && s.social.arena.races?.ford?.move === "loop")
    return "阵舟下的灵流折回了半圈。断桥底下也曾有过这样的回水。";
  if (owner === "player") return "翻过旧图，你画的墨线恰好穿过潮脊上的一处阵眼。";
  return s.goldenStory.duty === "survey"
    ? "按你校过的潮尺看，此时潮脊该已沉入海底。三艘阵舟下却各有一道灵光。"
    : "顾沧遥点了点外礁。「你在堤后接过的那一股劲，到了这里，分成了三道。」";
}
