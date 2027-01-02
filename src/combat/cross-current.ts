import type { ArtContext, CombatTool } from "./arts";
import type { Ascendant } from "./ascendant";
import type { trialBeat } from "./trial";
import { moves, type CombatAdjustment, type Move } from "./types";

// Read the existing impact roll independently of the left/right opening.
// Nothing is drawn when inspecting a move or resuming a battle.
const currents = [
  {
    name: "横劲锁身",
    move: "strike",
    school: "blade",
    tool: "剑或梭",
    action: "反击",
  },
  {
    name: "重浪压脉",
    move: "guard",
    school: "spring",
    tool: "瓶、钟、砚或印",
    action: "守势",
  },
  {
    name: "暗流绕背",
    move: "discern",
    school: "breath",
    tool: "索、镜或珠",
    action: "辨影",
  },
] as const;
const affinity: Record<CombatTool | Ascendant, Move> = {
  sword: "strike",
  tideBlade: "strike",
  sky: "strike",
  bell: "guard",
  vial: "guard",
  tideSeal: "guard",
  jade: "guard",
  cord: "discern",
  mirror: "discern",
  spiritPearl: "discern",
};

// Base combat units. Sustained trials carry injuries into the next wave.
const force: Record<string, number> = {
  rank: 60,
  spider: 36,
  lord: 20,
  trial: 22,
  pulse: 32,
  flow: 38,
  bell: 33,
  seals: 42,
  storm1: 30,
  storm2: 30,
  storm3: 30,
  domain: 62,
  fourth: 52,
  testSky: 62,
  split: 44,
  protect: 44,
  mark: 44,
};

// A decisive exchange always needs a command, even on rolls without a
// secondary current. Inspecting or resubmitting auto cannot advance the seed.
export function decisiveFight(key: string) {
  return (
    Object.hasOwn(force, key) ||
    [
      "hunter",
      "snake",
      "seekShard",
      "seekRoot",
      "claim",
      "frost",
      "bone",
      "inverted",
      "spine",
      "threshold",
      "huntHorn",
      "jade",
      "sky",
      "etch",
      "shadow",
      "temperSword",
      "temperVial",
    ].includes(key)
  );
}

export function counterTurn(key: string, turn: number) {
  return decisiveFight(key) && turn % 3 === 1;
}

export function requireCounter(
  list: {
    id: string;
    hint: string;
    blocked: string;
    pauseForAim?: boolean;
    advice?: string;
  }[],
  key: string,
  turn: number,
) {
  if (!counterTurn(key, turn)) return;
  const auto = list.find((a) => a.id === "auto");
  if (!auto) return;
  auto.pauseForAim = true;
  auto.advice = "";
  auto.hint = auto.hint.includes("不导流") ? "不导流 · " : "";
  auto.blocked = list.some((a) => a.id === "wardLeft")
    ? "亲自截招或换式"
    : "看清来势，亲自出招";
}

export function autoCurrentHint(
  key: string,
  current: ReturnType<typeof crossCurrent>,
) {
  if (!decisiveFight(key)) return "";
  return current ? "不截夹劲" : "险招须亲接";
}

export function crossCurrent(
  beat: ReturnType<typeof trialBeat>,
  roll: number,
  previous: string,
) {
  if (!beat?.impact || !force[beat.key]) return;
  const sign = currents[roll % 5];
  if (!sign) return;
  const ready = beat.prepare === previous;
  const early = ["rank", "lord", "spider"].includes(beat.key);
  const counter = early
    ? sign.move === "strike"
      ? "听松灵剑"
      : sign.move === "guard"
        ? "归元灵瓶"
        : "归元息"
    : sign.tool;
  return {
    ready,
    ...sign,
    force: force[beat.key]!,
    tell: sign.name + " · " + sign.action + "可卸劲",
    hint:
      (ready
        ? "截准可破两招。"
        : "未蓄势，下回先用" + moves[beat.prepare] + "。") +
      counter +
      "能减伤。",
  };
}

type Adjustment = Extract<CombatAdjustment, { phase: "exchange" }>;
export function meetCurrent(
  current: ReturnType<typeof crossCurrent>,
  c: ArtContext,
  move: Move,
  aimed?: boolean,
  relic?: Ascendant | null,
): Adjustment | undefined {
  if (!current) return;
  const matches = (tool: CombatTool | Ascendant) =>
    affinity[tool] === current.move;
  const tool = c.tools.some(matches) || (relic && matches(relic));
  const trained = c.mainActive && c.main === current.school;
  if (aimed) {
    const power = Math.floor(current.force / 3);
    return {
      phase: "exchange",
      damage: (trained && c.main === "blade" ? power : 0) + (tool ? power : 0),
      incoming:
        (trained && c.main === "breath" ? -power : 0) - (tool ? power : 0),
      recovery: trained && c.main === "spring" ? power : 0,
      note:
        current.name +
        "·截断夹劲" +
        (tool ? "·借器反震" : "") +
        (trained ? "·本门应势" : ""),
    };
  }
  const answered = move === current.move;
  const cover = (tool ? 3 : 0) + (trained ? 2 : 0) + (answered ? 3 : 0);
  const weight = aimed === false ? 12 : 10 - cover;
  const incoming = Math.ceil((current.force * weight) / 10);
  return {
    phase: "exchange",
    incoming,
    damage: -Math.ceil(incoming / 3),
    note:
      current.name +
      "·" +
      (aimed === false
        ? "反噬伤脉"
        : [tool && "御器", trained && "本门心法", answered && "卸劲"]
            .filter(Boolean)
            .join("、") || "夹劲透体"),
  };
}
