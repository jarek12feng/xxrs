// @vitest-environment happy-dom
import { clickSceneAction, openSceneNotes } from "./golden-scene-navigation";
import { computed, createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { condensationCheckpoint, goldenPlayer } from "../tools/golden-core-checkpoint";
import { actionReceipt } from "../src/action-feedback";
import { battleSettlementKey, settlementReceipt } from "../src/scene2d/combat/battle-settlement";
import Status from "../src/CultivationStatus.vue";
import Ascension from "../src/ascension/AscensionPanel.vue";
import Panel from "../src/golden-core/GoldenCorePanel.vue";
import oldCloudGate from "../docs/zhaoxuan-crossing-20261120/golden-core.json";

it("药圃撤退的回执在药床前确认，之后才显示归山筹备", async () => {
  const initial = condensationCheckpoint();
  initial.stones = Math.max(initial.stones, 120);
  initial.herbs = Math.max(initial.herbs, 2);
  const player = goldenPlayer(initial);
  player.act({ kind: "prepare" });
  player.act({ kind: "route", route: "share" });
  const fight = player.act({ kind: "fight" });
  const withdrawal = {type:"goldenCore", action:{kind:"withdraw"}, id:"garden-result-withdraw"} as const;
  const after = dispatch(fight, withdrawal);
  expect(after.goldenCore.expedition).toBe("idle");
  const receipt = actionReceipt(fight, after, withdrawal)!;
  expect(receipt.tone).toBe("neutral");
  const game = shallowRef(fight);
  const current = shallowRef<{field:"story"; receipt:ReturnType<typeof settlementReceipt>; nextLabel:string} | null>(null);
  const host = document.createElement("div");
  const app = createApp({render:() => h(Panel, {game:game.value, busy:!!current.value})});
  app.provide(battleSettlementKey, {current, activeField:computed(() => current.value?.field ?? null), continueBattle:() => {current.value = null;}});
  app.mount(host);
  try {
    const missed = dispatch(fight, { type:"goldenCore", action:{ kind:"move", move:"strike" }, id:"garden-missed-wind" });
    game.value = migrateSave(JSON.parse(JSON.stringify(missed)));
    await nextTick();
    expect(host.querySelector('.garden-contact')?.textContent).toContain('压倒草尖的阵风先撞上');
    expect([...host.querySelectorAll('.scene-choice button')].some(button => button.textContent?.includes('承伤'))).toBe(false);
    game.value = after;
    current.value = {field:"story", receipt:settlementReceipt("story", receipt, initial, after, false), nextLabel:"查看归途"};
    await nextTick();
    expect(host.querySelector(".narrative-heading h2")?.textContent).toBe("凝露药圃");
    expect(host.querySelector("[data-hotspot=path]")).toBeNull();
    expect(host.querySelector(".narrative-stage.in-combat")).not.toBeNull();
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    current.value = null;
    await nextTick();
    expect(host.querySelector(".narrative-heading h2")?.textContent).toBe("听松行前居 · 凝丹筹备");
    expect(host.querySelector(".narrative-stage.in-combat")).toBeNull();
  } finally { app.unmount(); }
});

it("按炼制法补齐灵蕴草后，玩家仍须自行开炉", async () => {
  const initial = condensationCheckpoint();
  initial.stones = 400;
  initial.goldenCore.medicine = 1;
  initial.materials = { foundation: 1, golden: 0, nascent: 0 };
  const game = shallowRef(initial);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(Panel, {
    game: game.value,
    busy: false,
    onAct: (intent: Intent) => {
      game.value = dispatch(game.value, { ...intent, id: "furnace-supply" });
    },
  }) });
  app.mount(host);
  try {
    await clickSceneAction(host, "补齐灵蕴草 7 株");
    expect(game.value.stones).toBe(260);
    expect(game.value.materials?.foundation).toBe(8);
    expect(game.value.goldenCore.medicine).toBe(1);
    expect(game.value.goldenCore.pills).toBe(0);
    expect(game.value.month).toBe(initial.month);
    const brew = [...host.querySelectorAll("button")].find(button => button.textContent?.trim() === "自行合药");
    expect(brew?.disabled).toBe(false);
  } finally { app.unmount(); }
});

