import {wenEnd} from "../household/lifetime";
import { lives, lifeAt } from "../timeline/cultivators";
import type { State } from "../world";
import { hasEquippedRelic } from "../equipment/context";
import { quoteMedicineUse } from "../medicines";
export const lastWinter = lives.wen.end;
export function wenStory(s: State) {
  const entries = s.proofChronicle?.entries;
  const saved = entries?.find((e) => e.fact === "saveWen" || e.fact === "wenSeal");
  const loss = entries?.find((e) => e.fact === "loseWen");
  const lost = !!loss;
  const cultivation = lifeAt({...lives.wen,end:wenEnd(s)}, s.month, loss && { month: loss.month, cause: "遇袭" });
  const late = s.month >= wenEnd(s);
  const gone = lost || late;
  return {
    cultivation,
    saved,
    seal: lost || saved?.fact === "wenSeal",
    lost,
    late,
    gone,
    status: lost ? "遇袭身故" : late ? "寿终于听松" : saved ? "归隐后山" : "后山药庐",
    trace: lost
      ? "针匣里只剩一缕烧焦的青线。"
      : late
        ? "她在雪夜合眼，枕边放着那只磨平了棱角的针匣。"
        : saved
          ? "她在后山种了半畦寒叶。药畦边挂着一只补过的针囊。"
          : "她把一枚松针样的铜屑夹进药案。",
  };
}

// A hand to turn the fire and a second reach across the courtyard. The pill
// replaces that extra beat only when the player explicitly chooses to use it.
export function wenRescue(s: State) {
  const main = s.journey.main;
  const trained = main ? s.growth.training[main] : 0;
  const rope = s.qiJourney.highWater?.action === "flood:span";
  const ward = quoteMedicineUse("ward", {
    scene: "between-battles",
    count: s.workshop.ward,
    month: s.month,
  });
  const tactic =
    main === "blade" &&
    trained &&
    (hasEquippedRelic(s, 1, "sword") || s.treasures.artifacts.includes("tideBlade"))
      ? "御剑分击，削断火符再挑印"
      : main === "spring" && trained && (trained === 2 || hasEquippedRelic(s, 1, "vial"))
        ? "长春真气化毒，反手擒印"
        : main === "breath" &&
            trained &&
            s.spirit.manual === "learned" &&
            (hasEquippedRelic(s) || s.treasures.artifacts.length > 0)
          ? "归元分念，御器封墙护脉"
          : rope && hasEquippedRelic(s, 2)
            ? "以二阶灵器压火，用郁青的滑索套印"
            : "";
  const need =
    main === "blade"
      ? "听松剑经熟练，佩灵剑或派潮纹剑出战"
      : main === "spring"
        ? "长春诀通达，或熟练并佩灵瓶"
        : main === "breath"
          ? "归元息熟练，习成分念诀并佩灵器或派法宝出战"
          : "先装配主修";
  return { tactic, need, ward: !ward.error && s.workshop.ward > 0 };
}
