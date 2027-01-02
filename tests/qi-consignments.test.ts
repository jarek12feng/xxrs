import { counter } from "../docs/verification/counter";
import { offers } from "../src/first-volume/rules";
import { beforeAll, expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { readiness } from "../src/combat/game";
import { evaluateEquipment } from "../src/equipment/effects";
import { equipmentControl } from "../src/equipment/control";
import { valveMask } from "../src/puzzles/currents";
import { qiLots } from "../src/economy/consignments/qi";

function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, { id: "sale-" + step, type: "volume", action, step });
    if (n === s || !validState(n))
      throw Error([action, s.month, s.qiJourney.volume!.scene].join("/"));
    s = n;
  }
  return s;
}

let home: State, noMarks: State;
beforeAll(() => {
  let spring!: State;
  play("blade", 1937, "fair", (s) => {
    if (s.qiJourney.volume!.scene === "spring") spring = s;
    if (s.qiJourney.volume!.scene === "home" && s.qiJourney.gates === 1)
      noMarks ??= s;
  });
  const trial = act(spring, "sluiceTrial");
  const mask = valveMask(trial.qiJourney.volume!.shallows!.spring!.seed, 4);
  const moves = [0, 1, 2, 3]
    .filter((i) => mask & (1 << i))
    .map((i) => "set" + i);
  let s = act(trial, ...moves, "verify", "fight");
  while (s.qiJourney.volume!.scene === "duel") s = act(s, counter(offers(s)));
  home = act(s, "pull", "sell", "refine", "yield", "work", "pick");
});

function lot(s: State, id: string) {
  const item = qiLots(s).find((row) => row.id === id);
  expect(item, id).toBeDefined();
  return item!;
}
function receive(s: State, id: string) {
  const before = structuredClone(s);
  const row = lot(s, id);
  expect(row.blocked).toBeFalsy();
  expect(s).toEqual(before);
  expect(row.grant()).toBeTruthy();
  expect(s.stones).toBe(before.stones);
  expect(s.seed).toBe(before.seed);
  expect(s.journey).toEqual(before.journey);
  expect(s.treasures.equipped).toEqual(before.treasures.equipped);
  expect(validState(s)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
}

it("水纹未解不能买钟，解闸后仍须等原炉期，御使后才有攻守取舍", () => {
  expect(lot(noMarks, "qi-bell").blocked).toContain("水纹");
  const s = structuredClone(home);
  const bell = lot(s, "qi-bell");
  expect(bell.months).toBe(3);
  expect(Math.ceil(bell.price * 0.9)).toBeGreaterThanOrEqual(16);
  receive(s, "qi-bell");
  expect(s.herbs).toBe(home.herbs + 1);
  expect(s.treasures.owned.bell).toBe(1);
  expect(lot(s, "qi-bell").blocked).toBeTruthy();
  const deployed = act(s, "gear", "gearbell");
  const turn = (state: State, move: "guard" | "strike") =>
    evaluateEquipment(state, { kind: "turn", move, correct: true });
  expect(turn(deployed, "guard").incoming).toBeLessThan(
    turn(s, "guard").incoming,
  );
  expect(turn(deployed, "strike").damage).toBeLessThan(
    turn(s, "strike").damage,
  );
});

it("注本只研护身诀，保留心得和两草门槛，换用后才添护体", () => {
  const s = act(home, "gear", "lantern");
  expect(lot({ ...s, herbs: 1 }, "qi-notes").blocked).toBeTruthy();
  expect(lot({ ...s, study: 1 }, "qi-notes").blocked).toBeTruthy();
  const unknown = structuredClone(s);
  unknown.journey.known = unknown.journey.known.filter((k) => k !== "guard");
  expect(lot(unknown, "qi-notes").blocked).toBeTruthy();
  const prior = readiness(s, 1);
  receive(s, "qi-notes");
  expect(s.herbs).toBe(home.herbs - 2);
  expect(s.growth.training.guard).toBe(1);
  expect(readiness(s, 1)).toEqual(prior);
  expect(s.qiJourney.volume!.scene).toBe("gear");
  expect(readiness(act(s, "guard"), 1).armor).toBe(
    readiness(home, 1).armor + 1,
  );
  expect(lot(s, "qi-notes").blocked).toBeTruthy();
});

it("现服只结一次药力，神识与伤势受限，草药不越库存上限", () => {
  const s = structuredClone(home);
  expect(lot(s, "qi-healing").blocked).toBeTruthy();
  expect(lot({ ...s, sense: 12 }, "qi-clarity").blocked).toBeTruthy();
  receive(s, "qi-clarity");
  expect(s.growth.medicines).toEqual(home.growth.medicines);
  expect(s.sense).toBe(home.sense + 2);
  expect(equipmentControl(s).capacity).toBeGreaterThan(
    equipmentControl(home).capacity,
  );
  expect(lot(s, "qi-clarity").blocked).toContain("药性");
  const injured = act(s, "work", "fire", "rush");
  expect(injured.injury).toBe(1);
  receive(injured, "qi-healing");
  expect(injured.injury).toBe(0);
  receive(s, "qi-herbs");
  expect(s.herbs).toBe(home.herbs + 8);
  expect(lot({ ...s, herbs: 1e9 }, "qi-herbs").blocked).toBeTruthy();
});

it("拍目次序固定，服清心丹临近上限只添一点，囊中旧药不动", () => {
  const s = structuredClone(home);
  s.sense = 11;
  s.growth.medicines.clarity = 3;
  const ids = ["qi-bell", "qi-notes", "qi-clarity", "qi-healing", "qi-herbs"];
  expect(qiLots(noMarks).map((row) => row.id)).toEqual(ids);
  expect(qiLots(s).map((row) => row.id)).toEqual(ids);
  const medicine = lot(s, "qi-clarity");
  expect(medicine.fit).toContain("神识 +1");
  expect(medicine.grant()).toContain("神识 +1");
  expect(s.sense).toBe(12);
  expect(s.growth.medicines.clarity).toBe(3);
  expect(validState(s)).toBe(true);
});
