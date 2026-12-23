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
const start = {
  704: [createGame("沈行舟", "sword", 127, "perceptive", "male"), sword, 704],
  1703: [createGame("林知远", "wood", 277, "sturdy", "male"), readSpring, 703],
  2662: [
    createGame("江望舒", "wood", 541, "insightful", "male"),
    readBreath,
    662,
  ],
};
let runs = [],
  combat = [];
for (const id of [704, 1703, 2662])
  for (const form of ["blade", "spring", "breath"]) {
    const [initial, tape, end] = start[id];
    let s = tape
        .slice(0, end)
        .reduce((s, c, i) => dispatch(s, { ...c, id: "run" + i }), initial),
      k = 0;
    if (!validState(s) || s.nascentJourney.growth.cultivation !== 1800)
      throw Error("Unexpected starting point " + id);
    function send(c) {
      let a = dispatch(s, { ...c, id: "testx" + k++ });
      if (a === s || !validState(a))
        throw Error(
          [
            id,
            form,
            s.month,
            s.stones,
            s.herbs,
            s.nascentJourney.location,
            s.nascentJourney.note,
            JSON.stringify(c),
            validState(a),
          ].join(" "),
        );
      s = a;
    }
    const move = (kind) => send({ type: "nascentJourney", action: { kind } });
    const val = () => s.nascentJourney.growth.cultivation;
    const train = (target, mode = "plain") => {
      for (let i = 0; val() < target && i < 12; i++) {
        const a = arrayRetreat(s, "long", target);
        const c =
          mode === "plain"
            ? {
                activity: "cultivate",
                months: retreatPlan(s, "long", target).batchMonths,
              }
            : a.work
              ? { activity: "work", months: Math.min(216, a.work) }
              : {
                  activity: "cultivate",
                  months: a.plan.batchMonths,
                  spiritArray: true,
                };
        send({ type: "advance", ...c });
      }
    };
    for (const technique of ["blade", "spring", "breath"]) {
      if (!s.journey.known.includes(technique))
        send({ type: "learn", technique });
      while (s.growth.training[technique] < 2)
        send({ type: "trainTechnique", technique });
    }
    if (s.journey.main !== form) send({ type: "equip", technique: form });
    let m = s.month;
    train(1950);
    const prove = (site) => {
      if (s.nascentJourney.oldSites?.readings?.[site]?.proved) return;
      move("old-" + site + "-inspect");
      move("old-" + site + "-measure");
      move(
        "old-" +
          site +
          (s.nascentJourney.oldSites.readings[site].side
            ? "-second"
            : "-first"),
      );
    };
    if (form === "blade") {
      move("visitSwordyard");
      prove("lamp");
      move("returnHome");
    }
    move("visitFerry");
    if (form !== "blade") {
      if (
        form === "spring" &&
        !s.nascentJourney.boat.letter &&
        !s.nascentJourney.boat.tree
      )
        move("readLetter");
      move(form === "spring" ? "visitOrchard" : "flyValley");
      prove(form === "spring" ? "pear" : "shed");
      move("returnFerry");
    }
    prove("ruler");
    const quay = s;
    for (const job of ["chartFerry", "applyLesson"]) {
      s = quay;
      move(job);
      move("returnHome");
      const home = s;
      let paid = [0, 0, 0],
        all = [0, 0, 0],
        wins = [0, 0, 0],
        tries = 120,
        seed = 8756,
        meanHp = 0,
        spent = 0,
        turns = 0;
      for (let i = 1; i <= tries; i++) {
        seed = draw(seed).seed;
        let path = [],
          r = replay(home, 3, seed, path, home.herbs);
        for (let depth = 0; depth < 3; depth++) {
          if (depth) {
            path.push("deeper");
            r = replay(home, 3, seed, path, home.herbs);
          }
          while (r.outcome === "ongoing") {
            let action = tell(r);
            path.push(action);
            r = stroke(home, r, action);
            turns++;
          }
          if (r.outcome !== "win") break;
          paid[depth] += Number(
            spoils(home, 3, seed, depth, r).gain > [9, 24, 45][depth],
          );
          all[depth] += Number(r.answered);
          wins[depth]++;
        }
        meanHp += r.battle.hp;
        spent += home.herbs - r.herbs;
      }
      combat.push({
        id,
        form,
        job,
        all,
        paid,
        wins,
        meanHp: Math.round(meanHp / tries),
        cost: spent / tries,
        turns: turns / tries,
      });
      for (let mode of ["plain", "array"])
        for (let depth of [0, 2, 3]) {
          s = home;
          let v = val();
          if (depth)
            for (let index = 0; index < 22; index++) {
              let r = resume(s).run;
              const step =
                r.outcome === "win"
                  ? r.layer + 1 === depth
                    ? "take"
                    : "deeper"
                  : tell(r);
              send({ type: "rift", action: { step, index } });
              if (step === "take") break;
            }
          let after = val();
          train(2399, mode);
          if (val() !== 2399) throw Error("Did not reach the cap");
          runs.push({
            id,
            form,
            job,
            mode,
            depth,
            months: s.month - m,
            v,
            after,
          });
        }
    }
  }
console.log(JSON.stringify({ runs, combat }, null, 2));
