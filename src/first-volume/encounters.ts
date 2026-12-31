import { secretBeat } from "../combat";
import { roadPeople } from "../presentation/volume-people";
import type { Foe, Volume } from "./state";
const creature = "qi-people-beasts/";
export const rivals = {
  pei: [
    "裴逐风",
    "characters/peizhufeng",
    "剑尖扬尘|只见衣角，不见脚步|沉肩回锋",
  ],
  gong: ["巩砚", "characters/gongyan", "肩头压低|空踏车辙|收脚换劲"],
  marten: [
    "逐香灵貂",
    creature + "herb-marten",
    "前爪蹬石|两丛药叶齐动|露出白腹",
  ],
  guard: [
    "试刀师兄",
    "foundation-journey/ferry-guard",
    "翻腕重斩|木刀交错|回身换手",
  ],
  copper: ["兕面铜卫", "characters/golem", "握拳过顶|铜面重影|胸甲张开"],
  badger: [
    "赤背岩獾",
    "scene2d/redback-badger-v1",
    "俯身猛扑|倒影先动|侧腹露白",
  ],
  snake: [
    "青鳞蟒",
    "scene2d/spring-python-v1",
    "尾尖回卷|水中两道蛇影|颈下露出逆鳞",
  ],
  yan: [
    "严策",
    roadPeople.严策,
    "卷袖断索|剑影落在水上|回剑护腰",
  ],
  duan: [
    "段厉",
    "characters/raider",
    "刀背下沉|脚尖却对着包袱|刀鞘磕石，右肋空了",
  ],
  idol: [
    "巡廊石傀",
    "scene2d/corridor-guardian-v1",
    "石掌高举|两影只有一行脚印|关节卡住",
  ],
  lord: [
    "守台石傀",
    "scene2d/platform-guardian-v1",
    "双臂重砸|碎石向里飞|胸前阵眼大开",
  ],
  race: [
    "严策",
    roadPeople.严策,
    "拢袖出剑|短剑藏在袖里|足下碎石松动",
  ],
  spider: [
    "守芝灵兽",
    creature + "herb-marten",
    "利爪抓向咽喉|金毛落在假根上|跳起时腹下空了",
  ],
  thief: ["夺药客", "characters/raider", "刀尖钩向匣带|脚尖转向山口|踉跄露背"],
  rank: [
    "裴逐风",
    "characters/peizhufeng",
    "沉肩连斩|收剑是假|提气前有半步空当",
  ],
  banner: ["巩砚", "characters/gongyan", "撞肩逼近|假踏半步|换足卸劲"],
  hunter: [
    "护巢岩獾",
    "scene2d/redback-badger-v1",
    "亮爪压身|林中双影|侧腹露白",
  ],
  smith: [
    "裴逐风",
    "characters/peizhufeng",
    "斜剑压腕|剑穗晃出双影|换手间剑穗垂地",
  ],
  chi: ["陆迟", "characters/luchi", "提剑直劈|袖里藏锋|翻腕露出肋下"],
  caravan: [
    "截车刀客",
    "characters/raider",
    "横刀劈向车轴|脚尖朝向尾车|翻身露背",
  ],
  rescue: [
    "嗅血岩獾",
    "scene2d/redback-badger-v1",
    "探爪扑向担架|倒影先动|跃起露出腹下",
  ],
  heron: [
    "护炉师兄",
    "foundation-journey/ferry-guard",
    "重剑横扫|剑穗未动|回身护炉",
  ],
} as const;

// First-volume tuning in the common engine's unscaled Qi units.
// Vigor, attack, cultivation stage, opponent type.
const tiers = {
  pei: [56, 10, 0, "human"],
  gong: [62, 10, 0, "human"],
  marten: [54, 13, 1, "beast"],
  guard: [56, 13, 1, "human"],
  copper: [60, 13, 1, "array"],
  badger: [58, 13, 1, "beast"],
  snake: [48, 11, 1, "beast"],
  yan: [54, 12, 1, "human"],
  duan: [70, 15, 2, "human"],
  idol: [71, 17, 2, "array"],
  lord: [101, 16, 2, "array"],
  race: [89, 16, 2, "human"],
  spider: [88, 16, 2, "beast"],
  thief: [44, 12, 2, "human"],
  rank: [88, 16, 2, "human"],
  banner: [74, 14, 1, "human"],
  hunter: [56, 12, 0, "beast"],
  smith: [62, 15, 1, "human"],
  chi: [97, 17, 2, "human"],
  caravan: [85, 15, 1, "human"],
  rescue: [88, 16, 2, "beast"],
  heron: [104, 17, 2, "human"],
} as const satisfies Record<
  Foe,
  readonly [number, number, number, "human" | "array" | "beast"]
>;
export const responses = ["guard", "discern", "strike"] as const;
export function opponent(v: Pick<Volume, "foe" | "economy">) {
  const [hp, attack, stage, kind] = tiers[v.foe];
  return {
    hp: hp + (v.foe === "rank" && v.economy.iron === "pei" ? 15 : 0),
    attack,
    stage,
    kind,
    realm: 0 as const,
  };
}
export function changing(v: Volume) {
  const { foe, flags: f } = v;
  const threshold =
    (foe === "lord" && f.latch) ||
    (foe === "smith" && f.taught && !f.betray) ||
    (foe === "spider" && f.fieldWard)
      ? 63
      : 34;
  return v.roll >= threshold;
}
export function tell(v: Volume) {
  const beat=secretBeat(0,v.foe,v.turn);
  if(beat?.impact)return beat.clue;
  return (
    (changing(v) ? "忽地变招，" : "") + rivals[v.foe][2].split("|")[v.roll % 3]! + (beat?"。"+beat.clue:"")
  );
}
export function heardYan(v: Volume) {
  const f = v.flags;
  return !!(f.heardYan || f.help || f.deal || v.economy.yanHurt);
}
export function familiar(v: Volume, main: string | null) {
  const { foe, flags: f } = v;
  return (foe === "spider" && f.fieldWard) ||
    (foe === "thief" && f.weave) ||
    (foe === "guard" && f.sawGuard) ||
    (foe === "marten" && f.sawMarten) ||
    (foe === "copper" && f.sawCopper) ||
    ((foe === "idol" || foe === "lord") && f.stoneEcho)
    ? 2
    : (foe === "smith" && f.taught && !f.betray) ||
        (foe === "race" && main === "breath" && heardYan(v)) ||
        (foe === "badger" && f.quietFoot) ||
        (f.oldRoad && (foe === "idol" || foe === "lord"))
      ? 1
      : 0;
}
