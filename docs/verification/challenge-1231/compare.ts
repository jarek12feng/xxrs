import { writeFileSync } from "node:fs";
import {
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../../../src/core";
import { offers } from "../../../src/first-volume/rules";
import { view } from "../../../src/second-volume/rules";
import { highView } from "../../../src/high-realms/rules";

const signs: Record<string, [string, string, RegExp]> = {
  idol: ["guard", "strike", /石屑落/],
  lord: ["strike", "discern", /倒飞/],
  trial: ["discern", "strike", /影合/],
  pulse: ["guard", "discern", /逆行/],
  bell: ["guard", "discern", /向内/],
  seals: ["discern", "strike", /消融/],
};
function duel(s: State) {
  const v = s.qiJourney.volume!;
  return s.realm === 0
    ? v.scene === "duel"
      ? v.foe
      : null
    : s.realm === 1
      ? s.second!.duel?.foe
      : s.high!.duel?.source;
}
function losses(s: State) {
  return s.realm === 0
    ? s.qiJourney.volume!.loss
    : s.realm === 1
      ? s.second!.losses
      : s.high!.losses;
}
export const comparisons = ["种子,主修,战局,打法,结果,合数,耗草,截阵次数"];
export function compare(s: State, main: string, seed: number) {
  const key = duel(s);
  if (!key || !signs[key]) return;
  const [lead, answer, rule] = signs[key]!;
  if (process.argv[3] && seed === 1231)
    writeFileSync(
      process.argv[3] + "/" + main + "-" + key + ".json",
      JSON.stringify(s),
    );
  for (const mode of ["自动", "循招", "截阵", "误击"]) {
    let t = s,
      count = 0,
      strikes = 0;
    while (duel(t) === key) {
      const phase = count % 3;
      let action = "auto";
      if (mode !== "自动") {
        const page = t.realm >= 2 ? highView(t) : undefined;
        const options =
          page?.list ?? (t.realm === 1 ? view(t).list : offers(t));
        if (!phase)
          action =
            key === "seals"
              ? page!.frame.tell.includes("灵息四散")
                ? "gatherFlow"
                : "ventFlow"
              : lead;
        else if (phase === 1) {
          if (mode === "循招") action = answer;
          else {
            action = options.find(
              (a) =>
                a.id.startsWith("ward") &&
                rule.test(a.text) === (mode === "截阵"),
            )!.id;
            strikes++;
          }
        } else if (key === "seals") {
          const tell = page!.frame.tell;
          action = tell.includes("守势化劲可散")
            ? "guard"
            : tell.includes("凝神辨影可散")
              ? "discern"
              : "strike";
        }
      }
      const next = dispatch(t, {
        type: "volume",
        id: "compare-" + count,
        action,
        step: t.qiJourney.volume!.step,
      });
      if (t === next || ++count > 12 || !validState(next))
        throw Error([main, seed, key, action].join("/"));
      t = migrateSave(JSON.parse(JSON.stringify(next)))!;
    }
    comparisons.push(
      [
        seed,
        main,
        key,
        mode,
        losses(t) === losses(s) ? "胜" : "负",
        count,
        s.herbs - t.herbs,
        strikes,
      ].join(","),
    );
  }
}
