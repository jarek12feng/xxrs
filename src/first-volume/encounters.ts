import { counterTurn } from "../combat/cross-current";
import { secretBeat } from "../combat";
import { roadPeople } from "../presentation/volume-people";
import type { State } from "../world";
import { openingLesson, repeatTrial } from "./lessons";
import { chasingYan } from "./yan-rematch";
import type { Foe, Volume } from "./state";
const creature = "qi-people-beasts/";
const drawingSword = "arena-peers/peizhufeng-step";
const bracing = "arena-peers/gongyan-step";
export const rivals = {
  pei: [
    "裴逐风",
    drawingSword,
    "剑尖直逼胸口|衣角先动，剑光却在另一侧|回锋时腕下空了一寸",
  ],
  gong: ["巩砚", bracing, "沉肩推掌，劲透车辕|脚踏车辙，掌劲却未吐|收掌换劲，肋下露空"],
  marten: [
    "逐香灵貂",
    "guest-duel/marten",
    "尾巴高翘，伏身要扑药篓|颈铃在左，貂影却窜向右边|前爪才落地，后足还悬着",
  ],
  guard: [
    "试刀师兄",
    "foundation-journey/ferry-guard",
    "双手送棍，劲透护腕|棍影分作两道，铜铃只响了一声|木棍撤回，胸前空了半步",
  ],
  copper: ["兕面铜卫", "bestiary/bronze", "铜臂横扫，双角前倾|两道拳影，只有一处红枢在转|铜臂甩过，肋下铜缝张开"],
  badger: [
    "赤背岩獾",
    "scene2d/redback-badger-v1",
    "赤背弓起，连蹬两下扑来|石屑向左，爪痕却折向右|前爪陷进碎石，侧腹露白",
  ],
  snake: [
    "青鳞蟒",
    "scene2d/spring-python-v1",
    "尾尖回卷|水中两道蛇影|颈下露出逆鳞",
  ],
  yan: [
    "严策",
    roadPeople.严策,
    "卷袖压剑，直取手腕|剑影落在水上，袖口却没动|收剑护腰，肩头露空",
  ],
  duan: [
    "段厉",
    "characters/raider",
    "举刀劈落，刃风压肩|刀尖指喉，手腕却转向篓带|刀锋掠空，右肋露了出来",
  ],
  idol: [
    "巡廊石傀",
    "scene2d/corridor-guardian-v1",
    "石拳抬高，迎面砸下|廊下两道石影，只有一行湿脚印|肘间石轴卡住了",
  ],
  lord: [
    "守台石傀",
    "scene2d/platform-guardian-v1",
    "双拳当头砸下|两臂未动，碎石先向阵眼倒飞|石拳分开，胸前圆阵大开",
  ],
  race: [
    "严策",
    roadPeople.严策,
    "拢袖出剑，直逼咽喉|剑尖一偏，袖底另有一道寒光|回锋已慢，握剑的腕子露了出来",
  ],
  spider: [
    "守芝灵兽",
    creature + "herb-marten",
    "白尾一甩，利爪抓向咽喉|尾影扫过假芝，真爪藏在叶下|跃起护芝，白腹露出一线",
  ],
  thief: ["夺药客", "characters/raider", "刀尖钩向匣带|脚尖转向山口|踉跄露背"],
  rank: [
    "裴逐风",
    drawingSword,
    "沉肩连斩|收剑是假|提气前有半步空当",
  ],
  banner: ["巩砚", bracing, "弓步推掌，直逼胸口|掌影一晃，脚下只踏了半步|换足卸劲，身侧露空"],
  hunter: [
    "护巢岩獾",
    "scene2d/redback-badger-v1",
    "守在洞前，亮爪压身|洞口尘土翻卷，岩壁上兽影分作两道|急转护巢，露出侧腹",
  ],
  smith: [
    "裴逐风",
    drawingSword,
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
    "探爪扑向担架|兽影追着血迹，爪声却在身后|扑过了头，露出腹下",
  ],
  heron: [
    "护炉师兄",
    "hero-male/foundation-guard",
    "木剑高举，剑气压向肩头|袖影遮住剑尖，听见两声破风|收剑回护，腕下门户大开",
  ],
} as const;

// First-volume tuning in the common engine's unscaled Qi units.
// Vigor, attack, cultivation stage, opponent type.
const tiers = {
  pei: [56, 10, 0, "human"],
  gong: [62, 10, 0, "human"],
  marten: [54, 16, 0, "beast"],
  guard: [56, 16, 0, "human"],
  copper: [60, 16, 0, "array"],
  badger: [58, 13, 1, "beast"],
  snake: [48, 11, 1, "beast"],
  yan: [54, 12, 1, "human"],
  duan: [70, 15, 2, "human"],
  idol: [71, 17, 2, "array"],
  lord: [101, 16, 2, "array"],
  race: [94, 17, 2, "human"],
  spider: [105, 19, 2, "beast"],
  thief: [44, 12, 2, "human"],
  rank: [124, 21, 3, "human"],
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
export function sparringGoal(v: Volume) {
  if (v.foe !== "pei" && v.foe !== "gong") return "";
  if (v.edge >= 2) return "已破两招，稳住最后一合";
  if (v.turn === 2) return v.edge ? "还须再破一招" : "只剩一合，已来不及破两招";
  return "破招 " + v.edge + "/2 · 限三合";
}
export function opponent(v: Pick<Volume, "foe" | "economy">, gates = 0) {
  const [hp, attack, stage, kind] = tiers[v.foe];
  if (gates === 1 && (v.foe === "marten" || v.foe === "guard" || v.foe === "copper"))
    return { hp, attack: 17, stage: 1, kind, realm: 0 as const };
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
export function tell(v: Volume, includeWarning = true, concealed = false) {
  // The hunting lesson exposes the shadow, even if exact damage is unknown.
  if (v.foe === "hunter" && counterTurn(v.foe, v.turn)) return rivals.hunter[2].split("|")[v.roll % 3]!;
  const beat=secretBeat(0,v.foe,v.turn);
  if(beat?.impact)return beat.clue;
  return (
    (concealed ? "忽地变招，气机未明" :
      (changing(v) ? "忽地变招，" : "") + rivals[v.foe][2].split("|")[v.roll % 3]!) +
    (beat && includeWarning ? "。" + beat.clue : "")
  );
}

// Forecast, on-stage stance and words must reveal exactly the same opening.
export function incoming(s: State) {
  const v = s.qiJourney.volume!;
  const { foe, flags: f } = v;
  const beat = secretBeat(0, foe, v.turn);
  const expected = beat?.impact ? beat.answer : responses[v.roll % 3]!;
  const lesson = openingLesson(s);
  const repeat = !v.turn ? repeatTrial(s, v.route) : undefined;
  const knownMove = repeat?.foe === foe ? repeat.receipt : "";
  const rematch = !v.turn && chasingYan(s) ? "凝元分劲，截住袖剑" : "";
  const drilled = f.ready && !s.qiJourney.cultivation.middle;
  const opening = Math.max(lesson || knownMove || rematch || drilled ? 1 : 0, familiar(v, s.journey.main));
  const learned = v.turn < opening || (f.clue && foe === "badger") ||
    (foe === "duan" && f.tunnel && !f.lied && !f.cut);
  const concealed = !beat?.impact && !learned && changing(v) &&
    !(expected === "discern" && (f.ready || (opponent(v).kind === "array" && (f.trace || foe === "copper"))));
  return { beat, expected, lesson, knownMove, rematch, opening, concealed };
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
