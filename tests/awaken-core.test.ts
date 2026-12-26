// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { qiReviewCheckpoint } from "../docs/feedback-qi-review-20261118/checkpoint";
import { actionReceipt } from "../src/action-feedback";
import { dispatch, validState, type Intent, type State } from "../src/core";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { bearingTooth, type WakeCore } from "../src/foundation-journey/old-core";

const fresh = qiReviewCheckpoint("training");
const ready = dispatch(fresh,{id:"meet-smith",type:"qiJourney",action:"person:smith"});
function turn(s:State,reward:WakeCore["reward"],tooth:number=bearingTooth(s)){
  return dispatch(s,{id:"turn-"+s.seen.length,type:"foundationJourney",action:{kind:"wakeCore",reward,tooth:tooth as WakeCore["tooth"]}});
}

it.each(["training","money"] as const)("亲手回转与普通交付 %s 同酬，省一月，重读后仍只可交付一次",reward=>{
  const result=turn(ready,reward);
  expect(actionReceipt(ready,result,{type:"foundationJourney",action:{
    kind:"wakeCore",reward,tooth:bearingTooth(ready),
  }})?.title).toBe("阵枢复转 · 省下一月");
  const ordinary=dispatch(ready,{id:"ordinary",type:"qiJourney",action:`reward:core-${reward}`});
  expect(ordinary.month).toBe(ready.month+1);
  expect(result.month).toBe(ready.month);
  expect(result.qiJourney.people).toEqual(ordinary.qiJourney.people);
  expect(result.qiJourney.people.smithReward).toBe(reward);
  expect(result.stones).toBe(ready.stones+(reward==="money"?32:0));
  expect(result.growth.training.guard).toBe(ordinary.growth.training.guard);
  expect(result.foundationJourney.last).toContain("省了整整一月");
  const read:State=JSON.parse(JSON.stringify(result));
  expect(validState(read)).toBe(true);
  expect(turn(read,"money")).toBe(read);
  expect(turn(ordinary,"training")).toBe(ordinary);
  expect(dispatch(read,{id:"dup",type:"qiJourney",action:"reward:core-money"})).toBe(read);
});
it("未筑基、未见裴铸、异地、虚齿、非法交付或满额时原样拒绝",()=>{
  for(const s of [qiReviewCheckpoint("core"),fresh,{...ready,realm:2} as State,
    {...ready,foundationJourney:{...ready.foundationJourney,location:"ferry" as const}}]){
    expect(turn(s,"money")).toBe(s);
  }
  expect(turn(ready,"money",(bearingTooth(ready)+1)%3)).toBe(ready);
  expect(turn(ready,"other" as WakeCore["reward"])).toBe(ready);
  const maxed=structuredClone(ready);
  maxed.growth.training.guard=2;
  expect(turn(maxed,"training")).toBe(maxed);
  expect(turn(maxed,"money").stones).toBe(maxed.stones+32);
  maxed.stones=1e9;
  expect(turn(maxed,"money")).toBe(maxed);
});

let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML="";vi.useRealTimers();});
it("裴铸现场能试拨、撤手、再按实齿；仅最终交付发命令",async()=>{
  vi.useFakeTimers();
  const game=shallowRef(ready);
  const submit=vi.fn((intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:"bench-ui"});});
  app=createApp({render:()=>h(FoundationPanel,{game:game.value,busy:false,onAct:submit})});
  app.mount(document.body.appendChild(document.createElement("div")));
  const click=async(name:string)=>{
    const b=[...document.querySelectorAll("button")].find(el=>(el.getAttribute("aria-label")??el.textContent)?.includes(name));
    expect(b,name).toBeTruthy();
    expect(b!.disabled).toBe(false);
    b!.click();
    await nextTick();await vi.advanceTimersByTimeAsync(5000);await nextTick();
  };
  await click("裴铸");await click("催动阵枢");await click("发亮的铜齿");
  expect(document.body.textContent).toContain("空响");
  await click("带磨痕的铜齿");await click("暂不交付");
  expect(document.body.textContent).toContain("交付阵枢 · 护身诀通达");
  await click("催动阵枢");await click("带磨痕的铜齿");
  expect(submit).not.toHaveBeenCalled();
  await click("同拆 · 护身诀通达");
  expect(submit).toHaveBeenCalledTimes(1);
  expect(game.value.growth.training.guard).toBe(2);
  expect(document.body.textContent).toContain("省了整整一月");
  expect(document.body.textContent).not.toContain("催动阵枢");
});
