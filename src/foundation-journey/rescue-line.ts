import type { Move } from "../combat";
import type { FoundationJourney } from "./state";
import type { State } from "../world";

export type RescueLine = "slack" | "held" | "answered";

// The second phrase is also present in receipts from before the rope was drawn on the field.
export const heldLineNote = "你踩住外桩，归绳上的白布结悬了起来。";
export const answeredLineMark = "归绳稳住，内外应讯";

export function rescueExchangeReading(duel: NonNullable<FoundationJourney["duel"]>, move: Move) {
  if (duel.id !== "rescue" || duel.ruleset !== 2) return "";
  if (move === "guard") return heldLineNote;
  if (move === "discern" && duel.effect === "guard") return "石隙里连亮两点，你趁内侧回牵拆开支点。";
  return "";
}

export function recordedRescueLine(text: string): RescueLine {
  if (text.includes(answeredLineMark)) return "answered";
  if (text.includes(heldLineNote)) return "held";
  return "slack";
}

export function insideRescuer(s: State) {
  if (s.foundationJourney.target !== "companion") return "闻岑";
  return s.social.gender === "male" ? "苏婉宁" : "尹照川";
}

export function rescueReturn(s: State, line: RescueLine) {
  const who = insideRescuer(s);
  switch (line) {
    case "answered":
      return {
        scene: `程砚把绳头递到你手里。石隙里的灯连闪两下，${who}从里头回牵，白布结在你掌边轻轻跳了两下。`,
        speech: `认得么？就是你们上回一齐拆支点的那两下。${who}还守着里头那端，我替你看住外桩。`,
      };
    case "held":
      return {
        scene: "外桩还系着你上回稳住的白布结。程砚用靴底压住桩脚，把留给你握的那截绳拍干净。",
        speech: "你稳绳的时候，我看见石室那边把灯举起来了。下回布结一悬，就抬头往石隙里看一眼。",
      };
    case "slack":
      return {
        scene: "归绳垂在外桩下，白布结沾了一层石粉。程砚收起松绳，给你腾出桩边的落脚处。",
        speech: `看这白布结，垂在地上，绳那头有劲也传不过来。${who}在石室里，我在这儿等你。`,
      };
  }
}
