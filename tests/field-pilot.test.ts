import { readFoundationLines } from "../tools/foundation-route-update";
import { forecastTrial } from "../tools/nascent-thunder-policy";
import { legacyLateArrival } from "./legacy-confluence";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { endingTrialView, pilotReady } from "../src/nascent-journey/ending-trials";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import breath from "../docs/verification/turning-point-p2/breath.json";

function move(s: State, kind: NascentJourneyMove) {
  return dispatch(s, {
    type: "nascentJourney",
    action: { kind },
    id: "pilot-" + kind + s.nascentJourney.ending.rounds.length,
  });
}

// Reuse the recorded journey up to the gate. Try each rescue on a separate branch of that save.
function enterGate(endow: boolean) {
  let s = createGame("谢归澜", "wood", 3900277394, "insightful", "male");
  for (const [i, intent] of forecastTrial(readFoundationLines(breath as Intent[]), () => s)) {
    if (intent.type === "nascentJourney" && intent.action.kind === "endowWatch" && !endow) continue;
    const before = s;
    s = dispatch(s, { ...intent, id: "pilot-road-" + i });
    if (intent.type === "nascentJourney" && intent.action.kind === "advanceLate")
      s = legacyLateArrival(s);
    // Finance the permanent watch before leaving home under the new tariff.
    if (endow && intent.type==="nascentJourney" && intent.action.kind==="advanceLate")
      s=dispatch(s,{type:"advance",activity:"work",months:180,id:"financing"});
    if (s === before) throw Error("journey stopped " + i);
    if (intent.type !== "nascentJourney") continue;
    if (intent.action.kind === "returnHome" && s.nascentJourney.gate.witness && !pilotReady(s)) {
      s = dispatch(s, { type: "advance", activity: "work", months: 6, id: "pilot-work" });
      const month = s.month;
      s = dispatch(s, { type: "fieldPractice", choice: "seek", id: "pilot-teach" });
      expect(s.month - month).toBe(150 * 12);
      expect(pilotReady(s)).toBe(true);
    }
    if (intent.action.kind === "startKnock") return migrateSave(s);
  }
  throw Error("missing gate");
}

it("背水道三关任选一处接应，读档不重用，续守的舟工仍能在定标时独立接手", () => {
  const start = enterGate(true);
  expect(move(start, "callPilot")).toBe(start);
  const guard = move(start, "splitBrace");
  const anchor = move(guard, "guardRecall");
  const trials = [[start, "splitSeam"], [guard, "guardPress"], [anchor, "anchorWait"]] as const;
  for (const [i, [s, wrong]] of trials.entries()) {
    const miss = move(s, wrong);
    expect(endingTrialView(miss).moves.some(m => m.kind === "callPilot")).toBe(true);
    const saved = move(miss, "callPilot");
    expect(saved).toEqual(move(migrateSave(miss), "callPilot"));
    expect(pilotReady(saved)).toBe(false);
    expect(pilotReady(miss)).toBe(true);
    expect(saved.month).toBe(miss.month);
    expect(saved.growth.medicines.spirit).toBe(miss.growth.medicines.spirit);
    const round = saved.nascentJourney.ending.rounds[i]!;
    expect(round.pilotAid).toBe(true);
    expect(round.aidMonth).toBeUndefined();
    expect(migrateSave(saved)).toEqual(saved);
    const forged = structuredClone(saved);
    delete forged.fieldPractice!.nascent!.spent;
    expect(validState(forged)).toBe(false);
    if (i === 1) {
      const second = move(saved, "anchorWait");
      expect(move(second, "callPilot")).toBe(second);
      const result = move(second, "callWitness");
      expect(result.nascentJourney.ending.rounds[2]?.aidMonth).toBe(result.month);
      expect(result.nascentJourney.ending.outcome).toBe("ascend");
      expect(endingReview(result).records.join("")).toContain("护婴一关，接师父一程");
      expect(validState(result)).toBe(true);
      const both = structuredClone(result);
      both.nascentJourney.ending.rounds[2]!.pilotAid = true;
      expect(validState(both)).toBe(false);
    }
  }
}, 15000);

it("旧闸轮值已过仍能传讯引渡人，未续守的舟工不会回来", () => {
  const start = enterGate(false);
  const guard = move(move(start, "splitBrace"), "guardPress");
  const miss = move(move(guard, "recoverTrace"), "anchorWait");
  expect(move(miss, "callWitness")).toBe(miss);
  expect(move(miss, "recoverTrace")).toBe(miss);
  expect(move(miss, "abandonTrace").nascentJourney.ending.outcome).toBe("teach");
  const pilot = move(miss, "callPilot");
  expect(pilot.nascentJourney.ending.outcome).toBe("ascend");
  expect(migrateSave(pilot)).toEqual(pilot);
}, 15000);
