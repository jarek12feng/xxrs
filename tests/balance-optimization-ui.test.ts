// @vitest-environment happy-dom
import { goldenReadyState } from "./realm-fixtures";
import { expect, it } from "vitest";
import { createApp, h, nextTick, ref } from "vue";
import AscensionPanel from "../src/ascension/AscensionPanel.vue";
import { migrateSave } from "../src/core";
const goldenReady = goldenReadyState();
it("凝丹面板展示同一结算概率，不再把零紊乱显示成无条件必成", async () => {
  const s = migrateSave(goldenReady)!;
  s.foundation = 24;
  s.journey.main = "spring";
  s.growth.training.spring = 2;
  s.goldenCore.site = "repaired";
  s.goldenCore.guard = false;
  s.ascension = {
    realm: 1,
    step: 3,
    strain: 0,
    history: ["引气", "稳脉", "凝聚"],
  };
  const game = ref(s),
    host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () => h(AscensionPanel, { game: game.value, busy: false }),
  });
  try {
    app.mount(host);
    await nextTick();
    expect(host.textContent).toContain("本次把握 93%");
    expect(host.textContent).toContain("判定 1–93 可成");
    expect(host.textContent).toContain("主修 +8");
    expect(host.textContent).toContain("灵地 +8");
    expect(host.textContent).toContain("三段行功 +10");
    expect(host.textContent).toContain("丹药 1 枚 · 六个月");
    game.value.goldenCore.guard = true;
    await nextTick();
    expect(host.textContent).toContain("本次把握 100%");
    expect(host.textContent).toContain("判定 1–100 可成");
    expect(host.textContent).toContain("护持 +15");
    game.value.ascension!.strain = 2;
    await nextTick();
    expect(host.textContent).toContain("本次把握 78%");
    expect(host.textContent).toContain("紊乱 2 层，把握少 22 点");
    expect(host.textContent).toContain("紊乱 −30");
    expect(host.textContent).toContain("收势调息 · 一月，保留丹药");

    game.value.realm = 0;
    game.value.qi = 360;
    game.value.pills = 1;
    game.value.qiJourney.gates = 2;
    game.value.mastery = 12;
    game.value.story.luchi = "foundation";
    game.value.story.trust = 4;
    game.value.ascension = { ...game.value.ascension!, realm: 0, strain: 1 };
    await nextTick();
    expect(host.textContent).toContain("本次把握 95%");
    expect(host.textContent).toContain("判定 1–95 可成");
    expect(host.textContent).toContain("筑基丹 +20");
    expect(host.textContent).toContain("紊乱 1 层，仍达上限");
    expect(host.textContent).toContain("丹药 1 枚 · 一个月");
  } finally {
    app.unmount();
    host.remove();
  }
});

it("续接凝丹行功时显示当前拦阻，仍可保留丹药收势", async () => {
  const s = migrateSave(goldenReady)!;
  s.ascension = { realm: 1, step: 3, strain: 0, history: ["引气", "稳脉", "凝聚"] };
  const game = ref(s);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(AscensionPanel, { game: game.value, busy: false }) });
  const button = (label: string) => [...host.querySelectorAll("button")]
    .find(el => el.textContent?.includes(label))!;
  try {
    app.mount(host);
    await nextTick();
    expect(button("服丹叩关").disabled).toBe(false);
    game.value.injury = 1;
    await nextTick();
    expect(host.textContent).toContain("先静养至伤势归零，再行凝丹");
    expect(button("服丹叩关").disabled).toBe(true);
    expect(button("收势调息").disabled).toBe(false);
  } finally {
    app.unmount();
    host.remove();
  }
});
