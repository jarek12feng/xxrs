import { toDecision } from "./walk-old-places";
import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { afterRetreat, waiting } from "../src/abode/seasons";
import { highView } from "../src/high-realms/rules";
import { luLife } from "../src/timeline/cultivators";
import { formatLifeMonths } from "../src/progression/cultivation";

let letter: State;
function play(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const n = dispatch(s, { type: "volume", action, step, id: "return-" + step });
  expect(n).not.toBe(s);
  expect(validState(n)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(n)));
}
beforeAll(() => {
  run("spring", 31897, "late", (s) => {
    if (s.high!.scene === "one" && s.high!.power < 2399) letter ??= s;
  });
}, 20000);

it("旧信里的花由鲜到干，回乡的一路不加年月，陆迟身后的日子按本局道途计算", () => {
  const out = play(letter, "grow");
  expect(out.month).toBeGreaterThan(letter.month);
  const opened = play(out, "openLetter");
  expect(highView(opened).frame.story).toContain("干透");
  const home = play(opened, "visitHome");
  const picked = play(toDecision(home), "measure");
  const ferry = play(picked, "road-leave");
  const { story, actor } = highView(ferry).frame;
  expect(actor).toBe("");
  expect(story).toContain(formatLifeMonths(ferry.month - luLife(ferry).end));
  expect(story).toContain(ferry.story.luchi === "foundation" ? "裁信刀" : "石墩");
  const tea = toDecision(ferry);
  const court = toDecision(play(tea, "pour"));
  expect(court.month).toBe(out.month);
  expect(court.seed).toBe(out.seed);
  expect(toDecision(play(tea, "pour"))).toEqual(court);
});

it("旧园有初至年月才写间隔，接枝两地各有去处", () => {
  const s = structuredClone(letter);
  s.high!.scene = "oldHome";
  const book = s.qiJourney.volume!;
  delete book.trail;
  expect(highView(s).frame.story).not.toContain("初回旧园");
  book.trail = { pear: s.month - 245 };
  s.high!.marks.push("lesson-pear", "graftSpring");
  const first = highView(s).frame.story;
  expect(first).toContain("20 年 5 月");
  expect(first).toContain("洞府");
  s.high!.marks.pop();
  s.high!.marks.push("graftHome");
  expect(highView(s).frame.story).toContain("接枝");
  book.trail.pear = s.month;
  expect(highView(s).frame.story).not.toContain("0 月");
});

it("陆迟在这次闭关中寿尽才报信，一月之差与筑基后延寿均按本局结算", () => {
  const old = structuredClone(letter);
  old.story.luchi = "companion";
  old.month = luLife(old).end - 120;
  expect(waiting(old, 119)).not.toContain("陆迟");
  expect(waiting(old, 120)).toContain("陆迟");
  const now = structuredClone(old);
  now.month += 120;
  expect(afterRetreat(now, old)).toContain("陆迟");
  expect(afterRetreat({ ...now, month: now.month - 1 }, old)).not.toContain("陆迟");
  expect(afterRetreat({ ...now, month: now.month + 120 }, now)).not.toContain("陆迟");
  old.story.luchi = now.story.luchi = "foundation";
  expect(afterRetreat(now, old)).not.toContain("陆迟");
  expect(waiting(old, 120)).not.toContain("陆迟");
});

it("未筑基的陆迟留下练剑石墩，寿尽当月不报零月，也不让故人当面接茶", () => {
  const s = structuredClone(letter);
  s.story.luchi = "distant";
  s.month = luLife(s).end;
  s.high!.scene = "oldFerry";
  const { frame } = highView(s);
  expect(frame.story).toContain("石墩");
  expect(frame.story).not.toMatch(/裁信刀|0 月|茶壶/);
  expect(frame.actor).toBe("");
});

it("未建府时长关也能见到时节变迁，短修不重复播报", () => {
  const old = structuredClone(letter);
  delete old.abode;
  old.high!.scene = "test";
  old.month = Math.floor(old.month / 12) * 12;
  const now = { ...old, month: old.month + 12 };
  expect(afterRetreat({ ...old, month: old.month + 11 }, old)).toBe("");
  expect(afterRetreat(now, old)).toContain("春");
  expect(afterRetreat({ ...now, month: now.month + 9 }, old)).toContain("霜");
});
