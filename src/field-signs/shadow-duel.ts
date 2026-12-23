import { earnedName } from "../techniques/earned";
import {
  shadowGoals, goalsFor,
  canCommit,
  goalEffect,
  goalProgress,
  goalResult,
  goalReward,
  type Challenge,
  type ShadowGoal,
} from "./shadow-goal";
import { lastStand } from "./last-stand";
import { cultivationStageIndex } from "../progression";
import { masterBeat, breakSeal } from "./master-beats";
import { masters, isMaster, learnedCounter } from "./masters";
import {
  ascendantTrigger,
  resonance,
  type Rare,
  ascendants,
  signNames,
  combatArts,
  executeBattleAction,
  moves,
  startRealmBattle,
  type CombatArt,
  type TurnExchange,
  type Move,
} from "../combat";
import { chainWindow, gameArtContext, gameArts, readiness, tacticalPreview } from "../combat/game";
import { encounters } from "../expedition/content";
import { qiSites } from "../qi-journey/content";
import { activityInterruption } from "../scene-activity";
import type { State } from "../world";
import { hasFaced, shadowSigns, type Shadow } from "./shadow-record";

const [badger, python] = qiSites[0].enemies;
export const opponents = {
  ...masters,
  raider: { ...encounters[0]!, name: "劫药客", image: "/art/characters/raider.webp", hard: 78, force: 13 },
  badger: { ...badger, image: "/art/scene2d/redback-badger-v1.png", hard: 118, force: 17 },
  python: { ...python, image: "/art/scene2d/spring-python-v1.png", hard: 156, force: 17 },
};
export function shadowArt(foe: Shadow) {
  return isMaster(foe) ? masters[foe].art : signNames[shadowSigns[foe]];
}
export type Stroke = Move | CombatArt;
export type ShadowClaim = { foe: Shadow; strokes: Stroke[]; goal?: ShadowGoal; commits?: number[] };
const answers = { strike: "guard", guard: "discern", discern: "strike" } as const;
const shifts = {
  raider: {
    guard: "他借你出手的空门，抡起刀柄直砸肩井。",
    discern: "他踏上车辕，人影一分为二，只有一道压低了辕木。",
    strike: "他绕回车后，后腰被横木卡住了。",
  },
  badger: {
    guard: "岩獾蹬碎石块，团起背甲滚下山坡。",
    discern: "草丛乱晃，一道暗红的背影绕向身后。",
    strike: "它扑空后翻过身来，软腹正朝着你。",
  },
  python: {
    guard: "青蟒卷起整面水墙，蛇尾横扫而来。",
    discern: "潭中两颗蛇头同时昂起，只有左边泛起涟漪。",
    strike: "蛇尾绞住了断树，颈下白鳞一张一合。",
  },
};

export function canRehearse(s: State) {
  return s.adventure.step === "done" && !s.shortLoops.work && !activityInterruption(s);
}
export function openShadow(s: State, foe: Shadow, hard: boolean, goal?: ShadowGoal) {
  const e = opponents[foe];
  const realm = isMaster(foe) ? masters[foe].realm : 0;
  // The gate uses unscaled body/spirit units, including on the actual stone steps.
  const battle =
    foe === "seal"
      ? startRealmBattle({ realm: 0 }, readiness(s, 1).hp, hard ? e.hard : e.hp, 0)
      : startRealmBattle(s, readiness(s).hp, hard ? e.hard : e.hp, realm);
  const challenge: Challenge | undefined = goal ? { goal, count: 0, charged: false, note: "" } : undefined;
  return {
    challenge,
    answered: false,
    countered: false,
    bond: undefined as Rare | undefined,
    reversal: false,
    foe,
    hard,
    battle,
    previous: "none" as string,
    cast: undefined as {
      art?: CombatArt; high?: keyof typeof ascendants; setup: string;
      incoming: Move; before: number; damage: number;
    } | undefined,
    herbs: 3,
    outcome: "ongoing" as "ongoing" | "loss" | "win",
    technique: undefined as string | undefined,
    exchange: undefined as TurnExchange | undefined,
    line: "",
    miss: "",
  };
}
export type Bout = ReturnType<typeof openShadow>;
function facingCounter(r: Bout) {
  return r.hard && !r.countered && !isMaster(r.foe) && r.battle.enemy * 2 <= r.battle.maxEnemy!
    && Object.hasOwn(answers, r.previous);
}
export function shadowBeat(r: Bout) {
  const turn = r.battle.turn;
  if (isMaster(r.foe)) {
    const beat = masterBeat(r.foe, turn, r.previous, r.hard && r.battle.enemy * 2 <= r.battle.maxEnemy!);
    return { ...beat, tell: beat.title + " · " + beat.tell };
  }
  if (facingCounter(r)) return lastStand(r.foe, r.previous as Move);
  const e = opponents[r.foe];
  const index = turn % e.pattern.length;
  const shift = r.hard && turn % 2 === 1 && Object.hasOwn(answers, r.previous);
  const move = shift ? answers[r.previous as Move] : e.pattern[index]!;
  return { move, title: "", risk: "", undertow: false, tell: shift ? shifts[r.foe][move] : e.tells[index]! };
}
function context(s: State, r: Bout) {
  return gameArtContext(
    { ...s, herbs: r.herbs },
    {
      chain: isMaster(r.foe) ? chainWindow(r.battle) : undefined,
      previous: r.previous,
      opponent: r.foe === "seal" ? "array" : r.foe === "raider" || isMaster(r.foe) ? "human" : "beast",
      tell: shadowBeat(r).move,
    },
  );
}
export function shadowOptions(s: State, r: Bout) {
  const skills = gameArts(context(s, r));
  return [
    ...Object.entries(moves).map(([id, name]) => ({ id: id as Stroke, name, error: "", hint: "" })),
    ...skills.filter(
      (a) => isMaster(r.foe) || ["swordRush", "qiWave", "springBind", "vialStream"].includes(a.id),
    ),
  ];
}

