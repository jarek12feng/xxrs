import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { courtPosition, receiveStroke } from "../src/high-realms/court-play";
import { courtTrial } from "../src/high-realms/court-trial";
import { toDecision } from "./walk-old-places";

let entry: State;
let opening: State;
beforeAll(() => {
  run("blade", 1937, "friend", s => {
    if (s.high!.scene === "oldCourt") entry ??= s;
    if (s.high!.duel?.source === "north" && !s.high!.duel.turn) opening = s;
  }, { north: ["north"] });
}, 30000);

function step(s: State, action: string) {
  const b = s.qiJourney.volume!;
  const n = dispatch(s, { type: "volume", id: "replay-" + b.step, action, step: b.step });
  expect(n, action).not.toBe(s);
  expect(validState(n), action).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(n)));
}
it("matches the recorded rival's rank, then carries the committed battle through a full bout", () => {
  const before = structuredClone(entry);
  const f = entry.high!.court!.gold!;
  const attempts = (["guard", "strike", "discern"] as const).map(move => {
    const trial = courtTrial(entry, f);
    expect(trial.play(move)).toBe(true);
    const first = trial.view();
    const q = receiveStroke(entry, f, move)!;
    expect(first.log[0]?.stroke).toMatchObject({ move, damage: q.damage, incoming: q.incoming });
    expect(first.status).toBe("ongoing");
    for (let i=1; i<12 && trial.view().status==="ongoing"; i++) expect(trial.play("auto")).toBe(true);
    expect(trial.view().status).not.toBe("ongoing");
    expect(trial.play("guard")).toBe(false);
    expect(trial.view().round).toBeLessThanOrEqual(12);
    return first;
  });
  expect(new Set(attempts.map(a => [a.hp, a.enemy].join(","))).size).toBe(3);
  expect(entry).toEqual(before);
});
it("seeks a recorded exchange, retries deterministically and never overwrites the life record", () => {
  const near = step(step(entry, "road-duelGold"), "road-duelNear");
  const shelter = step(near, "road-duelShelter0");
  const f = shelter.high!.court!.gold!;
  expect(f.turns.length).toBeGreaterThan(1);
  const seek = courtTrial(shelter, f, 1);
  expect(seek.view().round).toBe(1);
  expect(seek.view().log[0]?.automatic).toBe(true);
  const other = courtTrial(shelter, f, 1);
  expect(other.view()).toEqual(seek.view());
  expect(seek.play("withdraw")).toBe(false);
  expect(seek.play("auto")).toBe(true);
  expect(other.view().round).toBe(1);
  const switched = step(shelter, "road-duelForgetGold");
  expect(courtPosition(switched).f).toEqual(entry.high!.court!.north);
  expect(() => courtTrial(shelter, f, f.turns.length)).toThrow();
  expect(() => courtTrial(shelter, {...f, name:"无名剑客"})).toThrow();
  expect(step(shelter, "road-duelPart").high!.court).toEqual(entry.high!.court);
});
it("holds back against the 49900 HP golden-core duelist without replacing his moves or extrapolating his history", () => {
  let spring!: State;
  run("spring", 31897, "late", s => {
    if (s.high!.scene === "oldCourt") spring ??= s;
  }, { he: ["he"] });
  const f = spring.high!.court!.gold!;
  expect(f.source).toBe("he");
  const outcomes = ["guard", "strike", "discern"].map(id => {
    const fight = courtTrial(spring, f);
    expect(fight.view().maxEnemy).toBe(49900);
    expect(fight.view().threat?.name).toBe(f.turns[0]!.enemy);
    expect(fight.play(id)).toBe(true);
    const next = fight.view();
    expect(next.enemy).toBeGreaterThan(0);
    return next.hp + "/" + next.enemy;
  });
  expect(new Set(outcomes).size).toBe(3);
}, 30000);
it("only records an accepted exchange, then reproduces it using the same opening and build", () => {
  expect(opening.high!.court?.north).toBeUndefined();
  const fought = step(opening, "guard");
  const f = fought.high!.court!.north!;
  expect(f.name).toBe("贺崇");
  expect(f.turns).toHaveLength(1);
  expect(f.turns[0]).toMatchObject({ move: "guard" });
  const q = receiveStroke(opening, f, "guard");
  expect(q).toMatchObject({ damage: f.turns[0]!.damage, incoming: f.turns[0]!.incoming });
  expect(opening.high!.court?.north).toBeUndefined();
});
it("switches vantage points, receives an opening without spending anything, and accepts either end of the menu", () => {
  const near = step(step(entry, "road-duelNorth"), "road-duelNear");
  const far = step(near, "road-duelSwitch");
  expect(courtPosition(near).reverse).toBe(false);
  expect(courtPosition(far).reverse).toBe(true);
  const receive = step(step(far, "road-duelRewind"), "road-duelEnter");
  const before = structuredClone(receive);
  for (const id of ["duelStrike","duelParry","duelDiscern"]) {
    const result = step(receive, "road-" + id);
    expect(highView(result).frame.story).toContain("今日破敌");
    for (const key of ["month", "age", "seed", "herbs", "injury", "treasures", "estate"] as const)
      expect(result[key]).toEqual(before[key]);
    expect(result.high!.court).toEqual(before.high!.court);
    expect(result.high!.duel).toBeNull();
  }
  const retry = step(step(step(receive, "road-duelParry"), "road-duelStrike"),"road-duelDiscern");
  expect(courtPosition(retry).move).toBe("discern");
  expect(highView(retry).list.map(a=>a.id)).toEqual(["road-duelPart"]);
  expect(retry.high!.court).toEqual(before.high!.court);
  expect(retry.seed).toBe(before.seed);
  expect(receive).toEqual(before);
  for (const last of [false, true]) {
    const s = toDecision(entry, last);
    expect(highView(s).list.some(a => a.id === "recordDuel")).toBe(true);
    expect(toDecision(step(s, "recordDuel"), last).high!.scene).toBe("oldHall");
  }
}, 15000);
it("never invents a rival for saves without memories, resumes the original visit and rejects corrupt recordings", () => {
  const old = structuredClone(entry);
  delete old.high!.court;
  expect(highView(old).list.map(a => a.id)).toContain("road-duelBelow");
  expect(toDecision(old).high!.scene).toBe("oldCourt");
  old.high!.homeward!.path = ["courtBelow:trace"];
  expect(highView(migrateSave(old)).list.map(a => a.id)).toContain("road-courtDew");
  for (const invalid of [{name:"无名剑客"}, {turns:[]}, {attack:-5}, {form:"unknown"}, {roll:200}]) {
    const bad = structuredClone(entry);
    Object.assign(bad.high!.court!.north!, invalid);
    expect(validState(bad)).toBe(false);
  }
});
