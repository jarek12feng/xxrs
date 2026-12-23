import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";

import CultivationOutlook from "../src/CultivationOutlook.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import {
  cultivationMonthlyGain,
  cultivationProjection,
  formatLifeMonths,
} from "../src/progression";
import { challenges } from "../src/foundation-journey/content";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { foundationMapCheckpoint } from "../tools/foundation-sites-checkpoint";
import { finishPactTrial } from "../tools/foundation-pact-policy";
import { migrateSave, type Intent } from "../src/core";
import { growthQuote } from "../src/foundation-journey/growth";
import { formatStones } from "../src/economy";

it("lets a departing cultivator review an outing or confirm one retreat to middle foundation", async () => {
  const player = journeyPlayer(journeyCheckpoint());
  player.act({ kind: "travel", destination: "ferry" });
  player.fight("well");
  player.act({ kind: "inherit", technique: "spring" });
  player.fight("exit");
  player.act({ kind: "ferryOutcome", outcome: "escort" });
  const game = player.state;
  const before = structuredClone(game);
  const expectedMonths = cultivationProjection(game, 200).monthsToTarget;
  const commands: unknown[] = [];
  const host = document.createElement("div");
  const app = createApp(CultivationOutlook, { game, automatic: true, onAct: (c: unknown) => commands.push(c) });
  app.mount(host);
  try {
    const section = host.querySelector('[aria-label="筑基中期筹备"]')!;
    expect(section.textContent).toContain(formatLifeMonths(expectedMonths!));
    const summaries = [...section.querySelectorAll('summary')];
    expect(summaries.some(item => item.textContent?.includes('查看两地春约'))).toBe(true);
    const outingSummary = summaries.find(item => item.textContent?.includes('先出门历练'));
    expect(outingSummary?.textContent).toContain("首胜得 16 点筑基修为");
    const details = outingSummary!.closest('details')!;
    expect(section.querySelectorAll('.middle-outing')).toHaveLength(0);
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    await nextTick();
    const offers = [...section.querySelectorAll('.middle-outing')];
    expect(offers).toHaveLength(2);
    expect(offers[0]?.textContent).toContain("交锋需灵石 40");
    expect(offers[0]?.textContent).toContain("首胜得灵石 120");
    expect(offers[0]?.textContent).toContain("许芦和阙明棠");
    expect(offers[0]?.textContent).toContain("交接后可得灵草 6");
    expect(offers[0]?.textContent).toContain("若首战取胜");
    expect(offers[0]?.textContent).toContain("比直接闭关少");
    expect(offers[1]?.textContent).toContain("阵势相当于筑基中期");
    expect(offers[1]?.textContent).toContain("季衡的门令和温蘅的诊页");
    expect(offers[1]?.textContent).toContain("作证后可习得或研修照夜篇");
    const buttons = [...section.querySelectorAll("button")];
    buttons.find(b => b.textContent?.includes("晴川药庄"))!.click();
    buttons.find(b => b.textContent?.includes("闭关至筑基中期"))!.click();
    expect(commands).toEqual([
      { type: "foundationJourney", action: { kind: "travel", destination: "estate", mode: "land" } },
      { type: "advance", activity: "cultivate", months: expectedMonths, until: "foundationMiddle" },
    ]);
    expect(game).toEqual(before);
  } finally {
    app.unmount();
  }
});

