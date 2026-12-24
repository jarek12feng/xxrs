// @vitest-environment happy-dom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, validState, type Intent, type State } from "../src/core";
import { foundationSiteCheckpoint } from "../tools/foundation-sites-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { estateWitness } from "../src/foundation-journey/estate-accounts";
import { lastEstateSpring } from "../src/foundation-journey/estate-shift";
import { sideClosure } from "../src/foundation-journey/side-closure";
import { springAppointments, springDuty } from "../src/foundation-journey/spring-appointments";
import { journeyPresentation } from "../src/foundation-journey/view";

let ready: State, shared: State, attended: State, handover: number;
beforeAll(() => {
  ready = foundationSiteCheckpoint("estate", true);
  const p = journeyPlayer(ready);
  p.act({kind:"sideResolve", side:"estate", outcome:"shared"});
  p.act({kind:"revisit", side:"estate"});
  shared = p.state;
  const month = springAppointments(shared)!.firstMonth;
  if (month > shared.month) p.send({type:"advance",activity:"work",months:month - shared.month});
  p.act({kind:"springAppointment",site:"estate",month});
  attended = p.state;
  handover = shared.proofChronicle!.entries.find(e => e.fact === "foundation")!.month + 720;
});

it("仅实际赴约的人被旧册记住，按春约发生时的值守人认笔迹", () => {
  expect(lastEstateSpring(shared)).toBeUndefined();
  expect(lastEstateSpring(attended)?.elapsed).toBe(1);
  expect(estateWitness({...attended, month:attended.month+12})?.speech).toContain("惯用左手");
  expect(estateWitness({...attended, month:handover-1})?.speech).toContain("走得慢");
  expect(estateWitness({...attended, month:handover})?.speech).toContain("落款是你");
  expect(estateWitness({...shared, month:handover})?.speech).not.toContain("落款是你");
  expect(springDuty("estate", handover, shared).title).toContain("许家弟子");
  const later = journeyPlayer(shared);
  while (later.state.month < handover) later.send({type:"advance",activity:"work",months:12});
  const month = springAppointments(later.state)!.firstMonth;
  if (month > later.state.month) later.send({type:"advance",activity:"work", months:month-later.state.month});
  later.act({kind:"springAppointment",site:"estate",month});
  expect(lastEstateSpring(later.state)?.newRoster).toBe(true);
  expect(later.state.foundationJourney.last).toContain("许家弟子");
  expect(estateWitness(later.state)?.speech).not.toContain("落款是你");
  expect(validState(later.state)).toBe(true);
});

it("交班不挂起未清的旧账，后来人能接下三种交接", () => {
  const late = {...ready, month:handover, age:ready.age + handover-ready.month};
  expect(estateWitness(late)?.speaker).toBe("许家药工");
  expect(journeyPresentation(late).speaker).toBe("阙家掌柜");
  for (const outcome of ["heir","shared","split"] as const) {
    const p = journeyPlayer(late);
    p.act({kind:"sideResolve", side:"estate", outcome});
    expect(p.state.foundationJourney.last).not.toMatch(/阙明棠|许芦/);
    expect(sideClosure(p.state)?.speaker).toBe("阙家掌柜");
    p.act({kind:"revisit", side:"estate"});
    expect(p.state.foundationJourney.last).not.toMatch(/阙明棠|许芦/);
    expect(sideClosure(p.state)?.done).toBe(true);
  }
});

let app: App | undefined;
afterEach(() => { app?.unmount(); document.body.innerHTML=""; vi.useRealTimers(); });
it("当面选药不耗资源，接潮药、分层、结清和求教学艺只各结算实做的步骤", async () => {
  vi.useFakeTimers();
  const state = shallowRef(attended);
  let count = 0;
  app = createApp({render: () => h(FoundationPanel,{game:state.value,busy:false,
    onAct:(intent:Intent) => { state.value=dispatch(state.value,{...intent,id:"shift-"+ ++count}); },
  })});
  app.mount(document.body.appendChild(document.createElement("div")));
  const click = async (text:string) => {
    const b = [...document.querySelectorAll("button")].find(el => el.textContent?.includes(text));
    expect(b?.disabled, text).toBe(false);
    b!.click();
    await nextTick(); await vi.advanceTimersByTimeAsync(3000); await nextTick();
  };
  await click("许芦");
  await click("翻看封签");
  expect(document.body.textContent).toContain("印纹在纸上逆行");
  await click("捻一捻软叶");
  expect(count).toBe(0);
  await click("接下潮药");
  expect(state.value.herbs).toBe(attended.herbs-2);
  for(let i=0;i<4;i++) await click("垫干草隔湿");
  await click("交清 · 领灵石");
  expect(state.value.stones).toBe(attended.stones+400);
  expect(state.value.herbs).toBe(attended.herbs-6);
  expect(document.body.textContent).not.toContain("交清 · 领灵石");
  await click("拿交接签");
  expect(state.value.estateLife.packing).toBe(true);
  expect(state.value.month).toBe(attended.month+4);
  expect(validState(state.value)).toBe(true);
});
