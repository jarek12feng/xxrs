// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { combatFeedback, type CombatFeedback } from "../src/foundation-journey/feedback";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import checkpoint from "../docs/agency-review-20261118/application-start.json";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { finishSpiritManual } from "../tools/spirit-policy";

function mount(reducedMotion = false, initial: State = migrateSave(checkpoint)) {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: reducedMotion } as MediaQueryList);
  const state = shallowRef(initial);
  const feedback = shallowRef<CombatFeedback | null>(null);
  const host = document.createElement("div");
  document.body.append(host);
  let serial = 0;
  const submit = (action: Extract<Intent, { type: "foundationJourney" }>["action"]) => {
    const previous = state.value;
    const intent = { type: "foundationJourney", action, id: `well-array-ui-${++serial}` } as const;
    state.value = dispatch(previous, intent);
    expect(validState(state.value)).toBe(true);
    feedback.value = combatFeedback(previous, state.value, intent);
    return nextTick();
  };
  const app = createApp({ render: () => h(FoundationPanel, { game: state.value, busy: false, combatFeedback: feedback.value }) });
  app.mount(host);
  return {
    host, state, feedback, submit,
    effect: () => host.querySelector<HTMLElement>(".well-array-light"),
    close() { app.unmount(); host.remove(); vi.restoreAllMocks(); vi.useRealTimers(); },
  };
}

it("grounds the array in the inheritance chamber and shows the resolved incoming flow until the next tell", async () => {
  vi.useFakeTimers();
  const view = mount();
  try {
    await view.submit({ kind: "battle", battle: "application" });
    expect(view.state.value.foundationJourney.duel?.id).toBe("application");
    expect(view.host.querySelector<HTMLElement>(".scene-landscape")?.style.backgroundImage).toContain("inheritance-room.webp");
    expect(view.host.querySelector(".battle-array, .combat-enemy img")).toBeNull();
    expect(view.effect()?.dataset).toMatchObject({ incoming: "guard", phase: "ready" });
    await view.submit({ kind: "move", move: "guard" });
    vi.advanceTimersByTime(940);
    await nextTick();
    await view.submit({ kind: "move", move: "discern" });
    expect(view.effect()?.dataset).toMatchObject({ incoming: "guard", phase: "approach" });
    expect(view.effect()?.querySelector(".well-impact")).toBeNull();
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(view.effect()?.dataset).toMatchObject({ incoming: "guard", phase: "impact" });
    expect(view.effect()?.querySelector('[data-impact="array"]')).not.toBeNull();
    expect(!!view.effect()?.querySelector('[data-impact="player"]')).toBe(!!view.feedback.value?.incoming);
    vi.advanceTimersByTime(520);
    await nextTick();
    expect(view.effect()?.dataset).toMatchObject({ incoming: "strike", phase: "ready" });
    expect(view.effect()?.querySelector(".well-impact")).toBeNull();
  } finally { view.close(); }
});

it("keeps the new tell still with reduced motion and removes the effect when retreating", async () => {
  vi.useFakeTimers();
  const view = mount(true);
  try {
    await view.submit({ kind: "battle", battle: "application" });
    await view.submit({ kind: "move", move: "guard" });
    await view.submit({ kind: "move", move: "discern" });
    expect(view.effect()?.dataset).toMatchObject({ incoming: "strike", phase: "ready" });
    expect(view.effect()?.querySelector(".well-impact")).toBeNull();
    await view.submit({ kind: "withdraw" });
    expect(view.effect()).toBeNull();
  } finally { view.close(); }
});

it("shows crossed reflections for the sword inheritance's first committed tell", async () => {
  const journey = journeyPlayer(journeyCheckpoint("male", false, "sword", "blade"));
  journey.act({ kind: "travel", destination: "ferry" });
  journey.fight("well");
  journey.act({ kind: "inherit", technique: "blade" });
  finishSpiritManual(journey);
  const view = mount(true, journey.state);
  try {
    await view.submit({ kind: "battle", battle: "application" });
    expect(view.effect()?.dataset).toMatchObject({ incoming: "discern", phase: "ready" });
    expect(view.effect()?.getAttribute("aria-label")).toContain("两路倒光");
    expect(view.effect()?.querySelectorAll(".crossed i")).toHaveLength(2);
  } finally { view.close(); }
});
