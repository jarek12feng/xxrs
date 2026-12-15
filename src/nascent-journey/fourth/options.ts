import { broken } from "./consequence";
import type { State } from "../../world";
import { artifactReady } from "../../equipment";
import { available, bond, oldLove, stillHere, type FourthMove } from "./record";
export function choices(s: State): FourthMove[] {
  if (!available(s)) return [];
  const f = s.nascentJourney.fourth;
  if (!f)
    return oldLove(bond(s))
      ? ["openLetter", "signTogether", "raceAlone"]
      : ["signTogether", "raceAlone"];
  if (s.nascentJourney.location === "ferry")
    return ["blessPair", "confideLove"];
  if (!f.tide) return ["holdBoat", "takeHeart", "saveBoth"];
  if (f.duel) return ["heGuard", "heStrike", "heRead", "heStop"];
  if (f.result === "won")
    return broken(f) ? ["takeOriginal"] : ["copyTogether", "takeOriginal"];
  if (f.result) return broken(f) ? ["separate"] : ["copyTogether", "separate"];
  return f.invitation === "oath" && !broken(f)
    ? ["copyTogether", "startContest", "giveWay"]
    : ["startContest", "giveWay"];
}
export function splitNeed(s: State) {
  const f = s.nascentJourney.fourth;
  return f?.invitation === "word" && stillHere(s) ? 32 : 36;
}
export function canHoldBoth(s: State) {
  return (
    s.spirit.manual === "learned" &&
    s.sense >= splitNeed(s) &&
    (["tideSeal", "spiritPearl"] as const).some(
      (id) => s.treasures.artifacts.includes(id) && artifactReady(s, id),
    )
  );
}
export function cost(s: State, k: FourthMove) {
  const f = s.nascentJourney.fourth;
  if (k === "saveBoth") return 2;
  if (
    k === "copyTogether" &&
    f?.result &&
    f.result !== "won" &&
    f.invitation !== "oath" &&
    f.reply !== "bless"
  )
    return 2;
  return 0;
}
export function fourthError(s: State, k: FourthMove) {
  if (!choices(s).includes(k)) return "此时无法回应同探帖。";
  if (s.nascentJourney.boat.lifted) return "先将船首残刃按回去。";
  if (k === "saveBoth" && !canHoldBoth(s))
    return (
      "须习得分念诀，神识达 " + splitNeed(s) + "，并能驭使镇潮印或定神珠。"
    );
  return s.herbs < cost(s, k)
    ? "灵草还缺 " + (cost(s, k) - s.herbs) + " 株。"
    : "";
}
