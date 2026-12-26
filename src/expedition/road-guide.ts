import { yuArchive } from "../timeline/cultivators";

/** 药路的图摊与渡尺在同一月交接，旧账、图角和同行约定由下一任照办。 */
export function roadGuide(s: { month: number }) {
  return yuArchive(s) ? "渡尺传人" : "郁青";
}

export function guideActor(s: { month: number }) {
  return yuArchive(s) ? "/art/foundation-journey/ferry-guard.webp" : undefined;
}
