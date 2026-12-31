import type { State } from "../world";
import type { SkySite } from "./sky-road";

// One bit per landmark, in the order shown on the painting.
const patterns: Record<SkySite, [number, string, string, string]> = {
  starSea: [3, "遮日", "让孤礁和海底天各映一星，天上不留日影。", "双星引渡"],
  hangingStone: [
    5,
    "续篆",
    "苔下已是一生的起笔，只补丹破和出界两笔。",
    "脱凡残篆",
  ],
  skyWall: [2, "镇山", "界壁将崩，熄去一切虚光，独留不动之物。", "定山钉"],
  thunderWell: [
    6,
    "缚雷",
    "雷心一亮，三境俱焚。只让紫电在雷脊和天顶间奔走。",
    "囚雷环",
  ],
  headwater: [1, "分水", "源水尽归人界。云上须空，分汊须涸。", "一界水印"],
  lastStep: [4, "留锚", "脚下石阶尽数退去。天外风灯熄，唯故土有光。", "归乡锚"],
};
const pairs: SkySite[][] = [
  ["starSea", "skyWall"],
  ["hangingStone", "thunderWell"],
  ["headwater", "lastStep"],
];
export function anchorGate(k: SkySite) {
  return pairs.findIndex((group) => group.includes(k));
}
export function extraAnchor(s: State, i: number) {
  return pairs[i]?.find((k) => s.revisited?.[k] === "imprint");
}
export function skyRescue(s: State, i: number) {
  if (s.version < 145 || i < 0 || i > 2) return;
  const j = s.nascentJourney;
  const spent = j.ending.rounds.filter((r) => r?.skyAid).length;
  if (spent >= 2) return;
  const extra = extraAnchor(s, i);
  // Spend a matching return first, even at the first gate, so the
  // original rescue remains available for a later gate.
  if (extra) return patterns[extra][3] + "回响";
  if (
    spent &&
    !extraAnchor(
      s,
      j.ending.rounds.findIndex((r) => r?.skyAid),
    )
  )
    return;
  if (s.thunderSeal && ["blade", "spring", "breath"][i] === s.thunderSeal)
    return "分神照劫";
  const found = j.skyFinds?.find(
    (k) =>
      k === "lastStep" ||
      [["starSea", "skyWall"], ["hangingStone", "thunderWell"], ["headwater"]][
        i
      ]!.includes(k),
  );
  return found ? patterns[found][3] : undefined;
}
