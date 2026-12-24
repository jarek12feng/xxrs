import { readFileSync } from "node:fs";
import { createGame, dispatch } from "../../../src/core";
import { draw } from "../../../src/combat";
import { replay, stroke, tell } from "../../../src/retreat-rift/encounter";
import { opening } from "../../../src/retreat-rift/rules";

import { forkedStorm, waveCut } from "../../../src/retreat-rift/forked-storm";

function sample(s, seed, style, move, art) {
  const path = [];
  let r = replay(s, 3, seed, path, s.herbs);
  let turns = 0,
    casts = 0,
    repeated = 0,
    dissolved = 0;
  while (r.outcome === "ongoing" || (r.layer < 2 && r.outcome === "win")) {
    if (r.outcome === "win") {
      path.push(
        style === "ward" && r.layer === 1 && r.battle.hp < r.battle.maxHp
          ? "restore"
          : "deeper",
      );
      r = replay(s, 3, seed, path, s.herbs);
      continue;
    }
    const fork = forkedStorm(r);
    const wrong =
      fork &&
      (["miss", "ward"].includes(style) ||
        (style === "once" && r.battle.turn === 1));
    const response =
      fork && (style === "habit" || style === "habitCut")
        ? fork.leftMove
        : wrong
          ? tell(r) === "strike"
            ? "guard"
            : "strike"
          : tell(r);
    const useArt =
      (style === "habitCut" && waveCut(r)) ||
      (["adapt", "repeat", "cut"].includes(style) &&
        (response === move || (style === "cut" && waveCut(r))) &&
        (style === "repeat" || r.imprint !== art));
    const cast = useArt && stroke(s, r, art);
    const next = cast || stroke(s, r, response);
    if (cast) casts++;
    if (r.imprint === art && !next.imprint) {
      if (cast) repeated++;
      else dissolved++;
    }
    path.push(cast ? art : response);
    r = next;
    turns++;
  }
  return [
    +(r.outcome === "win" && r.layer === 2),
    turns,
    r.battle.hp,
    casts,
    repeated,
    dissolved,
    s.herbs - r.herbs,
  ];
}

console.log("main,step,seed,style,win,turns,hp,casts,repeated,dissolved,herbs");
for (const [main, name, path, initial, talent, move, art] of [
  ["blade", "沈行舟", "sword", 127, "perceptive", "strike", "swordRush"],
  ["spring", "林知远", "wood", 277, "sturdy", "guard", "springBind"],
  ["breath", "江望舒", "wood", 541, "insightful", "discern", "qiWave"],
]) {
  const tape = readFileSync(
    "docs/verification/five-life-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n");
  let s = createGame(name, path, initial, talent, "male");
  const step =
    tape.findIndex((line) => {
      const { intent, id } = JSON.parse(line);
      s = dispatch(s, { ...intent, id });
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
    for (const style of [
      "basic",
      "repeat",
      "adapt",
      "habit",
      "once",
      "miss",
      "ward",
      ...(main === "breath" ? ["cut", "habitCut"] : []),
    ])
      console.log(
        [main, step, seed, style, ...sample(s, seed, style, move, art)].join(
          ",",
        ),
      );
  }
}
