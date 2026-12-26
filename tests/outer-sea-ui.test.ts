// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { clickSceneAction, openSceneNotes, skipFinishingStrike } from "./golden-scene-navigation";
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import Panel from "../src/outer-sea/OuterSeaPanel.vue";
import FalseLetter from "../src/outer-sea/FalseLetter.vue";
import { lives } from "../src/timeline/cultivators";
import { recordFact } from "../src/proof-chronicle/rules";
import { provideSceneScore } from "../src/presentation/scene-score";
import { actionSound } from "../src/action-sound";
import { auctionQuote } from "../src/auction";
import { seaQuote } from "../src/outer-sea/rules";
import oldCloudGate from "../docs/zhaoxuan-crossing-20261120/golden-core.json";
import oldClearedVault from "../docs/returning-tide-continuation-20261113/normal-save-month1922.json";

it.each([90*12, 91*12, lives.xiao.end])("第 %i 月查伪帖，旧案和印中刀意分清在场人与故人", async month => {
  const game = { ...migrateSave(oldClearedVault), month };
  const host = document.createElement("div");
  const app = createApp({ render: () => h(FalseLetter, { game, busy:false }) });
  app.mount(host);
  try {
    const story = () => host.querySelector("article")!;
    const advance = async () => { story().querySelector("button")!.click(); await nextTick(); };
    expect(story().textContent).toContain(month > 90*12 ? "卷底" : "渡头");
    await advance();
    expect(story().textContent).toContain(month >= lives.xiao.end ? "印中刀意" : "截住佩刀人");
    await advance();
    expect(story().textContent).toMatch(/桑月.*把账册给我.*今日我来取/);
    expect(story().textContent).toContain(month >= lives.xiao.end ? "刀影迎面" : "他猛地抽刀");
  } finally { app.unmount(); }
});

it.each(["bloodInk", "bloodEdge"] as const)("重读 %s 时腰牌与案底和处置一致", fact => {
  const game = migrateSave(oldClearedVault);
  recordFact(game, fact);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(FalseLetter, { game, busy:false }) });
  app.mount(host);
  try {
    expect(host.querySelector("article")?.textContent).toContain(fact === "bloodInk" ? "改过的判牍" : "罪榜");
  } finally { app.unmount(); }
});

