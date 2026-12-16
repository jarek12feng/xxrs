import { estateChangedHands, fieldGreeting, nextEstate } from "./estate-shift";
import type { State } from "../world";
import type { JourneyAction } from "./state";

export function estateWitness(s: State) {
  const {step, outcome} = s.foundationJourney.sides.estate;
  const done = s.foundationJourney.aftermath.estate;
  if (step === 3 && (outcome === "split" || (outcome === "heir" && done))) return;
  const later = estateChangedHands(s);
  const speech = done && outcome === "shared" ? fieldGreeting(s) : later ? nextEstate.workerLines[step]! : step === 0 ? "我娘的药，掌柜开过凭单的。你摸摸，这道折痕都磨穿了。库门今天还开不开？"
    : step === 1 ? "假账底下那个押，是我爹的。我认得。他欠人一句交代，可那几家人下田的日子，也得一笔笔算。"
    : step === 2 ? "这道口子，是我爹和隔壁两家挖的。账上只写了一季收了几筐药，你看看，有谁的名字？"
    : outcome === "heir" ? "第一筐先解绳。旧根、新根掺在一处，拿回去给病人煎不得。"
    : "我这垄长得快，隔壁那垄就缺水。约上有了我的名字，水也得分人家一半。";
  const x = step === 3 ? 13 : 29;
  const speaker = later ? nextEstate.worker : "许芦";
  return {id:"estate-worker", label:speaker, kind:"person" as const, speaker, speech,
    x, y:54, foot:{x,y:88},actor:"/art/foundation-journey/xu-lu-v1.webp"};
}

export function isEstateCaseAction(a: JourneyAction) {
  return (a.kind === "sideInvestigate" || a.kind === "sideResolve") && a.side === "estate";
}
