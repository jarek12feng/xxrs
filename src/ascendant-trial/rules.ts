import { ascendants, type Ascendant } from "../combat";
import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { enterTrial, trialTurn, type Stroke } from "./duel";

export type AscendantAction =
  { kind: "awaken"; item: Ascendant; strokes: Stroke[] } | { kind: "attune"; item: Ascendant | null };

export function trialLock(s: State) {
  return (
    activityInterruption(s) ||
    (s.adventure.step !== "done" ||
    s.shortLoops.work ||
    s.rift?.phase === "active" ||
    s.ascension ||
    (s.realm === 3 && s.nascentSoul.ability !== "done")
      ? "先了结眼前之事"
      : "")
  );
}
export function shrineLock(s: State, item: Ascendant) {
  if (s.realm < 2) return "结丹后，砚池才会映出山影";
  if (item === "jade") {
    if (s.realm === 2 && !s.conclave.stage && !s.treasures.artifacts.length)
      return "以一件出战法宝引动砚池，或修至金丹中期";
  } else {
    if (s.realm < 3 || s.nascentJourney.growth.cultivation < 600) return "元婴中期，才能望见天外梭门";
    if (s.treasures.ascendant?.active !== "jade") return "须以出战的山河砚定住断门";
  }
  return "";
}

export function ascendantError(s: State, a: AscendantAction) {
  const lock = trialLock(s);
  if (lock) return lock;
  const collection = s.treasures.ascendant;
  if (a.kind === "attune") {
    if (!collection || (a.item !== null && !collection.won.includes(a.item))) return "未得此宝";
    return collection.active === a.item ? "御使未变" : "";
  }
  if (a.item !== "jade" && a.item !== "sky") return "未知宝物";
  if (collection?.won.includes(a.item)) return "此宝已认主";
  const error = shrineLock(s, a.item);
  if (error) return error;
  // A trial is local until the player takes the prize. Recalculate the entire bounded path.
  let r = enterTrial(s, a.item);
  if (!Array.isArray(a.strokes) || !a.strokes.length || a.strokes.length > r.limit) return "守阵未破";
  for (const id of a.strokes) {
    const next = trialTurn(s, r, id);
    if (!next) return "招式未能接续";
    r = next;
  }
  return r.outcome === "win" ? "" : "守阵未破";
}

export function applyAscendant(s: State, a: AscendantAction) {
  const t = s.treasures;
  if (a.kind === "awaken") {
    t.ascendant = { won: [...(t.ascendant?.won ?? []), a.item], active: a.item };
  } else {
    t.ascendant!.active = a.item;
  }
  const def = a.item && ascendants[a.item];
  t.last = def
    ? def.tier + "「" + def.name + "」" + (a.kind === "awaken" ? "认主，已出战。" : "已出战。") + def.hint
    : "灵宝归匣，仍可随时重新御使。";
}
