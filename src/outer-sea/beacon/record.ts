import type { State } from "../../world";

export type Hearing = "question" | "charge";
export type Verdict = "public" | "family";
export type MirrorUse = "fleet" | "glass";
export interface LampRecord {
  foundAt: number;
  heard?: true;
  seal?: true;
  rope?: true;
  rescue?: "slack" | "haul";
  rescuedAt?: number;
  partner?: "su" | "wen";
  learned?: true;
  evidence?: true;
  hearing?: Hearing;
  verdict?: Verdict;
  filedAt?: number;
  mirror?: MirrorUse;
  mountedAt?: number;
}

export function validLamp(s: State) {
  const r = s.outerSea.lamp;
  if (!r || s.realm < 2 || !s.outerSea.met || s.outerSea.cleared !== 2) return false;
  const dated = (m: unknown, start: number) =>
    typeof m === "number" && Number.isSafeInteger(m) && m >= start && m <= s.month;
  if (!dated(r.foundAt, 0)) return false;
  for (const key of ["heard", "seal", "rope", "evidence", "learned"] as const)
    if (Object.hasOwn(r, key) && r[key] !== true) return false;
  if ((r.seal || r.rope) && !r.heard) return false;
  if (Object.hasOwn(r, "rescue") || Object.hasOwn(r, "partner") || Object.hasOwn(r, "rescuedAt")) {
    if (
      !dated(r.rescuedAt, r.foundAt) ||
      !r.seal ||
      !r.rope ||
      !["slack", "haul"].includes(r.rescue!) ||
      !["su", "wen"].includes(r.partner!)
    )
      return false;
    if (
      r.partner === "su" &&
      (s.social?.gender !== "male" ||
        s.goldenStory?.reunion?.metAt == null ||
        s.goldenStory.reunion.metAt > r.rescuedAt! ||
        !s.goldenStory.companionLetters?.includes(4))
    )
      return false;
  }
  if (r.evidence && !r.rescue) return false;
  if (r.learned && !r.verdict) return false;
  if (Object.hasOwn(r, "hearing") && (!r.evidence || !["question", "charge"].includes(r.hearing!))) return false;
  if (Object.hasOwn(r, "verdict") || Object.hasOwn(r, "filedAt"))
    if (!r.hearing || !["public", "family"].includes(r.verdict!) || !dated(r.filedAt, r.rescuedAt!)) return false;
  if (Object.hasOwn(r, "mirror") || Object.hasOwn(r, "mountedAt"))
    if (!r.verdict || !["fleet", "glass"].includes(r.mirror!) || !dated(r.mountedAt, r.filedAt!)) return false;
  return true;
}

// The two craftspeople keep working while the player is away.
export function finishedMirror(s: State) {
  const r = s.outerSea.lamp;
  return r?.mountedAt !== undefined && s.month > r.mountedAt ? r.mirror : undefined;
}

export const firstLampLetter = "return-lamp:night";
export function reliefMonth(s: State) {
  const first = s.correspondence.letters.find((l) => l.id === firstLampLetter);
  return first ? first.received + 3 : undefined;
}
export function reliefReady(s: State) {
  const month = reliefMonth(s);
  return month !== undefined && s.month >= month;
}
export const mirrorSense = 2;
export const fleetHerbs = 1;
export const surgePower = 6;
