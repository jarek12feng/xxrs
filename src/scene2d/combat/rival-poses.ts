import type { Move } from "../../combat";
import type { CombatBeat, CombatSnapshot } from "./sequence";

/** Explicit cast list: some battle cutouts also play unrelated roles in other scenes.
 * Every sheet faces screen left, independent of the idle painting's native facing. */
export const rivalPoses = {
  巩砚: "gongyan",
  裴逐风: "peizhufeng",
  邱星罗: "qiuxingluo",
  段厉: "duan-li",
  许砚舟: "xu-yanzhou-v1",
  温序: "wen-xu-v1",
  沈砺: "shen-li-v1",
  祝庭的渡口执卫: "ferry-guard",
  罗砺: "rank-luoli",
  周雁回: "rank-zhouyanhui",
  孟照野: "rank-mengzhaoye",
  江问荷: "rank-jiangwenhe",
  顾沧遥: "gu-cangyao-v1",
  纪闻霜: "ji-wenshuang-v1",
  程砚舟: "cheng-yanzhou-v1",
  叶问苓: "ye-wenling-v1",
  韩砺舟: "han-lizhou",
  贺崇: "he-chong-combat",
  护路修士: "duty-envoy",
  阮芷: "ruan-zhi",
  守灯的后辈: "foundation-guard",
  沈渡虚: "shen-duxu",
} as const;

function rivalPose(name: string) {
  const actor = name.split("·", 1)[0]!.trim();
  if (!Object.hasOwn(rivalPoses, actor)) return;
  return rivalPoses[actor as keyof typeof rivalPoses];
}

// Match both the named role and its current clothes. A later breakthrough
// must never quietly put an earlier costume back on the combatant.
const realmDuels = new Map<string, readonly string[]>([
  ["罗砺", ["luo-foundation"]],
  ["顾沧遥", ["gu-golden", "gu-nascent"]],
  ["纪闻霜", ["ji-nascent"]],
  ["沈渡虚", ["shen-nascent"]],
  ["叶问苓", ["ye-golden"]],
  ["阮芷", ["ruan-golden-ready", "ruan-nascent-ready"]],
  ["贺崇", ["he-golden-ready"]],
  ["秦照晚", ["qin-foundation-ready", "qin-golden-ready", "qin-nascent-ready"]],
  ["苏婉宁", ["su-golden-ready", "su-nascent-ready"]],
  ["俞枭", ["xiao-foundation-broken", "xiao-golden"]],
  ["阙行舟", ["que-nascent"]],
  ["陆迟", ["lu-foundation"]],
]);

export function dressedSheet(name: string, portrait?: string) {
  if (portrait?.startsWith("/art/peer-realms/")) {
    const actor = name.split("·", 1)[0]!.trim();
    if (actor === "贺崇" && portrait === "/art/peer-realms/he-nascent-ready.webp")
      return "/art/returning-attire/he.webp";
    const outfit = realmDuels.get(actor)?.find(key => portrait === "/art/peer-realms/" + key + ".webp");
    return outfit && "/art/realm-duels/" + outfit.replace(/-(ready|broken)$/, "") + ".webp";
  }
  return rivalSheet(name);
}

export function rivalSheet(name: string) {
  const pose = rivalPose(name);
  return pose && "/art/duel-poses/" + pose + ".webp";
}

// The response is the key in the rules, the pose is the *opponent's* action.
const techniques = {
  许砚舟: { guard: "沉肩推掌", discern: "旋身扫掌", strike: "双掌开山" },
  沈砺: { guard: "贯锋", discern: "藏剑回扫", strike: "回锋挑剑" },
  韩砺舟: { guard: "压浪沉刀", discern: "贴水回刀", strike: "断浪举刃" },
  顾沧遥: { guard: "覆潮掌", discern: "回潮步", strike: "悬铃引浪" },
  纪闻霜: { guard: "霜刃", discern: "镜中回身", strike: "拔冰起刃" },
  贺崇: { guard: "镇阶", discern: "回风剑", strike: "越缆追刺" },
  沈渡虚: { guard: "镇门印", discern: "分印", strike: "召印" },
} satisfies Partial<Record<keyof typeof rivalPoses, Record<Move, string>>>;

export function hasTechniqueSheets(name: string) {
  return Object.hasOwn(techniques, name);
}

export function rivalStance(
  s: CombatSnapshot | null,
  beat?: CombatBeat | null,
) {
  if (!s || s.fieldwork || (!beat && (!s.enemy || !s.player))) return;
  const actor = s.enemyName.split("·", 1)[0]!.trim();
  if (!Object.hasOwn(techniques, actor)) return;
  // Never show the next wind-up while resolving the committed exchange.
  const tell = beat ? beat.incomingTell : s.tell;
  if (!tell) return;
  return {
    title: techniques[actor as keyof typeof techniques][tell],
    tell,
    desperate: beat ? beat.incomingDesperate : s.desperate,
    broken:
      !!beat?.snapshot.answered &&
      beat.enemyLost > 0 &&
      beat.snapshot.player > 0,
  };
}

export function techniqueSheets(base: string) {
  const stem = base.slice(0, -5);
  return {
    guard: base,
    discern: stem + "-turn.webp",
    strike: stem + "-open.webp",
  };
}

// Reach measured from the planted foot to the point of the extended weapon.
export function rivalClearance(name: string, tell?: Move) {
  switch (rivalPose(name)) {
    case "he-chong-combat":
      return tell === "strike" ? 0.82 : 0.69;
    case "ji-wenshuang-v1":
    case "shen-li-v1":
      return 0.68;
    case "foundation-guard":
    case "peizhufeng":
    case "duan-li":
      return 0.72;
    case "ferry-guard":
    case "rank-luoli":
      return 0.79;
  }
}
