import { conclaveQuote } from "../conclave/rules";
import { lizhaoQuote } from "../lizhao/rules";
import { activityInterruption, combatOwner } from "../scene-activity";
import { travelLocation, travelQuote } from "../wayfaring/rules";
import type { State } from "../world";
import { seaQuote } from "./rules";

function sailed(
  quote: { error: string; months: number },
  route: string,
  earlierMonths = 0,
) {
  return quote.error ? null : { months: earlierMonths + quote.months, route };
}

function mainlandReturn(s: State) {
  if (travelLocation(s) === "home" && !s.wayfaring.trip)
    return sailed(seaQuote(s, { kind: "sail" }), "循听松行前居的云壁海路");
  const inland = (["land", "flight"] as const)
    .map((mode) => travelQuote(s, "home", mode))
    .filter((quote) => !quote.error)
    .sort((a, b) => a.remaining - b.remaining)[0];
  if (!inland) return null;
  const months = inland.remaining;
  const home = {
    ...s,
    month: s.month + months,
    age: s.age + months,
    foundationJourney: { ...s.foundationJourney, location: "home" as const },
    secretPact: { ...s.secretPact, site: "away" as const },
    wayfaring: { ...s.wayfaring, trip: null },
  };
  return sailed(
    seaQuote(home, { kind: "sail" }),
    "经听松行前居接云壁海路",
    months,
  );
}

/** Only quotes existing routes, including the remainder of a voyage already heading to the ferry. */
export function ferryTravel(
  s: State,
): { months: number; route: string } | null {
  if (s.realm !== 2 || !s.goldenCore.farShore || combatOwner(s)) return null;
  if (s.outerSea.location === "ruins")
    return sailed(seaQuote(s, { kind: "return" }), "沿旧府潮路返渡");
  if (s.conclave.location === "vault") {
    const exit = conclaveQuote(s, { kind: "withdraw" });
    if (exit.error) return null;
    const court = {
      ...s,
      conclave: { ...s.conclave, location: "court" as const },
    };
    return sailed(
      conclaveQuote(court, { kind: "leave" }),
      "撤回会谷后沿航路返渡",
      exit.months,
    );
  }
  if (s.wayfaring.trip && s.outerSea.location === "home")
    return mainlandReturn(s);
  if (activityInterruption(s, { allowWhileMoored: true })) return null;
  if (s.lizhao.location !== "away") {
    if (s.lizhao.location === "harbor")
      return sailed(lizhaoQuote(s, { kind: "leave" }), "循离照港的返渡航路");
    const exit = lizhaoQuote(s, {
      kind: s.lizhao.location === "bay" ? "withdraw" : "return",
    });
    if (exit.error) return null;
    const harbor = {
      ...s,
      lizhao: { ...s.lizhao, location: "harbor" as const },
    };
    return sailed(
      lizhaoQuote(harbor, { kind: "leave" }),
      "退回离照港后循航路返渡",
      exit.months,
    );
  }
  if (s.conclave.location === "court")
    return sailed(conclaveQuote(s, { kind: "leave" }), "循会谷的古渡归路");
  if (s.outerSea.location === "ferry")
    return s.wayfaring.passage ? null : { months: 0, route: "已在外海古渡" };
  if (s.outerSea.location === "home") return mainlandReturn(s);
  return sailed(seaQuote(s, { kind: "guildReturn" }), "循沧澜会馆的商盟航路");
}
