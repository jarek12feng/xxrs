// Bundle from the repository root. Command IDs are local to each new game.
import { readFileSync } from "node:fs";
import { deepStrictEqual, equal, notStrictEqual, ok } from "node:assert/strict";
import { createGame, dispatch, migrateSave, validState, type Intent } from "../../../src/core";

const read = (file: string) => readFileSync("docs/verification/route-p1-1221/" + file, "utf8");
const roles = {
  spring: ["wood", "sturdy"],
  blade: ["sword", "perceptive"],
  breath: ["wood", "insightful"],
} as const;
const invitations = process.argv.includes("--invitations");
const added = (file: string) => readFileSync("docs/verification/route-p2-1221/" + file, "utf8");
const patches = invitations ? JSON.parse(added("changes.json")) : undefined;
const rows = (invitations ? added : read)("results.csv").trim().split("\n").slice(1);
for (const row of rows) {
  const [profile, seed, book, ...expected] = row.split(",");
  const [path, aptitude] = roles[book as keyof typeof roles];
  const steps: Intent[] = JSON.parse(read(book + ".json"));
  const changes: [number, number, Intent[]][] = invitations
    ? patches[book + seed] : JSON.parse(read(book + "-changes.json"))[profile + seed];
  for (const [start, count, add] of changes) steps.splice(start, count, ...add);
  const marks = [];
  let joined = 0;
  let s = createGame("沈青禾", path, Number(seed), aptitude, "male");
  for (const [i, cmd] of steps.entries()) {
    const id = [profile, seed, book, i].join("-");
    const n = dispatch(s, { ...cmd, id });
    notStrictEqual(n, s, id);
    ok(validState(n), id);
    if (cmd.type === "qiJourney" && cmd.action.endsWith(":invite")) {
      joined++;
      equal(n.month, s.month + 1);
      equal(n.qiJourney.trialProgress, book === "spring" ? 0 : 2);
      if (book === "spring") equal(n.qiJourney.valleyTrial?.lured, true);
    }
    equal(n.age - s.age, n.month - s.month, id);
    if (s.realm !== n.realm) {
      marks.push(n.month);
      s = migrateSave(JSON.parse(JSON.stringify(n)));
      deepStrictEqual(s, n, id);
    } else s = n;
  }
  equal(joined, invitations ? 1 : 0);
  equal(s.status, "complete");
  equal(s.journey.main, book);
  equal(s.foundationJourney.growth.routes[book === "spring" ? "estate" : book === "blade" ? "snow" : "frontier"].processed, true);
  if (book === "blade") equal(s.secretPact.savedYe, true);
  if (profile === "years" || profile === "stones") {
    equal(s.qiJourney.sealUse, "seal:" + profile);
    equal(s.fieldPractice?.qi?.choice, "seek");
    equal(s.qiJourney.originRoad?.outcome, "root");
  } else equal(s.qiJourney.sealUse, undefined);
  deepStrictEqual([...marks, s.month, s.limit - s.age, s.limit, steps.length], expected.map(Number), row);
}
console.log(rows.length, "条回放全部通过");
