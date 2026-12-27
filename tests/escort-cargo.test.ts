import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { actionSound } from "../src/action-sound";
import { exchangePreview } from "../src/expedition/combat";
import { roadsideCargo } from "../src/expedition/cargo";
import { expeditionSession } from "../tools/expedition-simulation";

function start() {
  const p = expeditionSession(42, "sword");
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  return p.state;
}

it("settles the tail from the actual equipped weapon, with matching forecast, sound and handoff", () => {
  const base = start();
  for (const [move, art, equip, outcome, cue] of [
    ["guard", undefined, false, "guarded", "guard"],
    ["strike", "swordRush", false, "scattered", "basket-spill"],
    ["strike", "swordRush", true, "pursued", "sword-parry"],
  ] as const) {
    const s = structuredClone(base);
    s.journey.main = "blade";
    s.journey.relics.sword = 1;
    s.journey.equipped = equip ? "sword" : null;
    const cmd = { type: "expedition", action: move, art } satisfies Intent;
    const forecast = exchangePreview(s, move, art)!;
    let next = dispatch(s, { ...cmd, id: "tail" });
    expect(actionSound(s, next, cmd)).toBe(cue);
    expect(next.expedition.cargo).toBe(outcome);
    expect(forecast.incoming === 0).toBe(equip);
    expect(next.expedition.duel!.hp).toBe(s.expedition.duel!.hp - forecast.incoming);
    expect(migrateSave(next)).toEqual(next);
    expect(dispatch(next, { ...cmd, id: "tail" })).toEqual(next);
    const left = next.stones;
    while (next.expedition.duel) {
      const turn = next.expedition.duel.turn;
      next = dispatch(next, { type: "expedition", action: (["guard","strike","discern"] as const)[turn % 3]!, id: "follow-" + turn });
    }
    expect(next.expedition.cleared).toBe(1);
    expect(next.stones).toBeGreaterThanOrEqual(left + 4);
    expect(next.expedition.last).toContain(outcome === "scattered" ? "两小包" : "满篓");
    expect(roadsideCargo(next.expedition).speech).toContain(outcome === "scattered" ? "药童都接住了" : "已经交给药童");
    expect(roadsideCargo({ ...next.expedition, cargo: undefined }).speech).not.toContain("满篓");
    expect(validState(next)).toBe(true);
  }
});

it("keeps a v69 battle on its old rules and clears an abandoned cart before retry", () => {
  const s = start();
  const old = { ...structuredClone(s), version: 69 };
  delete old.expedition.cargo;
  delete old.expedition.duel!.rival;
  const legacy = migrateSave(old);
  expect(dispatch(legacy, { type: "expedition", action: "guard", id: "legacy" }).expedition.cargo).toBeUndefined();
  const fled = dispatch(s, { type: "expedition", action: "withdraw", id: "leave" });
  expect(fled.expedition.cargo).toBeUndefined();
  expect(validState(fled)).toBe(true);
  expect(dispatch(fled, { type: "expedition", action: "enter", id: "retry" }).expedition.cargo).toBe("tied");
  expect(validState({ ...s, expedition: { ...s.expedition, cargo: "scattered" } })).toBe(false);
});
