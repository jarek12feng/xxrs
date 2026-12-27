import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { readSpring, readBreath } from "./read-thunder-routes";
import {
  type NascentJourneyMove,
  nascentJourneyQuote,
} from "../src/nascent-journey/rules";
import { gateActionCopy } from "../src/nascent-journey/gate";
import { activeAid, gateChances } from "../src/nascent-journey/gate-witness";
import { witnessPages } from "../src/nascent-journey/witness-scenes";
import {
  choices,
  stroke,
  tell,
  replay,
  type Step,
} from "../src/retreat-rift/encounter";
import { resume } from "../src/retreat-rift/rules";
import { escortOption } from "../src/retreat-rift/tactics";

let spring: State, breath: State;
let serial = 0;
function act(s: State, ...steps: NascentJourneyMove[]) {
  for (const kind of steps) {
    expect(nascentJourneyQuote(s, kind).error, kind).toBe("");
    const next = dispatch(s, {
      id: "bond" + ++serial,
      type: "nascentJourney",
      action: { kind },
    });
    expect(next, kind).not.toBe(s);
    expect(validState(next), kind).toBe(true);
    s = next;
  }
  return s;
}
function fight(s: State, ...steps: Step[]) {
  for (const step of steps) {
    const index = resume(s)!.active?.path.length ?? 0;
    const next = dispatch(s, {
      id: "fight" + ++serial,
      type: "rift",
      action: { step, index },
    });
    expect(next, step).not.toBe(s);
    expect(validState(next), step).toBe(true);
    s = next;
  }
  return s;
}
function invalid(s: State, ...steps: NascentJourneyMove[]) {
  for (const kind of steps)
    expect(
      dispatch(s, {
        id: "blocked" + ++serial,
        type: "nascentJourney",
        action: { kind },
      }),
    ).toBe(s);
}
beforeAll(() => {
  spring = readSpring
    .slice(0, 650)
    .reduce(
      (s, c, i) => dispatch(s, { ...c, id: "run" + i }),
      createGame("林知远", "wood", 277, "sturdy", "male"),
    );
  breath = readBreath
    .slice(0, 607)
    .reduce(
      (s, c, i) => dispatch(s, { ...c, id: "run" + i }),
      createGame("江望舒", "wood", 541, "insightful", "male"),
    );
  expect(spring.expedition.cargo).toBe("guarded");
  expect(spring.nascentJourney.voyage.ridgeAnchor).toBe("set");
  expect(breath.nascentJourney.voyage.ridgeAnchor).toBeUndefined();
}, 30000);

it("护车和学徒合力只能救一样，找回铜盘或轻舟仍须亲自补证", () => {
  const at = act(spring, "halfOpen", "haulGateBoat");
  expect(gateActionCopy(at, "saveHull")[1]).toContain("轻舟卸浪");
  expect(gateActionCopy(at, "saveDial")[1]).toContain("铜盘辨流");
  const noMark = structuredClone(at);
  delete noMark.expedition.cargo;
  invalid(noMark, "saveHull", "saveDial");
  const dial = act(at, "saveDial");
  expect(dial.nascentJourney.gate.backup).toBe(false);
  invalid(dial, "saveHull", "bringBackFloat", "liftRidgePilot", "saveDial");
  const read = act(dial, "readSkiffDial");
  expect(read.nascentJourney.gate).toMatchObject({
    backup: true,
    solved: false,
    farRead: false,
    nearRead: false,
  });
  expect(read.month).toBe(at.month);
  invalid(read, "readSkiffDial");
  const bank = act(spring, "halfOpen", "rootCradle", "saveHull");
  invalid(bank, "readSkiffDial");
  const hull = act(bank, "bringBackFloat");
  expect(hull.nascentJourney.gate.backup).toBe(true);
  const shore = act(hull, "returnFerry", "followBoat", "readGateFar");
  expect(shore.nascentJourney.note).toContain("半根浮标");
  const wrong = structuredClone(shore);
  wrong.nascentJourney.gate.skiffProof = "dial";
  expect(validState(wrong)).toBe(false);
  invalid(hull, "bringBackFloat");
  expect(witnessPages(hull).join("")).toContain("浅汊图");
  expect(witnessPages(dial).join("")).toContain("旧梁");
  expect(migrateSave({ ...beforeCrossing(at), version: 136 })).toEqual(beforeCrossing(at));
  expect(() => migrateSave({ ...dial, version: 136 })).toThrow();
  const bad = structuredClone(hull);
  delete bad.expedition.cargo;
  expect(validState(bad)).toBe(false);
});

