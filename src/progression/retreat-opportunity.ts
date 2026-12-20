import { firstRosterEnds } from "../timeline/first-roster";
import { travelLocation, travelQuote } from "../wayfaring/rules";
import { snowHands, snowPouchAge } from "../foundation-journey/snow-reunion";
import { teachingHandover, teachingSpeaker } from "../golden-story/teaching";
import { goldenStoryQuote } from "../golden-story/rules";
import { conclaveQuote } from "../conclave/rules";
import { queRemaining } from "../nascent-journey/people-history";
import { journeyMonths } from "../nascent-journey/state";
import { nascentJourneyQuote } from "../nascent-journey/rules";
import { originWindow } from "../origin-road/window";
import { roadClue, hirePrice } from "../origin-road/rules";
import type { State } from "../world";

/** All deadlines here are inclusive. Travel and time at the scene are additional. */
export interface RetreatOpportunity {
  title: string;
  deadline: number;
  travel: number;
  preparation: number;
  target?: number;
  hire?: { cost: number; skill: string };
  after: string;
}

export function retreatOpportunity(s: State): RetreatOpportunity | null {
  if (s.status !== "alive" || s.pending || s.social.scene) return null;
  if (s.realm === 0) {
    const window = originWindow(s);
    if (!window) return null;
    const clue = roadClue(s);
    const hire = clue.skilled ? undefined : { cost: hirePrice, skill: clue.skill };
    return { ...window, hire, travel: 0, preparation: 0, after: "到洞府点开案上路引。" };
  }
  if (s.realm === 1) {
    const q = s.foundationJourney;
    if (s.month >= firstRosterEnds || q.ferry < 4 || q.sides.snow.step === 3 || q.aftermath.snow) return null;
    const hands = snowHands(s);
    const known = [
      snowPouchAge(s) !== undefined && hands.healer,
      s.qiJourney.narrative.initiation.practice === "passed" && hands.watch,
    ].filter(Boolean);
    if (!known.length) return null;
    const trip = travelLocation(s) === "snow" ? null : travelQuote(s, "snow");
    if (trip?.error) return null;
    return {
      title: `雪线旧门 · ${known.join("与")}当值`, deadline: firstRosterEnds - 1,
      travel: trip?.remaining ?? 0, preparation: 0,
      after: "换班后仍可找掌药人和守门弟子查旧案。",
    };
  }
  if (s.realm === 2) {
    if (!s.conclave.introduced || s.month >= teachingHandover || s.goldenStory.practice) return null;
    const here = teachingSpeaker(s, "seat").present;
    if (!here && !s.goldenStory.teachingSources.includes("seat")) return null;
    const trip = here ? null : conclaveQuote(s, {kind: "visit"});
    if (trip?.error) return null;
    const atCourt: State = here ? s : { ...s, conclave: { ...s.conclave, location: "court" } };
    const topics = ["method", "spirit", "pill", "ground"] as const;
    const costs = topics.map(topic => goldenStoryQuote(atCourt, { kind: "ask", source: "seat", topic }))
      .filter(offer => !offer.error).map(offer => offer.months);
    if (!costs.length) return null;
    return {
      title: "会谷 · 沈观微亲授", deadline: teachingHandover - 1,
      travel: trip?.months ?? 0, preparation: Math.min(...costs),
      after: "按最快一项问法开课估算，交班后由当值传讲人接手。",
    };
  }
  const j = s.nascentJourney;
  // The returned ship marks the valley. The cultivator has actually met Que
  // only after turning the furnace or following his trail on this route.
  if (!j.boat.landed || (!j.furnace.turned && j.people?.trail !== "tracks") ||
      j.valley.outcome !== "none" || queRemaining(s) <= 0 || nascentJourneyQuote(s, "visitFerry").error) return null;
  const travel = journeyMonths("ferry", "valley", j.furnace.bridgeBroken);
  if (travel === null) return null;
  return {
    title: "无春药谷 · 与阙行舟换药引", deadline: s.month + queRemaining(s) - 1,
    travel, preparation: 0,
    after: (j.valley.lured ? "" : "须到泉边引开守兽。") + "错过换药，仍可自行悟方。",
  };
}
