import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import SceneBackdrop from "../src/SceneBackdrop.vue";
import OpeningScene from "../src/scene2d/OpeningScene.vue";
import SocialPanel from "../src/SocialPanel.vue";
import WorldPanel from "../src/WorldPanel.vue";
it("keeps narrative on the artwork with only a dialogue dismissal control", async () => {
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(SceneBackdrop, {
          image: "/scenes/mist-path.jpg",
          title: "雾林",
          body: "长剧情".repeat(200),
          speaker: "陆迟",
          quote: "等你一起回来",
          headingId: "modal-title",
        }),
    }),
  );
  expect(html).toContain('class="scene-art"');
  expect(html).toContain('class="scene-ink"');
  expect(html).toContain('data-atmosphere="mist"');
  expect(html).toContain('id="modal-title"');
  expect(html).toContain("长剧情".repeat(200));
  expect(html).toContain("等你一起回来");
  expect(html.match(/<button\b/g)).toHaveLength(1);
  expect(html).toContain('aria-label="收起对白"');
});
it.each(["opening", "relationship", "arena"] as const)(
  "separates %s narration from accessible operation region",
  async (mode) => {
    const game = createGame("旅人", "wood", 42);
    const panel = mode === "opening" ? OpeningScene : SocialPanel;
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(panel as Component, { game, busy: false, running: false, mode }),
      }),
    );
    if (mode === "opening") {
      expect(html).toContain('class="stage-world"');
      expect(html).toContain('aria-label="冒险操作区"');
      expect(html).toContain("漂回的药篓");
      expect(html).toContain("沿途见闻与现场详情");
      return;
    }
    const index = html.indexOf('class="scene-controls"');
    expect(index).toBeGreaterThan(0);
    if (mode === "arena") {
      const yard = html.slice(0, index);
      expect(yard).toContain('class="arena-yard"');
      expect(yard).toContain("看他练招");
      expect(yard).toContain("巩砚");
      expect(html.slice(index)).toContain('aria-label="擂台操作区"');
      expect(html.slice(index)).toContain("观摩招式");
      return;
    }
    expect(html.slice(0, index)).toContain('class="scene-narrative"');
    expect(
      html.slice(html.indexOf('class="scene-backdrop"'), index),
    ).not.toContain("<button");
    expect(html.slice(index)).toContain("操作区");
    expect(html.slice(index)).toContain("<button");
  },
);
it("opens the main route atlas with a current location and a separate exploration entry", async () => {
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(WorldPanel, {
          game: createGame("旅人", "wood"),
          busy: false,
          running: false,
        }),
    }),
  );
  expect(html).toContain("听松渡口");
  expect(html).toContain("你在此处");
  expect(html).toContain("主线地标详情");
  expect(html).toContain("道友寻亲");
});
