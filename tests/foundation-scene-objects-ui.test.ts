import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { expect, it } from "vitest";

import CompanionshipPanel from "../src/companionship/CompanionshipPanel.vue";
import { type Intent } from "../src/core";

it("companion route keeps material costs and supports preparation without issuing a story command", async () => {
  const state = createGame("归路", "wood", 42);
  state.realm = 1;
  state.companionship.stage = "prepare";
  state.herbs = 8;
  const before = structuredClone(state),
    commands: Intent[] = [];
  let equipment = 0;
  const host = document.createElement("div");
  const app = createApp(CompanionshipPanel, {
    game: state,
    busy: false,
    onAct: (i: Intent) => commands.push(i),
    onEquipment: () => equipment++,
  });
  app.mount(host);
  try {
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="route"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("消耗灵草 4");
    expect(host.querySelector('[data-hotspot="equipment"]')).toBeNull();
    expect(host.querySelector('[data-hotspot="route"] .hotspot-mark')).toBeNull();
    expect(commands).toEqual([]);
    expect(state).toEqual(before);
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent?.includes("查看功法装配"))!
      .click();
    expect(equipment).toBe(1);
    expect(commands).toEqual([]);
    expect(state).toEqual(before);
  } finally {
    app.unmount();
  }
});
