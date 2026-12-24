// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createApp, nextTick } from "vue";
import { type Intent, type State } from "../src/core";
import { playLineage } from "../tools/lineage-pressure";
import TideLetter from "../src/presentation/TideLetter.vue";

it("出关后看灯、比图和退出均不耗月，确认一次只提交一个原有行程", async () => {
  let game!: State;
  playLineage("live", "blade", (before, c) => {
    if (c.type === "tideLetter" && c.stage === "light") game = before;
  });
  const before = structuredClone(game);
  const actions: Intent[] = [];
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp(TideLetter, {
    game,
    busy: false,
    receipt: true,
    onAct: (intent: Intent) => actions.push(intent),
  });
  app.mount(host);
  const click = async (selector: string) => {
    document.querySelector<HTMLButtonElement>(selector)!.click();
    await nextTick();
  };
  try {
    await click(".tide-open");
    await click(".occasion-objects button");
    expect(document.querySelector(".accept")?.textContent).toContain("劈开");
    await click(".occasion-objects .right");
    expect(document.querySelector(".accept")?.textContent).toContain("拓阵纹");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(document.querySelector(".occasion-scene")).toBeNull();
    expect(actions).toEqual([]);
    expect(game).toEqual(before);
    await click(".tide-open");
    expect(document.querySelector(".accept")).toBeNull();
    await click(".occasion-objects .right");
    const accept = document.querySelector<HTMLButtonElement>(".accept")!;
    accept.click();
    accept.click();
    await nextTick();
    expect(document.querySelector(".occasion-scene")).toBeNull();
    expect(actions).toEqual([
      { type: "tideLetter", stage: "light", form: "blade", choice: "chart" },
    ]);
  } finally {
    app.unmount();
    host.remove();
  }
});
