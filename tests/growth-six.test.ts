import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";

import { dispatch, validState } from "../src/core";
import { readiness } from "../src/combat/game";
import { turnPreview } from "../src/social";
import { actionReceipt } from "../src/action-feedback";
import { automaticPause, preparationValues } from "../src/cultivation-feedback";

import { arenaFixture, growthBalance } from "../tools/growth-balance";

it("foundation grants immediate combat power without changing save structure", () => {
  const s = createGame("成长", "wood");
  const before = structuredClone(s),
    after = { ...s, realm: 1 as const, qi: 0 };
  expect(readiness(after).damage / 10 - readiness(before).damage).toBe(2);
  expect(readiness(after).armor / 10 - readiness(before).armor).toBe(2);
  expect(readiness(after).hp).toBe(readiness(before).hp * 10);
  expect(
    actionReceipt(before, after, { type: "break", pill: false })?.notes.join(),
  ).toContain("筑基护体");
  expect(s).toEqual(before);
});

it("sword's finishing initiative is conditional, seeded, previewed and idempotent", () => {
  for (const seed of [1, 42, 9087]) {
    const s = arenaFixture("blade", seed);
    const preview = turnPreview(s, "break")!;
    const weak = structuredClone(s);
    weak.social.arena.duel!.hp = 1;
    weak.social.arena.duel!.enemyHp = preview.damage;
    expect(validState(weak)).toBe(true);
    expect(turnPreview(weak, "break")!.incomingMax).toBe(0);
    const command = {
      id: "finish",
      type: "arenaTurn",
      stance: "break",
    } as const;
    const won = dispatch(weak, command);
    expect(won.social.arena.wins).toBe(3);
    expect(won.injury).toBe(0);
    expect(won.social.arena.last).toContain("未及反击");
    expect(dispatch(weak, command)).toEqual(won);
    expect(dispatch(won, command)).toBe(won);
    expect(weak.social.arena.duel!.hp).toBe(1);
    const tough = structuredClone(weak);
    tough.social.arena.duel!.enemyHp = preview.damage + 3;
    expect(turnPreview(tough, "break")!.incomingMin).toBeGreaterThan(0);
    expect(dispatch(tough, command).social.arena.losses).toBe(1);
    const breath = arenaFixture("breath", seed);
    breath.social.arena.duel!.hp = 1;
    breath.social.arena.duel!.enemyHp = 1;
    expect(dispatch(breath, command).social.arena.losses).toBe(1);
  }
});

it("compares 432 equal-loadout cases, retaining style advantages and costs", () => {
  const rows = growthBalance();
  expect(rows).toHaveLength(432);
  expect(rows.filter((r) => r.tier === "normal").every((r) => r.wins > 0)).toBe(
    true,
  );
  for (const main of ["blade", "breath", "spring"] as const)
    for (const move of ["break", "endure", "discern"] as const)
      expect(
        rows
          .filter((r) => r.main === main)
          .every((r) => r.constantWins.includes(move)),
      ).toBe(false);
  const sample = (
    main: string,
    seed: number,
    gear: string,
    support: string,
    opponent = 2,
  ) =>
    rows.find(
      (r) =>
        r.main === main &&
        r.seed === seed &&
        r.gear === gear &&
        r.support === support &&
        r.tier === "normal" &&
        r.opponent === opponent,
    )!.fastest!;
  expect(sample("blade", 42, "sword", "herb").moves.at(-1)).toBe("break");
  expect(sample("breath", 42, "sword", "herb").moves.at(-1)).toBe("endure");
  expect(sample("breath", 1, "sword", "lantern").moves.length).toBeLessThan(
    sample("blade", 1, "sword", "lantern").moves.length,
  );
  expect(sample("blade", 1, "sword", "herb", 0).hp).toBeGreaterThan(
    sample("breath", 1, "sword", "herb", 0).hp,
  );
  expect(sample("spring", 9087, "vial", "herb").hp).toBeGreaterThan(
    sample("blade", 9087, "vial", "herb").hp,
  );
  expect(sample("spring", 9087, "vial", "herb").herbs).toBeGreaterThan(0);
});

it("explains automatic stops without blocking other work at full qi", () => {
  const s = createGame("暂停", "wood");
  expect(automaticPause(s, "work", false)).toBeNull();
  const full = { ...s, qi: 360 };
  expect(automaticPause(full, "cultivate", false, s)?.target).toBe("break");
  expect(automaticPause(full, "work", false, full)).toBeNull();
  expect(automaticPause(s, "work", true)?.text).toContain("安排已完成");
  const queued = structuredClone(s);
  queued.journey.queue = [{ action: "refine", remaining: 1 }];
  queued.herbs = 0;
  queued.crafted = 1;
  expect(automaticPause(queued, "work", true)?.text).toContain("缺少玉髓芝");
  const event = dispatch(s, {
    id: "event",
    type: "advance",
    activity: "work",
    months: 3,
  });
  expect(automaticPause(event, "work", false)?.target).toBe("story");
  expect(automaticPause({ ...s, injury: 0 }, "rest", false)?.text).toContain(
    "无伤势",
  );
});

it("uses capped actual breakthrough differences, resource eligibility and no mutations", () => {
  const s = arenaFixture("blade");
  s.realm = 0;
  s.qi = 360;
  s.foundation = 23;
  s.mastery = 12;
  s.story.trust = 4;
  s.pills = 1;
  const snapshot = structuredClone(s);
  expect(preparationValues(s, true).map((r) => r.gain)).toEqual([0, 0, 0]);
  expect(preparationValues(s, true)[2]!.unavailable).toContain("已计入");
  expect(preparationValues(s, false)[2]!.gain).toBe(6);
  expect(preparationValues(s, false)[1]!.gain).toBe(1);
  expect(s).toEqual(snapshot);
  s.foundation = 0;
  s.mastery = 0;
  s.injury = 2;
  s.story.luchi = "companion";
  expect(preparationValues(s, false)[0]!.gain).toBe(5);
});
