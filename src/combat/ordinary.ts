import { manualDuelist } from "./manual-rivals";
import { style, type Temper } from "./rival-style";
import type { Move } from "./types";

export const schools = ["blade", "body", "spell", "renew", "spirit", "array", "blood", "beast"] as const;
export const tempers = ["bold", "patient", "careful", "fierce"] as const;
export const temperName = { bold: "抢攻", patient: "后发", careful: "谨慎", fierce: "悍烈" };
export const realms = ["炼气", "筑基", "金丹", "元婴"] as const;
export const sects = ["照霜门", "澄渊宗", "衡璇院", "散修"] as const;
type School = (typeof schools)[number];
export interface Origin {
  realm: 0 | 1 | 2 | 3;
  school: School;
  sect: (typeof sects)[number] | "渡口";
  temper: Temper;
  stage?: 0 | 1 | 2;
  weapon?: "刀" | "枪";
}
const branches = {
  照霜门: "霜华",
  澄渊宗: "听潮",
  衡璇院: "辰光",
  散修: "行云",
  渡口: "镇渡",
};
const forms = {
  blade: ["剑修", "分剑诀", "飞剑", "试锋", "游剑寻隙", "万刃归一", "guard", "frost", "#b2e6ff"],
  body: ["体修", "炼体经", "护心镜", "沉肩撞山", "踏地聚罡", "震岳崩拳", "guard", "mountain", "#ffca81"],
  spell: ["法修", "凝冰诀", "玉梭", "冰针探路", "飞霜结印", "冰瀑倒悬", "discern", "ice", "#91d4ff"],
  renew: ["丹修", "回春经", "丹瓶", "药雾试脉", "青气续脉", "百草还元", "strike", "lotus", "#b8ef82"],
  spirit: ["魂修", "摄念诀", "摄魂铃", "神念探隙", "余音缠魂", "震魂长鸣", "discern", "echo", "#e6abff"],
  array: ["阵修", "布阵篇", "星盘", "落子问路", "引星立阵", "七星封门", "strike", "stars", "#ffdf83"],
  blood: ["魔修", "化血功", "血灯", "燃血成刃", "血线引脉", "赤焰焚心", "guard", "lantern", "#ff8379"],
  beast: ["御兽修士", "御灵诀", "驭兽铃", "灵貂探爪", "驱貂绕后", "人兽夹击", "discern", "marten", "#96ffca"],
} as const satisfies Record<
  School,
  readonly [string, string, string, string, string, string, Move, string, string]
>;
export const schoolName = (school: School) => forms[school][0];
const ranks = [
  { hp: 34, attack: 8, step: 33, force: 4.5 },
  { hp: 123, attack: 23, step: 23, force: 3 },
  { hp: 210, attack: 42, step: 32, force: 5 },
  { hp: 320, attack: 62, step: 44, force: 6 },
];

