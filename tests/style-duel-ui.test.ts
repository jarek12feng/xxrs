// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AutoDuel from "../src/scene2d/combat/AutoDuel.vue";
import { loadPlans, rememberPlans } from "../src/scene2d/combat/auto-preferences";
import { combatArtSetupError } from "../src/combat/arts";

const key = "qingxuan.auto-combat.v2";
beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { localStorage.clear(); vi.useRealTimers(); });

it("空白方案随主修，已存的通用策略和旧起手照用", () => {
  const fresh = loadPlans();
  expect(fresh.slots.map(slot => slot.strategy)).toEqual(Array(4).fill("style"));
  localStorage.setItem("qingxuan.auto-combat.v1",JSON.stringify({strategy:"aggressive",opening:["discern"]}));
  expect(loadPlans().slots[0]).toMatchObject({strategy:"aggressive",opening:["discern"]});
  localStorage.setItem(key,JSON.stringify({slots:[{strategy:"balanced"},{strategy:"cautious"},{strategy:"unknown"}]}));
  const book = loadPlans();
  expect(book.slots.map(slot => slot.strategy)).toEqual(["balanced","cautious","balanced","style"]);
  expect(rememberPlans(book)).toBe(true);
  expect(loadPlans()).toEqual(book);
});

function mount() {
  const host = document.body.appendChild(document.createElement("div"));
  const turn = ref(0), previous = ref(""), main = ref<string|null>("breath"), special = ref(false);
  const played: string[] = [];
  const app = createApp({ render() {
    const ready = previous.value === "guard";
    const forecast = (damage:number, incoming:number) => ({damage,incoming,healing:0,herbs:0});
    const options = [
      {id:"guard",label:"守势",forecast:forecast(10,3)},
      {id:"strike",label:"反击",forecast:forecast(13,4)},
      {id:"discern",label:"辨影",forecast:forecast(10,4)},
    ];
    return h(AutoDuel,{
      turn:turn.value,previous:previous.value,main:main.value,player:60,playerMax:60,
      enemy:100,enemyMax:100,enemyName:"试招石偶",tell:"横臂",herbs:2,busy:false,
      options:special.value ? options : [...options,{
        id:"qiWave",category:"art",label:"归元气刃",disabled:!ready,
        detail:combatArtSetupError("qiWave",previous.value),forecast:ready ? forecast(25,4) : undefined,
      }],
      onMove(id:string) {
        played.push(id);
        previous.value = id === "qiWave" ? "discern" : id;
        turn.value++;
      },
    });
  }});
  app.mount(host);
  const button = (name:string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === name);
  return {host,main,special,played,button,close(){app.unmount();host.remove();}};
}

it("未填起手也在已提交守势后转气刃，显示战术原因，暂停和接管不多发命令", async () => {
  const s = mount();
  try {
    expect(s.button("随主修")?.getAttribute("aria-pressed")).toBe("true");
    expect(s.host.querySelector(".first-choice")?.textContent).toContain("先出守势");
    s.button("稳健")!.click();
    await nextTick();
    expect(s.host.querySelector(".first-choice")?.textContent).toContain("先出反击");
    s.button("随主修")!.click();
    await nextTick();
    expect(s.played).toHaveLength(0);
    s.button("开始斗法")!.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(201);
    expect(s.played).toEqual(["guard"]);
    expect(s.host.querySelector(".play strong")?.textContent).toMatch(/蓄|气刃/);
    await vi.advanceTimersByTimeAsync(200);
    expect(s.played).toEqual(["guard","qiWave"]);
    s.button("暂停")!.click();
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.played).toHaveLength(2);
    s.button("手动接管")!.click();
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.played).toHaveLength(2);
  } finally { s.close(); }
});

it("主修停用或特殊战场没有主修招式时按稳健，不覆盖方案", async () => {
  const s = mount();
  try {
    s.button("保守")!.click();
    await nextTick();
    s.button("随主修")!.click();
    await nextTick();
    s.main.value = null;
    await nextTick();
    expect(s.button("随主修")).toBeUndefined();
    expect(s.button("稳健")?.getAttribute("aria-pressed")).toBe("true");
    s.main.value = "breath";
    s.special.value = true;
    await nextTick();
    expect(s.button("随主修")).toBeUndefined();
    expect(loadPlans().slots[0].strategy).toBe("style");
    s.button("开始斗法")!.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(201);
    expect(s.played).toEqual(["strike"]);
  } finally { s.close(); }
});

it("只有本合长春守势确实耗草且超限时才提示，调整额度后刷新首招，不擅自花草", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const cost = ref(1);
  const onMove = vi.fn();
  const app = createApp({ render: () => h(AutoDuel,{
    turn:0,previous:"",main:"spring",player:20,playerMax:60,enemy:80,enemyMax:100,
    enemyName:"石偶",tell:"重压",herbs:4,busy:false,onMove,
    options:[
      {id:"guard",label:"守势",forecast:{damage:10,incoming:4,healing:5,herbs:cost.value}},
      {id:"springBind",label:"缚形",forecast:{damage:4,incoming:3,healing:0,herbs:1}},
      {id:"strike",label:"反击",forecast:{damage:9,incoming:15,healing:0,herbs:0}},
    ],
  })});
  app.mount(host);
  try {
    expect(host.textContent).toContain("允许用草后，守势可恢复气势");
    expect(host.querySelector(".first-choice")?.textContent).toContain("先出反击");
    cost.value = 0;
    await nextTick();
    expect(host.textContent).not.toContain("允许用草后，守势可恢复气势");
    cost.value = 1;
    const budget = host.querySelector<HTMLSelectElement>("[aria-label=本场灵草上限]")!;
    await nextTick();
    expect(budget.value).toBe("0");
    host.querySelector<HTMLButtonElement>(".allow-herbs")!.click();
    await nextTick();
    expect(budget.value).toBe("3");
    expect(host.querySelector(".first-choice")?.textContent).toContain("先出守势");
    expect(host.querySelector(".allow-herbs")).toBeNull();
    budget.value="1";
    budget.dispatchEvent(new Event("change"));
    await nextTick();
    expect(host.textContent).not.toContain("允许用草后，守势可恢复气势");
    expect(host.querySelector(".first-choice")?.textContent).toContain("先出守势");
    expect(onMove).not.toHaveBeenCalled();
  } finally { app.unmount(); host.remove(); }
});
