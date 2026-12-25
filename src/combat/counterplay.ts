import type { Move } from "./types";
export type Adversary =
  "human" | "beast" | "array" | "tide" | "spar" | "mentor";
export interface Counterplay {
  foe: Adversary;
  realm: number;
  message?: string;
  fixedUnits?: boolean;
  exposedArray?: boolean;
  readIntent?: boolean;
  canIntercept?: boolean;
  covered?: string;
  feint?: string;
}
const miss = {
  human: [
    "让过空招，贴身追了一步。",
    "对手换步绕开锋芒，从肘下还击。",
    "虚招已收，掌风抢在神念之前。",
  ],
  beast: [
    "爪尖勾住护光，猛地一扯。",
    "扑势未尽，利爪已拍到身侧。",
    "兽影掠过，背后腥风骤起。",
  ],
  array: [
    "阵眼轮转，灵压绕过护体。",
    "阵壁已合，锋芒倒卷。",
    "假枢亮起，回震直入识海。",
  ],
  tide: ["回浪绕过护体。", "潮头压住攻势。", "回水未散，灵息逆冲。"],
  mentor: ["护势被点开。", "锋尖被拨偏。", "步法已被看破。"],
  spar: ["对方卸力换步。", "攻势扑空。", "对方借机抢先。"],
} as const;

// Work in the attacker's authored units, before kill, healing and resource checks.
// Never key difficulty off the player's HP, upgrades or inventory.
export function enemyCounter(
  rule: Counterplay,
  turn: number,
  previous: string,
  move: Move,
  correct: boolean,
  damage: number,
  incoming: number,
  main?: string | null,
) {
  const { foe, realm } = rule;
  if (correct) return;
  const repeated = previous === move;
  const familiar =
    main ===
    (move === "guard" ? "spring" : move === "strike" ? "blade" : "breath");
  // The first exchange is readable without already knowing a foe's pattern.
  // A rehearsed riposte should not stack twice with the master's own trap.
  if (!turn) return;
  // People can read footwork and beasts can pursue after two exchanges.
  // Keep practiced responses safer.
  const pursuit = turn >= 2 && (foe === "human" || foe === "beast") && !familiar;
  // Later false openings on ancient constructs also catch alternating basics.
  const backlash = rule.exposedArray && realm === 0 && foe === "array" && turn >= 2 && !familiar;
  if (realm < 2 && !repeated && !pursuit && !backlash) return;
  // Several schools already levy a stronger price for an exposed setup.
  const limit = realm === 1 ? 12 : 9;
  if (realm < 2 && incoming >= limit && familiar) return;
  if ((foe === "mentor" || foe === "spar") && !repeated) return;
  const index = move === "guard" ? 0 : move === "strike" ? 1 : 2;
  const practice = foe === "spar" || foe === "mentor";
  const force = [5, 7, 26, 18][realm]!;
  const enraged = foe === "beast" && turn >= 2;
  const additional = practice
    ? 2
    : Math.round(force * (1 + (repeated ? 0.35 : 0) + (enraged ? 0.5 : 0)));
  const punish =
    realm < 2
      ? Math.max(0, Math.min(additional, limit - Math.max(0, incoming)))
      : additional;
  const keep = practice
    ? 1
    : realm < 2
      ? familiar
        ? 0.55
        : 0.12
      : foe === "array" && move === "strike"
        ? 0.26
        : foe === "human" && repeated
          ? 0.24
          : 0.42;
  const next = Math.max(1, Math.floor(damage * keep));
  if (next >= damage && !punish) return;
  const warning =
    rule.message ??
    (
      {
        human: "对手抢先",
        beast: enraged ? "激怒追扑" : "妖兽反扑",
        array: "阵势反震",
        tide: "回潮反噬",
        mentor: "招式被破",
        spar: "被借势",
      } as const
    )[foe];
  const note = rule.message ?? (enraged ? "兽性已发，" : "") + miss[foe][index];
  const changes = [
    damage > next ? "削势 −" + (damage - next) : "",
    punish ? "承伤 +" + punish : "",
  ];
  return {
    warning,
    damage: next,
    incoming: Math.max(0, incoming) + punish,
    note: note + changes.filter(Boolean).join("，") + "。",
  };
}