/** Base values before realm scaling. Only identity is authored for a story role. */
export function ordinary(origin: Origin) {
  const { realm, school, sect, temper, stage = 0 } = origin;
  const rank = ranks[realm]!,
    prefix = branches[sect];
  const [label, manual, gear, opening, gather, finisher, preferred, motion, color] = forms[school];
  const saber = origin.weapon === "刀",
    spear = origin.weapon === "枪";
  const body = school === "body",
    frost = sect === "照霜门",
    tide = sect === "澄渊宗",
    star = sect === "衡璇院";
  const hp = rank.hp + rank.step * stage + (body ? 6 * (realm + 1) : 0) + (tide ? 4 : 0);
  const attack = rank.attack + Math.round(rank.force * stage) + Number(frost) + Number(temper === "bold");
  const close = realm < 2 && (school === "blade" || body);
  const base = style({
    finisherForm: realm < 2 || origin.weapon ? undefined
      : frost && school === "blade" ? "frost"
      : tide && school === "body" ? "orbit"
      : star && school === "array" ? "axis"
      : star && school === "renew" ? "lotus" : undefined,
    support: origin.weapon ? undefined : school === "body" ? "guard" : school === "spirit" ? "lantern"
      : school === "renew" && sect !== "散修" ? "herb" : undefined,
    attack,
    school,
    temper,
    technique: prefix + (saber ? "断浪刀诀" : spear ? "铁衣功" : manual),
    treasure: prefix + (saber ? "雁翎刀" : spear ? "玄铁枪" : gear),
    mana: 4 + realm + Number(star) + Number(school === "spell" || school === "spirit"),
    focus: school === "array" || temper === "patient" ? 3 : 2,
    opening: saber ? "劈山" : spear ? "横枪截路" : opening,
    gather: saber ? "回刀蓄劲" : spear ? "拧枪聚罡" : gather,
    finisher: saber ? "断水一刀" : spear ? "长枪贯日" : finisher,
    preferred,
    motion: saber ? "cleave" : school === "blade" && realm >= 2 ? "pine" : motion,
    color,
    close,
  });
  const focusName = saber ? "刀势" : base.focusName;
  for (const skill of base.skills) {
    const t = skill.tactic;
    if (saber) {
      skill.name = skill.name.replaceAll("剑", "刀");
      if (skill.sign) skill.sign = skill.sign.replaceAll("剑势", focusName);
    }
    // The raider's shadow feint and the ferry guard's hand-off retain their physical openings.
    if (saber && temper === "fierce" && (t === "finish" || t === "desperate")) {
      skill.name = t === "finish" ? "分影断水" : "舍身幻刀";
      skill.response = "discern";
    }
    if (spear && t === "build") skill.response = "discern";
    if (spear && t === "finish") skill.response = "strike";
    if (t === "probe") skill.sign = "对方先出一招试探虚实。";
    if (t === "build") skill.sign = "对方正积蓄" + focusName + "。";
    if (t === "desperate") skill.sign = "对方不留余力，倾身一击。";
    if (t === "build" && school === "spell") {
      skill.disrupt = true;
      skill.sign = "冰印直取经脉，失手会少一分灵力。";
    }
    if (t === "build" && school === "array") {
      skill.block = 3;
      skill.interruptible = true;
      skill.sign = "阵眼未稳，截断布阵可消去护势。";
    }
    if (t === "build" && school === "spirit") {
      skill.disrupt = true;
      skill.power += 2;
      skill.sign = "神念入耳，失察会损失灵力。";
    }
    if (school === "blood") {
      if (t === "probe" || t === "desperate") {
        skill.bloodCost = 3 + realm;
        skill.power += 3;
        skill.sign = "对方以气血催动血刃。";
      }
      if (t === "build" || t === "finish") {
        skill.siphon = 4 + realm;
        skill.interruptible = true;
        skill.sign = "血线将合，切断它可阻止汲血。";
      }
    }
    if (school === "beast" && (t === "counter" || t === "build")) {
      skill.block = t === "counter" ? 5 : 2;
      skill.interruptible = true;
      skill.scatter = true;
      skill.sign =
        t === "counter" ? "铃声急转，灵貂回护。截断铃音可破合围。" : "灵貂已绕向身后，截断铃音可破合围。";
    }
    if (t === "shelter" && school === "beast") {
      skill.name = "灵貂护主";
      skill.block = 5;
    }
    if (t === "counter" && body)
      skill.score = (v) => (v.history === "ss" ? 110 : v.history?.endsWith("s") ? 76 : -1);
    if (t === "build" && school === "renew")
      skill.score = (v) => (v.remaining < 0.5 && v.pools.focus < base.focus ? 88 : 50);
    if (t === "disrupt" && school === "spirit")
      skill.score = (v) => (v.primed ? 110 : v.pools.playerMana < 3 ? 89 : -1);
    if (t === "counter" && school === "beast") skill.score = (v) => (v.history?.endsWith("s") ? 102 : -1);
    // The sect's specialty changes which competing opportunity wins the score.
    const score = skill.score;
    if ((frost && t === "pierce") || (tide && t === "counter") || (star && t === "disrupt"))
      skill.score = (v) => {
        const n = score(v);
        return n < 0 ? n : n + 14;
      };
  }
  const artifact = {
    ...base.artifact,
    hint: base.skills.filter(skill => skill.invoke).map(skill => skill.name).join("或") + "时发动",
    block: (base.artifact.block ?? 0) + Number(tide),
    power: (base.artifact.power ?? 0) + realm + Number(frost),
    restore: (base.artifact.restore ?? 0) + Number(star),
  };
  const main = !origin.weapon && sect === "散修"
    ? school === "blade" ? "blade" : school === "renew" ? "spring" : school === "spell" ? "breath" : undefined
    : undefined;
  return {
    ...base,
    focusName,
    artifact,
    ...(main ? manualDuelist({...base, artifact},main,attack) : {}),
    armor: base.armor + Number(tide) + Math.floor(realm / 2),
    hp,
    attack,
    realm,
    stage,
    close,
    identity: [realms[realm], sect, saber ? "刀修" : label, temperName[temper]].join(" · "),
  };
}
export type Ordinary = ReturnType<typeof ordinary>;
export const roles = {
  劫药客: ordinary({ realm: 0, sect: "散修", school: "blade", weapon: "刀", temper: "fierce" }),
  段厉: ordinary({ realm: 0, stage: 2, sect: "散修", school: "blade", weapon: "刀", temper: "patient" }),
  祝庭的渡口执卫: ordinary({ realm: 1, sect: "渡口", school: "body", weapon: "枪", temper: "careful" }),
};
export function storyOpponent(key: string) {
  return Object.hasOwn(roles, key) ? roles[key as keyof typeof roles] : undefined;
}
