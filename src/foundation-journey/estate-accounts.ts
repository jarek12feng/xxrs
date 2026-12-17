import { estateChangedHands, fieldGreeting, nextEstate } from "./estate-shift";
import type { State } from "../world";
import type { JourneyAction } from "./state";

export function estateWitness(s: State) {
  const {step, outcome} = s.foundationJourney.sides.estate;
  const done = s.foundationJourney.aftermath.estate;
  if (step === 3 && (outcome === "split" || (outcome === "heir" && done))) return;
  const later = estateChangedHands(s);
  const speech = done && outcome === "shared" ? fieldGreeting(s) : later ? nextEstate.workerLines[step]! : step === 0 ? "掌柜明明给我娘开过凭单。你摸摸，这道折痕都磨穿了。今儿到底开不开库？我娘还等着吃药呢！"
    : step === 1 ? "我认得我爹画的押。做假账该找他算，可大伙儿在泥里泡了几个月，凭啥都白干了？"
    : step === 2 ? "你瞧这道口子。我爹和隔壁两家挖的，挖得一手血泡。账上倒好，几筐药都记着，哪个挖的渠，连个姓都没留。"
    : outcome === "heir" ? "第一筐先解绳。旧根、新根掺在一处，拿回去给病人煎不得。"
    : "怪不得我这垄长得快，水全往这头跑了。快帮我堵一堵，得匀一半给隔壁！";
  const x = step === 3 ? 13 : 29;
  const speaker = later ? nextEstate.worker : "许芦";
  return {id:"estate-worker", label:speaker, kind:"person" as const, speaker, speech,
    x, y:54, foot:{x,y:88},actor:"/art/foundation-journey/xu-lu-v1.webp"};
}

export function isEstateCaseAction(a: JourneyAction) {
  return (a.kind === "sideInvestigate" || a.kind === "sideResolve") && a.side === "estate";
}
