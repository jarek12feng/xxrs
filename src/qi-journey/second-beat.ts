import { fieldArts } from "../techniques/continuity";
import type { State } from "../world";
import type { BattleBeat } from "./content";
import type { Move } from "../combat";
import type { PreparationRoute } from "./preparation";

// The first caravan stays a lesson. Only new trials and the approach to
// the spring have the second exchange. Old encounters retain their cues.
export function validReadStep(s: State, version: number) {
  const q = s.qiJourney;
  const d = q?.duel;
  return (
    !d ||
    !Object.hasOwn(d, "readStep") ||
    (version >= 150 &&
      d.readStep === true &&
      d.combatScale === 1 &&
      q.node === 1 &&
      (!q.gates || q.trial === "sect" || q.trial === "wander"))
  );
}

export const fieldLessons: Record<PreparationRoute, string> = {
  sect: "回辙劲 · 在淬脉泉守住岩獾，翻腹时反击可截断还击。此后至筑基圆满，换势以反击招式破招可追伤。",
  medicine:
    "引兽香 · 在淬脉泉守住岩獾，翻腹时辨影可引它撞石。此后至筑基圆满，换势以守势招式破招可卸力。",
  wander:
    "听石诀 · 在淬脉泉守住岩獾，翻腹时辨影可借石缝困住它。此后至筑基圆满，换势以辨影招式破招可追伤卸力。",
};

export function fieldLesson(s: State) {
  const q = s.qiJourney;
  const d = q.duel;
  if (
    !d?.readStep ||
    !d.rhythm ||
    q.trial ||
    q.gates ||
    d.turn !== 1 ||
    d.effect !== "guard"
  )
    return;
  const learned = q.preparations[0]!;
  return {
    strike: learned.sect === 3 ? fieldArts.sect.name : undefined,
    discern:
      learned.medicine === 3
        ? fieldArts.medicine.name
        : learned.wander === 3
          ? fieldArts.wander.name
          : undefined,
  };
}

export function lessonUse(s: State, move: Move) {
  if (move === "guard") return;
  const name = fieldLesson(s)?.[move];
  if (!name) return;
  return {
    name,
    text:
      name === "回辙劲"
        ? "回辙劲压住前爪，岩獾没能翻身。"
        : name === "引兽香"
          ? "引兽香落在石壁上，岩獾循香撞了个正着。"
          : "听石诀震开石缝，岩獾的前爪陷了进去。",
  };
}

export function secondBeat(s: State, identity: string): BattleBeat | undefined {
  const d = s.qiJourney.duel;
  if (!d?.readStep) return;
  if (!d.turn && identity === "escort-raider" && !s.qiJourney.gates) {
    const cover = {
      phase: "exchange",
      damage: -18,
      incoming: 0,
      note: "隔着木桩，桩身卸去了大半劲力，伤害 −18。",
    } as const;
    return {
      tell: "刀客藏在木桩后，刀气贴地扫向脚踝。隔着厚木，剑锋够不到他。",
      responses: ["guard"],
      adjustments: { strike: cover, discern: cover },
    };
  }
  if (!d.turn || !d.rhythm) return;
  if (d.turn >= 3 && (d.rhythm.endsWith("ggg") || d.rhythm.endsWith("ddd"))) {
    if (identity === "escort-raider")
      return {
        tell: "刀客虚晃两刀，刀影交叠，地上却只有一道脚印。",
        responses: ["discern"],
      };
    if (identity === "herb-marten")
      return {
        tell: "药篓忽地一轻，灵貂双爪抱着篓口，腹下再无遮掩。",
        responses: ["strike"],
      };
  }
  if (
    identity === "escort-raider" &&
    !s.qiJourney.gates &&
    d.turn === 3 &&
    /^[sd]gd$/.test(d.rhythm)
  )
    return {
      tell: "桩下水洼里的一抹刀光是倒影。你已绕到刀客背后，他的后心全露。",
      responses: ["strike"],
    };
  if (d.turn === 1) {
    if (identity === "redback-badger") {
      const lesson = fieldLesson(s);
      if (lesson?.strike || lesson?.discern)
        return {
          tell:
            "岩獾翻身露腹，前爪正往石缝里刨。" +
            (lesson.strike ? "爪下有两道车辙。" : "") +
            (lesson.discern ? lesson.discern + "沿着石纹传来一丝震动。" : ""),
          responses: ["strike", "discern"],
          adjustments: {
            strike: {
              phase: "power",
              damage: 4,
              note: "岩獾露腹，反击直中软处，伤害 +4。",
            },
          },
        };
    }
    if (identity === "escort-raider" && d.effect === "discern")
      return {
        tell: "刀锋挑断铃绳，刀客弯腰去接铜铃，一侧肋下全露。",
        responses: ["strike"],
      };
    if (identity === "outer-bronze-guard" && d.effect !== "discern")
      return {
        tell: "铜卫两臂交错，三处枢眼同时转动。只有一处落下铜屑。",
        responses: ["discern"],
      };
  }
  if (d.turn === 2) {
    if (
      identity === "escort-raider" &&
      !s.qiJourney.gates &&
      /^[sd][sdg]$/.test(d.rhythm)
    ) {
      if (d.effect === "guard")
        return {
          tell: "木屑扑面，刀光从桩后和林间同时闪过。哪一道照亮了铜铃？",
          responses: ["discern"],
        };
      return {
        tell: "木桩上的裂纹仍在，刀客回身又是一刀。这回刀背正对裂口。",
        responses: ["guard"],
      };
    }
    if (
      identity === "outer-bronze-guard" &&
      d.effect === "guard" &&
      d.rhythm === "dg"
    )
      return {
        tell: "铜臂砸进石底，胸口裂开一道长缝。缝里一明一暗，两枚枢眼错开。",
        responses: ["strike", "discern"],
      };
    if (
      identity === "redback-badger" &&
      d.effect === "discern" &&
      d.rhythm === "dd"
    )
      return {
        tell: "爪声停了。岩獾衔着草跃上石梁，腹下空门大开。",
        responses: ["strike"],
      };
    if (identity === "outer-bronze-guard" && d.effect !== "guard")
      return { tell: "铜甲已合，双臂挟着风声横扫过来。", responses: ["guard"] };
    if (identity === "escort-raider" && d.effect === "strike")
      return {
        tell: "刀客借力滚进林中，左右各有一道刀影，只有一处枝头在颤。",
        responses: ["discern"],
      };
  }
}

// Missing a feint leaves the real target behind cover. Arts can force a way through.
export function exposedFeint(s: State, identity: string) {
  const d = s.qiJourney.duel;
  if (!d?.readStep || !d.rhythm || d.turn !== 1) return;
  // A first strike drives the marten out of the grass before it can feint.
  if (identity === "herb-marten" && d.effect === "strike") return;
  switch (identity) {
    case "redback-badger":
      return "岩獾蹬石回撞";
    case "escort-raider":
      return "刀客翻腕截脉";
    case "outer-bronze-guard":
      return "铜臂锁住退路";
    case "herb-marten":
      return "灵貂回身咬腕";
  }
}
