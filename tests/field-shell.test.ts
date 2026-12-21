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

it.each([
  ["spring", "重塑道体"],
  ["blade", "借雷斩劫"],
  ["breath", "移雷回溯"],
] as const)("%s 丹纹和主修相合，首次致命雷击按丹纹结算且预测与存档相符", (form, name) => {
  const s = withLineage(form);
  const b = s.nascentSoul.thunder.battle!;
  b.turn = 2;
  expect(validState(s)).toBe(true);
  const row = nascentInteractions(s).find(r =>
    r.action.kind === "thunderMove" && !r.action.art && r.action.move === "strike")!;
  const p = thunderRound(s, "strike")!;
  expect(row.label).toContain(name);
  expect(row.hint).toContain("避雷蜕");
  expect(row.forecast).toEqual(p);
  expect(p.exchange.shell).toBe(true);
  expect(hasThunderShell(s)).toBe(true);

  const n = dispatch(s, strike);
  expect(n).toEqual(dispatch(s, strike));
  expect(n.fieldPractice?.golden?.spent).toBe(true);
  expect([n.month,n.seed,n.status]).toEqual([s.month,s.seed,"alive"]);
  const after = n.nascentSoul.thunder.battle!;
  expect(after.hp).toBe(p.battle.hp);
  expect(n.nascentSoul.last).toContain("避雷蜕");
  if (form === "spring") {
    expect(after).toMatchObject({ maxHp: b.maxHp * 1.5, hp: b.maxHp * 1.5, turn: 3 });
  } else if (form === "blade") {
    expect(p.damage).toBe(b.enemy);
    expect(p.outcome).toBe("win");
    expect(after).toMatchObject({ wave: 1, turn: 0, hp: b.maxHp / 2 });
  } else {
    expect(after).toMatchObject({ wave: 0, turn: 0, hp: 10000, enemy: b.enemy - p.damage });
    expect(after.enemy).toBeLessThan(b.enemy);
  }
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
});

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
