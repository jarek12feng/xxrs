// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { createApp, h, nextTick, ref } from "vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { actionReceipt } from "../src/action-feedback";
import ActionFeedback from "../src/ActionFeedback.vue";
import { provideRevealMusic } from "../src/presentation/reveal-music";

it.each(["male", "female"] as const)("筑基赴约仅苏婉宁相见时起曲，略过后读完所得再收曲（%s）", async gender => {
  const before = createCultivator("归客", "wood", 42);
  before.realm = 1;
  before.social.gender = gender;
  before.foundationJourney.whereabouts = "away";
  before.foundationJourney.departedAt = before.month;
  const after = structuredClone(before);
  after.month += 3;
  after.foundationJourney.whereabouts = "returned";
  after.foundationJourney.reunion = true;
  const receipt = actionReceipt(before, after, { type: "foundationJourney", action: { kind: "reunion" } })!;
  expect(receipt.spotlight).toBe(true);
  expect(receipt.sceneLocal).toBeFalsy();
  expect(receipt.milestone?.reunionPartner).toBe(gender === "male" ? "su" : "yin");
  const expected = gender === "male" ? "long-reunion" : undefined;
  const open = ref(true);
  const cut = vi.fn();
  let music!: ReturnType<typeof provideRevealMusic>;
  const app = createApp({ setup() {
    music = provideRevealMusic(cut);
    return () => open.value && h(ActionFeedback, { receipt, expanded: true, onClose: () => { open.value = false; } });
  } });
  const host = document.body.appendChild(document.createElement("div"));
  const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  try {
    app.mount(host);
    expect(music.value).toBe(expected);
    escape();
    await nextTick();
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();
    expect(music.value).toBe(expected);
    escape();
    await nextTick();
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(music.value).toBeUndefined();
    expect(cut).not.toHaveBeenCalled();
  } finally { app.unmount(); host.remove(); }
});
