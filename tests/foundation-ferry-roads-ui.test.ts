// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { preferredTravelMode, travelQuote } from "../src/wayfaring/rules";
import type { ResourceRoute } from "../src/foundation-journey/growth-state";
import { estateSnowDepartureCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { ferryKin } from "../src/foundation-journey/ferry-inquiry";
import beforeExit from "../docs/agency-review-20261118/application-start.json";

function mount(initial: State) {
  const state = shallowRef(initial);
  const commands: Intent[] = [];
  const sounds: string[] = [];
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({ render: () => h(FoundationPanel, {
    game: state.value, busy: false,
    onSound: cue => sounds.push("play:" + cue),
    onStopSound: cue => sounds.push("stop:" + cue),
    onAct(intent: Intent) {
      commands.push(intent);
      state.value = dispatch(state.value, { ...intent, id: `ferry-roads-ui-${commands.length}` });
      expect(validState(state.value)).toBe(true);
    },
  }) });
  app.mount(host);
  async function click(label: string) {
    const visible = Array.from(host.querySelectorAll("button")).filter(element => element.getClientRects().length);
    const button = visible.find(element => element.getAttribute("aria-label") === label)
      ?? visible.find(element => element.textContent?.trim().includes(label));
    expect(button, label).toBeDefined();
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await nextTick();
    await nextTick();
  }
  return { host, state, commands, sounds, click, close() { app.unmount(); host.remove(); } };
}

it("shows what lies beyond the ford before fighting and keeps the roads closed", async () => {
  const initial = migrateSave(beforeExit);
  const view = mount(initial);
  try {
    await view.click("回无名渡码头");
    await view.click("离渡石阶");
    expect(view.host.querySelector('[aria-label="现场操作"]')?.textContent).toContain("过了这道口");
    await view.click("看渡口路图");
    const roads = view.host.querySelector('[aria-label="渡口三条去路"]');
    expect(roads?.textContent).toContain("养元药心");
    expect(roads?.textContent).toContain("寒髓晶");
    expect(roads?.textContent).toContain("归元阵髓");
    expect(roads?.querySelector("button")).toBeNull();
    expect(travelQuote(view.state.value, "snow").error).toContain("打通药路");
    expect(view.state.value).toBe(initial);
    expect(view.commands).toEqual([]);
  } finally { view.close(); }
});

it.each([
  ["先护送离渡", "escort", "船篙下的渡客名单", "晴川药庄", "estate"],
  ["先破禁开放出口", "break", "船板上晾过的副联", "雪线旧门", "snow"],
] as const)("%s shows the saved outcome and opens same-shore onward travel", async (choice, outcome, trace, journey, destination) => {
  const player = journeyPlayer(migrateSave(beforeExit));
  player.fight("exit");
  const initial = player.state;
  const view = mount(initial);
  try {
    expect(initial.foundationJourney.ferry).toBe(3);
    await view.click("到离渡石阶");
    await view.click(choice);
    expect(view.state.value.foundationJourney.ferryOutcome).toBe(outcome);
    expect(view.state.value.month).toBe(initial.month);
    expect(view.host.querySelector(".ferry-roads [role=status]")?.textContent).toContain(trace);
    expect(view.host.querySelectorAll(".ferry-roads button:not(:disabled)")).toHaveLength(3);
    const quote = travelQuote(view.state.value, destination);
    expect(quote.error).toBe("");
    await view.click(journey);
    expect(view.host.querySelector<HTMLSelectElement>('.travel-map select')?.value).toBe(destination);
    expect(view.commands).toHaveLength(1);
    await view.click("收起地图");
    expect(view.host.querySelector(".travel-map")).toBeNull();
    await view.click(journey);
    const departure = view.state.value;
    await view.click("动身前往");
    expect(view.commands[1]).toEqual({ type: "foundationJourney", action: { kind: "travel", destination, mode: preferredTravelMode(departure) } });
    expect(view.state.value.foundationJourney.location).toBe(destination);
    expect(view.state.value.month - departure.month).toBe(quote.remaining);
    expect(migrateSave(JSON.parse(JSON.stringify(view.state.value))).foundationJourney.ferryOutcome).toBe(outcome);
  } finally { view.close(); }
});

it.each([
  [0, 1, "违誓伤势 +1", "违誓反噬，伤势 +1"],
  [6, 6, "伤势已达上限", "违誓反噬，伤势已达上限"],
] as const)("shows committed recoil before onward travel with initial injury %i", async (injury, expected, quote, result) => {
  const player = journeyPlayer(journeyCheckpoint());
  player.send({ type: "proofChronicle", action: { kind: "vow", choice: "shelter" } });
  player.act({ kind: "travel", destination: "ferry" });
  player.fight("well");
  player.act({ kind: "inherit", technique: "spring" });
  player.fight("exit");
  const initial = { ...player.state, injury };
  const view = mount(initial);
  try {
    await view.click("到离渡石阶");
    expect(view.host.querySelector('[aria-label="现场操作"]')?.textContent).toContain(quote);
    await view.click("先破禁开放出口");
    const recoil = view.host.querySelector(".ferry-break-recoil")!;
    const road = view.host.querySelector(".ferry-roads button")!;
    expect(recoil.textContent).toContain(result);
    expect(recoil.compareDocumentPosition(road) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(view.state.value).toMatchObject({ injury: expected, month: initial.month });
    expect(view.commands).toHaveLength(1);
    const restored = mount(migrateSave(JSON.parse(JSON.stringify(view.state.value))));
    try {
      expect(restored.host.querySelector(".broken-circuit")).toBeTruthy();
      expect(restored.host.querySelector(".ferry-break-recoil")).toBeNull();
      expect(restored.state.value.injury).toBe(expected);
      expect(restored.commands).toEqual([]);
    } finally { restored.close(); }
  } finally { view.close(); }
});

function arrive(destination: ResourceRoute) {
  const p = journeyPlayer(migrateSave(beforeExit));
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "break" });
  p.act({ kind: "travel", destination });
  return p.state;
}

