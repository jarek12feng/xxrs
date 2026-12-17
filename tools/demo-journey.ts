import {
  createGame,
  dispatch,
  hasFoundationRecipe,
  type Intent,
  type State,
} from "../src/core";
import { ascensionOptions } from "../src/ascension/rules";
import { rejectedActionReason } from "../src/action-diagnostics";
import { encounters } from "../src/expedition/content";
import { roadError } from "../src/road";
import { passSolutions } from "../src/pass-solutions";
import {
  qiNarrativeActive,
  qiNarrativeNext,
} from "../src/qi-journey/narrative";
import { qiEnemy, type QiAction } from "../src/qi-journey/rules";
import { qiExpectedMove } from "../src/qi-journey/tactics";
import { retreatPlan } from "../src/retreat";
import { foundationStep } from "./foundation-playthrough";
import { admissionStep } from "./initiation-policy";
import { openingRun } from "./opening-pace";

const routes = {
  spring: {
    trial: "medicine",
    relic: "vial",
    entry: "enter:medicine",
    crossing: "drawRoots",
    pass: "medicine",
  },
  blade: {
    trial: "sect",
    relic: "sword",
    entry: "enter:sword",
    crossing: "cutWater",
    pass: "sword",
  },
  breath: {
    trial: "wander",
    relic: "vial",
    entry: "enter:array",
    crossing: "holdBreath",
    pass: "array",
  },
} as const;
type Main = keyof typeof routes;
type Step = { input: Intent; game: State };
const qi = (action: QiAction): Intent => ({ type: "qiJourney", action });

function journeyStep(s: State, main: Main): Intent {
  const q = s.qiJourney;
  const { trial, entry, crossing } = routes[main];
  if (s.pending || q.cultivation.work || qiNarrativeActive(s))
    return foundationStep(s);
  if (s.ascension) {
    if (s.ascension.step === 3) {
      const proof = foundationStep(s);
      return proof.type === "proofChronicle"
        ? proof
        : { type: "ascension", action: "commit" };
    }
    const method = ascensionOptions(s).find((o) => !o.error && !o.strain);
    if (!method) throw Error("未备齐行功条件");
    return { type: "ascension", action: method.id };
  }
  if (q.valleyTrial)
    return qi(
      q.valleyTrial.lured
        ? "valley:harvest"
        : q.valleyTrial.observed
          ? "valley:lure"
          : "valley:observe",
    );
  if (q.duel) {
    const foe = qiEnemy(s)!;
    return qi(qiExpectedMove(s, foe.identity, foe.pattern));
  }
  if (q.node === 2) return qi(q.gates ? "meridian" : crossing);
  if (s.injury) return { type: "advance", activity: "rest", months: s.injury };
  if (!q.cultivation.middle && s.qi === 119 && s.study >= 2)
    return qi("cultivation:begin");
  if (
    !q.cultivation.middle ||
    q.gates === 2 ||
    q.essence ||
    (q.gates && !hasFoundationRecipe(s))
  ) {
    const action = foundationStep(s);
    if (action.type === "break" || action.type === "proofChronicle")
      return { type: "ascension", action: "start" };
    if (action.type === "advance" && action.activity === "work")
      return { ...action, months: 3 };
    if (action.type === "advance" && action.activity === "cultivate")
      return { ...action, months: retreatPlan(s, "long").batchMonths };
    return action;
  }
  const earn: Intent = { type: "advance", activity: "work", months: 3 };
  if (s.qi < 240 && q.gates)
    return {
      type: "advance",
      activity: "cultivate",
      months: retreatPlan(s, "long").batchMonths,
    };
  if (s.study < 2) return { type: "advance", activity: "study", months: 2 };
  if (s.sense < 8) return { type: "advance", activity: "meditate", months: 3 };
  if (main === "blade" && s.mastery < 4)
    return { type: "advance", activity: "train", months: 3 };
  if (s.herbs < (main === "spring" ? 10 : 4))
    return s.stones >= 8 ? { type: "supplies" } : earn;
  if (s.stones < 10) return earn;
  if (s.foundation < (q.gates ? 24 : 18))
    return { type: "prepare", kind: "retreat" };
  if (q.gates) {
    if (!s.journey.known.includes("guard"))
      return s.stones < 20 ? earn : { type: "learn", technique: "guard" };
    if (!s.growth.training.guard)
      return s.stones < 12
        ? earn
        : { type: "trainTechnique", technique: "guard" };
    if (s.journey.support !== "guard")
      return { type: "equip", technique: "guard" };
  }
  const progress = q.preparations[q.gates]![trial];
  if (trial === "sect" && s.journey.branch === "none") return admissionStep(s)!;
  if (trial === "sect" && !progress && s.journey.contribution < 2)
    return { type: "duty", duty: "herbs" };
  if (trial === "medicine" && !q.people.scout) return qi("person:scout");
  if (!progress) return qi(`prep:${trial}:prepare`);
  if (progress === 1)
    return qi(`prep:${trial}:${q.gates ? "careful" : "orbit"}`);
  if (progress === 2) return qi(`prep:${trial}:trial`);
  return qi((main === "spring" && qiNarrativeNext(s)) || entry);
}

