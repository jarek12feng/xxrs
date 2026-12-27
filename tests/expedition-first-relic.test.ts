import { withoutShadows } from "./legacy-world";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Path } from "../src/core";
import { exchangePreview, expeditionTell } from "../src/expedition/combat";
import { expeditionError } from "../src/expedition/rules";
import { expeditionSession } from "../tools/expedition-simulation";

function afterEscort(path: Path) {
  const route = expeditionSession(42, path);
  route.send({ type: "expedition", action: "accept" });
  route.send({ type: "expedition", action: "enter" });
  route.fight();
  expect(route.state.realm).toBe(0);
  expect(route.state.expedition.cleared).toBe(1);
  expect(route.state.journey.learning.relic).toBe(true);
  expect(route.state.journey.equipped).toBeNull();
  return route;
}

it.each([
  ["sword", "sword", "severCurrent", "sever", "主纹断在第二阶", 0],
  ["wood", "vial", "returnCurrent", "return", "药签被回水托到石边", 1],
] as const)("首胜所得确实改变炼气古阵的走法 %s", (path, relic, action, approach, result, herbs) => {
  const route = afterEscort(path);
  expect(expeditionError(route.state, action)).toContain("装配");
  expect(dispatch(route.state, { type: "expedition", action, id: "without-relic" })).toBe(route.state);
  const start = route.send({ type: "equipRelic", relic });
  expect(expeditionError(start, action)).toBe("");
  const command = { type: "expedition", action, id: "used-first-relic" } as const;
  const resolved = dispatch(start, command);
  expect(resolved.expedition).toMatchObject({ cleared: 2, arrayApproach: approach });
  expect(resolved.expedition.last).toContain(result);
  expect(resolved).toMatchObject({ month: start.month + 1, herbs: start.herbs - herbs + 2, stones: start.stones - 2 + 6, seed: start.seed });
  expect(dispatch(resolved, command)).toBe(resolved);
  expect(dispatch(resolved, { ...command, id: "repeat-array" })).toBe(resolved);
  expect(migrateSave(JSON.parse(JSON.stringify(resolved)))).toEqual(resolved);
  expect(() => migrateSave({ ...withoutShadows(resolved), version: 90 })).toThrow(/旧存档损坏/);
  expect(validState({ ...start, expedition: { ...start.expedition, arrayApproach: approach } })).toBe(false);
  expect(validState({ ...resolved, expedition: { ...resolved.expedition, arrayApproach: "unknown" } })).toBe(false);
  expect(validState({ ...resolved, expedition: { ...resolved.expedition, arrayApproach: [approach] } })).toBe(false);
});

it("无装配仍可手工取签，缺草或寿尽不凭空生成器物成果", () => {
  const route = afterEscort("wood");
  const equipped = route.send({ type: "equipRelic", relic: "vial" });
  const noHerbs = { ...equipped, herbs: 0 };
  const routeUsingVial = { type: "expedition", action: "returnCurrent", id: "low-supplies" } as const;
  expect(expeditionError(noHerbs, "returnCurrent")).toContain("需灵草 1");
  expect(dispatch(noHerbs, routeUsingVial)).toBe(noHerbs);
  const dying = { ...equipped, age: equipped.limit - 1 };
  const stopped = dispatch(dying, routeUsingVial);
  expect(stopped.status).toBe("dead");
  expect(stopped.herbs).toBe(dying.herbs);
  expect(stopped.stones).toBe(dying.stones);
  expect(stopped.expedition.arrayApproach).toBeUndefined();
  while (route.state.herbs < 4) route.send({ type: "supplies" });
  const manual = dispatch(route.state, { type: "expedition", action: "healArray", id: "manual" });
  expect(manual.expedition.cleared).toBe(2);
  expect(manual.expedition.arrayApproach).toBeUndefined();
  expect(migrateSave({ ...withoutShadows(manual), version: 90 })).toEqual(withoutShadows(manual));
});

it.each([
  ["sword", "sword", "severCurrent", "swordRush", "strike", "断纹", "挑开木魈双镰"],
  ["wood", "vial", "returnCurrent", "vialStream", "guard", "浅槽", "撞进木魈左膝"],
] as const)("断纹或浅槽能在日后的筑基双镰实际兑现 %s", (path, relic, action, art, move, clue, result) => {
  const route = afterEscort(path);
  route.send({ type: "equipRelic", relic });
  route.send({ type: "expedition", action });
  route.prepare();
  expect(route.state.realm).toBe(1);
  route.send({ type: "expedition", action: "enter" });
  route.send({ type: "expedition", action: "discern" });
  expect(route.state.expedition.duel?.turn).toBe(1);
  const active = migrateSave(JSON.parse(JSON.stringify(route.state)));
  expect(expeditionTell(active)).toContain(clue);
  const noHistory = { ...active, expedition: { ...active.expedition } };
  delete noHistory.expedition.arrayApproach;
  const ordinaryArt = exchangePreview(noHistory, move, art)!;
  const newArt = exchangePreview(active, move, art)!;
  expect(newArt.damage).toBeGreaterThan(ordinaryArt.damage);
  if (relic === "sword") {
    expect(newArt.correct).toBe(true);
    expect(newArt.incoming).toBe(0);
  } else expect(newArt.herbs).toBe(1);
  const next = dispatch(active, { type: "expedition", action: move, art, id: "follow-up" });
  expect(next.expedition.last).toContain(result);
  expect(expeditionTell(next)).not.toContain(clue);
});
