import type { State } from "../core";
import type { Pose } from "../presentation/art";
import type { PassSolution } from "../road";

export function roadSceneSnapshot(s: State) {
  const r = s.adventure.road;
  return {
    stage: r.stage, passed: r.passed, solution: r.solution, attempts: r.attempts,
    approach: r.lastApproach, map: r.map, surveyed: r.surveyed,
    pills: s.pills, realm: s.realm, battle: !!s.expedition.duel,
  };
}
export type RoadSnapshot = ReturnType<typeof roadSceneSnapshot>;
type RoadCue = { label: string; pose: Pose };
const opened: Record<PassSolution, RoadCue> = {
  medicine: { label: "镇风草重新攀住石阶，药工踏上窄径。", pose: "guard" },
  sword: { label: "碎石落入云海，风口传来第一阵车轮声。", pose: "attack" },
  array: { label: "第三声木杖敲响，等候的药队开始过关。", pose: "guard" },
};
export function roadSceneTransition(a: RoadSnapshot, b: RoadSnapshot): RoadCue | undefined {
  if (b.battle) return;
  if (!a.passed && b.passed) {
    if (b.solution !== "none" && b.solution !== "legacy") return opened[b.solution];
    const label = b.approach === "sheltered" ? "循石壁转过内弯，脚下的风轻了。" : "身后风声渐远，眼前已是云外长路。";
    return { label, pose: "guard" };
  }
  if (b.attempts > a.attempts && !b.passed) return b.approach === "sheltered"
    ? { label: "你缩回石缝，让过了这阵急风。", pose: "guard" }
    : { label: "脚下砂石一滑，你撑住石阶才重新站稳。", pose: "hurt" };
  if (a.stage !== b.stage) return;
  if (!a.map && b.map) return { label: "图角拼合，青嶂关的路清楚了", pose: "idle" };
  if (!a.surveyed && b.surveyed) return { label: "把归路记入路簿", pose: "idle" };
  if (a.pills < b.pills && b.stage === "camp") return { label: "丹药已收妥", pose: "meditate" };
}
export function roadWorldState(s: State) {
  const r = s.adventure.road;
  const route = r.passed && ["pass", "beyond", "lookout"].includes(r.stage) ? r.solution : "none";
  const qingzhang = r.stage === "pass" || (r.stage === "beyond" && route !== "none" && route !== "legacy");
  const yuqing = r.stage === "market" || (r.stage === "camp" && r.ally);
  return {
    person: yuqing ? "yuqing" as const : qingzhang ? "qingzhang" as const : undefined,
    route,
    wind: r.stage === "pass" && !r.passed,
    map: r.map && ["market", "lookout"].includes(r.stage),
  };
}
