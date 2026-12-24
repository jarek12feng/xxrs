import {
  createGame,
  dispatch,
  validState,
  migrateSave,
} from "../../../src/core";
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const root = "docs/verification/five-life-1224/";
for (const variant of ["standard", "orbit"]) {
  for (const [main, name, path, seed, talent] of [
    ["blade", "沈行舟", "sword", 127, "perceptive"],
    ["spring", "林知远", "wood", 277, "sturdy"],
    ["breath", "江望舒", "wood", 541, "insightful"],
  ]) {
    const read = (file) =>
      readFileSync(
        root + main + "/" + (variant === "orbit" ? "orbit-" : "") + file,
        "utf8",
      );
    const rows = read("play.jsonl")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    let state = createGame(name, path, seed, talent, "male");
    for (const [index, row] of rows.entries()) {
      const step = name + " #" + (index + 1);
      const next = dispatch(state, { ...row.intent, id: row.id });
      assert.notEqual(next, state, step);
      assert.ok(validState(next), step);
      for (const key of ["month", "seed", "realm", "stones", "herbs", "status"])
        assert.equal(next[key], row[key], step + " " + key);
      assert.equal(next.journey.main, row.main, step);
      state = next;
    }
    assert.equal(
      rows.filter(
        (row) =>
          row.intent.type === "qiJourney" &&
          row.intent.action.endsWith(":orbit"),
      ).length,
      variant === "orbit" ? 1 : 0,
    );
    assert.ok(rows.every((row) => !row.main || row.main === main));
    assert.equal(state.status, "complete");
    assert.equal(state.nascentJourney.ending.outcome, "ascend");
    assert.equal(state.journey.main, main);
    assert.deepEqual(
      JSON.parse(JSON.stringify(state)),
      JSON.parse(JSON.stringify(migrateSave(JSON.parse(read("end.json"))))),
    );
    console.log(
      variant,
      name,
      rows.length,

      state.month,
      state.status,
      state.nascentJourney.ending.outcome,
    );
  }
}