it("shows the existing steadying tradeoff after 照玄 and resumes at the next local action after reloading", async () => {
  const player = journeyPlayer(foundationMapCheckpoint());
  finishPactTrial(player, true);
  let p = player;
  const state = shallowRef(p.state);
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(CultivationOutlook, {
      game: state.value,
      automatic: true,
      onAct: (intent: Intent) => { state.value = p.send(intent); },
    }),
  });
  app.mount(host);
  try {
    const section = () => host.querySelector('[aria-label="照玄归来与稳脉"]')!;
    const button = (label: string) => [...section().querySelectorAll("button")].find(b => b.textContent?.trim().startsWith(label));
    expect(button("闭关至筑基后期")?.disabled).toBe(false);
    expect(button("前往晴川药庄")).toBeUndefined();
    button("闭关至筑基后期")!.click();
    await nextTick();
    expect(p.state.foundationJourney.cultivation).toBe(400);
    const routes = [...section().querySelectorAll(".steady-option")];
    const medicine = growthQuote(p.state, { kind: "steadyStudy", method: "medicine" });
    const practice = growthQuote(p.state, { kind: "steadyStudy", method: "practice" });
    expect(routes[0]?.textContent).toContain(`灵石 ${formatStones(medicine.stones + challenges.steady.cost)}`);
    expect(routes[0]?.textContent).toContain(`灵草 ${medicine.herbs}`);
    expect(routes[1]?.textContent).toContain(`灵石 ${formatStones(practice.stones + challenges.steady.cost)}`);
    expect(routes[1]?.textContent).not.toContain("灵草");
    button("前往云外古道")!.click();
    while (p.state.wayfaring.trip)
      p.act({ kind: "travel", destination: "frontier", mode: p.state.wayfaring.trip.mode });
    state.value = p.state;
    await nextTick();
    expect(p.state.foundationJourney.location).toBe("frontier");
    const currentMethod = section().querySelector(".steady-option");
    expect(currentMethod?.textContent).toContain("研习古道调息法");
    const { month, stones } = p.state;
    button("研习古道调息法")!.click();
    await nextTick();
    expect(p.state.month).toBe(month + practice.months);
    expect(p.state.stones).toBe(stones - practice.stones);
    p = journeyPlayer(migrateSave(JSON.parse(JSON.stringify(p.state))));
    state.value = p.state;
    await nextTick();
    expect(section().querySelectorAll(".steady-option")).toHaveLength(1);
    expect(button("开始调息考验")?.disabled).toBe(false);
    button("开始调息考验")!.click();
    await nextTick();
    expect(p.state.foundationJourney.duel?.id).toBe("steady");
    expect(host.querySelector('[aria-label="照玄归来与稳脉"]')).toBeNull();
  } finally {
    app.unmount();
  }
});

it("shows actual life-adjusted gains and changes from a forecast to an explicit lifetime warning", async () => {
  const initial = createGame("试修", "wood", 42);
  initial.realm = 1;
  initial.limit = 2400;
  const state = shallowRef(initial);
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(CultivationOutlook, { game: state.value, months: 3 }),
  });
  app.mount(host);
  try {
    const forecast = cultivationProjection(initial);
    expect(host.textContent).toContain(
      `下月吐纳实际 +${cultivationMonthlyGain(initial)}`,
    );
    expect(host.textContent).toContain(
      `预计需 ${formatLifeMonths(forecast.monthsToTarget!)}`,
    );
    expect(host.textContent).toContain("本次最长 3 月");
    expect(host.querySelector('[role="status"]')).toBeNull();
    state.value = { ...initial, age: initial.limit - 2 };
    await nextTick();
    expect(host.textContent).toContain("寿尽前无法达到");
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "第 2 月寿尽",
    );
    expect(host.textContent).toContain("当月不再获得收益");
    expect(initial.age).toBe(168);
  } finally {
    app.unmount();
  }
});

it("puts opponent realm pressure and solo restrictions next to combat choices", () => {
  const s = createGame("试剑", "sword", 42);
  s.realm = 1;
  s.foundationJourney.duel = {
    ruleset: 2,
    id: "rank2",
    turn: 0,
    enemy: challenges.rank2.hp,
    hp: 50,
    effect: "none",
    aid: false,
  };
  const before = structuredClone(s);
  const host = document.createElement("div");
  const app = createApp(FoundationPanel, {
    game: s,
    busy: false,
    mode: "board",
  });
  app.mount(host);
  try {
    expect(host.textContent).toContain("筑基中期");
    expect(host.textContent).toContain("尚无越阶机缘");
    expect(host.textContent).toContain("本场独自应战");
    expect(s).toEqual(before);
  } finally {
    app.unmount();
  }
});

