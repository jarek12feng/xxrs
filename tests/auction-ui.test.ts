// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, validState, migrateSave, type Intent } from "../src/core";
import { auctionFixture } from "../tools/auction-checkpoint";
import { actionReceipt } from "../src/action-feedback";
import AuctionScene from "../src/auction/AuctionScene.vue";
import TreasurePanel from "../src/treasures/TreasurePanel.vue";
import RoadPanel from "../src/RoadPanel.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
it.each(["market", "foundation"] as const)(
  "实际%s会场按钮、预算、落槌、关闭重开与读档保持",
  async (venue) => {
    const state = shallowRef(
        auctionFixture(venue, venue === "market" ? 12 : 60),
      ),
      host = document.createElement("div");
    state.value.stones = venue === "foundation" ? 3000 : 300;
    let serial = 0;
    const app = createApp({
      render: () =>
        h(AuctionScene, {
          venue,
          game: state.value,
          busy: false,
          onAct: (i: Intent) => {
            const before = state.value;
            state.value = dispatch(before, { ...i, id: `ui-${++serial}` });
            if (i.type === "treasure" && i.action.kind === "bid")
              expect(actionReceipt(before, state.value, i)?.sceneLocal).toBe(true);
            expect(validState(state.value)).toBe(true);
          },
        }),
    });
    app.mount(host);
    const click = async (label: string) => {
      const matches = [...host.querySelectorAll("button")].filter((x) =>
        x.textContent?.includes(label),
      );
      const b = matches.at(-1)!;
      expect(b, label).toBeTruthy();
      expect(b.disabled, label).toBe(false);
      b.click();
      await nextTick();
    };
    try {
      await click("领取目录");
      const saved = structuredClone(state.value.treasures.auction);
      const beforeReopen = structuredClone(state.value);
      await click("拍卖管事");
      await click("展开本届目录");
      expect(host.textContent).toContain("拍品目录");
      expect(state.value).toEqual(beforeReopen);
      await click("拍品陈列");
      expect(host.textContent).toContain("常规来源参考价");
      await click("入席参拍");
      const input = host.querySelector("input")!;
      const beforeInvalid = structuredClone(state.value);
      input.value = "-1";
      input.dispatchEvent(new Event("input"));
      await nextTick();
      expect(host.textContent).toContain("预算须为非负整数");
      const setBudget = [...host.querySelectorAll("button")].find(b => b.textContent?.includes("设定上限"))!;
      expect(setBudget.disabled).toBe(true);
      setBudget.click();
      expect(state.value).toEqual(beforeInvalid);
      input.value = venue === "foundation" ? "1000" : "100";
      input.dispatchEvent(new Event("input"));
      await nextTick();
      await click("设定上限");
      await click("入席参拍");
      state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
      await nextTick();
      expect(state.value.treasures.auction!.lots).toEqual(saved!.lots);
      for (let i = 0; i < 40 && state.value.treasures.auction!.index === 0; i++)
        await click("出价 ");
      expect(state.value.treasures.auction!.lots[0].result).toBe("won");
      await click("厅门");
      await click("正式退出本届");
      expect(state.value.treasures.auction!.closed).toBe(true);
      await click("本届去向");
      const results = host.querySelector('[aria-label="本届拍品去向"]')!;
      expect(results.children).toHaveLength(3);
      expect(results.firstElementChild!.textContent).toContain("竞得，实付");
      expect(results.lastElementChild!.textContent).toContain("已让过");
    } finally {
      app.unmount();
    }
  },
);
it("空手退席后司拍不误报成交，回访结算取自本届拍单", async () => {
  let s = dispatch(auctionFixture(), { type: "treasure", action: { kind: "catalog", venue: "market" }, id: "cat" });
  s = dispatch(s, { type: "treasure", action: { kind: "leave" }, id: "leave" });
  expect(s.treasures.last).toContain("未付灵石");
  s.treasures.last = "镇潮印已出战。";
  const host = document.createElement("div");
  const app = createApp({ render: () => h(AuctionScene, { venue: "market", game: s, busy: false }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="rostrum"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("本届三拍均已让过，未付灵石");
    expect(host.textContent).not.toContain("收好拍得的物件");
    expect(host.textContent).not.toContain("镇潮印已出战");
  } finally { app.unmount(); }
});
it("随身宝物只显示已知目录，没有远程参拍按钮", () => {
  const s = dispatch(auctionFixture(), {
      type: "treasure",
      action: { kind: "catalog", venue: "market" },
      id: "cat",
    }),
    host = document.createElement("div");
  const app = createApp({
    render: () => h(TreasurePanel, { game: s, busy: false }),
  });
  app.mount(host);
  expect(host.textContent).toContain("已收下的拍卖目录");
  expect(host.textContent).toContain("前往当地拍卖行");
  expect(
    [...host.querySelectorAll("button")].some((b) =>
      /参拍|目录|出价|赴会/.test(b.textContent || ""),
    ),
  ).toBe(false);
  app.unmount();
});
it.each(["market", "foundation"] as const)(
  "%s当地场景热点进入不同会场，打开场景不推进规则",
  async (venue) => {
    const s = auctionFixture(venue, venue === "market" ? 12 : 60),
      before = structuredClone(s),
      host = document.createElement("div");
    const app = createApp({
      render: () =>
        venue === "market"
          ? h(RoadPanel, { game: s, busy: false })
          : h(FoundationPanel, { game: s, busy: false }),
    });
    app.mount(host);
    try {
      const button = [...host.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("拍卖行"),
      )!;
      expect(button).toBeTruthy();
      button.click();
      await nextTick();
      expect(host.querySelector(`[data-venue="${venue}"]`)).toBeTruthy();
      expect(s).toEqual(before);
    } finally {
      app.unmount();
    }
  },
);

it("错过入场时限后不再展示此前离场筹资的提示", async () => {
  const s = dispatch(auctionFixture(), { type: "treasure", action: { kind: "catalog", venue: "market" }, id: "catalog" });
  s.month = s.treasures.auction!.closes;
  s.age = 192 + s.month;
  const host = document.createElement("div");
  const app = createApp({ render: () => h(AuctionScene, { venue: "market", game: s, busy: false }) });
  app.mount(host);
  try {
    for (const id of ["rostrum", "exit"]) {
      host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
      await nextTick();
      expect(host.textContent).not.toContain("离开筹资");
      expect(host.textContent).toContain("下届");
    }
  } finally {
    app.unmount();
  }
});
