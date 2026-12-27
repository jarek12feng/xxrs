import { readFoundationRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { loopBeat, crossStep } from "../src/combat/cross-step";
import { cloudPath } from "../src/conclave/cloud-paths";
import { tideStudy } from "../src/conclave/tide-study";
import { hiddenSite } from "../src/progression/hidden-sites";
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
it("从归元旧行程验证两轮奖励、过期点击、读档、候会与满丹取火种", () => {
  let s = createGame("江望舒", "wood", 541, "insightful", "male");
  const lines = readFileSync(
    "docs/verification/return-1224/breath/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .map((x) => JSON.parse(x));
  let visits = 0,
    atCap = false;
  for (const { intent, id } of readFoundationRows(lines)) {
    if (intent.type === "tideStudy") {
      if (intent.index) {
        const q = vein(s, "tide")!;
        const path = solve(q)[intent.index === 1 ? "focus" : "pill"]!;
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
          visits ? 0 : 32,
        );
        expect(n.growth.medicines.spirit - s.growth.medicines.spirit).toBe(
          visits ? 1 : 0,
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
        visits++;
      } else {
        const old = { ...beforeCrossing(s), version: 147 };
        delete old.renewals;
        const loaded = migrateSave(old);
        expect(loaded.revisited).toEqual(s.revisited);
        expect(nextVein(loaded, "tide")).toBe(0);
        const progress = migrateSave({
          ...old,
          tideStudy: { form: "breath", lessons: ["core"] },
        });
        expect(tideStudy(progress)?.chapter.name).toBe("寻海底生门");
      }
      intent.mark = tideStudy(s)!.chapter.answer;
    }
    // 回澜息在纪闻霜第五合已分胜负，原记录的第六合不得再结算。
    if (id === "58eb682c-96d1-487c-ad2c-4d4776cba147") {
      expect(s.conclave.duel).toBeNull();
      expect(s.conclave.wins).toBe(2);
      expect(s.conclave.victories.at(-1)).toMatchObject({kind:"contest",index:1,turns:5});
      expect(dispatch(s,{...intent,id})).toBe(s);
      continue;
    }
    if (intent.type === "seekSite" && intent.site === "eye") {
      expect(hiddenSite(s)?.gain("drink")).toBe(0);
      expect(dispatch(s, { ...intent, route: "drink", id })).toBe(s);
      atCap = s.outerSea.cultivation === 599;
    }
    const n = dispatch(s, { ...intent, id });
    expect(n === s, id).toBe(false);
    s = n;
  }
  expect(s.discoveries?.eye).toBe("attuned");
  expect([s.nascentJourney.ending.outcome, visits, atCap]).toEqual([
    "ascend",
    2,
    true,
  ]);
}, 20000);
