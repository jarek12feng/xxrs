// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import ActionFeedback from "../src/ActionFeedback.vue";
import WorkshopPanel from "../src/workshop/WorkshopPanel.vue";

let app: App;
afterEach(() => { app?.unmount(); document.body.replaceChildren(); });
const output = () => document.querySelector<HTMLElement>(".earned-item");
async function click(text: string) {
  const button = [...document.querySelectorAll("button")].find(el =>
    (el.querySelector("strong") ?? el).textContent?.trim() === text);
  expect(button?.disabled, text).toBe(false);
  button!.click();
  await nextTick();
}

function workshop(equipped: "vial" | "sword" | null, persist = true) {
  const first = createCultivator("试炉", "wood", 42);
  first.realm = 1;
  first.herbs = 20;
  first.stones = 10000;
  first.study = 8;
  first.workshop.iron = 2;
  if (equipped) {
    first.journey.relics = { sword: 1, vial: 1 };
    first.journey.equipped = equipped;
  }
  const game = shallowRef(first);
  const commands: Intent[] = [];
  const onAct = (intent: Intent) => {
    commands.push(intent);
    if (persist) game.value = dispatch(game.value, { ...intent, id: "craft-" + commands.length });
  };
  app = createApp({ render: () => h(WorkshopPanel, { game: game.value, busy: false, onAct }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  return { game, commands };
}

it("分炉按入袋差额报数，换品后清掉上炉结果", async () => {
  const { game, commands } = workshop(null);
  await click("自行炼制");
  expect(game.value.growth.medicines.healing).toBe(2);
  expect(output()?.textContent).toContain("回春散 +2");
  expect(output()?.textContent).toContain("伤势降低 2");
  expect(output()?.querySelector("[data-item=healing]")).toBeTruthy();
  await click("自行炼制");
  expect(output()?.textContent).toContain("回春散 +2");
  expect(output()?.textContent).toContain("现有 4");
  await click("清心丹");
  expect(output()).toBeNull();
  expect(commands).toHaveLength(2);
});

it("委托精炼未装配主器，展示实得品阶与出战条件，不能替玩家换装", async () => {
  const { game, commands } = workshop("vial");
  await click("听松灵剑");
  await click("委托精炼");
  expect(game.value.journey.relics.sword).toBe(2);
  expect(output()?.textContent).toMatch(/委托.*1 阶 → 2 阶/);
  expect(output()?.textContent).toContain("装配");
  expect(output()?.querySelector("img")?.src).toContain("sword-refined");
  expect(game.value.journey.equipped).toBe("vial");
  expect(commands).toHaveLength(1);
});

it("刻纹只显示实际器纹与取舍，恢复原纹时替换旧回执", async () => {
  const { game } = workshop("sword");
  await click("锐锋纹");
  await click("自行刻纹");
  expect(game.value.workshop.temper.sword).toBe("keen");
  expect(output()?.textContent).toContain("原纹 → 锐锋纹");
  expect(output()?.textContent).toContain("承伤");
  await click("原纹");
  await click("自行恢复原纹");
  expect(output()?.textContent).toContain("锐锋纹 → 原纹");
  expect(output()?.textContent).not.toContain("承伤");
});

it("下单未提交和首件灵器专属演出均不叠加作坊结果", async () => {
  workshop(null, false);
  await click("自行炼制");
  expect(output()).toBeNull();
  app.unmount();
  const { game } = workshop(null);
  await click("法器");
  await click("委托炼制");
  expect(game.value.journey.relics.sword).toBe(1);
  expect(output()).toBeNull();
});

it("掌火成功才展示所得丹瓶和下一次用途，结果无需等待即可关闭", async () => {
  const before = createCultivator("试炉", "wood", 42);
  before.qiJourney.cultivation.work = { kind: "alchemy", progress: 2, pressure: 3, prepared: true, vigor: 8, turn: 6 };
  const intent = { type: "qiJourney", action: "cultivation:condense" } as const;
  const after = dispatch(before, { ...intent, id: "done" });
  expect(after.pills).toBe(before.pills + 1);
  const receipt = actionReceipt(before, after, intent)!;
  let closed = 0;
  app = createApp({ render: () => h(ActionFeedback, { receipt, expanded: true, onClose: () => closed++ }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(output()?.querySelector("[data-item=pills]")).toBeTruthy();
  expect(output()?.textContent).toContain("筑基丹 +1");
  expect(output()?.textContent).toContain("突破筑基");
  expect(document.querySelector(".ritual-sky")).toBeNull();
  await click("知晓结果 · 继续");
  expect(closed).toBe(1);
});

it("已有筑基丹时，这一炉毁丹也不能拿库存报喜", () => {
  const before = createCultivator("失火", "wood", 42);
  before.pills = 1;
  before.qiJourney.cultivation.work = { kind: "alchemy", progress: 1, pressure: 4, prepared: false, vigor: 1, turn: 4 };
  const intent = { type: "qiJourney", action: "cultivation:heat" } as const;
  const after = dispatch(before, { ...intent, id: "overheat" });
  expect(after.qiJourney.cultivation.work).toBeNull();
  const receipt = actionReceipt(before, after, intent)!;
  expect(receipt.title).toContain("毁了");
  expect(receipt.earned).toBeUndefined();
});

it("内比领奖只突出本次补发的药材，已领过的灵石与护脉丹不再出现", async () => {
  const before = createCultivator("领奖", "wood", 42);
  before.realm = 1;
  before.journey.branch = "dan";
  Object.assign(before.sectContest, { stage: "finished", best: 2, claimed: 1 });
  const intent = { type: "sectContest", action: { kind: "reward", reward: "herbs" } } as const;
  const after = dispatch(before, { ...intent, id: "claim" });
  expect(after.sectContest.claimed).toBe(2);
  const receipt = actionReceipt(before, after, intent)!;
  app = createApp({ render: () => h(ActionFeedback, { receipt, expanded: true }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  const prizes = [...document.querySelectorAll(".receipt-changes .earned-prize")];
  expect(prizes.map(el => el.querySelector("span")?.textContent)).toEqual(["灵草", "凝露芝心"]);
  expect(prizes.map(el => el.querySelector("strong")?.textContent?.trim())).toEqual(["+4", "+1"]);
  expect(document.querySelector(".receipt-next")?.textContent).toContain("合药炉");
});
