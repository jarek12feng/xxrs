import { cultivationStageIndex } from "../progression";
import { masterBeat, breakSeal } from "./master-beats";
import { masters, isMaster, learnedCounter } from "./masters";
import {
  signNames,
  combatArts,
  executeBattleAction,
  moves,
  startRealmBattle,
  type CombatArt,
  type Move,
} from "../combat";
import { gameArtContext, gameArts, readiness, tacticalPreview } from "../combat/game";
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
export type ShadowClaim = { foe: Shadow; strokes: Stroke[] };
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
export function openShadow(s: State, foe: Shadow, hard: boolean) {
  const e = opponents[foe];
  const realm = isMaster(foe) ? masters[foe].realm : 0;
  // The gate uses unscaled body/spirit units, including on the actual stone steps.
  const battle =
    foe === "seal"
      ? startRealmBattle({ realm: 0 }, readiness(s, 1).hp, hard ? e.hard : e.hp, 0)
      : startRealmBattle(s, readiness(s).hp, hard ? e.hard : e.hp, realm);
  return {
    foe,
    hard,
    battle,
    previous: "none" as string,
    herbs: 3,
    outcome: "ongoing" as "ongoing" | "loss" | "win",
    line: "",
    miss: "",
  };
}
export type Bout = ReturnType<typeof openShadow>;
export function shadowBeat(r: Bout) {
  const turn = r.battle.turn;
  if (isMaster(r.foe)) {
    const beat = masterBeat(r.foe, turn, r.previous, r.hard && r.battle.enemy * 2 <= r.battle.maxEnemy!);
    return { ...beat, tell: beat.title + " · " + beat.tell };
  }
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
    ...skills.filter((a) => isMaster(r.foe) || ["swordRush", "qiWave", "springBind", "vialStream"].includes(a.id)),
  ];
}

function practiceExchange(s: State, r: Bout, move: Move, correct: boolean) {
  const phase = "exchange" as const;
  const { foe, battle } = r;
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
export function shadowStroke(s: State, r: Bout, id: Stroke): Bout | null {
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
  const turn = executeBattleAction(r.battle, r.herbs, { resolution: "journey", turnLimit: 10 }, () =>
    tacticalPreview(
      { ...s, herbs: r.herbs },
      {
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
        adjustments: practiceExchange(s, r, move, correct),
      },
    ),
  );
  if (!turn) return null;
  const sheltered = r.foe === "seal" && r.hard && r.battle.turn % 3 === 2 && move === "guard";
  const counter = isMaster(r.foe) && learnedCounter(s, r.foe, r.previous, move, r.battle.turn, correct);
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
    "　削势 " +
    turn.damage +
    " · 承伤 " +
    turn.incoming +
    (turn.healing ? " · 回气 " + turn.healing : "");
  return {
    ...r,
    battle: turn.battle,
    herbs: turn.remainingHerbs,
    previous: move,
    line,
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
  const { foe, strokes } = claim;
  const previous = input.qiJourney.shadows?.[foe]?.best;
  if (previous && previous <= strokes.length) return input;
  let bout = openShadow(input, foe, true);
  for (const stroke of strokes) {
    const next = shadowStroke(input, bout, stroke);
    if (!next) return input;
    bout = next;
  }
  if (bout.outcome !== "win") return input;
  const s = structuredClone(input);
  const records = (s.qiJourney.shadows ??= {});
  records[foe] = { ...records[foe], best: strokes.length };
  const text =
    "破了" +
    opponents[foe].name +
    "的变招阵影，" +
    strokes.length +
    "合。" +
    (previous ? "上回最快也要" + previous + "合。" : "悟得「" + shadowArt(foe) + "」的收势。");
  s.log.unshift({ month: s.month, kind: "story", text });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
