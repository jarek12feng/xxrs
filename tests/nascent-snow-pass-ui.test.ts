// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { dispatch, migrateSave, type Intent, type State } from "../src/core";
import NascentJourneyPanel from "../src/nascent-journey/NascentJourneyPanel.vue";
import stayBeacon from "../docs/nascent-final-audit-20261120/stay-beacon.json";
import openedLamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import middleRealm from "../docs/nascent-journey-20261120/normal-month3853.json";

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function mount(initial: State) {
  const state = shallowRef(initial);
  const intents: Intent[] = [];
  app = createApp({
    render: () => h(NascentJourneyPanel, {
      game: state.value,
      onAct: (intent: Intent) => { intents.push(intent); },
    }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  return { state, intents };
}

async function click(selector: string) {
  const button = document.querySelector<HTMLButtonElement>(selector);
  expect(button, selector).toBeTruthy();
  expect(button!.disabled).toBe(false);
  button!.click();
  await nextTick();
}

function passState() {
  return document.querySelector(".snow-pass-vista")?.getAttribute("data-pass-state");
}

it("元婴分念先镇脉眼，雪罡仍要本体亲手破开", async () => {
  const enter = dispatch(migrateSave(middleRealm), { type: "nascentJourney", action: { kind: "visitPass" }, id: "pass" });
  const { state } = mount(enter);
  const vein = () => document.querySelector(".vein-eye");
  expect(document.querySelector(".drug-cart, .road-marten")).toBeNull();
  expect(vein()?.getAttribute("aria-label")).toContain("翻涌");
  state.value = dispatch(enter, { type: "nascentJourney", action: { kind: "shelterCart" }, id: "shelter" });
  await nextTick();
  expect(state.value.nascentJourney.note).toContain("脉眼");
  expect(vein()?.getAttribute("aria-label")).toContain("稳住");
  expect(state.value.nascentJourney.pass.cleared).toBe(false);
  state.value = dispatch(state.value, { type: "nascentJourney", action: { kind: "partWind" }, id: "open" });
  await nextTick();
  expect(state.value.nascentJourney.pass.cleared).toBe(true);
  expect(state.value.nascentJourney.note).toContain("山脉");
});

it("从留界静室返关，冰焰只在施法后消散，重看关石不会再次发令", async () => {
  vi.useFakeTimers();
  const { state, intents } = mount(migrateSave(stayBeacon));
  await click('[data-hotspot="ridge"]');
  await click('[data-journey-action="visitPass"]');
  expect(intents).toEqual([{ type: "nascentJourney", action: { kind: "visitPass" } }]);
  state.value = dispatch(state.value, { ...intents[0]!, id: "visit-snow-pass" });
  await nextTick();
  expect(state.value.nascentJourney.location).toBe("pass");
  expect(passState()).toBe("waiting");
  expect(Array.from(document.querySelectorAll(".ice-flame"), wagon => wagon.getAttribute("data-road")).sort())
    .toEqual(["gate", "lower", "upper"]);

  const month = state.value.month;
  const oldEscort = { ...state.value.nascentJourney.pass };
  await click('[data-hotspot="snow-ridge"]');
  await click('[data-journey-action="sweepSnowPass"]');
  expect(passState()).toBe("waiting");
  expect(intents[1]).toEqual({ type: "nascentJourney", action: { kind: "sweepSnowPass" } });
  state.value = dispatch(state.value, { ...intents[1]!, id: "open-snow-pass" });
  await nextTick();
  expect(passState()).toBe("casting");
  expect(document.querySelector(".journey-actor.airborne")).toBeTruthy();
  expect(document.querySelector(".field-guest.young, [data-hotspot='pass-stone']")).toBeNull();
  expect(document.querySelector(".journey-receipt")?.textContent ?? "").not.toContain(state.value.nascentJourney.note);
  await vi.advanceTimersByTimeAsync(10000);
  expect(passState()).toBe("open");
  expect(document.querySelector(".journey-actor.airborne")).toBeNull();
  await click('[data-hotspot="pass-stone"]');
  expect(document.querySelector(".tide-reading")?.textContent).toContain("车辙");
  expect(document.querySelector('[data-journey-action="sweepSnowPass"]')).toBeNull();
  expect(intents).toHaveLength(2);
  expect(state.value.month).toBe(month);
  expect(state.value.nascentJourney.pass).toEqual(oldEscort);
});

it("在青嶂重载既有圆满档直接看见已通雪廊，立碑前仍是原有脉眼现场", async () => {
  const { state, intents } = mount(migrateSave(openedLamp));
  expect(passState()).toBe("open");
  expect(intents).toEqual([]);
  state.value = dispatch(migrateSave(middleRealm), {
    type: "nascentJourney", action: { kind: "visitPass" }, id: "middle-realm-pass",
  });
  await nextTick();
  expect(passState()).toBeUndefined();
  expect(document.querySelector(".vein-eye")).toBeTruthy();
  expect(intents).toEqual([]);
});

it("减少动态时成功出剑立即显示通路和冰焰，角色留在关石旁", async () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: true, addEventListener() {}, removeEventListener() {},
  } as unknown as MediaQueryList);
  const before = dispatch(migrateSave(stayBeacon), {
    type: "nascentJourney", action: { kind: "visitPass" }, id: "accessible-pass",
  });
  const { state } = mount(before);
  expect(passState()).toBe("waiting");
  state.value = dispatch(before, {
    type: "nascentJourney", action: { kind: "sweepSnowPass" }, id: "accessible-opening",
  });
  await nextTick();
  expect(passState()).toBe("open");
  expect(document.querySelector(".journey-actor.airborne")).toBeNull();
  expect(document.querySelectorAll(".ice-flame")).toHaveLength(3);
});

it("漫水桥可直接回到掌尺棚所在的山口，读档时仍能找到回路", async () => {
  let s = migrateSave(middleRealm);
  for (const kind of ["visitPass", "shelterCart", "partWind", "learnBackwater"] as const) {
    s = dispatch(s, { type: "nascentJourney", action: { kind }, id: `ui-old-ruler:${kind}` });
  }
  expect(s.nascentJourney.voyage.ridgeSurvey).toBeTruthy();
  const reloaded = migrateSave(JSON.parse(JSON.stringify(s)));
  const { state, intents } = mount(reloaded);
  expect(document.querySelector(".ridge-ford")).not.toBeNull();
  expect(document.activeElement?.getAttribute("data-hotspot")).toBe("ridge-rule");
  expect(document.querySelector('.survey-rule')?.closest("[data-hotspot]")?.getAttribute("data-hotspot")).toBe("ridge-rule");
  expect(document.querySelector('.ford-cart')?.closest("[data-hotspot]")?.getAttribute("data-hotspot")).toBe("ridge-cart");
  await click('[data-ridge-exit]');
  const ruler = document.querySelector<HTMLButtonElement>('[data-hotspot="yu-scale"]');
  expect(ruler).not.toBeNull();
  expect(document.activeElement).toBe(ruler);
  await click('[data-hotspot="yu-scale"]');
  await click('[data-journey-action="readYuRuler"]');
  expect(intents).toEqual([{ type: "nascentJourney", action: { kind: "readYuRuler" } }]);
  expect(state.value).toBe(reloaded);
});
