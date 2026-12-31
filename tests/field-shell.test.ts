import { fightingThunder } from "./realm-fixtures";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { hasThunderShell, startThunder, thunderRound } from "../src/nascent-soul/thunder";
const thunder = fightingThunder();

function onBrink() {
  const s = migrateSave(thunder);
  s.fieldPractice = {
    golden: { form: "spring", opened: 2000, progress: 3, prepared: 2003, started: 2051, choice: "seek" },
  };
  s.nascentSoul.thunder.battle!.hp = 1;
  return s;
}

const strike = { id: "shell", type: "nascentSoul", action: { kind: "thunderMove", move: "strike" } } as const;

it("试雷、非致命雷击和活根应印均保留避雷蜕", () => {
  const s = onBrink();
  s.nascentSoul.sealArt = "spring";
  const guarded = dispatch(s, { ...strike, action: { kind: "thunderMove", move: "guard" } });
  expect(guarded.nascentSoul.thunder.battle?.rootSpent).toBe(true);
  expect(hasThunderShell(guarded)).toBe(true);
  const hit = dispatch(guarded, { ...strike, id: "hit" });
  expect(hit.nascentSoul.thunder.last!.incoming).toBeGreaterThan(0);
  expect(hasThunderShell(hit)).toBe(true);
  startThunder(s, "practice");
  s.nascentSoul.thunder.battle!.hp = 1;
  const lost = dispatch(s, strike);
  expect(lost.nascentSoul.thunder.last?.outcome).toBe("loss");
  expect(hasThunderShell(lost)).toBe(true);
});

it("碎蜕保命仍须支付主动招式消耗，末合未破雷仍退关", () => {
  const s = onBrink();
  s.nascentSoul.thunder.battle!.turn = 11;
  const p = thunderRound(s, "guard", true, "vialStream")!;
  expect(p.exchange.shell).toBe(true);
  const n = dispatch(s, { ...strike, action: { kind: "thunderMove", move: "guard", art: "vialStream" } });
  expect(n.herbs).toBe(s.herbs - 1);
  expect(n.status).toBe("alive");
  expect(n.nascentSoul.thunder.last?.outcome).toBe("loss");
  expect(n.nascentSoul.last).toContain("避雷蜕");
  expect(hasThunderShell(n)).toBe(false);
});

it("最后一重同归于尽时，避雷蜕能保住元婴并留下碎蜕记录", () => {
  const s = onBrink();
  const b = s.nascentSoul.thunder.battle!;
  b.wave = 2;
  b.seam = "split";
  b.enemy = 1;
  const n = dispatch(s, strike);
  expect([n.realm, n.status]).toEqual([3, "alive"]);
  expect(n.nascentSoul.last).toContain("避雷蜕");
  expect(n.fieldPractice?.golden?.spent).toBe(true);
  expect(validState(n)).toBe(true);
});

function withLineage(form: "spring" | "blade" | "breath") {
  const s = onBrink();
  const formedAt = s.goldenCore.formedAt!;
  s.daoLineage = { form, temperedAt: formedAt - 6, formedAt };
  if (!s.journey.known.includes(form)) s.journey.known.push(form);
  s.growth.training[form] = 2;
  s.journey.main = form;
  if (form === "blade") s.mastery = 6;
  return s;
}

it("混元金丹在末合移雷保住进度，不退回灵草或已用活根，不会不断重来", () => {
  const s = withLineage("breath");
  s.nascentSoul.sealArt = "spring";
  const b = s.nascentSoul.thunder.battle!;
  b.turn = 11;
  b.rootSpent = true;
  const cmd = { ...strike, action: { kind: "thunderMove", move: "guard", art: "vialStream" } } as const;
  const p = thunderRound(s, "guard", true, "vialStream")!;
  expect(p).toMatchObject({ outcome: "ongoing", battle: { turn: 0 }, herbs: 1 });
  const n = dispatch(s, cmd);
  expect(n.herbs).toBe(s.herbs - 1);
  expect(n.nascentSoul.thunder.battle).toMatchObject({ turn: 0, rootSpent: true });
  const retry = migrateSave(JSON.parse(JSON.stringify(n)));
  retry.nascentSoul.thunder.battle!.hp = 1;
  expect(dispatch(retry, { ...strike, id: "second" }).status).toBe("dead");
});

it("改修其他功法后避雷蜕按原法保命，恢复气势不清整重劫雷", () => {
  const s = withLineage("blade");
  s.journey.main = "spring";
  const b = s.nascentSoul.thunder.battle!;
  const n = dispatch(s, strike);
  expect(n.nascentSoul.thunder.battle).toMatchObject({ wave: 0, turn: 1, hp: b.maxHp, maxHp: b.maxHp });
  expect(validState(n)).toBe(true);
});
