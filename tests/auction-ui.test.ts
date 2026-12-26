// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect, vi } from "vitest";
import { dispatch, validState, migrateSave, type Intent } from "../src/core";
import { auctionFixture } from "../tools/auction-checkpoint";
import { goldenAuctionFixture } from "../tools/golden-auction-checkpoint";
import { actionReceipt } from "../src/action-feedback";
import AuctionScene from "../src/auction/AuctionScene.vue";
import { lotInfo } from "../src/auction/catalog";
import { auctionDeskSpeech, auctionRostrumSpeech } from "../src/auction/dialogue";
import { auctionVenues } from "../src/auction/venues";
import { bidderSeat, settledBidder } from "../src/auction/bidder";
import { formatStones } from "../src/economy";
import TreasurePanel from "../src/treasures/TreasurePanel.vue";
import RoadPanel from "../src/RoadPanel.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
it.each([["market","姚七娘"],["foundation","罗船主"],["golden","温师傅"]] as const)(
  "%s 拍台和竞价人区分未领单、已领单、开席、让拍和过期再访", (venue,name) => {
    const { period:opens, window } = auctionVenues[venue];
    const closes = opens + window;
    const initial = dispatch(auctionFixture("market",12), {type:"treasure", action:{kind:"catalog",venue:"market"},id:"auction-dialogue"});
    const auction = { ...initial.treasures.auction!, venue, opens, closes };
    expect(auctionRostrumSpeech(venue,null,opens)).toContain("领目录");
    expect(auctionDeskSpeech(venue,true,false,true)).toContain("还作数");
    expect(auctionDeskSpeech(venue,true,true,true)).toContain("开席");
    expect(auctionRostrumSpeech(venue,auction,opens-1)).toContain("还没到");
    expect(auctionRostrumSpeech(venue,auction,opens)).not.toContain("还没到");
    expect(auctionRostrumSpeech(venue,auction,closes)).toContain("过了入场时辰");
    expect(bidderSeat(auction)).toBeUndefined();
    auction.entered = true;
    expect(bidderSeat(auction)?.name).toBe(name);
    auction.closed = true;
    expect(bidderSeat(auction)).toBeUndefined();
    expect(auctionRostrumSpeech(venue,auction,closes-1)).toContain("本届");
    expect(auctionRostrumSpeech(venue,auction,closes)).toContain("第1届");
  });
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
      const spoken = () => host.querySelector(".spoken-accessible")?.textContent;
      const steward = () => host.querySelector<HTMLButtonElement>('button[data-hotspot="desk"]')!;
      const platform = () => host.querySelector<HTMLButtonElement>('button[data-hotspot="rostrum"]')!;
      const inspect = async (point: HTMLButtonElement) => {
        const before = state.value;
        point.click();
        await nextTick();
        expect(state.value).toBe(before);
      };
      expect(host.querySelectorAll('.narrative-goal p')).toHaveLength(1);
      expect(host.querySelector('.narrative-inspector, .hotspot-mark')).toBeNull();
      expect(steward().querySelector('img')).not.toBeNull();
      const atDesk = steward().style.left;
      await inspect(platform());
      expect(host.querySelector('.bid-controls')).toBeNull();
      await inspect(steward());
      expect(spoken()).toContain(venue === "market" ? "木牌" : "封签");
      await click("领取目录");
      const saved = structuredClone(state.value.treasures.auction);
      const beforeReopen = structuredClone(state.value);
      await click("拍卖管事");
      await click("展开本届目录");
      expect(host.textContent).toContain("拍品目录");
      expect(state.value).toEqual(beforeReopen);
      await click("拍品陈列");
      expect(host.textContent).toContain("常规来源参考价");
      await inspect(platform());
      expect(host.querySelector('.lot-preview')?.textContent).toContain(lotInfo(saved!.lots[0].item).name);
      expect(state.value.treasures.auction!.entered).toBe(false);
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
      const first = state.value.treasures.auction!.lots[0];
      expect(steward().style.left).not.toBe(atDesk);
      const onStage = steward().style.left;
      await inspect(steward());
      expect(steward().style.left).toBe(onStage);
      await inspect(platform());
      expect(spoken()).toContain(venue === "market" ? "木台" : "封签");
      expect(host.querySelector(".lot-preview .lot-mark")?.textContent).toBeTruthy();
      expect(host.querySelector('.npc-speech')?.getAttribute('data-speaker')).toBe('desk');
      expect(spoken()).toContain(`${lotInfo(first.item).name}，${formatStones(first.opening, "speech")}起`);
      const beforeLook = structuredClone(state.value);
      host.querySelector<HTMLElement>(".opposite-seat summary")!.click();
      await nextTick();
      expect(state.value).toEqual(beforeLook);
      expect(host.querySelector(".opposite-seat")?.textContent).toContain(venue === "market" ? "姚七娘" : "罗船主");
      state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
      await nextTick();
      expect(state.value.treasures.auction!.lots).toEqual(saved!.lots);
      const beforeBids = state.value;
      for (let i = 0; i < 40 && state.value.treasures.auction!.index === 0; i++) {
        await click("出价 ");
        if (state.value.treasures.auction!.index === 0) {
          const current = state.value.treasures.auction!.lots[0];
          expect(spoken()).toContain(`那位道友出了${formatStones(current.price, "speech")}`);
          expect(state.value.stones).toBe(beforeBids.stones);
          await inspect(steward());
          await inspect(platform());
          expect(host.querySelector('.bid-price')?.textContent).toContain(formatStones(current.price));
          expect(host.querySelector('.tally.raised')).not.toBeNull();
        }
      }
      expect(state.value.treasures.auction!.lots[0].result).toBe("won");
      if (venue === "market") expect(host.querySelector(".gesture")?.textContent).toContain("听个全响");
      expect(spoken()).toContain(`${lotInfo(first.item).name}归道友`);
      const beforePass = state.value;
      await click("放弃本拍");
      expect(spoken()).toContain("无人应价，撤下");
      expect(state.value.stones).toBe(beforePass.stones);
      expect(state.value.month).toBe(beforeBids.month);
      await click("厅门");
      await click("正式退出本届");
      expect(state.value.treasures.auction!.closed).toBe(true);
      expect(steward().style.left).toBe(atDesk);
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
it("跟价后让拍，司拍知道有人应过价", () => {
  let game = dispatch(auctionFixture(), {
    type: "treasure", action: { kind: "catalog", venue: "market" }, id: "cat",
  });
  game = dispatch(game, { type: "treasure", action: { kind: "budget", value: 100 }, id: "budget" });
  game = dispatch(game, { type: "treasure", action: { kind: "enter" }, id: "enter" });
  game = dispatch(game, { type: "treasure", action: { kind: "bid" }, id: "bid" });
  expect(game.treasures.auction!.index).toBe(0);
  const first = game.treasures.auction!.lots[0];
  expect(first.price).toBeGreaterThanOrEqual(first.opening);
  const auction = game.treasures.auction!;
  const hidden = structuredClone(auction);
  hidden.lots[0]!.rival += 800;
  expect(bidderSeat(hidden)).toEqual(bidderSeat(auction));
  expect(bidderSeat(auction)?.words).toContain("头车的钟裂了");
  expect(bidderSeat(auction,"player")?.words).toContain("赢走头旗");
  expect(bidderSeat(auction,"gong")?.words).toContain("巩砚举着头旗");
  expect(bidderSeat(hidden,"gong")).toEqual(bidderSeat(auction,"gong"));
  expect(settledBidder("market", first)).toBe("");
  game = dispatch(game, { type: "treasure", action: { kind: "pass" }, id: "pass" });
  expect(auctionRostrumSpeech("market", game.treasures.auction, game.month)).toContain("这位道友让了。第 2 件");
  expect(bidderSeat(migrateSave(structuredClone(game)).treasures.auction!)?.action).toContain("都来认钟声");
  game = dispatch(game, {type:"treasure", action:{kind:"leave"}, id:"depart"});
  const closed = game.treasures.auction!;
  expect(bidderSeat(closed)).toBeUndefined();
  expect(settledBidder("market",closed.lots[0]!)).toContain("姚七娘");
  expect(settledBidder("market",closed.lots[1]!)).toBe("");
  expect(settledBidder("market",closed.lots[2]!)).toBe("");
});
it("连续让拍逐件报出新拍品，收起上一句仍能听见下一件", async () => {
  const saved = dispatch(auctionFixture(), {
    type: "treasure", action: { kind: "catalog", venue: "market" }, id: "catalog",
  });
  const game = shallowRef(dispatch(saved, {
    type: "treasure", action: { kind: "enter" }, id: "enter",
  }));
  let serial = 0;
  const host = document.createElement("div");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  Object.defineProperty(reducedMotion, "matches", { value: true });
  const media = vi.spyOn(window, "matchMedia").mockReturnValue(reducedMotion);
  const app = createApp({
    render: () => h(AuctionScene, {
      venue: "market", game: game.value, busy: false,
      onAct: (intent: Intent) => {
        game.value = dispatch(game.value, { ...intent, id: `pass-${++serial}` });
      },
    }),
  });
  app.mount(host);
  try {
    const pass = () => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === "放弃本拍")!;
    const speech = () => host.querySelector(".spoken-accessible")?.textContent;
    expect(host.querySelector('.bid-controls')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="rostrum"]')!.click();
    await nextTick();
    expect(game.value.treasures.auction?.index).toBe(0);
    pass().click();
    await nextTick();
    expect(speech()).toContain("第 2 件");
    host.querySelector<HTMLButtonElement>(".dialogue-close")!.click();
    await nextTick();
    expect(speech()).toBeUndefined();
    pass().click();
    await nextTick();
    expect(speech()).toContain("第 3 件");
    expect(game.value.treasures.auction!.lots.map(lot => lot.result)).toEqual(["passed", "passed", "waiting"]);
  } finally {
    app.unmount();
    media.mockRestore();
  }
});

