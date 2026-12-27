import { adultAgeMonths } from "../hero-age";
import { firstAssembly } from "../conclave/arrival";
import { heartAt } from "../nascent-soul/heart";
import { nascentStage } from "../nascent-journey/growth";
import { gateScene } from "../nascent-journey/gate";
import type { Intent, State } from "../core";
import type { MilestoneFeedback } from "../milestone-feedback";
import type { HeartImage, Screening } from "./cinema";

// Called only for a newly saved journey command. A preview, a load or a failed
// trial is not a decision to stay, a transfer of a manuscript or an ascension.
export function journeyFilm(before: State, after: State) {
  if (before.life !== after.life || after.status !== "alive") return;
  const a = before.nascentJourney, b = after.nascentJourney;
  if (!a.boat.tree && b.boat.tree) return "return";
  if (nascentStage(a.growth.cultivation) < 3 && nascentStage(b.growth.cultivation) === 3) return "gate";
  if (a.ending.outcome === "none") {
    if (b.ending.outcome === "stay" && b.ending.legacy.witnessed) return "stay";
    if (b.ending.outcome === "ascend") return "ascend";
  }
  if (b.ending.outcome === "teach" && a.ending.legacy.recipient === "none" &&
      b.ending.legacy.recipient !== "none") return "teach";
}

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
  if (intent.type === "nascentJourney") {
    const fight = after.nascentJourney.war?.fight;
    if (fight?.field === "he" && fight.battle.turn === 0 && !before.nascentJourney.war?.fight &&
        before.life === after.life && after.status === "alive" && after.social.gender === "male" &&
        ["challengeHe", "honorHe", "ambushHe", "borrowHe"].includes(intent.action.kind))
      return { kind: "north", tideArray: fight.fair === false };
    if (intent.action.kind === "halfOpen" && before.life === after.life && after.status === "alive" &&
        after.social.gender === "male" && !before.nascentJourney.gate.opened && after.nascentJourney.gate.opened)
      return { kind: "halfGate", nearDark: gateScene(after.nascentJourney).nearDark };
    const kind = journeyFilm(before, after);
    if (kind) return { kind };
  }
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
