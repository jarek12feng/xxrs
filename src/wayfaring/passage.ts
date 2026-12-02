import { goldenAuctionRoute } from "./geography";
import { advanceJourney } from './engine';
import type { State, Intent } from "../world";
import { ruinsPreparationError } from "../outer-sea/state";
/** Long sea journeys retain their own command and remaining time across events/reloads.
 * No second position is stored: the chapter remains at its last safe origin. */
export const passageRoutes = {
  "sea:guild": {from:"ferry",to:"guild",months:goldenAuctionRoute.months},
  "sea:guildReturn": {from:"guild",to:"ferry",months:goldenAuctionRoute.months},
  "lizhao:visit": {from:"away",to:"harbor",months:6},
  "lizhao:leave": {from:"harbor",to:"away",months:6},
  "sea:sail": { from: "home", to: "ferry", months: 6 },
  "sea:home": { from: "ferry", to: "home", months: 6 },
  "sea:homeBySteps": { from: "ferry", to: "home", months: 5 },
  "sea:enter": { from: "ferry", to: "ruins", months: 2 },
  "sea:enterByChart": { from: "ferry", to: "ruins", months: 1 },
  "sea:guildToRuins": { from: "guild", to: "ruins", months: 2 },
  "sea:return": { from: "ruins", to: "ferry", months: 1 },
  "conclave:visit": { from: "away", to: "court", months: 2 },
  "conclave:leave": { from: "court", to: "away", months: 2 },
  "conclave:enter": { from: "court", to: "vault", months: 2 },
} as const;
export type PassageRoute = keyof typeof passageRoutes;
export const isChartPassage = (route: unknown) => route === "sea:enterByChart" || route === "sea:guildToRuins";
export interface Passage {
  route: PassageRoute;
  total: number;
  remaining: number;
}
export function passageKey(
  domain: "sea" | "conclave" | "lizhao",
  kind: string,
): PassageRoute | null {
  const key = `${domain}:${kind}`;
  return Object.hasOwn(passageRoutes, key) ? (key as PassageRoute) : null;
}
export function passageTotal(s: State, route: PassageRoute) {
  return route === "conclave:enter" && s.conclave.route === "shelter"
    ? 6
    : passageRoutes[route].months;
}
export function passageIntent(route: PassageRoute): Intent {
  const [domain, kind] = route.split(":");
  return {
    type: domain === "sea" ? "outerSea" : domain === "lizhao" ? "lizhao" : "conclave",
    action: { kind },
  } as Intent;
}
export function isPassageContinuation(s: State, intent: Intent) {
  const p = s.wayfaring.passage;
  return (
    !!p &&
    (intent.type === "outerSea" || intent.type === "conclave" || intent.type === "lizhao") &&
    passageKey(
      intent.type === "outerSea" ? "sea" : intent.type === "lizhao" ? "lizhao" : "conclave",
      intent.action.kind,
    ) === p.route
  );
}
export function passageError(s: State, route: PassageRoute | null) {
  return s.wayfaring.passage && s.wayfaring.passage.route !== route
    ? "先继续当前航程，或明确放弃此行"
    : "";
}
export function passageMonths(
  s: State,
  route: PassageRoute | null,
  fallback: number,
) {
  return route && s.wayfaring.passage?.route === route
    ? s.wayfaring.passage.remaining
    : fallback;
}
export function validPassage(s: State) {
  const p = s.wayfaring.passage;
  if (p === null) return true;
  if (
    !p ||
    !Object.hasOwn(passageRoutes, p.route) ||
    s.wayfaring.trip ||
    s.realm < 2 ||
    !s.goldenCore.farShore ||
    (isChartPassage(p.route) && (s.realm !== 2 || !s.outerSea?.guildChart || !!ruinsPreparationError(s.outerSea))) ||
    (p.route === "sea:homeBySteps" && (!s.goldenCore.cloudSteps ||
      (s.realm === 3 && s.nascentSoul.ability !== "done")))
  )
    return false;
  const sea = p.route.startsWith("sea:");
  return (
    (p.route.startsWith("lizhao:") ? s.lizhao.location : sea ? s.outerSea.location : s.conclave.location) ===
      passageRoutes[p.route].from &&
    (p.route.startsWith("lizhao:") ? !s.lizhao.duel && s.outerSea.location === "ferry" && s.conclave.location === "away" : sea
      ? !s.outerSea.duel && s.conclave.location === "away"
      : !s.conclave.duel && s.outerSea.location === "ferry") &&
    Number.isInteger(p.total) &&
    p.total === passageTotal(s, p.route) &&
    Number.isInteger(p.remaining) &&
    p.remaining >= 0 &&
    p.remaining <= p.total
  );
}
/** Caller owns qualification and final arrival/rewards. This only advances the clock. */
export function advancePassage(
  input: State,
  route: PassageRoute,
  tick: (s: State) => State,
  interrupted: (s: State) => unknown,
) {
  let s = structuredClone(input);
  s.wayfaring.passage ??= {
    route,
    total: passageTotal(s, route),
    remaining: passageTotal(s, route),
  };
  const result=advanceJourney(s,{
    remaining:n=>n.wayfaring.passage!.remaining,
    consume:n=>{n.wayfaring.passage!.remaining--;},tick,
    interrupted:(_before,n)=>interrupted(n),
  });
  s=result.state;
  if(result.stopped)return result;
  s.wayfaring.passage = null;
  return { state: s, stopped: false };
}
