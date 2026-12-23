// From the project root. All checkpoints are reached via commands in this build.
import fs from "node:fs";
import { createGame, dispatch, validState } from "../../../src/core";
import { readSpring, readBreath } from "../../../tests/read-thunder-routes";
import {
  choices,
  replay,
  stroke,
  tell,
} from "../../../src/retreat-rift/encounter";
import { draw } from "../../../src/combat";
import { escortOption } from "../../../src/retreat-rift/tactics";
const sword = fs
  .readFileSync("docs/verification/single-1223/played.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((l) => JSON.parse(l).intent);
let serial = 0;
const send = (s, c) => {
  const next = dispatch(s, { ...c, id: "sample-" + ++serial });
  if (next === s) throw Error(JSON.stringify(c));
  return next;
};
const act = (s, ...ks) =>
  ks.reduce(
    (state, kind) => send(state, { type: "nascentJourney", action: { kind } }),
    s,
  );
const runs = [
  [createGame("沈行舟", "sword", 127, "perceptive", "male"), sword],
  [createGame("林知远", "wood", 277, "sturdy", "male"), readSpring],
  [createGame("江望舒", "wood", 541, "insightful", "male"), readBreath],
];
const result = [];
for (const [initial, tape] of runs) {
  const at = tape.findIndex(
    (c) => c.type === "nascentJourney" && c.action.kind === "halfOpen",
  );
  if (at < 0) throw Error("No half gate");
  const start = tape.slice(0, at).reduce(send, initial);
  const main = start.journey.main;
  for (const move of ["shearCog", "rootCradle", "twinSounding"]) {
    if (
      { shearCog: "blade", rootCradle: "spring", twinSounding: "breath" }[
        move
      ] === main
    )
      continue;
    let s = act(start, "returnFerry");
    if (move === "rootCradle") {
      if (!s.nascentJourney.boat.letter) s = act(s, "readLetter");
      s = act(s, "visitOrchard", "readWenCase", "returnFerry");
    } else if (move === "twinSounding")
      s = act(s, "readLuPost", "answerLuPost");
    else
      s = act(
        s,
        "returnHome",
        "visitSwordyard",
        "readJiWatch",
        "returnHome",
        "visitFerry",
      );
    const surge = act(s, "visitGate", "halfOpen", move);
    for (const salvage of surge.nascentJourney.gate.ridgeSkiff
      ? ["saveDial", "saveHull"]
      : [null]) {
      const room = act(
        surge,
        ...(salvage ? [salvage] : []),
        "returnFerry",
        "returnHome",
      );
      if (!validState(room) || !room.nascentJourney.gate.witnessVia)
        throw Error("bad checkpoint");
      // Compare exact reads, one borrowed art where possible, and a deliberate combined opening.
      for (const mode of ["read", "borrow", ...(salvage ? ["pair"] : [])]) {
        let wins = 0,
          turns = 0,
          herbs = 0,
          borrowed = 0,
          used = 0,
          seed = 1223;
        for (let i = 0; i < 48; i++) {
          seed = draw(seed).seed;
          const path = [];
          let r = replay(room, 3, seed, path, room.herbs);
          while (true) {
            if (r.outcome === "loss") break;
            if (r.outcome === "win") {
              if (r.layer === 2) {
                wins++;
                break;
              }
              path.push("deeper");
              r = replay(room, 3, seed, path, room.herbs);
              continue;
            }
            const opener = mode === "pair" && escortOption(room, r);
            const move =
              mode === "pair" && ["guard", "discern", "strike"].includes(r.plan)
                ? r.plan
                : tell(r);
            const art =
              mode !== "read" &&
              choices(room, r).find(
                (a) =>
                  a.move === move && !a.error && a.name.includes("（一次）"),
              );
            const step = opener?.id ?? art?.id ?? move;
            r = stroke(room, r, step);
            path.push(step);
            turns++;
          }
          herbs += room.herbs - r.herbs;
          borrowed += Number(r.borrowed);
          used += Number(r.escorted);
        }
        result.push({
          main,
          move,
          salvage,
          mode,
          wins,
          turns,
          herbs,
          borrowed,
          used,
        });
      }
    }
  }
}
console.log(JSON.stringify(result, null, 2));
