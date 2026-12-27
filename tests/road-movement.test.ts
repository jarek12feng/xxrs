import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import {createApp,h,nextTick,shallowRef} from 'vue';
import {afterEach,expect,it,vi} from 'vitest';
import { dispatch } from '../src/core';
import { actionReceipt, type ActionReceipt } from '../src/action-feedback';

import { openingRun } from '../tools/opening-pace';
import RoadPanel from '../src/RoadPanel.vue';
import RoadWorld from '../src/scene2d/RoadWorld.vue';
let app:ReturnType<typeof createApp>;
afterEach(()=>{app?.unmount();vi.restoreAllMocks();vi.unstubAllGlobals();});
const flush=async()=>{await nextTick();await nextTick();};
it("接上药包后，只写手边的动作，郁青指路的话留在经过里", () => {
 const { paid, joined } = openingRun("spring", false);
 const receipt = actionReceipt(paid, joined, { type: "road", action: "preserveMedicine" });
 expect(receipt?.scene?.body).toContain("补上两株");
 expect(receipt?.scene?.body).toContain("山祠学来的护根");
 expect(receipt?.scene?.body).toContain("照你的绳结也扎了一包");
 expect(receipt?.scene?.body).not.toContain("跟着药包");
 expect(joined.adventure.road.result).toContain("跟着药包");
});
it.each(["supplies", "legacy"] as const)("选择 %s 不凭空学会护根绳结", rescueChoice => {
 const { paid } = openingRun("spring", false);
 paid.adventure.rescueChoice = rescueChoice;
 const intent = { type: "road", action: "preserveMedicine" } as const;
 const joined = dispatch(paid, { ...intent, id: "market-no-knot" });
 const receipt = actionReceipt(paid, joined, intent);
 expect(receipt?.scene?.body).toContain("长春诀");
 expect(receipt?.scene?.body).not.toMatch(/山祠|绳结/);
});
function fixture(realm:0|1|2=0){
 const s=createGame('青嶂行路','wood',42,'insightful','male');s.realm=realm;s.adventure.step='done';s.adventure.road.stage='market';s.adventure.road.thanked=true;s.adventure.road.map=true;
 return s;
}
function harness(realm:0|1|2=0){
 vi.stubGlobal('requestAnimationFrame',vi.fn((_cb: FrameRequestCallback)=>1));vi.stubGlobal('cancelAnimationFrame',vi.fn());
 const game=shallowRef(fixture(realm)),busy=shallowRef(false),act=vi.fn(),host=document.createElement('div');
 app=createApp({render:()=>h(RoadPanel,{game:game.value,busy:busy.value,onAct:act})});app.mount(host);
 return {game,busy,act,host};
}
it('旧图和合拢的行路图都可直接查看，换场不会把查看算成办事', async () => {
 const {game,host,act}=harness();
 for(const stage of ['home','market'] as const){
   const state=structuredClone(game.value);
   state.adventure.road.stage=stage;
   game.value=state;
   await flush();
   const map=host.querySelector<HTMLButtonElement>('[data-hotspot="objects"]')!;
   expect(map.querySelector('.hotspot-mark')).toBeNull();
   map.click();
   await flush();
   expect(host.querySelector('.narrative-inspector .map-sheet')).not.toBeNull();
   expect(act).not.toHaveBeenCalled();
 }
});
it.each([['roots','根边又冒了两片叶'], ['supplies','今早已经能下地了']] as const)('山祠 %s 回访药工先听山里的回音与指路，只有明确帮忙和动身才发命令', async (rescueChoice, news) => {
 const {game,host,act}=harness();
 const visit=structuredClone(game.value);
 visit.adventure.rescueChoice=rescueChoice;
 Object.assign(visit.adventure.road,{stage:'home',thanked:false,map:false});
 game.value=visit; await flush();
 const point=(id:string)=>host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
 const choose=async(id:string)=>{point(id).click();await flush();};
 expect(point('person').querySelector('img')?.getAttribute('src')).toBe('/art/initiation/mending.webp');
 expect(point('objects').parentElement).toBe(point('basket').parentElement);
 await choose('objects');
 expect(act).not.toHaveBeenCalled();
 await choose('healer');
 expect(host.querySelector('.npc-speech > strong')?.textContent).toBe('温蘅');
 await choose('person');
 expect(host.querySelector('.npc-speech > strong')?.textContent).toBe('药工');
 expect(host.querySelector('.read-all')).toBeNull();
 expect(host.querySelector('.adventure-actions')?.textContent).toContain('替药工按住篓底');
 await choose('basket');
 expect(host.querySelector('.npc-speech')).toBeNull();
 expect(host.querySelector('.scene-controls')?.textContent).toContain('竹篾');
 expect(act).not.toHaveBeenCalled();
 const action=(text:string)=>[...host.querySelectorAll('button')].find(b=>b.textContent?.includes(text))!;
 action('替药工按住篓底').click(); await flush();
 expect(act).toHaveBeenCalledExactlyOnceWith({type:'road',action:'thanks'});
 expect(point('basket').getAttribute('aria-pressed')).toBe('true');
 game.value=dispatch(game.value,{type:'road',action:'thanks',id:'asked-at-home'}); await flush();
 expect(point('person').getAttribute('aria-pressed')).toBe('true');
 const answer=host.querySelector('.npc-speech .spoken-accessible')!.textContent;
 expect(answer).toContain(news);
 expect(host.querySelector('.adventure-actions')).toBeNull();
 action('离开交谈').click(); await flush();
 expect(host.querySelector('.npc-speech')).toBeNull();
 await choose('basket'); await choose('person');
 expect(host.querySelector('.npc-speech .spoken-accessible')!.textContent).toBe(answer);
 expect(host.querySelector('.adventure-actions')).toBeNull();
 action('快进本段').click(); await flush();
 expect(host.querySelector('.npc-speech .spoken-visible')?.textContent).toContain('下山找郁青');
 expect(act).toHaveBeenCalledTimes(1);
 action('带上缺角航图，前往坊市').click(); await flush();
 expect(act).toHaveBeenNthCalledWith(2,{type:'road',action:'market'});
});
it('坊市立绘与图纸接收点击，看图听人只打开对应内容，明确选法才拼合', async () => {
 const {game,host,act}=harness();
 const state=structuredClone(game.value);
 Object.assign(state.adventure.road,{met:true,commission:true,map:false});
 state.herbs=4;
 game.value=state;await flush();
 const point=(id:string)=>host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
 expect(point('person').querySelector('[data-character="yuqing"] img')).not.toBeNull();
 expect(point('work').querySelector('img')).not.toBeNull();
 expect(point('objects').querySelector('.map-sheet')).not.toBeNull();
 for (const [id,speaker] of [['person','郁青'],['work','坊市掌柜']]) {
   point(id).click();await flush();
   expect(host.querySelector('.npc-speech > strong')?.textContent).toBe(speaker);
 }
 point('objects').click();await flush();
 expect(host.querySelector('.market-folio.detail')?.textContent).toContain('撕口');
 expect(act).not.toHaveBeenCalled();
 const join=[...host.querySelectorAll<HTMLButtonElement>('.scene-controls button')].find(b=>b.textContent?.includes('交付灵草 4') && b.textContent.includes('拼合航图'))!;
 join.click();await flush();
 expect(act).toHaveBeenCalledExactlyOnceWith({type:'road',action:'deliver'});
 expect(host.querySelector('.market-departure')).toBeNull();
 game.value=dispatch(state,{type:'road',action:'deliver',id:'join-at-map'});await flush();
 expect(host.querySelector(".scene-controls")?.firstElementChild?.classList.contains("market-departure")).toBe(true);
 expect(host.querySelector(".chart-travel")?.textContent).toContain("邀请郁青");
 point('person').click();await flush();
 expect(host.querySelector('.npc-speech .spoken-accessible')?.textContent).toContain('这几点墨连起来');
 expect(host.querySelectorAll(".chart-travel button")).toHaveLength(2);
 point('objects').click();await flush();
 expect(host.querySelector('.market-folio.detail')?.textContent).toContain('纸边合拢');
 expect(act).toHaveBeenCalledTimes(1);
 host.querySelector<HTMLButtonElement>('.market-departure button')!.click();await flush();
 expect(act).toHaveBeenNthCalledWith(2,{type:'road',action:'pass'});
});
it('炼气与筑基使用各自步态，人物回应无需等走近且不改年月资源',async()=>{
 const {game,host,act}=harness(1);
 expect(host.querySelector('.walk-crop img')?.getAttribute('src')).toContain('hero-life/foundation-walk');
 host.querySelector('.walk-crop img')!.dispatchEvent(new Event('load'));await flush();
 const before=JSON.stringify(game.value);
 host.querySelector<HTMLButtonElement>('[data-hotspot=person]')!.click();await flush();
 expect(host.querySelector('.narrative-inspector')).not.toBeNull();expect(host.textContent).not.toContain('略过走近');
 vi.mocked(requestAnimationFrame).mock.calls.at(-1)![0](performance.now() + 3000);await flush();
 expect(host.querySelector('.narrative-inspector')).not.toBeNull();expect(act).not.toHaveBeenCalled();expect(JSON.stringify(game.value)).toBe(before);
 const feet=()=>{const {left,top}=host.querySelector<HTMLElement>('.walking-actor')!.style;return {left,top};};
 const arrived=feet();expect(arrived).toEqual({left:'54%',top:'89%'});
 const settled=structuredClone(game.value);settled.stones+=1;game.value=settled;await flush();
 expect(feet()).toEqual(arrived);
 const qi=structuredClone(game.value);qi.realm=0;game.value=qi;await flush();
 expect(host.querySelector('.walk-crop img')?.getAttribute('src')).toContain('hero-life/youth-walk');
});
it('道路在出口才发一次命令，未保存不提前切场，锁定清除待执行动作',async()=>{
 const {host,act,game,busy}=harness();host.querySelector('.walk-crop img')!.dispatchEvent(new Event('load'));await flush();
 host.querySelector<HTMLButtonElement>('[data-hotspot=road]')!.click();await flush();vi.mocked(requestAnimationFrame).mock.calls.at(-1)![0](performance.now() + 3000);await flush();
 [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('独自前往青嶂关'))!.click();await flush();
 expect(act).not.toHaveBeenCalled();expect(host.querySelector('.narrative-inspector')).toBeNull();
 vi.mocked(requestAnimationFrame).mock.calls.at(-1)![0](performance.now() + 3000);await flush();expect(act).toHaveBeenCalledExactlyOnceWith({type:'road',action:'pass'});expect(game.value.adventure.road.stage).toBe('market');
 busy.value=true;await flush();host.querySelector<HTMLButtonElement>('[data-hotspot=person]')!.click();await flush();expect(host.textContent).not.toContain('略过走近');expect(host.querySelector('.narrative-inspector')).toBeNull();
});
it('回访郁青时旧回执仍可在见闻里查到，不在当面重说',async()=>{
 const {host,game}=harness();
 const restored=structuredClone(game.value);
 restored.adventure.road.result='郁青收起空篓：“这笔药钱已经结清。”';
 game.value=restored;await flush();
 host.querySelector<HTMLButtonElement>('[data-hotspot=person]')!.click();await flush();
 expect(host.querySelector('.narrative-inspector')?.textContent).not.toContain('这笔药钱已经结清');
 expect(host.querySelector('.npc-speech')?.textContent).not.toContain('这笔药钱已经结清');
 [...host.querySelectorAll('button')].find(b=>b.textContent?.trim()==='此地见闻')!.click();await flush();
 expect(host.querySelector('.narrative-notes')?.textContent).toContain('这笔药钱已经结清');
});
it('关口脚点在石阶、云外脚点在保留的前景石阶，不沿空中热点直线穿越',async()=>{
 const state=fixture(),game=shallowRef(state),host=document.createElement('div');state.adventure.road.stage='pass';
 app=createApp({render:()=>h(RoadWorld,{game:game.value})});app.mount(host);
 const actor=()=>host.querySelector<HTMLElement>('.walking-actor')!;
 expect(actor().style.left).toBe('57%');expect(actor().style.top).toBe('91%');
 const next=structuredClone(state);next.adventure.road.stage='beyond';game.value=next;await flush();
 expect(actor().style.left).toBe('48%');expect(actor().style.top).toBe('90%');
});
it('关前分别听车把式、看药车，接下委托与动身交锋各由玩家确认', async () => {
 const {game,host,act}=harness();
 const pass=structuredClone(game.value);
 pass.adventure.road.stage='pass';
 game.value=pass;await flush();
 const point=(id:string)=>host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
 const choose=async(id:string)=>{point(id).click();await flush();};
 const action=(label:string)=>[...host.querySelectorAll<HTMLButtonElement>('.expedition-actions button')].find(b=>b.textContent?.includes(label))!;
 expect(point('driver')?.querySelector('.prop-art')).toBeTruthy();
 expect(point('prepare').querySelector('img')?.getAttribute('src')).toBe('/art/escort/cart.webp');
 // The hand and the shaft are drawn around the same point even when the viewport resizes.
 expect([point('driver').style.left,point('driver').style.top]).toEqual([point('prepare').style.left,point('prepare').style.top]);
 await choose('driver');
 expect(host.querySelector('.npc-speech > strong')?.textContent).toBe('车把式');
 await choose('prepare');
 expect(host.querySelector('.npc-speech')).toBeNull();
 expect(host.querySelector('.cart-observation')?.textContent).toContain('篓绳');
 expect(act).not.toHaveBeenCalled();
 action('接下护送').click();await flush();
 expect(act).toHaveBeenCalledExactlyOnceWith({type:'expedition',action:'accept'});
 expect(action('动身迎战')).toBeUndefined();
 game.value=dispatch(pass,{type:'expedition',action:'accept',id:'take-cart'});await flush();
 for(const id of ['driver','prepare','driver'])await choose(id);
 expect(act).toHaveBeenCalledTimes(1);
 expect(game.value.expedition.duel).toBeNull();
 expect(action('动身迎战').textContent).toContain('灵石 2');
 game.value={...game.value,stones:0};await flush();
 expect(action('动身迎战').disabled).toBe(true);
 game.value={...game.value,stones:10};await flush();
 action('动身迎战').click();await flush();
 expect(act).toHaveBeenNthCalledWith(2,{type:'expedition',action:'enter'});
});
it('青嶂与石阶阵纹先听先看，重看不探风、不查刻痕也不过关', async () => {
 const {game,host,act}=harness();
 const pass=structuredClone(game.value);
 pass.adventure.road.stage='pass';
 game.value=pass;await flush();
 const point=(id:string)=>host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
 const choose=async(id:string)=>{point(id).click();await flush();};
 const inspect=()=>[...host.querySelectorAll<HTMLButtonElement>('.scene-controls button')].find(b=>b.textContent?.includes('随青嶂看一阵山风'))!;
 expect(point('person').querySelector('[data-character=qingzhang] img')).not.toBeNull();
 expect(point('objects').querySelector('.prop-art')).not.toBeNull();
 expect(point('objects').querySelector('.hotspot-mark')).toBeNull();
 for(let i=0;i<2;i++){
   await choose('person');expect(host.querySelector('.npc-speech > strong')?.textContent).toBe('青嶂');
   await choose('objects');expect(host.querySelector('.pass-inscription')?.textContent).toContain('石纹');
 }
 expect(act).not.toHaveBeenCalled();
 inspect().click();await flush();
 expect(act).toHaveBeenCalledExactlyOnceWith({type:'road',action:'inspect'});
 expect(game.value.adventure.road.obstacle).toBe('none');
 game.value=dispatch(pass,{type:'road',action:'inspect',id:'pass-wind'});await flush();
 await choose('person');const line=host.querySelector('.spoken-accessible')?.textContent;
 expect(line).toBeTruthy();expect(game.value.adventure.road.result).toContain(line!);
 await choose('objects');await choose('person');
 expect(host.querySelector('.spoken-accessible')?.textContent).toBe(line);
 expect(game.value.adventure.road.discoveries).not.toContain('marks');
 expect(act).toHaveBeenCalledTimes(1);
});
it('同一处阵痕显示炼气限制，筑基后亲自踏上外阶', async () => {
  const { game, host, act } = harness();
  document.body.append(host);
  const pass = structuredClone(game.value);
  pass.adventure.road.stage = 'pass';
  pass.adventure.road.obstacle = 'gale';
  game.value = pass;
  await flush();
  const actor = () => host.querySelector<HTMLElement>('.walking-actor')!;
  const mark = () => [...host.querySelectorAll('button')].find(button => button.textContent?.includes('牵住阵痕，踏上外阶'))!;
  host.querySelector<HTMLButtonElement>('[data-hotspot=objects]')!.click();
  await flush();
  const before = actor().style.cssText;
  expect(mark().disabled).toBe(true);
  expect(mark().textContent).toContain('筑基');
  mark().click();
  expect(act).not.toHaveBeenCalled();
  expect(actor().style.cssText).toBe(before);

  game.value = { ...game.value, realm: 1 };
  await flush();
  expect(mark().disabled).toBe(false);
  mark().focus();
  expect(document.activeElement).toBe(mark());
  actor().querySelector('.walk-crop img')!.dispatchEvent(new Event('load'));
  await flush();
  mark().click();
  expect(act).not.toHaveBeenCalled();
  vi.mocked(requestAnimationFrame).mock.calls.at(-1)![0](performance.now() + 3000);
  await flush();
  expect(act).toHaveBeenCalledExactlyOnceWith({ type: 'road', action: 'holdWindTrace' });
  expect({ left: actor().style.left, top: actor().style.top }).toEqual({ left: '34%', top: '56%' });
  host.remove();
});
it("药车边截流取签后，先前的关口试探不会盖在药签前面", async () => {
  const { game, host } = harness();
  const { finish } = openingRun("blade", false);
  const chosen = dispatch(finish, { type: "learning", choice: "sword", id: "thank" });
  const worn = dispatch(chosen, { type: "equipRelic", relic: "sword", id: "wear" });
  const wind = dispatch(worn, { type: "road", action: "inspect", id: "inspect" });
  const marked = dispatch(wind, { type: "road", action: "markCut", id: "mark" });
  game.value = marked;
  await flush();
  host.querySelector<HTMLButtonElement>('[data-hotspot="prepare"]')!.click();
  await flush();
  expect(host.textContent).toContain("截断主涌");
  game.value = dispatch(marked, { type:"expedition", action:"severCurrent", id:"sever" });
  await flush();
  expect(game.value.expedition.arrayApproach).toBe("sever");
  expect(host.textContent).toContain("药签");
  expect(host.textContent).not.toContain("剑尖划过断崖");
  expect(game.value.adventure.road.result).toContain("剑尖划过断崖");
});
it("炼气先接车，三条筑基归路收起。无拓纸也可取签后回洞府", async () => {
  const { game, host, act } = harness();
  const { finish } = openingRun("spring", false);
  const pass = structuredClone(game.value);
  Object.assign(pass.adventure.road, { stage: "pass", obstacle: "gale" });
  game.value = pass;
  await flush();
  const open = async (id: string) => {
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
    await flush();
  };
  await open("objects");
  const controls = host.querySelector(".scene-controls")!;
  expect(controls.querySelector(".pass-solutions")?.closest("details")?.open).toBe(false);
  expect(controls.querySelector("button")?.textContent).toContain("找车把式");
  controls.querySelector("button")!.click();
  await flush();
  expect(host.querySelector(".npc-speech > strong")?.textContent).toBe("车把式");
  expect(act).not.toHaveBeenCalled();
  game.value = dispatch({...finish, herbs: 4}, {type:"expedition",action:"healArray",id:"root"});
  expect(game.value.expedition.cleared).toBe(2);
  expect(game.value.expedition.arrayApproach).toBeUndefined();
  await flush();
  await open("prepare");
  const reading = host.querySelector(".expedition-panel")!;
  expect(reading.textContent).toContain("药签已取出");
  expect(reading.textContent).toContain("回洞府修行");
  expect(reading.textContent).not.toMatch(/拓纸|守阵交锋|蚀阵木魈/);
});
it("通过护车认出刻线后，石阶操作直接给出背风路和实际报价", async () => {
  const { game, host, act } = harness(1);
  const pass = structuredClone(game.value);
  Object.assign(pass.adventure.road, { stage: "pass", obstacle: "gale", route: "friend", ally: true });
  pass.shortLoops.completed.cart = 1;
  pass.stones = 10;
  game.value = pass;
  await flush();
  const atMarks = host.querySelector<HTMLButtonElement>('[data-hotspot="objects"]')!;
  expect(atMarks.textContent).toContain("石阶上的三道短线");
  atMarks.click();
  await flush();
  const crossing = () => [...host.querySelectorAll("button")].find(button =>
    button.textContent?.includes("循三道刻线走背风路"));
  expect(crossing()).toBeUndefined();
  const examined = dispatch(pass, { type: "road", action: "examineMarks", id: "cart-staircase" });
  game.value = examined;
  await flush();
  expect(crossing()?.textContent).toContain("灵石 6");
  expect(crossing()?.disabled).toBe(false);
  crossing()?.click();
  expect(act).toHaveBeenCalledExactlyOnceWith({ type: "road", action: "shelteredChallenge", duel:"open" });
});
it.each(['female', 'reduced'] as const)('无需走路动画也会在外阶显示本次牵引反馈 (%s)', async mode => {
  const state = fixture(1), game = shallowRef(state), host = document.createElement('div');
  state.adventure.road.stage = 'pass';
  state.adventure.road.obstacle = 'gale';
  if (mode === 'female') state.social.gender = 'female';
  if (mode === 'reduced') vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
  const intent = {type:'road', action:'holdWindTrace'} as const;
  const after = dispatch(state, { ...intent, id:'wind-trace' });
  const receipt = shallowRef<ActionReceipt | null>(null);
  const render = () => h(RoadPanel, {game:game.value,busy:false,receipt:receipt.value,onAct:() => {
    game.value = after;
    receipt.value = actionReceipt(state, after, intent);
  }});
  app = createApp(render);
  app.mount(host);
  host.querySelector('.walk-crop img')?.dispatchEvent(new Event('load'));
  await flush();
  host.querySelector<HTMLButtonElement>('[data-hotspot=objects]')!.click();
  await flush();
  [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('牵住阵痕，踏上外阶'))!.click();
  await flush();
  expect(host.querySelector<HTMLElement>('.walking-actor')!.style.left).toBe('34%');
  expect(host.querySelector('.wind-trace')).not.toBeNull();
  app.unmount();
  app = createApp(render);
  app.mount(host);
  await flush();
  expect(host.querySelector('.wind-trace')).toBeNull();
});
it('无适用步态直接可操作；Escape与后台取消走近，不补发到达动作',async()=>{
 const {host}=harness();host.querySelector<HTMLButtonElement>('[data-hotspot=person]')!.click();await flush();
 expect(host.querySelector('.narrative-inspector')).not.toBeNull();
 host.querySelector('.walk-crop img')!.dispatchEvent(new Event('load'));await flush();
 host.querySelector<HTMLButtonElement>('[data-hotspot=road]')!.click();await flush();window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await flush();
 expect(host.textContent).not.toContain('略过走近');expect(host.querySelector('.narrative-inspector')).toBeNull();
 host.querySelector<HTMLButtonElement>('[data-hotspot=prepare]')!.click();await flush();vi.spyOn(document,'hidden','get').mockReturnValue(true);document.dispatchEvent(new Event('visibilitychange'));await flush();
 expect(host.textContent).not.toContain('略过走近');expect(host.querySelector('.narrative-inspector')).toBeNull();
});

