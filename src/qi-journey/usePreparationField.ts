import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import { orbitPath } from "./orbit-path";
import { preparationIds, preparationReady, type PreparationRoute } from "./preparation";

export function usePreparationField(
  game: () => State,
  inspecting: () => boolean,
  send: (intent: Intent) => void,
) {
  const focused = ref<PreparationRoute>();
  const landed = ref(false);
  let requested: Intent | undefined;
  const fieldRoute = computed(() => {
    if (!inspecting()) return;
    const s = game(), q = s.qiJourney;
    if (q.node || q.trial || q.gates || preparationReady(s)) return;
    return focused.value ?? preparationIds.find(key => q.preparations[0]![key] > 0) ?? orbitPath(s)?.route;
  });
  function focusRoute(route?: PreparationRoute) {
    focused.value = route;
    landed.value = false;
  }
  function prepare(intent: Intent) {
    requested = intent;
    send(intent);
  }
  watch(inspecting, () => { focusRoute(); requested = undefined; });
  // Match a requested technique to a committed 1 → 2 transition. Opening a
  // saved checkpoint, taking another option or being interrupted never plays it.
  watch(game, (after, before) => {
    const intent = requested;
    requested = undefined;
    landed.value = false;
    if (!fieldRoute.value || intent?.type !== "qiJourney") return;
    const route = preparationIds.find(key =>
      after.qiJourney.preparations[0]![key] > before.qiJourney.preparations[0]![key]);
    if (!route) return;
    focused.value = route;
    landed.value = intent.action === `prep:${route}:orbit` &&
      before.qiJourney.preparations[0]![route] === 1 && after.qiJourney.preparations[0]![route] === 2;
  });
  return { fieldRoute, landed, focusRoute, prepare };
}
