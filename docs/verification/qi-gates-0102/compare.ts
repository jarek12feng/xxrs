import { arena } from "./arena";
import { play } from "../first-volume-1228/play";
import { dispatch, validState, type State } from "../../../src/core";

function challenge(snapshot: State, k: number, loadout: string) {
  let s = structuredClone(snapshot);
  s.seed = k * 847481 + 323;
  const flags = s.qiJourney.volume!.flags;
  if (loadout === "bare") {
    s.herbs = 0;
    s.journey.equipped = null;
    s.journey.support = null;
  }
  if (loadout === "practice") flags.ready = true;
  else delete flags.ready;
  for (let i = 0; i < 20; i++) {
    const v = s.qiJourney.volume!;
    if (i && v.scene !== "duel") return Number(!!v.flags.win2);
    const next = dispatch(s, {
      id: "compare-" + i, type: "volume", action: i ? "auto" : "rank", step: v.step,
    });
    if (i && next === s && v.turn === 1) return 0;
    if (next === s || (!i && next.qiJourney.volume!.foe !== "rank"))
      throw Error("Rejected or missing fight");
    s = next;
  }
  throw Error("Unresolved arena fight");
}

for (const main of ["blade", "spring", "breath"]) {
  for (const seed of [7553, 33041, 63211, 1937, 428, 7085]) {
    const style = seed === 33041 ? "give" : seed === 63211 ? "cold" : "fair";
    const run = play(main, seed, style, s => {
      if (!validState(s)) throw Error("Invalid intermediate state");
    });
    if (!run.done) throw Error("Incomplete journey");
    console.log(main, seed, run.month, run.lost.join(",") || "-");
  }
  const before = arena(main);
  for (const loadout of ["bare", "original", "practice"]) {
    let wins = 0;
    for (let i = 0; i < 20; i++) wins += challenge(before, i, loadout);
    console.log(main, loadout, wins);
  }
}
