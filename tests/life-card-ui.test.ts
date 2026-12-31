// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import LifeCard from "../src/life-card/LifeCard.vue";
import { createGame } from "../src/core";
import { portraitSubject } from "./scenario-fixtures";

const draw = vi.hoisted(() => vi.fn());
vi.mock("../src/life-card/paint", () => ({ paint: draw }));

it("只有归信封卷才有飞升卡，切换存档即释放旧图，收起后不留链接", async () => {
  const game = shallowRef(portraitSubject());
  const host = document.createElement("div");
  const app = createApp({ render: () => h(LifeCard, { game: game.value }) });
  const blob = new Blob(["local"], { type: "image/png" });
  draw.mockResolvedValue(blob);
  const create = vi
    .spyOn(URL, "createObjectURL")
    .mockReturnValue("blob:picture");
  const release = vi.spyOn(URL, "revokeObjectURL");
  app.mount(host);
  try {
    expect(draw).not.toHaveBeenCalled();
    expect(host.textContent).toContain("飞升纪念卡");
    host.querySelector("button")!.click();
    await vi.waitFor(() =>
      expect(host.querySelector("a")?.download).toContain("飞升纪念卡.png"),
    );
    expect(draw).toHaveBeenCalledWith(
      expect.objectContaining({ ascended: true }),
      true,
    );
    expect(create).toHaveBeenCalledWith(blob);
    expect(host.textContent).not.toContain("建角种子");
    game.value = createGame("新客", "wood", 17);
    await nextTick();
    expect(host.textContent).not.toContain("飞升纪念卡");
    expect(host.querySelector("a")).toBeNull();
    expect(release).toHaveBeenCalledWith("blob:picture");
    host.querySelector("button")!.click();
    await vi.waitFor(() =>
      expect(host.querySelector("img")?.alt).toBe("修仙人生长图"),
    );
    expect(host.textContent).toContain("建角种子");
    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent === "收起预览")!
      .click();
    await nextTick();
    expect(release).toHaveBeenCalledTimes(2);
    expect(host.querySelector("img")).toBeNull();
    expect(host.querySelector("a")).toBeNull();
  } finally {
    app.unmount();
    vi.restoreAllMocks();
  }
});
