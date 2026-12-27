// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AutoDuel from "../src/scene2d/combat/AutoDuel.vue";
import type { CombatOption } from "../src/scene2d/combat/CombatBar.vue";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { springRun, springStart } from "../tools/spring-pressure";

const key = "qingxuan.auto-combat.v2";
beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { localStorage.clear(); vi.useRealTimers(); });

function mount(options: CombatOption[], player = 58) {
  const host = document.body.appendChild(document.createElement("div"));
  const battle = shallowRef({ turn: 0, previous: "none", options });
  const onMove = vi.fn();
  const app = createApp({ render: () => h(AutoDuel, {
    ...battle.value, player, playerMax: 58, enemy: 76, enemyMax: 76, enemyName: "赤背岩獾",
    main: "spring", herbs: 12, tell: "背甲绷紧", heavy: true, busy: false, onMove,
  }) });
  app.mount(host);
  const click = async (name: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.includes(name));
    expect(button, name).toBeDefined();
    button!.click();
    await nextTick();
  };
  return { host, click, battle, onMove, close() { app.unmount(); host.remove(); } };
}

const rock = () => qiCombatOptions(springRun(springStart("spring","vial"),"read").steps[0]!);

it("默认收起高级编排，长春临时推荐保留原方案，允许用草后预告与实际出手相同", async () => {
  const saved = JSON.stringify({ active: 0, slots: [{ name: "破阵", strategy: "aggressive", opening: ["strike"], rules: { pursue: true } }] });
  localStorage.setItem(key,saved);
  const s = mount(rock());
  try {
    const advanced = s.host.querySelector<HTMLDetailsElement>("details.advanced")!;
    expect(advanced?.open).toBe(false);
    expect(advanced.querySelector(".sequence")).toBeTruthy();
    expect(s.host.querySelector(".first-choice")?.textContent).toContain("先出破绽反击");
    await s.click("主修推荐");
    expect(s.host.querySelector<HTMLSelectElement>('[aria-label="本场灵草上限"]')!.value).toBe("0");
    await s.click("恢复原方案");
    expect(s.host.querySelector(".first-choice")?.textContent).toContain("先出破绽反击");
    await s.click("主修推荐");
    await s.click("允许使用 3 株");
    const first = s.host.querySelector(".first-choice")!.textContent!;
    expect(first).toContain("耗草 1");
    expect(s.onMove).not.toHaveBeenCalled();
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(210);
    expect(s.onMove).toHaveBeenCalledOnce();
    const move = rock().find(o => o.id === s.onMove.mock.calls[0]![0])!;
    expect(first).toContain(move.label);
    expect(localStorage.getItem(key)).toBe(saved);
  } finally { s.close(); }
});

function quote(id:string, label:string, incoming:number, herbs=0): CombatOption {
  return {id, label, forecast:{incoming,herbs,damage:5,healing:0}};
}

it("未辨清獾势且零用草时先辨影，预告和实出一致", async () => {
  const s = mount(rock());
  try {
    expect(s.host.textContent).toContain("来势未明");
    expect(s.host.querySelector(".first-choice")?.textContent).toContain("凝神辨影 · 不耗草");
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(210);
    expect(s.onMove).toHaveBeenCalledWith("discern");
  } finally { s.close(); }
});

it("同组报价公开后能预告并使用当合引锋，不把接招写进固定招序", async () => {
  const s = mount(rock().map(option => ({ ...option, concealed: false })));
  try {
    expect(s.host.querySelector(".first-choice")?.textContent).toContain("引锋入鞘 · 不耗草");
    expect(s.host.textContent).toContain("本场最多用草");
    expect(s.host.textContent).not.toContain("本合守势需草");
    expect(s.host.textContent).toContain("允许用草后，守势可恢复气势");
    expect(s.host.querySelector('.sequence option[value="drawEdge"]')).toBeNull();
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(210);
    expect(s.onMove).toHaveBeenCalledWith("drawEdge");
  } finally { s.close(); }
});

it("停手时指出额度不足和能用的招式，剧情选项不作建议", async () => {
  const s = mount([quote("strike","反击",2)],10);
  try {
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(210);
    s.battle.value = {turn:1, previous:"strike", options:[
      quote("harvest","采摘",0), quote("guard","守势",12), quote("springBind","青木缚形",1,1),
    ]};
    await vi.advanceTimersByTimeAsync(240);
    const reason = s.host.querySelector("[role=status]")!.textContent;
    expect(reason).toMatch(/(用草|额度).*青木缚形.*1 株/);
    expect(reason).not.toContain("采摘");
    expect(s.onMove).toHaveBeenCalledOnce();
  } finally {s.close();}
});

it("手排的下一招有危险时停手，给出能撑过当合的替代招，不擅自改招", async () => {
  localStorage.setItem(key,JSON.stringify({slots:[{opening:["guard","strike"]}]}));
  const s = mount([quote("guard","守势",1),quote("strike","反击",5)],10);
  try {
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(210);
    s.battle.value = {turn:1, previous:"guard", options:[quote("strike","反击",11),quote("discern","辨影",3)]};
    await vi.advanceTimersByTimeAsync(240);
    expect(s.host.querySelector("[role=status]")!.textContent).toMatch(/反击.*辨影/);
    expect(s.onMove).toHaveBeenCalledOnce();
  } finally {s.close();}
});
