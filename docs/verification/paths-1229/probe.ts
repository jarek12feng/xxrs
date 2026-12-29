import {
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../../../src/core";
import { run } from "../high-1229/play";
import { solutions } from "./solve";
import { highView } from "../../../src/high-realms/rules";
import { secretAt, isSkySite } from "../../../src/nascent-journey/sky-road";
import { lessons } from "../../../src/high-realms/itinerary";
import { puzzleKeys } from "../../../src/high-realms/puzzles";
import { writeFileSync } from "node:fs";
const states: Record<string, State> = {};
run("blade", 81305, "friend", (s) => {
  if (s.high!.scene === "keys" && s.high!.power === 1200)
    states[s.high!.duel ? "cliffDuel" : "cliffEntry"] ??= s;
  if (!s.high!.duel) states[s.high!.scene] ??= s;
});
const shots: Record<string, { s: State; actions: string[] }> = {};
function play(s: State, actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, { type: "volume", id: "t-" + step, step, action });
    if (next === s || !validState(next))
      throw Error(
        [
          s.high!.scene,
          s.high!.trip?.place,
          action,
          next === s,
          highView(s).list.map((x) => x.id + " " + x.blocked),
          s.stones,
          next.high?.scene,
        ].join("|"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
const fund = (s: State) => play(s, Array(10).fill("work4"));
const active = (s: State, id: string) =>
  highView(s).list.some((a) => a.id === id && !a.blocked);
function duel(s: State, action: string) {
  if (s.injury && active(s, "rest")) s = play(s, ["rest"]);
  if (active(s, "focus")) s = play(s, ["focus", "focus", "focus", "focus"]);
  s = play(s, [action]);
  while (s.high!.duel) s = play(s, ["auto"]);
  return s;
}
function visit(s: State, k: string) {
  const start = s;
  s = play(s, ["paths", "visit-" + k]);
  const before = s;
  let intro: string[] = [];
  if (lessons.includes(k as any))
    intro = ["inspect", "measure", "try" + s.high!.trip!.side];
  if (isSkySite(k)) intro = secretAt(k).path.map((x) => "sign" + x);
  if (k === "forgeEcho") intro = ["listen", "box" + s.high!.trip!.side];
  if (k === "stranger") intro = ["follow"];
  s = play(s, [...intro, "study"]);
  const d = s.high!.drafts!.find((d) => d.key === k)!;
  const answer = solutions(d)[0]!.map((x) => "set" + x);
  if (!answer) throw Error(k);
  console.log(k, answer.length, s.high!.scene);
  if (
    [
      "starSea",
      "starRuins",
      "forgeEcho",
      "headwater",
      "stranger",
      "shuttle",
      "inkstone",
      "lamp",
    ].includes(k)
  )
    shots[k] = { s: before, actions: [...intro, "study", ...answer, "verify"] };
  s = play(s, [...answer, "verify"]);
  if (k === "inkstone" || k === "shuttle")
    s = duel(play(s, ["prime"]), k === "inkstone" ? "jade" : "sky");
  if (k === "stranger") s = play(s, ["pair"]);
  if (k === "starRuins") s = play(duel(s, "disk"), ["takeDisk"]);
  if (k === "forgeEcho") s = duel(s, "etch");
  if (k === "palace") s = play(duel(s, "frost"), ["returnPage"]);
  if (s.high!.trip || s.high!.scene !== start.high!.scene)
    throw Error("did not return " + k);
  return s;
}
let gold = fund(states.assembly!);
for (const k of ["inkstone", "palace", "forgeEcho"]) gold = visit(gold, k);
let s = fund(states.gate!);
for (const k of [
  "inkstone",
  ...puzzleKeys.filter((k) => !["inkstone", "palace", "forgeEcho"].includes(k)),
])
  s = visit(s, k);
console.log(s.treasures.ascendant, s.high!.marks.join(" "));
shots.paths = { s: states.keys!, actions: ["paths"] };
for (const key of [
  "twins",
  "lands",
  "onePlace",
  "forgeLand",
  "keys",
  "twoPlaces",
  "cliffEntry",
  "cliffDuel",
  "valley",
  "assay",
  "lotusDuel",
  "navigate",
])
  if (states[key]) shots[key] = { s: states[key]!, actions: [] };
writeFileSync("/tmp/p29shots.json", JSON.stringify(shots));
