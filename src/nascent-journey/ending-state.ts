import { watchDeadline, promisedAid } from "./gate-witness";
import { choseToTeach, crossedGate } from "./ending-resolution";
export { passesKnock, choseToTeach, crossedGate } from "./ending-resolution";
import { proofGate } from "../proof-chronicle/reflection";
import { guardOperation, isGuardChoice, spentGuardAnchor, validGuardRound, type GuardRescue } from "./guard-pulse";
import { breachRig, hasSeamMark, splitChoice, splitOperation, splitRecovery, type BreachRig, type SplitChoice } from "./breach";
import { hasKeepers, projectAnchor, type ProjectAnchor } from "./project-anchor";
import { rescueMooring, skyWindow } from "./sky-mooring";
import { knockReference, knockPowerFromCombat, trialCombatPower, type KnockStep } from "./ending-combat";
import { artifactReady, equipmentControl } from "../equipment/control";
import { spiritReadiness } from "../spirit";
import { freshLegacy, validLegacy } from "./ending-legacy";
import type { State } from "../world";
import type { NascentJourney } from "./state";
import { benefits, spoils, type War } from "./war/record";

export interface KnockSnapshot {
  frontBonus?: number[];
  returnToTeach?: true;
  guardPulse?: true;
  breach?: BreachRig;
  projectAnchor?: ProjectAnchor;
  tideWindow?: 3 | 4;
  w:number; b:number; s:number; p:number;
  foundation:number; sense:number; injury:number; main:string|null; support:string|null;
  sequence:KnockStep[]; gear:string[]; hp:number; damage:number; net:number; medicine:number;
  pressure:boolean; returnProof:boolean; ward:boolean; backup:boolean;
}
export const trialChoices = [
  ["splitSeam","splitBrace","splitRush"],["guardRecall","guardDraught","guardPress"],["anchorReverse","anchorWait","anchorGlare"],
] as const;
export type TrialChoice = (typeof trialChoices)[number][number];
export type Operation = 0 | 50 | 75 | 100;
export interface TrialRound { aidMonth?: number; pilotAid?: true; choice:TrialChoice; operation:Operation; score:number; guardRescue?:GuardRescue; }
export interface EndingState {
  outcome:"none"|"stay"|"teach"|"ascend";
  snapshot:KnockSnapshot|null;
  rounds:TrialRound[];
  misstep:boolean;
  missedGuard?: "guardRecall"|"guardPress";
  missedSplit?: SplitChoice;
  missedBeat?: "anchorReverse"|"anchorWait"|"anchorGlare";
  testedLine:boolean;
  legacy:ReturnType<typeof freshLegacy>;
}
export const freshEnding = ():EndingState => ({outcome:"none",snapshot:null,rounds:[],misstep:false,testedLine:false,legacy:freshLegacy()});