function practiceExchange(s: State, r: Bout, move: Move, correct: boolean) {
  const phase = "exchange" as const;
  const { foe, battle } = r;
  if (facingCounter(r)) {
    return [{ phase, damage: correct ? 12 : -10, incoming: correct ? -8 : 12, note: "" }];
  }
  if (!isMaster(foe))
    return r.hard
      ? [{ phase, damage: correct ? 4 : -4, incoming: correct ? (foe === "raider" ? -2 : -6) : 4, note: "" }]
      : [];
  const counter = learnedCounter(s, foe, r.previous, move, battle.turn, correct);
  const effects = counter ? [{ phase, ...counter }] : [];
  if (s.realm > masters[foe].realm || !r.hard) return effects;
  const stage = cultivationStageIndex(s);
  effects.push({ phase, damage: stage * 2, incoming: -stage, note: "" });
  if (foe === "seal" && battle.turn % 3 === 2) {
    effects.push({
      phase,
      ...breakSeal(masterBeat(foe, battle.turn, r.previous, battle.enemy * 2 <= battle.maxEnemy!), move),
    });
  } else {
    const opening = correct && move === "strike" && (r.previous === "discern" || r.previous === "guard");
    effects.push({
      phase,
      damage: correct ? (opening ? 13 : 5) : -10,
      incoming: correct ? (foe === "qiu" ? -6 : foe === "gu" ? -8 : -13) : 8,
      note: "",
    });
  }
  return effects;
}

