import { roadKeeper } from "./keepers";
import { quoteSettlement, type ResourceSettlement } from "../economy";
import { spiritReadiness } from "../spirit/profile";
import type { State } from "../world";
import { originDeadline, roadTarget } from "./window";

export type RoadAction = "road:root" | "road:chase" | "road:cash";
export const isRoadAction = (action: string): action is RoadAction =>
  action === "road:root" || action === "road:chase" || action === "road:cash";

export const roadPrice = 72;
export const hirePrice = 40;
export function roadClue(s: State) {
  const wood = s.path === "wood";
  const { successor, rescued } = roadKeeper(s);
  return wood ? {
    action: "road:root" as const,
    token: "青布药篓",
    rescued,
    subject: "药谷移根",
    voice: successor ? "晴川药庄" : "许照岚",
    line: successor ? "「阿禾的徒弟接了月牙篓。您来药庄那日，劳您陪她下涧移一趟药根。」" : "「泉眼一开，阿禾就得下涧移根。你若得空来一趟，见着篓底的半个月牙，劳你替我拽住她那头绳。」",
    examine: "布角黏着两绺细根。一绺干枯，一绺还在发热。山泉一涨，只有一处石缝能落脚。",
    skill: "悟性 8 且心得 3，或有效神识 10",
    skilled: (s.wisdom >= 8 && s.study >= 3) || spiritReadiness(s).effectiveSense >= 10,
    method: "辨出活根，系绳下涧",
    hire: "雇采药人守住绞盘",
    returnTo: "晴川药庄",
    loss: "涧口的绞盘拆了。案角只剩半片青布，月牙下多了一道水痕。",
  } : {
    action: "road:chase" as const,
    token: "刻痕断缆",
    rescued,
    subject: "断峡护渡",
    voice: successor ? "断峡渡口" : "渡口老艄公",
    line: successor ? "「如今是石九的徒弟掌船。旧缆上有新刀口，过峡时劳您听着铜哨，往上游截人。」" : "「石九掌头船，贼人总爱在他那条缆上试刀。过峡时听见三声哨，替老汉盯紧上游。」",
    examine: "三道刀口都朝下游。你拈住缆股一弹，第三声里还藏着一下极轻的回响。",
    skill: "剑意 8，或根骨 8 且剑意 4",
    skilled: s.mastery >= 8 || (s.root >= 8 && s.mastery >= 4),
    method: "听风截刃，独守渡口",
    hire: "雇快舟夹追",
    returnTo: "前线古道",
    loss: "渡船已换了新缆。三道刀口的旧缆卷在岸上，铜哨里灌满了沙。",
  };
}

export function roadQuote(s: State, action: RoadAction) {
  const road = s.qiJourney.originRoad;
  const clue = roadClue(s);
  const sell = action === "road:cash";
  const settlement: ResourceSettlement = {
    cost: sell || clue.skilled ? {} : { stones: hirePrice },
    reward: sell ? { stones: roadPrice } : {},
  };
  const error = !road || s.realm !== 0 || s.qiJourney.gates !== 2 ? "没有这张路引"
    : road.outcome ? "路引已用"
    : s.month > originDeadline(road) ? "行期已过"
    : !sell && action !== clue.action ? "这不是你手中的路引"
    : !sell && s.qi < roadTarget(s) ? `行险须有修为 ${roadTarget(s)}，尚差 ${roadTarget(s) - s.qi}`
    : !sell && s.limit - s.age <= 1 ? "余寿不足一趟来回"
    : quoteSettlement(s, settlement.cost, settlement.reward).error;
  return { error, settlement, months: sell ? 0 : 1 };
}

/** The caller has already validated the departure month and settled this quote. */
export function fulfillRoad(before: State, s: State, action: RoadAction) {
  const clue = roadClue(before);
  const road = s.qiJourney.originRoad!;
  road.decided = before.month;
  road.outcome = action === "road:cash" ? "cash" : action === "road:root" ? "root" : "chase";
  if (road.outcome === "cash")
    return `行商把${clue.token}和路引一并包好，压在货箱底。「这 ${roadPrice} 枚灵石，道友点点。」竹帘落下，车轮碾过松针。`;
  const lead = clue.skilled ? clue.method : `付了 ${hirePrice} 灵石，${clue.hire}`;
  return lead + "。" + (road.outcome === "root"
    ? "石沿崩开，你一手牵住活根，一手把" + clue.rescued + "拽出急流。她解下额前青布，扎牢药篓。「往后到晴川药庄，认准这半个月牙。」"
    : "第三声哨未落，你截下割缆的短刀，扯回悬在船舷外的" + clue.rescued + "。他把铜哨抹干。「往后若走前线古道，听我两短一长。」");
}
