// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, nextTick, type App } from "vue";
import { createCultivator } from "../tools/cultivator-fixture";
import InventoryPanel from "../src/InventoryPanel.vue";

import TreasurePanel from "../src/treasures/TreasurePanel.vue";
import { type Intent } from "../src/core";

let app: App;
afterEach(() => { app?.unmount(); document.body.replaceChildren(); });
function mount(component: App) {
  app = component;
  app.mount(document.body.appendChild(document.createElement("div")));
}
function button(selector: string, text: string) {
  const found = [...document.querySelectorAll<HTMLButtonElement>(selector)].find(b => b.textContent?.includes(text));
  expect(found, text).toBeDefined();
  return found!;
}

it("储物格区分已装备与查看中，查看未持有药品不发出命令", async () => {
  const game = createCultivator("行囊", "wood", 42);
  game.journey.equipped = "sword";
  game.journey.relics.sword = 1;
  game.growth.medicines.healing = 0;
  const intents: Intent[] = [];
  mount(createApp(InventoryPanel, { game, busy: false, onAct: (i: Intent) => intents.push(i) }));
  const sword = button(".item-grid button", "听松灵剑");
  expect(sword.textContent).toContain("已装备");
  document.querySelector<HTMLInputElement>(".inventory-catalog input")!.click();
  await nextTick();
  button(".item-grid button", "回春散").click();
  await nextTick();
  expect(sword.getAttribute("aria-pressed")).toBe("false");
  expect(document.querySelector(".item-detail header")?.textContent).toContain("未持有");
  expect(button(".item-detail button", "服用回春散").disabled).toBe(true);
  expect(intents).toEqual([]);
});

it("装备入口选中当前主器，浏览不换装，收回只发出一次命令", async () => {
  const game = createCultivator("随身", "wood", 42);
  game.journey.relics.sword = game.journey.relics.vial = 1;
  game.journey.equipped = "sword";
  const intents: Intent[] = [];
  mount(createApp(InventoryPanel, { game, busy: false, initialEquipment: true, onAct: (i: Intent) => intents.push(i) }));
  expect(button(".panel-tabs button", "装备").getAttribute("aria-pressed")).toBe("true");
  expect(button(".item-grid button", "听松灵剑").getAttribute("aria-pressed")).toBe("true");
  button(".item-grid button", "归元灵瓶").click();
  await nextTick();
  expect(document.querySelector(".growth-highlights > div")?.textContent).toContain("基础伤害");
  expect(intents).toEqual([]);
  button(".item-grid button", "听松灵剑").click();
  await nextTick();
  button(".item-detail button", "收回主器").click();
  expect(intents).toEqual([{ type: "treasure", action: { kind: "withdraw", item: "sword" } }]);
  expect(game.journey.equipped).toBe("sword");
});

it("御器余量不足时比较换器，显示净差且未确认前不收回", async () => {
  const game = createCultivator("御器", "wood", 42);
  game.qi = 120;
  game.journey.relics.sword = 1;
  game.journey.equipped = "sword";
  game.treasures.owned.bell = game.treasures.owned.cord = 1;
  game.treasures.equipped = ["bell"];
  const before = structuredClone(game);
  const intents: Intent[] = [];
  mount(createApp(TreasurePanel, { game, busy: false, onAct: (i: Intent) => intents.push(i) }));
  button('[aria-label="选取器物"] button', "缚风索").click();
  await nextTick();
  const swap = document.querySelector<HTMLSelectElement>('[aria-label="试换已出战器物"]');
  expect(swap).toBeTruthy();
  swap!.value = "bell";
  swap!.dispatchEvent(new Event("change"));
  await nextTick();
  const preview = swap!.closest('[aria-label="换器对照"]')!;
  expect(preview.closest("article")?.querySelector(".direct-deploy")).toBeNull();
  expect(preview.textContent).toContain("御器 4/5");
  expect(preview.textContent).toContain("反击伤害 +0、承伤 -2");
  expect(preview.textContent).toContain("守势伤害 +0、承伤 +2");
  expect(intents).toEqual([]);
  expect(game).toEqual(before);
  button('[aria-label="换器对照"] button', "先收回镇岳钟").click();
  expect(intents).toEqual([{ type: "treasure", action: { kind: "withdraw", item: "bell" } }]);
});
