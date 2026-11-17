// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import LizhaoPanel from "../src/lizhao/LizhaoPanel.vue";
import {
  lizhaoFixture,
  lizhaoTick,
  chooseLizhaoMove,
} from "../tools/lizhao-fixture";
import { runLizhao } from "../src/lizhao/rules";
import type { Intent } from "../src/core";
it("内层傀儡站立、出招、受击都面向左侧主角，收势保持方向", async () => {
  vi.useFakeTimers();
  const s = lizhaoFixture();
  s.lizhao.location = "inner";
  s.lizhao.duel = { kind: "inner", hp: 120, enemy: 420, turn: 0, effect: "", toxin: 0 };
  const state = shallowRef(s);
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({render: () => h(LizhaoPanel, {game: state.value, busy: false})});
  app.mount(host);
  const check = (file: string) => {
    const img = host.querySelector<HTMLImageElement>(".lizhao-enemy img")!;
    expect(img.getAttribute("src")).toBe(`/art/characters/${file}.webp`);
    expect(img.style.transform).toBe("scaleX(-1)");
    expect((host.querySelector(".lizhao-enemy") as HTMLElement).style.transform).toBe("");
  };
  try {
    check("golem");
    state.value = {...s, lizhao: {...s.lizhao, duel: {...s.lizhao.duel!, turn: 1, enemy: 390, effect: "strike"}}};
    await nextTick();
    await vi.advanceTimersByTimeAsync(180);
    check("golem-attack");
    await vi.advanceTimersByTimeAsync(240);
    check("golem-hurt");
    await vi.advanceTimersByTimeAsync(520);
    check("golem");
  } finally {app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();}
});
it("热点只读，现场命令结算准备与战斗，刷新后从保存战况继续", async () => {
  vi.useFakeTimers();
  const state = shallowRef(lizhaoFixture());
  state.value = runLizhao(state.value, { kind: "visit" }, "visit", lizhaoTick);
  const host = document.createElement("div");
  document.body.append(host);
  let serial = 0;
  const app = createApp({
    render: () =>
      h(LizhaoPanel, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          if (intent.type === "lizhao")
            state.value = runLizhao(
              state.value,
              intent.action,
              `ui-${++serial}`,
              lizhaoTick,
            );
        },
      }),
  });
  app.mount(host);
  const click = async (label: string) => {
    const b = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(label),
    );
    expect(b, label).toBeTruthy();
    expect(b!.disabled).toBe(false);
    b!.click();
    await nextTick();
  };
  try {
    const before = JSON.stringify(state.value);
    await click("药船修士与分药台");
    expect(JSON.stringify(state.value)).toBe(before);
    await click("独立勘探");
    await click("药囊与静养处");
    await click("准备净药囊");
    expect(state.value.lizhao.preparation).toBe("purify");
    await click("前方道路");
    await click("踏上分潮石道");
    await click("前方道路");
    await click("应对分潮禁阵");
    expect(host.querySelector(".combat-bar")).toBeTruthy();
    expect(host.textContent).toContain("积毒");
    expect(host.textContent).toContain("材料与已开道路保留");
    const move = chooseLizhaoMove(state.value);
    await click(
      { guard: "守势护丹", strike: "破枢反击", discern: "辨影排毒" }[move],
    );
    expect(state.value.lizhao.duel?.turn).toBe(1);
    expect(host.querySelector('.lizhao-exchange')).toBeNull();
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector('.lizhao-exchange')).toBeTruthy();
    const saved = JSON.stringify(state.value);
    window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
    await nextTick();
    expect(host.querySelector('.lizhao-exchange')).toBeNull();
    expect(JSON.stringify(state.value)).toBe(saved);
    state.value = JSON.parse(JSON.stringify(state.value));
    await nextTick();
    expect(host.textContent).toContain("第 2 合");
    expect(host.querySelector('.lizhao-exchange')).toBeNull();
    await click("撤回港口");
    expect(state.value.lizhao.location).toBe("harbor");
    expect(host.querySelector(".combat-bar")).toBeNull();
  } finally {
    app.unmount();
    host.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
  }
});

it("药船修士在合作后仍留在港口，可继续查看行前叮嘱", async () => {
  const s = lizhaoFixture();
  s.lizhao.location = "harbor";
  s.lizhao.route = "cooperate";
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({ render: () => h(LizhaoPanel, { game: s, busy: false }) });
  app.mount(host);
  try {
    const person = host.querySelector<HTMLButtonElement>('[data-hotspot="friends"]');
    expect(person).toBeTruthy();
    person!.click();
    await nextTick();
    host.querySelector<HTMLButtonElement>('.spoken-skip')!.click();
    await nextTick();
    expect(host.textContent).toContain("潮毒最会趁人逞强");
    expect(host.querySelector('img[src="/art/scene-people/lizhao-apothecary-v1.webp"]')).toBeTruthy();
  } finally { app.unmount(); host.remove(); }
});
