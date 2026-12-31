import type { State } from "../world";
import { opponent, rivals } from "../first-volume/encounters";
import { yanHere } from "../first-volume/ledger";
import type { Foe } from "../first-volume/state";
import { opponents, type Enemy } from "../second-volume/opponents";
import { response, weakness, threat } from "./encounter";
import { fit, recommendedForm } from "./scouting";
import { learned, lessons, chambers, type Chamber } from "./lessons";
import { inner, missed, visibleLead } from "./trail";
import { nextTrail } from "../high-realms/shortcuts";

export interface Approach {
  id: string;
  blocked: string;
  foe?: Enemy | { name: string; kind: string };
}
export interface Challenge {
  id: string;
  name: string;
  kind: string;
}

// Only identify a fight the player can already see. Never inspect a pending roll.
export function challenges(
  s: State,
  options: readonly Approach[] = [],
): Challenge[] {
  const v = s.qiJourney.volume;
  if (!v || v.scene === "duel" || s.second?.duel || s.high?.duel) return [];
  if (s.second || s.high) {
    const foes = new Map<string, Challenge>();
    // All three rhythms are visible before calling lightning. They share a single loadout.
    if (
      s.high?.scene === "heart" &&
      !s.high.trip &&
      options.some((a) => a.id === "break" && !a.blocked)
    ) {
      for (const [i, name] of ["首雷", "次雷", "末雷"].entries()) {
        const id = "storm" + (i + 1);
        foes.set(id, { id, name, kind: "array" });
      }
    }
    // No loadout changes are allowed after stepping through the gate.
    if (
      s.high?.scene === "gate" &&
      !s.high.trip &&
      options.some((a) => !a.blocked && a.id === "knock")
    )
      foes.set("split", { id: "split", name: "裂界关", kind: "array" });
    for (const { id, foe, blocked } of options) {
      if (!foe || blocked) continue;
      const enemy = typeof foe === "string" ? opponents[foe] : foe;
      const key = typeof foe === "string" ? foe : id;
      foes.set(key, { id: key, name: enemy.name, kind: enemy.kind });
    }
    return [...foes.values()];
  }
  const road: Partial<Record<typeof v.scene, Foe[]>> = {
    trial:
      s.journey.branch === "none"
        ? ["marten", "copper"]
        : ["marten", "guard", "copper"],
    lamp: ["pei"],
    cart: ["gong"],
    track: ["badger"],
    spring: v.scene === "spring" && yanHere(s) ? ["yan", "snake"] : ["snake"],
    work: !v.flags.hunter && !s.injury ? ["hunter"] : [],
    friends:
      !v.flags.win2 && (!v.flags.blood || v.flags.atoned) && !s.injury
        ? [v.flags.win1 ? "rank" : "banner"]
        : [],
    forge: v.flags.taught || s.stones >= 24 ? ["smith"] : [],
    knife: v.book === "burn" || v.book === "bed" ? [] : ["duan"],
    door: [v.flags.guardian ? "lord" : "idol"],
    ridge: ["chi"],
    coffer:
      !v.flags.key && (!v.flags.late || s.month + 3 < v.economy.swallow)
        ? ["race"]
        : [],
  };
  return (road[v.scene] ?? []).map((id) => ({
    id,
    name: rivals[id][0],
    kind: opponent({ foe: id, economy: v.economy }).kind,
  }));
}

export function counsel(s: State, foe: Challenge, known: ReadonlySet<string>) {
  const notes = new Map<
    string,
    { rank: number; local: boolean; counters: boolean }
  >();
  for (const key of known) {
    const { local, counters } = response(s, foe.id, foe.kind, key);
    notes.set(key, { local, counters, rank: fit(s, foe.id, foe.kind, key) });
  }
  return {
    notes,
    best: recommendedForm(s, foe.id, foe.kind, notes),
    hint: weakness(threat(foe.id, foe.kind)).hint,
  };
}

const continuations = new Map<string, string[]>();
for (const [key, lesson] of Object.entries(lessons)) {
  const list = continuations.get(lesson.pair) ?? [];
  list.push(key);
  continuations.set(lesson.pair, list);
}

// Follow a rubbing inward to its prize, or find the form that this one
// completes. Pairing is directional: the successor is the form to prepare.
export function onward(s: State, key: string) {
  const door = Object.hasOwn(chambers, key) ? inner[key as Chamber] : undefined;
  const candidates = continuations.get(key) ?? [];
  const eligible = (k: string) =>
    visibleLead(s, k) && !learned(s, k) && !missed(s, k);
  const other =
    candidates.find((k) => eligible(k) && Object.hasOwn(chambers, k)) ??
    candidates.find(eligible);
  return {
    door: door && eligible(door) ? door : undefined,
    other,
    shortcut:
      s.high && learned(s, key) && Object.hasOwn(chambers, key)
        ? nextTrail(s, key)
        : "",
  };
}
