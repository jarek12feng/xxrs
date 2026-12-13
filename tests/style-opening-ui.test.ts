// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { expect, it, vi } from "vitest";
import StyleOpening from "../src/scene2d/combat/StyleOpening.vue";

it("只填空起手，提示另设用草，不触发开战，已有手选仅显示建议", async () => {
  const container = document.createElement("div");
  const readonly = ref(false), herbs = ref(1), limit = ref(0), onApply = vi.fn();
  const options = [{ id: "springBind", label: "青木缚形", forecast: { herbs: 1, damage: 3, incoming: 5, healing: 0 } }];
  const app = createApp(() => h(StyleOpening, { main: "spring", previous: "", options, herbs: herbs.value, limit: limit.value, readonly: readonly.value, onApply }));
  app.mount(container);
  try {
    expect(container.textContent).toMatch(/长春诀.*青木缚形/);
    expect(container.textContent).toMatch(/灵草 1.*另设/);
    expect(onApply).not.toHaveBeenCalled();
    container.querySelector("button")!.click();
    expect(onApply.mock.calls).toEqual([[["springBind", "", ""]]]);
    readonly.value = true;
    await nextTick();
    expect(container.textContent).toContain("青木缚形");
    expect(container.querySelector("button")).toBeNull();
    limit.value = 1;
    await nextTick();
    expect(container.textContent).not.toContain("另设");
    herbs.value = 0;
    await nextTick();
    expect(container.textContent).toBe("");
    expect(onApply).toHaveBeenCalledOnce();
  } finally {
    app.unmount();
  }
});
