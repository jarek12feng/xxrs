import { run } from "../high-1229/play";
import { writeFileSync } from "node:fs";
const seeds = [92741, 35109, 70653];
console.log(
  "main,seed,bond,finish,work,low,minimum,win,loss,suStart,suFormed,suCost,suAttempts,end",
);
for (const [i, m] of ["blade", "breath", "spring"].entries()) {
  for (const [j, seed] of seeds.entries()) {
    const extras: Record<string, string[]> =
      i === j
        ? {}
        : j === 0
          ? {
              question: ["copyInk"],
              trade: ["borrow"],
              root: ["sellPage", "save", "keep"],
              valley: ["repayPage", "share"],
              heart: ["burnGear", "break"],
              seals: ["insight", "grow", "seals"],
            }
          : {
              contest: ["pledgeSea", "contest"],
              imprint: ["insight", "temper", "keep", "grow"],
              ash: ["trace"],
              moon: ["giveName", "share"],
              promise: ["pledge", "apart"],
              ridge: ["friend"],
              forgeRace: ["enter"],
            };
    let t;
    const r = run(
      m,
      seed,
      ["friend", "fair", "late"][(j + 3 - i) % 3]!,
      (s) => {
        if (s.high!.tide) t = s.high!.tide;
        if (
          i === j &&
          ["gate", "assembly", "pool", "heart", "seals", "valley"].includes(
            s.high!.scene,
          ) &&
          !s.high!.duel
        )
          writeFileSync(
            "/tmp/lineage-" + m + "-" + s.high!.scene + ".json",
            JSON.stringify(s),
          );
      },
      extras,
    );
    const tide = t as unknown as
      | { start: number; formed: number; paid: number; attempts: number }
      | undefined;
    console.log(
      [
        m,
        seed,
        r.bond,
        r.month,
        r.work,
        r.low,
        r.minimum,
        r.wins,
        r.losses,
        tide?.start,
        tide?.formed,
        tide?.paid,
        tide?.attempts,
        r.end,
      ].join(","),
    );
  }
}
