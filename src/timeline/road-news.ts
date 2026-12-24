import type { State } from "../world";
import { chairYear, lives, luLife } from "./cultivators";
import { wenStory } from "../sect-return/mentor";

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
    if (s.realm >= 2)
      for (const [year, person, record] of [
        [420, "顾沧遥", "旧堤下生出一条新灵脉。"],
        [510, "纪闻霜", "冰湖底传出千里剑鸣。"],
        [600, "顾沧遥", "海眼倒悬，天河漫过旧堤。"],
        [690, "纪闻霜", "雪岭上空浮出一座峰影。"],
        [760, "顾沧遥", "开堤那年的老桩浮出海面。"],
      ] as const) {
        if (person === "纪闻霜" && !s.conclave.introduced) continue;
        yield {
          at: year * 12,
          person,
          source: person,
          text: person + " · " + record,
        };
      }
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
