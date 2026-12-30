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
  if (main !== "blade" && past(s, "sideBlade") && !d.turn && move === "strike")
    grant("兼修·剑意留痕", 10, 0);
  if (main !== "spring" && past(s, "sideSpring") && weak && move === "guard")
    grant("兼修·枯木逢春", 0, 0, 10);
  if (
    main !== "breath" &&
    past(s, "sideBreath") &&
    prev === "strike" &&
    move === "guard"
  )
    grant("兼修·两仪换位", 2, -10);
  if (a.art && s.outerSea.method !== "clear" && s.conclave.method !== "still") {
    if (a.loreSchool === main && past(s, "tradeLore")) {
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
    const correct = move === expected,
      rank = a.art;
    // The opening is projected until the first action is committed. A
    // restarted wave keeps its stored marks instead of stacking another set.
    if (rank === 4 && !d.turn) {
      if (main === "blade") {
        pulse = Math.max(pulse, move === "strike" && correct ? 3 : 2);
        grant("双剑入鞘", 0, -8);
      } else if (main === "spring") {
        pulse = Math.max(pulse, 1);
        grant("春种护脉", 0, -10, 8);
      } else if (main === "breath" && correct) {
        pulse = Math.max(pulse, 1);
        grant("归元起阵", 8, -15);
      }
    }
    if (main === "blade") {
      // A parry sets up an immediate release, a split stroke keeps one mark.
      if (rank >= 2 && prev === "guard" && move === "strike" && correct) {
        pulse = Math.min(4, pulse + 1);
        grant("截雷一剑", 0, -12);
      }
      if (move === "strike" && pulse >= 2) {
        const all = rank === 4 && pulse >= 3;
        const split = rank >= 3 && !all;
        grant(
          all ? "万剑归一" : split ? "一剑分光" : "剑痕齐发",
          pulse * (all ? 35 : split ? 14 : 8),
          all ? -24 : split ? -10 : 3,
        );
        pulse = split ? 1 : 0;
      } else if (correct || move === "strike") {
        pulse = Math.min(4, pulse + 1);
        if (rank === 4 && correct && move === "discern" && prev !== "discern") {
          pulse = Math.min(4, pulse + 1);
          grant("照隙藏剑", 0, -8);
        }
        if (d.turn || move !== "strike") grant("剑意留痕", 0, 0);
      }
    } else if (main === "spring") {
      if (move === "guard" && weak) grant("枯木逢春", 0, -4, 9);
      if (rank >= 2) {
        if (move === "discern" && correct) {
          pulse = Math.min(2, pulse + 1);
          grant("生息留种", 0, 0);
        } else if (move === "guard" && pulse) {
          grant(
            "生息相连",
            (rank === 4 ? 32 : rank === 3 ? 15 : 0) * pulse,
            -5 * pulse,
            10 * pulse,
          );
          pulse = 0;
        }
      }
      if (rank === 4 && move === "strike" && correct && pulse) {
        grant("春雷破土", 49 * pulse, -14, 16 * pulse);
        pulse = 0;
      }
      if (rank >= 3 && !instinct && weak && correct) {
        grant("逆转生机", 0, 0, 22);
        if (rank === 4) grant("一念长春", 0, 0, 14, true);
        instinct = true;
      }
    } else if (main === "breath") {
      if (prev === "strike" && move === "guard") {
        grant("两仪换位", 0, -12);
        pulse = Math.max(1, pulse);
      }
      if (rank >= 2 && move === "discern" && prev !== "discern") {
        const spare = artifactIds.find(
          (k) =>
            !lostUse(s, k) &&
            artifactReady(s, k) &&
            !s.treasures.artifacts.includes(k) &&
            (v.spentTool !== k || v.marks.includes("toolFixed")),
        );
        if (spare)
          grant(
            "分神借器",
            spare === "tideBlade" ? 17 : 6,
            spare === "tideSeal" ? -15 : -4,
            spare === "spiritPearl" ? 10 : 0,
          );
      }
      if (rank >= 3 && prev && prev !== move && correct) {
        pulse = Math.min(3, pulse + (rank === 4 && move === "discern" ? 2 : 1));
        grant("阵中有阵", 4 * pulse, -4 * pulse);
        if (rank === 4 && pulse >= 3) {
          grant("万法归元", 73, -32, 20);
          pulse = 0;
        }
      } else if (pulse && move === "discern") {
        grant("两仪还劲", 8 * pulse, -3 * pulse);
        pulse = 0;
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
