// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import NarrativeStage, { type SceneHotspot } from "../src/scene2d/NarrativeStage.vue";

it("可直接点立绘交谈，物件有独立入口；在密集场景也可按名称找去处", async () => {
  const points: SceneHotspot[] = [
    { id: "scribe", kind: "person", label: "守簿人", actor: "/art/keeper.webp", foot: { x: 30, y: 81 }, x: 30, y: 65 },
    ...["boat", "chart", "road", "post", "exit"].map((id, i) => ({ id, label: id, x: 45 + 6 * i, y: 74 })),
  ];
  const selected: string[] = [];
  const host = document.createElement("div");
  const app = createApp({ render: () => h(NarrativeStage, { title: "古渡", image: "", stageKey: "ferry", hotspots: points, onSelect: (id: string) => selected.push(id) }) });
  app.mount(host);
  try {
    const person = host.querySelector<HTMLButtonElement>('[data-hotspot="scribe"]')!;
    expect(person.querySelector("img")?.alt).toBe("守簿人");
    expect(person.querySelector(".hotspot-mark")).toBeNull();
    person.querySelector("img")!.click();
    expect(selected).toEqual(["scribe"]);
    const places = host.querySelector<HTMLButtonElement>('[aria-label="人物与去处"]')!;
    places.click();
    await nextTick();
    expect(host.querySelectorAll(".scene-directory button")).toHaveLength(points.length);
    host.querySelector<HTMLButtonElement>('[data-destination="chart"]')!.click();
    await nextTick();
    expect(selected).toEqual(["scribe", "chart"]);
    expect(places.getAttribute("aria-expanded")).toBe("false");
  } finally { app.unmount(); }
});
