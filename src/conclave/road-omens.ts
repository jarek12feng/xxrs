import { conclavePhase } from "./phases";
import { combatUnit } from "../combat";
import type { Move } from "../combat";
import type { State } from "../world";
import { formatResourceAmount, quoteSettlement } from "../economy";
import type { RealmEffect } from "../presentation/realm-effects";
import type { MusicCue } from "../local-music";

type Sign = [
  name: string,
  sight: string,
  act: string,
  result: string,
  reward: "trace" | "spirit" | "stones",
  cost: number,
  cue: RealmEffect,
];
// The road changes with departure time. One pool per leg prevents the
// same meeting twice and needs neither a reroll action nor a second clock.
const signs: Sign[][] = [
  [
    [
      "空舟剑帖",
      "无人驾驭的飞舟擦过云底，剑帖上只缺最后一画。",
      "凝丹光续剑",
      "墨锋一合，剑帖上的起手式印在你掌心。",
      "trace",
      12,
      "edge-flight",
    ],
    [
      "照骨泉",
      "泉里映出的金丹，外面多了一层薄壳。",
      "分念探泉",
      "薄壳化作水镜，照出神念离体时的空隙。",
      "trace",
      12,
      "spring-rill",
    ],
    [
      "云兽蜕角",
      "新蜕的角上还盘着一缕雷丝。",
      "丹火炼雷髓",
      "你以丹火炼去雷煞，角髓收成一丸。",
      "spirit",
      18,
      "old-thunder",
    ],
    [
      "行炉问火",
      "赤发丹师踏炉而过。「道友，借一缕真火压一压这炉妖气？」",
      "借出真火",
      "炉中一声清啸。丹师屈指弹出一枚丹药。",
      "spirit",
      18,
      "stove-breath",
    ],
  ],
  [
    [
      "两界潮痕",
      "岸壁上有一道潮痕，随你的呼吸越升越高。",
      "印下界潮",
      "潮痕沿臂绕成一圈，替你卸去回浪。",
      "trace",
      12,
      "tide-still",
    ],
    [
      "悬空丹室",
      "半座丹室悬在罡风里，护炉阵行将溃散。阵底还压着一匣灵石。",
      "丹光定阵",
      "丹光托住石室，你撤去残阵，收回阵底灵石。",
      "stones",
      12,
      "stone-wheel",
    ],
    [
      "松下论心",
      "松下的灰衣修士双目紧闭。「道友，我这道心障，落在何处？」",
      "神识入局",
      "你拨开他眉间的一缕黑气。他并指一点，将破障之法传入你的识海。",
      "trace",
      12,
      "bamboo-answer",
    ],
    [
      "青鸾遗羽",
      "一支青羽在罡风中逆行，羽尖悬着一点血。",
      "驭罡风送羽",
      "旧巢里满是草药，丹火一过，药香直入识海。",
      "spirit",
      18,
      "mist-lift",
    ],
  ],
  [
    [
      "会谷残旗",
      "谷外阵旗只剩半截。旗影却在云里展开，拦住去路。",
      "以丹光补旗",
      "旗影合拢，守阵人隔空送来一匣灵石。",
      "stones",
      12,
      "ward-link",
    ],
    [
      "借镜观丹",
      "执镜女修侧过镜面。「愿与我各照一次丹纹么？」",
      "映出丹纹",
      "镜中两道丹纹一合，你的影子先一步避过掌锋。",
      "trace",
      12,
      "mirror-breath",
    ],
    [
      "天隙回声",
      "天隙里有人叩关。你屏住气息，又听见第三声。",
      "以神念回叩",
      "天隙合拢前，有人应声还了一掌。你循掌力学会卸劲。",
      "trace",
      12,
      "gate-answer",
    ],
    [
      "散劫余火",
      "前方雷云已经散尽，散修的护身金环仍在吞火。「道友，替我分走一半劫火，愿奉灵石！」",
      "抽去劫火",
      "你运转金丹，将劫火引入云海。金环落下，那人拱手奉上灵石。",
      "stones",
      12,
      "bronze-crack",
    ],
  ],
];
export function roadOmen(s: State, index: number) {
  const pool = signs[index]!;
  const mixed =
    (Math.imul(s.birthSeed ?? 1, 2654435761) ^
      s.seed ^
      Math.imul(s.month, 2246822519)) >>>
    0;
  const id = index * 4 + (Math.imul(mixed ^ (mixed >>> 16), 0x7feb352d) >>> 30);
  const [name, sight, act, result, item, cost, cue] = pool[id % 4]!;
  if (item === "trace")
    return {
      id,
      name,
      sight,
      act,
      result,
      cost,
      cue,
      benefit: echoText(id) + "；也可在归潮入口化印代一层行装",
      error: "",
      reward: undefined,
    };
  const amount = item === "stones" ? 3600 : 1;
  const reward = { [item]: amount };
  return {
    id,
    name,
    sight,
    act,
    result,
    cost,
    cue,
    reward,
    benefit: formatResourceAmount(item, amount),
    error: quoteSettlement(s, {}, reward).error,
  };
}