function prepared() {
  return act(
    spring,
    "returnFerry",
    "readLuPost",
    "answerLuPost",
    "returnHome",
    "visitSwordyard",
    "readJiWatch",
    "returnHome",
    "visitFerry",
    "visitGate",
    "halfOpen",
  );
}
it("旧簿和早年亲历合证，主修以外的应援仍三选一，合闸后不能补选", () => {
  invalid(act(spring, "halfOpen"), "twinSounding", "shearCog");
  const closed = act(
    spring,
    "returnFerry",
    "readLuPost",
    "closeLuPost",
    "visitGate",
    "halfOpen",
  );
  invalid(closed, "twinSounding");
  const s = prepared();
  expect(
    gateChances(s)
      .map((c) => c.move)
      .sort(),
  ).toEqual(["rootCradle", "shearCog", "twinSounding"]);
  const sword = structuredClone(s);
  sword.journey.main = "blade";
  sword.mastery = 6;
  const same = gateChances(sword).filter(c => c.move === "shearCog");
  expect(same).toHaveLength(1);
  expect(same[0]!.detail).toContain("季衡回身步");
  expect(same[0]!.via).toBeUndefined();
  expect(same[0]!.detail).not.toContain("借一次");
  const ji = act(s, "shearCog", "saveDial");
  expect(ji.nascentJourney.gate.witnessVia).toBe("watch");
  expect(activeAid(ji)?.round).toBe(0);
  invalid(ji, "rootCradle", "twinSounding", "readSkiffDial");
  expect(() => migrateSave({ ...ji, version: 136 })).toThrow();
  const bad = structuredClone(ji);
  bad.nascentJourney.gate.witnessVia = "case";
  expect(validState(bad)).toBe(false);
  const lu = act(s, "twinSounding", "saveHull");
  expect(activeAid(lu)?.round).toBe(2);
  expect(activeAid(lu)?.call).toContain("陆家");
  expect(activeAid(lu)?.reply).toContain("两声短响");
  expect(lu.nascentJourney.oldSites?.needle).toBe(true);
  invalid(lu, "bringBackFloat");
  const fake = structuredClone(lu);
  fake.nascentJourney.people!.luReply = "closed";
  expect(validState(fake)).toBe(false);
  expect(witnessPages(lu).join("")).toContain("回响");
  const own = act(s, "rootCradle");
  expect(own.nascentJourney.gate.witnessVia).toBeUndefined();
});
it("陆家舟声须守后才有，接铜盘辨流后不再借第二次，旧式跨层只用一次", () => {
  const home = act(
    prepared(),
    "twinSounding",
    "saveDial",
    "returnFerry",
    "returnHome",
  );
  const at = fight(home, "strike", "guard", "deeper");
  const r = resume(at)!.run;
  expect(stroke(at, r, "qiWave")).toBeNull();
  expect(stroke(at, r, "turnBlade")).toBeNull();
  const held = fight(at, "holdCord");
  const next = fight(held, "qiWave");
  expect(resume(next)!.run.line).toContain("陆家叩舟声（一次） · 铜盘辨流");
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  const last = fight(next, "deeper");
  expect(choices(last, resume(last)!.run).some((a) => a.id === "qiWave")).toBe(
    false,
  );
  expect(escortOption(last, resume(last)!.run)).toBeUndefined();
  expect(stroke(last, resume(last)!.run, "holdCord")).toBeNull();
  expect(last.journey.main).toBe("spring");
  expect(last.month).toBe(home.month);
  const forged = structuredClone(held);
  if (forged.rift?.phase === "active") forged.rift.path[3] = "splitLoad";
  expect(validState(forged)).toBe(false);
});
it("轻舟留劲能带进下一重，只减轻一次误判", () => {
  const home = act(
    spring,
    "halfOpen",
    "rootCradle",
    "saveHull",
    "bringBackFloat",
    "returnFerry",
    "returnHome",
  );
  const at = fight(
    home,
    "strike",
    "guard",
    "deeper",
    "holdCord",
    "guard",
    "discern",
    "deeper",
  );
  const r = resume(migrateSave(at))!.run;
  expect(r.wake).toBe(true);
  const lost = stroke(at, r, "strike")!;
  expect(lost.wake).toBe(false);
  expect(lost.clean).toBe(false);
  expect(lost.line).toContain("轻舟卸力");
  expect(lost.exchange!.incoming).toBeLessThan(
    stroke(at, { ...r, wake: false }, "strike")!.exchange!.incoming,
  );
});
it("归元息从药案学来的护根结仍须用草，接对一次才留护根", () => {
  const s = act(
    breath,
    "returnFerry",
    "readLetter",
    "visitOrchard",
    "readWenCase",
    "returnFerry",
    "visitGate",
    "halfOpen",
  );
  const noRoots = structuredClone(s);
  noRoots.adventure.rescueChoice = "supplies";
  invalid(noRoots, "rootCradle");
  const home = act(s, "rootCradle", "returnFerry", "returnHome");
  expect(activeAid(home)?.round).toBe(1);
  const at = fight(home, "discern", "strike", "deeper", "strike");
  const r = resume(at)!.run;
  expect(tell(r)).toBe("guard");
  expect(stroke(at, { ...r, herbs: 0 }, "springBind")).toBeNull();
  const next = fight(at, "springBind");
  expect(next.herbs).toBe(at.herbs - 1);
  expect(resume(next)!.run.knot).toBe(true);
  expect(resume(next)!.run.exchange!.damage).toBeGreaterThanOrEqual(
    stroke(at, r, "guard")!.exchange!.damage,
  );
  const protectedRun = fight(next, "strike", "deeper", "guard");
  expect(resume(protectedRun)!.run.knot).toBe(false);
  expect(resume(protectedRun)!.run.line).toContain("护根卸力");
  expect(stroke(next, resume(next)!.run, "springBind")).toBeNull();
  expect(escortOption(at, r)).toBeUndefined();
});
it("季衡的回身步只借剑招，重看青嶂渡尺仍按当年药车实况起手", () => {
  const room = act(
    prepared(),
    "shearCog",
    "liftRidgePilot",
    "returnFerry",
    "returnHome",
    "visitPass",
    "readYuRuler",
    "returnHome",
  );
  const at = fight(room, "strike", "guard", "deeper");
  const after = fight(at, "discern", "swordRush");
  expect(resume(after)!.run.line).toContain("季衡回身步");
  expect(resume(after)!.run.line).toContain("回身截隙");
  expect(resume(after)!.run.outcome).toBe("win");
  expect(stroke(after, resume(after)!.run, "swordRush")).toBeNull();
  const r = resume(at)!;
  for (const [cargo, id] of [
    ["scattered", "splitLoad"],
    ["guarded", "holdCord"],
    ["pursued", "turnBlade"],
    ["stopped", "turnBlade"],
  ] as const) {
    const trial = structuredClone(at);
    trial.expedition.cargo = cargo;
    const start = replay(
      trial,
      3,
      r.seed,
      ["strike", "guard", "deeper"],
      r.active!.initial,
    )!;
    expect(escortOption(trial, start)?.id).toBe(id);
    expect(stroke(trial, start, id)?.plan).toBe("strike");
  }
});
