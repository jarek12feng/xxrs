import type { JourneyAction } from "./state";

/** Read-only UI routing: selecting an object never dispatches a game command. */
export function foundationActionObject(
  action: JourneyAction,
): "encounter" | "prepare" | "road" | "ferry-kin" | "ferry-records" | "inn-trace" | "closure" | "culmination" | "well-entry" {
  if (action.kind === "battle" && action.battle === "steady") return "prepare";
  if (action.kind === "battle" && action.battle === "culmination") return "culmination";
  if (action.kind === "battle" && action.battle === "well") return "well-entry";
  if (action.kind === "revisit" && (action.side === "inn" || action.side === "snow")) return "closure";
  if (action.kind === "sideInvestigate" && action.side === "inn") return "inn-trace";
  if (action.kind === "evidence") return "ferry-records";
  if (action.kind === "sister" || action.kind === "reuniteSister" || action.kind === "consent") return "ferry-kin";
  if (action.kind === "travel") return "road";
  if (
    [
      "routePrepare",
      "routeProcess",
      "prepareTogether",
      "rankGift",
      "steadyStudy",
    ].includes(action.kind)
  )
    return "prepare";
  return "encounter";
}
