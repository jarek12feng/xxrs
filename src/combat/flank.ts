import { combatArts, type CombatArt } from "./arts";
import type { BattleState, Move } from "./types";

export type Field = "sea" | "duel" | "vault" | "furnace" | "storm" | "rift";
const scenes = {
  claw: ["双螯正往旧落点钳去", "攻螯根", "你从螯下切入，双钳撞在一处。"],
  scale: ["鳞蛟循着旧印翻身", "借潮撞鳃", "你贴着鳃缝错开，潮头撞回蛟腹。"],
  duel: [
    "对方抢先移步，肘下露出空门",
    "侧身切入",
    "你错开半步，抢进对方露出的空门。",
  ],
  vault: ["阵纹正封住上回的落点", "击暗枢", "明纹合拢，你已触到了背面的暗枢。"],
  gate: ["石瓣循上次的水痕合拢", "引水撞枢", "你借侧槽的水势撞开石瓣。"],
  furnace: ["石臂先落向旧路", "截住石臂", "石臂落空，肘枢露在了你面前。"],
  storm: ["余雷正沿旧痕聚拢", "导雷入地", "你错开焦痕，余雷从身侧泄入地脉。"],
} as const;
type Scene = keyof typeof scenes;

const turnAside = {
  guard: "strike",
  discern: "guard",
  strike: "discern",
} as const;
const evade = { guard: "discern", discern: "strike", strike: "guard" } as const;
type Flank = { scene: Scene; waiting: string; gap: Move; committed: boolean };

// A returning lead gives the foe a chance to lean towards the old target.
// Following the prescribed basic sequence of a tide or a ritual stays safe.
export function flank(b: BattleState, field: Field): Flank | undefined {
  if (!b.flanks || !b.flow || !b.cadence || field === "rift") return;
  const ids = b.cadence.split(".");
  if (ids.length < 4) return;
  const recent = ids.slice(-4);
  const [a, x, y, again] = recent;
  if (a !== again || a === x || a === y || x === y) return;
  const mixed = recent.some((id) => Object.hasOwn(combatArts, id));
  if (!mixed && field !== "duel") return;
  const committed = ids.length === 5 && ids[0] === y;
  // A foe already staggering cannot set a new ambush.
  if (!committed && b.maxEnemy && b.enemy * 10 <= b.maxEnemy) return;
  const scene =
    field === "sea"
      ? "depth" in b && b.depth === 2
        ? "scale"
        : "claw"
      : field === "furnace" && "kind" in b && b.kind === "outer"
        ? "gate"
        : field;
  const move = combatArts[x as CombatArt]?.move ?? (x as Move);
  const gap =
    (scene === "duel" && move === "discern") ||
    scene === "vault" ||
    scene === "storm" ||
    scene === "claw"
      ? turnAside[move]
      : evade[move];
  return { scene, waiting: x!, gap, committed };
}

export function flankTell(t: Flank, name: string, observe = false) {
  const [cue, point] = scenes[t.scene];
  if (observe) {
    const signs = {
      guard: "劲力贴地卷来。",
      discern: "虚影背后另有一道微光。",
      strike: "正面空了半寸。",
    };
    return (
      cue +
      "。再用" +
      name +
      (t.committed ? "会遭反打。" : "易被截住。") +
      signs[t.gap]
    );
  }
  const action = { guard: "守势", discern: "辨影", strike: "反击" }[t.gap];
  return (
    cue +
    "。再用" +
    name +
    (t.committed ? "会遭反打" : "易被截住") +
    "。基础" +
    action +
    "可" +
    point +
    "。"
  );
}

export function flankTurn(
  t: Flank,
  enemy: number,
  move: Move,
  art: CombatArt | undefined,
  correct: boolean,
  damage: number,
  incoming: number,
) {
  if ((art ?? move) === t.waiting) {
    if (
      !t.committed &&
      damage >= enemy &&
      ((t.scene !== "gate" && t.scene !== "furnace") || move === "strike")
    )
      return {
        damage,
        incoming,
        plan: "抢在合围前",
        note: "这一击抢在合围之前。",
      };
    // The first interception turns half the force aside. A second matching
    // step confirms the read. Stronger attacks feed more recoil, up to the cap.
    const ratio = t.committed ? 0.14 : 0.5;
    const through = Math.max(1, Math.floor(damage * ratio));
    const recoil = Math.ceil(Math.min(28, Math.max(0, damage - through) * 0.2));
    return {
      damage: through,
      incoming: incoming + recoil + (t.committed ? 14 : 5),
      plan: t.committed ? "旧路受制，借力反打" : "迎着截招，反震随劲力增加",
      note: scenes[t.scene][0] + "，劲力被引回。",
    };
  }
  if (!art && move === t.gap) {
    return {
      damage: damage + 18,
      incoming: Math.ceil(Math.max(0, incoming) * 0.5),
      plan: scenes[t.scene][1] + " · 借势卸力",
      note: scenes[t.scene][2],
    };
  }
  if (correct && t.committed)
    return {
      damage: damage + 10,
      incoming: Math.max(0, incoming - 6),
      plan: undefined,
      note: "你临阵换势，卸开来劲。",
    };
}
