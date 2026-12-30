import { moves, type Move } from "./types";
import { trialBeat } from "./trial";

const signs = {
  human: {
    guard: "一步踏实，劲力直压中门",
    strike: "前势已尽，回气慢了一线",
    discern: "虚影交错，真身藏在后面",
  },
  beast: {
    guard: "伏身蓄力，迎面猛扑",
    strike: "扑势过头，腹下空了一瞬",
    discern: "妖气分作数道，来处难辨",
  },
  array: {
    guard: "灵压骤沉，四面合拢",
    strike: "两股灵力之间裂开一线",
    discern: "重影层叠，明暗正倒转",
  },
};
const shape = {
  guard: "沉劲",
  strike: "空隙",
  discern: "虚影",
};

// Both views use the same public intent. A veiled strike stays veiled even
// when the player opens the explanation. Trial warnings are public one turn early.
export function readSigns(
  kind: keyof typeof signs,
  move: Move,
  hidden: boolean,
  skill?: string,
  beat?: ReturnType<typeof trialBeat>,
) {
  const name = skill ? skill + " · " : "";
  const now = hidden ? "气机未明" : signs[kind][move];
  if (beat?.impact)
    return {
      tell: beat.name + " · " + signs.array[beat.answer],
      reading: beat.clue,
    };
  const warning = beat
    ? "　" +
      beat.name +
      "将至 · " +
      shape[beat.prepare] +
      "之后有" +
      shape[beat.answer]
    : "";
  return {
    tell: name + now + warning,
    reading:
      (hidden ? "气机未明" : "此招可用" + moves[move] + "拆解") +
      (beat ? "。若要反制，" + beat.clue : ""),
  };
}