it("初到外海可凭金丹身份先访会馆，返渡后仍可首次结识勘潮修士", async () => {
  const atGate = dispatch(migrateSave(oldCloudGate), { type: "goldenStory", action: { kind: "direction", choice: "independent" }, id: "first-guild-direction" });
  const beforeSail = dispatch(atGate, { type: "goldenCore", action: { kind: "farShore" }, id: "first-guild-over-pass" });
  const game = shallowRef(beforeSail);
  const host = document.createElement("div");
  let serial = 0;
  const app = createApp({ render: () => h(Panel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => {
      const before = game.value;
      const next = dispatch(before, { ...intent, id: `first-guild-${++serial}` });
      expect(next).not.toBe(before);
      expect(validState(next)).toBe(true);
      if (intent.type === "outerSea" && intent.action.kind === "auctionNews")
        expect(actionSound(before, next, intent)).toBe("discovery");
      game.value = next;
    },
  }) });
  app.mount(host);
  try {
    expect(seaQuote(game.value, { kind: "auctionNews" }).error).toContain("先抵达外海古渡");
    await clickSceneAction(host, "循海路前往外海古渡");
    const firstArrival = game.value;
    expect(host.textContent).toContain("退潮遗迹");
    expect(host.querySelector('[data-hotspot="friends"]')).not.toBeNull();
    expect(seaQuote(firstArrival, { kind: "guild" }).error).toBeTruthy();

    const merchant = host.querySelector<HTMLButtonElement>('button[data-hotspot="merchant"]')!;
    expect(merchant.querySelector('img')).not.toBeNull();
    expect(merchant.querySelector('.hotspot-mark')).toBeNull();
    expect(host.querySelectorAll('.narrative-goal p')).toHaveLength(1);
    merchant.click();
    await nextTick();
    expect(host.querySelector(".outer-sea.read-on-left")).not.toBeNull();
    expect(game.value).toBe(firstArrival);
    expect(host.querySelector(".spoken-accessible")?.textContent).toContain("道友丹元已成");
    host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
    await nextTick();
    expect(host.querySelector(".outer-sea.read-on-left")).toBeNull();
    expect(game.value).toBe(firstArrival);

    await clickSceneAction(host, "请商旅指明沧澜航路");
    expect(game.value).toMatchObject({
      month: firstArrival.month, stones: firstArrival.stones, seed: firstArrival.seed,
      outerSea: { met: false, location: "ferry", pact: "none" },
      treasures: { goldenKnown: true, auction: null },
    });
    expect(seaQuote(game.value, { kind: "auctionNews" }).error).toContain("已记下");
    const booking = host.querySelector(".narrative-inspector")?.textContent ?? "";
    expect(booking).toContain("第 1635 月抵达 · 目录尚未公布（第 1656 月张榜）");
    expect(booking.indexOf("第 1635 月")).toBeLessThan(booking.indexOf("乘商盟船赴沧澜会馆"));
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    await clickSceneAction(host, "乘商盟船赴沧澜会馆");
    expect(game.value.outerSea.location).toBe("guild");
    expect(game.value.month).toBe(firstArrival.month + 2);
    expect(game.value.stones).toBe(firstArrival.stones);
    expect(game.value.seed).toBe(firstArrival.seed);
    expect(auctionQuote(game.value, { kind: "catalog", venue: "golden" }).error).toContain("公布下届目录");
    const atGuild = game.value;
    expect(host.querySelectorAll('.narrative-goal p')).toHaveLength(1);
    const scale = host.querySelector<HTMLButtonElement>('button[data-hotspot="guild-chart"]')!;
    expect(scale.querySelector('.tide-ruler')).not.toBeNull();
    expect(scale.querySelector('.hotspot-mark')).toBeNull();
    for (let i = 0; i < 2; i++) {
      scale.click(); await nextTick();
      expect(host.querySelector('.guild-chart')?.textContent).toContain('两刻水纹');
      expect(game.value).toBe(atGuild);
      host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click(); await nextTick();
    }
    await clickSceneAction(host, "对照潮尺，记下两条近路");
    expect(game.value.outerSea.guildChart).toBe(true);
    expect(host.querySelector('.guild-chart')?.textContent).toContain('两刻水纹');
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("可少候一月");
    const direct = [...host.querySelectorAll<HTMLButtonElement>(".narrative-inspector button")]
      .find(button => button.textContent?.includes("循外礁直航退潮遗迹"));
    expect(direct?.disabled).toBe(true);
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("先在古渡备好避潮行装");
    await clickSceneAction(host, "进入金丹拍卖厅");
    expect(host.querySelector('[aria-label="拍卖会场"]')).not.toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="desk"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("领取目录");
    await clickSceneAction(host, "返回当地场景");
    await clickSceneAction(host, "循航路返回古渡");
    expect(game.value.month).toBe(firstArrival.month + 4);
    expect(game.value.outerSea).toMatchObject({ location: "ferry", met: false, pact: "none", guildChart: true });
    expect(game.value.goldenStory.tideComplete).toBe(false);
    await clickSceneAction(host, "与修堤者和观潮阵修交谈");
    expect(game.value.outerSea.met).toBe(true);
  } finally { app.unmount(); }
});

