import { run } from "../../high-1229/play";
import { track, reset, migrateSave, validState } from "./observe";
import { writeFileSync } from "node:fs";
const table = [
  "seed,main,style,bond,foundation,core,infant,finish,age,steps,fights,turns,qiLoss,foundationLoss,coreLoss,infantLoss,maxLossStreak,stonesUsed,herbsUsed,highMinStones,finalStones,status,end,lostTo",
];
const solo = process.argv.includes("--solo");
const routes = solo
  ? ([[3571, "solo"]] as const)
  : ([
      [56231, "friend"],
      [31897, "friend"],
      [64229, "friend"],
      [73127, "late"],
      [94711, "early"],
      [1234567, "late"],
    ] as const);
for (const [seed, style] of routes) {
  for (const main of ["blade", "breath", "spring"]) {
    reset();
    try {
      const r = solo
        ? run(main, seed, "friend", undefined, { contract: ["knifeFriend"] })
        : run(main, seed, style);
      if (solo && r.bond !== "none") throw Error("Unexpected covenant");
      const s = migrateSave(JSON.parse(JSON.stringify(track.last)));
      if (
        !s ||
        !validState(s) ||
        s.status !== "complete" ||
        s.high?.scene !== "finish" ||
        s.high.end !== "ascend" ||
        r.end !== "ascend" ||
        track.months.length !== 4 ||
        track.months[3] !== r.formed ||
        s.month !== r.month ||
        s.birthSeed !== seed ||
        track.losses[2] + track.losses[3] !== r.losses
      )
        throw Error("Terminal check");
      const row = [
        seed,
        main,
        style,
        r.bond,
        ...track.months.slice(1),
        s.month,
        Math.floor(s.age / 12),
        track.steps,
        track.fights,
        track.turns,
        ...track.losses,
        track.maxStreak,
        track.stonesUsed,
        track.herbsUsed,
        track.balance,
        s.stones,
        s.status,
        r.end,
        track.failures.join("/"),
      ].join(",");
      console.log(row);
      table.push(row);
    } catch (error) {
      console.error(
        seed,
        main,
        style,
        track.steps,
        track.months,
        track.last?.month,
        track.last?.high?.scene,
        track.last?.high?.end,
        error,
      );
      process.exitCode = 1;
    }
  }
}
if (!process.exitCode)
  writeFileSync(
    "docs/verification/fourth-1231/stress/" +
      (solo ? "solo.csv" : "routes.csv"),
    table.join("\n") + "\n",
  );