it("从目录回到管事候会，显示场内反馈并能去拍台入席", async () => {
  let start = goldenAuctionFixture();
  start = dispatch(start, { type: "outerSea", id: "auction-news", action: { kind: "auctionNews" } });
  start = dispatch(start, { type: "outerSea", id: "auction-guild", action: { kind: "guild" } });
  const game = shallowRef(start);
  const host = document.createElement("div");
  let serial = 0;
  const app = createApp({
    render: () => h(AuctionScene, {
      venue: "golden", game: game.value, busy: false,
      onAct: (intent: Intent) => {
        const before = game.value;
        game.value = dispatch(before, { ...intent, id: `auction-handoff-${++serial}` });
        expect(actionReceipt(before, game.value, intent)?.sceneLocal).toBe(true);
      },
    }),
  });
  app.mount(host);
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.includes(label))!;
    expect(button.disabled).toBe(false);
    button.click();
    await nextTick();
  };
  try {
    await click("拍卖管事");
    await click("领取目录");
    await click("回管事处候会");
    expect(game.value.month).toBe(start.month);
    await click("在当地候会");
    expect(game.value.month).toBe(start.month + 2);
    expect(host.querySelector(".spoken-accessible")?.textContent).toContain("白玉台前已开席");
    expect(host.textContent).toContain(`至 ${game.value.treasures.auction!.closes - 1} 月入场`);
    expect(host.querySelector(".auction-receipt")?.textContent).toContain("候会结束");
    await click("展开本届目录");
    await click("去拍台入席");
    expect(host.querySelector("[aria-label='现场操作']")?.textContent).toContain("入席参拍");
    expect(game.value.treasures.auction?.entered).toBe(false);
  } finally { app.unmount(); }
});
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
    expect(host.querySelector(".spoken-accessible")?.textContent).toContain("本届已经收槌");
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
