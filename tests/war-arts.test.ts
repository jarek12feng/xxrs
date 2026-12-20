import { withoutOriginRoad } from "./legacy-world";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { combatArts, type CombatArt, type Move } from "../src/combat";
import { gameArts } from "../src/combat/game";
import { moves, warArtContext, warRound } from "../src/nascent-journey/war/bout";
import type { NascentJourneyAction } from "../src/nascent-journey/rules";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

function act(s: State, action: NascentJourneyAction) {
  return dispatch(s, { type: "nascentJourney", action, id: "war-art-" + s.seen.at(-1) });
}
function battle(place: "furnace" | "valley" | "siege") {
  let s = migrateSave(lamp);
  s.herbs = 8;
  s.qiJourney.traces = ["wakeShard", "seedShell", "splitCone"];
  const route: NascentJourneyAction["kind"][] = ["returnHome", "visitFerry", "hearCouncil", "league"];
  if (place === "siege")
    route.push(
      "flyFurnace",
      "takeSite",
      "returnFerry",
      "flyValley",
      "takeSite",
      "returnFerry",
      "visitGate",
      "takeSite",
      "fightSiege",
    );
  else route.push(place === "valley" ? "flyValley" : "flyFurnace", "raidSite");
  for (const kind of route) {
    const next = act(s, { kind });
    expect(next, kind).not.toBe(s);
    s = next;
  }
  return s;
}
it.each([
  ["blade", "sword", "furnace", ["discern"], "swordRush", "孤锋", 0],
  ["blade", "vial", "siege", ["strike", "guard"], "swordRush", "回澜剑", 0],
  ["spring", "sword", "furnace", ["strike"], "springBind", "棘刃", 1],
  ["spring", "vial", "siege", ["discern"], "vialStream", "枯荣", 1],
  ["breath", "sword", "furnace", ["guard"], "qiWave", "分雨斩", 0],
  ["breath", "vial", "valley", ["discern", "guard"], "qiWave", "纳川", 0],
] as const)("%s 配 %s 在 %s 实际结算联动", (main, tool, place, setup, art, name, cost) => {
  let s = battle(place);
  s.journey.main = main;
  if (!s.journey.known.includes(main)) s.journey.known.push(main);
  s.journey.equipped = tool;
  s.journey.relics[tool] = 1;
  for (const move of setup) s = act(s, { kind: moves[move] });
  expect(validState(s)).toBe(true);
  const resumed = migrateSave(JSON.parse(JSON.stringify(s)));
  const option = gameArts(warArtContext(resumed)).find((a) => a.id === art)!;
  expect(option.name).toContain(name);
  expect(option.error).toBe("");
  const move = combatArts[art].move;
  const preview = warRound(s, move, undefined, art)!;
  const choice = { kind: moves[move], art };
  const next = act(resumed, choice);
  expect(next).toEqual(act(s, choice));
  expect(next.nascentJourney.note).toContain(name);
  expect(next.nascentJourney.war?.fight?.battle).toEqual(preview.battle);
  expect(next.herbs).toBe(s.herbs - cost);
  expect([next.seed, next.month]).toEqual([s.seed, s.month]);
  expect(validState(next)).toBe(true);
});
it("拒绝伪造招式和前置，旧档不猜上一式，基础守势不耗草", () => {
  const s = battle("furnace");
  for (const [kind, art] of [
    ["warGuard", "swordRush"],
    ["warRead", "qiWave"],
    ["warRetreat", "swordRush"],
    ["warGuard", "bogus"],
  ] as const) {
    expect(act(s, { kind, art: art as CombatArt })).toBe(s);
  }
  const empty = { ...s, herbs: 0 };
  expect(act(empty, { kind: "warGuard", art: "vialStream" })).toBe(empty);
  const now = act(s, { kind: "warGuard" });
  expect(now.herbs).toBe(s.herbs);
  expect(now.nascentJourney.war?.fight?.previous).toBe("guard");
  expect(act(now, { kind: "warGuard", art: "vialStream" })).toBe(now);
  expect(() => migrateSave({ ...withoutOriginRoad(now), version: 117 })).toThrow();
  const old = structuredClone(now);
  delete old.nascentJourney.war!.fight!.previous;
  expect(warArtContext(migrateSave({ ...withoutOriginRoad(old), version: 117 }))?.previous).toBe("none");
  old.nascentJourney.war!.fight!.previous = "bogus" as Move;
  expect(validState(old)).toBe(false);
  s.nascentJourney.war!.fight!.previous = "discern";
  expect(validState(s)).toBe(false);
});
