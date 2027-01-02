import { counter } from "../docs/verification/counter";
import { beforeAll, expect, it } from "vitest";
import { dispatch, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { highMusic, highView } from "../src/high-realms/rules";
import { view } from "../src/second-volume/rules";
import { challenges, counsel, onward } from "../src/insights/bearings";
import { learned, lessons } from "../src/insights/lessons";
import { missed } from "../src/insights/trail";
import { vesselTrail } from "../src/insights/treasures";
import { volumeEffect } from "../src/presentation/volume-effect";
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

it("六印失手先指向已悟招式，养伤换式后战报先报圆满，旧事仍记末招", () => {
  let first: State | undefined;
  run("breath", 7142, "friend", (s, action) => {
    if (action === "seals") first ??= s;
  }, { pool: ["lotus", "pool"] });
  const fight = (s: State, read = false) => {
    let n = walk(s, "seals");
    for (let i = 0; i < 30 && n.high?.duel; i++) n = walk(n, read ? counter(highView(n).list) : highView(n).list.find(a=>a.id==="auto")?.blocked ? "strike" : "auto");
    expect(n.high?.duel).toBeFalsy();
    return n;
  };
  if (!first!.treasures.artifacts.includes("spiritPearl")) first = walk(first!, "gearspiritPearl");
  const failed = fight(first!);
  expect(highMusic(walk(first!, "seals"))).toBe("sky-weight");
  expect(highMusic(failed)).toBe("parting");
  const start = walk(first!, "seals");
  const one = walk(start, "auto");
  const two = walk(one, "strike");
  expect(volumeEffect(start, one, "auto", "breath-draw", true)?.cue).toBe(
    "breath-draw",
  );
  expect(volumeEffect(one, two, "auto", undefined, true)).toBeUndefined();
  expect(volumeEffect(one, two, "auto", undefined, false)).toBeDefined();
  expect(volumeEffect(two, failed, "auto", "breath-draw", true)?.cue).toBe(
    "failure",
  );
  const foe = challenges(failed, highView(failed).list).find(
    (a) => a.id === "seals",
  )!;
  const known = new Set(Object.keys(lessons).filter((k) => learned(failed, k)));
  expect(counsel(failed, foe, known).best).toBe("lotus");
  expect(failed.injury).toBe(1);
  expect(
    highView(failed).list.find((a) => a.id === "focus")?.blocked,
  ).toContain("还差");
  const note = failed.qiJourney.volume!.last;
  expect(note.split("\n")[0]).toContain("滴露护神");
  expect(note).not.toContain("养伤后可推演");
  const carried = walk(failed, "insight-lotus");
  expect(
    volumeEffect(failed, carried, "insight-lotus", undefined, true)?.cue,
  ).toBe("map-brush");
  expect(carried.stones).toBe(failed.stones);
  expect(carried.month).toBe(failed.month);
  expect(carried.qiJourney.volume!.feedback).toContain("滴露护神");
  const retry = walk(carried, "rest");
  // Keep the last exchange on the pearl's counter, independent of travel rolls.
  const won = fight({ ...retry, seed: 847481 }, true);
  expect(won.high!.power).toBe(900);
  expect(won.qiJourney.volume!.last.split("\n")[0]).toContain("「滴露护神」借定神珠破阵");
  expect(won.qiJourney.volume!.last.split("\n")[0]).toContain("金丹圆满");
  expect(won.qiJourney.volume!.last.split("\n")[0]).not.toContain("破敌");
  expect(won.log[0]?.text).toMatch(/破敌.*承伤/);
  expect(won.month).toBe(first!.month + 3);
}, 60000);