const echoes: Partial<Record<number, [Move, number, number]>> = {
  0: ["strike", 6, 0],
  1: ["discern", 0, -6],
  4: ["guard", 0, -7],
  6: ["discern", 6, 0],
  9: ["discern", 3, -4],
  10: ["strike", 0, -6],
};
const names = { strike: "反击", guard: "守势", discern: "辨影" };
function echoText(id: number) {
  const [move, attack, defense] = echoes[id]!;
  return (
    "会谷比试第" +
    (1 + Math.floor(id / 4)) +
    "合" +
    names[move] +
    "应招" +
    (attack ? " 伤害 +" + attack * combatUnit(2) : "") +
    (defense ? " 承伤 −" + -defense * combatUnit(2) : "")
  );
}
export function travelSeals(s: State) {
  return (s.tideStudy?.echoes ?? []).map(id=>({
    id,name:signs[Math.floor(id/4)]![id%4]![0],effect:echoText(id),
  }));
}
export function validEchoes(value: unknown, count: number) {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= count &&
    Array.from(value).every(
      (id, i) =>
        Number.isInteger(id) &&
        id >= 0 &&
        id < count * 4 &&
        Object.hasOwn(echoes, id) &&
        (!i || Math.floor(value[i - 1] / 4) < Math.floor(id / 4)),
    )
  );
}
export function roadEcho(s: State, phase = conclavePhase(s)) {
  const d = s.conclave.duel;
  if (d?.kind !== "contest" || !d.combatScale || d.turn > 2) return;
  const id = s.tideStudy?.echoes?.find((x) => Math.floor(x / 4) === d.turn);
  if (id === undefined) return;
  const [move, damage, incoming] = echoes[id]!;
  if (!phase?.responses.includes(move)) return;
  const name = signs[d.turn]![id % 4]![0];
  return {
    move,
    damage,
    incoming,
    cue: name + " · " + names[move] + (damage ? "增伤" : "卸力") + "。",
    note:
      name +
      (damage ? "，伤害 +" + damage : "") +
      (incoming ? "，承伤 −" + -incoming : "") +
      "。",
  };
}

export function studyScore(art: string): [MusicCue, RealmEffect] {
  if (art.includes("snow") || art.includes("ridge") || art.includes("river"))
    return ["winter-tea", "jade-chime"];
  if (art.includes("furnace") || art.includes("wick"))
    return ["herb-lamplight", "stove-breath"];
  if (art.includes("ruins") || art.includes("inner") || art.includes("chamber"))
    return ["grand-ruins", "stone-wheel"];
  if (art.includes("ledge") || art.includes("wall"))
    return ["grand-mountains", "edge-flight"];
  if (art.includes("ferry") || art.includes("archipelago"))
    return ["sunken", "ward-bell"];
  return ["grand-ocean", "tide-still"];
}
