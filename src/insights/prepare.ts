import type { State } from "../world";
import type { VolumeCommand } from "../first-volume/rules";
import { learned, lessons } from "./lessons";
import { trigger, strengths, guide } from "./combat";

export function canPrepare(s: State) {
  const v = s.qiJourney.volume,
    h = s.high;
  if (
    !v ||
    !s.journey.main ||
    s.status !== "alive" ||
    s.pending ||
    s.ascension ||
    s.social.scene ||
    s.crossing ||
    s.second?.duel ||
    h?.duel ||
    ["duel", "knock", "endure"].includes(v.scene)
  )
    return false;
  if (Object.values(v.shallows ?? {}).some((a) => a.result === "trying"))
    return false;
  if (h)
    return (
      !h.trip?.detour &&
      !h.drafts?.some((d) => d.key === h.trip?.place) &&
      !h.raid &&
      !h.council?.visit &&
      !h.scene.startsWith("storm") &&
      ![
        "finish",
        "afterbolt",
        "crossing",
        "lotusDuel",
        "beyond",
        "navigate",
        "stayConfirm",
        "otherGate",
        "split",
      ].includes(h.scene)
    );
  return s.second ? s.second.scene !== "end" : v.scene !== "done";
}
// Preparation is a loadout change, never a zero-month world tick.
export function prepareInsight(s: State, c: VolumeCommand) {
  const v = s.qiJourney.volume;
  if (
    !v ||
    !c.id ||
    s.seen.includes(c.id) ||
    v.step !== c.step ||
    !canPrepare(s)
  )
    return s;
  const key = c.action.slice("insight-".length);
  if (key === "off" ? !v.mantra : !learned(s, key) || key === v.mantra)
    return s;
  const next = structuredClone(s),
    b = next.qiJourney.volume!;
  next.seen = [...s.seen, c.id].slice(-512);
  b.step++;
  if (key === "off") delete b.mantra;
  else b.mantra = key;
  b.cue = "discern";
  const route = key === "off" ? null : guide(key, strengths(s, key));
  b.feedback =
    key === "off"
      ? "收起秘境所悟"
      : "参悟「" +
        lessons[key]!.name +
        "」 · " +
        (route?.finish || trigger(key)) +
        "破招";
  return next;
}
