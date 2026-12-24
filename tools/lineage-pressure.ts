import { readFoundationLines } from "../tools/foundation-route-update";
import { surveyAlreadyFunded } from "./legacy-survey";
import { forecastTrial } from "./nascent-thunder-policy";
import {
  createGame,
  dispatch,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { goldenQuote } from "../src/golden-core/rules";
import spring from "../docs/verification/turning-point-p2/spring.json";
import blade from "../docs/verification/turning-point-p2/blade.json";
import breath from "../docs/verification/turning-point-p2/breath.json";
import seedTapes from "../docs/verification/years-1221/seeds.json";
import tapes from "../docs/verification/years-1221/routes.json";

import late from "../docs/verification/echo-1221/routes.json";

const origins = {
  spring: ["江长青", "wood", 2961362219, "sturdy", spring],
  blade: ["陆听松", "sword", 1688394030, "perceptive", blade],
  breath: ["谢归澜", "wood", 3900277394, "insightful", breath],
} as const;
export type Profile = keyof typeof tapes;
export type LateSeed = keyof typeof late.live.spring.bySeed;
export type SampleSeed = keyof typeof seedTapes;
export type Book = keyof typeof origins;
type Edit = [number, number, Intent[]];
export function playLineage(
  profile: Profile,
  book: Book,
  observe?: (s: State, c: Intent, n: State) => void,
  sample?: SampleSeed | LateSeed,
) {
  const [name, path, seed, aptitude, original] = origins[book];
  const steps = original.slice() as Intent[];
  // Positions refer to the original creation-to-ending tape.
  const apply = (changes: unknown) => {
    for (const [i, count, add] of [...(changes as Edit[])].reverse())
      steps.splice(i, count, ...add);
  };
  apply(tapes[profile][book]);
  if (profile === "fast" && book === "spring") apply(late.revisedSpring);
  if (sample !== undefined) {
    if (Object.hasOwn(seedTapes, sample)) {
      if (profile !== "live") throw Error("旧种子只记录了实玩路线");
      apply(seedTapes[sample as SampleSeed][book]);
    } else {
      if (profile !== "live" && profile !== "fast")
        throw Error("本组只记录实玩与速通");
      const route = late[profile][book];
      apply(route.base);
      apply(route.bySeed[sample as LateSeed]);
    }
  }
  const birthSeed =
    sample !== undefined
      ? Number(sample)
      : profile === "live"
        ? { spring: 17, blade: 42, breath: 73 }[book]
        : seed;
  let s = createGame(name, path, birthSeed, aptitude, "male");
  let burned = 0,
    seeks = 0,
    failures = 0,
    longest = 0,
    streak = 0,
    longestMonths = 0,
    span = 0,
    foundation = 0;
  for (const [index, c] of forecastTrial(readFoundationLines(steps), () => s)) {
    if (surveyAlreadyFunded(s, c)) continue;
    const next = dispatch(s, { ...c, id: "route-" + index });
    if (
      next === s ||
      !validState(next) ||
      next.age - s.age !== next.month - s.month ||
      next.stones < 0
    )
      throw Error(
        [profile, book, index, JSON.stringify(c), next.log[0]?.text].join(" "),
      );
    if (s.realm === 1 && c.type === "advance" && c.activity === "cultivate") {
      foundation++;
      span += next.month - s.month;
      longest = Math.max(longest, ++streak);
      longestMonths = Math.max(longestMonths, span);
    } else {
      streak = span = 0;
    }
    if (c.type === "fieldPractice" && c.choice === "seek") seeks++;
    if (
      s.realm === 1 &&
      next.realm === 1 &&
      next.goldenCore.attempts > s.goldenCore.attempts
    )
      failures++;
    burned += Math.max(0, s.limit - next.limit);
    observe?.(s, c, next);
    s = next;
  }
  const left = s.limit - s.age;
  const blocked = profile === "risk" && book === "breath";
  if (
    blocked
      ? s.realm !== 1 ||
        s.goldenCore.expedition !== "won" ||
        !goldenQuote(s, { kind: "take" }).error.includes("余寿")
      : s.status !== "complete" || s.nascentJourney.ending.outcome !== "ascend"
  )
    throw Error(
      profile +
        " " +
        book +
        " 终局偏离 " +
        s.status +
        " " +
        goldenQuote(s, { kind: "take" }).error,
    );
  const percent = (n: number, d: number) => Math.round((n * 1000) / d) / 10;
  const metrics = {
    profile,
    book,
    seed: birthSeed,
    commands: steps.length,
    months: s.month,
    cap: s.limit,
    burned,
    left,
    pct: percent(left, s.limit),
    beforeCost: percent(left + burned, s.limit + burned),
    seeks,
    failures,
    foundation,
    longest,
    longestMonths,
    result: blocked ? "药圃余寿不足" : "飞升",
  };
  return { s, metrics };
}
export function pressureReport() {
  return (Object.keys(tapes) as Profile[]).flatMap((profile) =>
    (Object.keys(origins) as Book[]).map(
      (book) => playLineage(profile, book).metrics,
    ),
  );
}

export function seedReport() {
  return Object.keys(seedTapes).flatMap((key) =>
    (Object.keys(origins) as Book[]).map((book) => {
      const longest = [0, 0, 0, 0],
        work = [0, 0, 0, 0];
      let streak = 0;
      const { s, metrics } = playLineage(
        "live",
        book,
        (before, c, after) => {
          const r = before.realm;
          const dt = after.month - before.month;
          if (c.type === "advance" && c.activity === "cultivate") {
            streak += dt;
            longest[r] = Math.max(streak, longest[r]!);
          } else {
            streak = 0;
            if (c.type === "advance" && c.activity === "work") work[r] += dt;
          }
        },
        key as SampleSeed,
      );
      const { seed, left, pct, commands, result } = metrics;
      return {
        seed,
        book,
        commands,
        qiWork: work[0],
        qi: longest[0],
        foundation: longest[1],
        golden: longest[2],
        nascent: longest[3],
        nascentWork: work[3],
        skiff: s.tideLetters?.skiff?.month,
        roots: s.tideLetters?.roots?.month,
        light: s.tideLetters?.light?.month,
        bell: s.tideLetters?.bell?.month,
        left,
        pct,
        result,
      };
    }),
  );
}

export function lateReport() {
  return (["live", "fast"] as const).flatMap((profile) =>
    (Object.keys(late[profile].spring.bySeed) as LateSeed[]).flatMap((seed) =>
      (Object.keys(origins) as Book[]).map((book) => {
        let span = 0,
          longest = 0,
          count = 0,
          chain = 0;
        const choices: string[] = [];
        const { metrics } = playLineage(
          profile,
          book,
          (s, c, n) => {
            if (s.realm !== 3 || !s.nascentJourney.confluence) return;
            if (c.type === "advance" && c.activity === "cultivate") {
              span += n.month - s.month;
              longest = Math.max(longest, span);
              count = Math.max(count, ++chain);
            } else {
              span = chain = 0;
              if (c.type === "echoPractice") choices.push(c.choice);
              if (c.type === "lineage") choices.push(c.action);
            }
          },
          seed,
        );
        const { commands, months, left, pct, result } = metrics;
        return {
          profile,
          book,
          seed,
          commands,
          months,
          choices: choices.join("+"),
          longest,
          count,
          left,
          pct,
          result,
        };
      }),
    ),
  );
}
