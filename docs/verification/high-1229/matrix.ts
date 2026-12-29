import { run } from "./play";
const routes = [
  ["blade", 7142, "fair"],
  ["spring", 33041, "late"],
  ["breath", 63211, "friend"],
  ["spring", 3571, "fair"],
  ["blade", 1937, "friend"],
  ["breath", 3571, "late"],
] as const;
console.log(
  "main,seed,initial,bond,formed,finish,goldWork,soulWork,goldLow,soulLow,wins,losses,end,films",
);
for (const [m, seed, style] of routes) {
  const r = run(m, seed, style);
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
      r.films.join(" "),
    ].join(","),
  );
}
