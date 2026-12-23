import type { State } from "../world";
import {
  type NascentPracticeContext,
  nascentBaseGain,
  nascentCap,
  nascentPracticeMonth,
} from "../nascent-journey/growth";
import { lifeEfficiency } from "./cultivation";
import { spiritArray } from "./spirit-array";
import { currentPractice } from "./field-practice";

// Compare equal destinations. The two story gates themselves, commissions,
// travel and future changes of equipment are outside the practice estimate.
export function tideForecast(s: State, hire = false) {
  const j = s.nascentJourney;
  const p = s.fieldPractice?.nascent;
  if (!j.confluence || !p || p.choice || j.growth.cultivation >= 2399) return;
  const q = currentPractice(s, hire);
  if (!q || q.expired) return;
  const seek = {
    ...s,
    fieldPractice: {
      nascent: {
        ...p,
        choice: "seek" as const,
        hired: hire || p.hired ? (true as const) : undefined,
      },
    },
  };
  const turns = (
    world: NascentPracticeContext,
    cost: number,
    extra: number,
    bonus = 0,
    fundedMonths = Infinity,
  ) => {
    let g = { ...j.growth, cultivation: j.growth.cultivation + extra };
    let elapsed = cost;
    const left = s.limit - s.age;
    while (g.cultivation < 2399) {
      const cap = nascentCap(g.cultivation);
      const rate = nascentBaseGain(world, g.cultivation);
      while (g.cultivation < cap) {
        if (++elapsed >= left) return null;
        const efficiency = lifeEfficiency({
          age: s.age + elapsed,
          limit: s.limit,
        });
        const boost = elapsed - cost <= fundedMonths ? bonus : 0;
        g = nascentPracticeMonth(g, rate, efficiency * (1 + boost / 100));
      }
      if (cap === 1799) g = { ...g, cultivation: 1800, remainder: 0 };
    }
    return elapsed < left ? elapsed : null;
  };
  const plain = spiritArray(s), full = spiritArray(seek);
  // Only a new hire takes money now. Resuming must not charge the same fee twice.
  const fee = hire && !p.hired ? q.price : 0;
  const seekMonths = Math.max(0, Math.floor((s.stones - fee) / full.cost));
  return {
    budget: {
      seekMonths,
      retreatMonths: plain.affordable,
      retreat: turns(s, 0, q.gain, plain.bonus, plain.affordable),
      seek: turns(seek, q.cost, q.gathered, full.bonus, seekMonths),
    },
    retreatPrice: plain.cost,
    seekPrice: full.cost,
    retreat: turns(s, 0, q.gain),
    seek: turns(seek, q.cost, q.gathered),
    retreatArray: turns(s, 0, q.gain, plain.bonus),
    seekArray: turns(seek, q.cost, q.gathered, full.bonus),
  };
}
