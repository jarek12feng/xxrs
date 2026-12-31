// From the repository root in PowerShell
// .\node_modules\.bin\esbuild.cmd docs/verification/challenge-1231/curve.ts --bundle --platform=node --outfile="$env:TEMP/qxx-curve.cjs"
// node "$env:TEMP/qxx-curve.cjs" docs/verification/challenge-1231/after
import { writeFileSync } from "node:fs";
import { rivals } from "../../../src/first-volume/encounters";
import { opponents } from "../../../src/second-volume/opponents";
import { play } from "../first-volume-1228/play";
import { journey } from "../second-volume-1228/play";
import { run } from "../high-1229/play";
import { compare, comparisons } from "./compare";

type Fight = { key: string; turns: number; lost: number };
const byEncounter = new Map<string, Fight[][]>();
const routes = [
  "种子,主修,筑基月,凝丹月,结婴月,飞升月,炼气败场,筑基败场,高境败场,场次,总合数,最长连续败场,六印首战,结果",
];
const table = [
  "境界,战局,对手,首遇数,首败,总败,同关最长连败,共战,平均合数,最短,最长,胜场平均合数,首战平均合数",
];
const prefix = process.argv[2];
if (!prefix) throw Error("Please supply an output path prefix");

function longestLosses(fights: Fight[]) {
  let current = 0,
    longest = 0;
  for (const { lost } of fights) {
    current = lost ? current + 1 : 0;
    longest = Math.max(current, longest);
  }
  return longest;
}

function measure(main: string, seed: number) {
  const sampled = new Set<string>();
  function sample(s: Parameters<typeof compare>[0], key: string) {
    if (sampled.has(key)) return;
    sampled.add(key);
    compare(s, main, seed);
  }
  const fights: Fight[] = [];
  let active: Fight | undefined,
    before = 0;
  // The route observers run immediately before dispatch. Consecutive duels
  // can start at turn zero without an intervening non-combat scene.
  function observe(losses: number, turn?: number, key?: string) {
    if (active && !turn) {
      active.lost = losses - before;
      if (![0, 1].includes(active.lost)) throw Error("Unexpected loss counter");
      fights.push(active);
      active = undefined;
    }
    if (turn === undefined) return;
    if (!turn && key) {
      before = losses;
      active = { key, turns: 0, lost: 0 };
    }
    if (!active || active.key !== key || active.turns !== turn)
      throw Error("Missing or repeated turn in " + key);
    active.turns++;
  }

  const a = play(main, seed, "fair", (s) => {
    const v = s.qiJourney.volume!;
    if (v.scene === "duel" && !v.turn) sample(s, v.foe);
    if (v.scene === "duel")
      observe(v.loss, v.turn, ["炼气", v.foe, rivals[v.foe][0]].join(","));
    else observe(v.loss);
  });
  observe(a.lost.length);
  const b = journey(
    main,
    seed,
    "fair",
    (s) => {
      const v = s.second!,
        d = v.duel;
      if (d && !d.turn) sample(s, d.foe);
      if (d)
        observe(
          v.losses,
          d.turn,
          ["筑基", d.foe, opponents[d.foe].name].join(","),
        );
      else observe(v.losses);
    },
    true,
    false,
    false,
    "friends",
  );
  observe(b.fail);
  const c = run(main, seed, "friend", (s) => {
    const v = s.high!,
      d = v.duel;
    if (d && !d.turn) sample(s, d.source);
    if (d)
      observe(
        v.losses,
        d.turn,
        [s.realm === 2 ? "金丹" : "元婴", d.source, d.name].join(","),
      );
    else observe(v.losses);
  });
  observe(c.losses);
  if (
    !a.done ||
    a.month !== b.start ||
    c.end !== "ascend" ||
    fights.filter((f) => f.lost).length !== a.lost.length + b.fail + c.losses ||
    fights.length !== a.challenges.length + b.fights.length + c.events.length
  )
    throw Error(
      "Incomplete route or inconsistent counters " + main + "/" + seed,
    );

  for (const [key, attempts] of Map.groupBy(fights, (f) => f.key)) {
    if (!byEncounter.has(key)) byEncounter.set(key, []);
    byEncounter.get(key)!.push(attempts);
  }
  const seals = fights.find((f) => f.key.includes(",seals,"));
  const row = [
    seed,
    main,
    a.month,
    b.state.month,
    c.formed,
    c.month,
    a.lost.length,
    b.fail,
    c.losses,
    fights.length,
    fights.reduce((n, f) => n + f.turns, 0),
    longestLosses(fights),
    !seals ? "未遇" : seals.lost ? "负" : "胜",
    c.end,
  ].join(",");
  console.log(row);
  routes.push(row);
}

for (const seed of [1231, 7069, 71017, 94711, 20261231, 1234567])
  for (const main of ["blade", "breath", "spring"]) measure(main, seed);

function average(a: Fight[]) {
  return a.length
    ? (a.reduce((n, f) => n + f.turns, 0) / a.length).toFixed(1)
    : "-";
}

for (const [key, group] of byEncounter) {
  const first = group.map((list) => list[0]);
  const all = group.flat(),
    wins = all.filter((f) => !f.lost);
  const turns = all.map((f) => f.turns);
  table.push(
    [
      key,
      first.length,
      first.filter((f) => f.lost).length,
      all.length - wins.length,
      Math.max(...group.map(longestLosses)),
      all.length,
      average(all),
      Math.min(...turns),
      Math.max(...turns),
      average(wins),
      average(first),
    ].join(","),
  );
}
writeFileSync(prefix + "-battles.csv", table.join("\n") + "\n");
writeFileSync(prefix + "-routes.csv", routes.join("\n") + "\n");
writeFileSync(prefix + "-manual.csv", comparisons.join("\n") + "\n");
