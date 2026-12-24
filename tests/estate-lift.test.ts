// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { dispatch, validState, migrateSave, type Intent } from "../src/core";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { estateLift, liftRoots } from "../src/foundation-journey/estate-lift";
import { growthQuote } from "../src/foundation-journey/growth";
import { estateLiftCheckpoint } from "./estate-lift-checkpoint";

const fresh = estateLiftCheckpoint("stone:clay");
const send = (s:typeof fresh, action: Extract<Intent,{type:"foundationJourney"}>["action"]) =>
  dispatch(s,{type:"foundationJourney",action,id:"estate-lift-"+s.seen.length});

it.each([
  ["stone:clinic","ebb","温蘅"],["stone:cart","rise","巩砚"],["stone:clay","ebb","旧石座"],
  ["flood:span","rise","郁青"],["flood:bank","ebb","柳岸"],
] as const)("药庄回水与亲历相符 %s，只守一月，不送药心、不扣草", (source,beat,echo)=>{
  const s=source==="stone:clay"?fresh:estateLiftCheckpoint(source);
  expect(estateLift(s)?.beat).toBe(beat);
  expect(send(s,liftRoots(beat==="rise"?"ebb":"rise"))).toBe(s);
  const result=send(s,liftRoots(beat));
  expect(result.month).toBe(s.month+1);
  expect(result.herbs).toBe(s.herbs);
  expect(result.stones).toBe(s.stones);
  expect(result.foundationJourney.last).toContain(echo);
  expect(result.foundationJourney.growth.routes.estate).toEqual({prepared:true,choice:"careful",processed:false,revisited:false});
  expect(result.foundationJourney.won).toEqual(s.foundationJourney.won);
  expect(result.foundationJourney.cultivation).toBe(s.foundationJourney.cultivation);
  expect(validState(result)).toBe(true);
  const read=migrateSave(JSON.parse(JSON.stringify(result)));
  expect(estateLift(read)).toBeUndefined();
  expect(send(read,liftRoots(beat))).toBe(read);
  expect(send(read,{kind:"routeChoose",route:"estate",choice:"swift"})).toBe(read);
  expect(send(s,liftRoots(beat))).toEqual(result);
});

it("没赴约也没听泥样不算悟法；不跨地、跨境、绕准备或混用取药选择",()=>{
  const action=liftRoots("ebb");
  const missed = estateLiftCheckpoint("missed");
  expect(missed.correspondence.letters.some(l=>l.id==="stone:gone")).toBe(true);
  expect(estateLift(missed)).toBeUndefined();
  expect(send(missed,action)).toBe(missed);
  expect(send(fresh,{...action,choice:"swift"})).toBe(fresh);
  expect(send(fresh,{...action,route:"snow"})).toBe(fresh);
  for(const mode of ["away","realm","unprepared","pending"]){
    const s=structuredClone(fresh);
    if(mode==="away")s.foundationJourney.location="home";
    if(mode==="realm")s.realm=2;
    if(mode==="unprepared")s.foundationJourney.growth.routes.estate.prepared=false;
    if(mode==="pending")s.pending={id:"blocked",kind:"crossing"};
    expect(send(s,action)).toBe(s);
  }
  expect(growthQuote(fresh,{kind:"routeChoose",route:"estate",choice:"careful"})).toMatchObject({months:0,herbs:3});
  const swift=send(fresh,{kind:"routeChoose",route:"estate",choice:"swift"});
  expect(swift.month).toBe(fresh.month);
  expect(swift.foundationJourney.growth.routes.estate.choice).toBe("swift");
  expect(send(swift,action)).toBe(swift);
});

it("听架底、试错、托住和离开都不提交，明确守床才提交一次",async()=>{
  vi.useFakeTimers();
  const game=shallowRef(fresh),host=document.body.appendChild(document.createElement("div"));
  const act=vi.fn((intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:"settle"});});
  const app=createApp({render:()=>h(FoundationPanel,{game:game.value,busy:false,onAct:act})});
  const click=async(label:string)=>{
    const b=[...host.querySelectorAll("button")].find(b=>(b.getAttribute("aria-label")??b.textContent)?.includes(label));
    expect(b,label).toBeTruthy();expect(b!.disabled).toBe(false);b!.click();await nextTick();
    await vi.advanceTimersByTimeAsync(3000);await nextTick();
  };
  try{
    app.mount(host);
    await click("失稳的灵根床");await click("探入筑基");await click("随水涨");
    expect(host.textContent).toContain("木架一滑");
    await click("等水退");await click("另议用草");
    expect(host.textContent).toContain("取成熟药心");
    await click("去看失稳");await click("探入筑基");await click("等水退");
    expect(act).not.toHaveBeenCalled();
    await click("合力扶正");
    expect(act).toHaveBeenCalledExactlyOnceWith({type:"foundationJourney",action:liftRoots("ebb")});
    expect(host.textContent).toContain("三株灵草");
    expect(host.textContent).not.toContain("合力扶正");
  }finally{app.unmount();host.remove();vi.useRealTimers();}
});
