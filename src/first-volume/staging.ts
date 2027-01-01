import { heroBattlePose } from "../presentation/art";
import type { Choice } from "./actions";
import type { Volume } from "./state";

export function takesThirdSword(v: Volume) {
  return !v.flags.betray || !!v.flags.peiPaid || v.economy.north === "pei";
}

export function fieldPose(v: Volume, landing = "", retreating = false) {
  if (v.scene === "duel") return heroBattlePose(v.prev || "guard");
  if (v.scene === "land" && landing === "pei" && takesThirdSword(v)) return "guard";
  if (v.scene === "flight" || (v.scene === "land" && !landing)) return "flight";
  if (v.scene === "knock" || v.scene === "orbit" ||
      (v.scene === "home" && (retreating || v.cue === "routine-cultivate"))) return "meditate";
  if (v.scene === "promise" || (v.scene === "home" && v.cue === "minor-break")) return "settle";
  if (v.scene === "cross") return "guard";
  return "idle";
}

// Keep the original price, deadline warning and reason an action is unavailable.
export function practiceChoice(choices: Omit<Choice, "run">[]) {
  return choices.find(a => a.id === "learn" || a.id === "sit" || a.id === "orbit");
}
