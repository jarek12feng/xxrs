import {skyRescue} from "./sky-weave";
import { activeAid, watchDeadline, promisedAid } from "./gate-witness";
import { passesKnock, choseToTeach, crossedGate } from "./ending-resolution";
export { passesKnock, choseToTeach, crossedGate } from "./ending-resolution";
import { proofGate } from "../proof-chronicle/reflection";
import { guardOperation, isGuardChoice, spentGuardAnchor, validGuardRound, type GuardRescue } from "./guard-pulse";
import { breachRig, hasSeamMark, splitChoice, splitOperation, splitRecovery, type BreachRig, type SplitChoice } from "./breach";
import { hasKeepers, projectAnchor, type ProjectAnchor } from "./project-anchor";
import { rescueMooring, skyWindow } from "./sky-mooring";
import { knockTraits, knockPowerFromCombat, trialCombatPower, type KnockStep } from "./ending-combat";
import { artifactReady, equipmentControl } from "../equipment/control";
import { spiritReadiness } from "../spirit";
import { freshLegacy, validLegacy } from "./ending-legacy";
import type { State } from "../world";
import type { LineageForm } from "../golden-core/lineage";
import type { NascentJourney } from "./state";
import { benefits, spoils, type War } from "./war/record";

export interface KnockSnapshot {
  knockRules?: 2;
  gateLimit?: number;
  lineage?: LineageForm;
  relic?: true;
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
type AnchorChoice = (typeof trialChoices)[2][number];
export interface TrialRound {
  choice: TrialChoice;
  operation: Operation;
  score: number;
  guardRescue?: GuardRescue;
  aidMonth?: number;
  pilotAid?: true;
  relicAid?: true;
  skyAid?: true;
  lifeAid?: AnchorChoice; // The missed signal before paying for a second attempt.
}
export interface EndingState {
  outcome:"none"|"stay"|"teach"|"ascend";
  snapshot:KnockSnapshot|null;
  rounds:TrialRound[];
  misstep:boolean;
  missedGuard?: "guardRecall"|"guardPress";
  missedSplit?: SplitChoice;
  missedBeat?: AnchorChoice;
  testedLine:boolean;
  legacy:ReturnType<typeof freshLegacy>;
}
export const freshEnding = ():EndingState => ({outcome:"none",snapshot:null,rounds:[],misstep:false,testedLine:false,legacy:freshLegacy()});

export function hasNewKnock(s: State) {
  const e=s.nascentJourney?.ending;
  return ["knockRules","gateLimit","lineage","relic"].some(k=>Object.hasOwn(e?.snapshot ?? {},k)) ||
    (Array.isArray(e?.rounds) && e.rounds.some(r=>Object.hasOwn(r ?? {}, "relicAid") || Object.hasOwn(r ?? {}, "lifeAid")));
}
export function gateLineage(s: State, hasGear: boolean) {
  const lineage=s.daoLineage;
  return {
    ...(lineage && lineage.form===s.journey.main ? {lineage:lineage.form} : {}),
    ...(lineage?.practice?.relic && hasGear ? {relic:true as const} : {})
  };
}
export function relicReady(e:EndingState) {
  return !!e.snapshot?.relic && !e.rounds.some(r=>r.relicAid);
}

export function pilotReady(s: State) {
  const p = s.fieldPractice?.nascent;
  return p?.choice === "seek" && !p.spent;
}
export function anchorRecoveryError(e: EndingState) {
  if (spentGuardAnchor(e)) return "护婴时已经收尽这道归标。";
  if (hasSeamMark(e)) return "";
  if (e.snapshot?.projectAnchor && !e.testedLine)
    return "腕上没有系到第二个落点的绳。须在入门前亲自从门背走回。";
  if (e.snapshot?.tideWindow && !e.snapshot.backup)
    return "腕绳只系着本体。入门前未验副路，隔界还缺一个落点。";
  return "";
}
export const gateLifeCost = 100 * 12;

// Replay only the first two rounds. The last one may already be recorded on load.
function lastChance(j: NascentJourney, world?: State) {
  const e = j.ending, snapshot = e.snapshot;
  if (snapshot?.knockRules !== 2 || snapshot.returnToTeach || !anchorRecoveryError(e) ||
      (snapshot.projectAnchor && hasKeepers(j)) || relicReady(e) ||
      (world && (pilotReady(world) || activeAid(world)?.round === 2 ||
        (snapshot.tideWindow && rescueMooring(world))))) return false;
  const move = guidedMove(snapshot, 2);
  const op = trialOperation(snapshot, 2, move)!;
  return passesKnock([e.rounds[0]!.score, e.rounds[1]!.score, trialScore(snapshot, 2, op)]);
}
export function canBurnGateLife(s: State) {
  const e = s.nascentJourney.ending;
  return e.outcome === "none" && e.misstep && !!e.missedBeat && e.rounds.length === 2 &&
    !skyRescue(s,2) && s.limit - s.age > gateLifeCost && lastChance(s.nascentJourney, s);
}

const weights = [[45,20,0,15,20],[0,35,25,15,25],[20,0,40,20,20]] as const;
export function pendingSiege(war?: War) {
  return !!war?.side && !war.siege && !!war.claims && spoils(war).length > 0;
}
// Keep old knocks byte-for-byte compatible when the traveller has no relics.
export function gateBonus(war?: War) {
  if (!war?.side && !war?.invitations?.inviteShen) return;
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
type TrialBase = Pick<KnockSnapshot,"w"|"b"|"s"|"p"> & Partial<Pick<KnockSnapshot,"knockRules"|"lineage"|"backup"|"breach"|"frontBonus">>;
function rawScore(base:TrialBase, index:number, op:Operation) {
  const [w,b,s,p,o] = weights[index]!;
  const preparation=base.breach && index<2 && base.backup ? base.p-25 : base.p;
  const score=(w*base.w+b*base.b+s*base.s+p*preparation+o*op)/100;
  // An uncorrected loss cannot reach the 55-point floor, even at maximum aptitude.
  return base.knockRules===2 && op===0 ? score/2 : score;
}
const lineageTrial = {blade:0,spring:1,breath:2} as const;
export function lineageBonus(base: TrialBase, index: number, op: Operation) {
  return base.lineage && lineageTrial[base.lineage]===index && op>=75
    ? Math.min(5,100-rawScore(base,index,op)) : 0;
}
export function trialScore(base: TrialBase, index: number, op: Operation) {
  const extra = op === 0 ? 0 : base.frontBonus?.[index] ?? 0;
  return Math.min(100, rawScore(base, index, op) + lineageBonus(base,index,op) + extra);
}
export function trialBonus(base: TrialBase, index: number, op: Operation) {
  return trialScore(base, index, op) - (rawScore(base, index, op) + lineageBonus(base,index,op));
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
  const legacy = !Object.hasOwn(a,"knockRules");
  if (legacy ? Object.hasOwn(a,"gateLimit") : !Number.isSafeInteger(a.gateLimit) || !a.gateLimit || a.gateLimit<=0) return false;
  if (!legacy && (a.knockRules!==2 || !a.guardPulse || !a.breach)) return false;
  if (Object.hasOwn(a,"lineage") && (legacy || !a.lineage || a.lineage!==a.main)) return false;
  if (Object.hasOwn(a,"relic") && (legacy || a.relic!==true || !a.gear.length)) return false;
  const traits=knockTraits(a.foundation,a.sense,legacy);
  const flags = [a.pressure,a.returnProof,a.ward,a.backup];
  return flags.every(x=>typeof x==="boolean") && a.p===flags.filter(Boolean).length*25 &&
    a.b===traits.b && a.s===traits.s && a.w===knockPowerFromCombat(a.damage,a.hp,a.net,legacy);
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
    const paid = j.ending.rounds[2]?.lifeAid ? gateLifeCost : 0;
    if (base.knockRules===2 && (base.gateLimit!==world.limit+paid || world.limit<=world.age)) return false;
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
    const expected=gateLineage(world,gear.length>0);
    if (base.knockRules===2 ? (base.lineage!==expected.lineage || base.relic!==expected.relic) : !!world.daoLineage) return false;
    const result=trialCombatPower({...world,injury:base.injury},base.sequence,base.knockRules!==2);
    return result.damage===base.damage && result.net===base.net && result.hp===base.hp && result.w===base.w;
  } catch {
    return false; // Other world fields may themselves be malformed during import.
  }
}
export function validEnding(j:NascentJourney,world?:State) {
  const e = j.ending;
  if (!e || typeof e.testedLine!=="boolean" || (e.testedLine && !j.pilgrimage.monument) || !["none","stay","teach","ascend"].includes(e.outcome) || typeof e.misstep!=="boolean" ||
      !Array.isArray(e.rounds) || e.rounds.length>3 || !validLegacy(j,world)) return false;
  const help=e.rounds.filter(r=>r&&Object.hasOwn(r,"skyAid"));
  if(help.length>2 || (!world&&help.length>1))return false;
  if(world)for(const aid of help){
    const at=e.rounds.indexOf(aid);
    if(!skyRescue({...world,nascentJourney:{...j,ending:{...e,rounds:e.rounds.slice(0,at)}}},at))return false;
  }
  const relics=e.rounds.filter(r=>r && Object.hasOwn(r,"relicAid")).length;
  if (relics && (relics>1 || !e.snapshot?.relic)) return false;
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
  if (e.snapshot?.knockRules === 2 && (e.snapshot.projectAnchor !== projectAnchor(j) || e.snapshot.tideWindow !== skyWindow(j))) return false;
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
    const rescue = ["lifeAid","relicAid","pilotAid","skyAid"].filter(key=>Object.hasOwn(r,key));
    if (rescue.length) {
      if (rescue.length!==1 || Object.hasOwn(r,"aidMonth") || r.operation!==op ||
          r.choice!==guidedMove(e.snapshot,index,e.rounds[0])) return false;
      if (rescue[0]==="lifeAid") {
        if (index!==2 || !r.lifeAid || !trialChoices[2].includes(r.lifeAid) ||
            trialOperation(e.snapshot,2,r.lifeAid)!==null || !lastChance(j,world)) return false;
      } else if(rescue[0]==="skyAid"){if(r.skyAid!==true)return false;} else if ((rescue[0]==="relicAid" ? r.relicAid : r.pilotAid)!==true) return false;
    }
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
    if(r.guardRescue!==undefined || (index===2 && r.operation===50 && anchorRecoveryError(e))) return false;
    if (index===0 && rig && op===null) {
      if ((r.operation!==0 && r.operation!==splitRecovery(e.snapshot)) || r.score!==trialScore(e.snapshot,index,r.operation)) return false;
      continue;
    }
    const salvaged=index===2 && r.operation===75 && (
      (!!e.snapshot.projectAnchor && hasKeepers(j)) || (!!e.snapshot.tideWindow && (!world || !!rescueMooring(world)))
    );
    if ((op===null ? r.operation!==0 && r.operation!==50 && !salvaged : r.operation!==op) ||
        r.score!==trialScore(e.snapshot,index,r.operation)) return false;
  }
  if (world && (!snapshotMatchesWorld(j,world,e.snapshot) || (e.outcome==="none" && world.status!=="alive"))) return false;
  return e.rounds.length<3 ? e.outcome==="none" : e.outcome===(crossedGate(e) && !e.snapshot.returnToTeach ? "ascend" : "teach");
}