const weights = [[45,20,0,15,20],[0,35,25,15,25],[20,0,40,20,20]] as const;
export function pendingSiege(war?: War) {
  return !!war?.side && !war.siege && !!war.claims && spoils(war).length > 0;
}
// Keep old knocks byte-for-byte compatible when the traveller has no relics.
export function gateBonus(war?: War) {
  if (!war?.side) return;
  const points = benefits(war);
  return points.some(Boolean) ? points : undefined;
}
function validBonus(snapshot: KnockSnapshot, war?: War) {
  if (pendingSiege(war)) return false;
  const expected = gateBonus(war);
  if (!expected) return !Object.hasOwn(snapshot, "frontBonus");
  const actual = snapshot.frontBonus;
  return Array.isArray(actual) && actual.length === expected.length &&
    expected.every((value, index) => value === actual[index]);
}
type TrialBase = Pick<KnockSnapshot,"w"|"b"|"s"|"p"> & Partial<Pick<KnockSnapshot,"backup"|"breach"|"frontBonus">>;
function rawScore(base:TrialBase, index:number, op:Operation) {
  const [w,b,s,p,o] = weights[index]!;
  const preparation=base.breach && index<2 && base.backup ? base.p-25 : base.p;
  return (w*base.w+b*base.b+s*base.s+p*preparation+o*op)/100;
}
export function trialScore(base: TrialBase, index: number, op: Operation) {
  const extra = op === 0 ? 0 : base.frontBonus?.[index] ?? 0;
  return Math.min(100, rawScore(base, index, op) + extra);
}
export function trialBonus(base: TrialBase, index: number, op: Operation) {
  return trialScore(base, index, op) - rawScore(base, index, op);
}
export function trialOperation(profile:KnockSnapshot,index:number,choice:TrialChoice,opening?:TrialRound):Operation|null {
  if (index===1 && profile.guardPulse && isGuardChoice(choice)) return opening ? guardOperation(profile,opening,choice) : null;
  if (index===0 && profile.breach && splitChoice(choice)) return splitOperation(profile,choice);
  if (index===2 && profile.projectAnchor) {
    const correct=profile.projectAnchor==="far" ? "anchorWait" : "anchorReverse";
    return choice===correct ? (profile.backup ? 100 : 75) : null;
  }
  if (index===2 && profile.tideWindow && (choice==="anchorReverse" || choice==="anchorWait")) {
    if ((choice==="anchorReverse" ? 3 : 4) !== profile.tideWindow) return null;
    return profile.backup ? 100 : 75;
  }
  if (choice === trialChoices[index]?.[2]) return null;
  if (choice === "guardDraught") return profile.medicine>0 ? 100 : 75;
  if (choice === "guardRecall") return profile.ward ? 100 : 75;
  if (choice === "anchorReverse") return profile.backup ? 100 : 75;
  return choice===trialChoices[index]?.[0] ? 100 : 75;
}
/** A signal only identifies the way through. The traveller still needs their own skill and gear. */
export function guidedMove(snapshot: KnockSnapshot, index: number, opening?: TrialRound) {
  return trialChoices[index]!.find(k => k !== "guardDraught" && trialOperation(snapshot, index, k, opening) !== null)!;
}
function validSnapshot(a:KnockSnapshot) {
  if (!a || (a.returnToTeach !== undefined && a.returnToTeach !== true) || ![a.w,a.b,a.s,a.p].every(n=>Number.isFinite(n)&&n>=0&&n<=100) ||
      ![a.foundation,a.sense,a.injury,a.medicine,a.hp,a.damage,a.net].every(n=>Number.isSafeInteger(n)&&n>=0) ||
      !a.hp || !a.net || !Array.isArray(a.sequence) || a.sequence.length<1 || a.sequence.length>3 || a.injury>6 || ![null,"spring","breath","blade"].includes(a.main) ||
      ![null,"guard","lantern","herb"].includes(a.support) || !Array.isArray(a.gear) ||
      a.gear.length!==new Set(a.gear).size || a.gear.some(id=>!["sword","vial","bell","cord","mirror","tideBlade","tideSeal","spiritPearl"].includes(id))) return false;
  const flags = [a.pressure,a.returnProof,a.ward,a.backup];
  return flags.every(x=>typeof x==="boolean") && a.p===flags.filter(Boolean).length*25 &&
    a.b===Math.min(100,a.foundation*80/knockReference.foundation) && a.s===Math.min(100,a.sense*80/knockReference.sense) &&
    a.w===knockPowerFromCombat(a.damage,a.hp,a.net);
}
export function verifiedReturn(j:NascentJourney) {
  const legacy=j.ending.legacy;
  const sounding=!!legacy.chart && legacy.pilot==="returned" && legacy.pact!=="none";
  return sounding || j.ending.testedLine || j.voyage.lamp==="spent" || j.steles.recalled || (j.works.plan==="beacon" && j.fullWorks.phase===3);
}
export function wardAvailable(s:State) {
  return spiritReadiness(s).resistance>0 || (s.treasures.artifacts.includes("spiritPearl") && artifactReady(s,"spiritPearl"));
}
function snapshotMatchesWorld(j:NascentJourney,world:State,base:KnockSnapshot) {
  // No equipment changes or practice can occur inside the gate. Restore only
  // the wound from falling back before replaying the three recorded exchanges.
  try {
    if(base.breach) {
      const rig=breachRig(world);
      if(base.breach.tool!==rig.tool || base.breach.training!==rig.training) return false;
    }
    const guard=j.ending.rounds[1];
    const medicineSpent=base.medicine>0 && (guard?.choice==="guardDraught" || guard?.guardRescue==="medicine") ? 1 : 0;
    const guardWound=base.guardPulse && guard?.operation===0 ? 1 : 0;
    const finalWound=j.ending.outcome==="teach" && !choseToTeach(j.ending) ? 1 : 0;
    const proof = proofGate(world);
    if (world.proofChronicle?.reflectionMode === 'intent' && (proof.next || proof.direction === 'stay')) return false;
    if (!!base.returnToTeach !== (proof.direction === 'teach')) return false;
    if (world.injury!==Math.min(6,base.injury+guardWound+finalWound) ||
        world.growth.medicines.spirit!==base.medicine-medicineSpent || base.ward!==wardAvailable(world) ||
        base.foundation!==world.foundation || base.sense!==spiritReadiness(world).effectiveSense ||
        base.main!==world.journey.main || base.support!==world.journey.support) return false;
    const gear=equipmentControl(world).ids;
    if (gear.length!==base.gear.length || gear.some((id,i)=>base.gear[i]!==id)) return false;
    const result=trialCombatPower({...world,injury:base.injury},base.sequence);
    return result.damage===base.damage && result.net===base.net && result.hp===base.hp && result.w===base.w;
  } catch {
    return false; // Other world fields may themselves be malformed during import.
  }
}
export function validEnding(j:NascentJourney,world?:State) {
  const e = j.ending;
  if (!e || typeof e.testedLine!=="boolean" || (e.testedLine && !j.pilgrimage.monument) || !["none","stay","teach","ascend"].includes(e.outcome) || typeof e.misstep!=="boolean" ||
      !Array.isArray(e.rounds) || e.rounds.length>3 || !validLegacy(j,world)) return false;
  const pilot = world?.fieldPractice?.nascent;
  const signals = e.rounds.filter(r => r && Object.hasOwn(r, "pilotAid")).length;
  if (signals > 1 || (world && signals !== (pilot?.choice === "seek" && pilot.spent ? 1 : 0))) return false;
  const rig=e.snapshot?.breach;
  if (e.snapshot?.guardPulse!==undefined && (e.snapshot.guardPulse!==true || !rig)) return false;
  if (e.snapshot?.guardPulse && e.misstep && e.rounds.length===1) {
    if (!e.rounds[0] || (e.missedGuard!=="guardRecall" && e.missedGuard!=="guardPress") ||
        trialOperation(e.snapshot!,1,e.missedGuard,e.rounds[0])!==null) return false;
  } else if(e.missedGuard!==undefined) return false;
  if (rig!==undefined && (!rig || ![0,1,2].includes(rig.training) || rig.tied!==e.testedLine || !["flow","edge","bare","sword","vial"].includes(rig.tool))) return false;
  if (rig && e.misstep && e.rounds.length===0) {
    if (!e.missedSplit || !splitChoice(e.missedSplit) || splitOperation(e.snapshot!,e.missedSplit)!==null) return false;
  } else if(e.missedSplit!==undefined) return false;
  if (e.missedBeat !== undefined && (!(e.snapshot?.tideWindow || e.snapshot?.projectAnchor) || !e.misstep || e.rounds.length!==2 ||
      !trialChoices[2].includes(e.missedBeat) || trialOperation(e.snapshot,2,e.missedBeat)!==null)) return false;
  if (e.snapshot?.projectAnchor !== undefined && (e.snapshot.projectAnchor!==projectAnchor(j) ||
      (e.rounds.length===2 && e.misstep && !e.missedBeat))) return false;
  if (e.snapshot?.tideWindow !== undefined && (e.snapshot.tideWindow!==skyWindow(j) ||
      (e.rounds.length===2 && e.misstep && !e.missedBeat))) return false;
  if (!e.snapshot) {
    if (world?.proofChronicle?.reflectionMode === 'intent' && e.outcome === 'stay' && proofGate(world).direction !== 'stay') return false;
    return e.snapshot===null && (e.outcome==="none" || (e.outcome==="stay" && j.pilgrimage.monument)) && !e.misstep && !e.rounds.length;
  }
  if (!j.pilgrimage.monument || j.location!=="gate" || j.travel || !validSnapshot(e.snapshot) || !validBonus(e.snapshot,j.war) ||
      !e.snapshot.pressure || !e.snapshot.returnProof || e.snapshot.backup!==verifiedReturn(j) || e.outcome==="stay" || (e.misstep && e.rounds.length===3)) return false;
  for (const [index,r] of e.rounds.entries()) {
    if (!r || !(trialChoices[index] as readonly string[]).includes(r.choice)) return false;
    const op=trialOperation(e.snapshot,index,r.choice,e.rounds[0]);
    if (Object.hasOwn(r, "pilotAid") &&
        (r.pilotAid !== true || Object.hasOwn(r, "aidMonth") ||
         r.choice !== guidedMove(e.snapshot, index, e.rounds[0]) || r.operation !== op)) return false;
    if(Object.hasOwn(r,"aidMonth")) {
      const date=r.aidMonth;
      if(!Number.isSafeInteger(date) || date===undefined || j.gate.witnessAt===undefined ||
        date<(j.gate.watchPaidAt ?? j.gate.witnessAt) || (world && date>world.month) ||
        (j.gate.watchPaidAt===undefined && date>watchDeadline(j)) || promisedAid(j)?.round!==index ||
        op===null || r.choice==="guardDraught" || r.operation!==op)return false;
    }
    if(index===1 && e.snapshot.guardPulse) {
      if(!validGuardRound(e,r,op) || r.score!==trialScore(e.snapshot,index,r.operation)) return false;
      continue;
    }
    if(r.guardRescue!==undefined || (index===2 && r.operation===50 && spentGuardAnchor(e))) return false;
    if (index===0 && rig && op===null) {
      if ((r.operation!==0 && r.operation!==splitRecovery(e.snapshot)) || r.score!==trialScore(e.snapshot,index,r.operation)) return false;
      continue;
    }
    if(index===2 && !hasSeamMark(e) && e.snapshot.tideWindow && r.operation===50 && !e.snapshot.backup) return false;
    if(index===2 && !hasSeamMark(e) && e.snapshot.projectAnchor && r.operation===50 && !e.testedLine) return false;
    const salvaged=index===2 && r.operation===75 && (
      (!!e.snapshot.projectAnchor && hasKeepers(j)) || (!!e.snapshot.tideWindow && (!world || !!rescueMooring(world)))
    );
    if ((op===null ? r.operation!==0 && r.operation!==50 && !salvaged : r.operation!==op) ||
        r.score!==trialScore(e.snapshot,index,r.operation)) return false;
  }
  if (world && (!snapshotMatchesWorld(j,world,e.snapshot) || (e.outcome==="none" && world.status!=="alive"))) return false;
  return e.rounds.length<3 ? e.outcome==="none" : e.outcome===(crossedGate(e) && !e.snapshot.returnToTeach ? "ascend" : "teach");
}
