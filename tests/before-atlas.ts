import type { State } from "../src/core";

// v165–181 did not record first arrivals or learn accords in the volume
// battles. Keep older victory sources and deliberate corruption intact.
export function beforeAtlas(s: State) {
  const source = structuredClone(s);
  delete source.qiJourney.volume!.trail;
  if (source.high) {
    delete source.high.heart;
    delete source.high.inscriptions;
    delete source.high.disclosures;
  }
  if (source.victoryArts) {
    source.victoryArts = source.victoryArts.filter(
      ({ origin }) => origin !== "journey" && origin !== "heaven",
    );
    if (!source.victoryArts.length) delete source.victoryArts;
  }
  return source;
}
