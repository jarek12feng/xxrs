// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { afterEach, expect, it } from "vitest";
import { readingLead, sentences } from "../src/reading";
import SceneResponse from "../src/SceneResponse.vue";

let cleanup = () => {};
afterEach(() => cleanup());
function mount(text: string, label?: string) {
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(SceneResponse, { text, label }),
  });
  app.mount(host);
  cleanup = () => app.unmount();
  return host;
}
const long =
  "你沿石渠放下引灯草，水声重新接上。石缝里的旧苔被冲开，露出半行刻痕。远处渡灯跟着亮了一盏，雾里有人替你应了一声。";

it("分句不吞标点，短句各自成段", () => {
  expect(sentences("先备药材。再问护运！还没有说完")).toEqual([
    "先备药材。",
    "再问护运！",
    "还没有说完",
  ]);
  expect(sentences("   ")).toEqual([]);
});

it("首屏只留一两句，其余折在细看经过里", () => {
  const first = readingLead(long);
  expect(first.lead).toBe("你沿石渠放下引灯草，水声重新接上。石缝里的旧苔被冲开，露出半行刻痕。");
  expect(first.rest).toBe("远处渡灯跟着亮了一盏，雾里有人替你应了一声。");
  const short = readingLead("水流接上石渠。");
  expect(short).toEqual({ lead: "水流接上石渠。", rest: "" });
});

it("回执先给一句结果，长经过需主动展开，全文仍在页内", async () => {
  const host = mount(long, "刚才的经过");
  await nextTick();
  expect(host.querySelector(".eyebrow")?.textContent).toBe("刚才的经过");
  expect(host.querySelector(".response-lead")?.textContent).toBe(
    "你沿石渠放下引灯草，水声重新接上。石缝里的旧苔被冲开，露出半行刻痕。",
  );
  const rest = host.querySelector<HTMLDetailsElement>(".response-rest");
  expect(rest).not.toBeNull();
  expect(rest!.open).toBe(false);
  expect(rest!.querySelector("p")?.textContent).toBe(
    "远处渡灯跟着亮了一盏，雾里有人替你应了一声。",
  );
});

it("短结果不额外生成折叠层，默认标签仍是方才发生的事", async () => {
  const host = mount("水流接上石渠。");
  await nextTick();
  expect(host.querySelector(".response-rest")).toBeNull();
  expect(host.querySelector(".eyebrow")?.textContent).toBe("方才发生的事");
  expect(host.querySelector(".response-lead")?.textContent).toBe(
    "水流接上石渠。",
  );
});
