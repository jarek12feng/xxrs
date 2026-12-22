import { nascentJourneySound } from "../src/nascent-journey/action-sound";
import { describe, it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { activeAid, watchDeadline, watchPrice } from "../src/nascent-journey/gate-witness";
import { endingTrialView } from "../src/nascent-journey/ending-trials";
import { nascentJourneyView } from "../src/nascent-journey/view";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { goldenLateCheckpoint, finishGoldenCompletion } from "../tools/golden-completion-checkpoint";
import { lifetimeAscent } from "../tools/lifetime-ascent";
import prior from "../docs/old-sites-20261120/ordinary-before-gate.json";

function send(s: State, kind: NascentJourneyMove) {
  return dispatch(s, { type: "nascentJourney", action: { kind }, id: "check-" + kind + "-" + s.month });
}

it("旧档半闸不补应援，续守不能透支、重付、过期补约或带进旧版", () => {
  const gate = send(migrateSave(prior), "halfOpen");
  const old = { ...gate, version: 123 };
  expect(migrateSave(old)).toEqual(gate);
  expect(send(gate, "shearCog")).toBe(gate);
  expect(send(gate, "twinSounding")).toBe(gate);
  const saved = send(gate, "rootCradle");
  expect(validState(saved)).toBe(true);
  expect(saved.nascentJourney.oldSites?.bank).toBe("both");
  expect(() => migrateSave({ ...saved, version: 123 })).toThrow();
  expect(send(saved, "rootCradle")).toBe(saved);
  expect(send(saved, "endowWatch")).toBe(saved);
  const due = watchDeadline(saved.nascentJourney);
  const last = { ...saved, month: due, age: saved.age + due - saved.month, stones: watchPrice };
  expect(activeAid(last)).toBeDefined();
  const late = { ...last, month: due + 1, age: last.age + 1 };
  expect(activeAid(late)).toBeUndefined();
  expect(send(late, "endowWatch")).toBe(late);
  const endow = send(last, "endowWatch");
  expect(endow.stones).toBe(0);
  expect(endow.month).toBe(due);
  expect(activeAid({ ...endow, month: due + 100 })).toBeDefined();
  expect(send(endow, "endowWatch")).toBe(endow);
  const corrupt = structuredClone(endow);
  corrupt.nascentJourney.gate.watchPaidAt = due + 1;
  expect(validState(corrupt)).toBe(false);
});

describe.each([
  ["spring", "rootCradle", 1],
  ["blade", "shearCog", 0],
  ["breath", "twinSounding", 2],
] as const)("%s 从首渡到天门", (main, move, misstep) => {
  it("沿本路接应，实走三关，读档和重放不重复奖励", () => {
    const initial = finishGoldenCompletion(goldenLateCheckpoint(main)).state;
    const result = lifetimeAscent(initial, true, {
      endow: true,
      move,
      misstep,
      observe(step, s) {
        expect(migrateSave(s)).toEqual(s);
        if (step === "surge")
          expect(nascentJourneyView(s).actions.some((a) => a.kind === move && !a.error)).toBe(true);
        if (step !== "misstep") expect(send(s, "callWitness")).toBe(s);
        else {
          expect(endingTrialView(s).moves.some((a) => a.kind === "callWitness")).toBe(true);
          const after = send(s, "callWitness");
          if (main === "breath") expect(nascentJourneySound(s,after,{kind:"callWitness"})).toBe("gate-answer");
          expect(after).toEqual(send(migrateSave(s), "callWitness"));
          expect(after.month).toBe(s.month);
          expect(after.injury).toBe(s.injury);
          expect(after.growth.medicines.spirit).toBe(s.growth.medicines.spirit);
          expect(send(after, "callWitness")).toBe(after);
        }
      },
    });
    expect(result.outcome).toBe("ascend");
    expect(result.rounds[misstep].aidMonth).toBeDefined();
    expect(result.state.nascentJourney.gate.witness).toBe(move);
    expect(migrateSave(result.state)).toEqual(result.state);
    const forged = structuredClone(result.state);
    forged.nascentJourney.ending.rounds[(misstep + 1) % 3]!.aidMonth = forged.month;
    expect(validState(forged)).toBe(false);
    if (main === "breath") {
      const failed = lifetimeAscent(initial, true, {
        move,
        misstep,
        spendMark: true,
        observe(step, s) {
          if (step === "misstep") {
            expect(nascentJourneyQuote(s, "callWitness").error).toBeTruthy();
            expect(nascentJourneyQuote(s, "recoverTrace").error).toContain("收尽");
            expect(endingTrialView(s).description).toContain("旧闸换了班");
            expect(endingTrialView(s).moves.some((a) => a.kind === "callWitness")).toBe(false);
          }
        },
      });
      expect(failed.outcome).toBe("teach");
      const paid = lifetimeAscent(initial, true, { move, misstep, spendMark: true, endow: true });
      expect(paid.rounds[1]).toEqual(failed.rounds[1]);
      expect(paid.rounds[1].guardRescue).toBe("mark");
      expect(paid.rounds[2]!.aidMonth).toBeDefined();
      expect(paid.outcome).toBe("ascend");
    }
  }, 15000);
});