it("实际按钮走通分药、炼丹、灵地、护持、凝丹和初行，重载保留成果", async () => {
  const state = shallowRef(condensationCheckpoint());
  // Resource-rich fixture isolates UI/dispatch wiring; the separate audit uses actual earned resources.
  state.value.stones += 20000;
  state.value.materials={foundation:100,golden:0,nascent:0};
  state.value.herbs += 30;
  state.value.workshop.ward++;
  const host = document.createElement("div");
  let serial = 0;
  const onAct = (i: Intent) => {
    const before = state.value;
    state.value = dispatch(before, { ...i, id: `ui-golden-${++serial}` });
    expect(state.value).not.toBe(before);
    expect(validState(state.value)).toBe(true);
  };
  const app = createApp({render:()=>h('div',[
    h(Panel,{game:state.value,busy:false,onAct}),
    h(Ascension,{game:state.value,busy:false,onAct})
  ])});
  app.mount(host);

  const click = (text: string) => clickSceneAction(host, text);
  const inspect = async (id: string) => {
    const point = host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
    const before = state.value;
    point.click();
    await nextTick();
    expect(state.value).toBe(before);
    expect(host.querySelector('[aria-label="现场操作"]')).not.toBeNull();
  };
  const close = async () => {
    host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
    await nextTick();
  };
  const furnaceArt = () => host.querySelector('[data-hotspot="furnace"] .home-furnace');
  const scroll = () => host.querySelector('.narrative-goal');
  try {
    expect(furnaceArt()).not.toBeNull();
    expect(scroll()?.textContent).toContain("药签");
    expect(scroll()?.querySelectorAll('p')).toHaveLength(1);
    await inspect("furnace");
    expect(host.querySelector('.narrative-inspector')?.textContent).toContain("整备行装");
    expect(host.querySelector('.narrative-inspector')?.textContent).not.toContain("自行合药");
    await close();
    await openSceneNotes(host);
    expect(host.textContent).toContain("凝露药圃取凝露芝心");
    expect(host.textContent).not.toContain("内比两胜");
    await inspect("furnace");
    await click("整备行装");
    expect(furnaceArt()).toBeNull();
    expect(host.textContent).toContain("听松行前居 · 凝丹筹备");
    expect(host.textContent).toContain("行装已备");
    expect(host.querySelector("[data-hotspot=path]")?.textContent).toContain("柳知微来信");
    await click("与柳知微合力");
    expect(host.textContent).toContain("已抵凝露药圃");
    expect(host.querySelector('.preparation-hero')).not.toBeNull();
    expect(host.querySelector('.garden-guardian')).not.toBeNull();
    await click("应对护圃木鹿");
    expect(host.querySelector('.combat-player')).not.toBeNull();
    expect(host.querySelector('.combat-enemy')).not.toBeNull();
    while (state.value.goldenCore.duel) {
      await click(
        ["守势", "辨影", "反击"][state.value.goldenCore.duel.turn % 3]!,
      );
    }
    expect(host.querySelector(".combat-enemy img")?.getAttribute("alt")).toBe("护圃木鹿");
    expect(host.querySelector("[data-hotspot=path]")).toBeNull();
    host.querySelector<HTMLButtonElement>(".combat-skip button")!.click();
    await nextTick();
    expect(host.textContent).toContain("守药禁制已破");
    expect(host.querySelector('[data-hotspot="path"] .garden-heart')).not.toBeNull();
    await inspect("path");
    await close();
    expect(state.value.goldenCore.medicine).toBe(0);
    await inspect("path");
    await click("采下凝露芝心");
    expect(state.value.goldenCore.gathered).toBeGreaterThan(0);
    expect(scroll()?.textContent).toContain("芝心已备");
    await inspect("furnace");
    expect(furnaceArt()).not.toBeNull();
    expect(host.querySelector('.narrative-inspector')?.textContent).toContain("委托丹师炼制");
    await close();
    await inspect("furnace");
    await click("自行合药");
    expect(host.querySelector('[aria-label="炉边药签"]')?.textContent).toContain("凝露药圃");
    expect(host.querySelector('[aria-label="炉边药签"]')?.textContent).toContain("封好的凝丹药瓶");
    await close();
    expect(scroll()?.textContent).toContain("封好");
    expect(host.querySelector('[data-hotspot="furnace"] img[src="/art/items/foundation-pill.webp"]')).not.toBeNull();
    await inspect("furnace");
    expect(host.querySelector('.narrative-inspector')?.textContent).not.toContain("自行合药");
    const monthAfterBrewing = state.value.month;
    expect(host.querySelector('[data-hotspot="chamber"] .chamber-sign')).not.toBeNull();
    await click("带药去静室");
    expect(state.value.month).toBe(monthAfterBrewing);
    await click("租用凝丹静室");
    await click("备护脉阵");
    host.querySelector<HTMLButtonElement>("[data-hotspot=chamber]")!.click();
    await nextTick();
    const chamber = host.querySelector('[aria-label="现场操作"]')!;
    const entry = [...chamber.querySelectorAll<HTMLButtonElement>("button")].find(button => button.textContent?.trim() === "凝丹行功")!;
    const reading = chamber.querySelector('[aria-label="静室筹备"]')!;
    expect(reading.compareDocumentPosition(entry) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const risk = [...chamber.querySelectorAll("p")].find(p => p.textContent?.includes("失败伤势"))!;
    expect(entry.compareDocumentPosition(risk) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(host.textContent).toContain("预计出关年龄");
    expect(host.textContent).toContain("届时余寿");
    expect(host.textContent).toContain("失败伤势");
    expect(host.textContent).toContain("六个月及已备护持");
    expect(host.querySelector('.action-cost')?.closest('details')).toBeNull();
    expect(host.querySelector('[aria-label="现场操作"] .past-response')).toBeNull();
    expect(host.textContent).toContain("行功前基础把握 100%");
    const beforeDeadlineCheck = state.value;
    state.value = { ...beforeDeadlineCheck, age: beforeDeadlineCheck.limit - 6 };
    await nextTick();
    expect(host.textContent).toContain("余寿撑不到出关");
    expect(host.textContent).not.toContain("成功后寿限再增三百年");
    expect([...host.querySelectorAll("button")].find(b => b.textContent?.trim() === "凝丹行功")?.disabled).toBe(true);
    state.value = beforeDeadlineCheck;
    await nextTick();
    await click("凝丹行功");
    for(let n=0;n<3;n++) {
      const b=[...host.querySelectorAll<HTMLButtonElement>('.ascension-overlay button')].find(x=>x.textContent?.includes('以灵草药气调和'))!;
      b.click(); await nextTick();
      state.value=migrateSave(JSON.parse(JSON.stringify(state.value))); await nextTick();
    }
    for (const label of ['护归', '将自己的行记封存']) {
      const choice = [...host.querySelectorAll<HTMLButtonElement>('.ascension-overlay button')].find(button => button.textContent?.includes(label));
      expect(choice, label).toBeDefined();
      choice!.click(); await nextTick();
      state.value = migrateSave(JSON.parse(JSON.stringify(state.value))); await nextTick();
    }
    const finish=[...host.querySelectorAll<HTMLButtonElement>('.ascension-overlay button')].find(x=>x.textContent?.includes('服丹叩关'))!;
    finish.click(); await nextTick();
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    await nextTick();
    expect(host.textContent).toContain("金丹初成");
    expect(host.querySelector('.condensation-world')).toBeNull();
    expect(host.textContent).not.toContain("服丹叩关");
    const statusHost = document.createElement("div");
    const statusApp = createApp({
      render: () => h(Status, { game: state.value }),
    });
    statusApp.mount(statusHost);
    expect(statusHost.textContent).toContain("金丹前期");
    expect(statusHost.textContent).not.toContain("360");
    statusApp.unmount();
    host.querySelector<HTMLButtonElement>('[data-hotspot="golden-story"]')!.click();
    await nextTick();
    await click("以散修身份请人引荐");
    host.querySelector<HTMLButtonElement>('[data-hotspot="exit"]')!.click();
    await nextTick();
    await click("独自越过云壁");
    expect(state.value.goldenCore.farShore).toBe(true);
    await openSceneNotes(host);
    expect(host.textContent).toContain("前往外海古渡");
  } finally {
    app.unmount();
  }
});

it("旧档金丹初成能开云选择步行石阶，按原报价过壁并勘明归山近道", async () => {
  const game = shallowRef(migrateSave(oldCloudGate));
  const host = document.createElement("div");
  let serial = 0;
  const app = createApp({ render: () => h(Panel, {
    game: game.value,
    busy: false,
    onAct: (intent: Intent) => {
      game.value = dispatch(game.value, { ...intent, id: `ui-cloud-route-${++serial}` });
    },
  }) });
  const hotspot = (id: string) => host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
  const route = () => [...host.querySelectorAll<HTMLButtonElement>(".scene-choice button")]
    .find(button => button.textContent?.includes("独自越过云壁"));
  app.mount(host);
  try {
    expect(game.value.realm).toBe(2);
    expect(game.value.goldenCore.farShore).toBe(false);
    const atGate = game.value;
    hotspot("path").click();
    await nextTick();
    expect(host.querySelector(".cloud-crossing.parted")).toBeNull();
    await clickSceneAction(host, "敛丹元，压开云隙");
    expect(host.querySelector(".cloud-crossing.parted")).not.toBeNull();
    expect(host.querySelector('[role="status"]')?.textContent).toContain("露出石阶");
    expect(hotspot("path").textContent).toContain("云隙中露出的石阶");
    expect(game.value).toBe(atGate);
    expect(serial).toBe(0);
    expect(route()?.disabled).toBe(true);

    game.value = migrateSave(JSON.parse(JSON.stringify(atGate)));
    await nextTick();
    expect(host.querySelector(".cloud-crossing.parted")).toBeNull();
    expect(hotspot("path").textContent).toContain("山门间的云壁");
    await clickSceneAction(host, "敛丹元，压开云隙");

    hotspot("golden-story").click();
    await nextTick();
    await clickSceneAction(host, "以散修身份请人引荐");
    hotspot("exit").click();
    await nextTick();
    expect(host.querySelector(".cloud-crossing.parted")).toBeNull();
    const beforeCrossing = game.value;
    await clickSceneAction(host, "敛丹元，压开云隙");
    expect(game.value).toBe(beforeCrossing);
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("以丹元护体，独自越过云壁");
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("勘明归山近道");
    await clickSceneAction(host, "循石阶独自越过云壁");
    expect(game.value.month).toBe(beforeCrossing.month + 1);
    expect(game.value.stones).toBe(beforeCrossing.stones + 240);
    expect(game.value.goldenCore.farShore).toBe(true);
    expect(game.value.goldenCore.cloudSteps).toBe(true);
    expect(game.value.seed).toBe(beforeCrossing.seed);
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    expect(host.querySelector(".narrative-heading h2")?.textContent).toBe("云外石台");
    expect(host.querySelector('[data-hotspot="survey"]')).not.toBeNull();
    expect(host.querySelector('[data-hotspot="path"]')).toBeNull();
    hotspot('survey').click();
    await nextTick();
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("两道山岬间便是出海的水路");
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("省去旧路绕行的一月");
  } finally { app.unmount(); }
});

it("内比药签可重读，混合药源只记来路，空瓶时提示重新备药", async () => {
  const Record = (await import("../src/golden-core/CondensationPreparation.vue")).default;
  const {freshGoldenCore} = await import("../src/golden-core/state");
  const core = shallowRef({...freshGoldenCore(), medicine:1, contestMedicine:true});
  const place = shallowRef<"furnace" | "chamber">("furnace");
  const host = document.createElement("div");
  const app = createApp({render:()=>h(Record,{core:core.value,place:place.value})});
  app.mount(host);
  try {
    expect(host.textContent).toContain("师门内比的印");
    core.value = {...core.value,gathered:1,medicine:1,pills:1};
    await nextTick();
    expect(host.textContent).toContain("也记着从凝露药圃采回的芝心");
    expect(host.textContent).toContain("封好的凝丹药瓶");
    core.value = {...core.value, pills:0, attempts:1};
    await nextTick();
    expect(host.textContent).toContain("可以亲自守炉");
    core.value = {...core.value, medicine:0, attempts:2, site:"repaired"};
    await nextTick();
    expect(host.textContent).toContain("先取一份凝露芝心");
    place.value = "chamber";
    await nextTick();
    expect(host.textContent).toContain("上回的丹药已经用尽");
    expect(host.textContent).toContain("石壁上的灵纹还亮着");
  } finally { app.unmount(); }
});

it("静室可先看温养代价，取消不耗费，确认后再行功", async () => {
  const initial = condensationCheckpoint("spring");
  initial.stones = 240;
  initial.goldenCore.gathered = 1;
  initial.goldenCore.pills = 1;
  initial.goldenCore.site = "rented";
  const state = shallowRef(initial);
  const host = document.createElement("div");
  const onAct = (action: Intent) => {
    state.value = dispatch(state.value, { ...action, id: "ui-temper-" + state.value.month });
  };
  const app = createApp({render:()=>h("div",[
    h(Panel, {game:state.value, busy:false, onAct}),
    h(Ascension, {game:state.value, busy:false, onAct}),
  ])});
  app.mount(host);
  try {
    const click = (text:string) => clickSceneAction(host,text);
    await click("温养生生金丹");
    expect(host.textContent).toContain("灵石 240");
    expect(host.textContent).toContain("若败丹胎即散");
    expect(host.textContent).toContain("凝丹行功");
    await click("再想想");
    expect(state.value).toBe(initial);
    await click("温养生生金丹");
    await click("确认温养六年");
    expect(state.value.month).toBe(initial.month + 72);
    expect(state.value.stones).toBe(0);
    expect(state.value.goldenCore.pills).toBe(1);
    expect(validState(state.value)).toBe(true);
    await click("凝丹行功");
    expect(host.querySelector(".ascension-overlay")?.textContent).toContain("可结生生金丹");
  } finally { app.unmount(); }
});
