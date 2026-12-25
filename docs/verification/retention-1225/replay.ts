// From repository root, see README for bundling.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
} from "../../../src/core";

const lines = readFileSync(
  "docs/verification/retention-1225/play.jsonl",
  "utf8",
)
  .trim()
  .split("\n")
  .map((row) => JSON.parse(row));
let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
for (const [i, row] of lines.entries()) {
  const n = dispatch(s, { ...row.intent, id: row.id });
  assert.ok(n !== s && validState(n), "invalid turn " + i);
  for (const k of [
    "seed",
    "month",
    "realm",
    "herbs",
    "stones",
    "status",
  ] as const)
    assert.equal(n[k], row[k], k + " at " + i);
  assert.equal(n.journey.main, row.main);
  s = n;
}
assert.equal(s.nascentJourney.ending.outcome, "ascend");
assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(s))), s);
console.log(
  lines.length,
  lines.filter((row) => row.via === "UI").length,
  s.month,
  s.status,
  s.nascentJourney.ending.outcome,
);
