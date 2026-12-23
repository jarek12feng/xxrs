import { validFieldLessons } from "./field-lessons";
import type { State } from "../world";
import type { NascentJourney } from "./state";
import { canReachGate } from "./gate-state";
import { learned, oldSiteKeys, type OldSite } from "./old-sites";

const branchFlags=["arrayNeedle","sampleUsed","ward","darkLanding","needle","control","separated","platform","firstValve","corrected","shedLeft"] as const;
export function drillAvailable(j:NascentJourney,site:OldSite) {
  return site==="snow" ? j.works.complete : site==="ruler" ? j.fullWorks.phase===3 : j.gate.response!=="none";
}
export function validOldSites(j:NascentJourney,world?:State) {
  const o=j.oldSites;
  if(o===undefined)return true;
  if(!o || typeof o!=="object" || !o.readings || typeof o.readings!=="object" || Array.isArray(o.readings) || !j.boat.landed)return false;
  for(const [key,r] of Object.entries(o.readings)) {
    if(!oldSiteKeys.includes(key as OldSite) || !r || ![0,1].includes(r.side))return false;
    if([r.inspect,r.measure,r.proved,r.missed].some(v=>typeof v!=="boolean") || r.proved&&!(r.inspect&&r.measure))return false;
  }
  if(!validFieldLessons(j,world))return false;
  if(branchFlags.some(key=>o[key]!==undefined&&o[key]!==true))return false;
  if(o.rehearsed!==undefined) {
    if(!o.rehearsed || typeof o.rehearsed!=="object" || Array.isArray(o.rehearsed))return false;
    for(const [key,value] of Object.entries(o.rehearsed)) {
      const site=key as OldSite;
      if(value!==true || !oldSiteKeys.includes(site) || !learned(j,site) || !drillAvailable(j,site))return false;
    }
  }
  if(o.drill!==undefined && (!oldSiteKeys.includes(o.drill) || !learned(j,o.drill) || !drillAvailable(j,o.drill) || o.rehearsed?.[o.drill]))return false;
  if(o.shedLeft&&!learned(j,"shed") || o.bird!==undefined&&(!["rescued","rested"].includes(o.bird)||!learned(j,"snow")))return false;
  if(o.ward&&!canReachGate(j))return false;
  if(o.bank!==undefined && (!["dark","lamp","both"].includes(o.bank) || j.gate.response!=="bank" || o.bank==="both"&&!(learned(j,"lamp")||o.ward||j.gate.witness==="rootCradle")))return false;
  if(o.bank==="dark"&&!o.darkLanding&&(j.location!=="gate"||j.travel) || o.darkLanding&&o.bank!=="dark")return false;
  if(o.arrayNeedle&&(!o.needle || world&&!world.goldenStory?.teachingPracticeResults?.some(p=>p.topic==="ground")))return false;
  if(o.needle&&!((learned(j,"shed")||o.arrayNeedle||j.gate.witness==="twinSounding")&&j.gate.response==="boat"&&j.gate.backup) || o.sampleUsed&&!(o.needle&&j.works.paid))return false;
  if(o.control&&!(learned(j,"pear")&&canReachGate(j)) || o.separated&&!(o.control&&j.gate.veinRead))return false;
  if(o.platform&&!(learned(j,"snow")&&j.works.paid) || o.firstValve&&!j.works.failed)return false;
  if(o.corrected&&!(learned(j,"ruler")&&j.fullWorks.sounded))return false;
  if(o.grain===undefined)return true;
  return o.grain==="late" ? !!j.fullWorks.sounded&&!o.corrected : ["person","chest"].includes(o.grain)&&o.corrected===true;
}
