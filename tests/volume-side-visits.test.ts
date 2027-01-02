// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { dispatch, type Intent, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import SecondScene from "../src/second-volume/SecondScene.vue";
import { appointment } from "../src/second-volume/attire";

it("旧约按实际来客选人，托舟寄符不让收信人提前现身", () => {
  expect(appointment("repayQin")).toEqual({actor:"秦照晚",place:"forge-terrace"});
  expect(appointment("pairPractice")).toEqual({actor:"苏婉宁",place:"ferry"});
  expect(appointment("take-gem")).toEqual({actor:"阮芷",place:"market-hall"});
  expect(appointment("postTide").actor).toBe("");
});

it("古渡收徒留在师门看拜师结果，按 Esc 回到此前地点，不重复收徒", async () => {
  let at!: State;
  run("blade", 81305, "friend", s => {
    if (!at && s.high?.scene === "emerge") at = s;
  });
  const start = dispatch(at, {type:"volume",action:"work36",step:at.qiJourney.volume!.step,id:"fund-visit"});
  const game = shallowRef(start);
  const act = async (intent: Intent) => {
    const before = game.value;
    game.value = dispatch(before, {...intent, id:"take-student"});
    return game.value !== before;
  };
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(() => h(SecondScene, {game:game.value, act, paused:false,busy:false,audible:false}));
  const btn = (selector: string) => host.querySelector<HTMLButtonElement>(selector)!;
  try {
    app.mount(host);
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull());
    const dock = host.querySelector(".action-bank")!;
    const startPage = dock.hasAttribute("data-panel-alternate");
    btn("[data-menu=prepare]").click();
    await nextTick();
    expect(document.activeElement).toBe(btn("[data-menu=back]"));
    expect(dock.hasAttribute("data-panel-alternate")).not.toBe(startPage);
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(document.activeElement).toBe(btn("[data-menu=prepare]"));
    expect(dock.hasAttribute("data-panel-alternate")).toBe(startPage);
    expect(game.value).toBe(start);
    btn('[data-desk="师门"]').click();
    await nextTick();
    expect(host.querySelector("h1")?.textContent).toContain("古渡");
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull(), { interval: 10 });
    btn("[data-step=apprentice]").click();
    for (let n=0;n<8;n++) await nextTick();
    const settled = game.value;
    expect(settled.month).toBe(start.month+6);
    expect(host.querySelector(".response")?.textContent).toContain("沈砚舟");
    expect(host.querySelector("h1")?.textContent).toContain("古渡");
    expect(document.activeElement === btn("[data-menu=ledger-back]")).toBe(true);
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
    await nextTick();
    expect(host.querySelector("h1")?.textContent).toContain("元婴初成");
    expect(host.querySelector(".response")).toBeNull();
    expect(game.value).toBe(settled);
  } finally {
    app.unmount();
    host.remove();
  }
},30000);
