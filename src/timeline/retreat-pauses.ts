import type { State } from "../world";
import { retreatPlan } from "../retreat";
import { retreatRisks } from "../correspondence/retreat-risks";
import { pupilAt } from "../nascent-journey/pupils";
import { chairYear, lives, luLife } from "./cultivators";
import { wenStory } from "../sect-return/mentor";

export const pupilYears = [1, 20, 80] as const;

function oldRoads(s: State) {
  const initiation = s.qiJourney.narrative.initiation;
  return [
    ["郁青", lives.yu, s.adventure.road.met],
    [
      "季衡",
      lives.ji,
      initiation.practice !== "none" || initiation.kit !== "none",
    ],
    [
      "陆迟",
      luLife(s),
      s.story.stage !== "unmet" && s.story.luchi !== "distant",
    ],
  ] as const;
}

export function* roadNews(s: State) {
  if (s.adventure.step === "done" && !wenStory(s).lost)
    for (const [year, realm, note] of lives.wen.steps)
      if (realm === 2)
        yield {
          at: year * 12,
          person: "温蘅",
          source: "后山药庐",
          text: "后山药庐 · " + note,
        };
  if (s.outerSea.met) {
    for (const [name, life] of [
      ["顾沧遥", lives.gu],
      ["叶问苓", lives.ye],
      ["纪闻霜", lives.frost],
    ] as const) {
      if (life === lives.frost && !s.conclave.introduced) continue;
      for (const [year, realm, record] of life.steps)
        if (realm === 3 || (life === lives.ye && year === chairYear))
          yield {
            at: year * 12,
            person: name,
            source: name,
            text: name + " · " + record,
          };
    }
  }
  for (const [name, life, known] of oldRoads(s)) {
    if (!known) continue;
    for (const [year, , event] of life.steps)
      if (year > 0)
        yield {
          at: year * 12,
          person: name,
          source: name,
          text:
            "离乡" +
            year +
            "年 · " +
            (event.startsWith(name) ? event : name + "　" + event),
        };
  }
}

// Show only the reporter and the arrival time. The outcome belongs to the
// ordinary news feed, after the world really reaches that month.
export function retreatPause(s: State, horizon: number) {
  if (s.realm < 1 || horizon < 2 || s.status !== "alive" || s.pending) return;
  let months = horizon;
  let source = "";
  const consider = (at: number, name: string) => {
    const due = at - s.month;
    if (due > 0 && due < months) {
      months = due;
      source = name;
    }
  };
  const pupil = pupilAt(s);
  const taught = s.nascentJourney.oldSites?.lessons?.taughtAt;
  if (pupil && taught !== undefined) {
    for (const years of pupilYears)
      consider(taught + years * 12, pupil.name + "门下");
  }
  for (const event of roadNews(s)) consider(event.at, event.source);
  if (!source || retreatRisks(s, months).length) return;
  const plan = retreatPlan(s, "long", undefined, months);
  if (plan.batchMonths !== months || plan.stopsForMeeting || plan.stopsForStory)
    return;
  return { source, months, gain: plan.batchGain };
}