it('回坊市看望郁青时只呈现当前回音，未完的伤药委托仍显示资源和办理入口', async () => {
  const { game, host, act } = harness();
  const returnState = structuredClone(game.value);
  Object.assign(returnState.adventure.road, { stage: 'pass', met: true, commission: true, ally: true });
  game.value = dispatch(returnState, { type: 'road', action: 'market', id: 'visit-market-again' });
  await flush();
  const visit = async () => {
    host.querySelector<HTMLButtonElement>('[data-hotspot=person]')!.click();
    await flush();
    return host.querySelector<HTMLElement>('[aria-label="现场操作"]')!;
  };
  const inspector = await visit();
  expect(host.querySelector('.npc-speech > strong')?.textContent).toBe('郁青');
  expect(inspector.textContent).not.toContain('郁青替你留着茶');
  expect(inspector.querySelector('.scene-controls')).toBeNull();
  expect(inspector.querySelector('.inspector-status')).toBeNull();
  expect(act).not.toHaveBeenCalled();

  host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
  await flush();
  host.querySelector<HTMLButtonElement>('[data-hotspot=prepare]')!.click();
  await flush();
  const preparations = host.querySelector('[aria-label="现场操作"]')!;
  expect(preparations.textContent).toContain('购灵草');
  expect(preparations.textContent).not.toContain('郁青替你留着茶');

  const pending = structuredClone(game.value);
  Object.assign(pending.adventure.road, { map: false, ally: false });
  game.value = pending;
  await flush();
  const commission = await visit();
  expect(commission.querySelector('.inspector-status')?.textContent).toContain('灵草');
  expect(commission.querySelector('.scene-controls')?.textContent).toContain('交付灵草 4');
  expect(commission.querySelector('.scene-controls')?.textContent).toContain('需要神识 6、心得 2');
});