it("两层旧府都已走通时，会馆仍可抄潮图，入口和回执不再提示筹备行装", async () => {
  const atFerry = dispatch(migrateSave(oldClearedVault), {
    type: "conclave", action: { kind: "leave" }, id: "completed-chart-leave",
  });
  const informed = dispatch(atFerry, { type: "outerSea", action: { kind: "auctionNews" }, id: "completed-chart-news" });
  const atGuild = dispatch(informed, { type: "outerSea", action: { kind: "guild" }, id: "completed-chart-sail" });
  const game = shallowRef(atGuild);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(Panel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: "completed-chart-copy" }); },
  }) });
  app.mount(host);
  try {
    await clickSceneAction(host, "对照潮尺，记下两条近路");
    expect(game.value).toMatchObject({ month: atGuild.month, stones: atGuild.stones, outerSea: { cleared: 2, guildChart: true } });
    expect(game.value.outerSea.last).toContain("两条旧路都落在这张图上");
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    const chart = host.querySelector(".guild-chart");
    expect(chart?.textContent).toContain("外府和内府都已走通");
    expect(chart?.textContent).toContain("古渡东侧的石槽和会馆外礁的水口");
    expect(chart?.querySelector("button")).toBeNull();
    expect(seaQuote(game.value, { kind: "guildToRuins" }).error).toContain("外府和内府都已走通");
  } finally { app.unmount(); }
});

it("已过壁的旅人可在台边补勘石阶，重载后从古渡任选新旧归山路线", async () => {
  const atGate = dispatch(migrateSave(oldCloudGate), { type: "goldenStory", action: { kind: "direction", choice: "independent" }, id: "old-survey-ask" });
  const initial = dispatch(atGate, { type: "goldenCore", action: { kind: "farShore" }, id: "old-survey-flight" });
  const game = shallowRef(initial);
  const host = document.createElement("div");
  let serial = 0;
  const app = createApp({ render: () => h(Panel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => {
      const next = dispatch(game.value, { ...intent, id: `old-survey-${++serial}` });
      expect(next).not.toBe(game.value);
      expect(validState(next)).toBe(true);
      game.value = next;
    },
  }) });
  app.mount(host);
  try {
    expect(initial.goldenCore.cloudSteps).toBeUndefined();
    await clickSceneAction(host, "压开贴壁云气，勘认归山石阶");
    expect(game.value).toMatchObject({ month: initial.month, seed: initial.seed, stones: initial.stones, goldenCore: { cloudSteps: true } });
    expect(host.textContent).toContain("省去旧路绕行的一月");
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    await clickSceneAction(host, "循海路前往外海古渡");
    await clickSceneAction(host, "与修堤者和观潮阵修交谈");
    const atFerry = game.value;
    host.querySelector<HTMLButtonElement>('[data-hotspot="exit"]')!.click();
    await nextTick();
    const exits = [...host.querySelectorAll('.narrative-inspector .scene-choice')];
    expect(exits.find(exit => exit.textContent?.includes("乘舟归山，沿云隙石阶抄近道"))?.textContent).toContain("5 月");
    expect(exits.find(exit => exit.textContent?.includes("回山整备与探望故人"))?.textContent).toContain("6 月");
    await clickSceneAction(host, "乘舟归山，沿云隙石阶抄近道");
    expect(game.value.month).toBe(atFerry.month + 5);
    expect(game.value.stones).toBe(atFerry.stones);
    expect(game.value.seed).toBe(atFerry.seed);
    expect(game.value.outerSea.location).toBe("home");
    expect(game.value.outerSea.met).toBe(true);
    await nextTick();
    expect(host.querySelector('[data-hotspot="chamber"] img')?.getAttribute("src")).toBe("/art/outer-sea/ledge-mat.webp");
  } finally { app.unmount(); }
});

it("云外石台点储物袋查看法宝，书印只在详情中出现", async () => {
  const game = outerSeaCheckpoint();
  game.outerSea.location = "home";
  game.outerSea.met = true;
  game.outerSea.seal = true;
  game.outerSea.manual = true;
  const host = document.createElement("div");
  const app = createApp({ render: () => h(Panel, { game, busy: false }) });
  app.mount(host);
  try {
    const bag = host.querySelector<HTMLButtonElement>('[data-hotspot="treasure"]')!;
    expect(bag.querySelector("img")?.getAttribute("src")).toBe("/art/outer-sea/ledge-pouch.webp");
    bag.click();
    await nextTick();
    expect(host.querySelector(".treasures")?.textContent).toContain("镇潮印");
    expect(host.querySelector(".treasures")?.textContent).toContain("澄息篇");
    expect(host.querySelector(".held-artifacts")).toBeNull();
  } finally { app.unmount(); }
});

