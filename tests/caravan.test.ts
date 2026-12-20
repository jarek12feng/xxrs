// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { beforeAll, expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { actionReceipt } from "../src/action-feedback";
import { caravanAt, caravanVisit, springCord } from "../src/qi-journey/caravan";
import { passagePlan } from "../src/qi-journey/passage";
import { qiPower } from "../src/qi-journey/rules";
import { gameAudioScene } from "../src/audio-scene";
import { provideSceneScore } from "../src/presentation/scene-score";
import QiJourneyPanel from "../src/qi-journey/QiJourneyPanel.vue";

function send(s:State, intent:Intent) {
  return dispatch(s, {...intent, id:'caravan-'+s.seen.length+'-'+s.month});
}
let first:State, ready:State;
const handover = { type:"qiJourney", action:"commission:healing" } as const;
const cross = { type:"qiJourney", action:"caravanCord" } as const;
function atSpring(start: State, delay = 0) {
  let s = start;
  for(let i=0;i<250 && s.qiJourney.node!==2;i++) {
    const intent = foundationStep(s);
    if (delay && intent.type === "qiJourney" && intent.action.startsWith("enter:")) {
      s = send(s, {type:"advance",activity:"work",months:delay});
      delay = 0;
    }
    s = send(s, intent);
  }
  expect(s.qiJourney.node).toBe(2);
  return s;
}

beforeAll(() => {
  let s=createGame("周映溪","wood",42,"insightful","female");
  for(let i=0;i<150&&s.qi<120;i++) s=send(s,foundationStep(s));
  first=s;
  expect(s.month).toBe(68);
  s=send(s,{type:"advance",activity:"work",months:6});
  for (let i=0;i<2;i++) s=send(s,{type:"qiJourney",action:"buy:healing"});
  ready=s;
  expect(validState(ready)).toBe(true);
});

it("车期跟随时间，闭关跨过多期只取抵达那期，赴谷一月计入",()=>{
  expect([0,2,3,5,6,8,9,105].map(i=>caravanAt(i).phase))
    .toEqual(["loading","loading","valley","valley","home","home","loading","home"]);
  const before=structuredClone(first);
  expect(springCord(first)).toBe("team");
  expect(springCord(first,first.month+1)).toBeUndefined();
  expect(caravanVisit(first)?.clock).toContain("1 个月后回坊");
  expect(caravanVisit(ready)?.crossing).toContain("递绳");
  expect(first).toEqual(before);
  expect(send(first,cross)).toBe(first);
  const later=send(first,{type:"advance",activity:"work",months:12});
  expect(caravanVisit(later)).toMatchObject({phase:"home", music:"homeward-cart"});
  expect(later.qiJourney.commissions).toEqual([]);
});

it("交药留双结绳，同档重载、错峰抵达、过泉不另收药或时间",()=>{
  const s=send(ready,handover);
  expect(s.month).toBe(75);
  expect(s.stones-ready.stones).toBe(24);
  expect(s.growth.medicines.healing).toBe(0);
  expect(actionReceipt(ready,s,handover)?.sceneLocal).toBe(true);
  expect(send(s,handover)).toBe(s);
  const here=atSpring(migrateSave(structuredClone(s)),1);
  expect(springCord(here)).toBe("knotted");
  expect(caravanAt(here.month).phase).toBe("home");
  const after=send(here,cross);
  const cap = qiPower(here).hp;
  expect(passagePlan(here, "caravanCord", cap).recovery).toBe(16);
  expect(after.qiJourney.duel?.hp).toBe(Math.min(cap, here.qiJourney.vigor+16));
  expect(after).toMatchObject({seed:here.seed,month:here.month,herbs:here.herbs,injury:here.injury});
  expect(after).toEqual(send(migrateSave(structuredClone(here)),cross));
  expect(send(after,cross)).toBe(after);
  expect(validState(after)).toBe(true);
});

it("未交药时仅车队在谷才有人递绳，内府、试炼和无绳期不可借用",()=>{
  const here=atSpring(ready);
  for(const month of [3,5,6,8]){
    const s={...here, month};
    const result=send(s,cross);
    if(month>=6) expect(result).toBe(s);
    else {
      expect(result.qiJourney.node).toBe(3);
      expect(result.qiJourney.duel?.hp).toBe(s.qiJourney.vigor+10);
    }
  }
  for(const variant of [{gates:1},{trial:"medicine" as const}]){
    const s={...here,month:3,qiJourney:{...here.qiJourney,...variant}};
    expect(springCord(s)).toBeUndefined();
    expect(passagePlan(s,"caravanCord",70).error).toBeTruthy();
  }
  expect(send(ready,{type:"qiJourney",action:"commission:toString"} as unknown as Intent)).toBe(ready);
  const interrupted={...ready,month:ready.month+1};
  expect(actionReceipt(ready,interrupted,handover)?.sceneLocal).not.toBe(true);
});

it.each(["caravan", "supplies"])("%s 交付原地交清，配乐随离坊切换，关闭恢复音量，离场释放",async place=>{
  const state=shallowRef(ready), open=shallowRef(true);
  let current!:ReturnType<typeof provideSceneScore>;
  const app=createApp({setup(){
    current=provideSceneScore();
    return ()=>open.value?h(QiJourneyPanel,{game:state.value,busy:false,onAct:(intent:Intent)=>{state.value=send(state.value,intent);}}):null;
  }});
  const host=document.createElement('div');
  app.mount(host);
  try {
    expect(current.value).toMatchObject({music:"cart-bells",dialogue:false});
    host.querySelector<HTMLButtonElement>(`[data-hotspot=${place}]`)!.click();
    await nextTick();
    expect(current.value?.dialogue).toBe(true);
    host.querySelector<HTMLButtonElement>('[data-commission=healing]')!.click();
    await nextTick();
    const panel=host.querySelector(".caravan-orders")!;
    if (place === "supplies") expect(panel.closest("details")?.open).toBe(true);
    expect(panel.textContent).toContain("回春散 2 → 0");
    expect(panel.textContent).toContain("灵石 18 → 42");
    expect(panel.querySelector("[data-commission=healing]")).toBeNull();
    expect(current.value?.music).toBe("empty-yard");
    expect(gameAudioScene(state.value,"","","qi",false,current.value?.music)).toEqual({music:"empty-yard",ambient:"mountain-wind"});
    expect(gameAudioScene(state.value,"arena","","qi",false,current.value?.music).music).toBe("terrace-call");
    host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
    await nextTick();
    expect(current.value?.dialogue).toBe(false);
    open.value=false;
    await nextTick();
    expect(current.value).toBeUndefined();
  } finally { app.unmount(); }
});
