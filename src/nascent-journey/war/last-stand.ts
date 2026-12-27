import { rivalResponses } from "../../combat";
import type { Move } from "../../combat";
import { fronts, isFront, type Field } from "./record";

// Each opponent turns the last committed stance into a different opening.
interface Reversal {
  after: Readonly<Record<Move, Move>>;
  signs: Record<Move, [sign: string, broken: string]>;
}
const reversals = {
  gu: {
    after: rivalResponses.press,
    signs: {
      guard: ["顾沧遥震碎腕上护印，碎片裹着潮墙直扑胸口。", "你顶住碎印，潮墙倒卷，撞散了顾沧遥的掌劲。"],
      strike: ["顾沧遥提肘补印，肋下的水甲还差最后一片。", "你贴肘抢进，水甲未合便碎了。"],
      discern: ["顾沧遥收掌入袖，三条水线绕到你背后，只有一道逆流。", "你循逆流回身，暗潮反拍在顾沧遥肩头。"],
    },
  },
  ji: {
    after: rivalResponses.draw,
    signs: {
      guard: ["纪闻霜双手压刀，脚边的霜棱齐齐翘起，刃口朝着你。", "你架住刀背，霜棱齐折，震开了纪闻霜的手腕。"],
      strike: ["纪闻霜沉肩拔刀，刃上还冻着半尺厚的冰。", "你抢在冰裂前击中刀柄，霜刃滑向一旁。"],
      discern: ["纪闻霜踏冰回身，六面冰镜同时映出刀光，只一处凝着白气。", "你迎着白气截住刀锋，六面冰镜同时崩碎。"],
    },
  },
  he: {
    after: rivalResponses.press,
    signs: {
      guard: ["贺崇反握剑鞘砸落，整排石阶连着缆桩一同掀起。", "你压住石阶，震得贺崇连鞘退开。"],
      strike: ["贺崇越过断缆追刺，剑尖将到，空着的左手还在身后。", "你撞开剑格，贺崇的后手没能递出。"],
      discern: ["贺崇沿湿绳一转，两股风各衔一道剑影，只有一边水珠飞溅。", "你迎着水珠折回，剑风倒卷过贺崇的袖口。"],
    },
  },
  shen: {
    after: rivalResponses.press,
    signs: {
      guard: ["沈渡虚双手压印，闸门上的铜钉一颗颗弹了出来。", "你撑住印角，反震将沈渡虚双臂弹开。"],
      strike: ["沈渡虚举臂召印，护住心口的金纹全都离了身。", "你在金纹落回前截断印诀，大印坠地。"],
      discern: ["沈渡虚分印封住门里门外，只有一方印底沾着旧闸的灰。", "你沿灰痕反推，虚印散尽，真印倒撞门楣。"],
    },
  },
} satisfies Record<string, Reversal>;

export function lastStand(field: Field, previous: Move | undefined, usual: Move) {
  const key = field === "he" ? "he" : field === "siege" || field === "inviteShen" ? "shen"
    : field === "inviteJi" || isFront(field) && fronts[field].sect === "照霜门" ? "ji" : "gu";
  const foe = reversals[key];
  const response = previous ? foe.after[previous] : usual;
  const [sign, broken] = foe.signs[response];
  return { response, sign, broken };
}

export function answerLastStand(response: Move, move: Move, broken: string) {
  if (move === response) {
    if (move === "guard") return { damage: 8, incoming: -16, note: broken };
    if (move === "strike") return { damage: 20, incoming: -8, note: broken };
    return { damage: 14, incoming: -12, note: broken };
  }
  if (move === "guard")
    return { damage: -12, incoming: -12, note: "你退开卸力，错过了还手的空当。" };
  return { damage: -10, incoming: 9, note: "你慢了一步，余劲穿过护体灵光。" };
}