it("药庄到岸可从水痕接实况查证，现场打开护圃阵", async () => {
  const initial = arrive("estate");
  const view = mount(initial);
  try {
    await view.click("育苗渠口");
    const clue = view.host.querySelector('[aria-label="眼前地势"]');
    expect(clue?.textContent).toContain("土面却已发白");
    expect(view.commands).toEqual([]);
    await view.click("请两人同看匣中遗嘱");
    expect(view.commands).toEqual([{ type: "foundationJourney", action: { kind: "sideInvestigate", side: "estate" } }]);
    expect(view.state.value.foundationJourney.sides.estate.step).toBe(1);
    expect(view.state.value.month).toBe(initial.month);
    expect(view.host.querySelector('[aria-label="现场操作"]')?.textContent).toContain("药庄引水试炼");
    expect(view.host.querySelector('[data-hotspot="estate-waterline"]')).toBeNull();
  } finally { view.close(); }
});

it("雪线两股引绳揭示不同落脚条件，低修为也可接旧门查证", async () => {
  const initial = arrive("snow");
  const view = mount(initial);
  try {
    await view.click("坡口引绳");
    const clue = view.host.querySelector('[aria-label="眼前地势"]');
    await view.click("拉西坡绳");
    expect(clue?.querySelector('[role="status"]')?.textContent).toContain("交锋时脚下却稳");
    await view.click("拉风口绳");
    expect(clue?.querySelector('[role="status"]')?.textContent).toContain("更难护身");
    await view.click("拉风口绳");
    expect(view.sounds).toEqual(["play:wind-cord", "stop:wind-cord", "play:wind-cord"]);
    expect(view.state.value).toBe(initial);
    await view.click("到碑脚核对旧令");
    expect(view.sounds.at(-1)).toBe("stop:wind-cord");
    async function meet(witness: "jiheng" | "wenheng") {
      const person = view.host.querySelector<HTMLButtonElement>(`[data-hotspot="snow-${witness}"]`)!;
      person.click();
      await nextTick();
      return view.host.querySelector('[aria-label="人物对白"]')?.textContent;
    }
    expect(await meet("jiheng")).toContain("西门……我没再点一遍");
    expect(view.host.querySelector('[aria-label="现场操作"]')?.textContent).not.toContain("两张令纸");
    expect(await meet("wenheng")).toContain("原页我一直带着");
    await view.click("碑脚旧令");
    await view.click("展开两道旧令，核对原诊页");
    expect(view.state.value.foundationJourney.sides.snow.step).toBe(1);
    expect(view.state.value.month).toBe(initial.month);
    expect(view.commands).toEqual([{ type: "foundationJourney", action: { kind: "sideInvestigate", side: "snow" } }]);
    expect(await meet("jiheng")).toContain("喊一声，我拉你上来");
    expect(view.host.querySelector('[aria-label="现场操作"]')?.textContent).toContain("两张令纸");
    expect(await meet("wenheng")).toContain("手冻僵了");
  } finally { view.close(); }
});

