import type { State } from "../world";
import { cultivationStageIndex } from "../progression";
import { activityInterruption } from "../scene-activity";

const forms: Partial<Record<NonNullable<State["journey"]["main"]>, string>> = {
  blade: "剑气横山径",
  spring: "长春气过石隙",
  breath: "吐息惊落叶",
};

// The white stake is at the lower end of the spring, beside the caravan.
// Marking it on site fulfils the same map order as copying the chart.
export function springSurvey(s: State) {
  const q = s.qiJourney;
  if (
    s.realm ||
    !q.gates ||
    q.node ||
    q.essence ||
    q.commissions.includes("survey") ||
    s.adventure.step !== "done" ||
    s.qi < 120 ||
    activityInterruption(s)
  )
    return;
  const stage = cultivationStageIndex(s);
  const herbs = stage < 2 && !q.people.beastLesson ? 1 : 0;
  const move =
    stage === 3
      ? "凝元 · 一念镇坡"
      : stage >= 2
        ? (s.journey.main && forms[s.journey.main]) || "放开护身灵息"
        : herbs
          ? "揉草遮住药香"
          : "识兽 · 让开上风口";
  const response =
    stage === 3
      ? "满坡草尖一齐低伏。岩獾还没扑出草窠，便贴着地溜回了林子。"
      : stage >= 2
        ? "又是那一记蹬石扑胸。这回你脚下未动，岩獾撞上护体灵息，在石上滑出两道爪印，掉头便跑。"
        : "岩獾仰头嗅了两下，低着脑袋钻回灌丛。";
  return { move, response, herbs, stage };
}
