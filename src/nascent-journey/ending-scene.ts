import type { State } from "../world";
import { choseToTeach } from "./ending-resolution";
import { afterPage } from "./su-afterword";
import { atSuWater } from "./su-return";
import { monumentSites } from "./pilgrimage-state";
import { placeArt } from "./scene-points";

export function endingScene(s:State) {
  const sky = "/art/nascent-journey/sky-breach.webp";
  const j = s.nascentJourney, e = j.ending;
  const plan = j.works.plan;
  const projectArt = plan === "none" ? placeArt.home : plan === "locks" && j.voyage.bank === "orchard" ? "/art/nascent-journey/orchard-bank.webp" : placeArt[monumentSites[plan]];
  const projectProp = plan === "lamp" ? "/art/items/ziyun-root.webp" : plan === "locks" ? "/art/items/medicine-tag.webp" : "/art/items/route-map.webp";
  const still = (image:string, focus:string, x:number, y:number, prop="") => ({image,focus,x,y,prop,pressure:""});
  const after=afterPage(j);
  if (after && e.legacy.suAfter && e.legacy.gift==="none" && !e.legacy.witnessed) {
    const bank = e.outcome === "ascend" ? "/art/nascent-journey/spirit-landing.webp"
      : e.legacy.pilot === "returned" ? "/art/nascent-journey/trial-quay.webp" : placeArt.estate;
    return still(bank,after.focus,64,58,"/art/items/route-map.webp");
  }
  if (e.outcome === "stay") return still(projectArt,"碑下行录",68,66,projectProp);
  if (e.outcome === "teach") {
    if (e.legacy.recipient === "none") return still("/art/foundation-journey/recovery-stop.webp",choseToTeach(e) ? "从门背带回的归索图" : "未竟的手稿",68,62,"/art/items/manual-breath.webp");
    const heirSite = e.legacy.recipient === "estate" ? placeArt.estate : e.legacy.recipient === "archive" ? "/art/foundation-journey/inheritance-room.webp" : placeArt.trialBank;
    return still(heirSite,"传下去的批注",69,57,"/art/items/manual-breath.webp");
  }
  if (e.outcome === "ascend") {
    if (!e.legacy.landed) return still(sky,"天外第一阶",55,43);
    if (e.legacy.gift === "none") return still("/art/nascent-journey/spirit-landing.webp","云海系信石",78,72);
    if (!e.legacy.witnessed) return still("/art/nascent-journey/spirit-landing.webp","目送归舟",75,51);
    if (e.legacy.pact === "map" && e.legacy.chart && atSuWater(s))
      return still("/art/world-story/golden/tide-dike-council.webp","归航台上的回信匣",69,68,`/art/nascent-journey/sky-gift-${e.legacy.gift}.webp`);
    return still(plan === "beacon" ? placeArt.gate : projectArt,"回到人间的信物",69,68,`/art/nascent-journey/sky-gift-${e.legacy.gift}.webp`);
  }
  if (!e.snapshot) return still(placeArt[j.location],j.location === "home" ? "归卷书案" : "门前勘尺",j.location === "home"?57:67,j.location==="home"?66:59);
  const phase = e.rounds.length;
  const pressure = ["seam","guard","star"][phase] ?? "star";
  const mark=e.snapshot.projectAnchor;
  const guard=e.snapshot.guardPulse ? "婴影与本脉" : "离身婴影";
  const anchor=mark==="mirror" ? "倒字星盘" : mark ? "两岸分水根标" : "门背归星";
  const water = phase === 2 && (mark === "near" || mark === "far");
  return {...still(water ? "/art/nascent-journey/anchor-water.webp" : sky,e.misstep ? (phase===1 && e.snapshot.guardPulse ? "未稳的婴身" : "将断的归线") : ["云层内缝",guard,anchor][phase]!, [53,48,67][phase]!,[22,52,27][phase]!),pressure};
}
