import type { State } from "../world";

// Each action names the open channel. Resting fingers and missed attempts
// are inspection only. The committed strike is the one real crossing.
export const weirActions = ["weir:left", "weir:center", "weir:right"] as const;
export type WeirAction = (typeof weirActions)[number];
export const weirNames = ["左孔", "中孔", "右孔"] as const;
export function isWeirAction(action: string): action is WeirAction {
  return weirActions.some((id) => id === action);
}
export function weirInlet(s: State) {
  // The spring shifts monthly, never while the player is testing it.
  return s.month % weirActions.length;
}
export function weirClue(s: State) {
  const traces = s.qiJourney.traces;
  const hole = weirNames[weirInlet(s)];
  if (traces?.includes("listen"))
    return `你照石沿听水的法子屏息。两声细响往外散，只有${hole}往里咽水。`;
  if (traces?.includes("gather"))
    return `你像在石沿那回一样拨开苔根。${hole}吸住了根须，另外两处却把根须冲开。`;
  return `一片碎叶被${hole}吸住，另外两处不时喷出水珠。`;
}
export function weirPlan(s: State, channel: WeirAction) {
  const q = s.qiJourney;
  const available =
    !s.realm &&
    q.node === 2 &&
    !q.gates &&
    !q.trial &&
    !q.duel &&
    q.cultivation.middle &&
    q.route !== null;
  return {
    label: "石鱼吐霜",
    cost: "击开石珠，借寒泉过水，不耗材",
    recovery: 8,
    lead: 0,
    injury: 0,
    herbs: 0,
    ward: 0,
    error: !available
      ? "此处没有淬脉泉的石鱼"
      : channel === weirActions[weirInlet(s)]
        ? ""
        : "来水被截住，鱼口的石珠纹丝不动。",
  } as const;
}

export function struckWeir({ qiJourney: q }: State) {
  return (
    !q.gates &&
    !q.trial &&
    q.cultivation.middle &&
    q.node === 3 &&
    q.duel?.turn === 0 &&
    q.duel.effect === "strike" &&
    // Striking the bead leaves the python untouched, unlike 截水断浪.
    (q.duel.maxEnemy === undefined || q.duel.enemy === q.duel.maxEnemy)
  );
}

export const frostOpening = {
  tell: "石鱼吐出一线寒泉，青蟒颈下的鳞甲冻出细裂。它仰头甩霜，水底一条白痕已绕到你身后。",
  responses: ["strike", "discern"],
  adjustments: {
    discern: {
      phase: "power",
      armor: 5,
      note: "你循霜痕看清了暗尾，侧身避过水下那一卷。",
    },
    strike: {
      phase: "power",
      damage: 7,
      note: "你击碎颈下冰鳞，霜裂沿鳞缝崩开。伤害 +7。",
    },
  },
} as const;
