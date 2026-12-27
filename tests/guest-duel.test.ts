import { SAVE_VERSION } from "../src/save-version";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { foundationTurn } from "../src/foundation-journey/combat";
import { expectedMove } from "../src/foundation-journey/tactics";
import { battleError } from "../src/foundation-journey/progression";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import { openRival } from "../src/combat/rivals";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";

it("charges blood before impact, cuts the tether and never siphons on a killing hit", () => {
  const s = foundationCombatFixture("rankBlood", "blade", "sword");
  const d = s.foundationJourney.duel!;
  const open = foundationTurn(s, "guard")!;
  expect(open.exchange.note).toContain("燃血 60");
  expect(open.battle.rival!.pools.focus).toBe(1);
  expect(open.battle.enemy).toBe(d.enemy - open.damage);
  Object.assign(d, open.battle, { effect: "guard" });
  expect(expectedMove(s)).toBe("discern");
  expect(foundationBattleCue(s)).toContain("血线");
  const cut = foundationTurn(s, "discern")!,
    hit = foundationTurn(s, "strike")!;
  expect(hit.exchange.intent).toBe(cut.exchange.intent);
  expect(cut.incoming).toBe(0);
  expect(cut.exchange.note).not.toContain("汲回");
  expect(hit.exchange.note).toContain("汲回");
  expect(hit.battle.rival!.pools.focus).toBe(2);
  Object.assign(d, hit.battle, { effect: "strike" });
  const burst = foundationTurn(s, "guard")!;
  expect(burst.battle.rival!.pools).toMatchObject({ uses: 0, focus: 0 });
  d.rival!.pools.focus = 1;
  d.hp = 10;
  expect(foundationTurn(s, "strike")!.exchange.note).toContain("汲回 10。");
  d.enemy = 1;
  const kill = foundationTurn(s, "strike")!;
  expect(kill.exchange.intent).toBe("逆脉汲血");
  expect(kill.outcome).toBe("win");
  expect(kill.exchange.note).not.toMatch(/汲回|燃血/);
});
it("interrupts the master's seal or faces a joint attack, and sends the marten to cover repeated strikes", () => {
  const s = foundationCombatFixture("rankBeast", "blade", "sword");
  const d = s.foundationJourney.duel!;
  const open = foundationTurn(s, "guard")!;
  Object.assign(d, open.battle, { effect: "guard" });
  expect(expectedMove(s)).toBe("discern");
  const cut = foundationTurn(s, "discern")!,
    miss = foundationTurn(s, "guard")!;
  expect(cut.battle.rival!.pools.focus).toBe(0);
  expect(cut.incoming).toBe(0);
  expect(cut.exchange.resultText).toContain("合围已散");
  expect(miss.battle.rival!.pools.focus).toBe(2);
  Object.assign(d, miss.battle, { effect: "guard" });
  expect(expectedMove(s)).toBe("guard");
  const pounce = foundationTurn(s, "strike")!;
  expect(pounce.battle.rival!.pools).toMatchObject({ uses: 0, focus: 0 });
  expect(pounce.incoming).toBeGreaterThan(foundationTurn(s, "guard")!.incoming);
  d.rival!.pools.uses = 0;
  const unassisted = foundationTurn(s, "strike")!;
  expect(unassisted.incoming).toBeLessThan(pounce.incoming);
  expect(unassisted.exchange.note).not.toContain("引风铃");
  d.rival!.history = "ss";
  d.rival!.pools.focus = 0;
  d.effect = "strike";
  expect(foundationTurn(s, "strike")!.exchange.intent).toBe("灵貂回护");
  d.rival!.pools.mana = 0;
  expect(foundationTurn(s, "strike")!.battle.rival!.pools.mana).toBeGreaterThan(0);
});
it("responds to committed habits and does not spend blood while badly wounded", () => {
  const s = foundationCombatFixture("rankBlood", "blade", "sword");
  const d = s.foundationJourney.duel!;
  Object.assign(d, { turn: 3, effect: "guard" });
  d.rival!.history = "gg";
  expect(foundationTurn(s, "guard")!.exchange.intent).toBe("蚀罡血刺");
  expect(foundationTurn(s, "strike")!.incoming).toBe(0);
  d.enemy = Math.floor(d.maxEnemy! * 0.29);
  expect(foundationTurn(s, "guard")!.exchange.intent).toBe("逆脉汲血");
  d.rival!.pools.mana = 0;
  expect(foundationTurn(s, "strike")!.battle.rival!.pools.mana).toBe(4);
  const pet = foundationCombatFixture("rankBeast", "blade", "sword");
  const gather = foundationTurn(pet, "discern", "drawEdge")!;
  Object.assign(pet.foundationJourney.duel!, gather.battle, { effect: "discern" });
  const miss = foundationTurn(pet, "guard")!;
  expect(miss.exchange.intent).toBe("截气哨");
  expect(miss.battle.rival!.pools.playerMana).toBe(5);
  expect(foundationTurn(pet, "discern")!.battle.rival!.pools.playerMana).toBe(6);
});

