import { additionalDomains } from "./additional-story";
import { firstAssembly } from "../conclave/arrival";
import { canLeaveNow, quotedDeparture } from "./departure";
import { completedStoryRoute, isBattleRetreat } from "./completed-routes";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../world";
import {
  resumedStoryRoute,
  storyArrived,
  storyRoute,
  type StoryRoute,
} from "./story-routes";
/** UI state only. The parent publishes a new game only after persistence succeeds. */
export function useStoryTravel(
  game: () => State | null,
  busy: () => boolean,
  send: (i: Intent) => void,
  includeAdditional = false,
  finishBattleFirst = () => false,
  battleIntent: () => Intent | undefined = () => undefined,
) {
  const completedAfterBattle = ref<StoryRoute | null>(null);
  const selected = ref<StoryRoute | null>(null),
    arrived = ref(false),
    submitted = ref(false);
  const route = computed(() =>
    selected.value && game() && !arrived.value
      ? (storyRoute(game()!, selected.value.intent) ?? selected.value)
      : selected.value,
  );
  const resumable = () => game()?.wayfaring.passage;
  watch(
    resumable,
    (p) => {
      if (p && !selected.value && !includeAdditional) {
        selected.value = resumedStoryRoute(game()!);
        arrived.value = false;
      }
    },
    { immediate: true },
  );
  function clearRoute() {
    completedAfterBattle.value = null;
    selected.value = null;
    arrived.value = false;
    submitted.value = false;
  }
  function close() {
    if (!busy()) clearRoute();
  }
  function depart() {
    if (busy() || submitted.value || arrived.value || !route.value || route.value.error) return;
    selected.value = route.value;
    submitted.value = true;
    send(route.value.intent);
  }
  // A failed save leaves the same game in place. Unlock the visible retry
  // only after the parent has finished publishing or rejecting that command.
  watch(busy, pending => {
    if (!pending) submitted.value = false;
  }, { flush: "post" });
  function act(intent: Intent) {
    const state = game();
    if (busy() || submitted.value || !state) return;
    if (isBattleRetreat(state, intent)) {
      send(intent);
      return;
    }
    const next = storyRoute(state, intent);
    if (!next || next.domain === "inland" || (!includeAdditional && additionalDomains.has(next.domain))) {
      send(intent);
      return;
    }
    // The cart already quotes the fare, delay and injury. Keep the itinerary
    // when a scheduled interruption could force the player to prepare again.
    if (intent.type === "expedition" && intent.action === "enter" &&
        next.domain === "escort" && !next.error && state.expedition.cleared === 0 &&
        state.realm === 0 && state.story.stage === "waiting" &&
        canLeaveNow(state, next.months)) {
      send(intent);
      return;
    }
    // The spring shortcut already quotes the full fare on its departure button.
    // Keep map-initiated journeys and first visits on the normal confirmation.
    if (intent.type === "qiJourney" && intent.action.startsWith("enter:brook:") &&
        next.domain === "qi" && !next.error && canLeaveNow(state, next.months)) {
      send(intent);
      return;
    }
    selectRoute(next, true);
  }
  function selectRoute(next: StoryRoute, quoted: boolean) {
    completedAfterBattle.value = null;
    selected.value = next;
    arrived.value = false;
    submitted.value = false;
    const free = !next.months && !next.stones && !next.herbs && !next.error;
    const state = game()!;
    const continuing = state.wayfaring.trip || state.wayfaring.passage || state.nascentJourney.travel;
    if ((free && !continuing) || (quoted && quotedDeparture(state, next))) depart();
  }
  /** Atlas owns no local TravelMap; explicitly open every registered route. */
  function open(intent: Intent, source: "preview" | "quoted" = "preview") {
    if (busy() || !game()) return false;
    if (submitted.value) return true;
    const next = storyRoute(game()!, intent);
    if (!next) return false;
    selectRoute(next, source === "quoted");
    return true;
  }
  function viewReturn() {
    if (busy() || !completedAfterBattle.value) return;
    selected.value = completedAfterBattle.value;
    completedAfterBattle.value = null;
    arrived.value = true;
  }
  watch(game, (next, old) => {
    completedAfterBattle.value = null;
    if (!next) {
      clearRoute();
      return;
    }
    if (includeAdditional && old && !selected.value) {
      const completed = completedStoryRoute(next, old, battleIntent());
      if (completed) {
        if (finishBattleFirst()) completedAfterBattle.value = completed;
        else {
          selected.value = completed;
          arrived.value = true;
        }
        return;
      }
    }
    if (!next || !old || !selected.value || !submitted.value || next === old)
      return;
    const plan = selected.value;
    if (plan.domain === "nascentJourney" && next.nascentJourney.travel) {
      clearRoute();
      return;
    }
    if (!next.wayfaring.passage && !next.wayfaring.trip && storyArrived(next, old, plan)) {
      // A dedicated arrival scene takes over the last leg, including on skip.
      if (firstAssembly(old, next, plan.intent) ||
          (plan.domain === "escort" && next.expedition.duel) ||
          (plan.intent.type === "qiJourney" && plan.intent.action.startsWith("enter:") && next.qiJourney.node===2))
        clearRoute();
      else {
        arrived.value = true;
        submitted.value = false;
      }
    }
  });
  function cancel() {
    if (busy()) return;
    submitted.value = false;
    send({ type: "wayfaring", action: { kind: "cancel" } });
  }
  watch(
    resumable,
    (next, old) => {
      if (old && !next && !submitted.value && !arrived.value) close();
    },
  );
  return { route, arrived, completedAfterBattle, viewReturn, act, open, depart, close, cancel };
}
