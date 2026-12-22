import type { State } from "../world";
import { mainTraining } from "../techniques";
import { resolveVoyage } from "./voyage-rules";

export const valleyArts = {
  splitLedge: {
    label: "听松剑经 · 削开干涧",
    detail: "借灵剑斩断堵涧的枯木，引开守兽。保住熟药，泉水仍留在根床。",
    event: "剑光擦过水面，贴着白根削去半截枯木。松子滚下干涧，守药兽跳下石坡。枝头那枚熟果晃了两晃，没落下来。",
    sound: "gate-edge",
  },
  graftSpring: {
    label: "长春诀 · 接泉留种",
    detail: "牵活根接通下游药畦，留母株作种。这一季不再采药，也无法分给旁人。",
    event: "你捻起一缕白根，搭上旧渠。细须一节节扎进石缝，清水淌下山去。守药兽跟着水声出了根床。",
    sound: "spring-rill",
  },
  forkCall: {
    label: "归元息 · 分念和鸣",
    detail: "一念护根，一念学守兽的长鸣。即使受惊也可当场引开，不必静候一月。果实仍在。",
    event: "一缕神念沉入泉底。对岸应了一声长鸣，守药兽竖起耳朵，循着第二声越过山脊。泉底白根仍缠在你指间。",
    sound: "ridge-call",
  },
} as const;
export type ValleyArt = keyof typeof valleyArts;
export const isValleyArt = (name: string): name is ValleyArt => Object.hasOwn(valleyArts, name);

export function valleyArt(s: State) {
  const j = s.nascentJourney, v = j.valley;
  if (j.location !== "valley" || j.travel || !v.surveyed || v.lured || mainTraining(s) !== 2) return;
  if (s.journey.main === "breath") return "forkCall";
  if (v.startled) return;
  if (s.journey.main === "spring") return "graftSpring";
  if (s.journey.main === "blade" && s.journey.equipped === "sword" && !v.rill) return "splitLedge";
}
export function performValleyArt(s: State, art: ValleyArt) {
  const j = s.nascentJourney;
  Object.assign(j.valley, { held:true, startled:false, lured:true });
  const event = valleyArts[art].event;
  if (art !== "graftSpring") return event;
  j.valley.rill = true;
  return event + resolveVoyage(j, "tendSeed");
}