it("温养后的镇潮印可在古渡随身法宝中出战，重载仍保留实际状态", async () => {
  const ready = conclaveCheckpoint();
  const before = dispatch(ready, { type: "treasure", action: { kind: "withdraw", item: "tideSeal" }, id: "dock-hold-seal" });
  expect(before.treasures.artifacts).not.toContain("tideSeal");
  const game = shallowRef(before);
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(Panel, { game: game.value, busy: false, onAct: (intent: Intent) => {
      game.value = dispatch(game.value, { ...intent, id: "dock-deploy-seal" });
    } }),
  });
  app.mount(host);
  try {
    await clickSceneAction(host, "让镇潮印出战");
    expect(game.value.treasures.artifacts).toContain("tideSeal");
    expect(game.value.month).toBe(before.month);
    expect(game.value.stones).toBe(before.stones);
    expect(game.value.herbs).toBe(before.herbs);
    expect(game.value.seed).toBe(before.seed);
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    expect(host.querySelector(".treasures")?.textContent).toContain("镇潮印 · 已出战");
    expect(host.querySelector(".treasures")?.textContent).not.toContain("让镇潮印出战");
  } finally { app.unmount(); }
});
it.each(["share", "private"] as const)("外海 %s 从相识到探险、潮图交接与闭关均由现场操作，显示五十年约定", async (pact) => {
  const s = shallowRef(outerSeaCheckpoint());
  s.value.stones += 20000;
  s.value.herbs += 20;
  let i = 0;
  const host = document.createElement("div");
  let score!: ReturnType<typeof provideSceneScore>;
  const app = createApp({
    setup() { score = provideSceneScore(); },
    render: () =>
      h(Panel, {
        game: s.value,
        busy: false,
        onAct: (intent: Intent) => {
          const n = dispatch(s.value, { ...intent, id: `sea-ui-${++i}` });
          expect(n).not.toBe(s.value);
          expect(validState(n)).toBe(true);
          s.value = n;
        },
      }),
  });
  app.mount(host);

  const click = (text: string) => clickSceneAction(host, text);
  try {
    await click("循海路");
    const before = JSON.stringify(s.value);
    host
      .querySelector<HTMLButtonElement>('[aria-label="与修堤者交谈"]')!
      .click();
    await nextTick();
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain(
      "与修堤者",
    );
    expect(JSON.stringify(s.value)).toBe(before);
    await click("与修堤者");
    const hotspot = async (id: string) => {
      const point = host.querySelector<HTMLButtonElement>(
        `[data-hotspot="${id}"]`,
      );
      expect(point, `scene hotspot: ${id}`).toBeTruthy();
      point!.click();
      await nextTick();
    };
    await hotspot("friends");
    const meetMonth = s.value.month;
    await click("随两人到堤边观潮");
    expect(s.value.month).toBe(meetMonth);
    expect(host.querySelectorAll(".narrative-stage")).toHaveLength(1);
    await hotspot("gauge");
    await click("刻下今日满潮线");
    await hotspot("flow");
    await click("测读堤后回流");
    await hotspot("duty");
    await click("我来护堤");
    expect(host.querySelector(".story-choice button")?.textContent).toContain("按分工复测一个潮期");
    const measuredAt = s.value.month;
    const herbsBefore = s.value.herbs;
    await click("按分工复测一个潮期");
    expect(s.value.goldenStory.tideComplete).toBe(true);
    expect(s.value.goldenStory.observations).toEqual(["gauge", "flow"]);
    expect(s.value.month).toBe(measuredAt + 1);
    expect(s.value.herbs).toBe(herbsBefore - 2);
    expect(s.value.outerSea.pact).toBe("none");
    await hotspot("exit");
    expect(host.querySelectorAll(".narrative-stage")).toHaveLength(1);
    expect(host.querySelector(".outer-sea")).toBeTruthy();
    await hotspot("friends");
    expect(host.textContent).toContain("你松手以后，竟然还有一股丹元托着阵石。");
    await click(pact === "share" ? "共享潮图" : "独自勘路");
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    await hotspot("friends");
    expect(host.textContent).toContain(pact === "share" ? "潮图上的接应处" : "新勘的支路由你收存");
    expect(score.value?.music).not.toBe("grand-ocean");
    await hotspot("path");
    expect(score.value?.music).toBe("grand-ocean");
    if (pact === "share") {
      await click("试放金丹之力");
      await click("压平整道潮脊");
      expect(host.querySelector(".fleet.departing")).not.toBeNull();
      expect(score.value?.music).toBe("grand-ocean");
    } else {
      await click("筹备避潮");
      expect(score.value?.music).not.toBe("grand-ocean");
    }
    await click("踏上退潮");
    expect(score.value?.music).not.toBe("grand-ocean");
    await click("应对镇潮");
    expect(s.value.outerSea.duel?.turn).toBe(0);
    while (s.value.outerSea.duel) {
      const { turn } = s.value.outerSea.duel;
      await click(["辨影", "守势", "反击"][turn % 3]!);
      if (s.value.outerSea.duel) expect(s.value.outerSea.duel.turn).toBe(turn + 1);
    }
    await skipFinishingStrike(host);
    await click("先取镇潮印");
    const beforeReport = s.value.month;
    await click(pact === "share" ? "交接潮图，递上共用副图" : "交接潮图，交还旧录并收好支路图");
    expect(s.value.month).toBe(beforeReport);
    expect(host.querySelector(".scene-response")?.textContent).toContain(pact === "share" ? "把水线抄到堤上的用图里" : "将你新勘的支路图推回你手边");
    s.value = migrateSave(JSON.parse(JSON.stringify(s.value)));
    await nextTick();
    await hotspot("friends");
    expect(await readDialogue(host)).toContain(pact === "share" ? "副图我带去潮堤" : "旧卷里记的靠岸处");
    host.querySelector<HTMLButtonElement>('[aria-label="与叶问苓交谈"]')!.click();
    await nextTick();
    expect(await readDialogue(host)).toContain(pact === "share" ? "旁边标了潮时" : "要不要画给他们，由你定");
    expect(host.textContent).not.toContain("入府前，先说好怎样接应");
    await openSceneNotes(host);
    expect(host.textContent).toContain("尚余 600 月");
    await click("温养镇潮印");
    await openSceneNotes(host);
    expect(host.textContent).toContain("已温养");
    await click("开始闭关");
    expect(s.value.outerSea.cultivation).toBeGreaterThan(30);
    expect(host.textContent).toContain("出关年龄");
    expect(host.querySelector('.scene-response')).toBeNull();
    await openSceneNotes(host);
    expect(host.textContent).toContain(s.value.outerSea.last);
  } finally {
    app.unmount();
  }
});

