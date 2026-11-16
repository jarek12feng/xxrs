// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick, type App } from "vue";
import OccasionScene from "../src/presentation/OccasionScene.vue";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});
it("现场选择只更换对白，Tab不逃出场景，Esc关闭且卸载恢复焦点", async () => {
  const trigger = document.body.appendChild(document.createElement("button"));
  trigger.focus();
  const close = vi.fn();
  const choices = [
    { id: "road", label: "问前路", speech: "各自修行，沿信路报平安。" },
  ];
  app = createApp({
    render: () =>
      h(OccasionScene, {
        title: "灯下",
        speaker: "苏婉宁",
        background: "/art/ceremony-life/meal-golden-v1.webp",
        opening: "先吃饭。",
        choices,
        onClose: close,
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  const root = document.querySelector<HTMLElement>("[role=dialog]")!;
  root.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Tab",
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(trigger.inert).toBe(true);
  expect(document.activeElement?.textContent).toBe("问前路");
  (document.activeElement as HTMLButtonElement).click();
  await nextTick();
  expect(root.textContent).toContain(choices[0]!.speech);
  root.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  expect(close).toHaveBeenCalledOnce();
  app.unmount();
  expect(trigger.inert).toBe(false);
  expect(document.activeElement).toBe(trigger);
});

it("礼庭回礼先拱手再含笑回应；改问护路会取消旧动作，卸载停止音效", async () => {
  vi.useFakeTimers();
  const sound = vi.fn(),
    stopSound = vi.fn();
  app = createApp({
    render: () =>
      h(OccasionScene, {
        title: "礼庭",
        speaker: "使者",
        background: "",
        opening: "道贺",
        hero: "/hero.webp",
        partner: "/envoy.webp",
        partnerFacing: 1,
        courtesy: { hero: true, partnerColumn: 2 },
        choices: [
          { id: "greeting", label: "回礼", speech: "不必多礼" },
          { id: "duty", label: "问护路", speech: "先看水势" },
        ],
        onSound: sound,
        onStopSound: stopSound,
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  const buttons = [...document.querySelectorAll("button")];
  buttons.find((b) => b.textContent === "回礼")!.click();
  await nextTick();
  expect(document.querySelector('[aria-label="你拱手回礼"]')).toBeTruthy();
  expect(sound).toHaveBeenLastCalledWith("study");
  await vi.advanceTimersByTimeAsync(650);
  await nextTick();
  expect(document.querySelector('[aria-label="使者含笑颔首"]')).toBeTruthy();
  expect(
    document.querySelector<HTMLElement>(".occasion-partner")!.style.transform,
  ).toBe("scaleX(1)");
  buttons.find((b) => b.textContent === "问护路")!.click();
  await nextTick();
  expect(document.querySelector(".courtesy-sprite")).toBeNull();
  expect(document.body.textContent).toContain("先看水势");
  expect(stopSound).toHaveBeenCalledWith("study");
  app.unmount();
  await vi.runAllTimersAsync();
  expect(document.querySelector("[role=dialog]")).toBeNull();
  vi.useRealTimers();
});
