// Shared by the choice at the gate and the combat replay.
export const ferryInsight = 36;
export const recoveryReads = 3;
export const recoveryInsight = ferryInsight / 2;
export const ferrySkills = {
  knife: { name: "半寸截潮", move: "strike", damage: 12, hint: "剑锋加重" },
  stone: {
    name: "退潮定足",
    move: "guard",
    damage: 0,
    hint: "留一层护根，失手时卸力",
  },
  blade: { name: "半步剑域", move: "strike", damage: 12, hint: "剑锋加重" },
  spring: {
    name: "藏冬护根",
    move: "guard",
    damage: 0,
    hint: "留一层护根，失手时卸力",
  },
  breath: {
    name: "静息辨影",
    move: "discern",
    damage: 0,
    hint: "留一息，可直接放气刃",
  },
} as const;
