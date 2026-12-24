// Shared by the choice at the gate and the combat replay.
export const ferryInsight = 36;
export const recoveryReads = 3;
export const recoveryInsight = ferryInsight / 2;
// An unfinished v137 expedition and the pupil's 叠响破岩 retain the direct counter.
export const oldBlade = { name: "半步剑域", move: "strike", damage: 12, hint: "反击破招时加重剑锋" } as const;
export const returnCut = oldBlade.damage / 2;
export const ferrySkills = {
  knife: { name: "半寸截潮", move: "strike", damage: 12, hint: "破绽反击或同路术法首次破招增伤。余锋可接下一重首招" },
  stone: {
    name: "退潮定足",
    move: "guard",
    reserve: "root",
    damage: 0,
    hint: "守势破招后，可抵一次失手的部分伤害",
  },
  blade: {
    name: "半步剑域", move: "guard", damage: 0, reserve: "sword",
    hint: "守势破招后藏一剑。破绽反击可截任意来招，正中破绽则略增伤",
  },
  spring: {
    name: "藏冬护根",
    move: "guard",
    reserve: "root",
    damage: 0,
    hint: "守势破招后，可抵一次失手的部分伤害",
  },
  breath: {
    name: "静息辨影",
    move: "discern",
    reserve: "breath",
    damage: 0,
    hint: "辨影破招后，可免守势放一次归元气刃",
  },
} as const;