it("古道投叶本身不耗时，实际备阵和修复仍由公开命令结算", async () => {
  const p = journeyPlayer(estateSnowDepartureCheckpoint(false));
  p.act({ kind: "travel", destination: "frontier" });
  while (p.state.stones < 800) p.send({ type: "advance", activity: "work", months: 3 });
  const initial = p.state;
  const view = mount(initial);
  try {
    await view.click("岸边回流石");
    await view.click("将枯叶放进石槽");
    expect(view.sounds).toEqual(["play:furrow-water"]);
    expect(view.host.querySelector(".frontier-stones.float-leaf")).not.toBeNull();
    expect(view.host.querySelector('[aria-label="眼前地势"] [role="status"]')?.textContent).toContain("归绳来回都能借力");
    expect(view.host.querySelector('[aria-label="眼前地势"]')?.textContent).not.toContain("逆水步");
    expect(view.state.value).toBe(initial);
    await view.click("租用阵具并购补给");
    expect(view.sounds.at(-1)).toBe("stop:furrow-water");
    expect(view.state.value.foundationJourney.growth.routes.frontier.prepared).toBe(true);
    expect(view.host.querySelector('[aria-label="眼前地势"]')).toBeNull();
    const prepared = view.state.value;
    await view.click("修复回流支点");
    expect(prepared.stones - view.state.value.stones).toBe(80);
    expect(view.state.value.foundationJourney.growth.routes.frontier.choice).toBe("careful");
    expect(view.host.querySelector(".frontier-stones.careful")).not.toBeNull();
  } finally { view.close(); }
});

it("学过逆水步仍要主动投叶才看见落脚处，试步与开路分别结算", async () => {
  const player = journeyPlayer(estateSnowDepartureCheckpoint(false));
  player.act({ kind: "travel", destination: "frontier" });
  const initial = player.state;
  initial.qiJourney.traces = ["moss"];
  initial.workshop.ward = 0;
  const view = mount(initial);
  try {
    await view.click("岸边回流石");
    const clue = view.host.querySelector('[aria-label="眼前地势"]')!;
    expect(clue.textContent).not.toContain("逆水步");
    await view.click("将枯叶放进石槽");
    expect(view.commands).toEqual([]);
    expect(clue.textContent).toContain("雾林石纹");
    expect(clue.textContent).toContain("2 月，不耗丹草灵石");
    expect(view.host.querySelector(".foundation-options")?.textContent).toContain("租用阵具");
    await view.click("逆水步探路");
    expect(view.commands).toEqual([{type:"foundationJourney",action:{kind:"routePrepare",route:"frontier",method:"backflow"}}]);
    const prepared = view.state.value;
    expect(prepared).toMatchObject({month: initial.month + 2, stones: initial.stones, herbs: initial.herbs, workshop:{ward:0}});
    expect(prepared.foundationJourney.growth.routes.frontier).toMatchObject({prepared:true, choice:"", processed:false});
    expect(prepared.foundationJourney.last).toContain("苏婉宁");
    expect(view.sounds).toEqual(["play:furrow-water", "stop:furrow-water"]);
    expect(view.host.querySelector('[aria-label="眼前地势"]')).toBeNull();
    expect(migrateSave(JSON.parse(JSON.stringify(prepared))).foundationJourney.growth.routes.frontier.prepared).toBe(true);
    await view.click("开单向裂隙");
    expect(view.state.value.month).toBe(prepared.month);
    expect(view.state.value.foundationJourney.growth.routes.frontier.choice).toBe("swift");
    expect(view.state.value.foundationJourney.won).not.toContain("frontier");
  } finally { view.close(); }
});

