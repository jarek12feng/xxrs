import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highLots } from "../src/economy/consignments/high";
import { highView } from "../src/high-realms/rules";
import { companions } from "../src/combat/companion-relic";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 56231, "friend", (s) => {
    const v = s.high!;
    if (!v.duel && ["return", "auction", "keys"].includes(v.scene))
      at[v.scene] ??= s;
  });
}, 90000);

function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      step,
      action,
      id: "consign-" + step,
    });
    if (next === s || !validState(next))
      throw Error(s.high!.scene + " / " + action);
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}

it.each([
  ["auction", "golden", 1200],
  ["keys", "soul", 16000],
] as const)(
  "%s 只寄拍可自铸的灵契与灵草，原有器物、灵契和主修不变",
  (scene, prefix, herbs) => {
    const s = at[scene]!;
    const before = structuredClone(s);
    expect(
      highLots({ ...s, herbs: 1e9 }).find((row) => row.kind === "灵药")!
        .blocked,
    ).toBeTruthy();
    expect(highLots(s).map((lot) => lot.id)).toEqual(
      ["case", "drum", "banner", "herbs"].map((id) => prefix + "-" + id),
    );
    expect(s).toEqual(before);
    for (const id of ["case", "drum", "banner", "herbs"] as const) {
      const target = structuredClone(s);
      const lot = highLots(target).find((row) => row.id === prefix + "-" + id)!;
      expect(lot.blocked).toBeFalsy();
      expect(lot.price).toBe(id === "herbs" ? herbs : companions[id].price);
      expect(lot.grant()).toContain(
        id === "herbs" ? "灵草" : companions[id].name,
      );
      expect(target.stones).toBe(s.stones);
      expect(target.month).toBe(s.month);
      expect(target.treasures).toEqual(s.treasures);
      expect(target.journey).toEqual(s.journey);
      expect(validState(target)).toBe(true);
      if (id === "herbs") {
        expect(target.herbs).toBe(s.herbs + 3);
      } else {
        expect(lot.months).toBe(6);
        expect(target.estate!.forge).toEqual({
          owned: [id],
          active: null,
          charge: 0,
        });
        const saved = migrateSave(JSON.parse(JSON.stringify(target)));
        expect(
          highLots(saved).find((row) => row.id === lot.id)!.blocked,
        ).toBeTruthy();
        expect(highView(saved).list.some((a) => a.id === "forge-" + id)).toBe(
          false,
        );
        expect(act(saved, "pact-" + id).estate!.forge!.active).toBe(id);
      }
    }
  },
);

it("两胜前与沧澜余期不足六月均不能借寄拍取器", () => {
  for (const s of [at.return!, act(at.auction!, "work1")]) {
    const lots = highLots(s);
    expect(lots).toHaveLength(4);
    expect(lots.slice(0, 3).every((row) => row.blocked)).toBe(true);
    expect(lots[3]!.blocked).toBeFalsy();
  }
});

it("旧契仍能上阵，改契后剑匣可实战蓄剑", () => {
  const s = act(at.keys!, "work4", "forge-drum");
  const lot = highLots(s).find((row) => row.id === "soul-case")!;
  expect(lot.fit).toContain("沉江鼓");
  lot.grant();
  expect(s.estate!.forge!.active).toBe("drum");
  const battle = act(s, "pact-case", "huntHorn", "strike");
  expect(battle.estate!.forge!.charge).toBe(1);
  expect(act(battle, "guard").qiJourney.volume!.last).toContain("剑匣齐发");
});

it("同种子同对手，寄拍沉江鼓与原炉自铸结契后逐招结算一致", () => {
  const start = act(at.keys!, "work4");
  let forged = act(start, "forge-drum");
  let bought = act(start, "consign-soul-drum", "pact-drum");
  expect(bought.month).toBe(forged.month);
  expect(bought.stones - forged.stones).toBeLessThanOrEqual(200);
  for (const move of ["huntHorn", "guard", "strike"]) {
    forged = act(forged, move);
    bought = act(bought, move);
    expect(bought.seed).toBe(forged.seed);
    expect(bought.high!.duel).toEqual(forged.high!.duel);
    expect(bought.estate!.forge).toEqual(forged.estate!.forge);
  }
});
