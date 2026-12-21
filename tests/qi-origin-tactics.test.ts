import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { autoDecision, type Move } from "../src/combat";
import { qiBattleForecast } from "../src/qi-journey/battle-forecast";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { qiOriginHints } from "../src/qi-journey/origin-tactics";
import { qiPreview, qiRound, type QiAction } from "../src/qi-journey/rules";
import { qiEntryCheckpoint } from "../tools/forward-growth-audit";

let first: State, python: State;

function act(s: State, action: QiAction) {
  const cmd = { type: "qiJourney", id: "origin-test-" + s.seen.length, action } as const;
  const next = dispatch(s, cmd);
  expect(next).not.toBe(s);
  expect(dispatch(next, cmd)).toBe(next);
  expect(validState(next)).toBe(true);
  return next;
}

beforeAll(() => {
  first = act(qiEntryCheckpoint(), "enter:medicine");
  let s = first;
  for (const move of ["guard", "strike", "discern", "guard", "strike"] as const) {
    if (!s.qiJourney.duel) break;
    s = act(s, move);
  }
  python = act(s, "herbs");
});

function check(s: State, move: Move) {
  const old = structuredClone(s);
  const quote = qiPreview(s, move)!;
  const simulated = qiBattleForecast(s, move)!;
  const round = qiRound(s, move)!;
  const options = qiCombatOptions(s);
  expect(options.find(a => a.id === move)?.forecast).toEqual(simulated);
  expect(autoDecision(options, s.qiJourney.duel!.hp, "balanced", quote.herbs, move)?.id).toBe(move);
  expect(s).toEqual(old);
  const next = act(s, move);
  expect(next).toEqual(act(migrateSave(JSON.parse(JSON.stringify(s))), move));
  expect(next.qiJourney.duel).toEqual(simulated.battle);
  expect(next.qiJourney.duel?.hp).toBe(round.battle.hp);
  expect(next.qiJourney.last).toContain(quote.tactic!);
  expect([next.month, next.seed, next.herbs, next.stones]).toEqual([s.month, s.seed, s.herbs - quote.herbs, s.stones]);
  return next;
}

it.each(["spring", "blade", "breath"] as const)("识草出身换修 %s，辨后转守引根，平招留草，主动术照付", main => {
  const s = act(python, "discern");
  s.journey.main = main;
  if (!s.journey.known.includes(main)) s.journey.known.push(main);
  const plain = qiPreview({ ...s, path: "sword" }, "guard")!;
  const guard = qiPreview(s, "guard")!;
  expect(guard).toMatchObject({ tactic: "识草引根", correct: true, herbs: 0, healing: 0 });
  expect(guard.incoming).toBeLessThan(plain.incoming);
  if (main === "spring") {
    expect(plain.herbs).toBe(1);
    expect(qiPreview(s, "guard", "springBind")?.herbs).toBe(1);
  }
  const next = check(s, "guard");
  expect(qiPreview(next, "guard")?.tactic).toBeUndefined();
});

it("听风截势只在守后正确反击生效，换修仍能截击，剑意十二另可辨后截重招", () => {
  const held = act(first, "guard");
  held.path = "sword";
  held.mastery = 7;
  const below = qiPreview(held, "strike")!;
  held.mastery = 8;
  const cut = qiPreview(held, "strike")!;
  expect(cut.tactic).toBe("听风截势");
  expect(cut.incoming).toBeLessThan(below.incoming);
  expect(qiPreview({ ...held, path: "wood" }, "strike")!.damage).toBe(cut.damage);
  expect(qiPreview(held, "guard")?.tactic).toBeUndefined();
  check(held, "strike");
  const heavy = act(act(act(first, "discern"), "discern"), "discern");
  heavy.path = "sword";
  heavy.mastery = 11;
  const weak = qiPreview(heavy, "strike")!;
  heavy.mastery = 12;
  const interrupted = qiPreview(heavy, "strike")!;
  expect(interrupted).toMatchObject({ correct: false, tactic: "听风断招" });
  expect(interrupted.incoming).toBeLessThan(weak.incoming);
  expect(qiOriginHints(heavy).join("")).toContain("剑意 12");
});

it("辨后抢攻七寸，神识十二消除额外反扑；过水带入的姿态和无标度旧档不触发", () => {
  const s = act(python, "discern");
  s.sense = 11;
  const before = qiPreview(s, "strike")!;
  s.sense = 12;
  const after = qiPreview(s, "strike")!;
  expect(before.counterRisk).toBe(true);
  expect(after).toMatchObject({ tactic: "避锋", counterRisk: false, incoming: before.incoming - 7 });
  check(s, "strike");
  delete s.qiJourney.duel!.combatScale;
  expect(qiPreview(s, "strike")).toMatchObject({ counterRisk: true, incoming: before.incoming });
  const passage = structuredClone(python);
  passage.qiJourney.duel!.effect = "discern";
  expect(qiPreview(passage, "guard")?.tactic).toBeUndefined();
});

it("根骨、悟性和神识需要不同的前招，错读与连按不能触发", () => {
  const s = act(python, "strike");
  const braced = qiPreview({ ...s, root: 8 }, "guard")!;
  expect(braced.tactic).toBe("沉肩");
  expect(braced.incoming).toBeLessThan(qiPreview(s, "guard")!.incoming);
  const shadow = act(first, "strike");
  expect(qiPreview({ ...shadow, sense: 7 }, "discern")?.tactic).toBeUndefined();
  expect(qiPreview({ ...shadow, sense: 8 }, "discern")?.tactic).toBe("追影");
  expect(qiPreview(shadow, "guard")?.tactic).toBeUndefined();
  const feint = act(act(first, "guard"), "guard");
  expect(qiPreview(feint, "discern")?.tactic).toBe("识虚");
  expect(qiPreview({ ...feint, wisdom: 4 }, "discern")?.tactic).toBeUndefined();
});

it("只在实战守过一招后，听风能看清下一合", () => {
  const held = act(first, "guard");
  const obscured = (s: State) => qiCombatOptions(s).find(m => m.id === "strike")?.concealed;
  expect(obscured(held)).toBe(true);
  held.path = "sword";
  expect(obscured(held)).toBe(false);
  const next = act(held, "strike");
  expect(next.qiJourney.last).toContain("少时所长·听风");
  expect(obscured(next)).toBe(true);
});

it("淬脉后重走熟路可提前整备，重读后不丢进度，也不能提前入府", () => {
  const s = qiEntryCheckpoint();
  s.qiJourney.gates = 1;
  s.qiJourney.preparations[0]!.medicine = 3;
  s.qiJourney.preparations[0]!.wander = 0;
  s.qiJourney.people.scout = true;
  s.qi = 179;
  const prepare = {id:"practice",type:"qiJourney", action:"prep:medicine:prepare"} as const;
  expect(dispatch(s,prepare)).toBe(s);
  s.qi++;
  expect(dispatch(s,{...prepare,action:"prep:wander:prepare"})).toBe(s);
  const prepared = dispatch(s,prepare);
  expect(prepared.qiJourney.preparations[1]!.medicine).toBe(1);
  const received = migrateSave(prepared);
  const next = act(received,"prep:medicine:origin");
  expect(next.qiJourney.preparations[1]!.medicine).toBe(2);
  next.qiJourney.preparations[1]!.medicine = 3;
  expect(dispatch(next,{...prepare,action:"enter:medicine",id:"vault"})).toBe(next);
});
