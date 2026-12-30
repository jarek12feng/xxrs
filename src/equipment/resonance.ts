import type { State } from "../world";
import type { CombatAdjustment, Move } from "../combat";
import { lostUse, past } from "../economy/fortune";
import { artifactIds, artifactReady } from "./control";

// Quoting the alternative moves must not spend a single charge.
export function resonate(
  s: State,
  move: Move,
  expected: Move,
  adjustments: CombatAdjustment[],
  onSpirit?: (tool: import("../economy/holdings").Vessel) => void,
) {
  const a = s.estate,
    h = a?.history,
    v = s.high!,
    d = v.duel!;
  if (!a || !h) return;
  const main = s.journey.main,
    prev = d.effect,
    weak = d.hp * 2 <= d.maxHp!;
  const grant = (
    note: string,
    damage: number,
    incoming: number,
    recovery = 0,
    preserve = false,
  ) =>
    adjustments.push({
      phase: "exchange",
      note,
      damage,
      incoming,
      recovery,
      preserve,
    });
  let { pulse, shelter, instinct } = h;
  if (
    a.soul &&
    s.treasures.artifacts.includes(a.soul) &&
    !lostUse(s, a.soul) &&
    (v.spentTool !== a.soul || v.marks.includes("toolFixed"))
  ) {
    if (
      a.soul === "tideBlade" &&
      move === "strike" &&
      (prev === "guard" || prev === "discern")
    ) {
      grant("剑灵追锋", 21, 0);
      onSpirit?.(a.soul);
    }
    if (
      a.soul === "tideSeal" &&
      (d.turn < 2 || (move === "guard" && prev === "strike"))
    ) {
      grant("印灵分身", 4, -15);
      onSpirit?.(a.soul);
    }
    if (a.soul === "spiritPearl" && weak && !shelter) {
      grant("珠灵守命", 0, -8, 16, true);
      onSpirit?.(a.soul);
      shelter = true;
    }
  }
  if (
    past(s, "reforged") &&
    h.vessel &&
    s.treasures.artifacts.includes(h.vessel)
  ) {
    if (h.vessel === "tideBlade" && pulse >= 2 && move === "strike")
      grant("叠锻卸震", 5, -14);
    if (h.vessel === "spiritPearl" && move === "discern" && move === expected)
      grant("珠心照影", 0, 0, 14);
    if (h.station === "tideSeal" && past(s, "sentSeal"))
      grant("子印镇脉", -5, 5);
  }
  if (past(s, "sideBlade") && !d.turn && move === "strike")
    grant("兼修·剑意留痕", 10, 0);
  if (past(s, "sideSpring") && weak && move === "guard")
    grant("兼修·枯木逢春", 0, 0, 10);
  if (past(s, "sideBreath") && prev === "strike" && move === "guard")
    grant("兼修·两仪换位", 2, -10);
  if (a.art && s.outerSea.method !== "clear" && s.conclave.method !== "still") {
    if (past(s, "tradeLore")) {
      if (main === "blade" && !d.turn && move === "strike") {
        pulse = 2;
        grant("藏锋诀", 0, -5);
      }
      if (main === "spring" && d.turn % 3 === 0 && move === "guard")
        grant("返魂篇", 0, 0, 19);
      if (
        main === "breath" &&
        !d.turn &&
        move === "discern" &&
        s.treasures.artifacts.length >= 2
      )
        grant("流转图", 21, -18);
    }
    if (main === "blade") {
      if (move === "strike" && pulse >= 2) {
        grant(
          a.art === 4 ? "万剑归一" : "剑痕齐发",
          pulse * (a.art === 4 ? 13 : 7),
          a.art >= 3 ? -9 : 3,
        );
        pulse = 0;
      } else if (move === expected || move === "strike")
        pulse = Math.min(4, pulse + 1);
    } else if (main === "spring") {
      if (move === "guard" && prev === "discern" && a.art >= 2)
        grant("生息回流", 0, 0, 13);
      if (a.art >= 3 && !instinct && weak && move === expected) {
        grant("逆转生机", 0, 0, a.art === 4 ? 36 : 22, a.art === 4);
        instinct = true;
      }
    } else if (main === "breath" && a.art >= 2) {
      const spare = artifactIds.find(
        (k) =>
          !lostUse(s, k) &&
          artifactReady(s, k) &&
          !s.treasures.artifacts.includes(k) &&
          (v.spentTool !== k || v.marks.includes("toolFixed")),
      );
      if (spare && move === "discern" && prev !== "discern")
        grant(
          "分神借器",
          spare === "tideBlade" ? 17 : 6,
          spare === "tideSeal" ? -15 : -4,
          spare === "spiritPearl" ? 10 : 0,
        );
      if (a.art === 4 && prev && prev !== move && move === expected) {
        pulse++;
        if (pulse >= 2) {
          grant("万法归元", 20, -20);
          pulse = 0;
        }
      }
    }
  }
  return { pulse, shelter, instinct };
}
export function finishResonance(s: State, win: boolean) {
  const h = s.estate?.history;
  if (!h) return "";
  h.pulse = 0;
  h.shelter = h.instinct = false;
  const k = h.vessel;
  if (
    !win ||
    !k ||
    s.estate?.soul ||
    !s.treasures.artifacts.includes(k) ||
    (s.high!.spentTool === k && !s.high!.marks.includes("toolFixed"))
  )
    return "";
  h.victories++;
  return h.victories <= 2 ? "本命器随身应战，已胜" + h.victories + "场。" : "";
}