it("offers an explicit bounded retreat with its forecast, emits a command and disables it while busy", async () => {
  const s = createGame("闭关按钮", "wood");
  s.adventure.step = "done";
  s.story.stage = "resolved";
  s.story.choice = "self";
  s.realm = 1;
  s.limit = 2400;
  const busy = shallowRef(false),
    commands: unknown[] = [];
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(CultivationOutlook, {
        game: s,
        automatic: true,
        busy: busy.value,
        onAct: (c: unknown) => commands.push(c),
      }),
  });
  app.mount(host);
  try {
    const button = host.querySelector<HTMLButtonElement>(".retreat-start")!;
    expect(button.textContent).toContain("闭关 2 年");
    expect(button.textContent).toContain("预计修为 +4");
    expect(host.textContent).toContain("出关年龄 16 年");
    expect(host.textContent).toContain("不消耗灵石、丹药");
    button.click();
    expect(commands).toEqual([
      { type: "advance", activity: "cultivate", months: 24 },
    ]);
    busy.value = true;
    await nextTick();
    expect(button.disabled).toBe(true);
    button.click();
    expect(commands).toHaveLength(1);
    expect(s.month).toBe(0);
  } finally {
    app.unmount();
  }
});

it("changing duration is free and previews the selected years before starting", async () => {
  const s = createGame("选择闭关", "wood");
  s.adventure.step = "done";
  s.story.stage = "resolved";
  s.story.choice = "self";
  s.realm = 1;
  s.limit = 2400;
  const before = structuredClone(s),
    commands: unknown[] = [];
  const host = document.createElement("div");
  const app = createApp(CultivationOutlook, {
    game: s,
    automatic: true,
    onAct: (c: unknown) => commands.push(c),
  });
  app.mount(host);
  try {
    const select = host.querySelector("select")!;
    select.value = "long";
    select.dispatchEvent(new Event("change"));
    await nextTick();
    expect(host.textContent).toContain("出关年龄 19 年");
    expect(host.textContent).toContain("剩余寿元 181 年");
    expect(commands).toEqual([]);
    expect(s).toEqual(before);
    host.querySelector<HTMLButtonElement>(".retreat-start")!.click();
    expect(commands).toEqual([
      { type: "advance", activity: "cultivate", months: 60 },
    ]);
  } finally {
    app.unmount();
  }
});

it('opts into departure planning, updates forecast and sends only the reserved months', async () => {
  const { auctionTravelFixture } = await import('../tools/auction-checkpoint');
  const { dispatch } = await import('../src/core');
  const { commitmentRetreatLimit } = await import('../src/correspondence/retreat-planning');
  const source = auctionTravelFixture();
  const s = dispatch(source, {type:'correspondence',action:{kind:'follow',letter:`auction:foundation:${source.treasures.auction!.number}`},id:'ui-follow'});
  const before = structuredClone(s);
  const commands: import('../src/core').Intent[] = [];
  const host = document.createElement('div');
  const app = createApp(CultivationOutlook, {game:s,automatic:true,onAct:(i:import('../src/core').Intent)=>commands.push(i)});
  app.mount(host);
  try {
    const check = host.querySelector<HTMLInputElement>('.retreat-appointments input')!;
    expect(check.checked).toBe(false);
    const button = host.querySelector<HTMLButtonElement>('.retreat-start')!;
    check.checked = true; check.dispatchEvent(new Event('change')); await nextTick();
    const reserve = host.querySelector<HTMLSelectElement>('[aria-label="赴会整备余量"]')!;
    reserve.value = '1'; reserve.dispatchEvent(new Event('change')); await nextTick();
    const planned = commitmentRetreatLimit(s,1).months!;
    expect(planned).toBeGreaterThan(0);
    expect(button.disabled).toBe(false);
    button.click();
    expect(commands).toEqual([{type:'advance',activity:'cultivate',months:planned}]);
    const result = dispatch(s,{...commands[0]!,id:'ui-retreat'});
    expect(result.month-s.month).toBe(planned);
    reserve.value = '6'; reserve.dispatchEvent(new Event('change')); await nextTick();
    expect(button.disabled).toBe(true);
    expect(host.textContent).toContain('已到预留的出关时间');
    check.checked = false; check.dispatchEvent(new Event('change')); await nextTick();
    expect(button.disabled).toBe(false);
    expect(s).toEqual(before);
  } finally { app.unmount(); }
});

