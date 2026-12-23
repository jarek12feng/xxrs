// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import QiJourneyPanel from "../src/qi-journey/QiJourneyPanel.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
it("普通交锋可直接依方案开打，不继承用草额度，护送目标保留确认", async () => {
  const s=scene(0), special=scene(0,true,true);
  try {
    expect(special.host.querySelector(".auto-direct")).toBeNull();
    await s.click("照招开打");
    await vi.advanceTimersByTimeAsync(300);
    expect(s.commands).toHaveLength(1);
    expect(s.game.value.herbs).toBe(s.initial.herbs);
    await s.click("暂停");
    await vi.advanceTimersByTimeAsync(2000);
    expect(s.commands).toHaveLength(1);
  } finally { s.close(); special.close(); }
});
afterEach(() => { vi.useRealTimers(); });

function scene(realm: 0 | 1, save = true, special = false, enemy = 34) {
  const initial = createCultivator("试招", "wood", 42);
  initial.realm = realm;
  initial.herbs = 6;
  const stats = { hp: 110, enemy, turn: 0, effect: "none" };
  if (realm === 0) {
    initial.qi = 120;
    Object.assign(initial.qiJourney, {node:1, route:"medicine", duel: stats});
    if (special) initial.qiJourney.trial = "medicine";
  } else {
    initial.foundationJourney.location = "snow";
    initial.foundationJourney.duel = { ...stats, id: special ? "rescue" : "deer", ruleset: 2, aid:false };
  }
  const game = shallowRef(initial);
  const commands: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const onAct = (intent:Intent) => {
    commands.push(intent);
    if (save) game.value = dispatch(game.value, {...intent, id:"auto-" + commands.length});
  };
  const app = createApp({render: () => realm === 0
    ? h(QiJourneyPanel, {game:game.value, busy:false, onAct})
    : h(FoundationPanel, {game:game.value, busy:false, onAct})});
  app.mount(host);
  const click = async (label:string) => {
    const el = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(el, label).toBeDefined();
    el!.click();
    await nextTick();
  };
  return {initial, game, commands, host, click, close(){app.unmount();host.remove();}};
}

