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
import tapes from "../docs/verification/lineage-1221/routes.json";

const origins = {
  spring: ["江长青", "wood", 2961362219, "sturdy", spring],
  blade: ["陆听松", "sword", 1688394030, "perceptive", blade],
  breath: ["谢归澜", "wood", 3900277394, "insightful", breath],
} as const;
export type Profile = keyof typeof tapes;
export type Book = keyof typeof origins;
type Edit = [number, number, Intent[]];
export function playLineage(
  profile: Profile,
  book: Book,
  observe?: (s: State, c: Intent, n: State) => void,
) {
  const [name, path, seed, aptitude, original] = origins[book];
  const steps = original.slice() as Intent[];
  // Positions refer to the original creation-to-ending tape.
  const edits = tapes[profile][book] as unknown as Edit[];
  for (const [i, count, add] of [...edits].reverse())
    steps.splice(i, count, ...add);
  let s = createGame(name, path, seed, aptitude, "male");
  let burned = 0,
    seeks = 0,
    failures = 0,
    longest = 0,
    streak = 0,
    longestMonths = 0,
    span = 0,
    foundation = 0;
  for (const [index, c] of steps.entries()) {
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
