import type { Move } from "../combat/types";
import type { VisibleCast } from "../combat/signs";
import { dressedSheet, hasTechniqueSheets, techniqueSheets } from "../scene2d/combat/rival-poses";

// These cutouts are combat doubles only. Never infer an identity from the
// standing portrait, which can be shared by several unrelated characters.
const doubles: Record<string, string> = {
  试刀师兄: "祝庭的渡口执卫",
  护炉师兄: "守灯的后辈",
};
// A shared still (the two road ambushes, for example) is not a shared attack.
const fieldSheets = new Map<string, Record<string, string>>([
  ["陆迟", { "characters/luchi": "lu-qi" }],
  ["严策", { "sect-contest/shen-li-v1": "yan-qi" }],
  ["裴逐风", {
    "arena-peers/pei-foundation-step": "pei-foundation",
    "arena-peers/pei-golden-step": "pei-golden",
  }],
  ["夺药客", { "characters/raider": "thief-qi", "characters/raider-attack": "thief-qi" }],
  ["截车刀客", { "characters/raider": "caravan-qi", "characters/raider-attack": "caravan-qi" }],
  ["祝庭", { "review-fixes/chengyuan-envoy-v1": "zhu-foundation" }],
  ["叶照", { "secret-pact/ye-zhao-field-v1": "zhao-foundation" }],
  ["苏婉宁", { "companionship/shentinglan-tide": "su-foundation" }],
  ["青衣人", { "sect-contest/wen-xu-v1": "threshold" }],
]);
export function volumeRivalSheet(name: string, portrait: string, tell?: Move) {
  const field = fieldSheets.get(name);
  if (field && portrait.startsWith("/art/") && portrait.endsWith(".webp")) {
    const key = portrait.slice(5, -5);
    if (Object.hasOwn(field, key)) return "/art/realm-duels/" + field[key] + ".webp";
  }
  const role = doubles[name] ?? name;
  // The foundation swordsman no longer wears his novice's blue robes.
  if (portrait.startsWith("/art/arena-peers/pei-")) return;
  const base = dressedSheet(role, portrait);
  if (!base) return;
  return tell && hasTechniqueSheets(role) ? techniqueSheets(base)[tell] : base;
}

// Show the same public stance on the field and in the illustrated guide.
const studies: Record<string, string> = {
  裴逐风: "逐风连剑",
  苏婉宁: "观澜回照",
  秦照晚: "听雪逆水刀",
  俞枭: "逆水三叠",
  贺崇: "沉月截潮",
  阙行舟: "双鸣藏锋",
  祝庭: "锁江落印",
  叶照: "定潮钉势",
  青衣人: "拂袖断阶",
  韩砺舟: "压浪刀势",
  陆迟: "听潮回锋",
  罗砺: "赤葫双飞刀",
  顾沧遥: "引潮掌势",
  叶问苓: "凝露盘势",
  纪闻霜: "霜刃剑路",
  阮芷: "照影剑路",
  沈渡虚: "结印手势",
};
export function rivalStudy(name: string, portrait: string, tell?: Move) {
  if (!tell || !Object.hasOwn(studies, name)) return;
  const image = volumeRivalSheet(name, portrait, tell);
  if (image) return { label: studies[name]!, image };
}

// Choreography follows the visible weapon. The selected skill, color and
// artifact use still come from the live battle, never from a second AI roll.
const strokes: Record<string, string> = {
  裴逐风: "wind", 巩砚: "palm", 严策: "sleeve", 陆迟: "surf",
  试刀师兄: "staff", 护炉师兄: "wood", 段厉: "cut", 夺药客: "hook", 截车刀客: "cut",
  罗砺: "knives", 祝庭: "scroll", 叶照: "pins", 苏婉宁: "mirror", 贺崇: "moon",
  秦照晚: "fire", 俞枭: "lines", 韩砺舟: "surf", 顾沧遥: "bell", 叶问苓: "dew",
  纪闻霜: "frost", 阮芷: "lamp", 阙行舟: "star", 沈渡虚: "gate", 青衣人: "steps",
};
export function volumeStroke(name: string) {
  return Object.hasOwn(strokes, name) ? strokes[name] : undefined;
}

export function gathersPower(cast?: VisibleCast) {
  return cast?.tactic === "rest" || cast?.tactic === "shelter";
}
