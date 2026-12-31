// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import StoryScenes from "../src/scene2d/StoryScenes.vue";
import { openingRun } from "../tools/opening-pace";
import { gameAudioScene } from "../src/audio-scene";
import type { StoryChapter } from "../src/scene2d/story-routing";
it("reports rendered chapter changes without commands or save mutation", async () => {
  localStorage.clear();
  const { steps } = openingRun("blade", false);
  const first = steps[0]!.game;
  const arrival = steps.find(({ game }) => game.adventure.step === "done")!.game;
  const game = shallowRef(first);
  const saved = JSON.stringify([first, arrival]),
    scenes: StoryChapter[] = [],
    actions: unknown[] = [];
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(StoryScenes, {
        game: game.value,
        busy: false,
        onScene: (c: StoryChapter) => scenes.push(c),
        onAct: (a: unknown) => actions.push(a),
      }),
  });
  app.mount(host);
  try {
    expect(scenes.at(-1)).toBe("opening");
    game.value = arrival;
    await nextTick();
    expect(scenes.at(-1)).toBe("admission");
    expect(gameAudioScene(arrival, "", "听松药坪", scenes.at(-1)).music).toBe("grand-mountains");
    expect(actions).toEqual([]);
    expect(JSON.stringify([first, arrival])).toBe(saved);
  } finally {
    app.unmount();
    localStorage.clear();
  }
});
