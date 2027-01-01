import { openRival, startRealmBattle, type Move } from "../combat";
import { readiness } from "../combat/game";
import { nascentThresholds } from "../nascent-journey/growth";
import type { State } from "../world";
import { combat } from "./combat";
import type { Footage } from "./court-record";
import { page } from "./page";

// Resolve the recorded opening against the present build. Neither the
// simulated duel nor a reference to its commands ever escapes this page.
export function courtBattle(s: State, f: Footage) {
  const { source, roll, name, hp, realm, stage } = f;
  const copy = { ...s, high: { ...s.high! } };
  // A nascent cultivator deflects every golden-core strike automatically.
  // Hold back to the opponent's rank; do not scale any hit, cost or ward.
  if (copy.high.scene === "oldCourt") {
    copy.realm = realm;
    if (realm === 2) copy.conclave = { ...s.conclave, stage: Math.min(stage, s.conclave.stage) as State["conclave"]["stage"] };
    else if (stage < 3) copy.high.power = Math.min(copy.high.power, nascentThresholds[stage]! - 1);
  }
  copy.high.duel = {
    ...startRealmBattle(copy, readiness(copy).hp, hp, realm),
    ...openRival(s.version, name),
    source, roll, name, cadence: "", flow: "open", effect: "",
  };
  return copy;
}

export function courtPage(s: State, f: Footage) {
  const { source, name, hp, attack, realm, stage } = f;
  const p = page(s);
  p.add(source, "", "", () => {}).foe = { name, hp, attack, realm, stage, kind: "human", finish: () => {} };
  return p;
}

export function receiveStroke(s: State, f: Footage, move: Move) {
  return combat(courtPage(courtBattle(s, f), f), move);
}

export function responseMove(action?: string): Move {
  return action === "duelParry" ? "guard" : action === "duelStrike" ? "strike" : "discern";
}

export function courtPosition(s: State) {
  const path = s.high?.homeward?.path ?? [];
  const picked = (id: string) => path.some(item => item.startsWith(id + ":"));
  const at = path.at(-1)?.split(":")[1] ?? "start";
  const f = picked("duelForgetNorth") || (picked("duelGold") && !picked("duelForgetGold"))
    ? s.high?.court?.gold : s.high?.court?.north;
  const turn = Number(/^(?:watch|other)(\d+)$/.exec(at)?.[1] ?? 0);
  return {
    at, f, turn, move: responseMove(path.at(-1)?.split(":")[0]), picked, present: page(s).he,
    reverse: (picked("duelAcross") || picked("duelRim")) !== picked("duelSwitch"),
  };
}
