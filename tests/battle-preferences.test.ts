// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { expect, it, vi } from "vitest";
import { provideBattlePreferences, useBattleReading } from "../src/presentation/battle-preferences";

it("opens hints only during fights, respects manual folding and handles blocked storage", async () => {
  const active = ref(false);
  const scene = ref("storm");
  let prefs!: ReturnType<typeof provideBattlePreferences>;
  let reading!: ReturnType<typeof useBattleReading>;
  const child = { setup() {
    reading = useBattleReading(active, () => scene.value);
    return () => h("div");
  } };
  const app = createApp({ setup() {
    prefs = provideBattlePreferences();
    return () => h(child);
  } });
  app.mount(document.createElement("div"));
  try {
    expect(prefs.swift.value).toBe(false);
    expect(prefs.hints.value).toBe(false);
    vi.spyOn(localStorage, "setItem").mockImplementation(() => { throw Error("blocked"); });
    prefs.setHints(true);
    await nextTick();
    expect(prefs.notice.value).toContain("未能记住");
    expect(reading.value).toBe(false);
    active.value = true;
    await nextTick();
    expect(reading.value).toBe(true);
    reading.value = false;
    prefs.setPace(true);
    await nextTick();
    expect(reading.value).toBe(false);
    scene.value = "trial";
    await nextTick();
    expect(reading.value).toBe(true);
    active.value = false;
    await nextTick();
    expect(reading.value).toBe(false);
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(prefs.swift.value).toBe(false);
    expect(prefs.hints.value).toBe(false);
  } finally {
    app.unmount();
    vi.restoreAllMocks();
  }
});
