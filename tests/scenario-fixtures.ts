import { dispatch, validState, type Intent } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { createGame } from "../src/core";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { fighter, newlyEmerged, readyForLizhao, readyForThunder } from "./realm-fixtures";

export function valleyStart() {
  let s = createGame("辨泉", "sword", 42);
  for (let i = 0; i < 600; i++) {
    s = dispatch(s, { ...foundationStep(s, true, "medicine"), id: "earn-" + i });
    if (s.qiJourney.valleyTrial) return s;
  }
  throw new Error("Could not reach second valley");
}

export function lateFailureCheckpoint(mode = "lizhao") {
  if (mode === "nascent") return dispatch(readyForThunder(), {
    type: "nascentSoul", action: { kind: "strategy", choice: "spirit" }, id: "formation"
  });
  const s = readyForLizhao();
  s.lizhao.outerCleared = false;
  s.stones = 8000;
  s.herbs = 10;
  const player = goldenCompletionPlayer(s);
  player.lizhao({ kind: "enter" });
  return player.state;
}

export function escortCheckpoint(run = "near") {
  let s = newlyEmerged();
  s.nascentSoul.ability = "none";
  s.nascentSoul.crossing = fighter(1).nascentSoul.crossing;
  let serial = 0;
  function send(intent: Intent) {
    const next = dispatch(s, { ...intent, id: "survey-" + ++serial });
    if (next === s || !validState(next)) throw new Error("Rejected " + JSON.stringify(intent));
    s = next;
  }
  send({ type: "nascentSoul", action: { kind: "survey" } });
  if (run === "eddy") {
    send({ type: "nascentSoul", action: { kind: "crossing", move: "main" } });
    send({ type: "nascentSoul", action: { kind: "crossing", move: "advance" } });
  }
  if (run === "seal" || run === "seal-detached") {
    send({ type: "treasure", action: { kind: "withdraw", item: "spiritPearl" } });
    send({ type: "treasure", action: { kind: "withdraw", item: "vial" } });
    send({ type: "treasure", action: { kind: "deploy", item: "tideSeal" } });
    if (run === "seal-detached") {
      send({ type: "nascentSoul", action: { kind: "crossing", move: "seal" } });
      send({ type: "treasure", action: { kind: "withdraw", item: "tideSeal" } });
    }
  }
  return s;
}

// Projection only. No migration or persistence of historical ending data.
export function portraitSubject() {
  const s = newlyEmerged();
  delete s.birthSeed;
  const e = s.nascentJourney.ending;
  e.outcome = "ascend";
  e.legacy.witnessed = true;
  e.legacy.gift = "star";
  e.rounds = [
    { choice: "splitSeam", operation: 100, score: 87 },
    { choice: "guardRecall", operation: 100, score: 88 },
    { choice: "anchorGlare", operation: 50, score: 78 },
  ];
  return s;
}
