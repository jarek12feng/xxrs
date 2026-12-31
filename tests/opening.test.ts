import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import {
  dispatch,
  validState,
  migrateSave,
  type AdventureAction,
  type State,
} from "../src/core";
import { actionReceipt } from "../src/action-feedback";
export function rescue(
  seed = 42,
  method: "medicine" | "guide" | "ward" = "medicine",
) {
  let s = createGame("归途", "sword", seed);
  for (const [i, action] of (
    [
      "inspect",
      "depart",
      method,
      "prepare",
      "depart",
      "trail",
      "challenge",
    ] as AdventureAction[]
  ).entries()) {
    const before = structuredClone(s);
    const next = dispatch(s, { id: `opening-${i}`, type: "adventure", action });
    expect(s).toEqual(before);
    expect(validState(next)).toBe(true);
    s = next;
  }
  return s;
}
it.each(["medicine", "guide", "ward"] as const)(
  "preserves %s rescue, records either irreversible choice, and never rewards twice",
  (method) => {
    for (const seed of [1, 42, 9087]) {
      const before = rescue(seed, method);
      for (const action of ["return", "takeHerbs"] as const) {
        const command = { id: "decision", type: "adventure", action } as const;
        const s = dispatch(before, command);
        expect(validState(s)).toBe(true);
        expect(s.adventure.rescueChoice).toBe(
          action === "return" ? "roots" : "supplies",
        );
        expect(s.herbs).toBe(before.herbs + (action === "takeHerbs" ? 4 : 0));
        expect(s.stones).toBe(before.stones + 12);
        expect(s.seed).toBe(before.seed);
        expect(s.month).toBe(before.month);
        expect(dispatch(migrateSave(before), command)).toEqual(s);
        expect(dispatch(s, command)).toBe(s);
        expect(
          dispatch(s, {
            ...command,
            id: "again",
            action: action === "return" ? "takeHerbs" : "return",
          }),
        ).toBe(s);
      }
    }
  },
);
it("blocks decisions before rescue, during a pending event or duel, and after death or sealing", () => {
  const home = rescue();
  const pending = dispatch(home, {
    id: "month",
    type: "advance",
    activity: "work",
    months: 3,
  });
  for (const s of [
    createGame("客", "wood"),
    pending,
    { ...home, status: "dead" },
    { ...home, status: "complete" },
    {
      ...home,
      social: { ...home.social, scene: { id: "heart", kind: "meet" } },
    },
  ] as State[]) {
    for (const action of ["return", "takeHerbs"] as const)
      expect(dispatch(s, { id: "blocked", type: "adventure", action })).toBe(s);
  }
});
it("rejects missing or premature choice fields and unsupported saves", () => {
  const current = dispatch(rescue(), {
    id: "choice",
    type: "adventure",
    action: "takeHerbs",
  });
  const { rescueChoice: _, ...adventure } = current.adventure;
  const old = { ...current, version: 10, adventure };
  const frozen = structuredClone(old);
  expect(() => migrateSave(old)).toThrow();
  expect(old).toEqual(frozen);
  expect(() => migrateSave({ ...old, stones: -1 })).toThrow();
  expect(validState({ ...old, version: 11 })).toBe(false);
  expect(validState({ ...current, version: "11" })).toBe(false);
  expect(
    validState({
      ...current,
      adventure: { ...current.adventure, rescueChoice: "none" },
    }),
  ).toBe(false);
  expect(
    validState({ ...rescue(), adventure: current.adventure, version: 999 }),
  ).toBe(false);
  const start = createGame("客", "wood");
  expect(
    validState({
      ...start,
      adventure: { ...start.adventure, rescueChoice: "roots" },
    }),
  ).toBe(false);
});
it("resolves the opening mystery through playable discoveries and matches the rescue performance", () => {
  let s = createGame("察阵", "wood");
  s = dispatch(s, { id: "inspect", type: "adventure", action: "inspect" });
  expect(s.adventure.result).toContain("绳尾塞在里面");
  for (const [i, action] of (
    ["depart", "medicine", "prepare", "depart", "trail"] as AdventureAction[]
  ).entries())
    s = dispatch(s, { id: `path-${i}`, type: "adventure", action });
  expect(s.adventure.result).toContain("护路印");
  const before = structuredClone(s);
  const next = dispatch(s, {
    id: "rescue",
    type: "adventure",
    action: "challenge",
  });
  expect(next.adventure.result).toContain("正是渡口药篓上的打法");
  expect(
    actionReceipt(s, next, { type: "adventure", action: "challenge" })?.process
      ?.title,
  ).toBe("药气缓阵");
  expect(s).toEqual(before);
});