it("破禁后按副联补证，将公开按钮放在已保存的通行回看之前", async () => {
  const player = journeyPlayer(migrateSave(beforeExit));
  player.fight("exit");
  player.act({ kind: "ferryOutcome", outcome: "break" });
  player.act({ kind: "sister" });
  player.act({ kind: "reuniteSister" });
  expect(ferryKin(player.state, true).speech).toContain("他这些年过得好不好");
  player.act({ kind: "consent" });
  player.act({ kind: "evidence", evidence: "paper" });
  player.act({ kind: "evidence", evidence: "registry" });
  const view = mount(player.state);
  try {
    await view.click("侧院 · 郁晚舟");
    expect(view.host.querySelector('[aria-label="人物对白"]')?.textContent).toContain("洇开的地方先空着");
    view.host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
    await nextTick();
    await view.click("渡口凭据桌");
    await view.click("核对副联与救济凭证");
    const evidence = view.host.querySelector('[aria-label="已核实的凭据"]');
    expect(evidence?.textContent).toContain("维护副联");
    expect(evidence?.textContent).toContain("原簿已损");
    expect(evidence?.textContent).not.toContain("新接的铜线");
    view.host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
    await nextTick();
    await view.click("离渡石阶");
    const record = view.host.querySelector(".ferry-record")!;
    const publish = [...view.host.querySelectorAll("button")].find(button => button.textContent?.includes("隐去病人身份"))!;
    expect(publish.disabled).toBe(false);
    expect(publish.compareDocumentPosition(record) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const beforePublish = view.state.value;
    await view.click("隐去病人身份");
    expect(view.state.value.foundationJourney.ferryOutcome).toBe("open");
    expect(view.state.value.foundationJourney.last).toContain("仍垂在阶下");
    expect(view.state.value.month).toBe(player.state.month);
    expect(actionReceipt(beforePublish, view.state.value, view.commands.at(-1)!)?.sceneLocal).toBe(true);
    expect(view.host.querySelector('.public-copy')).toBeTruthy();
    expect(view.host.querySelector('.broken-circuit')?.getAttribute('aria-label')).toContain("仍分成两截");
    const restored = mount(migrateSave(JSON.parse(JSON.stringify(view.state.value))));
    try {
      expect(restored.host.querySelector('.public-copy')).toBeTruthy();
      expect(restored.host.querySelector('.broken-circuit:not(.reveal)')).toBeTruthy();
      await restored.click("侧院 · 郁晚舟");
      const reply = restored.host.querySelector('[aria-label="人物对白"]')?.textContent;
      expect(reply).toContain("渡牌上贴的是副页");
      expect(reply).toContain("两堂也另记了一笔");
      expect(restored.commands).toEqual([]);
    } finally { restored.close(); }
  } finally { view.close(); }
});

it("姐弟相认后当场展开对话，玩家可以再问证言", async () => {
  const player = journeyPlayer(migrateSave(beforeExit));
  player.fight("exit");
  player.act({ kind: "sister" });
  const view = mount(player.state);
  try {
    await view.click("渡边 · 郁青");
    await view.click("陪郁青到侧院问一声");
    const dialogue = view.host.querySelector(".journey-result details[open]");
    const consent = view.host.querySelector<HTMLButtonElement>(".journey-result + .foundation-options button");
    expect(dialogue?.textContent).toContain("我只等来了这个");
    expect(view.host.querySelector(".npc-speech")).toBeNull();
    expect(view.state.value.foundationJourney.consent).toBe(false);
    expect(consent?.textContent).toContain("问郁晚舟愿意让谁看证言");
    expect(consent?.disabled).toBe(false);
  } finally { view.close(); }
});
