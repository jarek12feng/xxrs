// @vitest-environment happy-dom
import { createApp, h, shallowRef, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { contestFoes } from "../src/sect-contest/content";
import { moves } from "../src/expedition/content";
import Scene from "../src/sect-contest/SectContestScene.vue";
import { readDialogue } from "./read-dialogue";
it("actual scene buttons announce, defer, attend, duel, reward and disappear; no permanent entry", async () => {
  const state = shallowRef(contestCheckpoint());
  const host = document.createElement("div");
  let serial = 0;
  const app = createApp({
    render: () =>
      h(Scene, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          state.value = dispatch(state.value, {
            ...intent,
            id: `scene-${++serial}`,
          });
          expect(validState(state.value)).toBe(true);
        },
      }),
  });
  app.mount(host);
  const click = async (text: string) => {
    const b = [...host.querySelectorAll("button")].find((x) =>
      x.textContent?.includes(text),
    )!;
    expect(b).toBeTruthy();
    expect(b.disabled).toBe(false);
    b.click();
    await nextTick();
  };
  try {
    expect(host.querySelector('[data-hotspot="host"]')?.getAttribute("aria-label")).toBe("许砚舟");
    expect(host.querySelector('[data-hotspot="host"] [data-motion="xu-salute"]')).toBeTruthy();
    expect(host.querySelector('[data-hotspot="host"] .hotspot-mark')).toBeNull();
    await click("许砚舟");
    expect(await readDialogue(host)).toContain("下趟能不能领头");
    expect(host.textContent).toContain("十年");
    expect(host.textContent).toContain("120 月后");
    expect(host.textContent).toContain("一胜得灵石 240");
    expect(host.textContent).not.toContain("行礼上台");
    await click("下山路");
    await click("暂不参加");
    expect(host.children.length).toBe(0);
    state.value = contestCheckpoint(true);
    await nextTick();
    expect(host.querySelector(".opponent-talk")).toBeNull();
    expect(host.querySelector('.narrative-world [data-hotspot="host"].prop-point')).toBeTruthy();
    expect(host.querySelector('[data-hotspot="host"] .hotspot-mark')).toBeNull();
    await click("同门口信");
    expect(host.textContent).toContain("尚有 12 个月可以报名");
    expect(host.textContent).not.toContain("0 月后");
    await click("前往松间石台");
    for (let i = 0; i < 3; i++) {
      expect(host.querySelector('[data-hotspot="host"] img')?.getAttribute("alt")).toBe(contestFoes[i]!.name);
      expect(host.querySelector('[data-motion="xu-salute"]')).toBeNull();
      await click(contestFoes[i]!.name);
      expect(await readDialogue(host)).toContain(contestFoes[i]!.greeting);
      if (i === 2) {
        await click("下山路");
        expect(host.textContent).toContain("余下 1 场记作弃权");
        expect(host.textContent).toContain("两胜的凝露芝心可以照领");
      }
      await click("松间石台");
      await click("行礼上台");
      expect(host.querySelector("[data-hotspot]")).toBeNull();
      expect(host.querySelector(".tell")?.textContent).toContain(contestFoes[i]!.tells[0]);
      expect(host.querySelector(".combat-player")).not.toBeNull();
      expect(host.querySelector(".combat-enemy img")?.getAttribute("alt")).toBe(contestFoes[i]!.name);
      expect(host.querySelector(".combat-enemy img")?.getAttribute("src")).toBe(contestFoes[i]!.art);
      expect(host.querySelector("[data-hotspot]")).toBeNull();
      expect(host.querySelectorAll(".contest-moves button")).toHaveLength(3);
      if (i === 0) {
        expect(host.querySelector(".contest-terms")?.textContent).toContain("落败伤势 +1");
        expect(host.querySelector(".contest-secondary .concede")?.textContent).toContain("记一负，免受伤");
        expect(host.querySelectorAll(".combat-vitals meter")).toHaveLength(2);
        expect(host.querySelector(".contest-arts button.chain")?.closest("details")).toBeNull();
        const forecast = [...host.querySelectorAll<HTMLDetailsElement>("details")]
          .find(detail => detail.querySelector("summary")?.textContent === "本合推演");
        expect(forecast?.open).toBe(false);
        expect(forecast?.textContent).toContain("承伤");
        expect(host.querySelector(".contest-moves")?.textContent).not.toContain("承伤");
        await click(moves.discern);
        expect(host.querySelector(".combat-vitals")?.textContent).toContain(`你的气势 ${state.value.sectContest.duel!.hp} /`);
        expect(host.querySelectorAll(".contest-reference details:not([open])")).toHaveLength(2);
        expect(host.querySelector('.contest-miss[role="status"]')?.textContent).toBe(contestFoes[0].misses[0]);
      }
      state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
      await nextTick();
      if (i === 0) expect(host.querySelector(".contest-miss")?.textContent).toBe(contestFoes[0].misses[0]);
      while (state.value.sectContest.duel) {
        const t = state.value.sectContest;
        await click(moves[contestFoes[i]!.pattern[t.duel!.turn % 3]!]);
      }
      expect(host.querySelector('[data-hotspot]')).toBeNull();
      await click('跳过招式演出');
    }
    await click("记名与补给");
    expect(host.textContent).toContain("本届魁首");
    expect(host.querySelector(".contest-opponent")).toBeNull();
    expect(host.querySelectorAll("[aria-label=随本次补给同领] li")).toHaveLength(3);
    await click("领取灵草");
    expect(host.querySelector("[aria-label=随本次补给同领]")).toBeNull();
    await click("下山路");
    await click("离开石台");
    expect(host.children.length).toBe(0);
    const second = contestCheckpoint(true);
    second.sectContest.edition = 2;
    state.value = second;
    await nextTick();
    await click("同门口信");
    await click("前往松间石台");
    expect(host.textContent).toContain("鞋边的松针");
    await click("许砚舟");
    expect(await readDialogue(host)).toContain("栈道");
    await click("松间石台");
    expect(host.textContent).toContain("我得给后头的人留条道");
    await click("行礼上台");
    expect(host.querySelector(".tell")?.textContent).toContain("鞋底却在你左边");
    await click(moves.guard);
    expect(host.querySelector(".contest-miss")?.textContent).toContain("侧面抹过");
    await click("自动斗法");
    expect(host.textContent).toContain("双掌挟着风一齐压来");
  } finally {
    app.unmount();
  }
});
