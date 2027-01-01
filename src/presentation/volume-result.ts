import type { State } from "../world";
import { wallet } from "../economy/holdings";
import { rivals } from "../first-volume/encounters";
import { guardianFor } from "../combat/guardians";

export type ChoiceContext = {
  before: State;
  action: string;
  label?: string;
  image: string;
  title: string;
  actor?: string;
};

export function volumeFight(s: State) {
  const v = s.qiJourney.volume;
  return (
    s.high?.duel ?? s.second?.duel ?? (v?.scene === "duel" ? v : undefined)
  );
}

// A spar can end on points even if both fighters still have qi.
// Use the recorded outcome for both the last motion and the receipt.
export function volumeFinish(before: State, after: State, action: string) {
  const old = before.qiJourney.volume,
    v = after.qiJourney.volume;
  if (
    !old ||
    !v ||
    before.life !== after.life ||
    v.step !== old.step + 1 ||
    after.status !== "alive" ||
    after.pending ||
    after.social.scene ||
    action === "run" ||
    action === "withdraw" ||
    !volumeFight(before)
  )
    return;
  if (volumeFight(after) && !(old.scene === "duel" && v.foe !== old.foe))
    return;
  const lost =
    old.scene === "duel"
      ? v.loss > old.loss
      : before.high
        ? after.high && after.high.losses > before.high.losses
        : before.second &&
          after.second &&
          after.second.losses > before.second.losses;
  return lost ? "loss" : "win";
}

// The receipt belongs to one accepted step. Never repeat a command to produce a report.
export function volumeResult(
  choice: ChoiceContext,
  after: State,
  destination: string,
) {
  const { before, action, label, image, title, actor } = choice;
  const old = before.qiJourney.volume,
    v = after.qiJourney.volume;
  if (
    !old ||
    !v ||
    before.life !== after.life ||
    old.step + 1 !== v.step ||
    after.status !== "alive" ||
    after.pending ||
    after.social.scene
  )
    return;
  const fight = volumeFight(before),
    next = volumeFight(after);
  const left = action === "run" || action === "withdraw";
  const outcome = volumeFinish(before, after, action);
  if (fight && (outcome || (left && !next))) {
    const first = old.scene === "duel";
    const lost = outcome === "loss";
    const foe = first
      ? rivals[old.foe][0]
      : guardianFor(actor || "", before.high?.duel?.source)?.name || actor || title;
    const count = fight.turn + (left ? 0 : 1);
    const [story, move, ...news] = v.last.split("\n");
    const detail = move?.startsWith("末招 · ") ? move : "";
    const body = detail ? [story, ...news].join("\n") : v.last;
    return {
      image,
      title: foe,
      heading: left ? "撤出交锋" : lost ? "落败" : "得胜",
      kind: left ? "withdraw" : lost ? "loss" : "win",
      body,
      detail,
      gain: v.feedback,
      rounds:
        first && !left && !next ? "" : count ? "交手 " + count + " 合" : "",
      destination,
    };
  }
  if (fight || next || !v.last || before.realm !== after.realm) return;
  // Simple travel, dedicated visit scenes and routine work already have their own handoff.
  const home =
    v.scene === "home" &&
    old.scene !== "home" &&
    !["letter", "tea", "visit", "cross", "orbit", "lamp", "cart"].includes(
      old.scene,
    ) &&
    !["back", "settleIn", "pass", "pick", "cutKit", "fundBottle"].includes(
      action,
    ) &&
    !/^job\d+$/.test(action);
  const changed = before.high
    ? before.high.scene !== after.high?.scene
    : before.second && before.second.scene !== after.second?.scene;
  if (
    !home &&
    !(
      changed &&
      (after.stones !== before.stones ||
        after.estate?.upper !== before.estate?.upper ||
        after.estate?.supreme !== before.estate?.supreme ||
        after.goldenCore.pills !== before.goldenCore.pills ||
        after.nascentSoul.pills !== before.nascentSoul.pills ||
        after.nascentSoul.marrow !== before.nascentSoul.marrow ||
        after.injury > before.injury ||
        after.herbs !== before.herbs ||
        after.pills !== before.pills ||
        v.cue === "failure")
    )
  )
    return;
  return {
    image,
    title,
    heading: label || "事毕",
    body: v.last,
    gain: v.feedback,
    detail: "",
    kind: v.cue === "failure" ? "loss" : "story",
    rounds: "",
    destination,
  };
}
export type VolumeResultData = NonNullable<ReturnType<typeof volumeResult>>;

export function balances(before: State, after: State) {
  const lines = [];
  if (before.herbs !== after.herbs) lines.push("现有灵草 " + after.herbs);
  if (before.pills !== after.pills) lines.push("筑基丹 " + after.pills);
  if (before.stones !== after.stones)
    lines.push("余 " + wallet(after) + "灵石");
  return lines.join("　");
}