it("keeps a v160 ranked duel in progress intact", () => {
  const base = contestCheckpoint(false, "blade");
  const s = dispatch(base, {
    type: "foundationJourney",
    action: { kind: "battle", battle: "rank1" },
    id: "old",
  });
  expect(s.foundationJourney.duel?.rival).toBeTruthy();
  const old = migrateSave({ ...beforeCrossing(s), version: 160 });
  expect(foundationTurn(old, "guard")).toEqual(foundationTurn(s, "guard"));
});

it.each(["rankBlood", "rankBeast"] as const)(
  "opens, saves, withdraws and wins %s without changing the ladder",
  (battle) => {
    const base = contestCheckpoint(false, "blade");
    const start = { type: "foundationJourney", action: { kind: "battle", battle }, id: "guest" } as const;
    expect(battleError(base, battle)).toBe("");
    let s = dispatch(base, start);
    expect(s.stones).toBe(base.stones - 40);
    expect(s.age).toBe(base.age + 1);
    expect(battleError({ ...base, realm: 2 }, battle)).toContain("筑基组");
    expect(battleError({ ...base, stones: 0 }, battle)).toContain("灵石");
    expect(validState(s)).toBe(true);
    expect(() => migrateSave({ ...beforeCrossing(s), version: 160 })).toThrow();
    const forged = structuredClone(s);
    delete forged.foundationJourney.duel!.rival;
    expect(validState(forged)).toBe(false);
    const out = dispatch(s, { type: "foundationJourney", action: { kind: "withdraw" }, id: "leave" });
    expect(out.injury).toBe(base.injury);
    expect(out.stones).toBe(s.stones);
    expect(out.age).toBe(s.age);
    const weak = structuredClone(s);
    weak.foundationJourney.duel!.hp = 10;
    const loss = dispatch(weak, {
      type: "foundationJourney",
      action: { kind: "move", move: "strike" },
      id: "lose",
    });
    expect(loss.foundationJourney.duel).toBeNull();
    expect(loss.foundationJourney.board).toEqual(base.foundationJourney.board);
    expect(loss.injury).toBe(base.injury + 2);
    expect(loss.foundationJourney.won).not.toContain(battle);
    expect(out.foundationJourney.board).toEqual(base.foundationJourney.board);
    for (let i = 0; i < 12 && s.foundationJourney.duel; i++) {
      const move = expectedMove(s);
      const cmd = { type: "foundationJourney", action: { kind: "move", move }, id: "guest-" + i } as const;
      const preview = foundationTurn(s, move)!;
      const next = dispatch(s, cmd);
      expect(next).toEqual(dispatch(JSON.parse(JSON.stringify(s)), cmd));
      expect(validState(next)).toBe(true);
      expect(next.age).toBe(s.age);
      if (next.foundationJourney.duel)
        expect(next.foundationJourney.last).toContain(preview.exchange.intent!);
      if (next.foundationJourney.duel)
        expect(next.foundationJourney.duel.rival).toEqual(preview.battle.rival);
      s = next;
    }
    expect(s.foundationJourney.won, s.foundationJourney.last).toContain(battle);
    expect(s.stones).toBe(base.stones + 80);
    expect(s.foundationJourney.cultivation).toBe(base.foundationJourney.cultivation);
    expect(s.foundationJourney.board).toEqual(base.foundationJourney.board);
    expect(battleError(s, battle)).toContain("已胜");
    expect(openRival(160, "殷烬")).toEqual({});
    expect(migrateSave({ ...beforeCrossing(base), version: 160 }).version).toBe(SAVE_VERSION);
  },
);
