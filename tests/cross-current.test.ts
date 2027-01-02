import { expect, it } from "vitest";
import { arena } from "../docs/verification/qi-gates-0102/arena";
import { counter } from "../docs/verification/counter";
import { dispatch, migrateSave, type State } from "../src/core";
import { actions } from "../src/first-volume/actions";
import { exchangeOptions } from "../src/first-volume/exchange";
import { offers } from "../src/first-volume/rules";
import { secretBeat, trialBeat } from "../src/combat";
import { crossCurrent, meetCurrent } from "../src/combat/cross-current";
import { wardOpening } from "../src/combat/ward-opening";
import type { ArtContext } from "../src/combat/arts";

const plain: ArtContext = {
  main: "blade",
  mainActive: false,
  tools: [],
  previous: "guard",
  herbs: 0,
  opponent: "human",
  tell: "discern",
  terrain: "plain",
};

it("夹劲只在落招时显形，各境须蓄势才有两处落点，普通交锋不加夹劲", () => {
  for (const [realm, keys] of [
    [0, ["rank", "spider", "lord"]],
    [1, ["trial", "pulse", "flow"]],
    [2, ["bell", "seals", "storm1", "storm2", "storm3"]],
    [3, ["domain", "fourth", "testSky", "split", "protect", "mark"]],
  ] as const) {
    for (const key of keys) {
      const beat = (turn: number) =>
        trialBeat(key, turn) ?? secretBeat(realm, key, turn);
      const hit = beat(1)!;
      expect(crossCurrent(beat(0), 10, "")).toBeUndefined();
      expect(crossCurrent(hit, 19, hit.prepare)).toBeUndefined();
      expect(crossCurrent(hit, 10, hit.prepare)?.ready).toBe(true);
      expect(crossCurrent(hit, 10, "")?.ready).toBe(false);
      expect(wardOpening(hit, hit.prepare, 10, "blade")).toHaveLength(2);
      expect(wardOpening(hit, "", 10, "blade")).toHaveLength(0);
      expect(crossCurrent(beat(2), 10, "")).toBeUndefined();
    }
  }
  expect(
    crossCurrent(secretBeat(0, "snake", 1), 10, "discern"),
  ).toBeUndefined();
});

it("同招同落点，主修、实御法宝与变招分别减伤，押错虚影仍反噬", () => {
  const hit = secretBeat(0, "rank", 1);
  const strike = crossCurrent(hit, 10, "guard");
  const base = meetCurrent(strike, plain, "discern")!;
  const school = { ...plain, mainActive: true };
  const sword: ArtContext = { ...school, tools: ["sword"] };
  const a = meetCurrent(strike, school, "discern")!;
  const b = meetCurrent(strike, sword, "discern")!;
  const c = meetCurrent(strike, sword, "strike")!;
  expect(a.incoming).toBeLessThan(base.incoming);
  expect(b.incoming).toBeLessThan(a.incoming);
  expect(c.incoming).toBeLessThan(b.incoming);
  expect(c.incoming).toBeGreaterThan(0);
  expect(
    meetCurrent(strike, { ...school, tools: ["vial"] }, "discern"),
  ).toEqual(a);
  expect(
    meetCurrent(strike, sword, "discern", false)!.incoming,
  ).toBeGreaterThan(base.incoming);
  expect(meetCurrent(strike, sword, "discern", true)!.damage).toBeGreaterThan(
    0,
  );
  const wave = crossCurrent(hit, 11, "guard");
  const shade = crossCurrent(hit, 12, "guard");
  expect(
    meetCurrent(wave, { ...school, main: "spring" }, "guard", true)!.recovery,
  ).toBeGreaterThan(0);
  expect(
    meetCurrent(shade, { ...school, main: "breath" }, "discern", true)!
      .incoming,
  ).toBeLessThan(0);
  expect(
    meetCurrent(wave, plain, "guard", undefined, "jade")!.incoming,
  ).toBeLessThan(meetCurrent(wave, plain, "guard", undefined, "sky")!.incoming);
});

it("演练能守第一剑，重浪下换法宝和功法改变承伤，截准反胜，自动或选错仍败", () => {

  function act(s: State, action: string) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      action,
      step,
      id: "heavy-" + step,
    });
    expect(next).not.toBe(s);
    return next;
  }
  const duel = act(arena("blade"), "rank");
  duel.seed = 3390247;
  duel.qiJourney.volume!.roll = 0;
  expect(duel.qiJourney.volume!.flags.ready).toBe(true);
  const second = act(duel, "auto");
  expect(second.qiJourney.volume!.prev).toBe("guard");
  const choices = offers(second);
  expect(choices.find((a) => a.id === "auto")?.pauseForAim).toBe(true);
  const quote = (main: "blade" | "spring", tool: "sword" | "vial") => {
    const s = structuredClone(second);
    s.journey.main = main;
    s.journey.relics.vial = 1;
    s.journey.equipped = tool;
    return exchangeOptions(actions(s)).choices.find((a) => a.id === "discern")!
      .forecast;
  };
  const sword = quote("blade", "sword"),
    vial = quote("blade", "vial");
  expect(sword.incoming).toBeGreaterThanOrEqual(second.qiJourney.volume!.hp);
  expect(vial.incoming).toBeLessThan(sword.incoming);
  expect(quote("spring", "vial").incoming).toBeLessThan(second.qiJourney.volume!.hp);
  expect(quote("spring", "vial").incoming).toBeLessThan(vial.incoming);
  function finish(s: State, first: string) {
    let t = act(s, first);
    for (let i = 0; i < 10 && t.qiJourney.volume!.scene === "duel"; i++)
      t = act(t, counter(offers(t)));
    expect(t.qiJourney.volume!.scene).not.toBe("duel");
    return !!t.qiJourney.volume!.flags.win2;
  }
  expect(choices.find(a=>a.id==="auto")?.blocked).toBeTruthy();
  expect(finish(second, "discern")).toBe(false);
  expect(
    finish(second, choices.find((a) => a.text.includes("袖口未动"))!.id),
  ).toBe(false);
  const saved = migrateSave(JSON.parse(JSON.stringify(second)));
  expect(
    finish(saved, choices.find((a) => a.text.includes("袖口收紧"))!.id),
  ).toBe(true);
});