// As in the first practice, the array lends herbs. Only a verified completed sequence is recorded.
export function shadowStroke(s: State, r: Bout, id: Stroke, commit = false): Bout | null {
  if (commit && !canCommit(r)) return null;
  if (r.outcome !== "ongoing") return null;
  const choice = shadowOptions(s, r).find((o) => o.id === id);
  if (!choice || choice.error) return null;
  const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
  const move = art ? combatArts[art].move : (id as Move);
  const e = opponents[r.foe];
  const beat = shadowBeat(r);
  // The trial accepts the same alternative answers as the contest.
  const late = r.hard && r.battle.enemy * 2 <= r.battle.maxEnemy!;
  const alternative =
    r.foe === "gu" && (beat.undertow ? "strike" : beat.move === "guard" && late ? "strike" : "guard");
  const correct = beat.move === move || move === alternative;
  const sheltered = r.foe === "seal" && r.hard && r.battle.turn % 3 === 2 && move === "guard";
  const answered = correct || sheltered;
  const exposure = goalEffect(r.challenge, commit, move, !!art, answered);
  const holding = commit && r.challenge?.goal === "rush";
  const turn = executeBattleAction(r.battle, r.herbs, { resolution: "journey", turnLimit: 10 }, () => {
    const base = practiceExchange(s, r, move, correct);
    const quote = tacticalPreview(
      { ...s, herbs: r.herbs },
      {
        counterplay: { foe: r.hard ? context(s,r).opponent : "spar", realm: s.realm },
        battle: r.battle,
        move,
        effect: r.previous,
        rules: "standard",
        encounter: {
          hp: r.hard ? e.hard : e.hp,
          attack: r.hard ? e.force : e.attack,
          pattern: [beat.move],
          ...(alternative ? { responses: [beat.move, alternative] } : {}),
        },
        art: art ? { id: art, context: context(s, r) } : undefined,
        adjustments: exposure ? [...base, exposure] : base,
        retaliateOnDefeat: holding,
      },
    );
    // Holding the edge for the next blow cannot land a finisher, even against an old rival.
    return quote && holding ? { ...quote, damage: Math.min(quote.damage, r.battle.enemy - 1) } : quote;
  });
  if (!turn) return null;
  const swept = turn.outcome === "win" && turn.battle.turn === 1;
  const challenge = goalProgress(r, commit, move, answered, turn.remainingHerbs, swept);
  const saved = challenge?.goal === "herbs" ? challenge.count - r.challenge!.count : 0;
  const counter = isMaster(r.foe) && learnedCounter(s, r.foe, r.previous, move, r.battle.turn, correct);
  const high = s.treasures.ascendant?.active;
  const technique = earnedName(turn.exchange.note);
  const line =
    (counter
      ? "「" + shadowArt(r.foe) + "」"
      : correct
        ? "看破来势"
        : sheltered
          ? "护婴避印"
          : "错失「" + moves[beat.move] + "」时机") +
    " · " +
    choice.name +
    (technique ? " · " + technique : "") +
    (high && ascendantTrigger(high, r.previous, move) ? " · " + ascendants[high].art : "") +
    "　削势 " +
    turn.damage +
    " · 承伤 " +
    turn.incoming +
    (turn.healing ? " · 回气 " + turn.healing : "");
  return {
    ...r,
    battle: turn.battle,
    cast: {
      art, setup: r.previous, incoming: beat.move, before: r.battle.hp,
      damage: r.battle.enemy - turn.battle.enemy,
      high: high && ascendantTrigger(high, r.previous, move) ? high : undefined,
    },
    countered: r.countered || facingCounter(r),
    technique,
    exchange: turn.exchange,
    herbs: turn.remainingHerbs - saved,
    challenge,
    answered,
    bond: art ? resonance(context(s, r), move) : undefined,
    reversal: turn.outcome === "win" && r.battle.hp * 4 <= r.battle.maxHp!,
    previous: move,
    line: facingCounter(r) ? beat.title + (correct ? "已破" : "中招") + " · " + line
      : challenge?.note ? line + " · " + challenge.note : line,
    miss: correct || sheltered ? "" : beat.risk,
    outcome: turn.outcome,
  };
}
export function settleShadow(input: State, claim: ShadowClaim, id: string): State {
  if (
    !id ||
    input.seen.includes(id) ||
    !claim ||
    typeof claim.foe !== "string" ||
    !Object.hasOwn(opponents, claim.foe) ||
    !Array.isArray(claim.strokes) ||
    !claim.strokes.length ||
    claim.strokes.length > 10 ||
    !hasFaced(input, claim.foe) ||
    !canRehearse(input)
  )
    return input;
  const { foe, strokes, goal, commits } = claim;
  const previous = input.qiJourney.shadows?.[foe]?.best;
  if (goal !== undefined) {
    if (
      typeof goal !== "string" ||
      !Object.hasOwn(shadowGoals, goal) ||
      !previous ||
      !isMaster(foe) ||
      input.qiJourney.shadows?.[foe]?.vows?.some((v) => v.goal === goal) ||
      !Array.isArray(commits) ||
      !commits.length ||
      commits.length > strokes.length ||
      !commits.every(
        (n, i) => Number.isSafeInteger(n) && n >= 0 && n < strokes.length && (!i || commits[i - 1] < n),
      )
    )
      return input;
  } else if (commits !== undefined || (previous && previous <= strokes.length)) return input;
  let bout = openShadow(input, foe, true, goal);
  for (const stroke of strokes) {
    const next = shadowStroke(input, bout, stroke, commits?.includes(bout.battle.turn));
    if (!next) return input;
    bout = next;
  }
  if (bout.outcome !== "win" || goalResult(bout)) return input;
  const s = structuredClone(input);
  const records = (s.qiJourney.shadows ??= {});
  let text: string;
  if (goal && isMaster(foe)) {
    const vows = (records[foe]!.vows ??= []);
    const { hp, maxHp, turn } = bout.battle;
    vows.push({ goal, month: s.month, turns: turn, hp, maxHp: maxHp!, herbs: bout.herbs });
    const reward = goalReward(s, foe);
    s.stones += reward.amount;
    text =
      opponents[foe].name +
      " · 阵影试招「" +
      goalsFor(foe)[goal].name +
      "」，" +
      turn +
      "合。" +
      goalsFor(foe)[goal].end +
      reward.label +
      "。";
  } else {
    records[foe] = { ...records[foe], best: strokes.length };
    text =
      "破了" +
      opponents[foe].name +
      "的变招阵影，" +
      strokes.length +
      "合。" +
      (previous ? "上回最快也要" + previous + "合。" : "悟得「" + shadowArt(foe) + "」的收势。");
  }
  s.log.unshift({ month: s.month, kind: "story", text });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
