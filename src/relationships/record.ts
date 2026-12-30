import type { State } from "../world";

export const relationshipMarks = [
  "sentTide",
  "keyWait",
  "separateShores",
  "heNote",
  "heDeclined",
  "sharedLamp",
  "sharedFire",
  "returnTea",
  "ownPractice",
];
export function validReplies(s: State, version: number) {
  const v = s.high!,
    has = (key: string) => v.marks.includes(key);
  if (
    version >= 189 &&
    v.diveBy &&
    v.diveBy > s.month + (has("sentTide") ? 42 : 36)
  )
    return false;
  if (!relationshipMarks.some(has)) return true;
  if (version < 189) return false;
  if (
    has("keyWait") &&
    (s.realm !== 3 ||
      v.power < 600 ||
      !has("qinTrial") ||
      !has("qinOpen") ||
      !has("qinGift") ||
      !has("forgive") ||
      has("lie") ||
      s.social.bonded)
  )
    return false;
  if (
    has("separateShores") &&
    (!has("stage3") ||
      !s.social.bonded ||
      v.bond !== "none" ||
      s.foundationJourney.bond !== "promised")
  )
    return false;
  if (
    has("sentTide") &&
    ((s.realm === 2 && v.power < 599) || (!has("ink") && !has("qinReturn")))
  )
    return false;

  if (
    (has("heNote") || has("heDeclined")) &&
    (!(has("heHelp") || has("hePeace")) || (has("heNote") && has("heDeclined")))
  )
    return false;
  if (
    has("ownPractice") &&
    (v.bond === "none" || has("sharedLamp") || has("sharedFire"))
  )
    return false;
  if (
    (has("sharedLamp") && v.bond !== "su") ||
    (has("sharedFire") && v.bond !== "qin")
  )
    return false;
  return !has("returnTea") || has("sharedLamp") || has("sharedFire");
}
