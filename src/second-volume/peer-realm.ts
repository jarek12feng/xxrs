import { rivalCoreDelay } from "../conclave/old-debt/mirror";
import { rivalFate } from "../conclave/old-debt/fate";
import { cast, chronicled, ids, tier, type Peer } from "../economy/peers/house";
import { companionMilestone } from "../golden-story/companion";
import { qinLife } from "../qin-zhaowan/history";
import { lifeAt, lives, luLife } from "../timeline/cultivators";
import { opponentRealmName, type OpponentRealm } from "../realm-pressure";
import type { State } from "../world";
import { peiAtFord } from "../arena/pei-path";

const ranks = ["炼气", "筑基", "金丹", "元婴"] as const;
const byName = new Map<string, Peer>(ids.map((key) => [cast[key][0], key]));

// The same identity is used for a speaker, a witness and a duel opponent.
// Before the later volumes the forge and return visits follow dated biographies.
export function peerRealm(s: State, name: string) {
  const h = s.high;
  const key = byName.get(name);
  if (h && key) {
    if (key === "student" && !h.lives?.student) return;
    // A pre-trial save can still contain her own three-gate crossing.
    if (key === "qin" && h.passage?.wife === "qin") return "元婴";
    return ranks[tier(s, key)];
  }
  const biography = key && chronicled(key);
  if (biography) return lifeAt(biography, s.month).stage;
  switch (name) {
    case "裴逐风":
      if (peiAtFord(s)) return "金丹";
      break;
    case "贺崇": {
      if (
        s.nascentJourney?.war?.fight?.field === "he" ||
        s.nascentJourney?.fourth?.duel
      )
        return "元婴";
      const fate = rivalFate(s);
      if (fate && "ascendedBy" in fate) return "元婴";
      if (s.realm === 3 || s.conclave?.rival || s.conclave?.depth)
        return "金丹";
      const notice = s.outerSea?.notice;
      return notice != null && s.month >= notice + rivalCoreDelay(s)
        ? "金丹"
        : "筑基";
    }
    case "阮芷":
      return s.realm >= 2 ? "金丹" : "筑基";
    case "阙行舟":
      return "元婴";
    case "苏婉宁":
      return companionMilestone(s)?.id === 4 ? "金丹" : "筑基";
    case "秦照晚":
      return qinLife(s.proofChronicle?.entries ?? [], s.month).stage;
    case "俞枭":
      return lifeAt(lives.xiao, s.month).stage;
    case "陆迟":
      return lifeAt(luLife(s), s.month).stage;
    case "郁青":
      return lifeAt(lives.yu, s.month).stage;
    case "郁晚舟":
      return lifeAt(lives.wan, s.month).stage;
  }
}

// A scripted challenge can have a different strength from its caster.
export function duelTitle(
  s: State,
  foe: OpponentRealm & { name: string; kind: string },
) {
  const realm = foe.kind === "human" && peerRealm(s, foe.name);
  const power = opponentRealmName(foe);
  return realm && realm !== ranks[foe.realm]
    ? `${foe.name} · ${realm}　招势如${power}`
    : `${foe.name} · ${power}`;
}
