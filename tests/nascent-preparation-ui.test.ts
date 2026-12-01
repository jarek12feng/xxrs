// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import NascentPanel from "../src/nascent-soul/NascentPanel.vue";
import { nascentInteractions } from "../src/nascent-soul/view";
import { lateFailureCheckpoint } from "../docs/remaining-task-failures-20261118/late-checkpoint";

it("lets a cultivator recover and adjust equipped artifacts at the method stone before retrying", async () => {
  const ready = lateFailureCheckpoint("nascent");
  const method = ready.nascentSoul.thunder.method === "continuity" ? "stillness" : "continuity";
  const changed = dispatch(ready, { type: "nascentSoul", action: { kind: "studyMethod", method }, id: "prepare-new-method" });
  expect(changed.nascentSoul.thunder.practiced).toBe(false);
  expect(changed.month - ready.month).toBe(12);
  changed.injury = 1;
  const state = shallowRef(migrateSave(JSON.parse(JSON.stringify(changed))));
  expect(validState(state.value)).toBe(true);
  const host = document.body.appendChild(document.createElement("div"));
  let serial = 0;
  const app = createApp({
    render: () => h(NascentPanel, {
      game: state.value, busy: false,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: `prepare-book-${++serial}` });
      },
    }),
  });
  app.mount(host);
  try {
    const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim().startsWith(label));
    button("元婴玉简与试雷台")!.click();
    await nextTick();
    expect(host.textContent).toContain("元婴续篇 · 待试雷");
    expect(host.querySelector(".field-loadout summary")?.textContent).toContain("御器");
    expect(button("登近岸试雷台")?.disabled).toBe(true);
    expect(button("免费静养一月")?.disabled).toBe(false);
    const { month, stones, herbs } = state.value;
    button("免费静养一月")!.click();
    await nextTick();
    expect(state.value).toMatchObject({ month: month + 1, injury: 0, stones, herbs });
    expect(button("登近岸试雷台")?.disabled).toBe(false);
    const practice = nascentInteractions(state.value).find(r => r.action.kind === "practiceThunder");
    expect(practice).toMatchObject({ months: 1, quote: { stones: 0, herbs: 0 } });
    const pills = state.value.nascentSoul.pills;
    button("登近岸试雷台")!.click();
    await nextTick();
    expect(state.value.month).toBe(month + 2);
    expect(state.value.nascentSoul.pills).toBe(pills);
    expect(state.value.nascentSoul.thunder.battle?.kind).toBe("practice");
    expect(host.querySelector(".field-loadout")).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});
