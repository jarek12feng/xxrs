// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch, type Intent } from "../src/core";
import { springRun, springStart } from "../tools/spring-pressure";
import QiJourneyPanel from "../src/qi-journey/QiJourneyPanel.vue";
import { weirInlet } from "../src/qi-journey/spring-weir";

it("先按错石鱼、放手、再借泉过水；只有最后一击发命令，浅滩和药草路线照常可进", async () => {
  const s = springRun(springStart("blade", "sword"), "read").steps.find(
    (n) => n.qiJourney.node === 2,
  )!;
  const state = shallowRef(s),
    host = document.createElement("div");
  const sent: Intent[] = [];
  const app = createApp({
    render: () =>
      h(QiJourneyPanel, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          sent.push(intent);
          state.value = dispatch(state.value, {
            ...intent,
            id: "fish-ui-" + sent.length,
          });
        },
      }),
  });
  app.mount(host);
  async function click(selector: string) {
    const button = host.querySelector<HTMLButtonElement>(selector)!;
    expect(button, selector).toBeTruthy();
    button.click();
    await nextTick();
  }
  const tap = (i: number) => click(".holes button:nth-child(" + (i + 1) + ")");
  const inlet = weirInlet(s),
    outlets = [0, 1, 2].filter((i) => i !== inlet);
  try {
    expect(host.querySelector(".weir-detail")).toBeNull();
    await click(".spring-fish");
    expect(host.querySelector(".spring-current")).toBeNull();
    expect(host.querySelectorAll(".spray")).toHaveLength(2);
    await tap(inlet);
    expect(host.querySelectorAll(".spray")).toHaveLength(0);
    await tap(outlets[0]!);
    expect(host.querySelector(".weir-detail")?.textContent).toContain(
      "来水断了",
    );
    await tap(outlets[0]!);
    expect(host.querySelectorAll(".spray")).toHaveLength(1);
    await tap(outlets[1]!);
    expect(host.querySelector(".release")?.textContent).toContain("迎战青蟒");
    await click(".weir-title button");
    await click('[data-hotspot="journey"]');
    expect(host.querySelector(".spring-current")?.textContent).toContain(
      "草药护脉",
    );
    expect(host.querySelector(".spring-current")?.textContent).toContain(
      "辨流引蟒",
    );
    await click(".spring-fish");
    expect(host.querySelector(".release")).toBeNull();
    await tap(outlets[1]!);
    await tap(outlets[0]!);
    expect(state.value).toBe(s);
    expect(sent).toHaveLength(0);
    await click(".release");
    expect(sent).toHaveLength(1);
    expect(host.querySelector(".ice-trail")).toBeTruthy();
    expect(host.querySelector(".spring-fish")).toBeNull();
    expect(state.value.qiJourney.node).toBe(3);
    expect(host.textContent).toContain("寒泉");
  } finally {
    app.unmount();
  }
});
