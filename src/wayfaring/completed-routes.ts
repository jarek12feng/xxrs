import type { Intent, State } from "../world";
import { storyRoute, type StoryRoute } from "./story-routes";

export function isBattleRetreat(s: State, intent: Intent) {
  if (intent.type === 'adventure') return !!s.adventure.rescue && intent.action === 'retreat';
  if (intent.type === 'expedition') return !!s.expedition.duel && intent.action === 'withdraw';
  if (intent.type === "lizhao") return s.lizhao.duel?.kind === "han" && intent.action.kind === "withdraw";
  if (intent.type === 'qiJourney') {
    return !!s.qiJourney.duel && intent.action === 'withdraw' ||
      !!s.qiJourney.narrative.duel && ['cave:return', 'ambush:return'].includes(intent.action);
  }
  return false;
}

/** Project a saved return, never dispatch a second command. Ordinary quoted returns
 * stay with their chapter controller; only automatic or combat returns belong here. */
export function completedStoryRoute(
  next: State,
  old: State,
  intent?: Intent,
): StoryRoute | null {
  if (next === old || next.status !== "alive" || next.life !== old.life)
    return null;
  let route: StoryRoute | null = null;
  if (intent && isBattleRetreat(old, intent)) {
    // The zero-month return has already been shown on the first retreat.
    if (intent.type === "qiJourney" && intent.action === "withdraw" &&
        old.qiJourney.node===3 && old.qiJourney.vaultTrail) return null;
    route = storyRoute(old, intent);
  } else if (old.qiJourney.narrative.duel && !next.qiJourney.narrative.duel &&
    next.qiJourney.narrative.location === "home") {
    route = storyRoute(old, {
      type: "qiJourney",
      action: old.qiJourney.narrative.location === "branch" ? "ambush:return" : "cave:return",
    });
  } else if (old.lizhao.duel?.kind === "han" && !next.lizhao.duel && next.lizhao.location === "harbor") {
    route = storyRoute(old, { type: "lizhao", action: { kind: "withdraw" } });
  } else if (
    (old.goldenCore.duel ||
      (old.goldenCore.expedition === "won" &&
        next.goldenCore.gathered > old.goldenCore.gathered)) &&
    ["path", "won"].includes(old.goldenCore.expedition) &&
    next.goldenCore.expedition === "idle" &&
    !next.goldenCore.duel
  ) {
    route = storyRoute(
      { ...old, goldenCore: { ...old.goldenCore, duel: null } },
      { type: "goldenCore", action: { kind: "withdraw" } },
    );
  } else if (
    old.outerSea.duel &&
    old.outerSea.location === "ruins" &&
    !next.outerSea.duel &&
    next.outerSea.location === "ferry"
  ) {
    route = storyRoute(
      { ...old, outerSea: { ...old.outerSea, duel: null } },
      { type: "outerSea", action: { kind: "return" } },
    );
  } else if (
    old.conclave.duel &&
    old.conclave.location === "vault" &&
    !next.conclave.duel &&
    next.conclave.location === "court"
  ) {
    route = storyRoute(
      { ...old, conclave: { ...old.conclave, duel: null } },
      { type: "conclave", action: { kind: "withdraw" } },
    );
  }
  // Geometry/mode reuse the chapter itinerary; its quoted future cost is irrelevant
  // to a completed result. No chapter state or saved reward is changed here.
  return route
    ? {
        ...route,
        months: 0,
        stones: 0,
        herbs: 0,
        error: "",
        startProgress: 0,
        note: "归途已随本次结果保存，不另扣年月或补给。",
      }
    : null;
}
