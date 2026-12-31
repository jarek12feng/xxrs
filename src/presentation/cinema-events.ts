import { adultAgeMonths } from "../hero-age";
import { firstAssembly } from "../conclave/arrival";
import { heartAt } from "../nascent-soul/heart";
import type { Intent, State } from "../core";
import type { MilestoneFeedback } from "../milestone-feedback";
import type { HeartImage, Screening } from "./cinema";

export function commandFilm(before: State, after: State, intent: Intent): Screening | undefined {
  if (intent.type === "nascentSoul" && intent.action.kind === "begin" &&
      before.life === after.life && after.status === "alive" && after.social.gender === "male" &&
      !before.nascentSoul.attempt && !after.nascentSoul.failures && after.nascentSoul.attempt?.phase === 0) {
    const memories: HeartImage[] = [];
    for (const phase of [0, 1, 2]) {
      const echo = heartAt(after, phase);
      if (echo) memories.push(echo.move === "needle" && echo.lost ? "charred" : echo.move);
    }
    return { kind: "heart", memories };
  }
  if (firstAssembly(before, after, intent)) return { kind: "conclave" };
  // Only an elapsed month in this life can cross the threshold. Restores,
  // starting a new life and breakthroughs have their own presentation.
  if (before.life === after.life && before.status === "alive" && after.status === "alive" &&
      before.realm === 0 && after.realm === 0 && after.social.gender === "male" &&
      after.month > before.month && before.age < adultAgeMonths && after.age >= adultAgeMonths)
    return { kind: "comingOfAge" };
  // The earlier window-side agreement has no selected token or wedding guests.
  if (intent.type === "foundationJourney" && intent.action.kind === "covenant" &&
      before.foundationJourney.bond === "promised" && after.foundationJourney.bond === "covenant" &&
      after.status === "alive") return { kind: after.social.gender === "female" ? "yinVow" : "vow", variant: "letter" };
}

export function openedWell(before: State, after: State) {
  return before.life === after.life && after.status === "alive" &&
    !before.foundationJourney.won.includes("well") && after.foundationJourney.won.includes("well");
}

export function milestoneFilm(event?: MilestoneFeedback): Screening | undefined {
  switch (event?.kind) {
    case "foundation":
    case "golden": return { kind: event.kind, years: event.horizon?.years, beforeSeated: event.beforeSeated };
    case "covenant": return event.vowPartner === "yin"
      ? { kind: "yinVow", variant: event.token }
      : { kind: "vow", variant: event.token, promise: event.promise, vowAttire: event.vowAttire };
    case "farewell": return event.atDike
      ? { kind: "farewell", variant: "dike" }
      : { kind: "farewell", partner: event.reunionPartner };
  }
}
