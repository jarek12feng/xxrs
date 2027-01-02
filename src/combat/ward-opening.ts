import type { CombatAdjustment } from "./types";
import type { trialBeat } from "./trial";

// The tell comes from the saved impact roll. Ordinary counters remain available.
// Both branches answer the main attack. A false target forfeits the ward
// counter and takes one backlash, not a second penalty for a wrong stance.
const openings: Record<
  string,
  readonly [string, string, string, string, number]
> = {
  rank: ["剑", "袖口收紧", "袖口未动", "循收紧的袖口", 1],
  spider: ["影", "草茎低伏", "草茎未动", "迎着低伏的草茎", 1],
  idol: ["轴", "石屑落", "积尘不动", "截落尘的石轴", 1],
  lord: ["掌", "碎石倒飞", "碎石坠地", "迎着倒飞的碎石", 1],
  trial: ["阵眼", "影合", "影分", "截将合的双影", 2],
  pulse: ["脉", "逆行", "顺行", "截逆行的灵息", 2],
  flow: ["流", "落叶逆飞", "落叶顺行", "截逆飞的落叶", 2],
  storm1: ["纹", "丹气外泄", "丹气内收", "截外泄的丹气", 4],
  storm2: ["影", "水面起纹", "踏水无痕", "循水面涟漪", 4],
  storm3: ["锁", "锁扣松动", "铁链绷直", "挑松动的锁扣", 4],
  domain: ["岸", "雷光倒卷", "雷光顺落", "引开倒卷的雷光", 5],
  fourth: ["身", "衣摆先动", "影随身动", "截先动的衣摆", 5],
  testSky: ["隙", "碎星外涌", "碎星内落", "击向涌出的碎星", 5],
  split: ["隙", "界光渗出", "界光敛入", "截外渗的界光", 5],
  protect: ["念", "渡钟震响", "渡钟无声", "循渡钟的震响", 5],
  mark: ["星", "星芒逆转", "星芒顺转", "定住逆转的星芒", 5],
  bell: ["钟耳", "水纹向内", "水纹向外", "循内收的水纹", 4],
  seals: ["印", "盐霜消融", "盐霜凝结", "趁盐霜消融", 4],
};

type Strike = Extract<CombatAdjustment, { phase: "exchange" }>;
// The stance may have answered the main move while its target was a feint.
export function missedWard(key: string) {
  const rule = openings[key]?.[3];
  return "误中虚影，反噬伤脉。" + (rule ? "下回" + rule + "。" : "可只拆正招。");
}

export function wardSide(roll: number) {
  return roll < 50 ? "wardLeft" : "wardRight";
}
export function wardOpening(
  beat: ReturnType<typeof trialBeat>,
  previous: string,
  roll: number,
  school: string | null,
) {
  if (!beat?.impact || previous !== beat.prepare) return [];
  const site = openings[beat.key];
  if (!site) return [];
  const [part, real, feint, rule, scale] = site;
  const strike = (
    note: string,
    damage: number,
    incoming: number,
    recovery = 0,
  ): Strike => ({
    phase: "exchange",
    note,
    damage: damage * scale,
    incoming: incoming * scale,
    recovery: recovery * scale,
  });
  const [effect, hint] =
    school === "blade"
      ? ([strike("听松追剑", 15, 4), "追剑有反震之险"] as const)
      : school === "breath"
        ? ([strike("归元截劲", 7, -9), "截劲卸力"] as const)
        : school === "spring"
          ? ([strike("长春引息", 5, -2, 7), "引息，撑住才回气"] as const)
          : ([strike("破隙", 8, -3), "破隙"] as const);
  return (["wardLeft", "wardRight"] as const).map((id, i) => {
    const hit = id === wardSide(roll);
    const target = (i === 0 ? "左" : "右") + part;
    return {
      id,
      text: target + " · " + (hit ? real : feint),
      name: "截" + target,
      hint: rule + " · " + hint + "。误判反噬",
      move: beat.answer,
      missed: !hit,
      exchange: hit ? effect : strike("误中虚影", -4, 3),
    };
  });
}
export type WardTarget = ReturnType<typeof wardOpening>[number];
