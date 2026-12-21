import type { State } from "../world";
import { qiCap } from "../progression/caps";

export function roadPractice(s: State, stage: number) {
  if (s.realm || (stage !== 1 && stage !== 2)) return null;
  const gain = Math.min(6, qiCap(s) - s.qi);
  if (gain <= 0) return null;
  const sign = stage === 1
    ? s.expedition.cargo === "scattered"
      ? "你拾起散落的药草。这回俯身再起，胸口那股岔气已顺了。"
      : "车轮停了，方才交手时那一口长息还在丹田里转。"
    : "石阶上的水退了，掌心那缕灵息却沿腕脉绕回了丹田。";
  return { gain, sign };
}

// The old array has only two recorded relic approaches. Hand recovery leaves no
// record of which technique was used, so remember only the stone steps.
const currents = {
  sever: {
    name: "截流行气", hint: "腕脉里一紧一松，恰似青嶂石阶上那两道相追的浪。",
    result: "你照那日的剑势截住后浪，前一股灵息已穿过肩井。两股气在肘下接成一线。",
    progress: 2, relief: 2, cost: 3,
  },
  return: {
    name: "引回流入脉", hint: "肩头的灵息折了回来，和那日瓶口那股回水一样。",
    result: "你放松手腕，像倾转灵瓶那样让回流绕过肩井。紧绷的经脉舒展开来。",
    progress: 2, relief: 3, cost: 2,
  },
  steps: {
    name: "循石阶旧纹行气", hint: "灵息沿臂折返，走向和青嶂取签处的石纹相仿。",
    result: "你沿石纹的走向引开积气，余下的一股从肩井下缓缓穿过。",
    progress: 1, relief: 2, cost: 1,
  },
} as const;

export function learnedCurrent(s: State) {
  if (s.realm || s.qiJourney.cultivation.middle || s.expedition.cleared < 2) return null;
  return currents[s.expedition.arrayApproach ?? "steps"];
}

export function shoulderCurrent(s: State) {
  const work = s.qiJourney.cultivation.work;
  if (work?.kind !== "circulation" || work.progress < 2 || work.progress > 4 || work.pressure < 2) return null;
  const current = learnedCurrent(s);
  if (!current) return null;
  return {
    ...current,
    relief: Math.min(current.relief, work.pressure),
    error: work.vigor <= current.cost ? "余息太少，行气会散功" : "",
  };
}
