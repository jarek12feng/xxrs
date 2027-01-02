import { beforeAll, expect, it } from "vitest";
import { journey } from "../docs/verification/second-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { foundationLots } from "../src/economy/consignments/foundation";
import { materialPrice, materialStock } from "../src/economy/realm";
import { retailPrices } from "../src/economy/prices";
import { techniqueCosts } from "../src/techniques";
import { view } from "../src/second-volume/rules";
import { foundationPower } from "../src/foundation-journey/power";

const at: Record<string, State> = {};
beforeAll(() => {
  for (const [main, seed, style] of [
    ["blade", 7142, "fair"],
    ["spring", 3571, "give"],
    ["breath", 3571, "cold"],
  ] as const) {
    journey(main, seed, style, (s) => {
      if (s.second!.scene === "commission" && s.second!.flags.closed)
        at[main] ??= play(s, "work3");
    });
  }
});

function play(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      action,
      step,
      id: "consign-" + step,
    });
    expect(next, action).not.toBe(s);
    expect(validState(next), action).toBe(true);
    s = next;
  }
  return s;
}
function receive(source: State, id: string) {
  const s = structuredClone(source);
  const lot = foundationLots(s).find((x) => x.id === "foundation-" + id)!;
  expect(lot.blocked).toBeFalsy();
  expect(lot.grant()).toBeTruthy();
  expect(s.stones).toBe(source.stones);
  expect(s.month).toBe(source.month);
  expect(s.seed).toBe(source.seed);
  expect(s.journey.main).toBe(source.journey.main);
  expect(s.journey.support).toBe(source.journey.support);
  expect(s.journey.equipped).toBe(source.journey.equipped);
  expect(s.treasures).toEqual(source.treasures);
  expect(validState(s)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(s)))!;
}

it("晴川寄拍不含主器、稀有灵契、人物物件、主修或突破主药，持有状态不重排", () => {
  for (const s of Object.values(at)) {
    const copy = structuredClone(s);
    const lots = foundationLots(s);
    expect(lots.map((l) => l.id)).toEqual([
      "foundation-marrow",
      "foundation-herbs",
      "foundation-herb",
      "foundation-ward",
    ]);
    expect(lots.map((l) => l.price)).toEqual([
      120,
      18 * retailPrices.herbs,
      120,
      80,
    ]);
    expect(Math.ceil(lots[0].price * 0.9)).toBeGreaterThan(
      4 * materialPrice(1),
    );
    expect(Math.ceil(lots[2].price * 0.9)).toBeGreaterThan(
      techniqueCosts.train.stones,
    );
    expect(s).toEqual(copy);
  }
});

it("注本不能替代剖叶传功。研修耗草，有心得才能修，换作辅修后才增加护体", () => {
  const book = (s: State) =>
    foundationLots(s).find((l) => l.id === "foundation-herb")!;
  expect(book(at.blade).blocked).toContain("先习");
  expect(book(at.breath).blocked).toContain("灵草");
  const before = play(at.breath, "herbs");
  const unready = structuredClone(before);
  unready.study = 1;
  expect(book(unready).blocked).toContain("心得");
  const learned = receive(before, "herb");
  expect(learned.herbs).toBe(before.herbs - techniqueCosts.train.herbs);
  expect(learned.growth.training.herb).toBe(1);
  expect(learned.journey.known).toEqual(before.journey.known);
  expect(learned.qiJourney.volume!.flags).toEqual(
    before.qiJourney.volume!.flags,
  );
  expect(foundationPower(learned)).toEqual(foundationPower(before));
  const equipped = play(learned, "support-herb");
  expect(foundationPower(equipped).armor).toBe(
    foundationPower(play(before, "support-herb")).armor + 10,
  );
  const ready = play(equipped, "practice", "snow", "scout", "claim", "discern");
  expect(view(ready).list.find((a) => a.id === "pulseNeedle")?.text).toBe(
    "引香截脉",
  );
  expect(play(ready, "pulseNeedle").herbs).toBe(ready.herbs - 1);
  learned.growth.training.herb = 2;
  expect(book(learned).blocked).toContain("通达");
});

it("灵蕴草和普通灵草分存，不能代替芝心，满仓时不能溢出", () => {
  const s = at.spring;
  const first = receive(s, "marrow");
  expect(materialStock(first, 1)).toBe(materialStock(s, 1) + 4);
  expect(first.herbs).toBe(s.herbs);
  expect(first.goldenCore).toEqual(s.goldenCore);
  const second = receive(s, "herbs");
  expect(second.herbs).toBe(s.herbs + 18);
  expect(second.materials).toEqual(s.materials);
  first.materials!.foundation = 1e9 - 3;
  first.herbs = 1e9 - 17;
  expect(
    foundationLots(first)
      .slice(0, 2)
      .every((x) => !!x.blocked),
  ).toBe(true);
});

it("护身符沿用备符资格，下一战生效并消耗，不能再叠一张", () => {
  const prepared = receive(at.blade, "ward");
  expect(prepared.second!.flags.reserve).toBe(true);
  expect(
    foundationLots(prepared).find((x) => x.id === "foundation-ward")?.blocked,
  ).toBeTruthy();
  expect(view(prepared).list.some((x) => x.id === "ward")).toBe(false);
  const fight = play(prepared, "practice", "snow", "scout", "claim", "guard");
  expect(fight.qiJourney.volume!.last).toContain("护身符");
  expect(play(fight, "withdraw").second!.flags.reserve).toBeUndefined();
});
