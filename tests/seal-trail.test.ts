import { expect, it } from "vitest";
import { sealTrail } from "../src/high-realms/seal-trail";
import { traces } from "../src/high-realms/traces";
import type { High } from "../src/high-realms/state";

function visit(place: string, step = 0, ...marks: string[]) {
  return { trip: { place, side: 0, step }, marks } satisfies Pick<
    High,
    "trip" | "marks"
  >;
}

it("十三处都有正路，游历总览、路过和离场不挂阵图", () => {
  for (const k of Object.keys(traces)) {
    expect(sealTrail(visit(k), [{ id: "sideRoom" }])).toMatchObject({
      index: 0,
      side: "旁室可探",
    });
  }
  expect(sealTrail({ marks: [] }, [])).toBeUndefined();
  expect(sealTrail(visit("paths"), [])).toBeUndefined();
  expect(sealTrail(visit("letter"), [])).toBeUndefined();
  expect(sealTrail(visit("inkstone"), [{ id: "verify" }])!.side).toBe("");
});

it("取拓只跨过辨路第一步，走错回退仍保有所得，夺宝须先破印", () => {
  const v = visit("skyWall");
  expect(
    sealTrail({ ...v, trip: { ...v.trip, detour: true } }, [{ id: "readAsh" }]),
  ).toMatchObject({ index: -1, side: "辨痕" });
  const routes = { skyWall: { since: 1, path: "solo" } } as const;
  const trail = (step: number, ...marks: string[]) =>
    sealTrail({ ...visit("skyWall", step, ...marks), routes }, [])!;
  expect(trail(1)).toMatchObject({
    nodes: ["辨路", "破印", "界骨"],
    taken: true,
    index: 0,
  });
  expect(trail(0)).toMatchObject({ step: 0, taken: true });
  expect(trail(2).index).toBe(1);
  expect(trail(2, "unsealed-skyWall").index).toBe(2);
});

it("多重封印依照已破的每重展开，迟到不亮取拓", () => {
  const v = visit("heavenScale", 0, "unsealed-balance", "unsealed-maze");
  expect(
    sealTrail(
      { ...v, routes: { heavenScale: { since: 1, path: "late" } } },
      [],
    ),
  ).toMatchObject({
    nodes: ["称石", "步罡", "归窍", "归窍剑图"],
    taken: false,
    side: "拓片已失",
    index: 2,
  });
  expect(
    sealTrail(visit("twinRiver", 0, "unsealed-voices", "unsealed-bridge"), []),
  ).toMatchObject({ index: 2, side: "" });
});
