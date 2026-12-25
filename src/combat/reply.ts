import { combatArts, type CombatArt } from "./arts";
import { flank, flankTell, flankTurn, type Field } from "./flank";
import { readPattern } from "./read-back";
import type { BattleState, Move } from "./types";

export function openingFlow(version: number) {
  if (version >= 156) return { flow: "open" as const, flanks: "watch" as const };
  if (version >= 155) return { flow: "open" as const, flanks: true as const };
  return version >= 153 ? { flow: "open" as const } : {};
}

// The same defence can answer the same stance twice. Only an exact
// sequence of actions (including named arts) gives away the next attack.
export function prediction(b?: BattleState | null, field?: Field) {
  const trap = b && field && flank(b, field);
  return trap?.waiting ?? readCadence(b, field);
}
function readCadence(b?: BattleState | null, field?: Field) {
  if (!b?.flow || !b.cadence) return;
  const known = readPattern(b.cadence);
  if (known) {
    if (
      (field === "furnace" ||
        (field === "storm" && "kind" in b && b.kind === "tribulation")) &&
      b.cadence.split(".").every((x) => x === known)
    )
      return;
    return known;
  }
  // The six-beat tidal puzzle and the short rift telegraph their
  // basic sequence. Following those tells is itself the solution.
  if ((field === "sea" || field === "rift") && !mixedSequence(b)) return;
  const [first, second, third, again, follow] = b.cadence.split(".");
  if (
    first === again &&
    second === follow &&
    first !== second &&
    first !== third &&
    second !== third
  )
    return third;
}

export function mixedSequence(b: BattleState) {
  return b.cadence?.split(".").some((id) => Object.hasOwn(combatArts, id));
}

const states = {
  sea: "潮声循你先前的脚步折回",
  duel: "对方脚尖一转，已抢在你习惯的落点上",
  vault: "阵心随你换了两次方位，亮纹提前合拢",
  furnace: "石臂循旧辙压住药槽",
  storm: "焦痕又亮了，余雷正循原路追来",
  rift: "雷影循着旧痕迎上来",
};
function cue(b: BattleState, field: Field) {
  return field === "furnace" && "kind" in b && b.kind === "outer"
    ? "石瓣沿着水痕迎上来"
    : states[field];
}
export function replyTell(b: BattleState | null | undefined, field: Field) {
  const trap = b && flank(b, field);
  const key = trap?.waiting ?? readCadence(b, field);
  if (!key) {
    if (
      b?.flow &&
      field === "storm" &&
      "kind" in b &&
      b.kind === "practice" &&
      b.turn < 2
    )
      return "浮雷护阵，前两合失手只能透入三成劲力。";
    return "";
  }
  const name =
    key === "strike"
      ? "反击"
      : key === "guard"
        ? "守势"
        : key === "discern"
          ? "辨影"
          : combatArts[key as CombatArt]?.name;
  if (!name) return "";
  if (trap) return flankTell(trap, name, b?.flanks === "watch");
  const risk =
    field === "furnace"
      ? "会沾上黑沫"
      : field === "storm"
        ? "会引来余雷"
        : "会遭借力反打";
  return cue(b!, field) + "。再用" + name + risk + "，换势破招可卸力。";
}

// Apply before retaliation and healing. Even a read attack can finish,
// protect, discharge an imprint or consume a catalyst.
export function counterTurn(
  b: BattleState,
  field: Field | undefined,
  move: Move,
  art: CombatArt | undefined,
  correct: boolean,
  damage: number,
  incoming: number,
) {
  if (!field) return;
  const trap = flank(b, field);
  if (trap)
    return flankTurn(trap, b.enemy, move, art, correct, damage, incoming);
  const key = readCadence(b, field);
  if (!key) {
    if (
      b.flow &&
      b.turn < 2 &&
      !correct &&
      (field === "rift" ||
        (field === "storm" && "kind" in b && b.kind === "practice"))
    ) {
      return {
        damage: Math.max(1, Math.floor(damage * 0.3)),
        incoming,
        note: "浮雷未散，劲力落在外圈。",
      };
    }
    return;
  }

  if (key !== (art ?? move)) {
    if (!correct) return;
    return {
      damage: field === "storm" ? damage : damage + 10,
      incoming: Math.max(0, incoming - 6),
      note: "你临阵换势，卸开来劲。",
    };
  }
  if (
    correct &&
    damage >= b.enemy &&
    field === "storm" &&
    !readPattern(b.cadence)
  )
    return;
  const repeatedPair = !!readPattern(b.cadence);
  const force = field === "storm" ? 0.28 : repeatedPair ? 0.1 : 0.15;
  const risk =
    field === "storm"
      ? 30
      : field === "furnace"
        ? 9
        : field === "duel"
          ? 19
          : 16;
  return {
    damage: Math.max(1, Math.floor(damage * force)),
    incoming:
      incoming +
      (move === "guard" ? Math.ceil(risk / 2) : risk) +
      (repeatedPair ? 6 : 0),
    note: cue(b, field) + "，这一手只透过部分劲力。",
  };
}
