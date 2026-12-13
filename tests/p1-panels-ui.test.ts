// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { createCultivator } from "../tools/cultivator-fixture";
import InventoryPanel from "../src/InventoryPanel.vue";
import WorldPanel from "../src/WorldPanel.vue";
import CultivationOutlook from "../src/CultivationOutlook.vue";
import CultivationPanel from "../src/qi-cultivation/CultivationPanel.vue";
import TreasurePanel from "../src/treasures/TreasurePanel.vue";
import { dispatch, type Intent } from "../src/core";
import { retreatPlan } from "../src/retreat";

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

it("功法研修与求教只提示实际缺口，达到心得门槛后不再提示缺心得", async () => {
  const game = createCultivator("研习", "wood", 42);
  game.journey.known = ["spring"];
  game.journey.main = "spring";
  game.stones = 120;
  game.herbs = 0;
  game.study = 2;
  const state = shallowRef(game);
  mount(createApp({ render: () => h(WorldPanel, {
    game: state.value, busy: false, running: false, embedded: true, initialTab: "skills",
  }) }));
  const shortage = () => document.querySelector(".technique-actions .shortage")?.textContent;
  expect(shortage()).toContain("还差灵草 2");
  expect(shortage()).not.toContain("灵石");
  expect(button(".technique-actions button", "研修长春诀").disabled).toBe(true);
  state.value = { ...game, herbs: 2 };
  await nextTick();
  expect(shortage()).toBeUndefined();
  expect(button(".technique-actions button", "研修长春诀").disabled).toBe(false);
  state.value = { ...game, study: 1, stones: 15 };
  button(".unlearned-techniques button", "听松剑经").click();
  await nextTick();
  expect(shortage()).toContain("心得 1、灵石 5 下品");
  expect(shortage()).not.toContain("灵草");
  expect(button(".technique-actions button", "坊市求教").disabled).toBe(true);
});

it("翻阅功法不改装配，选中替换前后显示实际主辅修搭配", async () => {
  const game = createCultivator("搭配", "wood", 42);
  game.journey.known = ["spring", "blade", "guard"];
  game.journey.main = "spring";
  game.journey.support = "guard";
  const state = shallowRef(game);
  mount(createApp({ render: () => h(WorldPanel, {
    game: state.value, busy: false, running: false, embedded: true, initialTab: "skills",
    onAct: (intent: Intent) => { state.value = dispatch(state.value, { ...intent, id: "change-main" }); },
  }) }));
  const slots = () => document.querySelector('[aria-label="当前主辅修"]')?.textContent;
  expect(slots()).toContain("长春诀");
  button('[aria-label="已习得功法"] button', "听松剑经").click();
  await nextTick();
  expect(state.value).toBe(game);
  expect(document.querySelector(".technique-card")?.textContent).toContain("替下长春诀");
  button(".technique-card button", "装配听松剑经").click();
  await nextTick();
  expect(slots()).toContain("听松剑经");
  expect(slots()).toContain("护身诀");
  expect(state.value.journey.main).toBe("blade");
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

it("切换闭关时长只刷新本段预计进度，关隘仍展示研修、心得和行功风险", async () => {
  const game = createCultivator("闭关", "wood", 42);
  game.qiJourney.cultivation.middle = false;
  game.qi = 27;
  const before = structuredClone(game);
  mount(createApp({ render: () => h("div", [
    h(CultivationPanel, { game, busy: false }),
    h(CultivationOutlook, { game, automatic: true, compact: true }),
  ]) }));
  const progress = () => document.querySelector('[aria-label="闭关进境"]');
  expect(progress()?.textContent).toContain("27 → " + (27 + retreatPlan(game).batchGain));
  const pace = document.querySelector<HTMLSelectElement>('[aria-label="闭关时长"]')!;
  pace.value = "short";
  pace.dispatchEvent(new Event("change"));
  await nextTick();
  expect(progress()?.textContent).toContain("27 → " + (27 + retreatPlan(game, "short").batchGain));
  const checks = document.querySelector('[aria-label="小周天条件"]');
  expect(checks?.textContent).toContain("主修研修");
  expect(checks?.textContent).toContain("心得");
  expect(document.querySelector(".cultivation-preparation")?.textContent).toContain("伤及经脉");
  expect(game).toEqual(before);
});
