import { pursue } from "./pursuit";
import type { Move } from "../combat";
import { wenStory } from "./mentor";
import type { State } from "../world";
import { authority, hallKeys, holds, wardKey, type HallKey } from "./records";
export { holds, wardKey, type HallKey } from "./records";
import { sceneOwner, activityInterruption } from "../scene-activity";
export type HallAction = { kind: "hall"; choice: HallKey; moves?: Move[] };
export function atHall(s: State) {
  return (
    s.realm >= 2 &&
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
  if (a.choice === "wenIncense") return wenStory(s).gone ? "" : "温蘅仍在药庐";
  if (a.choice === "wenReunion")
    return s.realm === 3 && !wenStory(s).gone ? "" : "须结婴后亲见温蘅";
  const office = authority(s);
  if (a.choice === "takeSeat") return !office.command ? "" : "已掌印";
  if (a.choice === "leadHall")
    return office.seat &&
      s.realm === 2 &&
      s.conclave.stage &&
      s.journey.branch !== "none"
      ? ""
      : "金丹中期，须先受任长老";
  if (a.choice === "sendGuard" || a.choice === "sendSword")
    return office.command &&
      !office.defender &&
      !office.raider &&
      !holds(s, "judgeInk") &&
      !holds(s, "cutInk")
      ? ""
      : "须有调令，兵分一处";
  if (a.choice === "cutInk" || a.choice === "judgeInk")
    return s.realm === 3 &&
      holds(s, "soulWard") &&
      s.nascentJourney.growth.cultivation >= 600 &&
      !holds(s, "cutInk") &&
      !holds(s, "judgeInk") &&
      a.moves &&
      pursue(s, a.moves)?.outcome === "win"
      ? ""
      : "须在元婴中期亲破缄山会母印";
  if (a.choice === "saveWen" || a.choice === "loseWen")
    return s.realm === 2 &&
      holds(s, "goldWard") &&
      !wenStory(s).saved &&
      !wenStory(s).gone
      ? ""
      : "药庐之围已过";
  return a.choice === wardKey(s) ? "" : "境界不合";
}
