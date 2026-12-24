import { roadEcho } from "../../../src/conclave/road-omens";
// Run from repository root with esbuild as described in README.md.
import { readFileSync } from "node:fs";
import { tideStudy, studyExchange } from "../../../src/conclave/tide-study";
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
    "docs/verification/diversity-1224/" + main + "/play.jsonl",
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
    veins = 0,
    other = 0,
    help = 0,
    echoes = 0,
    manual = 0,
    studying = 0,
    studyMoves = 0,
    revisits = 0,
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
    if (
      intent.type === "foundationJourney" &&
      intent.action.kind === "move" &&
      row.via === "UI"
    )
      manual++;
    if (intent.type === "followVein" && intent.site !== "tide") {
      assert.equal(row.via, "UI");
      assert.equal(n.month - s.month, 4);
      assert.equal(
        n.nascentJourney.growth.cultivation -
          s.nascentJourney.growth.cultivation,
        60,
      );
      assert.equal(n.renewals[intent.site].visits, 1);
      other++;
    }
    if (intent.type === "followVein" && intent.site === "tide") {
      assert.equal(row.via, "UI");
      assert.equal(n.renewals.tide.visits, ++veins);
      assert.equal(n.month - s.month, 3);
      assert.equal(
        n.outerSea.cultivation - s.outerSea.cultivation,
        veins === 1 ? 32 : 0,
      );
      assert.equal(
        n.growth.medicines.spirit - s.growth.medicines.spirit,
        veins === 2 ? 1 : 0,
      );
    }
    if (intent.type === "tideStudy") {
      const q = tideStudy(s),
        o = q.omen,
        accept = intent.omen !== undefined;
      console.log(main, q.chapter.name, o.name, accept, n.outerSea.cultivation);
      if (accept) {
        assert.equal(intent.omen, o.id);
        help++;
        if (o.reward)
          assert.equal(
            n.growth.medicines.clarity - s.growth.medicines.clarity,
            1,
          );
        else assert.ok(n.tideStudy.echoes.includes(o.id));
      }
      assert.equal(
        n.outerSea.cultivation - s.outerSea.cultivation,
        q.gain(intent.take) - (accept ? o.cost : 0),
      );
    }
    if (
      intent.type === "conclave" &&
      intent.action.kind === "move" &&
      roadEcho(s)?.move === intent.action.move
    )
      echoes++;
    if (intent.type === "tideStudy" || intent.type === "returnSite") {
      assert.equal(row.via, "UI");
      if (intent.type === "returnSite") {
        assert.equal(n.revisited[intent.site], intent.choice);
        revisits++;
      } else {
        studying += n.month - s.month;
        assert.equal(n.tideStudy.lessons.length, intent.index + 1);
      }
    }
    if (
      intent.type === "conclave" &&
      intent.action.kind === "move" &&
      studyExchange(s, intent.action.move)
    )
      studyMoves++;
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
  assert.equal(revisits, 3);
  assert.equal(veins, 2);
  assert.equal(other, 1);
  assert.equal(help, 2);
  assert.ok(manual > 0);
  assert.ok(echoes > 0);
  assert.equal(s.discoveries.eye, "attuned");
  assert.equal(waiting, 0);
  assert.ok(studyMoves > 0);
  assert.equal(s.tideStudy.lessons.length, 3);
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
    studying,
    studyMoves,
    echoes,
    manual,
    revisits,
    months,
    late,
    sky,
    fees,
    work,
    retreat,
    ending: s.nascentJourney.ending.outcome,
  });
}
