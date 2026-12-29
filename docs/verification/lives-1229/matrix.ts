import { run } from "../high-1229/play";
import { writeFileSync } from "node:fs";
import type { State } from "../../../src/core";
const mains = ["blade", "breath", "spring"],
  seeds = [56231, 84217, 43859];
console.log(
  "main,seed,month,work,low,minimum,wins,losses,bond,lampState,lampAttempts,lampMade,frostState,frostAttempts,frostMade,studentArt,studentGift,studentFoundation,studentCore,studentSoul,studentLegacy,studentMission,end",
);
for (const [i, main] of mains.entries())
  for (const [j, seed] of seeds.entries()) {
    const options: Record<string, string[]> = {
      lamp: j === 0 ? ["fire"] : ["light"],
      answer: j === 0 ? ["stay"] : ["both", "stay"],
      ash: j === 1 ? ["disableLamp", "trace"] : ["surrenderLamp", "trace"],
      trade: j === 1 ? ["refuse"] : ["sellPrint", "refuse"],
      emerge: ["apprentice", "work4"],
      verdict: j === 1 ? ["strip"] : ["judge"],
      keys: ["requestFord", "domain", "marrow", "grow"],
      note: ["requestFord", "grow"],
      gate: ["requestFord", "knock"],
    };
    let last!: State;
    const paths: string[] = [];
    const r = run(
      main,
      seed,
      ["friend", "late", "fair"][j]!,
      (s, id) => {
        last = s;
        const v = s.high!;
        if (v.scene === "emerge" && id === "apprentice")
          options.emerge = ["lesson", "sponsor", "split"];
        if (
          i === j &&
          !v.duel &&
          [
            "ash",
            "sea",
            "shell",
            "emerge",
            "stele",
            "valley",
            "peaks",
            "keys",
            "gate",
            "trade",
          ].includes(v.scene) &&
          !paths.includes(v.scene)
        ) {
          paths.push(v.scene);
          writeFileSync(
            "/tmp/life-" + main + "-" + v.scene + ".json",
            JSON.stringify(s),
          );
        }
      },
      options,
    );
    const { lamp: a, frost: f, student: c } = last.high!.lives!;
    console.log(
      [
        main,
        seed,
        r.month,
        r.work,
        r.low,
        r.minimum,
        r.wins,
        r.losses,
        r.bond,
        a?.stage,
        a?.attempts,
        a?.made,
        f?.stage,
        f?.attempts,
        f?.made,
        c?.art,
        c?.gift,
        c?.foundation,
        c?.golden,
        c?.made,
        c?.legacy,
        c?.mission,
        r.end,
      ].join(","),
    );
  }
