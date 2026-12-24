import { readFileSync } from "node:fs";
import { createGame, dispatch } from "../../../src/core";
import { draw } from "../../../src/combat";
import { replay, stroke, tell } from "../../../src/retreat-rift/encounter";
import { opening } from "../../../src/retreat-rift/rules";

import { temperBeat } from "../../../src/retreat-rift/tempering";
import { choices, strokeMove } from "../../../src/retreat-rift/encounter";
function sample(s, seed, style) {
  const path = [];
  let r = replay(s, 3, seed, path, s.herbs);
  while (r.outcome === "ongoing" || (r.layer < 2 && r.outcome === "win")) {
    let id;
    if (r.outcome === "win") {
      id = r.layer === 1 ? "temper" : "deeper";
      path.push(id);
      r = replay(s, 3, seed, path, s.herbs);
    } else {
      const beat = temperBeat(r);
      id = beat?.direct ?? tell(r);
      if (
        beat?.open &&
        style !== "direct" &&
        !r.crucible.opened.includes(beat.hidden) &&
        (style !== "late" || r.battle.turn >= 2) &&
        (!["plan", "art"].includes(style) ||
          r.crucible.opened.includes(beat.direct) ||
          [1, 2, 3].some(
            (i) => i > r.battle.turn && temperBeat(r, i).direct === beat.direct,
          ))
      ) {
        id = beat.hidden;
        if (style === "art")
          id =
            choices(s, r).find(
              (a) => !a.error && strokeMove(a.id) === beat.hidden,
            )?.id ?? id;
      }
      path.push(id);
      r = stroke(s, r, id);
    }
  }
  return [
    +(r.outcome === "win" && r.layer === 2),
    r.battle.hp,
    s.herbs - r.herbs,
  ];
}
console.log("main,step,seed,style,win,hp,herbs");
for (const [main, name, path, initial, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive", "strike", "swordRush"],
  ["spring", "林知远", "wood", 277, "sturdy", "guard", "springBind"],
  ["breath", "江望舒", "wood", 541, "insightful", "discern", "qiWave"],
]) {
  const tape = readFileSync(
    "docs/verification/four-realms-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n");
  let s = createGame(name, path, initial, talent, "male");
  const step =
    tape.findIndex((line) => {
      const { intent, id } = JSON.parse(line);
      const n=dispatch(s,{...intent,id});if(s===n)throw Error(id);s=n;
      return (
        s.realm === 3 &&
        s.nascentJourney.growth.cultivation >= 1200 &&
        opening(s)?.fresh
      );
    }) + 1;
  if (!step) throw Error(main);
  let seed = 8756;
  for (let i = 0; i < 192; i++) {
    seed = draw(seed).seed;
    for (const style of ["direct", "early", "late", "plan", "art"])
      console.log(
        [main, step, seed, style, ...sample(s, seed, style)].join(","),
      );
  }
}
