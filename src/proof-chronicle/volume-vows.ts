import type { State } from "../world";
import { swornVow, vowInjuryLimit } from "./rules";
import { vowRecoilText } from "./content";

export const commitments = {
  shelter: "断潮若弃腕绳，反噬一伤",
  witness: "剪去私印或扣下订药，反噬一伤",
  keeping: "背约取髓、先夺简或扣药，反噬一伤",
};
export function warning(s: State, deed: "rope" | "seal" | "drug" | "ore") {
  const oath = swornVow(s);
  const broken =
    deed === "ore"
      ? oath === "keeping"
      : deed === "rope"
        ? oath === "shelter"
        : deed === "seal"
          ? oath === "witness"
          : oath === "keeping" || oath === "witness";
  return broken ? " · 违誓反噬一伤" : "";
}
// The bottle at this port belongs to Han, not the customer of the old
// Li Zhao story. Do not issue the old customer's letter or fabricate a fact.
export function settleVolumeVow(before: State, after: State) {
  const b = after.qiJourney.volume;
  if (!b || !before.second || !after.second) return;
  const c = after.foundationJourney.cliff;
  const breach =
    (!before.second.flags.snatch &&
      after.second.flags.snatch &&
      warning(before, "ore")) ||
    (!before.second.flags.cut &&
      after.second.flags.cut &&
      c?.entry === "tamper" &&
      warning(before, "seal")) ||
    (before.second.scene === "split" &&
      after.second.scene === "letter" &&
      !c?.turns?.includes("rope") &&
      warning(before, "rope")) ||
    (before.high &&
      !before.high.marks.includes("drugStolen") &&
      after.high?.marks.includes("drugStolen") &&
      warning(before, "drug"));
  if (!breach) return;
  const text = vowRecoilText(after.injury < vowInjuryLimit);
  after.injury = Math.min(vowInjuryLimit, after.injury + 1);
  b.last += " " + text;
  after.log.unshift({ month: after.month, kind: "warning", text });
  after.log = after.log.slice(0, 180);
}
