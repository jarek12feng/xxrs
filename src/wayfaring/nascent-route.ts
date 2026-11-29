import type { Intent, State } from "../world";
import { nascentJourneySite } from "../nascent-journey/landmark";
import { nascentJourneyQuote, nascentTravelDestination } from "../nascent-journey/rules";
import type { JourneyPlace } from "../nascent-journey/state";
import type { StoryRoute } from "./story-routes";

// Schematic coordinates, separate from the fixed durations in the journey rules.
const points = {
  home: [675, 365], ferry: [850, 310], orchard: [195, 190], furnace: [485, 125],
  pass: [110, 325], valley: [315, 150], steles: [590, 170], trialBank: [385, 280],
  gate: [625, 250], estate: [825, 430], swordyard: [310, 355],
} as const satisfies Record<JourneyPlace, readonly [number, number]>;

export function nascentStoryRoute(s: State, intent: Extract<Intent, { type: "nascentJourney" }>): StoryRoute | null {
  const j = s.nascentJourney;
  const from = j.location;
  const to = nascentTravelDestination(j, intent.action.kind);
  if (!to || from === to) return null;

  const { months, error } = nascentJourneyQuote(s, intent.action.kind);
  // Following the trial boat takes the player through the air. The boat itself travels downstream.
  const walking = (from === "home" && to === "ferry") || (from === "ferry" && to === "home");
  const trip = intent.action.kind === "continueTravel" ? j.travel : null;
  return {
    domain: "nascentJourney", intent, from, to, path: [from, to],
    title: walking ? "古渡 · 浅滩小路" : "元婴行旅 · 踏虚",
    sites: [from, to].map(id => {
      const [x, y] = id === "trialBank" && j.voyage.bank === "orchard" ? points.orchard : points[id];
      const [, name] = nascentJourneySite(s, id);
      return { id, name, x, y };
    }),
    mode: walking ? "walk" : "flight",
    distance: 0, months, error, stones: 0, herbs: 0,
    startProgress: trip ? 1 - trip.remaining / trip.total : 0,
    note: walking ? "沿古渡小路往来，不另扣年月。" : "按本段行程结算，遇事暂歇后可继续余程。",
  };
}
