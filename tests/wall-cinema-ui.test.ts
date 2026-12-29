// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { createApp, h, nextTick, ref, shallowRef } from "vue";
import { dispatch, migrateSave } from "../src/core";
import gate from "../docs/zhaoxuan-crossing-20261120/golden-core.json";
import { provideCinema } from "../src/presentation/cinema";
import { storyRoute } from "../src/wayfaring/story-routes";
import StoryTravelMap from "../src/wayfaring/StoryTravelMap.vue";

it("外海初航单独取景，尚未问候渡口修士就折返也不重播", () => {
  const ready = dispatch(migrateSave(gate), {
    id: "ask", type: "goldenStory", action: { kind: "direction", choice: "independent" },
  });
  const ledge = dispatch(ready, { type: "goldenCore", action: { kind: "farShore" }, id: "over" });
  const sail = { type: "outerSea", action: { kind: "sail" } } as const;
  expect(storyRoute(ledge, sail)).toMatchObject({ firstLandfall: true, months: 6 });
  const ferry = dispatch(ledge, { ...sail, id: "sea" });
  expect(ferry.outerSea.location).toBe("ferry");
  const home = dispatch(ferry, { type: "outerSea", action: { kind: "home" }, id: "back" });
  expect(home.outerSea.met).toBe(false);
  expect(storyRoute(home, sail)).toMatchObject({ firstLandfall: false });
});

it.each(["farShore", "farShoreBySteps"] as const)("云壁 %s 只在抵达后演出，专场结束直接进场", async kind => {
  const ready = dispatch(migrateSave(gate), {
    id: "inquire", type: "goldenStory", action: { kind: "direction", choice: "independent" },
  });
  const game = shallowRef(ready);
  const intent = { type: "goldenCore", action: { kind } } as const;
  const route = storyRoute(ready, intent)!;
  const arrived = ref(false), close = vi.fn(), cut = vi.fn();
  let film!: ReturnType<typeof provideCinema>;
  const app = createApp({ setup() {
    film = provideCinema(cut);
    return () => h(StoryTravelMap, { game: game.value, route, arrived: arrived.value, busy: false, onClose: close });
  } });
  const host = document.body.appendChild(document.createElement("div"));
  try {
    app.mount(host);
    expect(film.active.value).toBeUndefined();
    game.value = dispatch(ready, { ...intent, id: "cross" });
    expect(game.value.goldenCore.farShore).toBe(true);
    arrived.value = true;
    await nextTick();
    expect(film.active.value).toMatchObject({kind: "cloudWall", bySteps: kind === "farShoreBySteps"});
    expect(film.score.value).toBeUndefined();
    film.ready();
    expect(film.score.value).toBe("cinema-grand-ocean");
    film.finish();
    await nextTick();
    expect(cut).toHaveBeenCalledExactlyOnceWith("cinema-grand-ocean");
    expect(film.score.value).toBeUndefined();
    expect(film.active.value).toBeUndefined();
    expect(host.querySelector(".river-flight, .story-travel")).toBeNull();
    expect(host.textContent).not.toContain("正在前往目的地");
    expect(game.value.month).toBe(ready.month + 1);
    expect(game.value.seed).toBe(ready.seed);
    expect(close).toHaveBeenCalledOnce();
  } finally { app.unmount(); host.remove(); }
});
