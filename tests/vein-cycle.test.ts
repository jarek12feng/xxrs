import { hiddenSite } from "../src/progression/hidden-sites";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../src/core";
import { loopBeat, crossStep } from "../src/combat/cross-step";
import { cloudPath } from "../src/conclave/cloud-paths";
import { keys } from "../src/progression/hidden-site-content";
import { skySites } from "../src/nascent-journey/sky-road";
import { siteRealm } from "../src/progression/revisit";
import {
  neighbors,
  vein,
  veinResult,
  nextVein,
  type Vein,
} from "../src/progression/renewal";

it("连续两式失准会被截，正确应招、变招和师门示范不受新反制", () => {
  expect(["sd", "sds", "sgsg", "sgsds", "ggg"].map(loopBeat)).toEqual([
    undefined,
    "d",
    "s",
    undefined,
    "g",
  ]);
  const hit = (
    history: string,
    correct = false,
    foe: "array" | "human" | "mentor" = "human",
  ) =>
    crossStep(
      history,
      "discern",
      "blade",
      foe,
      correct,
      19,
      8,
      50,
      72,
      true,
      20,
    );
  expect(hit("sds")).toMatchObject({ damage: 1, incoming: 39, trap: true });
  expect(hit("sds", true)).toBeUndefined();
  expect(hit("sds", false, "mentor")).toBeUndefined();
  expect(hit("ds")).not.toMatchObject({ incoming: 39 });
  expect(
    crossStep(
      "gdg",
      "discern",
      "blade",
      "array",
      false,
      19,
      8,
      50,
      72,
      false,
      20,
    ),
  ).toBeUndefined();
});
it("云游的起点和线索落在同一份世界种子上，先炼与先悟改变后续", () => {
  const starts = new Set(),
    positions = new Set(),
    second = new Set();
  for (let seed = 1; seed <= 36; seed++) {
    const q = cloudPath(seed, [])!;
    expect(q).toEqual(cloudPath(seed, []));
    starts.add(q.name);
    positions.add(q.answer);
    for (const take of ["insight", "core"] as const) {
      const r = cloudPath(seed, [take])!;
      second.add(r.name);
      expect(
        cloudPath(seed, [take, "core"])!.marks.some((x) => x.includes("收火")),
      ).toBe(true);
      expect(
        cloudPath(seed, [take, "insight"])!.marks.some((x) =>
          x.includes("出手"),
        ),
      ).toBe(true);
      expect(cloudPath(seed, [take, "core", "insight"])).toBeUndefined();
    }
  }
  expect([starts.size, positions.size, second.size]).toEqual([6, 3, 12]);
});
function solve(q: Vein) {
  const queue = [[q.start]],
    solutions: Partial<Record<"pill" | "focus", number[]>> = {};
  for (const path of queue) {
    const result = veinResult(q, path);
    if (result) solutions[result] = path;
    if (path.length < 5)
      for (let x = 0; x < 9; x++)
        if (
          q.rite
            ? x < q.rite.keys.length
            : neighbors(path.at(-1)!, x) && !path.includes(x)
        )
          queue.push([...path, x]);
  }
  return solutions;
}
it("十四地每地连续四十次复苏，两条路都有解且不重用同一目标", () => {
  const start = createGame("祝青", "wood", 32, "insightful", "male");
  for (const k of [...keys, ...skySites]) {
    const layouts = new Set();
    for (let visits = 0; visits < 40; visits++) {
      const s = {
        ...start,
        realm: siteRealm(k),
        month: 4000,
        revisited: { [k]: "imprint" },
        renewals: { [k]: { last: 3000, visits } },
      } as State;
      const q = vein(s, k)!;
      const answers = solve(q);
      for (const take of ["pill", "focus"] as const) {
        if (take === "focus" && !q.gain) continue;
        const path = answers[take]!;
        expect(veinResult(q, path), k).toBe(take);
        if (q.rite) {
          expect(path.length).toBeGreaterThanOrEqual(3);
          expect(path.length).toBeLessThanOrEqual(5);
          for (const bad of [
            [q.start, 7],
            [q.start, -1],
            path.slice(1, 2),
            [...path, 5, 5, 5],
          ])
            expect(veinResult(q, bad)).toBeUndefined();
        } else expect(path).toHaveLength(5);
      }
      if (q.rite) {
        expect(q.rite.pill).not.toEqual(q.rite.focus);
        layouts.add([q.rite.initial, q.rite.left, q.rite.right].join("/"));
      } else {
        expect(q.pill.end).not.toEqual(q.focus.end);
        expect(q.pill.value).not.toEqual(q.focus.value);
        layouts.add(JSON.stringify([q.values, q.start, q.focus, q.pill]));
      }
    }
    expect(layouts.size, k).toBe(40);
  }
});
it("蜃龙回潮两次复苏分别给丹元与丹药，拒收过期点击与非法存档", () => {
  let s = conclaveCheckpoint("breath");
  s.discoveries = { tide: "keep" };
  s.revisited = { tide: "imprint" };
  expect(validState(s)).toBe(true);
  expect(nextVein(s, "tide")).toBe(0);
  for (const reward of ["focus", "pill"] as const) {
    if (reward === "pill")
      s = dispatch(s, {
        type: "advance",
        activity: "cultivate",
        months: 24,
        id: "wait",
      });
    const q = vein(s, "tide")!;
    const path = solve(q)[reward]!;
    const cmd = {
      type: "followVein",
      visit: q.visit,
      site: "tide",
      path,
      id: "res" + q.visit,
    } as const;
    for (const invalid of [
      [],
      [q.start, 1, 1, 1, 1],
      path.slice(1),
      [...path, 12],
    ])
      expect(dispatch(s, { ...cmd, path: invalid })).toBe(s);
    expect(dispatch(s, { ...cmd, visit: q.visit - 1 })).toBe(s);
    const n = dispatch(s, cmd);
    expect(n.month - s.month).toBe(3);
    expect(n.outerSea.cultivation - s.outerSea.cultivation).toBe(
      reward === "pill" ? 0 : 32,
    );
    expect(n.growth.medicines.spirit - s.growth.medicines.spirit).toBe(
      reward === "pill" ? 1 : 0,
    );
    expect(nextVein(n, "tide")).toBe(24);
    expect(vein(n, "tide")).toBeUndefined();
    expect(dispatch(n, { ...cmd, id: "again" })).toBe(n);
    expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
    expect(
      validState({
        ...n,
        renewals: { tide: { last: n.month + 1, visits: 1 } },
      }),
    ).toBe(false);
    expect(
      validState({
        ...n,
        renewals: { tide: { last: n.month, visits: 1e8 } },
      }),
    ).toBe(false);
    s = n;
  }
  expect(s.renewals?.tide?.visits).toBe(2);
});

it("金丹中期丹元已满时拒绝吞饮，仍能以寒焰取火种", () => {
  const s = conclaveCheckpoint("blade");
  s.outerSea.cultivation = 599;
  expect(hiddenSite(s)?.gain("drink")).toBe(0);
  const cmd = {
    type: "seekSite",
    site: "eye",
    points: [0] as number[],
    trial: [0, 0, 1] as number[],
    id: "fire",
  } as const;
  expect(dispatch(s, { ...cmd, route: "drink" })).toBe(s);
  const n = dispatch(s, { ...cmd, route: "keep" });
  expect(n.outerSea.cultivation).toBe(599);
  expect(n.discoveries?.eye).toBe("attuned");
  expect(validState(n)).toBe(true);
});
