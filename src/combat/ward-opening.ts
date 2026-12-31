import type { CombatAdjustment } from "./types";
import type { trialBeat } from "./trial";

// The tell comes from the saved impact roll. Ordinary counters remain available.
// Both branches answer the main attack. A false target forfeits the ward
// counter and takes one backlash, not a second penalty for a wrong stance.
const openings: Record<
  string,
  readonly [string, string, string, string, number]
> = {
  idol: ["轴", "石屑落", "积尘不动", "截落尘的石轴", 1],
  lord: ["掌", "碎石倒飞", "碎石坠地", "迎着倒飞的碎石", 1],
  trial: ["阵眼", "影合", "影分", "截将合的双影", 2],
  pulse: ["脉", "逆行", "顺行", "截逆行的灵息", 2],
  bell: ["钟耳", "水纹向内", "水纹向外", "循内收的水纹", 4],
  seals: ["印", "盐霜消融", "盐霜凝结", "趁盐霜消融", 4],
};

type Strike = Extract<CombatAdjustment, { phase: "exchange" }>;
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
