import { accordTool, type AccordTool } from "./accord";
import type { CombatArt } from "./arts";
import type { Move } from "./types";

export const schools = {
  blade: { move: "strike", art: "swordRush", trace: "剑锋" },
  spring: { move: "guard", art: "springBind", trace: "木灵" },
  breath: { move: "discern", art: "qiWave", trace: "气刃" },
} as const;

export interface Pursuit {
  main: keyof typeof schools;
  watched: Move;
  tool: AccordTool | undefined;
  trained: boolean;
  rush: boolean;
  phase: "read" | "chase" | "lure" | "cross";
}

// Raw realm units, after art multipliers and before the lethal/healing check.
// A bait costs position now. The next cast may redirect the pursuer, but
// cannot cancel a read on the very same cast or make a missed ritual count.
export function pursue(
  r: Pursuit,
  move: Move,
  art: CombatArt | undefined,
  damage: number,
  incoming: number,
  enemy: number,
  correct: boolean,
) {
  const cast = art && accordTool(art);
  const main = art === schools[r.main].art;
  if (r.phase === "lure") {
    if (!art && move === r.watched) {
      // An apparently open lane can still finish. Otherwise the foe gives
      // ground to the blow and turns it back. A named cast can go around it.
      if (damage >= enemy) return;
      return {
        damage: Math.max(1, damage - (r.rush ? 8 : 20)),
        incoming: incoming + (r.rush ? 18 : 7),
        plan: r.rush ? "强穿 · 须受反震" : "贴近 · 劲力受阻",
        note: r.rush
          ? "暗劲藏在空处，回震直透手腕。"
          : "你贴身切入，回流却卸去了大半劲力。",
      };
    }
    if (!art) return;
  } else if (r.phase !== "chase") {
    if (!art && move === r.watched && damage < enemy) {
      return {
        damage: Math.max(1, damage - (r.rush ? 0 : correct ? 3 : 11)),
        incoming: incoming + (r.rush ? 7 : 2),
        note: "旧势被封，来劲追着你的落脚处压去。",
        plan: r.phase === "read" ? "引劲 · 先受反震" : "旧势受阻 · 反震",
      };
    }
    if (cast && cast === r.tool && move !== r.watched && correct) {
      return {
        damage: damage + (r.rush ? 9 : 0),
        incoming: Math.max(0, incoming - (r.rush ? 0 : 9)),
        note: r.rush ? "来势未合，器光已从侧面穿过。" : "器光拦下了回劲。",
        plan: r.rush ? "侧击 · 迎着来势" : "截流 · 留力自守",
      };
    }
    return;
  }
  if (!main && (!cast || r.tool !== cast)) return;
  const force = r.trained ? 26 : 17;
  if (main) {
    if (r.main === "blade")
      return {
        damage: damage + force,
        incoming: incoming + (r.rush ? 10 : 5),
        note: "追劲未收，你迎锋抢进了一剑。",
        plan: "迎锋 · 攻强守弱",
      };
    if (r.main === "spring")
      return {
        damage: damage + (r.rush ? 6 : 0),
        incoming: Math.max(0, incoming - force),
        note: "藤根缠住追劲，护在丹田之前。",
        plan: "缠劲 · 护身",
      };
    const turned = Math.min(force, Math.max(0, Math.floor(incoming / 2)));
    return {
      damage: damage + turned,
      incoming: incoming - turned,
      note: "你引追劲回旋，随气刃送出。",
      plan: "回旋 · 借重击还手",
    };
  }
  if (cast === "tideSeal")
    return {
      damage: damage + (r.rush ? 8 : 0),
      incoming: Math.max(0, incoming - force),
      note: "追劲撞在印底，沉进脚下。",
      plan: "沉劲 · 护身",
    };
  if (cast === "tideBlade")
    return {
      damage: damage + force,
      incoming: incoming + (r.rush ? 8 : 3),
      note: "剑潮倒卷，追劲和剑锋撞在一处。",
      plan: "撞潮 · 拼伤",
    };
  return {
    damage: damage + (r.rush ? force : 8),
    incoming: Math.max(0, incoming - (r.rush ? 0 : force)),
    note: r.rush
      ? "追劲穿过珠影，露出了一线真形。"
      : "追劲落在珠影里，擦身而过。",
    plan: r.rush ? "照形 · 追击" : "留影 · 卸力",
  };
}
