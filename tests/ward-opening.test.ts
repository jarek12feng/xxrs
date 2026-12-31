import { expect, it } from "vitest";
import {
  secretBeat,
  trialBeat,
  returningWave,
  settleWave,
} from "../src/combat";
import { wardOpening } from "../src/combat/ward-opening";

it("只有按征兆蓄势才可截阵，左右两处随本合变，收势后不再可用", () => {
  for (const [realm, key] of [
    [0, "idol"],
    [0, "lord"],
    [1, "trial"],
    [1, "pulse"],
    [2, "bell"],
    [2, "seals"],
  ] as const) {
    const beat = (turn: number) =>
      secretBeat(realm, key, turn) ?? trialBeat(key, turn);
    const { prepare, answer } = beat(1)!;
    expect(wardOpening(beat(0), prepare, 12, "blade")).toEqual([]);
    expect(wardOpening(beat(1), answer, 12, "blade")).toEqual([]);
    expect(wardOpening(beat(2), answer, 12, "blade")).toEqual([]);
    const branches = wardOpening(beat(1), prepare, 12, "blade");
    const reversed = wardOpening(beat(1), prepare, 72, "blade");
    expect(branches.map((a) => a.id)).toEqual(["wardLeft", "wardRight"]);
    expect(branches.map((a) => a.move)).toEqual([answer, answer]);
    expect(branches.map((a) => a.missed)).toEqual([false, true]);
    expect(reversed.map((a) => a.missed)).toEqual([true, false]);
    expect(branches[0]!.hint).toContain("误");
    expect(branches[0]!.text).not.toEqual(reversed[0]!.text);
  }
});
it("追剑抢攻有反震，归元卸劲，长春须扛住才能养脉，停用主修无专招", () => {
  const branch = (school: string | null) =>
    wardOpening(trialBeat("seals", 1), "discern", 0, school)[0]!.exchange;
  const sword = branch("blade"),
    breath = branch("breath"),
    spring = branch("spring");
  expect(sword.damage).toBeGreaterThan(breath.damage);
  expect(sword.incoming).toBeGreaterThan(0);
  expect(breath.incoming).toBeLessThan(spring.incoming);
  expect(spring.recovery).toBeGreaterThan(0);
  expect(branch(null).note).not.toMatch(/听松|归元|长春/);
});
it("六印第三合先守后变，推演可减轻反噬，不照搬天关余劲", () => {
  const wave = returningWave("seals", 2)!;
  expect(wave.move).toBe("guard");
  expect(returningWave("seals", 5)!.move).not.toBe(wave.move);
  const hit = settleWave(wave, "strike", "guard", 0);
  const late = settleWave(wave, "strike", "strike", 0);
  expect(hit.incoming).toBeLessThan(0);
  expect(late.incoming).toBeGreaterThan(
    settleWave(wave, "strike", "strike", 2).incoming!,
  );
  expect(late.incoming).toBeLessThan(
    settleWave(returningWave("split", 2)!, "strike", "strike", 0).incoming!,
  );
});
