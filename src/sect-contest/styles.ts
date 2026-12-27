import type { DuelSkill, DuelStyle } from "../combat/duel";
import type { Move } from "../combat/types";
import { lineageArts } from "../combat/lineage-arts";

function form(response: Move, name: string, power = 0): DuelSkill {
  return { name, response, power, cost: 1, score: (v) => (v.preferred === response ? 10 : 1) };
}
// Every stance has a free fallback, even at the edge of the platform.
const rest = (["guard", "discern", "strike"] as const).map((response): DuelSkill => ({
  name: "收势吐纳",
  response,
  power: -6,
  cost: 0,
  restore: 3,
  score: (v) => (v.preferred === response ? 0 : -1),
}));
export const contestStyles: readonly DuelStyle[] = [
  {
    technique: "镇岳掌经", school: "body", color: "#ffcf84",
    armor: 3,
    mana: 5,
    focus: 0,
    artifact: { name: "守关钟", trigger: "rush", uses: 1, block: 6, hint: "抢攻落空时，钟影再挡一击。" },
    skills: [
      form("guard", "沉山掌"),
      form("strike", "回身掌"),
      form("discern", "踏尘步"),
      {
        name: "叠掌封关",
        response: "guard",
        cost: 2,
        power: 4,
        score: (v) => (v.previous === "strike" && v.remaining > 0.5 ? 20 : -1),
        sign: "许砚舟合掌封住你刚才抢入的空隙，掌劲一重叠着一重。",
        miss: "你没架住第二掌，被推回了台心。",
      },
      ...rest,
    ],
  },
  {
    technique: "双流养息诀", school: "renew", color: "#92ffbb",
    armor: 1,
    mana: 4,
    focus: 0,
    artifact: {
      name: "凝露瓶",
      trigger: "channel",
      uses: 1,
      restore: 2,
      hint: "续炉息时开瓶补灵，趁他换气抢攻可断。",
    },
    skills: [
      { ...form("discern", "双流交织"), form: { gesture: "inscribe", effect: "current" } },
      form("guard", "合袖震"),
      form("strike", "转息"),
      {
        name: "续炉息",
        response: "strike",
        cost: 1,
        power: -5,
        restore: 1,
        heal: 8,
        interruptible: true,
        score: (v) => (v.turn > 0 && v.remaining < 1 && v.pools.uses > 0 ? 20 : -1),
        sign: "温序一手托起丹瓶，换气时胸前露出空门。",
        miss: "瓶中青烟没入袖口，两股灵流重新接上。",
      },
      {
        name: lineageArts.hallFlow.name,
        form: lineageArts.hallFlow.form,
        response: "guard",
        cost: 2,
        power: 4,
        score: (v) => (v.pools.uses === 0 && v.pools.mana >= 3 ? 15 : -1),
        sign: "温序双袖齐振，两股灵流迎面压下。",
        miss: "两股劲一前一后撞上你胸口。",
      },
      ...rest,
    ],
  },
  {
    technique: "太白剑经", school: "blade", color: "#a2ecff",
    armor: 2,
    mana: 6,
    focus: 2,
    focusName: "剑势",
    artifact: {
      name: "青霜剑",
      trigger: "charge",
      uses: 1,
      power: 6,
      hint: "蓄足两重剑势后催动剑锋。抢在剑光合拢前出手可断。",
    },
    skills: [
      ...[form("guard", "御剑术"), form("discern", "分光剑影"), form("strike", "回风剑诀")].map((skill) => ({
        ...skill,
        gain: 1,
      })),
      {
        name: lineageArts.hallSword.name,
        form: lineageArts.hallSword.form,
        response: "strike",
        power: 7,
        cost: 3,
        spend: 2,
        interruptible: true,
        score: () => 30,
        sign: "两道剑光向青霜剑尖合拢，沈砺胸前空门大开。",
        miss: "剑光合成一线，穿过护体灵光。",
      },
      ...rest,
    ],
  },
];
