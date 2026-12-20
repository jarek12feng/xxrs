// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import {createCultivator} from '../tools/cultivator-fixture';
import SavePanel from '../src/SavePanel.vue';
const slots=vi.hoisted(()=>({rows:[] as any[],deleteSlot:vi.fn()}));
vi.mock('../src/save-slots',()=>({listSlots:async()=>slots.rows,readSlot:vi.fn(),writeSlot:vi.fn(),deleteSlot:slots.deleteSlot}));
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';slots.deleteSlot.mockReset();});
it('存档分别展示筑基、金丹和元婴，避免高境界被标成筑基',async()=>{
 slots.rows=[1,2,3].map((realm)=>{
  const state=createCultivator('行远','wood',87);state.realm=realm as 1|2|3;
  return {id:`manual-${realm}`,slot:{state,savedAt:0}};
 });
 app=createApp({render:()=>h(SavePanel,{game:null,busy:false})});
 app.mount(document.body.appendChild(document.createElement('div')));
 await nextTick();await nextTick();
 const cards=[...document.querySelectorAll('.save-card')];
 expect(cards[0]?.textContent).toContain('筑基');
 expect(cards[1]?.textContent).toContain('金丹');
 expect(cards[2]?.textContent).toContain('元婴');
});

it("同名的御剑备份按时间倒序列出，确认时再次显示选中的地点、主修和月份", async () => {
  const state = createCultivator("行远","wood",87);
  state.journey.main = "blade";
  slots.rows = [
    {id:"archive-flight-first",slot:{state,savedAt:1}},
    {id:"archive-arrival-second",slot:{state:{...state,month:254,foundationJourney:{...state.foundationJourney,location:"ferry"}},savedAt:2}},
  ];
  app = createApp({render:()=>h(SavePanel,{game:null,busy:false})});
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick(); await nextTick();
  const cards = [...document.querySelectorAll(".save-card")];
  expect(cards[3]?.textContent).toContain("试玩完成");
  expect(cards[4]?.textContent).toContain("首次御剑前");
  cards[3]!.querySelector("button")!.click();
  await nextTick();
  expect(document.querySelector(".save-confirm")?.textContent).toMatch(/试玩完成.*行远.*听松剑经.*无名渡.*254 月/);
});

it("仅可逐个删除有效档，确认时区分同名备份，取消和写入失败保留原卡片", async () => {
  const state = createCultivator("行远", "wood", 87);
  slots.rows = [
    {id:"manual-1",slot:{state,savedAt:1}},
    {id:"manual-2",slot:null},
    {id:"archive-a",slot:{state,savedAt:123456789}},
    {id:"archive-b",slot:{state,savedAt:2}},
  ];
  app = createApp({render:()=>h(SavePanel,{game:state,busy:false})});
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick(); await nextTick();
  const buttons = (label:string) => [...document.querySelectorAll("button")].filter(b=>b.textContent?.trim() === label);
  async function click(label:string, index=0) {
    buttons(label)[index]!.click();
    await nextTick(); await nextTick(); await nextTick();
  }
  expect(buttons("删除")).toHaveLength(3);
  await click("删除",1);
  const prompt = document.querySelector(".save-confirm")!.textContent!;
  expect(prompt).toContain("行远");
  expect(prompt).toContain(new Date(123456789).toLocaleString());
  expect(prompt).toContain("无法恢复");
  await click("取消");
  expect(slots.deleteSlot).not.toHaveBeenCalled();
  slots.deleteSlot.mockRejectedValueOnce(new Error("删除失败"));
  await click("删除",1);
  await click("确认删除");
  expect(document.body.textContent).toContain("删除失败");
  expect(buttons("删除")).toHaveLength(3);
  slots.deleteSlot.mockImplementation(async id => { slots.rows = slots.rows.filter(r => r.id !== id); });
  await click("删除",1);
  await click("确认删除");
  expect(slots.deleteSlot).toHaveBeenLastCalledWith("archive-a",123456789);
  expect(document.querySelectorAll(".save-card")).toHaveLength(4);
  await click("删除");
  await click("确认删除");
  expect(slots.deleteSlot).toHaveBeenLastCalledWith("manual-1",1);
  expect(document.querySelector(".save-card")?.textContent).toContain("空位置");
  expect(buttons("保存")[0]!.disabled).toBe(false);
});
