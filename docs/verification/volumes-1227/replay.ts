// Replay the public commands from the 12/25 route, with the choices below.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createGame, dispatch, migrateSave, validState, type Intent } from "../../../src/core";
import { type Move } from "../../../src/combat";
import { peerLetters } from "../../../src/foundation-journey/peer-invitations";

const route = readFileSync("docs/verification/retention-1225/play.jsonl","utf8").trim().split("\n");
let state = createGame("沈行舟", "sword", 127, "perceptive", "male");
let turns = 0;
function play(intent: Intent, id: string) {
  const next = dispatch(state, {...intent, id});
  assert.ok(next !== state && validState(next), "invalid command " + id);
  state = next;
  turns++;
}
const replies = {
  peiStone: ["guard","guard","strike"],
  suStone: ["discern","strike","guard","discern"],
  heStone: ["guard","discern","guard","strike"],
  yeStone: ["discern","guard","strike","discern"],
} satisfies Record<string, Move[]>;

for (const [i, line] of route.entries()) {
  const {intent, id} = JSON.parse(line);
  if (i === 1) play({type:"proofChronicle",action:{kind:"readCopy",choice:"sangCopy"}}, "read-copy");
  if (intent.action === "origin:kin") intent.action = "origin:peak";
  if (i === 333) {
    const opponents = peerLetters(state);
    assert.equal(opponents.length, 4);
    for (const {choice} of opponents) {
      const moves = replies[choice];
      play({type:"proofChronicle",action:{kind:"peer",choice,moves}}, "board-" + choice);
    }
  }
  if (intent.action?.kind === "vow") intent.action.choice = "inquiry";
  if (i === 422) play({type:"conclave",action:{kind:"move",move:"discern"}}, "meeting-6");
  if (i === 472) play({type:"lizhao",action:{kind:"lotus",move:"share"}}, "share-lotus");
  if (i === 531) {
    play({type:"nascentSoul",action:{kind:"crossing",move:"wide"}}, "two-thoughts");
    play({type:"nascentSoul",action:{kind:"crossing",move:"thread"}}, "rescue");
    assert.equal(state.nascentSoul.ability,"done");
  }
  if (i >= 531 && i <= 534) continue;
  if (i === 641) intent.action.fact = "inquiry";
  play(intent, id);
  if ([1,187,333,336,472,528,535,641].includes(i)) {
    assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(state))),state);
    console.log({i,turns,realm:state.realm,month:state.month});
  }
}
assert.equal(state.nascentJourney.ending.outcome, "ascend");
assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(state))),state);
console.log({turns, month:state.month, ending:state.nascentJourney.ending.outcome});