it.each([0,1] as const)("runs ordinary realm %i commands through the same deterministic settlement", async realm => {
  const s=scene(realm);
  try {
    await s.click("自动斗法");
    const slot=s.host.querySelector<HTMLSelectElement>('[aria-label="起手第一招"]')!;
    slot.value="discern"; slot.dispatchEvent(new Event("change"));
    await s.click("开始斗法");
    expect(s.host.querySelector(".combat-commands")).toBeNull();
    await vi.advanceTimersByTimeAsync(300);
    expect(s.commands).toHaveLength(1);
    expect(s.commands[0]).toMatchObject({action: realm ? {kind:"move",move:"discern"} : "discern"});
    await s.click("暂停");
    await vi.advanceTimersByTimeAsync(2000);
    expect(s.commands).toHaveLength(1);
    await s.click("继续斗法");
    await s.click("跳至结算");
    await vi.advanceTimersByTimeAsync(2000);
    expect(s.commands.length).toBeGreaterThan(1);
    expect(s.game.value.qiJourney.duel ?? s.game.value.foundationJourney.duel).toBeNull();
    expect(s.game.value.herbs).toBe(s.initial.herbs);
    const replay = s.commands.reduce((game, intent, i) => dispatch(game,{...intent,id:"auto-"+(i+1)}), s.initial);
    expect(s.game.value).toEqual(replay);
  } finally { s.close(); }
});
it.each([0,1] as const)("hands an unsafe exchange back without forcing defeat in realm %i", async realm => {
  const s = scene(realm,true,false,300);
  try {
    await s.click("自动斗法");
    await s.click("开始斗法");
    await s.click("跳至结算");
    await vi.advanceTimersByTimeAsync(1500);
    expect(s.host.textContent).toContain("请手动应对");
    expect(s.game.value.qiJourney.duel ?? s.game.value.foundationJourney.duel).not.toBeNull();
    const count = s.commands.length;
    await vi.advanceTimersByTimeAsync(3000);
    expect(s.commands).toHaveLength(count);
  } finally { s.close(); }
});
it("accepts equipped artifacts and remembers moves, never the herb allowance", async () => {
  const s=scene(0);
  try {
    s.initial.journey.relics.vial=1;
    s.initial.journey.equipped="vial";
    s.game.value={...s.initial};
    await nextTick();
    await s.click("自动斗法");
    expect(s.host.querySelector('select option[value="vialStream"]')?.textContent).toContain("归元灵瓶");
    const set=async(label:string,value:string)=>{
      const el=s.host.querySelector<HTMLSelectElement>('[aria-label="'+label+'"]')!;
      el.value=value;
      el.dispatchEvent(new Event("change"));
      await nextTick();
    };
    await set("起手第一招","vialStream");
    expect(s.host.textContent).toContain("起手需灵草");
    await set("本场灵草上限","1");
    await set("起手第二招","vialStream");
    expect(s.host.textContent).toContain("先转攻");
    await set("起手第二招","strike");
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(300);
    expect(s.commands[0]).toMatchObject({type:"qiJourney",action:"guard",art:"vialStream"});
    expect(s.game.value.herbs).toBe(5);
    await s.click("手动接管");
    await vi.advanceTimersByTimeAsync(1500);
    await s.click("自动斗法");
    expect(s.host.querySelector<HTMLSelectElement>('[aria-label="起手第一招"]')!.value).toBe("vialStream");
    expect(s.host.querySelector<HTMLSelectElement>('[aria-label="本场灵草上限"]')!.value).toBe("0");
  } finally { s.close(); }
});
it.each([1,2,4])("plays one exchange at %ix and pauses between turns on blur", async speed => {
  const s=scene(0);
  try {
    await s.click("自动斗法");
    await s.click("开始斗法");
    await s.click(speed + "×");
    await vi.advanceTimersByTimeAsync(720/speed);
    expect(s.host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("impact");
    expect(s.commands).toHaveLength(1);
    window.dispatchEvent(new Event("blur"));
    await vi.advanceTimersByTimeAsync(3500);
    expect(s.commands).toHaveLength(1);
    expect(s.host.textContent).toContain("已暂停");
    await s.click("继续斗法");
    await vi.advanceTimersByTimeAsync(250);
    expect(s.commands).toHaveLength(2);
  } finally { s.close(); }
});
it("does not retry an uncommitted command or continue after takeover", async () => {
  const s = scene(0, false);
  try {
    await s.click("自动斗法");
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(6000);
    expect(s.commands).toHaveLength(1);
    expect(s.host.textContent).toContain("未落定");
    await s.click("手动斗法");
    expect(s.host.querySelector(".combat-commands")).not.toBeNull();
  } finally { s.close(); }
});
it("cancels a queued followup on takeover and does not advance on unmount", async () => {
  const s = scene(0);
  try {
    await s.click("自动斗法");
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(300);
    await s.click("手动接管");
    await vi.advanceTimersByTimeAsync(3000);
    expect(s.commands).toHaveLength(1);
    await s.click("自动斗法");
    await s.click("开始斗法");
  } finally { s.close(); }
  const count=s.commands.length;
  await vi.advanceTimersByTimeAsync(3000);
  expect(s.commands).toHaveLength(count);
});
it.each([0,1] as const)("offers manual and automatic controls for special objectives in realm %i", realm => {
  const s=scene(realm,true,true);
  try {
    expect(s.host.querySelector(".combat-commands")).not.toBeNull();
    expect(s.host.querySelector('.auto-toggle')).not.toBeNull();
  } finally { s.close(); }
});

function editor(s: ReturnType<typeof scene>) {
  const field = (name: string) => s.host.querySelector<HTMLInputElement | HTMLSelectElement>('[aria-label="' + name + '"]')!;
  const set = async (name: string, value: string) => {
    const el = field(name);
    expect(el, name).toBeTruthy();
    el.value = value;
    el.dispatchEvent(new Event(el.tagName === "INPUT" ? "input" : "change", { bubbles: true }));
    await nextTick();
  };
  const start = () => [...s.host.querySelectorAll("button")].find(b => b.textContent?.trim() === "开始斗法")!;
  const conditions = () => s.host.querySelector<HTMLButtonElement>('[aria-label="应变条件"]')!;
  return { field, set, start, conditions };
}

it("保留旧起手及失去装配的招式，四套方案独立记住名称、条件与招式，切换不保留用草许可", async () => {
  const old = JSON.stringify({ strategy: "aggressive", opening: ["strike", "bellWard", ""], limit: 5 });
  localStorage.setItem("qingxuan.auto-combat.v1", old);
  const s = scene(0);
  try {
    const { field, set, start, conditions } = editor(s);
    await s.click("自动斗法");
    expect(field("起手第二招").value).toBe("bellWard");
    expect(s.host.textContent).toMatch(/第2合.*御器镇势.*装配/);
    expect(start().disabled).toBe(true);
    expect(field("本场灵草上限").value).toBe("0");
    await set("方案名称", "镇岳");
    await set("斗法方案", "1");
    await set("方案名称", "探路");
    await set("起手第一招", "discern");
    await set("本场灵草上限", "3");
    conditions().click();
    await nextTick();
    field("遇重击守势").click();
    await nextTick();
    await set("斗法方案", "2");
    expect(field("本场灵草上限").value).toBe("0");
    await set("斗法方案", "1");
    await s.click("手动斗法");
    await s.click("自动斗法");
    expect(field("方案名称").value).toBe("探路");
    expect(field("起手第一招").value).toBe("discern");
    expect(conditions().textContent).toContain("1");
    expect(start().disabled).toBe(false);
    await set("斗法方案", "0");
    expect(field("方案名称").value).toBe("镇岳");
    expect(conditions().textContent).toContain("0");
    expect(s.host.querySelector('button[aria-pressed="true"]')?.textContent).toContain("强攻");
    expect(localStorage.getItem("qingxuan.auto-combat.v1")).toBe(old);
    expect(localStorage.getItem("qingxuan.auto-combat.v2")).not.toMatch(/herbs|limit|running/);
    expect(s.commands).toHaveLength(0);
  } finally { s.close(); }
});

it("三合起手叠加固定耗草，预算不足不能开打", async () => {
  const s = scene(0);
  try {
    s.initial.journey.relics.vial = 1;
    s.initial.journey.equipped = "vial";
    s.initial.journey.main = "spring";
    s.game.value = { ...s.initial };
    await nextTick();
    const { set, start } = editor(s);
    await s.click("自动斗法");
    await set("起手第一招", "springBind");
    await set("起手第二招", "strike");
    await set("起手第三招", "vialStream");
    await set("本场灵草上限", "1");
    expect(start().disabled).toBe(true);
    expect(s.host.textContent).toMatch(/起手需灵草.*2/);
    await set("本场灵草上限", "2");
    expect(start().disabled).toBe(false);
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(300);
    expect(s.commands[0]).toMatchObject({ type: "qiJourney", action: "guard", art: "springBind" });
    expect(s.game.value.herbs).toBe(5);
  } finally { s.close(); }
});

it.each([
  ["blade", "swordRush", "strike"],
  ["breath", "qiWave", "discern"],
] as const)("按主修 %s 还原招式并校验前置", async (main, art, action) => {
  const s = scene(0, true, false, 100);
  try {
    s.initial.journey.main = main;
    s.game.value = { ...s.initial };
    await nextTick();
    const { set, start } = editor(s);
    await s.click("自动斗法");
    await set("起手第二招", art);
    if (main === "breath") {
      await set("起手第一招", "strike");
      expect(start().disabled).toBe(true);
      expect(s.host.textContent).toMatch(/第2合.*守势/);
    }
    await set("起手第一招", "guard");
    await s.click("开始斗法");
    await s.click("跳至结算");
    await vi.advanceTimersByTimeAsync(400);
    expect(s.commands[1]).toMatchObject({ type: "qiJourney", action, art });
  } finally { s.close(); }
});

it('归元起手先守后放气刃，填入不授权用草，也不会覆盖手选', async () => {
  const s = scene(0, true, false, 100);
  try {
    s.initial.journey.main = 'breath';
    s.game.value = { ...s.initial };
    await nextTick();
    const {field, set} = editor(s);
    await s.click('自动斗法');
    await s.click('填入起手');
    expect(field('起手第一招').value).toBe('guard');
    expect(field('起手第二招').value).toBe('qiWave');
    expect(field('本场灵草上限').value).toBe('0');
    await set('起手第一招','strike');
    expect(s.host.textContent).not.toContain('填入起手');
    expect(s.commands).toHaveLength(0);
  } finally { s.close(); }
});

it("招式未落定后收回用草许可，保留停手原因", async () => {
  const s = scene(0, false);
  try {
    const { field, set } = editor(s);
    await s.click("自动斗法");
    await set("本场灵草上限", "2");
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(3000);
    expect(field("本场灵草上限").value).toBe("0");
    expect(s.host.textContent).toContain("未落定");
    expect(s.commands).toHaveLength(1);
  } finally { s.close(); }
});

it.each([0, 1])("低气势回气在真实交锋中遵守本场 %i 株许可", async allowance => {
  const s = scene(0, false);
  try {
    s.initial.journey.relics.vial = 1;
    s.initial.journey.equipped = "vial";
    Object.assign(s.initial.qiJourney.duel!, { hp: 30, maxHp: 100 });
    s.game.value = { ...s.initial };
    await nextTick();
    const { field, set, conditions } = editor(s);
    await s.click("自动斗法");
    await s.click("强攻");
    await set("本场灵草上限", String(allowance));
    conditions().click();
    await nextTick();
    field("低气势回气").click();
    await nextTick();
    await s.click("开始斗法");
    await vi.advanceTimersByTimeAsync(300);
    expect(s.commands).toHaveLength(1);
    expect("art" in s.commands[0] && s.commands[0].art === "vialStream").toBe(allowance === 1);
  } finally { s.close(); }
});

it.each([true, false])("护泉自动跳结算也等玩家决定，选取活根 %s，之后按原计划收招", async take => {
  const s = scene(0, true, false, 70);
  s.initial.social.gender = "male";
  try {
    const q = s.initial.qiJourney;
    q.node = 3;
    Object.assign(q.duel!, { combatScale: 1, enemyScale: 1, maxHp: 110, maxEnemy: 70 });
    s.game.value = structuredClone(s.initial);
    await nextTick();
    await s.click("自动斗法");
    await s.click("开始斗法");
    await s.click("跳至结算");
    await vi.advanceTimersByTimeAsync(5000);
    const dialog = s.host.querySelector("dialog[open]");
    expect(dialog?.textContent).toContain("赤须参");
    expect(s.commands).toHaveLength(1);
    expect(s.game.value.limit).toBe(s.initial.limit);
    const button = dialog!.querySelector<HTMLButtonElement>(take ? ".responses button" : "footer button")!;
    button.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.host.querySelector("dialog[open]")).toBeNull();
    expect(s.game.value.qiJourney.duel).toBeNull();
    expect(s.game.value.qiJourney.springFind).toBe(take ? "liftRoot" : undefined);
    expect(s.game.value.limit).toBe(s.initial.limit + (take ? 180 : 0));
    expect(s.game.value.herbs).toBe(s.initial.herbs);
  } finally { s.close(); }
});
