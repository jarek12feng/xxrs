// Run from repository root with esbuild as described in README.md.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
} from "../../../src/core";

for (const [main, name, path, seed, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
]) {
  const records = readFileSync(
    "docs/verification/three-roads-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .map(JSON.parse);
  let s = createGame(name, path, seed, talent, "male"),
    months = 0,
    golden = 0,
    sitting = 0,
    waiting = 0,
    late = 0,
    sky = 0,
    paid = 0,
    fees = 0,
    work = 0,
    retreat = 0;
  for (const row of records) {
    const { intent, id } = row;
    const n = dispatch(s, { ...intent, id });
    assert.notEqual(n, s, id);
    assert.ok(validState(n), id);
    for (const key of ["month", "seed", "realm", "stones", "herbs", "status"])
      assert.equal(n[key], row[key], key + " at " + id);
    if (s.realm === 2) {
      const dt = n.month - s.month;
      golden += dt;
      if (intent.activity === "cultivate") sitting += dt;
      if (intent.action?.kind === "wait") waiting += dt;
    }
    if (intent.type === "seekSite") assert.equal(row.via, "UI");
    if (s.realm === 3) {
      const dt = n.month - s.month;
      months += dt;
      if (s.nascentJourney.growth.cultivation >= 1200) late += dt;
      if (intent.action?.trace) {
        sky += dt;
        assert.equal(row.via, "UI");
        assert.equal(n.stones, s.stones);
      }
      if (["fundFull", "fundWorks"].includes(intent.action?.kind)) {
        fees += s.stones - n.stones;
        paid++;
      }
      if (intent.type === "advance" && intent.activity === "work") work += dt;
      if (intent.type === "advance" && intent.activity === "cultivate")
        retreat += dt;
    }
    s = n;
  }
  assert.equal(s.thunderSeal, main);
  assert.equal(s.nascentJourney.skyRoad.length, 6);
  assert.equal(s.nascentJourney.ending.outcome, "ascend");
  assert.equal(s.status, "complete");
  assert.deepEqual([work, retreat, paid, fees], [0, 0, 2, 0]);
  assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(s))), s);
  console.log({
    main,
    commands: records.length,
    buttons: records.filter((r) => r.via === "UI").length,
    total: s.month,
    golden,
    sitting,
    waiting,
    months,
    late,
    sky,
    fees,
    work,
    retreat,
    ending: s.nascentJourney.ending.outcome,
  });
}
