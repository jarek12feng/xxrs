import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, nextTick, reactive, type App } from "vue";
import InventoryPanel from "../src/InventoryPanel.vue";

import {
  equipmentCategories,
  listEquipment,
  getEquipment,
} from "../src/equipment";
import {
  medicineCategories,
  listMedicines,
  getMedicine,
} from "../src/medicines";
let app: App | undefined;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
it("classifies equipment by purpose independently of shape, tier and slot", () => {
  expect(equipmentCategories).toEqual({
    attack: "攻击",
    defense: "防御",
    speed: "速度",
  });
  expect(listEquipment("attack")).toEqual(["sword", "mirror", "tideBlade", "tideSeal"]);
  expect(listEquipment("defense")).toContain("tideSeal");
  expect(listEquipment("defense")).toContain("vial");
  expect(listEquipment("speed")).toEqual([]);
  expect(getEquipment("tideSeal")).toMatchObject({
    shape: "seal",
    tier: "artifact",
    slot: "attuned",
  });
});
it("supports multiple medicine purposes without advertising nonexistent medicines", () => {
  expect(Object.values(medicineCategories)).toEqual([
    "疗伤",
    "回气",
    "修炼",
    "突破",
    "解毒",
    "神识",
    "护脉",
  ]);
  expect(listMedicines("energy")).toContain("ward");
  expect(listMedicines("meridian")).toContain("ward");
  expect(listMedicines("healing")).toEqual(["healing"]);
  expect(listMedicines("spirit")).toEqual(["clarity", "spirit"]);
  expect(listMedicines("breakthrough")).toEqual(["foundation", "goldenCore"]);
  expect(listMedicines("detox")).toEqual([]);
  expect(listMedicines("cultivation")).toEqual([]);
  expect(getMedicine("ward").categories).toEqual(["energy", "meridian"]);
});
it("shows the same purpose labels in inventory details and auxiliary cards", async () => {
  const game = createGame("分类验收", "wood", 123);
  game.journey.relics.sword = 1;
  game.journey.relics.vial = 1;
  game.growth.medicines.clarity = game.workshop.ward = game.pills = 1;
  const saved = structuredClone(game);
  app = createApp(InventoryPanel, { game, busy: false });
  app.mount(document.body.appendChild(document.createElement("div")));
  for (const [name, label] of [
    ["听松灵剑", "攻击"],
    ["归元灵瓶", "防御"],
    ["清心丹", "神识"],
    ["护脉丹", "回气 / 护脉"],
    ["筑基丹", "突破"],
  ]) {
    const button = [
      ...document.querySelectorAll<HTMLButtonElement>(".item-grid button"),
    ].find((b) => b.textContent?.includes(name));
    expect(button).toBeDefined();
    button!.click();
    await nextTick();
    expect(document.querySelector(".item-detail small")?.textContent).toContain(
      label,
    );
  }
  [...document.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.trim() === "法宝")!.click();
  await nextTick();
  const bell = [...document.querySelectorAll(".treasure-grid article")].find(
    (el) => el.textContent?.includes("镇岳钟"),
  );
  expect(bell?.textContent).toContain("防御");
  expect(game).toEqual(saved);
});

it("keeps unlocked material knowledge outside the bag until acquired, and updates the selected detail on depletion", async () => {
  const game = reactive(createGame("灵材验收", "wood", 42));
  game.realm = 1;
  game.herbs = game.workshop.iron = 0;
  game.materials = { foundation: 0, golden: 0, nascent: 0 };
  const host = document.body.appendChild(document.createElement("div"));
  app = createApp(InventoryPanel, { game, busy: false });
  app.mount(host);
  const grid = () => host.querySelector(".item-grid")!;
  const detail = () => host.querySelector(".item-detail h3")?.textContent;
  const toggle = () => host.querySelector<HTMLInputElement>(".inventory-catalog input")!;
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(button, label).toBeDefined();
    button!.click();
    await nextTick();
  };
  await click("材料");
  expect(grid().querySelectorAll("button")).toHaveLength(0);
  expect(detail()).toBeUndefined();
  toggle().click();
  await nextTick();
  expect(grid().textContent).toContain("灵蕴草");
  expect(grid().textContent).not.toContain("凝露灵草");
  expect(grid().textContent).not.toContain("紫蕴灵草");
  game.realm = 3;
  await nextTick();
  expect([...grid().querySelectorAll("img")].map(img => img.dataset.item)).toEqual([
    "material-1", "material-2", "material-3", "herbs", "iron",
  ]);
  toggle().click();
  game.materials.golden = 1;
  await nextTick();
  expect(grid().querySelectorAll("button")).toHaveLength(1);
  expect(grid().textContent).toContain("凝露灵草× 1");
  grid().querySelector("button")!.click();
  await nextTick();
  expect(detail()).toBe("凝露灵草");
  await click("丹药");
  expect(grid().textContent).not.toContain("凝露灵草");
  await click("材料");
  game.herbs = 2;
  game.materials.golden = 0;
  await nextTick();
  expect(grid().textContent).not.toContain("凝露灵草");
  expect(detail()).toBe("灵草");
  toggle().click();
  await nextTick();
  expect(grid().textContent).toContain("凝露灵草未持有");
});
