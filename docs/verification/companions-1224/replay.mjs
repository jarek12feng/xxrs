import { readFileSync } from "node:fs";
import { createGame, dispatch, validState } from "../../../src/core";
import { resume } from "../../../src/retreat-rift/rules";
import { choices, stroke, tell } from "../../../src/retreat-rift/encounter";
import { offeredArt } from "../../../src/timeline/transmission-arts";
import { goldenLateCheckpoint } from "../../../tools/golden-completion-checkpoint";

function play(s, cmd) {
  const n = dispatch(s, cmd);
  if (n === s || !validState(n)) throw Error(JSON.stringify(cmd));
  return n;
}

for (const [book, name, path, seed, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
]) {
  let s = createGame(name, path, seed, talent, "male");
  const log = readFileSync("docs/verification/realm-1224/" + book + "/play.jsonl", "utf8");
  let count = 0;
  for (const { id, intent } of log.trim().split("\n").map(JSON.parse)) {
    if (book === "blade" && id === "51487d2b-8c8b-48b4-ba81-82947612edd2") {
      const run = resume(s).run;
      console.log(book, "收功前敌方余势", run.battle.enemy, "补招", tell(run));
      s = play(s, { type: "rift", action: { step: "strike", index: 10 }, id: "finish-684" });
      count++;
      intent.action.index++;
    }
    s = play(s, { ...intent, id });
    count++;
  }
  const outcome = s.nascentJourney.ending.outcome;
  if (outcome !== "ascend" || s.journey.main !== book) throw Error(book);
  console.log(book, count, s.status, outcome);
}

// 以下只试招，不把代入的传影当作可读档的角色经历。
function sample(s, run, path = []) {
  if (path.length >= 4) return;
  const moves = [tell(run), "strike", "discern", "guard", ...choices(s, run, false).map(x => x.id)];
  for (const move of new Set(moves)) {
    const n = stroke(s, run, move);
    if (!n) continue;
    const list = [...path, move];
    if (n.usedTransmission) return list;
    if (n.outcome === "ongoing") {
      const found = sample(s, n, list);
      if (found) return found;
    }
  }
}

let base = goldenLateCheckpoint();
for (const action of [
  { kind: "invite" }, { kind: "meet" }, { kind: "plan", approach: "ward" },
  { kind: "anchor" }, { kind: "cross" }, { kind: "share", sharing: "private" },
  { kind: "depart" },
]) {
  base = play(base, { type: "goldenStory", id: "gift-" + action.kind, action: { kind: "reunion", action } });
}
for (const year of [64, 120, 127, 231, 259, 350, 420, 510, 600, 690, 760]) {
  for (const choice of ["brace", "cut"]) {
    const at = year * 12;
    const s = { ...base, resonance: { at, person: "试演", choice } };
    const moves = sample(s, resume(s).run);
    const art = offeredArt(at, choice);
    if (!moves) throw Error(art.hint);
    console.log(year, choice, art.hint, moves.join(" → "));
  }
}
