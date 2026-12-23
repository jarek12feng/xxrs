import { createGame, dispatch, validState } from "../../../src/core";
import { resume, spoils } from "../../../src/retreat-rift/rules";
import { replay, tell, stroke } from "../../../src/retreat-rift/encounter";
import { draw } from "../../../src/combat";
import { arrayRetreat, retreatPlan } from "../../../src/retreat";
import { readSpring, readBreath } from "../../../tests/read-thunder-routes";
import fs from "node:fs";
// Run from the repository root. This script reads only checked-in command tapes.
const sword = fs
  .readFileSync("docs/verification/single-1223/played.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line).intent);
import { ferrySkill } from "../../../src/retreat-rift/encounter";
const rows = [],
  battles = [];
const methods = ["blade", "spring", "breath"];
const runs = [
  [createGame("沈行舟", "sword", 127, "perceptive", "male"), sword, 671, 704],
  [createGame("林知远", "wood", 277, "sturdy", "male"), readSpring, 676, 703],
  [
    createGame("江望舒", "wood", 541, "insightful", "male"),
    readBreath,
    633,
    662,
  ],
];
for (const [id, [start, tape, a, b]] of runs.entries()) {
  let s = start,
    serial = 0;
  function send(c) {
    const n = dispatch(s, { ...c, id: "trace-" + ++serial });
    if (n === s || !validState(n))
      throw Error(
        [
          id,
          serial,
          s.month,
          s.nascentJourney.growth.cultivation,
          s.journey.main,
          JSON.stringify(c),
          s.nascentJourney.note,
        ].join(" "),
      );
    s = n;
  }
  const move = (...ks) =>
    ks.forEach((kind) => send({ type: "nascentJourney", action: { kind } }));
  const equip = (technique) => {
    if (s.journey.main !== technique) send({ type: "equip", technique });
  };
  const val = () => s.nascentJourney.growth.cultivation;
  const prove = (site) => {
    if (s.nascentJourney.oldSites?.readings?.[site]?.proved) return;
    move("old-" + site + "-inspect", "old-" + site + "-measure");
    move(
      "old-" +
        site +
        (s.nascentJourney.oldSites.readings[site].side ? "-second" : "-first"),
    );
  };
  const train = (level, mode) => {
    for (let loop = 0; loop < 15 && val() < level; loop++) {
      const a = arrayRetreat(s, "long", level);
      const plan =
        mode === "plain"
          ? {
              activity: "cultivate",
              months: retreatPlan(s, "long", level).batchMonths,
            }
          : a.work
            ? { activity: "work", months: Math.min(216, a.work) }
            : {
                activity: "cultivate",
                months: a.plan.batchMonths,
                spiritArray: true,
              };
      send({ type: "advance", ...plan });
    }
    if (val() !== level) throw Error("missed " + level);
  };
  tape.slice(0, a).forEach(send);
  const original = s.journey.main;
  for (const technique of methods) {
    if (!s.journey.known.includes(technique))
      send({ type: "learn", technique });
    while (s.growth.training[technique] < 2)
      send({ type: "trainTechnique", technique });
  }
  const at = s;
  for (const form of methods) {
    s = at;
    const school = (teach) => {
      equip(form);
      if (form === "blade") move("visitSwordyard");
      else {
        move("visitFerry");
        if (
          form === "spring" &&
          !s.nascentJourney.boat.tree &&
          !s.nascentJourney.boat.letter
        )
          move("readLetter");
        move(form === "spring" ? "visitOrchard" : "flyValley");
      }
      if (teach) prove({ blade: "lamp", spring: "pear", breath: "shed" }[form]);
      move(teach ? "teachLesson" : "learnFromPupil");
      if (form !== "blade") move("returnFerry");
      move("returnHome");
    };
    school(true);
    equip(original);
    for (const c of tape.slice(a, b)) {
      if (
        (!id && c.action?.kind === "surveyFull") ||
        (c.type === "advance" && c.activity === "cultivate" && val() === 1799)
      )
        continue;
      send(c);
    }
    equip(form);
    const full = s;
    for (const job of ["school", "pupil", "tide", "bell"]) {
      s = full;
      if (job === "pupil") school(false);
      train(1950, "plain");
      if (job === "tide")
        move(
          "visitFerry",
          "readLuPost",
          "closeLuPost",
          "returnHome",
          "visitPass",
          "readYuRuler",
          id === 2 ? "traceFalling" : "traceRising",
          "returnHome",
        );
      move("visitFerry");
      prove("ruler");
      move(
        job === "bell"
          ? "chartFerry"
          : job === "tide"
            ? "listenTide"
            : "applyLesson",
        "returnHome",
      );
      const home = s;
      const skill = ferrySkill(s)?.name;
      for (const mode of ["plain", "array"])
        for (const depth of [0, 2]) {
          s = home;
          if (depth)
            for (let index = 0; index < 20; index++) {
              const { run } = resume(s);
              const step =
                run.outcome === "win"
                  ? run.layer === 1
                    ? "take"
                    : "deeper"
                  : tell(run);
              send({ type: "rift", action: { step, index } });
              if (step === "take") break;
            }
          const v = val();
          train(2399, mode);
          rows.push({
            id,
            form,
            job,
            mode,
            depth,
            skill,
            months: s.month - at.month,
            v,
            stones: s.stones,
            herbs: s.herbs,
          });
        }
      for (const misread of [false, true]) {
        let seed = 8756,
          wins = 0,
          paid = 0,
          answers = 0,
          hp = 0,
          turns = 0;
        for (let t = 0; t < 120; t++) {
          seed = draw(seed).seed;
          const path = [];
          let r = replay(home, 3, seed, path, home.herbs);
          for (let layer = 0; layer < 2; layer++) {
            if (layer) {
              path.push("deeper");
              r = replay(home, 3, seed, path, home.herbs);
            }
            while (r.outcome === "ongoing") {
              const expected = tell(r);
              const step =
                misread && turnsInFight(path) === t % 4
                  ? expected === "strike"
                    ? "guard"
                    : "strike"
                  : expected;
              path.push(step);
              r = stroke(home, r, step);
              turns++;
            }
            if (r.outcome !== "win") break;
            if (layer === 1) {
              wins++;
              answers += Number(r.answered);
              paid += Number(spoils(home, 3, seed, layer, r).gain > 24);
            }
          }
          hp += r.battle.hp;
        }
        battles.push({
          id,
          form,
          job,
          skill,
          misread,
          wins,
          paid,
          answers,
          turns,
          hp,
        });
      }
    }
  }
}
function turnsInFight(path) {
  return path.length - Number(path.includes("deeper"));
}
console.log(JSON.stringify({ rows, battles }));
