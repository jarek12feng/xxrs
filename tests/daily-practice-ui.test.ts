// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import PracticeStage from "../src/PracticeStage.vue";
import type { Activity } from "../src/core";

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
it.each(["cultivate", "meditate", "study", "work", "gather", "train", "rest"] as Activity[])("%s 有实际推进的三段动作并保留结算反馈", async activity => {
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(PracticeStage, { activity, playing: true, result: "伤势 2 → 1" });
  app.mount(host); await nextTick();
  try {
    const first = host.querySelector(".practice-beat")?.textContent;
    expect(first).toBeTruthy();
    await vi.advanceTimersByTimeAsync(1300);
    const middle = host.querySelector(".practice-beat")?.textContent;
    expect(middle).toBeTruthy(); expect(middle).not.toBe(first);
    await vi.advanceTimersByTimeAsync(1300);
    expect(host.querySelector(".practice-beat")?.textContent).not.toBe(middle);
    expect(host.querySelector(".practice-result")?.textContent).toContain("伤势 2 → 1");
    await vi.advanceTimersByTimeAsync(1300);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
  } finally { app.unmount(); host.remove(); }
});

it("自动养伤持续演出，暂停时停止循环", async () => {
  vi.useFakeTimers();
  const playing = ref(true), continuous = ref(true);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(PracticeStage, { activity: "rest", playing: playing.value, continuous: continuous.value }) });
  app.mount(host); await nextTick();
  try {
    await vi.advanceTimersByTimeAsync(3900);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("0");
    playing.value = false; continuous.value = false; await nextTick();
    await vi.advanceTimersByTimeAsync(4000);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-playing")).toBe("false");
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
  } finally { app.unmount(); host.remove(); }
});

it("减少动态效果直接显示养伤收势，不创建循环动作", async () => {
  vi.useFakeTimers();
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(PracticeStage, { activity: "rest", playing: true, continuous: true });
  app.mount(host); await nextTick();
  try {
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
    await vi.advanceTimersByTimeAsync(5000);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
  } finally { app.unmount(); host.remove(); }
});

it('活动切换更换现场，选择预览不伪造已过年月，单次结束停止环境动画', async () => {
  vi.useFakeTimers();
  const activity = ref<Activity>('work'), playing = ref(true);
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(PracticeStage, { activity: activity.value, playing: playing.value, elapsedMonths: 2, month: 26 }) });
  app.mount(host); await nextTick();
  try {
    expect(host.querySelector('.practice-landscape')?.getAttribute('src')).toContain('spirit-field');
    expect(host.querySelector('.practice-time')?.textContent).toContain('此番已过2个月');
    await vi.advanceTimersByTimeAsync(3700);
    expect(host.querySelector('.practice-stage')?.classList.contains('playing')).toBe(false);
    playing.value = false; activity.value = 'gather'; await nextTick();
    expect(host.querySelector('.practice-landscape')?.getAttribute('src')).toContain('mist-herb-garden');
    expect(host.querySelector('.practice-time')?.textContent).not.toContain('此番已过');
    expect(host.querySelector('.practice-beat')?.textContent).toContain('选择修行');
  } finally { app.unmount(); host.remove(); }
});

it.each(['work', 'gather', 'study'] as Activity[])('%s 使用同向实际动作帧，停止后收势，卸载清理播放', async activity => {
  vi.useFakeTimers();
  const playing = ref(true);
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(PracticeStage, { activity, gender:'male', realm:activity === 'study' ? 2 : 0, age:240, playing:playing.value }) });
  app.mount(host); await nextTick();
  try {
    const actor = () => host.querySelector('.practice-actor')!;
    const start = actor().getAttribute('data-cell');
    expect(actor().getAttribute('data-facing')).toBe('1');
    expect(actor().querySelector('image')?.getAttribute('href')).toContain(activity === 'study' ? 'golden-daily-v1' : 'qi-daily-v1');
    await vi.advanceTimersByTimeAsync(950);
    expect(actor().getAttribute('data-cell')).not.toBe(start);
    expect(actor().getAttribute('data-facing')).toBe('1');
    playing.value = false; await nextTick();
    const settled = actor().getAttribute('data-cell');
    await vi.advanceTimersByTimeAsync(4000);
    expect(actor().getAttribute('data-cell')).toBe(settled);
    expect(host.querySelector('.practice-stage')?.classList.contains('playing')).toBe(false);
  } finally { app.unmount(); host.remove(); }
  expect(vi.getTimerCount()).toBe(0);
});

it('练剑起势与出剑朝向一致，翻转只施加于需要镜像的原图', async () => {
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(PracticeStage, { activity:'train', gender:'male', realm:0, playing:true });
  app.mount(host); await nextTick();
  try {
    expect(host.querySelector('.character-sprite')?.getAttribute('data-pose')).toBe('guard');
    expect(host.querySelector('.character-sprite img')?.getAttribute('style')).toContain('scaleX(1)');
    await vi.advanceTimersByTimeAsync(1300);
    expect(host.querySelector('.character-sprite')?.getAttribute('data-pose')).toBe('attack');
    expect(host.querySelector('.character-sprite img')?.getAttribute('style')).toContain('scaleX(1)');
  } finally { app.unmount(); host.remove(); }
});

it.each([[1, "疏引地脉"], [2, "丹元镇潮"], [3, "镇守界隙"]] as const)("切到境界 %i 的阵务时等待新场景就绪再显示人物", async (realm, name) => {
  const host = document.body.appendChild(document.createElement("div"));
  const activity = ref<Activity>("cultivate");
  const app = createApp({ render: () => h(PracticeStage, { activity: activity.value, gender: "male", realm, playing: false }) });
  app.mount(host);
  try {
    host.querySelector(".practice-landscape")!.dispatchEvent(new Event("load"));
    await nextTick();
    activity.value = "work";
    await nextTick();
    const art = ["vein", "tide", "bind"][realm - 1]!;
    const backdrop = host.querySelector(".practice-landscape")!;
    expect(backdrop.getAttribute("src")).toBe("/art/realm-actions/" + art + ".webp");
    expect(host.querySelector("canvas")?.dataset.field).toBe(art);
    expect(host.querySelector(".practice-figure.waiting")).toBeTruthy();
    backdrop.dispatchEvent(new Event("load"));
    await nextTick();
    expect(host.querySelector(".practice-figure.waiting")).toBeNull();
    expect(host.querySelector(".practice-figure .character-sprite")).toBeTruthy();
    expect(host.querySelector(".practice-soil")).toBeNull();
    expect(host.textContent).toContain(name);
  } finally { app.unmount(); host.remove(); }
});

it.each([[1,"循脉采药","母根"],[2,"丹火凝露","凝露灵草"],[3,"神游采紫","紫蕴灵草"]] as const)("境界 %i 采药因手法而异",async (realm,name,result) => {
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(PracticeStage, { realm, activity:'gather', playing:true, gender:'male' });
  app.mount(host);
  try {
    await vi.advanceTimersByTimeAsync(2600);
    expect(host.textContent).toContain(name);
    expect(host.textContent).toContain(result);
    expect(host.querySelector('.herb-light')).toBeTruthy();
    expect(host.querySelector('.practice-landscape')?.getAttribute('src')).not.toContain('tide.webp');
  } finally { app.unmount();host.remove(); }
});
