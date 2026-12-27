import { pursue } from "./pursuit";
import type { Move } from "../combat";
import { wenStory, wenRescue } from "./mentor";
import { lives } from "../timeline/cultivators";
import { inkVerdicts, type InkVerdict } from "./facts";
import type { State } from "../world";
import {
  authority,
  hallKeys,
  holds,
  wardKey,
  masterEvidence,
  settledInk,
  type HallKey,
} from "./records";
export { holds, wardKey, type HallKey } from "./records";
import { sceneOwner, activityInterruption } from "../scene-activity";
export type HallAction = {
  kind: "hall";
  choice: HallKey;
  moves?: Move[];
  verdict?: InkVerdict;
  useWard?: boolean;
};
export function atHall(s: State) {
  return (
    s.realm >= 2 &&
    s.status === "alive" &&
    !s.pending &&
    !s.social.scene &&
    s.social.gender === "male" &&
    s.outerSea.location === "home" &&
    !s.ascension &&
    !s.shortLoops.work &&
    s.rift?.phase !== "active" &&
    !sceneOwner(s) &&
    !activityInterruption(s) &&
    !s.nascentJourney.ending.snapshot &&
    s.nascentJourney.ending.outcome === "none"
  );
}
export function hallError(s: State, a: HallAction) {
  if (!atHall(s) || !hallKeys.includes(a.choice) || holds(s, a.choice))
    return "须亲回听松山，旧事不可重领";
  if (a.choice !== wardKey(s) && !holds(s, wardKey(s))) return "先收服护山阵";
  if (a.verdict !== undefined) {
    if (s.version < 157 || a.choice !== "judgeInk" || !inkVerdicts.includes(a.verdict))
      return "须在三宗会审时亲自定夺";
    if (a.verdict === "inkMaster" && !masterEvidence((key) => holds(s, key)))
      return "须有古渡暗账、药庐铜印或剑院缴回的印版";
  }
  if (a.useWard !== undefined && (a.choice !== "wenSeal" || typeof a.useWard !== "boolean"))
    return "此时不能用丹";
  if (a.choice === "wenIncense") return wenStory(s).gone ? "" : "温蘅仍在药庐";
  if (a.choice === "wenReunion")
    return s.realm === 3 && !wenStory(s).gone ? "" : "须结婴后亲见温蘅";
  const office = authority(s);
  if (a.choice === "takeSeat") return !office.command ? "" : "已掌印";
  if (a.choice === "leadHall")
    return office.seat && s.realm === 2 && s.conclave.stage && s.journey.branch !== "none"
      ? ""
      : "金丹中期，须先受任长老";
  if (a.choice === "sendGuard" || a.choice === "sendSword")
    return office.command && !office.defender && !office.raider && !settledInk(s)
      ? ""
      : "须有调令，兵分一处";
  if (a.choice === "inkGrave")
    return s.version >= 157 &&
      s.realm === 3 &&
      s.month >= lives.qiao.end &&
      s.nascentJourney.growth.cultivation >= 600 &&
      !settledInk(s) &&
      !a.moves
      ? ""
      : "须在乔砚身后亲至墓前";
  if (a.choice === "cutInk" || a.choice === "judgeInk")
    return s.realm === 3 &&
      holds(s, "soulWard") &&
      s.nascentJourney.growth.cultivation >= 600 &&
      !settledInk(s) &&
      a.moves &&
      pursue(s, a.moves)?.outcome === "win"
      ? ""
      : "须在元婴中期亲破缄山会母印";
  if (a.choice === "saveWen" || a.choice === "loseWen" || a.choice === "wenSeal") {
    const wen = wenStory(s);
    if (s.realm !== 2 || wen.saved || wen.gone) return "药庐之围已过";
    if (a.choice !== "wenSeal") return "";
    if (s.version < 157) return "此时无从兼顾";
    const plan = wenRescue(s);
    return a.useWard ? (plan.ward ? "" : "缺护脉丹一枚") : plan.tactic ? "" : plan.need;
  }
  return a.choice === wardKey(s) ? "" : "境界不合";
}
