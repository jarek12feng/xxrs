import type { State } from "../world";
import type { Move } from "../combat";
import { intentDuel } from "../proof-chronicle/intent-duel";
import { authority } from "./records";
import { wenStory } from "./mentor";
import { bloodRecord } from "../outer-sea/false-letter";
const strikes = [
  ["discern", "七道身影落在水里，只有一人腰间的铜印没有倒影。"],
  ["guard", "铜印骤沉，石阶自你足下一截截陷下去。"],
  ["strike", "他回手托印，右肩空了半寸。"],
  ["discern", "印底倒刻的松针在转。盯紧唯一没转的那一枚。"],
  ["guard", "岩壁合拢，无路可退。"],
  ["strike", "法印离手，中门大开。"],
  ["discern", "水里又多出几道人影。"],
  ["strike", "乔砚探身去捡断印，气门全露。"],
] as const;
export function pursuitLead(s: State) {
  const blood = bloodRecord(s),
    wen = wenStory(s);
  return {
    evidence:
      blood === "bloodInk"
        ? "俞枭的账册写着七笔入山钱，收款人乔砚，缄山会会主。"
        : blood === "bloodEdge"
          ? "账烧了。你把俞枭的断刀按进阵钉缺口，刀背的半个「乔」字合上了。"
          : "掌药人将阵钉浸入药汁，浮出一行倒字，「缄山会，乔砚」。",
    witness: wen.lost
      ? "你从温蘅遇害那夜夺回的铜印里，抽出最后一根引线。"
      : wen.saved
        ? "温蘅留下的青线一碰铜绿，便朝后山石壁绷直。"
        : "你把旧引荐帖按上阵钉，印泥指向后山。",
    order: authority(s).defender
      ? "弟子已截断灵脉，母印威力减弱。"
      : authority(s).raider
        ? "剑院已毁印坊，乔砚少了六万气势。"
        : "",
    hp:
      440 -
      (authority(s).raider ? 60 : 0) -
      (blood === "bloodEdge" ? 32 : 0) -
      (wen.saved ? 16 : 0),
    power:
      60 -
      (authority(s).defender ? 5 : 0) -
      (blood === "bloodInk" ? 5 : 0) -
      (wen.lost ? 3 : 0),
  };
}
export function pursue(s: State, moves: readonly Move[]) {
  const { hp, power } = pursuitLead(s);
  if (s.realm === 3) return intentDuel(s, moves, strikes, hp, power);
}
