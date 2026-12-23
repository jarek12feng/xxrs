// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import WetMedicine from "../src/field-signs/WetMedicine.vue";
import { departurePause } from "../src/expedition/content";
import { expeditionSession } from "../tools/expedition-simulation";
import { createApp, h, nextTick, reactive, type App } from "vue";
import RoadPanel from "../src/RoadPanel.vue";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import { passSolutions } from "../src/core";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
it("keyboard previews routes but never commits, and respects locks and input controls", async () => {
  const act = vi.fn();
  const props = reactive({
    game: mistCheckpoint(42, "wood", "male", true),
    busy: false,
    onAct: act,
  });
  app = createApp({ render: () => h(RoadPanel, props) });
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  const panel = document.querySelector(".road-panel")!;
  const key = (value: string, target = panel, repeat = false) =>
    target.dispatchEvent(
      new KeyboardEvent("keydown", { key: value, bubbles: true, repeat }),
    );
  document.querySelector<HTMLButtonElement>('[data-hotspot="objects"]')!.click();
  await nextTick();
  key("1");
  expect(act).toHaveBeenLastCalledWith({
    type: "road",
    action: passSolutions.medicine.prepare,
  });
  props.game.adventure.road.prepared = "medicine";
  key("1");
  key("2", panel, true);
  const input = document.createElement("input"); panel.append(input);
  key("2", input);
  panel.setAttribute("inert", "");
  key("2");
  panel.removeAttribute("inert");
  props.busy = true;
  await nextTick();
  key("2");
  expect(act).toHaveBeenCalledTimes(1);
  props.busy = false;
  props.game.status = "dead";
  await nextTick();
  key("2");
  expect(act).toHaveBeenCalledTimes(1);
});
it("Escape closes reading disclosures without dispatching a game command", async () => {
  const act = vi.fn();
  app = createApp(RoadPanel, {
    game: mistCheckpoint(42, "wood", "male", true),
    busy: false,
    onAct: act,
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  const panel = document.querySelector(".road-panel")!;
  const details = document.createElement("details");
  details.open = true;
  panel.append(details);
  panel.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  expect(details.open).toBe(false);
  expect(act).not.toHaveBeenCalled();
});
it("route preview has a real keyboard focus entry", async () => {
  app = createApp(RoadPanel, {
    game: mistCheckpoint(42, "wood", "male", true),
    busy: false,
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  const panel = document.querySelector<HTMLElement>(".road-panel")!;
  expect(panel.tabIndex).toBeGreaterThanOrEqual(0);
  panel.focus();
  expect(document.activeElement).toBe(panel);
});
it("行营药囊可反复查看，只有主动购买才发出补给命令", async () => {
  const game = mistCheckpoint(42, "wood", "male", true);
  game.adventure.road.stage = "camp";
  game.stones = 12;
  const saved = JSON.stringify(game);
  const act = vi.fn();
  app = createApp(RoadPanel, { game, busy: false, onAct: act });
  app.mount(document.body.appendChild(document.createElement("div")));
  const pouch = document.querySelector<HTMLButtonElement>('[data-hotspot="prepare"]')!;
  expect(pouch.querySelector("img.prop-art")?.getAttribute("src")).toBe("/art/initiation/ferry-herb-pouch.webp");
  pouch.click();
  await nextTick();
  const actor = document.querySelector<HTMLElement>(".road-world .walking-actor")!;
  expect(parseFloat(actor.style.left)).toBeLessThan(parseFloat(pouch.style.left));
  expect(actor.dataset.facing).toBe("1");
  const close = document.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!;
  close.click();
  await nextTick();
  expect(document.activeElement).toBe(pouch);
  pouch.click();
  await nextTick();
  expect(JSON.stringify(game)).toBe(saved);
  expect(act).not.toHaveBeenCalled();
  const buy = [...document.querySelectorAll<HTMLButtonElement>(".road-plan button")]
    .find(button => button.textContent?.includes("购灵草 4"))!;
  buy.click();
  expect(act).toHaveBeenCalledExactlyOnceWith({ type: "supplies" });
});
it.each(["medicine", "sword", "array", "legacy"] as const)("长路按 %s 解法呈现场景物件，归营仍由同行者接话", async solution => {
  const game = mistCheckpoint(42, "wood", "male", true);
  Object.assign(game.adventure.road, { stage:"beyond", solution, passed:true, surveyed:true });
  const props = reactive({game, busy:false, onAct:vi.fn()});
  app = createApp({render:()=>h(RoadPanel, props)});
  app.mount(document.body.appendChild(document.createElement("div")));
  const locate = (id:string) => document.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`);
  expect(locate("prepare")).toBeNull();
  if (solution === "legacy") expect(locate("objects")).toBeNull();
  else {
    expect(locate("objects")?.getAttribute("aria-label")).toBe({medicine:"石缝里的镇风草",sword:"过风口的药车",array:"三响通行石牌"}[solution]);
    locate("objects")!.click();
    await nextTick();
    expect(document.querySelector(".narrative-inspector")).toBeTruthy();
  }
  props.game.adventure.road.stage = "camp";
  await nextTick();
  expect(locate("person")?.getAttribute("aria-label")).toBe("郁青");
  expect(locate("objects")?.querySelector(".market-folio")).toBeTruthy();
  locate("objects")!.click();
  await nextTick();
  expect(document.querySelector(".narrative-inspector")?.textContent).toContain("青嶂关行路图");
  expect(props.onAct).not.toHaveBeenCalled();
});
it('归路后果随观察出现，未调查的路线不预告结局', async()=>{
 const props=reactive({game:mistCheckpoint(42,'wood','male',true),busy:false});
 props.game.adventure.road.prepared='none';
 app=createApp({render:()=>h(RoadPanel,props)});app.mount(document.body.appendChild(document.createElement('div')));
 document.querySelector<HTMLButtonElement>('[data-hotspot="objects"]')!.click();await nextTick();
 const plans=()=>document.querySelector('.pass-solutions')!;
 const investigation=document.querySelector('.scene-investigation')!;
 expect(plans().compareDocumentPosition(investigation) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
 expect(plans().textContent).not.toContain(passSolutions.sword.consequence);
 props.game.adventure.road.prepared='medicine';
 props.game.adventure.road.result=passSolutions.medicine.finding + ' 尚未动手，也可另寻办法。';
 await nextTick();
 expect(document.querySelector('.narrative-inspector')!.textContent?.split(passSolutions.medicine.finding)).toHaveLength(2);
 expect(plans().textContent).toContain(passSolutions.medicine.consequence);
 expect(plans().textContent).toContain(passSolutions.medicine.requirement);
 expect(plans().textContent).not.toContain(passSolutions.sword.consequence);
});
it('旅亭的路簿可先看后署名', async()=>{
 const game=mistCheckpoint(42,'wood','male',true);game.adventure.road.stage='lookout';game.adventure.road.passed=true;game.adventure.road.surveyed=false;
 const act=vi.fn();app=createApp(RoadPanel,{game,busy:false,onAct:act});app.mount(document.body.appendChild(document.createElement('div')));
 document.querySelector<HTMLButtonElement>('[data-hotspot="objects"]')!.click();await nextTick();
 const button=Array.from(document.querySelectorAll('button')).find(b=>b.textContent?.includes('将安全的归路记入路簿'))!;
 expect(button).toBeDefined();button.click();expect(act).toHaveBeenCalledWith({type:'road',action:'survey'});
});

it("翻看三处湿药包，试错只留在对应部位，真正施救才发出行动", async () => {
  const apply = vi.fn();
  app = createApp(WetMedicine, { ways: ["partWater", "freeShoots", "nurseRoots"], busy: false, cartOpen: true, onApply: apply });
  app.mount(document.body.appendChild(document.createElement("div")));
  const press = async (text: string) => {
    Array.from(document.querySelectorAll("button")).find(b => b.textContent?.includes(text))!.click();
    await nextTick();
  };
  expect(document.body.textContent).toContain("换图前");
  await press("压平药纸");
  await press("篾背");
  expect(document.body.textContent).not.toContain("瘪了下去");
  await press("纸角");
  expect(document.body.textContent).toContain("瘪了下去");
  expect(apply).not.toHaveBeenCalled();
  await press("叶下");
  await press("拢须蘸汁");
  expect(apply).toHaveBeenCalledExactlyOnceWith("nurseRoots");
});

it("在营地重接中断的护送，进入交锋即收起营地操作", async () => {
  const session = expeditionSession();
  const game = reactive(session.state);
  game.expedition.accepted = true;
  game.expedition.last = departurePause.meeting;
  app = createApp({render: () => h(RoadPanel, { game, busy: false })});
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  const resume = Array.from(document.querySelectorAll("button")).find(b => b.textContent?.includes("回药队查看出发准备"));
  expect(resume).toBeDefined();
  resume!.click();
  await nextTick();
  expect(document.body.textContent).toContain("到图边安排修行");
  session.send({ type: "expedition", action: "enter" });
  Object.assign(game, session.state);
  await nextTick();
  expect(game.expedition.duel).toBeTruthy();
  expect(document.body.textContent).not.toContain("到图边安排修行");
});
