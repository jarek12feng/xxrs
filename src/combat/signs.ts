import type { Guardian } from "./guardians";
import type { rivalIntent } from "./rivals";
import { moves, type Move } from "./types";
import { trialBeat } from "./trial";

const signs = {
  human: {
    guard: "一步踏实，劲力直压中门",
    strike: "前势已尽，回气慢了一线",
    discern: "虚影交错，真身藏在后面",
  },
  beast: {
    guard: "伏身蓄力，迎面猛扑",
    strike: "扑势过头，腹下空了一瞬",
    discern: "妖气分作数道，来处难辨",
  },
  array: {
    guard: "灵压骤沉，四面合拢",
    strike: "两股灵力之间裂开一线",
    discern: "重影层叠，明暗正倒转",
  },
};
// The pose describes what is visible. The combat engine still chooses
// the technique, response, costs and outcome.
const gestures: Record<string, Record<Move, string>> = {
  罗砺: { guard: "双指一点，两柄飞刀直取中门", discern: "赤葫一转，两柄飞刀错身换位", strike: "飞刀回旋，肩侧露隙" },
  阙行舟: { guard: "剑背星火暴涨，剑锋压顶", discern: "一声剑鸣，星火却分指两处", strike: "剑尖回转，星火将熄未熄" },
  俞枭: { guard: "刀背三道白线齐亮，刀锋逆水而上", discern: "刀影向左，水纹却从右边裂开", strike: "他横刀换气，腕下白线一暗" },
  祝庭: { guard: "图卷合拢，江印直压而下", discern: "江上垂丝，印影一分为二", strike: "卷轴翻面，江心留了一隙" },
  叶照: { guard: "阵钉齐落，封住中路", discern: "钉影交错，虚实难分", strike: "星位将换，两钉之间露出空门" },
  苏婉宁: { guard: "水镜下沉，潮头压向胸前", discern: "水中月影重叠，涟漪却只有一圈", strike: "盘沿微倾，水镜露出一线" },
  青衣人: { guard: "青袖压落，脚下石阶一沉", discern: "袖影重叠，石阶移了半尺", strike: "袍袖回拢，前方露出半级石阶" },
  贺崇: { guard: "沉月剑压住中路", discern: "回身遮剑，剑影分向两侧", strike: "剑尖递尽，肋下空了一瞬" },
  顾沧遥: { guard: "铃响潮起，一掌直压胸口", discern: "回身横扫，水中另有一道掌影", strike: "举掌引潮，执铃一侧露隙" },
  纪闻霜: { guard: "霜刃当胸刺来", discern: "回身横剑，霜影分向两侧", strike: "拔剑扬霜，腕下露隙" },
  叶问苓: { guard: "凝露盘一倾，潮头直落", discern: "盘中露影叠作两重", strike: "收盘至肩，肋下露出一线" },
  韩砺舟: { guard: "压浪刀迎面劈落", discern: "旋身回刀，刀影擦地分开", strike: "提刀换劲，腋下露隙" },
  阮芷: { guard: "灯芯一颤，剑锋直递", discern: "两点灯火各映一道剑光", strike: "剑势将尽，灯影偏到身后" },
  沈渡虚: { guard: "界印随掌压下", discern: "袍袖回卷，印分虚实", strike: "抬手召印，身前空了一线" },
  裴逐风: { guard: "指尖向前一点，剑光直逼眉心", discern: "衣袂先动，剑影落在身后", strike: "脚步已落，第二道剑光未到" },
  秦照晚: { guard: "听雪挟火直劈", discern: "转腕藏刀，焰影忽分", strike: "刀锋回卷，虎口一松" },
};
const shape = {
  guard: "沉劲",
  strike: "空隙",
  discern: "虚影",
};

// Project only the committed public information. A spent artifact cannot flash again.
export function visibleCast(plan: ReturnType<typeof rivalIntent>, hidden: boolean) {
  if (!plan || hidden || plan.creature) return;
  return {
    color: plan.style.color,
    tactic: plan.tactic,
    technique: plan.style.technique,
    form: plan.skill.form?.effect,
    artifact: plan.invoke ? plan.style.artifact.name : "",
  };
}
export type VisibleCast = NonNullable<ReturnType<typeof visibleCast>>;

// Both views use the same public intent. A veiled strike stays veiled even
// when the player opens the explanation. Trial warnings are public one turn early.
export function readSigns(
  kind: keyof typeof signs,
  move: Move,
  hidden: boolean,
  skill?: string,
  beat?: ReturnType<typeof trialBeat>,
  guardian?: Guardian,
  skillSign?: string,
  actor?: string,
  cast?: VisibleCast,
) {
  const sign = guardian?.signs[move];
  const name = skill ?? sign?.[0];
  const gesture = cast?.form && skillSign ? skillSign.split(/[，。]/)[0]
    : cast?.tactic === "rest" ? "收势回灵，攻势暂缓"
    : cast?.tactic === "shelter" ? "护身灵光绕体，正面难破"
    : actor && kind === "human" ? gestures[actor]?.[move] : undefined;
  const now = hidden ? (!guardian && skill ? skill + " · " : "") + "气机未明"
    : (name ? name + " · " : "") + (sign?.[1] ?? gesture ?? signs[kind][move]);
  if (beat?.impact)
    return {
      tell: beat.name + " · " + (sign?.[1] ?? signs.array[beat.answer]),
      reading: beat.clue,
    };
  const warning = beat
    ? "　" +
      beat.name +
      "将至 · " +
      shape[beat.prepare] +
      "之后有" +
      shape[beat.answer]
    : "";
  return {
    tell: now + warning,
    reading:
      (hidden ? "气机未明" : "此招可用" + moves[move] + "拆解") +
      (!hidden && cast ? "。" + cast.technique + (cast.artifact ? " · 祭起" + cast.artifact : "") : "") +
      (!hidden && (guardian || cast?.form) && skillSign ? "。" + skillSign.replace(/。$/, "") : "") +
      (beat ? "。若要反制，" + beat.clue : ""),
  };
}
