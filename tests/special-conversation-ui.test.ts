// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { expect, it, vi } from "vitest";

import SpecialConversation from "../src/presentation/dialogue/SpecialConversation.vue";

async function click(host: HTMLElement, label: string) {
  const button = [...host.querySelectorAll("button")].find(
    b => (b.getAttribute("aria-label") ?? b.textContent)?.includes(label),
  );
  expect(button, label).toBeDefined();
  button!.click();
  await nextTick();
}

it("两人同场只播放一人的对白，换话题先听主讲人，收起后仍可答话", async () => {
  const host = document.createElement("div");
  const line = ref("敢不敢再跟我争一回？");
  const answer = vi.fn();
  const app = createApp({
    render: () => h(SpecialConversation, {
      speaker: "贺崇", speech: line.value, second: { speaker: "苏婉宁", speech: "先把缆绳给我。" },
    }, () => h("button", { onClick: answer }, "收起同探帖")),
  });
  const dock = () => host.querySelector<HTMLElement>(".conversation-dock")!;
  try {
    app.mount(host);
    await click(host, "听苏婉宁说");
    expect(dock().querySelectorAll(".spoken-dark")).toHaveLength(1);
    expect(dock().querySelector(".conversation-name")?.textContent).toBe("苏婉宁");
    expect(dock().querySelector(".speech-content")?.textContent).toContain("先把缆绳给我");
    line.value = "我用你教的回灯式接住了第四条空船。";
    await nextTick();
    expect(dock().querySelector(".conversation-name")?.textContent).toBe("贺崇");
    const reduce = vi.spyOn(window, "matchMedia").mockReturnValueOnce({matches: true} as MediaQueryList);
    try { await click(host, "收起对白"); } finally { reduce.mockRestore(); }
    expect(dock().querySelector(".spoken-dark")).toBeNull();
    await click(dock(), "收起同探帖");
    expect(answer).toHaveBeenCalledOnce();
    await click(dock(), "重听");
    expect(dock().querySelector(".speech-content")?.textContent).toContain("第四条空船");
    expect(answer).toHaveBeenCalledOnce();
  } finally {
    app.unmount();
  }
});

it("同场换人后，同内容刷新不打断第二人，空格可继续读", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const speech = ref(["风起了。", "先把船靠岸。"]);
  const app = createApp({ render: () => h(SpecialConversation, {
    speaker: "贺崇", speech: speech.value, second: { speaker: "苏婉宁", speech: "把缆绳给我。" },
  }) });
  try {
    app.mount(host);
    await click(host, "听苏婉宁说");
    expect(document.activeElement).toBe(host.querySelector(".speech-content"));
    speech.value = [...speech.value];
    await nextTick();
    expect(host.querySelector(".conversation-name")?.textContent).toBe("苏婉宁");
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await nextTick();
    expect(host.querySelector(".spoken-visible")?.textContent).toBe("把缆绳给我。");
  } finally { app.unmount(); host.remove(); }
});
