import { suAttire } from "../presentation/su-attire";
import { foundationCompanionArt } from "../foundation-journey/companion-art";
import type { State } from "../world";

/** The old travel poses face right. The three long-sleeved outfits face left. */
export function suFigure(s: State) {
  const v = s.second!;
  if (s.high) {
    const key = s.high.scene;
    return {
      src:
        key === "vow"
          ? suAttire.ceremony
          : ["tea", "promise", "bed", "beyond"].includes(key)
            ? suAttire.jade
            : suAttire.tide,
      mirror: false,
    };
  }
  switch (v.scene) {
    case "ceremony":
      return { src: suAttire.ceremony, mirror: false };
    case "letter":
    case "heart":
    case "medicine":
    case "award":
      return { src: suAttire.jade, mirror: false };
    case "shoreMap":
    case "threshold":
    case "cliff":
    case "split":
    case "moon":
    case "pool":
    case "gift":
    case "ring":
      return { src: suAttire.tide, mirror: false };
    case "chart":
    case "invite":
      return {
        src: v.flags.snatch
          ? "/art/companionship/shentinglan-disagree.webp"
          : "/art/foundation-journey/shentinglan-reunion.webp",
        mirror: true,
      };
    default:
      return {
        src: foundationCompanionArt(
          s,
          v.scene === "ferry" || v.scene === "division" ? "work" : "travel",
        ),
        mirror: true,
      };
  }
}
