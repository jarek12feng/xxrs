import type { State } from "../world";
import { remainingWatch, watchCost } from "../nascent-journey/gate-witness";
import { nascentJourneyQuote } from "../nascent-journey/rules";
import { journeyMonths } from "../nascent-journey/state";
import { monthlyWorkIncome } from "../preparation-rates";

export function returnToWatch(s: State) {
  const left = remainingWatch(s);
  const j = s.nascentJourney;
  if (left === undefined || j.pilgrimage.monument || j.travel || s.outerSea.location !== "ferry" ||
      (j.location !== "ferry" && j.location !== "home")) return;
  const kind = j.location === "home" ? "visitFerry" : "visitGate";
  const trip = journeyMonths("ferry", "gate", j.furnace.bridgeBroken)!;
  const cost = watchCost(s);
  const work = Math.ceil(Math.max(0, cost - s.stones) / monthlyWorkIncome(s));
  const spare = Math.min(left,s.limit-s.age-1) - trip - work;
  const last = j.gate.witness === "rootCradle" ? "当年担架上的青芽，已在闸畔扎了根。"
    : j.gate.witness === "shearCog" ? "旧档里夹着半枚铜齿。"
    : j.gate.witness === "twinSounding" ? "船帮上的两声轻叩，抄进了轮值簿。" : "旧闸的更签还夹在册中。";
  return { kind, last, trip, left, work, cost, spare, error: nascentJourneyQuote(s, kind).error } as const;
}
