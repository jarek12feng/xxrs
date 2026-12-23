import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
} from "../../../src/core";
import { readSpring, readBreath } from "../../../tests/read-thunder-routes";
import { retreatPlan } from "../../../src/retreat";
import { fieldMove } from "../../../src/nascent-journey/old-sites";
import { lessonAt } from "../../../src/nascent-journey/field-lessons";
import { endingReview } from "../../../src/nascent-journey/ending-legacy";
import { ferrySkill } from "../../../src/retreat-rift/encounter";

const sword = readFileSync("docs/verification/single-1223/played.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((x) => JSON.parse(x).intent);
const runs = [
  [
    createGame("沈行舟", "sword", 127, "perceptive", "male"),
    sword,
    671,
    704,
    ["visitSwordyard"],
    "answerLuPost",
    "traceRising",
    "listenTide",
    "半寸截潮",
    "ascend",
  ],
  [
    createGame("林知远", "wood", 277, "sturdy", "male"),
    readSpring,
    676,
    703,
    ["visitFerry", "visitOrchard"],
    "closeLuPost",
    "traceRising",
    "applyLesson",
    "听霜辨芽",
    "stay",
  ],
  [
    createGame("江望舒", "wood", 541, "insightful", "male"),
    readBreath,
    633,
    662,
    ["visitFerry", "flyValley"],
    "closeLuPost",
    "traceFalling",
    "listenTide",
    "退潮定足",
    "teach",
  ],
];
for (const [
  start,
  tape,
  first,
  full,
  trip,
  reply,
  tide,
  lesson,
  skill,
  ending,
] of runs) {
  let s = start,
    count = 0;
  function send(c) {
    const n = dispatch(s, { ...c, id: "line-" + ++count });
    assert(n !== s && validState(n), JSON.stringify([count, c, s.month]));
    s = n;
  }
  const act = (...kinds) =>
    kinds.forEach((kind) => send({ type: "nascentJourney", action: { kind } }));
  function prove(site) {
    act(fieldMove(site, "inspect"), fieldMove(site, "measure"));
    const side = s.nascentJourney.oldSites.readings[site].side;
    act(fieldMove(site, side ? "second" : "first"));
  }
  const level = () => s.nascentJourney.growth.cultivation;
  function visitSchool(action) {
    act(...trip);
    if (action === "teachLesson") prove(lessonAt(s).site);
    act(action);
    if (trip.length > 1) act("returnFerry");
    act("returnHome");
  }
  function reload() {
    s = migrateSave(JSON.parse(JSON.stringify(s)));
  }
  tape.slice(0, first).forEach(send);
  visitSchool("teachLesson");
  reload();
  for (const c of tape.slice(first, full)) {
    if (tape === sword && c.action?.kind === "surveyFull") continue;
    if (c.type === "advance" && c.activity === "cultivate" && level() === 1799)
      continue;
    send(c);
  }
  visitSchool("learnFromPupil");
  send({
    type: "advance",
    activity: "cultivate",
    months: retreatPlan(s, "long", 1950).batchMonths,
  });
  act(
    "visitFerry",
    "readLuPost",
    reply,
    "returnHome",
    "visitPass",
    "readYuRuler",
    tide,
    "returnHome",
    "visitFerry",
  );
  reload();
  prove("ruler");
  act(lesson, "returnHome");
  reload();
  assert.equal(ferrySkill(s).name, skill);
  for (const c of tape.slice(full)) {
    if (c.type === "advance" && level() === 2399) continue;
    if (c.type === "advance" && c.activity === "cultivate") {
      const months = Math.min(
        c.months,
        retreatPlan(s, "long", 2399).batchMonths,
      );
      if (months) send({ ...c, months });
    } else send(c);
  }
  reload();
  assert.equal(s.nascentJourney.ending.outcome, ending);
  const { title, records } = endingReview(s);
  assert(records.some((r) => r.includes(skill)));
  console.log(
    title,
    count,
    s.month,
    skill,
    records.filter((r) => /阿砚|梨青|石生|陆迟/.test(r)),
  );
}
