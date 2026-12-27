import {isGuest,isWar,isWarTurn,warTurns} from "./war/record";
import {isTurn,exchanges} from "./fourth/record";
import { valleyArts, isValleyArt } from "./valley-mastery";
import { witnessedSound } from "./ending-sound-cues";
import type { State } from "../core";
import type { SoundCue } from "../sound-cues";
import { isPeopleMove, youngSwordMoves } from "./old-acquaintances";
import { starExchange } from "./star-recovery";
import { parseField } from "./old-sites";
import type { NascentJourneyAction } from "./rules";

export function nascentJourneySound(before: State, after: State, action: NascentJourneyAction): SoundCue {
  const from = before.nascentJourney, to = after.nascentJourney;

  if(isValleyArt(action.kind) && !from.valley.lured && to.valley.lured) return valleyArts[action.kind].sound;
  if (to.gate.witnessVia && !from.gate.witnessVia)
    return to.gate.witnessVia === "watch" ? "sword-parry" : to.gate.witnessVia === "case" ? "spring-rill" : "gate-answer";
  if (from.gate.ridgeSkiff === "drifting" && to.gate.ridgeSkiff === "dial") return "bronze-crack";
  if (from.gate.ridgeSkiff === "drifting" && to.gate.ridgeSkiff === "hull") return "gate-flow";
  if(action.kind==="endowWatch" && to.gate.watchPaidAt!==from.gate.watchPaidAt) return "ward-bell";
  if(action.kind==="teachLampWatch") return "ward-link";
  if(action.kind==="readJiWatch") return "manuscript-fold";
  if(!from.oldSites?.bank && to.oldSites?.bank==="both" && to.oldSites.ward) return "boat-home";
  if(!from.oldSites?.bank && to.oldSites?.bank==="dark") return "lamp-snap";
  if(action.kind==="landByVoice") return "bamboo-answer";
  if(isWar(action.kind)){
    if (isWarTurn(action.kind)) {
      if (to.war?.fight) return warTurns[action.kind];
      const field = from.war?.fight?.field;
      if (field === "he") return to.war?.feud === "defeated" ? "failure" : "closure";
      const won = field && isGuest(field) ? to.war?.invitations?.[field]?.answer === "won"
        : field === "siege" ? to.war?.siege === "broke"
        : field && to.war?.claims[field]?.method === "win";
      return won ? "victory" : "failure";
    }
    if (action.kind === "recoverSite" || action.kind === "secretSite" || action.kind === "proveShen" || action.kind === "learnShen") return "discovery";
    return to.war?.fight?"sword-parry":action.kind==="warRetreat"?"rest":"closure";
  }
  if(action.kind==="startContest")return "sword-parry";
  if(action.kind==="heStop")return "rest";
  if(isTurn(action.kind))return to.fourth?.duel?exchanges[action.kind]:to.fourth?.result==="won"?"victory":"failure";
  if(!from.fourth?.end&&to.fourth?.end)return "closure";
  if(!from.fourth?.tide&&to.fourth?.tide)return "discovery";
  if (action.kind==="issueRuling" || action.kind==="workRemedy" || action.kind==="offerRemedy") return "closure";
  if (action.kind==="thawProof") return "array-open";
  if (action.kind==="drawEast" || action.kind==="drawWest") return to.hearing?.lock==="open"?"array-open":"failure";
  if (!from.hearing?.prize && to.hearing?.prize) return "discovery";
  if (action.kind === "inviteYoungSword" && !from.people?.duel && to.people?.duel) return "sword-parry";
  if (from.people?.duel && isPeopleMove(action.kind)) {
    if (action.kind === "endYoungBout" && !to.people?.duel) return "rest";
    const move = youngSwordMoves[action.kind];
    if (move && to.people?.duel?.turn !== from.people.duel.turn) {
      if (to.people?.duel) return move;
      return to.people?.challenge === "won" ? "victory" : "failure";
    }
  }
  const fight = from.starRecovery?.fight;
  const nextFight = to.starRecovery?.fight;
  if (!fight && nextFight) return "array-open";
  if (fight && action.kind === "leaveStar") return fight.mode === "spar" ? "rest" : fight.step >= 6 ? "failure" : "step";
  if (fight && action.kind === "starSide") return "discovery";
  if (fight && action.kind === "starTurn") {
    if (fight.mode === "spar" && !nextFight) return starExchange(before, fight, action).afterHit > 0 ? "victory" : "failure";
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
  if (action.kind === "callWitness" && from.ending.misstep && to.ending.rounds[2]?.aidMonth !== undefined)
    return "gate-answer";
  if (!from.ending.snapshot && to.ending.snapshot) return "gate-awake";
  const oldLegacy = from.ending.legacy, legacy = to.ending.legacy;
  if (from.ending.outcome === "none" && to.ending.outcome === "stay") return "chronicle-seal";
  if (from.ending.outcome === "none" && to.ending.outcome === "teach") return "gate-shut";
  if (!oldLegacy.landed && legacy.landed) return "shore-footfall";
  if (oldLegacy.recipient === "none" && legacy.recipient !== "none") return "manuscript-fold";
  if (oldLegacy.gift === "none" && legacy.gift !== "none") return "sky-parcel";
  if (!oldLegacy.witnessed && legacy.witnessed) return witnessedSound(to.ending) ?? "closure";
  if (!from.pilgrimage.pass && to.pilgrimage.pass) return "sword-parry";
  if (!from.pilgrimage.monument && to.pilgrimage.monument) return "inheritance";
  if (action.kind === "learnFromPupil" || action.kind === "teachLesson" || action.kind === "keepLesson" || action.kind === "applyLesson") {
    const form = action.kind === "applyLesson" ? to.oldSites?.lessons?.last : to.oldSites?.lessons?.first?.form;
    return form === "blade" ? "gate-edge" : form === "spring" ? "spring-rill" : "ridge-call";
  }
  if (action.kind === "listenTide") return to.people?.tide === "knife" ? "gate-edge" : "spring-rill";
  if (action.kind === "chartFerry") return "route-mark";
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
    return rig.tool==="edge" || rig.tool==="sword" ? "gate-edge" : "gate-flow";
  }
  if (to.ending.snapshot?.guardPulse && from.ending.rounds.length===1 && to.ending.rounds.length===2)
    return to.ending.rounds[1]!.operation===0 ? "failure" : "gate-pulse";
  if (rig || to.ending.snapshot?.tideWindow || to.ending.snapshot?.projectAnchor) {
    if (!from.ending.misstep && to.ending.misstep) return "failure";
    if (from.ending.outcome === "none" && to.ending.outcome !== "none")
      return action.kind === "spliceSkyRope" ? "sword-parry" : "closure";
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
