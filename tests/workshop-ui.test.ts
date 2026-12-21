import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import WorkshopPanel from "../src/workshop/WorkshopPanel.vue";
import { dispatch, type Intent } from "../src/core";
import { workshopQuote } from "../src/workshop/rules";
let app: App | undefined;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
async function flush() {
  for (let i = 0; i < 5; i++) await nextTick();
}

function button(name: string, within: ParentNode = document) {
  const match = [...within.querySelectorAll<HTMLButtonElement>("button")]
    .find((candidate) => candidate.textContent?.trim() === name);
  expect(match, name).toBeDefined();
  return match!;
}

function itemButton(name: string) {
  const match = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="物品列表"] button')]
    .find((candidate) => candidate.querySelector("strong")?.textContent === name);
  expect(match, name).toBeDefined();
  return match!;
}

it("从药坪看剑，首项给出委托与劳作缺口，并说明护车后可领剑", async () => {
  const game = createGame("药坪看剑", "wood");
  game.stones = 24;
  game.herbs = 4;
  app = createApp(WorkshopPanel, {
    game, busy: false,
    selection: {order:{ product:"sword", method:"commission" }, outcome:0},
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  const orders = [...document.querySelectorAll(".workshop-order")];
  expect(orders.map(b => b.querySelector("h4")?.textContent)).toEqual(["委托炼制", "自行炼制", "购买成品"]);
  expect(orders[0]?.textContent).toContain("缺灵石 4");
  expect(orders[0]?.textContent).toContain("劳作筹灵石");
  expect(document.querySelector(".workshop-purpose")?.textContent).toContain("等护送成功");
  expect(game.stones).toBe(24);
});

it("补至目标只改报价，份数可重填，确认后成药和高阶灵草均只提交一单", async () => {
  const s = createGame("行前补货", "wood");
  s.realm = 1;
  s.stones = 200;
  s.growth.medicines.healing = 2;
  s.materials = { foundation:2, golden:0, nascent:0 };
  const game = shallowRef(s);
  const intents:Intent[] = [];
  app = createApp({ render: () => h(WorkshopPanel,{ game:game.value,busy:false,onAct:(intent:Intent) => {
    intents.push(intent);
    game.value = dispatch(game.value,{...intent,id:"bulk-" + intents.length});
  }})});
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  const input = () => document.querySelector<HTMLInputElement>('input[aria-label="购买数量"]')!;
  const edit = async (value:string) => {
    input().value = value;
    input().dispatchEvent(new Event("input"));
    await flush();
  };
  button("补至 5").click();
  await flush();
  expect(input().value).toBe("3");
  expect(document.body.textContent).toContain("库存 2 → 5 份");
  expect(document.body.textContent).toContain("花费 灵石 36 下品");
  expect(intents).toHaveLength(0);
  button("购买成品").click();
  await flush();
  expect(intents).toEqual([{type:"workshop",order:{product:"healing",method:"buy",count:3}}]);
  expect(game.value.stones).toBe(164);
  expect(input().value).toBe("1");
  await edit("20");
  expect(button("购买成品").disabled).toBe(true);
  expect(document.body.textContent).toContain("缺灵石 76 下品");
  itemButton("清心丹").click();
  await flush();
  expect(input().value).toBe("1");
  button("材料").click();
  await flush();
  itemButton("玄铁料").click();
  await flush();
  for (const invalid of ["","-2","1.5","101"]) {
    await edit(invalid);
    expect(button("购买玄铁料").disabled).toBe(true);
    expect(input().disabled).toBe(false);
  }
  await edit("2");
  expect(button("购买玄铁料").disabled).toBe(false);
  itemButton("灵蕴草").click();
  await flush();
  await edit("12");
  expect(button("购买灵蕴草").disabled).toBe(true);
  expect(document.body.textContent).toContain("缺灵石 76 下品");
  await edit("4");
  expect(document.body.textContent).toContain("花费 灵石 80 下品");
  button("购买灵蕴草").click();
  await flush();
  expect(intents).toHaveLength(2);
  expect(intents[1]).toEqual({type:"buyMaterials",tier:1,count:4});
  expect(game.value.materials?.foundation).toBe(6);
  expect(game.value.stones).toBe(84);
  expect(game.value.month).toBe(s.month);
});

it("keeps the equipped relic selected and offers a direct swap from a max-rank relic", async () => {
  const state = shallowRef(createGame("换装", "wood"));
  state.value.realm = 1;
  state.value.journey.relics = { sword: 2, vial: 1 };
  state.value.journey.equipped = "vial";
  app = createApp({
    render: () => h(WorkshopPanel, {
      game: state.value,
      busy: false,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: "workshop-swap" });
      },
    }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  expect(itemButton("归元灵瓶").getAttribute("aria-pressed")).toBe("true");
  itemButton("听松灵剑").click();
  await flush();
  const detail = document.querySelector('[aria-label="物品详情"]')!;
  expect(detail.textContent).toContain("精炼 2/2");
  expect(detail.textContent).toContain("器纹");
  expect(detail.textContent).toContain("当前装配 归元灵瓶");
  expect(detail.textContent).not.toMatch(/购买成品|自行精炼|委托精炼|查看筹备缺口/);
  button("换上听松灵剑", detail).click();
  await flush();
  expect(state.value.journey.equipped).toBe("sword");
});
it("shows the same quote that commands settle and refreshes stock, costs and locked choices", async () => {
  const initial = createGame("制作界面", "wood");
  initial.qi = 120;
  initial.study = 0;
  initial.stones = 60;
  const state = shallowRef(initial);
  const intents: Intent[] = [];
  app = createApp({
    render: () =>
      h(WorkshopPanel, {
        game: state.value,
        busy: false,
        onAct: (c: Intent) => {
          intents.push(c);
          state.value = dispatch(state.value, {
            ...c,
            id: `ui-${intents.length}`,
          });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  itemButton("护脉丹").click();
  await flush();
  expect(button("自行炼制").disabled).toBe(true);
  expect(button("购买成品").disabled).toBe(false);
  const quote = workshopQuote(state.value, { product: "ward", method: "buy" });
  button("购买成品").click();
  await flush();
  expect(state.value.workshop.ward).toBe(1);
  expect(state.value.stones).toBe(60 - quote.stones);
  expect(initial.workshop.ward).toBe(0);
  expect(itemButton("护脉丹").textContent).toContain("现有 1 份");
  expect(document.body.textContent).toContain("回气 26");
  expect(document.body.textContent).toContain("不耗月份");
  button("法器").click();
  await flush();
  button("购买成品").click();
  await flush();
  expect(state.value.journey.relics.sword).toBe(1);
  expect(state.value.journey.equipped).toBeNull();
  button("装配听松灵剑").click();
  await flush();
  expect(state.value.journey.equipped).toBe("sword");
  expect(document.body.textContent).toContain("筑基后可刻纹");
  expect(intents).toHaveLength(3);
});
it("pending story disables every mutating workshop action while leaving category navigation usable", async () => {
  const s = createGame("待决", "wood");
  s.stones = 100;
  s.pending = { id: "p", kind: "meeting" };
  app = createApp(WorkshopPanel, { game: s, busy: false });
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  expect(document.querySelector('[aria-label="物品详情"] button:not(:disabled)')).toBeNull();
  expect(button("法器").disabled).toBe(false);
  expect(itemButton("护脉丹").disabled).toBe(false);
});

it("shows the exact cost gap when buying supplies from the materials list", async () => {
  const state = shallowRef(createGame("补购材料", "wood"));
  state.value.stones = 2;
  app = createApp({
    render: () => h(WorkshopPanel, {
      game: state.value,
      busy: false,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: "workshop-funding" });
      },
    }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  button("材料").click();
  await flush();
  const detail = document.querySelector('[aria-label="物品详情"]')!;
  expect(detail.textContent).toContain("缺灵石 6 下品");
  expect(button("购买灵草", detail).disabled).toBe(true);
  button("劳作筹灵石", detail).click();
  await flush();
  expect(button("购买灵草", detail).disabled).toBe(false);
  expect(detail.textContent).not.toContain("缺灵石");
});

it("retains the cost of a locked recipe without offering material preparation", async () => {
  const state = createGame("炼气初期", "wood");
  app = createApp(WorkshopPanel, { game: state, busy: false });
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  itemButton("护脉丹").click();
  await flush();
  const detail = document.querySelector('[aria-label="物品详情"]')!;
  expect(detail.textContent).toContain("炼气中期开始筹备护脉丹");
  expect(detail.textContent).toContain(`花费 ${workshopQuote(state, { product: "ward", method: "buy" }).cost}`);
  expect(button("购买成品", detail).disabled).toBe(true);
  expect(detail.textContent).not.toContain("补齐缺口");
});
it("preparation is read-only until confirmed and refreshes the chosen budget after work", async () => {
  const initial=createGame('按需筹备','wood',42);initial.stones=2;
  const state=shallowRef(initial),intents:Intent[]=[];
  app=createApp({render:()=>h(WorkshopPanel,{game:state.value,busy:false,onAct:(c:Intent)=>{
    intents.push(c);state.value=dispatch(state.value,{...c,id:`plan-${intents.length}`});
  }})});
  app.mount(document.body.appendChild(document.createElement('div')));await flush();
  const buy = button("购买成品").closest("article")!;
  expect(buy.textContent).toContain("缺灵石 10");
  button("补齐缺口", buy).click(); await flush();
  expect(intents).toHaveLength(0);
  const plan=()=>buy.querySelector('[aria-label="当前筹备方案"]')!;
  button("劳作筹灵石", plan()).click(); await flush();
  expect(intents).toEqual([{type:'advance',activity:'work',months:2}]);
  expect(state.value.growth.medicines.healing).toBe(0);
  expect(plan().textContent).toContain('材料齐备');
  button("购买成品", buy).click(); await flush();
  expect(state.value.growth.medicines.healing).toBe(1);
  expect(plan().textContent).toContain('本批已完成');
  expect(plan().textContent).not.toContain('劳作筹灵石');
});
it('retains a selected preparation across an event overlay unmount',async()=>{
  const state=createGame('中断筹备','wood',42),shown=shallowRef(true);
  const selection=shallowRef<import('../src/workshop/preparation').PreparationSelection|null>(null);
  app=createApp({render:()=>shown.value?h(WorkshopPanel,{game:state,busy:false,selection:selection.value,'onUpdate:selection':value=>{selection.value=value;}}):h('div','待决事件')});
  app.mount(document.body.appendChild(document.createElement('div')));await flush();
  button("补齐缺口", button("自行炼制").closest("article")!).click(); await flush();
  expect(selection.value?.order).toEqual({product:'healing',method:'craft'});
  shown.value=false;await flush();shown.value=true;await flush();
  expect(itemButton("回春散").getAttribute("aria-pressed")).toBe("true");
  expect(button("自行炼制").closest("article")?.querySelector('[aria-label="当前筹备方案"]')).not.toBeNull();
});
it('shows higher-realm batch output before crafting and displays the exact inventory gain', async()=>{
 const {condensationCheckpoint}=await import('../tools/golden-core-checkpoint');
 const initial=condensationCheckpoint();initial.stones=100;initial.herbs=20;
 const state=shallowRef(initial);
 app=createApp({render:()=>h(WorkshopPanel,{game:state.value,busy:false,onAct:(intent:Intent)=>{state.value=dispatch(state.value,{...intent,id:'batch-ui'});}})});
 app.mount(document.body.appendChild(document.createElement('div')));await flush();
 [...document.querySelectorAll('button')].find(b=>b.textContent?.trim()==='丹药')!.click();await flush();
 const craft = button("自行炼制");
 expect(craft.disabled).toBe(false);
 expect(craft.closest("article")?.textContent).toContain('产出 2 份');
 const before=state.value.growth.medicines.healing;
 craft.click();await flush();
 expect(state.value.growth.medicines.healing).toBe(before+2);
 expect(itemButton("回春散").textContent).toContain(`现有 ${before+2} 份`);
});
