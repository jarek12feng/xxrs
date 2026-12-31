import { beforeAll, expect, it } from "vitest";
import { dispatch, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { highView } from "../src/high-realms/rules";
import { view } from "../src/second-volume/rules";
import { challenges, counsel, onward } from "../src/insights/bearings";
import { learned, lessons } from "../src/insights/lessons";
import { missed } from "../src/insights/trail";
import { vesselTrail } from "../src/insights/treasures";
const at: Record<string, State> = {};
beforeAll(() => {
  play("blade", 31897, "fair", (s) => {
    if (s.qiJourney.volume?.scene === "door") at.door ??= s;
  });
  journey("blade", 31897, "fair", (s) => {
    if (s.second?.scene === "trial") at.trial ??= s;
  });
  run("blade", 31897, "late", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  });
}, 20000);
function walk(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      step,
      id: "probe-" + step,
      action,
    });
    expect(next, action).not.toBe(s);
    s = next;
  }
  return s;
}
it("对手只取当前能交手的人，不看未开选项", () => {
  expect(challenges(at.door!).map((a) => a.id)).toEqual(["idol"]);
  const s = at.trial!;
  expect(challenges(s, view(s).list).map((a) => a.id)).toContain("trial");
  expect(
    challenges(s, [{ id: "blocked", foe: "trial", blocked: "未到" }]),
  ).toEqual([]);
});
it("护婴关找出就地破法的旧式，只给建议不改存档", () => {
  const s = at.protect!;
  const before = JSON.stringify(s);
  const foe = challenges(s, highView(s).list).find((a) => a.id === "protect")!;
  const known = new Set(Object.keys(lessons).filter((k) => learned(s, k)));
  const advice = counsel(s, foe, known);
  expect(advice.notes.get("gate")?.local).toBe(true);
  expect(advice.notes.size).toBe(known.size);
  expect(advice.hint).toContain("护元");
  expect(JSON.stringify(s)).toBe(before);
});
it("取拓前可看正门和合参所在，得手才告知捷径", () => {
  const s = at.gate!;
  expect(onward(s, "headwater")).toMatchObject({
    other: "lastStep",
    door: "source",
    shortcut: "",
  });
  const room = walk(s, "paths", "scout-skyWall", "visit-skyWall", "sideRoom");
  const won = walk(room, room.high!.trip!.side ? "touchRight" : "touchLeft");
  expect(onward(won, "skyWall")).toMatchObject({
    other: "thunderWell",
    door: "bone",
    shortcut: expect.stringContaining("雷眼"),
  });
});
it("别派先到、旧炉已封，卷中不再指去追索", () => {
  const s = walk(at.gate!, "paths", "scout-starSea", "back", "work36");
  expect(missed(s, "starRuins")).toBeTruthy();
  expect(onward(s, "frontier").other).not.toBe("starRuins");
  const stale = structuredClone(s);
  stale.itemGrowth.golden.blade = "none";
  expect(vesselTrail(stale, "tideBlade")).toContain("已封");
});

it("服丹前可逐道查三雷的应对", () => {
  const s = at.heart!;
  expect(
    challenges(s, highView(s).list)
      .slice(0, 3)
      .map((x) => x.id),
  ).toEqual(["storm1", "storm2", "storm3"]);
});
