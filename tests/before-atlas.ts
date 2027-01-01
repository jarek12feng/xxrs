import type { State } from "../src/core";

// v165–181 did not record first arrivals or learn accords in the volume
// battles. Keep older victory sources and deliberate corruption intact.
export function beforeAtlas(s: State) {
  const source = beforeInsights(s);
  delete source.qiJourney.volume!.house;
  delete source.qiJourney.volume!.trail;
  if (source.high) {
    delete source.high.routes;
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

// Fixtures stamped v182–187 can only contain the original 26 sites.
export function beforeChart(s: State) {
  const source = beforeInsights(s);
  delete source.qiJourney.volume!.house;
  const trail = source.qiJourney.volume!.trail;
  if (trail)
    for (const id of ["spring", "sluice", "shell", "well"] as const)
      delete trail[id];
  if (source.high) delete source.high.routes;
  return source;
}

// Pre-v194 saves have neither the active form nor a record of perfect pulses.
export function beforeInsights(s: State) {
  const source = structuredClone(s);
  if (source.high) delete source.high.homeward;
  const v=source.qiJourney.volume;
  if(v){
    delete v.mantra;
    delete v.flags.truePulse;
  }
  if(source.second)delete source.second.flags.trueCore;
  return source;
}
