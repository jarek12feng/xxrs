// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { migrateSave } from "../src/core";
import OuterSeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
import ConclavePanel from "../src/conclave/ConclavePanel.vue";

const saved = migrateSave(
  JSON.parse(
    readFileSync(
      "docs/lizhao-continuation-20261113/normal-save-month2921.json",
      "utf8",
    ),
  ),
);

it("路过古渡可直接看见潮隙和大会状态，查看会谷来信沿用原入口", async () => {
  const game = shallowRef({ ...saved, month: 2988 });
  const host = document.createElement("div");
  let opened = false;
  const app = createApp({
    render: () =>
      h(OuterSeaPanel, {
        game: game.value,
        busy: false,
        onMeeting: () => {
          opened = true;
        },
      }),
  });
  app.mount(host);
  const marker = (id: string) =>
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
  const status = (id: string) =>
    marker(id).querySelector(".hotspot-status")?.textContent ?? "";
  async function month(value: number) {
    game.value = { ...game.value, month: value };
    await nextTick();
  }
  try {
    expect(status("tide-survey")).toContain("第3000月退潮");
    expect(status("letter")).toContain("第3098月开场");
    expect(marker("letter").getAttribute("aria-label")).toBe("会谷来信");
    marker("letter").click();
    expect(opened).toBe(true);
    await month(3000);
    expect(status("tide-survey")).toContain("退潮中");
    await month(3008);
    expect(status("tide-survey")).toContain("只余浅探时间");
    await month(3009);
    expect(status("tide-survey")).toContain("来不及返渡");
    game.value = {
      ...game.value,
      tideSurvey: { edition: 25, finished: 3009, outcome: "careful" },
    };
    await nextTick();
    expect(status("tide-survey")).toContain("本期已探");
    game.value = { ...game.value, tideSurvey: { ...game.value.tideSurvey, outcome: "interrupted" } };
    await nextTick();
    expect(status("tide-survey")).toBe("本期探潮已中止");
    await month(3012);
    expect(status("tide-survey")).toContain("第3120月再退");
    await month(3098);
    expect(status("letter")).toContain("报名中");
    await month(3119);
    expect(status("letter")).toContain("报名已截止");
    await month(3122);
    expect(status("letter")).toContain("第3698月开场");
    game.value = {
      ...game.value,
      outerSea: {
        ...game.value.outerSea,
        cleared: 1,
        notice: null,
        reminded: false,
      },
    };
    await nextTick();
    expect(host.querySelector('[data-hotspot="tide-survey"]')).toBeNull();
    expect(
      host.querySelector('[data-hotspot="letter"] .hotspot-status'),
    ).toBeNull();
  } finally {
    app.unmount();
  }
});

it("古渡会谷来信现场列出正式大比窗口与最晚报名月", () => {
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(ConclavePanel, {
        game: { ...saved, month: 3098 },
        busy: false,
        entryObject: "letter",
      }),
  });
  app.mount(host);
  try {
    const board = host.querySelector('[aria-label="古渡大比会讯"]');
    expect(board?.textContent ?? "").toContain("第3098月开场");
    expect(board?.textContent ?? "").toContain("第3118月报名");
    expect(board?.textContent ?? "").toContain("第3122月散会");
  } finally {
    app.unmount();
  }
});
