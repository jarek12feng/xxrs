// @vitest-environment happy-dom
import { createApp, nextTick, type App } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import type { State } from "../src/world";
import LastImprint from "../src/second-volume/LastImprint.vue";
import OrchardPractice from "../src/second-volume/OrchardPractice.vue";

let app: App;
afterEach(()=>{
  app?.unmount();
  vi.useRealTimers();
  document.body.innerHTML="";
});

function mount(kind:"years"|"stamp"){
  const taken:string[]=[];
  const game = {
    name:"江畔", age:12*210, month:12*196,
    qiJourney:{narrative:{motive:"world"}},
    high:{homeward:{path:["orchWood:years","orchFlower:carry"], child:"leaveSpace"}},
  } as unknown as State;
  const host=document.createElement("div");
  document.body.append(host);
  const props={game,actions:[{id:kind==="stamp"?"sign":"road-orchBook"}],locked:false,onTake:(id:string)=>taken.push(id)};
  app = kind==="stamp" ? createApp(LastImprint,props) : createApp(OrchardPractice,props);
  app.mount(host);
  const key=(key:string)=>host.querySelector("button")!.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true}));
  return {taken,host,key};
}

it("年轮可逆，往返不改写旧事，亲手交给白发阿禾才提交", async()=>{
  const {host,key,taken}=mount("years");
  key("End"); await nextTick();
  expect(host.querySelector(".folio")).toBeTruthy();
  key("ArrowLeft"); await nextTick();
  expect(host.querySelector(".hands")).toBeTruthy();
  expect(taken).toEqual([]);
  host.querySelector<HTMLButtonElement>(".hands")!.click();
  expect(taken).toEqual(["road-orchHand"]);
});

it("取印可以放回，落印只提交一次，退出场景时撤销未完成的表现",async()=>{
  vi.useFakeTimers();
  const {key,taken,host}=mount("stamp");
  key("Enter"); key("Escape"); key("Enter");
  await nextTick();
  expect(host.querySelector(".stone.picked")).toBeTruthy();
  expect(taken).toEqual([]);
  key("Enter"); key("Enter");
  vi.advanceTimersByTime(600);
  expect(taken).toEqual(["sign"]);
  app.unmount();
  const other=mount("stamp");
  other.key("Enter"); other.key("Enter");
  app.unmount();
  vi.advanceTimersByTime(600);
  expect(other.taken).toEqual([]);
});
