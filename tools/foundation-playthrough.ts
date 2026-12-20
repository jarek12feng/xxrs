import { proofAtRitual } from '../src/proof-chronicle/rules';
import { arrayRetreat } from "../src/retreat";
import {qiCultivationStep} from './qi-cultivation-policy';
import { seekerStep } from './initiation-policy';
import { qiNarrativeActive } from "../src/qi-journey/narrative";
import type { PreparationRoute } from "../src/qi-journey/preparation";
import { qiJourneyStep } from "./qi-journey-policy";
import {
  eventView,
  hasFoundationRecipe,
  refineCost,
  type State,
  type Intent,
} from "../src/core";

// A public-command player policy for reproducible journey regressions, never edits saves.
export function foundationStep(
  s: State,
  gift = true,
  route: PreparationRoute = "wander",
): Intent {
  if(s.qiJourney.cultivation.work || s.pending?.kind==='relic'&&!s.qiJourney.cultivation.relic)return qiCultivationStep(s)!;
  if (s.pending) {
    const choices = {
      meeting: "promise",
      letter: "listen",
      visit: "herbs",
      departure: "go",
      crossing: "withdraw",
      relic: gift ? "gift" : "self",
    };
    let option = choices[s.pending.kind];
    if (s.pending.kind === "crossing")
      option =
        eventView(s)!.options.find((o) => !o.disabled && o.id !== "withdraw")
          ?.id ?? "withdraw";
    if (s.pending.kind === "relic" && s.story.choice === "missed")
      option = "self";
    return { type: "choose", instanceId: s.pending.id, option };
  }
  const initiation=seekerStep(s,route === "sect" ? "jian" : "none");
  if(initiation)return initiation;
  if (s.adventure.step !== "done") {
    const a = s.adventure;
    const action =
      a.step === "ferry"
        ? a.clue
          ? "depart"
          : "inspect"
        : a.step === "apothecary"
          ? a.method === "none"
            ? "medicine"
            : !a.ready
              ? "prepare"
              : "depart"
          : a.step === "forest"
            ? "trail"
            : a.step === "shrine"
              ? a.ready
                ? "challenge"
                : "retreat"
              : a.step === "home"
                ? "return"
                : "enter";
    return { type: "adventure", action };
  }
  if (!s.journey.learning.book) return { type: "learning", choice: s.path === "sword" ? "blade" : "spring" };
  const practice=qiCultivationStep(s);if(practice)return practice;
  if (s.qiJourney.node || qiNarrativeActive(s)) return qiJourneyStep(s, route)!;
  if (s.injury) return { type: "advance", activity: "rest", months: 3 };
  if (!hasFoundationRecipe(s) && !s.pills) {
    if (s.qi < 180)
      return { type: "advance", activity: "cultivate", months: 12 };
    // Buy a guaranteed crossing solution; avoids aptitude-specific edited fixtures.
    if (s.herbs < 4)
      return s.stones >= 8
        ? { type: "supplies" }
        : { type: "advance", activity: "work", months: 3 };
    if (
      s.story.choice === "missed" ||
      (s.story.stage === "waiting" && s.month >= s.story.deadline)
    )
      return { type: "revisitRelic" };
    return {
      type: "advance",
      activity: s.qi < 239 ? "cultivate" : "work",
      months: 12,
    };
  }
  const progression = qiJourneyStep(s, route);
  if (progression) return progression;
  if (!s.pills) {
    if(!s.qiJourney.cultivation.roots)return s.stones<6?{type:"advance",activity:"work",months:3}:{type:"qiJourney",action:"cultivation:herb"};
    if(s.study<4)return {type:"advance",activity:"study",months:2};
    if(s.sense<8)return {type:"advance",activity:"meditate",months:3};
    const cost = refineCost(s);
    if (s.stones < cost.stones + 16)
      return { type: "advance", activity: "work", months: 6 };
    if (s.herbs < cost.herbs) return { type: "supplies" };
    return { type: "prepare", kind: "refine" };
  }
  if(s.foundation<12)return s.stones<8?{type:"advance",activity:"work",months:3}:{type:"prepare",kind:"retreat"};
  // Recovering a lost attempt is a time-sensitive use for the stones left
  // after replenishing the pill. Buy only the months we can actually use.
  if (s.qi < 360 && s.foundationSetback) {
    const q = arrayRetreat(s, "long", 360);
    if (q.work && q.work + q.full.batchMonths < s.limit - s.age)
      return { type:"advance", activity:"work", months:Math.min(12, q.work) };
    if (q.plan.batchMonths)
      return { type:"advance", activity:"cultivate", months:q.plan.batchMonths, spiritArray:true };
  }
  // After both gates the UI offers a ten-year retreat. The monthly clock
  // still stops at 360, at a pending event or on the last living month.
  if (s.qi < 360) return { type: "advance", activity: "cultivate", months: s.qi >= 240 ? 120 : 12 };
  if (proofAtRitual(s) === 'home') return { type: 'proofChronicle', action: { kind: 'home', choice: 'leaveHome' } };
  if (proofAtRitual(s) === 'waitHome') return { type: 'proofChronicle', action: { kind: 'waitHome' } };
  return { type: "break", pill: true };
}