// Counts track commands only. Each path uses one fixed policy and current combat cues.
export function demoJourney(main: Main) {
  const steps: Step[] = [];
  let game = createGame("陆知微", "wood", 42, "insightful", "male");
  function send(input: Intent) {
    if (steps.length >= 350)
      throw Error(
        `${main} 超过游程上限，第${game.month}月 ${JSON.stringify(input)}`,
      );
    const next = dispatch(game, { ...input, id: "demo-" + (steps.length + 1) });
    if (next === game) {
      const error =
        input.type === "road"
          ? roadError(game, input.action)
          : rejectedActionReason(game, input);
      throw Error(
        `${main} #${steps.length + 1} 月${game.month} 修为${game.qi} 石${game.stones} 草${game.herbs} ${JSON.stringify(input)} ${error}`,
      );
    }
    game = next;
    steps.push({ input, game });
  }
  // openingRun uses a female hero. Replay only its inputs on the App's male character.
  for (const { input } of openingRun(main, true).steps) send(input);
  const relic = routes[main].relic;
  send({ type: "learning", choice: relic });
  send({ type: "equipRelic", relic });
  send({
    type: "expedition",
    action: relic === "vial" ? "returnCurrent" : "severCurrent",
  });
  while (!game.realm) send(journeyStep(game, main));
  send({ type: "wayfaring", action: { kind: "study" } });
  if (main === "breath") {
    for (const action of ["market", "examineLedger", "pass"] as const)
      send({ type: "road", action });
  }
  send({ type: "road", action: "holdWindTrace" });
  while (game.stones < encounters[2].cost)
    send({ type: "advance", activity: "work", months: 1 });
  send({ type: "expedition", action: "enter" });
  const pattern = encounters[2].pattern;
  while (game.expedition.duel)
    send({
      type: "expedition",
      action: pattern[game.expedition.duel.turn % pattern.length]!,
    });
  if (main === "spring") while (game.herbs < 6) send({ type: "supplies" });
  const pass = passSolutions[routes[main].pass];
  for (const action of [
    pass.prepare,
    pass.finish,
    "lookout",
    "survey",
  ] as const)
    send({ type: "road", action });
  send({
    type: "foundationJourney",
    action: { kind: "meetHeroine", method: "insight" },
  });
  send({
    type: "foundationJourney",
    action: { kind: "travel", destination: "ferry", mode: "flight" },
  });
  return { steps, finish: game, report: journeyReport(steps) };
}

function milestone(before: State, after: State) {
  if (!before.journey.main && after.journey.main) return "主修";
  if (before.expedition.cleared !== after.expedition.cleared)
    return ["护车", "古阵取签", "守阵"][after.expedition.cleared - 1];
  if (!before.journey.equipped && after.journey.equipped) return "装配";
  if (
    !before.qiJourney.cultivation.middle &&
    after.qiJourney.cultivation.middle
  )
    return "小周天";
  if (!before.qiJourney.essence && after.qiJourney.essence)
    return after.qiJourney.gates ? "凝元晶髓" : "凝露草";
  if (before.qiJourney.gates !== after.qiJourney.gates)
    return after.qiJourney.gates === 1 ? "淬脉" : "凝元";
  if (!hasFoundationRecipe(before) && hasFoundationRecipe(after))
    return "遗府丹方";
  if (!before.pills && after.pills) return "筑基丹";
  if (before.qi < 360 && after.qi === 360) return "圆满";
  if (!before.realm && after.realm) return "筑基";
  if (!before.adventure.road.surveyed && after.adventure.road.surveyed)
    return "记路";
  if (
    before.foundationJourney.heroine.meeting !==
    after.foundationJourney.heroine.meeting
  )
    return "勘路";
  if (before.wayfaring.swordFlight !== after.wayfaring.swordFlight)
    return after.wayfaring.swordFlight === "learned" ? "首次御剑" : "试剑坡";
}

function journeyReport(steps: Step[]) {
  const milestones = [],
    interruptions = [],
    repetitions = [];
  const keys = steps.map((s) => JSON.stringify(s.input));
  for (const [i, { game, input }] of steps.entries()) {
    const before = steps[i - 1]?.game;
    if (!before) continue;
    const { month, stones, herbs, qi, realm, pending } = game;
    const step = i + 1;
    const label = milestone(before, game);
    if (label)
      milestones.push({ label, step, month, stones, herbs, qi, realm });
    if (pending && before.pending?.id !== pending.id)
      interruptions.push({ step, month, input, event: pending.kind });
    // Record uninterrupted runs, including a repeated two-command sequence such as brace/harvest.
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
