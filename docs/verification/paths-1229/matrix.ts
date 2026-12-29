import { run } from "../high-1229/play";
const seeds = [81305, 9641, 55987];
console.log(
  "main,seed,initial,bond,formed,finish,goldWork,soulWork,goldLow,soulLow,wins,losses,end,firstLoss,rebuilt",
);
for (const [m, i] of [
  ["blade", 0],
  ["breath", 1],
  ["spring", 2],
] as const)
  for (const [j, seed] of seeds.entries()) {
    const r = run(
      m,
      seed,
      ["friend", "late", "fair"][(j + 3 - i) % 3]!,
      undefined,
      j === i
        ? {}
        : j === 1
          ? {
              trade: ["sellPrint", "refuse"],
              prize: ["prizeRoot"],
              wick: ["free"],
              gate: ["rush"],
            }
          : {
              wick: ["leave"],
              trade: ["charge", "refuse"],
              ridge: ["friend"],
              peaks: ["cut"],
              valley: ["fruit"],
            },
    );
    console.log(
      [
        m,
        seed,
        r.initial,
        r.bond,
        r.formed,
        r.month,
        r.goldWork,
        r.work - r.goldWork,
        r.low,
        r.minimum,
        r.wins,
        r.losses,
        r.end,
        r.events.find((x) => x.includes("败。"))?.split("/")[0],
        r.marks.includes("newPill"),
      ].join(","),
    );
  }
