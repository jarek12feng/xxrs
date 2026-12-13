// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createGame } from "../src/core";
import { combatArts, type CombatArt } from "../src/combat";
import CombatField from "../src/scene2d/combat/CombatField.vue";

let close: () => void;
beforeEach(() => vi.useFakeTimers());
afterEach(() => { close?.(); vi.useRealTimers(); });

function field(main: "spring" | "blade" | "breath", rank: 0 | 1 | 2, realm: 0 | 1 | 2 | 3, art?: CombatArt, healing = 0) {
  const game = createGame("听澜", "wood", 42);
  game.realm = realm;
  game.journey.main = main;
  game.growth.training[main] = rank;
  game.journey.equipped = "sword";
  game.journey.relics.sword = 1;
  const snapshot = shallowRef({ id:"trial", turn:1, player:80, enemy:100, effect:"guard", enemyName:"试招" });
  const host = document.createElement("div");
  const app = createApp({render: () => h(CombatField, {
    snapshot:snapshot.value, equipment:game, realm, art, healing, hero:"hero-male-qi", heroName:game.name,
  })});
  app.mount(host);
  close = () => app.unmount();
  const echo = () => host.querySelector(".combat-player [data-mastery]");
  const ground = () => host.querySelector(".combat-player [data-realm-echo]");
  const cast = async () => {
    snapshot.value = {...snapshot.value, turn:2, enemy:57, player:75, effect:art ? combatArts[art].move : "guard"};
    await nextTick();
  };
  return {game,host,cast,echo,ground};
}

it.each([
  ["blade","swordRush"], ["breath","qiWave"], ["spring","springBind"],
] as const)("%s 研修通达时只有一处随身异象，境界印与战果独立，跳过即清除", async (main,art) => {
  const f = field(main,2,1,art);
  expect(f.echo()).toBeNull();
  await f.cast();
  await vi.advanceTimersByTimeAsync(200);
  expect(f.echo()?.getAttribute("data-mastery")).toBe(main);
  expect(f.echo()?.getAttribute("data-rank")).toBe("2");
  expect(f.ground()?.getAttribute("data-realm-echo")).toBe("1");
  expect(f.host.querySelector(".combat-art small")?.textContent).toContain("通达");
  expect(f.host.querySelector(".combat-loss")).toBeNull();
  await vi.advanceTimersByTimeAsync(240);
  expect(f.host.querySelectorAll(".combat-enemy .combat-loss")).toHaveLength(1);
  expect(f.host.querySelector(".combat-enemy .combat-loss")?.textContent).toBe("−43");
  expect(f.host.querySelector(".combat-healing")).toBeNull();
  f.host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
  await nextTick();
  expect(f.echo()).toBeNull();
  expect(f.ground()).toBeNull();
});
it.each([0,1] as const)("炼气听松剑经研修第 %i 阶，不提前展示通达或筑基", async rank => {
  const f = field("blade",rank,0,"swordRush");
  await f.cast();
  await vi.advanceTimersByTimeAsync(200);
  expect(f.echo()?.getAttribute("data-rank")).toBe(rank ? "1" : undefined);
  expect(f.host.querySelector(".combat-art small")?.textContent?.includes("熟练")).toBe(rank === 1);
  expect(f.ground()).toBeNull();
});
it("追剑同时由功法和二阶灵剑驱动时，招名区分两者的成长", async () => {
  const f = field("blade",2,1,"swordRush");
  f.game.journey.relics.sword = 2;
  await f.cast();
  const title = f.host.querySelector(".combat-art small")?.textContent;
  expect(title).toContain("二阶听松灵剑");
  expect(title).toContain("剑经通达");
});
it.each(["spring","blade"] as const)("灵剑可独立追击，%s 转修或主修封存时不冒领剑经研修", async main => {
  const f = field(main,2,2,"swordRush");
  if (main === "blade") f.game.outerSea.method = "clear";
  await f.cast();
  await vi.advanceTimersByTimeAsync(200);
  expect(f.echo()).toBeNull();
  expect(f.ground()?.getAttribute("data-realm-echo")).toBe("2");
  expect(f.host.querySelector(".combat-art small")?.textContent).not.toContain("通达");
});
it.each([0,5])("长春守势只在回气 %i 实际落定时绽放，未回复时不提前透露", async healing => {
  const f = field("spring",2,3,undefined,healing);
  await f.cast();
  await vi.advanceTimersByTimeAsync(419);
  expect(f.echo()).toBeNull();
  expect(f.ground()).toBeNull();
  await vi.advanceTimersByTimeAsync(1);
  expect(f.echo()?.getAttribute("data-mastery")).toBe(healing ? "spring" : undefined);
  expect(f.ground()?.getAttribute("data-realm-echo")).toBe(healing ? "3" : undefined);
  await vi.advanceTimersByTimeAsync(521);
  expect(f.echo()).toBeNull();
  expect(f.ground()).toBeNull();
});
