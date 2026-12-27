import { roadKeeper } from "../origin-road/keepers";
import type { State } from "../world";
import { qiCap, realmStageLabel } from "../progression";
import { orbitPath } from "./orbit-path";
import { originPractice } from "../origin";
import { preparationIds, preparationRoutes } from "./preparation";

export function trainingProgress(before: State, after: State, action: string) {
  if (before.realm || after.realm || after.status !== "alive" || after.pending || after.social.scene) return;
  const from = before.qiJourney, to = after.qiJourney;
  if (to.sealUse && !from.sealUse) return { title: to.sealUse === "seal:stones" ? "借岁阵成 · 阵枢已碎" : "借岁阵成 · 折寿十二年" };
  const outcome = to.originRoad?.outcome;
  if (outcome && !from.originRoad?.outcome && action === "road:" + outcome) {
    return { title: outcome === "cash" ? "路引已转让" : (outcome === "root" ? "药谷移根" : "断峡护渡") + " · 救下" + roadKeeper(after).rescued };
  }
  if (from.essence && !to.essence && to.gates === from.gates + 1) {
    return {
      title: to.gates === 1 ? "凝露入脉 · 淬脉已成" : "晶髓入海 · 凝元已成",
      limit: {
        before: qiCap(before), after: qiCap(after),
        current: after.qi, stage: realmStageLabel(after),
        target: to.gates === 1 ? "后期" : "圆满",
        remaining: Math.max(0, qiCap(before) + 1 - after.qi),
      },
    };
  }
  if (!from.people.scout && to.people.scout) return { title: "结识许照岚" };
  if (action.endsWith(":origin")) {
    const practice = originPractice(before);
    if (practice && action === `prep:${practice.route}:origin` &&
        from.preparations[from.gates]?.[practice.route] === 1 &&
        to.preparations[from.gates]?.[practice.route] === 2) return { title: practice.name };
  }
  if (from.gates || to.gates || to.node || from.node) return;
  const route = preparationIds.find(id => from.preparations[0]![id] < to.preparations[0]![id]);
  if (!route) return;
  const path = orbitPath(before);
  const step = to.preparations[0]![route];
  if (step === 2 && path?.route === route && action === `prep:${route}:orbit`) return { title: path.name };
  return { title: preparationRoutes[route].name + " · " + preparationRoutes[route].steps[step - 1] };
}
