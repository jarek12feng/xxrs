// Run from the repository root. Keep the source recordings immutable.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
} from "../../../src/core";
import { tideStudy } from "../../../src/conclave/tide-study";
import { conclaveRound } from "../../../src/conclave/rules";

// Play the same mistake against Ji Wenshuang with zero herbs in both branches.
function playRisky(start, core) {
  let s = start;
  const hp = [];
  for (const [i, move] of [
    "strike",
    "discern",
    "discern",
    "guard",
    "strike",
    "guard",
    "strike",
  ].entries()) {
    const n = dispatch(s, {
      type: "conclave",
      id: "trial-" + i,
      action: { kind: "move", move },
    });
    assert.ok(n !== s && validState(n));
    assert.equal(n.herbs, 0);
    s = n;
    if (!s.conclave.duel) break;
    hp.push(s.conclave.duel.hp);
  }
  assert.equal(s.conclave.duel, null);
  assert.deepEqual(
    [hp.length + 1, s.conclave.wins, s.injury],
    core ? [6, 1, 2] : [7, 2, 0],
  );
  if (core) assert.equal(s.conclave.retryAt, s.month + 6);
  return { hp, injury: s.injury, wins: s.conclave.wins };
}

for (const [form, name, path, seed, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
]) {
  const rows = readFileSync(
    "docs/verification/diversity-1224/" + form + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .map(JSON.parse);
  for (const low of form === "spring" ? [false, true] : [false]) {
    for (const core of [false, true]) {
      let s = createGame(name, path, seed, talent, "male");
      const report = {
        form,
        seed,
        low,
        core,
        studies: [],
        fights: [],
        skipped: [],
      };
      for (const [i, { intent, id }] of rows.entries()) {
        const c = { ...intent, id };
        if (low && [159, 324, 325, 336, 415, 416, 417, 418, 419].includes(i)) {
          assert.equal(c.type, "supplies");
          continue;
        }
        const d = s.conclave.duel;
        if (c.type === "tideStudy" && core) {
          c.take = "core";
          c.mark = tideStudy(s).chapter.answer;
        }
        if (low && i === 428) report.risky = playRisky(s, core);
        const combat = c.type === "conclave" && c.action.kind === "move";
        if (combat && !d) {
          assert.equal(core, false);
          assert.equal(i, form === "blade" ? 446 : 408);
          assert.equal(s.conclave.victories.at(-1).turns, 5);
          assert.equal(dispatch(s, c), s);
          report.skipped.push(i);
          continue;
        }
        const n = dispatch(s, c);
        assert.ok(n !== s && validState(n), form + " " + i + " " + id);
        if (c.type === "tideStudy") {
          const q = tideStudy(s),
            cost = c.omen === undefined ? 0 : q.omen.cost;
          assert.equal(
            n.outerSea.cultivation - s.outerSea.cultivation,
            q.gain(c.take) - cost,
          );
          report.studies.push([
            q.chapter.name,
            c.take,
            cost,
            n.outerSea.cultivation,
          ]);
        }
        if (combat) {
          const a = c.action,
            p = conclaveRound(s, a.move, a.useHerbs, a.art);
          if (p.exchange.study) report.fights.push(p.exchange.study.result);
          if (i === 431 && form === "spring") {
            report.guard = [s.herbs, d.hp, n.conclave.duel.hp];
            if (low)
              assert.deepEqual(report.guard, [0, 7900, core ? 7800 : 10500]);
          }
          if (!n.conclave.duel)
            report.fights.push([
              d.kind + d.index,
              p.outcome,
              d.turn + 1,
              n.herbs,
            ]);
        }
        if (c.type === "conclave" && c.action.kind === "late") {
          report.late = [s.month, n.month, s.stones - n.stones];
          assert.equal(
            n.month - s.month,
            24 - 6 * s.tideStudy.lessons.filter((t) => t === "core").length,
          );
        }
        if (s.realm === 2 && n.realm === 3) report.nascent = n.month;
        s = n;
        if (low && i === 433) break;
      }
      if (low) assert.equal(s.conclave.wins, 2);
      else assert.equal(s.status, "complete");
      assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(s))), s);
      console.log(
        JSON.stringify({ ...report, month: s.month, status: s.status }),
      );
    }
  }
}
