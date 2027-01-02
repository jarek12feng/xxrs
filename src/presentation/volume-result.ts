import type { State } from "../world";
import { wallet } from "../economy/holdings";
import { rivals } from "../first-volume/encounters";
import { guardianFor, inOreMine } from "../combat/guardians";
import { isRetreat } from "../high-realms/retreat";
import { heroPoseArt } from "./art";

// The retreat has already been settled. Only the handoff to a different
// scene needs a cue. Staying in the same chamber keeps the normal controls.
const departures: Record<string, [string, string]> = {
  roads: ["石门外有三缕灵气，各往一方。", "推门，辨认三处灵脉"],
  invite: ["展开旧图，断潮崖上那道水痕又亮了。", "赴断潮崖之约"],
  flow: ["周天将合，三股逆流却在腕间相撞。", "探一探长风的来路"],
  core: ["山风穿窗而入，吹开了那卷旧图。", "回听松山收起旧图"],
  auction: ["沧澜拍帖上，铜骨一栏画着一道青雷。", "去沧澜看引雷铜骨"],
  onePlace: ["你睁开眼。千里之外，还有一双眼没闭上。", "循旧痕探看分念"],
  twoPlaces: ["掌中两道印痕同时发烫。远处，雷声重叠在一起。", "分念察看两处雷云"],
  windLetter: ["信末的年款还认得清。离乡多少年了？", "重看信上的年月"],
};

export type ChoiceContext = {
  before: State;
  action: string;
  label?: string;
  image: string;
  title: string;
  actor?: string;
  visitor?: { src: string; mirror: boolean };
};

// An outing can end without changing the chapter scene. Leave the last
// exchange at the stop until the player chooses to go back.
function returnFromVisit(before: State, after: State, action: string) {
  const old = before.high, now = after.high;
  if (old && now) {
    if (old.trip && !now.trip) {
      if (old.trip.place === "paths" || action === "back" || action === "leaveTrail") return;
      return before.realm === 3 ? "收回分念" : "循原路返回";
    }
    if (old.council?.visit && !now.council?.visit && action !== "fold") return "收起会帖";
    if (old.raid && !now.raid && action !== "back") return "收势离开";
    if (old.scene === now.scene || old.trip || old.raid || old.council?.visit) return;
    if (old.scene === "oldBlade") return "随阵旗入山";
    if (old.scene === "surrender") return "收剑下山";
    if (old.scene === "reckoning") return "回看三宗会帖";
    if (now.scene === "lands" && ["valley", "stele", "furnace"].includes(old.scene)) return "收回分念";
    return;
  }
  const v = before.second, next = after.second;
  if (!v || !next) return;
  if (v.family && !next.family && action !== "leaveTrail") return "收起家书";
  if (v.scene === next.scene || v.family || next.family) return;
  if (v.scene === "cartRoad" && next.scene === "peak") return "御剑回试剑坡";
  if (v.scene === "fourth" || (v.scene === "westGate" && action !== "back")) return "回剑冢取晶";
  if (v.scene === "herbBed") return "回谷中寻药心";
  if (v.scene === "tea" || v.scene === "ceremony") return "回静室";
  if (next.scene === "river" && ["father", "oldForge", "needle", "shoreMap", "verdict"].includes(v.scene))
    return "回无名渡";
}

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
      returnLabel: first && old.foe === "hunter" ? "循山路回洞府" :
        !before.high && inOreMine(before.second?.duel?.source) ? "回静室稳脉" : undefined,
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
    !["letter", "tea", "visit", "cross", "orbit", "lamp", "cart", "debts"].includes(
      old.scene,
    ) &&
    !["back", "settleIn", "pass", "pick", "cutKit", "fundBottle"].includes(
      action,
    ) &&
    !/^job\d+$/.test(action);
  const changed = before.high
    ? before.high.scene !== after.high?.scene
    : before.second && before.second.scene !== after.second?.scene;
  const target = after.high?.scene ?? after.second?.scene;
  const departure = changed && target && after.month > before.month &&
    (before.high ? isRetreat(action) : action === "practice" || action === "quick")
    ? departures[target] : undefined;
  if (departure) return {
    image: "/scenes/moon-terrace.png", title: "闭关 · 收功", heading: "出关",
    body: v.last, gain: v.feedback, detail: "", kind: "story", rounds: "",
    destination, departure, hero: heroPoseArt(after, "idle"),
  };
  const returnLabel = returnFromVisit(before, after, action);
  if (returnLabel) return {
    image, title, heading: label || title, body: v.last, gain: v.feedback,
    detail: "", rounds: "", kind: v.cue === "failure" ? "loss" : "story",
    destination, returnLabel, visitor: action === "slay" ? undefined : choice.visitor,
  };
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
