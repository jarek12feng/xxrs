import { journeySound } from "../src/journey-sound";
import { offerAt } from "../src/turning-point/encounter";
import { findCombatRoute } from "../tools/foundation-tactics-audit";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State } from "../src/core";
import { pactQuote, type PactAction } from "../src/secret-pact/rules";
import { pactView } from "../src/secret-pact/view";
import { foundationStep } from "../tools/foundation-playthrough";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { finishPactTrial } from "../tools/foundation-pact-policy";

function arrive(rope: boolean, route: "medicine" | "sect" | "wander") {
  const p = journeyPlayer(createGame("听潮", "sword", 42, "perceptive", "male"));
  if (rope) {
    for (const action of ["entry:unload", "entry:steady", "origin:kin"] as const) p.send({ type: "qiJourney", action });
    for (const action of ["inspect", "packAtFerry", "depart", "depart"] as const) p.send({ type: "adventure", action });
    p.send({ type: "qiJourney", action: "entry:splitCone" });
    for (const action of ["findPass", "rescueByClue", "return"] as const) p.send({ type: "adventure", action });
  }
  for (let i = 0; !p.state.journey.settled && i < 500; i++) {
    if (rope && offerAt(p.state, "cutPin")) {
      p.send({ type: "qiJourney", action: "cutPin" });
      continue;
    }
    const step = foundationStep(p.state, true, route);
    const before = p.state;
    if (p.send(step) === before) throw Error(JSON.stringify(step));
  }
  expect(p.state.realm).toBe(1);
  for (const action of [
    "thanks",
    "market",
    "talk",
    "accept",
    "verify",
    "invite",
    "pass",
    "inspect",
    "camp",
    "friend",
    "pass",
    "challenge",
    "lookout",
    "survey",
  ] as const) {
    const before = p.state;
    if (p.send({ type: "road", action }) === before) throw Error(action + JSON.stringify(before.adventure.road));
  }
  p.act({ kind: "meetHeroine", method: "insight" });
  p.act({ kind: "travel", destination: "ferry" });
  p.send({ type: "secretPact", action: "promise" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "blade" });
  p.fight("application");
  p.cultivate(200);
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.act({ kind: "travel", destination: "frontier" });
  for (let i = 0; i < 12 && p.state.stones < 600; i++) p.send({ type: "advance", activity: "work", months: 12 });
  if (p.state.growth.training.blade < 2) p.send({ type: "trainTechnique", technique: "blade" });
  p.act({ kind: "routePrepare", route: "frontier", method: "service" });
  p.act({ kind: "routeChoose", route: "frontier", choice: "careful" });
  p.fight("frontier");
  p.send({ type: "wayfaring", action: { kind: "visit", site: "zhaoxuan" } });
  expect(p.state.secretPact.site).toBe("zhaoxuan");
  return p.state;
}

function act(s: State, action: PactAction) {
  const cmd = { type: "secretPact", action, id: "pact-art-" + s.seen.length + action } as const;
  const next = dispatch(s, cmd);
  expect(validState(next)).toBe(true);
  expect(dispatch(migrateSave(JSON.parse(JSON.stringify(s))), cmd)).toEqual(next);
  return next;
}

it("山祠救人时的归绳与断枝暗劲能分别用于照玄入府和出府", () => {
  const gate = arrive(true, "medicine");
  const light = act(gate, "enterLight");
  expect(pactView(light).actions.find((a) => a.action === "windLine")?.detail).toContain("山祠");
  expect(act(light, "exposeGate")).toBe(light);
  const tied = act(light, "windLine");
  expect(journeySound(light, tied, { type: "secretPact", action: "windLine" })).toBe("guard");
  expect(tied.herbs).toBe(gate.herbs);
  expect(tied.secretPact.preparation).toBe("anchor");
  expect(tied.secretPact.hazard).toEqual({ hp: 70, turn: 1, progress: 1 });
  expect(act(tied, "windLine")).toBe(tied);
  const retried = act(act(tied, "withdrawFlow"), "retryFlow");
  expect(pactView(retried).next).not.toContain("药屑");
  expect(act(retried, "windLine")).toBe(retried);
  expect(act(retried, "readFlow").secretPact.hazard?.progress).toBe(2);
  const inside = act(tied, "exposeGate");
  expect(journeySound(tied, inside, { type: "secretPact", action: "exposeGate" })).toBe("victory");
  expect(inside.secretPact.trial).toBe("division");
  expect(inside.secretPact.manual).toBe(false);
  const paid = act(inside, "yield");
  const out = act(paid, "exposeGate");
  expect(out.secretPact.trial).toBe("complete");
  expect(out.secretPact.outcome).toBe("yield");
  expect(out.stones).toBe(paid.stones);
  expect(out.month).toBe(light.month);
  expect(out.seed).toBe(light.seed);
  expect(act(out, "exposeGate")).toBe(out);
  const fled = act(act(act(inside, "seize"), "leave"), "exposeGate");
  expect(fled.secretPact).toMatchObject({
    trial: "complete", outcome: "retreated", aggressor: "player", pursuit: "pending", manual: false,
  });
  expect(fled.secretPact.savedYe).toBeUndefined();
  expect(inside.qiJourney.vaultFind).toBe("cutPin");
  const fight = (position: State) => {
    const player = journeyPlayer(act(position, "insist"));
    player.act({ kind: "battle", battle: "pactRival" });
    player.act({ kind: "move", move: "guard" });
    return player;
  };
  const bare = fight(act(act(light, "guardFlow"), "exposeGate"));
  expect(offerAt(bare.state, "splitFlow")).toBeUndefined();
  const armed = fight(inside);
  expect(offerAt(armed.state, "splitFlow")?.source).toContain("截流手");
  armed.act({ kind: "pactChoice", choice: "splitFlow" });
  for (const move of findCombatRoute(migrateSave(armed.state))!.moves) armed.act({ kind: "move", move });
  expect(armed.state.secretPact).toMatchObject({ trial: "complete", manual: true, savedYe: true });
  const regular = journeyPlayer(gate);
  finishPactTrial(regular);
  expect(regular.state.secretPact).toMatchObject({ trial: "complete", outcome: "yield", preparation: "light" });
});

it("没有用归绳救人，凭炼气探索实绩分别解锁", () => {
  const light = act(arrive(false, "wander"), "enterLight");
  expect(pactQuote(light, "windLine").error).toBeTruthy();
  expect(act(light, "windLine")).toBe(light);
  const first = act(light, "guardFlow");
  expect(pactView(first).actions.find((a) => a.action === "exposeGate")?.detail).toContain("古阵");
  expect(act(first, "exposeGate").secretPact.trial).toBe("division");
  const escort = act(arrive(false, "sect"), "enterLight");
  expect(pactView(escort).actions.find((a) => a.action === "windLine")?.detail).toContain("护送");
  expect(act(escort, "windLine").secretPact.preparation).toBe("anchor");
});