it('内府完成后可从静修处查看破境准备，重载不将旧记事冒充刚才的结果', async () => {
  const s = outerSeaCheckpoint();
  s.outerSea.location = 'ferry';
  s.outerSea.met = true;
  s.outerSea.cleared = 2;
  s.outerSea.last = '多年前参悟澄息篇';
  let opened = 0;
  const host = document.createElement('div');
  const app = createApp({ render: () => h(Panel, { game: s, busy: false, onMeeting: () => opened++ }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="chamber"]')!.click();
    await nextTick();
    expect(host.querySelector('[data-hotspot="chamber"] .ledge-mat')).toBeNull();
    await clickSceneAction(host, '凝炼丹元 · 查看破境准备');
    expect(opened).toBe(1);
    expect(host.querySelector('.scene-response')).toBeNull();
    await openSceneNotes(host);
    expect(host.textContent).toContain('多年前参悟澄息篇');
  } finally { app.unmount(); }
});

it('古渡交接后轮值，二十年时换码头，重看与读档保留站位', async () => {
  const s = outerSeaCheckpoint();
  s.outerSea.location = 'ferry';
  s.outerSea.met = true;
  s.outerSea.notice = s.month;
  const game = shallowRef(s);
  const host = document.createElement('div');
  const app = createApp({render: () => h(Panel, {game:game.value, busy:false})});
  app.mount(host);
  async function at(months: number) {
    game.value = { ...structuredClone(s), month:s.month + months };
    await nextTick();
    const quay = Array.from(host.querySelectorAll<HTMLElement>('.scene-landscape')).at(-1);
    const workers = Array.from(host.querySelectorAll<HTMLElement>('.shore-people button'));
    expect(workers).toHaveLength(2);
    expect(workers[0].style.left).not.toBe(workers[1].style.left);
    return [quay?.style.backgroundImage, workers[0].style.left, workers[1].style.left];
  }
  try {
    const early = await at(0);
    expect(early[0]).toContain('outer-sea/ferry.webp');
    expect(await at(2)).toEqual(early);
    expect((await at(3))[1]).not.toBe(early[1]);
    expect((await at(239))[0]).toEqual(early[0]);
    const renewed = await at(240);
    expect(renewed[0]).toContain('quay-renewed');
    expect(await at(240)).toEqual(renewed);
    expect(await at(-1)).toEqual(early);
  } finally { app.unmount(); }
});

it('古渡分别回应两位人物，显示当前金丹收益，交谈不推进年月', async () => {
  const s = outerSeaCheckpoint();
  s.outerSea.location = 'ferry';
  s.outerSea.met = true;
  const before = JSON.stringify(s);
  const host = document.createElement('div');
  const app = createApp({render: () => h(Panel, {game:s, busy:false})});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[aria-label="与叶问苓交谈"]')!.click();
    await nextTick();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('叶问苓');
    expect(host.querySelector('.outer-sea.read-on-left')).not.toBeNull();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('堤后的回水');
    expect(host.textContent).toContain('接应气势 +1200');
    expect(host.textContent).toContain('外府首通额外灵石 24 中品');
    const poses = host.querySelectorAll<SVGElement>('.shore-people .work-pose');
    expect(Array.from(poses, pose => pose.getAttribute('data-motion'))).toEqual(['gu-bell', 'ye-dial']);
    for (const pose of poses) expect(pose.style.transform).toBe('scaleX(-1)');
    host.querySelector<HTMLButtonElement>('[aria-label="与顾沧遥交谈"]')!.click();
    await nextTick();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('顾沧遥');
    expect(host.querySelector('.outer-sea.read-on-left')).not.toBeNull();
    expect(await readDialogue(host)).toContain('你打算从哪儿回来');
    expect(JSON.stringify(s)).toBe(before);
  } finally { app.unmount(); }
});

it('手头船资不足时仍可读勘路旧刻，查看实价与缺口', async () => {
  const game = outerSeaCheckpoint();
  game.stones = 242;
  const host = document.createElement('div');
  const app = createApp({render: () => h(Panel, {game, busy:false})});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="survey"]')!.click();
    await nextTick();
    expect(host.textContent).toContain('你添的那一道穿过云壁');
    host.querySelector<HTMLButtonElement>('[data-hotspot="path"]')!.click();
    await nextTick();
    expect(host.textContent).toContain('手头灵石 2 中品 42 下品，船资还差 9 中品 58 下品');
    expect(host.textContent).toContain('案几承接阵务');
    expect(host.querySelector('.scene-choice button:disabled')).toBeTruthy();
  } finally { app.unmount(); }
});
