// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, type App } from "vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import ActionFeedback from "../src/ActionFeedback.vue";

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
