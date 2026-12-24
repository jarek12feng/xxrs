import { readFileSync } from "node:fs";
import { createGame, dispatch } from "../../../src/core";
import { draw } from "../../../src/combat";
import {
  replay,
  stroke,
  tell,
  choices,
  strokeMove,
} from "../../../src/retreat-rift/encounter";
import { opening } from "../../../src/retreat-rift/rules";
import { twinBeat } from "../../../src/retreat-rift/twin-thunder";
import { temperBeat } from "../../../src/retreat-rift/tempering";

const forms = ["blade", "spring", "breath"];
const moves = ["guard", "strike", "discern"];
let all = [[]];
for (let i = 0; i < 4; i++)
  all = all.flatMap((a) => moves.map((b) => [...a, b]));
function initial(main, name, path, seed, talent) {
  let s = createGame(name, path, seed, talent, "male");
  for (const line of readFileSync(
    "docs/verification/four-realms-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")) {
    const { intent, id } = JSON.parse(line);
    s = dispatch(s, { ...intent, id });
    if (
      s.realm === 3 &&
      s.nascentJourney.growth.cultivation >= 1200 &&
      opening(s)?.fresh
    )
      return s;
  }
  throw Error(main);
}
function reach(s, seed) {
  const p = [];
  let r = replay(s, 3, seed, p, s.herbs);
  while (r.layer < 2) {
    if (r.outcome === "win") {
      p.push(r.layer ? "temper" : "deeper");
      r = replay(s, 3, seed, p, s.herbs);
    } else {
      p.push(tell(r));
      r = stroke(s, r, p.at(-1));
    }
  }
  return r;
}
function oldPlan(r) {
  const a = { ...r, crucible: { ...r.crucible, twin: undefined } };
  const b = temperBeat(a),
    opened = a.crucible.opened;
  if (
    b.open &&
    !opened.includes(b.hidden) &&
    (opened.includes(b.direct) ||
      [1, 2, 3].some(
        (i) => i > r.battle.turn && temperBeat(a, i).direct === b.direct,
      ))
  )
    return b.hidden;
  return b.direct;
}
function fight(s, r, policy) {
  while (r.outcome === "ongoing") {
    const b = twinBeat(r);
    let move = b.direct;
    if ((policy === "art" || policy === "recover") && b.link)
      move =
        choices(s, r).find((a) => !a.error && strokeMove(a.id) === b.direct)
          ?.id ?? move;
    if (policy === "recover" && !r.battle.turn)
      move = b.direct === "strike" ? "guard" : "strike";
    if (policy === "old") move = oldPlan(r);
    if (Array.isArray(policy)) move = policy[r.battle.turn];
    if (forms.includes(policy))
      move = twinBeat({
        ...r,
        crucible: { ...r.crucible, twin: { ...r.crucible.twin, form: policy } },
      }).direct;
    r = stroke(s, r, move);
  }
  return [
    +(r.outcome === "win"),
    r.battle.turn,
    r.battle.hp,
    s.herbs - r.herbs,
  ];
}
for (const args of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
]) {
  const s = initial(...args),
    runs = [];
  let seed = 8756;
  for (let i = 0; i < 192; i++) {
    seed = draw(seed).seed;
    runs.push(reach(s, seed));
  }
  const totals = {};
  for (const p of ["old", ...forms, "art", "recover"]) {
    totals[p] = runs
      .map((r) => fight(s, r, p))
      .reduce((a, b) => a.map((n, i) => n + b[i]));
  }
  const fixed = all
    .map((p) => [runs.reduce((n, r) => n + fight(s, r, p)[0], 0), p])
    .sort((a, b) => b[0] - a[0]);
  console.log(
    JSON.stringify({
      main: args[0],
      layouts: new Set(runs.map((r) => twinBeat(r).order)).size,
      totals,
      best: fixed[0],
    }),
  );
}
