import type { Intent, State } from "../src/core";
import { play } from "../docs/verification/first-volume-1228/play";

const routes = {
  spring: [7553, "fair"],
  blade: [1937, "fair"],
  breath: [63211, "cold"],
} as const;
type Step = { input: Intent; game: State };

// The full game continues after landing. Record the demo through the landing command.
export function demoJourney(main: keyof typeof routes) {
  const steps: Step[] = [];
  const [seed, style] = routes[main];
  let start!: State;
  play(main, seed, style, undefined, (before, input, game) => {
    if (before.qiJourney.volume?.scene === "land") return;
    start ??= before;
    steps.push({ input, game });
  });
  const finish = steps.at(-1)?.game;
  if (finish?.qiJourney.volume?.scene !== "land")
    throw Error(main + " 未抵达首次御剑的落点");
  return { start, steps, finish, report: journeyReport(start, steps) };
}

function milestone(before: State, after: State) {
  const from = before.qiJourney.volume!, to = after.qiJourney.volume!;
  if (from.scene === "wave" && to.scene === "shore") return "断缆";
  if (!before.journey.main && after.journey.main) return "主修";
  if (from.scene === "cross" && to.scene !== "cross") return "过险弯";
  if (!before.journey.equipped && after.journey.equipped) return "装配";
  if (from.scene === "orbit" && to.scene === "home") return "小周天";
  if (before.qiJourney.gates !== after.qiJourney.gates)
    return after.qiJourney.gates === 1 ? "淬脉" : "凝元";
  if (!before.pills && after.pills) return "筑基丹";
  if (before.qi < 360 && after.qi === 360) return "圆满";
  if (from.scene !== "knock" && to.scene === "knock") return "叩关";
  if (before.realm === 0 && after.realm === 1) return "筑基";
  if (from.scene === "flight" && to.scene === "land") return "首次御剑";
}

function journeyReport(start: State, steps: Step[]) {
  const milestones = [],
    interruptions = [],
    repetitions = [];
  const keys = steps.map(({ input }) => input.type === "volume" ? input.action : JSON.stringify(input));
  for (const [i, { game, input }] of steps.entries()) {
    const before = steps[i - 1]?.game ?? start;
    const { month, stones, herbs, qi, realm } = game;
    const step = i + 1;
    const label = milestone(before, game);
    if (label)
      milestones.push({ label, step, month, stones, herbs, qi, realm });
    const event = game.qiJourney.volume!.scene;
    if (event !== before.qiJourney.volume!.scene && ["letter", "tea", "visit", "appointment"].includes(event))
      interruptions.push({ step, month, input, event });
    // Record uninterrupted runs, including a repeated two-command sequence such as work/pick.
    for (const [width, minimum] of [
      [1, 2],
      [2, 3],
    ] as const) {
      if (
        keys[i] === keys[i - width] ||
        (width === 2 && keys[i] === keys[i + 1])
      )
        continue;
      let end = i + width;
      while (end < keys.length && keys[end] === keys[end - width]) end++;
      const count = Math.floor((end - i) / width);
      if (count >= minimum)
        repetitions.push({
          step,
          count,
          inputs: steps.slice(i, i + width).map((s) => s.input),
        });
    }
  }
  return { milestones, interruptions, repetitions };
}
