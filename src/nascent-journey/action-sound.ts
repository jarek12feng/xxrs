import type { State } from "../core";
import type { SoundCue } from "../sound-cues";
import { parseField } from "./old-sites";
import type { NascentJourneyAction } from "./rules";

export function nascentJourneySound(before: State, after: State, action: NascentJourneyAction): SoundCue {
  const from = before.nascentJourney, to = after.nascentJourney;

  const fight = from.starRecovery?.fight;
  const nextFight = to.starRecovery?.fight;
  if (!fight && nextFight) return "array-open";
  if (fight && action.kind === "leaveStar") return fight.step >= 6 ? "failure" : "step";
  if (fight && action.kind === "starSide") return "discovery";
  if (fight && action.kind === "starTurn") {
    if (fight.mode === "recovery") {
      if (!nextFight) {
        if (fight.step < 8 || after.injury > before.injury) return "failure";
        if (after.injury < 6 || (!from.starRecovery?.side && to.starRecovery?.side)) return "closure";
        return "step";
      }
      if (nextFight.step === fight.step) return "failure";
    }
    return action.move ?? "discern";
  }
  if (!from.ending.snapshot && to.ending.snapshot) return "array-open";
  if (from.ending.outcome === "none" && to.ending.outcome === "stay") return "closure";
  if (!from.ending.legacy.landed && to.ending.legacy.landed) return "step";
  if (from.ending.legacy.gift === "none" && to.ending.legacy.gift !== "none") return "handover";
  if (!from.pilgrimage.monument && to.pilgrimage.monument) return "inheritance";
  const field = parseField(action.kind);
  if (field) {
    const [site, operation] = field;
    if (operation === "inspect") return "study";
    if (operation === "measure") return "route-mark";
    return to.oldSites?.readings[site]?.proved ? "discovery" : "failure";
  }
  const rig=to.ending.snapshot?.breach;
  if (rig && !from.ending.rounds.length && to.ending.rounds.length===1) {
    if (!to.ending.rounds[0]!.operation) return "failure";
    return rig.tool==="edge" || to.ending.snapshot?.main==="blade" ? "sword-parry" : "guard";
  }
  if (to.ending.snapshot?.guardPulse && from.ending.rounds.length===1 && to.ending.rounds.length===2)
    return to.ending.rounds[1]!.operation===0 ? "failure" : "guard";
  if (rig || to.ending.snapshot?.tideWindow || to.ending.snapshot?.projectAnchor) {
    if (!from.ending.misstep && to.ending.misstep) return "failure";
    if (from.ending.outcome === "none" && to.ending.outcome !== "none")
      return to.ending.outcome === "teach" ? "failure" : action.kind === "spliceSkyRope" ? "sword-parry" : "closure";
  }
  if (action.kind === "prepareUnity" || to.works.complete !== from.works.complete) return "closure";
  if (to.gate.solved !== from.gate.solved) return "discovery";
  if (action.kind === "freeTowline" && !from.voyage.domain && to.voyage.domain) return "sword-parry";
  if (action.kind === "drainSteps" && !from.voyage.domain && to.voyage.domain) return "guard";
  if (!from.fullWorks.failed && to.fullWorks.failed) return "failure";
  if (to.fullWorks.landing !== from.fullWorks.landing) return to.fullWorks.landing === "lostSeed" ? "failure" : "guard";
  if (action.kind === "cutFruit" && to.valley.outcome !== from.valley.outcome) return "sword-parry";
  if (action.kind === "divideSpring" && from !== to) return "guard";
  if (action.kind === "recoverBoat" && !from.voyage.fused && to.voyage.fused) return "failure";
  if (to.voyage.adrift !== from.voyage.adrift) return to.voyage.adrift ? "failure" : "guard";
  if (to.voyage.returned !== from.voyage.returned || to.voyage.domain !== from.voyage.domain) return "closure";
  if (to.voyage.fused !== from.voyage.fused || to.steles.recalled !== from.steles.recalled ||
      to.valley.outcome !== from.valley.outcome) return "discovery";
  if (to.location !== from.location) return "step";
  if (!from.furnace.dispersed && to.furnace.dispersed) return "failure";
  if (!from.furnace.turned && to.furnace.turned) return "sword-parry";
  if (from.furnace.dispersed && !to.furnace.dispersed) return to.furnace.fixed ? "guard" : "rest";
  if (!from.furnace.recalled && to.furnace.recalled) return "discovery";
  if (to.furnace.outcome !== from.furnace.outcome || to.pass.cleared !== from.pass.cleared) return "closure";
  if (to.furnace.fixed !== from.furnace.fixed || to.pass.sheltered !== from.pass.sheltered) return "guard";
  if (to.boat.lifted !== from.boat.lifted) return to.boat.lifted ? "sword-parry" : "rest";
  return "study";
}
