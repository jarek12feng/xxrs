// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, migrateSave, type Intent } from "../src/core";
import atPost from "../docs/nascent-people-20261120/father-at-post.json";
import afterCrossing from "../docs/nascent-after-20261116/normal-save-month3533.json";
import NascentJourneyPanel from "../src/nascent-journey/NascentJourneyPanel.vue";

it("在古渡回过信后，再点同一条托信记录也会当场翻给玩家看", async () => {
  const state = shallowRef(migrateSave(atPost));
  const host = document.body.appendChild(document.createElement("div"));
  let serial = 0;
  const app = createApp({
    render: () => h(NascentJourneyPanel, {
      game: state.value,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: `回函界面-${++serial}` });
      },
    }),
  });
  async function click(selector: string, label?: string) {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button, selector).toBeTruthy();
    expect(button!.disabled).toBe(false);
    if (label) expect(button!.textContent).toContain(label);
    button!.click();
    await nextTick();
  }
  app.mount(host);
  try {
    expect(host.querySelector('button.scene-actor[data-hotspot="lu-post"] img')?.getAttribute("src")).toBe("/art/characters/luchi.webp");
    await click('[data-hotspot="lu-post"]');
    await click('[data-journey-action="answerLuPost"]');
    expect(host.querySelector('[data-hotspot="lu-post"]')?.getAttribute("aria-description")).toBe("托信已记");
    for (let read = 0; read < 2; read++) {
      await click('[data-hotspot="lu-post"]');
      expect(host.querySelector('[data-journey-action="answerLuPost"]')).toBeNull();
      expect(host.querySelector('[data-journey-action="closeLuPost"]')).toBeNull();
      await click('[data-journey-action="readLuPost"]', "请陆迟翻到回话的那一页");
      expect(host.querySelector(".journey-receipt:not(.receipt-leave-active)")?.textContent).toContain("你托的那页，记在这儿");
    }
    state.value = { ...state.value, month: state.value.month + 13 };
    await nextTick();
    const clerk = host.querySelector('button.scene-actor[data-hotspot="lu-post"]');
    expect(clerk?.textContent).toContain("掌簿人");
    expect(clerk?.querySelector("img")?.getAttribute("src")).not.toBe("/art/characters/luchi.webp");
  } finally {
    app.unmount();
    host.remove();
  }
});

it("船首残刃可拔起和按回，重载沿用保存的刃身与岸灯状态", async () => {
  const state = shallowRef(dispatch(migrateSave(afterCrossing), {
    id: "残刃-抵船", type: "nascentJourney", action: { kind: "visitFerry" },
  }));
  const month = state.value.month;
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () => h(NascentJourneyPanel, {
      game: state.value,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: `残刃-${state.value.seen.length}` });
      },
    }),
  });
  const click = async (selector: string) => {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button, selector).not.toBeNull();
    expect(button!.disabled).toBe(false);
    button!.click();
    await nextTick();
  };
  const blade = () => host.querySelector(".prow-blade");
  app.mount(host);
  try {
    expect(blade()?.getAttribute("data-lifted")).toBe("false");
    expect(blade()?.querySelector(".steel")?.getAttribute("src")).toBe("/art/nascent-journey/returned-ship.webp");
    await click('[data-hotspot="prow"]');
    await click('[data-journey-action="examineBlade"]');
    expect(blade()?.getAttribute("data-lifted")).toBe("true");
    expect(host.querySelector(".shore-lights.dark")).not.toBeNull();
    expect(host.querySelector(".blade-light")).toBeNull();
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    await nextTick();
    expect(blade()?.getAttribute("data-lifted")).toBe("true");
    await click('[data-hotspot="prow"]');
    await click('[data-journey-action="sheathBlade"]');
    expect(blade()?.getAttribute("data-lifted")).toBe("false");
    expect(host.querySelector(".shore-lights.dark")).toBeNull();
    expect(state.value.month).toBe(month);
  } finally {
    app.unmount();
    host.remove();
  }
});
