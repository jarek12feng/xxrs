/** Compare two policies on identical fresh starts. No grants, edits or time skips. */
import { createGame, dispatch, validState, type State, type Intent } from "../src/core";
import { arrayRetreat, retreatPlan } from "../src/retreat";
import { foundationStep } from "./foundation-playthrough";
import type { PreparationRoute } from "../src/qi-journey/preparation";

function latePractice(s: State, paid: boolean): Intent | null {
  if (!s.qiJourney.cultivation.middle || s.qi < 240 || s.qiJourney.gates !== 2) return null;
  if (!paid) return { type: "advance", activity: "cultivate", months: retreatPlan(s, "long").batchMonths };
  const q = arrayRetreat(s, "long");
  if (q.work) return { type: "advance", activity: "work", months: Math.min(12, q.work) };
  return { type: "advance", activity: "cultivate", months: q.plan.batchMonths, spiritArray: true };
}

export function lifetimeQi(path: State["path"], aptitude: State["aptitude"], route: PreparationRoute, seed: number, paid: boolean) {
  let s = createGame("听松", path, seed, aptitude, "male");
  let work = 0, fee = 0, spent = 0, attempts = 0;
  for (let i = 0; i < 500 && !s.realm && s.status === "alive"; i++) {
    const base = foundationStep(s, true, route);
    const c = base.type === "advance" && base.activity === "cultivate" ? latePractice(s, paid) ?? base : base;
    const n = dispatch(s, { ...c, id: "life-" + i });
    if (n === s || !validState(n)) throw Error(JSON.stringify({ path, aptitude, route, seed, paid, c, month:s.month }));
    if (c.type === "advance" && c.activity === "work") work += n.month - s.month;
    if (c.type === "advance" && c.spiritArray) fee += s.stones - n.stones;
    if (s.pills > n.pills) attempts++;
    spent += Math.max(0, s.stones - n.stones);
    s = n;
  }
  return { path, aptitude, route, seed, paid, realm:s.realm, status:s.status, months:s.month, ageMonths:s.age, work, fee, spent, stones:s.stones, attempts };
}

export function compareQi() {
  const rows = [];
  for (const route of ["medicine", "sect", "wander"] as const)
    for (const path of ["wood","sword"] as const)
      for (const aptitude of ["sturdy","insightful","perceptive"] as const)
        for (const seed of [1, 42, 2718])
          for (const paid of [false, true])
            rows.push(lifetimeQi(path, aptitude, route, seed, paid));
  return rows;
}
