import { discoveries, oldSiteKeys, oldSiteScene, type OldSite } from "./old-sites";
import type { NascentJourney } from "./state";
import type { JourneyPoint } from "./scene-points";
export const siteHere=(j:NascentJourney):OldSite|undefined=>oldSiteKeys.find(s=>discoveries[s].place===j.location);
export function oldPoints(j:NascentJourney, sign?:string):JourneyPoint[] {
 const point=(id:string,label:string,x:number,y:number,...actions:string[]):JourneyPoint=>({id,label,x,y,foot:{x:Math.max(18,x-5),y:84},actions});
 const result:JourneyPoint[]=[];
 const site=siteHere(j);
 if(site) result.push(point("old-landmark",sign ?? oldSiteScene(j, site).landmark,site==="shed"?19:site==="pear"?70:site==="snow"?61:site==="ruler"?21:55,site==="snow"?27:site==="ruler"?52:48));
 if(j.location==="gate") {
  result.push(point("old-evac","石阶担架与悬灯索",46,46,"rigBankLantern","carryInjured","stepGuardLantern","shelterLantern","landByVoice"),
   point("old-needle","舟尾的潮影",53,67,"shedTideShape","braceArrayNeedle"),point("old-controls","石门下两道根水",81,54,"layControlChannels","separateWarmTrace"),
   point("old-drill","换班船工的演练槽",18,60,"replayLamp","replayShed","replaySnow","replayPear","replayRuler","drillFront","drillBack","abandonDrill"));
 }
 if(j.works.failed) result.push(point("old-discharge","承压器旁的双阀",45,49,"divertPlatform","calibrateSavedNeedle","bleedFirstValve","bleedLastValve"));
 if(j.location==="trialBank") result.push(point("old-hull","末舟舷外铜钉",69,63,"compareLoadedRules","liftSounder","haulDryChest"));
 return result;
}
