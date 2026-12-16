// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import Panel from "../src/qi-journey/QiJourneyPanel.vue";

it("试钟和收手不提交，缺草不误入；重新查看后叩钟借势，战斗只留对应现象", async () => {
  const s = createCultivator("回声", "wood");
  s.adventure.step = "done";
  s.qi = 250;
  s.herbs = 0;
  s.journey.main = "spring";
  Object.assign(s.qiJourney, { gates: 1, node: 2, vigor: 18, route: "array" });
  s.qiJourney.cultivation.middle = true;
  s.qiJourney.people.constructLesson = true;
  const game = shallowRef(s);
  const sounds: string[] = [];
  const sent: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(Panel, {
        game: game.value,
        busy: false,
        onSound: (cue: string) => sounds.push(cue),
        onAct: (intent: Intent) => {
          sent.push(intent);
          game.value = dispatch(game.value, {
            ...intent,
            id: "vault-ui-" + sent.length,
          });
        },
      }),
  });
  app.mount(host);
  async function click(text: string) {
    const button = [...host.querySelectorAll("button")].find((b) =>
      (b.getAttribute("aria-label") || b.textContent)?.includes(text),
    );
    expect(button?.disabled, text).toBe(false);
    button!.click();
    await nextTick();
  }
  try {
    await click("查看石台边的残钟");
    await click("捻青苔");
    expect(host.textContent).toContain("缺一株灵草");
    expect(host.querySelector(".commit")).toBeNull();
    await click("离开残钟");
    expect(host.querySelector(".bell-reading")).toBeNull();
    await click("查看石台边的残钟");
    await click("叩钟腹");
    expect(host.textContent).toContain("开战气势 28");
    expect(sounds).toContain("vault-bronze");
    expect(sent).toHaveLength(0);
    await click("循声踏阵过阵");
    expect(sent).toEqual([{ type: "qiJourney", action: "bell:hollow" }]);
    expect(host.querySelector(".vault-bell")).toBeNull();
    expect(game.value.qiJourney.duel?.hp).toBe(28);
    expect(game.value.month).toBe(s.month);
    expect(host.textContent).toContain("钟声落在");
    expect(host.querySelector(".vault-response .tone")).not.toBeNull();
  } finally {
    app.unmount();
  }
});
