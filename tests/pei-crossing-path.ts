import { createGame, dispatch, validState, type State, type Intent } from "../src/core";
import { duelIntent } from "../src/social";
import { foundationStep } from "../tools/foundation-playthrough";

let sequence = 0;
export function play(s: State, intent: Intent) {
  const next = dispatch(s, { ...intent, id: "crossing" + ++sequence });
  if (next === s || next.status !== "alive" || !validState(next))
    throw Error(JSON.stringify([s.month, intent]));
  return next;
}

export function until(s: State, month: number) {
  while (s.month < month || s.pending)
    s = play(s, s.pending ? foundationStep(s) : {
      type: "advance", activity: "work", months: Math.min(12, month - s.month),
    });
  return s;
}

export function bridgeInvite() {
  let s = createGame("周映溪", "wood", 42, "insightful", "female");
  while (s.qi < 120) s = play(s, foundationStep(s));
  for (let i = 0; i < 2; i++) {
    s = play(s, i ? { type: "arenaScout" } : { type: "arenaScout", flag: true });
    s = play(s, { type: "arenaStart" });
    while (s.social.arena.duel)
      s = play(s, { type: "arenaTurn", stance: duelIntent(s)! });
  }
  return until(s, s.month + 17);
}

export function toFoundation(s: State) {
  while (!s.realm) s = play(s, foundationStep(s));
  return s;
}
