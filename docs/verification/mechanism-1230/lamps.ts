import { puzzleBoard, validPosition } from "../../../src/puzzles";
import { intervene } from "../../../src/puzzles/insight";
import type { State } from "../../../src/core";
import { run } from "../high-1229/play";
let hero: State | undefined;
run("spring", 58481, "early", (s) => {
  if (!hero && s.high?.scene === "seals" && !s.high.duel)
    hero = structuredClone(s);
});
if (!hero) throw Error("missing spring checkpoint");
const s: State = hero;
const spec = { kind: "bridge" } as const;
console.log(
  "seed,attempts,on_time,final_crossing_saved,other_timeouts,dead_end",
);
for (let seed = 0; seed < 10; seed++) {
  let branches = 0,
    free = 0,
    extra = 0,
    lost = 0,
    impossible = 0;
  function search(moves: number[]) {
    const d = { seed, moves };
    const v = puzzleBoard(spec, d);
    if (v.verdict === undefined) {
      for (const a of v.actions) search([...moves, a.id]);
      return;
    }
    branches++;
    if (v.verdict === "") {
      free++;
      return;
    }
    if (!v.diagram!.extinguished) {
      impossible++;
      return;
    }
    const delta = Number(v.verdict.match(/\d+/)![0]);
    const final = v.diagram!.cells.every((c) => c.lit);
    let trigger: (() => void) | undefined;
    s.herbs = 1;
    intervene(s, spec, d, v, (id, _label, _hint, f) => {
      if (id === "reviveSeal") trigger = f;
    });
    if (delta > 6 && trigger) throw Error("offered despite shortage");
    if (!final || delta > 6) {
      lost++;
      return;
    }
    if (!trigger) throw Error("lack of revival");
    trigger();
    const after = puzzleBoard(spec, d);
    if (
      after.diagram!.extinguished ||
      after.verdict !== "" ||
      s.herbs ||
      !validPosition(spec, d)
    )
      throw Error("bad " + moves.join());
    extra++;
  }
  search([]);
  if (!free || !extra || !lost) throw Error("incomplete " + seed);
  console.log([seed, branches, free, extra, lost, impossible].join(","));
}