it('explains an opening contest interruption and how to resume cultivation without entering it', () => {
  const s = createGame('内比出关', 'wood', 42);
  s.realm = 1; s.limit = 2400;
  s.sectContest.stage = 'invited'; s.sectContest.reminded = true; s.sectContest.starts = s.month;
  const host = document.createElement('div');
  const events: string[] = [];
  const app = createApp(CultivationOutlook, { game: s, automatic: true, onContest: () => events.push('contest'), onAct: () => events.push('act') }); app.mount(host);
  try {
    expect(host.querySelector<HTMLButtonElement>('.retreat-start')?.disabled).toBe(true);
    expect(host.textContent).toContain('内比传来开场消息');
    expect(host.textContent).not.toContain('出关后可继续修行');
    Array.from(host.querySelectorAll('button')).find(button => button.textContent?.includes('查看宗门邀约'))!.click();
    expect(events).toEqual(['contest']);
    expect(host.textContent).toContain('暂不参加，即可继续修行');
  } finally { app.unmount(); }
});

it('元婴长关默认照看已关注会期，去路未明时可先核对或主动继续', async () => {
  const { default: crossing } = await import('../docs/nascent-after-20261116/normal-save-month3533.json');
  const { dispatch, migrateSave } = await import('../src/core');
  let s = migrateSave(crossing);
  // Boundary fixture: this cultivator previously learned the golden hall's catalogue.
  s.treasures.goldenKnown = true;
  s = dispatch(s, {type:'advance',activity:'cultivate',months:44,id:'reach-auction-notice'});
  const letter = s.correspondence.letters.find(l => l.id.startsWith('auction:golden:') && l.expires! > s.month)!;
  expect(letter).toBeTruthy();
  s = dispatch(s, {type:'correspondence',action:{kind:'follow',letter:letter.id},id:'follow-nascent'});
  const host = document.createElement('div');
  const app = createApp(CultivationOutlook, { game:s, automatic:true });
  app.mount(host);
  try {
    const respect = host.querySelector<HTMLInputElement>('.retreat-appointments input')!;
    const start = host.querySelector<HTMLButtonElement>('.retreat-start')!;
    expect(respect.checked).toBe(true);
    expect(start.disabled).toBe(true);
    expect(host.textContent).toContain('完整路程尚不明确');
    respect.checked = false;
    respect.dispatchEvent(new Event("change"));
    await nextTick();
    expect(start.disabled).toBe(false);
    expect(start.textContent).toContain('50 年');
  } finally { app.unmount(); }
});

it("赴约前的短关说明不足一点的积累和出关去向", () => {
  const s = createGame("青禾", "wood");
  s.month = 119;
  s.story.stage = "waiting";
  s.story.deadline = 120;
  s.memories.letter = s.memories.visit = true;
  s.qiJourney.cultivation.middle = true;
  s.qiJourney.gates = 1;
  s.qi = 241;
  const host = document.createElement("div");
  const app = createApp(CultivationOutlook, { game: s, automatic: true });
  app.mount(host);
  try {
    expect(host.querySelector(".retreat-start")?.textContent).toContain("积累未满一点");
    expect(host.textContent).toContain("届时可决定是否与陆迟同行");
  } finally {
    app.unmount();
  }
});
