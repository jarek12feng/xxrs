import { heartMemory } from "./heart-mirror";
import type { State } from "../world";
import type { Screening } from "../presentation/cinema";
import { heroPoseArt } from "../presentation/art";
export function volumeFilm(old: State, s: State): Screening | undefined {
  if (old.life !== s.life || old.status !== "alive" || s.status === "dead")
    return;
  if (old.qiJourney.volume?.scene === "wave" && s.qiJourney.volume?.scene === "shore")
    return { kind: "stillRiver" };
  if (s.realm > old.realm) {
    const gained = s.limit - old.limit;
    return {
      kind: s.realm === 3 ? "nascent" : s.realm === 2 ? "golden" : "foundation",
      beforeSeated: heroPoseArt(old, "meditate"),
      ...(gained > 0 && gained % 12 === 0 ? { years: gained / 12 } : {}),
    };
  }
  if (
    old.foundationJourney.bond === "promised" &&
    s.foundationJourney.bond === "covenant"
  )
    return {
      kind: "vow",
      variant: "map",
      vowAttire: s.realm === 2 ? "golden" : undefined,
    };
  const a = old.high,
    b = s.high;
  if (!a || !b) return;
  if (a.end === "none" && b.end !== "none") return { kind: b.end };
  if (!a.duel && b.duel?.source === "north" && !a.tries)
    return { kind: "north", tideArray: false };
  if (a.scene === b.scene) return;
  if (a.scene === "return" && b.scene === "lamp") return { kind: "homecoming" };
  if (b.scene === "moon") return { kind: "cloudWall" };
  if (b.scene === "witness") return { kind: "conclave" };
  if (b.scene === "heart" && !a.marks.includes("storm"))
    return {
      kind: "heart",
      ...(s.social.gender === "male"
        ? { mirror: heartMemory(s) }
        : { memories: ["ferry", a.marks.includes("lostWen") ? "charred" : a.marks.includes("wen") ? "needle" : "box", a.marks.includes("skill") ? "blade" : "leaf"] as const }),
    };
  if (
    a.scene === "truthSky" &&
    b.scene === "note" &&
    b.marks.includes("teachMap")
  )
    return { kind: "farewell", partner: "su", variant: "map" };
  if (b.scene === "summit")
    return { kind: "halfGate", nearDark: a.marks.includes("shame") };
  if (b.scene === "one" && a.scene === "half")
    return { kind: "return" };
  if ((b.scene === "gate" || b.scene === "separateTide") && a.scene === "one")
    return { kind: s.social.gender === "male" && b.homeward?.child ? "oneness" : "gate" };
}
