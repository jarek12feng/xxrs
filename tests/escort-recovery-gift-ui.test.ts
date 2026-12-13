// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it } from "vitest";
import { dispatch, migrateSave, type Intent, type State } from "../src/core";
import { readiness } from "../src/combat/game";
import ExpeditionPanel from "../src/expedition/ExpeditionPanel.vue";
import { encounters } from "../src/expedition/content";
import { expeditionSession } from "../tools/expedition-simulation";

function escort() {
  const route = expeditionSession();
  route.send({ type: "expedition", action: "accept" });
  route.send({ type: "expedition", action: "enter" });
  return route;
}

function unclaimedGift() {
  let state = escort().state;
  const pattern = encounters[0].pattern;
  for (let i = 0; state.expedition.duel && i < 12; i++) {
    state = dispatch(state, { type: "expedition", action: pattern[i % pattern.length]!, id: `gift-fight-${i}` });
  }
  expect(state.expedition.cleared).toBe(1);
  expect(state.journey.learning.relic).toBe(false);
  return state;
}

let unmount: () => void;
afterEach(() => unmount?.());
function mount(initial: State) {
  const game = shallowRef(initial);
  const host = document.createElement("div");
  const commands: Intent[] = [];
  const app = createApp({ render: () => h(ExpeditionPanel, {
    game: game.value, busy: false, cartInspection: game.value.expedition.cleared === 0,
    onAct: (intent: Intent) => commands.push(intent),
  }) });
  app.mount(host);
  unmount = () => app.unmount();
  const button = (name: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.includes(name));
  async function commit() {
    game.value = dispatch(game.value, { ...commands.at(-1)!, id: `ui-${commands.length}` });
    await nextTick();
  }
  return { host, game, commands, button, commit };
}

it("护送败退读档后可分别养伤、筹资，未重新出发不扣补给", async () => {
  const route = escort();
  route.fight(false);
  const saved = migrateSave({ ...route.state, stones: 0 });
  const { host, game, commands, button, commit } = mount(saved);
  const recovery = host.querySelector(".expedition-recovery")!;
  expect(recovery.textContent).toContain("还差 2");
  expect(recovery.textContent).toContain("劳作一月");
  expect(button("动身迎战")!.disabled).toBe(true);
  button("静养一月")!.click();
  expect(commands).toEqual([{ type: "advance", activity: "rest", months: 1 }]);
  await commit();
  expect(game.value.injury).toBe(0);
  expect(button("静养一月")).toBeUndefined();
  button("劳作一月")!.click();
  await commit();
  expect(game.value.stones).toBe(5);
  expect(game.value.month).toBe(saved.month + 2);
  expect(game.value.expedition.duel).toBeNull();
  expect(button("动身迎战")!.disabled).toBe(false);
  button("动身迎战")!.click();
  await commit();
  expect(game.value.stones).toBe(3);
  expect(game.value.month).toBe(saved.month + 3);
  expect(game.value.expedition.duel?.turn).toBe(0);
});

it.each(["sword", "vial"] as const)("护送后分开收下、装配、取签，逐次以保存结果为准 · %s", async relic => {
  const before = unclaimedGift();
  const { host, game, commands, button, commit } = mount(before);
  const name = relic === "sword" ? "听松灵剑" : "归元灵瓶";
  const use = relic === "sword" ? "截断主涌" : "接住回流";
  expect(host.textContent).not.toContain("伤势 +1");
  const choice = button("收下" + name)!;
  const preview = choice.textContent;
  choice.click();
  await nextTick();
  expect(commands).toEqual([{ type: "learning", choice: relic }]);
  expect(button("收下" + name)).toBe(choice);
  await commit();
  expect(game.value.journey.equipped).toBeNull();
  const equip = button("装配" + name)!;
  equip.click();
  await nextTick();
  expect(commands.at(-1)).toEqual({ type: "equipRelic", relic });
  expect(button("装配" + name)).toBe(equip);
  await commit();
  const key = relic === "sword" ? "damage" : "armor";
  expect(preview).toContain(`${readiness(before)[key]} → ${readiness(game.value)[key]}`);
  expect(game.value.journey.equipped).toBe(relic);
  expect(game.value.month).toBe(before.month);
  expect(game.value.stones).toBe(before.stones);
  expect(game.value.expedition.cleared).toBe(1);
  expect(button("温养草根")).toBeDefined();
  button(use)!.click();
  await commit();
  expect(game.value.month).toBe(before.month + 1);
  expect(game.value.herbs).toBe(before.herbs + (relic === "sword" ? 2 : 1));
  expect(game.value.stones).toBe(before.stones - 2 + 6);
  expect(game.value.expedition.arrayApproach).toBe(relic === "sword" ? "sever" : "return");
});

it("行营可把谢礼留到取签后，温养只扣该路线的成本", async () => {
  const before = unclaimedGift();
  const { game, commands, button, commit } = mount({ ...before, herbs: 4 });
  button("先看古阵")!.click();
  await nextTick();
  expect(commands).toEqual([]);
  button("温养草根")!.click();
  await commit();
  expect(game.value.expedition.cleared).toBe(2);
  expect(game.value.journey.learning.relic).toBe(false);
  expect(game.value.herbs).toBe(2);
});

it("同件折领灵石，原器与阶数保留，谢礼不可再领", async () => {
  const before = unclaimedGift();
  before.journey.relics.sword = 1;
  before.journey.equipped = "sword";
  const { game, button, commit } = mount(before);
  expect(button("收下听松灵剑")).toBeUndefined();
  button("折领灵石 12")!.click();
  await commit();
  expect(game.value.stones).toBe(before.stones + 12);
  expect(game.value.journey.relics.sword).toBe(1);
  expect(game.value.journey.equipped).toBe("sword");
  expect(button("收下归元灵瓶")).toBeUndefined();
});

it("领瓶不自动换下剑，缺草时仍可换回剑取签", async () => {
  const before = unclaimedGift();
  before.journey.relics.sword = 1;
  before.journey.equipped = "sword";
  const { game, button, commit } = mount({ ...before, herbs: 0 });
  button("收下归元灵瓶")!.click();
  await commit();
  expect(game.value.journey.equipped).toBe("sword");
  expect(button("装配归元灵瓶")!.textContent).toContain("换下听松灵剑");
  button("装配归元灵瓶")!.click();
  await commit();
  expect(button("接住回流")!.disabled).toBe(true);
  expect(button("接住回流")!.textContent).toContain("需灵草 1");
  button("装配听松灵剑")!.click();
  await commit();
  expect(button("截断主涌")!.disabled).toBe(false);
  expect(game.value.month).toBe(before.month);
});
