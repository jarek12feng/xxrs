import type { State } from "../../world";
import { spiritReadiness } from "../../spirit/profile";
import { hasEquippedRelic } from "../../equipment/context";
import { techniqueCombatProfile } from "../../techniques";

export const gateSkills = {
  ally: "叶照留下的阵钉咬住闸轴。",
  disc: "苏婉宁翻过修好的照水盘，镜面托住石台。",
  split: "沉井学来的分念诀分出一缕神识，缠住闸心。",
  mirror: "照隙镜里多了一道细细的水线，恰是闸心。",
  bell: "你沉气立稳，镇岳钟的余音稳住了闸轴。",
  cord: "你运力扯紧缚风索，闸石悬停在半空。",
  sword: "你以通达的主修驾驭二阶灵剑，剑光楔进闸缝。",
  vial: "你以通达的主修催动二阶灵瓶，瓶底吸住了回流。",
  pact: "你照着照玄玉简逆转护脉灵流，抵住了闸底的暗涌。",
};
export type GateSkill = keyof typeof gateSkills;
export const skillKeys = Object.keys(gateSkills);
export const spiritNeed = 18,
  rootNeed = 22;
export function gateSkill(s: State): GateSkill | undefined {
  const { effectiveSense } = spiritReadiness(s);
  const items = s.treasures.equipped;
  if (items.includes("mirror")) return "mirror";
  if (s.foundation >= rootNeed) {
    if (items.includes("bell")) return "bell";
    if (items.includes("cord")) return "cord";
  }
  const { mainActive } = techniqueCombatProfile(s),
    main = s.journey.main;
  if (mainActive && main && s.growth.training[main] === 2) {
    if (hasEquippedRelic(s, 2, "vial")) return "vial";
    if (hasEquippedRelic(s, 2, "sword")) return "sword";
    if (s.secretPact.manual) return "pact";
  }
  if (effectiveSense >= spiritNeed && s.spirit.manual === "learned")
    return "split";
}
// Equipment may be swapped and spirit wounds may heal after the battle.
export function learnedSkill(s: State, key: GateSkill) {
  if (key === "ally") return !!s.second?.flags.saved;
  if (key === "disc") return !!s.second?.flags.pan && !s.second?.flags.cut;
  if (key === "split")
    return s.spirit?.manual === "learned" && s.sense >= spiritNeed;
  if (key === "pact") return s.secretPact.manual;
  if (key === "sword" || key === "vial")
    return (s.journey?.relics?.[key] ?? 0) >= 2;
  return (s.treasures?.owned?.[key] ?? 0) > 0;
}
export function approach(s: State) {
  const skill = gateSkill(s);
  if (skill) return gateSkills[skill] + "铁锚一落，便可试闸。";
  const mind = spiritReadiness(s).effectiveSense;
  return (
    "陶泊试着推了推分水盘。「一松手便弹回来。你若能分神，或有镇水的器物，倒能再撑一息。」" +
    (s.spirit.manual === "learned"
      ? " 分念诀需有效神识 " + spiritNeed + "，当前 " + mind + "。"
      : "") +
    " 入战前可整备。"
  );
}
