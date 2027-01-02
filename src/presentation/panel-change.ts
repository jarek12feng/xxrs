import type { ObjectDirective } from "vue";

// A newly rendered decision must not receive the key still held on the
// previous one. The route preview deliberately keeps its buttons live.
function guardDecision(event: Event) {
  const dock = event.currentTarget as HTMLElement;
  const stage = dock.parentElement;
  const held = event instanceof KeyboardEvent && event.repeat &&
    (event.key === "Enter" || event.key === " ") &&
    event.target instanceof Element && event.target.closest("button");
  const waiting = stage?.dataset.stage === "roads" ? ".view-land.arriving" : ".view-land.changing";
  if (!held && !stage?.hasAttribute("data-receipt") && !stage?.querySelector(waiting)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

// Restart the CSS entrance for a different set of choices without replacing
// the dock. Keeping the element preserves its scroll position and focus.
// No layout reads, timers or DOM snapshots on hover or on a combat turn.
export const vPanelChange: ObjectDirective<HTMLElement, string> = {
  mounted(el) {
    el.addEventListener("click", guardDecision, true);
    el.addEventListener("keydown", guardDecision, true);
  },
  beforeUnmount(el) {
    el.removeEventListener("click", guardDecision, true);
    el.removeEventListener("keydown", guardDecision, true);
  },
  updated(el, { value, oldValue }) {
    if (value !== oldValue) el.toggleAttribute("data-panel-alternate");
  },
};
