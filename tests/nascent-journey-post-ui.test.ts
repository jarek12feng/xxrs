// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, migrateSave, type Intent } from "../src/core";
import atPost from "../docs/nascent-people-20261120/father-at-post.json";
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
  } finally {
    app.unmount();
    host.remove();
  }
});
