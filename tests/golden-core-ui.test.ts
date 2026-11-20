// @vitest-environment happy-dom
import { clickSceneAction, openSceneNotes } from "./golden-scene-navigation";
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import Status from "../src/CultivationStatus.vue";
import Ascension from "../src/ascension/AscensionPanel.vue";
import Panel from "../src/golden-core/GoldenCorePanel.vue";
it("实际按钮走通分药、炼丹、灵地、护持、凝丹和初行，重载保留成果", async () => {
  const state = shallowRef(condensationCheckpoint());
  // Resource-rich fixture isolates UI/dispatch wiring; the separate audit uses actual earned resources.
  state.value.stones += 20000;
  state.value.materials={foundation:100,golden:0,nascent:0};
  state.value.herbs += 30;
  state.value.workshop.ward++;
  const host = document.createElement("div");
  let serial = 0;
  const onAct = (i: Intent) => {
    const before = state.value;
    state.value = dispatch(before, { ...i, id: `ui-golden-${++serial}` });
    expect(state.value).not.toBe(before);
    expect(validState(state.value)).toBe(true);
  };
  const app = createApp({render:()=>h('div',[
    h(Panel,{game:state.value,busy:false,onAct}),
    h(Ascension,{game:state.value,busy:false,onAct})
  ])});
  app.mount(host);

  const click = (text: string) => clickSceneAction(host, text);
  try {
    await openSceneNotes(host);
    expect(host.textContent).toContain("两胜固定授一份主药");
    await click("整备行装");
    expect(host.textContent).toContain("听松行前居 · 凝丹筹备");
    expect(host.textContent).toContain("行装已备");
    expect(host.querySelector("[data-hotspot=path]")?.textContent).toContain("柳知微来信");
    await click("与柳知微合力");
    expect(host.textContent).toContain("已抵凝露药圃");
    expect(host.querySelector('.preparation-hero')).not.toBeNull();
    expect(host.querySelector('.garden-guardian')).not.toBeNull();
    await click("应对守药石偶");
    expect(host.querySelector('.combat-player')).not.toBeNull();
    expect(host.querySelector('.combat-enemy')).not.toBeNull();
    while (state.value.goldenCore.duel) {
      await click(
        ["守势", "辨影", "反击"][state.value.goldenCore.duel.turn % 3]!,
      );
    }
    expect(host.querySelector(".combat-enemy img")?.getAttribute("alt")).toBe("守药石偶");
    expect(host.querySelector("[data-hotspot=path]")).toBeNull();
    host.querySelector<HTMLButtonElement>(".combat-skip button")!.click();
    await nextTick();
    expect(host.textContent).toContain("守药禁制已破");
    await click("采下凝露芝心");
    await click("自行合药");
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    await click("租用凝丹静室");
    await click("备护脉阵");
    host.querySelector<HTMLButtonElement>("[data-hotspot=chamber]")!.click();
    await nextTick();
    expect(host.textContent).toContain("预计出关年龄");
    expect(host.textContent).toContain("届时余寿");
    expect(host.textContent).toContain("失败伤势");
    expect(host.textContent).toContain("六个月及已备护持");
    expect(host.querySelector('.action-cost')?.closest('details')).toBeNull();
    expect(host.querySelector<HTMLDetailsElement>('.past-response')?.open).toBe(false);
    expect(host.textContent).toContain("行功前基础把握 100%");
    const beforeDeadlineCheck = state.value;
    state.value = { ...beforeDeadlineCheck, age: beforeDeadlineCheck.limit - 6 };
    await nextTick();
    expect(host.textContent).toContain("余寿撑不到出关");
    expect(host.textContent).not.toContain("成功后寿限再增三百年");
    expect([...host.querySelectorAll("button")].find(b => b.textContent?.trim() === "凝丹行功")?.disabled).toBe(true);
    state.value = beforeDeadlineCheck;
    await nextTick();
    await click("凝丹行功");
    for(let n=0;n<3;n++) {
      const b=[...host.querySelectorAll<HTMLButtonElement>('.ascension-overlay button')].find(x=>x.textContent?.includes('以灵草药气调和'))!;
      b.click(); await nextTick();
      state.value=migrateSave(JSON.parse(JSON.stringify(state.value))); await nextTick();
    }
    const finish=[...host.querySelectorAll<HTMLButtonElement>('.ascension-overlay button')].find(x=>x.textContent?.includes('服丹，完成突破'))!;
    finish.click(); await nextTick();
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    await nextTick();
    expect(host.textContent).toContain("金丹初成");
    expect(host.querySelector('.condensation-world')).toBeNull();
    expect(host.textContent).not.toContain("服丹叩关");
    const statusHost = document.createElement("div");
    const statusApp = createApp({
      render: () => h(Status, { game: state.value }),
    });
    statusApp.mount(statusHost);
    expect(statusHost.textContent).toContain("金丹前期");
    expect(statusHost.textContent).not.toContain("360");
    statusApp.unmount();
    host.querySelector<HTMLButtonElement>('[data-hotspot="golden-story"]')!.click();
    await nextTick();
    await click("以散修身份请人引荐");
    host.querySelector<HTMLButtonElement>('[data-hotspot="exit"]')!.click();
    await nextTick();
    await click("独自越过云壁");
    expect(state.value.goldenCore.farShore).toBe(true);
    await openSceneNotes(host);
    expect(host.textContent).toContain("前往外海古渡");
  } finally {
    app.unmount();
  }
});
