// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch, type Intent } from "../src/core";
import ShadowPractice from "../src/field-signs/ShadowPractice.vue";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";

it("阵影从首胜开放护人，临阵撤回无后果；药童、药篓、蓄锋随招变化", async () => {
  const game = shallowRef(journeyCheckpoint("male", true, "wood", "blade"));
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(ShadowPractice, {
        game: game.value,
        busy: false,
        onAct: (intent: Intent) => {
          game.value = dispatch(game.value, { ...intent, id: "shadow-ui-" + game.value.seen.length });
        },
      }),
  });
  app.mount(host);
  try {
    host.querySelector("button")!.click();
    await nextTick();
    const stage = document.querySelector("dialog.shadow-practice")!;
    const click = async (...labels: string[]) => {
      for (const label of labels) {
        const button = Array.from(stage.querySelectorAll("button")).find((b) =>
          b.textContent?.includes(label),
        );
        expect(button?.disabled, label).toBe(false);
        button!.click();
        await nextTick();
      }
    };
    await click("辨影", "守势", "破绽", "守势", "辨影", "破绽", "护送药童");
    const pose = () => stage.querySelector("img.child")?.getAttribute("src");
    expect(pose()).toContain("kneel");
    await click("替他挡招", "再按撤回", "辨影");
    expect(pose()).toContain("kneel");
    await click("替他挡招", "灵瓶回流");
    expect(pose()).toContain("reach");
    await click("追风", "替他挡招", "灵瓶回流");
    expect(pose()).toContain("wait");
    await click("辨影", "追风");
    expect(game.value.qiJourney.shadows?.qiu?.vows?.[0]?.goal).toBe("escort");
    await click("挑战变招", "保全药篓", "分神收药", "辨影");
    expect(stage.querySelectorAll("img.root")).toHaveLength(1);
    await click("灵瓶回流", "分神收药", "追风");
    expect(stage.querySelectorAll("img.root")).toHaveLength(2);
    await click("挑战变招", "限合破阵", "辨影", "冒险蓄锋", "守势");
    expect(stage.querySelector(".sword.drawn")).toBeTruthy();
    await click("破绽");
    expect(stage.querySelector(".sword.drawn")).toBeNull();
    expect(stage.querySelector(".pledge.released")).toBeTruthy();
  } finally {
    app.unmount();
  }
});
