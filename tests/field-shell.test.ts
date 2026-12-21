import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { hasThunderShell, startThunder, thunderRound } from "../src/nascent-soul/thunder";
import { nascentInteractions } from "../src/nascent-soul/view";
import thunder from "../docs/promotion-save-play-20261116/thunder-start.json";

function onBrink() {
  const s = migrateSave(thunder);
  s.fieldPractice = {
    golden: { form: "spring", opened: 2000, progress: 3, prepared: 2003, started: 2051, choice: "seek" },
  };
  s.nascentSoul.thunder.battle!.hp = 1;
  return s;
}

const strike = { id: "shell", type: "nascentSoul", action: { kind: "thunderMove", move: "strike" } } as const;

it("避雷蜕的报价不消耗机缘，真雷临身才碎蜕，读档后无法再挡", () => {
  const s = onBrink();
  const b = s.nascentSoul.thunder.battle!;
  const plain = structuredClone(s);
  delete plain.fieldPractice;
  expect(dispatch(plain, strike).status).toBe("dead");
  const p = thunderRound(s, "strike")!;
  const row = nascentInteractions(s).find(r =>
    r.action.kind === "thunderMove" && !r.action.art && r.action.move === "strike");
  expect(row?.label).toContain("碎蜕");
  expect(row?.forecast).toEqual(p);
  expect(row?.warning).toBe("");
  expect(p).toMatchObject({ incoming: 0, healing: b.maxHp - 1, herbs: 0 });
  const n = dispatch(s, strike);
  expect(hasThunderShell(s)).toBe(true);
  expect(hasThunderShell(n)).toBe(false);
  expect(n).toEqual(dispatch(s, strike));
  expect(dispatch(n, strike)).toBe(n);
  expect(n.nascentSoul.thunder.battle!.hp).toBe(b.maxHp);
  expect(n.nascentSoul.last).toContain("避雷蜕");
  expect([n.month, n.seed]).toEqual([s.month, s.seed]);
  expect(validState(n)).toBe(true);
  const retry = migrateSave(JSON.parse(JSON.stringify(n)));
  retry.nascentSoul.thunder.battle!.hp = 1;
  expect(dispatch(retry, { ...strike, id: "again" }).status).toBe("dead");
});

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
  b.enemy = 1;
  const n = dispatch(s, strike);
  expect([n.realm, n.status]).toEqual([3, "alive"]);
  expect(n.nascentSoul.last).toContain("避雷蜕");
  expect(n.fieldPractice?.golden?.spent).toBe(true);
  expect(validState(n)).toBe(true);
});
