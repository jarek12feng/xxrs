import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { nextGoal } from "../src/world";
import { appointmentNote } from "../src/player-guidance";

function waiting() {
  const s = createCultivator("听雨","wood");
  s.adventure.step = "done";
  s.story.stage = "waiting";
  s.story.deadline = 120;
  s.journey.learning.book = true;
  return s;
}

it("初归只报最近的茶约和眼前的药工，到了凝元分清取图与入内府", () => {
  const s = waiting();
  s.month = 3;
  s.qiJourney.cultivation.middle = false;
  expect(nextGoal(s)).toContain("药工");
  expect(nextGoal(s)).toContain("9 个月");
  expect(nextGoal(s)).not.toMatch(/120|180/);
  s.month = 108;
  s.qiJourney.cultivation.middle = true;
  s.adventure.road.map = true;
  s.qiJourney.gates = 1;
  s.qiJourney.preparations[0]!.sect = 3;
  s.qi = 240;
  s.sense = 8;
  const goal = nextGoal(s);
  expect(goal).toContain("凝元内府");
  expect(goal).toContain("以神识窥见阵眼");
  expect(goal.match(/第120月/g)).toHaveLength(1);
  expect(goal).not.toMatch(/入府仍需|入府需修为/);
  s.sense = 4; s.root = 4; s.wisdom = 4; s.herbs = 0; s.mastery = 0;
  expect(appointmentNote(s)).toContain("凝神至神识 8");
  s.pending = {kind:"departure",id:"test"};
  expect(appointmentNote(s)).toBe("");
});

it("神识达标后仍提示可用的雪夜合读之约，已经取图则不再提示重返", () => {
  const s = waiting();
  s.month = 118;
  s.qi = 240;
  s.story.luchi = "companion";
  s.story.choice = "none";
  s.memories.visit = true;
  s.memories.support = "lesson";
  s.wisdom = s.sense = 8;
  s.study = 1;
  expect(appointmentNote(s)).toContain("与陆迟合读石门残诀");
  s.study = 0;
  expect(appointmentNote(s)).toContain("以神识窥见阵眼");
  s.story.stage = "resolved";
  s.story.choice = "gift";
  expect(nextGoal(s)).not.toContain("旧约已过");
});

it("凝元后只提示一次炼气圆满缺口，赠丹时能找到补炼指引", () => {
  const s = waiting();
  s.qi = 241;
  s.story.stage = "resolved";
  s.story.choice = "self";
  s.adventure.road.map = true;
  s.qiJourney.cultivation.middle = true;
  s.qiJourney.gates = 2;
  s.expedition.accepted = true;
  s.expedition.cleared = 2;
  for (const pills of [1, 0]) {
    s.pills = pills;
    if (!pills) s.story.choice = "gift";
    const goal = nextGoal(s);
    expect(goal.match(/119/g)).toHaveLength(1);
    expect(goal).toContain("炼气圆满");
    expect(goal).not.toContain("筑基圆满");
    expect(goal).toContain(pills ? "筑基丹已备齐" : "玉髓芝");
  }
});
